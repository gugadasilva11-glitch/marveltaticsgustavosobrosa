const expansionTeams=["Vingadores", "X-Men", "Guardiões", "Quarteto", "Defensores", "S.H.I.E.L.D.", "Wakanda", "Asgard", "Aranhaverso", "X-Force", "Novos Mutantes", "Inumanos", "Eternos", "Filhos da Meia-Noite", "Mestres das Artes Místicas", "Tropa Nova", "Atlântida", "Campeões", "Jovens Vingadores", "Heróis de Aluguel", "A-Force", "Iluminati", "Vingadores da Costa Oeste", "Excalibur", "Força Fênix", "Ultimates", "Poder Cósmico", "Arma X", "Arsenal", "Realeza", "Imortais", "Artistas Marciais", "Dupla de Contrabandistas", "Velocistas", "Energia Solar", "Super Inteligência"];
const expansionData=[
 {
  "name": "Gavião Arqueiro",
  "teams": [
   0,
   5,
   22
  ],
  "skill": "Flecha de cabo",
  "effect": "Acerta o inimigo mais distante por 150% de AD e o puxa uma casa na sua direção se o caminho estiver livre.",
  "cost": 1
 },
 {
  "name": "Kitty Pryde",
  "teams": [
   1,
   23
  ],
  "skill": "Intangibilidade",
  "effect": "Mergulha no chão por 1 segundo e reaparece atrás do inimigo com menos Vida ou na casa livre mais próxima. Seu próximo ataque básico causa 100% de dano físico adicional.",
  "cost": 1
 },
 {
  "name": "Drax",
  "teams": [
   2,
   26
  ],
  "skill": "O Destruidor",
  "effect": "Ganha escudo e provoca os inimigos próximos.",
  "cost": 1
 },
 {
  "name": "Mantis",
  "teams": [
   2,
   31
  ],
  "skill": "Toque empático",
  "effect": "Cria um vínculo com o aliado de menor porcentagem de Vida. Recupera 70% de PH na hora e em mais dois pulsos, um por segundo.",
  "cost": 1
 },
 {
  "name": "Jessica Jones",
  "teams": [
   4,
   19
  ],
  "skill": "Briga de bar",
  "effect": "Quebra até 120% de AD do escudo do alvo e ganha um escudo desse valor. Em seguida, dá um golpe físico de 175% de AD.",
  "cost": 1
 },
 {
  "name": "Luke Cage",
  "teams": [
   4,
   19
  ],
  "skill": "Pele impenetrável",
  "effect": "Ganha um escudo de 300% de AD por 4 segundos. Se um inimigo quebrar esse escudo, o próximo ataque básico que acertar causa +100% de AD como dano físico.",
  "cost": 1
 },
 {
  "name": "Harpia",
  "teams": [
   5,
   22
  ],
  "skill": "Bastões cruzados",
  "effect": "Golpeia com os bastões duas vezes, causando 95% do ataque físico por golpe. Se atingir dois inimigos adjacentes, ganha 25% de velocidade de ataque por 4 s.",
  "cost": 1
 },
 {
  "name": "Okoye",
  "teams": [
   6,
   31
  ],
  "skill": "Impacto Dora Milaje",
  "effect": "Golpeia o alvo em corpo a corpo, causa dano físico e o atordoa por 2 segundos.",
  "cost": 1,
  "i": 34,
  "slug": "Okoye",
  "weapon": "staff",
  "range": 1,
  "tank": false
 },
 {
  "name": "Volstagg",
  "teams": [
   7,
   30
  ],
  "skill": "Abram espaço!",
  "effect": "Dá uma barrigada, empurra o alvo uma casa e ocupa a casa que ele deixou.",
  "cost": 1,
  "i": 35,
  "slug": "Volstagg",
  "weapon": "impact",
  "range": 1,
  "tank": true
 },
 {
  "name": "Gwen-Aranha",
  "teams": [
   8,
   17
  ],
  "skill": "Passo de bailarina",
  "effect": "Salta para o flanco do alvo, causa dano físico e evita o próximo ataque básico dirigido a ela.",
  "cost": 1,
  "i": 36,
  "slug": "GhostSpider",
  "weapon": "phase",
  "range": 1,
  "tank": false
 },
 {
  "name": "Míssil",
  "teams": [
   10,
   9
  ],
  "skill": "Decolagem",
  "effect": "Avança em linha reta até o primeiro inimigo, ganha escudo durante o percurso e causa dano no impacto.",
  "cost": 1,
  "i": 37,
  "slug": "Cannonball",
  "weapon": "flame",
  "range": 1,
  "tank": true
 },
 {
  "name": "Karnak",
  "teams": [
   11,
   31
  ],
  "skill": "Ponto de fratura",
  "effect": "Identifica uma fraqueza do alvo. O próximo ataque básico aliado contra ele ignora parte da Armadura.",
  "cost": 1,
  "i": 38,
  "slug": "Karnak",
  "weapon": "impact",
  "range": 3,
  "tank": false
 },
 {
  "name": "Misty Knight",
  "teams": [
   19,
   4
  ],
  "skill": "Braço biônico",
  "effect": "Dispara um pulso que causa dano físico. Se o inimigo estiver adjacente, troca o disparo por um soco que o atordoa.",
  "cost": 1,
  "i": 39,
  "slug": "MistyKnight",
  "weapon": "repulsor",
  "range": 3,
  "tank": false
 },
 {
  "name": "Patriota",
  "teams": [
   18,
   17
  ],
  "skill": "Escudo de Eli",
  "effect": "Protege a si e ao aliado atrás dele. Se seu próprio escudo for quebrado, contra-ataca o agressor.",
  "cost": 1,
  "i": 40,
  "slug": "Patriot",
  "weapon": "shield",
  "range": 1,
  "tank": true
 },
 {
  "name": "Nova — Sam Alexander",
  "teams": [
   15,
   17
  ],
  "skill": "Foguete Nova",
  "effect": "Dispara energia contra um inimigo. O projétil explode atrás do alvo e atinge quem estiver naquela casa.",
  "cost": 1,
  "i": 41,
  "slug": "NovaSamAlexander",
  "weapon": "blaster",
  "range": 3,
  "tank": false
 },
 {
  "name": "Viúva Negra",
  "teams": [
   0,
   5
  ],
  "skill": "Mordida da Viúva",
  "effect": "Dispara uma descarga de 160% de PH. Ao atingir, transfere até 14 de Energia do alvo para a Viúva.",
  "cost": 2
 },
 {
  "name": "Ciclope",
  "teams": [
   1,
   24
  ],
  "skill": "Rajada óptica",
  "effect": "Dispara uma rajada óptica triangular que se alarga e causa dano mágico a todos os inimigos no cone.",
  "cost": 2
 },
 {
  "name": "Fera",
  "teams": [
   21,
   28
  ],
  "skill": "Salto acrobático",
  "effect": "Salta para o outro lado do alvo e o golpeia por 170% de AD. Ao pousar, ganha escudo de 50% de AD por inimigo adjacente, até três.",
  "cost": 2
 },
 {
  "name": "Senhor das Estrelas",
  "teams": [
   2,
   28
  ],
  "skill": "Plano improvisado",
  "effect": "Marca um inimigo para concentrar os ataques aliados.",
  "cost": 2
 },
 {
  "name": "Rocket",
  "teams": [
   2,
   32
  ],
  "skill": "Canhão de sucata",
  "effect": "Por 5 s, aliados nas casas adjacentes causam 15% mais dano com ataques básicos. O bônus não acumula.",
  "cost": 2
 },
 {
  "name": "Groot",
  "teams": [
   2,
   32
  ],
  "skill": "Muralha de espinhos",
  "effect": "Cada aliado adjacente ganha um escudo individual. Ao acabar, ele explode a 1 casa do aliado. O dano pertence ao Groot.",
  "cost": 2
 },
 {
  "name": "Demolidor",
  "teams": [
   4,
   19
  ],
  "skill": "Sentido de radar",
  "effect": "Avança até o inimigo mais ferido e golpeia.",
  "cost": 2
 },
 {
  "name": "Punho de Ferro",
  "teams": [
   4,
   19,
   31
  ],
  "skill": "Punho de K’un-Lun",
  "effect": "Desfere um soco poderoso que atravessa parte da defesa.",
  "cost": 2
 },
 {
  "name": "Nakia",
  "teams": [
   6,
   5
  ],
  "skill": "Lâminas circulares",
  "effect": "Lança um anel cortante que volta para sua mão. Um inimigo na trajetória pode ser atingido na ida e na volta.",
  "cost": 2,
  "i": 42,
  "slug": "Nakia",
  "weapon": "shield",
  "range": 1,
  "tank": false
 },
 {
  "name": "Lady Sif",
  "teams": [
   7,
   30
  ],
  "skill": "Guarda de Asgard",
  "effect": "Apara o próximo ataque frontal e responde com um corte físico que também atinge uma casa lateral.",
  "cost": 2,
  "i": 43,
  "slug": "LadySif",
  "weapon": "blade",
  "range": 1,
  "tank": false
 },
 {
  "name": "Miles Morales",
  "teams": [
   8,
   17
  ],
  "skill": "Veneno bioelétrico",
  "effect": "Camufla-se, flanqueia o alvo e esquiva do próximo ataque básico. O próximo ataque que causar dano libera 150% de PH como dano mágico no alvo e 75% de PH em até dois inimigos adjacentes.",
  "cost": 2,
  "i": 44,
  "slug": "MilesMorales",
  "weapon": "spark",
  "range": 1,
  "tank": false
 },
 {
  "name": "Mancha Solar",
  "teams": [
   10,
   34
  ],
  "skill": "Bateria solar",
  "effect": "Absorve energia e fortalece seus três próximos socos. O terceiro libera calor nas casas ao lado do alvo.",
  "cost": 2,
  "i": 45,
  "slug": "Sunspot",
  "weapon": "flame",
  "range": 1,
  "tank": false
 },
 {
  "name": "Cristal",
  "teams": [
   11,
   29
  ],
  "skill": "Ciclo elemental",
  "effect": "Alterna entre uma bola de fogo que explode e uma rajada de gelo que desacelera. O ícone indica qual será a próxima.",
  "cost": 2,
  "i": 46,
  "slug": "Crystal",
  "weapon": "flame",
  "range": 3,
  "tank": false
 },
 {
  "name": "Colleen Wing",
  "teams": [
   19,
   31
  ],
  "skill": "Corte da Filha do Dragão",
  "effect": "Corta o alvo e o inimigo logo atrás. Se atingir os dois, recupera parte da Energia gasta.",
  "cost": 2,
  "i": 47,
  "slug": "ColleenWing",
  "weapon": "blade",
  "range": 1,
  "tank": false
 },
 {
  "name": "Kate Bishop",
  "teams": [
   18,
   22
  ],
  "skill": "Flecha de boxe",
  "effect": "Empurra o alvo uma casa. Se ele colidir com outro inimigo, os dois sofrem dano físico e ficam brevemente atordoados.",
  "cost": 2,
  "i": 48,
  "slug": "KateBishop",
  "weapon": "arrow",
  "range": 3,
  "tank": false
 },
 {
  "name": "Wong",
  "teams": [
   14,
   13
  ],
  "skill": "Selo de Kamar-Taj",
  "effect": "Coloca um selo sob um aliado. A próxima habilidade inimiga que o acertar tem seu dano reduzido e concede Energia a Wong.",
  "cost": 2,
  "i": 49,
  "slug": "Wong",
  "weapon": "bubble",
  "range": 3,
  "tank": false
 },
 {
  "name": "Namorita",
  "teams": [
   16,
   17
  ],
  "skill": "Mergulho rasante",
  "effect": "Voa até o alvo e o golpeia. Se ele já tiver sido deslocado recentemente, o golpe causa dano adicional.",
  "cost": 2,
  "i": 50,
  "slug": "Namorita",
  "weapon": "impact",
  "range": 1,
  "tank": false
 },
 {
  "name": "Elsa Bloodstone",
  "teams": [
   13,
   28
  ],
  "skill": "Munição de caçadora",
  "effect": "Dispara no inimigo com maior Vida máxima ao alcance e causa dano físico adicional proporcional à Vida máxima dele.",
  "cost": 2,
  "i": 51,
  "slug": "ElsaBloodstone",
  "weapon": "bullet",
  "range": 3,
  "tank": false
 },
 {
  "name": "Capitão América",
  "teams": [
   0,
   5
  ],
  "skill": "Escudo ricochete",
  "effect": "O escudo ricocheteia entre até três inimigos.",
  "cost": 3
 },
 {
  "name": "Pantera Negra",
  "teams": [
   6,
   25,
   21
  ],
  "skill": "Descarga de vibranium",
  "effect": "Por 5 s, aliados nas casas adjacentes causam 15% mais dano com ataques básicos. O bônus não acumula.",
  "cost": 3
 },
 {
  "name": "Wolverine",
  "teams": [
   1,
   9,
   27
  ],
  "skill": "Fúria berserker",
  "effect": "Desfere golpes rápidos e recupera Vida.",
  "cost": 3
 },
 {
  "name": "Colossus",
  "teams": [
   23,
   24
  ],
  "skill": "Muralha de aço",
  "effect": "Ganha escudo e provoca os inimigos próximos.",
  "cost": 3
 },
 {
  "name": "Noturno",
  "teams": [
   1,
   23
  ],
  "skill": "Bamf!",
  "effect": "Ataca o inimigo com menos Vida atual. Com Energia cheia, golpeia esse alvo, teletransporta-se até o segundo inimigo com menos Vida e o golpeia também.",
  "cost": 3
 },
 {
  "name": "Gamora",
  "teams": [
   2,
   31
  ],
  "skill": "Golpe preciso",
  "effect": "Avança até o inimigo mais ferido e golpeia.",
  "cost": 3
 },
 {
  "name": "Senhor Fantástico",
  "teams": [
   3,
   35
  ],
  "skill": "Braço elástico",
  "effect": "Puxa o inimigo mais distante para perto.",
  "cost": 3
 },
 {
  "name": "Tocha Humana",
  "teams": [
   3,
   34
  ],
  "skill": "Chama nova",
  "effect": "Por 5 s, aliados nas casas adjacentes causam 15% mais dano com ataques básicos. O bônus não acumula.",
  "cost": 3
 },
 {
  "name": "Vampira",
  "teams": [
   1,
   23
  ],
  "skill": "Toque de absorção",
  "effect": "Drena o alvo com dano mágico e recupera metade do dano causado.",
  "cost": 3
 },
 {
  "name": "Shuri",
  "teams": [
   6,
   28
  ],
  "skill": "Contingência de vibranium",
  "effect": "Se houver um aliado abaixo de metade da Vida, envia um drone para protegê-lo. Caso contrário, dispara as manoplas contra o inimigo atual.",
  "cost": 3,
  "i": 52,
  "slug": "Shuri",
  "weapon": "repulsor",
  "range": 3,
  "tank": false
 },
 {
  "name": "Valquíria",
  "teams": [
   7,
   4
  ],
  "skill": "Investida de Aragorn",
  "effect": "Atravessa até três casas em linha reta com sua montaria e causa dano físico aos inimigos no trajeto.",
  "cost": 3,
  "i": 53,
  "slug": "Valkyrie",
  "weapon": "blade",
  "range": 1,
  "tank": false
 },
 {
  "name": "Magia",
  "teams": [
   10,
   24
  ],
  "skill": "Discos do Limbo",
  "effect": "Abre um portal, aparece atrás de um inimigo e o atinge com a Espada da Alma, causando dano mágico adicional contra escudos.",
  "cost": 3,
  "i": 54,
  "slug": "Magik",
  "weapon": "phase",
  "range": 1,
  "tank": false
 },
 {
  "name": "Blade",
  "teams": [
   13,
   31
  ],
  "skill": "Caçada do Daywalker",
  "effect": "Corta o alvo duas vezes. Se ele estiver amaldiçoado, Blade recupera Vida a cada corte.",
  "cost": 3,
  "i": 55,
  "slug": "Blade",
  "weapon": "blade",
  "range": 1,
  "tank": false
 },
 {
  "name": "Ms. Marvel",
  "teams": [
   17,
   11
  ],
  "skill": "Embigenar!",
  "effect": "Aumenta os braços, ganha Vida máxima temporária e golpeia as três casas à sua frente.",
  "cost": 3,
  "i": 56,
  "slug": "MsMarvel",
  "weapon": "stretch",
  "range": 1,
  "tank": true
 },
 {
  "name": "Namora",
  "teams": [
   16,
   29
  ],
  "skill": "Corrente de retorno",
  "effect": "Cria uma corrente entre si e o aliado mais ferido. Durante alguns segundos, Namora recebe parte do dano que atingiria esse aliado.",
  "cost": 3,
  "i": 57,
  "slug": "Namora",
  "weapon": "roots",
  "range": 1,
  "tank": true
 },
 {
  "name": "Sersi",
  "teams": [
   12,
   30
  ],
  "skill": "Transmutação",
  "effect": "Cristaliza a Armadura de um inimigo. O próximo ataque aliado estilhaça o cristal, causa dano mágico e reduz a Armadura do alvo.",
  "cost": 3,
  "i": 58,
  "slug": "Sersi",
  "weapon": "psi",
  "range": 3,
  "tank": false
 },
 {
  "name": "Homem de Ferro",
  "teams": [
   0,
   35
  ],
  "skill": "Unibeam",
  "effect": "Dispara um feixe que atravessa os inimigos na linha de tiro.",
  "cost": 4
 },
 {
  "name": "Tempestade",
  "teams": [
   1,
   3
  ],
  "skill": "Furacão",
  "effect": "Uma tempestade atinge os inimigos ao redor do alvo.",
  "cost": 4
 },
 {
  "name": "Jean Grey",
  "teams": [
   1,
   24
  ],
  "skill": "Campo de Força",
  "effect": "Campo de Força causa dano mágico a um inimigo. Na 3ª estrela, Jean se torna Fênix: lança fogo com +15% de dano e, enquanto viva, revive os três primeiros aliados diferentes que caírem, com 50% da Vida, por combate.",
  "cost": 5
 },
 {
  "name": "Mulher Invisível",
  "teams": [
   3,
   20
  ],
  "skill": "Campo invisível",
  "effect": "Protege o aliado mais ferido com um escudo.",
  "cost": 4
 },
 {
  "name": "Coisa",
  "teams": [
   3,
   22
  ],
  "skill": "Tá na hora do pau!",
  "effect": "Atinge o alvo e atordoa os inimigos adjacentes.",
  "cost": 4
 },
 {
  "name": "Homem-Aranha — Peter Parker",
  "teams": [
   8,
   3
  ],
  "skill": "Dupla teia",
  "effect": "Liga dois inimigos e os puxa um contra o outro. Se colidirem, ambos recebem dano físico e ficam presos.",
  "cost": 4,
  "i": 59,
  "slug": "SpiderMan",
  "weapon": "stretch",
  "range": 3,
  "tank": false
 },
 {
  "name": "Cable",
  "teams": [
   9,
   28
  ],
  "skill": "Bombardeio do futuro",
  "effect": "Marca uma área e, após um breve atraso, um canhão orbital atinge as casas marcadas. Inimigos imobilizados têm mais dificuldade de escapar.",
  "cost": 4,
  "i": 60,
  "slug": "Cable",
  "weapon": "shell",
  "range": 3,
  "tank": false
 },
 {
  "name": "Dominó",
  "teams": [
   9,
   28
  ],
  "skill": "Probabilidade impossível",
  "effect": "Seus próximos três disparos ricocheteiam. Se um deles eliminar um inimigo, a bala continua até outro alvo.",
  "cost": 4,
  "i": 61,
  "slug": "Domino",
  "weapon": "bullet",
  "range": 3,
  "tank": false
 },
 {
  "name": "X-23",
  "teams": [
   9,
   27
  ],
  "skill": "Instinto predador",
  "effect": "Escolhe um inimigo que esteja isolado de seus aliados, salta até ele e causa sangramento. Se não houver alvo isolado, escolhe o mais próximo.",
  "cost": 4,
  "i": 62,
  "slug": "X23",
  "weapon": "claws",
  "range": 1,
  "tank": false
 },
 {
  "name": "Medusa",
  "teams": [
   11,
   29
  ],
  "skill": "Coroa viva",
  "effect": "Prende até dois inimigos com o cabelo, impedindo que mudem de casa, e causa dano físico ao longo da imobilização.",
  "cost": 4,
  "i": 63,
  "slug": "Medusa",
  "weapon": "roots",
  "range": 3,
  "tank": false
 },
 {
  "name": "Tremor — Daisy Johnson",
  "teams": [
   5,
   11
  ],
  "skill": "Onda sísmica",
  "effect": "Envia um tremor em cone. A primeira fileira atingida recebe mais dano e a última é empurrada uma casa.",
  "cost": 4,
  "i": 64,
  "slug": "Quake",
  "weapon": "quake",
  "range": 3,
  "tank": false
 },
 {
  "name": "Cavaleiro da Lua",
  "teams": [
   13,
   22
  ],
  "skill": "Fases de Khonshu",
  "effect": "Alterna entre lançar crescentes em vários alvos e saltar sobre o inimigo mais ferido. O ícone da lua mostra a próxima fase.",
  "cost": 4,
  "i": 65,
  "slug": "MoonKnight",
  "weapon": "blade",
  "range": 3,
  "tank": false
 },
 {
  "name": "Irmão Vodu",
  "teams": [
   14,
   13
  ],
  "skill": "Espírito de Daniel",
  "effect": "Vincula seu irmão espiritual a um inimigo. Parte do próximo dano que esse inimigo causar retorna a ele como dano mágico.",
  "cost": 4,
  "i": 66,
  "slug": "BrotherVoodoo",
  "weapon": "psi",
  "range": 3,
  "tank": false
 },
 {
  "name": "Mercúrio",
  "teams": [
   18,
   33
  ],
  "skill": "Circuito supersônico",
  "effect": "Percorre a borda da formação inimiga e atinge uma vez cada oponente por quem passar.",
  "cost": 4,
  "i": 67,
  "slug": "Speed",
  "weapon": "phase",
  "range": 1,
  "tank": false
 },
 {
  "name": "Hulkling",
  "teams": [
   18,
   29
  ],
  "skill": "Escudo imperial",
  "effect": "Intercepta golpes destinados ao aliado mais próximo. Ao terminar a proteção, usa a espada para devolver parte do dano absorvido.",
  "cost": 4,
  "i": 68,
  "slug": "Hulkling",
  "weapon": "blade",
  "range": 1,
  "tank": true
 },
 {
  "name": "Mulher-Hulk",
  "teams": [
   20,
   3
  ],
  "skill": "Objeção!",
  "effect": "Agarra o inimigo adjacente e o arremessa contra a concentração inimiga mais próxima. O impacto causa dano físico em área.",
  "cost": 4,
  "i": 69,
  "slug": "SheHulk",
  "weapon": "quake",
  "range": 1,
  "tank": true
 },
 {
  "name": "Thena",
  "teams": [
   12,
   29
  ],
  "skill": "Arsenal cósmico",
  "effect": "Alterna lança, escudo e espada. A lança perfura uma linha, o escudo protege Thena e a espada corta os inimigos adjacentes.",
  "cost": 4,
  "i": 70,
  "slug": "Thena",
  "weapon": "blade",
  "range": 1,
  "tank": false
 },
 {
  "name": "Makkari",
  "teams": [
   12,
   33
  ],
  "skill": "Volta ao mundo",
  "effect": "Cruza a arena até o adversário mais distante e retorna à casa inicial. A ida causa dano físico e a volta desacelera os atingidos.",
  "cost": 4,
  "i": 71,
  "slug": "Makkari",
  "weapon": "phase",
  "range": 1,
  "tank": false
 },
 {
  "name": "Irani Rael",
  "teams": [
   15,
   28
  ],
  "skill": "Comando da Centuriã",
  "effect": "Designa um alvo prioritário e concede velocidade de ataque aos aliados que já estiverem mirando nele.",
  "cost": 4,
  "i": 72,
  "slug": "IraniRael",
  "weapon": "blaster",
  "range": 3,
  "tank": false
 },
 {
  "name": "América Chávez",
  "teams": [
   18,
   25
  ],
  "skill": "Portal estelar",
  "effect": "Abre uma estrela atrás do alvo e o soca através dela. O inimigo reaparece em uma casa livre próxima à linha de frente de América.",
  "cost": 4,
  "i": 73,
  "slug": "AmericaChavez",
  "weapon": "phase",
  "range": 1,
  "tank": false
 },
 {
  "name": "Shang-Chi",
  "teams": [
   19,
   31
  ],
  "skill": "Cinco golpes",
  "effect": "Executa uma sequência física contra um alvo. Se os quatro primeiros golpes acertarem, o quinto atordoa e causa dano adicional.",
  "cost": 4,
  "i": 74,
  "slug": "ShangChi",
  "weapon": "chi",
  "range": 1,
  "tank": false
 },
 {
  "name": "Coração de Ferro",
  "teams": [
   17,
   28
  ],
  "skill": "Salva inteligente",
  "effect": "Distribui mísseis entre os inimigos vivos. Contra um único alvo, concentra nele todos os projéteis.",
  "cost": 4,
  "i": 75,
  "slug": "Ironheart",
  "weapon": "shell",
  "range": 3,
  "tank": false
 },
 {
  "name": "Hulk",
  "teams": [
   0,
   4
  ],
  "skill": "HULK ESMAGA!",
  "effect": "Força Gama: cada ataque básico recebido concede +15% de dano para o próximo salto, até 10 cargas. Hulk consome as cargas e causa dano físico que ignora a Armadura a até 2 casas de si.",
  "cost": 5
 },
 {
  "name": "Thor",
  "teams": [
   0,
   7,
   29
  ],
  "skill": "Trovão de Asgard",
  "effect": "Uma tempestade atinge os inimigos ao redor do alvo.",
  "cost": 5
 },
 {
  "name": "Feiticeira Escarlate",
  "teams": [
   0,
   14
  ],
  "skill": "Magia do caos",
  "effect": "Por 5 s, aliados nas casas adjacentes causam 15% mais dano com ataques básicos. O bônus não acumula.",
  "cost": 5
 },
 {
  "name": "Nick Fury",
  "teams": [
   0,
   5
  ],
  "skill": "Fogo coordenado",
  "effect": "Por 5 s, aliados nas casas adjacentes causam 15% mais dano com ataques básicos. O bônus não acumula.",
  "cost": 4
 },
 {
  "name": "Doutor Estranho",
  "teams": [
   14,
   21
  ],
  "skill": "Olho de Agamotto",
  "effect": "Registra a Vida e a posição de um aliado. Alguns segundos depois, se ele ainda estiver vivo, devolve a Vida perdida nesse intervalo e o leva de volta à casa registrada, se ela estiver livre.",
  "cost": 5,
  "i": 76,
  "slug": "DoctorStrange",
  "weapon": "bubble",
  "range": 3,
  "tank": false
 },
 {
  "name": "Namor",
  "teams": [
   16,
   21,
   24
  ],
  "skill": "Imperius Rex!",
  "effect": "Mergulha junto à maior concentração inimiga. O tridente causa 240% de AD no centro. Duas ondas atingem inimigos a uma e duas casas por 155% e 95% de AD. Cada inimigo só pode ser atingido uma vez.",
  "cost": 5,
  "i": 77,
  "slug": "Namor",
  "weapon": "quake",
  "range": 1,
  "tank": false
 },
 {
  "name": "Odin",
  "teams": [
   7,
   29
  ],
  "skill": "Decreto do Pai de Todos",
  "effect": "Marca um aliado com Gungnir. Nas próximas vezes que esse aliado conjurar, uma lança de luz também atingirá o alvo dele.",
  "cost": 5,
  "i": 78,
  "slug": "Odin",
  "weapon": "optic",
  "range": 3,
  "tank": false
 },
 {
  "name": "Bill Raio Beta",
  "teams": [
   7,
   26
  ],
  "skill": "Rompe-Tormentas",
  "effect": "Arremessa o martelo até um inimigo distante. Na volta, o martelo concede escudo aos aliados que atravessar.",
  "cost": 5,
  "i": 79,
  "slug": "BetaRayBill",
  "weapon": "hammer",
  "range": 1,
  "tank": true
 },
 {
  "name": "Nova — Richard Rider",
  "teams": [
   15,
   2
  ],
  "skill": "Transferência da Força Nova",
  "effect": "Investe contra a retaguarda e descarrega energia acumulada. Se for eliminado depois, transfere parte do próprio poder ao aliado vivo mais próximo.",
  "cost": 5,
  "i": 80,
  "slug": "Nova",
  "weapon": "repulsor",
  "range": 3,
  "tank": false
 },
 {
  "name": "Raio Negro",
  "teams": [
   11,
   21,
   29
  ],
  "skill": "Um sussurro",
  "effect": "Carrega por um instante e libera uma onda sônica larga. O primeiro inimigo atingido recebe o impacto principal e os demais na trajetória sofrem dano mágico.",
  "cost": 5,
  "i": 81,
  "slug": "BlackBolt",
  "weapon": "repulsor",
  "range": 3,
  "tank": false
 },
 {
  "name": "Ikaris",
  "teams": [
   12,
   34
  ],
  "skill": "Ascensão solar",
  "effect": "Levanta voo e varre uma fileira com os olhos. Se eliminar o alvo central, continua o feixe até a fileira seguinte.",
  "cost": 5,
  "i": 82,
  "slug": "Ikaris",
  "weapon": "optic",
  "range": 3,
  "tank": false
 },
 {
  "name": "Gilgamesh",
  "teams": [
   12,
   30
  ],
  "skill": "Punho do Esquecido",
  "effect": "Condensa energia na mão e golpeia o chão. Inimigos adjacentes sofrem dano físico; o alvo principal também perde parte da proteção de escudo.",
  "cost": 5,
  "i": 83,
  "slug": "Gilgamesh",
  "weapon": "quake",
  "range": 1,
  "tank": true
 },
 {
  "name": "Motoqueiro Fantasma — Johnny Blaze",
  "teams": [
   13,
   3
  ],
  "skill": "Olhar de Penitência",
  "effect": "Prende com a corrente o inimigo que mais causou dano no combate e o queima. O dano mágico aumenta conforme o dano que esse alvo já causou.",
  "cost": 5,
  "i": 84,
  "slug": "GhostRider",
  "weapon": "flame",
  "range": 1,
  "tank": false
 },
 {
  "name": "Wiccano",
  "teams": [
   18,
   14
  ],
  "skill": "Reescrever a realidade",
  "effect": "Escolhe a casa inimiga com mais adversários por perto. Após a primeira explosão mágica, a mesma casa explode novamente com dano reduzido.",
  "cost": 5,
  "i": 85,
  "slug": "Wiccan",
  "weapon": "hex",
  "range": 3,
  "tank": false
 },
 {
  "name": "Capitã Marvel — Carol Danvers",
  "teams": [
   25,
   20
  ],
  "skill": "Binária",
  "effect": "Na primeira conjuração, assume a forma Binária. Nas seguintes, atravessa a formação e libera uma explosão de fótons ao chegar ao destino.",
  "cost": 5,
  "i": 86,
  "slug": "CaptainMarvel",
  "weapon": "repulsor",
  "range": 3,
  "tank": false
 },
 {
  "name": "Spectrum — Monica Rambeau",
  "teams": [
   20,
   25
  ],
  "skill": "Espectro eletromagnético",
  "effect": "Vira luz e atravessa o tabuleiro. Causa dano mágico aos inimigos e concede velocidade de ataque aos aliados que cruzar.",
  "cost": 5,
  "i": 87,
  "slug": "Spectrum",
  "weapon": "lightning",
  "range": 3,
  "tank": false
 },
 {
  "name": "Blue Marvel",
  "teams": [
   25,
   26
  ],
  "skill": "Reator de antimatéria",
  "effect": "Absorve parte do dano recebido por aliados adjacentes durante alguns segundos. Ao terminar, dispara a energia acumulada em uma linha.",
  "cost": 5,
  "i": 88,
  "slug": "BlueMarvel",
  "weapon": "optic",
  "range": 1,
  "tank": true
 },
 {
  "name": "Hércules",
  "teams": [
   19,
   30
  ],
  "skill": "O décimo terceiro trabalho",
  "effect": "Desafia o inimigo com maior Vida atual e o golpeia repetidamente. Se vencê-lo antes do fim do desafio, Hércules recupera Vida.",
  "cost": 5,
  "i": 89,
  "slug": "Hercules",
  "weapon": "impact",
  "range": 1,
  "tank": false
 },
 {
  "name": "Mulher-Aranha — Jessica Drew",
  "teams": [
   8,
   20
  ],
  "skill": "Rajada bioelétrica",
  "effect": "Salta para uma casa livre no flanco do alvo e dispara um cone de veneno bioelétrico. Inimigos presos por Teia recebem uma segunda descarga.",
  "cost": 5,
  "i": 90,
  "slug": "SpiderWoman",
  "weapon": "spark",
  "range": 1,
  "tank": false
 },
 {
  "name": "Deadpool",
  "teams": [
   9,
   27
  ],
  "skill": "Plano B",
  "effect": "Alterna entre pistolas à distância e katanas em combate corpo a corpo. Na primeira vez que recebe dano fatal, cai por um instante e retorna com parte da Vida.",
  "cost": 5,
  "i": 91,
  "slug": "Deadpool",
  "weapon": "blade",
  "range": 3,
  "tank": false
 },
 {
  "name": "Magneto",
  "teams": [
   10,
   23
  ],
  "skill": "Colapso magnético",
  "effect": "Puxa os inimigos ao redor de uma casa para o centro e comprime metal sobre eles. O dano mágico aumenta com a quantidade de alvos reunidos.",
  "cost": 5,
  "i": 92,
  "slug": "Magneto",
  "weapon": "hex",
  "range": 3,
  "tank": false
 },
 {
  "name": "Professor X",
  "teams": [
   1,
   35
  ],
  "skill": "Confusão Mental",
  "effect": "Confunde por 3 s o inimigo vivo que mais causou dano nesta rodada. Ele alterna os ataques básicos entre 1, 2 ou 3 companheiros diferentes sorteados, conforme as estrelas de Xavier, respeitando seu alcance e sua velocidade de ataque.",
  "cost": 5,
  "i": 93,
  "slug": "ProfessorX",
  "weapon": "psi",
  "range": 3,
  "tank": false
 },
 {
  "name": "Surfista Prateado",
  "teams": [
   4,
   26
  ],
  "skill": "Poder Cósmico",
  "effect": "Atravessa a arena sobre a prancha. Na ida, causa dano mágico aos inimigos; na volta, cura os aliados no caminho.",
  "cost": 5,
  "i": 94,
  "slug": "SilverSurfer",
  "weapon": "blaster",
  "range": 3,
  "tank": false
 }
];
