// Each attack originates on the actor and follows the geometry of the actual target.
const strikeTypes=['shield','repulsor','quake','spark','hammer','claws','hex','arrow','optic','claws','impact','phase','smoke','lightning','psi','claws','blaster','shell','blade','blades','roots','psi','stretch','bubble','flame','quake','baton','impact','impact','chi','bullet','baton','psi','bullet'];
function actorPoint(unit,time){
 const to=hex(unit.pos),from=hex(unit.from??unit.pos),blend=Math.min(1,Math.max(0,(time-(unit.moveAt??-2))/.32));
 return {x:from.x+(to.x-from.x)*blend,y:from.y+(to.y-from.y)*blend};
}
function attackEffect(u,target,ability=false,chain=[],impact=null){
 const kind=ability&&u.id===14?(isPhoenix(u)?"flame":"bubble"):strikeTypes[u.id],duration=({shield:.56,hammer:.6,optic:.42,lightning:.38,roots:.44})[kind]??.31;
 const release=kind==='shield'?.24:.11,launch=elapsed+release;
 if(kind==='shield'){u.end=elapsed+.96;u.motionStart=elapsed;u.cd=.98}
 const targets=[target,...chain],returning=['shield','hammer'].includes(kind);
 const instant=['optic','repulsor','lightning','spark','roots','stretch','claws','blade','blades','impact','chi','quake'].includes(kind);
 const events=impact?targets.map((v,i)=>({at:launch+(returning?duration*(i+1)/(targets.length+1):instant?0:duration),apply:()=>{if(v.hp>0)impact(v)}})):[];
 const origin=actorPoint(u,elapsed);
 effects.push({kind:'strike',weapon:kind,path:[u.pos,...targets.map(v=>v.pos)],origin,targets,events,ability,t:launch,end:launch+duration,color:roster[u.id].b});
}
function paintStrike(g,e,time,project=hex){
 if(time<e.t)return;const k=Math.min(1,Math.max(0,(time-e.t)/(e.end-e.t))), P=e.path.map((n,i)=>{const p=e.targets?(i?actorPoint(e.targets[i-1],time):e.origin):project(n);return {x:p.x,y:p.y-29}}), a=P[0], b=P[1];
 const x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k,ang=Math.atan2(b.y-a.y,b.x-a.x);
 function line(pts,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}
 function ring(x,y,rx,ry,c,w=2){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);g.stroke()}
 function disc(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 const ab=[[a.x,a.y],[b.x,b.y]], kind=e.weapon;g.save();g.lineCap='round';g.lineJoin='round';
 if(kind==='shield'||kind==='hammer'){
  const way=[...P,a],n=Math.min(way.length-2,Math.floor(k*(way.length-1))),f=k*(way.length-1)-n,s=way[n],t=way[n+1],px=s.x+(t.x-s.x)*f,py=s.y+(t.y-s.y)*f-Math.sin(Math.PI*f)*26;
  line([[px-(t.x-s.x)*.05,py+2],[px,py]],'#e9ddaf',2);g.translate(px,py);g.rotate(12*k);
  if(kind==='shield'){g.scale(.88,1);for(const [r,c] of [[14,'#2c2028'],[12,'#bb3042'],[9,'#ebe6d9'],[7,'#c52d39'],[4.6,'#2867ae']])disc(0,0,r,c);g.fillStyle='white';g.beginPath();for(let i=0;i<10;i++){const t=i*Math.PI/5-Math.PI/2,r=i%2?1.8:4;g.lineTo(r*Math.cos(t),r*Math.sin(t))}g.fill()}else{g.fillStyle='#9e7152';g.fillRect(-2,-3,4,22);g.fillStyle='#ccd8df';g.fillRect(-10,-9,21,12);g.fillStyle='#798b9d';g.fillRect(-10,0,21,3)}
 }else if(kind==='optic'||kind==='repulsor'){
  const c=kind==='optic'?'#fc263e':'#6be9ff', oy=kind==='optic'?-14:0,dx=b.x-a.x,dy=b.y-a.y-oy,len=Math.hypot(dx,dy)||1,tip=e.ability?45:0,ax=a.x,ay=a.y+oy,bx=b.x+dx/len*tip,by=b.y+dy/len*tip;
  g.globalAlpha=.52+.4*Math.sin(k*Math.PI);line([[ax,ay],[bx,by]],c,kind==='optic'?10:7);g.globalAlpha=1;line([[ax,ay],[bx,by]],'#fff4d6',2+2*Math.sin(Math.PI*k));disc(ax,ay,3.5,'#fff3a9')
 }else if(kind==='arrow'||kind==='bullet'||kind==='blaster'||kind==='shell'||kind==='baton'){
  g.translate(x,y-Math.sin(Math.PI*k)*(kind==='shell'?12:0));g.rotate(kind==='baton'?k*13:ang);line([[-15,0],[3,0]],kind==='arrow'?'#eed2a2':kind==='shell'?'#fda942':kind==='baton'?'#d85966':'#77ddff',kind==='shell'?6:3);
  if(kind==='arrow')line([[-2,-3],[5,0],[-2,3]],'#d8e2ec',2);if(kind==='shell'&&k>.68)ring(0,0,(k-.68)*62,(k-.68)*48,'#ffdf84',4)
 }else if(['claws','blade','blades','impact','chi','quake'].includes(kind)){
  if(kind==='quake'){ring(b.x,b.y+24,42*k,15*k,'#edb783',3);for(let j=0;j<5;j++)line([[b.x,b.y+20],[b.x+Math.cos(j*1.4)*32*k,b.y+20+Math.sin(j*1.4)*14*k]],'#5b3e32',2)}
  else{g.translate(b.x,b.y);g.rotate(ang*.25+k*.38);if(kind==='impact'||kind==='chi'){for(let j=0;j<8;j++){let a=j*Math.PI/4;line([[Math.cos(a)*6,Math.sin(a)*6],[Math.cos(a)*24*k,Math.sin(a)*24*k]],kind==='chi'?'#ffe34b':'#fff5ca',3)}}else for(let j=0;j<(kind==='claws'?3:2);j++){const off=j*5;line([[-17+off,13],[off,-2],[15+off,-19*k]],'#f4fbff',2.5)}}
 }else if(kind==='lightning'||kind==='spark'||kind==='roots'||kind==='stretch'){
  const pts=[ab[0]];for(let j=1;j<9;j++){let t=j/9;pts.push([a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t+Math.sin(j*3+Math.floor(k*10))*((kind==='stretch')?5:9)])}pts.push(ab[1]);line(pts,kind==='roots'?'#795635':kind==='stretch'?'#377bb7':'#64d6ff',kind==='roots'||kind==='stretch'?7:4);line(pts,kind==='roots'?'#a4c17d':kind==='stretch'?'#abc9d9':'#fff9dd',1.5)
 }else{
  const col=({flame:'#ff9634',smoke:'#aa6de0',phase:'#8ccbed',psi:'#eb82bc',hex:'#ff4b8a',bubble:'#88daff'})[kind]||e.color;
  for(let j=0;j<3;j++){const t=k*5+j*2;disc(x+Math.cos(t)*6,y+Math.sin(t)*6,4,col)}ring(b.x,b.y,22*k,18*k,col,2)
 }
 g.restore()
}
