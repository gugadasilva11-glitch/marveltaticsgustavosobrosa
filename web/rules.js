// These same tier definitions drive combat, the field panel and the guide.
roster.push({i:32,name:'Vampira',cl:3,cost:3,a:'#448958',b:'#ffda65',h:'#885a37',skill:'Toque de absorção',action:'absorb',team:1,teams:[1]});
roster.push({i:33,name:'Capanga da Hydra',npc:true,cl:5,cost:0,a:'#27694c',b:'#f1c02d',h:'#296343',skill:'Rajada de pistola',action:'punch',teams:[]});
teams.splice(0,teams.length,...expansionTeams);
for(const row of expansionData){
 let h=roster.find(hero=>hero.name===row.name);
 if(!h){
  const color=['#efaa55','#9fb7ec','#73d4c2','#c780cb','#e2c675'][row.cost-1];
  h={...row,action:row.slug,a:color,b:color,h:color,team:row.teams[0]}; roster.push(h);

 }else{h.teams=row.teams;h.cost=row.cost;h.tank=h.cl===2;h.range=[3,4,1,1,1,3][h.cl]}
 h.effect=row.effect;
}
const playable=roster.filter(h=>!h.npc);
const magicIds=new Set([1,3,4,6,8,12,13,14,16,20,21,23,24,32]);
const traitStats={
 physical:['%','de dano físico.'],hybrid:['','de dano de ataque e poder de habilidade.'],
 manaGain:['','de Energia por ataque.'],barrier:['%','da Vida máxima como escudo inicial por 6 s.'],
 leech:['%','de cura sobre o dano causado.'],crit:['%','de chance de crítico.'],
 defenses:['','de armadura e resistência mágica.'],adBonus:['','de dano de ataque.'],
 dodge:['%','de esquiva.'],apBonus:['','de poder de habilidade.'],
 openingMana:['','de Energia no início do combate.'],speedBonus:['%','de velocidade de ataque.'],
 lowLeech:['%','de cura sobre o dano causado enquanto estiver abaixo de metade da Vida.'],
 partnerShield:['%','da Vida máxima como escudo por 6 s com os dois parceiros em campo.'],
 intellect:['%','por característica ativa.'],
 solarPower:['','de poder de habilidade após cada conjuração, até três vezes por combate.']
};
// Indices follow the affiliation IDs in expansionData. Values are the total bonus at each tier.
const traitTracks=[
 ['physical',[3,5,7,9],[10,18,28,45],45],
 ['hybrid',[3,5,7,9],[10,20,32,52],49],
 ['manaGain',[2,4,6],[2,4,7]],
 ['barrier',[2,4,6],[10,17,25]],
 ['leech',[2,4,6],[6,11,17]],
 ['crit',[2,4,6],[8,15,24]],
 ['defenses',[2,4],[12,28]],
 ['adBonus',[2,4,6],[10,20,32]],
 ['dodge',[2,4],[8,18]],
 ['crit',[2,4,6],[7,15,23]],
 ['manaGain',[2,3,4],[2,4,7]],
 ['apBonus',[2,4,6],[10,22,36]],
 ['barrier',[2,3,5],[8,13,22]],
 ['leech',[2,4,6],[5,11,17]],
 ['apBonus',[2,3,5],[10,17,32]],
 ['openingMana',[2,3],[10,22]],
 ['defenses',[2,3],[12,24]],
 ['crit',[2,4,6],[7,15,24]],
 ['manaGain',[2,4,6],[2,4,7]],
 ['adBonus',[2,4,6],[9,18,30]],
 ['barrier',[2,4],[10,22]],
 ['apBonus',[2,4,5],[8,18,31]],
 ['openingMana',[2,3,5],[7,12,22]],
 ['barrier',[2,3,5],[9,14,23]],
 ['hybrid',[2,3,5],[6,11,20]],
 ['defenses',[2,3,5],[9,15,27]],
 ['apBonus',[2,4],[13,30]],
 ['lowLeech',[2,3],[14,26]],
 ['crit',[2,4,6],[8,15,24]],
 ['hybrid',[2,4,6],[5,11,18]],
 ['leech',[2,3,5],[5,9,15]],
 ['adBonus',[2,4,6],[10,20,31]],
 ['partnerShield',[2],[18]],
 ['speedBonus',[2],[28]],
 ['solarPower',[2,3],[7,13]],
 ['intellect',[3],[2]]
];
const traitDefs=traitTracks.map(([stat,thresholds,amounts,emblem],id)=>{
 const name=teams[id],members=playable.filter(h=>h.teams.includes(id)),[suffix,description]=traitStats[stat];
 return {name,members,stat,thresholds,amounts,emblem,values:amounts.map(n=>'+'+n+suffix),effect:stat==='intellect'?'Com Professor X, Homem de Ferro e Senhor Fantástico em campo, toda a equipe ganha 2% de armadura, resistência mágica, dano de ataque e dano mágico por característica ativa na formação inicial. Cada característica conta uma vez, incluindo Super Inteligência.':description+' Aplica-se aos integrantes de '+name+'.'};
});
const traitByName=new Map(traitDefs.map(d=>[d.name,d]));
function tierNote(d,n){
 if(n<=d.members.length||d.emblem==null)return '';
 const components=ingredients.get(d.emblem);
 return ' · exige '+itemNames[d.emblem]+' em outro herói ('+components.map(id=>itemNames[id]).join(' + ')+')';
}

function countTraits(player){
 const counts={};
 const grouped=new Map();
 for(const u of board(player)){if(roster[u.id].npc)continue;const names=grouped.get(u.id)||new Set();for(const name of withEmblems(u))names.add(name);grouped.set(u.id,names)}
 for(const names of grouped.values())for(const name of names)counts[name]=(counts[name]||0)+1;
 return counts
}
function tier(name,counts){
 return traitByName.get(name).thresholds.filter(n=>n<=(counts[name]||0)).length;
}
function intellectBonus(counts){
 const trait=traitByName.get('Super Inteligência');
 if(!tier(trait.name,counts))return 0;
 const active=Object.keys(counts).filter(name=>tier(name,counts)>0).length;
 return active*trait.amounts[0]/100;
}
function bonuses(h,counts,names=new Set(h.teams.map(i=>teams[i]))){
 const mods={intellect:intellectBonus(counts),adBonus:0,apBonus:0,armor:20,mr:20,dodge:0,crit:.15,physical:1,manaGain:19,leech:0,barrier:0,cleave:0,openingMana:0,lowLeech:0,speedBonus:0,partnerShield:0,solarPower:0};
 for(const name of names){
  const d=traitByName.get(name),active=tier(name,counts);
  if(!active||d.stat==='unique'||d.stat==='intellect')continue;
  if(d.stat==='trait65'){(mods.traits65??={})[d.id65]=d.amounts[active-1];continue}
  if(d===traitDefs[0]){
   const av=mods.avenger=avengerMod(combatProfile(h.i).role,active-1);
   mods.armor+=av.def||0;mods.mr+=av.def||0;continue;
  }
  if(d===traitDefs[1])continue;
  if(d===traitDefs[2]){mods.hunt=active;continue}
  const amount=d.amounts[active-1];
  if(d.stat==='hybrid'){mods.adBonus+=amount;mods.apBonus+=amount}
  else if(d.stat==='defenses'){mods.armor+=amount;mods.mr+=amount}
  else mods[d.stat]+=traitStats[d.stat][0]==='%'?amount/100:amount;
 }
 return mods;
}
// O custo é o preço de uma cópia na loja, independentemente das estrelas.
function costBadge(h){
 if(h.npc||!coins[h.cost-1])return '';
 return '<span class="heroGold" style="--price:'+coins[h.cost-1]+'" aria-label="Preço na loja de '+h.cost+' de ouro">'+uiIcon('coins')+h.cost+' de ouro</span>';
}
function memberAbility(h){
 return '<div class="memberName"><b>'+h.name+'</b>'+costBadge(h)+'</div><b>'+h.skill+'</b><span>'+skillMarkup({id:h.i,star:1})+'</span>';
}
// Keep shop, tooltip, roster and trait portraits on the same cache key.
function heroPortraitURL(id){return 'card-'+id+'.webp?v='+(id===42?'nakia124':[33,95,96,97].includes(id)?'hydra70':'edition68')}
function traitGallery(d,compact=false){
 const members=d.members.slice().sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
 const owned=me&&!document.body.classList.contains('inLobby')?new Set(me.pieces.map(u=>u.id)):null;
 const icons=members.map((h,i)=>'<button type="button" class="memberIcon'+(owned&&!owned.has(h.i)?' missing':'')+'" data-member="'+h.i+'" data-price="'+h.cost+'" style="--price:'+coins[h.cost-1]+'" aria-pressed="'+(!compact&&i===0)+'" aria-label="'+h.name+' · '+h.cost+' de ouro"><img src="'+heroPortraitURL(h.i)+'" alt="" loading="lazy"><span>'+h.name+'</span></button>').join('');
 return '<section class="traitGallery">'+(compact?'':'<b>Heróis ('+members.length+')</b>')+'<div class="memberGrid">'+icons+'</div><div class="memberSkill" aria-live="polite"'+(compact?' hidden':'')+'>'+(compact?'':memberAbility(members[0]))+'</div></section>';
}
function synergyInfo(d,count){
 const active=tier(d.name,{[d.name]:count});return '<p>'+d.thresholds.map((n,i)=>'<span class="tier '+(i+1===active?'live':'')+'">'+n+' → '+d.values[i]+tierNote(d,n)+'</span>').join(' ')+'</p>'+combatText(d.effect)+traitGallery(d);
}
function showSynergies(){
 const counts=countTraits(me);
 const rows=traitDefs.map(d=>{
  const count=counts[d.name]||0,stage=tier(d.name,counts);
  return {d,count,stage};
 }).sort((a,b)=>b.stage-a.stage||b.count-a.count||a.d.name.localeCompare(b.d.name,'pt-BR'));
 $('inside').innerHTML='<h2>Sinergias</h2>'+rows.map(({d,count,stage})=>'<details class="guideTrait"><summary>'+badge(d.name)+'<strong>'+d.name+'</strong><span>'+count+'/'+(d.thresholds[stage]??d.thresholds.at(-1))+'</span></summary>'+synergyInfo(d,count)+'</details>').join('');

 if(!$('modal').open)$('modal').showModal();
}
Object.assign(roster[33],{name:'Recruta da Hydra',skill:'Tiro de pistola',action:'hydraShot',weapon:'bullet',range:2});
const hydraTypes=[
 ['Fuzileiro da Hydra','Rajada curta','hydraRifle','bullet',4],
 ['Escudeiro da Hydra','Linha de escudos','hydraGuard','impact',1],
 ['Granadeiro da Hydra','Granada de impacto','hydraBomb','shell',3]
];
for(const [name,skill,action,weapon,range] of hydraTypes){const i=roster.length;roster.push({i,name,skill,action,weapon,range,tank:i===96,a:'#416c51',b:'#ebba61',teams:[],npc:true,cost:0})}
Object.assign(descriptions,{hydraShot:'Dispara contra o alvo atual, causando dano físico.',hydraRifle:'Dispara três vezes contra o mesmo alvo, causando dano físico a cada acerto.',hydraGuard:'Ergue o escudo, provoca os inimigos e protege os aliados adjacentes.',hydraBomb:'Marca a casa do alvo. A granada explode após 1 s, causando dano físico a até uma casa da marca.'});
function hydraRound(n){
 return n<=3||n>=11&&(n-11)%7===0;
}
function hydraWave(n){
 if(n>=11){
  const stage=stage74(n).stage;
  const patrol=[[96,9],[96,11],[95,17],[97,24],[33,22],[95,26],[96,10],[97,23],[95,25]];
  const pieces=patrol.slice(0,Math.min(9,stage+2)).map(([id,pos])=>({id,pos,star:1,item:null}));
  return {name:'Reforços da Hydra · '+stage,idx:-1,hp:100,pieces};
 }
 const patrols=[[[33,10]],[[96,10],[95,23]],[[96,9],[33,11],[97,24]]];
 return {name:['Recruta da Hydra','Linha de contenção da Hydra','Demolição da Hydra'][n-1],idx:-1,hp:100,pieces:patrols[n-1].map(([id,pos])=>({id,pos,star:1,item:null}))}
}

// Base energy per roster entry; temporary first-cast penalties live on combat units.
const energyCosts=[86,108,112,62,136,76,142,65,85,58,104,66,74,120,114,69,81,88,64,72,110,90,101,106,94,116,68,68,95,78,100,70,92,100];
for(const hero of roster)hero.energyCost=energyCosts[hero.i]??(58+hero.cost*9+hero.i%19);
function energyLimit(u){return u.manaLimit??roster[u.id].energyCost}
function energyNow(u){
 const limit=energyLimit(u);
 if(u.summon)return u.mana??40;
 return Math.min(limit,u.mana??(has(u,44)?limit:gearMods(u).mana));
}

for(const h of playable)if(['Volstagg','NovaSamAlexander','Magik','Shuri','Crystal','MilesMorales','Sunspot','Wong','Namora','Sersi','BrotherVoodoo','DoctorStrange','Nova','BlackBolt','Ikaris','GhostRider','Wiccan','CaptainMarvel','Spectrum','BlueMarvel','SpiderWoman','Magneto','ProfessorX','SilverSurfer','IraniRael'].includes(h.slug))magicIds.add(h.i);

// Role modifiers apply to a hero's naked base stats. Armor and MR are flat additions
// to the common 20. Equipment, affiliations and Stark forms are applied separately.
const roleProfiles={
 Brutamonte:    {role:'Brutamonte',    hp:1.54,atk:.74,ap:.90,armor:21,mr:18,speed:.90},
 Lutador: {role:'Lutador', hp:1.23,atk:1.04,ap:1,armor:8,mr:6,speed:1},
 Atirador:  {role:'Atirador',  hp:.88,atk:1.23,ap:.88,armor:-4,mr:-4,speed:1.14},
 Mago:      {role:'Mago',      hp:.90,atk:.78,ap:1.30,armor:-3,mr:2,speed:.98},
 Hydra:     {role:'Hydra',     hp:1,atk:1,ap:1,armor:0,mr:0,speed:1}
};
// Basic attacks deal physical damage independently of spell scaling.
const heroRoleGroups={
 Brutamonte:[
  'Odin','Hulk','Mulher-Hulk','Colossus','Drax','Groot','Coisa','Luke Cage','Volstagg',
  'Míssil','Patriota','Lady Sif','Ms. Marvel','Namora','Hulkling','Bill Raio Beta','Blue Marvel'
 ],
 Lutador:[
  'Capitão América','Senhor Fantástico','Karnak','Harpia','Okoye','Viúva Negra','Thor','Pantera Negra','Wolverine','Kitty Pryde','Noturno','Fera','Gamora',
  'Demolidor','Jessica Jones','Punho de Ferro','Vampira','Gwen-Aranha','Nakia','Miles Morales',
  'Mancha Solar','Colleen Wing','Namorita','Valquíria','Magia','Blade','Homem-Aranha — Peter Parker',
  'X-23','Cavaleiro da Lua','Mercúrio','Thena','Makkari','América Chávez',
  'Shang-Chi','Namor','Gilgamesh','Motoqueiro Fantasma — Johnny Blaze','Hércules',
  'Mulher-Aranha — Jessica Drew','Deadpool'
 ],
 Atirador:[
  'Gavião Arqueiro','Senhor das Estrelas','Rocket','Nick Fury','Misty Knight','Kate Bishop',
  'Elsa Bloodstone','Cable','Dominó','Medusa','Tremor — Daisy Johnson','Coração de Ferro'
 ],
 Mago:[
  'Homem de Ferro','Feiticeira Escarlate','Ciclope','Tempestade','Jean Grey',
  'Tocha Humana','Nova — Sam Alexander','Cristal','Sersi','Nova — Richard Rider',
  'Raio Negro','Ikaris','Wiccano','Capitã Marvel — Carol Danvers','Magneto'
, 'Mantis','Mulher Invisível','Wong','Shuri','Irmão Vodu',
  'Irani Rael','Doutor Estranho','Spectrum — Monica Rambeau','Professor X','Surfista Prateado'
 ]
};
const profileByName=new Map(Object.entries(heroRoleGroups).flatMap(([role,names])=>
 names.map(name=>[name,roleProfiles[role]])
));
profileByName.set('Hulk',{...roleProfiles.Brutamonte,hp:1.46});
function combatProfile(id){
 const hero=roster[id];
 if(id===98)return {...roleProfiles.Hydra,role:'Sentinela',armor:0,mr:0};
 return hero?.npc?roleProfiles.Hydra:profileByName.get(hero?.name);
}

roster[31].range=1;
for(const h of playable)h.tank=combatProfile(h.i).role==='Brutamonte';
for(const h of playable)if(['Capitão América','Karnak','Senhor Fantástico','Odin'].includes(h.name))h.range=1;
// Opposite corners of row 9 and row 3 are nine hexes apart.
const backlineMages=new Set(playable.filter(h=>combatProfile(h.i).role==='Mago').map(h=>h.i));
for(const id of backlineMages)roster[id].range=9;
// Normal attack profiles. Only the base energy changes, preserving bonuses from teams and gear.
// id : range (hexes), attack, speed, critical probability, energy per shot
const shooterStats=new Map([
 [7,8,1.24,1.15,.30,10], [16,7,1.12,1.30,.25,10], [17,8,1.16,1.16,.25,10],
 [30,7,1.26,1.20,.25,10], [39,7,1.22,1.13,.27,10],
 [48,8,1.20,1.18,.30,10], [51,8,1.23,1.12,.32,10], [60,8,1.24,1.10,.25,10],
 [61,7,1.13,1.20,.35,10], [63,7,1.15,1.19,.25,10], [64,8,1.20,1.13,.25,10],
 [75,7,1.15,1.23,.25,10]
].map(([id,range,atk,speed,crit,energy])=>{
 const h=roster[id];h.range=range;
 const profile={...roleProfiles.Atirador,atk,speed,crit,energy,range};
 profileByName.set(h.name,profile);return [id,profile];
}));

function abilityDescription(h){return h.effect??descriptions[h.action]}

const sentinelLevels=[
 [750,30,40],[1500,50,65],[2800,80,100],[5000,120,180]
];
const avengerValues={
 Brutamonte:[10,20,35,60],Lutador:[8,15,25,45],Atirador:[10,20,30,50],Mago:[15,30,50,85]
};
const sentinelId=98;
roster.push({i:98,name:'Sentinela',npc:true,cost:0,tank:true,range:3,energyCost:120,teams:[],skill:'Protocolo de Contenção',action:'contain',weapon:'palm',a:'#864579',b:'#ffbb56'});
descriptions.contain='Provoca todos os inimigos por 2,5 s. Começa com 40 de Energia e dispara um feixe pela palma da mão.';
Object.assign(traitDefs[0],{
 effect:'Cada Vingador recebe o bônus da própria função. Brutamonte ganha Vida em % e defesas em pontos. Lutador ganha Vida e ataque. Atirador ganha ataque e velocidade. Mago ganha PH.',
 summary:'Bônus por função. Brutamontes ganham Vida em % e o mesmo número em armadura e resistência mágica.',
 values:[0,1,2,3].map(i=>'Brutamonte '+avengerValues.Brutamonte[i]+' · Lutador '+avengerValues.Lutador[i]+'% · Atirador '+avengerValues.Atirador[i]+'% · Mago '+avengerValues.Mago[i]+'%')
});
Object.assign(traitDefs[1],{
 effect:'Invoca um Sentinela sem ocupar vaga. Arraste-o para uma casa livre. Com 120 de Energia, provoca todos os inimigos por 2,5 s. Começa com 40.',
 values:sentinelLevels.map(([hp,def,ad])=>hp+' Vida · '+def+' Arm/RM · '+ad+' AD')
});
Object.assign(traitDefs[2],{
 effect:'Após 3 s, todos os Guardiões focam o inimigo que causou mais dano nesta luta. A mira muda a cada 3 s ou quando o alvo cai. Bônus só contra o alvo marcado.',
 values:['+10% de dano','+20% de dano e +25% de velocidade de ataque','+35% de dano e +40% de velocidade de ataque. Ao eliminar o alvo, +25 de Energia.']
});
function sentinelFor(p,counts=countTraits(p)){
 const grade=tier(teams[1],counts);
 if(!grade)return null;
 const occupied=new Set(board(p).map(v=>v.pos));
 const pos=[p.sentinelPos,...Array.from({length:28},(_,i)=>7*Math.floor(i/7)+[3,2,4,1,5,0,6][i%7])].find(n=>Number.isInteger(n)&&n>=0&&n<28&&!occupied.has(n));
 if(pos==null)return null;
 return {id:98,star:Math.min(grade,3),pos,grade,gear:[],summon:true};
}
function deployment(p,counts=countTraits(p)){
 const extra=sentinelFor(p,counts);
 return extra?[...board(p),extra]:board(p);
}
function applyAvengers(s,b){
 if(!b.avenger)return s;
 const {hp=1,ad=1,ap=1}=b.avenger;
 return {...s,hp:Math.round(s.hp*hp),atk:Math.round(s.atk*ad),ap:Math.round(s.ap*ap)};
}
function avengerMod(role,index){
 const value=avengerValues[role][index],factor=1+value/100;
 switch(role){
 case 'Brutamonte':return {hp:factor,def:value};
 case 'Lutador':return {hp:factor,ad:factor};
 case 'Atirador':return {ad:factor,speed:factor};
 case 'Mago':return {ap:factor};
 }
}

// Individual traits are innate, cannot be equipped and have a single breakpoint.
const unique45=new Map();
traitStats.unique=['','Exclusiva deste herói.'];
for(const [id,name,icon,effect,amount] of [
 [9,'Fator de Cura','heart','Recupera 2% da Vida máxima por segundo. A queimadura do Homem de Ferro bloqueia a regeneração.','2% de Vida por segundo'],
 [59,'Sentido Aranha','eye','Evita cada quarto ataque básico recebido. Ataques infalíveis ignoram a esquiva.','Esquiva a cada 4 ataques'],
 [5,'Energia Cinética','orbit','Armazena 25% da Vida perdida. Ao perder 30% da Vida máxima acumulada, libera a energia, causando dano mágico aos inimigos a até 2 casas.','Descarga em área'],
 [4,'Digno','hammer','Cada outro aliado eliminado aumenta o ataque e o poder de habilidade em 10% dos valores iniciais até o fim do combate. Invocações não contam.','Até 5 acúmulos'],
 [91,'Quebra da Quarta Parede','refresh-cw','Sobrevive ao primeiro golpe fatal com 1 de Vida. Após 0,7 s, recupera 35% da Vida máxima. Pode ser derrotado durante a espera.','Uma vez por combate'],
 [32,'Absorção','hand','Ao causar dano com Toque de absorção, rouba 15% do ataque e do poder de habilidade do alvo por 4 s. Um alvo de cada vez, sem acumular.','15% por 4 s'],
 [20,'Renascimento','sun','Ao sofrer dano fatal, vira uma muda com 15% da Vida máxima por 2,5 s. Se sobreviver, volta com pelo menos 40% de Vida. A muda permanece como alvo.','Uma vez por combate'],
 [17,'Arsenal do Rocket','rocket','A cada quatro ataques básicos, o disparo explode, causando dano físico adicional de 60% do AD ao alvo e aos inimigos a 1 casa dele.','Explosão no 4º tiro']
]){
 const h=roster[id],d={name,stat:'unique',members:[h],effect,summary:effect,thresholds:[1],values:[amount],amounts:[1]};
 const index=teams.push(name)-1;
 h.teams=[...h.teams,index];
 traitDefs.push(d);traitByName.set(name,d);unique45.set(id,d);
 if(typeof teamPictograms!=='undefined')teamPictograms[index-6]=icon;
}

magicIds.delete(34);

// Shared by the guide, equipment emblems and the combat engine. Each entry lists
// the amount at the existing breakpoints; changing a number updates both views.
const trait65Rules={
 3:['Circuito do Quarteto',[6,10,16],'Energia','Cada conjuração passa Energia a outro integrante com a barra menos cheia. A cada quatro conjurações do Quarteto, seus integrantes vivos também recuperam 8% da Vida máxima.'],
 4:['Intervenção',[18,30,42],'% de interceptação','Um Defensor adjacente intercepta esta parcela de um golpe contra outro aliado abaixo de 50% de Vida. Cada Defensor pode intervir uma vez a cada 3 s. O dano interceptado passa pelas defesas dele.'],
 5:['Apoio aéreo',[65,100,145],'% de AD','A habilidade de um agente sinaliza a casa do alvo. Após 1 s, a S.H.I.E.L.D. bombardeia essa casa e as adjacentes com dano físico baseado no AD do agente. Recarga da equipe de 7 s.'],
 6:['Resposta de vibranium',[30,50],'% do dano recebido','A cada três ataques básicos que tiram Vida de um wakandano, seu traje devolve ao agressor uma descarga mágica proporcional à Vida perdida nesses três golpes.'],
 7:['Bifrost',[55,85,120],'% de força','Na primeira conjuração de cada asgardiano, o Bifrost atinge o inimigo mais distante com dano mágico e cura o asgardiano mais ferido pelo mesmo valor base. Usa o maior entre AD e PH de quem conjurou.'],
 8:['Teia de contenção',[1,1.8],'s de imobilização','No terceiro ataque básico que tirar Vida, o integrante prende o alvo e até um inimigo adjacente entre si. Eles podem atacar e conjurar, mas ficam presos à casa durante o efeito.'],
 9:['Ordem de execução',[4,7,10],'% da Vida máxima','Na primeira vez que um integrante fere um inimigo e o deixa vivo com até 35% de Vida, desfere um golpe físico extra proporcional à Vida máxima desse inimigo. Uma execução por inimigo.'],
 10:['Aula prática',[4,7,11],'AD e PH por lição','Quando um Novo Mutante conjura pela primeira vez, os outros Novos Mutantes vivos aprendem com ele e recebem AD e PH até o fim do combate. Até três lições por integrante.'],
 11:['Névoa Terrígena',[2,4,6],'Energia por pulso','Na primeira conjuração, cada Inumano cria uma nuvem na própria casa. Emite quatro pulsos, um por segundo. Aliados a até duas casas recebem Energia. Nuvens que pulsam juntas não acumulam no mesmo aliado.'],
 12:['Uni-Mente',[105,155,210],'% de PH','A cada três conjurações dos Eternos, o último a conjurar dispara um raio contra o inimigo de maior Vida máxima. O raio causa dano mágico baseado no PH do conjurador.'],
 13:['Exorcismo',[6,10,15],'% da Vida máxima','Quando um integrante tira Vida com uma habilidade, marca o inimigo por 4 s. Se ele cair marcado, os integrantes vivos recuperam esta porcentagem de sua própria Vida máxima.'],
 14:['Eco astral',[18,28,40],'% da Vida perdida','Quando uma habilidade mágica de um Mestre tira Vida, cria um eco no alvo. Após 0,7 s, ele sofre um novo golpe mágico proporcional à Vida perdida. Cada Mestre cria no máximo um eco por segundo.'],
 15:['Patrulha orbital',[10,17],'dano por casa','A cada 5 s, o oficial vivo com maior porcentagem de Energia dispara no inimigo mais distante. O disparo causa dano mágico por casa de distância, contando entre duas e sete casas.'],
 16:['Ciclo das marés',[12,20],'% por maré','A maré alterna a cada 4 s. Na maré alta, os atlantes sofrem menos dano. Na maré baixa, seus ataques básicos causam mais dano. Começa na maré alta.'],
 17:['Resgate',[12,19,27],'% de cura','Uma vez por equipe, quando um aliado é ferido e sobrevive com até 40% de Vida, um Campeão vivo o resgata, curando parte da Vida máxima do aliado. Cada Campeão vivo também recebe 10 de Energia.'],
 18:['Legado',[60,95,140],'% de força','Quando um aliado real cai, os Jovens Vingadores marcam o agressor. O primeiro golpe de cada integrante nessa vingança causa dano mágico adicional baseado no maior valor entre seu AD e PH. Uma marca por integrante de cada vez.'],
 19:['Contrato',[12,20,32],'Energia por recompensa','No início do combate, os Heróis de Aluguel escolhem o inimigo de maior Vida máxima. Quando ele cai, os integrantes vivos recebem Energia e curam 8% de sua própria Vida máxima. Um contrato por combate.'],
 20:['Ataque combinado',[55,85],'% de PH','Quando duas integrantes diferentes conjuram em sequência para a A-Force, a segunda lança um pulso nos dois inimigos mais próximos, causando dano mágico baseado no seu PH. Depois começa outra dupla.'],
 21:['Plano de contingência',[23,37,52],'% de redução','Enquanto um Iluminati estiver vivo, a primeira habilidade inimiga que acertar um aliado tem o dano daquele impacto reduzido. Os Iluminati preparam outro plano após 5 s.'],
 22:['Fogo cruzado',[8,14,22],'% de dano','Golpes diretos dos integrantes contra inimigos em outra coluna causam mais dano. Trocar de coluna durante o combate também recupera 7 de Energia, no máximo uma vez a cada 3 s por integrante.'],
 23:['Riposta feérica',[55,85,125],'% de força','Ao perder Vida para uma habilidade, o integrante prepara uma riposta. Seu próximo ataque básico que tirar Vida causa dano mágico extra baseado no maior entre AD e PH, e cura metade do dano extra que atingir a Vida. Recarga de 4 s.'],
 24:['Cinzas vivas',[9,15,22],'% da Vida do integrante','Cada integrante derrotado libera cinzas uma vez. As cinzas atingem inimigos a até uma casa com dano mágico e curam o aliado sobrevivente mais ferido. O valor base usa a Vida máxima do integrante que caiu.'],
 25:['Protocolo de ameaça',[4,7,10],'% da Vida máxima','Ataques básicos dos Ultimates contra um inimigo de maior Vida máxima deixam marcas nele. A terceira marca dispara um golpe mágico proporcional à Vida máxima do alvo, limitado a 250 de poder base, e reinicia a contagem.'],
 26:['Órbita cósmica',[50,80],'% de PH','A cada 5 s, o integrante vivo com maior PH lança energia entre o inimigo mais próximo e o mais distante. Cada alvo recebe um golpe mágico baseado no PH desse integrante.'],
 27:['Instinto de sobrevivência',[6,10],'% de velocidade por carga','A cada 20% de Vida máxima que um integrante perde pela primeira vez, ganha velocidade de ataque baseada no valor inicial até o fim da luta. Até quatro cargas. Curar não reinicia os marcos.'],
 28:['Munição perfurante',[50,75,110],'% de AD','No quarto ataque básico que tirar Vida, o integrante dispara outro projétil físico que ignora armadura. Atinge o primeiro inimigo atrás da vítima a até duas casas. Sem alvo atrás, atinge a própria vítima.'],
 29:['Linha de sucessão',[9,15,22],'% de redução','O integrante de maior Vida máxima começa coroado. Os outros aliados adjacentes a ele sofrem menos dano. Se cair, a coroa passa ao próximo integrante de maior Vida máxima, que recupera 10% de sua Vida máxima.'],
 30:['Segundo fôlego',[4,6,9],'% de Vida por pulso','Uma vez por combate, ao sofrer dano e sobreviver com até um terço da Vida, cada Imortal recupera esta porcentagem de sua Vida máxima por segundo durante 3 s.'],
 31:['Sequência marcial',[45,75,110],'% de AD','Três ataques básicos do mesmo artista que tirem Vida do mesmo inimigo completam um combo e causam um golpe físico extra. Trocar de alvo reinicia a sequência.'],
 32:['Tiro de cobertura',[75],'% de AD','Com os dois parceiros em campo, em qualquer posição, um ataque básico que tirar Vida chama um disparo de cobertura do parceiro vivo contra a mesma vítima. Cada parceiro pode dar cobertura a cada 3 s.'],
 33:['Impulso',[80],'% de AD','Percorrer ao menos duas casas carrega o próximo básico que tirar Vida. Ele causa dano físico adicional e recupera 8 de Energia. Só é possível guardar uma carga.'],
 34:['Reserva solar',[18,30],'% de PH por carga','Cada integrante armazena uma carga solar a cada 2 s, até três. Ao conjurar, consome todas e lança uma descarga mágica no alvo, baseada no PH e no número de cargas.']
};
for(const [key,[title,amounts,unit,description]] of Object.entries(trait65Rules)){
 const id=Number(key),def=traitDefs[id];
 if(def.thresholds.length!==amounts.length)throw Error('Patamares incompatíveis para '+def.name);
 Object.assign(def,{id65:id,stat:'trait65',amounts,summary:title+'. '+description,effect:title+'. '+description,
  values:amounts.map(n=>String(n).replace('.',',')+(unit.startsWith('%')?'':' ')+unit)});
}

let teams65=[],next65=0,inside65=false;
function alive65(u){return u&&u.hp>0&&!u.decoy&&!below48(u)}
function ready65(u){return alive65(u)&&!u.seed45&&!u.return45&&u.phaseStart==null}
function opponents65(u){return units.filter(v=>v.side!==u.side&&alive65(v))}
function allies65(u){return units.filter(v=>v.side===u.side&&alive65(v))}
function weakest65(group){return [...group].sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]}
function biggest65(group){return [...group].sort((a,b)=>b.max-a.max)[0]}
function members65(side,id){return (teams65[side]?.groups[id]||[]).filter(ready65)}
function potency65(u){return Math.max(u.atk,u.ap)}
function energy65(u,n){if(ready65(u))u.mana=Math.min(energyLimit(u),u.mana+n)}
function mark65(u,msg,color='#e6cc8c'){fx('label',u.pos,u.pos,color,msg)}
function pulse65(source,target,amount,magic,skipArmor=false){
 if(!alive65(target)||!(amount>0))return 0;
 const prev=inside65;inside65=true;
 try{fx('beam',source.pos,target.pos,magic?'#ab9cf7':'#f1ba70');return hit(source,target,amount,magic,false,true,skipArmor)}
 finally{inside65=prev}
}
function trait65Start(){
 teams65=[0,1].map(()=>({groups:{},quartet:0,eternals:0,airAt:0,planAt:0,novaAt:5,orbitAt:5,mists:[],ult:new Map()}));
 next65=0;inside65=false;
 for(const u of units){
  u.k65={lastPos:u.pos,steps:0,solar:0,sunAt:2};const side=teams65[u.side];
  for(const id of Object.keys(u.traits65||{}))(side.groups[id]??=[]).push(u);
 }
 for(const side of teams65){
  const hires=side.groups[19],royals=side.groups[29];
  if(hires?.length){side.contract=biggest65(opponents65(hires[0]));if(side.contract)mark65(side.contract,'Contrato')}
  if(royals?.length){side.crown=biggest65(royals);mark65(side.crown,'Coroa')}
  for(const u of side.groups[32]||[]){
   if(u.k65.partner)continue;
   const p=side.groups[32].find(v=>v.id!==u.id&&!v.k65.partner);
   if(p){u.k65.partner=p;p.k65.partner=u}
  }
 }
}

function trait65Damage(a,b,n,magic,basic,proc){
 if(!teams65[b.side]||a.side===b.side)return n;
 const as=a.traits65||{},bs=b.traits65||{},side=teams65[b.side],crown=side.crown;
 const high=Math.floor(elapsed/4)%2===0;
 if(bs[16]&&high)n*=1-bs[16]/100;
 if(as[16]&&basic&&!high)n*=1+as[16]/100;
 if(!proc&&as[22]&&a.pos%7!==b.pos%7)n*=1+as[22]/100;
 if(ready65(crown)&&crown!==b&&dist(crown.pos,b.pos)===1)n*=1-crown.traits65[29]/100;
 if(proc||inside65)return n;
 if(!basic&&elapsed>=side.planAt){
  const planner=members65(b.side,21)[0];
  if(planner){n*=1-planner.traits65[21]/100;side.planAt=elapsed+5;mark65(b,'Contingência')}
 }
 if(b.hp<=b.max*.5){
  const defender=members65(b.side,4).find(v=>v!==b&&dist(v.pos,b.pos)===1&&elapsed>=(v.k65.interceptAt||0));
  if(defender){defender.k65.interceptAt=elapsed+3;const part=n*defender.traits65[4]/100;mark65(defender,'Intervenção');pulse65(a,defender,part,magic);n-=part}
 }
 return n;
}

function fallen65(a,b){
 if(!b.k65||b.k65.rewarded||b.summon||(b.hp>0&&!b.decoy))return;
 b.k65.rewarded=true;
 const friends=teams65[b.side],foes=teams65[a.side];
 if(foes.contract===b){foes.contract=null;for(const v of members65(a.side,19)){energy65(v,v.traits65[19]);healUnit(v,v.max*.08);mark65(v,'Contrato cumprido')}}
 if(b.k65.exorcism?.until>=elapsed)for(const v of members65(b.k65.exorcism.side,13))healUnit(v,v.max*v.traits65[13]/100);
 for(const v of members65(b.side,18))v.k65.vengeance=a;
 if(b.traits65?.[24]){
  const amount=b.max*b.traits65[24]/100,ally=weakest65(allies65(b));
  if(ally)healUnit(ally,amount);fx('area',b.pos,b.pos,'#fe9348');
  for(const v of opponents65(b).filter(v=>dist(v.pos,b.pos)<=1))pulse65(b,v,amount,true);
 }
 if(friends.crown===b){
  friends.crown=biggest65(members65(b.side,29));
  if(friends.crown){healUnit(friends.crown,friends.crown.max*.1);mark65(friends.crown,'Sucessão')}
 }
}

function trait65Hit(a,b,d,magic,basic,proc,critical){
 if(!teams65[b.side]||!b.k65||a.side===b.side)return;
 const as=a.traits65||{},bs=b.traits65||{},ak=a.k65,bk=b.k65,side=teams65[a.side],def=teams65[b.side];
 if(d>0&&!basic&&!proc&&!inside65&&as[13])bk.exorcism={side:a.side,until:elapsed+4};
 fallen65(a,b);
 if(!(d>0))return;
 if(ready65(b)){
  if(bs[27]){const step=Math.min(4,Math.floor((1-b.hp/b.max+1e-8)*5)),previous=bk.scars||0;if(step>previous){b.speed+=(step-previous)*b.baseSpeed45*bs[27]/100;bk.scars=step}}
  if(bs[30]&&b.hp<=b.max/3&&!bk.secondWind){bk.secondWind=true;mark65(b,'Segundo fôlego');for(let i=1;i<=3;i++)later(i,()=>{if(ready65(b))healUnit(b,b.max*bs[30]/100)})}
  if(!def.rescued&&b.hp<=b.max*.4){
   const heroes=members65(b.side,17);if(heroes.length){def.rescued=true;healUnit(b,b.max*heroes[0].traits65[17]/100);heroes.forEach(v=>energy65(v,10));mark65(b,'Resgate')}
  }
 }
 if(!ak||proc||inside65)return;
 if(!basic&&bs[23]&&ready65(b)&&elapsed>=(bk.riposteAt||0)){bk.riposte=true;bk.riposteAt=elapsed+4}
 if(!ready65(a))return;
 if(!basic&&magic&&as[14]&&elapsed>=(ak.echoAt||0)){ak.echoAt=elapsed+1;later(.7,()=>pulse65(a,b,d*as[14]/100,true))}
 if(as[9]&&!bk.executed&&alive65(b)&&b.hp<=b.max*.35){bk.executed=true;pulse65(a,b,b.max*as[9]/100,false)}
 if(as[18]&&ak.vengeance===b){ak.vengeance=null;pulse65(a,b,potency65(a)*as[18]/100,true)}
 if(!basic)return;
 ak.hits=(ak.hits||0)+1;
 if(bs[6]&&ready65(b)){
  bk.absorbed=(bk.absorbed||0)+d;bk.received=(bk.received||0)+1;
  if(bk.received%3===0){const amount=bk.absorbed*bs[6]/100;bk.absorbed=0;pulse65(b,a,amount,true)}
 }
 if(as[8]&&ak.hits%3===0&&alive65(b)){
  const adjacent=opponents65(a).find(v=>v!==b&&dist(v.pos,b.pos)===1);
  for(const v of [b,adjacent].filter(Boolean)){v.rootUntil=Math.max(v.rootUntil||0,elapsed+as[8]);fx('area',v.pos,v.pos,'#cdd6eb')}
 }
 if(as[23]&&ak.riposte){ak.riposte=false;const bonus=pulse65(a,b,potency65(a)*as[23]/100,true);healUnit(a,bonus*.5)}
 if(as[25]&&b.max>a.max){
  const hits=(side.ult.get(b)||0)+1;side.ult.set(b,hits%3);
  if(hits===3)pulse65(a,b,Math.min(250,b.max*as[25]/100),true);
 }
 if(as[28]&&ak.hits%4===0){
  const beyond=opponents65(a).filter(v=>v!==b&&dist(v.pos,b.pos)<=2&&dist(a.pos,v.pos)===dist(a.pos,b.pos)+dist(b.pos,v.pos)).sort((x,y)=>dist(x.pos,b.pos)-dist(y.pos,b.pos))[0];
  pulse65(a,beyond||b,a.atk*as[28]/100,false,true);
 }
 if(as[31]){
  ak.combo=(ak.comboTarget===b?(ak.combo||0):0)+1;ak.comboTarget=b;
  if(ak.combo===3){ak.combo=0;pulse65(a,b,a.atk*as[31]/100,false)}
 }
 const partner=ak.partner;
 if(ready65(partner)&&elapsed>=(partner.k65.coverAt||0)&&alive65(b)){
  partner.k65.coverAt=elapsed+3;pulse65(partner,b,partner.atk*partner.traits65[32]/100,false);
 }
 if(as[33]&&ak.steps>=2){ak.steps=0;pulse65(a,b,a.atk*as[33]/100,false);energy65(a,8)}
}

function trait65Cast(u,target){
 if(!u.k65||!ready65(u)||!teams65[u.side])return;
 const v=u.traits65||{},k=u.k65,side=teams65[u.side],foes=opponents65(u);
 if(v[3]){
  const next=members65(u.side,3).filter(x=>x!==u).sort((a,b)=>a.mana/energyLimit(a)-b.mana/energyLimit(b))[0];
  energy65(next,v[3]);if(++side.quartet%4===0)for(const x of members65(u.side,3))healUnit(x,x.max*.08);
 }
 if(v[5]&&target&&elapsed>=side.airAt){
  const p=target.pos,amount=u.atk*v[5]/100;side.airAt=elapsed+7;effects.push({kind:'warning',a:p,b:p,t:elapsed,end:elapsed+1,color:'#fabc58'});
  later(1,()=>{fx('area',p,p,'#fabc58');for(const x of opponents65(u).filter(x=>dist(x.pos,p)<=1))pulse65(u,x,amount,false)});
 }
 if(v[7]&&!k.bifrost){
  k.bifrost=true;const far=foes.sort((a,b)=>dist(b.pos,u.pos)-dist(a.pos,u.pos))[0],ally=weakest65(members65(u.side,7)),amount=potency65(u)*v[7]/100;
  if(ally)healUnit(ally,amount);if(far)later(.3,()=>pulse65(u,far,amount,true));
 }
 if(v[10]&&!k.taught){k.taught=true;for(const x of members65(u.side,10))if(x!==u&&(x.k65.lessons||0)<3){x.k65.lessons=(x.k65.lessons||0)+1;x.atk+=v[10];x.ap+=v[10];mark65(x,'Lição')}}
 if(v[11]&&!k.mist){k.mist=true;side.mists.push({p:u.pos,amount:v[11],next:elapsed+1,left:4});fx('area',u.pos,u.pos,'#87dbb1')}
 if(v[12]&&++side.eternals%3===0){
  const x=biggest65(foes);if(x){mark65(u,'Uni-Mente');later(.25,()=>pulse65(u,x,u.ap*v[12]/100,true))}
 }
 if(v[20]){
  if(side.relay!=null&&side.relay!==u.id){side.relay=null;const near=opponents65(u).sort((a,b)=>dist(a.pos,u.pos)-dist(b.pos,u.pos)).slice(0,2);later(.3,()=>near.forEach(x=>pulse65(u,x,u.ap*v[20]/100,true)))}
  else side.relay=u.id;
 }
 if(v[34]&&k.solar>0){const amount=u.ap*k.solar*v[34]/100;k.solar=0;if(target)later(.3,()=>pulse65(u,target,amount,true))}
}

function trait65Tick(){
 if(elapsed<next65)return;next65=elapsed+.1;
 for(const [index,side] of teams65.entries()){
  if(side.groups[15]&&elapsed>=side.novaAt){
   side.novaAt+=5;const captain=members65(index,15).sort((a,b)=>b.mana/energyLimit(b)-a.mana/energyLimit(a))[0];
   if(captain){const far=opponents65(captain).sort((a,b)=>dist(b.pos,captain.pos)-dist(a.pos,captain.pos))[0];if(far)pulse65(captain,far,Math.min(7,Math.max(2,dist(captain.pos,far.pos)))*captain.traits65[15],true)}
  }
  if(side.groups[26]&&elapsed>=side.orbitAt){
   side.orbitAt+=5;const pilot=members65(index,26).sort((a,b)=>b.ap-a.ap)[0];
   if(pilot){const foes=opponents65(pilot).sort((a,b)=>dist(a.pos,pilot.pos)-dist(b.pos,pilot.pos));for(const x of new Set([foes[0],foes.at(-1)]))if(x)pulse65(pilot,x,pilot.ap*pilot.traits65[26]/100,true)}
  }
  if(side.mists.length){
   const pulses=new Map();
   for(const mist of side.mists)if(elapsed>=mist.next){
    mist.next+=1;mist.left--;fx('area',mist.p,mist.p,'#87dbb1');
    for(const x of units)if(x.side===index&&ready65(x)&&dist(x.pos,mist.p)<=2)pulses.set(x,Math.max(mist.amount,pulses.get(x)||0));
   }
   for(const [x,n] of pulses)energy65(x,n);
   side.mists=side.mists.filter(m=>m.left>0);
  }
 }
 for(const u of units){
  const k=u.k65,v=u.traits65;
  if(!k||!v||!ready65(u))continue;
  if(v[34]&&elapsed>=k.sunAt){k.sunAt+=2;k.solar=Math.min(3,k.solar+1)}
  if(u.pos!==k.lastPos){
   if(v[33])k.steps=Math.min(2,k.steps+dist(u.pos,k.lastPos));
   if(v[22]&&u.pos%7!==k.lastPos%7&&elapsed>=(k.flankAt||0)){k.flankAt=elapsed+3;energy65(u,7)}
   k.lastPos=u.pos;
  }
 }
}
