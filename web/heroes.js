const teams=['Vingadores','X-Men','Guardiões','Quarteto','Defensores','S.H.I.E.L.D.']; const legacyRoles=['Tático','Detonador','Brutamontes','Infiltrador','Lutador','Generalista'];
// name, class, cost, main, accent, hair, skill, behavior
const roster=[
['Capitão América',0,3,'305aa8','efebd4','31559c','Escudo ricochete','chain'],
['Homem de Ferro',1,4,'b82d37','ffbd49','ae2227','Unibeam','starkArmor'],
['Hulk',2,5,'65a44d','78428f','294136','HULK ESMAGA!','gamma'],
['Viúva Negra',3,2,'31374c','48c7e9','a64835','Mordida da Viúva','widowSiphon'],
['Thor',2,5,'3d527a','b13644','ecbf59','Trovão de Asgard','storm'],
['Pantera Negra',4,3,'29253d','aa7aea','302840','Descarga de vibranium','burst'],
['Feiticeira Escarlate',1,5,'be3557','ef7c98','72362d','Magia do caos','burst'],
['Gavião Arqueiro',0,1,'49345f','ad71ce','ba8e52','Flecha de cabo','cableArrow'],
['Ciclope',1,2,'2459a3','edb83c','73543a','Rajada óptica','line'],
['Wolverine',4,3,'efba29','27529b','e8b228','Fúria berserker','drain'],
['Colossus',2,3,'ae3b46','dbaf43','394859','Muralha de aço','taunt'],
['Kitty Pryde',3,1,'2d507a','e2b345','744328','Intangibilidade','shadowDive'],
['Noturno',3,3,'a1374b','26375e','243454','Bamf!','bamf'],
['Tempestade',1,4,'30394c','f2d576','dfe8f3','Furacão','storm'],
['Jean Grey',0,5,'29825d','e8bd4e','b95230','Campo de Força','force'],
['Fera',4,2,'3680b0','29385a','264d80','Salto acrobático','beastVault'],
['Senhor das Estrelas',0,2,'9d4149','66889d','8b7757','Plano improvisado','mark'],
['Rocket',1,2,'c27c34','556276','80644a','Canhão de sucata','burst'],
['Gamora',3,3,'393d57','b48ed3','40324b','Golpe preciso','dash'],
['Drax',4,1,'8daba5','a83c3f','8daba5','O Destruidor','taunt'],
['Groot',2,2,'906032','8dac51','739040','Muralha de espinhos','groot'],
['Mantis',0,1,'337154','b3b66e','273939','Toque empático','empathy'],
['Senhor Fantástico',0,3,'3079ad','e6eaf4','493e40','Braço elástico','pull'],
['Mulher Invisível',3,4,'397eb9','d8eeff','f1c86a','Campo invisível','protect'],
['Tocha Humana',1,3,'f38a28','ffda55','e55326','Chama nova','burst'],
['Coisa',2,4,'c9813e','3c7198','d5984b','Tá na hora do pau!','slam'],
['Demolidor',3,2,'ab333b','e1584b','992934','Sentido de radar','dash'],
['Jessica Jones',4,1,'343444','687783','3d3034','Briga de bar','barBrawl'],
['Luke Cage',2,1,'dab142','55719a','684632','Pele impenetrável','cageGuard'],
['Punho de Ferro',4,2,'308454','edc54a','dbc23c','Punho de K’un-Lun','punch'],
['Nick Fury',5,4,'344250','8499a7','49392e','Fogo coordenado','furyOrder'],
['Harpia',5,1,'394357','e5e9dc','e0bd78','Bastões cruzados','crossBatons']
].map(([name,cl,cost,a,b,h,skill,action],i)=>({i,name,cl,cost,a:'#'+a,b:'#'+b,h:'#'+h,skill,action,team:i<8?0:i<16?1:i<22?2:i<26?3:i<30?4:5}));
const descriptions={furyOrder:'Por 5 s, aliados nas casas adjacentes causam 15% mais dano com ataques básicos. O bônus não acumula.',cageGuard:"Ganha um escudo de 300% de AD por 4 segundos. Se um inimigo quebrar esse escudo, o próximo ataque básico que acertar causa +100% de AD como dano físico.",chain:'O escudo ricocheteia entre até três inimigos.',line:'Dispara uma rajada óptica triangular que se alarga e causa dano mágico a todos os inimigos no cone.',slam:'Atinge o alvo e atordoa os inimigos adjacentes.',stun:'Causa dano e interrompe o alvo por um instante.',storm:'Uma tempestade atinge os inimigos ao redor do alvo.',burst:'A explosão atinge o alvo e as casas vizinhas.',drain:'Desfere golpes rápidos e recupera Vida.',taunt:'Ganha escudo e provoca os inimigos próximos.',dash:'Avança até o inimigo mais ferido e golpeia.',protect:'Protege o aliado mais ferido com um escudo.',mark:'Marca um inimigo para concentrar os ataques aliados.',groot:'Cada aliado adjacente ganha um escudo individual. Ao acabar, ele explode a 1 casa do aliado. O dano pertence ao Groot.',pull:'Puxa o inimigo mais distante para perto.',punch:'Desfere um soco poderoso que atravessa parte da defesa.'};
Object.assign(descriptions,{
 "widowSiphon": "Dispara uma descarga de 160% de PH. Ao atingir, transfere até 14 de Energia do alvo para a Viúva.",
 "cableArrow": "Acerta o inimigo mais distante por 150% de AD e o puxa uma casa na sua direção se o caminho estiver livre.",
 "empathy": "Cria um vínculo com o aliado de menor porcentagem de Vida. Recupera 70% de PH na hora e em mais dois pulsos, um por segundo.",
 "shadowDive": "Mergulha no chão por 1 segundo e reaparece atrás do inimigo com menos Vida ou na casa livre mais próxima. Seu próximo ataque básico causa 100% de dano físico adicional.",
 "crossBatons": "Golpeia com os bastões duas vezes, causando 95% do ataque físico por golpe. Se atingir dois inimigos adjacentes, ganha 25% de velocidade de ataque por 4 s.",
 "beastVault": "Salta para o outro lado do alvo e o golpeia por 170% de AD. Ao pousar, ganha escudo de 50% de AD por inimigo adjacente, até três.",
 "barBrawl": "Quebra até 120% de AD do escudo do alvo e ganha um escudo desse valor. Em seguida, dá um golpe físico de 175% de AD."
});
const coins=['#d79361','#c9d7e7','#ff892f','#d873ff','#ffd453'];

const extraTeam = new Map([[30,0],[3,5],[9,0],[11,2],[13,3],[28,0]]);
for (const hero of roster) hero.teams = extraTeam.has(hero.i) ? [hero.team,extraTeam.get(hero.i)] : [hero.team];
function teamPower(player, hero){
 const distinct=[...new Set(board(player).map(piece=>piece.id))];
 return hero.teams.filter(team=>distinct.filter(id=>roster[id].teams.includes(team)).length>=2).length;
}
function uiIcon(name){
 return '<svg class="uiIcon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="#ui-'+name+'"></use></svg>';
}
const teamPictograms=["paw-print", "hammer", "waypoints", "crosshair", "dna", "orbit", "infinity", "moon", "wand-sparkles", "rocket", "waves", "shield-check", "flag", "briefcase", "circle-dot", "eye", "sunset", "network", "flame", "hexagon", "atom", "target", "sparkles", "crown", "hourglass", "hand", "handshake", "wind", "sun", "brain"];
function badge(name){
 const i=teams.indexOf(name);
 if(i<0)return '';
 return i<6?'<img class="insignia" src="team-'+i+'.png" alt="">':'<span class="crest">'+uiIcon(teamPictograms[i-6])+'</span>';
}
function traitsOf(hero,interactive=false,names=hero.teams.map(i=>teams[i])){
 return [...names].map(name=>interactive?'<button type="button" class="traitName inspectTrait" data-team="'+teams.indexOf(name)+'">'+badge(name)+name+'</button>':'<span class="traitName">'+badge(name)+name+'</span>').join(' ');
}

descriptions.gamma='Força Gama: cada ataque básico recebido concede +15% de dano para o próximo salto, até 10 cargas. Hulk consome as cargas e causa dano físico que ignora a Armadura a até 2 casas de si.';
descriptions.bamf='Ataca o inimigo com menos Vida atual. Com Energia cheia, golpeia esse alvo, teletransporta-se até o segundo inimigo com menos Vida e o golpeia também.';

descriptions.force='Campo de Força causa dano mágico a um inimigo. Na 3ª estrela, Jean se torna Fênix: lança fogo com +15% de dano e, enquanto viva, revive os três primeiros aliados diferentes que caírem, com 50% da Vida, por combate.';
function isPhoenix(u){return u.id===14&&u.star===3}
const starkForms=[
 {name:'Homem de Ferro',skill:'Unibeam',weapon:'repulsor',power:1,health:1,impact:2.1,desc:'Dispara do peito um feixe de luz que causa 210% de PH como dano mágico a um único inimigo.'},
 {name:'Homem de Ferro · Mark 42',skill:'Salva da Mark 42',weapon:'starkMissile',power:1.15,health:1,impact:.9,desc:'Lança três mísseis no alvo atual. Cada impacto causa 90% de PH como dano mágico e aplica queimadura. A Mark 42 ganha 15% de AD e PH base adicionais.'},
 {name:'Homem de Ferro · Hulkbuster',skill:'Bombardeio Hulkbuster',weapon:'starkSiege',power:1.3,health:1.35,impact:2.6,desc:'Ganha um escudo de 25% da Vida máxima por 4 s e lança um míssil pesado. Atinge o alvo e todos os inimigos a até uma casa dele, causando 260% de PH como dano mágico e aplicando queimadura. A armadura concede mais 35% de Vida e 30% de AD e PH base.'}
];
const starkBurnText='A queimadura bloqueia toda cura e causa 30% de PH como dano mágico por segundo durante 3 s. Novos impactos renovam a duração.';
descriptions.starkArmor='Um feixe de alvo único na primeira estrela, três mísseis incendiários com a Mark 42 na segunda e um míssil em área com escudo na Hulkbuster na terceira.';
function starkForm(u){return starkForms[(u.star||1)-1]}
function heroName(u){return u.id===1?starkForm(u).name:roster[u.id].name}
function skillDescription(u){return u.id===1?starkForm(u).desc+(u.star>1?' '+starkBurnText:''):abilityDescription(roster[u.id])}
function skillName(u){if(u.id===1)return starkForm(u).skill;return isPhoenix(u)?'Fogo da Fênix':roster[u.id].skill}
