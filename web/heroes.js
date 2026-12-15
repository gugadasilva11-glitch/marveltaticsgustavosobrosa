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
const descriptions={};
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


function isPhoenix(u){return u.id===14&&u.star===3}
const starkForms=[
 {name:'Homem de Ferro',skill:'Unibeam',weapon:'repulsor',power:1,health:1,impact:2.1,desc:'Dispara um feixe de luz pelo peito, causando dano mágico de 210% do PH a um inimigo.'},
 {name:'Homem de Ferro · Mark 42',skill:'Salva da Mark 42',weapon:'starkMissile',power:1.15,health:1,impact:.9,desc:'Lança três mísseis, causando dano mágico de 90% do PH e aplicando queimadura a cada impacto. A Mark 42 ganha 15% de AD e PH base adicionais.'},
 {name:'Homem de Ferro · Hulkbuster',skill:'Bombardeio Hulkbuster',weapon:'starkSiege',power:1.3,health:1.35,impact:2.6,desc:'Ganha um escudo de 25% da Vida máxima por 4 s e lança um míssil pesado. Atinge o alvo e todos os inimigos a até uma casa dele, causando dano mágico de 260% do PH e aplicando queimadura. A armadura concede mais 35% de Vida e 30% de AD e PH base.'}
];
const starkBurnText='A queimadura bloqueia a cura por 3 s, causando dano mágico de 30% do PH por segundo. Novos impactos renovam a duração.';
function starkForm(u){return starkForms[(u.star||1)-1]}
function heroName(u){return u.id===1?starkForm(u).name:roster[u.id].name}
function skillDescription(u){
 if(isPhoenix(u))return 'Lança fogo, causando dano mágico com bônus de 15%. Enquanto viva, revive os três primeiros aliados que caírem, cada um com 50% da Vida.';
 return u.id===1?starkForm(u).desc+(u.star>1?' '+starkBurnText:''):abilityDescription(roster[u.id])}
function skillName(u){if(u.id===1)return starkForm(u).skill;return isPhoenix(u)?'Fogo da Fênix':roster[u.id].skill}

// Formata somente texto. A mesma descrição serve à ficha, às características e ao catálogo.
function combatText(text){
 const safe=String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 return safe.replace(/(?:causando )?dano (?:físico|mágico)|poder (?:de habilidade|mágico)|ataque físico|(?:[+]?\d+(?:,\d+)?% (?:do|de) )?\b(?:AD|PH)\b/gi,term=>{
  const type=/mágico|poder|\bPH\b/i.test(term)?'magic':'physical';
  return '<em class="combatTerm '+type+'">'+term+'</em>';
 });
}
function skillMarkup(u){return combatText(skillDescription(u))}
