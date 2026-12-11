// These same tier definitions drive combat, the field panel and the guide.
roster.push({i:32,name:'Vampira',cl:3,cost:3,a:'#448958',b:'#ffda65',h:'#885a37',skill:'Toque de absorção',action:'absorb',team:1,teams:[1]});
roster.push({i:33,name:'Capanga da Hydra',npc:true,cl:5,cost:0,a:'#27694c',b:'#f1c02d',h:'#296343',skill:'Rajada de pistola',action:'punch',teams:[]});
descriptions.absorb='Drena o alvo com dano mágico e recupera metade do dano causado.';
const playable=roster.filter(h=>!h.npc);
const magicIds=new Set([1,3,4,6,8,11,12,13,14,17,20,21,23,24,32]);
const traitDefs=[
 [teams[0],[2,4,6,8],['+8%','+16%','+24%','+32%'],'de dano físico nos ataques e habilidades dos Vingadores.'],
 [teams[1],[3,5,7,9],['+10','+20','+30','+40'],'de AD e de Poder de Habilidade para cada X-Men.'],
 [teams[2],[2,4,6],['+2','+4','+6'],'de Mana por ataque para os Guardiões.'],
 [teams[3],[2,4],['12%','24%'],'da Vida máxima como escudo inicial para o Quarteto.'],
 [teams[4],[2,4],['8%','16%'],'de cura sobre o dano causado pelos Defensores.'],
 [teams[5],[2,3],['+10%','+20%'],'de chance de crítico para agentes da S.H.I.E.L.D.'],
 [classes[0],[2,4,6],['+3','+6','+9'],'de Mana por ataque para os Táticos.'],
 [classes[1],[2,4,6],['+15','+30','+45'],'de Poder de Habilidade para os Detonadores.'],
 [classes[2],[2,4,6],['+18','+36','+54'],'de Armadura e Resistência Mágica para os Brutamontes.'],
 [classes[3],[1,3,5,7],['20%','28%','36%','44%'],'de esquiva contra ataques básicos para os Infiltradores.'],
 [classes[4],[1,3,5,6],['1 casa','2 casas','3 casas','4 casas'],'adjacente(s) ao alvo recebem 45% do ataque. Cada 2 Infiltradores aliados acrescentam 1 casa, até 6.'],
 [classes[5],[1,2],['+5','+10'],'de AD e de Poder de Habilidade para os Generalistas.']
].map(([name,thresholds,values,effect])=>{
 const members=playable.filter(h=>h.teams.some(t=>teams[t]===name)||classes[h.cl]===name);
 return {name,members,thresholds:thresholds.filter(n=>n<=members.length),values,effect};
});
function countTraits(player){
 const counts={};
 const grouped=new Map();
 for(const u of board(player)){if(roster[u.id].npc)continue;const names=grouped.get(u.id)||new Set();for(const name of withEmblems(u))names.add(name);grouped.set(u.id,names)}
 for(const names of grouped.values())for(const name of names)counts[name]=(counts[name]||0)+1;
 return counts
}
function tier(name,counts){return traitDefs.find(d=>d.name===name).thresholds.filter(n=>n<=(counts[name]||0)).length}
function bonuses(h,counts,names=new Set([...h.teams.map(i=>teams[i]),classes[h.cl]])){
 const tm=i=>names.has(teams[i])?tier(teams[i],counts):0,cl=i=>names.has(classes[i])?tier(classes[i],counts):0;
 const brute=18*cl(2),flex=5*cl(5)+10*tm(1);
 return {adBonus:flex,apBonus:flex+15*cl(1),armor:20+brute,mr:20+brute,dodge:[0,.2,.28,.36,.44][cl(3)],crit:.15+.10*tm(5),physical:1+.08*tm(0),manaGain:19+3*cl(0)+2*tm(2),leech:.08*tm(4),barrier:.12*tm(3),cleave:cl(4)?Math.min(6,cl(4)+Math.floor((counts[classes[3]]||0)/2)):0}
}
function synergyInfo(d,count){
 const active=tier(d.name,{[d.name]:count});return '<b>'+badge(d.name)+' '+d.name+'</b><p>'+d.thresholds.map((n,i)=>'<span class="tier '+(i+1===active?'live':'')+'">'+n+' → '+d.values[i]+'</span>').join(' ')+'</p>'+d.effect+'<p>'+d.members.map(h=>h.name).join(' · ')+'</p>';
}
function showSynergies(){
 const counts=countTraits(me);$('inside').innerHTML='<h2>Guia de sinergias</h2><p>Cada herói diferente em campo conta uma vez por característica. Vale o maior patamar alcançado.</p>'+[classes,teams].map((names,i)=>'<h3>'+(i?'Equipes':'Classes de combate')+'</h3>'+names.map(name=>'<article class="rule">'+synergyInfo(traitDefs.find(d=>d.name===name),counts[name]||0)+'</article>').join('')).join('');
 if(!$('modal').open)$('modal').showModal();
}
function hydraWave(n){return {name:['Patrulheiro da Hydra','Patrulha da Hydra','Esquadrão da Hydra'][n-1],idx:-1,hp:100,pieces:(n===1?[3]:n===2?[2,4]:[1,3,5]).map(pos=>({id:33,pos,star:1,item:null}))}}


// Base energy per roster entry; temporary first-cast penalties live on combat units.
const energyCosts=[86,108,112,62,136,76,142,65,85,58,104,66,74,120,114,69,81,88,64,72,110,90,101,106,94,116,61,68,95,78,130,70,92,100];
for(const hero of roster)hero.energyCost=energyCosts[hero.i];
function energyLimit(u){return u.manaLimit??roster[u.id].energyCost}
function energyNow(u){
 const limit=energyLimit(u);
 return Math.min(limit,u.mana??(has(u,44)?limit:gearMods(u).mana));
}
