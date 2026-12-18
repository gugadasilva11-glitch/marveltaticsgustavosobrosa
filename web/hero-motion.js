'use strict';
// Pivôs na escala original da folha, 144 × 144. O tabuleiro já espelha o ator.
function drawHeroPose(g,u,anim,f,size,time,aim=0){
 if(!lessMotion.matches){
  if(u.id===2&&anim==='cast'&&u.jumpAt!=null)return drawGammaSmash(g,u,size,time);
  if(u.id===17&&time<u.rapidUntil)return drawRocketPose(g,u,size,time,aim,true,rocketBeat(u,time));
  if(jabRig[u.id]&&(anim==='attack'||u.id===12&&anim==='cast'))return drawJab(g,u,size,time,aim);
 }
 if(u.id===19&&anim==='attack'&&!lessMotion.matches)return draxKnives(g,u,size,time,aim);
 if((anim==='attack'||anim==='cast')&&!lessMotion.matches&&motion84(g,u,anim,size,time,aim))return;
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
 const elapsedPose=time-u.motionStart,release=Math.max(.01,(u.releaseAt??(u.motionStart+.17))-u.motionStart);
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

// Os dois braços giram independentemente do tronco. Os pés ficam apoiados.
function draxKnives(g,u,size,time,aim){
 const img=sprite(19,'idle',0,u.star),q=phase84(u,time);
 const low=!!u.swingSide,wind=easeLimb((q+1)/.38)*(1-easeLimb((q+.62)/.56));
 const drive=easeLimb((q+.64)/.69)*(1-easeLimb((q-.26)/.74));
 const facing=Math.max(-.88,Math.min(.88,aim));
 const dx=17*drive-4*wind,dy=drive*(3+7*Math.sin(facing))+2*wind;
 const lean=.18*drive-.115*wind;
 g.save();g.translate(-size.side/2,-size.foot);g.scale(size.side/144,size.side/144);
 g.lineJoin='round';g.lineCap='round';
 function piece(path){
  g.save();g.clip(new Path2D(path));g.drawImage(img,0,0,144,144);g.restore();
 }
 // Inclina a cintura mantendo a base dos dois pés no mesmo ponto.
 g.save();g.transform(1,0,-dx*.006,1,dx*.006*129,0);
 piece('M0 76H88L96 87 107 102H144V144H0Z');
 g.restore();
 g.translate(72+dx*.32,78+dy*.44);g.rotate(lean);g.translate(-72,-78);
 const skin=['#0b1616','#3c593a','#8ead73','#101b1a'];
 function arm(front){
  const first=front===low;
  const t=q-(first?0:.19);
  const swing=easeLimb((t+.65)/.65)*(1-easeLimb((t-.14)/(first?.86:.67)));
  const arc=easeLimb((t+.41)/.68);
  const ready=easeLimb((q+1)/.39)*(1-easeLimb((q-.5)/.5));
  const sx=front?91:65+3*drive,sy=front?59:47+5*drive,dir=front?-1:1;
  const angle=facing-lean+dir*(arc-.66)*1.24;
  let ex,ey,wx,wy;
  if(front){
   wx=96+(sx+Math.cos(angle)*39-96)*swing-8*wind;
   wy=79+(sy+Math.sin(angle)*39-79)*swing+wind*6;
   const vx=wx-sx,vy=wy-sy,dist=Math.hypot(vx,vy)||1;
   const bend=Math.sqrt(Math.max(0,20*20-dist*dist*.25));
   ex=sx+vx*.5+vy*bend/dist;ey=sy+vy*.5-vx*bend/dist;
  }else{
   // O cotovelo conduz o corte por baixo e o antebraço cruza o rosto.
   const turn=easeLimb((t+.76)/.73)*(1-easeLimb((t-.20)/(first?.80:.61)));
   const upper=3.24+.32*wind+(angle+.28-3.24)*turn;
   const lower=-1.29-.42*wind+(angle-.28+1.29)*swing;
   ex=sx+20*Math.cos(upper);ey=sy+20*Math.sin(upper);
   wx=ex+(15+6*swing)*Math.cos(lower);wy=ey+(15+6*swing)*Math.sin(lower);
  }
  armorSegment(g,sx,sy,ex,ey,6.5,skin);
  armorSegment(g,ex,ey,wx,wy,5,skin);
  g.save();g.translate(ex,ey);g.rotate(Math.atan2(wy-ey,wx-ex));
  g.beginPath();g.moveTo(1,-3);g.quadraticCurveTo(7,-5,16,-1.6);
  g.strokeStyle='#c3d5a5';g.lineWidth=.65;g.stroke();
  g.beginPath();g.moveTo(1,1);g.quadraticCurveTo(5,4,17,2);
  g.strokeStyle='#182e24';g.lineWidth=1;g.stroke();g.restore();
  g.save();g.translate(sx,sy);g.rotate(Math.atan2(ey-sy,ex-sx));
  g.strokeStyle='#892c20';g.lineWidth=2;g.beginPath();g.moveTo(2,-5);
  g.bezierCurveTo(12,-7,12,5,5,4);g.quadraticCurveTo(1,1,6,-1);
  g.moveTo(8,-4);g.lineTo(14,-2);g.lineTo(11,2);g.stroke();
  g.strokeStyle='#ce6e48';g.lineWidth=.75;g.beginPath();g.moveTo(1,-4.8);
  g.quadraticCurveTo(6,-6,9,-2);g.stroke();g.restore();
  g.save();g.translate(wx,wy);
  const rest=front?.79:-.57;
  g.rotate(rest+(facing-lean+dir*(arc-.68)*1.85-rest)*ready-dir*.31*wind);
  // Mesmo punho e lâmina curva nos dois lados, com o fio voltado para o corte.
  g.scale(1,dir);
  armorSegment(g,-7,0,6,0,1.75,['#0d1316','#5b493b','#c6a380','#241813']);
  const steel=g.createLinearGradient(0,-4,0,4);
  steel.addColorStop(0,'#506273');steel.addColorStop(.39,'#faf9da');
  steel.addColorStop(.5,'#657580');steel.addColorStop(1,'#f2ffff');
  const blade=new Path2D('M5 -2 L11 -2 Q22 -5 31 -1 Q23 3 13 3 L5 2Z');
  g.fillStyle=steel;g.fill(blade);g.strokeStyle='#101825';g.lineWidth=.9;g.stroke(blade);
  g.strokeStyle='#fffde7';g.beginPath();g.moveTo(7,1.6);g.quadraticCurveTo(20,4,30,-1);g.stroke();
  armorSegment(g,5,-3,5,3,1.2,['#151b22','#717887','#f1dbaf','#344448']);
  armorSegment(g,-3,0,2,0,4.9,skin);
  for(let i=-2;i<=2;i+=2)armorSegment(g,i,-2,i+.6,1.6,1.25,skin);
  g.restore();
 }
 piece('M72 42L74 34H93L91 51 96 55 88 65 87 72 94 83 89 88 77 85 69 87 59 84 58 76 62 66 61 55Q58 40 72 42Z');
 // As duas facas passam à frente da cabeça, inclusive ao espelhar o lutador.
 arm(false);
 arm(true);
 g.restore();
}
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
 // As garras cruzam a linha do alvo com velocidade contínua. Acelere
 // antes do contato e freie só no final do corte, mesmo em golpes curtos.
 const lead=release*.67,trail=tail*.38;
 const velocity=1.85*Math.min(1.18/lead,.95/trail);
 const p=Math.max(0,Math.min(1,age<0?1+age/lead:age/trail));
 const arc=lessMotion.matches?0:sign*(age<0?
  -1.18*(1-snap)-velocity*lead*p*p*(1-p):
  .95*finish+velocity*trail*p*(1-p)*(1-p));
 const drive=q*(.16+.84*snap)*(1-.32*finish);
 const lean=(cast?.17:.115)*drive;
 const angle=aim*.86+arc-lean;
 // Transfere o peso para a perna dianteira e acompanha o golpe com o ombro.
 g.translate(82,124);g.rotate(lean);g.translate(-82,-124);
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
// Disparo de abertura e sequência do arquivo rocket-burst, descontados 30 ms de entrada.
function rocketBeat(u,time){
 let age=time-u.burstAt;
 const src=typeof burstSources==='undefined'?null:burstSources.get(u);
 if(src?.startedAt!=null){
  const audible=mix45.getOutputTimestamp?.().contextTime;
  age=(audible>0?audible:mix45.currentTime)-src.startedAt;
 }else if(src?.play)age=src.currentTime-.03;
 if(age<.175)return age>=0?age:1;
 const shot=Math.floor((age+.002)/.0956);
 return shot>=0&&shot<=24?Math.max(0,age-shot*.0956):1;
}
function drawRocketPose(g,u,size,time,aim,cast,beat=null){
 const art=sprite(17,'idle',0,u.star);
 const release=u.releaseAt??u.motionStart+.11;
 const age=time-release;
 const raised=beat!==null?easeLimb(1+(time-u.burstAt)/.11)*(1-easeLimb(1-(u.rapidUntil-time)/.15)):easeLimb((time-u.motionStart)/Math.max(.03,release-u.motionStart))*(1-easeLimb((age-.12)/Math.max(.12,u.end-release-.12)));
 const kick=lessMotion.matches?0:beat!==null?.69*(1-easeLimb(beat/.093)):easeLimb(age/.055)*(1-easeLimb((age-.055)/.23));
 const back=kick*(cast?8:5);
 const tilt=Math.min(.90,Math.max(-.82,aim-.07))*raised-.065*kick;
 const barrel=[66,74,87,75,144,74,144,99,81,98,66,92];
 g.save();g.translate(-size.side/2,-size.foot);g.scale(size.side/144,size.side/144);
 g.translate(72,125);g.rotate(-kick*.048);g.translate(-72,-125);
 g.save();
 g.translate(76-back,84);g.rotate(tilt);g.translate(-76,-84);
 g.beginPath();
 for(let i=0;i<barrel.length;i+=2)g.lineTo(barrel[i],barrel[i+1]);
 g.closePath();g.save();g.clip();g.drawImage(art,0,0,144,144);g.restore();
 socket44(g,u,134,86);
 if(beat!==null&&beat<.082){
  g.save();g.translate(134,86);
  const light=1-easeLimb(beat/.082);
  g.globalCompositeOperation='lighter';g.globalAlpha=.85*light;
  const glow=g.createLinearGradient(-37,0,3,0);
  glow.addColorStop(0,'#e2490000');glow.addColorStop(1,'#ff9f32');
  g.fillStyle=glow;g.fillRect(-37,-2,38,3);
  muzzleFlash(g,{x:0,y:0},0,beat*1.4,'shell');
  g.restore();
 }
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
 pistolPose(g,u,frame,aim,point,recoil);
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
 // No primeiro quadro de deslocamento o impulso ainda é zero. Mantenha
 // a postura de decolagem para não intercalar uma passada terrestre.
 if(!active&&!launch&&takeoff)return null;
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
 const pitch=roll+.026*Math.sin(wave-.42)*(takeoff?launch:1)+launch*dy*.19;
 return {kind,charge,lift:preview?Math.min(Math.max(0,82-s.visible),lift*.56):lift,pitch,launch,clock,dx,dy,wave,color:airColors[u.id]||'#95eaff'};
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
 12:[78,84,76,82,62,104,43,109,7.3,'172637','bccedb'],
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
 // A velocidade horizontal do pé no contato é a mesma nos dois
 // segmentos. O calcanhar levanta primeiro e volta a assentar sem tranco.
 const follow=(1-support)/(Math.PI*support);
 return [-reach*(Math.cos(Math.PI*t)+follow*Math.sin(2*Math.PI*t)),span*(.16+.25*drive)*lift*lift*(1.24-.55*t),(.59+drive*.7)*lift*lift*(1.1-t)];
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
// Os recortes em coordenadas da folha não mudam com o nível ou a passada.
const strideShapes=new Map();
function strideTorso(id,cx,cy,r){
 if(strideShapes.has(id))return strideShapes.get(id);
 const torso=new Path2D();
 torso.moveTo(0,-1);torso.lineTo(144,-1);
 const edge=runningEdge[id];
 if(edge)for(let j=0;j<edge.length;j+=2)torso.lineTo(edge[j],edge[j+1]);
 else{
  torso.lineTo(144,cy);torso.lineTo(cx+r*1.9,cy);
  torso.quadraticCurveTo(cx,cy+r*1.94,cx-r*1.9,cy);torso.lineTo(0,cy)
 }
 torso.closePath();
 strideShapes.set(id,torso);
 return torso;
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
 if(id===12){
  // A cauda nasce no quadril e acompanha o balanço da passada.
  const endX=x-66,endY=y-17+push*7;
  g.save();g.lineCap='round';
  const tail=new Path2D();tail.moveTo(x,y-4);
  tail.bezierCurveTo(x-24,y+12+impact*5,x-42,endY-11,endX,endY);
  g.strokeStyle='#0d1427';g.lineWidth=3.2;g.stroke(tail);
  g.strokeStyle='#6599bf';g.lineWidth=1.6;g.stroke(tail);
  g.translate(endX,endY);g.rotate(-.46+.22*push);
  g.fillStyle='#5781a3';g.beginPath();g.moveTo(-8,0);g.lineTo(2,3.6);g.lineTo(0,0);g.lineTo(2,-3.6);g.closePath();g.fill();g.restore();
 }
 legStep(g,image,rig,false,(phase+.5)%1,drive,x,y,base);
 legStep(g,image,rig,true,phase,drive,x,y,base);
 // O ombro próximo recua quando o pé próximo avança. Quem empunha
 // uma arma com ambas as mãos mantém a empunhadura durante a passada.
 // A posição dos dois apoios muda com a velocidade. O balanço segue
 // a passada mesmo na transição entre a caminhada e a corrida.
 const swing=Math.cos(a+Math.PI*(.5-(.59-drive*.20))+.08),load=heavy?.78:1;
 const turn=(.031+.043*drive)*load*swing;
 g.translate(x,y);g.rotate(.033+drive*.095+impact*.026-turn*.62);
 g.scale(1-.035*push-turn*.58,1);g.translate(-cx,-cy);
 const torso=strideTorso(id,cx,cy,r);
 const arms=strideArms[id]||[];
 g.save();g.clip(torso);
 for(const arm of arms)g.clip(arm.cut,'evenodd');
 g.drawImage(image,0,0,144,144);
 g.restore();
 for(const {sx,sy,mask,amount} of arms){
  g.save();
  g.translate(sx,sy);g.rotate(swing*amount*load*(.54+.46*drive));g.translate(-sx,-sy);
  g.clip(torso);g.clip(mask);g.drawImage(image,0,0,144,144);
  g.restore();
 }
 if(id===36||id===59)strideWebArm(g,image,id,swing,drive);
 if(id===12){
  const ex=93-17*swing,ey=84-6*swing*swing;
  const wx=ex+13-7*swing,wy=ey-14+10*swing;
  gaitBone(g,image,94,65,ex,ey,94,69,84,91,5.8,'132135',false);
  gaitBone(g,image,ex,ey,wx,wy,84,91,82,111,4.9,'253148',true);
  hand84(g,wx,wy,Math.atan2(wy-ey,wx-ex),4.4,['#1e2538','#c3dfeb','#fff','#728397']);
 }
 g.restore();
}
// As poses de três apoios deixam a palma no chão. Durante a corrida,
// o cotovelo flexiona e a mão acompanha o antebraço, livre das pernas.
function strideWebArm(g,img,id,swing,drive){
 const gwen=id===36;
 const [sx,sy,ex,ey,wx,wy,palm]=gwen?[103,62,113,87,117,123,'dbcfd5']:[68,64,62,88,50,117,'bb3632'];
 const radius=gwen?5.6:6,angle=swing*(.39+.18*drive)-.14;
 const elbowX=sx+26*Math.sin(angle),elbowY=sy+26*Math.cos(angle);
 const forearm=angle*.88+.18+.15*drive;
 const handX=elbowX+25*Math.cos(forearm),handY=elbowY-25*Math.sin(forearm);
 gaitBone(g,img,sx,sy,elbowX,elbowY,sx,sy,ex,ey,radius,gwen?'623857':'b63b31',false);
 gaitBone(g,img,elbowX,elbowY,handX,handY,ex,ey,wx,wy,radius*.83,palm,true);
 g.save();g.translate(handX,handY);g.rotate(-forearm-Math.atan2(wy-ey,wx-ex));
 g.translate(-wx,-wy);g.beginPath();
 if(gwen)g.rect(wx-10,wy-2,22,16);
 else{
  g.moveTo(47,115);g.lineTo(61,115);g.lineTo(61,133);
  g.lineTo(40,133);g.lineTo(40,121);g.lineTo(47,119);g.closePath();
 }
 g.clip();
 g.drawImage(img,0,0,144,144);g.restore();
}
const armPivot={0:[55,37,46,73],8:[57,39,50,72],11:[59,43,53,68],39:[68,43,60,67],64:[64,44,57,66],69:[64,39,54,65]};


// Pivô do ombro, amplitude com sinal e recorte do braço na pose de repouso.
// As lâminas e os anéis giram com a mão. A outra mão segue a fase oposta.
const strideArms={};
function strideArm(id,sx,sy,amount,...outline){
 const mask=new Path2D();
 mask.moveTo(outline[0],outline[1]);
 for(let k=2;k<outline.length;k+=2)mask.lineTo(outline[k],outline[k+1]);
 mask.closePath();
 const cut=new Path2D(mask);cut.rect(0,0,144,144);
 (strideArms[id]??=[]).push({sx,sy,amount,mask,cut});
}
for(const [id,[x,y,ex,ey]] of Object.entries(armPivot)){
 strideArm(id,x-5,y+3,.36,0,y,x,y,ex,ey,0,ey);
}
strideArm(16,55,44,.24,25,39,50,39,57,48,56,71,25,67);
strideArm(16,82,45,-.20,80,51,85,40,87,13,104,13,112,66,92,67);
strideArm(26,57,40,-.48,24,16,57,16,54,34,60,44,48,54,23,48);
strideArm(26,87,44,-.49,84,48,92,39,122,63,116,79,89,78,92,57);
strideArm(30,56,42,.42,40,34,52,34,61,45,59,67,46,73,38,62);
strideArm(30,85,43,-.32,81,48,90,34,109,60,93,67,86,64);
strideArm(12,75,45,-.22,32,10,56,10,79,39,75,49,31,37);
strideArm(29,56,43,-.22,9,9,75,9,58,29,58,48,24,63);
strideArm(31,62,37,.25,4,19,56,22,62,42,45,47,40,72,5,72);
strideArm(34,58,45,.26,11,27,50,32,60,47,45,75,10,75);
strideArm(34,84,43,-.30,81,47,89,36,118,41,118,73,96,73);
strideArm(45,54,45,.33,14,32,48,32,56,46,47,89,17,89);
strideArm(45,86,43,-.22,83,48,95,36,111,24,136,24,136,67,103,69);
strideArm(83,57,46,.34,10,28,48,36,58,51,47,65,50,90,18,87);
strideArm(83,88,47,-.34,85,52,99,39,131,71,123,91,96,89,94,65);
strideArm(2,88,57,-.30,85,55,100,51,139,58,139,108,99,96,83,79);
strideArm(3,86,44,-.43,85,43,96,37,134,45,134,68,94,63);
strideArm(5,54,34,-.26,30,10,73,10,60,28,50,41,31,39);
strideArm(8,83,45,-.38,84,46,93,38,116,68,102,79,87,57);
strideArm(9,51,50,.24,0,40,42,39,53,54,46,65,47,79,48,108,34,108,0,80);
strideArm(9,101,55,-.20,98,58,107,47,144,93,141,123,115,117,104,78);
strideArm(10,100,42,-.34,94,45,105,37,130,50,125,80,100,76,98,56);
strideArm(11,75,43,-.36,75,45,83,40,112,41,110,64,84,61);
strideArm(15,75,41,-.19,47,9,77,12,81,40,70,46,48,33);
strideArm(18,66,47,.33,0,33,60,40,69,51,52,78,0,110);
strideArm(19,58,47,-.26,34,8,86,8,70,30,62,42,58,54,31,53);
strideArm(20,51,48,.29,6,35,46,42,55,54,43,63,39,103,5,101);
strideArm(20,86,51,-.29,82,56,91,48,123,87,116,101,96,97);
strideArm(21,78,52,-.38,76,54,83,46,113,60,110,77,94,76);
strideArm(22,61,49,.42,20,40,56,43,62,53,53,65,19,73);
strideArm(22,84,48,-.33,84,53,92,39,97,19,126,17,125,69,93,68);
strideArm(25,84,53,-.32,82,57,92,48,135,43,135,83,96,80);
strideArm(27,80,43,-.42,78,46,88,39,113,67,103,80,81,56);
strideArm(28,87,42,-.30,86,47,94,40,95,29,118,27,117,67,95,64);
strideArm(35,90,52,-.26,87,58,96,51,124,59,116,89,94,83);
strideArm(36,73,44,-.24,0,20,68,26,78,37,69,50,0,54);
strideArm(42,69,44,.24,0,35,60,39,70,47,52,60,36,88,0,88);
strideArm(44,87,77,-.31,84,79,93,72,138,72,137,102,96,91);
strideArm(46,63,48,-.30,36,29,55,29,67,51,52,65,36,59);
strideArm(59,53,46,-.30,0,11,30,13,57,40,50,50,0,43);
strideArm(62,84,44,-.26,82,48,89,39,93,14,116,13,116,58,90,58);
strideArm(70,61,48,.39,18,37,58,41,64,52,47,65,18,65);
strideArm(73,63,46,.16,35,40,62,40,66,48,65,76,40,77);
strideArm(89,56,45,.38,4,35,50,39,57,54,37,72,3,77);
strideArm(89,96,44,-.38,94,51,101,38,128,39,129,83,96,84,95,61);
strideArm(90,66,47,.31,29,44,59,44,66,54,47,73,26,71);
// Contorno inferior do tronco. Preserva objetos e braços que passam da cintura.
const runningEdge={
 0:[144,99,99,86,84,65,75,65,67,71,53,65,47,61,45,73,0,73],
 7:[144,98,99,92,84,75,65,78,53,86,35,79,0,79],
 2:[144,102,106,91,89,80,78,74,70,83,54,85,43,77,0,73],
 9:[144,118,115,116,100,67,84,68,71,75,57,69,51,65,46,75,46,105,35,105,27,88,0,76],
 10:[144,81,100,78,96,60,84,62,74,74,65,76,57,65,50,56,0,56],
 12:[144,72,103,72,95,76,84,87,75,91,68,79,69,51,0,51],
 15:[144,83,102,83,82,89,74,88,63,79,0,76],
 18:[144,71,91,70,79,77,70,72,57,74,10,113,0,113],
 19:[144,114,114,99,97,83,82,80,72,88,56,83,0,76],
 20:[144,99,97,99,86,69,75,71,69,76,57,70,48,62,40,72,37,99,0,97],
 26:[144,82,94,78,84,66,80,73,71,80,60,75,55,67,0,68],
 31:[144,85,99,80,70,64,57,66,49,52,39,76,0,76],
 36:[144,66,99,66,88,72,77,84,69,92,59,90,52,83,54,70,0,60],
 42:[144,70,71,70,59,71,34,91,0,89],
 45:[144,76,81,73,69,80,53,73,46,89,0,89],
 48:[144,96,87,90,68,69,50,75,0,69],
 49:[144,80,74,78,57,76,50,127,40,127,0,99],
 53:[144,80,100,66,70,70,54,62,0,65],
 54:[144,135,117,134,47,81,32,71,0,71],
 59:[144,71,74,74,68,84,60,93,48,90,43,82,0,78],
 60:[144,103,106,98,70,86,54,82,0,79],
 63:[144,76,93,69,72,74,52,74,39,95,0,101],
 65:[144,110,102,84,84,76,65,79,44,84,0,102],
 66:[144,88,107,83,90,86,75,82,40,106,0,95],
 78:[144,115,108,126,99,90,75,87,63,86,38,109,0,96],
 83:[144,91,101,85,95,65,83,67,72,77,59,68,55,60,48,84,0,84],
 89:[144,98,106,91,94,67,77,77,56,68,0,67]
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


// Projeção lateral dos quatro clipes FBX fornecidos. Tempo em quadros a 30 Hz.
const poses84=[
[0,1,96,-3,-55,-5,-40,10,-22,25,-36,-4,-35,12,-15,16,-36,23,44,17,87,3,47,-18,87],
[1,1,96,-2,-55,-5,-40,10,-22,25,-36,-3,-36,13,-15,16,-36,23,44,16,87,3,47,-18,87],
[2,2,96,-2,-55,-5,-40,10,-22,25,-36,-3,-36,14,-15,17,-37,22,44,16,87,3,47,-18,87],
[3,2,96,-1,-55,-5,-40,10,-22,25,-37,-2,-36,15,-16,18,-37,22,44,16,87,3,48,-19,87],
[4,2,95,-1,-55,-5,-40,10,-22,25,-37,-1,-36,17,-17,20,-38,22,44,16,87,3,48,-19,87],
[5,2,95,-1,-55,-5,-40,10,-22,25,-36,-1,-36,18,-17,24,-38,22,44,16,86,3,47,-19,86],
[6,2,95,-1,-55,-5,-40,10,-22,25,-36,0,-37,20,-17,27,-38,23,43,16,86,4,47,-19,86],
[7,2,94,0,-55,-5,-40,10,-21,26,-35,1,-37,20,-17,28,-37,23,43,16,85,5,47,-19,85],
[8,2,93,1,-55,-5,-39,10,-21,26,-35,2,-37,20,-17,28,-37,24,42,16,85,6,47,-18,84],
[9,2,93,2,-55,-5,-39,9,-20,26,-34,2,-37,19,-16,27,-37,25,42,16,84,6,46,-19,84],
[10,3,92,2,-55,-5,-39,8,-19,25,-34,1,-36,16,-15,24,-36,27,42,15,84,5,46,-19,84],
[11,4,93,1,-55,-4,-39,6,-18,26,-32,-2,-36,13,-15,21,-36,27,44,14,84,3,45,-20,84],
[12,5,93,0,-55,-3,-39,5,-20,28,-28,-6,-36,9,-15,18,-37,25,46,14,83,-1,44,-21,84],
[13,6,93,0,-55,0,-39,8,-23,34,-25,-8,-37,4,-16,16,-37,23,47,15,81,-5,43,-22,84],
[14,7,93,1,-55,4,-39,15,-26,42,-23,-10,-37,-1,-18,14,-37,20,48,17,80,-8,42,-23,84],
[15,7,93,3,-55,9,-39,26,-29,53,-24,-10,-38,-6,-21,12,-38,18,48,19,79,-9,42,-23,84],
[16,7,92,5,-55,14,-39,37,-30,64,-25,-10,-39,-11,-25,10,-38,16,48,19,79,-10,41,-22,84],
[17,7,92,7,-55,17,-39,44,-31,69,-26,-10,-39,-14,-27,9,-38,16,48,19,79,-11,40,-22,84],
[18,7,92,7,-55,19,-39,46,-31,69,-27,-10,-39,-15,-27,8,-38,16,47,19,79,-11,40,-21,84],
[19,6,92,6,-55,19,-39,46,-30,67,-27,-10,-39,-15,-25,8,-38,18,47,19,79,-10,40,-21,84],
[20,6,93,5,-55,18,-39,44,-28,65,-26,-11,-38,-15,-24,8,-37,19,47,19,80,-9,41,-20,84],
[21,6,93,4,-55,17,-40,42,-27,63,-25,-11,-38,-14,-22,8,-37,20,47,19,80,-9,41,-20,84],
[22,5,94,2,-55,15,-40,39,-25,60,-25,-12,-38,-13,-20,8,-37,21,47,20,81,-8,42,-20,85],
[23,5,94,1,-55,13,-40,36,-24,56,-25,-12,-37,-12,-19,8,-36,22,47,20,82,-7,43,-19,86],
[24,4,95,-1,-55,10,-40,32,-23,51,-26,-13,-37,-10,-18,9,-35,23,47,20,83,-6,44,-18,86],
[25,3,96,-2,-55,7,-40,28,-23,47,-28,-13,-36,-8,-17,10,-35,24,46,20,84,-5,45,-18,87],
[26,2,97,-3,-55,5,-40,25,-22,42,-30,-12,-36,-5,-16,10,-35,24,46,20,85,-4,45,-17,88],
[27,1,97,-3,-55,2,-40,22,-22,38,-31,-12,-35,-3,-15,11,-34,24,46,19,86,-3,46,-17,89],
[28,1,98,-4,-55,0,-40,19,-22,34,-32,-11,-35,-1,-15,12,-34,23,46,18,88,-3,47,-17,89],
[29,0,98,-5,-55,-2,-40,16,-22,31,-33,-10,-35,1,-14,12,-33,22,46,17,89,-2,47,-16,89],
[30,0,98,-5,-55,-3,-39,14,-21,29,-34,-9,-35,3,-14,13,-33,22,46,17,89,-1,47,-16,89],
[31,0,97,-5,-55,-4,-39,13,-21,28,-34,-9,-35,4,-14,14,-33,22,46,17,88,0,47,-16,88],
[32,0,97,-5,-55,-5,-39,11,-21,27,-34,-8,-35,6,-14,15,-33,23,45,17,88,2,47,-16,88],
[33,0,96,-5,-55,-5,-39,10,-21,26,-35,-7,-35,7,-14,15,-34,23,45,17,88,3,47,-16,88],
[34,0,96,-5,-55,-6,-39,9,-21,26,-35,-6,-35,8,-14,15,-34,22,45,17,87,3,47,-16,87],
[35,0,96,-4,-55,-6,-40,9,-21,26,-35,-6,-35,9,-14,15,-34,23,44,17,87,4,47,-16,87],
[36,0,96,-4,-55,-5,-40,9,-21,26,-35,-5,-35,10,-14,16,-35,23,44,17,87,4,47,-17,87],
[37,1,96,-3,-55,-5,-40,10,-21,26,-35,-5,-35,11,-14,16,-35,23,44,17,87,3,47,-17,87],
[38,1,96,-3,-55,-5,-40,10,-22,25,-36,-4,-35,12,-15,16,-36,23,44,17,87,3,47,-18,87]
];
const kick84=[
[0,2,87,20,-46,-2,-36,-20,-15,8,-6,19,-35,14,-13,30,8,-26,42,-45,78,35,35,41,77],
[2,3,87,20,-46,-2,-36,-21,-16,7,-9,19,-34,15,-13,29,8,-25,43,-45,78,35,35,40,77],
[4,4,87,18,-47,-3,-35,-14,-11,14,-9,19,-33,15,-12,27,7,-24,43,-46,78,34,35,39,77],
[6,6,86,17,-48,-3,-35,-4,-8,24,-2,17,-33,16,-9,26,5,-26,43,-49,77,34,34,36,76],
[8,13,86,15,-49,-3,-35,-6,-11,14,6,15,-35,19,-8,32,4,-30,43,-55,77,33,35,30,76],
[10,21,88,12,-51,-5,-36,-12,-14,-20,8,14,-37,25,-13,44,4,-25,45,-54,75,31,37,22,78],
[12,29,90,11,-51,-7,-37,-27,-23,-48,-9,14,-38,30,-26,53,-12,-20,43,-41,72,26,40,16,79],
[14,36,91,13,-47,-7,-36,-35,-34,-64,-32,16,-39,31,-38,50,-33,-14,37,-19,70,24,38,15,73],
[16,42,89,14,-43,-6,-33,-31,-39,-59,-42,18,-37,23,-39,38,-30,-7,33,-4,72,23,34,21,71],
[18,48,85,13,-42,-7,-31,-29,-31,-56,-21,17,-34,16,-27,30,-4,-3,35,0,75,23,35,26,74],
[20,54,82,9,-46,-12,-33,-28,-11,-37,5,13,-34,18,-9,31,7,-4,35,-5,73,24,36,21,73],
[22,61,85,0,-50,-18,-37,-26,-23,-3,-32,12,-39,33,-20,24,-30,-9,38,-12,75,21,41,15,76],
[24,70,99,-8,-51,-24,-35,-18,-34,5,-50,5,-44,31,-41,15,-51,-17,46,-19,86,16,48,10,86],
[26,76,119,-13,-49,-28,-31,-16,-29,1,-41,0,-43,27,-34,21,-44,-11,49,-14,90,15,46,11,85],
[28,81,133,-16,-45,-30,-28,-19,-22,-4,-27,-3,-41,23,-30,23,-34,-11,44,1,79,11,34,17,67],
[30,86,143,-19,-39,-33,-23,-27,-10,-16,-5,-6,-39,19,-27,19,-24,-20,33,9,57,2,10,20,38],
[32,94,150,-23,-31,-36,-18,-37,1,-30,14,-10,-34,14,-21,10,-12,-30,27,12,36,-8,-10,21,15],
[34,100,153,-28,-28,-38,-13,-45,8,-42,24,-15,-31,7,-18,0,-5,-24,29,20,27,-8,-7,28,7],
[36,101,150,-35,-26,-40,-11,-52,13,-57,34,-20,-31,1,-16,-12,-5,-16,32,27,29,3,-1,36,11],
[38,100,141,-43,-26,-37,-13,-50,11,-61,37,-22,-30,-6,-12,-26,-1,-18,35,27,36,16,7,50,12],
[40,96,130,-50,-23,-36,-11,-47,12,-59,38,-28,-27,-17,-6,-41,8,-27,35,14,53,28,12,62,10],
[42,91,117,-54,-17,-34,-6,-44,17,-55,42,-35,-24,-31,-5,-54,12,-24,40,-7,80,36,10,69,1],
[44,84,100,-52,-11,-30,-2,-38,22,-52,46,-39,-22,-47,-3,-65,17,-11,47,-13,89,38,7,66,-3],
[46,77,82,-49,-1,-25,3,-31,29,-46,52,-40,-13,-53,9,-70,30,-24,37,-2,73,32,10,57,2],
[48,68,71,-44,12,-20,8,-25,35,-37,60,-44,-1,-52,26,-57,52,-21,35,7,62,11,28,48,16],
[50,60,63,-38,18,-17,8,-12,35,-30,57,-42,5,-47,32,-51,58,-15,35,16,55,-14,36,31,31],
[52,52,57,-28,14,-8,4,-3,31,-22,52,-36,2,-41,25,-44,52,-3,36,24,48,-27,34,-4,39],
[54,43,52,-14,6,5,-1,4,27,-14,47,-26,-4,-36,16,-39,44,12,35,24,39,-32,25,-40,40],
[56,33,49,5,0,18,-4,11,23,-4,44,-12,-8,-29,9,-31,36,26,27,23,37,-33,20,-57,38],
[58,24,49,24,-5,29,-4,22,21,9,39,3,-10,-19,5,-24,32,38,15,29,39,-25,25,-56,36],
[60,15,51,38,-7,37,-6,32,19,24,38,16,-11,-7,4,-13,31,42,7,39,41,-16,29,-50,38],
[62,8,52,46,-10,41,-9,41,18,39,40,25,-12,2,4,-4,30,43,4,46,42,-10,31,-45,41],
[64,4,52,49,-12,43,-13,46,15,48,40,28,-13,8,5,0,31,43,2,50,42,-6,33,-41,40],
[66,2,50,49,-14,44,-14,49,13,53,39,28,-14,9,5,1,32,43,1,52,40,-4,32,-39,39],
[68,1,50,48,-17,44,-15,51,11,57,37,26,-17,10,5,3,32,43,0,53,39,-4,31,-38,38],
[70,1,50,47,-20,44,-17,53,8,60,33,23,-20,10,4,4,31,43,1,54,40,-4,29,-38,39],
[72,1,52,44,-24,42,-20,54,3,63,27,21,-23,9,2,6,30,44,3,54,43,-6,28,-37,41],
[74,1,56,42,-29,39,-24,52,-3,65,19,19,-25,10,0,7,28,45,6,54,47,-7,29,-38,45],
[76,2,62,39,-34,34,-29,47,-10,63,11,17,-29,8,-3,9,25,45,11,53,52,-9,30,-38,49],
[78,2,68,36,-38,29,-32,39,-15,58,5,14,-31,6,-5,11,23,45,17,53,59,-6,30,-38,51],
[80,1,74,32,-42,25,-34,31,-16,51,3,11,-33,3,-7,11,20,43,23,53,65,-4,33,-37,58],
[82,0,78,29,-45,22,-35,26,-17,48,-1,7,-34,-1,-9,9,17,41,27,54,68,-5,37,-38,65],
[84,1,80,25,-47,20,-36,22,-17,45,-4,4,-35,-6,-10,7,15,41,28,54,70,-10,38,-41,69],
[86,1,80,22,-48,19,-37,17,-18,42,-7,2,-36,-8,-11,6,13,41,29,53,70,-11,38,-41,69],
[87,1,80,21,-49,18,-37,15,-18,41,-8,1,-37,-9,-12,6,12,41,29,53,71,-11,38,-41,69]
];
const web84=[
[0,2,217,13,-54,7,-41,32,-54,47,-76,16,-37,32,-59,39,-85,-40,33,-81,17,0,49,-39,71],
[2,19,210,13,-54,6,-42,32,-55,47,-76,16,-38,35,-59,40,-85,-35,39,-78,27,-8,50,-44,75],
[4,41,201,11,-55,5,-42,29,-56,44,-79,15,-39,32,-61,36,-87,-37,36,-82,30,-11,49,-48,74],
[6,65,195,7,-55,2,-42,25,-59,40,-82,13,-40,28,-63,33,-90,-38,36,-83,38,-13,49,-51,72],
[8,89,191,4,-55,-1,-42,20,-60,36,-83,11,-40,26,-64,28,-91,-35,38,-78,54,-15,49,-52,73],
[10,113,189,0,-55,-4,-41,16,-61,31,-83,9,-41,24,-64,23,-92,-16,48,-56,70,-16,48,-53,74],
[12,138,189,-3,-55,-7,-41,14,-59,27,-83,7,-41,23,-64,18,-91,6,48,-21,84,-14,49,-48,77],
[14,161,192,-7,-55,-11,-41,12,-57,23,-81,2,-41,20,-62,15,-89,25,39,18,83,6,51,-28,80],
[16,184,198,-14,-54,-15,-40,11,-53,18,-77,-6,-40,16,-58,11,-84,40,21,50,63,32,40,7,76],
[18,210,206,-20,-51,-18,-37,8,-48,10,-71,-13,-37,11,-52,4,-79,44,0,67,38,47,19,39,62],
[20,239,216,-25,-48,-22,-34,5,-44,2,-67,-17,-34,7,-48,-3,-74,37,-19,69,13,49,-1,61,42],
[22,268,226,-29,-45,-24,-31,2,-42,-5,-63,-21,-30,3,-46,-11,-70,29,-27,68,-5,47,-13,76,21],
[24,297,234,-34,-40,-27,-27,-2,-40,-11,-62,-24,-26,-2,-44,-18,-67,28,-27,70,-11,44,-21,82,4],
[26,326,246,-39,-35,-31,-23,-7,-38,-17,-59,-27,-22,-6,-41,-26,-61,30,-22,71,-5,39,-27,80,-9],
[28,354,260,-45,-30,-36,-19,-11,-34,-20,-56,-30,-20,-8,-36,-29,-55,33,-13,68,8,36,-28,79,-14],
[30,380,276,-49,-26,-40,-15,-18,-32,-21,-55,-33,-19,-9,-33,-32,-51,36,1,66,24,34,-26,76,-15],
[32,407,294,-51,-23,-43,-11,-24,-29,-23,-52,-35,-18,-12,-33,-34,-50,36,15,62,43,36,-18,74,-1],
[34,433,310,-51,-23,-42,-11,-27,-22,-24,-48,-34,-19,-19,-39,-42,-54,31,30,55,60,41,-6,73,17],
[36,459,319,-48,-27,-39,-12,-29,-17,-23,-43,-31,-27,-28,-52,-53,-61,24,42,46,75,44,8,74,34],
[38,483,323,-47,-30,-36,-13,-27,-21,-19,-39,-31,-33,-39,-59,-63,-70,11,47,25,81,41,21,75,48],
[40,506,322,-42,-35,-35,-15,-27,-13,-18,-28,-27,-40,-42,-63,-63,-79,-5,48,3,81,41,30,74,59],
[42,524,321,-36,-38,-33,-19,-32,-6,-22,-13,-20,-45,-19,-72,-37,-81,-18,46,-15,81,37,36,72,64],
[44,540,316,-29,-40,-30,-22,-40,-3,-34,-4,-11,-45,11,-62,9,-76,-28,40,-30,76,35,39,67,70],
[46,555,309,-21,-39,-26,-25,-44,-5,-42,6,-2,-41,25,-47,43,-52,-36,32,-42,69,25,38,56,68],
[48,567,304,-18,-37,-24,-27,-43,-6,-46,12,2,-36,28,-29,50,-22,-40,27,-52,63,19,31,44,63],
[50,577,297,-20,-35,-24,-27,-43,-7,-47,16,1,-33,24,-18,41,-2,-43,21,-59,58,15,25,33,57],
[52,585,291,-24,-33,-26,-26,-42,-6,-48,19,-2,-29,19,-12,32,9,-46,17,-67,52,12,19,24,50],
[54,592,286,-28,-30,-28,-25,-41,-4,-48,20,-6,-26,12,-5,24,18,-46,14,-73,47,9,15,18,45],
[56,596,283,-33,-25,-31,-23,-40,-3,-48,21,-9,-22,9,-2,16,24,-47,13,-77,43,5,13,13,41],
[58,599,282,-35,-22,-34,-22,-38,-2,-47,23,-11,-20,7,1,7,28,-47,14,-79,42,1,12,11,40],
[60,599,282,-36,-21,-35,-22,-36,0,-46,24,-12,-19,7,1,-2,27,-47,14,-80,43,-1,12,10,40],
[62,598,283,-37,-21,-35,-22,-35,0,-44,26,-12,-19,6,1,-8,25,-47,14,-79,43,-1,12,10,40],
[64,598,283,-36,-22,-34,-24,-33,0,-42,25,-11,-20,7,0,-11,21,-47,14,-79,44,1,12,11,41],
[66,597,284,-35,-24,-33,-25,-32,-3,-41,21,-10,-22,9,-3,-12,17,-48,13,-78,45,2,13,12,42],
[68,597,285,-34,-26,-32,-27,-32,-6,-40,18,-9,-24,11,-5,-10,13,-48,13,-78,45,4,14,11,42],
[70,597,285,-33,-28,-31,-29,-31,-7,-40,16,-9,-25,13,-8,-7,12,-49,13,-78,46,4,14,11,42],
[72,597,285,-33,-30,-30,-30,-31,-8,-40,15,-9,-26,14,-10,-6,11,-49,13,-78,46,4,14,11,42],
[73,597,285,-33,-31,-30,-31,-31,-8,-41,15,-9,-26,14,-10,-6,11,-49,13,-79,46,3,14,11,42]
];
const bow84=[
[0,0,100,-3,-55,12,-39,19,-12,29,15,-18,-36,-27,-10,-24,13,17,50,20,92,-15,50,-25,92],
[3,0,100,-2,-55,12,-39,19,-12,28,15,-18,-36,-27,-10,-24,12,17,50,20,92,-15,50,-25,92],
[6,0,100,-2,-55,12,-39,20,-12,28,15,-17,-37,-29,-11,-29,9,18,50,20,92,-15,50,-25,92],
[9,0,100,-1,-55,13,-39,20,-12,29,15,-17,-37,-34,-17,-42,-7,18,50,20,91,-14,50,-25,91],
[12,0,100,-2,-55,13,-39,21,-12,30,14,-18,-38,-40,-28,-49,-34,18,50,20,91,-14,50,-25,91],
[15,0,99,-3,-55,12,-39,21,-13,32,14,-19,-38,-42,-39,-47,-57,19,50,20,90,-13,50,-25,90],
[18,0,98,-4,-55,12,-39,22,-13,33,13,-19,-39,-43,-44,-40,-70,20,49,20,89,-12,49,-24,89],
[21,0,95,-4,-55,12,-39,22,-13,33,13,-19,-39,-42,-46,-32,-72,21,49,20,87,-12,49,-24,87],
[24,-1,95,-3,-55,12,-39,21,-12,32,14,-18,-39,-41,-44,-24,-66,23,48,21,86,-12,49,-24,86],
[27,-1,97,-1,-55,13,-38,21,-11,31,15,-18,-40,-37,-48,-20,-65,22,49,21,88,-12,50,-24,88],
[30,-1,100,1,-55,12,-37,21,-11,32,16,-16,-44,-36,-59,-18,-77,20,50,21,91,-12,50,-24,91],
[33,-2,100,1,-55,11,-36,23,-11,36,14,-15,-47,-21,-70,0,-89,20,50,21,91,-12,51,-24,91],
[36,-2,100,3,-54,11,-35,24,-10,37,14,-13,-47,3,-65,32,-66,21,49,21,91,-12,50,-23,91],
[39,-1,99,7,-54,13,-34,24,-9,37,15,-9,-47,14,-48,38,-31,21,49,21,91,-12,50,-24,90],
[42,0,99,12,-53,15,-33,24,-8,36,16,-5,-45,14,-32,31,-9,21,49,20,90,-12,49,-25,90],
[45,1,99,16,-51,16,-33,25,-7,35,17,-3,-44,10,-23,26,-1,21,49,19,91,-12,49,-25,89],
[48,2,99,20,-50,18,-32,25,-6,34,18,0,-42,9,-18,28,0,21,49,19,91,-12,49,-26,89],
[51,2,98,23,-48,20,-32,26,-5,36,19,1,-42,5,-15,27,-1,22,48,19,90,-11,48,-26,88],
[54,2,96,24,-47,22,-31,28,-4,39,20,1,-42,3,-15,27,-2,24,46,20,88,-10,47,-25,86],
[57,1,95,22,-47,22,-31,32,-5,45,18,-1,-42,-1,-15,25,-5,25,46,20,86,-10,46,-24,85],
[60,0,94,19,-49,23,-33,38,-9,55,10,-3,-42,-5,-17,23,-12,26,45,21,85,-10,46,-23,85],
[63,-1,94,15,-51,21,-36,43,-19,64,-5,-7,-43,-4,-23,25,-23,25,46,22,85,-11,46,-22,85],
[66,-2,95,10,-53,19,-40,45,-31,69,-27,-10,-44,-3,-35,25,-37,25,47,23,86,-11,47,-21,86],
[69,-3,97,6,-54,16,-44,44,-43,70,-44,-12,-45,-7,-46,21,-48,23,48,24,88,-11,49,-21,88],
[72,-3,99,2,-55,12,-45,40,-49,68,-52,-15,-45,-14,-51,14,-53,20,49,23,90,-12,50,-22,90],
[75,-3,99,-1,-55,10,-45,38,-50,66,-54,-17,-44,-22,-54,6,-54,19,49,23,91,-12,50,-22,91],
[78,-3,99,-2,-55,10,-46,38,-48,66,-53,-18,-43,-29,-53,0,-54,19,49,23,90,-12,50,-22,90],
[81,-3,98,-1,-55,10,-46,39,-46,67,-50,-17,-43,-34,-54,-5,-55,20,49,23,90,-12,49,-21,89],
[84,-3,99,-1,-55,11,-45,39,-44,67,-48,-17,-43,-35,-55,-6,-56,19,49,23,90,-12,49,-22,90],
[87,-3,99,-1,-56,11,-45,39,-43,68,-46,-17,-43,-34,-55,-5,-56,18,50,22,90,-13,50,-22,90],
[90,-2,99,-1,-56,12,-45,40,-42,68,-44,-17,-43,-33,-55,-4,-55,17,50,22,91,-13,50,-22,91],
[93,-2,100,0,-56,12,-45,40,-42,69,-45,-16,-43,-32,-55,-3,-54,17,50,22,91,-14,50,-23,91],
[96,-1,100,0,-56,12,-45,41,-42,69,-44,-16,-43,-34,-55,-5,-55,17,50,21,91,-14,50,-23,91],
[99,-1,100,1,-55,14,-44,42,-40,70,-42,-16,-44,-36,-54,-8,-58,17,50,21,91,-14,50,-24,91],
[102,-1,100,2,-55,15,-43,43,-39,71,-41,-15,-44,-36,-54,-8,-58,18,50,21,91,-14,50,-23,91],
[105,-1,100,3,-55,15,-43,43,-39,72,-40,-14,-44,-35,-54,-8,-57,17,50,21,91,-14,50,-23,91],
[108,-1,100,2,-55,15,-43,43,-39,72,-40,-14,-44,-35,-54,-8,-57,17,50,20,91,-14,50,-24,91],
[111,0,100,2,-55,15,-43,43,-39,71,-41,-15,-43,-36,-54,-8,-56,17,50,20,91,-14,50,-24,91],
[114,0,100,2,-55,14,-43,42,-39,71,-41,-15,-43,-36,-53,-8,-56,17,50,20,91,-14,50,-25,90],
[117,0,100,1,-55,14,-43,42,-38,70,-40,-16,-43,-37,-51,-8,-54,17,50,19,91,-14,50,-25,90],
[120,0,100,1,-55,13,-43,40,-35,69,-35,-16,-42,-39,-45,-11,-48,18,50,19,91,-14,50,-25,90],
[123,0,100,1,-55,13,-42,38,-31,66,-27,-17,-41,-40,-37,-13,-37,18,50,19,91,-14,50,-25,90],
[126,0,100,1,-55,12,-41,35,-27,63,-19,-17,-40,-40,-30,-14,-28,18,50,19,91,-14,50,-25,90],
[129,0,100,0,-55,13,-41,32,-23,59,-11,-17,-39,-39,-24,-15,-18,18,50,19,91,-14,50,-25,90],
[132,0,100,0,-56,13,-40,30,-19,54,-4,-17,-38,-36,-19,-16,-8,18,50,19,91,-14,50,-25,90],
[135,0,100,-1,-55,13,-39,27,-16,48,3,-17,-37,-33,-15,-17,1,18,50,20,91,-14,50,-25,91],
[138,0,100,-1,-55,12,-39,25,-15,43,8,-17,-37,-29,-12,-20,8,18,50,20,91,-15,50,-25,91],
[141,0,100,-2,-55,12,-39,23,-14,37,11,-17,-36,-27,-11,-22,11,18,50,20,91,-15,50,-25,91],
[144,0,100,-2,-55,12,-39,21,-13,33,13,-17,-36,-27,-10,-23,12,18,50,20,92,-15,50,-25,91],
[147,0,100,-3,-55,12,-39,20,-12,31,14,-18,-36,-27,-10,-23,12,17,50,20,92,-15,50,-25,91],
[150,0,100,-3,-55,12,-39,19,-12,29,15,-18,-36,-27,-10,-24,13,17,50,20,92,-15,50,-25,92]
];
const shot84=[
[0,6,91,6,-54,9,-41,33,-27,52,-39,-11,-39,11,-25,32,-40,31,42,51,81,-25,46,-51,82],
[1,6,91,7,-54,10,-41,33,-27,53,-39,-10,-39,12,-26,33,-40,31,42,51,81,-25,46,-51,82],
[2,6,91,7,-54,10,-41,33,-27,54,-39,-10,-39,13,-26,33,-40,31,42,51,81,-25,46,-52,82],
[3,6,91,7,-54,10,-41,33,-27,54,-39,-10,-39,13,-26,33,-40,31,42,51,81,-25,46,-51,82],
[4,6,92,7,-54,10,-41,32,-26,51,-39,-10,-39,11,-25,31,-39,31,42,52,81,-25,46,-51,82],
[5,6,91,6,-54,9,-41,32,-26,49,-39,-11,-39,10,-23,29,-38,31,42,52,81,-26,45,-51,82],
[6,6,91,5,-55,8,-41,32,-27,48,-41,-11,-38,9,-23,27,-38,31,42,52,81,-25,45,-51,82],
[7,6,91,4,-55,7,-41,31,-28,48,-42,-12,-38,8,-23,26,-39,32,42,52,81,-25,45,-51,82],
[8,6,92,3,-55,6,-41,31,-28,47,-42,-13,-38,8,-23,26,-39,32,42,52,81,-24,45,-50,82],
[9,6,92,3,-55,7,-41,31,-28,47,-42,-13,-38,8,-23,26,-39,32,42,52,81,-24,45,-50,82],
[10,6,92,3,-55,7,-41,31,-28,47,-41,-13,-38,8,-23,26,-39,32,42,52,81,-25,45,-50,82],
[11,6,92,3,-55,7,-41,31,-27,48,-41,-13,-38,8,-23,27,-39,32,42,52,81,-25,45,-51,82],
[12,6,92,4,-55,7,-41,31,-27,48,-40,-13,-38,8,-24,28,-39,32,42,52,81,-25,46,-51,82],
[13,6,92,4,-54,8,-41,31,-27,49,-40,-12,-38,9,-24,28,-39,32,42,52,81,-25,46,-51,82],
[14,6,92,5,-54,8,-41,32,-27,50,-40,-12,-38,9,-24,29,-40,32,42,52,81,-25,46,-51,82],
[15,6,92,5,-54,8,-41,32,-27,51,-40,-12,-39,10,-25,30,-40,32,42,51,81,-25,46,-51,82],
[16,6,92,6,-54,9,-41,32,-27,52,-39,-11,-39,11,-25,31,-40,31,42,51,81,-25,46,-51,82],
[17,6,91,6,-54,9,-41,33,-27,52,-39,-11,-39,11,-25,32,-40,31,42,51,81,-25,46,-51,82]
];
const single84=[
[0,1,93,10,-53,9,-38,35,-29,61,-31,7,-36,35,-33,62,-34,30,40,29,84,7,47,-19,84],
[1,1,93,10,-53,9,-38,35,-29,61,-31,7,-36,35,-33,62,-34,30,40,29,84,7,47,-19,84],
[2,1,93,10,-53,9,-38,35,-29,61,-31,7,-36,35,-33,62,-34,30,40,29,84,7,47,-19,84],
[3,1,93,10,-53,9,-38,35,-28,61,-31,7,-36,35,-33,62,-34,30,40,29,84,7,47,-19,84],
[4,1,93,10,-53,9,-38,35,-28,61,-31,7,-36,35,-33,62,-34,30,40,29,84,7,47,-19,84],
[5,1,93,10,-53,9,-38,35,-28,61,-31,7,-36,35,-33,62,-34,30,40,29,84,7,47,-19,84],
[6,1,93,10,-53,9,-38,34,-28,61,-31,7,-36,35,-33,62,-34,30,40,29,84,7,47,-19,84],
[7,1,93,10,-53,8,-38,34,-28,61,-30,7,-36,35,-33,62,-33,30,40,29,84,7,47,-19,84],
[8,1,93,10,-53,8,-38,34,-28,60,-30,6,-36,34,-32,61,-33,30,40,29,84,7,47,-19,84],
[9,1,93,9,-53,8,-38,33,-27,60,-30,6,-36,34,-32,60,-33,30,40,29,84,7,47,-19,84],
[10,1,93,8,-53,8,-39,32,-26,58,-31,5,-37,33,-31,59,-34,30,40,28,84,6,47,-19,84],
[11,2,93,7,-53,7,-39,31,-25,56,-31,4,-37,31,-31,57,-34,30,40,28,84,6,48,-20,84],
[12,2,93,6,-53,7,-40,30,-25,55,-31,3,-37,31,-30,56,-34,30,40,28,84,6,48,-20,84],
[13,2,92,5,-54,6,-40,30,-25,55,-31,3,-37,30,-31,56,-34,31,40,28,84,7,48,-20,84],
[14,1,92,4,-53,6,-40,30,-26,55,-31,3,-37,30,-31,56,-34,31,39,28,83,7,48,-20,83],
[15,1,92,5,-53,6,-40,31,-26,56,-31,3,-37,30,-32,57,-35,31,39,28,83,8,47,-19,83],
[16,1,92,5,-53,6,-40,31,-27,56,-32,3,-37,31,-33,57,-35,31,39,29,83,8,47,-19,83],
[17,0,92,5,-53,6,-39,31,-27,57,-32,3,-37,31,-33,58,-35,31,39,29,83,8,47,-19,83],
[18,0,92,6,-53,6,-39,32,-27,57,-32,3,-37,31,-34,59,-35,31,39,29,83,8,47,-19,83],
[19,0,92,7,-53,7,-39,32,-28,58,-32,4,-37,32,-35,59,-35,31,39,29,83,8,47,-18,83],
[20,0,92,7,-53,7,-39,33,-27,58,-32,4,-37,32,-35,60,-35,31,39,29,83,8,47,-18,83],
[21,0,92,8,-53,7,-39,33,-27,58,-32,4,-37,32,-35,60,-35,31,39,30,83,8,47,-18,84],
[22,0,92,8,-53,8,-39,33,-28,59,-32,5,-37,33,-35,60,-35,31,40,30,84,8,47,-18,84],
[23,0,93,9,-53,8,-38,34,-28,59,-32,5,-37,33,-35,61,-35,31,40,30,84,7,47,-18,84],
[24,0,93,9,-53,8,-38,34,-28,60,-32,5,-37,33,-35,61,-35,31,40,30,84,7,47,-18,84],
[25,0,93,9,-53,8,-38,34,-28,60,-32,6,-37,34,-34,61,-35,30,40,30,84,7,47,-18,84],
[26,0,93,9,-53,8,-38,34,-28,60,-32,6,-36,34,-34,61,-35,30,40,29,84,7,47,-18,84],
[27,0,93,9,-53,8,-38,34,-28,60,-31,6,-36,34,-34,61,-35,30,40,29,84,7,47,-18,84],
[28,0,93,10,-53,8,-38,34,-28,60,-31,6,-36,34,-34,62,-35,30,40,29,84,7,47,-18,84],
[29,0,93,10,-53,8,-38,34,-28,60,-31,6,-36,35,-34,62,-34,30,40,29,84,7,47,-18,84],
[30,0,93,10,-53,8,-38,34,-28,61,-31,7,-36,35,-34,62,-34,30,40,29,84,7,47,-18,84],
[31,0,93,10,-53,9,-38,35,-28,61,-31,7,-36,35,-34,62,-34,30,40,29,84,7,47,-18,84],
[32,0,93,10,-53,9,-38,35,-29,61,-31,7,-36,35,-34,62,-34,30,40,29,84,7,47,-19,84],
[33,1,93,10,-53,9,-38,35,-29,61,-31,7,-36,35,-33,62,-34,30,40,29,84,7,47,-19,84],
[34,1,93,10,-53,9,-38,35,-29,61,-31,7,-36,35,-33,62,-34,30,40,29,84,7,47,-19,84],
[35,1,93,10,-53,9,-38,35,-29,61,-31,7,-36,35,-33,62,-34,30,40,29,84,7,47,-19,84]
];

// Cada pose contém o deslocamento da raiz e pares (avanço, altura) relativos à bacia.
// O pico de contato de cada clipe coincide com o relógio de dano já usado pelo combate.
function sample84(track,t){
 let j=1;
 while(j<track.length-1&&track[j][0]<t)j++;
 const a=track[j-1],b=track[j],k=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0])));
 return a.map((v,i)=>v+(b[i]-v)*k)
}
function phase84(u,time){
 const at=u.releaseAt??(u.motionStart+.18);
 return time<at?Math.max(-1,(time-at)/Math.max(.01,at-u.motionStart)):Math.min(1,(time-at)/Math.max(.01,u.end-at));
}
function motionLift84(u,anim,time){
 if(lessMotion.matches)return 0;
 if(u.id===2&&anim==='cast'&&u.jumpAt!=null){
  const jump=Math.min(1,Math.max(0,(time-u.jumpAt-.105)/.375));
  return 64*4*jump*(1-jump);
 }
 if(anim==='cast'&&[15,36,59].includes(u.id)){
  const q=phase84(u,time);
  if(u.id===15){
   const f=q<0?20+20*(1+q):40+47*q;
   return Math.max(0,sample84(kick84,f)[2]-88)*(u.preview?.26:.57)
  }
  const f=q<0?12+(1+q)*26:38+35*q;
  const rise=sample84(web84,f)[2]-189;
  return Math.max(0,rise)*(1-easeLimb(q))*(u.preview?.103:u.id===36?.231:.159)
 }
 return u.jumpAt!=null&&time>=u.jumpAt&&time-u.jumpAt<.48?48*Math.sin(Math.PI*(time-u.jumpAt)/.48):0
}
const body84={
 // Quadril, ombro, espessura, cores e contorno do tronco no atlas de 144 px.
 2:[65,81,78,49,11,'2c762b','57ae46','b7ed8f',[46,49,67,34,83,38,91,25,107,28,105,52,99,66,80,78,78,89,49,89]],
 3:[64,65,71,35,4.9,'272939','202132','8a919a',[63,29,75,27,82,10,100,14,96,55,81,55,74,70,57,67]],
 11:[65,68,70,40,5.1,'34396c','e4ad39','fff59f',[56,34,63,18,89,9,83,35,81,51,72,68,56,70,56,50]],
 25:[62,79,72,46,11.5,'bf6c22','eb942f','ffed98',[45,36,66,30,92,20,96,46,84,71,74,85,42,83]],
 28:[67,67,76,39,7.8,'773d2d','86513a','d9a07b',[57,30,69,28,71,12,88,12,91,44,76,60,74,73,55,70]],
 36:[69,80,90,50,5,'d4cbd3','e4dee1','ffffff',[49,76,65,52,74,37,87,40,99,25,129,29,123,72,101,62,84,77,76,90,55,89]],
 37:[63,68,67,39,6.1,'15314c','20324b','60bada',[48,39,60,32,55,12,77,13,82,36,71,68,51,75]],
 44:[68,85,78,58,5.6,'221e2e','852837','e95958',[60,54,81,50,90,38,113,37,106,62,92,64,78,82,77,91,56,91]],
 67:[65,70,77,43,6.2,'455372','203454','a3c5e2',[52,26,69,29,74,12,96,13,90,44,82,53,76,73,55,74]],
 69:[71,69,78,36,6.4,'56973b','73b64b','d8ff90',[58,26,69,11,100,11,94,44,86,46,78,70,58,75,54,43]],
 71:[78,72,89,51,5.3,'962439','b1809d','efc7ed',[49,33,97,31,110,40,104,57,100,64,84,74,69,78,66,63,73,50,51,43]],
 15:[84,84,92,57,9,'154374','245589','62b5e2',[70,40,88,43,117,36,116,68,103,71,97,91,70,92]]
};
function uses84(u,anim){
 const k=u.strikeKind;
 if(shotActors84.has(u.id)&&['bullet','shell','blaster','volley'].includes(k)){
  return anim==='attack'||(anim==='cast'&&u.id!==16);
 }
 return anim==='attack'&&k==='brawl'&&!!body84[u.id]||anim==='cast'&&u.id===15||
  k==='web'&&(u.id===36||u.id===59)||(u.id===7||u.id===48)&&['arrow','cable','boxing'].includes(k);
}
function motion84(g,u,anim,s,time,aim){
 if(!uses84(u,anim))return false;
 const q=phase84(u,time);
 if(shotActors84.has(u.id)){firePose84(g,u,anim,q,s,time,aim);return true}
 g.save();g.translate(-s.side/2,-s.foot);g.scale(s.side/144,s.side/144);
 g.lineJoin='round';g.lineCap='round';
 if(u.strikeKind==='web')webPose84(g,u,q,aim,anim==='cast');
 else if(u.id===7||u.id===48)bowPose84(g,u,q,aim);
 else bodyPose84(g,u,q,s,aim,time);
 g.restore();return true
}
function contact84(g,u,s,time,aim){
 if(u.preview)return [72+60*144/s.side,(s.foot-43+motionLift84(u,'cast',time))*144/s.side];
 const v=u.motionTarget;
 if(!v)return [140,49];
 const pos=actorPoint(v,time),m=g.getTransform().inverse();
 const x=pos.x*field.width/1000,y=(pos.y-actorSize(v.id,v.star,v.grade).visible*.58-(inAir.get(v)?.lift||0))*field.height/600;
 return [m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]
}
function hand84(g,x,y,angle,r,p){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(r/6,r/6);
 armorSegment(g,-1,0,5,0,6,p);
 for(let i=0;i<4;i++)armorSegment(g,2+i*.34,i*2.62-4,6+(i===1?1:0),i*2.62-3.8,1.86,p);
 armorSegment(g,-.3,2.6,4,1.8,2.35,p);g.restore()
}
function bodyPose84(g,u,q,s,aim,time){
 const id=u.id,kick=id===15,swift=id===67||id===71;
 const frame=kick?(q<0?20+20*(q+1):40+47*q):(q<0?17*(q+1):17+21*q);
 const p=sample84(kick?kick84:poses84,frame);
 const [cx,cy,sx,sy,r,c,b,shine,cut]=body84[id],pic=sprite(id,'idle',0,u.star);
 const palette=color=>['#131527','#'+color,'#'+shine,'#191628'];
 const sleeve=palette(c),glove=palette(b);
 const base=s.foot*144/s.side;
 const load=kick?easeLimb((frame-21)/18)*(1-easeLimb((frame-44)/15)):easeLimb((p[9]-24)/41);
 const reach=q<0?easeLimb(1+q/.37):1-easeLimb((q-.09)/.43);
 const [tx,ty]=contact84(g,u,s,time,aim);
 const sign=kick&&tx<65?-1:1;
 const span=Math.min(44,Math.max(-8,Math.abs(tx-72)-(kick?62:59)));
 const x=cx+(kick?0:(p[1]-1)*.64)+sign*span*reach;
 const y=cy+(kick?Math.max(0,88-p[2])*.4:(96-p[2])*.62);
 const tilt=kick?-.53*load+.38*easeLimb((frame-42)/10)*(1-easeLimb((frame-67)/20)):.011*(p[3]+3)-.044*load;
 const rotate=(a,b)=>[x+(a-cx)*Math.cos(tilt)-(b-cy)*Math.sin(tilt),y+(a-cx)*Math.sin(tilt)+(b-cy)*Math.cos(tilt)];
 const rig=strideRig[id]||(id===71?[78,72,69,73,42,86,16,101,7,'ab1933']:[66,70,61,74,60,99,35,119,7,'192338']);
 function leg(lead){
  const side=lead?1:-1,offset=lead?19:23;
  const hx=x+side*rig[8]*.67,hy=y,legW=rig[8];
  const w=(base-cy)/88;
  let fx=cx+side*(base-cy)*.45+((p[offset]-p[1])*.11+span*lead)*reach;
  let fy=base-legW*.55-Math.max(0,p[2]-p[offset+1]-9)*w;
  let kx=(hx+fx)*.5+(lead?9:6)+(p[offset-2]-(lead?22:3))*.35,ky=(hy+fy)*.5+side*1.2;
  if(kick){
   const fly=easeLimb((frame-20)/10)*(1-easeLimb((frame-42)/9));
   const cross=lead?23:19;
   fx+=(x+p[cross]*.71-fx)*fly;fy+=(y+p[cross+1]*.65-fy)*fly;
   kx+=(x+p[cross-2]*.7-kx)*fly;ky+=(y+p[cross-1]*.6-ky)*fly;
   if(lead){
    const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy)||1;
    const ext=Math.min(78,d)-5;
    fx+=(x+dx/d*ext-fx)*reach;fy+=(y+dy/d*ext-fy)*reach;
    kx+=((hx+fx)*.5+dy/d*3-kx)*reach;ky+=((hy+fy)*.5-dx/d*3-ky)*reach;
   }
  }
  const boot=palette(rig[10]||rig[9]);
  gaitBone(g,pic,hx,hy,kx,ky,...rig.slice(2,6),legW,rig[9],false);
  gaitBone(g,pic,kx,ky,fx,fy,...rig.slice(4,8),legW*.82,rig[10]||rig[9],true);
  const angle=kick&&lead?reach*Math.atan2(ty-y,tx-x):-.07;
  g.save();g.translate(fx,fy);g.rotate(angle);
  g.scale(legW/7,legW/7);
  const leather84=g.createLinearGradient(0,-6,0,4);
  leather84.addColorStop(0,boot[1]);leather84.addColorStop(.55,boot[1]);leather84.addColorStop(1,'#0b101b');
  g.fillStyle=leather84;g.lineWidth=.85;g.strokeStyle='#11131d';
  g.beginPath();g.moveTo(-4,-3);g.quadraticCurveTo(-6,4,-3,3.5);g.lineTo(10,3.5);g.quadraticCurveTo(12,.5,6,-1.2);g.lineTo(2,-5);g.closePath();g.fill();g.stroke();
  if(id===2||id===25||id===15){
   for(let j=0;j<4;j++)armorSegment(g,1+j*2,-1,2+j*2,2.35,1.7,boot)
  }
  poseLine44(g,[5,-2,9,-.65],.86,'#ecf6ff96');g.restore();
  if(kick&&lead)socket44(g,u,fx+10*Math.cos(angle),fy+10*Math.sin(angle));
 }
 function arm(lead){
  const j=lead?5:11;
  let [ax,ay]=rotate(sx+(lead?-.82:-1.55)*r,sy+(lead?1:3));
  const projection=id===71?.51:.63;
  let ex=ax+(p[j+2]-p[j])*projection,ey=ay+(p[j+3]-p[j+1])*projection;
  let wx=ax+(p[j+4]-p[j])*projection,wy=ay+(p[j+5]-p[j+1])*projection;
  if(!lead){ax+=r*.63;wx+=13;ex+=7;wy+=5}
  if(lead&&!kick){ay+=r*.82;wy+=r*1.24;ey+=r*.32;wx+=r*1.28*(1-reach)}
  if(lead&&!kick){
   const dx=tx-ax,dy=ty-ay,d=Math.hypot(dx,dy)||1;
   const l=Math.max(12,Math.min(62+r,d-r*.87));
   wx+=(ax+l*dx/d-wx)*reach;wy+=(ay+l*dy/d-wy)*reach;
   ex+=((ax+wx)/2-dy/d*1.6-ex)*reach;ey+=((ay+wy)/2+dx/d*1.6-ey)*reach;
  }
  const angle=Math.atan2(wy-ey,wx-ex);
  if(swift&&lead&&load>.2){
   g.save();g.globalAlpha=.72*load;g.strokeStyle=id===71?'#ff929f':'#b1ebff';g.lineWidth=1.2;
   for(let j=-1;j<=1;j++){g.beginPath();g.moveTo(ax-8,ay+j*9);g.quadraticCurveTo(ex,ey+j*6,wx,wy+j*5);g.stroke()}g.restore()
  }
  const tex=armTexture84[id];
  if(tex){
   gaitBone(g,pic,ax,ay,ex,ey,...tex.slice(0,4),r,c,false);
   gaitBone(g,pic,ex,ey,wx,wy,...tex.slice(2,6),r*.87,b,true)
  }else{
   armorSegment(g,ax,ay,ex,ey,r,sleeve);
   armorSegment(g,ex,ey,wx,wy,r*.83,id===11||id===44?sleeve:glove)
  }
  if(id===11||id===44||id===3||id===71)armorSegment(g,.36*ex+.64*wx,.36*ey+.64*wy,wx,wy,r*.83,glove);
  hand84(g,wx,wy,angle,r*.81,glove);
  if(lead&&!kick)socket44(g,u,wx+Math.cos(angle)*r*1.2,wy+Math.sin(angle)*r*1.2)
 }
 leg(false);leg(true);
 arm(false);
 g.save();g.translate(x,y);g.rotate(tilt);g.translate(-cx,-cy);
 g.beginPath();for(let i=0;i<cut.length;i+=2)g.lineTo(cut[i],cut[i+1]);
 g.closePath();g.clip();g.drawImage(pic,0,0,144,144);g.restore();
 arm(true);
}
function drawContact84(g,point,k,a,kick){
 g.save();g.translate(point.x,point.y);g.rotate(a);g.globalCompositeOperation='lighter';
 g.globalAlpha=1-easeLimb(k/.89);
 const n=kick?10:7;
 for(let j=0;j<n;j++){
  const r=4+12*k,len=r+(j%2?11:7)*(1-k);
  g.rotate(2*Math.PI/n);g.fillStyle=j%2?'#ffd05d':'#fff2cf';
  g.beginPath();g.moveTo(r,-1.4);g.lineTo(len,0);g.lineTo(r,1.4);g.fill()
 }
 g.restore()
}

function webPose84(g,u,q,aim,cast){
 const gwen=u.id===36;
 const f=q<0?12+(q+1)*26:38+35*q;
 const p=sample84(web84,f),image=sprite(u.id,'idle',0,u.star);
 const hold=q<0?easeLimb(1+q/.65):1-easeLimb((q-.43)/.57);
 const swing=(cast?1:.28)*easeLimb(q+1)*(1-easeLimb(q));
 const lean=Math.atan2(p[3],-p[4]);
 g.save();g.translate(72,81);
 g.rotate((-.16+lean*.28)*swing);
 g.translate(-72,-81);
 if(gwen)maskedPose44(g,image,[100,58,110,60,144,80,144,144,102,144,104,119,110,110,108,92,99,76]);
 else{
  // A mão original cruza a coxa. Recompõe a perna e recorta também o braço livre.
  g.save();g.beginPath();g.rect(0,0,144,144);
  for(const poly of [[74,62,89,67,81,93,69,106,78,132,37,137,48,110,59,98,63,82],[0,0,50,0,59,37,55,49,0,48]]){
   g.moveTo(poly[0],poly[1]);for(let j=2;j<poly.length;j+=2)g.lineTo(poly[j],poly[j+1]);g.closePath()
  }
  g.clip('evenodd');g.drawImage(image,0,0,144,144);g.restore();
  joint44(g,63,87,86,101,12,'#293451','#687183');
  poseLine44(g,[64,91,83,103],2,'#171b2d')
 }
 const arm=gwen?['#21182c','#c7b5c7','#ffffff','#4a3850']:['#1b1630','#b62c32','#ff9471','#4a1121'];
 function shoot(x,y,j,grip,secondary){
  const d=Math.atan2(p[j+5]-p[j+1],p[j+4]-p[j]);
  const a=secondary&&!cast?-2.65+.11*Math.cos(f*.15):d+Math.atan2(Math.sin(aim-d),Math.cos(aim-d))*grip;
  const dy=(p[j+3]-p[j+1])*.66,dx=(p[j+2]-p[j])*.66;
  const length=(gwen?48:44)+(secondary?-4:3)*grip;
  const wx=x+Math.cos(a)*length,wy=y+Math.sin(a)*length;
  const ex=secondary&&!cast?x-18:x+dx*(1-grip)+(.5*(wx-x)-2)*grip,ey=secondary&&!cast?y-9:y+dy*(1-grip)+(.5*(wy-y)+4)*grip;
  armorSegment(g,x,y,ex,ey,5.1,arm);armorSegment(g,ex,ey,wx,wy,4.1,arm);
  g.save();g.translate(wx,wy);g.rotate(a);
  armorSegment(g,-1,0,5,0,4.1,arm);
  for(const side of [-1,1])armorSegment(g,3,2*side,10+2*grip,side*(3+3*grip),1.28,arm);
  armorSegment(g,2,-2,4,-7,1.45,arm);
  for(const side of [-1,1])armorSegment(g,6,side,4,side,1.3,arm);
  poseLine44(g,[-2,-3,-2,3],1.45,'#e7f9ff');
  if(!secondary)socket44(g,u,1,0);
  g.restore();
 }
 if(!gwen)shoot(54,49,5,cast?hold*.95:0,true);
 shoot(gwen?101:72,gwen?63:66,11,hold,false);
 g.restore()
}
function bowPose84(g,u,q,aim){
 const kate=u.id===48,art=sprite(u.id,'idle',0,u.star);
 // Os quadros 54–84 elevam o arco e puxam a corda. Retirada da mão após a soltura.
 const f=q<0?54+(q+1)*30:84+q*66;
 const p=sample84(bow84,f);
 const draw=easeLimb((p[9]-p[15]-15)/59),settle=1-easeLimb((q-.31)/.69);
 const loaded=q<0?draw:settle,release=q<0?0:easeLimb(q/.115);
 const recoil=release*(1-easeLimb((q-.14)/.41));
 const sx=kate?61:58,sy=kate?37:57,thick=kate?4.15:6.45;
 const outfit=kate?['#161328','#5b4b74','#c5bfd9','#1d1c30']:['#34152b','#ad674e','#ffd393','#502233'];
 const glove=kate?['#141121','#463657','#b8adda','#221c31']:['#34102d','#8c3158','#ff8b9b','#391235'];
 if(kate){
  g.save();g.beginPath();g.moveTo(45,0);for(const [x,y] of [[71,0],[66,32],[66,41],[57,71],[64,81],[78,89],[105,138],[0,144],[0,79],[43,59],[46,39],[36,37]])g.lineTo(x,y);
  g.closePath();g.clip();g.drawImage(art,0,0,144,144);g.restore();
 }else{
  g.save();g.beginPath();g.moveTo(21,6);for(const [x,y] of [[66,10],[59,49],[69,57],[68,69],[74,86],[143,114],[144,144],[0,144],[0,81],[43,79],[37,58],[42,47]])g.lineTo(x,y);
  g.closePath();g.clip();g.drawImage(art,0,0,144,144);g.restore()
 }
 const start=Math.atan2(p[10]-p[6],Math.max(1,p[9]-p[5]));
 const angle=start+(aim-start)*loaded-.06*recoil;
 const reach=Math.min(52,Math.max(34,Math.hypot(p[9]-p[5],p[10]-p[6])*.85))+2*loaded;
 const len=kate?36:44;
 const hx=sx+reach*Math.cos(angle),hy=sy+reach*Math.sin(angle);
 const ex=sx+(hx-sx)*.48-3*(1-loaded),ey=sy+(hy-sy)*.48+3+(1-loaded)*6;
 armorSegment(g,sx,sy,ex,ey,thick,outfit);armorSegment(g,ex,ey,hx,hy,thick*.82,outfit);
 const flex=loaded*(1-release),pull=13+(reach-8)*flex;
 const hand=q<=0?pull:reach+3+8*recoil;
 const anchorX=q<=0?hx-hand*Math.cos(angle):sx-5-9*recoil;
 const anchorY=q<=0?hy-hand*Math.sin(angle):sy-1-5*recoil+13*(1-settle);
 const elbowX=sx-10+Math.min(1,p[13]*.5),elbowY=sy+(p[14]-p[12])*.56+3;
 const rx=kate?46:44;
 armorSegment(g,rx,sy,elbowX,elbowY,thick*.8,outfit);
 armorSegment(g,elbowX,elbowY,anchorX,anchorY,thick*.69,glove);
 hand84(g,anchorX,anchorY,0,thick*.62,glove);
 g.save();g.translate(hx,hy);g.rotate(angle);
 const bend=10+flex*9,lenY=len-4*flex;
 poseLine44(g,[-bend,-lenY,-pull,0,-bend,lenY],1.15,'#f4ecda');
 for(const sign of [-1,1]){
  const tip=lenY*sign;
  for(const [color,w] of [['#181526',4.5],[kate?'#978eb3':'#a9476b',2.5],['#f4dccc',.75]]){
   g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(0,0);
   g.bezierCurveTo(1,tip*.3,-bend*.65,tip*.92,-bend,tip);g.stroke()
  }
 }
 if(q<0){
  const tip=55-pull;
  poseLine44(g,[-pull,0,tip,0],2.6,'#291c32');poseLine44(g,[-pull,0,tip,0],1.1,'#fff3c8');
  poseLine44(g,[tip-6,-2.7,tip,0,tip-6,2.7],1.65,'#e0edff');
  poseLine44(g,[-pull,-2,-pull+7,0,-pull,2],2,'#af5793')
 }
 hand84(g,-2,0,0,thick*.68,glove);socket44(g,u,4,0);g.restore()
}

// Tiro normal e tiro apoiado. O recuo dos ombros usa a trajetória do FBX,
// mantendo os pés fixos e o ponto de emissão na transformação da mão.
const shotActors84=new Set([16,17,30,33,51,60,61,91,95,97]);
const supported84=new Set([17,60,95,97]);
function weaponLayer(g,art,polygon){
 g.save();g.beginPath();g.moveTo(polygon[0],polygon[1]);
 for(let i=2;i<polygon.length;i+=2)g.lineTo(polygon[i],polygon[i+1]);
 g.closePath();g.clip();g.drawImage(art,0,0,144,144);g.restore();
}

// Cotovelo e pulso independentes. O blaster sai da guarda mesmo com o alvo na vertical.
function pistolPose(g,u,art,aim,draw,kick){
 const quill=u.id===16;
 const sleeve=quill?'82251e':'92272e';
 const sx=quill?79:86,sy=quill?44:51;
 const wx=quill?92:101,wy=quill?39:45;
 const gun=quill?[83,13,106,12,106,44,95,44,87,43,83,37]:[94,37,106,16,116,21,107,44,103,50,97,48];
 const cut=quill?[78,40,83,35,82,9,110,9,110,64,83,64,78,52]:
  [84,46,94,38,105,13,119,16,119,65,87,65,84,56];
 maskedPose44(g,art,cut);
 const line=Math.max(-1.36,Math.min(1.32,aim));
 const reach=32-6*kick;
 const cross=Math.sin(Math.PI*draw);
 const x=wx+(sx+reach*Math.cos(line*.87)+1-wx)*draw+4*cross;
 const y=wy+(sy+reach*Math.sin(line*.87)-wy)*draw+8*cross;
 const dx=x-sx,dy=y-sy,len=Math.max(1,Math.hypot(dx,dy));
 const bend=Math.sqrt(Math.max(0,17*17-len*len/4));
 const ex=sx+dx*.5-dy*bend/len,ey=sy+dy*.5+dx*bend/len;
 gaitBone(g,art,sx,sy,ex,ey,sx,sy,quill?89:94,quill?55:57,5.4,sleeve,false);
 gaitBone(g,art,ex,ey,x,y,quill?89:94,quill?55:57,wx,wy,4.4,sleeve,false);
 g.save();g.translate(x,y);
 g.rotate((line+(quill?1.30:1.09))*draw-.20*kick+.25*cross);
 g.translate(-wx,-wy);weaponLayer(g,art,gun);
 socket44(g,u,quill?96:109,quill?17:23);
 g.restore();
}

// O fuzil fica apoiado nas duas mãos. Cada cano acompanha a rotação do próprio recorte.
function hydraPose(g,u,art,aim,draw,kick){
 const heavy=u.id===97,rifle=u.id===95;
 const sx=heavy?75:69,sy=heavy?32:rifle?39:42;
 const mx=heavy?118:rifle?116:117,my=heavy?22:rifle?33:36;
 const cut=heavy?[18,33,107,16,110,12,122,13,124,32,106,37,108,54,87,54,84,42,70,42,48,48,18,49]:
  [67,30,74,25,130,25,130,56,69,55,64,48];
 maskedPose44(g,art,cut);
 const base=heavy?-.18:rifle?-.03:-.05;
 const angle=(Math.max(heavy?-.84:-1.18,Math.min(heavy?.83:1.16,aim))-base)*draw-.14*kick;
 const offset=(heavy?8:6)*kick,ax=sx+4*draw-offset*Math.cos(angle),ay=sy-offset*Math.sin(angle);
 const color=heavy?'835338':rifle?'145b50':'254732';
 // Apoio da arma no ombro, com o tubo do lançador passando à frente do tronco.
 if(heavy){
  const suit=['#321d19','#84503d','#dfab78','#472729'];
  armorSegment(g,69,37,84,48,10,suit);
  armorSegment(g,74,24,75,34,7,suit);
  armorSegment(g,69,26,78,25,3,['#110e14','#422a21','#ffba6c','#241413']);
  const gripX=ax+17*Math.cos(angle)-4*Math.sin(angle),gripY=ay+17*Math.sin(angle)+4*Math.cos(angle);
  armorSegment(g,83,41,91,49,6,suit);
  armorSegment(g,91,49,gripX,gripY,5,suit);
  gaitBone(g,art,60,52,ax,ay+6,57,52,74,45,6,color,false);
 }else gaitBone(g,art,54,43,ax+5,ay,47,41,70,43,6,color,false);
 g.save();g.translate(ax,ay);g.rotate(angle);g.translate(-sx,-sy);
 weaponLayer(g,art,heavy?[18,33,107,16,110,12,122,13,124,31,111,33,20,47]:cut);
 socket44(g,u,mx,my);g.restore();
}
function firePose84(g,u,anim,q,s,time,aim){
 const id=u.id,strong=supported84.has(id),track=strong?shot84:single84;
 const phase=q<0?(q+1)*(strong?2:6):(strong?2+q*15:6+q*29);
 const p=sample84(track,phase),rest=track[0];
 const back=q<0?0:Math.max(0,(rest[15]-p[15])*.5+(rest[9]-p[9])*.32);
 const shoulder=(rest[3]-p[3])*.55+(rest[11]-p[11])*.42;
 const age=time-(u.releaseAt??u.motionStart+.11);
 const burst=id===95&&anim==='cast';
 const draw=easeLimb((1+q)*1.06)*(1-easeLimb((q-.44)/.56));
 const kick=easeLimb(age/.055)*(1-easeLimb((age-.055)/(burst?.13:.21)));
 const recoil=Math.min(1,kick+back*.04);
 const pitch=(p[16]-rest[16])*.009-(strong?.11:.085)*recoil;
 g.save();
 const lean=(shoulder*.4+(strong?6:5)*recoil-3.5*draw)/120;
 g.transform(1,0,lean,1,0,0);
 if(id===17)drawRocketPose(g,u,s,time,aim+pitch*.32,anim==='cast');
 else{
  g.translate(-s.side/2,-s.foot);g.scale(s.side/144,s.side/144);
  const art=sprite(id,'idle',0,u.star);
  if(id===16||id===91){
   pistolPose(g,u,art,aim,draw,recoil)
  }else if(id===33||id===95||id===97){
   hydraPose(g,u,art,aim,draw,recoil)
  }else if(id===30){
   const model=sheet55(30);
   if(!model.image.naturalWidth){g.restore();return}
   if(!model.fire84){const c=layer55();rig55(c.getContext('2d'),30,{...model,liveAim:true},2,5);model.fire84=c}
   g.drawImage(model.fire84,0,0,144,144);
   g.translate(80-4*recoil,46);
   furyShot(g,q>=0&&q<.085?5:draw>.91?7:Math.round(4*draw),aim*draw+pitch,u)
  }else if(id===51||id===61){
   const elsa=id===51,ox=elsa?82:74,oy=elsa?44:45;
   const poly=elsa?[80,39,84,33,115,43,115,62,84,64,80,50]:[72,39,80,30,86,17,100,14,102,46,83,47,78,54];
   maskedPose44(g,art,poly);
   const angle=aim*draw+(elsa?.51:-1.07)*(1-draw)+pitch;
   const elbow=elsa?['#15182d','#513632','#ca8b62','#2f2427']:leather;
   const ex=ox+(16-4*recoil)*Math.cos(angle*.72+.62*(1-draw)),ey=oy+(17-4*recoil)*Math.sin(angle*.72)+6-2*draw;
   armorSegment(g,ox-2,oy,ex,ey,5,elbow);
   g.translate(ex,ey);g.scale(.81,.81);
   furyShot(g,q>=0&&q<.085?5:7,angle,u)
  }else if(id===60){
   const [x,y,mx,my,angle]=[60,60,109,83,.55];
   const region=[56,49,80,57,117,73,115,98,89,89,79,81,76,92,66,86,68,77,51,70];
   maskedPose44(g,art,region);
   gaitBone(g,art,63,71,90,92,57,73,42,100,10,"28394a",false);
   armorSegment(g,53,61,75,72,8,leather);
   g.translate(x-5*recoil+4*draw,y);g.rotate((Math.max(-.8,Math.min(.95,aim))-angle)*draw+pitch);g.translate(-x,-y);
   weaponLayer(g,art,region);socket44(g,u,mx,my)
  }
 }
 g.restore();
}

const armTexture84={
 2:[91,58,103,73,120,81],3:[78,40,89,53,109,57],11:[60,42,48,53,56,57],
 25:[90,48,99,67,115,64],28:[80,37,94,50,101,39],36:[104,63,112,89,118,116],
 37:[76,39,87,52,94,66],44:[87,63,101,80,119,85],67:[82,39,97,52,103,40],
 69:[88,43,95,56,104,54],71:[103,67,111,80,121,98],15:[104,70,97,88,85,111]
};


// Coordenadas de ombro, cotovelo, punho e recorte na arte original (144 px).
const jabRig={
 12:[94,69,84,91,82,111,6,'172438','d7eaff',[88,67,102,72,90,99,90,108,97,130,66,134,68,114,76,100]],
 38:[70,44,84,50,74,59,6,'b5b5b7','255441',[66,37,95,40,92,62,71,66,67,54]],
 50:[88,43,91,53,99,60,4.4,'43899d','ed791d',[88,42,111,49,112,69,92,65,86,53]],
 88:[83,43,92,56,103,69,5.4,'205565','d9ecf4',[82,35,122,61,125,87,96,79,82,54,79,47]],
 29:[83,47,96,59,107,58,5.8,'24572e','eeb72c',[83,44,120,44,121,77,88,70,81,52]],
 40:[87,44,97,52,104,39,6,'194569','b30c11',[87,33,118,26,118,63,85,62,82,51]],
 77:[74,41,81,51,93,59,5.6,'955532','8e4727',[74,38,103,49,104,69,85,65,73,52]],
 45:[80,40,89,49,99,32,5.5,'192549','24233a',[79,35,93,20,111,19,115,47,96,61,80,54]],
 74:[64,39,57,52,62,69,5.2,'a72b14','e6aa76',[55,36,65,37,66,49,66,74,51,75,49,48]]
};
function drawJab(g,u,s,time,aim){
 const [sx,sy,ex,ey,wx,wy,r,c,b,mask]=jabRig[u.id],img=sprite(u.id,'idle',0,u.star);
 const q=phase84(u,time),load=easeLimb((1+q)/.5)*(1-easeLimb((q+.5)/.46));
 const reach=easeLimb((q+.55)/.55)*(1-easeLimb((q-.09)/.68));
 const turn=(u.swingSide?-.08:.075)*reach;
 g.save();g.translate(-s.side/2,-s.foot);g.scale(s.side/144,s.side/144);
 const [tx,ty]=contact84(g,u,s,time,aim);
 const angle=Math.atan2(ty-sy,Math.max(10,tx-sx));
 const step=reach*Math.min(29,Math.max(7,Math.hypot(tx-sx,ty-sy)-53))-6*load;
 g.translate(sx+step*Math.cos(angle),sy+step*.5*Math.sin(angle)+load*3);
 g.rotate(.12*reach-.08*load);g.translate(-sx,-sy);
 if(u.id===12){
  // Reconstrói a parte da perna normalmente encoberta pelo antebraço.
  gaitBone(g,img,80,81,106,93,76,81,61,104,8.6,'162234',false);
  gaitBone(g,img,106,93,90,105,106,93,94,104,5.3,'1e2e3a',true);
  gaitBone(g,img,90,105,104,116,92,108,107,117,4,'c0d4e0',true);
 }
 maskedPose44(g,img,mask);
 const a=angle-.12*reach+.08*load, length=Math.min(58,Math.max(19,Math.hypot(tx-sx,ty-sy)-step-r));
 const x=sx+(wx-sx-10*load)*(1-reach)+reach*length*Math.cos(a);
 const y=sy+(wy-sy-9*load)*(1-reach)+reach*length*Math.sin(a);
 const elbowX=(1-reach)*(ex-13*load)+reach*((x+sx)/2-4*Math.sin(a));
 const elbowY=(1-reach)*(ey+1)+reach*((y+sy)/2+4*Math.cos(a)+turn*25);
 gaitBone(g,img,sx,sy,elbowX,elbowY,sx,sy,ex,ey,r,c,false);
 gaitBone(g,img,elbowX,elbowY,x,y,ex,ey,wx,wy,r*.87,c,true);
 const wrist=Math.atan2(y-elbowY,x-elbowX);
 hand84(g,x,y,wrist,r*.94,['#102032','#'+b,u.id===12?'#fff':'#fff2bc','#1c2030']);
 if(u.id===45){
  for(let j=0;j<4;j++){
   const a=time*9+j*Math.PI/2;
   g.fillStyle='#100e25';g.beginPath();g.arc(x+Math.cos(a)*11,y+Math.sin(a)*8,1.6,0,7);g.fill();
  }
 }
 socket44(g,u,x+Math.cos(wrist)*r,y+Math.sin(wrist)*r);
 if((u.id===29||u.id===74||u.id===45)&&reach>.02){
  g.globalCompositeOperation='lighter';g.globalAlpha=reach*.85;
  const glow=g.createRadialGradient(x,y,1,x,y,17);
  glow.addColorStop(0,'#fffacd');glow.addColorStop(.42,'#ffaf3277');glow.addColorStop(1,'#ff870000');
  g.fillStyle=glow;g.fillRect(x-17,y-17,34,34);
 }
 g.restore();
}

let smashParts;
function getSmashParts(){return smashParts??={
 legs:new Path2D('M0 69H65L93 80 110 91V144H0Z'),
 chest:new Path2D('M46 49L67 34 83 38 91 25 107 28 105 52 99 66 80 78 78 89 49 89Z'),
 fist:new Path2D('M39 31L46 20Q50 14 57 18L66 23 64 34 60 44 45 44Z')
}}
function drawGammaSmash(g,u,s,time){
 const parts=getSmashParts();
 const t=time-u.jumpAt,img=sprite(2,'idle',0,u.star);
 const load=easeLimb(t/.095)*(1-easeLimb((t-.095)/.092));
 const swing=easeLimb((t-.33)/.15);
 const rise=easeLimb((t-.08)/.175)*(1-swing);
 const ground=swing*(1-easeLimb((t-.555)/.245));
 const arc=Math.sin(Math.PI*swing);
 const hip=81+11*load+17*ground-5*rise,theta=.19*load-.33*rise+.58*ground;
 function part(path){
  g.save();g.clip(path);g.drawImage(img,0,0,144,144);g.restore();
 }
 function arm(front){
  const ax=front?54:91,ay=front?48:56;
  const sx=65+(ax-65)*Math.cos(theta)-(ay-81)*Math.sin(theta);
  const sy=hip+(ay-81)*Math.cos(theta)+(ax-65)*Math.sin(theta);
  const rest=1-rise-ground;
  const x=(front?52:120)*rest+(front?69:96)*rise+(front?77:112)*ground+arc*38+load*(front?-16:1);
  const y=(front?31:81)*rest+(front?2:6)*rise+118*ground-arc*9+load*25;
  const bend=(front?-1:1)*(1-ground);
  const ex=(sx+x)/2+21*bend-8*ground,ey=(sy+y)/2+13*rest-4*rise;
  gaitBone(g,img,sx,sy,ex,ey,91,58,103,73,12,'29652d',false);
  gaitBone(g,img,ex,ey,x,y,103,73,120,81,11,'3a863c',true);
  g.save();g.translate(x,y);g.rotate(Math.atan2(y-ey,x-ex)+1.16);
  g.scale(1.11,1.09);g.translate(-52,-31);part(parts.fist);g.restore();
  if(rise+ground>.04){
   g.save();g.globalAlpha=.24*rise+.75*ground+arc*.17;g.globalCompositeOperation='lighter';
   const r=24+arc*7,glow=g.createRadialGradient(x,y,3,x,y,r);
   glow.addColorStop(0,'#eeffb6');glow.addColorStop(.38,'#8aff477d');glow.addColorStop(1,'#65ff3200');
   g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
  }
 }
 g.save();g.translate(-s.side/2,-s.foot);g.scale(s.side/144,s.side/144);
 arm(false);
 g.save();g.translate(65,hip);g.scale(1+.11*ground-.13*rise,(130-hip-rise*12)/49);g.translate(-65,-81);
 part(parts.legs);g.restore();
 g.save();g.translate(65,hip);g.rotate(theta);g.translate(-65,-81);part(parts.chest);g.restore();
 arm(true);g.restore();
}
function gammaGround(g,e,time,p){
 const a=time-e.land;if(a>=0&&!e.landed)return;
 const strength=.65+.35*e.power;
 g.save();g.translate(p.x,p.y);g.scale(1,.56);
 if(a<0){
  if(!lessMotion.matches){
   const t=easeLimb(1+a/.48);
   const glow=g.createRadialGradient(0,0,0,0,0,27+t*39);
   glow.addColorStop(0,'#beff5abb');glow.addColorStop(1,'#4fff3500');
   g.fillStyle=glow;g.globalAlpha=t*strength;g.fillRect(-68,-68,136,136);
  }
  g.restore();return;
 }
 const wave=lessMotion.matches?1:1-(1-Math.min(1,a/.36))**3;
 const r=31+wave*141,fade=(1-easeLimb((a-.11)/.46))*strength;
 g.globalAlpha=fade;
 const blast=g.createRadialGradient(0,0,0,0,0,r);
 blast.addColorStop(0,'#dbff7977');blast.addColorStop(.72,'#87ea3a14');
 blast.addColorStop(.94,'#a2ff675a');blast.addColorStop(.972,'#efffcbcd');blast.addColorStop(1,'#7dff3d00');
 g.fillStyle=blast;g.fillRect(-r,-r,2*r,2*r);
 const cracks=new Path2D();
 for(let i=0;i<13;i++){
  const ang=i*2.4+.17,dx=Math.cos(ang),dy=Math.sin(ang);
  const l=r*(.42+.39*Math.abs(Math.sin(i*3.7)));
  cracks.moveTo(12*dx,12*dy);
  for(let j=1;j<6;j++){
   const d=l*(j/5),v=8*Math.sin(i*9+j*5);
   cracks.lineTo(dx*d-dy*v,dy*d+dx*v);
   if(j===3){cracks.lineTo(dx*d*1.38+dy*13,dy*d*1.38-dx*13);cracks.moveTo(dx*d-dy*v,dy*d+dx*v)}
  }
 }
 g.lineJoin='round';g.strokeStyle='#121626';g.lineWidth=3.6;g.stroke(cracks);
 g.strokeStyle='#ceff75';g.lineWidth=1.35;g.stroke(cracks);
 if(!lessMotion.matches)for(let i=0;i<18;i++){
  const t=a/(.29+.014*(i%14));if(t>=1)continue;
  const z=4*t*(1-t),l=21+t*(68+6*(i%11)),ang=i*2.4;
  g.save();g.translate(Math.cos(ang)*l,Math.sin(ang)*l-z*(30+13*(i%7)));
  g.scale(1,1.78);g.rotate(i+t*5);g.scale(.6+i%3*.31,.7+i%4*.12);
  g.fillStyle='#232633';g.fillRect(-4,-2,8,5);g.fillStyle='#abae80';g.fillRect(-3,-3,6,2);g.restore();
 }
 g.restore();
}
