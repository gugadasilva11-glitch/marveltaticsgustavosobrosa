if(location.hostname==='offline.marvel-tatics.invalid'){
 const connect=document.createElement('button');connect.textContent='Conectar ao servidor';$('deploy').after(connect);
 connect.onclick=()=>{
  $('inside').innerHTML='<h2>Conectar ao servidor</h2><form id="connection"><label>Endereço HTTPS do anfitrião<input id="hostUrl" type="url" inputmode="url" required placeholder="https://…trycloudflare.com"></label><button class="launch">Conectar</button><p id="connectionNote"></p></form>';
  const field=$('hostUrl');try{field.value=localStorage.getItem('hostUrl')||''}catch{}
  $('connection').onsubmit=e=>{e.preventDefault();try{const url=new URL(field.value.trim());if(url.protocol!=='https:'||url.username||url.password)throw Error();try{localStorage.setItem('hostUrl',url.origin)}catch{}location.assign(url.origin)}catch{$('connectionNote').textContent='Use o endereço HTTPS completo do anfitrião.'}};
  $('modal').showModal()
 };
}
// Toque breve continua comprando ou selecionando. Segurar abre os detalhes.
if(mobileScreen.matches){
 const bagView=$('items'),recipesButton=document.createElement('button');
 recipesButton.id='viewRecipes';recipesButton.type='button';recipesButton.textContent='Receitas';
 recipesButton.onclick=()=>{
  const tile=bagView.querySelector('.armed');
  if(tile)openRecipes(Number(tile.dataset.item),bagView.getBoundingClientRect());
 };
 bagView.after(recipesButton);
 // Um toque fora do painel não pode virar um clique na loja que fica atrás.
 document.addEventListener('touchstart',e=>{
  if(e.target===document.body&&e.cancelable)e.preventDefault();
 },{passive:false});
 // Gestos de campo, loja e inventário são tratados juntos em interaction.js.
 const info=$('status');
 let expires;
 new MutationObserver(()=>{
  clearTimeout(expires);
  info.classList.toggle('toast79',!!bag.length&&phase==='prep'&&!!info.textContent);
  expires=setTimeout(()=>info.classList.remove('toast79'),2700);
 }).observe(info,{childList:true});
}


