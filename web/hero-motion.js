'use strict';
// Pivôs na escala original da folha, 144 × 144. O tabuleiro já espelha o ator.
function drawHeroPose(g,u,anim,f,size,time,aim=0){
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

