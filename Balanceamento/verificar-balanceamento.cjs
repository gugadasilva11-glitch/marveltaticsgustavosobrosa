#!/usr/bin/env node
'use strict';
// node verificar-balanceamento.cjs [--json] [pasta-do-jogo]
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const flags = process.argv.slice(2);
const directory = flags.find(s => !s.startsWith('--'));
const web = [directory, __dirname, path.join(__dirname,'web'), path.join(__dirname,'..','web')].filter(Boolean)
 .map(p=>path.resolve(p)).find(p=>fs.existsSync(path.join(p,'game.js')));
if (!web) throw Error('Informe o caminho da pasta que contém game.js.');

function runAudit() {
 const checks=[], issues=[], samples=[];
 function verify(condition,message){if(!condition)issues.push(message)}
 function suite(name,run){const before=issues.length;try{run()}catch(err){issues.push(name+': '+err.message)}checks.push({name,ok:issues.length===before})}
 suite('Funções de combate',()=>{
  for(const h of playable){
   const profile=combatProfile(h.i);
   verify(profile&&profile.role!=='Hydra'&&['hp','atk','ap','armor','mr','speed'].every(k=>Number.isFinite(profile[k])),h.name+' sem perfil de combate válido');
  }
  const {Brutamonte:t,Lutador:b,Mago:m,Atirador:a}=roleProfiles;
  verify(t.hp>b.hp&&b.hp>Math.max(m.hp,a.hp)&&t.armor>b.armor&&t.mr>b.mr,'Progressão defensiva inválida');
  verify(a.atk*a.speed>b.atk*b.speed&&b.atk*b.speed>t.atk*t.speed&&m.ap>Math.max(a.ap,b.ap,t.ap),'Progressão ofensiva inválida');
 });
 const byName=name=>playable.find(h=>h.name===name);
 suite('Elenco, custos e progressão das características',()=>{
  verify(playable.length===94,'O elenco deve conter 94 heróis.');
  verify(new Set(playable.map(h=>h.i)).size===94,'IDs repetidos no elenco.');
  const costs=[15,18,16,22,23];
  costs.forEach((n,i)=>verify(playable.filter(h=>h.cost===i+1).length===n,'Distribuição de custo '+(i+1)+' mudou.'));
  for(const h of playable){
   verify(new Set(h.teams).size>=2&&new Set(h.teams).size===h.teams.length,h.name+' precisa de pelo menos duas características distintas, sem duplicatas.');
   verify(h.teams.every(i=>traitDefs[i]?.members.includes(h)),h.name+' não consta de um dos grupos associados.');
   verify(h.energyCost>0&&h.range>0&&h.skill&&skillDescription({id:h.i,star:1}),h.name+' tem dados de combate incompletos.');
  }
  verify(traitDefs.some(d=>d.members.length<=3),'Falta uma característica pequena.');
  verify(traitDefs.some(d=>d.thresholds.includes(9)),'Falta um patamar 9.');
  for(const d of traitDefs){
   const n=d.members.length, thresholds=d.thresholds;
   verify(n>=1&&n<=8,d.name+': '+n+' integrantes naturais (o limite é 8).');
   verify(thresholds.length>0&&thresholds.every((v,i)=>Number.isInteger(v)&&v>=1&&(!i||v>thresholds[i-1])),d.name+' tem patamares inválidos.');
   verify(thresholds.every(v=>v<=n||v===9),d.name+' tem um patamar inacessível.');
   if(!thresholds.includes(9))continue;
   const emblem=emblems.indexOf(d.name),outsider=playable.find(h=>!d.members.includes(h));
   verify(n===8&&emblem!==-1,d.name+' exige 8 integrantes e um emblema para chegar a 9.');
   if(!outsider||emblem===-1)continue;
   const pieces=d.members.map((h,i)=>newUnit(h.i,i));
   const level8=tier(d.name,countTraits({pieces}));
   pieces.push(newUnit(d.members[0].i,8));verify(tier(d.name,countTraits({pieces}))===level8,d.name+' contou um herói repetido.');
   pieces[8]={...newUnit(outsider.i,8),gear:[recipe(8,emblem)]};
   verify(countTraits({pieces})[d.name]===9&&tier(d.name,countTraits({pieces}))===level8+1,d.name+' não ativou o patamar 9 com o emblema.');
  }
 });
 // Keep the actual game simulation. Only the browser UI, transition after combat,
 // and RNG are replaced. All trials use seeded identical opponents and gears.
 let seed=1;
 fightRandom=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 update=()=>{};finish=()=>{phase='end'};
 function fieldTrial(hero,trial=0,duel=false){
  seed=9127+trial;phase='prep';round=4;level=4;finished=false;
  me={idx:0,name:'Teste',pieces:[newUnit(hero.i,10),newUnit(hero.i===28?8:28,11)]};
  enemy={idx:1,name:'Oponente',pieces:[newUnit(33,10),newUnit(95,9),newUnit(96,16)]};
  if(duel){
   // Same-cost opponents across three seeds; alternate between frontline and backline.
   const rivals=playable.filter(h=>h.cost===hero.cost),line=trial===1?23:17;
   enemy.pieces=[newUnit(rivals[(trial*5)%rivals.length].i,10),newUnit(rivals[(trial*5+3)%rivals.length].i,line)];
  }
  players=[me,enemy];start();
  return [units[0],units[1],...units.filter(v=>v.side===1)];
 }
 function isolated(name){
  const [u,ally,a,b,c]=fieldTrial(byName(name));u.pos=38;ally.pos=39;a.pos=31;b.pos=30;c.pos=24;
  for(const v of units){v.from=v.pos;v.hp=v.max=5000;v.crit=0;v.dodge=0;v.mana=0;v.shield=0}
  return {u,ally,a,b,c};
 }
 function flush(seconds){
  const target=elapsed+seconds;
  while(elapsed<target){
   elapsed=Math.min(target,elapsed+.025);
   for(const e of [...effects])while(e.events?.length&&e.events[0].at<=elapsed)e.events.shift().apply();
   effects=effects.filter(e=>e.end>elapsed);
  }
 }
 function launch(f){cast(f.u,f.a,[f.a,f.b,f.c]);}
 suite('Descrição e cor do dano nas fichas',()=>{
  for(const h of roster)for(const star of [1,2,3]){
   const u={id:h.i,star},html=skillMarkup(u);
   verify(!html.includes('undefined')&&html.replace(/<[^>]*>/g,'')===skillDescription(u),h.name+' sem descrição válida');
   if([10,19,21,23,30,38,49,57,72,76,96,98].includes(h.i)){
    verify(!html.includes('causando dano'),h.name+' tem efeito de suporte');
    continue;
   }
   const magic=h.i===78||magicIds.has(h.i)&&h.i!==93;
   const expected=magic?'magic">causando dano mágico':'physical">causando dano físico';
   verify(html.includes(expected),h.name+' deve indicar '+expected);
  }
 });
 suite('Economia, juros e sequência nos duelos',()=>{
  verify([2,3,4,5,6].map(n=>payout74(0,0,n,null).base).join()==='2,2,3,4,5','Renda inicial');
  verify([9,10,19,20,37,49,50,100].map(interest74).join()==='0,1,1,2,3,4,5,5','Limites de juros');
  verify(payout74(29,0,6,true).total===9&&payout74(29,0,6,false).total===7,'Vitória precisa entrar antes dos juros');
  verify(payout74(50,5,6,true).total===14&&payout74(50,-5,6,false).total===13,'Sequência máxima');
  verify(payout74(50,5,6,null).streak===5&&payout74(50,5,6,null).total===12,'Preservar sequência no PvE');
  verify(payout74(50,-6,6,true).streak===1&&payout74(50,6,6,false).streak===-1,'Quebra de sequência');
  verify(xpSteps.slice(1,10).join()==='2,2,6,10,20,36,60,68,68','Custos de experiência');
  verify(odds.every(row=>row.reduce((sum,n)=>sum+n,0)===100)&&odds[7][3]===30&&odds[8][4]===15,'Probabilidades da loja');
  verify(stage74(8).stage===2&&stage74(8).step===4&&stage74(20).step===2,'Calendário');
 });
 suite('Progressão dos bots pela loja',()=>{
  const saved=Math.random;
  try{
   Math.random=fightRandom;
   for(let trial=0;trial<5;trial++){
    me={pieces:[]};players=[me,...Array.from({length:6},(_,i)=>({idx:i+1,hp:100,pieces:[]}))];shop=[];
    for(round=1;round<=22;round++){
     level=Math.min(10,round,trial===1?4:10);
     const cap=botLevel(round,level);
     for(const bot of players.slice(1)){
      recruitBot(bot);
      verify(bot.gold>=0&&bot.level<=cap&&bench(bot).length<=9,'Orçamento do bot');
      verify(poolStock74().every(n=>n>=0),'Estoque esgotado');
      verify(bot.pieces.every(u=>equipment(u).length<=3&&equipment(u).every(id=>itemNames[id])),'Equipamento inválido');
      if(round===8)verify(board(bot).flatMap(equipment).length===3,'Faltam itens no 2-4');
      verify(board(bot).length<=cap&&new Set(bot.pieces.map(u=>u.pos)).size===bot.pieces.length,'Formação irregular na rodada '+round);
      verify(bot.pieces.every(u=>odds[cap-1][roster[u.id].cost-1]>0),'Custo bloqueado na rodada '+round);
      if(round===4)verify(cap===3&&bot.pieces.every(u=>roster[u.id].cost<=2),'Custo acima de 2 no primeiro duelo');
     }
    }
   }
  }finally{Math.random=saved}
 });
 suite('Ataques básicos físicos em todas as classes, Hydra e Sentinela',()=>{
  const rows=[...playable,...[33,95,96,97,98].map(i=>roster[i])];
  for(const h of rows){
   const f=isolated(playable.includes(h)?h.name:'Ciclope'),{u,a}=f;
   Object.assign(u,{id:h.i,summon:h.i===98,atk:100,ap:800,physical:1,gear:[],crit:0,cleave:0,traits65:{},quarry:null});
   Object.assign(a,{armor:100,mr:0,dodge:0,traits65:{}});
   basicAttack(u,a,[a]);flush(.62);
   verify(a.max-a.hp===50&&u.physicalDealt===50&&u.basicDealt===50&&!u.magicDealt,h.name+' deve usar AD contra armadura');
   verify(effects.some(e=>e.kind==='label'&&e.color==='#ff683b'&&e.value==='50'),h.name+' sem indicador de dano físico');
  }
  const {u,a}=isolated('Ciclope');
  Object.assign(u,{atk:100,physical:1,crit:0,traits65:{}});
  Object.assign(a,{armor:0,mr:100,traits65:{}});
  verify(hit(u,a,100,true,true)===100,'Um ataque básico marcado como mágico deve continuar físico');
  verify(basicHit(u,a,.75,true)===75,'Disparo secundário deve usar dano físico');
  verify(hit(u,a,100,true)===50&&u.magicDealt===50,'Habilidades mágicas devem respeitar a resistência mágica');
 });

 suite('Super Inteligência: trio, reserva, patamares e bônus da equipe',()=>{
  const trio=['Professor X','Homem de Ferro','Senhor Fantástico'].map((name,i)=>newUnit(byName(name).i,i));
  const counts=pieces=>countTraits({pieces});
  verify(intellectBonus(counts([trio[0],trio[1],{...trio[1],pos:2},{...trio[2],pos:28}]))===0,'Uma cópia repetida ou um reserva ativou o trio.');
  verify(intellectBonus(counts(trio))===.02,'O trio sozinho deve ativar +2%.');
  const countsAtTier={'Super Inteligência':3,'Vingadores':5,'X-Men':1};
  verify(intellectBonus(countsAtTier)===.04,'Patamares da mesma característica contaram mais de uma vez.');
  const reed=byName('Senhor Fantástico'),other=playable.find(h=>h!==reed&&h.teams.includes(3));
  const teammate=newUnit(other.i,3);phase='prep';finished=false;round=4;level=4;
  me={idx:0,name:'Trio',pieces:[...trio,teammate]};enemy={idx:1,name:'Controle',pieces:[newUnit(33,0)]};players=[me,enemy];start();
  const ally=units.find(u=>!u.side&&u.id===other.i),target=units.find(u=>u.side);
  verify(units.filter(u=>!u.side).every(u=>u.intellect===.04)&&!target.intellect,'O bônus do Quarteto e do trio deve valer para todos os aliados e somente para eles.');
  const s=stats(teammate);
  verify(ally.atk===s.atk*1.04&&ally.ap===s.ap,'O bônus deve elevar o ataque físico e preservar a escala de cura do PH.');
  verify(effectiveDefense(ally,false,[])===ally.armor*1.04&&effectiveDefense(ally,true,[])===ally.mr*1.04,'Armadura ou resistência mágica incorreta.');
  target.mr=0;target.hp=target.max=1000;ally.crit=0;
  verify(hit(ally,target,100,true)===104,'O bônus de dano mágico não foi aplicado ao dano real.');
 });
 suite('Oito habilidades com efeitos distintos',()=>{
  let f=isolated('Viúva Negra');f.a.mana=36;launch(f);flush(.5);verify(f.u.mana===14&&f.a.mana<36,'Viúva não transferiu Energia.');
  f=isolated('Gavião Arqueiro');f.c.pos=9;const distance=dist(f.u.pos,f.c.pos);launch(f);flush(.55);verify(dist(f.u.pos,f.c.pos)<distance&&f.c.hp<f.c.max,'Flecha de cabo não puxou e feriu o alvo distante.');
  f=isolated('Mantis');f.ally.hp=200;launch(f);const initialHeal=f.ally.hp;flush(2.1);verify(initialHeal>200&&f.ally.hp>initialHeal&&f.a.hp===f.a.max,'O vínculo empático não curou em pulsos.');
  f=isolated('Harpia');f.b.pos=f.b.from=32;verify(f.u.range===1&&strikeKind(f.u,false)==='staff','Harpia deve usar bastão na linha de frente.');const baseSpeed=f.u.speed;launch(f);flush(1);verify(f.a.hp<f.a.max&&[f.b,f.c].some(v=>v.hp<v.max)&&f.u.speed>baseSpeed,'Bastões não atingiram dois alvos e aceleraram a Harpia.');flush(4.2);verify(Math.abs(f.u.speed-baseSpeed)<.0001,'A aceleração da Harpia não expirou.');
  f=isolated('Fera');const startPos=f.u.pos;launch(f);flush(.6);verify(f.u.pos!==startPos&&f.u.shield>0&&f.a.hp<f.a.max,'Salto do Fera não reposicionou e protegeu.');
  f=isolated('Jessica Jones');f.a.shield=50;launch(f);flush(.6);verify(!f.a.shield&&f.u.shield===50&&f.a.hp<f.a.max,'Jessica não rompeu o escudo antes do golpe.');
  f=isolated('Miles Morales');launch(f);verify(f.u.evade&&f.u.venomCharge>0,'Miles não preparou camuflagem e descarga.');basicAttack(f.u,f.a,[f.a,f.b,f.c]);flush(1);verify(!f.u.venomCharge&&[f.b,f.c].some(v=>v.hp<v.max),'A descarga de Miles não saltou entre alvos.');
  f=isolated('Namor');f.b.pos=neighbors(f.a.pos).find(p=>p!==f.u.pos&&p!==f.ally.pos);f.c.pos=neighbors(f.b.pos).find(p=>dist(f.a.pos,p)===2);launch(f);flush(1.2);verify([f.a,f.b,f.c].every(v=>v.hp<v.max&&v.stun===0),'A maré de Namor não atingiu os três alvos sem atordoamento.');
 });
 suite('Confusão Mental: alvo, estrelas, dano aliado e fim do controle',()=>{
  const hero=byName('Professor X');
  verify(hero.cost===5&&hero.skill==='Confusão Mental','Custo ou habilidade incorreta para Xavier.');
  for(let star=1;star<=3;star++){
   const f=isolated(hero.name),victim=f.c;
   const spare={...f.a,pos:23,from:23};units.push(spare);
   for(const u of units){u.stun=100;u.atk=300;u.damageDone=0}
   Object.assign(victim,{atk:50,damageDone:400,stun:0,range:8,speed:1.6,cd:0,mana:energyLimit(victim)});
   f.u.star=star;launch(f);flush(.5);
   const status=victim.confusion;
   verify(!!status,'O líder em dano causado foi ignorado.');if(!status)continue;
   const chosen=status.targets.slice(),pool=[f.a,f.b,spare];
   verify(new Set(chosen).size===star&&chosen.every(v=>pool.includes(v)),'Quantidade, equipe ou identidade dos alvos incorreta.');
   verify(Math.abs(status.until-3.425)<.04,'A duração não é de três segundos a partir do impacto.');
   const before=units.map(v=>v.hp);
   for(let i=0;i<55;i++)tick(.05);
   for(const [i,u] of units.entries())verify(chosen.includes(u)?u.hp<before[i]:u.hp===before[i],'Dano do controlado no alvo incorreto em '+star+' estrelas.');
   verify(victim.mana===energyLimit(victim),'O controlado conjurou durante a confusão.');
   for(let i=0;i<14;i++)tick(.05);
   verify(!victim.confusion&&victim.target?.side!==victim.side,'Não retomou a equipe adversária após o controle.');
  }
  const f=isolated(hero.name);f.a.damageDone=999;f.a.spellGuard=true;launch(f);flush(.6);
  verify(!f.a.confusion&&!f.a.spellGuard,'Escudo de habilidade não bloqueou Confusão Mental.');
  f.b.hp=0;f.c.hp=0;cast(f.u,f.a,[f.a]);flush(.6);verify(!f.a.confusion,'Inimigo sozinho não pode atacar a si mesmo.');
 });
 const stuns=new Set();
 suite('Atordoamento direto por habilidade',()=>{
  for(const h of playable){
   const f=isolated(h.name);
   // Force collision for Kate; keep all four initial combo hits in range for Shang-Chi.
   if(h.slug==='KateBishop'){const away=neighbors(f.a.pos).filter(n=>dist(f.u.pos,n)>dist(f.u.pos,f.a.pos)).sort((x,y)=>Math.abs(x%7-f.a.pos%7)-Math.abs(y%7-f.a.pos%7));f.b.pos=away[0]}
   launch(f);
   for(let i=0;i<60;i++){flush(.05);if([f.a,f.b,f.c].some(v=>v.stun>elapsed))stuns.add(h.name)}
  }
  verify(stuns.size<=5,'Mais de cinco fichas aplicam atordoamento direto no cenário de teste: '+[...stuns].join(', '));
 });
 suite('Combate simulado para cada custo e herói',()=>{
  for(const h of playable){
   let damage=0,survival=0,duelDamage=0,duelWins=0;
   for(let j=0;j<3;j++){
    const [u]=fieldTrial(h,j);
    for(let step=0;step<360&&phase==='fight';step++)tick(.05);
    verify(units.every(v=>Number.isFinite(v.hp)&&Number.isFinite(v.mana)&&v.hp>=0&&v.pos>=0&&v.pos<70&&v.mana>=0&&v.mana<=energyLimit(v)+.001),h.name+': Vida, Energia ou posição inválida.');
    damage+=u.damageDone||0;survival+=Math.max(0,u.hp)/u.max;
    const [contender]=fieldTrial(h,j,true);
    for(let step=0;step<860&&phase==='fight';step++)tick(.05);
    verify(units.every(v=>Number.isFinite(v.hp)&&Number.isFinite(v.mana)&&Number.isFinite(v.atk)&&Number.isFinite(v.ap)),h.name+': valor inválido no duelo.');
    duelDamage+=contender.damageDone||0;
    const health=side=>units.filter(v=>v.side===side).reduce((sum,v)=>sum+v.hp,0);
    if(health(0)>health(1))duelWins++;
   }
   samples.push({hero:h.name,cost:h.cost,damage:Math.round(damage/3),remainingHP:Math.round(survival/3*100),duelDamage:Math.round(duelDamage/3),duelWins});
  }
 });
 return {heroes:playable.length,traits:traitDefs.map(d=>({name:d.name,members:d.members.length,tiers:d.thresholds})),checks,stuns:[...stuns],trials:samples.length*6,samples,issues};
}

const noop=()=>{};
const elem=()=>({addEventListener:noop,append:noop,replaceChildren:noop,setAttribute:noop,removeAttribute:noop,getContext:()=>({}),classList:{add:noop,remove:noop,contains:()=>false}});
const elements=new Map();
const context=vm.createContext({MutationObserver:class{observe(){}},console,Image:class{},document:{body:elem(),getElementById:id=>{if(!elements.has(id))elements.set(id,elem());return elements.get(id)},createElement:elem,addEventListener:noop},window:{addEventListener:noop},matchMedia:()=>({matches:false}),requestAnimationFrame:noop,clearTimeout:noop,setInterval:noop,fetch:()=>Promise.resolve({ok:false}),localStorage:{getItem:()=>null}});
for(const file of ['heroes.js','expansion.js','rules.js','effects.js','items.js','forge.js','gear-combat.js','abilities.js','game.js','duelo.js']){
 vm.runInContext(fs.readFileSync(path.join(web,file),'utf8'),context,{filename:file});
}
const report=vm.runInContext('('+runAudit.toString()+')()',context);
if(flags.includes('--json'))console.log(JSON.stringify(report,null,2));
else{
 console.log('MARVEL TATICS · AUDITORIA DE BALANCEAMENTO');
 console.log(report.heroes+' heróis | '+report.traits.length+' características | '+report.trials+' combates simulados');
 report.checks.forEach(c=>console.log((c.ok?'OK    ':'FALHA ')+c.name));
 console.log('Atordoamento observado: '+report.stuns.join(', '));
 for(let cost=1;cost<=5;cost++){
  const group=report.samples.filter(h=>h.cost===cost).sort((a,b)=>b.damage-a.damage);
  if(group.length)console.log('Custo '+cost+' | maior dano médio neste cenário: '+group[0].hero+' ('+group[0].damage+' contra a Hydra)');
 }
 console.log('Por herói: 3 combates de até 18 s contra a Hydra e 3 duelos de até 43 s contra duplas do mesmo custo. --json inclui dano médio e vitórias na amostra. Cura, proteção e utilidade precisam de avaliação própria.');
 report.issues.forEach(s=>console.log('  • '+s));
}
if(report.issues.length)process.exitCode=1;
