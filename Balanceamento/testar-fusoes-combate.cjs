// Execute com o servidor de teste local na porta 42980 e Playwright.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH});
 try{
  const failures=[];
  for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:884,height:400}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile});
   page.on('pageerror',e=>failures.push(e.message));
   await page.goto('http://127.0.0.1:42980/');
   await page.click('#deploy');
   const checks=await page.evaluate(()=>{
    const results={},[x,y,z]=playable.filter(h=>h.cost===1).map(h=>h.i);
    const unit=(id,pos,gear=[],star=1)=>({...newUnit(id,pos),gear,star});
    function purchase(lvl,pieces,to=null){
     init();level=lvl;gold=50;me.pieces=pieces;shop=[x,null,null,null,null];update();buy(0,to);
     const at=id=>me.pieces.find(u=>u.id===id);
     return {hero:at(x).pos,star:at(x).star,other:at(y).pos,gear:at(x).gear,bag:bag.map(i=>i.id),field:board(me).length,limit:cap(),gold,valid:me.pieces.every(u=>validCell(u.pos))&&new Set(me.pieces.map(u=>u.pos)).size===me.pieces.length};
    }
    for(const full of [false,true]){
     let s=purchase(2,[unit(x,3),unit(x,28),unit(y,10),...(full?Array.from({length:8},(_,i)=>unit(z,29+i,[],2)):[])],10);
     results['troca-'+full]=s.hero===10&&s.star===2&&s.other===3&&s.valid&&s.gold===49||s;
    }
    let s=purchase(1,[unit(x,3,[9,10,11]),unit(x,28,[53]),unit(y,10)]);
    results.perda=s.field<=s.limit&&s.star===2&&s.valid&&s.gold===49&&s.gear.includes(53)&&s.bag[0]===11||s;
    s=purchase(1,[unit(x,28,[8]),unit(x,29,[8]),unit(y,10)],3);
    results.ganho=s.field===2&&s.limit===2&&s.hero===3&&s.gear.includes(53)&&s.gold===49||s;
    s=purchase(1,[unit(x,28,[8]),unit(x,29,[7]),unit(y,10)],3);
    results.cancelar=s.gold===50&&s.star===1&&s.gear[0]===8&&s.bag.length===0&&s.valid||s;
    s=purchase(2,[unit(x,1,[9,10],2),unit(x,28,[11],2),unit(x,3,[0]),unit(x,29,[1]),unit(y,30)],5);
    results.dupla=s.hero===5&&s.star===3&&s.valid&&s.gear.length===3&&s.bag.length===1&&s.gold===49||s;
    s=purchase(1,[unit(x,3,[42]),unit(x,28,[53]),unit(y,10)]);
    results.bolsa=s.field===s.limit&&s.gear.length===1&&s.gear[0]===53&&s.bag[0]===42||s;
    s=purchase(2,[unit(x,3,[9,10,11]),unit(x,28,[53]),unit(y,10)]);
    results.sobra=s.limit===2&&s.gear.join(',')==='9,10,11'&&s.bag[0]===53||s;
    s=purchase(1,[unit(x,3),unit(x,28),unit(y,32)],28);
    results.reserva=s.hero===28&&s.star===2&&s.valid&&s.gold===49||s;
    init();level=3;round=4;me.pieces=[unit(0,3)];enemy=players[1];enemy.pieces=[unit(7,10),unit(57,3),unit(49,24)];start();
    const a=units.find(u=>u.side===0),[b,g,w]=[7,57,49].map(id=>units.find(u=>u.side===1&&u.id===id));
    a.crit=0;b.link={u:g,until:elapsed+3};b.dodge=1;
    function stopped(basic){
     const h=g.hp,before=b.hp,energy=g.stored||0;
     hit(a,b,100,!basic,basic);
     return g.hp===h&&b.hp===before&&(g.stored||0)===energy||{perda:h-g.hp,carga:g.stored-energy};
    }
    results.esquiva=stopped(true);
    b.spellGuard=true;results.bloqueio=stopped(false);
    b.ward=w;w.mana=0;b.spellGuard=true;hit(a,b,100,true,false);
    results.protecao=b.ward===w&&!b.spellGuard&&w.mana===0||{energia:w.mana,escudo:!!b.ward};
    b.ward=null;b.spellGuard=false;b.dodge=0;
    const h=g.hp;hit(a,b,50,false,true);results.vinculo=g.hp<h;
    a.gear=[25];b.link=null;b.shield=0;elapsed=.98;hit(a,b,15,true,false);
    const initial=b.hp,loss=[];
    for(const time of [1.01,1.99,3.01,4.01,5.05,6.01]){elapsed=time;gearPulse(b);loss.push(initial-b.hp)}
    results.queimadura=loss[0]===0&&loss[1]>0&&loss[2]===2*loss[1]&&loss[3]===3*loss[1]&&loss[4]===4*loss[1]&&loss[5]===loss[4]||loss;
    elapsed=7.1;hit(a,b,15,true,false);
    elapsed=7.6;hit(a,b,15,true,false);
    const refreshed=b.hp;
    elapsed=8.11;gearPulse(b);
    results.renovar=refreshed-b.hp===loss[1];
    elapsed=11.7;gearPulse(b);
    results.atraso=refreshed-b.hp===4*loss[1];
    return results;
   });
   console.log(mobile?'mobile':'desktop',JSON.stringify(checks));
   failures.push(...Object.keys(checks).filter(k=>checks[k]!==true));
   await page.close();
  }
  assert.deepEqual(failures,[]);
 }finally{await browser.close()}
})();

