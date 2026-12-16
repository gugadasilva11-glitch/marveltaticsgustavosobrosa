'use strict';
// Pivôs na escala original da folha, 144 × 144. O tabuleiro já espelha o ator.
function drawHeroPose(g,u,anim,f,size,time,aim=0){
 const flight=inAir.get(u);
 if(flight)return airborne(g,u,anim,f,size,time,aim,flight);
 if(anim==='run'){
  if(lessMotion.matches)return drawCombatPose(g,u,'idle',0,size,time,aim);
  if(strideRig[u.id]||u.id===1&&u.star===3)return runningPose(g,u,size,time);
  if([17,67,71,84,93].includes(u.id))return specialTravel(g,u,f,size,time);
 }
 if(u.id===16&&anim==='cast')return jetCast(g,u,size,time-u.motionStart,aim);
 if(u.id===17&&(anim==='cast'||anim==='attack'))return drawRocketPose(g,u,size,time,aim,anim==='cast');
 if((u.id!==8&&u.id!==9)||anim==='run')return drawCombatPose(g,u,anim,f,size,time,aim);
 const active=anim==='attack'||anim==='cast',cast=anim==='cast';
 const image=sprite(u.id,'idle',active?0:f,u.star);
 const elapsedPose=time-u.motionStart,release=(u.releaseAt??(u.motionStart+.17))-u.motionStart;
 const age=elapsedPose-release,tail=Math.max(.12,u.end-u.motionStart-release);
 g.save();
 g.imageSmoothingEnabled=true;
 g.translate(-size.side/2,-size.foot);g.scale(size.side/144,size.side/144);
 if(u.star>1&&!lessMotion.matches){g.shadowColor=u.star===3?'#ffcc54':'#d4efff';g.shadowBlur=u.star===3?5:2}
 if(!active)g.drawImage(image,0,0,144,144);
 else if(u.id===8){
  const raise=easeLimb(elapsedPose/Math.max(.01,release));
  const hold=cast?.55:.19;
  const touch=lessMotion.matches?1:raise*(1-easeLimb((age-hold)/Math.max(.07,tail-hold)));
  drawVisorPose(g,u,image,touch,age,hold);
 }else drawWolverinePose(g,u,image,age,release,tail,aim,cast);
 g.restore();
}
function easeLimb(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
const suitBlue=['#07142b','#254477','#87b3db','#162a4d'],gloveGold=['#532f13','#bc7729','#fff399','#8e4d1c'];
const leather=['#101828','#25436a','#99c6e6','#172a43'],skinTone=['#492e2c','#a96d52','#f9d9b7','#79453a'];
function armorSegment(g,x,y,tx,ty,r,colors){
 const l=Math.hypot(tx-x,ty-y);
 g.save();g.translate(x,y);g.rotate(Math.atan2(ty-y,tx-x));
 const shade=g.createLinearGradient(0,-r,0,r);
 for(const [i,p] of [0,.21,.53,1].entries())shade.addColorStop(p,colors[[1,2,1,3][i]]);
 g.beginPath();g.moveTo(-1,-r*.8);g.bezierCurveTo(l*.32,-r*1.28,l*.65,-r,l,-r*.63);
 g.quadraticCurveTo(l+r*.96,0,l,r*.63);g.bezierCurveTo(l*.68,r*.85,l*.43,r*1.22,0,r*.8);
 g.quadraticCurveTo(-r*1.37,0,-1,-r*.8);g.fillStyle=shade;g.fill();g.lineWidth=.8;g.strokeStyle=colors[0];g.stroke();
 g.restore();
}
function drawVisorPose(g,u,image,q,age,hold){
 // Braço do lado da câmera. Os dedos encostam na lateral, a lente fica descoberta.
 maskedPose44(g,image,[0,26,60,26,60,39,57,44,55,53,55,73,0,74]);
 g.shadowBlur=0;
 const ex=47+9*q-6*Math.sin(q*Math.PI),ey=53-7*q;
 const wx=46+26*q,wy=64-31*q-10*Math.sin(q*Math.PI);
 armorSegment(g,62,37,ex,ey,5.9,suitBlue);
 armorSegment(g,ex,ey,ex+.76*(wx-ex),ey+.76*(wy-ey),5,suitBlue);
 armorSegment(g,ex+.66*(wx-ex),ey+.66*(wy-ey),wx,wy,4.35,gloveGold);
 g.save();g.translate(wx,wy);g.rotate(1.62-2.35*q);
 armorSegment(g,-.7,0,3,0,4,gloveGold);
 for(let i=0;i<4;i++){
  const y=-2.7+i*1.8;
  armorSegment(g,2,y,4+(i<2?4*q:0),y+.6,1.16,gloveGold);
 }
 g.restore();
 socket44(g,u,87.7,27.5);
 if(age<hold&&q>.45){
  const glow=g.createRadialGradient(85,27.5,0,85,27.5,8);
  glow.addColorStop(0,'#fff5af');glow.addColorStop(.4,'#ff312a99');glow.addColorStop(1,'#f00a0000');
  g.globalCompositeOperation='lighter';g.globalAlpha*=q;g.fillStyle=glow;g.fillRect(76,19,18,17);
 }
}
function drawWolverinePose(g,u,image,age,release,tail,aim,cast){
 const sign=cast||u.swingSide?-1:1;
 const wind=easeLimb(1+age/release),snap=easeLimb(1+age/(release*.67));
 const finish=easeLimb(age/(tail*.38)),recover=easeLimb((age-tail*.32)/(tail*.68));
 const q=lessMotion.matches?1:wind*(1-recover);
 const arc=lessMotion.matches?0:sign*((1-snap)*-1.18+finish*.95);
 const drive=q*(.16+.84*snap)*(1-.32*finish);
 const angle=aim*.86+arc;
 // Transfere o peso para a perna dianteira e acompanha o golpe com o ombro.
 g.translate(82,124);g.rotate((cast?.17:.115)*drive);g.translate(-82,-124);
 maskedPose44(g,image,[101,49,144,49,144,116,111,116,107,93,107,84,102,76,100,68,92,61]);
 g.shadowBlur=0;
 const sx=99,sy=56,reach=(cast?37:34)*(1-.22*Math.abs(aim));
 const wx=112+(sx+reach*Math.cos(angle)-112)*q,wy=73+(sy+reach*Math.sin(angle)-73)*q;
 const ex=(sx+wx)/2-4*(1-drive),ey=(sy+wy)/2+8*(1-drive);
 armorSegment(g,sx,sy,ex,ey,6.4,skinTone);
 armorSegment(g,ex,ey,wx,wy,5.8,leather);
 g.translate(wx,wy);g.rotate(1.15+(angle-1.15)*q);
 armorSegment(g,-1,0,5,0,6.4,leather);
 for(let i=-1;i<=1;i++){
  g.save();g.translate(4,i*3.8);g.rotate(i*.063);
  armorSegment(g,-1,0,2,0,2.1,leather);
  const l=32-2*Math.abs(i),steel=g.createLinearGradient(0,0,l,0);
  steel.addColorStop(0,'#657d96');steel.addColorStop(.38,'#efffff');steel.addColorStop(.68,'#a8cada');steel.addColorStop(1,'#fff');
  g.beginPath();g.moveTo(1,-1);g.quadraticCurveTo(24,-2,l,3);g.quadraticCurveTo(23,1,1,1.2);g.closePath();
  g.fillStyle=steel;g.fill();g.lineWidth=.72;g.strokeStyle='#0d1f36';g.stroke();
  g.beginPath();g.moveTo(2,-.5);g.quadraticCurveTo(20,-1.5,l-2,2);g.strokeStyle='#fff';g.stroke();
  g.restore();
 }
}
function drawClawImpact(g,e,k,b,angle){
 // O rastro varre o alvo no mesmo sentido da mão, invertido no contra-ataque.
 g.translate(b.x,b.y);g.rotate(angle);g.scale(1,e.ability||e.slashSide?-1:1);
 g.globalAlpha*=1-k*k;
 const tip=10+24*easeLimb(k*2),start=-30+42*k;
 for(let i=-1;i<=1;i++){
  g.save();g.translate(i*5.6,-i*3);
  g.beginPath();g.moveTo(-11,start);g.quadraticCurveTo(10,start*.32,12,tip);
  g.quadraticCurveTo(2,start*.22,-11,start);g.fillStyle='#6bbaff88';g.fill();
  g.beginPath();g.moveTo(-11,start);g.quadraticCurveTo(7,start*.27,12,tip);
  g.lineWidth=(e.ability?2.3:1.65)*(1-k);g.strokeStyle='#f7ffff';g.stroke();g.restore();
 }
}

// A mão acompanha o recuo para trás. A cabeça fica sempre no primeiro plano.
function drawRocketPose(g,u,size,time,aim,cast){
 const art=sprite(17,'idle',0,u.star);
 const release=u.releaseAt??u.motionStart+.11;
 const age=time-release;
 const raised=easeLimb((time-u.motionStart)/Math.max(.03,release-u.motionStart))*(1-easeLimb((age-.12)/Math.max(.12,u.end-release-.12)));
 const kick=lessMotion.matches?0:easeLimb(age/.055)*(1-easeLimb((age-.055)/.23));
 const back=kick*(cast?8:5);
 const tilt=Math.min(.44,Math.max(-.30,aim-.07))*raised-.035*kick;
 const barrel=[66,74,87,75,144,74,144,99,81,98,66,92];
 g.save();g.translate(-size.side/2,-size.foot);g.scale(size.side/144,size.side/144);
 g.translate(72,125);g.rotate(-kick*.048);g.translate(-72,-125);
 g.save();
 g.translate(66-back,84);g.rotate(tilt);g.translate(-66,-84);
 g.beginPath();
 for(let i=0;i<barrel.length;i+=2)g.lineTo(barrel[i],barrel[i+1]);
 g.closePath();g.clip();g.drawImage(art,0,0,144,144);
 socket44(g,u,134,86);
 g.restore();
 maskedPose44(g,art,barrel);
 g.restore();
}

// O voo é só visual, sem alteração de casa.
function jetHeight(t){
 return lessMotion.matches?0:(30+Math.sin(t*11)*1.6)*easeLimb(t/.28)*(1-easeLimb((t-.62)/.34));
}
function jetCast(g,u,size,t,aim){
 const fire=easeLimb(t/.09)*(1-easeLimb((t-.66)/.28));
 const point=easeLimb(t/.3)*(1-easeLimb((t-.65)/.3));
 const recoil=easeLimb((t-.34)/.055)*(1-easeLimb((t-.395)/.16));
 const frame=sprite(16,'idle',0,u.star);
 g.save();g.translate(-size.side/2,-size.foot);g.scale(size.side/144,size.side/144);
 for(const [x,y,dir] of [[50,126,-1],[95,130,1]]){
  g.save();g.translate(x,y);g.rotate(-dir*.17);
  const length=lessMotion.matches?7:fire*Math.min(31+Math.sin(t*77+dir)*4,5+jetHeight(t)*(u.max==null?.64:1.16));
  g.globalCompositeOperation='lighter';
  const light=g.createRadialGradient(0,0,0,0,0,15);
  light.addColorStop(0,'#fffffc');light.addColorStop(.4,'#79eaff94');light.addColorStop(1,'#368cff00');
  g.globalAlpha=fire;g.fillStyle=light;g.fillRect(-15,-15,30,30);
  for(const [w,h,color] of [[6,1,'#247bffbf'],[4,.82,'#69eeff'],[2.5,.53,'#fff']]){
   g.fillStyle=color;g.beginPath();g.moveTo(-w,0);g.quadraticCurveTo(-w*.8,length*.31,0,length*h);g.quadraticCurveTo(w*.8,length*.31,w,0);g.fill();
  }
  if(!lessMotion.matches)for(let j=0;j<4;j++){
   const z=(t*4+j*.25)%1;g.globalAlpha=fire*(1-z);
   g.fillRect(Math.sin(j*2.1+dir)*(5+5*z),length*(.42+z),1.4,4);
  }
  g.restore();
 }
 const limb=[84,9,108,9,108,62,90,62,86,56,86,49,82,42];
 maskedPose44(g,frame,limb);g.translate(90-2*recoil,54);
 g.rotate((1.39+Math.max(-.95,Math.min(.86,aim)))*point-recoil*.09);
 g.translate(-90,-54);
 g.beginPath();for(let i=0;i<limb.length;i+=2)g.lineTo(limb[i],limb[i+1]);g.closePath();
 g.save();g.clip();g.drawImage(frame,0,0,144,144);g.restore();
 socket44(g,u,95,16);
 if(t>=.18&&t<.46){
  g.globalCompositeOperation='lighter';
  const glow=g.createRadialGradient(95,16,0,95,16,14);
  glow.addColorStop(0,'#fff');glow.addColorStop(.3,'#a9ffff');glow.addColorStop(1,'#258fff00');
  g.fillStyle=glow;g.globalAlpha=Math.sin(Math.PI*(t-.18)/.28);g.fillRect(81,2,28,28);
 }
 g.restore();
}
function splitPulse(g,points,k){
 const [a,...targets]=points,first=targets[0],split=.24;
 const fork={x:a.x+(first.x-a.x)*split,y:a.y+(first.y-a.y)*split};
 g.globalCompositeOperation='lighter';
 function bolt(p,q,t){
  const x=p.x+(q.x-p.x)*t,y=p.y+(q.y-p.y)*t,angle=Math.atan2(q.y-p.y,q.x-p.x);
  const len=Math.min(39,Math.hypot(q.x-p.x,q.y-p.y)*t+4);
  g.save();g.translate(x,y);g.rotate(angle);
  const shade=g.createLinearGradient(-len,0,2,0);
  shade.addColorStop(0,'#4297ff00');shade.addColorStop(.73,'#51bfffaa');shade.addColorStop(1,'#f6ffff');
  g.fillStyle=shade;g.beginPath();g.moveTo(-len,0);g.quadraticCurveTo(6,-8,3,0);g.quadraticCurveTo(4,8,-len,0);g.fill();
  g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,4,1.6,0,0,Math.PI*2);g.fill();g.restore();
 }
 if(k<split)bolt(a,fork,k/split);
 else for(const target of targets)bolt(fork,target,(k-split)/(1-split));
}


// Movimento visual em coordenadas locais. O relógio e a posição das casas continuam no combate.
const airModes=new Map();
for(const [kind,ids] of Object.entries({
 flame:[24], jets:[1,75], wind:[4,13,32,57,79], arcane:[6,14,23,58,76,85,92],
 wings:[50,77], comet:[37,41,72,80,81,82,86,87,88,94]
}))for(const id of ids)airModes.set(id,kind);
const onTakeoff=new Set([4,32,37,58,72,79,82,85,88]);
const airColors={4:'#99deff',6:'#ff3e55',13:'#c8faff',14:'#ff86db',23:'#8fefff',37:'#ff953c',41:'#ffb53b',50:'#8cf5ff',57:'#54e8db',58:'#75ffc3',72:'#ffc16c',76:'#ffbf54',77:'#6de6da',79:'#8ccfff',80:'#ffbd61',81:'#a0ceff',82:'#ffbe46',85:'#80aaff',86:'#ffbc44',87:'#fff6e2',88:'#6fdcff',92:'#f98dff',94:'#b3ffff'};
const inAir=new WeakMap();
function airPose(u,anim,clock,travel,s,preview=false){
 const kind=airModes.get(u.id);
 if(!kind||u.seed45||lessMotion.matches||(u.id===1&&u.star===3))return null;
 const active=anim==='run',takeoff=onTakeoff.has(u.id);
 const age=preview?travel%2:travel-(u.strideStart??travel);
 const landing=preview?0:travel-(u.moveAt??-10)-walkSeconds;
 const launch=active?easeLimb(age/.27)*(preview?easeLimb((2-age)/.24):1):
   !preview&&u.leg&&landing>=0?1-easeLimb(landing/.29):0;
 if(!launch&&takeoff)return null;
 let dx=1,dy=0;
 if(!preview&&launch&&u.visualOrigin){
  const dest=hex(u.pos),d=(dest.x-u.visualOrigin.x)*field.clientWidth*.6/field.clientHeight;
  const y=dest.y-u.visualOrigin.y,len=Math.hypot(d,y)||1;
  dx=d*(u.face?-1:1)/len;dy=y/len;
 }
 const wave=clock*3.35+u.id*2.1;
 const level=takeoff?0:6+2.4*Math.sin(wave)+.65*Math.sin(wave*2-.5);
 const action=anim==='attack'||anim==='cast';
 const charge=action?Math.sin(Math.PI*Math.min(1,Math.max(0,(travel-u.motionStart)/Math.max(.01,u.end-u.motionStart))))**2:0;
 const boost=kind==='flame'?(anim==='cast'?18:10):4;
 const lift=(level+charge*boost+launch*((kind==='flame'?16:12)+2.5*Math.sin(wave*1.37)))*s.visible/82;
 const bank=u.id===94?.13:kind==='flame'?1.03:kind==='comet'?.68:kind==='jets'?.51:.36;
 const roll=launch*(.48+.52*Math.abs(dx))*(bank+.07*Math.sin(clock*6.4+u.id));
 const pitch=roll+.026*Math.sin(wave-.42)+launch*dy*.19;
 return {kind,charge,lift:preview?Math.min(82-s.visible,lift*.56):lift,pitch,launch,clock,dx,dy,wave,color:airColors[u.id]||'#95eaff'};
}
function paintWake(g,x,y,vx,vy,length,width,t,tint,fire){
 // Filamentos de comprimentos diferentes, com a base presa ao corpo.
 g.save();g.translate(x,y);g.rotate(Math.atan2(vy,vx));g.globalCompositeOperation='lighter';
 const halo=g.createRadialGradient(0,0,0,0,0,width*2.4);
 halo.addColorStop(0,fire?'#ffac5680':tint+'88');halo.addColorStop(1,tint+'00');
 g.fillStyle=halo;g.fillRect(-2.4*width,-2.4*width,4.8*width,4.8*width);
 const n=fire?5:3;
 for(let j=0;j<n;j++){
  const a=t*(fire?17:12)+j*4.3,bend=Math.sin(a)*width*.54;
  const len=length*(1-.53*j/n)*(.94+.10*Math.cos(a*.82));
  const r=width*(1-.8*j/n);
  const color=fire?(j<2?'#ff4812':j<4?'#ffad18':'#ffef79'):j<2?tint:'#edffff';
  const grad=g.createLinearGradient(0,0,len,0);
  grad.addColorStop(0,color+'00');grad.addColorStop(.15,color+'99');grad.addColorStop(.44,color+'74');grad.addColorStop(1,color+'00');
  g.fillStyle=grad;
  const offset=fire?Math.sin(j*4)*width*.75:0;
  g.beginPath();g.moveTo(0,offset-r);
  g.bezierCurveTo(.38*len,offset-r+bend,.59*len,offset-bend-r*.46,len,offset+bend*2);
  g.bezierCurveTo(.6*len,offset-bend+r*.6,.28*len,offset+r+bend,0,offset+r);
  g.closePath();g.fill();
 }
 if(fire&&length>28)for(let j=0;j<5;j++){
  const p=(t*1.95+j*.23)%1,fy=Math.sin(j*5.3+t*6)*width*.9;
  const x=p*length*.85;
  g.globalAlpha=(1-p)*.85;g.fillStyle=j%2?'#ff711d':'#ffc945';
  g.beginPath();g.moveTo(x,fy);g.quadraticCurveTo(x+9,fy-6,x+19,fy+Math.sin(t*9+j)*5);
  g.quadraticCurveTo(x+12,fy-1,x,fy+2);g.fill();
 }
 if(fire)for(let i=0;i<11;i++){
  const p=(t*(1.26+i*.043)+i*.618)%1;
  g.beginPath();g.fillStyle=i%2?'#ff9c14':'#ffef83';
  g.globalAlpha=(1-p)*.87;g.ellipse(length*p*1.08,Math.sin(11*i+p*4)*(width+6*p),2.3*(1-p)+.5,.8,0,0,7);g.fill();
 }
 g.restore();
}
function airTrail(g,u,s,m){
 const {kind,clock:t,dx,dy,color}=m,q=Math.max(m.launch,m.charge*.38);
 const h=s.visible;g.save();g.scale(h/82,h/82);
 if(kind==='flame'){
  const x=-Math.sin(m.pitch)*32,y=-41+Math.cos(m.pitch)*32;
  paintWake(g,x,y,-dx*q,1-q-dy*q,13+62*q,5+4*q,t,'#ff5508',true);
  paintWake(g,0,-40,-dx*q,-.86*(1-q)-dy*q,46+36*q,12,t+.51,'#ff5412',true);
 }else if(kind==='jets'){
  // Propulsores alinhados às botas, inclusive durante a inclinação.
  g.translate(0,-41);g.rotate(m.pitch);g.translate(0,41);
  for(const [x,y] of u.id===1?[[-18,-2],[4,-26]]:[[-16,-7],[-11,-21]])
   paintWake(g,x,y,-.22,.98,10+25*q,3,t+x,color,false);
 }else if(q>0){
  g.globalAlpha*=q*.75;
  if(kind==='comet')paintWake(g,0,-40,-dx,-dy,71*q,9,t,color,false);
  else{
   g.translate(0,-35);g.rotate(Math.atan2(-dy,-dx));g.lineCap='round';
   for(let j=0;j<4;j++){
    const p=(t*1.7+j*.25)%1,y=(j%2?-1:1)*(11+14*p),x=8+38*p;
    g.globalAlpha=q*Math.sin(p*Math.PI)*.7;g.lineWidth=1.3-p;g.strokeStyle=color;
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+11,y+Math.sin(t*6+j)*4,x+27,y*1.26);g.stroke();
   }
  }
 }
 g.restore();
}
function airborne(g,u,anim,f,s,time,aim,m){
 airTrail(g,u,s,m);
 const resting=anim==='idle'||anim==='run';
 if(resting){
  g.save();g.translate(0,-s.visible*.5);g.rotate(m.pitch);g.translate(0,s.visible*.5);
  const frame=sprite(u.id,'idle',Math.floor(m.clock*10+u.id)%12,u.star);
  g.translate(-s.side/2,-s.foot);g.scale(s.side/144,s.side/144);
  if(u.star>1){g.shadowColor=u.star===3?'#ffcc54':'#d4efff';g.shadowBlur=3}
  if(m.kind==='flame')flamePose(g,frame,m);
  else g.drawImage(frame,0,0,144,144);
  g.restore();
 }else{
  g.save();
  if(m.kind==='flame'){
   g.translate(0,-s.visible*.5);g.rotate(.26*m.charge);g.translate(0,s.visible*.5);
  }
  drawCombatPose(g,u,anim,f,s,time,aim);g.restore()
 }
}
function flamePose(g,frame,m){
 const q=m.launch,t=m.clock,sway=Math.sin(m.wave);
 // Ombros, punhos, joelho e tornozelo na folha de 144 px.
 const right=[78,39,96,36,102,69,90,69,82,57],left=[25,34,61,37,60,57,59,87,28,87];
 const thigh=[73,68,87,69,95,93,90,120,70,119,71,91];
 const shin=[55,91,72,91,70,135,47,135];
 const parts=[left,right,thigh,shin];
 function contour(a){g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath()}
 function limb(a,x,y,angle,fx,fy){
  g.save();g.translate(x,y);g.rotate(angle);g.translate(-x,-y);
  g.save();g.beginPath();contour(a);g.clip();g.drawImage(frame,0,0,144,144);g.restore();
  if(fx)paintWake(g,fx,fy,-.24,-1+1.85*q,13+8*q,4,t+fx,'#ff7012',true);
  g.restore();
 }
 limb(right,81,46,-.38*q-.08*sway,92,53);
 limb(thigh,77,74,.31*q+.055*sway);
 limb(shin,64,94,.16*q+.048*Math.sin(m.wave+.7));
 g.save();g.beginPath();g.rect(0,0,144,144);for(const a of parts)contour(a);g.clip('evenodd');g.drawImage(frame,0,0,144,144);g.restore();
 limb(left,57,44,.45*q+.055*sway,57,75);
 paintWake(g,72,23,-.23,-1+1.95*q,17,3,t,'#ff7c18',true);
}

// Quadril, joelho e tornozelo no modelo em repouso, raio da coxa e cor de apoio.
// O lado mais visível fornece a textura do uniforme para os dois membros.
const strideRig={
 7:[57,82,68,83,91,99,115,117,7,"48213b"],
 0:[66,64,82,68,92,93,96,117,8,'2c4257','864636'],
 2:[67,80,57,85,35,102,25,122,11,'563969','488038'],
 3:[64,65,60,68,51,95,32,122,5,'384552'],
 5:[74,74,69,77,54,102,40,125,6,'181c38'],
 8:[69,70,76,73,92,88,98,116,7,'274986','d6a62b'],
 9:[70,76,76,78,98,89,95,110,10,'d39d28','233044'],
 10:[70,69,61,72,47,98,33,124,9,'c9cdd0','a21b22'],
 11:[65,67,60,70,52,97,39,124,6,'474374','c89425'],
 12:[86,84,83,85,73,106,37,120,7,'2c2e44','bacacc'],
 15:[80,84,69,87,44,103,27,121,9,'293c63'],
 16:[68,76,74,77,86,100,94,122,6,'312735'],
 18:[80,73,75,77,56,101,46,124,6,'1f2c41','352b2d'],
 19:[71,83,61,84,44,104,30,123,8,'284051'],
 20:[70,70,65,72,52,101,41,123,8,'725035'],
 21:[67,76,60,80,55,100,36,126,5,'669541','28462f'],
 22:[70,71,64,76,50,104,48,126,7,'355886','1b2b43'],
 25:[61,81,65,84,73,99,64,119,11,'ab622f'],
 26:[71,76,76,80,93,101,109,126,6,'822131'],
 27:[65,64,70,66,85,95,101,121,5,'566075'],
 28:[68,65,62,68,51,97,41,124,7,'3d444c'],
 29:[68,73,60,76,44,101,35,123,7,'285638','c49125'],
 30:[71,76,78,78,86,99,94,117,7,'282c34'],
 31:[71,65,68,69,66,95,42,123,6,'454559'],
 34:[73,74,84,76,94,95,101,124,6,'242938'],
 35:[74,86,83,87,89,104,98,125,8,'542f20'],
 36:[67,86,64,85,40,87,27,121,6,'151727','165d71'],
 38:[62,81,70,83,93,103,112,123,7,'6f7589','435941'],
 39:[78,70,72,73,58,96,46,124,5,'9a3428'],
 40:[66,72,59,74,45,97,37,121,7,'b02f20','19374f'],
 42:[68,72,77,75,93,88,110,119,8,'34543a'],
 43:[70,67,62,70,53,88,36,121,7,'ba8671','73808a'],
 44:[72,87,68,88,44,104,21,125,6,'222837'],
 45:[70,72,65,75,49,96,43,123,6,'9e2b36'],
 46:[74,68,68,71,56,97,43,120,6,'d3921a','2c273e'],
 47:[64,66,67,67,80,96,104,122,5,'808793'],
 48:[51,70,56,72,67,99,82,126,5,'3e324a'],
 49:[69,74,62,75,57,94,53,119,6,'3b6837'],
 51:[72,76,66,79,56,99,48,124,5,'482e30'],
 52:[69,75,63,78,53,99,45,120,6,'232b4e'],
 53:[76,69,81,71,92,98,105,126,6,'b68e73','334158'],
 54:[63,75,55,76,44,98,30,116,6,'442537'],
 55:[87,84,76,86,58,104,47,124,7,'262a32'],
 56:[74,74,81,77,96,99,106,123,5,'ad293e','234467'],
 59:[56,84,64,86,96,101,117,119,7,'234373','b42c20'],
 60:[68,82,62,85,45,97,38,124,9,'465259','7e7160'],
 61:[70,70,76,75,87,97,96,117,5,'2c344a'],
 62:[72,68,65,72,49,97,40,122,6,'362848'],
 63:[81,72,84,74,85,98,86,121,5,'4c3652'],
 64:[75,68,70,71,54,100,37,125,6,'263142','9696a4'],
 65:[75,81,70,84,64,104,39,126,7,'a9acb1'],
 66:[92,82,98,83,111,101,120,125,6,'282a25'],
 68:[82,76,80,79,76,100,73,126,6,'354738'],
 69:[71,71,63,75,53,100,37,124,6,'62a559','54365c'],
 70:[76,70,83,73,88,99,93,122,5,'847248'],
 73:[77,70,70,74,63,96,56,121,5,'a3715d','a13032'],
 74:[72,73,69,74,66,100,65,123,5,'923120'],
 78:[74,84,82,86,88,103,94,122,7,'81603c'],
 83:[72,71,80,74,92,96,101,122,7,'242c40'],
 89:[74,75,83,76,96,93,114,124,10,'91644b','5e3c2a'],
 90:[72,68,65,72,61,100,53,126,6,'8e222d'],
 91:[73,80,68,83,55,105,40,126,7,'992a30']
};
const weighty=new Set([2,9,10,15,19,20,25,28,35,60,69,78,83,89,98]);
const quickFeet=new Set([3,5,9,11,12,15,18,26,29,36,39,42,44,59,61,62,67,71,74,91]);
const mantles={5:'20233d',21:'35243c',34:'b37624',35:'693725',38:'385437',43:'8a2026',51:'662d28',53:'293456',55:'252636',56:'981932',65:'94959a',66:'a32731',68:'dcd45b',78:'b3a378'};
function gaitAt(u,time,preview){
 const id=u.id,heavy=weighty.has(id),fast=quickFeet.has(id);
 const age=Math.max(0,time-(u.strideStart??u.motionStart??0));
 
 // Conserva a fase da passada ao emendar duas casas.
 const pace=heavy?.93:fast?.57:.78;
 const turns=preview?(u.walk?age/.94:age/(pace*.86)):age/pace+(!heavy&&!fast?Math.max(0,age-.65)*.27:0);
 const phase=turns%1;
 const drive=preview?(u.walk?0:1):fast?1:heavy?.18:easeLimb((age-.26)/.64);
 return {phase,drive,heavy};
}
function stepFoot(phase,drive,span){
 const support=.59-drive*.20,reach=span*(.28+.14*drive);
 if(phase<support)return [reach*(1-2*phase/support),0,0];
 const t=(phase-support)/(1-support),lift=Math.sin(t*Math.PI);
 return [-reach*Math.cos(Math.PI*t)-reach*.38*Math.sin(2*Math.PI*t),span*(.16+.25*drive)*lift*lift*(1.24-.55*t),(.59+drive*.7)*lift*(1.1-t)];
}
// Reprojeta só a textura do segmento entre as articulações. A canela gira no joelho.
function gaitBone(g,img,ax,ay,bx,by,sx,sy,tx,ty,r,color,shin){
 const len=Math.hypot(bx-ax,by-ay),src=Math.hypot(tx-sx,ty-sy);
 g.save();g.translate(ax,ay);g.rotate(Math.atan2(by-ay,bx-ax));
 const path=new Path2D();path.moveTo(-2,-r*.74);
 path.bezierCurveTo(len*.35,-r*1.18,len*.56,-r*.96,len,-r*.62);
 path.quadraticCurveTo(len+r*.91,0,len,r*.64);
 path.bezierCurveTo(len*.56,r*(shin?.76:1.03),len*.32,r*1.26,-2,r*.74);
 path.quadraticCurveTo(-r*1.48,0,-2,-r*.74);path.closePath();
 g.lineWidth=1.05;g.strokeStyle='#141621';g.stroke(path);g.clip(path);
 const shade=g.createLinearGradient(0,-r,0,r);
 shade.addColorStop(0,'#111723');shade.addColorStop(.32,'#'+color);shade.addColorStop(.74,'#'+color);shade.addColorStop(1,'#141726');
 g.fillStyle=shade;g.fillRect(-r*2,-r*2,len+4*r,4*r);
 g.save();g.scale(len/src,1);g.rotate(-Math.atan2(ty-sy,tx-sx));g.translate(-sx,-sy);g.drawImage(img,0,0,144,144);g.restore();
 g.strokeStyle='#daecff77';g.lineWidth=.85;g.stroke(path);g.restore();
}
function legStep(g,img,rig,near,phase,drive,hipX,hipY,base){
 const [cx,cy,x0,y0,x1,y1,x2,y2,r,c,b=c]=rig,sign=near?-1:1;
 const length=base-cy-r*.56+3;
 const [dx,lift,angle]=stepFoot(phase,drive,length);
 const hx=hipX+sign*r*.67,hy=hipY;
 const fx=cx+sign*r*.5+dx,fy=base-r*.56-lift;
 const vx=fx-hx,vy=fy-hy,d=Math.hypot(vx,vy)||1;
 const knee=Math.sqrt(Math.max(2,(length*length-d*d)*.25));
 const kx=hx+vx*.5+vy/d*knee,ky=hy+vy*.5-vx/d*knee;
 const w=r*.82;
 g.save();
 if(!near)g.globalAlpha*=.96;
 g.save();g.translate(fx,fy);g.rotate(angle);
 const boot=g.createLinearGradient(0,-w,0,w*.7);boot.addColorStop(0,'#'+b);boot.addColorStop(.55,'#'+b);boot.addColorStop(1,'#101322');
 g.scale(w/6,w/6);g.fillStyle=boot;g.strokeStyle='#111823';g.lineWidth=1;
 g.beginPath();g.moveTo(-4,-4);g.quadraticCurveTo(-6,1,-4,4);g.lineTo(12,4);g.quadraticCurveTo(14,1,10,0);g.lineTo(3,-4);g.closePath();g.fill();g.stroke();
 g.strokeStyle='#f8faff88';g.lineWidth=.8;g.beginPath();g.moveTo(5,-2);g.lineTo(10,.3);g.stroke();g.restore();
 gaitBone(g,img,kx,ky,fx,fy,x1,y1,x2,y2,w,b,true);
 gaitBone(g,img,hx,hy,kx,ky,x0,y0,x1,y1,r,c,false);
 g.restore();
}
function runningPose(g,u,s,time){
 const id=u.id,rig=strideRig[id]||[71,75,61,80,46,98,37,121,11,'902424','a6301b'],preview=u.preview;
 const {phase,drive,heavy}=gaitAt(u,time,preview);
 const a=phase*Math.PI*2,push=Math.sin(a),impact=Math.sin(2*a+.12);
 const base=144*s.foot/s.side;
 const image=sprite(id,'idle',0,u.star);
 const [cx,cy]=rig,r=rig[8];
 const sway=push*(heavy?1.9:1.2),dip=impact*(1.65+drive*1.45);
 const x=cx+sway,y=cy+dip+2.1;
 g.save();g.translate(-s.side/2,-s.foot);g.scale(s.side/144,s.side/144);
 if(mantles[id]){
  const back=cx-19-drive*17+push*4,end=cy+32+impact*3;
  g.beginPath();g.moveTo(cx+8,cy-23);g.bezierCurveTo(cx+10,cy+10,cx-12,end-4,back+18,end-4);
  g.quadraticCurveTo(back+12,end-10,back-9,end);g.bezierCurveTo(back-7,cy+6,cx-23,cy+5,cx-12,cy-29);g.closePath();
  const cape=g.createLinearGradient(back-6,cy,cx+10,cy);cape.addColorStop(0,'#'+mantles[id]);cape.addColorStop(1,'#11111e');
  g.fillStyle=cape;g.fill();g.strokeStyle='#161c28';g.stroke();
  for(let i=0;i<3;i++){g.beginPath();g.moveTo(cx-10,cy-19);g.quadraticCurveTo(cx-17+i*7,cy+10,back+i*7,end-6);g.strokeStyle=i%2?'#faf1ff39':'#0706206e';g.lineWidth=1.3;g.stroke()}
 }
 legStep(g,image,rig,false,(phase+.5)%1,drive,x,y,base);
 legStep(g,image,rig,true,phase,drive,x,y,base);
 g.translate(x,y);g.rotate(.033+drive*.095+impact*.026);
 g.scale(1-.035*push,1);g.translate(-cx,-cy);
 g.beginPath();g.moveTo(0,-1);g.lineTo(144,-1);
 const edge=runningEdge[id];
 if(edge)for(let j=0;j<edge.length;j+=2)g.lineTo(edge[j],edge[j+1]);
 else{
  g.lineTo(144,cy);g.lineTo(cx+r*1.9,cy);
  g.quadraticCurveTo(cx,cy+r*1.94,cx-r*1.9,cy);g.lineTo(0,cy)
 }
 g.closePath();g.clip();
 // Balanço dos braços em oposição ao pé que avança.
 const arms=armPivot[id];
 if(!arms)g.drawImage(image,0,0,144,144);
 else{
  const [sx,sy,ex,ey]=arms;
  const tilt=(.23+.28*drive)*Math.cos(a+.17);
  g.save();g.beginPath();g.rect(0,0,144,144);g.moveTo(0,sy);g.lineTo(sx,sy);g.lineTo(ex,ey);g.lineTo(0,ey);g.closePath();g.clip('evenodd');
  g.drawImage(image,0,0,144,144);g.restore();
  g.translate(sx-5,sy+3);g.rotate(tilt);g.translate(5-sx,-3-sy);
  g.beginPath();g.moveTo(0,sy-2);g.lineTo(sx+1,sy-2);g.lineTo(ex+1,ey);g.lineTo(0,ey);g.closePath();g.clip();g.drawImage(image,0,0,144,144);
 }
 g.restore();
}
const armPivot={0:[55,37,46,73],5:[62,39,50,67],8:[57,39,50,72],11:[59,43,53,68],16:[57,42,53,69],26:[62,41,52,61],28:[55,41,50,65],29:[54,40,48,73],30:[59,47,56,78],31:[55,43,53,65],34:[60,42,52,72],39:[68,43,60,67],40:[59,43,49,70],45:[59,45,51,68],48:[44,38,39,67],56:[59,41,54,66],60:[51,39,50,68],64:[64,44,57,66],69:[64,39,54,65],74:[68,41,65,63],83:[58,40,52,69],88:[55,44,51,70],91:[68,44,59,72]};


// Contorno inferior do tronco. Preserva objetos e braços que passam da cintura.
const runningEdge={
 0:[144,99,99,86,84,65,75,65,67,71,53,65,47,61,45,73,0,73],
 7:[144,98,99,92,84,75,65,78,53,86,35,79,0,79],
 9:[144,123,114,117,95,67,83,76,63,79,55,73,37,104,0,124],
 12:[144,79,102,82,89,87,72,81,54,79,47,97,0,93],
 15:[144,89,107,82,86,87,70,87,54,82,0,93],
 18:[144,71,91,70,79,77,70,72,57,74,10,113,0,113],
 19:[144,114,114,99,97,83,82,80,72,88,56,83,0,76],
 20:[144,103,100,99,90,77,80,67,70,75,59,72,48,72,41,101,0,102],
 26:[144,86,101,91,92,73,70,81,50,75,0,78],
 31:[144,98,87,76,73,70,61,63,0,62],
 36:[144,141,110,141,96,83,77,76,61,81,48,76,0,75],
 42:[144,70,71,70,59,71,34,91,0,89],
 48:[144,96,87,90,68,69,50,75,0,69],
 49:[144,80,74,78,57,76,50,127,40,127,0,99],
 53:[144,80,100,66,70,70,54,62,0,65],
 54:[144,135,117,134,47,81,32,71,0,71],
 59:[144,74,81,77,70,83,62,125,35,135,42,95,0,82],
 60:[144,103,106,98,70,86,54,82,0,79],
 63:[144,76,93,69,72,74,52,74,39,95,0,101],
 65:[144,110,102,84,84,76,65,79,44,84,0,102],
 66:[144,88,107,83,90,86,75,82,40,106,0,95],
 78:[144,115,108,126,99,90,75,87,63,86,38,109,0,96],
 83:[144,97,101,91,86,69,73,77,56,72,45,92,0,90]
};
const groundedFrames=new WeakMap();
function specialTravel(g,u,f,s,time){
 const fast=u.id===67||u.id===71,rolling=u.id===84||u.id===93;
 const t=time-(u.strideStart??u.motionStart??0),period=fast?(u.walk?.66:.36):rolling?.74:u.walk?.96:.65;
 const cycle=t/period,step=cycle*Math.PI*4;
 const frame=Math.floor(cycle*framesFor(u.id)),image=sprite(u.id,'run',frame,u.star);
 if(image===emptySprite)return;
 let foot=groundedFrames.get(image);
 if(foot==null){
  const w=image.width,h=image.height,data=image.getContext('2d').getImageData(0,0,w,h).data;
  let i=data.length-1;while(i>0&&data[i]<120)i-=4;
  foot=(1+Math.floor(i/(4*w)))/h;groundedFrames.set(image,foot)
 }
 const lift=rolling?0:(u.walk?.25:fast?4.8:2.45)*Math.max(0,-Math.cos(step));
 g.save();g.translate(0,-lift);
 if(fast&&!u.walk){
  g.save();g.globalCompositeOperation='lighter';
  for(let j=2;j>0;j--){
   g.globalAlpha=.16/j;g.drawImage(sprite(u.id,'run',frame-j,u.star),-s.side/2-10*j,-s.side*foot,s.side,s.side)
  }
  g.restore();
  paintWake(g,-4,-s.visible*.55,-1,.12,46,3.5,time,u.id===71?'#ff8e80':'#85cdff',false)
 }
 if(u.id===84)paintWake(g,-30,-20,-1,-.14,36,4,time,'#ff5623',true);
 if(u.id===17)g.rotate(.044+.024*Math.sin(step));
 if(u.id===93)g.rotate(.009*Math.sin(step*.5));
 g.drawImage(image,-s.side/2,-s.side*foot,s.side,s.side);
 g.restore();
}

