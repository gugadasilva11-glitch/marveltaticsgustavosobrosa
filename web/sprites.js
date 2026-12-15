// Each atlas has four horizontal strips: idle, run, basic attack and ability.
const moveRows={idle:0,run:1,attack:2,cast:3};
const loadedSheets=new Map(),frameCache=new Map(),emptySprite=document.createElement('canvas');
emptySprite.width=emptySprite.height=1;
function sheetFor(id){
 if(id===98&&!loadedSheets.has(id)){
  const image=sentinelAtlas();
  loadedSheets.set(id,{image,preview:image,side:144});
 }
 if(!loadedSheets.has(id)){
  const image=new Image();
  image.src='arcade-'+id+'.png?v='+(id===1?'stark14':'maa4');
  const preview=new Image();preview.src='unit-'+id+'.webp?v=maa4';
  loadedSheets.set(id,{image,preview,side:144});
 }
 return loadedSheets.get(id)
}
function framesFor(id){
 const {image,side}=sheetFor(id);
 return id===98?12:image.naturalWidth?Math.round(image.naturalWidth/side/(id===1?3:1)):12
}
function sprite(id,anim='idle',frame=0,star=1){
 const {image,preview,side}=sheetFor(id);
 if(id!==98&&(!image.complete||!image.naturalWidth))return (id!==1||star===1)&&preview.complete&&preview.naturalWidth?preview:emptySprite;
 const col=((Math.floor(frame)%framesFor(id))+framesFor(id))%framesFor(id)+(id===1?(star-1)*framesFor(id):0),row=moveRows[anim]??0,key=id+'/'+row+'/'+col;
 if(!frameCache.has(key)){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=side;
  const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  g.drawImage(image,col*side,row*side,side,side,0,0,side,side);
  if(frameCache.size>=600)frameCache.delete(frameCache.keys().next().value);
  frameCache.set(key,canvas)
 }
 return frameCache.get(key)
}


// The existing attack strips load on frame 2 and reach extension on frame 5.
// Ease the body's weight transfer continuously between these poses.
function poseEase(t){
 const x=Math.min(1,Math.max(0,t));
 return x*x*(3-2*x);
}
function poseStyle(u,anim){
 const kind=u.strikeKind||strikeTypes[u.id];
 if(anim==='cast'){
  if(kind==='guard')return 'guard';
  if(kind==='speed'||kind==='portal')return 'dash';
  if(kind==='airdrop'||kind==='volley')return 'salvo';
  if(u.id===2)return 'landing';
  if([10,19,20,21,23,28,43,49,52,68,72,78,93,96].includes(u.id))return 'guard';
  if([11,12,15,18,36,37,50,53,54,62,67,71,73,87,94].includes(u.id))return 'dash';
  if([30,60,75,97].includes(u.id)||(u.id===1&&u.star>1))return 'salvo';
 }
 if(kind==='staff')return 'slash';
 if(kind==='arrow'||kind==='cable')return 'bow';
 if(['shield','hammer','ring','arrow','web','spear','crescent','cable'].includes(kind))return 'throw';
 if(['optic','repulsor','lightning','stretch','sonic','drain'].includes(kind))return 'beam';
 if(['bullet','blaster','shell'].includes(kind))return 'shot';
 if(['claws','blades','blade','baton'].includes(kind))return u.range>2?'throw':'slash';
 if(kind==='brawl')return 'jab';
 if(kind==='seismic'||kind==='wave')return 'heavy';
 if(u.range<=1)return roster[u.id].tank||kind==='quake'?'heavy':'jab';
 return 'channel';
}
function drawCombatPose(ctx,u,anim,f,size,time,aim=0){
 if(u.id===11&&anim==='cast'){
  const t=Math.min(1,Math.max(0,(time-u.motionStart)/Math.max(.01,u.end-u.motionStart)));
  const depth=Math.min(1,t*3,(1-t)*3);
  ctx.save();ctx.globalAlpha=.45+.55*depth;ctx.strokeStyle='#ffe177';ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(0,0,9+depth*14,3+depth*3,0,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.rect(-size.side,-size.side,size.side*2,size.side);ctx.clip();
  ctx.globalAlpha=1-depth*.65;ctx.drawImage(sprite(u.id,'idle',f,u.star),-size.side/2,-size.foot+depth*size.side,size.side,size.side);
  ctx.restore();return;
 }
 if(u.id===98){
  ctx.drawImage(sprite(98,anim,f),-size.side/2,-size.foot,size.side,size.side);return;
 }
 let x=0,y=0,angle=0,extension=0,load=0;
 const reduced=typeof lessMotion!=='undefined'&&lessMotion.matches;
 if(anim==='attack'||anim==='cast'){
  const style=poseStyle(u,anim);
  const duration=Math.max(.01,u.end-u.motionStart);
  const t=Math.max(0,Math.min(1,(time-u.motionStart)/duration));
  const delay=u.releaseAt-u.motionStart;
  let release=.42;
  if(delay>0&&delay<duration)release=delay/duration;
  if(style==='landing')release=Math.min(.85,.48/duration);
  const before=Math.min(1,t/release),after=Math.max(0,(t-release)/(1-release));
  const wind=poseEase(before/.5)*(1-poseEase((before-.5)/.5));
  const reach=poseEase((before-.44)/.56);
  const recover=poseEase((after-.12)/.88);
  const push=reach*(1-recover);extension=push;load=wind;
  const recoil=poseEase(after/.23)*(1-poseEase((after-.23)/.77));
  let advance=0;
  // A thrown shield leaves at cell 3 and returns at cell 10.
  if(u.id===0&&style==='throw'){
   const caught=Math.min(.96,release+.56/duration);
   if(t<release)f=Math.floor(before*3);
   else if(t<caught)f=3+Math.floor(7*(t-release)/(caught-release));
   else f=10+Math.round(poseEase((t-caught)/(1-caught)));
  }else{
   f=Math.round(2*poseEase(before/.5)+3*reach+6*recover);
  }
  switch(style){
   case 'landing':
    y=3.5*push;angle=-.09*wind+.13*push;break;
   case 'dash':
    advance=14*push-3*wind;y=-5*push;angle=.16*push-.05*wind;break;
   case 'heavy':
    advance=13*push-4*wind;y=2*wind-2*push;angle=.13*push-.095*wind;break;
   case 'slash':
    advance=18*push-3*wind;y=-3*push;angle=.1*push-.09*wind;break;
   case 'jab':
    advance=17*push-3*wind;y=-1.5*push;angle=.08*push-.05*wind;break;
   case 'bow':
    advance=-5*wind+3*push-3*recoil;angle=-.05*wind+.09*push-.07*recoil;break;
   case 'throw':
    advance=4*push-3*wind;angle=.105*push-.105*wind;break;
   case 'shot':
    advance=-4*recoil;angle=.035*push-.085*recoil;break;
   case 'salvo':
    advance=-5*recoil;angle=-.06*wind-.09*recoil;break;
   case 'beam':
    advance=-3*recoil;angle=.055*push-.065*recoil;break;
   case 'guard':
    y=2.4*wind-1.5*push;angle=-.04*wind+.035*push;break;
   case 'channel':
    y=-3.5*push;angle=-.055*wind+.04*push;break;
  }
  if(u.id===36&&anim==='attack'){advance=7*push-3*wind;angle=-.055*wind+.055*push;y=2*wind-4*push}
  const scale=size.visible/82;
  x=advance*Math.cos(aim)*scale;
  y=(y+advance*Math.sin(aim)*.78)*scale;
  // Keep the feet planted when aiming up or down a steep row.
  if(style!=='guard'&&style!=='landing')angle+=.055*Math.sin(aim)*push;
 }
 ctx.save();
 if(!reduced){ctx.translate(x,y);ctx.rotate(angle)}
 const frame=sprite(u.id,anim,f,u.star);
 if(anim==='attack'&&u.id===36&&!reduced)lowHook43(ctx,u,size,Math.min(1,Math.max(0,(time-u.motionStart)/Math.max(.01,u.end-u.motionStart))),extension,load,aim);
 else if(anim==='attack'&&punchAnchors[u.id]&&!reduced)drawPunch(ctx,u,sprite(u.id,'attack',5,u.star),size,extension,load,aim);
 else ctx.drawImage(frame,-size.side/2,-size.foot,size.side,size.side);
 if(u.id===31&&(anim==='attack'||anim==='cast')){
  const t=(time-u.motionStart)/(u.end-u.motionStart);
  const swing=anim==='cast'?Math.sin(2*Math.PI*t):Math.sin(Math.PI*t);
  ctx.translate(5,-size.visible*.62);ctx.rotate(aim*.82);
  const hx=8+10*Math.abs(swing),hy=-5+6*swing;
  ctx.lineCap='round';
  function bar(a,b,x,y,w,color){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke()}
  bar(0,0,hx,hy,7,'#141428');bar(0,0,hx,hy,4,'#dee2ed');
  ctx.translate(hx,hy);ctx.rotate(-1.38+1.57*Math.abs(swing)*(swing<0?-1:1));
  bar(-6,0,22,0,5,'#141428');bar(-5,0,21,0,3,'#9db0cb');bar(5,-1,21,-1,1,'#ffffff');bar(-2,0,3,0,5,'#443952');bar(19,0,21,0,3,'#ffe4a1');
 }
 ctx.restore();
}

// Hand anchors on the attack strip, in hundredths of the atlas frame.
// Each leading arm has its own shoulder, cut line, sleeve and glove palette.
const punchAnchors={
 2:[68,32,73,27,56,13,'369834','5cca40'],3:[63,31,68,26,44,6,'303442','aa8e7a'],
 10:[70,32,74,23,52,11,'be3240','b9e1e4'],11:[58,30,61,29,43,6,'202d6a','e9a936'],
 20:[58,42,62,37,62,6,'554039','927969'],25:[61,35,65,26,53,13,'ad561b','ff9c27'],
 27:[54,30,57,22,44,6,'413937','b9866b'],28:[59,29,64,18,44,8,'cc8425','a56243'],
 29:[59,33,64,26,46,6,'225033','edb739'],32:[57,26,63,22,41,6,'25472c','ffcb47'],
 35:[63,34,68,29,53,9,'764b37','ca8b55'],
 37:[57,30,62,25,48,6,'143459','ecc361'],40:[59,38,66,33,53,7,'236fb7','64d4ff'],
 44:[65,47,70,41,63,6,'363647','ab374a'],45:[64,37,70,28,48,7,'141020','ffdc26'],
 50:[65,38,72,27,58,7,'4170bd','78d7ed'],57:[58,37,61,27,45,6,'126866','68d0be'],
 67:[51,37,58,34,50,6,'275f65','96c9c9'],69:[60,31,68,24,45,8,'519339','8aca59'],
 71:[58,36,62,32,55,6,'ac213a','eee4dc'],73:[59,32,63,28,53,7,'4b78ad','c68967'],
 74:[55,32,59,30,45,6,'b82f13','f1b182'],77:[56,37,61,34,59,8,'335165','ce9378'],
 83:[59,36,65,29,54,9,'354456','85919f'],88:[58,34,62,28,48,7,'19687b','dbe6ed'],
 89:[62,31,69,25,48,10,'b67b4e','ebbd82'],90:[59,32,65,27,46,6,'b62924','eac359']
};
function drawPunch(ctx,u,frame,size,push,wind,aim){

 const [sx,sy,cut,top,bottom,base,sleeve,glove]=punchAnchors[u.id];

 const w=base*.82;

 const s=size.side/100,high=u.swingSide?1:-1;

 ctx.save();ctx.translate(-size.side/2,-size.foot);ctx.scale(s,s);

 ctx.save();ctx.beginPath();ctx.rect(0,0,100,100);ctx.rect(cut,top,100-cut,bottom-top);

 ctx.clip('evenodd');ctx.drawImage(frame,0,0,100,100);ctx.restore();

 const angle=aim*.82+.08*high;

 const radius=(w>=10?33:36)*push;

 const wx=sx+(10-5*wind)*(1-push)+radius*Math.cos(angle);

 const wy=sy+(-5+high*3+wind*4)*(1-push)+radius*Math.sin(angle);

 const ex=(sx+wx)/2-(5+wind*4)*(1-push),ey=(sy+wy)/2+12*(1-push)+high*2;

 ctx.lineCap='round';ctx.lineJoin='round';

 function segment(x,y,tx,ty,width,color){

  ctx.beginPath();ctx.moveTo(Math.round(x),Math.round(y));ctx.lineTo(Math.round(tx),Math.round(ty));

  ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();

 }

 const ink='#140f21';

 if(push>.48){

  ctx.globalAlpha=.65*push;

  for(const d of [-1,1])segment(ex,ey+d*w*.62,wx,wy+d*w*.45,1,'#fff2cc');

  ctx.globalAlpha=1;

 }

 function muscle(ax,ay,bx,by,width,pigment,fore){

  const d=Math.hypot(bx-ax,by-ay),r=width*.5;

  ctx.save();ctx.translate(ax,ay);ctx.rotate(Math.atan2(by-ay,bx-ax));

  ctx.beginPath();ctx.moveTo(-r*.65,0);

  ctx.quadraticCurveTo(-r,-r*1.3,d*.44,-r*1.11);

  ctx.lineTo(d,-r*.66);ctx.quadraticCurveTo(d+r*.65,0,d,r*.62);

  ctx.lineTo(d*.45,r*1.1);ctx.quadraticCurveTo(-r*.66,r*1.32,-r*.65,0);

  ctx.strokeStyle=ink;ctx.lineWidth=1.55;ctx.stroke();ctx.fillStyle='#'+pigment;ctx.fill();ctx.clip();

  const tone=ctx.createLinearGradient(0,-r,0,r);

  for(const [t,c] of [[0,'#fff4d2b8'],[.22,'#fff2d522'],[.45,'#33062424'],[.7,'#250c2590'],[1,'#21091de0']])tone.addColorStop(t,c);

  ctx.fillStyle=tone;ctx.fillRect(-r,-2*r,d+2*r,4*r);

  segment(0,-r*.49,d*.33,-r*.67,.75,'#fff8ddaa');

  if(fore)segment(d*.74,-r,d*.79,r,.88,'#1a111f99');

  ctx.restore();

 }

 muscle(sx,sy,ex,ey,w,sleeve,false);

 muscle(ex,ey,wx,wy,w*.91,glove,true);

 ctx.translate(wx,wy);ctx.rotate(angle);ctx.scale(w/8,w/8);

 ctx.lineWidth=1.45;ctx.fillStyle='#'+glove;ctx.strokeStyle=ink;

 ctx.beginPath();ctx.moveTo(-3,-2);ctx.lineTo(0,-4);ctx.lineTo(4,-4.3);

 ctx.lineTo(6,-2);ctx.lineTo(5,2);ctx.lineTo(3,4);ctx.lineTo(-1,3.5);ctx.lineTo(-3,2);ctx.closePath();ctx.stroke();ctx.fill();

 segment(-1,1,3,2,3,'#190c2a88');segment(.5,.5,3,.2,1.2,'#2e0e2377');

 for(let j=0;j<3;j++){

  segment(2+j*1.3,-2.9+j*.35,2+j*1.3,-1.7+j*.35,.95,'#fff2cef0');

 }

 segment(-1,-1.9,1,-2.9,1.1,'#ffffe2bb');

 ctx.restore();

}



// Original 96px pixel rig. Four strips, twelve poses per strip.

function sentinelAtlas(){

 const sheet=document.createElement('canvas');sheet.width=1728;sheet.height=576;

 const out=sheet.getContext('2d');out.imageSmoothingEnabled=false;

 const tile=document.createElement('canvas');tile.width=tile.height=96;

 const c=tile.getContext('2d');

 const ink='#100d20',violet=[ink,'#301935','#5c2852','#943f76','#c56997','#f4b4c3'],steel=[ink,'#17223d','#2b4364','#486595','#779cd0','#c2e3ff'],face=[ink,'#18182b','#352d43','#584961','#a38da2','#edd0cb'];

 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}

 function oval(x,y,rx,ry,col){

  for(let i=-ry;i<=ry;i++){const n=Math.round(rx*Math.sqrt(1-(i/(ry+.35))**2));rect(x-n,y+i,n*2+1,1,col)}

 }

 function orb(x,y,r,p){

  oval(x,y,r,r,p[0]);oval(x,y,r-1,r-1,p[1]);oval(x,y-1,r-2,r-2,p[2]);

  oval(x-1,y-2,r-3,r-3,p[3]);rect(x-r+2,y-3,2,4,p[4]);rect(x-r+3,y-r+2,4,1,p[5]);

 }

 function core(x,y,r,glow){

  oval(x,y,r+1,r+1,ink);oval(x,y,r,r,'#af501b');oval(x,y-1,r-1,r-1,'#ffaf24');

  oval(x,y-1,Math.max(1,r-2),Math.max(1,r-2),glow?'#fffbd4':'#ffdf57');

  rect(x-1,y-2,2,1,'#fff');

  if(glow){rect(x-1,y-r-3,1,2*r+6,'#fffbc2');rect(x-r-3,y-1,2*r+6,1,'#fffbc2')}

 }

 function plate(ax,ay,bx,by,r,t,p){

  const len=Math.max(1,Math.hypot(bx-ax,by-ay)),dx=(bx-ax)/len,dy=(by-ay)/len;

  for(let j=0;j<=Math.ceil(len);j++){

   const q=j/Math.ceil(len),w=Math.round(r+(t-r)*q+Math.sin(q*Math.PI)*1.2);

   for(let k=-w;k<=w;k++){

    const a=k/w;

    const h=Math.abs(k)===w||j===0||j===Math.ceil(len)?0:a<-.72?2:a<-.53?4:a<-.4?5:a<-.04?3:a<.49?2:1;

    rect(ax+dx*j+dy*k,ay+dy*j-dx*k,1.28,1.28,p[h])

   }

  }

 }

 for(let row=0;row<4;row++)for(let f=0;f<12;f++){

  c.clearRect(0,0,96,96);

  const a=f*Math.PI/6,walk=row===1,fire=row===2?Math.min(1,f/3,Math.max(0,(11-f)/4)):0,

   cast=row===3?Math.min(1,f/4,(11-f)/4):0,step=walk?Math.sin(a):0,

   bob=Math.round(walk?-Math.abs(step)*3:row===0?Math.sin(a)*1.5:cast*-3),x=43+Math.round(fire*2),y=28+bob;

  function leg(side){

   const hip=x+side*6,foot=x+side*(walk?5+16*step:14+cast*4),lift=walk?Math.max(0,side*Math.cos(a))*10:0,

    fy=85-lift-(side>0?2:0),kx=(hip+foot)*.5+4+lift*.57,ky=64+bob-lift*.42;

   plate(hip,47+bob,kx,ky,6,5,violet);orb(kx,ky,5,steel);plate(kx,ky,foot,fy,6,4,steel);

   rect(foot-5,fy-4,10,2,steel[1]);rect(foot-3,fy-4,5,1,steel[4]);

   oval(foot+2,fy,8,4,ink);oval(foot+2,fy-1,7,3,steel[2]);rect(foot-2,fy-3,7,1,steel[5]);rect(foot-5,fy+2,15,2,ink);

   rect(foot-3,fy+2,12,1,steel[3]);

  }

  function arm(side){

   const near=side<0,push=near?fire:0,sw=side*step,ax=x+side*14,ay=y-4,

    ex=ax+side*(5+cast*4)-sw*7+push*23,ey=ay+14-12*push-17*cast,

    hx=ex+side*3+6+push*16+side*cast*8-sw*6,hy=ey+11-14*push-20*cast+sw*3;

   orb(ax,ay,8,violet);plate(ax,ay+3,ex,ey,5,4,steel);orb(ex,ey,5,violet);plate(ex,ey,hx,hy,5,4,steel);

   rect(ax-5,ay-4,6,1,violet[5]);rect(ax-6,ay-3,2,3,violet[4]);

   oval(hx,hy,5,5,ink);oval(hx,hy,4,4,steel[2]);

   for(let k=-1;k<=1;k++){rect(hx-3+k*2+2,hy+1,2,4,ink);rect(hx-3+k*2+2,hy+1,1,3,steel[4])}

   if(cast>.35||push>.4)core(hx+1,hy,3,cast>.7||push>.8);

   else rect(hx-2,hy-3,5,1,steel[4]);

  }

  leg(1);leg(-1);arm(1);

  plate(x,y+7,x,y+21,8,10,violet);

  for(let i=0;i<3;i++){rect(x-7,y+9+i*4,16,2,ink);rect(x-4,y+9+i*4,12,1,violet[4])}

  oval(x,y+19,11,5,ink);rect(x-10,y+16,21,5,steel[2]);rect(x-9,y+16,19,1,steel[4]);rect(x+1,y+16,5,5,ink);rect(x+2,y+17,3,3,violet[4]);

  plate(x,y-9,x,y+10,14,9,steel);

  for(const side of [-1,1]){

   const cx=x+side*7;oval(cx,y-1,8,7,ink);oval(cx,y-2,7,6,steel[2]);oval(cx-1,y-4,6,3,steel[3]);rect(cx-4,y-6,7,1,steel[5]);rect(cx+1,y+2,5,1,steel[1]);

  }

  core(x+3,y+1,cast>.5?6:4,cast>.45);

  const tx=x+3,ty=y-15;

  orb(tx,ty,9,violet);rect(tx-6,ty-4,3,9,violet[2]);rect(tx-3,ty-3,11,10,ink);rect(tx-2,ty-2,9,8,face[2]);

  rect(tx-2,ty-2,8,2,face[3]);rect(tx-3,ty-1,10,2,ink);rect(tx-2,ty,4,1,'#ffb038');rect(tx+4,ty,3,1,'#ffb038');

  rect(tx+2,ty,1,4,face[4]);rect(tx-1,ty+4,6,1,ink);rect(tx,ty+6,5,1,face[4]);

  rect(tx-5,ty-5,11,1,violet[4]);rect(tx-8,ty,3,5,ink);rect(tx-7,ty+1,2,3,steel[3]);

  if(cast>.65){rect(tx-4,ty,12,1,'#ffe96a');rect(tx-2,ty,3,1,'#fff')}

  arm(-1);

  out.drawImage(tile,f*144,row*144,144,144);

 }

 return sheet;

}

function lowHook43(ctx,u,size,t,push,wind,aim){
 const frame=sprite(u.id,'attack',0,u.star);
 ctx.save();ctx.translate(-size.side/2,-size.foot);ctx.scale(size.side/144,size.side/144);
 ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(95,0);ctx.lineTo(83,46);ctx.lineTo(69,54);ctx.lineTo(0,57);ctx.lineTo(0,144);ctx.lineTo(144,144);ctx.lineTo(144,0);ctx.closePath();ctx.clip();
 ctx.drawImage(frame,0,0,144,144);ctx.restore();
 const guard=Math.sin(Math.PI*t)**1.1,a=Math.min(.46,Math.max(-.09,aim*.72))+.13;
 const x=77+5*push-2*wind,y=47+2*wind;
 const reach=Math.min(1,push*1.06);
 const wx=x+(1-reach)*(-53*Math.cos(guard*2)-3*wind)+reach*61*Math.cos(a);
 const wy=y+(1-reach)*(-9+46*Math.sin(guard*2))+reach*61*Math.sin(a);
 const ex=x-(1-reach)*29*Math.cos(guard*1.22)+reach*30*Math.cos(a);
 const ey=y+(1-reach)*(-7+35*guard)+reach*(4+30*Math.sin(a));
 const ink='#231b29';
 function stroke(points,c,w){
  ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
 }
 ctx.lineJoin=ctx.lineCap='round';
 const arm=[[x,y],[ex,ey],[wx,wy]];
 stroke(arm,ink,11);stroke(arm,'#60555e',9);
 stroke([[x,y],[ex,ey]],'#a59b9b',10);
 stroke([[x+1,y+3],[ex,ey+2],[wx,wy+2]],'#542b43',3);
 stroke([[x+1,y-2],[ex,ey-2],[wx,wy-1]],'#c7bcba',6);
 stroke([[x+1,y-4],[ex,ey-4],[wx,wy-3]],'#fff9ed',2);
 stroke([[x-1,y-1],[x+(ex-x)*.55,y+(ey-y)*.55]],'#93888b',4);
 stroke([[x+3,y],[x-1,y]],'#ada1a0',9);
 stroke([[x+2,y-5],[x-2,y-5]],'#f3ece1',1.5);
 ctx.translate(wx,wy);ctx.rotate(Math.atan2(wy-ey,wx-ex));
 const pixels=['   ######  ','  #HHLHLH# ',' #HLMLMLML#',' #LLMMMMMD#','  MMDMMMD# ','  DDLLLDD# ','  #MDMDD#  ','   #####   '];
 const c={'#':ink,H:'#fffaf1',L:'#d9cfcb',M:'#a1989b',D:'#524551'};
 pixels.forEach((row,j)=>[...row].forEach((v,i)=>{if(c[v]){ctx.fillStyle=c[v];ctx.fillRect(i-2,j-4,1.3,1.3)}}));ctx.restore();
}
