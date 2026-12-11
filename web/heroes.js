const teams=['Vingadores','X-Men','Guardiões','Quarteto','Defensores','S.H.I.E.L.D.'],classes=['Tático','Detonador','Brutamontes','Infiltrador','Briguento','Generalista'];
// name, class, cost, main, accent, hair, skill, behavior
const roster=[
['Capitão América',0,3,'305aa8','efebd4','31559c','Escudo ricochete','chain'],
['Homem de Ferro',1,4,'b82d37','ffbd49','ae2227','Unibeam','line'],
['Hulk',2,5,'65a44d','78428f','294136','HULK ESMAGA!','gamma'],
['Viúva Negra',3,2,'31374c','48c7e9','a64835','Mordida da Viúva','stun'],
['Thor',2,5,'3d527a','b13644','ecbf59','Trovão de Asgard','storm'],
['Pantera Negra',4,3,'29253d','aa7aea','302840','Descarga de vibranium','burst'],
['Feiticeira Escarlate',1,5,'be3557','ef7c98','72362d','Magia do caos','burst'],
['Gavião Arqueiro',0,1,'49345f','ad71ce','ba8e52','Flecha de cabo','stun'],
['Ciclope',1,2,'2459a3','edb83c','73543a','Rajada óptica','line'],
['Wolverine',4,3,'efba29','27529b','e8b228','Fúria berserker','drain'],
['Colossus',2,3,'ae3b46','dbaf43','394859','Muralha de aço','taunt'],
['Kitty Pryde',3,1,'2d507a','e2b345','744328','Intangibilidade','dash'],
['Noturno',3,3,'a1374b','26375e','243454','Bamf!','bamf'],
['Tempestade',1,4,'30394c','f2d576','dfe8f3','Furacão','storm'],
['Jean Grey',0,4,'29825d','e8bd4e','b95230','Campo de Força','force'],
['Fera',4,2,'3680b0','29385a','264d80','Salto acrobático','slam'],
['Senhor das Estrelas',0,2,'9d4149','66889d','8b7757','Plano improvisado','mark'],
['Rocket',1,2,'c27c34','556276','80644a','Canhão de sucata','burst'],
['Gamora',3,3,'393d57','b48ed3','40324b','Golpe preciso','dash'],
['Drax',4,1,'8daba5','a83c3f','8daba5','O Destruidor','taunt'],
['Groot',2,2,'906032','8dac51','739040','Muralha de espinhos','groot'],
['Mantis',0,1,'337154','b3b66e','273939','Toque empático','stun'],
['Senhor Fantástico',0,3,'3079ad','e6eaf4','493e40','Braço elástico','pull'],
['Mulher Invisível',3,4,'397eb9','d8eeff','f1c86a','Campo invisível','protect'],
['Tocha Humana',1,3,'f38a28','ffda55','e55326','Chama nova','burst'],
['Coisa',2,4,'c9813e','3c7198','d5984b','Tá na hora do pau!','slam'],
['Demolidor',3,2,'ab333b','e1584b','992934','Sentido de radar','dash'],
['Jessica Jones',4,1,'343444','687783','3d3034','Briga de bar','slam'],
['Luke Cage',2,1,'dab142','55719a','684632','Pele impenetrável','taunt'],
['Punho de Ferro',4,2,'308454','edc54a','dbc23c','Punho de K’un-Lun','punch'],
['Nick Fury',5,5,'344250','8499a7','49392e','Ataque do aeroporta-aviões','burst'],
['Harpia',5,1,'394357','e5e9dc','e0bd78','Bastões de combate','stun']
].map(([name,cl,cost,a,b,h,skill,action],i)=>({i,name,cl,cost,a:'#'+a,b:'#'+b,h:'#'+h,skill,action,team:i<8?0:i<16?1:i<22?2:i<26?3:i<30?4:5}));
const descriptions={chain:'O escudo ricocheteia entre até três inimigos.',line:'Dispara um feixe que atravessa os inimigos na linha de tiro.',slam:'Atinge o alvo e atordoa os inimigos adjacentes.',stun:'Causa dano e interrompe o alvo por um instante.',storm:'Uma tempestade atinge os inimigos ao redor do alvo.',burst:'A explosão atinge o alvo e as casas vizinhas.',drain:'Desfere golpes rápidos e recupera Vida.',taunt:'Ganha escudo e provoca os inimigos próximos.',dash:'Avança até o inimigo mais ferido e golpeia.',protect:'Protege o aliado mais ferido com um escudo.',mark:'Marca um inimigo para concentrar os ataques aliados.',groot:'Cada aliado adjacente ganha um escudo individual. Ao acabar, ele explode a 1 casa do aliado. O dano pertence ao Groot.',pull:'Puxa o inimigo mais distante para perto.',punch:'Desfere um soco poderoso que atravessa parte da defesa.'};
const coins=['#b2c2ce','#7bd4ad','#68adff','#d6a0ff','#ffd474'];

const extraTeam = new Map([[30,0],[3,5],[9,0],[11,2],[13,3],[28,0]]);
for (const hero of roster) hero.teams = extraTeam.has(hero.i) ? [hero.team,extraTeam.get(hero.i)] : [hero.team];
function teamPower(player, hero){
 const distinct=[...new Set(board(player).map(piece=>piece.id))];
 return hero.teams.filter(team=>distinct.filter(id=>roster[id].teams.includes(team)).length>=2).length;
}
function badge(name){
 const cl=classes.indexOf(name),team=teams.indexOf(name);
 const src=cl>=0?'class-'+cl+'.png':'team-'+team+'.png';
 return '<img class="insignia" src="'+src+'" alt="">';
}
function traitsOf(hero){
 return [...hero.teams.map(i=>teams[i]),classes[hero.cl]].map(n=>{const d=traitDefs.find(t=>t.name===n);const hint=d.thresholds.map((v,i)=>v+' → '+d.values[i]).join(' / ')+' '+d.effect;return '<span class="traitName" title="'+hint+'">'+badge(n)+n+'</span>'}).join('');
}

descriptions.gamma='Força Gama: cada ataque básico recebido concede +15% de dano para o próximo salto, até 10 cargas. Hulk consome as cargas e causa dano físico que ignora a Armadura a até 2 casas de si.';
descriptions.bamf='Ataca o inimigo com menos Vida atual. Com Energia cheia, golpeia esse alvo, teletransporta-se até o segundo inimigo com menos Vida e o golpeia também.';

descriptions.force='Campo de Força causa dano mágico a um inimigo. Na 3ª estrela, Jean se torna Fênix: lança fogo com +15% de dano e, enquanto viva, revive os três primeiros aliados diferentes que caírem, com 50% da Vida, por combate.';
function isPhoenix(u){return u.id===14&&u.star===3}
function skillName(u){return isPhoenix(u)?'Fogo da Fênix':roster[u.id].skill}
