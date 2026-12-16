// Inicie servidor/servidor.py --port 42980 --no-browser em uma sala local de testes.
const {chromium}=require('playwright');

(async()=>{const b=await chromium.launch({executablePath:process.env.BROWSER_PATH});try{

const assert=require('node:assert/strict'),p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
await p.goto('http://127.0.0.1:42980/');await p.tap('#deploy');await p.waitForTimeout(450);
const out=await p.evaluate(()=>{
 const data={},ids=playable.filter(h=>h.cost===1).map(h=>h.i),[a,b,c,d,e,f,g,h,i,j,k]=ids;
 const ok=(x,description)=>{if(!x)throw Error(description)};
 const run=(id,n,fn)=>{try{
   const t=performance.now(),value=fn(),duration=performance.now()-t;
   ok(new Set(me.pieces.map(u=>u.pos)).size===me.pieces.length&&me.pieces.every(u=>validCell(u.pos))&&gold>=0,'integridade');
   data[id]={n,ms:+duration.toFixed(1),value}
  }catch(err){throw Error(id+' '+err.stack)}};
 const set=(list=[a],balance=60)=>{
  init();level=5;gold=balance;me.pieces=list.map((v,index)=>newUnit(v,index?27+index:10));shop=[b,c,d,e,f];update()
 };
 const card=n=>$('cards').children[n].click();
 const ev=(el,type,x,y,num=1)=>el.dispatchEvent(new PointerEvent(type,{pointerId:num,pointerType:'touch',isPrimary:num===1,clientX:x,clientY:y,bubbles:true,button:0}));
 const center=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
 const down=()=>{let el=$('bench').querySelector('.occupied');ev(el,'pointerdown',...center(el));ev(el,'pointermove',...center($('cards')));ok(carry?.moving&&$('cards').hasAttribute('data-sale'),'drag')};
 const up=()=>ev(document,'pointerup',...center($('cards')));
 set();run(1,5,()=>{for(let q=0;q<5;q++)card(q);ok(gold===55&&me.pieces.length===6&&shop.every(v=>v===null),'buy');return gold});
 run(2,10,()=>{for(let q=0;q<10;q++)$('roll').click();ok(gold===35&&shop.length===5,'roll');return gold});
 set();run(3,3,()=>{const old=$('cards').children[0];card(0);$('roll').click();old.click();ok(gold===57&&me.pieces[1].id===b,'stale');return gold});
 set([a,b,c,d]);me.pieces[1].gear=[7,20];run(4,3,()=>{for(let z=0;z<3;z++){down();up()}ok(gold===63&&me.pieces.length===1&&bag.length===2,'sale');return gold});
 set([a,b,c]);run(5,20,()=>{for(let q=0;q<10;q++){move(28,10);move(10,28)}ok(me.pieces[0].pos===10&&me.pieces[1].pos===28,'swap');return me.pieces.length});
 run(6,1,()=>{down();ev(document,'pointercancel',0,0);up();ok(!carry&&gold===60&&me.pieces.length===3,'cancel');return gold});
 [7,7,12,13,14].forEach(grant);renderBag();run(7,10,()=>{for(let q=0;q<5;q++){selectComponent(bag[0]);takeItem(10)}ok(equipment(me.pieces[0]).length===3&&bag.length===1&&equipment(me.pieces[0])[0]===recipe(7,7),'gear');return equipment(me.pieces[0])});
 set([a,b,b,c,d,e,f,g,h,i]);me.pieces[1].gear=[10,11,12];me.pieces[2].gear=[13];run(8,1,()=>{buy(0,10);ok(me.pieces.length===9&&me.pieces.find(x=>x.pos===10)?.star===2&&bag.length===1&&gold===59,'merge');return bench(me).length});
 set([b,b,b,b]);me.pieces[0].star=me.pieces[1].star=2;run(9,1,()=>{card(0);ok(me.pieces.length===1&&me.pieces[0].star===3,'chain');return me.pieces[0].star});
 set([a],4);level=1;update();run(10,2,()=>{$('xp').click();$('xp').click();ok(gold===0&&level===3&&xp===0,'xp');return level});
 set([a,b]);sel=28;update();run(11,3,()=>{document.querySelector('#agentLives [data-seat="1"]').click();ok(scoutSeat===1&&$('modal').open&&document.querySelector('.visitInfo strong'),'consult');document.querySelector('.visitNav button:last-child').click();ok(scoutSeat===2,'next');document.querySelector('.visitNav button:nth-child(2)').click();ok(!$('modal').open&&me.pieces.length===2&&sel===28,'back');return sel});
 set([a,b]);run(12,1,()=>{down();start();up();ok(!carry&&phase==='fight'&&me.pieces.length===2&&gold===60,'phase');return phase});
 set([a,b]);run(13,1,()=>{down();window.dispatchEvent(new Event('blur'));up();ok(!carry&&gold===60&&me.pieces.length===2,'blur');return gold});
 set([a],0);run(15,3,()=>{card(0);$('xp').click();$('roll').click();ok(gold===0&&level===5&&shop[0]===b&&me.pieces.length===1,'overspend');return gold});
 set([a,g,h,i,j]);for(let z=1;z<5;z++)move(27+z,z);run(16,15,()=>{for(let q=0;q<5;q++)card(q);for(let z=0;z<5;z++)move(28+z,z||10);for(let z=0;z<5;z++){sel=28+z;sell()}ok(board(me).length===5&&bench(me).length===0&&gold===60&&me.pieces.every(u=>[b,c,d,e,f].includes(u.id)),'switch');return gold});
 set([a,b]);run(18,3,()=>{down();const el=$('cards').children[0];ev(el,'pointerdown',...center(el),2);up();ev(el,'pointerup',...center(el),2);document.dispatchEvent(new Event('touchcancel'));ok(!carry&&gold===60&&me.pieces.length===2,'double');const tile=$('bench').querySelector('.occupied');const [x,y]=center(tile);ev(tile,'pointerdown',x,y);ev(tile,'pointermove',x+3,y+2);ev(tile,'pointerup',x+3,y+2);ok(sel===28,'jitter');return sel});
 run(20,1,()=>{ok(playable.length===94&&traitDefs.length===44&&odds.every(x=>x.reduce((a,b)=>a+b)===100)&&rollHydraComponent(()=>.97)===8&&rollHydraComponent(()=>.969)===7,'rules');return playable.length});
 set([a,b]);grant(7);locked=true;update();return data
});
console.log('LOCAL',JSON.stringify(out));
await p.reload();await p.waitForFunction(()=>!document.body.classList.contains('inLobby'),null,{timeout:5000});
assert.deepEqual(await p.evaluate(()=>[locked,gold,bag.length,me.pieces.length]),[true,60,1,2]);
const stress=await p.evaluate(()=>{
 const batches=[],totals=[];let turns=0;
 for(let n=0;n<3;n++){
  init();let rounds=0;
  while(!finished&&rounds<40){
   const t=performance.now();start();for(let step=0;phase==='fight'&&step<1700;step++)tick(1/30);
   if(phase==='fight'||!Number.isFinite(gold)||gold<0)throw Error('stress');
   batches.push([performance.now()-t,document.querySelectorAll('*').length]);rounds++;turns++;
  }
  totals.push([rounds,finished])
 }
 return {turns,totals,first:batches.slice(0,4),last:batches.slice(-4),ms:batches.reduce((s,r)=>s+r[0],0)}
});console.log('17',JSON.stringify(stress));assert.deepEqual(errors,[]);
await p.close();
const q=await b.newPage();q.on('pageerror',err=>errors.push(err.message));
await q.goto('http://127.0.0.1:42980/');await q.click('#duel');await q.click('#newRoom');await q.click('#beginRoom');await q.waitForFunction(()=>room.initialized&&!room.pending&&room.serial===1);
let calls=[],fail=false;
await q.route('**/api/market',async r=>{
 const body=r.request().postDataJSON();calls.push(body.serial);
 const response=await r.fetch();
 if(fail){fail=false;await r.abort();return}
 await new Promise(resolve=>setTimeout(resolve,220));await r.fulfill({response})
});
let now=Date.now();await q.evaluate(()=>{gold=8;update();for(let z=0;z<3;z++)$('roll').click()});await q.waitForFunction(()=>!room.pending&&room.serial===4,null,{timeout:9000});
assert.deepEqual(calls,[2,3,4]);assert.equal(await q.evaluate(()=>gold),2);
console.log('14',Date.now()-now,calls);now=Date.now();fail=true;
await q.evaluate(()=>$('roll').click());await q.waitForFunction(()=>$('status').textContent.includes('Reconectando'));
await q.reload();await q.waitForFunction(()=>!room.pending&&room.serial===5,null,{timeout:9000});assert.equal(await q.evaluate(()=>gold),0);assert.deepEqual(calls.slice(3),[5,5]);console.log('19',Date.now()-now,calls);
assert.deepEqual(errors,[]);console.log('PASS');
}finally{await b.close()}})();
