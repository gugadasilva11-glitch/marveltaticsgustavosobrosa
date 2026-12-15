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
  "effect": "Acerta o inimigo mais distante, causando dano físico de 150% do AD. Se houver espaço, puxa o alvo uma casa.",
  "cost": 1
 },
 {
  "name": "Kitty Pryde",
  "teams": [
   1,
   23
  ],
  "skill": "Intangibilidade",
  "effect": "Mergulha no chão por 1 s e reaparece atrás do inimigo com menos Vida ou na casa livre mais próxima. O próximo ataque básico acerta com força dobrada, causando dano físico de 200% do AD.",
  "cost": 1
 },
 {
  "name": "Drax",
  "teams": [
   2,
   26
  ],
  "skill": "O Destruidor",
  "effect": "Ganha um escudo por 4 s e provoca os inimigos por 3 s.",
  "cost": 1
 },
 {
  "name": "Mantis",
  "teams": [
   2,
   31
  ],
  "skill": "Toque empático",
  "effect": "Cura o aliado com menor porcentagem de Vida em 70% do PH imediatamente e mais duas vezes, com 1 s de intervalo.",
  "cost": 1
 },
 {
  "name": "Jessica Jones",
  "teams": [
   4,
   19
  ],
  "skill": "Briga de bar",
  "effect": "Rouba até 120% do AD em escudo do alvo. Em seguida, golpeia o inimigo, causando dano físico de 175% do AD.",
  "cost": 1
 },
 {
  "name": "Luke Cage",
  "teams": [
   4,
   19
  ],
  "skill": "Pele impenetrável",
  "effect": "Ganha um escudo de 300% do AD por 4 s. Se o inimigo o destruir, Luke revida no próximo ataque básico que acertar, causando dano físico adicional de 100% do AD.",
  "cost": 1
 },
 {
  "name": "Harpia",
  "teams": [
   5,
   22
  ],
  "skill": "Bastões cruzados",
  "effect": "Golpeia duas vezes com os bastões, causando dano físico de 95% do AD por golpe. Se atingir dois inimigos, ganha 25% de velocidade de ataque por 4 s.",
  "cost": 1
 },
 {
  "name": "Okoye",
  "teams": [
   6,
   31
  ],
  "skill": "Impacto Dora Milaje",
  "effect": "Golpeia o inimigo de perto, causando dano físico e atordoando o alvo por 2 s.",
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
  "effect": "Dá uma barrigada, causando dano físico e empurrando o alvo uma casa. Volstagg ocupa a casa que ele deixou.",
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
  "effect": "Salta para o flanco do alvo, causando dano físico. Esquiva do próximo ataque básico.",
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
  "effect": "Ganha um escudo e investe contra o alvo, causando dano físico no impacto.",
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
  "effect": "Expõe uma fraqueza do alvo. O próximo ataque básico aliado contra ele ignora 55% da armadura.",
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
  "effect": "Ataca com o braço biônico, causando dano físico. Se estiver ao lado do alvo, dá um soco que o atordoa por 1 s.",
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
  "effect": "Protege a si e ao aliado atrás dele. Se perder o próprio escudo, contra-ataca o agressor, causando dano físico de 100% do AD.",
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
  "effect": "Lança um projétil, causando dano mágico ao alvo e 70% desse dano ao inimigo na casa logo atrás.",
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
  "effect": "Dispara uma descarga, causando dano mágico de 160% do PH e roubando até 14 de Energia do alvo.",
  "cost": 2
 },
 {
  "name": "Ciclope",
  "teams": [
   1,
   24
  ],
  "skill": "Rajada óptica",
  "effect": "Dispara uma rajada óptica que se abre em cone, causando dano mágico a todos os inimigos atingidos.",
  "cost": 2
 },
 {
  "name": "Fera",
  "teams": [
   21,
   28
  ],
  "skill": "Salto acrobático",
  "effect": "Salta para o outro lado do alvo, causando dano físico de 170% do AD. Ganha um escudo de 50% do AD por inimigo adjacente, até três.",
  "cost": 2
 },
 {
  "name": "Senhor das Estrelas",
  "teams": [
   2,
   28
  ],
  "skill": "Plano improvisado",
  "effect": "Dispara e marca o alvo por 3 s, causando dano físico e atraindo os ataques aliados.",
  "cost": 2
 },
 {
  "name": "Rocket",
  "teams": [
   2,
   32
  ],
  "skill": "Canhão de sucata",
  "effect": "Dispara o canhão, causando dano mágico ao alvo e aos inimigos adjacentes. Os tiros básicos causam dano físico e podem ser críticos.",
  "cost": 2
 },
 {
  "name": "Groot",
  "teams": [
   2,
   32
  ],
  "skill": "Muralha de espinhos",
  "effect": "Protege cada aliado adjacente com um escudo por até 4 s. Ao acabar, o escudo explode, causando dano mágico de 80% do PH de Groot aos inimigos a até 1 casa do aliado.",
  "cost": 2
 },
 {
  "name": "Demolidor",
  "teams": [
   4,
   19
  ],
  "skill": "Sentido de radar",
  "effect": "Avança até o inimigo com menos Vida e desfere um golpe, causando dano físico.",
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
  "effect": "Concentra a força no punho e golpeia o alvo, causando dano físico.",
  "cost": 2
 },
 {
  "name": "Nakia",
  "teams": [
   6,
   5
  ],
  "skill": "Lâminas circulares",
  "effect": "Lança um anel que volta à sua mão, causando dano físico aos inimigos no trajeto tanto na ida quanto na volta.",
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
  "effect": "Ganha um escudo e apara o próximo ataque básico. Revida com a espada, causando dano físico de 200% do AD ao agressor e 100% do AD a um inimigo adjacente.",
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
  "effect": "Camufla-se, flanqueia o alvo e evita o próximo ataque básico. Seu próximo acerto libera uma descarga, causando dano mágico de 150% do PH ao alvo e 75% do PH a até dois inimigos adjacentes.",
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
  "effect": "Carrega os três próximos socos com energia solar, causando dano mágico adicional de 50% do PH em cada um. O terceiro libera 100% do PH como dano mágico nos inimigos ao redor.",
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
  "effect": "Alterna entre fogo e gelo, causando dano mágico. O fogo explode em área e o gelo reduz a velocidade de ataque do alvo em 30% por 3 s.",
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
  "effect": "Corta o alvo e o inimigo atrás dele, causando dano físico. Se acertar o segundo, recupera 22 de Energia.",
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
  "effect": "Dispara uma flecha, causando dano físico e empurrando o alvo. Se ele colidir com outro inimigo, o segundo recebe metade do dano e os dois ficam atordoados por 1 s.",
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
  "effect": "Sela o aliado mais ferido. A próxima habilidade que o atingir causa 60% menos dano e concede 18 de Energia a Wong.",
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
  "effect": "Voa até o alvo e o golpeia, causando dano físico. O golpe é 50% mais forte se o alvo foi deslocado nos últimos 4 s.",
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
  "effect": "Dispara no inimigo com maior Vida máxima ao alcance, causando dano físico que aumenta com a Vida máxima dele.",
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
  "effect": "O escudo ricocheteia entre até três inimigos, causando dano físico a cada um.",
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
  "effect": "Libera a energia do traje, causando dano físico ao alvo e aos inimigos adjacentes.",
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
  "effect": "Ataca três vezes, causando dano físico e recuperando Vida igual à metade do dano causado.",
  "cost": 3
 },
 {
  "name": "Colossus",
  "teams": [
   23,
   24
  ],
  "skill": "Muralha de aço",
  "effect": "Ganha um escudo por 4 s e provoca os inimigos por 3 s.",
  "cost": 3
 },
 {
  "name": "Noturno",
  "teams": [
   1,
   23
  ],
  "skill": "Bamf!",
  "effect": "Golpeia o inimigo com menos Vida e se teletransporta até o segundo com menos Vida, causando dano mágico a cada alvo.",
  "cost": 3
 },
 {
  "name": "Gamora",
  "teams": [
   2,
   31
  ],
  "skill": "Golpe preciso",
  "effect": "Avança até o inimigo com menos Vida e o golpeia, causando dano físico.",
  "cost": 3
 },
 {
  "name": "Senhor Fantástico",
  "teams": [
   3,
   35
  ],
  "skill": "Braço elástico",
  "effect": "Puxa o inimigo mais distante para perto e o atinge, causando dano físico.",
  "cost": 3
 },
 {
  "name": "Tocha Humana",
  "teams": [
   3,
   34
  ],
  "skill": "Chama nova",
  "effect": "Detona uma bola de fogo, causando dano mágico ao alvo e aos inimigos adjacentes.",
  "cost": 3
 },
 {
  "name": "Vampira",
  "teams": [
   1,
   23
  ],
  "skill": "Toque de absorção",
  "effect": "Drena o alvo, causando dano mágico e recuperando Vida igual à metade do dano causado.",
  "cost": 3
 },
 {
  "name": "Shuri",
  "teams": [
   6,
   28
  ],
  "skill": "Contingência de vibranium",
  "effect": "Se um aliado tiver menos de 50% da Vida, protege o mais ferido com um escudo. Caso contrário, dispara as manoplas, causando dano mágico ao alvo.",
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
  "effect": "Cavalga por até três casas em linha reta, causando dano físico aos inimigos no caminho.",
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
  "effect": "Abre um portal e golpeia com a Espada da Alma, causando dano mágico. Contra alvos com escudo, o golpe é 60% mais forte.",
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
  "effect": "Corta o alvo duas vezes, causando dano físico. Se ele estiver sob maldição, confusão ou queimadura, Blade recupera metade do dano causado.",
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
  "effect": "Aumenta a Vida máxima por 4 s e estica os braços, causando dano físico a até três inimigos perto do alvo.",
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
  "effect": "Liga-se a um aliado por 3 s e recebe 35% do dano que ele sofreria.",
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
  "effect": "Cristaliza a armadura do inimigo. O próximo ataque básico estilhaça o cristal, causando dano mágico de 65% do PH e reduzindo a armadura em 20%.",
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
  "effect": "Dispara um feixe de luz pelo peito, causando dano mágico de 210% do PH a um inimigo.",
  "cost": 4
 },
 {
  "name": "Tempestade",
  "teams": [
   1,
   3
  ],
  "skill": "Furacão",
  "effect": "Forma um furacão sobre o alvo, causando dano mágico a ele e aos inimigos nas casas vizinhas.",
  "cost": 4
 },
 {
  "name": "Jean Grey",
  "teams": [
   1,
   24
  ],
  "skill": "Campo de Força",
  "effect": "Atinge um inimigo com um campo de força, causando dano mágico. Com 3 estrelas, vira Fênix, passa a lançar fogo com 15% mais dano e, enquanto viva, revive os três primeiros aliados que caírem com 50% da Vida.",
  "cost": 5
 },
 {
  "name": "Mulher Invisível",
  "teams": [
   3,
   20
  ],
  "skill": "Campo invisível",
  "effect": "Protege o aliado com a menor porcentagem de Vida com um escudo por 4 s.",
  "cost": 4
 },
 {
  "name": "Coisa",
  "teams": [
   3,
   22
  ],
  "skill": "Tá na hora do pau!",
  "effect": "Golpeia o chão, causando dano físico ao alvo e aos inimigos adjacentes e atordoando os atingidos por 1,4 s.",
  "cost": 4
 },
 {
  "name": "Homem-Aranha — Peter Parker",
  "teams": [
   8,
   3
  ],
  "skill": "Dupla teia",
  "effect": "Puxa dois inimigos um contra o outro. Se colidirem, prende os dois por 2 s, causando dano físico. Se só restar um inimigo, atinge apenas ele.",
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
  "effect": "Marca uma área. Após 0,85 s, o canhão orbital dispara, causando dano físico na casa marcada e nas vizinhas.",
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
  "effect": "Os três próximos disparos ricocheteiam, causando dano físico de 80% do AD a outro inimigo. Se o ricochete eliminar o alvo, segue até mais um inimigo.",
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
  "effect": "Salta sobre um inimigo isolado ou sobre o alvo atual, causando dano físico no golpe e em mais três pulsos de sangramento.",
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
  "effect": "Prende até dois inimigos com o cabelo por 2 s, causando dano físico em três pulsos.",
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
  "effect": "Envia um tremor, causando dano físico. A primeira linha atingida recebe mais dano e os inimigos mais distantes são empurrados.",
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
  "effect": "Alterna entre lançar crescentes em até três inimigos e saltar sobre o inimigo com menos Vida, causando dano físico nas duas fases.",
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
  "effect": "Vincula um espírito ao alvo. Quando o inimigo volta a ferir alguém, o espírito revida, causando dano mágico igual à metade do dano causado por ele.",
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
  "effect": "Corre entre os adversários com uma casa livre ao lado, causando dano físico uma vez a cada um.",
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
  "effect": "Intercepta parte dos golpes no aliado mais próximo por 3 s. Depois, contra-ataca com a espada, causando dano físico que aumenta com o dano absorvido.",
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
  "effect": "Arremessa o alvo contra um grupo de inimigos, causando dano físico em área no impacto.",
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
  "effect": "Alterna entre lança, escudo e espada. A lança perfura uma linha e a espada atinge os inimigos adjacentes, causando dano físico. O escudo protege Thena.",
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
  "effect": "Cruza a arena até o inimigo mais distante, causando dano físico no caminho. Ao voltar, reduz a velocidade de ataque dos atingidos em 30% por 3 s.",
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
  "effect": "Marca um alvo prioritário por 4 s e aumenta a velocidade de ataque dos aliados que já miram nele.",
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
  "effect": "Abre um portal e soca o alvo, causando dano físico e trazendo o inimigo para perto de América.",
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
  "effect": "Desfere cinco golpes, causando dano físico. Se os quatro primeiros acertarem, o quinto causa mais dano e atordoa por 1,3 s.",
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
  "effect": "Distribui cinco mísseis entre os inimigos vivos, causando dano físico a cada impacto. Se só restar um alvo, concentra todos nele.",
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
  "effect": "Salta e atinge os inimigos a até 2 casas, causando dano físico que ignora armadura. Cada ataque básico recebido aumenta o dano do próximo salto em 15%, até 10 cargas.",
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
  "effect": "Invoca raios sobre o alvo e as casas vizinhas, causando dano mágico em área.",
  "cost": 5
 },
 {
  "name": "Feiticeira Escarlate",
  "teams": [
   0,
   14
  ],
  "skill": "Magia do caos",
  "effect": "Detona uma esfera de energia, causando dano mágico ao alvo e aos inimigos adjacentes.",
  "cost": 5
 },
 {
  "name": "Nick Fury",
  "teams": [
   0,
   5
  ],
  "skill": "Fogo coordenado",
  "effect": "Por 5 s, os ataques básicos dos aliados adjacentes causam 15% mais dano físico. O bônus não acumula.",
  "cost": 4
 },
 {
  "name": "Doutor Estranho",
  "teams": [
   14,
   21
  ],
  "skill": "Olho de Agamotto",
  "effect": "Registra a Vida e a posição de um aliado. Após 2,5 s, se ele estiver vivo, restaura a Vida perdida e tenta levá-lo de volta à casa inicial.",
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
  "effect": "Mergulha no grupo inimigo, causando dano físico de 240% do AD no centro, 155% do AD a uma casa e 95% do AD a duas casas. Cada alvo só é atingido uma vez.",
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
  "effect": "Concede três cargas de Gungnir ao aliado mais próximo ou a si mesmo. Cada conjuração consome uma carga e invoca uma lança, causando dano mágico de 65% do PH de quem conjurou.",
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
  "effect": "Arremessa o martelo até o inimigo mais distante, causando dano físico. Na volta, o martelo protege os aliados no trajeto com um escudo.",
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
  "effect": "Investe contra a retaguarda, causando dano mágico em área. Se cair depois, transfere parte do poder mágico ao aliado vivo mais próximo.",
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
  "effect": "Carrega a voz e libera uma onda sônica, causando dano mágico no trajeto. O alvo principal recebe o impacto mais forte.",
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
  "effect": "Varre uma fileira com os olhos, causando dano mágico. Se eliminar o alvo central, estende o feixe à fileira seguinte.",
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
  "effect": "Rompe metade do escudo do alvo e golpeia o chão, causando dano físico em área.",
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
  "effect": "Prende o inimigo que mais causou dano na rodada e o queima, causando dano mágico em três pulsos. Quanto mais dano o alvo já causou, mais forte é a queimadura.",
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
  "effect": "Faz a casa com mais inimigos por perto explodir duas vezes, causando dano mágico em área. A segunda explosão tem 65% da força da primeira.",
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
  "effect": "Na primeira conjuração, assume a forma Binária, ganha escudo e aumenta o PH em 25%. Nas seguintes, atravessa a formação e explode ao chegar, causando dano mágico em área.",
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
  "effect": "Vira luz e atravessa a arena, causando dano mágico aos inimigos e acelerando os ataques dos aliados no caminho.",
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
  "effect": "Absorve parte do dano dos aliados adjacentes por 3 s. Depois, libera a energia acumulada, causando dano mágico em linha.",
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
  "effect": "Desafia o inimigo com mais Vida e o golpeia quatro vezes, causando dano físico. Se derrotá-lo, recupera Vida.",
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
  "effect": "Salta para o flanco do alvo e libera veneno bioelétrico, causando dano mágico em área. Inimigos imobilizados recebem uma segunda descarga.",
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
  "effect": "Alterna entre pistolas à distância e katanas de perto, causando dano físico em dois golpes por conjuração.",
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
  "effect": "Puxa os inimigos para o centro e comprime metal sobre eles, causando dano mágico que aumenta com o número de alvos reunidos.",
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
  "effect": "Confunde por 3 s o inimigo que mais causou dano na rodada. Ele ataca os próprios aliados, causando dano físico com seus ataques básicos. Alterna entre 1, 2 ou 3 alvos sorteados conforme as estrelas de Xavier.",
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
  "effect": "Atravessa a arena sobre a prancha, causando dano mágico aos inimigos na ida e curando os aliados na volta.",
  "cost": 5,
  "i": 94,
  "slug": "SilverSurfer",
  "weapon": "blaster",
  "range": 3,
  "tank": false
 }
];
