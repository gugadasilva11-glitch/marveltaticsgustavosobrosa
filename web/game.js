'use strict';
const $=s=>document.getElementById(s), field=$('field'),ctx=field.getContext('2d');let bodies=[],carry=null, heldItem=false;
const names=['Vega','Mercúrio-7','Nebulosa','Sentinela','Echo','Orion','Espectro'],colors=['#af8248','#50658d','#835789','#8a5b50','#42716a','#7b7352','#596c82','#7a536b'];
const arenas=['Helicarrier','Sala de Perigo','Wakanda','Knowhere'],filters=['none','hue-rotate(125deg) saturate(.78)','hue-rotate(57deg) saturate(.95)','hue-rotate(263deg) saturate(.9)'];
let profile={name:'Agente 01',color:'#987d4b',arena:0,look:0};
try{Object.assign(profile,JSON.parse(localStorage.getItem('alliance-agent')||'{}'))}catch{}
const xpSteps=[0,2,2,6,10,20,36,60,68,68,Infinity],odds=[[100,0,0,0,0],[100,0,0,0,0],[75,25,0,0,0],[55,30,15,0,0],[45,33,20,2,0],[30,40,25,5,0],[16,30,43,10,1],[15,20,32,30,3],[10,17,25,33,15],[5,10,20,40,25]],pool=[30,25,18,10,9];
let players,me,shop,gold,xp,level,round,locked,phase,sel,enemy,units,effects,elapsed,delay,last=0,drag=null,point=null,finished=false,oppIndex=1,loot=null;
const msg=s=>$('status').textContent=s, pick=a=>a[Math.floor(Math.random()*a.length)], newUnit=(id,pos)=>({id,pos,star:1,item:null});
const board=p=>p.pieces.filter(u=>u.pos<28),bench=p=>p.pieces.filter(u=>u.pos>=28),free=(p,lo,hi)=>Array.from({length:hi-lo},(_,i)=>lo+i).find(n=>!p.pieces.some(u=>u.pos===n));
const initialGold=3;
function beginPlanning(){phase='prep';delay=0}
function updateClock(){
 const clock=$('clock'), fighting=phase==='fight';
 const extra=fighting&&!delay&&elapsed>=normal47;
 const left=delay?break47-delay:(extra?limit47:normal47)-elapsed;
 const label=fighting?Math.max(0,Math.ceil(left-1e-8))+'s':'';
 if(fighting){
  const stage=delay?result47:extra?'Prorrogação':'Combate';
  if($('phase').textContent!==stage)$('phase').textContent=stage;
 }
 clock.classList.toggle('urgent',extra);
 if(clock.textContent!==label)clock.textContent=label;
 clock.hidden=!fighting;
 $('prepTrack').hidden=true;
}
function confirmFormation(){
 if(room.pending||carry||phase!=='prep'||finished||document.body.classList.contains('inLobby'))return;
 cancelIntent();hideTip();closeSheet();sel=null;chosen=null;heldItem=false;
 if(!board(me).length&&bench(me).length)placeInFormation(bench(me).sort((a,b)=>a.pos-b.pos)[0],10);
 if(room.playing&&(round>=4||room.hydraReady))readyOnline();else start();
}
function init(){result47='';cancelIntent();players=[profile.name,...names.slice(0,6)].map((name,i)=>({name,hp:100,pieces:[],streak:0,idx:i}));me=players[0];me.pieces=[newUnit(pick(playable.filter(h=>h.cost===1)).i,10)];shop=[];gold=initialGold;xp=0;level=1;round=1;locked=false;if(!room.playing)players.slice(1).forEach(recruitBot);beginPlanning();sel=null;enemy=hydraWave(1);units=[];effects=[];finished=false;clearForge();heldItem=false;shop=draw();update();msg('Partida de teste pronta. Recrute, posicione e inicie o combate.')}
function remaining(id,reserved=shop){return pool[roster[id].cost-1]-players.reduce((n,p)=>n+p.pieces.filter(u=>u.id===id).reduce((a,u)=>a+3**(u.star-1),0),0)-reserved.filter(x=>x===id).length}
// Cada agente guarda suas próprias promoções até o fim da partida.
function completedHeroes(player){
 const completed=player.completed??=[];
 for(const u of player.pieces)if(u.star>=3&&!completed.includes(u.id))completed.push(u.id);
 return completed;
}
function availableTiers(lvl,reserved=shop,owner=me){
 const left=roster.map(h=>pool[h.cost-1]||0);
 for(const player of players)for(const u of player.pieces)left[u.id]-=3**(u.star-1);
 for(const id of reserved)if(id!=null)left[id]--;
 for(const id of completedHeroes(owner))left[id]=0;
 return odds[Math.min(9,lvl-1)].map((weight,i)=>{
  const ids=playable.filter(h=>h.cost===i+1&&left[h.i]>0);
  return {w:ids.length?weight:0,ids};
 });
}
function showShopOdds(){
 const tiers=availableTiers(level,[]),key=tiers.map(t=>t.w).join('/');if($('shopOdds').dataset.key===key)return;$('shopOdds').dataset.key=key;const total=tiers.reduce((sum,t)=>sum+t.w,0);
 $('shopOdds').innerHTML='<small>Chances</small>'+tiers.map((t,i)=>{
  const chance=(total?100*t.w/total:0).toLocaleString('pt-BR',{maximumFractionDigits:1});
  return '<span style="--tier:'+coins[i]+'" title="Custo '+(i+1)+' · '+chance+'% por vaga"><b>'+(i+1)+'</b> '+chance+'%</span>';
 }).join('');
}
function sample(lvl,owner=me){const tiers=availableTiers(lvl,shop,owner).filter(t=>t.w>0);if(!tiers.length)return null;let roll=Math.random()*tiers.reduce((s,t)=>s+t.w,0);for(const t of tiers){roll-=t.w;if(roll<=0){let k=Math.random()*t.ids.reduce((s,h)=>s+remaining(h.i),0);return t.ids.find(h=>(k-=remaining(h.i))<=0)?.i??t.ids[0].i}}return null}
function draw(){
 if(room.playing&&room.market&&room.initialized){market74();return shop}
 shop=[];for(let i=0;i<5;i++)shop.push(sample(level));return shop}
function merge(p){for(let star=1;star<3;star++){for(const h of roster){const group=p.pieces.filter(u=>u.id===h.i&&u.star===star).sort((a,b)=>a.pos-b.pos);if(group.length>=3){group[0].star++;if(p===me){group[0].promoted=Date.now();sfx45('merge')}mergeGear(group[0],group.slice(1,3),p);p.pieces=p.pieces.filter(u=>u!==group[1]&&u!==group[2]);merge(p);return}}}}
function canEdit(){
 return phase==='prep'&&!finished&&!room.pending&&!document.body.classList.contains('inLobby');
}
function validCell(n){return Number.isInteger(n)&&n>=0&&n<37}
// A prévia de arraste e a compra usam o mesmo plano, sem alterar o time ou o inventário.
function planPurchase(id,to){
 const reserve=free(me,28,37);
 const occupant=me.pieces.find(u=>u.pos===to);
 const copies=me.pieces.filter(u=>u.id===id&&u.star===1);
 const combine=copies.length>=2;
 if(reserve===undefined&&(occupant||to===null)&&!combine)return {error:'Reserva cheia.'};
 // Valida posições e promoções antes de cobrar ou mover as peças.
 // A nova cópia é consumida na promoção. Só o sobrevivente ocupa o destino.
 const added=newUnit(id,combine?37:(to===null||occupant?reserve:to));
 const pieces=[...me.pieces,added],positions=new Map(pieces.map(u=>[u,u.pos]));
 if(occupant&&!combine){positions.set(occupant,reserve);positions.set(added,to)}
 const stars=new Map(pieces.map(u=>[u,u.star])),merges=[];
 let survivor=added;
 while(stars.get(survivor)<3){
  const group=pieces.filter(u=>u.id===id&&stars.get(u)===stars.get(survivor))
    .sort((a,b)=>positions.get(a)-positions.get(b));
  if(group.length<3)break;
  const [keep,...consume]=group.slice(0,3);
  merges.push({keep,consume});
  for(const u of consume)pieces.splice(pieces.indexOf(u),1);
  stars.set(keep,stars.get(keep)+1);survivor=keep;
 }
 if(combine&&to!==null&&positions.get(survivor)!==to){
  if(pieces.includes(occupant))positions.set(occupant,positions.get(survivor));
  positions.set(survivor,to);
 }
 const cells=pieces.map(u=>positions.get(u));
 if(cells.some(pos=>!validCell(pos))||new Set(cells).size!==pieces.length)return {error:'Reserva cheia.'};
 const planned=new Map(),overflow=[];
 const withGear=u=>planned.has(u)?{...u,gear:planned.get(u)}:u;
 for(const {keep,consume} of merges){
  const result=planMergedGear(withGear(keep),consume.map(withGear));
  planned.set(keep,result.gear);
  overflow.push(...result.overflow);
 }
 // Se a formação depende de um Helicarrier, devolva outro item para manter a vaga.
 const field=cells.filter(pos=>pos<28).length;
 let missing=field-cap(pieces.map(withGear));
 const gear=planned.get(survivor);
 while(missing>0&&gear&&overflow.includes(53)){
  if(gear.length===3||gear.includes(42)){
   let slot=gear.length-1;while(slot>=0&&gear[slot]===53)slot--;
   if(slot<0)break;
   overflow.push(...gear.splice(slot,1));
  }
  overflow.splice(overflow.indexOf(53),1);
  gear.push(53);missing--;
 }
 if(missing>0)return {error:'Equipe cheia. Solte sobre um herói para trocar.'};
 return {pieces,positions,added,merges,survivor,planned,overflow}
}
function buy(i,to=null,offer=shop,expected=shop[i]){
 if(!canEdit()||offer!==shop||expected!==shop[i]||expected==null||!Number.isInteger(i)||i<0||i>=5)return;
 if(to!==null&&!validCell(to))return msg('Destino inválido.');
 if(completedHeroes(me).includes(expected))return;
 const h=roster[expected];
 if(gold<h.cost)return msg('Ouro insuficiente para '+h.name+'.');
 const plan=planPurchase(expected,to);
 if(plan.error)return msg(plan.error);
 const before=countTraits(me);
 const {pieces,positions,added,merges,survivor,planned,overflow}=plan;
 for(const u of pieces)placeInFormation(u,positions.get(u),u===added);
 for(const {keep} of merges){keep.star++;keep.promoted=Date.now();keep.gear=planned.get(keep)}
 overflow.forEach(grant);
 me.pieces=pieces;spendGold(h.cost);shop[i]=null;sel=null;
 update();if(merges.length)sfx45('merge');
 notifyChange(h.name+(merges.length?' · '+survivor.star+'★':' recrutado')+' · −'+h.cost+' de ouro',before);
}
function gainXP(n){
 const previous=level;
 xp+=n;
 while(level<10&&xp>=xpSteps[level]){xp-=xpSteps[level];level++}
 if(level>previous)sfx45('agent-level');
}
// Somente entradas confirmadas do jogador, inclusive trocas com a reserva.
function placeInFormation(unit,pos,recruited=false){
 const entering=pos<28&&(recruited||unit.pos>=28);
 unit.pos=pos;
 if(!entering||muted45||document.hidden)return;
 const clip=entryClips.get(unit.id);
 if(clip)playEntry(clip);
}
function move(from,to){if(!canEdit()||!validCell(from)||!validCell(to)||from===to)return;const before=countTraits(me),a=me.pieces.find(u=>u.pos===from),b=me.pieces.find(u=>u.pos===to);if(!a)return;if(from>=28&&to<28&&!b&&board(me).length>=cap())return msg('Equipe cheia. Troque com um herói em campo ou compre XP.');if(b)placeInFormation(b,from);placeInFormation(a,to);sel=null;update();notifyChange(b?'Posições trocadas.':'Posição atualizada.',before)}
function choose(pos){if(!canEdit()||!validCell(pos))return;if(heldItem){equipAt(pos);return}if(sel!==null&&sel!==pos){move(sel,pos);return}sel=me.pieces.some(u=>u.pos===pos)&&sel!==pos?pos:null;update()}
function salePrice(u){return roster[u.id].cost*3**(u.star-1)-(u.star>1&&roster[u.id].cost>1?1:0)}
function sell(){if(!canEdit()||sel===null)return;const u=me.pieces.find(x=>x.pos===sel);if(!u)return;const remainingSlots=cap()-equipment(u).filter(id=>id===53).length;if(board(me).length-(u.pos<28?1:0)>remainingSlots)return msg('Mova um herói para a reserva antes de vender o Helicarrier.');const value=salePrice(u);gainGold(value);equipment(u).forEach(grant);me.pieces=me.pieces.filter(x=>x!==u);sel=null;update();msg(roster[u.id].name+" · +"+value+" de ouro")}
function art(id){return 'unit-'+id+'.webp?v=edition68'}
function stats(u){
 const h=roster[u.id];
 if(u.id===98){const [hp,def,atk]=sentinelLevels[(u.grade||1)-1];return {hp,atk,ap:0,range:3}}
 if(h.npc&&round>=11&&hydraRound(round)&&!u.summon){
  const tier=stage74(round).stage-2;
  const hp=420+tier*165,atk=30+tier*9;
  return {hp:Math.round(hp*(u.id===96?1.45:1)),atk,ap:atk+12,range:h.range};
 }
 if(h.npc)return {hp:(u.id===96?125:85)+15*round,atk:5+round,ap:10+round,range:h.range};
 const profile=combatProfile(u.id),scale=1.65**(u.star-1),gear=gearMods(u);
 const armor=u.id===1?starkForm(u):null;
 return {
  hp:Math.round((390+h.cost*53)*profile.hp*scale*(armor?.health??1))+gear.hp,
  atk:Math.round((39+h.cost*6)*profile.atk*scale*(armor?.power??1))+gear.atk,
  ap:Math.round((40+h.cost*7)*profile.ap*scale*(armor?.power??1))+gear.ap,
  range:h.range+gear.range
 };
}
function evolution(id){const owned=me.pieces.filter(u=>u.id===id),best=Math.max(1,...owned.map(u=>u.star)),copies=owned.reduce((n,u)=>n+3**(u.star-1),0);return {copies,best,goal:best===1?3:9}}
function roleHint(id){const h=roster[id];if(h.slug==='Odin')return 'Frente · deixe seu mago de maior PH perto de Odin para receber Gungnir.';if(h.npc)return h.range<3?'Hydra · linha de frente.':'Hydra · retaguarda.';
 if(combatProfile(id).role==='Brutamonte')return 'Frente · proteja os aliados da retaguarda.';
 if(backlineMages.has(id))return 'Última fileira · 9 casas de alcance. Mantenha um aliado à frente.';
 const shooter=shooterStats.get(id);
 if(shooter)return 'Última fileira · '+shooter.range+' casas. Priorize crítico e velocidade de ataque.';
 const close=stats({id,star:1}).range<3;const foe=board(enemy),ranged=foe.filter(u=>stats(u).range>=3).length;
 return close?'Frente · '+(ranged>foe.length/2?'aproxime-se dos atiradores inimigos.':'intercepte o avanço antes que alcancem sua retaguarda.'):'Retaguarda · '+(ranged>foe.length/2?'separe seus atiradores para reduzir o dano em área.':'deixe um aliado corpo a corpo entre você e a linha inimiga.')}
function poolStock74(){
 const stock=roster.map(h=>pool[h.cost-1]||0);
 for(const p of players)if(p.hp!==0)for(const u of p.pieces)stock[u.id]-=3**(u.star-1);
 for(const id of shop)if(id!=null)stock[id]--;
 return stock;
}
function stockDraw74(lvl,stock){
 const totals=[0,0,0,0,0];
 for(const h of playable)totals[h.cost-1]+=Math.max(0,stock[h.i]);
 const weights=odds[lvl-1].map((w,i)=>totals[i]?w:0);
 let r=Math.random()*weights.reduce((s,v)=>s+v,0);
 const index=weights.findIndex(w=>(r-=w)<0);
 if(index<0)return null;
 let j=Math.random()*totals[index];
 return playable.find(h=>h.cost===index+1&&(j-=Math.max(0,stock[h.i]))<0)?.i??null;
}
function updateWallet74(){
 const interest=interest74(gold);
 const loss=cost=>interest-interest74(Math.max(gold-cost,0));
 $('wallet74').setAttribute('aria-label',gold+' de ouro. Juros atuais +'+interest);
 $('ticks74').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<interest?'earned':'')+'"></i>').join('');
 $('roll').title='Atualizar loja (D) · 2 de ouro'+(loss(2)?' · −1 de juros':'');
 $('xp').title=level===10?'Nível máximo':'Comprar 4 XP (F) · 4 de ouro'+(loss(4)?' · −1 de juros':'');
}
// Pagamento na entrada da rodada. O ouro da vitória já rende juros.
function interest74(balance){return Math.min(5,Math.floor(balance/10))}
function payout74(balance,run,n,result){
 const base=[0,3,2,2,3,4][n]??5,win=Number(result===true);
 const streak=result==null?run:win?Math.max(0,run)+1:Math.min(0,run)-1;
 const length=Math.abs(streak),bonus=length>=6?3:length>=5?2:length>=2?1:0;
 const interest=interest74(balance+win);
 return {base,win,interest,streak,bonus,total:base+win+interest+bonus};
}
// Somente créditos reais do jogador. Simulações, bots e retomadas não passam aqui.
function spendGold(amount){
 if(amount<=0)return;
 gold-=amount;
 sfx45('spend');
}
function gainGold(amount){
 if(amount<=0)return;
 gold+=amount;
 sfx45('gold');
}
function settleIncome(result){
 const pay=payout74(gold,me.streak,round+1,result);
 me.streak=pay.streak;me.lastPay=pay;gainGold(pay.total);gainXP(2);
 return pay;
}
function stage74(n){
 return n<=4?{stage:1,step:n,size:4}:{stage:2+Math.floor((n-5)/7),step:1+(n-5)%7,size:7};
}
function botLevel(n,ceiling){
 const target=[1,2,3,5,8,13,16,20,27,35].filter(at=>n>=at).length;
 return Math.min(ceiling,target);
}
// Só contam integrantes distintos. Compare o time inteiro antes de vender alguém.
function formationValue(ids){
 const counts=[],unique=new Set(ids);
 let score=0,front=0;
 for(const id of unique){
  const h=roster[id];
  if(h.range<=2)front++;
  score+=h.cost*.78;
  for(const t of h.teams)counts[t]=(counts[t]||0)+1;
 }
 for(const [t,n] of counts.entries())if(n){
  const gates=traitDefs[t].thresholds;
  if(gates[0]>1)score+=Math.min(2,n-1)*.48+gates.filter(k=>k<=n).length*3.5;
 }
 if(front&&front<ids.length)score+=3;
 if(ids.length>=5&&front>=2&&ids.length-front>=2)score+=1.8;
 return score;
}
function botShop(p){
 const stock=poolStock74(),offers=[];
 for(const id of completedHeroes(p))stock[id]=0;
 for(let k=0;k<5;k++){
  const id=stockDraw74(p.level,stock);
  if(id==null)break;
  stock[id]--;offers.push(id);
 }
 for(let k=0;k<5&&offers.length;k++){
  const field=board(p),ids=field.map(u=>u.id),base=formationValue(ids);
  let best=null;
  for(const id of offers){
   const cost=roster[id].cost;
   if(cost>p.gold)continue;
   const same=p.pieces.filter(u=>u.id===id),copies=same.reduce((s,u)=>s+3**(u.star-1),0);
   function consider(value,sell=null){
    if(value>0&&(!best||value>best.value))best={id,value,sell};
   }
   if(copies){
    if(copies>=(cost<=3&&p.plan==='roll'?9:3)||bench(p).length>=9&&copies%3!==2)continue;
    if(copies%3===2||p.gold-cost>=p.floor||round<9&&p.gold>=cost+2&&cost===1)consider(copies%3===2?6:1.2);
   }else if(ids.length<p.level)consider(12+formationValue([...ids,id])-base);
   else for(const [i,u] of field.entries()){
    if(u.star>1||p.gold-cost+salePrice(u)<p.floor)continue;
    const swap=ids.slice();swap[i]=id;
    consider(formationValue(swap)-base-.65-(p.pieces.some(v=>v!==u&&v.id===u.id)?1:0),u);
   }
  }
  if(!best)break;
  const {id,sell}=best;
  if(sell){
   for(const u of p.pieces.filter(u=>u.id===sell.id))p.gold+=salePrice(u);
   p.pieces=p.pieces.filter(u=>u.id!==sell.id);
  }
  const pos=board(p).length<p.level&&!p.pieces.some(u=>u.id===id)?free(p,0,28):free(p,28,37)??37;
  p.gold-=roster[id].cost;offers.splice(offers.indexOf(id),1);
  p.pieces.push(newUnit(id,pos));merge(p);
 }
}
const botItems74={Brutamonte:[17,20,18,23,29,19],Lutador:[21,13,43,37,9],Mago:[34,30,16,33,25,44],Atirador:[32,15,36,40,14,9]};
function equipBot(p){
 const field=board(p);
 for(const u of p.pieces)u.gear=[];
 const count=round<4?0:round===4?1:Math.min(8,Math.max(3,2+Math.floor((round-5)/3)));
 for(let k=0;k<count;k++){
  const value=u=>((roster[u.id].range>2)===(k%2===0)?9:0)+u.star*1.6+roster[u.id].cost*.45-u.gear.length*2.3;
  const u=field.filter(u=>u.gear.length<3).sort((a,b)=>value(b)-value(a))[0];
  if(!u)break;
  const choices=botItems74[combatProfile(u.id).role],start=((p.idx||0)+Math.floor(k/2))%choices.length;
  u.gear.push([...choices.slice(start),...choices.slice(0,start)].find(id=>!u.gear.includes(id)));
 }
}
function recruitBot(p){
 if(p.prepared===round)return;
 p.prepared=round;
 if(round===1){
  p.level=1;p.xp=0;p.gold=initialGold;p.streak=0;
  p.plan=['roll','fast8','fast9'][((p.idx||players.indexOf(p))-1)%3];
  const id=sample(1,p);if(id!=null)p.pieces.push(newUnit(id,3));
  return;
 }
 const pay=payout74(p.gold,p.streak,round,p.result);
 p.result=null;p.streak=pay.streak;p.gold+=pay.total;p.xp+=2;
 const cap=botLevel(round,level),urgent=p.hp<=30,protect=p.hp<=18?0:urgent?10:50;
 const target=urgent?cap:Math.min(cap,p.plan==='roll'&&round<20?5+(p.idx%3||0):p.plan==='fast8'&&round<30?8:10);
 const budget=urgent?0:round<=9?2:round<=13?10:20;
 while(p.level<cap){
  if(p.xp>=xpSteps[p.level]){p.xp-=xpSteps[p.level++];continue}
  const spend=Math.ceil((xpSteps[p.level]-p.xp)/4)*4;
  if(p.level>=target||p.gold-spend<budget+2)break;
  p.gold-=spend;p.xp+=spend;
 }
 p.floor=urgent?0:Math.min(protect,interest74(p.gold)*10);
 botShop(p);
 const rollNow=urgent||round>=12&&(p.plan==='roll'||p.level>=(p.plan==='fast9'?9:8));
 if(rollNow)for(let k=0;k<(urgent?12:5)&&p.gold>=protect+3;k++){
  p.gold-=2;botShop(p);
 }
 formation(p);equipBot(p);
}

function formation(player){
 const used=new Set();for(const u of board(player).sort((a,b)=>stats(a).range-stats(b).range)){
 const rows=stats(u).range<=2?[0,1,2,3]:[3,2,1,0];const candidates=rows.flatMap(r=>[3,2,4,1,5,0,6].map(c=>r*7+c));u.pos=candidates.find(n=>!used.has(n));used.add(u.pos)}
}
let railKey='';
function renderAgentLives(){
 paintScout();
 resources49();
 const key=JSON.stringify(players.map(p=>[p===me,p.name,p.hp,p.bot,p.pieces.map(u=>[u.id,u.star,u.pos,u.gear])]));
 if(key===railKey)return;
 railKey=key;
 const entries=[...players].sort((a,b)=>b.hp-a.hp||a.idx-b.idx);
 $('agentLives').replaceChildren(...entries.map(p=>{
  const row=document.createElement('li'),name=document.createElement('span'),life=document.createElement('b');
  row.className=p===me?'ownAgent':p.hp===0?'eliminated':'';
  name.textContent=p===me?'Você':p.name;life.textContent='♥ '+p.hp;
  row.dataset.seat=p.idx;row.tabIndex=0;row.setAttribute('role','button');
  row.onclick=()=>scout(p.idx);row.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();scout(p.idx)}};
  row.title=(p===me?profile.name:p.name+(room.playing&&!p.bot?' · Online':' · Bot'))+' · '+p.hp+' de vida';
  if(p!==me&&p.hp>0&&p.pieces.length){
   const counts=countTraits(p),active=Object.keys(counts).filter(t=>tier(t,counts)).map(t=>t+' '+counts[t]);
   row.title+='\n'+board(p).map(u=>roster[u.id].name+' '+u.star+'★').join(' · ')+(active.length?'\n'+active.join(' · '):'');
  }
  const portrait=document.createElement('img');portrait.src=heroPortraitURL(p.pieces[0]?.id??7);portrait.alt='';row.append(portrait,name,life);return row;
 }));
}
function update(){
 const completed=completedHeroes(me);
 for(let i=0;i<shop.length;i++)if(completed.includes(shop[i]))shop[i]=null;
 const fieldIds=new Set(board(me).map(u=>u.id));
 syncPhase();
 syncMusic();
 document.querySelector('main').style.setProperty('--scene', 'url(scene-'+profile.arena+'.webp)');const farKey=JSON.stringify(bench(enemy).map(u=>[u.id,u.star]));
 if($('farBench').dataset.key!==farKey){
 $('farBench').dataset.key=farKey;
 $('farBench').replaceChildren(...Array.from({length:9},(_,i)=>{const slot=document.createElement('i'),u=bench(enemy)[i];if(u?.id===1){slot.style.backgroundImage='url(arcade-1.png?v=stark14)';slot.style.backgroundSize='3600% 400%';slot.style.backgroundPosition=((u.star-1)*12/35*100)+'% 0%'}else if(u)slot.style.backgroundImage='url('+art(u.id)+')';return slot}));}renderAgentLives();hideTip();const prep=phase==='prep'&&!room.pending;const now=stage74(round);if($('timeline').dataset.round!==String(round)){$('timeline').dataset.round=round;$('timeline').innerHTML=Array.from({length:now.size},(_,n)=>'<i class="'+(n===(now.step-1)?'now':n<(now.step-1)?'past':'')+'"></i>').join('');}$('round').textContent=now.stage+'-'+now.step;$('phase').textContent=room.pending?'Atualizando…':prep?'Planejamento':phase==='fight'?'Combate':phase==='waiting'||phase==='settling'||phase==='intermission'?'Aguardando':'Encerrada';$('units').textContent=board(me).length+'/'+cap()+' EM\u00a0CAMPO';$('bc').textContent=bench(me).length+'/9';$('xp').disabled=!prep||gold<4||level===10;$('lock').disabled=!prep;$('roll').disabled=phase!=='prep'||gold<2+2*(room.queued||0)+(room.inflight?.paid?2:0);
 $('roll').setAttribute('aria-busy',String(!!room.pending));if(room.marketError)$('roll').disabled=true;
 const lock=$('lock');lock.innerHTML=uiIcon(locked?'lock-keyhole':'lock-keyhole-open');lock.setAttribute('aria-pressed',String(locked));lock.setAttribute('aria-label',locked?'Destravar loja':'Travar loja');lock.title=locked?'Destravar loja':'Travar loja';$('launch').hidden=!prep||finished;
 $('launch').title=room.playing?'Confirmar formação e aguardar os outros jogadores':'Iniciar a batalha';
 $('newMatch').hidden=true;results52();$('cards').replaceChildren(...shop.map((id,i)=>{const b=document.createElement('button');b.className='card';if(id==null){b.classList.add('empty');b.textContent='Recrutado';b.disabled=true;return b}const h=roster[id];b.dataset.price=h.cost;b.style.setProperty('--rarity',coins[h.cost-1]);b.style.setProperty('--h',h.a);b.innerHTML=gem45()+'<div class="portrait" style="background-image:url('+heroPortraitURL(id)+')"></div><span class="cost" title="'+h.cost+' de ouro"><i aria-hidden="true"></i>'+h.cost+'</span><strong><span>'+cardName52(h.name)+'</span></strong><small>'+traitsOf(h)+'</small>' ;b.setAttribute('aria-label',h.name+' · '+h.cost+(h.cost===1?' crédito':' créditos')+(gold<h.cost?' · ouro insuficiente':''));const ev=evolution(id);if(ev.copies&&ev.best<3)b.insertAdjacentHTML('beforeend','<span class="copies">'+ev.copies+'/'+ev.goal+' ★</span>');
 b.classList.toggle('onField',fieldIds.has(id));
 b.setAttribute('aria-label',h.name+', '+h.cost+' de ouro'+(fieldIds.has(id)?', em campo':'')+(gold<h.cost?', ouro insuficiente':''));
 b.disabled=!prep;b.classList.toggle('unaffordable',gold<h.cost);b.setAttribute('aria-disabled',String(!prep||gold<h.cost));const offer=shop;
 b.onpointerdown=e=>beginOffer(e,b,offer,i,id);
 b.onclick=e=>{if(!e.detail&&b.isConnected)buy(i,null,offer,id)};
 bindTip(b,{id,star:1});return b}));
 renderReserve();
 const selected=me.pieces.find(u=>u.pos===sel);
 $('sell').hidden=!selected||!prep;
 if(selected)$('sell').textContent='Vender · '+salePrice(selected);
 showShopOdds();
 renderTraitRail();
 renderBag();
 const maxLevel=level===10,bar=$('xpBar');
 $('agentLevel').textContent='Nv. '+level;
 bar.max=maxLevel?1:xpSteps[level];
 bar.value=maxLevel?1:xp;
 $('xpCount').textContent=maxLevel?'Máx.':xp+'/'+bar.max+' XP';
 const xpInfo=maxLevel?'Nível máximo':'Nível '+level+' · '+xp+' de '+bar.max+' XP';
 $('xpReadout').title=xpInfo;
 bar.setAttribute('aria-valuetext',xpInfo);
 if(maxLevel)$('xp').title=xpInfo;
 scheduleSave();
}
// Median visible idle height and foot baseline in each 144 px atlas cell.
// Visible silhouette height and foot anchor averaged over the 12 idle frames.
const actorMetrics=[[120,134],[120,134],[113,132],[120,134],[120,134],[120,134],[119,134],[119,134],[120,134],[110,134],[120,134],[119,134],[119,133],[118,133],[120,134],[119,133],[120,134],[82,134],[114,134],[120,134],[121,133],[118,134],[120,134],[119,133],[120,134],[120,134],[119,134],[120,134],[120,134],[119,133],[120,134],[120,134],[118,133],[118,133],[118,134],[119,134],[106,134],[120,134],[119,133],[120,134],[120,134],[119,133],[119,134],[119,134],[100,134],[118,133],[120,134],[120,134],[120,134],[120,134],[120,134],[119,134],[120,134],[119,134],[119,133],[112,134],[120,134],[119,134],[120,134],[115,133],[120,134],[120,134],[118,133],[120,134],[120,134],[120,134],[107,134],[119,134],[120,134],[120,134],[120,134],[120,134],[120,134],[120,134],[119,134],[120,134],[119,134],[120,134],[120,134],[120,134],[119,134],[119,134],[120,134],[120,134],[95,134],[120,134],[120,134],[119,134],[120,134],[120,134],[120,134],[120,134],[120,134],[112,134],[117,134],[118,133],[117,133],[118,133]];
for(const i of [30,49,52,82,85,87])actorMetrics[i]=[114,130];actorMetrics[34]=[114,130];actorMetrics[40]=[114,130];actorMetrics[58]=[114,130];actorMetrics[93]=[114,130];actorMetrics[50]=[114,127];actorMetrics[45]=[118,133];actorMetrics[71]=[94,112];actorMetrics[42]=[118,132];actorMetrics[77]=[118,129];actorMetrics[83]=[116,133];actorMetrics[18]=[106,132];actorMetrics[67]=[115,131];actorMetrics[75]=[114,129];
function actorSize(id,star,grade=star){
 if(id===98){const visible=142+8*(grade-1);return {visible,side:visible*144/114,foot:visible*129/114}}
 const [height,feet]=id===1&&star===3?[114,134]:actorMetrics[id],visible=82*(id===36?.8:id===17?.70:id===20?1.30:1)*(1+.065*(star-1)),side=144*visible/height;
 return {visible,side,foot:feet*visible/height};
}
let reserveActors=[];
function makeReserveActor(u,slot){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=288;
 canvas.className='reserveActor';canvas.setAttribute('aria-hidden','true');
 return {id:u.id,star:u.star,pos:u.pos,slot,canvas,ctx:canvas.getContext('2d'),lastImage:null};
}
function paintReserveActor(actor,ms){
 const frame=lessMotion.matches?0:Math.floor(ms/95+actor.id);
 const image=sprite(actor.id,'idle',frame,actor.star);
 if(image===actor.lastImage)return;
 actor.ctx.clearRect(0,0,288,288);actor.ctx.imageSmoothingEnabled=true;
 actor.ctx.drawImage(image,0,0,288,288);actor.lastImage=image;
}
let reserveKey='';
function renderReserve(){
 const key=JSON.stringify([sel,bench(me).map(u=>[unitKey(u),u.star,u.pos])]);
 if(key===reserveKey)return;
 reserveKey=key;reserveActors=[];
 const cells=Array.from({length:9},(_,i)=>{
  const pos=i+28,u=me.pieces.find(piece=>piece.pos===pos),b=document.createElement('button');
  b.type='button';b.dataset.pos=pos;b.className='slot'+(sel===pos?' selected':'');
  b.setAttribute('aria-label','Reserva '+(i+1));
  if(u){
   const actor=makeReserveActor(u,b),rank=rankArt[u.star];
   b.classList.add('occupied');b.style.setProperty('--rank-base',rank.base);b.style.setProperty('--rank-edge',rank.edge);
   const size=actorSize(u.id,u.star);
   b.style.setProperty('--atlas-width',size.side);b.style.setProperty('--foot-margin',size.side-size.foot);
   const marker=document.createElement('span');marker.className='rank';marker.textContent=rank.roman;
   b.append(actor.canvas,marker);reserveActors.push(actor);
   b.setAttribute('aria-label',roster[u.id].name+' · nível '+u.star+' · reserva '+(i+1));bindTip(b,u);
  }
  b.onclick=e=>{if(e.detail===0)choose(pos)};
  return b;
 });
 $('bench').replaceChildren(...cells);
}
let reserveViewHeight=0;
function paintReserve(ms){
 const height=field.clientHeight;
 if(height!==reserveViewHeight){reserveViewHeight=height;$('bench').style.setProperty('--world-px',height/600+'px')}
 for(const actor of reserveActors)paintReserveActor(actor,ms);
 if(carry?.actor)paintReserveActor(carry.actor,ms);
}

let traitsKey='';
function renderTraitRail(){
 const signature=JSON.stringify(countTraits(me));
 if(signature===traitsKey)return;
 traitsKey=signature;
 if(traitTrigger?.closest('#traits'))closeTraitDetail();
 const counts=countTraits(me),rail=$('traits');
 const rows=Object.entries(counts).map(([name,count])=>({d:traitByName.get(name),count,stage:tier(name,counts)}))
  .sort((a,b)=>b.stage-a.stage||b.count-a.count||a.d.name.localeCompare(b.d.name,'pt-BR'));
 rail.replaceChildren(...rows.map(({d,count,stage})=>{
  const row=document.createElement('button');
  row.type='button';row.dataset.name=d.name;row.dataset.team=teams.indexOf(d.name);row.dataset.stage=stage;row.className='trait'+(d.stat==='unique'?' unique45':'')+(stage?' on':'');
  const current=d.thresholds[stage-1],next=d.thresholds[stage];
  row.setAttribute('aria-label',d.name+' · '+count+' em campo · '+(stage?'bônus ativo com '+current:'bônus inativo')+(next?' · próximo patamar com '+next:' · patamar máximo'));
  const progress=d.stat==='unique'?'Exclusiva':stage?d.thresholds.map(n=>'<span'+(n===current?' class="current"':'')+'>'+n+'</span>').join('<i aria-hidden="true">›</i>'):count+' / '+next;
  row.innerHTML='<span class="traitMedal">'+badge(d.name)+'</span>'+(stage?'<b class="traitCount">'+count+'</b>':'')+'<span class="traitText"><strong>'+d.name+'</strong><span class="traitProgress">'+progress+'</span></span>';
  const open=()=>{if(traitTrigger!==row||traitDetail.hidden){hideTip();showTrait(row)}};
  row.onpointerenter=e=>{if(e.pointerType!=='touch')open()};row.onpointerleave=deferTraitClose;row.onfocus=open;row.onblur=deferTraitClose;row.onclick=open;
  row.onkeydown=e=>{if(['Enter',' ','ArrowRight'].includes(e.key)){e.preventDefault();open();traitDetail.querySelector('[data-member]')?.focus()}};
  return row;
 }));
 const special=[...rail.querySelectorAll('.unique45')];
 if(special.length){
  const toggle=document.createElement('button');toggle.className='exclusive52';
  const refresh=()=>{
   const open=rail.dataset.showUnique==='yes';
   toggle.textContent='Exclusivas · '+special.length+(open?' −':' +');
   toggle.setAttribute('aria-expanded',open);
   for(const row of special)row.hidden=!open;
  };
  toggle.onclick=()=>{rail.dataset.showUnique=rail.dataset.showUnique==='yes'?'no':'yes';refresh();if(rail.dataset.showUnique==='yes')special[0].scrollIntoView({block:'nearest'})};
  rail.append(toggle,...special);refresh();
 }
}
function equipAt(pos){takeItem(pos)}
function spriteBounds(body){
 const fieldBox=field.getBoundingClientRect(),sx=fieldBox.width/1000,sy=fieldBox.height/600;
 const cx=fieldBox.left+body.x*sx,feet=fieldBox.top+body.y*sy;
 const half=Math.max((body.atlasWidth||body.sz)*.53*sy,37*sx);
 const jump=body.unit.jumpAt!=null?Math.max(0,elapsed-body.unit.jumpAt):1;
 const lift=(body.unit.id===2||body.unit.id===15)?motionLift84(body.unit,body.unit.anim,elapsed):jump<.48?48*Math.sin(Math.PI*jump/.48):0;
 return {left:cx-half,right:cx+half,top:feet-(body.sz+lift+2)*sy,bottom:feet+12*sy};
}
function overlaps(a,b){return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top}
function freeTooltipAreas(areas,rect){
 const gap=6;
 return areas.flatMap(a=>{
  if(!overlaps(a,rect))return [a];
  return [{...a,left:Math.max(a.left,rect.right+gap)},{...a,right:Math.min(a.right,rect.left-gap)},
          {...a,bottom:Math.min(a.bottom,rect.top-gap)},{...a,top:Math.max(a.top,rect.bottom+gap)}]
    .filter(r=>r.right>r.left&&r.bottom>r.top);
 });
}
function positionPanel(panel,source,x,y,avoid=null){
 panel.style.removeProperty('max-width');panel.style.removeProperty('max-height');
 const w=panel.offsetWidth,h=panel.offsetHeight;
 const viewport={left:4,top:4,right:innerWidth-4,bottom:innerHeight-4};
 const clear=freeTooltipAreas([viewport],source);
 let choices=clear;
 if(avoid){
  const separate=freeTooltipAreas(clear,avoid);
  if(separate.some(r=>r.right-r.left>=Math.min(w,185)&&r.bottom-r.top>=Math.min(h,85)))choices=separate;
 }
 let best=null;
 for(const r of choices){
  const width=Math.min(w,r.right-r.left),height=Math.min(h,r.bottom-r.top);
  const left=Math.max(r.left,Math.min(x,r.right-width)),top=Math.max(r.top,Math.min(y,r.bottom-height));
  const visible=width*height/(w*h),readability=Math.min(1,width/Math.min(w,200));
  const score=visible*readability*10-Math.hypot(left-x,top-y)/Math.max(innerWidth,innerHeight)*.12;
  if(!best||score>best.score)best={left,top,width,height,score};
 }
 if(!best)return;
 Object.assign(panel.style,{left:best.left+'px',top:best.top+'px',maxWidth:Math.floor(best.width)+'px',maxHeight:Math.floor(best.height)+'px'});
}
function placeTip(x,y,body=null){
 retainHero();heroTipKey=null;heroAnchor=null;inspectedBody=null;
 const panel=$('tip');panel.classList.remove('heroPopup');closeTraitDetail();panel.hidden=false;
 panel.style.removeProperty('max-width');panel.style.removeProperty('max-height');
 if(body){positionPanel(panel,spriteBounds(body),x+9,y+5);return}
 panel.style.left=Math.max(3,Math.min(innerWidth-panel.offsetWidth-6,x+9))+'px';panel.style.top=Math.max(3,Math.min(innerHeight-panel.offsetHeight-5,y+5))+'px';
}

function tooltip(u,x,y,anchor=null){
 if(pinnedHero||carry?.moving||!itemFocus.hidden)return;
 retainHero();
 const key=[u.id,u.star,u.pos,u.side,anchor?'':point].join('/');
 if(heroTipKey===key&&heroAnchor===anchor&&!$('tip').hidden)return;
 closeTraitDetail();heroTipKey=key;heroAnchor=anchor;$('tip').classList.add('heroPopup');
 const panel=$('tip');
 const owner=u.max!=null?null:anchor?null:point>=42?me:enemy;
 panel.innerHTML=heroContents41(u,owner);panel.liveHTML=null;
 panel.hidden=false;
 const body=anchor?null:bodies.find(b=>b.pos===point&&b.unit.id===u.id);
 inspectedBody=body?.unit||null;
 const anchoredSprite=anchor?.querySelector('.reserveActor');
 heroSource=anchor?.getBoundingClientRect()||(body?spriteBounds(body):{left:x-1,right:x+1,top:y-1,bottom:y+1});
 if(anchoredSprite){const spriteBox=anchoredSprite.getBoundingClientRect();heroSource={left:Math.min(heroSource.left,spriteBox.left),right:Math.max(heroSource.right,spriteBox.right),top:Math.min(heroSource.top,spriteBox.top),bottom:Math.max(heroSource.bottom,spriteBox.bottom)}}
 positionPanel(panel,heroSource,x+8,anchor?heroSource.top-panel.offsetHeight-6:y-panel.offsetHeight*.25);
}
let inspectedBody=null,heroSource=null;
let heroTipKey=null,heroAnchor=null,heroCloseTimer=null,traitCloseTimer=null,traitTrigger=null,pinnedHero=null;
const traitDetail=document.createElement('aside'),heroSheet=document.createElement('aside');
traitDetail.id='traitDetail';heroSheet.id='heroSheet';
for(const panel of [heroSheet,traitDetail]){panel.hidden=true;document.body.append(panel)}
function closeTraitDetail(){clearTimeout(traitCloseTimer);traitDetail.hidden=true;traitTrigger=null}
function closeSheet(){pinnedHero=null;heroSheet.hidden=true;closeTraitDetail()}
function deferHeroClose(){
 if(!heroTipKey){if(!pinnedHero)hideTip();return}
 if(heroCloseTimer)return;
 heroCloseTimer=setTimeout(()=>{heroCloseTimer=null;if(!$('tip').matches(':hover')&&!traitDetail.matches(':hover')&&!traitDetail.contains(document.activeElement)&&!$('tip').contains(document.activeElement))hideTip()},300);
}
function retainHero(){clearTimeout(heroCloseTimer);heroCloseTimer=null}
$('tip').addEventListener('pointerenter',retainHero);$('tip').addEventListener('pointerleave',deferHeroClose);
function showTrait(button){
 const d=traitDefs.find(v=>v.name===teams[Number(button.dataset.team)]);if(!d)return;
 retainHero();clearTimeout(traitCloseTimer);
 const owner=button.closest('#modal')||document.body;
 owner.append(traitDetail);traitTrigger=button;
 const counts=me?countTraits(me):{},count=counts[d.name]||0,active=tier(d.name,counts);
 const stat=(traitStats[d.stat]?.[1]||'').replace(/\.$/,'');
 const summary=d===traitDefs[0]?'Cada Vingador recebe o bônus da sua função. As defesas do brutamonte aumentam em pontos.':d.summary||(d===traitDefs[1]||d===traitDefs[2]?d.effect:d.stat==='intellect'?'O trio aumenta a armadura, a resistência mágica, o ataque e o dano mágico da equipe por característica ativa.':'Bônus '+stat+' para integrantes de '+d.name+'.');
 const levels=d.thresholds.map((n,i)=>{
  const current=active===i+1;
  const note=n>d.members.length&&d.emblem!=null?' · '+itemNames[d.emblem]:'';
  const amount=d.stat==='intellect'?'2% por característica':d.values[i];
  return '<li class="'+(current?'currentTier':'')+'"><b>('+n+')</b><span>'+amount+note+'</span></li>';
 }).join('');
 const total=d.stat==='intellect'&&active?'<p class="teamTotal">Equipe +'+Math.round(intellectBonus(counts)*100)+'%</p>':'';
 traitDetail.innerHTML=traitMarkup42(d,count,active,summary,levels,total);
 if(mobileScreen.matches){
  const dismiss=document.createElement('button');
  dismiss.type='button';dismiss.className='traitClose79';dismiss.setAttribute('aria-label','Fechar sinergia');
  dismiss.innerHTML=uiIcon('x');dismiss.onclick=closeTraitDetail;
  traitDetail.querySelector('.t42head').append(dismiss);
 }
 traitDetail.scrollTop=0;
 traitDetail.hidden=false;
 positionTraitDetail(button);
}
function positionTraitDetail(button){
 const parent=button.closest('#tip,#heroSheet'),r=(parent||button).getBoundingClientRect();
 const source=parent===$('tip')&&heroSource?heroSource:r;
 positionPanel(traitDetail,source,r.right+6,button.getBoundingClientRect().top-8,source===r?null:r);
}
function deferTraitClose(){clearTimeout(traitCloseTimer);traitCloseTimer=setTimeout(()=>{if(!mobileScreen.matches&&!traitDetail.matches(':hover,:focus-within')&&!traitTrigger?.matches(':hover,:focus-visible'))closeTraitDetail()},240)}
for(const root of [$('tip'),heroSheet,$('inside')]){
 for(const name of ['pointerover','focusin','click'])root.addEventListener(name,e=>{if(e.pointerType==='touch'&&e.type==='pointerover')return;const b=e.target.closest('.inspectTrait');if(b&&(b!==traitTrigger||traitDetail.hidden))showTrait(b)});
 root.addEventListener('pointerout',e=>{if(e.target.closest('.inspectTrait'))deferTraitClose()});
 root.addEventListener('focusout',deferTraitClose);
}
function previewMember(e){
 const button=e.target.closest('[data-member]');if(!button)return;
 const gallery=button.closest('.traitGallery'),previous=gallery.querySelector('[aria-pressed="true"]');
 if(previous===button)return;
 previous?.setAttribute('aria-pressed','false');button.setAttribute('aria-pressed','true');
 const skill=gallery.querySelector('.memberSkill');
 skill.innerHTML=memberAbility(roster[Number(button.dataset.member)]);
 skill.hidden=false;
 if(traitDetail.contains(button)){
  const roomBelow=innerHeight-traitDetail.getBoundingClientRect().top-6;
  traitDetail.style.maxHeight=Math.min(roomBelow,innerHeight*.9)+'px';
  if(button.getBoundingClientRect().bottom>traitDetail.getBoundingClientRect().bottom)button.scrollIntoView({block:'nearest'});
 }
}
for(const root of [traitDetail,$('inside')]){
 for(const action of ['pointerover','focusin','click'])root.addEventListener(action,previewMember);
}
traitDetail.onfocusout=deferTraitClose;
document.addEventListener('pointerdown',e=>{
 if(traitTrigger&&!traitDetail.contains(e.target)&&!traitTrigger.contains(e.target)&&!e.target.closest('.inspectTrait'))closeTraitDetail();
});
traitDetail.onpointerenter=()=>{retainHero();clearTimeout(traitCloseTimer)};
traitDetail.onpointerleave=()=>{deferTraitClose();if(traitTrigger?.closest('#tip'))deferHeroClose()};
$('modal').addEventListener('close',closeTraitDetail);
window.addEventListener('resize',()=>{closeSheet();hideTip()});
function inspectStats(u,owner){
 const live=u.max!=null,g=gearMods(u),counts=owner?countTraits(owner):{},b=bonuses(roster[u.id],counts,withEmblems(u)),s=applyAvengers(stats(u),b);
 if(u.summon)b.armor=b.mr=sentinelLevels[u.grade-1][1];
 const pct=n=>Math.round(n*100)+'%',num=n=>Math.round(n).toLocaleString('pt-BR');
 const intellect=live?u.intellect:b.intellect;
 const crit=live?u.crit:b.crit+g.crit+(shooterStats.get(u.id)?.crit??.15)-.15,ad=live?u.atk:(s.atk+b.adBonus)*(1+intellect)*(has(u,43)?1.1:1),ap=live?u.ap:(s.ap+b.apBonus)*(has(u,43)?1.1:1);
 const profile=combatProfile(u.id);
 const speed=(live?attackSpeed(u,u.target):(g.speed+b.speedBonus)*profile.speed*(b.avenger?.speed||1))*(live&&units.some(v=>v.hp>0&&v.side!==u.side&&has(v,23)&&dist(v.pos,u.pos)<=2)?.75:1);
 const enemies=live?units.filter(v=>v.side!==u.side&&v.hp>0):[];
 const statsList=[
  ['Vida',num(live?u.hp:s.hp)+' / '+num(live?u.max:s.hp)],
  ['Energia',Math.floor(energyNow(u))+' / '+energyLimit(u)],
  ['Dano de ataque (físico)',num(ad)],
  ['Poder de habilidade (PH)',num(ap)],
  ['Armadura',num(live?effectiveDefense(u,false,enemies):(g.armor+b.armor+profile.armor)*(1+intellect))],
  ['Resistência mágica',num(live?effectiveDefense(u,true,enemies):(g.mr+b.mr+profile.mr)*(1+intellect))],
  ['Velocidade de ataque',(speed*(live?ramp47():1)/attackPeriod47).toLocaleString('pt-BR',{maximumFractionDigits:2})+' /s'],
  ['Alcance',(live?u.range:s.range)+((live?u.range:s.range)===1?' casa':' casas')],
  ['Chance de crítico',pct(Math.min(1,crit))],
  ['Dano crítico',pct(criticalMultiplier(u,crit))],
  ['Esquiva',pct(live?u.dodge:Math.min(.85,b.dodge+g.dodge))],
  ['Escudo',num(live?shieldTotal(u):Math.round(s.hp*b.barrier))]
 ];
 if(live&&u.vulnerable?.until>elapsed)statsList.push(['Vulnerável','+'+u.vulnerable.percent+'% · '+Math.ceil(u.vulnerable.until-elapsed)+' s']);
 if(live&&u.nextCut)statsList.push(['Próximo golpe físico','+15%']);
 if(live&&u.bleed?.until>elapsed)statsList.push(['Sangramento · −15% cura',u.bleed.damage+'/s · '+Math.ceil(u.bleed.until-elapsed)+' s']);
 if(live&&u.confusion?.until>elapsed)statsList.push(['Confusão Mental',(u.confusion.until-elapsed).toFixed(1)+' s']);
 if(intellect)statsList.push(['Dano mágico · Super Inteligência','+'+pct(intellect)]);
 if(live)statsList.push(['Dano físico causado',num(u.physicalDealt||0)],['Dano mágico causado',num(u.magicDealt||0)]);
 return statRows41(statsList);
}
function heroContents41(u,owner){
 const h=roster[u.id],ev=evolution(u.id);
 const status=u.id===2?'Força Gama · '+(u.gamma||0)+'/10':isPhoenix(u)?'Fênix · '+(3-(u.revivesUsed||0))+' ressurreições restantes':u.phaseCharge?'Próximo golpe · +100% físico':uniqueState45(u);
 const extra=h.npc||u.max!=null?'':(combatProfile(u.id).role==='Brutamonte'||stats(u).range<3?'Frente':'Retaguarda')+' · '+(ev.best===3?'3★':ev.copies+'/'+ev.goal+' cópias');
 return heroHead41(u,owner)+'<dl>'+inspectStats(u,owner)+'</dl><b>'+skillName(u)+'</b><p>'+skillMarkup(u)+'</p><small class="heroState">'+status+'</small>'+(extra?'<small>'+extra+'</small>':'')+equipment(u).map(id=>'<span class="equipped" tabindex="0" data-item="'+id+'">'+itemIcon(itemNames[id])+itemNames[id]+'</span>').join('');
}
function pinHero(u,owner){
 resetBarHover();closeTraitDetail();hideTip();pinnedHero={u,owner,phase,round};
 heroSheet.innerHTML=heroContents41(u,owner);heroSheet.liveHTML=null;
 pinnedHero.stats=inspectStats(u,owner);heroSheet.querySelector('.sheetClose').onclick=closeSheet;heroSheet.hidden=false;
}
function boardInspection(n){
 if(n==null)return null;
 if(phase==='fight'){const u=units.find(v=>v.hp>0&&v.pos===n);return u&&[u,null]}
 const own=n>=42,owner=own?me:enemy;if(!own&&n>=28)return null;
 if(!owner)return null;
 const u=deployment(owner).find(v=>posOf(v,own?0:1)===n);return u&&[u,owner];
}
// O retângulo usado para desenhar os itens também delimita a área de consulta.
function gearIndexAt(b,x,y){
 const row=b.gearRow;
 if(!row||y<row.top||y>row.top+row.height)return -1;
 const dx=x-row.left,index=Math.floor(dx/row.step);
 return index>=0&&index<row.count&&dx-index*row.step<=row.width?index:-1;
}
function gearAt(x,y){
 const r=field.getBoundingClientRect(),px=(x-r.left)*1000/r.width,py=(y-r.top)*600/r.height;
 for(let j=bodies.length-1;j>=0;j--){
  const b=bodies[j],index=gearIndexAt(b,px,py);
  if(index>=0)return equipment(b.unit)[index];
 }
}
document.addEventListener('pointerdown',e=>{if(recipePanel&&!recipePanel.contains(e.target))closeRecipes()},true);
document.addEventListener('keydown',e=>{
 if(!recipePanel)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeRecipes()}
 else if(e.key==='d'||e.key==='f'||e.key==='Delete')closeRecipes();
},true);
window.addEventListener('resize',closeRecipes);
$('modal').addEventListener('close',closeRecipes);
document.addEventListener('contextmenu',e=>{
 const tile=e.target.closest('.bagItem,.itemTile,.equipped');
 const item=tile?Number(tile.dataset.item):e.target===field?gearAt(e.clientX,e.clientY):null;
 if(item!=null&&itemNames[item]){
  e.preventDefault();const x=e.clientX,y=e.clientY;
  openRecipes(item,(tile?.closest("#items")??tile)?.getBoundingClientRect()??{left:x-6,right:x+6,top:y-6,bottom:y+6});return;
 }
 if(recipePanel?.contains(e.target)){e.preventDefault();return}
 let pair=null;const card=e.target.closest('#cards .card'),slot=e.target.closest('#bench .slot');
 if(card){const id=shop[[...$('cards').children].indexOf(card)];if(id!=null)pair=[{id,star:1},null]}
 else if(slot){const u=me.pieces.find(v=>v.pos===28+[...$('bench').children].indexOf(slot));if(u)pair=[u,null]}
 else if(e.target.matches('#farBench i')){
  const u=bench(enemy)[[...$('farBench').children].indexOf(e.target)];if(u)pair=[u,null];
 }
 else if(e.target===field)pair=phase==='fight'?battleInspection(e):boardInspection(hitPos(e));
 if(pair){e.preventDefault();pinHero(...pair)}
});
document.addEventListener('pointerdown',e=>{if(e.button===0&&pinnedHero&&!e.target.closest('#heroSheet,#traitDetail'))closeSheet()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeSheet();hideTip()}});
let statRefresh=0;
function refreshSheet(ms){
 if(!pinnedHero&&(!heroTipKey||!inspectedBody||phase!=='fight'))return;
 if(!pinnedHero){
  if(ms-statRefresh<150)return;
  statRefresh=ms;
  const panel=$('tip'),dl=panel.querySelector('dl');
  if(dl&&inspectedBody.max!=null)refreshLive41(panel,inspectedBody);
  return;
 }
 if(phase!==pinnedHero.phase||round!==pinnedHero.round||document.body.classList.contains('inLobby'))return closeSheet();
 if(phase!=='fight'||ms-statRefresh<150)return;
 statRefresh=ms;
 if(pinnedHero.u.max!=null)refreshLive41(heroSheet,pinnedHero.u);
}
function refreshLive41(panel,u){
 const html=inspectStats(u,null);
 if(panel.liveHTML!==html){panel.querySelector('dl').innerHTML=html;panel.liveHTML=html}
 const state=panel.querySelector('.heroState');
 if(state)state.textContent=u.id===2?'Força Gama · '+(u.gamma||0)+'/10':isPhoenix(u)?'Fênix · '+(3-(u.revivesUsed||0))+' ressurreições restantes':u.phaseCharge?'Próximo golpe · +100% físico':uniqueState45(u);
}


function bindTip(el,u){el.onpointerenter=el.onpointermove=e=>e.pointerType==='touch'?undefined:carry?.moving?hideTip():heldItem&&me.pieces.includes(u)?previewEquip(u,e.clientX,e.clientY):tooltip(u,e.clientX,e.clientY,el);el.onpointerleave=deferHeroClose;el.onfocus=()=>{const b=el.getBoundingClientRect();tooltip(u,b.left,b.top,el)};el.onblur=deferHeroClose}
function hideTip(){inspectedBody=null;heroSource=null;retainHero();heroTipKey=null;heroAnchor=null;$('tip').classList.remove('heroPopup');$('tip').hidden=true;if(traitTrigger?.closest('#tip'))closeTraitDetail()}
$('roll').onclick=()=>{
 if(phase!=='prep'||finished||gold<2||carry)return;
 if(room.playing&&room.market)return market74(true);
 if(!canEdit())return;
 spendGold(2);draw();update();msg('');
};
$('xp').onclick=()=>{
 if(!canEdit()||carry||gold<4||level>=10)return;
 const prev=level;spendGold(4);gainXP(4);update();
 msg((prev===level?'+4 XP':'Nível '+level+' · '+cap()+' vagas')+' · '+gold+' de ouro');
};
$('lock').onclick=()=>{if(!canEdit()||carry)return;locked=!locked;update();msg(locked?'Loja travada.':'Loja liberada.')};
$('sell').onclick=()=>{if(!carry)sell()};
const posOf=(u,side)=>side?27-u.pos:42+u.pos;
// Projeção visual. O cálculo de distância e os tempos de impacto usam o tabuleiro lógico.
function viewCell(i){return room.battle&&room.battle.seats[1]===me.idx?69-i:i}
function rowStep(){return mobileScreen.matches?40.2:46.8}
function hex(i){
 const cell=viewCell(i),p=boardPoint(cell);
 if(mobileScreen.matches)p.y=157+Math.floor(cell/7)*rowStep();
 return p;
}
function halfCell(i){return (62+Math.floor(viewCell(i)/7)*2.3)/2}
function boardPoint(i){let r=Math.floor(i/7),c=i%7;const w=62+2.3*r;return {x:510+(c-3+((r%2)-.5)*.46)*w,y:97+r*46.8}}
function dist(i,j){function cube(n){let r=Math.floor(n/7),q=n%7-(r-(r&1))/2;return [q,r,-q-r]}let a=cube(i),b=cube(j);return Math.max(...a.map((v,k)=>Math.abs(v-b[k])))}
const neighbors=i=>Array.from({length:70},(_,n)=>n).filter(n=>dist(i,n)===1);
function start(){if(finished){document.body.classList.add('inLobby');return}if(phase!=='prep')return;if(!board(me).length&&bench(me).length)return msg('Coloque pelo menos um herói em campo.');globalThis.cancelIntent?.();globalThis.forgetSave?.();phase='fight';result47='';sel=null;chosen=null;heldItem=false;clearCarry();hideTip();oppIndex=players.indexOf(enemy);elapsed=0;delay=0;effects=[];
 units=(room.battle?room.battle.seats.map(i=>players[i]):[me,enemy]).flatMap((p,side)=>{const counts=countTraits(p);return deployment(p,counts).map(u=>{
 const gear=[...equipment(u)];if(gear.includes(42))gear.push(...[0,1].map(()=>9+Math.floor(fightRandom()*32)));const holder={...u,gear},h=roster[u.id],pos=posOf(u,side),mods=bonuses(h,counts,withEmblems(holder)),s=applyAvengers(stats(holder),mods);
 return {...holder,...s,...mods,max:s.hp,side,pos,from:pos,moveAt:-2,atk:(s.atk+mods.adBonus)*(1+mods.intellect),ap:s.ap+mods.apBonus,mana:0,cd:fightRandom()*.5,anim:'idle',end:0,motionStart:0,stun:0,shield:Math.round(s.hp*mods.barrier),until:6,owner:null,mark:0}
 })});equipCombat();for(const u of units){u.baseAD45=u.atk;u.baseAP45=u.ap;u.baseSpeed45=u.speed}trait65Start();update();msg('Combate contra '+enemy.name+'.');}
$('launch').onclick=confirmFormation;
$('newMatch').onclick=()=>{if(finished){document.body.classList.add('inLobby');$('deploy').focus()}};
function fx(kind,a,b,color,value,preference){effects.push({kind,a,b,color,value,preference,t:elapsed,end:elapsed+(kind==='label'?.75:.32)})}
// Escudos de Groot têm prazo próprio, inclusive quando outro aliado gera escudo.
function barkTotal(u){
 return u.bark?.reduce((n,b)=>n+b.hp,0)||0;
}
function growShields(groot,friends,health){
 sfx45('barrier');
 const damage=groot.ap*.8;
 const layers=friends.map(v=>{
  const layer={hp:health};
  (v.bark??=[]).push(layer);
  fx('area',v.pos,v.pos,'#84ed87');
  if(v!==groot)attackEffect(groot,v,true);
  return {v,layer};
 });
 later(2.5,()=>{
  for(const {v,layer} of layers)v.bark=v.bark.filter(x=>x!==layer);
  for(const {v} of layers){
   fx('area',v.pos,v.pos,'#b3e785');
   for(const foe of units)if(foe.side!==groot.side&&foe.hp>0&&dist(v.pos,foe.pos)<=1)hit(groot,foe,damage,true);
  }
 });
}
function chargeSuit(u){
 if(u.vibranium?.until>elapsed)return;
 sfx45('absorb');
 const state=u.vibranium={until:elapsed+2.5,rate:[.2,.3,.4][u.star-1],sources:new Map(),total:0};
 fx('area',u.pos,u.pos,'#be78ff');
 later(2.5,()=>{
  if(u.vibranium!==state)return;
  u.vibranium=null;
  if(u.hp<=0||!state.total)return;
  sfx45('absorb');
  fx('area',u.pos,u.pos,'#ce85ff');
  for(const [v,amount] of state.sources)if(v.hp>0&&v.side!==u.side){
   fx('beam',u.pos,v.pos,'#ce85ff');
   hit(u,v,amount,false,false,true,false,'return');
  }
 });
}
function shieldTotal(u){
 return barkTotal(u)+(u.shield||0)+(u.cageUntil>elapsed?u.cageShield||0:0)+(u.starkUntil>elapsed?u.starkShield||0:0);
}
function breakShield(u,amount){
 const cage=u.cageUntil>elapsed?u.cageShield||0:0,used=Math.min(cage,amount);
 if(used){
  u.cageShield-=used;
  if(!u.cageShield){u.cageCharged=true;fx('label',u.pos,u.pos,'#ffd36d','Punho carregado')}
 }
 const stark=Math.min(u.starkUntil>elapsed?u.starkShield||0:0,amount-used);
 if(stark)u.starkShield-=stark;
 let remaining=amount-used-stark;
 if(u.bark)for(const layer of u.bark){
  const spent=Math.min(remaining,layer.hp);layer.hp-=spent;remaining-=spent;
 }
 const other=Math.min(u.shield||0,remaining);
 if(other)u.shield-=other;
 return amount-remaining+other;
}
function criticalMultiplier(u,chance){
 return 1.5+(has(u,15)?.1:0)+(has(u,33)?.4:0)+Math.max(0,chance-1);
}
function effectiveDefense(u,magic,enemies){
 const base=magic?u.mr*(enemies.some(v=>has(v,31)&&dist(v.pos,u.pos)<=2)?.75:1):u.armor*(u.shredded?.65:1);
 return (base+(has(u,20)?15*enemies.filter(v=>v.target===u).length:0))*(1+(u.intellect||0));
}
// Todo ataque básico usa AD e armadura. Efeitos adicionais têm seu próprio impacto.
const metalArmor=new Set([1,10,52,75,96,98]);
function isPunchAttack(u,kind,ability){
 // O mergulho da Namorita usa a animação de onda, mas termina com um soco.
 if(u.id===50||u.id===12)return true;
 if(ability)return ['barBrawl','punch','ShangChi','Hercules'].includes(roster[u.id].action);
 if(roster[u.id].action==='hydraGuard')return true;
 return !roster[u.id].npc&&(kind==='brawl'||kind==='impact'||kind==='chi');
}
function basicHit(a,b,multiplier=1,proc=false){
 return hit(a,b,a.atk*multiplier,false,true,proc);
}
function hit(a,b,n,magical,basic=false,proc=false,ignoreArmor=false,fixed=null){
 const magic=!basic&&magical;
 if(b.hp<=0||below48(b))return 0;
 const punch=!proc&&!fixed&&isPunchAttack(a,basic?strikeKind(a,false,b):null,!basic);
 const primaryPunch=punch&&(!basic||n>=a.atk),boostedPunch=primaryPunch&&(!basic||n>a.atk);
 if(basic&&elapsed<a.orderUntilAlly)n*=1.20;
 const powered=basic&&!proc&&a.cageCharged;
 if(powered)n+=a.atk;
 n=modifyIncoming(a,b,n,basic,proc);if(n<=0)return 0;
 if(powered){a.cageCharged=false;fx('area',a.pos,b.pos,'#ffd36d')}
 const sword=a.id===18&&!magic&&!proc;
 if(sword&&a.nextCut){n*=1.15;a.nextCut=false}
 const critical=!fixed&&(!magic||has(a,33))&&fightRandom()<a.crit;
 n=trait65Damage(a,b,n,magic,basic,proc);
 const raw=n*ramp47()*(a.quarry===b?[1,1.10,1.20,1.35][a.hunt]:1)*(magic?1+(a.intellect||0):a.physical)*(critical&&!has(b,17)?criticalMultiplier(a,a.crit):1)*(has(a,14)?(b.max>1600?1.45:1.2):1);
 const live=units.filter(v=>v.side!==b.side&&v.hp>0);
 let defense=effectiveDefense(b,magic,live);
 if(basic&&b.fracture){defense*=.45;b.fracture=false}
 let d=fixed?n:Math.max(1,Math.round(raw*100/(100+(ignoreArmor?0:defense))+1e-9));
 if(basic&&b.id===2)b.gamma=Math.min(10,(b.gamma||0)+1);
 if(b.vulnerable?.until>elapsed)d=Math.round(d*(100+b.vulnerable.percent)/100);
 const suit=b.vibranium;
 if(suit?.until>elapsed&&d>0){
  const held=Math.round(d*suit.rate);
  d-=held;
  // O retorno de outro traje não pode alimentar um ciclo de reflexos.
  if(held&&fixed!=='return'&&a.side!==b.side){
   suit.total+=held;suit.sources.set(a,(suit.sources.get(a)||0)+held);
  }
 }
 // Play once at contact, even if a shield absorbs the blow. Cleave shares this impact.
 if(primaryPunch&&d>0){
  const strong=powered||boostedPunch||(critical&&!has(b,17))||d>=b.max*.14;
  sfx45(a.id===38?'seismic':strong?'punch-heavy':'punch-normal');
 }
 if(shieldTotal(b)>0){
  const absorbed=breakShield(b,d);
  if(absorbed>0&&!proc&&!fixed)sfx45('block');
  d-=absorbed;
 }else if(d>0&&!magic&&!ignoreArmor&&!proc&&!fixed&&defense>0&&
    (metalArmor.has(b.id)||b.armored))sfx45('armor');
 d=Math.min(b.hp,d);b.hp-=d;
 if(sword&&d>0){
  if(basic)a.nextCut=true;
  if(b.hp>0){
   if(!b.bleed)fx('label',b.pos,b.pos,'#ff865d','Sangramento');
   b.bleed={source:a,damage:[10,15,25][a.star-1],next:b.bleed?.next??elapsed+1,until:elapsed+4};
  }
 }
 if(!fixed)b.mana=Math.min(energyLimit(b),b.mana+5*(b.avenger?.energy||1));
 if(d){b.heavy45=d>=b.max*.14;if(basic&&!proc){a.basicDealt=(a.basicDealt||0)+d;if(critical&&!has(b,17))a.basicCrits=(a.basicCrits||0)+1}if(magic)a.magicDealt=(a.magicDealt||0)+d;else a.physicalDealt=(a.physicalDealt||0)+d;b.flashUntil=elapsed+.14;b.hitFrom=hex(a.pos).x<=hex(b.pos).x?1:-1;fx('label',b.pos,b.pos,magic?'#52baff':'#ff683b',Math.round(d)+(critical?'!':''),'damageNumbers');if(a.hp>0)healUnit(a,d*(a.leech+(a.hp<a.max*.5?(a.lowLeech||0):0)),false)}
 if(b.hp<=0){b.vulnerable=null;b.vibranium=null;b.bleed=null;b.nextCut=false;b.starkBurn=null;b.confusion=null}gearAfterHit(a,b,d,magic,basic,proc,critical);afterExpansionHit(a,b,d,basic,proc);finishHit45(a,b,d,proc);if(b.inSight&&(b.hp<=0||b.decoy))refreshHunt(1-b.side,b);if(b.hp<=0&&!b.decoy)dropComponent(b);trait65Hit(a,b,d,magic,basic,proc,critical&&!has(b,17));return d
}
function basicAttack(u,t,foes){u.swingSide=(u.swings||0)%2;gearStartAttack(u,t,foes);onExpandedBasic(u,t,foes);const blast=u.id===17&&u.swings%4===0;attackEffect(u,t,false,[],()=>{const boosted=u.phaseCharge;
 if(boosted){u.phaseCharge=false;u.phaseVictim=null}
 const damage=basicHit(u,t,boosted?2:1);
 if(blast){
  sfx45('explosion');fx('area',t.pos,t.pos,'#ffb449');
  for(const v of units)if(v.hp>0&&v.side===t.side&&dist(v.pos,t.pos)<=1)hit(u,v,u.atk*.6,false,false,true);
 }
 if(!damage||!u.cleave)return;
 const adjacent=foes.filter(v=>v!==t&&dist(v.pos,t.pos)===1).sort((a,b)=>dist(a.pos,u.pos)-dist(b.pos,u.pos));
 for(const v of adjacent.slice(0,u.cleave)){basicHit(u,v,.45);fx('area',v.pos,v.pos,'#ffb880')} });
}
function scalingText(id,s,star=1){
 const action=roster[id].action;
 if(action==='ProfessorX')return 'Controle por 3 s · '+star+(star===1?' alvo':' alvos')+' · usa o ataque físico do inimigo controlado.';
 if(action==='Odin')return 'A lança usa o poder de habilidade (PH) de quem recebeu as cargas.';
 if(action==='BrotherVoodoo')return 'Devolve 50% do dano causado pelo inimigo.';
 if(['taunt','protect','empathy','furyOrder','Karnak','Wong','Namora','IraniRael','DoctorStrange','contain','hydraGuard'].includes(action)){
  if(['protect','empathy'].includes(action))return 'Poder de habilidade (PH) · '+s.ap;
  if(action==='taunt')return 'Escudo · '+Math.round(s.atk*3.15);
  return '';
 }
 if(id===1)return 'Dano mágico por impacto · '+Math.round(starkForm({star}).impact*s.ap)+' antes da resistência mágica.';
 if(id===5)return 'Redução de dano · '+[20,30,40][star-1]+'% por 2,5 s';
 if(id===2)return 'Dano físico · 190% a 418% do AD · ignora armadura.';
 return magicIds.has(id)?'Poder de habilidade (PH) · '+s.ap:'Ataque físico (AD) · '+s.atk;
}
function stepTo(u,candidates){const occupied=new Set(units.filter(v=>v!==u&&v.hp>0).map(v=>v.pos));if(u.rootUntil>elapsed)return;const target=candidates[0];if(!target)return;
// Find the first reachable attack hex by breadth-first search.
 const q=[[u.pos,-1]],seen=new Set([u.pos]);for(let k=0;k<q.length;k++){const [p,first]=q[k];if(first>=0&&dist(p,target.pos)<=u.range){walkTo(u,first);return}for(const v of neighbors(p).sort((a,b)=>dist(a,target.pos)-dist(b,target.pos))){if(!occupied.has(v)&&!seen.has(v)){seen.add(v);q.push([v,first<0?v:first])}}}}
function teleportBeside(u,t){
 const allowed=neighbors(t.pos).filter(p=>!units.some(v=>v!==u&&v.hp>0&&v.pos===p));
 if(!allowed.length)return false;
 const dest=allowed.sort((a,b)=>dist(a,u.pos)-dist(b,u.pos))[0];
 sfx45('teleport');fx('area',u.pos,u.pos,'#af6aee');u.from=u.pos=dest;u.moveAt=-2;u.visualOrigin=null;u.leg=null;
 u.face=hex(t.pos).x<hex(dest).x;fx('area',dest,dest,'#af6aee');return true;
}
function castBamf(u,foes,amount){
 const ranked=foes.slice().sort((a,b)=>a.hp-b.hp||a.pos-b.pos),first=ranked[0];
 teleportBeside(u,first);
 attackEffect(u,first,true,[],v=>hit(u,v,amount,true));
 const follow=elapsed+.47;
 effects.push({kind:'area',a:first.pos,b:first.pos,t:elapsed,end:follow+.01,color:'#bc8cf4',events:[{at:follow,apply:()=>{
  if(u.hp<=0)return;
  const next=ranked.slice(1).find(v=>v.hp>0);if(!next||!teleportBeside(u,next))return;
  u.target=next;u.anim='cast';u.motionStart=elapsed;u.end=elapsed+.45;u.cd=.55;
  attackEffect(u,next,true,[],v=>hit(u,v,amount,true));
 }}]});
}
function castGamma(u,amount){
 const damage=amount*(1+.12*(u.gamma||0)),center=u.pos;
 const power=Math.min(1,(u.gamma||0)/10);
 u.gamma=0;u.jumpAt=elapsed;u.end=elapsed+.80;u.cd=.85;
 const land=elapsed+.48;
 const smash={kind:'gamma',a:center,t:elapsed,land,power,end:land+.57};
 smash.events=[{at:elapsed+.09,apply:()=>{if(u.hp>0)sfx45('jump')}},{at:land,apply:()=>{
  if(u.hp<=0)return;
  smash.landed=true;sfx45('seismic');
  for(const v of units.filter(v=>v.side!==u.side&&v.hp>0&&dist(center,v.pos)<=2))hit(u,v,damage,false,false,false,true);
 }}];
 effects.push(smash);
}
function tickBleed(v){
 const wound=v.bleed;if(!wound)return;
 while(v.bleed===wound&&v.hp>0&&wound.next<=Math.min(elapsed,wound.until)+1e-8){
  wound.next++;
  // Dano periódico fixo, absorvido pelo escudo. Não dispara outro golpe da espada.
  hit(wound.source,v,wound.damage,false,false,true,false,'bleed');
 }
 if(v.hp<=0||elapsed+1e-8>=wound.until)v.bleed=null;
}
function healUnit(u,amount,audible=true){
 if(u.bleed&&elapsed<u.bleed.until)amount*=.85;
 if(u.hp<=0||u.starkBurn&&elapsed<u.starkBurn.until)return;
 const before=u.hp;
 u.hp=Math.min(u.max,u.hp+amount*(1-Math.min(.7,overtime47()*.1)));
 if(audible&&u.hp>before)sfx45('heal');
}
function burnImpact(u,v,amount){
 const guarded=v.spellGuard;hit(u,v,amount,true);
 if(guarded||v.hp<=0)return;
 v.starkBurn={source:u,damage:u.ap*.3,next:v.starkBurn?.next??elapsed+1,until:elapsed+3};
}
function tickStarkBurn(v){
 const burn=v.starkBurn;if(!burn)return;
 while(v.hp>0&&burn.next<=Math.min(elapsed,burn.until)+1e-8){
  hit(burn.source,v,burn.damage,true,false,true);fx('area',v.pos,v.pos,'#ff8030');burn.next++;
 }
 if(v.hp<=0||elapsed+1e-8>=burn.until)v.starkBurn=null;
}
function castStark(u,target){
 const amount=u.ap*starkForm(u).impact;
 if(u.star===1){attackEffect(u,target,true,[],v=>hit(u,v,amount,true));return}
 if(u.star===2){
  for(let i=0;i<3;i++)later(i*.17,()=>{
   if(u.hp<=0)return;
   const next=target.hp>0?target:units.filter(v=>v.hp>0&&v.side!==u.side).sort((a,b)=>dist(u.pos,a.pos)-dist(u.pos,b.pos))[0];
   if(next)attackEffect(u,next,true,[],v=>burnImpact(u,v,amount));
  });
  return;
 }
 sfx45('barrier');u.starkShield=Math.round(u.max*.25);u.starkUntil=elapsed+4;fx('area',u.pos,u.pos,'#8ce3ec');
 attackEffect(u,target,true,[],v=>{
  fx('area',v.pos,v.pos,'#ffad52');
  for(const foe of units)if(foe.hp>0&&foe.side!==u.side&&dist(foe.pos,v.pos)<=1)burnImpact(u,foe,amount);
 });
}
function cast(u,t,foes){const h=roster[u.id],a=h.action, friends=units.filter(v=>v.side===u.side&&v.hp>0),magical=magicIds.has(u.id),amt=(magical?u.ap:u.atk)*([2,17,26].includes(u.id)?1.9:2.1)*(isPhoenix(u)?1.15:1);u.mana=has(u,44)?20:0;u.manaLimit=h.energyCost;gearCast(u);if(u.spearCharges>0){u.spearCharges--;sfx45('spear');fx("beam",u.pos,t.pos,"#ffdb78");hit(u,t,u.ap*.65,true,false,true)}if(u.hp<=0)return;castSound(u,t);trait65Cast(u,t);u.anim='cast';u.motionStart=elapsed;u.motionTarget=t;u.releaseAt=null;u.strikeKind=strikeKind(u,true,t);u.end=elapsed+(u.id===8?.82:.52);fx('label',u.pos,u.pos,'#ffde75',skillName(u),'skillNames');
 if(u.id===17){
  u.rapidUntil=elapsed+3;
  u.cd=.52;
  fx('label',u.pos,u.pos,'#ffab46','+'+Math.round((rapidFire(u)-1)*100)+'% Vel. ataque');
 }
 if(u.id===30){
  u.orderUntil=elapsed+5;
  fx('area',u.pos,u.pos,'#ffce59');
  for(const v of friends)if(v!==u&&dist(u.pos,v.pos)===1){
   v.orderUntilAlly=elapsed+5;
   fx('beam',u.pos,v.pos,'#ffd76a');fx('label',v.pos,v.pos,'#ffda78','+20%');
  }
  return
 }
 if(u.id===16){
  const extra=foes.filter(v=>v!==t&&v.hp>0&&!below48(v)).sort((a,b)=>dist(a.pos,t.pos)-dist(b.pos,t.pos)||a.pos-b.pos).slice(0,2);
  u.end=elapsed+.96;
  attackEffect(u,t,true,extra,v=>{
   const blocked=v.spellGuard||below48(v);
   hit(u,v,amt,true);
   if(blocked||v.hp<=0)return;
   const percent=[15,20,30][u.star-1];
   if(!(v.vulnerable?.until>elapsed&&v.vulnerable.percent>percent))v.vulnerable={percent,until:elapsed+3};
   fx('label',v.pos,v.pos,'#ffae73','Vulnerável');
  });
  return;
 }
 if(u.summon){contain(u);return}
 if(u.id===1){castStark(u,t);return}
 if(h.npc){if(a==='hydraGuard'){guard(u,amt);u.mark=elapsed+2;friends.filter(v=>v!==u&&dist(u.pos,v.pos)<=1).forEach(v=>guard(v,amt*.6,u))}else if(a==='hydraBomb'){const p=t.pos;attackEffect(u,t,true);effects.push({kind:'warning',a:p,b:p,t:elapsed,end:elapsed+1,color:'#ff975a'});later(1,()=>{sfx45('explosion');fx('area',p,p,'#ffab68');for(const v of foes.filter(v=>v.hp>0&&dist(v.pos,p)<=1))hit(u,v,amt,false)})}else{for(let i=0;i<(a==='hydraRifle'?3:1);i++)later(i*.2,()=>{if(u.hp>0&&t.hp>0)attackEffect(u,t,true,[],v=>hit(u,v,a==='hydraRifle'?amt*.46:amt,false))})}return}
 if(a==='cageGuard'){
  sfx45('barrier');u.cageShield=Math.round(3*u.atk);u.cageUntil=elapsed+4;fx('area',u.pos,u.pos,'#ffd36d');return;
 }
 if(castSignature(u,t,foes,friends))return;
 if(h.slug){castExpansion(u,t,foes,friends,amt);return}if(a==='drain'){for(let j=0;j<3;j++)later(j*.15,()=>{if(u.hp>0&&t.hp>0){attackEffect(u,t,true,[],v=>{const dealt=hit(u,v,amt/3,magical);if(u.hp>0)healUnit(u,dealt*.5)})}});return}
 if(a==='gamma'){castGamma(u,amt);return}if(a==='bamf'){castBamf(u,foes,amt);return}
 if(a==='groot'){growShields(u,friends,Math.round(amt*1.5));return}
 if(u.id===5){chargeSuit(u);return}
 if(a==='protect'||a==='taunt'){sfx45('barrier');const targets=a==='protect'?[friends.sort((x,y)=>x.hp/x.max-y.hp/y.max)[0]]:[u];for(const v of targets){v.shieldSkill=a;v.shield=Math.round(amt*1.5);v.until=elapsed+4;attackEffect(u,v,true);fx('area',v.pos,v.pos,'#84e5ce')}if(a==='taunt')u.mark=elapsed+3;return}
 if(a==='dash'){t=foes.slice().sort((x,y)=>x.hp-y.hp)[0];const n=neighbors(t.pos).find(n=>!units.some(v=>v.hp>0&&v.pos===n));if(n!=null){sfx45('speed');beginDisplacement(u,n)}}
 if(a==='pull'){t=foes.slice().sort((x,y)=>dist(u.pos,y.pos)-dist(u.pos,x.pos))[0];const n=neighbors(u.pos).find(n=>!units.some(v=>v.hp>0&&v.pos===n));if(n!=null){beginDisplacement(t,n)}}
 let targets=[t];if(['storm','slam','burst'].includes(a))targets=foes.filter(v=>dist(v.pos,t.pos)<=1);if(a==='chain')targets=foes.slice(0,3);
 if(a==='line'){const cone=opticCone(u.pos,t.pos);targets=foes.filter(v=>cone.contains(v.pos))}
 function apply(v){if(v.hp<=0)return;const dealt=hit(u,v,amt,magical);if(dealt&&a==='absorb')steal45(u,v);if(u.hp>0&&(a==='absorb'||a==='drain'))healUnit(u,dealt*.5);if(a==='stun'||a==='slam')v.stun=elapsed+1.4;if(a==='mark')v.mark=elapsed+3}
 if(a==='chain'){attackEffect(u,t,true,targets.filter(v=>v!==t),apply);return}
 attackEffect(u,t,true,[],v=>{
 let struck=[v];
 if(['storm','slam','burst'].includes(a))struck=foes.filter(target=>dist(target.pos,v.pos)<=1);
 if(a==='line')struck=targets;
 if(u.id===4)sfx45('electric');
 if(a==='absorb')sfx45('absorb');
 for(const victim of struck){
   if(victim!==v)fx('contact',victim.pos,victim.pos,h.b);
   if(['storm','burst','slam'].includes(a))fx('area',victim.pos,victim.pos,u.id===13?'#a7ecff':h.b);
   apply(victim);
  }
 });
}
// Durations (including CC and inter-round rest) are measured in real seconds.
const normal47=30,limit47=45,break47=5,attackPeriod47=1.45;
let result47='';
function overtime47(){return Math.min(15,Math.max(0,Math.floor(elapsed-normal47+1.000001)))}
function ramp47(){return 1.1**overtime47()}
function closeBattle47(){
 stopBursts();
 for(const u of units)if(u.id===17)u.rapidUntil=elapsed;
 const score=[0,0];
 for(const v of units)score[v.side]+=Math.max(0,v.hp);
 const winner=score[0]>score[1]?0:1;
 const won=room.battle?room.battle.seats[winner]===me.idx:winner===0;
 result47=won?'Vitória':'Derrota';
 // Keep the final board visible. Pending attacks and healing cannot reverse the result.
 for(const e of effects)if(e.events)e.events.length=0;
 delay=Number.EPSILON;
 syncMusic();
 if(won)playResultSound('victory');
}

function tick(dt){
 elapsed+=dt;
 if(delay>0){
  delay+=dt;effects=effects.filter(e=>e.end>elapsed);
  if(delay>=break47-1e-8){delay=0;finish()}
  return
 }
 if(elapsed>=limit47-1e-8){closeBattle47();return}

 trait65Tick();
 if(elapsed>=3){refreshHunt(0);refreshHunt(1)}
 for(const v of units){advanceDive48(v);tickStarkBurn(v);tickBleed(v);uniquePulse45(v)}
 for(const e of effects)if(e.kind==='strike'&&!e.played45&&e.t<=elapsed){
  e.played45=true;
  const actor=e.source;
  if(e.ability&&e.weapon==='impact'&&actor?.id===39){
   sfx45('punch-heavy');
  }else if(e.weapon==='quake'&&actor?.id===69){
   sfx45('landing');
  }else if(e.weapon==='starkMissile'||e.weapon==='starkSiege'){
   sfx45('missile');
  }else if(e.weapon==='lightning'||e.weapon==='vortex'){
   sfx45('electric');
  }else if(e.weapon==='speed'||e.weapon==='portal'||e.weapon==='wave'||e.weapon==='ring'){
   sfx45(e.weapon,actor?.id,actor,e.end-elapsed);
  }else if(actor?.id===17&&e.weapon==='shell'){
   if(e.ability&&actor.hp>0)sfx45('rocket-burst',actor.id,actor);
   else if(!e.ability&&rapidFire(actor)===1)sfx45('gunshot');
  }else if(e.weapon==='bullet'||e.weapon==='volley'||(e.weapon==='shell'&&!e.ability)){
   // A arma registrada no lançamento decide o áudio, mesmo se o herói trocar de modo.
   sfx45('gunshot');
  }else if(actor?.id===8&&e.ability){
   sfx45('mage-power',8);
  }else if(actor&&backlineMages.has(actor.id)){
   if(!e.ability)sfx45('mage-power');
  }else if(!actor||!isPunchAttack(actor,e.weapon,e.ability)){
   const riposte=actor?.id===43&&e.weapon==='guard'&&e.targets?.[0]?.side!==actor.side;
   sfx45(riposte?'blade':e.weapon,actor?.id);
  }
 }
 for(const e of [...effects])if(e.events)while(e.events.length&&e.events[0].at<=elapsed)e.events.shift().apply();
 effects=effects.filter(e=>e.end>elapsed);for(const u of units){if(u.phaseStart!=null)continue;gearPulse(u);if(has(u,18)&&u.hp>0&&elapsed>=(u.flareAt??2.5)){u.flareAt=elapsed+2.5;const t=units.find(v=>v.side!==u.side&&v.hp>0&&dist(u.pos,v.pos)<=2);if(t)hit(u,t,40,true,false,true)}if(u.shield&&elapsed>=u.until){u.shield=0;u.shieldSkill=null}if(u.hp<=0||u.stun>elapsed||u.seed45||u.return45)continue;const enemies=units.filter(v=>v.side!==u.side&&v.hp>0&&!below48(v));
 if(!enemies.length)continue;
 const forced=u.phaseCharge&&enemies.includes(u.phaseVictim)?u.phaseVictim:forcedTarget(u,enemies);
 const rotation=forced?.summon&&forced.tauntUntil>elapsed?null:confusionTargets(u);
 // Keep shooting from cover instead of chasing a marked enemy outside range.
 const shooter=shooterStats.has(u.id)||backlineMages.has(u.id);
 const priority=v=>(shooter&&dist(u.pos,v.pos)>u.range?0:2)+Number(v.mark>elapsed);

 const foes=rotation||enemies.sort((a,b)=>priority(b)-priority(a)||dist(a.pos,u.pos)-dist(b.pos,u.pos));
 u.cd-=dt;if(!rotation&&u.id===12)foes.sort((a,b)=>a.hp-b.hp||dist(a.pos,u.pos)-dist(b.pos,u.pos));if(!rotation&&forced){const index=foes.indexOf(forced);if(index>0)foes.unshift(...foes.splice(index,1))}
 const t=foes[0];u.target=t;
 if(walkingLeg(u)&&elapsed<u.end&&u.anim==='run')continue;const canDive=u.id===11&&!u.phaseCharge;const charged=!rotation&&!u.phaseCharge&&u.mana>=(energyLimit(u));if(u.cd>0&&(!charged||(dist(u.pos,t.pos)>u.range&&u.id!==12&&!canDive)||elapsed<(u.motionStart||0)+(u.id===0?.96:.16)))continue;u.face=hex(t.pos).x<hex(u.pos).x;if(dist(u.pos,t.pos)>u.range&&!(charged&&(u.id===12||canDive))){stepTo(u,foes);u.cd=walkSeconds;continue}if(charged){u.cd=1.25;cast(u,t,foes)}else{u.anim='attack';u.motionTarget=t;u.motionStart=elapsed;u.end=elapsed+.56;u.mana=Math.min(energyLimit(u),u.mana+u.manaGain);u.cd=attackPeriod47/(ramp47()*attackSpeed(u,t)*(enemies.some(v=>has(v,23)&&dist(u.pos,v.pos)<=2)?.75:1));if(rotation)u.confusion.targets=[...rotation.slice(1),t];basicAttack(u,t,foes)}}
 if([0,1].some(i=>!units.some(u=>u.side===i&&u.hp>0)))closeBattle47()}
function hurt(p,n){p.hp=Math.max(0,p.hp-n);if(!p.hp)p.pieces=[]}
// No solo, priorize quem está há mais tempo sem enfrentar o jogador.
function nextRival(rivals){
 if(!rivals.length)return;
 const oldest=Math.min(...rivals.map(p=>p.lastDuel??0));
 return pick(rivals.filter(p=>(p.lastDuel??0)===oldest));
}
function finishHydra(win){
 if(!win)hurt(me,2);const income=settleIncome(null).total;round++;
 if(!lessMotion.matches)$('wallet74').querySelector('svg')?.animate?.([
  {transform:'translateY(-115%) scale(.7)',opacity:0},
  {transform:'translateY(0) scale(1.12)',opacity:1,offset:.48},
  {transform:'translateY(-24%)',offset:.72},
  {transform:'translateY(0)'}
 ],{duration:360,easing:'ease-out'});

 const rivals=players.filter(p=>p!==me&&p.hp>0);
 if(!room.playing)rivals.forEach(recruitBot);
 enemy=hydraRound(round)?hydraWave(round):(room.playing?rivals[(round-4)%rivals.length]:nextRival(rivals))||enemy;
 units=[];effects=[];
 if(!me.hp&&!room.playing){phase='end';finished=true;update();msg('Agente eliminado pela Hydra.');return}
 if(!locked&&me.hp)draw();
 if(room.playing&&room.timed){
  phase='intermission';room.request={path:'hydra',round,win};pollRoom();
 }else beginPlanning();
 update();msg((win?'Vitória':'Recuo')+' contra a Hydra · +'+income+' créditos e +2 XP. '+(round===4?'Os duelos entre agentes começaram.':''));}
function finish(){if(room.battle){onlineOutcome();return}const score=s=>units.filter(v=>v.side===s).reduce((a,v)=>a+v.hp,0),win=score(0)>score(1);if(hydraRound(round)){finishHydra(win);return}hurt(win?enemy:me,5+Math.floor(round/4)+units.filter(v=>v.side===(win?0:1)&&v.hp>0).length);enemy.lastDuel=round;enemy.result=!win;const others=players.slice(1).filter(p=>p!==enemy&&p.hp>0).sort(()=>Math.random()-.5);for(let i=0;i+1<others.length;i+=2){const power=p=>board(p).reduce((n,u)=>n+stats(u).hp*(1+.12*equipment(u).length),0)*(1+.08*Object.entries(countTraits(p)).reduce((s,[name,n])=>s+tier(name,{[name]:n}),0))*(.7+Math.random()*.6);const a=others[i],b=others[i+1];a.result=power(a)>power(b);b.result=!a.result;hurt(a.result?b:a,6+Math.floor(round/4))}
 const {total:income,interest}=settleIncome(win);round++;beginPlanning();const live=players.slice(1).filter(p=>p.hp>0);
 if(!live.length||!me.hp){phase='end';finished=true;msg(me.hp?'Vitória! Seu agente venceu a simulação.':'Agente eliminado. Clique em Nova partida para tentar de novo.')}else{live.forEach(recruitBot);enemy=hydraRound(round)?hydraWave(round):nextRival(live);if(!locked)draw();if(round%3===0&&!hydraRound(round))grant(rollHydraComponent());msg((win?'Vitória':'Derrota')+' contra '+players[oppIndex].name+' · +'+income+' créditos de renda ('+interest+' de juros) · +2 XP.')}units=[];effects=[];update()}
function pathHex(x,y,i){
 const w=halfCell(i),h=rowStep()/3;
 ctx.beginPath();ctx.moveTo(x,y-2*h);
 ctx.lineTo(x+w,y-h);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+2*h);
 ctx.lineTo(x-w,y+h);ctx.lineTo(x-w,y-h);ctx.closePath()
}
let previewHero=null,previewStar=1;
function previewSize51(id,star){
 const base=actorSize(id,star);
 const scale=Math.min(.86,79/base.visible);
 return {side:base.side*scale,foot:base.foot*scale,visible:base.visible*scale};
}
function drawPreview(ms){
 const c=$('motion');if(!c||previewHero===null)return;
 const g=c.getContext('2d'),size=previewSize51(previewHero,previewStar);
 const frame=lessMotion.matches?0:Math.floor(ms/100)%framesFor(previewHero);
 g.setTransform(3,0,0,3,0,0);g.clearRect(0,0,256,96);g.imageSmoothingEnabled=true;
 g.fillStyle='#030b1559';g.beginPath();g.ellipse(128,85,29,4,0,0,Math.PI*2);g.fill();
 g.drawImage(sprite(previewHero,'idle',frame,previewStar),128-size.side/2,85-size.foot,size.side,size.side);
}
let barPointer=null,barTipActive=false,barSignature='';
const mobileScreen=matchMedia('(pointer:coarse)');
const rankArt=[
 null,
 {roman:'I',base:'#805033',edge:'#e8ae7e',track:'#503626'},
 {roman:'II',base:'#58677a',edge:'#dbe5f1',track:'#364150'},
 {roman:'III',base:'#926a23',edge:'#ffda79',track:'#574522'}
];
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)');
let hoverCell=null,hoverStart=0;
function drawVitals(u,x,by){
 const rank=rankArt[u.star]||rankArt[1],energy=energyNow(u),limit=energyLimit(u);
 const hp=u.max?Math.max(0,Math.min(1,u.hp/u.max)):1;
 const foe=room.battle?room.battle.seats[u.side]!==me.idx:u.side;
 ctx.save();ctx.translate(Math.round(x),Math.round(by));
 ctx.fillStyle='#10121b';ctx.fillRect(-36,-3,57,15);
 ctx.fillStyle=rank.edge;ctx.fillRect(-35,-2,55,13);
 ctx.fillStyle=rank.base;ctx.fillRect(-34,-1,53,11);
 ctx.fillStyle=rank.track;ctx.fillRect(-18,0,36,6);
 ctx.fillStyle=foe?'#ed826d':'#85dbc0';ctx.fillRect(-17,1,34*hp,4);
 ctx.fillStyle='#101c31';ctx.fillRect(-18,6,36,4);
 ctx.fillStyle=energy>=limit?'#92edff':'#328aff';ctx.fillRect(-17,7,34*Math.min(1,energy/limit),2);
 ctx.font='bold 10px Georgia';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#fffaf0';ctx.fillText(u.summon?'X':rank.roman,-26,5);
 ctx.restore();
}
function drawHoverRing(x,y,fraction){
 ctx.save();ctx.globalAlpha=.5+.45*fraction;ctx.strokeStyle='#ffe1a4';ctx.lineWidth=1.7;
 ctx.beginPath();ctx.ellipse(x,y+3,21+3*fraction,6+fraction,0,0,2*Math.PI);ctx.stroke();ctx.restore();
}
function setupHub(){
 const cover=document.querySelector('.missionCover'),buttons=[...document.querySelectorAll('[data-feature-id]')];
 function feature(button){
  const id=button.dataset.featureId;
  if(cover.dataset.feature===id)return;
  cover.dataset.feature=id;cover.style.setProperty('--cover-bg','url(art-'+id+'-Background.webp)');
  const image=$('coverFigure');image.src='art-'+id+'-Foreground.webp';$('coverName').textContent=roster[Number(id)].name;
  for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
  if(!lessMotion.matches)image.animate([{opacity:.6,transform:'translateX(9px) rotate(-4deg)'},{opacity:1,transform:'rotate(-4deg)'}],{duration:190,easing:'ease-out'});
 }
 for(const b of buttons){b.onclick=()=>feature(b);b.onfocus=()=>feature(b);b.onpointerenter=e=>{if(e.pointerType==='mouse')feature(b)}}
 updateHubAgent();
}
function updateHubAgent(){
 $('hubAgent').textContent=profile.name;
 $('config').style.setProperty('--agent-accent',profile.color);
}

function frame(ms){refreshSheet(ms);if(mobileScreen.matches&&ms-last<frameInterval()){requestAnimationFrame(frame);return}const dt=Math.min(.15,(ms-last)/1000||0);last=ms;if(!field.clientWidth){if(previewHero!==null&&$('modal').open)drawPreview(ms);requestAnimationFrame(frame);return}updateClock();if(phase==='fight'&&(!document.hidden||room.playing)){if(room.battle)networkTick(dt);else{for(let left=dt;left>1e-8&&phase==='fight';left-=1/30)tick(Math.min(left,1/30))}}
 paintReserve(ms);
 const pixels=Math.min(2,Math.max(window.devicePixelRatio||1,field.clientWidth<1500?1.5:1)),width=Math.round(field.clientWidth*pixels),height=Math.round(field.clientHeight*pixels);
 if(width&&height&&(field.width!==width||field.height!==height)){field.width=width;field.height=height}
 ctx.setTransform(field.width/1000,0,0,field.height/600,0,0);ctx.clearRect(0,0,1000,600);ctx.imageSmoothingEnabled=true;

 // Only the four playable rows have placement guides. Transit rows stay clear.
 if(phase==='prep')for(let i=42;i<70;i++){
  const {x,y}=hex(i),focus=point===i,dragging=carry?.moving;
  const valid=carry?.entry?carry.recipient&&!combinePlan(carry.recipient,carry.entry.id).error:
   carry?.offer&&focus?!planPurchase(carry.id,i-42).error:
   carry?.from<28||board(me).length<cap()||me.pieces.some(v=>v.pos===i-42);
  pathHex(x,y,i);
  ctx.fillStyle=dragging&&focus?(valid?'#76dfab80':'#e1656680'):sel!==null&&i===sel+42?'#ffd56872':focus?'#a4e5f548':dragging?'#247fa736':'#16588810';
  ctx.fill();ctx.strokeStyle=dragging?'#a7e3f59c':'#d1efff52';ctx.lineWidth=dragging?1.6:1.15;ctx.stroke();
 }

 const display=phase==='fight'?units.filter(u=>u.hp>0&&!below48(u)):[...deployment(me).map(u=>({...u,side:0,pos:posOf(u,0)})),...deployment(enemy).map(u=>({...u,side:1,pos:posOf(u,1)}))];
 const hovered=barPointer&&!carry?.moving&&!heldItem&&!pinnedHero?hitPos({clientX:barPointer.x,clientY:barPointer.y}):null;
 if(hoverCell!==hovered){hoverCell=hovered;hoverStart=ms}
 const blend=lessMotion.matches?1:Math.min(1,(ms-hoverStart)/160);
 if(phase==='fight'){
  for(const e of effects)if(e.kind==='gamma')gammaGround(ctx,e,elapsed,hex(e.a));
  fallen45();
 }
 bodies=[];const bars52=[];for(const u of display.sort((a,b)=>(phase==='fight'?actorPoint(a,elapsed).y-actorPoint(b,elapsed).y:hex(a.pos).y-hex(b.pos).y)||a.pos-b.pos)){if(carry?.moving&&carry.unit&&!u.side&&u.pos===carry.from+42)continue;let {x,y}=phase==='fight'?actorPoint(u,elapsed):hex(u.pos);const anim=phase==='fight'&&u.end>elapsed?u.anim:'idle',nf=framesFor(u.id),f=anim==='run'?Math.floor(Math.max(0,elapsed-(u.strideStart??u.motionStart))*nf/gaitSeconds)%nf:anim==='idle'?Math.floor(ms/95+u.id)%nf:Math.min(nf-1,Math.floor(nf*(elapsed-u.motionStart)/Math.max(.01,u.end-u.motionStart))),size=actorSize(u.id,u.star,u.grade),sz=size.visible+13;
 const firing=u.id===17&&elapsed<u.rapidUntil;
 const focus=firing?(u.target||u.motionTarget):(anim==='attack'||anim==='cast')?u.motionTarget:null;
 const dest=focus?actorPoint(focus,elapsed):null;
 let aim=dest?Math.atan2(dest.y-y,Math.max(1,Math.abs(dest.x-x)*field.clientWidth*.6/field.clientHeight)):0;
 if(dest&&shotActors84.has(u.id)){
  const lift=u.id===16&&anim==='cast'?jetHeight(elapsed-u.motionStart):0;
  const dy=dest.y-(inAir.get(focus)?.lift||0)-actorSize(focus.id,focus.star,focus.grade).visible*.56-(y-lift-size.visible*.70);
  const dx=Math.abs(dest.x-x)*field.clientWidth*.6/field.clientHeight;
  aim=Math.atan2(dy,Math.max(1,dx));
 }
 if(phase==='fight'&&u.flashUntil>elapsed)x+=(u.hitFrom||1)*(u.heavy45?9:4)*(u.flashUntil-elapsed)/.14;
 const flight=airPose(u,anim,ms*.001,elapsed,size);
 if(flight)inAir.set(u,flight);else inAir.delete(u);
 const elevation=flight?flight.lift/35:u.id===2?motionLift84(u,anim,elapsed)/70:0;
 bodies.push({x,y,pos:u.pos,sz,atlasWidth:size.side,unit:u});
 ctx.fillStyle='rgba(16,20,40,'+(.53-elevation*.32)+')';ctx.beginPath();ctx.ellipse(x,y+3,22-6*elevation,6-elevation*2,0,0,7);ctx.fill();if(hovered===u.pos)drawHoverRing(x,y,blend);decor45(ctx,u,x,y,size,anim,ms);
 if(!lessMotion.matches){
  if(flight)y-=flight.lift;
  if(phase==='fight'&&u.evade45>elapsed)x+=(u.side?1:-1)*13*Math.sin(Math.PI*(u.evade45-elapsed)/.24);
  if(phase==='fight'&&delay&&u.hp>0)y-=Math.sin(Math.PI*Math.min(1,delay/.6))*8;
  
 }
 if(u.id===16&&anim==='cast'){
  y-=jetHeight(elapsed-u.motionStart);
 }
 const body=bodies.at(-1);body.x=x;body.y=y-motionLift84(u,anim,elapsed);
 ctx.save();ctx.translate(body.x,body.y);ctx.scale((field.clientHeight/600)/(field.clientWidth/1000),1);
 const dome=phase==='fight'&&!u.seed45&&shieldFrame(u,size.visible);
 if(dome)drawShieldDome(ctx,0,dome.y,dome.r,dome.t,dome.tint,false,dome.alpha);
 ctx.save();
 if(u.face??u.side)ctx.scale(-1,1);if(hovered===u.pos&&!lessMotion.matches)ctx.scale(1+.025*blend,1+.025*blend);if(phase==='fight'&&u.flashUntil>elapsed){ctx.rotate((u.hitFrom||1)*.1*(u.flashUntil-elapsed)/.14);ctx.filter='brightness(1.65)'};if(u.id===44&&u.evade){ctx.globalAlpha=.46}if(isPhoenix(u)){ctx.shadowColor='#ff891d';ctx.shadowBlur=12;ctx.filter='sepia(.75) saturate(2)';ctx.fillStyle='#ffd36b';ctx.font='bold 11px Consolas';ctx.textAlign='center';ctx.fillText('FÊNIX',0,-sz+2)}if(u.seed45){
  const growth=lessMotion.matches?0:Math.max(0,1-(u.seed45-elapsed)/2.5);
  if(growth<.12&&!lessMotion.matches){ctx.save();ctx.globalAlpha=1-growth/.12;ctx.scale(1-growth*5,1-growth*6);ctx.drawImage(sprite(20,'idle',1),-size.side/2,-size.foot,size.side,size.side);ctx.restore()}
  ctx.scale(.85+growth*.45,.85+growth*.45);drawSeed45(ctx);
 }
 else{
  if(!lessMotion.matches&&anim==='idle')ctx.rotate((u.id===2?.023:u.id===91?.043:.011)*Math.sin(ms*(u.id===2?.0024:.0036)+u.id));
  if(elapsed<u.orderUntilAlly){
   ctx.save();ctx.strokeStyle='#ffcd59';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-2,18,6,0,0,7);ctx.stroke();ctx.restore()
  }
  drawHeroPose(ctx,u,anim,f,size,elapsed,aim)
 }
 ctx.restore();
 if(dome)drawShieldDome(ctx,0,dome.y,dome.r,dome.t,dome.tint,true,dome.alpha);
 ctx.restore();if(u.confusion?.until>elapsed){ctx.save();ctx.strokeStyle='#df87fa';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y-sz+16,12,4,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#f4bcff';ctx.beginPath();ctx.arc(x+11*Math.cos(elapsed*7),y-sz+16+3*Math.sin(elapsed*7),2.5,0,Math.PI*2);ctx.fill();ctx.restore()}if(u.starkBurn&&display.length<10){ctx.fillStyle='#ffb35e';ctx.font='bold 11px Consolas';ctx.textAlign='center';ctx.fillText('QUEIMADURA',x,y+14)}let by=Math.max(4,y-sz-13-((u.id===2||u.id===15||u.id===36||u.id===59)?motionLift84(u,anim,elapsed):0));
 const gear=equipment(u).slice(0,3);
 const iconHeight=Math.min(28,Math.max(20,13*600/field.clientHeight));
 const iconWidth=iconHeight*field.clientHeight*1000/(600*field.clientWidth);
 const iconStep=iconWidth+2,gearWidth=gear.length*iconStep-2;
 const height=gear.length?iconHeight+17:16;
 if(gear.length)by=Math.max(4,by-(iconHeight-12));
 for(const shift of [0,-17,17,-34,34,-51,51]){
  const top=by+shift;
  if(top>=4&&top<580&&!bars52.some(b=>Math.abs(b.x-x)<58&&b.top<top+height&&top<b.top+b.height)){by=top;break}
 }
 bodies.at(-1).barY=by;bars52.push({x,top:by,height});
 drawVitals(u,x,by);
 if(u.vulnerable?.until>elapsed){
  ctx.strokeStyle='#ffad64';ctx.lineWidth=2;ctx.beginPath();
  for(const off of [0,5]){ctx.moveTo(x+23,by+off);ctx.lineTo(x+28,by+off+4);ctx.lineTo(x+33,by+off)}
  ctx.stroke();
 }
 teamVisual(u,x,y,by);
 if(gear.length){
  const left=x-gearWidth/2,top=by+13;
  bodies.at(-1).gearRow={left,top,width:iconWidth,height:iconHeight,step:iconStep,count:gear.length};
  gear.forEach((id,i)=>{
   const icon=gearArt[id],ix=left+i*iconStep;
   ctx.fillStyle='#10121b';ctx.fillRect(ix-1,top-1,iconWidth+2,iconHeight+2);
   if(icon.complete&&icon.naturalWidth)ctx.drawImage(icon,ix,top,iconWidth,iconHeight);
  });
 }
 if(u.id===46||u.id===65){ctx.fillStyle='#fdd584';ctx.font='bold 10px Georgia';ctx.fillText(u.id===46?((u.casts||0)%2?'❄':'☀'):((u.casts||0)%2?'☽':'☾'),x+21,by+8)}
 ctx.globalAlpha=1;if(u.promoted&&Date.now()-u.promoted<1900){ctx.fillStyle='#ffe18e';ctx.textAlign='center';ctx.font='bold 15px Georgia';ctx.fillText('Evolução '+u.star+'★',x,by-15);ctx.textAlign='left'}}
 for(const e of effects){if(e.kind==='timer'||e.kind==='gamma'||(e.preference&&!gamePrefs[e.preference]))continue;if(e.kind==='strike'){paintStrike(ctx,e,elapsed);continue}const a=hex(e.a),b=hex(e.b),k=(elapsed-e.t)/(e.end-e.t);ctx.save();ctx.globalAlpha=1-k;ctx.strokeStyle=e.color;ctx.fillStyle=e.color;if(e.kind==='label'){ctx.font=/^\d+!$/.test(e.value)?'900 18px Consolas':'bold 13px Consolas';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#20202c';ctx.strokeText(e.value,b.x,b.y-35-k*26);ctx.fillText(e.value,b.x,b.y-35-k*26)}else if(e.kind==='contact'){ctx.lineWidth=2;for(let j=0;j<6;j++){const angle=j*Math.PI/3-.35;ctx.beginPath();ctx.moveTo(b.x+Math.cos(angle)*(4+8*k),b.y-30+Math.sin(angle)*(4+8*k));ctx.lineTo(b.x+Math.cos(angle)*(10+13*k),b.y-30+Math.sin(angle)*(10+13*k));ctx.stroke()}}else if(e.kind==='warning'){ctx.globalAlpha=.5+.4*Math.sin(k*16);ctx.strokeStyle='#ff7946';ctx.setLineDash([6,3]);ctx.beginPath();ctx.ellipse(b.x,b.y,54-12*k,35-8*k,0,0,7);ctx.stroke()}else if(e.kind==='beam'){ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(a.x+(b.x-a.x)*k,a.y-18+(b.y-a.y)*k);ctx.lineTo(a.x+(b.x-a.x)*Math.min(1,k+.3),a.y-18+(b.y-a.y)*Math.min(1,k+.3));ctx.stroke()}else{ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(b.x,b.y,35*k+2,20*k+2,0,0,7);ctx.stroke()}ctx.restore()}
 if(barPointer)energyHover();
 if(previewHero!==null&&$('modal').open)drawPreview(ms);
 if(inspectedBody&&phase==='fight'&&!heroAnchor){
  const body=bodies.find(b=>b.unit===inspectedBody),panel=$('tip');
  if(!body)hideTip();
  else{
   heroSource=spriteBounds(body);
   const r=panel.getBoundingClientRect(),move=overlaps(r,heroSource);
   if(move)positionPanel(panel,heroSource,r.left,r.top);
   if(traitTrigger&&panel.contains(traitTrigger)&&(move||overlaps(traitDetail.getBoundingClientRect(),heroSource)))positionTraitDetail(traitTrigger);
  }
 }
 requestAnimationFrame(frame)}
function hitPos(e,body=true){const r=field.getBoundingClientRect(),x=(e.clientX-r.left)*1000/r.width,y=(e.clientY-r.top)*600/r.height;for(let j=body?bodies.length-1:-1;j>=0;j--){const b=bodies[j];if(Math.abs(b.x-x)<b.sz*.24&&y>=b.y-b.sz*.78&&y<=b.y+2)return b.pos}let best=null,score=Infinity;for(let i=0;i<70;i++){const p=hex(i),dx=Math.abs(x-p.x),dy=Math.abs(y-p.y);const w=halfCell(i);if(dx>w||dy>rowStep()/3*(2-dx/w))continue;let d=dx*dx+dy*dy;if(d<score){score=d;best=i}}return best}
function resetBarHover(){barPointer=null;barTipActive=false;barSignature=''}
function energyHover(){
 if(recipePanel)return false;
 if(pinnedHero||!barPointer||heldItem||carry?.moving||$('modal').open)return false;
 const r=field.getBoundingClientRect(),x=(barPointer.x-r.left)*1000/r.width,y=(barPointer.y-r.top)*600/r.height;
 const equipped=gearAt(barPointer.x,barPointer.y);
 if(equipped!=null){
  const key='gear/'+equipped;
  if(barSignature!==key||$('tip').hidden){$('tip').innerHTML=itemDetail(equipped);placeTip(barPointer.x,barPointer.y);barSignature=key}
  barTipActive=true;return true;
 }
 const bar=bodies.findLast(b=>Math.abs(b.x-x)<=19&&y>=b.barY+5&&y<=b.barY+12);
 if(!bar){if(barTipActive){hideTip();barTipActive=false;barSignature=''}return false}
 const u=bar.unit,h=roster[u.id],current=Math.floor(energyNow(u)),limit=energyLimit(u);
 const signature=[u.pos,u.id,current,limit,barPointer.x,barPointer.y].join('/');
 if(signature!==barSignature||$('tip').hidden){
 $('tip').innerHTML='<b>'+h.name+'</b><div class="energyMeter"><i style="width:'+100*current/limit+'%"></i></div><strong class="energyText">Energia '+current+' / '+limit+'</strong><p>'+(current===limit?'Energia cheia · '+skillName(u):'Faltam '+(limit-current)+' para '+skillName(u))+'.</p>';
 placeTip(barPointer.x,barPointer.y,bar);barSignature=signature;
 }
 barTipActive=true;return true
}
function hover(e){if(recipePanel||pinnedHero)return;if(!itemFocus.hidden&&!heldItem)return;barPointer={x:e.clientX,y:e.clientY};if(energyHover())return;if(carry?.moving)return hideTip();const battleUnit=phase==='fight'?battleInspection(e)?.[0]:null;point=battleUnit?.pos??hitPos(e);if(heldItem){const receiver=me.pieces.find(v=>v.pos<28&&v.pos===point-42);if(receiver)closeItemFocus();return previewEquip(receiver,e.clientX,e.clientY)}if(point==null)return deferHeroClose();let u=phase==='fight'?battleUnit:boardInspection(point)?.[0];if(u)tooltip(u,e.clientX,e.clientY);else deferHeroClose()}
function overSale(e){
 if(!carry?.moving||!carry.unit||phase!=='prep'||!me.pieces.includes(carry.unit)||carry.unit.pos!==carry.from)return false;
 const cards=$('cards'),r=cards.getBoundingClientRect();
 return e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom;
}
function showSale(e){
 const cards=$('cards'),over=overSale(e);
 if(over){
  if(!cards.hasAttribute('data-sale'))cards.dataset.sale='Vender por '+salePrice(carry.unit)+' de ouro';
  const r=cards.getBoundingClientRect();
  cards.classList.toggle('saleAside',Math.abs(e.clientX-r.left-r.width/2)<r.width*.21);
 }else if(cards.hasAttribute('data-sale'))hideSale();
}
function hideSale(){
 const cards=$('cards');cards.removeAttribute('data-sale');cards.classList.remove('saleAside');
}
function clearCarry(){if(carry)clearTimeout(carry.timer);hideSale();carry?.source?.classList.remove('lifting');carry?.target?.classList.remove('dropHere');carry=null;point=null;const g=$('ghost');g.hidden=true;g.replaceChildren();document.body?.classList.remove('carrying')}
function slotAt(e){const target=document.elementFromPoint(e.clientX,e.clientY);const slot=target?.closest('.slot');if(slot)return 28+[...$('bench').children].indexOf(slot);if(target===field){const n=hitPos(e,!carry?.moving&&!e.precise);if(n!==null&&n>=42)return n-42}return null}
field.onpointermove=e=>{if(e.pointerType!=='touch'&&!carry)hover(e)};field.onpointerleave=()=>{point=null;resetBarHover();deferHeroClose()};
$('close').onclick=()=>$('modal').close();$('modal').onclose=hideTip;
$('catalog').onclick=()=>{
 hideTip();const panel=$('inside');
 panel.innerHTML='<h2>Elenco</h2><label class="catalogSearch">'+uiIcon('search')+'<input type="search" id="heroSearch" aria-label="Herói, função ou equipe" placeholder="Herói, função ou equipe"></label><div class="grid rosterGrid"></div><p class="noHeroes" hidden>Nenhum herói encontrado.</p>';
 const grid=panel.querySelector('.grid');
 const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 for(const h of playable){
  const b=document.createElement('button');b.type='button';b.className='heroentry';
  b.dataset.search=normalize([h.name,combatProfile(h.i).role,...h.teams.map(i=>teams[i])].join(' '));
  b.style.setProperty('--price',coins[h.cost-1]);b.dataset.price=h.cost;
  b.onclick=()=>inspectHero(h.i);
  b.innerHTML='<img src="'+heroPortraitURL(h.i)+'" alt="" loading="lazy"><strong>'+h.name+'</strong><span class="catalogCost" aria-label="Preço na loja de '+h.cost+' de ouro">'+uiIcon('coins')+' '+h.cost+'</span>';
  grid.append(b);
 }
 filters52(panel,grid,normalize);
 panel.insertAdjacentHTML('beforeend','<p class="artCredits">Arte · <a href="https://avengersalliance.fandom.com/wiki/Category:Heroes" target="_blank" rel="noreferrer">Avengers Alliance</a> / <a href="https://snap.fan/cards/" target="_blank" rel="noreferrer">Marvel Snap</a></p>');
 if(!$('modal').open)$('modal').showModal();
};
$('config').onclick=()=>{hideTip();$('inside').innerHTML='<h2>Agente e arena</h2><label>Codinome<input id="codename" maxlength="20"></label><label>Uniforme<select id="uniform"><option>Comandante de campo</option><option>Agente de elite</option><option>Operações secretas</option></select></label><label>Cor da insígnia<input id="color" type="color"></label><label>Cenário<select id="scenario">'+arenas.map(a=>'<option>'+a+'</option>').join('')+'</select></label><button class="launch" id="save">Aplicar</button>';$('codename').value=profile.name;$('color').value=profile.color;$('scenario').selectedIndex=profile.arena;arenaPicker52();$('uniform').selectedIndex=profile.look;$('save').onclick=()=>{profile={name:$('codename').value.trim()||'Agente 01',arena:$('scenario').selectedIndex,look:$('uniform').selectedIndex,color:$('color').value};try{localStorage.setItem('alliance-agent',JSON.stringify(profile))}catch{}me.name=profile.name;updateHubAgent();$('modal').close();update()};$('modal').showModal()};
document.addEventListener('keydown',e=>{if(document.body.classList.contains('inLobby')||$('modal').open||e.repeat||phase!=='prep')return;if(e.key==='Escape'){cancelIntent();chosen=null;heldItem=false;sel=null;update();return}if(carry||pinnedHero||!traitDetail.hidden)return;if(e.key.toLowerCase()==='d')$('roll').click();if(e.key.toLowerCase()==='f')$('xp').click();if(e.key==='Delete')sell()});window.addEventListener("DOMContentLoaded",()=>{setupHub();init();requestAnimationFrame(frame)});


function levelsTable(id){
 const rows=[1,2,3].map(star=>{const s=stats({id,star});return '<tr><th>'+star+'★</th><td>'+s.hp+'</td><td>'+s.atk+'</td><td>'+s.ap+'</td></tr>'}).join('');
 return '<table class="heroLevels"><caption>Evolução do herói</caption><thead><tr><th>Nível</th><th>Vida</th><th>Ataque</th><th>Poder</th></tr></thead><tbody>'+rows+'</tbody></table>';
}
function armorIcon(u){
 if(u.id!==1)return '';
 const offset=(u.star-1)*12/35*100;
 return '<span aria-hidden="true" style="display:inline-block;vertical-align:middle;width:48px;height:48px;background-image:url(arcade-1.png?v=stark14);background-size:3600% 400%;background-position:'+offset+'% 0%;image-rendering:pixelated"></span>';
}
function inspectHero(id,star=1){
 const h=roster[id],u={id,star};previewHero=id;previewStar=star;$('inside').innerHTML='<button id="backHeroes">Voltar aos heróis</button><h2 class="catalogHeroTitle">'+heroName(u)+costBadge(h)+'</h2>'+(id===1?'<div class="poseButtons armorForms">'+starkForms.map((form,i)=>'<button data-star="'+(i+1)+'" aria-pressed="'+(i+1===star)+'">'+(i+1)+'★ '+form.name.replace('Homem de Ferro · ','')+'</button>').join('')+'</div>':'')+'<div>'+traitsOf(h,true)+'</div><canvas id="motion" width="768" height="288"></canvas><h3>'+skillName(u)+'</h3><p>'+skillMarkup(u)+'</p><p class="energyText">Custo: '+h.energyCost+' de Energia.</p><p>'+combatText(scalingText(id,stats(u),star))+'</p><p><b>'+combatProfile(id).role+'</b> · '+roleHint(id)+'</p>'+levelsTable(id)+'<p>3 cópias → 2★ · 9 cópias → 3★. A cada estrela, a Vida, o AD e o PH base são multiplicados por 1,65.</p>';
 $('backHeroes').onclick=()=>{previewHero=null;$('catalog').click()};for(const b of $('inside').querySelectorAll('[data-star]'))b.onclick=()=>inspectHero(id,Number(b.dataset.star));
}

$('guide').onclick=showSynergies;
$('deploy').onclick=()=>{init();document.body.classList.remove('inLobby');syncMusic();msg('Recrutado: '+roster[me.pieces[0].id].name+'.');};

function tutorial(){
 resetBarHover();hideTip();previewHero=null;
 $('inside').innerHTML='<h2>Como jogar</h2><ol class="lessons"><li><b>Posicione.</b> Arraste seus heróis para as quatro fileiras inferiores. Brutamontes na frente, atiradores atrás.</li><li><b>Hydra.</b> Depois das três rodadas iniciais, os reforços retornam em 2-7, 3-7 e ao final de cada etapa seguinte. Recolha os componentes que caírem. A sequência de duelos é preservada.</li><li><b>Recrute.</b> Três cópias iguais dão 2 estrelas. Nove dão 3. Cada 10 de ouro guardado rende 1 de juros, até 5.</li><li><b>Equipe.</b> Recolha os componentes da Hydra com o cursor ou toque. Junte dois no mesmo herói para criar um item.</li><li><b>Inicie.</b> Toque em <b>Batalha!</b> quando terminar de organizar a equipe. Online, a rodada começa quando todos confirmarem.</li><li><b>Combata.</b> Todo ataque básico causa dano físico, inclusive o dos magos. A armadura reduz esse dano. Energia cheia ativa a habilidade. Depois de três rodadas da Hydra, enfrente os outros agentes.</li><li><b>Prorrogação.</b> Aos 30 s, o dano e a velocidade de ataque sobem e a cura diminui por até 15 s. O resultado dura 5 s.</li></ol><details class="moreRules"><summary>Controles e loja</summary><p>Atualizar a loja custa 2 de ouro. Comprar 4 XP custa 4 de ouro. Subir de nível libera vagas e altera as chances de cada custo.</p><p>'+(mobileScreen.matches?'Segure um herói para ver a ficha. Toque no item para ler o efeito ou segure para ver as receitas. Toque na sinergia para consultar os bônus.':'Use D para atualizar e F para comprar XP. Clique com o botão direito em um herói para ver a ficha. Em um item, o botão esquerdo mostra o efeito e o direito abre as receitas.')+' A borda do retrato indica o preço de uma cópia, de 1 a 5 de ouro. Arraste um herói até a loja para vendê-lo.</p></details><details class="moreRules"><summary>Economia e estratégias</summary><p>Você começa com 3 de ouro. A renda base de 1-2 até 2-2 é 2, 2, 3, 4 e 5. Depois fica em 5. Você ganha 2 XP por rodada até o nível 10.</p><p>Vencer um agente dá 1 antes dos juros. Com 29, uma vitória rende juros sobre 30. De 2 a 4 vitórias ou derrotas seguidas dão mais 1, 5 dão 2 e 6 ou mais dão 3. A Hydra preserva a sequência.</p><p><b>Slow Roll.</b> Gaste apenas o que passar de 50. Para buscar heróis de custo 1, 2 ou 3, tente os níveis 5, 6 ou 7, respectivamente. Cada loja disputa cópias com os outros agentes. Vender devolve as cópias e pode aumentar seus juros.</p><p><b>Fast 8.</b> Se estiver forte, guarde ouro para XP. Mire nível 4 em 2-1, 5 em 2-5, 6 em 3-2, 7 em 3-5 e 8 perto de 4-2. Reserve ouro para procurar heróis de custo 4.</p><p><b>Fast 9.</b> Com boa vida, suba ao 9 para buscar custo 5. A chance passa de 3% para 15%.</p><p><b>Rolldown.</b> Com pouca vida, use a reserva para fortalecer o time antes de ser eliminado. Cada inimigo que você derruba reduz a perda de vida.</p></details><div id="tutorialLinks"></div>';
 for(const [id,label] of [['catalog','Heróis'],['armory','Itens'],['guide','Sinergias'],['config','Agente e arena']]){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('modal').close();$(id).click()};$('tutorialLinks').append(b)
 }
 $('modal').showModal();
}
$('how').onclick=$('lobbyHelp').onclick=tutorial;
$('leave').onclick=()=>{
 resetBarHover();hideTip();clearCarry();previewHero=null;
 $('inside').innerHTML='<h2>Sair da partida?</h2><p>O progresso desta partida será perdido.</p><div class="exitActions"><button id="stay" autofocus>Continuar</button><button id="confirmLeave">Sair</button></div>';
 $('stay').onclick=()=>$('modal').close();
 $('confirmLeave').onclick=()=>{cancelIntent();forgetSave();leaveRoom();phase='end';syncMusic();units=[];effects=[];sel=null;chosen=null;heldItem=false;clearForge();document.body.classList.add('inLobby');$('modal').close();$('deploy').focus()};
 $('modal').showModal();$('stay').focus();
};
document.addEventListener('keydown',e=>{if($('modal').open&&['Enter',' '].includes(e.key)&&e.target===field)e.preventDefault()});

// All pointers and timestamps belong to this battle's units, never the player's collection.
function refreshHunt(side,fallen=null){
 const pack=units.filter(u=>u.side===side&&u.hp>0&&u.hunt);
 if(!pack.length||elapsed<3)return;
 const leader=pack[0],previous=leader.quarry;
 if(fallen&&fallen!==previous)return;
 const bucket=Math.floor(elapsed/3);
 if(!fallen&&leader.huntTick===bucket&&previous?.hp>0)return;
 const target=units.filter(v=>v.side!==side&&v.hp>0&&!v.decoy)
  .sort((a,b)=>(b.damageDone||0)-(a.damageDone||0)||a.pos-b.pos)[0];
 if(previous)previous.inSight=false;
 if(target)target.inSight=true;
 for(const u of pack){
  u.huntTick=bucket;u.quarry=target;
  if(fallen&&u.hunt===3)u.mana=Math.min(energyLimit(u),u.mana+25);
 }
}
function huntSpeed(u,t){return t&&t.hp>0&&u.quarry===t?[1,1,1.25,1.4][u.hunt]:1}
function rapidFire(u){
 return u.id===17&&elapsed<u.rapidUntil?1+[.45,.65,.9][(u.star||1)-1]:1;
}
function attackSpeed(u,t){return u.speed*huntSpeed(u,t)*rapidFire(u)}
function contain(u){
 u.tauntUntil=elapsed+2.5;u.pulseAt=elapsed;u.end=elapsed+.85;
 for(const v of units)if(v.hp>0&&v.side!==u.side)v.target=u;
}
function forcedTarget(u,enemies){
 return enemies.find(v=>v.summon&&v.tauntUntil>elapsed)||
  (u.quarry?.hp>0&&!below48(u.quarry)&&u.quarry.side!==u.side?u.quarry:null);
}
function teamVisual(u,x,y,by){
 if(phase!=='fight')return;
 ctx.save();
 if(u.inSight){
  const cy=by+26,r=11+Math.sin(elapsed*6)*1.5;
  ctx.lineWidth=2;ctx.strokeStyle='#ff3e4a';ctx.shadowColor='#320514';ctx.shadowBlur=3;
  ctx.beginPath();ctx.arc(x,cy,r,0,Math.PI*2);ctx.stroke();
  for(let n=0;n<4;n++){const a=n*Math.PI/2;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*6,cy+Math.sin(a)*6);ctx.lineTo(x+Math.cos(a)*16,cy+Math.sin(a)*16);ctx.stroke()}
 }
 if(u.tauntUntil>elapsed){
  const t=elapsed-u.pulseAt;
  ctx.lineWidth=2;
  for(let j=0;j<3;j++){
   const p=(t-j*.16)/.95;if(p<0||p>1)continue;
   ctx.globalAlpha=.88*(1-p);ctx.strokeStyle=j===1?'#fff1ad':'#e58dff';
   ctx.beginPath();ctx.ellipse(x,y,25+p*520,10+p*320,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.globalAlpha=1;ctx.fillStyle='#ffd668';ctx.fillRect(x-19,by-7,38*(1-t/2.5),3);
 }
 if(u.target?.tauntUntil>elapsed&&u.target.hp>0){
  ctx.font='bold 15px Consolas';ctx.fillStyle='#ffcc57';ctx.fillText('!',x+24,by+8)
 }
 ctx.restore();
}

// Filled silhouettes with punched-out details, sized for the small combat HUD.
const statIcons41=[
  ['Vida','#70e4a3','M12 21 3 12C-3 5 7-2 12 6 17-2 27 5 21 12ZM4 10h5l1-3 3 7 1-4h6v2h-5l-2 5-3-6-1 1H4Z'],
  ['Energia','#64c9ff','M12 1 4 12a8 8 0 1 0 16 0ZM13 6l-6 8h4l-1 5 7-9h-5Z'],
  ['Ataque físico','#ffab56','M3 14 5 6h3l1-3h3l1 1h3l1 2h3l1 7-4 4v4H7v-4Zm4 1 4 2h5l2-2H12l-3-3H6Zm3-9v4h1V6Zm4 1v4h1V7Zm4 1v4h1V8Z'],
  ['Poder mágico','#54e7ff','M12 0 15 8 23 5 18 13 23 19 15 17 12 24 9 17 1 19 6 13 1 5 9 8ZM12 6 9 12 12 17 15 12Z'],
  ['Armadura','#e5bc85','M1 7 6 3 9 2Q12 9 15 2L19 3 23 7 20 12 18 11 19 20 12 23 5 20 6 11 4 12ZM7 8l5 3 5-3-5 6Zm0 6 5 3 5-3-5 5Z'],
  ['Resist. mágica','#c79aff','M2 4 12 1 22 4Q22 18 12 23 2 18 2 4ZM5 6Q5 15 12 20 19 15 19 6L12 4ZM12 6 16 11 12 17 8 11Z'],
  ['Vel. ataque','#ffc361','M0 5h7l5 7-5 7H0l6-7ZM10 3h6l8 9-8 9h-6l8-9Z'],
  ['Alcance','#72dbdc','M11 0h2v3a9 9 0 0 1 8 8h3v2h-3a9 9 0 0 1-8 8v3h-2v-3a9 9 0 0 1-8-8H0v-2h3a9 9 0 0 1 8-8ZM12 5a7 7 0 1 0 0 14 7 7 0 1 0 0-14ZM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6Z'],
  ['Crítico','#ffc15e','M4 3h7L8 10h6l-2 5L2 23l3-9H0ZM14 2h9l-3 7h-7ZM17 12h5l-9 10Z'],
  ['Dano crítico','#ff7267','M2 3l8 4 3-7 2 8 9-4-6 9 5 7-9-2-3 6-2-7-9 2 6-7ZM11 9l-2 6 6-3Z'],
  ['Esquiva','#63dfc0','M1 5h17l-6 4H1Zm0 7h8l-4 3H1Zm21-6-9 8 6 1-14 8 5-6H6Z'],
  ['Escudo','#86ddff','M12 1 22 4v6Q22 18 12 23 2 18 2 10V4Zm0 3v16q7-4 7-10V6Z']
 ];
function statRows41(statsList){
 return statsList.map(([label,v],i)=>{
  const special=i>=12;
  const [name,hue,path]=special?[label,label.includes('físico')?'#ff8653':'#7dbaff',null]:statIcons41[i];
  const value=String(v).replace(/^1 casas$/,'1 casa');
  const [now,max]=value.split(' / ').map(x=>Number(x.replaceAll('.','').replace(',','.')));
  const percent=Math.max(0,Math.min(100,100*now/(max||1)))||0;
  const icon=path?'<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="'+path+'"/></svg>':'';
  return '<div class="s41stat'+(i<2?' s41meter':special?' s41extra':'')+'" style="--tone:'+hue+';--fill:'+percent+'%"><dt aria-label="'+label+'">'+icon+name+'</dt><dd>'+value+'</dd></div>';
 }).join('');
}
function heroHead41(u,owner){
 const h=roster[u.id],role=u.summon?'Sentinela':h.npc?'Hydra':combatProfile(u.id).role;
 
 const portrait=u.summon?'<span class="s41bot" style="background-size:185%;background-position:50% 5%;background-image:url('+(heroHead41.botImage??=sprite(98,'idle',0).toDataURL())+')"></span>':u.id===1&&u.star>1?armorIcon(u):portrait63(u.id);
 return '<button type="button" class="sheetClose" aria-label="Fechar ficha">×</button><header class="s41head" style="--rarity:'+(coins[h.cost-1]||'#b49adb')+'"><div class="s41art">'+portrait+'</div><div><div class="s41legend">'+role+'</div><strong>'+heroName(u)+'</strong><div class="s41rank">'+(h.npc||u.summon?'':'★'.repeat(u.star||1)+costBadge(h))+'</div></div></header><div class="s41traits">'+traitsOf(h,true,withEmblems(u))+'</div>';
}


// Reuse the actual trait thresholds, recipe pairs and interactive member gallery.
function traitMarkup42(d,count,active,summary,levels,total){
 const next=d.thresholds[active]??d.thresholds.at(-1);
 const meter=Array.from({length:d.thresholds.at(-1)},(_,i)=>
  '<i class="'+(i<count?'filled ':'')+(d.thresholds.includes(i+1)?'milestone':'')+'"></i>'
 ).join('');
 return '<header class="t42head"><div class="t42mark">'+badge(d.name)+'</div>'+
  '<div class="t42title"><div class="t42kicker">'+(d.stat==='unique'?(active?'Única · ativa':'Única'):active?'Sinergia ativa':'Sinergia inativa')+'</div><strong>'+d.name+'</strong></div>'+
  '<small aria-label="'+count+' em campo, '+next+' para o patamar"><b>'+count+'</b> / '+next+'</small></header>'+
  '<div class="t42progress" aria-hidden="true">'+meter+'</div><p>'+summary+'</p>'+
  (d===traitDefs[0]?avengersTable42(d,active):'<ul>'+levels+'</ul>')+total+'<div class="t42kicker t42roster">Heróis · '+d.members.length+'</div>'+traitGallery(d,true);
}
function recipeMarkup42(id,rows,icon){
 const symbol=(name,path)=>'<svg class="r42'+name+'" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
 const plus=symbol('plus','M8 3v10M3 8h10'),arrow=symbol('arrow','M2 8h11M9 3l5 5-5 5');
 return '<header class="t42head"><div class="t42mark">'+icon(id)+'</div>'+
  '<div class="t42title"><div class="t42kicker">'+(rows.length===1?'Receita':rows.length+' receitas')+'</div><strong>'+itemNames[id]+'</strong></div>'+
  '<button type="button" aria-label="Fechar receitas">'+symbol('close','M3 3l10 10M3 13 13 3')+'</button></header>'+
  '<div class="recipeRows">'+rows.map(([a,b,out])=>
   '<button type="button" data-out="'+out+'" aria-label="'+itemNames[a]+' + '+itemNames[b]+' = '+itemNames[out]+'">'+
    icon(a)+plus+icon(b)+arrow+icon(out)+'<strong>'+itemNames[out]+'</strong></button>').join('')+'</div>'+
  '<footer aria-live="polite"></footer>';
}

function avengersTable42(d,active){
 const labels=['Vida / defesas','Vida e ataque','Ataque e velocidade','Poder mágico'];
 const cell=(v,i,tag='td')=>'<'+tag+(i===active-1?' class="tActive"':'')+'>'+v+'</'+tag+'>';
 const lines=Object.entries(avengerValues).map(([role,values],i)=>{
  const [,color,path]=statIcons41[[4,2,6,3,1][i]];
  return '<tr><th scope="row"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="'+color+'" fill-rule="evenodd" d="'+path+'"/></svg>'+role+'<small>'+labels[i]+'</small></th>'+values.map((v,j)=>cell(v+'%'+(role==='Brutamonte'?'<small>+'+v+'</small>':''),j)).join('')+'</tr>';
 });
 return '<table class="team42"><thead><tr><th>Função</th>'+d.thresholds.map((n,i)=>cell(n,i,'th')).join('')+'</tr></thead><tbody>'+lines.join('')+'</tbody></table><div class="emblem42">'+itemIcon(itemNames[d.emblem])+'9 integrantes · '+itemNames[d.emblem]+'</div>';
}

function uniquePulse45(u){
 if(u.hp<=0)return;
 if(u.id===9&&elapsed>=(u.regen45??1)){
  u.regen45=(u.regen45??1)+1;
  const was=u.hp;healUnit(u,Math.round(u.max*.02),false);
  if(u.hp>was)u.healed45=elapsed+.35;
 }
 if(u.id===91&&u.return45&&elapsed>=u.return45){
  u.return45=0;healUnit(u,Math.round(u.max*.35));u.healed45=elapsed+.6;
 }
 if(u.seed45&&elapsed>=u.seed45){
  u.seed45=0;sfx45('revive');u.hp=Math.max(u.hp,Math.round(u.max*.4));u.healed45=elapsed+.55;fx('area',u.pos,u.pos,'#96ff9b')
 }
}
function uniqueSurvival45(b){
 if(b.hp>0||b.decoy||b.lastStand45)return;
 if(b.id===91||b.id===20){
  const seed=b.id===20;
  b.lastStand45=true;b.hp=seed?Math.max(1,Math.round(b.max*.15)):1;
  const at=elapsed+(seed?2.5:.7);
  if(seed)b.seed45=at;else b.return45=at;
  b.stun=Math.max(b.stun,at);b.anim='idle';b.end=elapsed;
  fx('label',b.pos,b.pos,seed?'#9bf585':'#ff9c93',seed?'Muda':'1 de Vida')
 }
}
function finishHit45(a,b,d,proc){
 if(b.hp<=0&&!b.fallen45){
  if(b.id===17)stopBursts(b);
  b.fallen45=true;b.fellAt45=elapsed;
  if(!b.summon&&!b.decoy&&!roster[b.id].npc){
   for(const v of units)if(v.id===4&&v.side===b.side&&v.hp>0&&(v.worthy45||0)<5){
    v.worthy45=(v.worthy45||0)+1;
    v.atk+=(v.baseAD45??v.atk)*.1;v.ap+=(v.baseAP45??v.ap)*.1;
    fx('label',v.pos,v.pos,'#ffd06b','Digno ×'+v.worthy45);
   }
  }
 }
 if(!d||proc||b.id!==5||b.hp<=0)return;
 b.kinetic45=(b.kinetic45||0)+d*.25;
 if(b.kinetic45>=b.max*.075){
  const amount=b.kinetic45;b.kinetic45=0;
  fx('area',b.pos,b.pos,'#ba84ff');
  for(const v of units)if(v.side!==b.side&&v.hp>0&&dist(v.pos,b.pos)<=2)hit(b,v,amount,true,false,true);
 }
}
function steal45(u,v){
 if(v.hp<=0||u.hp<=0)return;
 u.release45?.();
 const ad=v.atk*.15,ap=v.ap*.15;
 v.atk-=ad;v.ap-=ap;u.atk+=ad;u.ap+=ap;
 const undo=()=>{if(u.release45!==undo)return;v.atk+=ad;v.ap+=ap;u.atk-=ad;u.ap-=ap;u.release45=null};
 u.release45=undo;later(4,undo);fx('beam',v.pos,u.pos,'#9bf58c');
}
function uniqueState45(u){
 if(u.max==null)return '';
 switch(u.id){
 case 9:return 'Regeneração · '+Math.round(u.max*.02)+' de Vida/s';
 case 5:if(u.vibranium)return 'Vibranium · −'+Math.round(u.vibranium.rate*100)+'% · '+u.vibranium.total+' absorvido';
  return 'Energia cinética · '+Math.floor(u.kinetic45||0)+' / '+Math.ceil(u.max*.075);
 case 4:return 'Digno · '+(u.worthy45||0)+'/5';
 case 59:return 'Sentido Aranha · '+((u.spider45||0)%4)+'/4';
 case 17:return 'Arsenal · '+(u.swings%4)+'/4'+(rapidFire(u)>1?' · Rajada '+Math.ceil(u.rapidUntil-elapsed)+' s':'');
 case 91:case 20:return u.lastStand45?'Segunda chance usada':'Segunda chance disponível';
 case 32:return u.release45?'Absorção ativa':'Absorção disponível';
 default:return '';
 }
}


function decor45(g,u,x,y,size,anim,ms){
 const z=u.star||1,clock=ms*.001,run=anim==='run',live=phase==='fight',h=size.visible;
 const wave=lessMotion.matches?0:Math.sin(clock*3+u.id);
 g.save();g.translate(x,y);
 function stroke(c,w,...p){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
 function ring(c,w,a,b,r,s){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(a,b,r,s,0,0,7);g.stroke()}
 const aura=z===3?'#ffd05b':'#caeaff';
 if(z>1){
  ring(aura+'ab',1.45,0,1,24+wave,6);
  if(z===3){ring('#fcac4577',1,0,1,28-wave,8);
   for(let i=0;i<6;i++){const n=((lessMotion.matches?0:clock*.65)+i*.37)%1;g.fillStyle='#ffdc81';g.globalAlpha=1-n;g.fillRect(Math.sin(i*13)*25,-n*54,2,3)}g.globalAlpha=1}
 }
 if(live&&(u.starkBurn||u.burnUntil>elapsed||u.venom45>elapsed)){
  const green=u.venom45>elapsed;
  for(let i=0;i<7;i++){
   const p=((lessMotion.matches?0:clock*1.65)+i*.39)%1,dx=Math.sin(11*i)*22;
   g.globalAlpha=1-p;stroke(green?'#94ff44':'#ff6626',4,dx,-p*35,dx+2,-p*35-6,dx,-p*35-9);
   stroke(green?'#d7ff86':'#ffdb64',2,dx,-p*35,dx+1,-p*35-5)
  }g.globalAlpha=1
 }
 if(live&&u.ice45>elapsed)for(const i of [-2,-1,0,1,2]){
  const a=i*8;stroke('#8ddfff',4,a-3,0,a+2,-17+i*4,a+4,0);stroke('#f1ffff',1,a-3,0,a+2,-17+i*4)
 }
 if(live&&u.stun>elapsed&&!u.seed45){
  for(let i=0;i<3;i++){
   const a=(lessMotion.matches?0:clock*4)+i*2.094;
   const dx=14*Math.cos(a),dy=-h+6+4*Math.sin(a);
   stroke('#ffcd45',2,dx-3,dy,dx+3,dy);stroke('#fff392',2,dx,dy-4,dx,dy+4)
  }
 }
 if(live&&u.healed45>elapsed){stroke('#7cffaf',3,12,-h*.64,22,-h*.64);stroke('#7cffaf',3,17,-h*.64-5,17,-h*.64+5)}
 if(live&&(rapidFire(u)>1||u.speed>u.baseSpeed45*1.1||run&&[59,71,94].includes(u.id))){
  const sign=u.face?1:-1;
  for(let i=0;i<3;i++)stroke('#80ddffc4',1.5,sign*10,-22-i*10,sign*(33+i*5+wave*3),-22-i*10)
 }
 if(anim==='idle'||run){
  if(u.id===20&&!u.seed45)for(let i=0;i<3;i++){const p=((lessMotion.matches?0:clock*.39)+i*.33)%1;stroke('#92d954',3,20*Math.sin(p*6+i),-65+p*60,20*Math.sin(p*6+i)+3,-68+p*60)}
  if(run&&u.id===59)stroke('#f1fbffac',1,0,-45,(u.face?-1:1)*40,-104);
 }
 g.restore()
}
function drawSeed45(g){
 g.fillStyle='#462f28';g.fillRect(-8,-6,16,7);g.fillStyle='#bb864d';g.fillRect(-3,-23,6,21);
 for(let i of [-1,1]){g.fillStyle='#7cce55';g.beginPath();g.ellipse(i*6,-22,8,4,i*-.6,0,7);g.fill()}
}
function fallen45(){
 if(lessMotion.matches)return;
 for(const u of units){
  if(u.hp>0||u.fellAt45==null)continue;const t=(elapsed-u.fellAt45)/.48;if(t>=1)continue;
  const p=actorPoint(u,elapsed),s=actorSize(u.id,u.star,u.grade);
  ctx.save();ctx.globalAlpha=1-t;ctx.translate(p.x+(u.hitFrom||1)*t*9,p.y);ctx.scale((field.clientHeight/600)/(field.clientWidth/1000),1);
  ctx.rotate((u.hitFrom||1)*t*.98);if(u.face)ctx.scale(-1,1);ctx.drawImage(sprite(u.id,'idle',0,u.star),-s.side/2,-s.foot,s.side,s.side);ctx.restore()
 }
}

// As preferências ficam neste dispositivo e não fazem parte do estado da partida.
const prefsKey='marvelTatics.preferences.v1';
const prefsDefaults={skillNames:false,damageNumbers:false,music:30,effects:60,voices:85};
const gamePrefs={...prefsDefaults};
try{
 const saved=JSON.parse(localStorage.getItem(prefsKey)||'{}');
 for(const [key,initial] of Object.entries(prefsDefaults)){
  const value=saved[key];
  if(typeof initial==='boolean' ? typeof value==='boolean' : Number.isInteger(value)&&value>=0&&value<=100)gamePrefs[key]=value;
 }
}catch{}
function setupPreferences(bar){
 const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M10 2H14L14.5 4.5L16 5.2L18.2 3.8L21 6.6L19.6 8.8L20.2 10.2L22 10.5V14L19.5 14.5L18.8 16L20.2 18.2L17.4 21L15.2 19.6L13.8 20.2L13.5 22H10L9.5 19.5L8 18.8L5.8 20.2L3 17.4L4.4 15.2L3.8 13.8L2 13.5V10L4.5 9.5L5.2 8L3.8 5.8L6.6 3L8.8 4.4L10 4Z"/><circle cx="12" cy="12" r="3.6"/></svg>';
 for(const id of ['lobbySettings','matchSettings']){
  const button=document.createElement('button');
  button.id=id;button.type='button';button.title='Configurações';
  button.setAttribute('aria-label',button.title);button.setAttribute('aria-haspopup','dialog');
  button.innerHTML=icon;button.onclick=openPreferences;
  if(id==='lobbySettings')$('config').before(button);else bar.append(button);
 }
}
function openPreferences(){
 resetBarHover();hideTip();previewHero=null;
 const toggle=(key,label)=>'<label><span>'+label+'</span><input name="'+key+'" type="checkbox" role="switch"></label>';
 const slider=(key,label)=>'<label class="volumeRow"><span>'+label+'</span><output for="vol-'+key+'"></output><input name="'+key+'" id="vol-'+key+'" type="range" min="0" max="100" step="1" aria-label="'+label+'"></label>';
 $('inside').innerHTML='<h2>Configurações</h2><div id="preferences">'+
  '<fieldset><legend>Em combate</legend>'+toggle('skillNames','Nomes das habilidades')+toggle('damageNumbers','Números de dano')+'</fieldset>'+
  '<fieldset><legend>Volume</legend>'+toggle('mute','Silenciar tudo')+slider('music','Música')+slider('effects','Efeitos sonoros')+slider('voices','Vozes')+'</fieldset>'+
  '<footer><button type="button" id="resetPrefs">Restaurar padrão</button><button type="button" id="donePrefs">Concluir</button></footer></div>';
 const panel=$('preferences');
 function showValues(){
  for(const input of panel.querySelectorAll('input')){
   const value=input.name==='mute'?muted45:gamePrefs[input.name];
   if(input.type==='checkbox')input.checked=value;
   else{
    input.value=value;
    input.style.setProperty('--level',value+'%');
    input.previousElementSibling.value=value+'%';
   }
  }
 }
 function apply(){
  showValues();
  if(menuMusic)applySoundLevels();
  try{localStorage.setItem(prefsKey,JSON.stringify(gamePrefs))}catch{}
 }
 panel.oninput=({target})=>{
  if(target.name==='mute')setMuted(target.checked);
  else gamePrefs[target.name]=target.type==='checkbox'?target.checked:target.valueAsNumber;
  apply();
 };
 $('resetPrefs').onclick=()=>{Object.assign(gamePrefs,prefsDefaults);setMuted(false);apply()};
 $('donePrefs').onclick=()=>$('modal').close();
 showValues();
 $('inside').scrollTop=0;
 $('modal').showModal();
}

// Keep the menu position between rounds. Each new fight starts at the first beat.
let menuMusic,planningMusic,combatMusic,activeMusic,activeResultSound,menuClick,hoverSound;
const resultSounds={};
const entryClips=new Map();
function mixMusicLevels(){
 const music=gamePrefs.music/100;
 menuMusic.volume=planningMusic.volume=music*(activeResultSound?.volume>0 ? 8/30 : 1);
 combatMusic.volume=music;
}
function combatVolume(){
 return muted45 ? 0 : gamePrefs.effects*.003;
}
function applySoundLevels(){
 const effectsLevel=gamePrefs.effects/60;
 const voicesLevel=gamePrefs.voices/85;
 menuClick.volume=.45*effectsLevel;
 hoverSound.volume=.22*effectsLevel;
 resultSounds.victory.volume=.25*effectsLevel;
 resultSounds.defeat.volume=.5*effectsLevel;
 for(const [id,clip] of entryClips){
  // A entrada da armadura é um efeito mecânico.
  clip.volume=id===1 ? .55*effectsLevel : id===19 ? gamePrefs.voices/100 : .55*voicesLevel;
  if(clip.gain)clip.gain.gain.value=clip.volume;
  if(clip.fallback)clip.fallback.volume=clip.volume;
 }
 mixMusicLevels();
 const level=combatVolume();
 if(volume45)volume45.gain.value=level;
 for(const sources of [combatSamples,burstSources]){
  for(const src of sources.values())if(src.play)src.volume=level;
 }
}
// Voz e efeitos compartilham o relógio do jogo, com ganhos independentes.
async function loadEntry(clip){
 try{
  const response=await fetch(clip.file);
  if(!response.ok)throw Error(response.status);
  clip.buffer=await mix45.decodeAudioData(await response.arrayBuffer());
 }catch{
  // file:// pode bloquear fetch mesmo com o áudio local disponível.
  clip.fallback=new Audio(clip.file);
  clip.fallback.volume=clip.volume;
 }
}
async function playEntry(clip){
 if(!mix45||!clip.volume||clip.playing)return;
 const token=clip.playing={};
 const clear=()=>{if(clip.playing===token)clip.playing=null};
 try{
  if(!clip.buffer&&!clip.fallback)await clip.ready;
  if(clip.playing!==token||!clip.volume||document.hidden||muted45)return clear();
  if(clip.fallback){
   const a=clip.fallback;a.onended=a.onerror=clear;a.currentTime=0;
   await a.play();return;
  }
  const source=token.source=mix45.createBufferSource();
  if(!clip.gain){
   clip.gain=mix45.createGain();clip.gain.connect(mix45.destination);
  }
  clip.gain.gain.value=clip.volume;
  source.buffer=clip.buffer;source.connect(clip.gain);
  source.onended=clear;source.start();
 }catch{clear()}
}
function stopEntryClips(){
 for(const clip of entryClips.values()){
  clip.playing?.source?.stop();clip.fallback?.pause();clip.playing=null;
 }
}
function stopResultSound(){
 if(!activeResultSound)return;
 activeResultSound.pause();
 activeResultSound=null;
 mixMusicLevels();
}
function playResultSound(result){
 const clip=resultSounds[result];
 if(!clip||muted45||document.hidden)return;
 stopResultSound();
 activeResultSound=clip;
 clip.currentTime=0;
 mixMusicLevels();
 const restore=()=>{if(activeResultSound===clip)stopResultSound()};
 clip.onended=restore;
 clip.onerror=restore;
 clip.play().catch(restore);
}
function syncMusic(){
 if(!menuMusic)return;
 if(muted45||document.hidden||phase==='end'||document.body.classList.contains('inLobby'))stopEntryClips();
 const showingResult=(phase==='fight'&&delay>0)||(phase==='end'&&finished);
 if(!showingResult||muted45||document.hidden)stopResultSound();
 const next=document.body.classList.contains('inLobby')||!phase||phase==='end'?menuMusic:
  phase==='fight'?(delay?null:combatMusic):planningMusic;
 if(next!==combatMusic||muted45||document.hidden)stopBursts();
 if(next!==activeMusic){
  activeMusic?.pause();
  if(next===combatMusic)combatMusic.currentTime=0;
  activeMusic=next;
 }
 if(!next)return;
 if(muted45||document.hidden){next.pause();return}
 // Autoplay may be blocked until a click or tap. The gesture handler retries.
 if(next.paused)next.play().catch(()=>{});
}

// Só gravações fornecidas pelo jogador. Cada abertura começa com som ligado.
let mix45=null,volume45,muted45=false;
const soundTimes45=new Map();
const combatSamples=new Map();
const sampleFiles=[
 'gunshot.mp3?v=530789','merge.mp3','gold.mp3','spend.mp3','agent-level.mp3','item-pickup.mp3','item-equip.mp3','punch-normal.mp3','punch-heavy.mp3',
 'star-lord-shot.mp3','rocket-burst.mp3','mage-power.mp3','web.mp3','arrow.mp3','blade.mp3',
 'stretch.wav','seismic.mp3','spear.mp3','baton.mp3','claws.mp3','shield.mp3',
 'hammer.mp3','pulse.mp3','spark.mp3','chainFire.mp3','tendril.mp3','crescent.mp3',
 'phase.mp3','portal.mp3','teleport.mp3','speed.mp3','electric.mp3','wave.mp3',
 'missile.mp3','explosion.mp3','landing.mp3','jump.mp3','armor.mp3','block.mp3',
 'revive.mp3','command.mp3','ring.mp3','absorb.mp3','heal.mp3','barrier.mp3'
];
// Em segundos. Pula o silêncio inicial e encerra as caudas vazias de 8 s.
// Ataques medidos nos arquivos originais. Preserve o início audível de cada golpe.
const sampleLead={
 claws:.25,hammer:.20,crescent:.205,spear:.1,tendril:.084,baton:.065,arrow:.05,
 web:.078,blade:.017,'punch-heavy':.052,'punch-normal':.009,'star-lord-shot':.014,
 'rocket-burst':.03,'mage-power':.148,missile:.09,landing:.285,jump:.26,seismic:.043,
 speed:.15,phase:.25,revive:.21,absorb:.1,portal:.04,wave:.04,armor:.027,
 'agent-level':.18,'item-equip':.128,'item-pickup':.022,spend:.055,gold:.02,merge:.02
};
const sampleLength={baton:.85,shield:.85};
// Uma única ativação pode alcançar o time inteiro ou lançar uma salva.
const sampleCooldown={barrier:.38,heal:.65,armor:.42,block:.2,missile:.54,explosion:.28,
 speed:.30,wave:.52,electric:.2,landing:.22,revive:.32,absorb:.34};
function castSound(u,t){
 if(u.id===8)return; // Som no quadro em que o feixe sai do visor.
 if(u.id===30||u.id===72||u.id===78){sfx45('command');return}
 if(u.id===45){sfx45('pulse');return}
 if(!backlineMages.has(u.id))return;
 const kind=strikeKind(u,true,t);
 // As demais gravações específicas são acionadas no lançamento ou no contato.
 if(['speed','starkMissile','starkSiege','guard','heal','vortex'].includes(kind))return;
 if(u.id===52&&units.some(v=>v.side===u.side&&v.hp>0&&v.hp<v.max*.5))return;
 sfx45('mage-power');
}
// Algumas animações compartilham movimentos, mas usam armas diferentes.
function sampleForStrike(kind,id){
 switch(kind){
  case 'staff':return id===34?'spear':'baton';
  case 'hammerHit':return 'hammer';
  case 'quake':case 'fracture':return 'seismic';
  case 'repulsor':case 'palm':return 'pulse';
  case 'cable':case 'boxing':return 'arrow';
  case 'blades':return id===19?'claws':'blade';
  case 'blaster':return id===16?'star-lord-shot':kind;
  default:return kind;
 }
}
const burstSources=new Map();
const oneShotSources=new Set();
function stopCombatAudio(){
 stopBursts();
 for(const source of oneShotSources)source.stop();
 oneShotSources.clear();
 for(const clip of combatSamples.values())clip.pause?.();
}
function stopBursts(actor){
 for(const [unit,source] of burstSources){
  if(actor&&unit!==actor)continue;
  if(source.stop)source.stop();else source.pause();
  burstSources.delete(unit);
 }
}
async function loadCombatSample(file){
 const name=file.split('.')[0];
 try{
  const response=await fetch(file);
  if(!response.ok)throw Error(response.status);
  const buffer=await mix45.decodeAudioData(await response.arrayBuffer());
  combatSamples.set(name,buffer);
 }catch{
  // Opening index.html directly can block fetch for local files.
  const clip=new Audio(file);
  clip.preload='auto';clip.volume=combatVolume();
  combatSamples.set(name,clip);
 }
}
function setMuted(value){
 if(muted45===value||!menuMusic)return;
 muted45=value;
 applySoundLevels();syncMusic();
 if(muted45){
  menuClick.pause();
  hoverSound.pause();
  stopCombatAudio();
 }
}
function soundSetup45(){
 const bar=document.querySelector?.('.gameTools');
 if(!bar)return;
 setupPreferences(bar);
 if(!window.AudioContext)return;
 menuMusic=new Audio();planningMusic=new Audio();combatMusic=new Audio();
 for(const track of [menuMusic,planningMusic,combatMusic]){
  track.loop=true;track.preload=muted45?'none':'auto';
 }
 menuMusic.src='menu-theme.mp3?v=shield123';planningMusic.src='planning-theme.mp3';combatMusic.src='combat-theme.mp3';
 for(const result of ['victory','defeat']){
  const clip=resultSounds[result]=new Audio();
  clip.preload=muted45?'none':'auto';
  clip.src='match-'+result+'.mp3';
 }
 for(const [id,file] of [
  [0,'enter-captain-america.mp3'],
  [1,'enter-iron-man.mp3'],
  [2,'enter-hulk.mp3'],
  [4,'enter-thor.mp3'],
  [17,'enter-rocket.mp3?v=facas124'],
  [19,'enter-drax.mp3?v=108'],
  [20,'enter-groot.mp3'],
  [30,'enter-nick-fury.mp3'],
  [59,'enter-spider-man.mp3']
 ]){
  entryClips.set(id,{file,volume:0});
 }
 menuClick=new Audio('exoracer-button.mp3');
 menuClick.preload='auto';
 hoverSound=new Audio('button-hover.mp3');
 hoverSound.preload='auto';
 applySoundLevels();
 let hoveredButton=null;
 // Só o movimento do mouse conta. Um clique pode recriar o botão sob o cursor.
 document.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse'||!event.isTrusted)return;
  const control=event.target.closest('button:not(.fieldDrop),[role="button"],summary');
  if(control===hoveredButton)return;
  hoveredButton=control;
  if(!control||event.buttons||muted45||document.hidden||control.matches(':disabled,[aria-disabled="true"]'))return;
  hoverSound.currentTime=0;
  hoverSound.play().catch(()=>{});
 },{capture:true,passive:true});
 document.addEventListener('pointerleave',()=>{hoveredButton=null});
 function playMenuClick(){
  if(muted45||document.hidden)return;
  menuClick.currentTime=0;
  menuClick.play().catch(()=>{});
 }
 // Capture before a panel is replaced. Ignore scripted clicks used to navigate between panels.
 document.addEventListener('click',event=>{
  if(!event.isTrusted)return;
  const control=event.target.closest('button,summary,select,input[type="color"]');
  if(!control||control.matches(':disabled,[aria-disabled="true"]'))return;
  if(control.closest('#lobby,#modal,.gameTools,#result52,#guide,#newMatch,#launch'))playMenuClick();
 },true);
 function unlock(){
  if(muted45)return;
  syncMusic();
  if(!mix45){
   mix45=new AudioContext({latencyHint:"interactive"});volume45=mix45.createGain();volume45.gain.value=combatVolume();volume45.connect(mix45.destination);
   for(const clip of entryClips.values())clip.ready=loadEntry(clip);
   for(const file of sampleFiles)loadCombatSample(file);
  }
  if(mix45.state==='suspended'||mix45.state==='interrupted')mix45.resume().catch(()=>{});
 }
 syncMusic();
 function silencePage(){
  stopCombatAudio();stopResultSound();stopEntryClips();
  menuClick.pause();hoverSound.pause();activeMusic?.pause();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silencePage();else syncMusic()});
 window.addEventListener('pagehide',silencePage);
 window.addEventListener('pageshow',syncMusic);
 document.addEventListener('pointerdown',unlock,{passive:true});
 document.addEventListener('click',unlock);
 document.addEventListener('keydown',unlock);
}
function sfx45(kind,id=0,actor=null,remaining=Infinity){
 if(!mix45||muted45||!gamePrefs.effects||document.hidden||mix45.state!=='running')return;
 kind=sampleForStrike(kind,id);
 const clip=combatSamples.get(kind);
 if(!clip)return;
 if(kind==='ring'&&remaining<=0)return;
 const t=mix45.currentTime;
 const inventorySound=kind==='spend'||kind==='agent-level'||kind==='gold'||kind==='item-pickup'||kind==='item-equip';
 if(id!==8&&kind!=='rocket-burst'&&kind!=='gunshot'&&!inventorySound&&t-(soundTimes45.get(kind)??-1)<(sampleCooldown[kind]??.085))return;
 soundTimes45.set(kind,t);
 const burst=(kind==='rocket-burst'||kind==='ring')&&actor;
 const src=clip.play?(burst?clip.cloneNode():clip):mix45.createBufferSource();
 if(burst){
  stopBursts(actor);burstSources.set(actor,src);
  src.onended=()=>{if(burstSources.get(actor)===src)burstSources.delete(actor)};
 }
 const offset=sampleLead[kind]||0;
 // A gravação da Nakia acompanha a ida e a volta, mesmo se o primeiro quadro atrasar.
 const from=kind==='ring'?Math.max(0,clip.duration-remaining)||0:offset;
 if(clip.play){src.volume=clip.volume;src.currentTime=from;src.play().catch(()=>{});return}
 if(burst)src.startedAt=t;
 else{oneShotSources.add(src);src.onended=()=>oneShotSources.delete(src)}
 src.buffer=clip;src.connect(volume45);
 src.start(t,from,sampleLength[kind]??(clip.duration-from));
}


if(typeof document!=='undefined'&&typeof window!=='undefined')soundSetup45();

function gem45(){
 return '<svg class="gem45" viewBox="0 0 84 18" aria-hidden="true"><path fill="#120e1c" d="M0 0H84L76 8H55L50 17H34L29 8H8Z"/><path fill="#b59257" d="M3 0H81L75 6H53L48 15H36L31 6H9Z"/><path fill="#f6d791" d="M5 0H30L26 3H9ZM54 0H79L75 3H58Z"/><path fill="#201428" d="M32 0H52L47 13H37Z"/><path fill="var(--tint)" d="M42 0L49 5L42 14L35 5Z"/><path fill="currentColor" d="M42 0L45 5L42 13L38 5Z"/><path fill="#fff9cd" d="M42 0L41 5H37Z"/></svg>';
}

function resources49(){
 const bar=$('meter49'),wallet=$('gold'),hp=Math.max(0,Math.min(100,me.hp));
 if(!bar||!wallet)return;
 updateWallet74();
 const previous=bar.getAttribute('aria-valuenow');
 const fresh=bar.owner49!==me;
 function animate(el,down=false){
  el.classList.remove('changed49','down49');void el.offsetWidth;
  el.classList.add('changed49');if(down)el.classList.add('down49');clearTimeout(el.end49);el.end49=setTimeout(()=>el.classList.remove('changed49','down49'),850);
 }
 if(fresh||Number(previous)!==hp){
  bar.owner49=me;bar.dataset.band=hp>60?'high':hp>25?'mid':'low';
  bar.setAttribute('aria-valuenow',hp);bar.title='Vida do agente · '+hp+'/100';
  bar.style.setProperty('--hp',hp/100);digits50($('agentHealth'),hp);
  if(!fresh)animate(bar,hp<Number(previous))
 }
 if(wallet.textContent!==String(gold)){
  digits50(wallet,gold);
  if(!fresh)animate(wallet.parentElement)
 }
}


function digits50(node,value){
 const glyphs=[
  'M3 0H13L16 3V21L13 24H3L0 21V3ZM5 5V19H11V5Z',
  'M0 4L6 0H10V24H4V6L0 8Z',
  'M0 3L3 0H13L16 3V11L5 18V19H16V24H0V16L11 9V5H5V8H0Z',
  'M0 0H13L16 3V10L13 12L16 14V21L13 24H0V19H10V14H3V10H10V5H0Z',
  'M6 0H12L5 14H10V8H15V14H17V19H15V24H10V19H0V14Z',
  'M0 0H16V5H5V9H13L16 12V21L13 24H0V19H10V14H0Z',
  'M3 0H16V5H5V9H13L16 12V21L13 24H3L0 21V3ZM5 14V19H11V14Z',
  'M0 0H16V5L8 24H2L10 5H0Z',
  'M3 0H13L16 3V10L14 12L16 14V21L13 24H3L0 21V14L2 12L0 10V3ZM5 5V10H11V5ZM5 14V19H11V14Z',
  'M3 0H13L16 3V21L13 24H0V19H11V15H3L0 12V3ZM5 5V10H11V5Z'
 ];
 let width=0,paths='';
 for(const digit of String(value)){
  if(!glyphs[digit]){node.textContent=value;return}
  paths+='<path transform="translate('+width+' 0)" d="'+glyphs[digit]+'"/>';
  width+=digit==='1'?12:19;
 }
 node.innerHTML='<span class="read50">'+value+'</span><svg class="digits50" aria-hidden="true" viewBox="0 0 '+(width+2)+' 24" style="width:'+((width+2)/24)+'em"><g fill="currentColor" fill-rule="evenodd" transform="translate(4 0) skewX(-9)">'+paths+'</g></svg>';
}

function cardName52(name){
 const [short,alias]=name.split(' — ');
 return short==='Nova'?'Nova · '+alias.split(' ')[0]:short;
}
function results52(){
 let panel=$('result52');
 if(!finished||phase!=='end'){panel?.remove();return}
 if(panel)return;
 panel=document.createElement('section');panel.id='result52';
 const live=players.filter(p=>p!==me&&p.hp>0).length;
 const won=me.hp>0&&!live,online=room.playing;
 if(won&&result47!=='Vitória')playResultSound('victory');
 else if(me.hp<=0)playResultSound('defeat');
 panel.innerHTML='<article><small>RODADA '+Math.max(1,round-1)+'</small><h2>'+(won?'Vitória':me.hp?'Partida encerrada':'Eliminação')+'</h2><strong>'+(me.hp&&!won?'':(live+1)+'º lugar')+'</strong><div><button class="launch">Nova partida</button><button>Menu</button></div></article>';
 document.querySelector('main').append(panel);
 const [again,menu]=panel.querySelectorAll('button');
 menu.onclick=()=>{stopResultSound();$('newMatch').click()};
 again.onclick=()=>{menu.click();$(online?'duel':'deploy').click()};
}
function filters52(panel,grid,normalize){
 const group=document.createElement('div');group.className='filter52';
 const search=panel.querySelector('.catalogSearch');search.before(group);group.append(search);
 const fields=[['Custo',h=>h.cost],['Função',h=>combatProfile(h.i).role],['Equipe',h=>h.teams.map(i=>teams[i])]];
 const selects=fields.map(([title,get])=>{
  const sel=document.createElement('select');sel.ariaLabel=title;sel.add(new Option(title,''));
  for(const v of [...new Set(playable.flatMap(get))].sort((a,b)=>String(a).localeCompare(String(b),'pt-BR')))sel.add(new Option(title==='Custo'?v+' ouro':v,v));
  group.append(sel);return sel;
 });
 group.oninput=()=>{
  const term=normalize($('heroSearch').value.trim());let n=0;
  [...grid.children].forEach((b,i)=>{
   b.hidden=!b.dataset.search.includes(term)||selects.some((sel,j)=>sel.value&&![fields[j][1](playable[i])].flat().map(String).includes(sel.value));
   if(!b.hidden)n++;
  });
  panel.querySelector('.noHeroes').hidden=n>0;panel.scrollTop=0;
 };
}
function arenaPicker52(){
 const colors=document.createElement('div');colors.className='colors52';
 const color=$('color');color.after(colors);
 for(const value of ['#42c8ed','#8b74e8','#f2bf57','#ec5454','#44cb98']){
  const b=document.createElement('button');b.style.background=value;b.ariaLabel='Cor '+value;b.onclick=e=>{e.preventDefault();color.value=value};colors.append(b)
 }
 const scene=$('scenario'),row=document.createElement('div');row.className='scenes52';scene.parentElement.after(row);
 arenas.forEach((name,i)=>{
  const b=document.createElement('button');b.style.backgroundImage='linear-gradient(transparent,#051221ec),url(scene-'+i+'.webp)';b.textContent=name;
  b.onclick=()=>{scene.selectedIndex=i;scene.onchange()};row.append(b)
 });
 scene.onchange=()=>[...row.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===scene.selectedIndex));scene.onchange()
}
if(typeof MutationObserver==='function')new MutationObserver(()=>{$('inside').scrollTop=0}).observe($('inside'),{childList:true});

function portrait63(id){
 return '<span class="face63"><img alt="" src="'+heroPortraitURL(id)+'" style="width:102px;left:50%;transform:translateX(-50%);top:-3px"></span>'
}
const passive63=document.createElement('aside');
passive63.id='passive63';passive63.hidden=true;passive63.setAttribute('role','tooltip');document.body.append(passive63);
let itemSource63=null;
function hidePassive63(){
 itemSource63?.removeAttribute('aria-describedby');itemSource63=null;passive63.hidden=true;
}
function showPassive63(tile){
 if(tile===itemSource63)return;
 const id=Number(tile.dataset.item),panel=tile.closest('#tip,#heroSheet');
 if(!panel||!rulesText[id])return;
 hidePassive63();closeTraitDetail();itemSource63=tile;
 tile.setAttribute('aria-describedby','passive63');
 passive63.innerHTML='<header>'+itemIcon(itemNames[id])+'<div><small>'+(id<9?'Componente':'Passiva')+'</small><strong>'+itemNames[id]+'</strong></div></header><p>'+rulesText[id]+'</p>';
 passive63.hidden=false;
 const r=panel.getBoundingClientRect(),a=tile.getBoundingClientRect(),w=passive63.offsetWidth,h=passive63.offsetHeight;
 let x=r.right+7,y=a.bottom-h;
 if(x+w>innerWidth-6)x=r.left-w-7;
 if(x<6){x=a.left;y=a.top-h-6;if(y<6)y=a.bottom+6}
 passive63.style.left=Math.max(6,Math.min(innerWidth-w-6,x))+'px';
 passive63.style.top=Math.max(6,Math.min(innerHeight-h-6,y))+'px';
}
for(const panel of [$('tip'),heroSheet]){
 for(const evt of ['pointerover','focusin','click'])panel.addEventListener(evt,e=>{
  const tile=e.target.closest('.equipped');if(tile)showPassive63(tile)
 });
 for(const evt of ['pointerout','focusout'])panel.addEventListener(evt,e=>{
  if(itemSource63?.contains(e.target)&&!itemSource63.contains(e.relatedTarget))hidePassive63()
 });
 panel.addEventListener('scroll',hidePassive63);
 new MutationObserver(()=>{if(itemSource63&&(!itemSource63.isConnected||itemSource63.closest('[hidden]')))hidePassive63()}).observe(panel,{childList:true,attributes:true,attributeFilter:['hidden']})
}
window.addEventListener('resize',hidePassive63);
document.addEventListener('contextmenu',hidePassive63,true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePassive63()});

