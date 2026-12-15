const room={session:null,playing:false,battle:null,request:null,busy:false,version:0,seed:0,debt:0};
async function roomPost(path,extra={}){
 const res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...room.session,...extra}),signal:AbortSignal.timeout(9000)});
 const data=await res.json();if(!res.ok)throw Error(data.error||'Servidor indisponível.');return data;
}
function leaveRoom(){
 if(room.session)roomPost('leave').catch(()=>{});
 room.version++;room.session=null;room.playing=false;room.timed=false;room.battle=null;room.request=null;
}
function fightRandom(){if(!room.battle)return Math.random();room.seed=(Math.imul(1664525,room.seed)+1013904223)>>>0;return room.seed/4294967296}
function networkTick(dt){
 room.debt+=dt;while(room.debt>=1/30&&phase==='fight'){tick(1/30);room.debt-=1/30}
}
function onlineMenu(){
 $('inside').innerHTML='<h2>Jogar online</h2><p>Até sete pessoas na mesma partida. Ao iniciar, as vagas livres recebem bots.</p><button id="newRoom">Criar nova sala</button><label class="join52">Já tem um código?<input id="roomCode" maxlength="8"></label><button id="joinRoom">Entrar com código</button><p id="roomNote" role="status"></p>';
 $('modal').showModal();
 async function enter(path){
  const version=room.version,code=$('roomCode').value.trim().toUpperCase();
  $('newRoom').disabled=$('joinRoom').disabled=true;
  try{const s=await roomPost(path,{code,name:profile.name,timed:true});if(version!==room.version||!$('modal').open){fetch('/api/leave',{method:'POST',body:JSON.stringify(s)});return}
   room.session=s;$('inside').innerHTML='<h2 class="room52">Sala '+s.code+'</h2><p>Envie o endereço do jogo e este código aos amigos.</p><ul id="roomPeople"></ul><p id="vacancies"></p><button id="beginRoom" hidden>Iniciar partida</button><p id="roomNote" role="status"></p>';
   $('beginRoom').onclick=()=>{room.request={path:'start'};$('beginRoom').disabled=true;pollRoom()};
   pollRoom()
  }catch(e){if($('roomNote')){$('roomNote').textContent=e.message;$('newRoom').disabled=$('joinRoom').disabled=false}}
 }
 $('newRoom').onclick=()=>enter('create');$('joinRoom').onclick=()=>enter('join');
}
function enterCampaign(state){
 room.playing=true;room.canPlace=!!state.sentinelPlacement;room.hydraReady=state.hydraReady!=null;init();room.timed=state.prepRound!=null;if(room.timed)beginPlanning();players=state.players.map((p,idx)=>({...p,idx,pieces:[],streak:0}));const starter=me.pieces;
 me=players[room.session.seat];me.pieces=starter;shop=draw();enemy=hydraWave(1);$('modal').close();document.body.classList.remove('inLobby');update();
 msg('Sala '+room.session.code+' · sete agentes em campo. Prepare-se para a Hydra.')
}
function readyOnline(){
 if(!board(me).length&&bench(me).length)return msg('Coloque um herói em campo.');
 phase='waiting';update();room.request={path:'ready',round,level,hp:me.hp,pieces:board(me).map((u,i)=>({id:u.id,pos:u.pos,star:u.star,gear:equipment(u),...(i===0&&room.canPlace&&me.sentinelPos!=null?{sentinelPos:me.sentinelPos}:{})}))};pollRoom()
}
function startOnlineFight(battle){
 room.battle=battle;room.seed=battle.seed;room.debt=0;
 const other=battle.seats.find(i=>i!==me.idx);enemy=players[other];enemy.pieces=battle.pieces[battle.seats.indexOf(other)];enemy.sentinelPos=enemy.pieces[0]?.sentinelPos;
 phase='prep';start();msg('Rodada contra '+enemy.name+(battle.ghost?' · formação espelhada.':'.'))
}
function onlineOutcome(){
 const totals=[0,1].map(i=>units.filter(u=>u.side===i).reduce((n,u)=>n+Math.max(0,u.hp),0)),side=totals[0]>totals[1]?0:1;
 room.request={path:'result',round,winner:room.battle.seats[side],survivors:units.filter(u=>u.side===side&&u.hp>0).length};
 room.battle=null;phase='settling';units=[];effects=[];update();msg('Combate concluído. Aguardando os outros tabuleiros.');pollRoom();
}
function nextOnlineRound(state){
 const won=state.won===true;me.streak=won?Math.max(0,me.streak)+1:Math.min(0,me.streak)-1;
 if(won)gold++;const streak=Math.abs(me.streak),income=5+Math.min(5,Math.floor(gold/10))+(streak>=6?3:streak>=5?2:streak>=2?1:0);
 gold+=income;gainXP(2);round=state.round;if(!locked)draw();if(round%3===0)grant(rollHydraComponent());
 beginPlanning();update();msg((won?'Vitória':'Derrota')+' · +'+income+' créditos. Prepare a próxima formação.');
}
function applyRoomState(state){
 if(!room.playing){
  if(state.phase==='lobby'){
   const people=state.players.filter(a=>!a.bot);$('roomPeople').replaceChildren(...people.map(p=>{const li=document.createElement('li');li.textContent=p.name;return li}));
   const count=7-people.length;$('vacancies').textContent=people.length+' de 7 pessoas · '+count+' vaga(s) para bots ao iniciar.';$('beginRoom').hidden=state.host!==room.session.seat;return
  }
  enterCampaign(state);
 }
 for(const [i,p] of state.players.entries()){players[i].bot=p.bot;if(i!==me.idx||round>=4&&state.round>4)players[i].hp=p.hp}
 renderAgentLives();
 if(phase==='intermission'&&state.prepRound===round){
  beginPlanning();update();
 }
 if(phase==='waiting'&&round<=3&&state.prepRound===round){
  if(state.hydraReady>=state.humans){phase='prep';start()}
  else msg('Prontos · '+state.hydraReady+' de '+state.humans);
 }
 if(phase==='fight'||round<=3)return;
 if((state.phase==='end'||!me.hp)&&phase!=='end'){phase='end';finished=true;update();msg(me.hp?'Vitória! Você venceu a partida online.':'Seu agente foi eliminado.');leaveRoom();return}
 if(phase==='settling'&&state.round>round){nextOnlineRound(state);return}
 if(phase==='waiting'){const battle=state.round===round?state.battle:state.previousBattle;if(battle){startOnlineFight(battle);return}msg('Formação confirmada · '+state.ready+' de '+state.humans+' jogadores prontos.')}
}
async function pollRoom(){
 if(!room.session||room.busy)return;
 const version=room.version,request=room.request;room.busy=true;
 try{
  const state=await roomPost(request?.path||'state',request||{});
  if(version!==room.version)return;
  if(room.request===request)room.request=null;
  applyRoomState(state);
 }catch(e){
  if(version!==room.version)return;
  if(!room.playing&&$('roomNote'))$('roomNote').textContent=e.message;else msg(e.message);
  if(/encerrada|incorreto/.test(e.message)&&room.playing){phase='end';finished=true;update();leaveRoom()}
 }finally{room.busy=false}
}
setInterval(pollRoom,1000);
$('duel').onclick=onlineMenu;
$('modal').addEventListener('close',()=>{if(!room.playing&&document.body.classList.contains('inLobby'))leaveRoom()});
fetch('/api/info').then(r=>r.ok?r.json():{}).then(data=>{$('duel').hidden=data.game!=='marvel-tatics-sete'}).catch(()=>{});
