'use strict';
// Replays the saved formations of organic leagues, measuring one active tier at a time.
const fs=require('node:fs'), path=require('node:path'), zlib=require('node:zlib');
const {buildEngine}=require('./simular-ligas.cjs');
function replayEngine(){
 const nativeBonuses=bonuses,nativeCount=countTraits,ids=new Map(playable.map(h=>[h.name,h.i]));
 let restricted=null,trait=null,state=1,proposal=false,ownerCounts=null;
 // Counterfactual proposals affect only the inspected side of the replay.
 const adjustedAD={'Heróis de Aluguel':[8,15,28],'Artistas Marciais':[8,17,29]};
 bonuses=(h,counts,names)=>{
  const mods=nativeBonuses(h,counts,names);
  if(proposal&&trait&&counts===ownerCounts&&names.has(trait)){
   const stage=tier(trait,counts);
   if(stage)mods.adBonus+=adjustedAD[trait][stage-1]-traitByName.get(trait).amounts[stage-1];
  }
  return mods;
 };
 countTraits=p=>{
  const counts=nativeCount(p);
  if(p===restricted)ownerCounts=counts;
  if(!proposal&&p===restricted&&trait){
   const d=traitByName.get(trait),stage=tier(trait,counts);
   counts[trait]=stage>1?d.thresholds[stage-2]:0;
  }
  return counts;
 };
 function random(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 update=()=>{};finish=()=>{phase='end'};fightRandom=random;Math.random=random;
 const nativeDist=dist,cache=Array.from({length:70},(_,a)=>Array.from({length:70},(_,b)=>nativeDist(a,b)));dist=(a,b)=>cache[a][b];
 const army=(snap,idx)=>({name:'Agente '+idx,hp:100,idx,pieces:snap.board.map(s=>({...newUnit(ids.get(s.hero),s.pos),star:s.star,gear:s.gear.slice()}))});
 return (left,right,roundNumber,seed,traitName,restrictedSide,adjust=false)=>{
  round=roundNumber;state=seed;me=army(left,0);enemy=army(right,1);players=[me,enemy];room.battle=null;phase='prep';finished=false;
  proposal=adjust;trait=traitName;restricted=restrictedSide===0?me:enemy;start();
  for(let i=0;i<2100&&phase==='fight';i++)tick(1/30);
  if(phase==='fight')throw Error('Combate pendente');
  const hp=side=>units.filter(u=>u.side===side).reduce((total,u)=>total+Math.max(0,u.hp),0);
  return hp(0)>hp(1)?0:1;
 };
}
function processLeagues(leagues,web,adjust){
 const fight=buildEngine(web,replayEngine),data=[];let replays=0;
 for(const league of leagues){
  if(league.arms.length!==1)throw Error('Use ligas orgânicas');
  const seats=league.arms[0].seats,bySeat=new Map(seats.map(s=>[s.seat,s]));
  for(const seat of seats)for(const x of seat.snapshots){
   if(x.round<4)continue;
   const history=seat.history.find(h=>h.round===x.round);
   if(history.ghost||history.opponent<seat.seat)continue;
   const other=bySeat.get(history.opponent),y=other.snapshots.find(s=>s.round===x.round);
   const seed=(Math.imul(league.seed,65537)+x.round*73+seat.seat*7+other.seat)>>>0;
   const normal=fight(x,y,x.round,seed,null,0),mirror=fight(y,x,x.round,seed,null,0);replays+=2;
   for(const [i,s] of [x,y].entries())for(const [trait,tier] of Object.entries(s.traits)){
    if(adjust&&!['Artistas Marciais','Heróis de Aluguel'].includes(trait))continue;
    const off=fight(x,y,x.round,seed,trait,i,adjust),mirrorOff=fight(y,x,x.round,seed,trait,1-i,adjust);replays+=2;
    const base=Number(normal===i)+Number(mirror===1-i),lower=Number(off===i)+Number(mirrorOff===1-i);
    data.push({seed:league.seed,seat:i?other.seat:seat.seat,round:x.round,trait,tier,base,lower});
   }
  }
 }
 return {data,replays};
}
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads');
async function main(){
 const [file,out,threads='2']=process.argv.slice(2);if(!file||!out)throw Error('Uso: node medir-sinergias.cjs liga-natural.json resultado.json [workers]');
 const web=[__dirname,path.join(__dirname,'web'),path.join(__dirname,'..','web')].find(d=>fs.existsSync(path.join(d,'game.js')));
 const bytes=fs.readFileSync(file),source=JSON.parse(file.endsWith('.gz')?zlib.gunzipSync(bytes):bytes);
 if(!source.config.natural)throw Error('O experimento requer o modo --natural');
 const n=Math.min(8,source.pairs.length,Math.max(1,Number(threads)||1));
 const results=await Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const worker=new Worker(__filename,{workerData:{web,adjust:process.argv.includes('--proposta'),leagues:source.pairs.filter((_,j)=>j%n===i)}});worker.once('message',resolve);worker.once('error',reject);worker.once('exit',code=>{if(code)reject(Error('Worker saiu com '+code))});
 })));
 const data={proposta:process.argv.includes('--proposta'),replays:results.reduce((s,r)=>s+r.replays,0),data:results.flatMap(r=>r.data)};fs.writeFileSync(out,JSON.stringify(data));console.log(data.replays+' replays, '+data.data.length+' observações pareadas de patamares.');
}
if(isMainThread)main().catch(e=>{console.error(e);process.exitCode=1});else parentPort.postMessage(processLeagues(workerData.leagues,workerData.web,workerData.adjust));
