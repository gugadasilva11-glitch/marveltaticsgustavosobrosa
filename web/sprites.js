// Rasterize each pose on a low-resolution canvas and cache it for the renderer.
const spriteCache=new Map();
function fallbackSprite(id,anim='idle',frame=0){
 const key=[id,anim,frame].join('/');if(spriteCache.has(key))return spriteCache.get(key);
 const h=roster[id], c=document.createElement('canvas');c.width=52;c.height=54;const g=c.getContext('2d');
 const edge='#192037',skin=({2:'#85b95f',10:'#b3c3cd',12:'#6089bc',15:'#5799c6',17:'#a7825c',18:'#80b869',19:'#9db2a6',20:'#ae834c',24:'#ffc74a',25:'#d89851',28:'#946545',30:'#80583f'})[id]||'#edb88b';
 function tone(hex,n){return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(hex.slice(i,i+2),16)+n)).toString(16).padStart(2,'0')).join('')}
 function p(col,...v){g.fillStyle=col;g.beginPath();g.moveTo(v[0],v[1]);for(let n=2;n<v.length;n+=2)g.lineTo(v[n],v[n+1]);g.closePath();g.fill()}
 function r(col,x,y,w,l){g.fillStyle=col;g.fillRect(x,y,w,l)}
 const heavy=[2,10,15,19,20,25,28].includes(id), atk=anim==='attack'||anim==='cast', punch=atk?[0,4,9,3][frame%4]:0;
 const stride=anim==='run'?[0,4,0,-4][frame%4]:0,bob=anim==='run'?frame%2:anim==='idle'&&frame>1?1:0;
 if(id===17){g.translate(6,11);g.scale(.80,.80)}
 if(heavy){g.translate(-3,-2);g.scale(1.14,1.04)}
 g.translate(0,bob);
 if([4,6,13,14,30].includes(id))p(tone(h.b,-40),18,18,28,20,23,35,10,43,5,42,13,31);
 function leg(x,dir){p(edge,x,31,x+8,31,x+7+dir,40,x+5+dir,46,x+8+dir,47,x+8+dir,50,x-3+dir,50,x-4+dir,46,x-1+dir,39);p(tone(h.a,-30),x+1,32,x+6,32,x+5+dir,39,x+1+dir,44,x-1+dir,43);p(h.b,x+1+dir,41,x+5+dir,40,x+4+dir,45,x+6+dir,47,x-2+dir,47);r(tone(h.b,30),x+dir,42,2,3)}
 leg(25,3+stride);leg(17,-3-stride);
 p(edge,15,17,24,15,31,17,34,21,31,27,29,34,20,36,14,32,12,23);
 p(h.a,16,18,24,17,30,18,32,21,28,27,28,32,21,34,16,31,14,22);p(tone(h.a,32),16,19,22,17,25,19,22,23,16,24);
 p(tone(h.a,-35),24,24,30,21,27,31,23,31);r(h.b,16,30,13,3);r('#e5c58a',22,30,3,3);
 function arm(x,y,f,back){p(edge,x,y,x+6,y-1,x+9,y+4,x+9+f,y+8,x+6+f,y+12,x+1+f,y+11,x-2,y+6);p(back?tone(h.a,-22):h.a,x+1,y+1,x+5,y,x+7,y+4,x+4,y+6,x,y+5);p([2,19,25,28,20].includes(id)?skin:h.b,x+4,y+5,x+7,y+4,x+7+f,y+8,x+5+f,y+10,x+2+f,y+9)}
 arm(10,20,-2-stride,false);arm(28,18,Math.min(punch,8)+stride,true);
 p(edge,18,6,26,4,31,7,32,12,34,14,31,16,29,19,21,18,18,14);
 p(skin,20,8,28,7,30,10,30,12,32,14,29,15,28,17,23,17,20,13);
 p(h.h,17,8,20,4,27,3,31,6,31,9,27,8,25,10,21,10,21,13,18,12);
 r(edge,28,11,3,1);r(tone(skin,-40),26,16,3,1);
 if([3,6,11,13,14,18,21,23,27,31].includes(id))p(h.h,18,7,22,8,21,15,18,20,13,20,16,15);
 if([0,1,5,9,26,29].includes(id)){p(h.a,18,7,23,5,29,6,31,9,30,13,25,12,21,14,18,12);r('#f2efcf',27,10,4,2)}
 if([5,9,17,26].includes(id)){p(id===9?edge:h.h,17,10,14,1,22,6);p(id===9?edge:h.h,27,6,32,1,31,10)}
 if(id===0){p(edge,5,23,9,19,17,19,22,24,22,30,17,35,10,35,5,31);for(const [col,x,y,w] of [['#bb3948',6,21,15],['#e8e6cf',8,23,11],['#be4550',10,25,7],['#3e6399',11,26,5]])r(col,x,y,w,w-2);r('#e8ecdc',13,26,2,3);r('#fff3d2',24,6,2,3)}
 if(id===1){p('#e8b74b',22,8,30,8,30,14,27,17,23,15);r('#8af7ff',26,10,5,2);r('#bbffff',21,20,5,3)}
 if(id===2){p('#6eaf50',14,18,22,17,29,18,32,22,25,24,19,24);r('#4d8244',21,25,6,2)}
 if(id===4){r('#935e40',34+punch,17,2,13);r(edge,30+punch,13,11,7);r('#abb9cb',30+punch,13,10,5)}
 if(id===7){p('#ae8c59',36,8,42,14,43,24,40,31,35,36,39,27,40,18);r('#c4c8c9',35,9,1,26)}
 if(id===8){r('#e7ba37',20,9,12,4);r('#fc3437',23,10,9,2);r(h.b,18,18,3,12)}
 if(id===9)for(let j=0;j<3;j++){p('#d9eafa',36+punch,25+j*2,48+punch,21+j*2,37+punch,27+j*2);p('#545872',9,28+j*2,1,26+j,9,30+j*2)}
 if(id===17||id===16){r(edge,28+punch,21,id===17?21:13,7);r('#718191',30+punch,21,id===17?18:10,3);r('#e4aa55',36+punch,22,3,2);if(id===17){p('#775847',17,33,8,31,4,22,2,27,4,36,16,39);r(edge,4,31,5,3);r(edge,21,10,10,3)}}
 if(id===20){for(let j=0;j<4;j++){p('#8c673b',18+j*3,10,16+j*4,1+j%2*3,21+j*3,8);r('#699648',17+j*4,2+j%2*3,3,2);r('#654e36',17+j*3,20+j%2*3,1,8)}}
 if(id===18||id===19){p('#bfcedb',35+punch,26,44+punch,8,39+punch,24);r('#94724b',34+punch,25,3,4)}
 if(id===24){for(let j=0;j<4;j++)p(j%2?'#ffb331':'#ef6030',17+j*3,11,17+j*3,1+j%3,22+j*3,8)}
 if(id===25)for(let j=0;j<12;j++)r('#a15d31',15+j*7%16,19+j*3%12,3,1);
 if(id===21){p('#86b16b',21,7,16,0,18,1,23,6);p('#86b16b',26,6,30,0,28,1,24,6)}
 if(id===30){r(edge,23,10,7,2);r(edge,26,10,3,3)}
 if(id===31||id===26){r('#bcc7d4',34+punch,16,2,14);r('#a7b1bd',9,25,2,13)}
 if(atk&&frame===2){
  if([1,8,13,14,24].includes(id)){const beam=id===8?'#ff384e':id===24?'#ffc95a':'#96edf4';p(beam,34,17,42,14,40,17,51,16,42,20,44,22,35,21)}
  if([7,16,17,30].includes(id))p('#ffc66c',42,21,50,18,46,21,51,23,44,25);
  if([5,9,18,19,26,31].includes(id))for(let j=0;j<2;j++)p('#cdeaff',35,28+j*3,45,17+j*3,49,12+j*3,46,20+j*3);
  if([2,10,15,20,25,28].includes(id)){p(tone(h.a,-28),31,18,39,17,44,21,44,26,36,27,32,25);p(h.a,34,19,39,18,43,21,42,24,36,24)}
 }
 if(anim==='run'&&[3,6,13,14,18,23,27,31].includes(id))p(h.h,19,8,19,15,12-frame,18,15-frame,14,12,14);
 if(anim==='cast'){for(let j=0;j<4;j++)r(h.b,7+(j*11+frame*3)%36,9+(j*9+frame*4)%23,2,2)}
 spriteCache.set(key,c);return c
}

const sheets=roster.map(hero=>{const image=new Image();image.src='hero-'+hero.i+'.png';return image});
const poses=new Map();
function sprite(id,anim='idle',frame=0){
 const image=sheets[id],row=['idle','run','attack','cast'].indexOf(anim);
 if(!image.complete||!image.naturalWidth)return fallbackSprite(id,anim,frame%4);
 const cols=Math.round(image.naturalWidth/96),col=frame%cols,key=id+'/'+row+'/'+col;
 if(!poses.has(key)){const c=document.createElement('canvas');c.width=c.height=96;c.getContext('2d').drawImage(image,col*96,row*96,96,96,0,0,96,96);poses.set(key,c)}
 return poses.get(key);
}

function framesFor(id){return Math.max(6,Math.round((sheets[id].naturalWidth||576)/96))}
