// Sorted component pairs share a single recipe, regardless of equip order.
const recipeRows=[[9,10,11,12,13,14,15,16,45],[17,18,19,20,21,22,23,46],[24,25,26,27,28,29,47],[30,31,32,33,34,48],[35,36,37,38,49],[39,40,41,50],[42,43,51],[44,52],[53]];
const recipe=(a,b)=>recipeRows[Math.min(a,b)][Math.abs(b-a)];
const gearArt=itemNames.map((_,id)=>{const img=new Image();img.src='item-'+id+'.webp';return img});
const ingredients=new Map();
recipeRows.forEach((r,i)=>r.forEach((id,j)=>ingredients.set(id,[i,i+j])));
const rulesText=[
 '+10 de dano de ataque.','+20 de armadura.','+150 de Vida máxima.','+10 de poder de habilidade.','+20 de resistência mágica.','+10% de velocidade de ataque.','+5% de crítico e +10% de esquiva.','+15 de Energia inicial.','Com outro componente cria um emblema. Duas unidades criam um Helicarrier.',
 'Ganha mais 10 de AD por estrela.','Revive uma vez por combate com até 400 de Vida.','Aliados adjacentes na mesma fileira ganham 20% de velocidade de ataque.','Habilidades mágicas curam o portador e o aliado mais ferido em 20% do dano.','Cura 20% do dano físico. Ao cair abaixo de 40% de Vida, recebe um escudo de 25% da Vida máxima uma vez.','Causa 20% mais dano. Contra alvos com mais de 1.600 de Vida máxima, o bônus sobe para 45%.','+75% de chance de crítico e +10% de dano crítico. A chance excedente aumenta o dano crítico.','Ataques geram 8 de Energia adicional.',
 'Concede 80 de armadura no total e neutraliza o bônus de dano dos críticos recebidos.','A cada 2,5 s, queima um inimigo a até 2 casas por 40 de dano mágico.','O portador e aliados a até 2 casas na mesma fileira começam com 180 de escudo por 8 s.','Ganha 15 de armadura e resistência mágica por inimigo vivo mirando no portador.','Ao atacar ou sofrer dano direto, ganha +2 de AD e PH, até 25 vezes. No máximo, +25 nas duas defesas.','Inimigos na coluna espelhada precisam de mais 35 de Energia para a primeira habilidade.','Inimigos a até 2 casas atacam 25% mais devagar.',
 'Concede 1.000 de Vida adicional no total.','Dano de habilidade aplica uma queimadura de 15 de dano mágico por segundo por 4 s.','No início, atordoa por 5 s o inimigo mais próximo da casa espelhada.','Provoca por 3 s. Ao cair, deixa um chamariz com 250 de Vida que atrai ataques.','O portador e seus vizinhos da mesma fileira bloqueiam o dano da primeira habilidade ofensiva recebida.','A cada 5 s, cura 12% da Vida máxima dos aliados a até 1 casa.',
 'Concede 75 de PH adicional além dos componentes.','Inimigos a até 2 casas perdem 25% de resistência mágica e sofrem 50 de dano mágico ao conjurar.','Cada ataque concede +6% de velocidade de ataque até o fim da luta.','O dano mágico pode causar crítico. Concede +40% de dano crítico.','Ganha 25 de PH a cada 4 s.',
 'Concede 200 de resistência mágica no total.','Ataques atingem mais um inimigo a até 2 casas do alvo por 75% do AD.','Imune a atordoamento por 15 s.','Aliados na mesma fileira a até 1 casa ganham 30 de PH, incluindo o portador.',
 '+1 casa de alcance. Ataques básicos ignoram esquiva.','Críticos reduzem a armadura do alvo em 35% pelo resto da luta.','A cada terceiro ataque, um raio atinge até 3 inimigos por 45 de dano mágico.',
 'Recebe os efeitos de dois equipamentos aleatórios durante a luta. Ocupa os três espaços.','+10% de AD e PH. Cura 10% do dano causado.','Começa o combate com Energia máxima. Após conjurar, recupera 20 de Energia.',
 ...['Vingadores','S.H.I.E.L.D.','Defensores','Quarteto','X-Men','Guardiões','X-Force','Wakanda'].map(n=>'O herói também conta para '+n+' e recebe o efeito dessa sinergia.'),'A equipe pode posicionar mais um herói enquanto possuir este item.'
];
const emblems=[teams[0],teams[5],teams[4],teams[3],teams[1],teams[2],teams[9],teams[6]];
const bag=[],drops=[];let chosen=null,serial=0;
const equipment=u=>u.gear||[];
const has=(u,id)=>equipment(u).includes(id);
function withEmblems(u){const h=roster[u.id];return new Set([...h.teams.map(t=>teams[t]),...equipment(u).filter(i=>i>=45&&i<=52).map(i=>emblems[i-45])])}
function cap(pieces=me.pieces){return level+pieces.reduce((n,u)=>n+equipment(u).filter(id=>id===53).length,0)}
function grant(id){bag.push({key:++serial,id})}
function combinePlan(u,id){
 const gear=equipment(u),at=id<9?gear.findIndex(i=>i<9):-1,result=at<0?id:recipe(gear[at],id);
 if(gear.includes(42)||(result===42&&gear.length>(at<0?0:1)))return {error:'A Bolsa de Truques precisa dos três espaços livres.'};
 if(at<0&&gear.length>=3)return {error:'Os três espaços deste herói estão ocupados.'};
 return {at,result}
}
function takeItem(pos){
 const u=me.pieces.find(x=>x.pos===pos),index=bag.findIndex(x=>x.key===chosen);if(!canEdit()||!u||index<0)return;
 const id=bag[index].id,plan=combinePlan(u,id);if(plan.error)return msg(plan.error);
 const gear=[...equipment(u)];if(plan.at<0)gear.push(id);else gear[plan.at]=plan.result;
 u.gear=gear;bag.splice(index,1);chosen=null;heldItem=false;sel=null;
 sfx45('item-equip');
 update();msg(roster[u.id].name+' equipou '+itemNames[plan.result]+'. '+rulesText[plan.result])
}
function planMergedGear(target,others){
 const kept=[...equipment(target)],overflow=[];
 for(const unit of others)for(const id of equipment(unit)){
 const plan=combinePlan({gear:kept},id);
 if(plan.error)overflow.push(id);else if(plan.at>=0)kept[plan.at]=plan.result;else kept.push(id)
 }
 return {gear:kept,overflow}
}
function mergeGear(target,others,p){
 const plan=planMergedGear(target,others);
 target.gear=plan.gear;
 if(p===me)plan.overflow.forEach(grant)
}
function itemType42(id){
 if(id===8)return ['Componente raro','#d39aff'];
 if(id<9)return ['Componente','#8edaff'];
 if(id===53)return ['Artefato','#ffd275'];
 return id>=45?['Emblema','#d3adff']:['Equipamento','#ffd275'];
}
function componentStats42(id){
 const stats=[[[2,'+10']],[[4,'+20']],[[0,'+150']],[[3,'+10']],[[5,'+20']],[[6,'+10%']],[[8,'+5%'],[10,'+10%']],[[1,'+15']]][id];
 if(!stats)return '';
 return stats.map(([i,value])=>{
  const [name,hue,path]=statIcons41[i];
  return '<div class="itemStat42" style="--tone:'+hue+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+path+'"/></svg><span>'+(i===1?'Energia inicial':i===0?'Vida máxima':name)+'</span><b>'+value+'</b></div>'
 }).join('');
}
function itemDetail(id,mode=''){
 const pair=ingredients.get(id),[type,color]=itemType42(id);
 const parts=pair?'<div class="parts42">'+pair.map(n=>'<span>'+itemIcon(itemNames[n])+itemNames[n]+'</span>').join('<b>+</b>')+'</div>':'';
 const hint=mode==='bag'?'<div class="hint42"><svg viewBox="0 0 20 22" aria-hidden="true"><rect x="3" y="1" width="14" height="20" rx="7" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M11 2a6 6 0 0 1 5 6h-5Z" fill="currentColor"/></svg>Botão direito para ver '+(pair?'a receita':'as receitas')+'</div>':'';
 return '<div class="itemSheet42" style="--tone:'+color+'"><div class="itemHead42"><span>'+itemIcon(itemNames[id])+'</span><div><small>'+type+'</small><strong>'+itemNames[id]+'</strong></div></div>'+
 (componentStats42(id)||'<p>'+rulesText[id]+'</p>')+parts+hint+'</div>';
}
function recipeFoot42(i){
 return '<div class="result42" style="--tone:'+itemType42(i)[1]+'">'+itemIcon(itemNames[i])+'<strong>'+itemNames[i]+'</strong></div><div>'+rulesText[i]+'</div>';
}

function previewEquip(u,x,y){const entry=bag.find(i=>i.key===chosen);if(!entry||!u)return hideTip();const plan=combinePlan(u,entry.id);
 $('tip').innerHTML=plan.error?'<b>'+roster[u.id].name+'</b><p>'+plan.error+'</p>':'<small>'+(plan.at>=0?'COMBINAÇÃO':'EQUIPAR')+' · '+roster[u.id].name+'</small>'+itemDetail(plan.result);
 placeTip(x,y)
}
function renderBag(){
 const el=$('items'),signature=JSON.stringify([phase,!!room.pending,chosen,bag.map(b=>[b.key,b.id])]);
 if(el.dataset.signature===signature)return;
 el.dataset.signature=signature;el.replaceChildren();if(!bag.length){el.textContent='Componentes · 0';return}
 for(const entry of bag){const b=document.createElement('button');b.className='bagItem'+(entry.key===chosen?' armed':'');b.innerHTML=itemIcon(itemNames[entry.id]);b.setAttribute('aria-label',itemNames[entry.id]);b.dataset.item=entry.id;b.dataset.key=entry.key;b.draggable=false;b.setAttribute('aria-pressed',String(entry.key===chosen));b.setAttribute('aria-label',itemNames[entry.id]+' · Detalhes e receitas');
 b.onpointerenter=e=>{if(recipePanel||carry||!itemFocus.hidden||e.pointerType==='touch')return;$('tip').textContent=itemNames[entry.id];placeTip(e.clientX,e.clientY)};b.onpointerleave=hideTip;
 b.onclick=e=>{if(!e.detail)inspectComponent(entry)};
  el.append(b)}
 requestAnimationFrame(adjustBag);
}
// 3% ISO-8 Instável; os demais componentes dividem os 97% igualmente.
function rollHydraComponent(random=Math.random){
 const roll=random();
 return roll>=0.97?8:Math.floor(roll*8/0.97);
}
function dropComponent(u){if((!roster[u.id].npc||u.decoy||u.summon)||u.side!==1||!hydraRound(round)||u.dropped)return;
 // Nas ondas de reforço, os dois primeiros abates rendem componentes.
 if(round>3&&units.filter(v=>v.side===1&&v.dropped).length>=2)return;
 u.dropped=true;
 const start=bodies.find(body=>body.unit===u)||hex(u.pos);
 const occupied=new Set(units.filter(unit=>unit.hp>0).map(unit=>unit.pos));
 const nearby=neighbors(u.pos),free=nearby.filter(pos=>!drops.some(drop=>drop.pos===pos));
 const open=free.filter(pos=>!occupied.has(pos));
 const landing=pick(open.length?open:free.length?free:nearby),end=hex(landing);
 const obj={key:++serial,id:rollHydraComponent(),pos:landing};drops.push(obj);mountDrop(obj,start,end);
}
function mountDrop(obj,start,end=hex(obj.pos)){
 const b=document.createElement('button');
 b.className='fieldDrop inFlight';b.disabled=true;
 b.setAttribute('aria-label','Recolher '+itemNames[obj.id]);b.title='Recolher '+itemNames[obj.id];b.innerHTML=itemIcon(itemNames[obj.id]);
 b.style.left=end.x/10+'%';b.style.top=end.y/6+'%';
 function collect(){
  const i=drops.indexOf(obj);
  if(b.disabled||i<0)return;
  drops.splice(i,1);grant(obj.id);b.remove();
  sfx45('item-pickup');
  renderBag();scheduleSave();msg(itemNames[obj.id]+' recolhido.');
 }
 b.onclick=collect;b.onpointerenter=e=>{if(e.pointerType==='mouse')collect()};$('dropLayer').append(b);
 if(!start){b.disabled=false;b.classList.remove("inFlight");return}
 const pose=(x,y,angle,scale,offset)=>({left:x/10+'%',top:y/6+'%',transform:'translate(-50%,-50%) rotate('+angle+'deg) scale('+scale+')',offset});
 const flight=b.animate([
  pose(start.x,start.y-31,-18,.55,0),
  pose((start.x+end.x)/2,Math.max(27,Math.min(start.y-31,end.y)-55),12,1.12,.43),
  pose(end.x,end.y,0,.94,.82),pose(end.x,end.y-7,-3,1,.91),pose(end.x,end.y,0,1,1)
 ],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?1:800,easing:'linear'});
 flight.onfinish=()=>{b.classList.remove('inFlight');b.disabled=false};
}
function clearForge(){closeRecipes();bag.length=0;drops.length=0;chosen=null;$('dropLayer').replaceChildren()}
function gearMods(u){
 const g=equipment(u),counts=Array(9).fill(0);for(const id of g)for(const c of ingredients.get(id)||[id])counts[c]++;
 const num=id=>g.filter(x=>x===id).length;
 return {atk:10*counts[0]+10*u.star*num(9),hp:150*counts[2]+700*num(24),ap:10*counts[3]+75*num(30),armor:20*counts[1]+40*num(17),mr:20*counts[4]+160*num(35),speed:1+.10*counts[5],crit:.05*counts[6]+.75*num(15),dodge:.1*counts[6],mana:15*counts[7],range:num(39)}
}


let recipePanel=null;
function closeRecipes(){recipePanel?.remove();recipePanel=null}
function openRecipes(id,anchor){
 closeItemFocus();closeRecipes();hideTip();resetBarHover();closeTraitDetail();
 const panel=document.createElement('section');recipePanel=panel;
 panel.id='recipes';panel.setAttribute('aria-label','Receitas de '+itemNames[id]);
 const pair=ingredients.get(id);
 const rows=pair?[[pair[0],pair[1],id]]:recipeRows.map((_,i)=>[id,i,recipe(id,i)]);
 const icon=i=>'<img src="item-'+i+'.webp" alt="'+itemNames[i]+'" data-part="'+i+'">';
 panel.innerHTML=recipeMarkup42(id,rows,icon);
 const detail=panel.querySelector('footer');
 function describe(i){detail.innerHTML=recipeFoot42(i)}
 function highlight(row,part){
  for(const b of panel.querySelectorAll('[data-out]'))b.classList.toggle('preview',b===row);
  describe(Number(part?.dataset.part??row.dataset.out));
 }
 for(const row of panel.querySelectorAll('[data-out]')){
  row.onpointerover=e=>highlight(row,e.target.closest('[data-part]'));
  row.onfocus=row.onclick=()=>highlight(row);
 }
 panel.querySelector('header img').onpointerenter=()=>describe(id);
 panel.querySelector('header button').onclick=closeRecipes;
 describe(id);
 ($('modal').open?$('modal'):document.body).append(panel);
 positionPanel(panel,anchor,anchor.right+6,anchor.top-40);
}
