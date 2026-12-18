// Combat timers run on simulation time and are reset with each fight.
function later(seconds,apply){
 const at=elapsed+seconds;
 effects.push({kind:'timer',end:at+.01,events:[{at,apply}]});
}
function openCell(p,u){return !units.some(v=>v!==u&&v.hp>0&&v.pos===p)}
function travel(u,p){
 if(p==null||u.hp<=0||!openCell(p,u))return false;
 beginDisplacement(u,p);return true;
}
function flank(u,t){return travel(u,neighbors(t.pos).filter(p=>openCell(p,u)).sort((a,b)=>dist(b,u.pos)-dist(a,u.pos))[0])}
function shove(u,t){
 const p=neighbors(t.pos).filter(n=>dist(u.pos,n)>dist(u.pos,t.pos)).sort((a,b)=>Math.abs(a%7-t.pos%7)-Math.abs(b%7-t.pos%7))[0];
 if(p==null)return null;const other=units.find(v=>v.hp>0&&v.pos===p);
 if(!other&&travel(t,p))t.displaced=elapsed;return other;
}
function guard(u,n,source=u){if(n>0)sfx45('barrier');u.shieldSkill=roster[source.id].action;u.shield=(u.shield||0)+n;u.until=Math.max(u.until||0,elapsed+4);fx('area',u.pos,u.pos,'#8ce3ec')}
function boostSpeed(u,n){u.speed+=n;later(4,()=>u.speed-=n)}
function modifyIncoming(a,b,n,basic,proc){
 if(basic&&b.evade){b.evade=false;b.evade45=elapsed+.24;fx('label',b.pos,b.pos,'#9be3e6','Esquiva');return 0}
 if(basic&&b.parry&&a.side!==b.side){b.parry=false;sfx45('block');attackEffect(b,a,true,[],v=>{hit(b,v,b.atk*2,false,false,true);const side=units.find(x=>x.hp>0&&x!==v&&x.side===v.side&&dist(x.pos,v.pos)===1);if(side)hit(b,side,b.atk,false,false,true)});return 0}
 // Resolva defesas totais antes de gastar proteções parciais ou repassar dano.
 if(!basic&&!proc&&b.spellGuard){b.spellGuard=false;sfx45('block');fx('label',b.pos,b.pos,'#aaffea','Bloqueio');return 0}
 if(basic&&!has(a,39)&&((b.id===59&&!proc&&(b.spider45=(b.spider45||0)+1)%4===0)||fightRandom()<b.dodge)){b.evade45=elapsed+.24;fx('label',b.pos,b.pos,'#93dfcd','Esquiva');return 0}
 if(!basic&&!proc&&b.ward){const wong=b.ward;b.ward=false;sfx45('block');wong.mana=Math.min(wong.manaLimit,wong.mana+24);return n*.4}
 if(!proc&&b.link&&b.link.u.hp>0&&b.link.until>elapsed){const g=b.link.u;if(!g.stored&&(g.id===68||g.id===88))sfx45('absorb');g.stored=(g.stored||0)+n*.35;hit(a,g,n*.35,false,false,true);return n*.65}
 return n;
}
function afterExpansionHit(a,b,d,basic,proc){
 a.damageDone=(a.damageDone||0)+d;
 if(b.hp<=0&&b.novaLegacy){b.novaLegacy=false;const v=units.filter(v=>v.side===b.side&&v.hp>0).sort((x,y)=>dist(x.pos,b.pos)-dist(y.pos,b.pos))[0];if(v){v.ap+=b.ap*.3;v.atk+=b.atk*.3*(1+(v.intellect||0));fx('beam',b.pos,v.pos,'#ffcd65')}}
 if(proc||!d)return;
 if(basic&&a.venomCharge){
  const damage=a.venomCharge;a.venomCharge=0;
  if(b.hp>0)attackEffect(a,b,true,[],v=>hit(a,v,damage,true,false,true));
  const arcs=units.filter(v=>v!==a&&v!==b&&v.side===b.side&&v.hp>0&&dist(v.pos,b.pos)===1).slice(0,2);
  for(const v of arcs){fx('beam',b.pos,v.pos,'#ffe47a');hit(a,v,damage*.5,true,false,true)}
 }
 if(basic&&b.crystal){let c=b.crystal;b.crystal=null;b.armor*=.8;hit(c,b,c.ap*.85,true,false,true)}
 
 if(a.spirit&&a.spirit.hp>0){const source=a.spirit;a.spirit=null;hit(source,a,d*.5,true,false,true)}
 if(b.counter&&!b.shield){b.counter=false;attackEffect(b,a,true,[],v=>hit(b,v,b.atk,false,false,true))}
}
function onExpandedBasic(u,t,foes){
 if(u.solar>0){u.solar--;hit(u,t,u.ap*.5,true,false,true);if(!u.solar)for(const v of foes.filter(v=>v!==t&&dist(t.pos,v.pos)<=1))hit(u,v,u.ap,true,false,true)}
 if(u.ricochets>0){u.ricochets--;const v=foes.find(v=>v!==t);if(v)attackEffect(u,v,false,[],w=>{hit(u,w,u.atk*.8,false,false,true);if(w.hp<=0){const next=foes.find(x=>x!==t&&x.hp>0);if(next)attackEffect(u,next,false,[],x=>hit(u,x,u.atk,false,false,true))}})}
}
function castSignature(u,t,foes,friends){
 switch(roster[u.id].action){
 case 'widowSiphon':
  attackEffect(u,t,true,[],target=>{
   hit(u,target,1.6*u.ap,true);
   if(u.hp<=0)return;
   const stolen=Math.min(14,target.mana,u.manaLimit-u.mana);
   target.mana-=stolen;u.mana+=stolen;
   if(stolen>0)fx('beam',target.pos,u.pos,'#72cbeb');
  });break;
 case 'cableArrow':{
  const farthest=[...foes].sort((a,b)=>dist(b.pos,u.pos)-dist(a.pos,u.pos))[0];
  attackEffect(u,farthest,true,[],target=>{
   hit(u,target,1.5*u.atk,false);
   const next=neighbors(target.pos).find(p=>openCell(p,target)&&dist(p,u.pos)<dist(target.pos,u.pos));
   if(next!=null&&travel(target,next))target.displaced=elapsed;
  });break;
 }
 case 'empathy':{
  const ally=[...friends].sort((a,b)=>a.hp/a.max-b.hp/b.max)[0],amount=.7*u.ap;
  const pulse=()=>{if(u.hp<=0||ally.hp<=0)return;healUnit(ally,amount);fx('area',ally.pos,ally.pos,'#8cdb99')};
  fx('beam',u.pos,ally.pos,'#8cdb99');pulse();later(1,pulse);later(2,pulse);break;
 }
 case 'shadowDive':{
  const target=weak48(u,foes);
  if(!target)break;
  u.phaseVictim=u.target=u.motionTarget=target;u.phaseCharge=true;
  sfx45('phase');u.phaseStart=elapsed;u.risen48=false;u.end=elapsed+diveEnd48;u.cd=diveEnd48;
  break;
 }
 case 'crossBatons':{
  const damage=.95*u.atk,extra=foes.filter(v=>v!==t&&v.hp>0&&dist(v.pos,u.pos)<=1).sort((a,b)=>dist(a.pos,t.pos)-dist(b.pos,t.pos))[0];
  const targets=extra?[t,extra]:[t,t];let firstHit=false;u.end=elapsed+.62;
  attackEffect(u,targets[0],true,[],v=>{firstHit=hit(u,v,damage,false)>0});
  later(.28,()=>{if(u.hp>0&&targets[1].hp>0&&dist(u.pos,targets[1].pos)<=1)attackEffect(u,targets[1],true,[],v=>{
   if(hit(u,v,damage,false)>0&&firstHit&&extra&&u.hp>0)boostSpeed(u,.25);
  })});break;
 }
 case 'beastVault':{
  sfx45('jump');
  u.jumpAt=elapsed;
  const landing=neighbors(t.pos).filter(p=>openCell(p,u)).sort((a,b)=>dist(b,u.pos)-dist(a,u.pos))[0];
  travel(u,landing);attackEffect(u,t,true,[],v=>{sfx45('landing');hit(u,v,u.atk*1.7,false)});
  const crowd=foes.filter(v=>dist(v.pos,u.pos)===1).length;
  if(crowd)guard(u,u.atk*.5*Math.min(3,crowd));
  break;
 }
 case 'barBrawl':
  attackEffect(u,t,true,[],v=>{
   const broken=breakShield(v,u.atk*1.2);
   if(broken>0&&u.hp>0)guard(u,broken);
   hit(u,v,u.atk*1.75,false);
  });break;
 default:return false;
 }
 return true;
}

function castMentalConfusion(xavier,foes){
 const living=foes.filter(v=>v.hp>0);
 if(living.length<2)return;
 const leader=living.sort((a,b)=>(b.damageDone||0)-(a.damageDone||0)||b.atk-a.atk||a.pos-b.pos)[0];
 attackEffect(xavier,leader,true,[],controlled=>{
  if(controlled.spellGuard){controlled.spellGuard=false;sfx45('block');fx('label',controlled.pos,controlled.pos,'#aaffea','Bloqueio');return}
  const pool=units.filter(v=>v!==controlled&&v.side===controlled.side&&v.hp>0);
  const targets=[];
  while(targets.length<xavier.star&&pool.length){
   const index=Math.floor(fightRandom()*pool.length);
   targets.push(pool.splice(index,1)[0]);
  }
  if(!targets.length)return;
  controlled.confusion={until:elapsed+3,targets};
  controlled.target=targets[0];
  fx('label',controlled.pos,controlled.pos,'#ed9aff','Confusão Mental','skillNames');
 });
}
// Targets retain their order between swings. A defeated target leaves the rotation.
function confusionTargets(u){
 if(!u.confusion)return null;
 const targets=u.confusion.targets.filter(v=>v.hp>0);
 if(elapsed>=u.confusion.until||!targets.length){u.confusion=null;return null}
 u.confusion.targets=targets;
 return targets;
}
function castExpansion(u,t,foes,friends,amt){
 const h=roster[u.id],magic=magicIds.has(u.id),others=friends.filter(v=>v!==u),near=(x,y)=>dist(x.pos,y.pos),weak=[...friends].sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
 const closest=[...others].sort((a,b)=>near(a,u)-near(b,u))[0];
 const behind=others.find(v=>v.pos===u.pos+(u.side?-7:7));
 const far=[...foes].sort((a,b)=>near(b,u)-near(a,u))[0];
 const pack=[...foes].sort((a,b)=>foes.filter(v=>near(v,b)<=1).length-foes.filter(v=>near(v,a)<=1).length)[0];
 const area=(p,r=1)=>foes.filter(v=>v.hp>0&&dist(v.pos,p)<=r);
 const line=(v,end=t)=>dist(u.pos,v.pos)+dist(v.pos,end.pos)===dist(u.pos,end.pos);
 const attack=(v=t,m=1,callback)=>attackEffect(u,v,true,[],x=>{if(h.slug==='Cable')sfx45('explosion');const damage=hit(u,x,amt*m,magic);if(callback)callback(x,damage)});
 const zone=(p,m=1)=>{fx('area',p,p,h.b);area(p).forEach(v=>attack(v,m))};
 const heal=(v,n)=>{if(v.hp>0){healUnit(v,n);fx('area',v.pos,v.pos,'#80ecc1')}};
 const intercept=v=>{if(v)v.link={u,until:elapsed+3}};
 const repeat=(n,fn,delay=.18)=>{for(let i=0;i<n;i++)later(i*delay,()=>{if(u.hp>0)fn(i)})};
 const mode=u.casts||0;u.casts=mode+1;
 switch(h.slug){
 case 'Okoye':attack(t,1,(v,d)=>{if(v.hp>0&&d>0){v.stun=Math.max(v.stun,elapsed+2);fx('label',v.pos,v.pos,'#ffe69a','Atordoado')}});break;
 case 'Volstagg':attack(t,1,v=>{const p=v.pos;shove(u,v);if(v.pos!==p)sfx45('landing');travel(u,p)});break;
 case 'GhostSpider':flank(u,t);u.evade=true;attack();break;
 case 'Cannonball':guard(u,amt*.65);flank(u,t);attack();break;
 case 'Karnak':attackEffect(u,t,true);t.fracture=true;fx('area',t.pos,t.pos,h.b);break;
 case 'MistyKnight':attack(t,1,v=>{if(near(u,v)<=1)v.stun=elapsed+1});break;
 case 'Patriot':guard(u,amt);if(behind)guard(behind,amt,u);u.counter=true;break;
 case 'NovaSamAlexander':attack(t,1,v=>{const p=neighbors(v.pos).find(p=>dist(u.pos,p)>near(u,v));foes.filter(x=>x.pos===p).forEach(x=>attack(x,.7))});break;
 case 'Nakia':{const path=foes.filter(v=>line(v,t));const fire=elapsed+.15;u.ringUntil=fire+.72;u.releaseAt=fire;effects.push({kind:'strike',weapon:'ring',source:u,path:[u.pos,t.pos],targets:[t],origin:actorPoint(u,elapsed),t:fire,end:fire+.72,color:h.b,ability:true});for(const v of path){const k=near(u,v)/Math.max(1,near(u,t));later(.15+.36*k,()=>hit(u,v,amt*.6,false));later(.87-.36*k,()=>hit(u,v,amt*.6,false))}break}
 case 'LadySif':u.parry=true;guard(u,amt*.3);break;
 case 'MilesMorales':u.evade=true;flank(u,t);u.venomCharge=u.ap*1.5;fx('area',u.pos,u.pos,'#eed65d');break;
 case 'Sunspot':u.solar=3;fx('area',u.pos,u.pos,'#ffbf50');break;
 case 'Crystal':if(mode%2)attack(t,1,v=>{v.ice45=elapsed+3;v.speed*=.7;later(3,()=>v.speed/=.7)});else zone(t.pos);break;
 case 'ColleenWing':{attack();const v=foes.find(v=>near(v,t)===1&&near(v,u)>near(u,t));if(v)attack(v,.8,()=>u.mana=Math.min(u.manaLimit,u.mana+22));break}
 case 'KateBishop':attack(t,1,v=>{const w=shove(u,v);if(w&&w.side===v.side){w.stun=v.stun=elapsed+1;attack(w,.5)}});break;
 case 'Wong':weak.ward=u;guard(weak,u.ap*.85,u);break;
 case 'Namorita':flank(u,t);attack(t,elapsed-(t.displaced??-10)<4?1.5:1);break;
 case 'ElsaBloodstone':{const v=foes.filter(v=>near(v,u)<=u.range).sort((a,b)=>b.max-a.max)[0]||t;attack(v,1+v.max/5000);break}
 case 'Shuri':if(weak.hp<weak.max*.5)guard(weak,amt*1.4,u);else attack();break;
 case 'Valkyrie':{const path=foes.filter(v=>line(v)&&near(v,u)<=3);for(const v of path)attack(v);travel(u,neighbors(t.pos).filter(p=>dist(p,u.pos)<=3&&openCell(p,u))[0]);break}
 case 'Magik':flank(u,t);attack(t,shieldTotal(t)?1.6:1);break;
 case 'Blade':repeat(2,()=>attack(t,.6,(v,d)=>{if(v.spirit||v.confusion?.until>elapsed||v.burnUntil>elapsed)heal(u,d*.5)}));break;
 case 'MsMarvel':{const hp=amt;u.max+=hp;u.hp+=hp;later(4,()=>{u.max-=hp;u.hp=Math.min(u.hp,u.max)});area(t.pos).slice(0,3).forEach(v=>attack(v));break}
 case 'Namora':{const ally=weak===u?closest:weak;intercept(ally);guard(u,u.max*.10);if(ally)attackEffect(u,ally,true);break}
 case 'Sersi':attack(t,.65,(v,d)=>{if(d>0&&v.hp>0){v.crystal=u;fx('area',v.pos,v.pos,h.b)}});break;
 case 'SpiderMan':{const w=foes.find(v=>v!==t);if(w){attackEffect(u,t,true);attackEffect(u,w,true);for(const [a,b] of [[t,w],[w,t]])travel(a,neighbors(a.pos).filter(p=>openCell(p,a)).sort((x,y)=>dist(x,b.pos)-dist(y,b.pos))[0]);if(near(t,w)<=1){for(const v of [t,w]){v.rootUntil=elapsed+2;attack(v)}}}else attack();break}
 case 'Cable':{const p=t.pos;fx('area',p,p,'#e75957');later(.85,()=>zone(p,1.35));break}
 case 'Domino':u.ricochets=3;fx('area',u.pos,u.pos,'#ffd687');break;
 case 'X23':{const v=foes.find(v=>!foes.some(w=>v!==w&&near(w,v)===1))||t;flank(u,v);attack(v);repeat(3,()=>hit(u,v,amt*.15,false,false,true),.65);break}
 case 'Medusa':foes.slice(0,2).forEach(v=>{v.rootUntil=elapsed+2;repeat(3,()=>attack(v,.35),.6)});break;
 case 'Quake':{const vs=foes.filter(v=>line(v,far)||near(v,t)<=1),max=Math.max(...vs.map(v=>near(v,u)));vs.forEach(v=>attack(v,near(v,u)===near(t,u)?1.25:.8,w=>{if(near(w,u)===max)shove(u,w)}));break}
 case 'MoonKnight':if(mode%2){const v=[...foes].sort((a,b)=>a.hp-b.hp)[0];flank(u,v);attack(v,1.3)}else foes.slice(0,3).forEach(v=>attack(v,.75));fx('label',u.pos,u.pos,h.b,mode%2?'☽':'☾');break;
 case 'BrotherVoodoo':t.spirit=u;fx('beam',u.pos,t.pos,'#81dfaa');break;
 case 'Speed':foes.filter(v=>neighbors(v.pos).some(p=>openCell(p,u))).forEach((v,i)=>later(i*.13,()=>{if(u.hp>0&&v.hp>0){flank(u,v);attack(v,.65)}}));break;
 case 'Hulkling':if(closest)fx('beam',u.pos,closest.pos,'#b5ed95');intercept(closest);u.stored=0;later(3,()=>{if(u.hp>0&&t.hp>0){if(u.stored)sfx45('absorb');attack(t,1+(u.stored||0)/amt)}});break;
 case 'SheHulk':flank(t,pack);zone(t.pos);break;
 case 'Thena':if(mode%3===0)foes.filter(v=>line(v,far)).forEach(v=>attack(v));else if(mode%3===1)guard(u,amt*1.5);else area(u.pos).forEach(v=>attack(v,1.3));break;
 case 'Makkari':case 'SilverSurfer':case 'Spectrum':{const p=u.pos,vs=foes.filter(v=>line(v,far)),fs=friends.filter(v=>line(v,far));vs.forEach(v=>attack(v,h.slug==='Spectrum'?.85:1));flank(u,far);later(.42,()=>{if(h.slug!=='Spectrum')travel(u,p);if(h.slug==='SilverSurfer')fs.forEach(v=>heal(v,amt*.55));else if(h.slug==='Spectrum')fs.forEach(v=>boostSpeed(v,.24));else vs.forEach(v=>{v.speed*=.7;later(3,()=>v.speed/=.7)})});break}
 case 'IraniRael':attackEffect(u,t,true);t.mark=elapsed+4;friends.filter(v=>v.target===t).forEach(v=>boostSpeed(v,.35));break;
 case 'AmericaChavez':attack(t,1,v=>flank(v,u));break;
 case 'ShangChi':{let hits=0;repeat(5,i=>attack(t,i===4&&hits===4?.7:.25,(v,d)=>{if(i===4&&hits===4)v.stun=elapsed+1.3;if(d)hits++}),.36);break}
 case 'Ironheart':repeat(5,i=>{const live=foes.filter(v=>v.hp>0);if(live.length)attack(live[i%live.length],.35)});break;
 case 'DoctorStrange':{const p=weak.pos,hp=weak.hp;fx('area',p,p,'#72dca6');later(2.5,()=>{if(weak.hp>0){heal(weak,Math.max(0,hp-weak.hp));travel(weak,p)}});break}
 case 'Namor':{
  const center=pack.pos,struck=new Set(),ad=u.atk;
  flank(u,pack);
  const wave=(radius,multiplier)=>{
   for(const v of foes){
    if(v.hp<=0||struck.has(v)||dist(v.pos,center)!==radius)continue;
    struck.add(v);fx('area',v.pos,v.pos,'#58cbe9');hit(u,v,ad*multiplier,false);
   }
  };
  attackEffect(u,pack,true,[],()=>wave(0,2.4));
  later(.5,()=>wave(1,1.55));later(.95,()=>wave(2,.95));break;
 }
 case 'Odin':(closest||u).spearCharges=3;fx('beam',u.pos,(closest||u).pos,'#ffe884');break;
 case 'BetaRayBill':{const allies=friends.filter(v=>line(v,far));attack(far,1,()=>sfx45('electric'));later(.68,()=>allies.forEach(v=>guard(v,amt*.7,u)));break}
 case 'Nova':flank(u,far);zone(far.pos);u.novaLegacy=true;break;
 case 'BlackBolt':{const vs=foes.filter(v=>line(v,far)||near(t,v)<=1);later(.55,()=>vs.forEach(v=>attack(v,v===t?1.5:.85)));break}
 case 'Ikaris':{const row=Math.floor(t.pos/7);u.jumpAt=elapsed;foes.filter(v=>Math.floor(v.pos/7)===row).forEach(v=>attack(v,1,w=>{if(w===t&&w.hp<=0)foes.filter(x=>Math.floor(x.pos/7)===row+(u.side?1:-1)).forEach(x=>attack(x,.8))}));break}
 case 'Gilgamesh':breakShield(t,shieldTotal(t)*.5);zone(t.pos);break;
 case 'GhostRider':{const v=[...foes].sort((x,y)=>(y.damageDone||0)-(x.damageDone||0))[0];v.rootUntil=elapsed+2;repeat(3,()=>attack(v,.35+Math.min(.5,(v.damageDone||0)/3000)),.5);break}
 case 'Wiccan':{const p=pack.pos;zone(p);later(.9,()=>zone(p,.65));break}
 case 'CaptainMarvel':if(!mode){guard(u,amt);u.ap*=1.25;fx('label',u.pos,u.pos,'#ffe179','BINÁRIA')}else{flank(u,far);zone(far.pos)}break;
 case 'BlueMarvel':fx('area',u.pos,u.pos,'#7eceff');u.stored=0;others.filter(v=>near(v,u)<=1).forEach(intercept);later(3,()=>{if(u.hp>0){if(u.stored)sfx45('absorb');foes.filter(v=>line(v,far)).forEach(v=>attack(v,1+u.stored/amt))}});break;
 case 'Hercules':{const v=[...foes].sort((a,b)=>b.hp-a.hp)[0];flank(u,v);repeat(4,()=>attack(v,.4,w=>{if(w.hp<=0)heal(u,amt)}));break}
 case 'SpiderWoman':flank(u,t);area(t.pos).forEach(v=>{attack(v,1,x=>x.venom45=elapsed+1);if(v.rootUntil>elapsed)later(.4,()=>attack(v,.7))});break;
 case 'Deadpool':u.range=mode%2?1:3;if(u.range===1)flank(u,t);repeat(2,()=>attack(t,.65));break;
 case 'Magneto':{const vs=area(pack.pos,2);vs.filter(v=>v!==pack).forEach(v=>flank(v,pack));vs.forEach(v=>attack(v,.7+.2*vs.length));break}
 case 'ProfessorX':castMentalConfusion(u,foes);break;
 }
}


const diveDown48=.24,diveRise48=diveDown48+1,diveEnd48=diveRise48+.24;
function below48(u,time=elapsed){
 if(u.phaseStart==null)return false;
 const age=time-u.phaseStart;
 return age>=diveDown48-1e-8&&age<diveRise48-1e-8;
}
function weak48(u,foes){
 return foes.filter(v=>v.hp>0&&!below48(v)).sort((a,b)=>a.hp-b.hp||dist(a.pos,u.pos)-dist(b.pos,u.pos)||a.pos-b.pos)[0]
}
function behind48(u,t){
 // Choose in canonical coordinates so both seats agree, even when the board is mirrored.
 const p=boardPoint(t.pos),front=boardPoint(t.target?.hp>0?t.target.pos:u.pos);
 let dx=p.x-front.x,dy=p.y-front.y;
 if(!dx&&!dy)dy=t.side?-1:1;
 const angle=n=>{const q=boardPoint(n),x=q.x-p.x,y=q.y-p.y;return (x*dx+y*dy)/Math.hypot(x,y)};
 const cells=Array.from({length:70},(_,i)=>i).filter(n=>n!==t.pos&&openCell(n,u));
 cells.sort((a,b)=>dist(a,t.pos)-dist(b,t.pos)||angle(b)-angle(a)||a-b);
 return cells[0]??u.pos;
}
function advanceDive48(u){
 if(u.phaseStart==null||u.hp<=0)return;
 const age=elapsed-u.phaseStart;
 if(!u.risen48&&age>=diveRise48-1e-8){
  u.risen48=true;
  const t=u.phaseVictim?.hp>0&&!below48(u.phaseVictim)?u.phaseVictim:weak48(u,units.filter(v=>v.side!==u.side));
  if(t){
   u.target=u.phaseVictim=u.motionTarget=t;
   u.pos=behind48(u,t);
   u.face=hex(t.pos).x<hex(u.pos).x;
  }else u.phaseVictim=null;
  u.from=u.pos;u.visualOrigin=null;u.moveAt=-2;u.leg=null;
 }
 if(age>=diveEnd48-1e-8){u.phaseStart=null;u.cd=0}
}
