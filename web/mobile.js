if(location.hostname==='offline.marvel-tatics.invalid'){
 const connect=document.createElement('button');connect.textContent='Conectar ao servidor';$('deploy').after(connect);
 connect.onclick=()=>{
  $('inside').innerHTML='<h2>Conectar ao servidor</h2><form id="connection"><label>Endereço HTTPS do anfitrião<input id="hostUrl" type="url" inputmode="url" required placeholder="https://…trycloudflare.com"></label><button class="launch">Conectar</button><p id="connectionNote"></p></form>';
  const field=$('hostUrl');try{field.value=localStorage.getItem('hostUrl')||''}catch{}
  $('connection').onsubmit=e=>{e.preventDefault();try{const url=new URL(field.value.trim());if(url.protocol!=='https:'||url.username||url.password)throw Error();try{localStorage.setItem('hostUrl',url.origin)}catch{}location.assign(url.origin)}catch{$('connectionNote').textContent='Use o endereço HTTPS completo do anfitrião.'}};
  $('modal').showModal()
 };
}
if(mobileScreen.matches){
 document.querySelector('.agentRail').open=false;
 let timer=null,origin=null,inspected=false;
 const reset=()=>clearTimeout(timer);
 field.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||heldItem)return;reset();origin=[e.clientX,e.clientY];timer=setTimeout(()=>{inspected=true;clearCarry();hover(e)},400)});
 field.addEventListener('pointermove',e=>{if(origin&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>7)reset()});
 document.addEventListener('pointerup',()=>{reset();origin=null});
 document.addEventListener('pointercancel',reset);
 document.addEventListener('pointerdown',()=>{if(inspected){hideTip();resetBarHover();inspected=false}},true);
}
