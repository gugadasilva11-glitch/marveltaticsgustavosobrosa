#!/usr/bin/env node
'use strict';
// Run from the release folder or beside the game scripts. Only built-in Node modules.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads');
const zlib=require('node:zlib');
const gameFiles=['heroes.js','expansion.js','rules.js','effects.js','items.js','forge.js','gear-combat.js','abilities.js','game.js','duelo.js'];
const comparisons=['Dominó','Tremor — Daisy Johnson','Coração de Ferro'];

function buildEngine(web,entry=leagueEngine){
 const noop=()=>{},element=()=>({addEventListener:noop,append:noop,replaceChildren:noop,setAttribute:noop,removeAttribute:noop,getContext:()=>({}),classList:{add:noop,remove:noop,contains:()=>false}});
 const cache=new Map();
 const document={body:element(),getElementById(id){if(!cache.has(id))cache.set(id,element());return cache.get(id)},createElement:element,addEventListener:noop};
 const sources=gameFiles.map(name=>fs.readFileSync(path.join(web,name),'utf8'));
 // Local trusted release scripts. Browser event handlers never run inside the simulator.
 const load=new Function('document','window','Image','setInterval','fetch','localStorage','matchMedia','requestAnimationFrame','Math',
  'const MutationObserver=class{observe(){}};'+sources.join('\n')+'\nreturn ('+entry.toString()+')()');
 return load(document,{addEventListener:noop},class{},noop,()=>Promise.resolve({ok:false}),{getItem:()=>null},()=>({matches:false}),noop,Object.create(Math));
}

function leagueEngine(){
 function hash(...words){let x=0x9e3779b9;for(const w of words){x=Math.imul((x^w)>>>0,0x85ebca6b);x^=x>>>13;x=Math.imul(x,0xc2b2ae35);x^=x>>>16}return x>>>0}
 function stream(...words){let state=hash(...words);return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}}
 function shuffled(xs,random){xs=xs.slice();for(let i=xs.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]]}return xs}
 const idsByCost=Array.from({length:5},(_,i)=>playable.filter(h=>h.cost===i+1).map(h=>h.i));
 const byName=new Map(playable.map(h=>[h.name,h.i]));
 const originalDistance=dist,distances=Array.from({length:70},(_,i)=>Array.from({length:70},(_,j)=>originalDistance(i,j)));
 dist=(a,b)=>distances[a][b];
 let combatRng,componentRng,stock,focus,campaignSeed,encounters,ghosts;
 const styles=['econômico','pressão','busca de cópias'];
 const copies=u=>3**(u.star-1);
 update=()=>{};fightRandom=()=>combatRng();
 finish=()=>{phase='end'};
 dropComponent=u=>{
  if(!roster[u.id].npc||u.decoy||u.side!==1||round>3||u.dropped)return;
  u.dropped=true;me.hydraDrops++;me.inventory.push(rollHydraComponent(componentRng));
 };
 function saveAgent(p){p.gold=gold;p.xp=xp;p.level=level;p.shop=shop;p.inventory=bag.map(v=>v.id)}
 function selectAgent(p){me=p;shop=p.shop;gold=p.gold;xp=p.xp;level=p.level;phase='prep';bag.length=0;for(const id of p.inventory)grant(id)}
 function targetBonus(p,id){return p.idx===focus&&p.target===id}
 function extraTraits(p,id,squad){
  const traits=roster[id].teams;
  return traits.reduce((sum,i)=>{
   const count=squad.reduce((n,x)=>n+Number(x!==id&&roster[x].teams.includes(i)),0);
   const next=traitDefs[i].thresholds.includes(count+1);
   return sum+Math.min(count,3)*.35+(next?1.2:0)+(p.affinity.includes(i)?.65:0);
  },0);
 }
 function value(p,u,ids){
  const h=roster[u.id];
  return h.cost*.9+(u.star-1)*4.8+equipment(u).length*.5+extraTraits(p,u.id,ids)+(targetBonus(p,u.id)?3.3:0)+p.taste[u.id];
 }
 function assignBoard(p){
  const chosen=[],ids=[],rest=p.pieces.slice(),size=Math.min(rest.length,cap());
  while(chosen.length<size){
   let best=-Infinity,index=0;
   for(const [i,u] of rest.entries()){
    let score=value(p,u,ids)-(ids.includes(u.id)?4:0);
    if(!chosen.some(x=>roster[x.id].range<3)&&roster[u.id].range<3)score+=1.1;
    if(score>best){best=score;index=i}
   }
   const [u]=rest.splice(index,1);chosen.push(u);if(!ids.includes(u.id))ids.push(u.id);
  }
  const used=new Set();
  const positions=[p.columns,p.columns.slice().reverse()];
  for(const u of chosen.sort((a,b)=>roster[a.id].range-roster[b.id].range)){
   const front=roster[u.id].range<3;
   const rows=front?[0,1,2,3]:[3,2,1,0],cols=positions[front?0:1];
   for(const n of rows.flatMap(r=>cols.map(c=>7*r+c)))if(!used.has(n)){u.pos=n;used.add(n);break}
  }
  rest.forEach((u,i)=>u.pos=28+i);
  if(rest.length>9)throw Error('Reserva excedida.');
 }
 function promoteItems(p){
  // Use the same recipes, emblems, limits and displacement rules as a player.
  let pending=bag.slice();bag.length=0;
  for(const entry of pending){
   const ids=[...new Set(board(p).map(u=>u.id))];
   const candidates=board(p).filter(u=>!combinePlan(u,entry.id).error);
   const rank=u=>{
    const gear=equipment(u),h=roster[u.id],matches=gear.some(id=>id<9)&&entry.id<9;
    const defense=[1,2,4].includes(entry.id),attack=[0,3,5,7].includes(entry.id);
    return h.cost*.45+u.star+Number(matches)*3+(defense&&h.range<=2?1:0)+(attack&&h.range>=3?1:0)+Number(targetBonus(p,u.id))*.8+extraTraits(p,u.id,ids)*.07;
   };
   candidates.sort((a,b)=>rank(b)-rank(a));
   if(!candidates.length){bag.push(entry);continue}
   const u=candidates[0],plan=combinePlan(u,entry.id),gear=[...equipment(u)];
   if(plan.at<0)gear.push(entry.id);else {gear[plan.at]=plan.result;p.combined++}u.gear=gear;
  }
 }
 function openShop(p,rng){
  for(const id of shop)if(id!=null)stock[id]++;
  shop=[];
  for(let slot=0;slot<5;slot++){
   const tiers=odds[level-1].map((weight,i)=>idsByCost[i].some(id=>stock[id]>0)?weight:0);
   let roll=rng()*tiers.reduce((s,n)=>s+n,0),cost=tiers.findIndex(n=>(roll-=n)<0)+1;
   if(!cost){shop.push(null);continue}
   const group=idsByCost[cost-1];let k=rng()*group.reduce((n,id)=>n+stock[id],0);
   let id=group.find(id=>(k-=stock[id])<0);
   // A paid offer, conditional on a naturally rolled cost-4 slot. Does not change level odds.
   if(cost===4&&p.target!=null&&!p.offered&&gold>=4&&stock[p.target]>0){id=p.target;p.offered=true;p.offerRound=round}
   stock[id]--;shop.push(id);
  }
  p.shop=shop;
 }
 function buyOffers(p){
  for(let count=0;count<5;count++){
   const active=[...new Set(board(p).map(u=>u.id))];
   const options=shop.flatMap((id,i)=>{
    if(id==null||roster[id].cost>gold)return [];
    const h=roster[id],owned=p.pieces.filter(u=>u.id===id),n=owned.reduce((k,u)=>k+copies(u),0);
    if(n>=9)return [];
    const index=owned.filter(u=>u.star===1).length;
    const full=p.pieces.length>=cap()+9;
    if(full&&index<2)return [];
    const score=value(p,{id,star:1},active)+(n?3:0)+(index===2?6:0)+(targetBonus(p,id)?14:0);
    let threshold=1;
    if(p.pieces.length>=cap())threshold=(p.style===2?2.6:3.25)+(p.pieces.length-cap())*.55;
    if(round<4&&p.pieces.length>=cap()+1&&!n)threshold+=2;
    return score<threshold?[]:[{i,id,score,n}];
   }).sort((a,b)=>b.score-a.score);
   if(!options.length)break;
   const {i,id}=options[0],before=p.pieces.length;
   buy(i);if(shop[i]!==null)break;
   p.buys++;if(id===p.target)p.targetPurchases++;
   if(p.pieces.length<=before)p.upgrades+=(before+1-p.pieces.length)/2;
   assignBoard(p);
  }
 }
 function plan(p){
  const rng=stream(campaignSeed,round,p.idx,17);selectAgent(p);assignBoard(p);
  // Make room for stronger future recruits and return sold copies to the pool.
  if(p.pieces.length>=cap()+5){
   const spare=bench(p).filter(u=>u.star===1&&!board(p).some(v=>v.id===u.id)&&u.id!==p.target)
    .sort((a,b)=>value(p,a,[])-value(p,b,[])).slice(0,2);
   for(const u of spare){
    sel=u.pos;sell();
    // The game can reject a sale that would remove a required Helicarrier slot.
    // Only a piece that actually left the roster releases copies to the shared pool.
    if(!p.pieces.includes(u)){stock[u.id]+=copies(u);p.sales++}
   }
  }
  const desired=Math.min(9,2+Math.floor(round/(p.style===1?2.0:2.5)));
  const savings=p.hp<35?0:p.style===0?Math.min(30,round):p.style===2?Math.min(18,round):4;
  if(round>=3)for(let i=0;i<4&&level<desired&&gold>=8+savings;i++){gold-=4;gainXP(4);p.xpBuys++}
  assignBoard(p);
  openShop(p,rng);buyOffers(p);
  const rollLimit=p.style===2?4:2;
  for(let j=0;j<rollLimit&&gold>=8+savings&&level>=3;j++){
   gold-=2;p.rolls++;openShop(p,rng);buyOffers(p);
  }
  assignBoard(p);promoteItems(p);saveAgent(p);
 }
 function formationData(p){
  const on=board(p),counts=countTraits(p),traits={};
  for(const [name,n] of Object.entries(counts)){const stage=tier(name,counts);if(stage)traits[name]=stage}
  return {level:p.level,units:on.length,boardGold:on.reduce((s,u)=>s+roster[u.id].cost*copies(u),0),
   totalStars:on.reduce((s,u)=>s+u.star,0),items:on.reduce((s,u)=>s+equipment(u).length,0),
   completeItems:on.reduce((s,u)=>s+equipment(u).filter(i=>i>=9).length,0),traits};
 }
 const exportBoard=p=>board(p).map(u=>({hero:roster[u.id].name,star:u.star,gear:equipment(u).slice(),pos:u.pos}));
 function battle(a,b,key){
  combatRng=stream(campaignSeed,round,key,71);componentRng=stream(campaignSeed,round,a.idx,79);
  me=a;enemy=b;phase='prep';finished=false;room.battle=null;start();
  const originals=units.map(u=>({u,id:u.id}));
  for(let i=0;i<2100&&phase==='fight';i++)tick(1/30);
  if(phase==='fight')throw Error('Combate pendente na rodada '+round);
  const totals=[0,1].map(s=>units.filter(u=>u.side===s).reduce((k,u)=>k+Math.max(u.hp,0),0));
  const winner=totals[0]>totals[1]?0:1,survivors=units.filter(u=>u.side===winner&&u.hp>0).length;
  if(!totals.every(Number.isFinite))throw Error('Vida inválida no combate.');
  return {winner,survivors,originals};
 }
 function reward(p,won){
  selectAgent(p);
  if(round<=3){gold+=2+round+Math.min(5,Math.floor(gold/10));if(!won)p.hp-=2}
  else{p.streak=won?Math.max(0,p.streak)+1:Math.min(0,p.streak)-1;if(won)gold++;
   const s=Math.abs(p.streak);gold+=5+Math.min(5,Math.floor(gold/10))+(s>=6?3:s>=5?2:s>=2?1:0);
   if((round+1)%3===0)grant(rollHydraComponent(stream(campaignSeed,p.idx,round,83)));
  }
  gainXP(2);saveAgent(p);
 }
 function record(p,opp,b,side,ghost){
  const state=formationData(p),won=b.winner===side,target=p.target;
  const owned=b.originals.filter(x=>x.u.side===side);
  for(const {u,id} of owned){const h=roster[id].name;p.heroRounds[h]=(p.heroRounds[h]||0)+1;p.heroDamage[h]=(p.heroDamage[h]||0)+(u.damageDone||0)}
  if(target!=null&&owned.some(x=>x.id===target)&&p.firstFieldRound==null)p.firstFieldRound=round;
  p.history.push({round,opponent:opp.idx,ghost,win:won,...state});
  return won;
 }
 function createSeat(idx,seed,target){
  const rng=stream(seed,idx,11),style=Math.floor(rng()*3),traits=shuffled(teams.map((_,i)=>i),rng);
  const colPatterns=[[3,2,4,1,5,0,6],[0,6,2,4,1,5,3],[1,2,0,3,4,5,6],[5,4,6,3,2,1,0]];
  const p={idx,name:'Agente '+idx,hp:100,pieces:[],gold:initialGold,xp:0,level:1,shop:[],inventory:[],
   streak:0,style,affinity:traits.slice(0,2),taste:roster.map(()=>rng()),columns:colPatterns[Math.floor(rng()*colPatterns.length)],
   target:idx===focus?target:null,offered:false,offerRound:null,targetPurchases:0,buys:0,sales:0,rolls:0,xpBuys:0,upgrades:0,combined:0,
   firstFieldRound:null,heroRounds:{},heroDamage:{},history:[],snapshots:[],hydraDrops:0};
  const starter=idsByCost[0][Math.floor(rng()*idsByCost[0].length)];stock[starter]--;p.pieces.push(newUnit(starter,10));return p;
 }
 function verifyStock(){
  const counted=roster.map(()=>0);
  for(const p of players.filter(x=>x.hp>0)){
   for(const u of p.pieces)counted[u.id]+=copies(u);
   for(const id of p.shop)if(id!=null)counted[id]++;
  }
  for(const h of playable)if(stock[h.i]<0||stock[h.i]+counted[h.i]!==pool[h.cost-1])throw Error('Pool divergente para '+h.name+' na rodada '+round+' | semente '+campaignSeed+' | agente '+me.idx+' | estoque '+stock[h.i]+' + copias '+counted[h.i]+' de '+pool[h.cost-1]);
 }
 function run(seed,targetName){
  focus=seed%7;campaignSeed=seed;const target=targetName==null?null:byName.get(targetName);
  if(targetName!=null&&roster[target]?.cost!==4)throw Error('Comparador precisa custar 4: '+targetName);
  Math.random=stream(seed,90);stock=roster.map(h=>pool[h.cost-1]||0);
  players=Array.from({length:7},(_,idx)=>createSeat(idx,seed,target));encounters=0;ghosts=0;
  let places=7,lastRound=0;
  for(round=1;round<=100;round++){
   const alive=players.filter(p=>p.hp>0);if(alive.length===1){alive[0].place=1;break}
   lastRound=round;const prior=Object.fromEntries(alive.map(p=>[p.idx,p.hp])),outcomes=new Map();
   for(const p of alive){for(const id of p.shop)if(id!=null)stock[id]++;p.shop=[]}
   for(const p of shuffled(alive,stream(seed,round,23))){plan(p);verifyStock()}
   verifyStock();
   if([1,4,7,11].includes(round))for(const p of alive)p.snapshots.push({round,...formationData(p),board:exportBoard(p)});
   if(round<=3){
    for(const p of alive){const b=battle(p,hydraWave(round),p.idx);outcomes.set(p,b.winner===0)}
   }else{
    const order=shuffled(alive,stream(seed,round,29)),pairs=[];
    for(let i=0;i+1<order.length;i+=2)pairs.push([order[i],order[i+1],false]);
    if(order.length%2)pairs.push([order.at(-1),order[0],true]);
    for(const [a,c,ghost] of pairs){
     const key=100+a.idx*7+c.idx;const b=battle(a,c,key);encounters++;if(ghost)ghosts++;
     outcomes.set(a,record(a,c,b,0,ghost));if(!ghost)outcomes.set(c,record(c,a,b,1,false));
     const loser=b.winner===0?c:a;if(!(ghost&&loser===c))loser.hp-=5+Math.floor(round/4)+b.survivors;
    }
   }
   const eliminated=alive.filter(p=>p.hp<=0).sort((a,b)=>a.hp-b.hp||prior[a.idx]-prior[b.idx]||a.idx-b.idx);
   for(const p of eliminated){
    p.place=places--;p.outRound=round;p.hp=0;
    for(const u of p.pieces)stock[u.id]+=copies(u);
    for(const id of p.shop)if(id!=null)stock[id]++;
    p.shop=[];
   }
   for(const p of alive.filter(p=>p.hp>0))reward(p,outcomes.get(p));
   verifyStock();
   if(!players.some(p=>p.hp>0))throw Error('Nenhum sobrevivente.');
  }
  if(!players.some(p=>p.place===1)||places!==1)throw Error('Liga não concluída');
  return {focusHero:targetName,rounds:lastRound,pvpFights:encounters,ghostFights:ghosts,seats:players.map(p=>({
   seat:p.idx,place:p.place,hp:p.hp,level:p.level,gold:p.gold,outRound:p.outRound??null,style:styles[p.style],preferences:p.affinity.map(i=>teams[i]),rolls:p.rolls,
   xpBuys:p.xpBuys,upgrades:p.upgrades,buys:p.buys,sales:p.sales,combined:p.combined,hydraDrops:p.hydraDrops,offerRound:p.offerRound,targetPurchases:p.targetPurchases,firstFieldRound:p.firstFieldRound,
   heroRounds:p.heroRounds,heroDamage:p.heroDamage,snapshots:p.snapshots,history:p.history,lastBoard:exportBoard(p)
  }))};
 }
 return run;
}

function batch(web,seeds,natural,customComparator){
 const run=buildEngine(web),pairs=[];
 for(const seed of seeds){
  const comparator=customComparator||comparisons[seed%comparisons.length];
  const arms=natural?[run(seed,null)]:[run(seed,'Cable'),run(seed,comparator)];
  pairs.push({seed,focusSeat:seed%7,comparator:natural?null:comparator,arms});
 }
 return pairs;
}
async function main(){
 const argv=process.argv.slice(2);
 function arg(k,fallback){const ix=argv.indexOf('--'+k);return ix<0?fallback:argv[ix+1]}
 if(argv.includes('--help')){console.log('node simular-ligas.cjs --seed 1000 --pairs 8 --workers 4 --out resultado.json [--natural] [--comparator "Dominó"] [--web pasta]');return}
 const seed=Number(arg('seed',1000)),length=Number(arg('pairs',1)),natural=argv.includes('--natural'),comparator=arg('comparator',null);
 const concurrency=Math.min(length,Number(arg('workers',Math.min(4,os.availableParallelism?.()||2))));
 if(!Number.isSafeInteger(seed)||seed<0||!Number.isSafeInteger(seed+length)||!Number.isInteger(length)||length<1||!Number.isInteger(concurrency)||concurrency<1)throw Error('Parâmetros numéricos inválidos.');
 const web=[arg('web',null),__dirname,path.join(__dirname,'web'),path.join(__dirname,'..','web')].filter(Boolean).find(dir=>fs.existsSync(path.join(dir,'game.js')));
 if(!web)throw Error('Não foi encontrada a pasta do jogo.');
 const blocks=Array.from({length:concurrency},()=>[]);for(let i=0;i<length;i++)blocks[i%concurrency].push(seed+i);
 const start=Date.now(),tasks=blocks.map(seeds=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{web,seeds,natural,comparator}});
  w.once('message',resolve);w.once('error',reject);w.once('exit',code=>{if(code)reject(Error('Código de saída '+code))});
 }));
 const pairs=(await Promise.all(tasks)).flat().sort((a,b)=>a.seed-b.seed),hash=require('node:crypto').createHash('sha256');
 for(const name of gameFiles)hash.update(name).update(fs.readFileSync(path.join(web,name)));
 const report={schemaVersion:1,config:{firstSeed:seed,pairs:length,agents:7,natural,comparators:comparator?[comparator]:comparisons,
  engineHash:hash.digest('hex'),tickHz:30,workers:concurrency,elapsedSeconds:(Date.now()-start)/1000,
  controlledOffer:natural?'nenhuma':'Primeira vaga de custo 4 sorteada com ouro suficiente, fornecida pelo pool e comprada pelo preço integral. As demais vagas são orgânicas.',
  milestoneRounds:[1,4,7,11],boardGold:'Custo de compra de todas as cópias na formação, sem itens.',history:'Formação antes do combate, resultado ao término. Uma observação por agente vivo por rodada PvP. A cópia fantasma não recebe uma segunda observação.'},pairs};
 const out=arg('out',null),json=JSON.stringify(report);
 if(out){const target=path.resolve(out);fs.writeFileSync(target,out.endsWith('.gz')?zlib.gzipSync(json):json);console.log(pairs.length+' sementes, '+pairs.reduce((n,x)=>n+x.arms.length,0)+' ligas em '+report.config.elapsedSeconds+' s | '+target)}
 else console.log(json);
}
module.exports={buildEngine};
if(require.main===module){
 if(isMainThread)main().catch(e=>{console.error(e.stack);process.exitCode=1});
 else parentPort.postMessage(batch(workerData.web,workerData.seeds,workerData.natural,workerData.comparator));
}
