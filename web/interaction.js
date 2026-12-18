'use strict';
// A transação pertence ao dedo, à oferta e à rodada de origem.
const unitKeys=new WeakMap(),touchIds=new Set();
let lastUnitKey=0,blockedTouch=false,consumeTouch=false,lastPhase='';
function unitKey(u){if(!unitKeys.has(u))unitKeys.set(u,++lastUnitKey);return unitKeys.get(u)}
function frameInterval(){
 if(document.hidden&&!room.playing)return 200;
 if(phase!=='fight'&&!carry&&(previewHero===null||!$('modal').open))return 30;
 return 15;
}
function notifyChange(text,before){
 const after=countTraits(me);
 const change=Object.keys(after).filter(k=>tier(k,after)>tier(k,before));
 msg(text+(change.length?' · '+change.join(', ')+' ↑':''));
}
function cancelIntent(){
 closeItemFocus();clearCarry();hideTip();resetBarHover();
 document.body.classList.remove('aimItem');
}
function syncPhase(){
 const next=phase+'/'+round;
 if(next===lastPhase)return;
 lastPhase=next;
 cancelIntent();closeRecipes();closeSheet();hidePassive63();
 sel=null;chosen=null;heldItem=false;
 if(phase!=='prep'||finished)forgetSave();
 if(finished&&scoutSeat!==null)$('modal').close();
}
function abandon(){
 cancelIntent();blockedTouch=false;touchIds.clear();consumeTouch=false;
 if(heldItem){chosen=null;heldItem=false;renderBag()}
}
window.addEventListener('blur',abandon);
window.addEventListener('pagehide',abandon);
window.addEventListener('resize',()=>{cancelIntent();requestAnimationFrame(adjustBag)});
function adjustBag(){
 const el=$('items');
 el.classList.toggle('scrollBag',el.scrollWidth>el.clientWidth+1);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)abandon();else last=performance.now()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelIntent()},true);
$('modal').addEventListener('beforetoggle',cancelIntent);
function selectComponent(entry){
 if(!canEdit()||!bag.includes(entry))return;
 chosen=chosen===entry.key?null:entry.key;heldItem=chosen!==null;sel=null;
 $('sell').hidden=true;hideTip();renderBag();renderReserve();
 msg(heldItem?'':'Seleção cancelada.');
}
function beginIntent(e,fields){
 if(!e.isPrimary||blockedTouch||e.button!==0||carry||$('modal').open||finished)return;
 const touch=e.pointerType!=='mouse';
 // clientX/Y já estão em pixels CSS, não em pixels da tela física.
 const slop=touch?Math.max(8,Math.min(13,Math.min(innerWidth,innerHeight)*.025)):4;
 const g=carry={...fields,x:e.clientX,y:e.clientY,pointer:e.pointerId,touch,slop,moving:false,round,phase,owner:me};
 if(touch)consumeTouch=true;
 try{g.source?.setPointerCapture(e.pointerId)}catch{}
 if(touch&&g.inspect)g.timer=setTimeout(()=>{
  if(carry!==g||g.moving||!current(g))return;
  cancelIntent();g.inspect();
 },420);
}
function current(g){
 return g.phase===phase&&g.round===round&&g.owner===me&&!blockedTouch&&!finished&&!$('modal').open&&
 (!g.entry||bag.includes(g.entry))&&
 (!g.offer||(g.offer===shop&&shop[g.shopIndex]===g.id&&g.source.isConnected))&&
 (!g.unit||(g.unit.summon?deployment(me).some(u=>u.summon&&u.pos===g.from):me.pieces.includes(g.unit)&&g.unit.pos===g.from));
}
function beginOffer(e,source,offer,shopIndex,id){
 if(!canEdit()||!source.isConnected||offer!==shop)return;
 beginIntent(e,{offer,shopIndex,from:37,id,star:1,source,inspect:()=>pinHero({id,star:1},null)});
}
function battleInspection(e){
 const r=field.getBoundingClientRect(),sy=r.height/600;
 // As barras são deslocadas em grupos densos. Use a posição em que foram desenhadas.
 const px=(e.clientX-r.left)*1000/r.width,py=(e.clientY-r.top)/sy;
 const bar=bodies.findLast(b=>b.unit.hp>0&&units.includes(b.unit)&&px>=b.x-36&&px<=b.x+21&&py>=b.barY-3&&py<=b.barY+12);
 if(bar)return [bar.unit,null];
 let best,score=Infinity;
 for(const b of bodies){
  if(!(b.unit.hp>0)||!units.includes(b.unit))continue;
  const dx=e.clientX-r.left-b.x*r.width/1000;
  const dy=r.top+b.y*sy-e.clientY;
  const w=Math.max(e.pointerType==='touch'?15:8,b.sz*.3*sy),h=b.sz*sy;
  if(Math.abs(dx)>w||dy< -3||dy>h+4)continue;
  const d=(dx/w)**2+((dy/h-.5)*1.6)**2;
  if(d<=score){best=b.unit;score=d}
 }
 return best?[best,null]:boardInspection(hitPos(e));
}
function pickup80(e){
 if(e.button!==0||!e.isPrimary||blockedTouch||finished||$('modal').open)return;
 const tile=e.target.closest('.bagItem');
 if(tile){
  const entry=bag.find(x=>x.key===Number(tile.dataset.key));if(!entry)return;
  return beginIntent(e,{source:tile,entry,inspect:()=>openRecipes(entry.id,tile.getBoundingClientRect())});
 }
 const source=e.target.closest('#bench .slot,#field');if(!source)return;
 if(phase==='fight'){
  // Guarde o próprio combatente no toque. Ele pode mudar de casa antes de soltar.
  const pair=source===field?battleInspection(e):null;
  const unit=source===field?pair?.[0]:me.pieces.find(v=>v.pos===slotAt(e));
  if(!unit)return;
  // Abrir ao pressionar evita perder a seleção se o dedo acompanhar um alvo móvel.
  if(e.pointerType==='touch')consumeTouch=true;
  cancelIntent();pinHero(unit,source===field?null:me);
  return;
 }
 const from=slotAt(e),pair=source===field?boardInspection(hitPos(e)):null;
 const unit=from==null?null:me.pieces.find(u=>u.pos===from)??deployment(me).find(u=>u.pos===from);
 const item=heldItem?bag.find(x=>x.key===chosen):null;
 const inspect=pair?()=>pinHero(...pair):unit?()=>pinHero(unit,me):null;
 if(!unit&&!pair&&from===null)return;
 beginIntent(e,{from,unit,id:unit?.id,star:unit?.star,source,item,inspect});
}
window.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch')return;
 // Fechar uma consulta sobreposta nunca deve ativar o comando abaixo.
 if(pinnedHero&&phase==='fight'&&e.target===field&&battleInspection(e)){
  closeSheet();hidePassive63();cancelIntent();
 }
 if((pinnedHero||recipePanel||!traitDetail.hidden)&&!e.target.closest('#heroSheet,#recipes,#traitDetail,.trait,.inspectTrait')){
  closeSheet();closeRecipes();hidePassive63();cancelIntent();
  consumeTouch=true;e.preventDefault();e.stopImmediatePropagation();return;
 }
 touchIds.add(e.pointerId);
 if(touchIds.size>1||!e.isPrimary){blockedTouch=true;consumeTouch=true;cancelIntent();e.preventDefault();e.stopImmediatePropagation()}
 else if(!blockedTouch)consumeTouch=false;
},true);
document.addEventListener('pointerdown',pickup80);
document.addEventListener('touchend',e=>{
 if(consumeTouch&&e.cancelable)e.preventDefault();
 if(!e.touches.length){consumeTouch=false;blockedTouch=false;touchIds.clear()}
},{capture:true,passive:false});
document.addEventListener('touchcancel',abandon,true);
document.addEventListener('contextmenu',e=>{
 if(e.pointerType==='touch'&&e.target.closest('#items,#field,#bench,#cards')){
  e.preventDefault();e.stopImmediatePropagation()
 }
},true);
function dragGhost(g){
 const ghost=$('ghost');$('status').classList.remove('toast79');g.moving=true;g.source?.classList.add('lifting');
 if(g.entry){
  const img=g.source.querySelector('img').cloneNode();img.style.width='40px';img.style.height='40px';
  ghost.replaceChildren(img);ghost.style.width='40px';document.body.classList.add('aimItem');
 }else{
  g.actor=makeReserveActor(g,null);ghost.replaceChildren(g.actor.canvas);
  ghost.style.width=field.clientHeight/600*actorSize(g.id,g.star).side+'px';
  paintReserveActor(g.actor,performance.now());
 }
 ghost.hidden=false;document.body.classList.add('carrying');hideTip();
}
// Para itens, mire no corpo, barra ou equipamento. Para mover heróis, mire no chão.
function itemTargetAt(e){
 const el=document.elementFromPoint(e.clientX,e.clientY);
 const slot=el?.closest('#bench .slot');
 if(slot)return Number(slot.dataset.pos);
 if(el!==field)return null;
 const r=field.getBoundingClientRect();
 const x=(e.clientX-r.left)*1000/r.width,y=(e.clientY-r.top)*600/r.height;
 const cell=hitPos(e,false);
 let best=null,score=Infinity;
 for(const b of bodies){
  if(b.unit.side||b.unit.summon||b.pos<42)continue;
  const dx=Math.abs(x-b.x),dy=b.y-y;
  const w=Math.min(halfCell(b.pos)*.86,Math.max(b.sz*.32,14*1000/r.width));
  const h=b.sz-10;
  // Na base da peça, a casa tem prioridade sobre cabeças da fileira de trás.
  if(cell===b.pos&&dy>=-rowStep()/3&&dy<=rowStep()/3)return cell-42;
  if(dx>w||dy< -4||dy>h+4)continue;
  const d=(dx/w)**2+(dy/h-.5)**2;
  if(d<score){score=d;best=b.pos-42}
 }
 if(best!==null)return best;
 const bar=bodies.findLast(b=>!b.unit.side&&!b.unit.summon&&b.pos>=42&&
  (gearIndexAt(b,x,y)>=0||x>=b.x-36&&x<=b.x+21&&y>=b.barY-3&&y<=b.barY+12));
 if(bar)return bar.pos-42;
 return cell!==null&&cell>=42?cell-42:null;
}
function dropTarget(e,g){
 return g.entry?itemTargetAt(e):slotAt({clientX:e.clientX,clientY:e.clientY,precise:true});
}
function dragAt(e,g){
 const ghost=$('ghost');
 ghost.style.left=e.clientX+'px';ghost.style.top=(e.clientY-(g.touch?36:0))+'px';
 const to=dropTarget(e,g),slot=to>=28?$('bench').children[to-28]:null;
 if(g.source===field)g.source.classList.remove('lifting');
 if(slot!==g.target){g.target?.classList.remove('dropHere');slot?.classList.add('dropHere');g.target=slot}
 point=to!==null&&to<28?to+42:null;
 if(g.entry){
  const u=me.pieces.find(u=>u.pos===to);
  if(u!==g.recipient){
   g.recipient=u;hideTip();
   if(u){
    const plan=combinePlan(u,g.entry.id);
    $('tip').innerHTML='<b>'+roster[u.id].name+'</b><p>'+(plan.error||((plan.at>=0?'Combinar · ':'Equipar · ')+itemNames[plan.result]))+'</p>'+(plan.error?'':rulesText[plan.result]);
    placeTip(Math.min(e.clientX,innerWidth-265),Math.max(4,e.clientY-210));
    const tip=$('tip');tip.style.top=Math.max(3,e.clientY-tip.offsetHeight-80)+'px';
   }
  }
 }else showSale(e);
}
function checkDistance(g,e){return Math.hypot(e.clientX-g.x,e.clientY-g.y)>=g.slop}
document.addEventListener('pointermove',e=>{
 const g=carry;if(!g||g.pointer!==e.pointerId)return;
 if(!current(g))return cancelIntent();
 if(!g.moving&&!checkDistance(g,e))return;
 clearTimeout(g.timer);
 if(!canEdit()||g.item||(g.offer&&gold<roster[g.id].cost)||(!g.entry&&g.id==null))return cancelIntent();
 if(!g.moving)dragGhost(g);
 dragAt(e,g);
});
function endIntent(e){
 const g=carry;if(!g||g.pointer!==e.pointerId)return;
 if(!current(g))return cancelIntent();
 const moved=g.moving||checkDistance(g,e);
 if(g.entry&&!moved){
  cancelIntent();inspectComponent(g.entry);return;
 }
 if(!canEdit())return cancelIntent();
 const to=moved?dropTarget(e,g):slotAt(e);
 const selling=g.moving&&overSale(e);
 const recipient=me.pieces.find(u=>u.pos===to);
 cancelIntent();
 if(g.entry){
  if(!recipient)return;
  const plan=combinePlan(recipient,g.entry.id);if(plan.error)return msg(plan.error);
  chosen=g.entry.key;heldItem=true;return takeItem(to);
 }
 if(g.offer){
  if(heldItem){chosen=null;heldItem=false;renderBag();return msg('Seleção cancelada.')}
  if(moved&&to===null)return msg('Compra cancelada.');
  return buy(g.shopIndex,moved?to:null,g.offer,g.id);
 }
 if(g.from===null)return;
 if(g.item){
  if(!moved&&g.unit&&bag.includes(g.item)&&chosen===g.item.key)return takeItem(g.from);
  return;
 }
 if(g.unit?.summon){
  if(moved&&validCell(to)&&to<28&&!recipient){
   if(room.playing&&!room.canPlace)return msg('Servidor antigo · posição automática do Sentinela.');
   me.sentinelPos=to;update();
  }
  return;
 }
 if(selling){sel=g.from;sell();return}
 if(!moved)return choose(g.from);
 if(!g.unit)return;
 if(to===null)return msg('Movimento cancelado.');
 if(to!==g.from)move(g.from,to);
}
document.addEventListener('pointerup',e=>{touchIds.delete(e.pointerId);endIntent(e)});
document.addEventListener('pointercancel',e=>{touchIds.delete(e.pointerId);cancelIntent()});
document.addEventListener('lostpointercapture',e=>{if(carry?.pointer===e.pointerId&&e.target===carry.source)cancelIntent()});

// Consulta de formação. Só utiliza os heróis em campo já fornecidos pelo jogo.
let scoutSeat=null,scoutFingerprint='';
function scout(idx){
 if(!players[idx]||finished||carry)return;
 if(idx===me.idx){if(scoutSeat!==null)$('modal').close();return}
 scoutSeat=idx;scoutFingerprint='';
 hideTip();closeSheet();closeRecipes();
 paintScout(true);
 if(!$('modal').open)$('modal').showModal();
}
function paintScout(opening=false){
 if(scoutSeat===null||!opening&&!$('modal').open)return;
 const p=players[scoutSeat];if(!p)return;const list=board(p);
 const key=JSON.stringify([round,phase,p.hp,list]);
 if(key===scoutFingerprint)return;
 scoutFingerprint=key;
 const panel=$('inside');
 panel.innerHTML='<h2></h2><div class="visitNav"><button aria-label="Agente anterior">‹</button><button>Meu campo</button><button aria-label="Próximo agente">›</button></div><p class="visitRound"></p><div class="visitGrid"></div><p class="visitTraits"></p><div class="visitInfo"></div>';
 panel.querySelector('h2').textContent=p.name+' · '+p.hp+' ♥';
 const [prev,back,next]=panel.querySelectorAll('.visitNav button');
 function turn(n){let i=scoutSeat;do{i=(i+n+players.length)%players.length}while(i===me.idx);scout(i)}
 prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);back.onclick=()=>$('modal').close();
 const note=panel.querySelector('.visitRound'),grid=panel.querySelector('.visitGrid'),detail=panel.querySelector('.visitInfo');
 note.textContent=!p.hp?'Agente eliminado.':!list.length?'Formação ainda não disponível.':room.playing?'Última formação pública · frente no topo':'Formação em campo · frente no topo';
 grid.hidden=!list.length;
 const counts=countTraits(p);
 panel.querySelector('.visitTraits').textContent=Object.entries(counts).map(([k,v])=>k+' '+v+(tier(k,counts)?' ✓':'')).join('  ·  ');
 for(let pos=0;pos<28;pos++){
  const u=list.find(piece=>piece.pos===pos),cell=document.createElement(u?'button':'span');
  grid.append(cell);if(!u){cell.setAttribute('aria-hidden','true');continue}
  const h=roster[u.id];cell.style.setProperty('--price',coins[h.cost-1]);cell.dataset.price=h.cost;
  cell.title=heroName(u)+' · '+h.cost+' de ouro';cell.setAttribute('aria-label',cell.title+' · '+u.star+' estrelas');
  cell.style.backgroundImage='url('+heroPortraitURL(u.id)+')';cell.textContent='★'.repeat(u.star);
  cell.onclick=()=>{
   grid.querySelector('[aria-pressed=true]')?.removeAttribute('aria-pressed');cell.setAttribute('aria-pressed','true');
   detail.innerHTML='<div class="memberName"><strong>'+heroName(u)+'</strong>'+costBadge(h)+'</div><strong>'+skillName(u)+'</strong><p>'+skillMarkup(u)+'</p><small>'+[...withEmblems(u)].join(' · ')+'</small>'+
   equipment(u).map(id=>'<details><summary>'+itemIcon(itemNames[id])+itemNames[id]+'</summary>'+rulesText[id]+'</details>').join('');
  };
 }
 grid.querySelector('button')?.click();
 if(opening)requestAnimationFrame(()=>{if(scoutSeat===p.idx)panel.scrollTop=0});
}
$('modal').addEventListener('close',()=>{scoutSeat=null;scoutFingerprint=''});

// Apenas o planejamento na aba atual. Nunca restaura um combate já iniciado.
const prepKey='tatics.planning.80';
let saveQueued=false,restoring=false;
function forgetSave(){try{sessionStorage.removeItem(prepKey)}catch{}}
function scheduleSave(){
 if(saveQueued||restoring)return;
 saveQueued=true;
 queueMicrotask(()=>{
  saveQueued=false;
  if(restoring||document.body.classList.contains('inLobby'))return;
  if(phase!=='prep'||finished)return forgetSave();
  const online=room.playing?{session:room.session,serial:room.serial,queued:room.queued||0,inflight:room.inflight}:null;
  try{sessionStorage.setItem(prepKey,JSON.stringify({players,seat:me.idx,shop,gold,xp,level,round,locked,bag,drops,serial,other:players.indexOf(enemy),enemy:hydraRound(round)?enemy:null,online}))}
  catch{forgetSave()}
 });
}
async function recoverPlanning(){
 let s;
 try{s=JSON.parse(sessionStorage.getItem(prepKey))}catch{forgetSave()}
 if(!s)return;
 restoring=true;
 const lobby=document.querySelector('#lobby');
 if(lobby)lobby.inert=true;
 try{
  if(s.players.length!==7||s.shop.length!==5||!s.players[s.seat]||s.gold<0||!Number.isInteger(s.round)||s.round<1)throw Error();
  const r=s.online;
  let state;
  if(r){
   state=await roomPost('state',r.session);
   if(state.phase!=='prep'||state.isReady!==false||!state.players[s.seat]?.hp||
    (hydraRound(s.round)?state.prepRound:state.round)!==s.round||
    !(state.marketSerial===r.serial||state.marketSerial===r.inflight?.serial&&r.inflight))throw Error();
   Object.assign(room,r,{playing:true,market:true,initialized:true,canPlace:!!state.sentinelPlacement,hydraReady:state.hydraReady!=null,timed:state.prepRound!=null});
  }
  players=s.players;me=players[s.seat];shop=s.shop;gold=s.gold;xp=s.xp;level=s.level;round=s.round;locked=s.locked;
  enemy=hydraRound(round)?hydraWave(round):players[s.other]||s.enemy||players.find(p=>p!==me&&p.hp>0);
  clearForge();serial=s.serial;bag.push(...s.bag);
  for(const obj of s.drops){drops.push(obj);mountDrop(obj,null)}
  beginPlanning();document.body.classList.remove('inLobby');
  if(state)applyRoomState(state);
  if(r?.inflight)market74(r.inflight.paid,r.inflight);
  update();msg('Planejamento recuperado.');
 }catch(err){
  if(!err.name?.includes('Timeout')&&err.name!=='TypeError')forgetSave();
  if(room.playing)leaveRoom();
  document.body.classList.add('inLobby');
  $('inside').innerHTML='<h2>Retomar partida</h2><p></p>';
  const message=$('inside').querySelector('p');
  message.textContent=err.name==='TimeoutError'||err.name==='TypeError'?'Sem conexão com a sala. Reconecte e recarregue esta aba antes de iniciar outra partida.':'A sala ou a rodada mudou. A formação antiga foi descartada.';
  if(!$('modal').open)$('modal').showModal();
 }finally{restoring=false;if(lobby)lobby.inert=false}
}
window.addEventListener('DOMContentLoaded',recoverPlanning);
window.addEventListener('online',pollRoom);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pollRoom()});


// A inspeção não consome o componente. Durante o combate, permite apenas leitura.
const itemFocus=document.createElement('aside');
itemFocus.id='itemFocus';
itemFocus.hidden=true;
itemFocus.setAttribute('role','region');
itemFocus.setAttribute('aria-live','polite');
document.body.append(itemFocus);
function closeItemFocus(){
 itemFocus.hidden=true;
 itemFocus.replaceChildren();
}
function inspectComponent(entry){
 if(!bag.includes(entry))return;
 const editable=canEdit(),id=entry.id;
 if(editable){
  selectComponent(entry);
  if(!heldItem)return closeItemFocus();
 }
 const anchor=$('items').querySelector('[data-key="'+entry.key+'"]');
 if(!anchor)return;
 closeSheet();hideTip();closeRecipes();hidePassive63();resetBarHover();
 itemFocus.setAttribute('aria-label',itemNames[id]);
 itemFocus.innerHTML='<button class="closeItem" type="button" aria-label="Fechar detalhes do item">×</button>'+
   itemDetail(id)+'<div class="itemHint">'+(mobileScreen.matches?'Segure o item para ver as receitas.':'Botão direito no item para ver as receitas.')+'</div>';
 itemFocus.querySelector('button').onclick=()=>{
  closeItemFocus();
  if(chosen===entry.key)selectComponent(entry);
 };
 itemFocus.hidden=false;
 const a=anchor.getBoundingClientRect(),r=$('items').getBoundingClientRect();
 const y=Math.min(a.top,$('bench').getBoundingClientRect().top)-itemFocus.offsetHeight-8;
 // Deixe a metade aliada livre para o segundo toque ao equipar.
 const boardRect=field.getBoundingClientRect();
 const allies=editable&&mobileScreen.matches ? {
  left:boardRect.left,right:boardRect.right,top:boardRect.top+boardRect.height/2,bottom:boardRect.bottom
 } : null;
 positionPanel(itemFocus,r,a.left,y,allies);
}
window.addEventListener('pointerdown',e=>{
 if(itemFocus.hidden||itemFocus.contains(e.target))return;
 closeItemFocus();
 if(!e.target.closest('#items,#viewRecipes,#bench,#field')&&heldItem){
  chosen=null;heldItem=false;renderBag();
 }
},true);
$('items').addEventListener('scroll',closeItemFocus);

