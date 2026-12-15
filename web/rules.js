// These same tier definitions drive combat, the field panel and the guide.
roster.push({i:32,name:'Vampira',cl:3,cost:3,a:'#448958',b:'#ffda65',h:'#885a37',skill:'Toque de absorção',action:'absorb',team:1,teams:[1]});
roster.push({i:33,name:'Capanga da Hydra',npc:true,cl:5,cost:0,a:'#27694c',b:'#f1c02d',h:'#296343',skill:'Rajada de pistola',action:'punch',teams:[]});
descriptions.absorb='Drena o alvo com dano mágico e recupera metade do dano causado.';
teams.splice(0,teams.length,...expansionTeams);
for(const row of expansionData){
 let h=roster.find(hero=>hero.name===row.name);
 if(!h){
  const color=['#efaa55','#9fb7ec','#73d4c2','#c780cb','#e2c675'][row.cost-1];
  h={...row,action:row.slug,a:color,b:color,h:color,team:row.teams[0]}; roster.push(h);
  descriptions[h.action]=row.effect;
 }else{h.teams=row.teams;h.cost=row.cost;h.tank=h.cl===2;h.range=[3,4,1,1,1,3][h.cl]}
}
const playable=roster.filter(h=>!h.npc);
const magicIds=new Set([1,3,4,6,8,12,13,14,17,20,21,23,24,32]);
const traitStats={
 physical:['%','de dano físico.'],hybrid:['','de dano de ataque e poder de habilidade.'],
 manaGain:['','de Energia por ataque.'],barrier:['%','da Vida máxima como escudo inicial por 6 s.'],
 leech:['%','de cura sobre o dano causado.'],crit:['%','de chance de crítico.'],
 defenses:['','de armadura e resistência mágica.'],adBonus:['','de dano de ataque.'],
 dodge:['%','de esquiva.'],apBonus:['','de poder de habilidade.'],
 openingMana:['','de Energia no início do combate.'],speedBonus:['%','de velocidade de ataque.'],
 lowLeech:['%','de cura sobre o dano causado enquanto estiver abaixo de metade da Vida.'],
 partnerShield:['%','da Vida máxima como escudo por 6 s se os parceiros começarem adjacentes.'],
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
function memberAbility(h){
 return '<b>'+h.name+' · '+h.skill+'</b><span>'+abilityDescription(h)+'</span>';
}
// Keep shop, tooltip, roster and trait portraits on the same cache key.
function heroPortraitURL(id){return 'card-'+id+'.webp?v=portraits63'}
function traitGallery(d,compact=false){
 const members=d.members.slice().sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
 const owned=me&&!document.body.classList.contains('inLobby')?new Set(me.pieces.map(u=>u.id)):null;
 const icons=members.map((h,i)=>'<button type="button" class="memberIcon'+(owned&&!owned.has(h.i)?' missing':'')+'" data-member="'+h.i+'" aria-pressed="'+(!compact&&i===0)+'" aria-label="'+h.name+'"><img src="'+heroPortraitURL(h.i)+'" alt="" loading="lazy"><span>'+h.name+'</span></button>').join('');
 return '<section class="traitGallery">'+(compact?'':'<b>Heróis ('+members.length+')</b>')+'<div class="memberGrid">'+icons+'</div><div class="memberSkill" aria-live="polite"'+(compact?' hidden':'')+'>'+(compact?'':memberAbility(members[0]))+'</div></section>';
}
function synergyInfo(d,count){
 const active=tier(d.name,{[d.name]:count});return '<p>'+d.thresholds.map((n,i)=>'<span class="tier '+(i+1===active?'live':'')+'">'+n+' → '+d.values[i]+tierNote(d,n)+'</span>').join(' ')+'</p>'+d.effect+traitGallery(d);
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
Object.assign(descriptions,{hydraShot:'Dispara um tiro de pistola no alvo atual.',hydraRifle:'Dispara três tiros curtos na direção do mesmo alvo.',hydraGuard:'Ergue o escudo, provoca os inimigos e protege os aliados adjacentes.',hydraBomb:'Marca a casa do alvo. A granada explode após um segundo e atinge quem estiver a até uma casa da marca.'});
function hydraWave(n){
 const patrols=[[[33,10]],[[96,10],[95,23]],[[96,9],[33,11],[97,24]]];
 return {name:['Recruta da Hydra','Linha de contenção da Hydra','Demolição da Hydra'][n-1],idx:-1,hp:100,pieces:patrols[n-1].map(([id,pos])=>({id,pos,star:1,item:null}))}
}

// Base energy per roster entry; temporary first-cast penalties live on combat units.
const energyCosts=[86,108,112,62,136,76,142,65,85,58,104,66,74,120,114,69,81,88,64,72,110,90,101,106,94,116,61,68,95,78,130,70,92,100];
for(const hero of roster)hero.energyCost=energyCosts[hero.i]??(58+hero.cost*9+hero.i%19);
function energyLimit(u){return u.manaLimit??roster[u.id].energyCost}
function energyNow(u){
 const limit=energyLimit(u);
 if(u.summon)return u.mana??40;
 return Math.min(limit,u.mana??(has(u,44)?limit:gearMods(u).mana));
}

for(const h of playable)if(['NovaSamAlexander','Magik','Shuri','Crystal','MilesMorales','Sunspot','Wong','Namora','Sersi','BrotherVoodoo','DoctorStrange','Nova','BlackBolt','Ikaris','GhostRider','Wiccan','CaptainMarvel','Spectrum','BlueMarvel','SpiderWoman','Magneto','ProfessorX','SilverSurfer','IraniRael'].includes(h.slug))magicIds.add(h.i);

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
 [7,8,1.24,1.15,.30,10], [16,7,1.12,1.30,.25,10], [17,8,1.16,1.22,.25,10],
 [30,7,1.17,1.17,.25,10], [39,7,1.22,1.13,.27,10],
 [48,8,1.20,1.18,.30,10], [51,8,1.23,1.12,.32,10], [60,8,1.24,1.10,.25,10],
 [61,7,1.13,1.20,.35,10], [63,7,1.15,1.19,.25,10], [64,8,1.20,1.13,.25,10],
 [75,7,1.15,1.23,.25,10]
].map(([id,range,atk,speed,crit,energy])=>{
 const h=roster[id];h.range=range;
 const profile={...roleProfiles.Atirador,atk,speed,crit,energy,range};
 profileByName.set(h.name,profile);return [id,profile];
}));

function abilityDescription(h){return h.i===17?'Os tiros básicos causam dano físico e podem dar crítico. O canhão causa dano mágico ao alvo e aos inimigos nas casas vizinhas.':descriptions[h.action]}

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
 [5,'Energia Cinética','orbit','Armazena 25% da Vida perdida. Ao perder 30% da Vida máxima acumulada, descarrega a energia como dano mágico nos inimigos a até 2 casas.','Descarga em área'],
 [4,'Digno','hammer','Cada outro aliado eliminado aumenta o ataque e o poder de habilidade em 10% dos valores iniciais até o fim do combate. Invocações não contam.','Até 5 acúmulos'],
 [91,'Quebra da Quarta Parede','refresh-cw','Sobrevive ao primeiro golpe fatal com 1 de Vida. Após 0,7 s, recupera 35% da Vida máxima. Pode ser derrotado durante a espera.','Uma vez por combate'],
 [32,'Absorção','hand','Ao causar dano com Toque de absorção, rouba 15% do ataque e do poder de habilidade do alvo por 4 s. Um alvo de cada vez, sem acumular.','15% por 4 s'],
 [20,'Renascimento','sun','Ao sofrer dano fatal, vira uma muda com 15% da Vida máxima por 2,5 s. Se sobreviver, volta com pelo menos 40% de Vida. A muda permanece como alvo.','Uma vez por combate'],
 [17,'Arsenal do Rocket','rocket','A cada quatro ataques básicos, o disparo explode e causa 70% do ataque como dano físico adicional ao alvo e aos inimigos a 1 casa dele.','Explosão no 4º tiro']
]){
 const h=roster[id],d={name,stat:'unique',members:[h],effect,summary:effect,thresholds:[1],values:[amount],amounts:[1]};
 const index=teams.push(name)-1;
 h.teams=[...h.teams,index];
 traitDefs.push(d);traitByName.set(name,d);unique45.set(id,d);
 if(typeof teamPictograms!=='undefined')teamPictograms[index-6]=icon;
}
descriptions[roster[91].action]='Alterna entre pistolas à distância e katanas no corpo a corpo. Ataca duas vezes.';

magicIds.delete(34);
