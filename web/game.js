'use strict';
const $=s=>document.getElementById(s), field=$('field'),ctx=field.getContext('2d'), arena=new Image();arena.src='arena.png';const stages=new Image();stages.src='arenas.png';let bodies=[],carry=null, heldItem=false;
const names=['Vega','Mercúrio-7','Nebulosa','Sentinela','Echo','Orion','Espectro'],colors=['#af8248','#50658d','#835789','#8a5b50','#42716a','#7b7352','#596c82','#7a536b'];
const arenas=['Helicarrier','Sala de Perigo','Wakanda','Knowhere'],filters=['none','hue-rotate(125deg) saturate(.78)','hue-rotate(57deg) saturate(.95)','hue-rotate(263deg) saturate(.9)'];
let profile={name:'Agente 01',color:'#987d4b',arena:0,look:0};
try{Object.assign(profile,JSON.parse(localStorage.getItem('alliance-agent')||'{}'))}catch{}
const xpSteps=[0,2,2,6,10,20,36,48,72,84,Infinity],odds=[[100,0,0,0,0],[100,0,0,0,0],[75,25,0,0,0],[55,30,15,0,0],[45,33,20,2,0],[25,40,30,5,0],[19,30,40,10,1],[16,20,35,25,4],[9,15,30,35,11],[5,10,20,40,25]],pool=[30,25,18,10,9];
let players,me,shop,gold,xp,level,round,locked,phase,sel,enemy,units,effects,elapsed,delay,last=0,drag=null,point=null,finished=false,oppIndex=1,loot=null;
const msg=s=>$('status').textContent=s, pick=a=>a[Math.floor(Math.random()*a.length)], newUnit=(id,pos)=>({id,pos,star:1,item:null});
const board=p=>p.pieces.filter(u=>u.pos<28),bench=p=>p.pieces.filter(u=>u.pos>=28),free=(p,lo,hi)=>Array.from({length:hi-lo},(_,i)=>lo+i).find(n=>!p.pieces.some(u=>u.pos===n));
function init(){players=[profile.name,...names.slice(0,6)].map((name,i)=>({name,hp:100,pieces:[],streak:0,idx:i}));me=players[0];me.pieces=[newUnit(pick(playable.filter(h=>h.cost===1)).i,10)];for(const p of players.slice(1)){p.pieces=[newUnit(pick([2,10,19,25,28]),2),newUnit(pick([8,17,7,13,16]),12),newUnit(pick([26,21,27,29]),4)]}players.slice(1).forEach(formation);shop=[];gold=2;xp=0;level=1;round=1;locked=false;phase='prep';sel=null;enemy=hydraWave(1);units=[];effects=[];finished=false;clearForge();heldItem=false;shop=draw();update();msg('Partida de teste pronta. Recrute, posicione e inicie o combate.')}
function remaining(id,reserved=shop){return pool[roster[id].cost-1]-players.reduce((n,p)=>n+p.pieces.filter(u=>u.id===id).reduce((a,u)=>a+3**(u.star-1),0),0)-reserved.filter(x=>x===id).length}
function availableTiers(lvl,reserved=shop){
 return odds[Math.min(9,lvl-1)].map((weight,i)=>{
  const ids=playable.filter(h=>h.cost===i+1&&remaining(h.i,reserved)>0);
  return {w:ids.length?weight:0,ids};
 });
}
function showShopOdds(){
 const tiers=availableTiers(level,[]),total=tiers.reduce((sum,t)=>sum+t.w,0);
 $('shopOdds').innerHTML='<small>Próxima loja</small>'+tiers.map((t,i)=>{
  const chance=(total?100*t.w/total:0).toLocaleString('pt-BR',{maximumFractionDigits:1});
  return '<span style="--tier:'+coins[i]+'" title="Custo '+(i+1)+' · '+chance+'% por vaga"><b>◈ '+(i+1)+'</b> '+chance+'%</span>';
 }).join('');
}
function sample(lvl){const tiers=availableTiers(lvl).filter(t=>t.w>0);let roll=Math.random()*tiers.reduce((s,t)=>s+t.w,0);for(const t of tiers){roll-=t.w;if(roll<=0){let k=Math.random()*t.ids.reduce((s,h)=>s+remaining(h.i),0);return t.ids.find(h=>(k-=remaining(h.i))<=0)?.i??t.ids[0].i}}return null}
function draw(){shop=[];for(let i=0;i<5;i++)shop.push(sample(level));return shop}
function merge(p){for(let star=1;star<3;star++){for(const h of roster){const group=p.pieces.filter(u=>u.id===h.i&&u.star===star).sort((a,b)=>a.pos-b.pos);if(group.length>=3){group[0].star++;if(p===me)group[0].promoted=Date.now();mergeGear(group[0],group.slice(1,3),p);p.pieces=p.pieces.filter(u=>u!==group[1]&&u!==group[2]);merge(p);return}}}}
function buy(i){if(phase!=='prep'||shop[i]==null)return;const id=shop[i],h=roster[id],pos=free(me,28,37);if(gold<h.cost)return msg('Créditos insuficientes.');if(pos===undefined&&me.pieces.filter(u=>u.id===id&&u.star===1).length<2)return msg('Reserva cheia. Venda ou posicione um herói.');const oldRank=Math.max(0,...me.pieces.filter(u=>u.id===id).map(u=>u.star));gold-=h.cost;me.pieces.push(newUnit(id,pos??37));shop[i]=null;merge(me);sel=null;update();const rank=Math.max(...me.pieces.filter(u=>u.id===id).map(u=>u.star));msg(rank>oldRank&&rank>1?h.name+' evoluiu para '+rank+' estrelas!':h.name+' recrutado.')}
function gainXP(n){xp+=n;while(level<10&&xp>=xpSteps[level]){xp-=xpSteps[level];level++}}
function move(from,to){if(phase!=='prep'||from==null||to==null)return;const a=me.pieces.find(u=>u.pos===from),b=me.pieces.find(u=>u.pos===to);if(!a)return;if(from>=28&&to<28&&!b&&board(me).length>=cap())return msg('Equipe cheia. Troque com um herói em campo ou compre XP.');if(b)b.pos=from;a.pos=to;sel=null;update()}
function choose(pos){if(phase!=='prep')return;if(heldItem){equipAt(pos);return}if(sel!==null&&sel!==pos){move(sel,pos);return}sel=me.pieces.some(u=>u.pos===pos)&&sel!==pos?pos:null;update()}
function sell(){if(sel===null||phase!=='prep')return;const u=me.pieces.find(x=>x.pos===sel);if(!u)return;const remainingSlots=cap()-equipment(u).filter(id=>id===53).length;if(board(me).length-(u.pos<28?1:0)>remainingSlots)return msg('Mova um herói para a reserva antes de vender o Helicarrier.');gold+=roster[u.id].cost*3**(u.star-1)-(u.star>1&&roster[u.id].cost>1?1:0);equipment(u).forEach(grant);me.pieces=me.pieces.filter(x=>x!==u);sel=null;update()}
const imgs=new Map();function art(id){if(sheets[id].naturalWidth&&!imgs.has('ready'+id)){imgs.delete(id);imgs.set('ready'+id,true)}if(!imgs.has(id))imgs.set(id,sprite(id).toDataURL());return imgs.get(id)}
function stats(u){if(u.id===33)return {hp:105+20*round,atk:6+2*round,ap:10,range:2};const h=roster[u.id],scale=1.65**(u.star-1),g=gearMods(u);return {ap:Math.round((40+h.cost*7)*scale)+g.ap,hp:Math.round((390+h.cost*53+(h.cl===2?235:0))*scale)+g.hp,atk:Math.round((39+h.cost*6)*scale)+g.atk,range:[3,4,1,1,1,3][h.cl]+g.range}}
function evolution(id){const owned=me.pieces.filter(u=>u.id===id),best=Math.max(1,...owned.map(u=>u.star)),copies=owned.reduce((n,u)=>n+3**(u.star-1),0);return {copies,best,goal:best===1?3:9}}
function roleHint(id){const h=roster[id];if(h.npc)return 'Hydra · ataque a curta distância.';
 const close=stats({id,star:1}).range<3;const foe=board(enemy),ranged=foe.filter(u=>stats(u).range>=3).length;
 return close?'Frente · '+(ranged>foe.length/2?'aproxime-se dos atiradores inimigos.':'intercepte o avanço antes que alcancem sua retaguarda.'):'Retaguarda · '+(ranged>foe.length/2?'separe seus atiradores para reduzir o dano em área.':'deixe um aliado corpo a corpo entre você e a linha inimiga.')}
function formation(player){
 const used=new Set();for(const u of board(player).sort((a,b)=>stats(a).range-stats(b).range)){
 const rows=stats(u).range<=2?[0,1,2,3]:[3,2,1,0];const candidates=rows.flatMap(r=>[3,2,4,1,5,0,6].map(c=>r*7+c));u.pos=candidates.find(n=>!used.has(n));used.add(u.pos)}
}
function renderAgentLives(){
 const entries=[...players].sort((a,b)=>b.hp-a.hp||a.idx-b.idx);
 $('agentLives').replaceChildren(...entries.map(p=>{
  const row=document.createElement('li'),name=document.createElement('span'),life=document.createElement('b');
  row.className=p===me?'ownAgent':p.hp===0?'eliminated':'';
  name.textContent=p===me?'Você':p.name;life.textContent='♥ '+p.hp;
  row.title=(p===me?profile.name:p.name+(room.playing&&!p.bot?' · Online':' · Bot'))+' · '+p.hp+' de vida';
  row.append(name,life);return row;
 }));
}
function update(){renderAgentLives();hideTip();const prep=phase==='prep';$('round').textContent=Math.floor((round-1)/6)+1+'-'+((round-1)%6+1);$('arenaName').textContent=round<=3?'Hydra · '+round+'/3':arenas[profile.arena];$('phase').textContent=prep?'● PLANEJAMENTO':phase==='fight'?'● EM COMBATE':phase==='waiting'||phase==='settling'?'● AGUARDANDO':'■ ENCERRADA';$('gold').textContent=gold;$('units').textContent='♥ '+me.hp+' · ⬡ '+board(me).length+'/'+cap()+' EM CAMPO';$('bc').textContent=bench(me).length+'/9';$('roll').disabled=!prep||gold<2;$('xp').disabled=!prep||gold<4||level===10;$('xp').title='Nível '+level+' · '+xp+'/'+xpSteps[level]+' XP';$('lock').disabled=!prep;$('lock').textContent=locked?'▣ Travada':'♧ Travar';$('launch').disabled=!prep&&!finished;$('launch').textContent=finished?'↻ Nova partida':prep?(room.playing&&round>=4?'Confirmar formação':'▶  Iniciar combate'):phase==='fight'?'⚔  Em combate':'Aguardando';$('cards').replaceChildren(...shop.map((id,i)=>{const b=document.createElement('button');b.className='card';if(id==null){b.classList.add('empty');b.textContent='Recrutado';b.disabled=true;return b}const h=roster[id];b.style.setProperty('--rarity',coins[h.cost-1]);b.style.setProperty('--h',h.a);b.innerHTML='<div class="portrait" style="background-image:url(card-'+id+'.webp)"></div><span class="cost">◈ '+h.cost+'</span><strong>'+h.name+'</strong><small>'+traitsOf(h)+'</small>';b.setAttribute('aria-label',h.name+' · nível 1 · '+h.cost+' créditos');const ev=evolution(id);if(ev.copies&&ev.best<3)b.insertAdjacentHTML('beforeend','<span class="copies">'+ev.copies+'/'+ev.goal+' ★</span>');
 b.disabled=!prep;b.onclick=()=>buy(i);bindTip(b,{id,star:1});return b}));
 $('bench').replaceChildren(...Array.from({length:9},(_,i)=>{const b=document.createElement('button'),pos=i+28,u=me.pieces.find(x=>x.pos===pos);b.className='slot'+(sel===pos?' selected':'');b.setAttribute('aria-label',u?roster[u.id].name:'Reserva '+(i+1));if(u){b.innerHTML='<img src="'+art(u.id)+'">'+(u.star>1?'<span class="rank">'+ '★'.repeat(u.star)+'</span>':'');bindTip(b,u);b.draggable=false}b.onclick=e=>{if(e.detail===0)choose(pos)};return b}));
 $('sell').hidden=sel===null||!prep;showShopOdds();
 const counts=countTraits(me);
 $('traits').innerHTML=Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<span aria-label="'+k+' · '+v+' em campo" tabindex="0" data-name="'+k+'" class="trait '+(tier(k,counts)?'on':'')+'">'+badge(k)+'<b>'+v+'</b></span>').join('')||'';
 for(const el of $('traits').querySelectorAll('[data-name]')){
 const d=traitDefs.find(d=>d.name===el.dataset.name),open=()=>{const r=el.getBoundingClientRect();$('tip').innerHTML=synergyInfo(d,counts[d.name]);placeTip(r.left,r.bottom)};
 el.onpointerenter=open;el.onpointerleave=hideTip;el.onfocus=open;el.onblur=hideTip;el.onclick=open;
 }
 renderBag();
 $('xpReadout').textContent='Nível '+level+' · '+xp+'/'+(level===10?'Máx.':xpSteps[level])+' XP';
}
function equipAt(pos){takeItem(pos)}
function placeTip(x,y){$('tip').hidden=false;$('tip').style.left=Math.max(3,Math.min(innerWidth-tip.offsetWidth-6,x+9))+'px';$('tip').style.top=Math.max(3,Math.min(innerHeight-$('tip').offsetHeight-5,y+5))+'px'}
function tooltip(u,x,y){const h=roster[u.id],s=stats(u),ev=evolution(u.id);$('tip').innerHTML='<b>'+h.name+' '+ '★'.repeat(u.star)+'</b>'+(u.id===2?'<p>Força Gama · '+(u.gamma||0)+'/10 cargas</p>':'')+(isPhoenix(u)?'<p>Fênix · '+(3-(u.revivesUsed||0))+' ressurreições disponíveis</p>':'')+'<p>Nível do herói '+u.star+(h.npc?'':' · Preço na loja: '+h.cost+(h.cost===1?' crédito':' créditos'))+'</p><p>'+traitsOf(h)+'</p><em>'+skillName(u)+'</em>'+descriptions[h.action]+'<p>♥ '+s.hp+'　⚔ '+s.atk+'　◎ '+s.range+' casas</p><p>'+scalingText(u.id,s)+'</p><p>'+roleHint(u.id)+'</p>'+(h.npc?'':'<p>Suas cópias: '+ev.copies+(ev.best===3?' · ★★★':('/'+ev.goal+' para '+(ev.best+1)+'★'))+'</p>')+'<p class="energyText">Energia '+Math.floor(energyNow(u))+' / '+(energyLimit(u))+'</p>'+equipment(u).map(id=>'<span class="equipped">'+itemIcon(itemNames[id])+itemNames[id]+'</span>').join('');$('tip').hidden=false;$('tip').style.left=Math.max(3,Math.min(innerWidth-252,x+14))+'px';$('tip').style.top=Math.max(3,Math.min(innerHeight-$('tip').offsetHeight-5,y+12))+'px'}
function bindTip(el,u){el.onpointermove=e=>heldItem&&me.pieces.includes(u)?previewEquip(u,e.clientX,e.clientY):tooltip(u,e.clientX,e.clientY);el.onpointerleave=hideTip;el.onfocus=()=>{const b=el.getBoundingClientRect();tooltip(u,b.left,b.top)};el.onblur=hideTip}
function hideTip(){$('tip').hidden=true}
$('roll').onclick=()=>{if(phase==='prep'&&gold>=2){gold-=2;draw();update();msg('Loja atualizada.')}};$('xp').onclick=()=>{if(phase==='prep'&&gold>=4&&level<10){gold-=4;gainXP(4);update();msg('Nível '+level+' · '+xp+'/'+xpSteps[level]+' XP.')}};$('lock').onclick=()=>{locked=!locked;update()};$('sell').onclick=sell;
const posOf=(u,side)=>side?27-u.pos:42+u.pos;
function hex(i){if(room.battle&&room.battle.seats[1]===me.idx)i=69-i;let r=Math.floor(i/7),c=i%7;return {x:184+93*c+(r%2)*46.5,y:83+r*51}}
function dist(i,j){function cube(n){let r=Math.floor(n/7),q=n%7-(r-(r&1))/2;return [q,r,-q-r]}let a=cube(i),b=cube(j);return Math.max(...a.map((v,k)=>Math.abs(v-b[k])))}
const neighbors=i=>Array.from({length:70},(_,n)=>n).filter(n=>dist(i,n)===1);
function start(){if(finished){document.body.classList.add('inLobby');return}if(phase!=='prep')return;if(!board(me).length)return msg('Coloque pelo menos um herói em campo.');phase='fight';sel=null;chosen=null;heldItem=false;clearCarry();hideTip();oppIndex=players.indexOf(enemy);elapsed=0;delay=0;effects=[];
 units=(room.battle?room.battle.seats.map(i=>players[i]):[me,enemy]).flatMap((p,side)=>{const counts=countTraits(p);return board(p).map(u=>{
 const gear=[...equipment(u)];if(gear.includes(42))gear.push(...[0,1].map(()=>9+Math.floor(fightRandom()*32)));const holder={...u,gear},h=roster[u.id],s=stats(holder),pos=posOf(u,side),mods=bonuses(h,counts,withEmblems(holder));
 return {...holder,...s,...mods,max:s.hp,side,pos,from:pos,moveAt:-2,atk:s.atk+mods.adBonus,ap:s.ap+mods.apBonus,mana:0,cd:fightRandom()*.5,anim:'idle',end:0,motionStart:0,stun:0,shield:Math.round(s.hp*mods.barrier),until:6,owner:null,mark:0}
 })});equipCombat();update();msg('Combate contra '+enemy.name+'.');}
$('launch').onclick=()=>{if(room.playing&&phase==='prep'&&round>=4)readyOnline();else start()};
function fx(kind,a,b,color,value){effects.push({kind,a,b,color,value,t:elapsed,end:elapsed+(kind==='label'?.75:.32)})}
function explode(u){const g=u.owner;u.shield=0;u.owner=null;if(!g)return;fx('area',u.pos,u.pos,'#b3e785');for(const v of units)if(v.side!==g.side&&v.hp>0&&dist(u.pos,v.pos)<=1)hit(g,v,g.ap*.8,true)}
function hit(a,b,n,magic,basic=false,proc=false,ignoreArmor=false){
 if(b.hp<=0)return 0;
 if(!basic&&!proc&&b.spellGuard){b.spellGuard=false;fx('label',b.pos,b.pos,'#aaffea','Bloqueio');return 0}if(basic&&!has(a,39)&&fightRandom()<b.dodge){fx('label',b.pos,b.pos,'#93dfcd','Esquiva');return 0}
 const critical=(!magic||has(a,33))&&fightRandom()<a.crit;
 const raw=n*(magic?1:a.physical)*(critical&&!has(b,17)?1.5+(has(a,15)?.1:0)+(has(a,33)?.4:0)+Math.max(0,a.crit-1):1)*(has(a,14)?(b.max>1600?1.45:1.2):1);
 const live=units.filter(v=>v.side!==b.side&&v.hp>0);
 const defense=(magic?b.mr*(live.some(v=>has(v,31)&&dist(v.pos,b.pos)<=2)?.75:1):b.armor*(b.shredded?.65:1))+(has(b,20)?15*live.filter(v=>v.target===b).length:0);
 let d=Math.max(1,Math.round(raw*100/(100+(ignoreArmor?0:defense))+1e-9));
 if(basic&&b.id===2)b.gamma=Math.min(10,(b.gamma||0)+1);
 if(b.shield){const k=Math.min(d,b.shield);d-=k;b.shield-=k;if(!b.shield&&b.owner)explode(b)}
 d=Math.min(b.hp,d);b.hp-=d;b.mana=Math.min(energyLimit(b),b.mana+5);
 if(d){b.flashUntil=elapsed+.14;b.hitFrom=hex(a.pos).x<=hex(b.pos).x?1:-1;fx('label',b.pos,b.pos,critical?'#ffd658':magic?'#efafff':'#fff0bd',critical?d+'!':d);if(a.hp>0)a.hp=Math.min(a.max,a.hp+d*a.leech)}
 gearAfterHit(a,b,d,magic,basic,proc,critical);if(b.hp<=0&&!b.decoy)dropComponent(b);return d
}
function basicAttack(u,t,foes){gearStartAttack(u,t,foes);attackEffect(u,t,false,[],()=>{const damage=hit(u,t,u.atk,false,true);
 if(!damage||!u.cleave)return;
 const adjacent=foes.filter(v=>v!==t&&dist(v.pos,t.pos)===1).sort((a,b)=>dist(a.pos,u.pos)-dist(b.pos,u.pos));
 for(const v of adjacent.slice(0,u.cleave)){hit(u,v,u.atk*.45,false,true);fx('area',v.pos,v.pos,'#ffb880')} });
}
function scalingText(id,s){if(id===2)return 'HULK ESMAGA! · 210% a 525% de AD · ignora Armadura.';return 'Habilidade '+(magicIds.has(id)?'mágica · 210% de PH ('+s.ap+')':'física · 210% de AD ('+s.atk+')')+' · Crítico físico base 15%, dano ×1,5.'}
function stepTo(u,candidates){const occupied=new Set(units.filter(v=>v!==u&&v.hp>0).map(v=>v.pos));const target=candidates[0];if(!target)return;
// Find the first reachable attack hex by breadth-first search.
 const q=[[u.pos,-1]],seen=new Set([u.pos]);for(let k=0;k<q.length;k++){const [p,first]=q[k];if(first>=0&&dist(p,target.pos)<=u.range){u.face=hex(first).x<hex(u.pos).x;u.from=u.pos;u.pos=first;u.moveAt=elapsed;u.anim='run';u.motionStart=elapsed;u.end=elapsed+.32;return}for(const v of neighbors(p).sort((a,b)=>dist(a,target.pos)-dist(b,target.pos))){if(!occupied.has(v)&&!seen.has(v)){seen.add(v);q.push([v,first<0?v:first])}}}}
function teleportBeside(u,t){
 const allowed=neighbors(t.pos).filter(p=>!units.some(v=>v!==u&&v.hp>0&&v.pos===p));
 if(!allowed.length)return false;
 const dest=allowed.sort((a,b)=>dist(a,u.pos)-dist(b,u.pos))[0];
 fx('area',u.pos,u.pos,'#af6aee');u.from=u.pos=dest;u.moveAt=-2;
 u.face=hex(t.pos).x<hex(dest).x;fx('area',dest,dest,'#af6aee');return true;
}
function castBamf(u,foes,amount){
 const ranked=foes.slice().sort((a,b)=>a.hp-b.hp||a.pos-b.pos),first=ranked[0];
 teleportBeside(u,first);
 attackEffect(u,first,true,[],v=>hit(u,v,amount,true));
 const follow=elapsed+.47;
 effects.push({kind:'area',a:first.pos,b:first.pos,t:elapsed,end:follow+.01,color:'#bc8cf4',events:[{at:follow,apply:()=>{
  if(u.hp<=0)return;
  const next=ranked.slice(1).find(v=>v.hp>0);if(!next||!teleportBeside(u,next))return;
  u.target=next;u.anim='cast';u.motionStart=elapsed;u.end=elapsed+.45;u.cd=.55;
  attackEffect(u,next,true,[],v=>hit(u,v,amount,true));
 }}]});
}
function castGamma(u,amount){
 const damage=amount*(1+.15*(u.gamma||0)),center=u.pos;
 u.gamma=0;u.jumpAt=elapsed;u.end=elapsed+.65;u.cd=.85;
 const land=elapsed+.48;
 effects.push({kind:'gamma',a:center,b:center,t:elapsed,end:land+.38,color:'#a5ef62',events:[{at:land,apply:()=>{
  if(u.hp<=0)return;
  for(const v of units.filter(v=>v.side!==u.side&&v.hp>0&&dist(center,v.pos)<=2))hit(u,v,damage,false,false,false,true);
 }}]});
}
function cast(u,t,foes){const h=roster[u.id],a=h.action, friends=units.filter(v=>v.side===u.side&&v.hp>0),magical=magicIds.has(u.id),amt=(magical?u.ap:u.atk)*2.1*(isPhoenix(u)?1.15:1);u.mana=has(u,44)?20:0;u.manaLimit=h.energyCost;gearCast(u);if(u.hp<=0)return;u.anim='cast';u.motionStart=elapsed;u.end=elapsed+.52;fx('label',u.pos,u.pos,'#ffde75',skillName(u));
 if(a==='gamma'){castGamma(u,amt);return}if(a==='bamf'){castBamf(u,foes,amt);return}
 if(a==='groot'||a==='protect'||a==='taunt'){const targets=a==='groot'?friends.filter(v=>v!==u&&dist(v.pos,u.pos)<=1):a==='protect'?[friends.sort((x,y)=>x.hp/x.max-y.hp/y.max)[0]]:[u];for(const v of targets){v.shield=Math.round(amt*1.5);v.until=elapsed+4;v.owner=a==='groot'?u:null;attackEffect(u,v,true);fx('area',v.pos,v.pos,'#84e5ce')}if(a==='taunt'){u.mark=elapsed+3;if(u.id===28)attackEffect(u,t,true,[],v=>hit(u,v,amt,false))}return}
 if(a==='dash'){t=foes.slice().sort((x,y)=>x.hp-y.hp)[0];const n=neighbors(t.pos).find(n=>!units.some(v=>v.hp>0&&v.pos===n));if(n!=null){u.from=u.pos;u.pos=n;u.moveAt=elapsed}}
 if(a==='pull'){t=foes.slice().sort((x,y)=>dist(u.pos,y.pos)-dist(u.pos,x.pos))[0];const n=neighbors(u.pos).find(n=>!units.some(v=>v.hp>0&&v.pos===n));if(n!=null){t.from=t.pos;t.pos=n;t.moveAt=elapsed}}
 let targets=[t];if(['storm','slam','burst'].includes(a))targets=foes.filter(v=>dist(v.pos,t.pos)<=1);if(a==='chain')targets=foes.slice(0,3);
 if(a==='line'){const A=hex(u.pos),B=hex(t.pos),dx=B.x-A.x,dy=B.y-A.y;targets=foes.filter(v=>{const P=hex(v.pos);return (P.x-A.x)*dx+(P.y-A.y)*dy>0&&Math.abs((P.x-A.x)*dy-(P.y-A.y)*dx)<Math.hypot(dx,dy)*23})}
 function apply(v){if(v.hp<=0)return;const dealt=hit(u,v,amt,magical);if(u.hp>0&&(a==='absorb'||a==='drain'))u.hp=Math.min(u.max,u.hp+dealt*.5);if(a==='stun'||a==='slam')v.stun=elapsed+1.4;if(a==='mark')v.mark=elapsed+3}
 if(a==='chain'){attackEffect(u,t,true,targets.filter(v=>v!==t),apply);return}
 attackEffect(u,t,true,[],v=>{
 let struck=[v];
 if(['storm','slam','burst'].includes(a))struck=foes.filter(target=>dist(target.pos,v.pos)<=1);
 if(a==='line')struck=targets;
 struck.forEach(apply);
 });
}
const combatPace = 0.76;
function tick(dt){elapsed+=dt;
 for(const e of [...effects])if(e.events)while(e.events.length&&e.events[0].at<=elapsed)e.events.shift().apply();
 effects=effects.filter(e=>e.end>elapsed);for(const u of units){gearPulse(u);if(has(u,18)&&u.hp>0&&elapsed>=(u.flareAt??2.5)){u.flareAt=elapsed+2.5;const t=units.find(v=>v.side!==u.side&&v.hp>0&&dist(u.pos,v.pos)<=2);if(t)hit(u,t,40,true,false,true)}if(u.shield&&elapsed>=u.until)explode(u);if(elapsed>42||u.hp<=0||u.stun>elapsed)continue;const foes=units.filter(v=>v.side!==u.side&&v.hp>0).sort((a,b)=>Number(b.mark>elapsed)-Number(a.mark>elapsed)||dist(a.pos,u.pos)-dist(b.pos,u.pos));if(!foes.length)break;u.cd-=dt;if(u.id===12)foes.sort((a,b)=>a.hp-b.hp||dist(a.pos,u.pos)-dist(b.pos,u.pos));const t=foes[0];u.target=t;
 const charged=u.mana>=(energyLimit(u));if(u.cd>0&&(!charged||(dist(u.pos,t.pos)>u.range&&u.id!==12)||elapsed<(u.motionStart||0)+(u.id===0?.96:.16)))continue;u.face=hex(t.pos).x<hex(u.pos).x;if(dist(u.pos,t.pos)>u.range&&!(charged&&u.id===12)){stepTo(u,foes);u.cd=.34;continue}if(charged){u.cd=.8;cast(u,t,foes)}else{u.anim='attack';u.motionStart=elapsed;u.end=elapsed+.45;u.mana=Math.min(energyLimit(u),u.mana+u.manaGain);u.cd=.85/(u.speed*(foes.some(v=>has(v,23)&&dist(u.pos,v.pos)<=2)?.75:1));basicAttack(u,t,foes)}}
 if(elapsed>42||[0,1].some(i=>!units.some(u=>u.side===i&&u.hp>0))){delay+=dt;if(delay>.65&&!effects.some(e=>e.events?.length))finish()}}
function hurt(p,n){p.hp=Math.max(0,p.hp-n);if(!p.hp)p.pieces=[]}
function finishHydra(win){
 const n=round,income=2+n+Math.min(5,Math.floor(gold/10));if(!win)hurt(me,2);gold+=income;gainXP(2);round++;

 enemy=round<=3?hydraWave(round):players.find(p=>p!==me);if(!locked)draw();phase='prep';units=[];effects=[];update();msg((win?'Vitória':'Recuo')+' contra a Hydra · +'+income+' créditos e +2 XP. '+(round===4?'Os duelos entre agentes começaram.':''));}
function finish(){if(room.battle){onlineOutcome();return}const score=s=>units.filter(v=>v.side===s).reduce((a,v)=>a+v.hp,0),win=score(0)>score(1);if(round<=3){finishHydra(win);return}hurt(win?enemy:me,5+Math.floor(round/4)+units.filter(v=>v.side===(win?0:1)&&v.hp>0).length);const others=players.slice(1).filter(p=>p!==enemy&&p.hp>0).sort(()=>Math.random()-.5);for(let i=0;i+1<others.length;i+=2){const power=p=>p.pieces.reduce((n,u)=>n+stats(u).hp,0)*(.7+Math.random()*.6);hurt(power(others[i])>power(others[i+1])?others[i+1]:others[i],6+Math.floor(round/4))}
 me.streak=win?Math.max(0,me.streak)+1:Math.min(0,me.streak)-1;if(win)gold++;const interest=Math.min(5,Math.floor(gold/10)),st=Math.abs(me.streak),income=5+interest+(st>=6?3:st>=5?2:st>=2?1:0);gold+=income;gainXP(2);round++;phase='prep';const live=players.slice(1).filter(p=>p.hp>0);
 if(!live.length||!me.hp){phase='end';finished=true;msg(me.hp?'Vitória! Seu agente venceu a simulação.':'Agente eliminado. Clique em Nova partida para tentar de novo.')}else{for(const p of live){for(let k=0;k<2;k++){const id=sample(Math.min(9,3+Math.floor(round/3)));if(id==null)continue;const pos=board(p).length<Math.min(9,3+Math.floor(round/3))?free(p,0,28):free(p,28,37);if(pos!=null)p.pieces.push(newUnit(id,pos));merge(p)}}
 live.forEach(formation);enemy=live[(oppIndex+round-1)%live.length];if(!locked)draw();if(round%3===0)grant(Math.floor(Math.random()*9));msg((win?'Vitória':'Derrota')+' contra '+players[oppIndex].name+' · +'+income+' créditos de renda ('+interest+' de juros) · +2 XP.')}units=[];effects=[];update()}
function pathHex(x,y){ctx.beginPath();for(const [i,[dx,dy]] of [[0,-34],[45,-17],[45,17],[0,34],[-45,17],[-45,-17]].entries()){if(!i)ctx.moveTo(x+dx,y+dy);else ctx.lineTo(x+dx,y+dy)}ctx.closePath()}
let previewHero=null,previewAnim='idle';
function drawPreview(ms){
 const c=$('motion');if(!c)return;const g=c.getContext('2d'),t=(ms%1600)/1600;
 g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;
 const run=previewAnim==='run',atk=previewAnim==='attack',n=framesFor(previewHero),cycle=t*1.45,mode=atk&&cycle>=1?'idle':previewAnim;
 const f=mode==='attack'?Math.floor(cycle*n):Math.floor(ms/(run?64:100))%n;
 const sx=run?44+Math.sin(t*Math.PI*2)*17:63,sy=85;
 g.fillStyle='#53695c';g.fillRect(0,84,c.width,2);g.drawImage(sprite(previewHero,mode,f),sx-47,sy-87,94,94);
 if(atk&&cycle>=.25&&cycle<.833)paintStrike(g,{weapon:strikeTypes[previewHero],path:[0,1],ability:true,t:.25,end:.833,color:roster[previewHero].b},cycle,n=>({x:n?198:sx+5,y:70}));

}
let barPointer=null,barTipActive=false,barSignature='';
const mobileScreen=matchMedia('(pointer:coarse)');
function frame(ms){if(mobileScreen.matches&&ms-last<32){requestAnimationFrame(frame);return}const dt=Math.min(.065,(ms-last)/1000||0);last=ms;if(!field.clientWidth){if(previewHero!==null&&$('modal').open)drawPreview(ms);requestAnimationFrame(frame);return}if(phase==='fight'&&!document.hidden&&!$('modal').open){if(room.battle)networkTick(dt*combatPace);else tick(dt*combatPace)}
 ctx.clearRect(0,0,1000,600);ctx.imageSmoothingEnabled=false;if(arena.complete&&arena.naturalWidth){if(profile.arena&&stages.naturalWidth){const band=stages.height/3;ctx.drawImage(stages,0,band*(profile.arena-1),stages.width,band,0,0,1000,600)}else ctx.drawImage(arena,0,arena.height*.43,arena.width,arena.height*.57,0,0,1000,600)}ctx.fillStyle='#0c152844';ctx.fillRect(0,0,1000,600);
 if(profile.arena===1){ctx.strokeStyle='#67dcf94d';for(let i=0;i<1000;i+=40){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,80);ctx.stroke()}}
 if(profile.arena===2||profile.arena===3){for(let j=0;j<32;j++){ctx.fillStyle=profile.arena===2?'#a1f5b7':'#e5acff';ctx.fillRect((j*113+ms*.012)%1000,18+((j*41+ms*.009)%75),2,2)}}
 for(let i=0;i<70;i++){let {x,y}=hex(i);pathHex(x,y);ctx.fillStyle=sel!==null&&i===sel+42?'#ffd56872':point===i?'#a4e5f548':i<28?'#5d283242':i<42?'#c7a56a17':'#17415569';ctx.fill();ctx.strokeStyle=i<28?'#bcc4d030':i<42?'#d5c19d28':'#c3d9dc66';ctx.lineWidth=1.5;ctx.stroke()}
 const display=phase==='fight'?units.filter(u=>u.hp>0):[...board(me).map(u=>({...u,side:0,pos:posOf(u,0)})),...board(enemy).map(u=>({...u,side:1,pos:posOf(u,1)}))];
 bodies=[];for(const u of display.sort((a,b)=>a.pos-b.pos)){if(carry?.moving&&!u.side&&u.pos===carry.from+42)continue;let {x,y}=hex(u.pos);if(phase==='fight'&&elapsed-u.moveAt<.32){const prev=hex(u.from),k=Math.min(1,(elapsed-u.moveAt)/.32);x=prev.x+(x-prev.x)*k;y=prev.y+(y-prev.y)*k}const anim=phase==='fight'&&u.end>elapsed?u.anim:'idle',nf=framesFor(u.id),f=anim==='idle'?Math.floor(ms/95+u.id)%nf:Math.min(nf-1,Math.floor(nf*(elapsed-u.motionStart)/Math.max(.01,u.end-u.motionStart))),sz=roster[u.id].cl===2?99:90;
 if(phase==='fight'&&u.flashUntil>elapsed)x+=(u.hitFrom||1)*4*(u.flashUntil-elapsed)/.14;bodies.push({x,y,pos:u.pos,sz,unit:u});ctx.fillStyle='#11192280';ctx.beginPath();ctx.ellipse(x,y+3,22,6,0,0,7);ctx.fill();ctx.save();ctx.translate(x,y+8-(u.jumpAt!=null&&elapsed-u.jumpAt<.48?48*Math.sin(Math.PI*(elapsed-u.jumpAt)/.48):0));ctx.scale((field.clientHeight/600)/(field.clientWidth/1000),1);if(u.face??u.side)ctx.scale(-1,1);if(phase==='fight'&&u.flashUntil>elapsed)ctx.filter='brightness(1.8)';if(isPhoenix(u)){ctx.shadowColor='#ff891d';ctx.shadowBlur=12;ctx.filter='sepia(.75) saturate(2)';ctx.fillStyle='#ffd36b';ctx.font='bold 11px Consolas';ctx.textAlign='center';ctx.fillText('FÊNIX',0,-sz+2)}ctx.drawImage(sprite(u.id,anim,f),-sz/2,-sz,sz,sz);ctx.restore();const by=y-sz+10;ctx.fillStyle='#141b28';ctx.fillRect(x-18,by,36,5);ctx.fillStyle=(room.battle?room.battle.seats[u.side]!==me.idx:u.side)?'#ed826d':'#85dbc0';ctx.fillRect(x-17,by+1,34*(u.max?u.hp/u.max:1),3);const energy=energyNow(u),limit=energyLimit(u);ctx.fillStyle='#0b203a';ctx.fillRect(x-18,by+5,36,5);ctx.fillStyle=energy>=limit?'#92edff':'#328aff';ctx.fillRect(x-17,by+6,34*Math.min(1,energy/limit),3);equipment(u).slice(0,3).forEach((id,i)=>{const icon=gearArt[id];if(icon.complete&&icon.naturalWidth)ctx.drawImage(icon,x-18+i*13,by+11,12,12)});if(u.shield){ctx.strokeStyle='#9aeac7';ctx.beginPath();ctx.ellipse(x,y-20,26,32,0,0,7);ctx.stroke()}if(u.promoted&&Date.now()-u.promoted<1900){ctx.fillStyle='#ffe18e';ctx.textAlign='center';ctx.font='bold 15px Georgia';ctx.fillText('Evolução '+u.star+'★',x,by-15);ctx.textAlign='left'}if(u.star>1){ctx.fillStyle='#ffcf68';ctx.font='11px Consolas';ctx.fillText('★'.repeat(u.star),x-10,by-2)}}
 for(const e of effects){if(e.kind==='strike'){paintStrike(ctx,e,elapsed);continue}const a=hex(e.a),b=hex(e.b),k=(elapsed-e.t)/(e.end-e.t);ctx.save();ctx.globalAlpha=1-k;ctx.strokeStyle=e.color;ctx.fillStyle=e.color;if(e.kind==='label'){ctx.font='bold 13px Consolas';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#20202c';ctx.strokeText(e.value,b.x,b.y-35-k*26);ctx.fillText(e.value,b.x,b.y-35-k*26)}else if(e.kind==='gamma'){const wave=(elapsed-e.t-.48)/.38;if(wave>=0){ctx.globalAlpha=1-wave;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(b.x,b.y,4+173*wave,3+98*wave,0,0,7);ctx.stroke()}}else if(e.kind==='beam'){ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(a.x+(b.x-a.x)*k,a.y-18+(b.y-a.y)*k);ctx.lineTo(a.x+(b.x-a.x)*Math.min(1,k+.3),a.y-18+(b.y-a.y)*Math.min(1,k+.3));ctx.stroke()}else{ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(b.x,b.y,35*k+2,20*k+2,0,0,7);ctx.stroke()}ctx.restore()}
 if(barPointer)energyHover();
 if(previewHero!==null&&$('modal').open)drawPreview(ms);
 requestAnimationFrame(frame)}
function hitPos(e,body=true){const r=field.getBoundingClientRect(),x=(e.clientX-r.left)*1000/r.width,y=(e.clientY-r.top)*600/r.height;for(let j=body?bodies.length-1:-1;j>=0;j--){const b=bodies[j];if(Math.abs(b.x-x)<b.sz*.24&&y>=b.y-b.sz*.78&&y<=b.y+2)return b.pos}let best=null,score=Infinity;for(let i=0;i<70;i++){const p=hex(i),dx=Math.abs(x-p.x),dy=Math.abs(y-p.y);if(dx>46||dy>34-dx*.37)continue;let d=dx*dx+dy*dy;if(d<score){score=d;best=i}}return best}
function resetBarHover(){barPointer=null;barTipActive=false;barSignature=''}
function energyHover(){
 if(!barPointer||heldItem||carry?.moving||$('modal').open)return false;
 const r=field.getBoundingClientRect(),x=(barPointer.x-r.left)*1000/r.width,y=(barPointer.y-r.top)*600/r.height;
 const bar=bodies.findLast(b=>Math.abs(b.x-x)<=19&&y>=b.y-b.sz+14&&y<=b.y-b.sz+23);
 if(!bar){if(barTipActive){hideTip();barTipActive=false;barSignature=''}return false}
 const u=bar.unit,h=roster[u.id],current=Math.floor(energyNow(u)),limit=energyLimit(u);
 const signature=[u.pos,u.id,current,limit,barPointer.x,barPointer.y].join('/');
 if(signature!==barSignature||$('tip').hidden){
 $('tip').innerHTML='<b>'+h.name+'</b><div class="energyMeter"><i style="width:'+100*current/limit+'%"></i></div><strong class="energyText">Energia '+current+' / '+limit+'</strong><p>'+(current===limit?'Energia cheia · '+skillName(u):'Faltam '+(limit-current)+' para '+skillName(u))+'.</p>';
 placeTip(barPointer.x,barPointer.y);barSignature=signature;
 }
 barTipActive=true;return true
}
function hover(e){barPointer={x:e.clientX,y:e.clientY};if(energyHover())return;if(carry?.moving)return hideTip();point=hitPos(e);if(heldItem)return previewEquip(me.pieces.find(v=>v.pos<28&&v.pos===point-42),e.clientX,e.clientY);if(point==null)return hideTip();let u=phase==='fight'?units.find(v=>v.hp>0&&v.pos===point):point<28?enemy.pieces.find(v=>v.pos===27-point):(point>=42?me.pieces.find(v=>v.pos===point-42):null);if(u)tooltip(u,e.clientX,e.clientY);else hideTip()}
function clearCarry(){carry=null;point=null;const g=$('ghost');g.hidden=true;g.replaceChildren();document.body?.classList.remove('carrying')}
function slotAt(e){const target=document.elementFromPoint(e.clientX,e.clientY);const slot=target?.closest('.slot');if(slot)return 28+[...$('bench').children].indexOf(slot);if(target===field){const n=hitPos(e,!carry?.moving);if(n!==null&&n>=42)return n-42}return null}
function pickup(e){if(phase!=='prep'||e.button!==0)return;const from=slotAt(e);if(from===null)return;if(heldItem){equipAt(from);return}const u=me.pieces.find(v=>v.pos===from);carry={from,id:u?.id,x:e.clientX,y:e.clientY,moving:false,pointer:e.pointerId}}
document.addEventListener('pointerdown',pickup);
document.addEventListener('pointermove',e=>{if(!carry||carry.pointer!==e.pointerId||carry.id==null)return;if(!carry.moving&&Math.hypot(e.clientX-carry.x,e.clientY-carry.y)<4)return;carry.moving=true;hideTip();const g=$('ghost');if(g.hidden){g.hidden=false;const im=document.createElement('img');im.src=art(carry.id);g.append(im);document.body.classList.add('carrying')}g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';const n=slotAt(e);point=n!==null&&n<28?n+42:null});
document.addEventListener('pointerup',e=>{if(!carry||carry.pointer!==e.pointerId)return;const to=slotAt(e),from=carry.from,moving=carry.moving;clearCarry();if(phase!=='prep'||to===null)return;if(moving)move(from,to);else choose(to)});
document.addEventListener('pointercancel',clearCarry);
field.onpointermove=hover;field.onpointerleave=()=>{point=null;resetBarHover();hideTip()};
$('close').onclick=()=>$('modal').close();$('modal').onclose=hideTip;
$('catalog').onclick=()=>{hideTip();$('inside').innerHTML='<small class="kicker">ARQUIVO S.H.I.E.L.D.</small><h2>Heróis · 33</h2><div class="grid"></div>';const grid=$('inside').querySelector('.grid');for(const h of playable){const b=document.createElement('div');b.className='heroentry';b.tabIndex=0;b.setAttribute('role','button');b.onclick=()=>inspectHero(h.i);b.onkeydown=e=>{if(e.key==='Enter')inspectHero(h.i)};b.innerHTML='<img src="'+art(h.i)+'"><strong>'+h.name+'</strong><div>'+traitsOf(h)+'</div><p>'+h.skill+' · '+h.energyCost+' Energia · ◈ '+h.cost+'</p><small>'+descriptions[h.action]+'</small>';grid.append(b)}$('inside').insertAdjacentHTML('beforeend','<p>Arte dos heróis · Capcom / <a href="https://www.fightersgeneration.com/characters/captainamerica-a.html" target="_blank" rel="noreferrer">The Fighters Generation</a> · Marvel Snap / <a href="https://snap.fan/cards/" target="_blank" rel="noreferrer">Snap.fan</a></p>');if(!$('modal').open)$('modal').showModal()};
$('config').onclick=()=>{hideTip();$('inside').innerHTML='<small class="kicker">S.H.I.E.L.D.</small><h2>Agente e arena</h2><label>Codinome<input id="codename" maxlength="20"></label><label>Uniforme<select id="uniform"><option>Comandante de campo</option><option>Agente de elite</option><option>Operações secretas</option></select></label><label>Cor da insígnia<input id="color" type="color"></label><label>Cenário<select id="scenario">'+arenas.map(a=>'<option>'+a+'</option>').join('')+'</select></label><button class="launch" id="save">Aplicar</button>';$('codename').value=profile.name;$('color').value=profile.color;$('scenario').selectedIndex=profile.arena;$('uniform').selectedIndex=profile.look;$('save').onclick=()=>{profile={name:$('codename').value.trim()||'Agente 01',arena:$('scenario').selectedIndex,look:$('uniform').selectedIndex,color:$('color').value};try{localStorage.setItem('alliance-agent',JSON.stringify(profile))}catch{}me.name=profile.name;$('modal').close();update()};$('modal').showModal()};
document.addEventListener('keydown',e=>{if(document.body.classList.contains('inLobby')||$('modal').open||e.repeat||phase!=='prep')return;if(e.key==='Escape'){clearCarry();chosen=null;heldItem=false;update();return}if(e.key.toLowerCase()==='d')$('roll').click();if(e.key.toLowerCase()==='f')$('xp').click();if(e.key==='Delete')sell()});window.addEventListener("DOMContentLoaded",()=>{init();requestAnimationFrame(frame)});


function levelsTable(id){
 const rows=[1,2,3].map(star=>{const s=stats({id,star});return '<tr><th>'+star+'★</th><td>'+s.hp+'</td><td>'+s.atk+'</td><td>'+s.ap+'</td></tr>'}).join('');
 return '<table class="heroLevels"><caption>Evolução do herói</caption><thead><tr><th>Nível</th><th>Vida</th><th>Ataque</th><th>Poder</th></tr></thead><tbody>'+rows+'</tbody></table>';
}
function inspectHero(id){
 const h=roster[id];previewHero=id;previewAnim='idle';$('inside').innerHTML='<button id="backHeroes">Voltar aos heróis</button><h2>'+h.name+'</h2><div>'+traitsOf(h)+'</div><canvas id="motion" width="256" height="96"></canvas><div class="poseButtons"></div><h3>'+h.skill+'</h3><p>'+descriptions[h.action]+'</p><p class="energyText">Custo: '+h.energyCost+' de Energia.</p><p>'+scalingText(id,stats({id,star:1}))+'</p><p>'+roleHint(id)+'</p><p>Preço na loja: '+h.cost+' créditos.</p>'+levelsTable(id)+'<p>3 cópias → 2★ · 9 cópias → 3★. A cada estrela, a Vida, o AD e o PH base são multiplicados por 1,65.</p>';
 $('backHeroes').onclick=()=>{previewHero=null;$('catalog').click()};const group=$('inside').querySelector('.poseButtons');
 for(const [mode,label] of [['idle','Parado'],['run','Correndo'],['attack','Atacando']]){const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(mode===previewAnim));b.onclick=()=>{previewAnim=mode;for(const el of group.children)el.setAttribute('aria-pressed',String(el===b))};group.append(b)}
}

$('guide').onclick=showSynergies;
$('deploy').onclick=()=>{init();document.body.classList.remove('inLobby');msg('Recruta inicial: '+roster[me.pieces[0].id].name+'. Primeira patrulha da Hydra à vista.');};

document.addEventListener('dragover',e=>{if(!heldItem||phase!=='prep')return;e.preventDefault();const pos=slotAt(e);previewEquip(me.pieces.find(u=>u.pos===pos),e.clientX,e.clientY)});
document.addEventListener('drop',e=>{if(!heldItem||phase!=='prep')return;e.preventDefault();const pos=slotAt(e);if(pos!==null)takeItem(pos)});

function tutorial(){
 resetBarHover();hideTip();previewHero=null;
 $('inside').innerHTML='<h2>Como jogar</h2><ol class="lessons"><li><b>Prepare a equipe.</b> Arraste os heróis nas quatro fileiras de baixo. Proteja os atiradores com uma linha de frente.</li><li><b>Inicie o combate.</b> A primeira fase tem três patrulhas da Hydra. Depois, enfrente os agentes até restar um vencedor.</li><li><b>Acompanhe a Energia.</b> Ataques e golpes recebidos enchem a barra azul. Passe o mouse nela para ver quanto falta. Com Energia cheia e um alvo ao alcance, o herói usa a habilidade.</li><li><b>Recolha os componentes.</b> Quando um capanga cair, espere o componente pousar e passe o cursor sobre ele. Escolha um componente e aponte para um aliado. Dois componentes no mesmo herói formam um item.</li><li><b>Recrute e evolua.</b> Os heróis custam de 1 a 5 créditos. Três cópias formam um herói de nível 2 (2★) e nove formam um de nível 3 (3★). O nível do agente muda a capacidade da equipe e as chances de cada preço na loja. Atualizar custa 2 créditos e comprar 4 XP custa 4. Cada 10 créditos guardados rendem 1 de juros, até 5.</li><li><b>Ative as sinergias.</b> Heróis diferentes da mesma equipe ou classe liberam bônus nos patamares do guia.</li></ol><div id="tutorialLinks"></div>';
 for(const [id,label] of [['catalog','Heróis'],['armory','Itens'],['guide','Sinergias'],['config','Agente e arena']]){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('modal').close();$(id).click()};$('tutorialLinks').append(b)
 }
 $('modal').showModal();
}
$('how').onclick=$('lobbyHelp').onclick=tutorial;
$('leave').onclick=()=>{
 resetBarHover();hideTip();clearCarry();previewHero=null;
 $('inside').innerHTML='<h2>Sair da partida?</h2><p>Você voltará ao menu inicial e perderá o progresso desta partida.</p><div class="exitActions"><button id="stay" autofocus>Continuar jogando</button><button id="confirmLeave">Sair da partida</button></div>';
 $('stay').onclick=()=>$('modal').close();
 $('confirmLeave').onclick=()=>{leaveRoom();phase='end';units=[];effects=[];sel=null;chosen=null;heldItem=false;clearForge();document.body.classList.add('inLobby');$('modal').close();$('deploy').focus()};
 $('modal').showModal();$('stay').focus();
};
document.addEventListener('keydown',e=>{if($('modal').open&&['Enter',' '].includes(e.key)&&e.target===field)e.preventDefault()});
