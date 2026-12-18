// Each attack originates on the actor and follows the geometry of the actual target.
const strikeTypes=['shield','repulsor','quake','spark','hammer','claws','hex','arrow','optic','claws','impact','phase','smoke','lightning','psi','claws','blaster','shell','blade','blades','roots','psi','stretch','bubble','flame','quake','baton','impact','impact','chi','bullet','baton','psi','bullet'];
for(const h of roster)if(h.weapon)strikeTypes[h.i]=h.weapon;
strikeTypes[42]='ring';strikeTypes[96]='impact';
const walkSeconds=.65, gaitSeconds=.77;
function walkingLeg(u){
 return u.leg && u.leg.to===u.pos && u.leg.at===u.moveAt;
}
function beginDisplacement(u,dest){
 u.visualOrigin=actorPoint(u,elapsed);
 u.from=u.pos;u.pos=dest;u.moveAt=elapsed;u.leg=null;
}
function walkTo(u,dest){
 const from=hex(u.pos),to=hex(dest),continuing=walkingLeg(u)&&elapsed-u.end<=.12;
 if(!continuing)u.strideStart=elapsed;
 if(Math.abs(to.x-from.x)>2)u.face=to.x<from.x;
 beginDisplacement(u,dest);
 u.leg={at:elapsed,to:dest};u.anim='run';u.motionStart=elapsed;u.end=elapsed+walkSeconds;
}
function actorPoint(unit,time){
 const to=hex(unit.pos),from=unit.visualOrigin??hex(unit.from??unit.pos),blend=Math.min(1,Math.max(0,(time-(unit.moveAt??-2))/(walkingLeg(unit)?walkSeconds:.32)));
 return {x:from.x+(to.x-from.x)*blend,y:from.y+(to.y-from.y)*blend};
}
// Basic attacks use the equipped style. A cast may replace it with a different action.
const basicStyles={30:'bullet',
 42:'blades',18:'blade',2:'brawl',3:'brawl',4:'hammerHit',11:'brawl',12:'brawl',15:'claws',20:'impact',25:'brawl',
 31:'staff',26:'baton',28:'brawl',32:'impact',34:'staff',36:'brawl',37:'brawl',38:'brawl',40:'impact',
 44:'brawl',45:'chi',54:'blade',57:'impact',59:'web',63:'tendril',64:'seismic',65:'crescent',
 67:'brawl',69:'brawl',71:'brawl',73:'impact',75:'repulsor',77:'impact',78:'spear',
 79:'hammerHit',81:'sonic',83:'impact',84:'chainFire',88:'impact',91:'bullet',92:'magnet',94:'nova'
};
const castStyles={
 2:'quake',4:'hammer',5:'vibranium',7:'cable',10:'guard',11:'phase',12:'smoke',13:'vortex',
 18:'blade',31:'staff',15:'claws',19:'guard',20:'roots',21:'heal',23:'guard',26:'baton',28:'guard',30:'guard',32:'drain',
 34:'staff',36:'web',37:'speed',38:'fracture',40:'guard',41:'nova',43:'guard',44:'spark',45:'solar',
 48:'boxing',49:'guard',50:'wave',53:'speed',54:'portal',56:'stretch',57:'wave',58:'ice',59:'web',
 60:'airdrop',61:'volley',63:'tendril',64:'seismic',66:'drain',67:'speed',68:'blade',71:'speed',
 72:'mark',73:'portal',75:'starkMissile',76:'time',77:'wave',78:'spear',80:'nova',81:'sonic',
 82:'solar',84:'chainFire',87:'speed',88:'repulsor',90:'spark',92:'magnet',93:'psychic',94:'speed'
};
function strikeKind(u,ability,target){
 if(!ability)return u.id===91&&u.range===1?'blades':basicStyles[u.id]||strikeTypes[u.id];
 const odd=(u.casts||1)%2;
 switch(u.id){
  case 1:return starkForm(u).weapon;
  case 14:return isPhoenix(u)?'flame':'bubble';
  case 39:return target&&dist(u.pos,target.pos)<=1?'impact':'repulsor';
  case 46:return odd?'flame':'ice';
  case 65:return odd?'crescent':'blade';
  case 70:return ['spear','guard','blade'][((u.casts||1)-1)%3];
  case 86:return (u.casts||1)===1?'guard':'solar';
  case 91:return u.range===1?'blades':'bullet';
  default:return castStyles[u.id]||strikeTypes[u.id];
 }
}
const contactKinds=new Set(['staff','hammerHit','claws','blade','blades','impact','chi','quake','brawl','vibranium','speed','portal','smoke','phase']);
const beamKinds=new Set(['palm','optic','repulsor','lightning','spark','roots','stretch','web','drain','tendril','magnet','chainFire']);
// Cone in board coordinates, identical for both seats.
const opticSlope=.29;
function opticCone(from,to){
 const A=boardPoint(from),B=boardPoint(to),dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy)||1;
 const reach=Math.max(len+24,Math.min(dx?((dx>0?820:200)-A.x)*len/dx:Infinity,dy?((dy>0?548:68)-A.y)*len/dy:Infinity));
 return {reach,len,contains(pos){
  const p=boardPoint(pos),x=p.x-A.x,y=p.y-A.y,along=(x*dx+y*dy)/len;
  return along>0&&along<=reach&&Math.abs(x*dy-y*dx)/len<=along*opticSlope;
 }};
}
function attackEffect(u,target,ability=false,chain=[],impact=null){
 const kind=strikeKind(u,ability,target);
 const returning=['shield','hammer','ring'].includes(kind);
 const melee=contactKinds.has(kind);
 const instant=melee||beamKinds.has(kind);
 // Both seats resolve the hit on the same simulation tick, independently of their camera.
 const sourceCell=boardPoint(u.pos),targetCell=boardPoint(target.pos);
 const flight=Math.max(.14,Math.min(.39,Math.hypot(sourceCell.x-targetCell.x,sourceCell.y-targetCell.y)/1100));
 const duration=({palm:.19,arrow:flight,bullet:flight*.76,blaster:ability&&u.id===16?.36:flight*.86,shell:flight,starkMissile:.36,starkSiege:.66,shield:.56,hammer:.6,optic:u.id===8?(ability?.55:.145):.38,lightning:.3,roots:.44,vortex:.47,airdrop:.44,ring:.46})[kind]??(melee?.23:.31);
 const release=ability&&u.id===16?.34:kind==='palm'?.15:kind==='shield'?.24:['arrow','boxing','cable'].includes(kind)?.22:kind==='web'?.18:melee?(roster[u.id].tank?.2:.17):.11,launch=elapsed+release;
 // A rajada do fuzileiro dura mais que a animação padrão de habilidade.
 if(ability&&u.id===95)u.end=Math.max(u.end,launch+.27);
 if(ability&&u.hp>0&&elapsed-u.motionStart>=.26&&u.anim!=='run'&&[9,31,55,67,74,75,89,91].includes(u.id)){
  u.motionStart=elapsed;u.end=elapsed+.38;u.anim='cast';
 }
 if(u.releaseAt!==launch||u.strikeKind!==kind){
  u.motionTarget=target;u.releaseAt=launch;u.strikeKind=kind;
  if(target!==u&&!(ability&&u.id===20))u.face=hex(target.pos).x<hex(u.pos).x;
 }
 if(kind==='shield'){u.end=elapsed+.96;u.motionStart=elapsed;u.cd=.98}
 if(u.id===17&&ability)u.burstAt=launch;
 const targets=[target,...chain];
 const events=impact?targets.map((v,i)=>({at:launch+(returning?duration*(i+1)/(targets.length+1):instant?0:duration),apply:()=>{if(v.hp>0||kind==='starkSiege'){impact(v);if(v.side!==u.side)fx("contact",v.pos,v.pos,roster[u.id].b)}}})):[];
 const origin=actorPoint(u,launch);
 const grenade=ability&&u.id===97;
 effects.push({kind:'strike',weapon:kind,path:[u.pos,...targets.map(v=>v.pos)],origin,source:u,targets,events,slashSide:u.swingSide,ability,t:launch,end:grenade?elapsed+1:launch+duration,color:roster[u.id].b});
}
// Horizontal runs of opaque pixels. The rightmost pixel is the tip at impact.
const strikeTiles=Object.fromEntries(Object.entries({
 arrow:[
 '111111.............11',
 '.1444411...........1411',
 '..13333311111111111144411',
 '.1144422444444444422444331',
 '..12222211111111111133311',
 '.1333311...........1211',
 '111111.............11'],
 shell:[
 '.......11',
 '...22..13111111111',
 '.223332134444232331',
 '23344441233332323431',
 '..23332122222121231',
 '....2..12111111111',
 '.......11'],
 bolt:['........33333','....3333444443','333344444444443','.......3333333','..........33'],
 flame:[
 '......22....2',
 '..2.....2222222',
 '...2222..2333332',
 '.....223333344332',
 '22222233334444432',
 '...23333344444432',
 '.....22233334432',
 '..222..22333332',
 '......22..2222'],
 ice:[
 '.....1',
 '.....1311',
 '..1113444111',
 '113334444444111',
 '1222233333333211',
 '..11122332211',
 '.....1211',
 '.....1'],
 flash:['....3','....3','..3.4..3','...3433','333444333','..3343','.3..4.3','....3','....3']
}).map(([name,rows])=>{
 const runs=[[],[],[],[]];
 rows.forEach((row,y)=>{for(const m of row.matchAll(/([1-4])*/g))runs[+m[1]-1].push([m.index-rows.reduce((n,r)=>Math.max(n,r.length),0),y-Math.floor(rows.length/2),m[0].length])});
 return [name,runs];
}));
function strikeTile(g,key,size,shadow,mid,light,white='#fff'){
 const palette=[shadow,mid,light,white];
 strikeTiles[key].forEach((runs,i)=>{
  if(!runs.length)return;
  g.fillStyle=palette[i];
  for(const [u,v,w] of runs)g.fillRect(u*size,(v-.5)*size,w*size,size+.06);
 });
}
function muzzleFlash(g,origin,angle,age,kind){
 if(age<0||age>=.115||lessMotion.matches)return;
 const energy=kind==='blaster',t=age/.115;
 const color=energy?'#4be4ff':kind==='shell'?'#ff8f30':'#ffc755';
 g.save();g.translate(origin.x,origin.y);g.rotate(angle);
 g.globalCompositeOperation='lighter';
 const radius=energy?23:17;
 const light=g.createRadialGradient(0,0,0,0,0,radius);
 light.addColorStop(0,'#ffffff');light.addColorStop(.26,color+'aa');light.addColorStop(1,color+'00');
 g.fillStyle=light;g.globalAlpha=(1-t)*.9;g.fillRect(-radius,-radius,2*radius,2*radius);
 const length=(energy?26:21)*(1-t*.65);
 g.fillStyle=color;g.beginPath();g.moveTo(-1,0);
 g.lineTo(7,-6);g.lineTo(5,-2);g.lineTo(length,0);g.lineTo(5,2);g.lineTo(8,6);g.closePath();g.fill();
 g.fillStyle='#fff';g.beginPath();g.ellipse(5,0,7,1.8,0,0,Math.PI*2);g.fill();
 g.restore();
}
function paintStrike(g,e,time,project=hex){
 if(time<e.t)return;const k=Math.min(1,Math.max(0,(time-e.t)/(e.end-e.t))), P=e.path.map((n,i)=>{const p=e.targets?(i?actorPoint(e.targets[i-1],time):e.origin):project(n);const unit=i?e.targets?.[i-1]:e.source;const high=e.weapon==='optic'&&!i;const height=unit?actorSize(unit.id,unit.star,unit.grade).visible:44;return {x:p.x,y:p.y-(inAir.get(unit)?.lift||0)-height*(high?.88:.56)}}), a=P[0], b=P[1];
 const outlet=typeof sockets44==='undefined'?null:sockets44.get(e.source);
 const gun=shotActors84.has(e.source?.id??e.actorId)&&['blaster','bullet','shell','volley'].includes(e.weapon);
 // Cada tiro mantém a posição de saída, inclusive se o próximo já estiver armado.
 if(outlet&&outlet.at===e.t&&
    (gun||['optic','repulsor','starkMissile','arrow','boxing','cable','web','blaster'].includes(e.weapon))){
  const inv=g.getTransform().inverse();
  const pt={x:inv.a*outlet.x+inv.c*outlet.y+inv.e,y:inv.b*outlet.x+inv.d*outlet.y+inv.f};
  if(!e.point44||e.weapon==='web'||e.weapon==='optic')e.point44=pt;
 }
 if(e.point44){a.x=e.point44.x;a.y=e.point44.y}
 else if(!e.ability&&['bullet','blaster','arrow','shell','spear','baton'].includes(e.weapon)){
  const d=Math.hypot(b.x-a.x,b.y-a.y)||1;
  const extension=Math.min(d*.38,e.weapon==='arrow'?32:e.weapon==='shell'?27:18);
  a.x+=(b.x-a.x)*extension/d;a.y+=(b.y-a.y)*extension/d;
 }
 const grenade=gun&&e.source?.id===97&&e.ability;
 if(grenade)Object.assign(b,project(e.path[1]));
 const arc=grenade?Math.min(85,Math.hypot(b.x-a.x,b.y-a.y)*.4):0;
 const x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k-4*arc*k*(1-k),ang=Math.atan2(b.y-a.y-4*arc*(1-2*k),b.x-a.x);
 if(gun&&!(e.source?.id===17&&time<e.source.rapidUntil))muzzleFlash(g,a,ang,time-e.t,e.weapon);
 function line(pts,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}
 function ring(x,y,rx,ry,c,w=2){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);g.stroke()}
 function disc(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 const ab=[[a.x,a.y],[b.x,b.y]], kind=e.weapon;g.save();g.lineCap='round';g.lineJoin='round';
 const pulse=Math.sin(Math.PI*k),span=Math.hypot(b.x-a.x,b.y-a.y);
 const id=e.source?.id??e.actorId;
 const tint=({5:'#c09bff',6:'#fe426c',13:'#b4edff',14:'#ffc1e0',16:'#89eaff',21:'#93f7b9',29:'#fee36f',44:'#ffe881',45:'#ffb435',52:'#a48aff',63:'#ec596d',67:'#bceaff',71:'#f87e53',75:'#a5e9ff',78:'#ffdb7b',80:'#ffbd45',82:'#ffd673',85:'#87dcff',86:'#ffe774',87:'#fff7cc',88:'#6caaff',90:'#bcff50',93:'#f6a6fc',94:'#daf3ff'})[id]||e.color;
 if(id===16&&e.ability){
  splitPulse(g,P,k);g.restore();return;
 }
 if(outlet&&outlet.at===e.t&&(!e.ability&&(kind==='brawl'||jabRig[id])||e.ability&&(id===15||id===12))){
  const inv=g.getTransform().inverse();
  if(!e.strike84)e.strike84={x:inv.a*outlet.x+inv.c*outlet.y+inv.e,y:inv.b*outlet.x+inv.d*outlet.y+inv.f};
  drawContact84(g,e.strike84,k,ang,id===15);g.restore();return;
 }
 if(id===19&&kind==='blades'){
  g.translate(b.x,b.y);g.rotate(ang);g.scale(1,(e.slashSide??e.source?.swingSide)?-1:1);
  for(let j=0;j<2;j++){
   const t=(k-j*.29)/.71;
   if(t<0||t>1)continue;
   g.save();g.scale(1,j?-1:1);g.globalAlpha*=1-t*t;
   const end=-12+32*easeLimb(t*2.5);
   g.beginPath();g.moveTo(-16,-18+24*t);g.quadraticCurveTo(6,-9,11,end);
   g.quadraticCurveTo(2,-5,-16,-18+24*t);g.fillStyle='#f4ffff';g.fill();
   g.strokeStyle='#b8e6ff';g.lineWidth=1.4*(1-t);g.stroke();g.restore();
  }
  g.restore();return;
 }
 if(id===9&&kind==='claws'){
  drawClawImpact(g,e,k,b,ang);g.restore();return;
 }
 if(['blade','blades','claws'].includes(kind)){
  g.save();g.translate(b.x,b.y);g.rotate(ang);
  const r=kind==='claws'?18:26,flip=e.ability?-1:1;
  g.scale(1,flip);g.globalCompositeOperation='lighter';
  const from=-1.45+k*1.55,until=.18+1.18*k;
  for(let j=0;j<(kind==='claws'?3:kind==='blades'?2:1);j++){
   g.save();g.translate(-16,j*5-3);
   for(let i=0;i<12;i++){
    g.beginPath();g.arc(0,0,r+j*1.7,from+(until-from)*i/12,from+(until-from)*(i+1)/12+.02);
    g.globalAlpha=(1-k)*(i+1)/13;g.strokeStyle=i>8?'#fffde6':id===18?'#8affc9':'#ace1ff';g.lineWidth=(i+1)*.28;g.stroke()
   }
   g.restore()
  }
  g.restore()
 }
 if(!e.ability){
  // A brief trail from the point of release, aligned to the current target.
  if(['blaster','bullet','shell','arrow','flame','hex','psi','bubble','nova','spear','crescent','baton'].includes(kind)){
   const col=kind==='shell'?'#ffb332':kind==='arrow'?'#bb98ff':kind==='bullet'?'#fff3a8':kind==='blaster'?'#53ddff':tint;
   g.save();g.translate(a.x,a.y);g.rotate(ang);
   const head=span*k,tail=Math.max(0,head-Math.min(55,span*.36));
   const trailPoint=q=>{
    const lift=kind==='arrow'?4*(q/(span||1))*(1-q/(span||1))*Math.min(12,span*.055):0;
    return [q-lift*Math.sin(ang),-lift*Math.cos(ang)];
   };
   for(const [w,alpha] of [[6,.16],[2,.55]]){
    g.globalAlpha=alpha;line([trailPoint(tail),trailPoint(head)],col,w);
   }
   if(!gun&&k<.32){
    g.globalAlpha=1-k/.32;disc(8,0,6,col);disc(9,0,3,'#fff8e4');
    for(const side of [-1,1])line([[8,0],[20,side*5]],col,1.3);
   }
   g.restore();
  }
  if(contactKinds.has(kind)){
   g.save();g.translate(b.x,b.y);g.rotate(ang);g.globalAlpha=(1-k)**2;
   for(let j=0;j<7;j++){
    const dir=j*2*Math.PI/7+.18,len=(j%2?13:22)*(1+k*.8);
    g.rotate(dir);g.beginPath();g.moveTo(3,-2);g.lineTo(len,0);g.lineTo(3,2);
    g.fillStyle=j%2?'#ffe08a':'#fff7db';g.fill();g.rotate(-dir);
   }
   disc(0,0,6*(1-k),'#fff');
   g.globalAlpha=1-k;
   for(let j=0;j<8;j++){
    g.rotate(Math.PI/4);
    g.fillStyle=j%2?'#ff9f33':'#fffbd3';
    g.fillRect(6+(17+j%3*6)*k,-1,2+4*(1-k),2.5);
   }
   g.restore();
  }
 }
 if(kind==='palm'){
  const size=actorSize(98,e.source.star,e.source.grade);
  const sx=e.origin?e.origin.x+(e.source.face?-1:1)*size.side*.285:a.x+20,sy=e.origin?e.origin.y-size.side*.68:a.y-7;
  g.globalAlpha=Math.min(1,(1-k)*3);g.shadowColor='#ff9c34';g.shadowBlur=6;
  line([[sx,sy],[b.x,b.y]],'#ef6f36',5);line([[sx,sy],[b.x,b.y]],'#fff7b8',2);
  disc(sx,sy,3+2*pulse,'#fff6ab');ring(b.x,b.y,4+9*k,4+9*k,'#ffbe69');
 }else if(kind==='arrow'||kind==='cable'){
  const accent=id===48?'#56ddff':'#dc83ff';
  const rise=Math.min(12,span*.055),lift=4*k*(1-k)*rise;
  const slope=Math.atan2(b.y-a.y-4*(1-2*k)*rise,b.x-a.x);
  if(kind==='cable')line([[a.x,a.y],[x,y-lift]],'#cfd6e3',1.25);
  g.translate(x,y-lift);g.rotate(slope);
  const scale=Math.min(1.16,.7+span/600);g.scale(scale,scale);
  strikeTile(g,'arrow',1.45,'#110e22',id===48?'#2564aa':'#8b3abe',accent,'#fef7eb');
  if(k>.6){
   g.globalAlpha=Math.sin((k-.6)*Math.PI*2.5);
   g.translate(0,-1);strikeTile(g,'flash',1,null,null,accent);
  }
 }else if(kind==='staff'){
  g.translate(b.x,b.y);g.rotate(ang);g.globalAlpha=1-k;
  for(const side of e.ability?[-1,1]:[1]){
   g.save();g.scale(1,side);g.lineWidth=3;g.strokeStyle='#ffe49f';
   g.beginPath();g.arc(-23,0,24+5*k,-1.05,.3+k*.9);g.stroke();g.restore();
  }
 }else if(kind==='hammerHit'){
  g.translate(b.x,b.y);g.rotate(ang);g.globalAlpha=1-k;
  g.strokeStyle=id===4?'#a4e8ff':'#ffe88a';g.lineWidth=3;
  g.beginPath();g.arc(-20,0,23,-1.85,.7);g.stroke();
  for(let j=-1;j<=1;j++)line([[0,0],[8,9*j-2],[12,5*j],[24,15*j+4]],'#f0ffff',1.7);
 }else if(kind==='guard'||kind==='heal'||kind==='time'||kind==='mark'||kind==='fracture'){
  const c=kind==='heal'?'#79ffc6':kind==='time'?'#5affb4':kind==='guard'?'#84d7ff':tint;
  g.globalAlpha=pulse;ring(b.x,b.y,16+12*k,20+16*k,c,2);
  for(let i=0;i<5;i++){const r=i*1.257+3*k;disc(b.x+22*Math.cos(r),b.y+29*Math.sin(r),2,c)}
 }else if(kind==='airdrop'){
  const py=b.y-(1-k)*125;
  ring(b.x,b.y+18,26-15*k,11-6*k,'#ff954b');
  for(let i=-1;i<=1;i++)line([[b.x+i*12,py-25],[b.x+i*6,py]],i?'#ff8429':'#fff0ab',i?3:5);
 }else if(kind==='boxing'||kind==='spear'||kind==='crescent'){
  g.translate(x,y);g.rotate(ang);
  if(kind==='crescent'){g.rotate(k*10);g.beginPath();g.arc(0,0,9,-2,2);g.strokeStyle='#fff7ce';g.lineWidth=3;g.stroke()}
  else{
   line([[-18,0],[1,0]],kind==='spear'?'#eac979':'#ccd7e5',2);
   if(kind==='boxing'){disc(3,0,6,'#e34f64');disc(2,4,3,'#ff867d')}
   else line([[-5,-3],[4,0],[-5,3]],'#f8faff',2.5);
  }
 }else if(kind==='sonic'||kind==='wave'||kind==='seismic'||kind==='vortex'){
  const c=kind==='seismic'?'#f2c495':'#a2eaff';
  if(kind==='vortex'){
   for(let i=0;i<6;i++)ring(x+Math.sin(10*k+i)*4,y+17-8*i,8+3*i,3+i*.6,i%2?c:'#fff',1.6);
  }else{
   g.translate(a.x,a.y);g.rotate(ang);
   for(let i=0;i<3;i++){const d=k*span-i*10;if(d<0)continue;const r=5+16*k;
    g.beginPath();g.arc(d-r,0,r,-1.2,1.2);g.strokeStyle=c;g.lineWidth=3-i*.7;g.stroke()}
  }
 }else if(kind==='phase'||kind==='smoke'||kind==='portal'||kind==='speed'){
  g.globalAlpha=1-k;
  const c=kind==='portal'?'#ffb4ff':kind==='smoke'?'#bb78f9':tint;
  for(let i=-1;i<=1;i++)line([[a.x,a.y+i*6],[b.x,b.y+i*2]],c,2);
  ring(b.x,b.y,6+18*k,9+24*k,c);
 }else if(kind==='drain'||kind==='chainFire'||kind==='stretch'){
  const c=kind==='drain'?'#abff9a':kind==='chainFire'?'#ff8422':id===56?'#ec8666':'#4385d5';
  line(ab,c,kind==='stretch'?9:3);
  if(kind==='stretch'){disc(b.x,b.y,8,'#152849');disc(b.x,b.y,6,c)}
  else for(let j=0;j<8;j++){const f=(j/8+k)%1;ring(b.x+(a.x-b.x)*f,b.y+(a.y-b.y)*f,4,2,c,1.5)}
 }else if(kind==='psychic'||kind==='psi'||kind==='hex'||kind==='bubble'||kind==='nova'||kind==='solar'||kind==='ice'||kind==='flame'||kind==='volley'){
  const c=({flame:'#ff7d28',ice:'#8ae7ff',bubble:'#a0ddff',nova:'#ffcd70',psychic:'#eea2ff'})[kind]||tint;
  const radius=(e.ability?9:5)+3*pulse;
  for(let j=1;j<=5;j++){const f=Math.max(0,k-j*.038);g.globalAlpha=.5-j*.07;disc(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,radius*(1-j*.13),c)}
  g.globalAlpha=1;
  if(kind==='flame'||kind==='ice'){
   g.translate(x,y);g.rotate(ang);
   const hot=kind==='flame',scale=radius*.23;
   if(hot)strikeTile(g,'flame',scale,null,'#ed4220','#ffaf2d','#fffbaf');
   else strikeTile(g,'ice',scale,'#193886','#3684ee','#61eaff');
   for(let j=0;j<7;j++){
    const f=(j/7+k*1.8)%1;
    g.fillStyle=j%2?c:'#fff';g.globalAlpha=1-f;
    g.fillRect(-radius*(1.5+f*2.6),(j%2?-1:1)*radius*(.6+f),scale*1.6,scale);
   }
  }else if(kind==='bubble'||kind==='psychic'||kind==='psi'){
   ring(x,y,radius,radius,c,2);ring(x,y,radius+4,(radius+4)*.55,c,1.5);
   const rot=k*6.28;disc(x-radius*.35,y-radius*.35,1.8,'#fff');
   g.translate(x+(radius+4)*Math.cos(rot)+5,y+(radius+4)*.55*Math.sin(rot));
   strikeTile(g,'flash',1,null,null,c);
  }else if(kind==='hex'){
   g.translate(x,y);g.rotate(k*5);for(let j=0;j<3;j++){g.rotate(Math.PI/3);line([[-radius,0],[radius,0]],c,3)}
  }else{disc(x,y,radius,c);disc(x,y,radius*.52,'#fff9cf')}
 }else if(kind==='shield'||kind==='hammer'||kind==='ring'){

  const way=[...P,a],n=Math.min(way.length-2,Math.floor(k*(way.length-1))),f=k*(way.length-1)-n,s=way[n],t=way[n+1],px=s.x+(t.x-s.x)*f,py=s.y+(t.y-s.y)*f-Math.sin(Math.PI*f)*26;
  line([[px-(t.x-s.x)*.05,py+2],[px,py]],'#e9ddaf',2);g.translate(px,py);g.rotate(12*k);
  if(kind==='ring'){ring(0,0,12,8,'#163a35',5);ring(0,0,13,9,'#c8efed',1.7)}else if(kind==='shield'){g.scale(.88,1);for(const [r,c] of [[14,'#2c2028'],[12,'#bb3042'],[9,'#ebe6d9'],[7,'#c52d39'],[4.6,'#2867ae']])disc(0,0,r,c);g.fillStyle='white';g.beginPath();for(let i=0;i<10;i++){const t=i*Math.PI/5-Math.PI/2,r=i%2?1.8:4;g.lineTo(r*Math.cos(t),r*Math.sin(t))}g.fill()}else{g.fillStyle='#9e7152';g.fillRect(-2,-3,4,22);g.fillStyle='#ccd8df';g.fillRect(-10,-9,21,12);g.fillStyle='#798b9d';g.fillRect(-10,0,21,3)}
 }else if(kind==='optic'&&id===8){
  paintVisorRay(g,e,k,project,b);
 }else if(kind==='optic'||kind==='repulsor'){
  const c=kind==='optic'?'#fc263e':id===1?'#6be9ff':tint, oy=kind==='optic'?-2:0,dx=b.x-a.x,dy=b.y-a.y-oy,len=Math.hypot(dx,dy)||1,tip=e.ability&&kind==='optic'?45:0,ax=a.x,ay=a.y+oy,bx=b.x+dx/len*tip,by=b.y+dy/len*tip;
  g.globalAlpha=.52+.4*Math.sin(k*Math.PI);line([[ax,ay],[bx,by]],c,kind==='optic'?10:7);g.globalAlpha=1;line([[ax,ay],[bx,by]],'#fff4d6',2+2*Math.sin(Math.PI*k));disc(ax,ay,3.5,'#fff3a9')
 }else if(kind==='starkMissile'||kind==='starkSiege'){
  const heavy=kind==='starkSiege',arc=heavy?57:21;
  g.translate(x,y-arc*Math.sin(Math.PI*k));g.rotate(Math.atan2(b.y-a.y-arc*Math.PI*Math.cos(k*Math.PI),b.x-a.x));if(heavy)g.scale(1.85,1.85);
  g.scale(1.1,1.1);strikeTile(g,'shell',1.5,'#52162a','#df3823','#ffbb45','#fff3cd');
 }else if(kind==='blaster'||kind==='bullet'||kind==='shell'){
  g.translate(x,y);g.rotate(ang);
  const col=kind==='shell'?'#ff9837':id===61?'#f49bff':kind==='bullet'?'#ffe496':'#7cedff';
  g.globalAlpha=.19;g.fillStyle=col;
  g.fillRect(-21,-5,23,10);g.fillRect(-28,-3,31,6);
  g.globalAlpha=1;
  if(kind==='shell')strikeTile(g,'shell',1.5,'#161932','#fb572c','#ffbd40','#fff7bc');
  else strikeTile(g,'bolt',kind==='bullet'?1.15:1.65,null,null,col);
  for(let j=0;j<6;j++){
   const f=(k*2+j*.35)%1;
   g.globalAlpha=(1-f)*.85;g.fillStyle=j%3?col:'#fff';
   g.fillRect(-10-Math.floor(25*f),(j%2?1:-1)*(3+Math.floor(6*f)),2+j%4,1.6);
  }
 }else if(kind==='baton'){
  g.translate(x,y);g.rotate(k*13);line([[-12,0],[12,0]],'#271627',6);line([[-12,0],[12,0]],'#e86266',3);
  for(const sign of [-1,1])disc(11*sign,0,2,'#fff5ea');
 }else if(contactKinds.has(kind)){
  if(kind==='quake'){ring(b.x,b.y+24,42*k,15*k,'#edb783',3);for(let j=0;j<5;j++)line([[b.x,b.y+20],[b.x+Math.cos(j*1.4)*32*k,b.y+20+Math.sin(j*1.4)*14*k]],'#5b3e32',2)}
  else{g.translate(b.x,b.y);g.rotate(ang*.25+k*.38);if(kind==='impact'||kind==='chi'||kind==='brawl'||kind==='vibranium'){for(let j=0;j<8;j++){let a=j*Math.PI/4;line([[Math.cos(a)*6,Math.sin(a)*6],[Math.cos(a)*24*k,Math.sin(a)*24*k]],kind==='chi'||kind==='vibranium'?tint:'#fff5ca',3)}}else{
    g.rotate(ang*.75);g.globalAlpha=1-k*k;
    const count=kind==='claws'?(id===62?2:3):kind==='blades'?2:1;
    for(let j=0;j<count;j++){const off=(j-(count-1)/2)*5;g.beginPath();g.moveTo(-20,off+12);g.quadraticCurveTo(0,off+1,14+9*k,off-12-8*k);g.strokeStyle=id===5?tint:'#e9f8ff';g.lineWidth=3-k;g.stroke()}
   }}
 }else if(kind==='web'){
  g.globalAlpha=Math.min(1,(1-k)*5);
  const r=(e.ability?25:16)*Math.min(1,k*3+.2);
  g.translate(b.x,b.y);g.rotate(ang);
  for(const [c,w] of [['#1b2843',3.2],['#f3faff',1.45]]){
   line([[-span,0],[-span*.55,3*pulse],[0,0]],c,w);
   g.beginPath();g.strokeStyle=c;g.lineWidth=w;
   for(let j=0;j<6;j++){
    g.moveTo(0,0);g.lineTo(r+2,0);
    for(const d of [r*.5,r]){g.moveTo(d,0);g.quadraticCurveTo(d*.55,d*.32,d*.5,d*.866)}
    g.rotate(Math.PI/3);
   }
   g.stroke();
  }
 }else if(kind==='tendril'||kind==='magnet'){
  const col=kind==='magnet'?'#db79dd':'#ac5265';for(let j=-1;j<2;j++){const dx=b.x-a.x,dy=b.y-a.y;g.strokeStyle=col;g.lineWidth=kind==='tendril'?3:1.4;g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(a.x+dx*.5+j*9,a.y+dy*.5+Math.sin(k*Math.PI)*j*23,b.x,b.y);g.stroke()}ring(b.x,b.y,13*k,7*k,col)
 }else if(kind==='lightning'||kind==='spark'||kind==='roots'){
  const pts=[ab[0]];for(let j=1;j<9;j++){let t=j/9;pts.push([a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t+Math.sin(j*3+Math.floor(k*10))*(kind==='roots'?4:9)])}pts.push(ab[1]);line(pts,kind==='roots'?'#795635':kind==='spark'?tint:'#64d6ff',kind==='roots'?7:4);line(pts,kind==='roots'?'#a4c17d':kind==='stretch'?'#abc9d9':'#fff9dd',1.5)
 }else{
  const col=({ice:'#99e1fb',flame:'#ff9634',smoke:'#aa6de0',phase:'#8ccbed',psi:'#eb82bc',hex:'#ff4b8a',bubble:'#88daff'})[kind]||e.color;
  for(let j=0;j<3;j++){const t=k*5+j*2;disc(x+Math.cos(t)*6,y+Math.sin(t)*6,4,col)}ring(b.x,b.y,22*k,18*k,col,2)
 }
 g.restore()
}


// Draw in beam-local coordinates so the glow, spray and falloff rotate together.
// The cast uses the original board cells. A basic shot tracks its moving target.
function paintVisorRay(g,e,k,project,b){
 const preview=!e.targets,cast=e.ability,u=e.source;
 const height=82*(preview?.86:1)*(1+.065*((u?.star||1)-1));
 const foot=preview?project(e.path[0]):e.origin;
 const facing=u?.face?-1:1;
 const ox=e.point44?.x??(foot.x+(preview?-5:0)+facing*height*.14),oy=e.point44?.y??(foot.y-height*.922);
 const aim=cast&&!preview?project(e.path[1]):null;
 const tx=aim?aim.x:b.x,ty=aim?aim.y-46*(1+.065*((e.targets[0]?.star||1)-1)):b.y;
 const dx=tx-ox,dy=ty-oy,hit=Math.hypot(dx,dy)||1;
 let endX=dx,endY=dy,width=0;
 if(cast){
  if(preview){
   endX*=1.08;endY*=1.08;width=hit*opticSlope;
  }else{
   const shape=opticCone(e.path[0],e.path[1]),start=project(e.path[0]);
   // Project the far edge at torso height instead of amplifying visor offset.
   const stretch=shape.reach/shape.len;
   endX=start.x+(aim.x-start.x)*stretch-ox;
   endY=start.y+(aim.y-start.y)*stretch-oy-46;
   width=shape.reach*opticSlope;
  }
 }
 const range=Math.max(1,Math.hypot(endX,endY)),angle=Math.atan2(endY,endX);
 const fade=Math.min(1,(1-k)*(cast?4:3)),pulse=Math.sin(Math.PI*k);
 const spin=typeof lessMotion!=='undefined'&&lessMotion.matches?0:k;
 const beam=(cast?1.85+pulse*.64: .7)*(1+.05*Math.sin(41*spin));
 g.save();g.translate(ox,oy);g.rotate(angle);
 g.globalCompositeOperation='lighter';g.globalAlpha*=fade;
 function bloom(x,y,w,h){
  g.save();g.translate(x,y);g.scale(w,h);
  const grad=g.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,'#fff6d8');grad.addColorStop(.09,'#ff9a62de');
  grad.addColorStop(.24,'#ff2a1e90');grad.addColorStop(.57,'#ff051a32');grad.addColorStop(1,'#fa002000');
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
 }
 if(cast){
  // A single translucent volume with elliptical falloff, clipped to the hit cone.
  g.save();g.beginPath();g.moveTo(0,0);g.lineTo(range,width);g.lineTo(range,-width);g.closePath();g.clip();
  g.save();g.scale(range,Math.max(1,width));
  const wash=g.createRadialGradient(.39,0,0,.39,0,1.15);
  wash.addColorStop(0,'#ff391370');wash.addColorStop(.36,'#ff0c254c');
  wash.addColorStop(.67,'#ff002226');wash.addColorStop(1,'#ff003000');
  g.fillStyle=wash;g.fillRect(0,-1,1,2);g.restore();
  const rim=g.createLinearGradient(0,0,range,0);
  rim.addColorStop(0,'#ff170900');rim.addColorStop(.28,'#ff633e85');
  rim.addColorStop(.78,'#ff331e52');rim.addColorStop(1,'#ff191000');
  g.strokeStyle=rim;g.lineWidth=2;
  g.beginPath();g.moveTo(range,width);g.lineTo(0,0);g.lineTo(range,-width);g.stroke();
  // Deterministic embers, with independent velocities and short trails.
  for(let j=0;j<22;j++){
   const f=(j*.618+spin*(1.25+j%5*.23))%1,slope=Math.sin(j*71.36)*.88;
   const d=f*range,h=f*width*slope,tail=Math.min(d,3+(j%6)*1.9);
   g.globalAlpha=fade*Math.sin(f*Math.PI)*(.35+.1*(j%4));
   g.strokeStyle=j%3?'#ff4a1b':'#ffbb75';g.lineWidth=.65+(j%3)*.33;
   g.beginPath();g.moveTo(d-tail,h-tail*slope*width/range);g.lineTo(d,h);g.stroke();
  }
  g.restore();
 }
 // Focused white-hot core. Keep the underlying actors visible across the fan.
 const radius=beam*7,light=g.createLinearGradient(0,-radius,0,radius);
 for(const [t,c] of [[0,'#ff001400'],[.29,'#ff00193b'],[.42,'#ff1416b5'],[.47,'#ff8252'],[.5,'#fffde0']]){
  light.addColorStop(t,c);if(t!==.5)light.addColorStop(1-t,c);
 }
 g.fillStyle=light;g.fillRect(0,-radius,range,radius*2);
 if(!cast){
  g.strokeStyle='#ffd7bead';g.lineWidth=1;
  g.beginPath();g.moveTo(0,0);g.lineTo(range,0);g.stroke();
 }
 const ix=dx*Math.cos(angle)+dy*Math.sin(angle),iy=dy*Math.cos(angle)-dx*Math.sin(angle);
 bloom(ix,iy,cast?20:8,cast?14:6);
 bloom(0,0,cast?21:11,cast?13:6);
 if(cast){
  bloom(0,0,3,21);
  for(let n=0;n<9;n++){
   const a=n*2.4,life=(spin*2+n*.31)%1,d=3+life*(12+n%4*3);
   g.globalAlpha=fade*(1-life);g.strokeStyle=n%2?'#ff7843':'#fff1b0';g.lineWidth=1.3;
   g.beginPath();g.moveTo(ix+Math.cos(a)*d,iy+Math.sin(a)*d);
   g.lineTo(ix+Math.cos(a)*(d+4),iy+Math.sin(a)*(d+4));g.stroke();
  }
 }
 g.restore();
}

const shieldColors={
 neutral:[191,202,216],groot:[91,244,117],cageGuard:[255,202,68],starkArmor:[93,207,255],
 protect:[126,213,255],Shuri:[187,135,255],Wong:[255,187,77],CaptainMarvel:[255,183,63],
 Thena:[255,214,112],BetaRayBill:[148,209,255],Cannonball:[255,150,72],Patriot:[121,171,255]
};
function shieldColor(u){
 if(barkTotal(u)>0)return shieldColors.groot;
 if(u.cageShield>0&&u.cageUntil>elapsed)return shieldColors.cageGuard;
 if(u.starkShield>0&&u.starkUntil>elapsed)return shieldColors.starkArmor;
 if(u.shield>0)return shieldColors[u.shieldSkill]||shieldColors.neutral;
 if(u.vibranium?.until>elapsed)return [193,126,255];
 if(u.ward)return shieldColors.Wong;
 return u.spellGuard?shieldColors.neutral:null;
}
const domeStates=new WeakMap();
function shieldFrame(u,h){
 const tint=shieldColor(u),still=lessMotion.matches;
 let state=domeStates.get(u);
 if(!tint){
  if(!state)return;
  state.end??=elapsed;
  if(still||elapsed-state.end>=.16){domeStates.delete(u);return}
 }else{
  if(!state||state.end!=null){
   state={start:elapsed,total:0};
   domeStates.set(u,state);
  }
  const total=shieldTotal(u);
  if(total<state.total)state.flash=elapsed;
  state.total=total;
  state.tint=tint;
 }
 const opening=still?1:Math.min(1,(elapsed-state.start)/.18);
 const closing=state.end==null?0:(elapsed-state.end)/.16;
 const pulse=still?0:Math.max(0,1-(elapsed-(state.flash??-1))/.16);
 const r=h*.585*(1-.16*(1-opening)**2+.1*closing+.035*pulse);
 return {r,y:-h*.49,t:still?0:elapsed+u.id*.19,tint:state.tint,alpha:(.48+.52*opening)*(1-closing)};
}

/* Two independent passes keep the illuminated rear lip behind the unit.
   Cache the static glass by tint. Only the tiny glints move per frame. */
const domeLayers73=new Map();
function makeDome73(tint){
 const rgb=tint.map(n=>Math.max(0,Math.min(255,Math.round(n))));
 const key=rgb.join(',');
 if(domeLayers73.has(key))return domeLayers73.get(key);
 const color=(a,white=0)=>'rgba('+rgb.map(n=>Math.round(n+(255-n)*white)).join(',')+','+a+')';
 const layers=[false,true].map(front=>{
  const c=document.createElement('canvas');c.width=c.height=232;
  const p=c.getContext('2d');
  p.translate(116,116);p.lineCap='round';
  function glow(x,y,rx,ry,a){
   p.save();p.translate(x,y);p.scale(rx,ry);
   const grad=p.createRadialGradient(0,0,0,0,0,1);
   grad.addColorStop(0,color(a,.72));grad.addColorStop(.25,color(a*.69,.22));
   grad.addColorStop(.62,color(a*.24));grad.addColorStop(1,color(0));
   p.fillStyle=grad;p.fillRect(-1,-1,2,2);p.restore();
  }
  function glass(stops){
   const grad=p.createRadialGradient(0,0,0,0,0,113);
   for(const [r,a,w] of stops)grad.addColorStop(r/113,color(a,w));
   p.fillStyle=grad;p.fillRect(-113,-113,226,226);
  }
  // Taper both ends of each reflection, avoiding concentric outline rings.
  function arc(radius,angle,length,width,a,white){
   p.save();p.rotate(angle);
   const spread=radius*Math.sin(length/2);
   const shade=p.createLinearGradient(0,-spread,0,spread);
   shade.addColorStop(0,color(0,white));shade.addColorStop(.5,color(a,white));shade.addColorStop(1,color(0,white));
   p.beginPath();p.arc(0,0,radius,-length/2,length/2);
   p.strokeStyle=shade;p.lineWidth=width;p.stroke();p.restore();
  }
  if(!front){
   glow(0,91,86,22,.48);
   glass([[0,.026],[55,.039],[77,.081],[91,.19],[97,.41,.1],[99,.74,.34],[101,.34],[105,.12],[113,0]]);
   arc(99,3.86,2.55,2.2,.89,.82);
   arc(99,.47,2.78,2.3,.78,.66);
   arc(98,1.59,1.89,3.5,.88,.5);
   glow(-52,-74,44,30,.21);
   glow(51,71,44,32,.23);
  }else{
   glass([[0,0],[60,0],[78,.017],[89,.058],[96,.14,.18],[98,.3,.23],[100,.07,.85],[102,0]]);
   arc(97,4.6,2.45,1.6,.76,.95);
   arc(91,3.62,1.78,2.5,.55,.56);
   arc(86,4.12,.69,6.5,.64,.93);
   arc(80,4.18,.42,1.8,.8,.88);
   arc(87,4.55,.19,3.4,.55,.84);
   arc(94,.63,1.83,2.1,.84,.94);
   arc(88,.87,.81,4,.38,.81);
   arc(95,2.35,.95,2,.53,.9);
   arc(95,5.83,.68,1.9,.67,.89);
   glow(0,95,53,13,.53);
   arc(99,1.57,.85,1.9,.84,.93);
  }
  return c;
 });
 if(domeLayers73.size>=16)domeLayers73.delete(domeLayers73.keys().next().value);
 domeLayers73.set(key,layers);
 return layers;
}
function drawShieldDome(g,x,y,r,t,tint,front,opacity){
 if(!(r>0&&opacity>0))return;
 const c=makeDome73(tint)[front?1:0],sz=r*1.16;
 g.save();g.globalAlpha*=Math.min(1,opacity);
 g.imageSmoothingEnabled=true;
 g.drawImage(c,x-sz,y-sz,sz*2,sz*2);
 if(front){
  const age=typeof lessMotion!=='undefined'&&lessMotion.matches?0:t;
  const alpha=g.globalAlpha;
  g.fillStyle='#f6feff';
  for(let j=0;j<3;j++){
   const phase=age*(1.72+.34*j)+j*4.3;
   const shine=Math.pow(.5+.5*Math.cos(phase),3);
   if(shine<.03)continue;
   const angle=(j===0?3.96:j===1?.54:5.44)+.085*Math.sin(phase);
   const px=x+r*.973*Math.cos(angle),py=y+r*.973*Math.sin(angle);
   const s=(j? .081:.115)*r*(.55+.45*shine),w=s*.15;
   g.globalAlpha=alpha*shine*.94;
   g.beginPath();g.moveTo(px,py-s);g.lineTo(px+w,py-w);g.lineTo(px+s*.79,py);
   g.lineTo(px+w,py+w);g.lineTo(px,py+s);g.lineTo(px-w,py+w);
   g.lineTo(px-s*.79,py);g.lineTo(px-w,py-w);g.closePath();g.fill();
  }
 }
 g.restore();
}

