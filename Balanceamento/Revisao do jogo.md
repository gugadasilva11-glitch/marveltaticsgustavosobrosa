# Marvel Tatics · Revisão de 18 de dezembro de 2026

## Partidas completas com sete jogadores

Joguei 20 partidas automatizadas no Edge, com 487 rodadas. O navegador executou a loja, o inventário e o combate do jogo em passos acelerados de 1/30 s. O agente de teste variou posições, reservas de ouro, compras de XP, itens e trocas de herói. Os seis adversários usaram a lógica do modo solo.

- Nas oito partidas iniciais, os bots 2 e 5 não apareciam entre os primeiros 14 duelos. O sorteio agora prioriza o adversário vivo que está há mais tempo sem enfrentar você. A Hydra não reinicia a fila.
- Nas 12 partidas seguintes, seis em tela de computador e seis com toque emulado, a rotação respeitou a prioridade em todas as 301 rodadas. O agente de teste venceu duas partidas e foi eliminado em dez. A estratégia de compra também variou, então o placar não mede o efeito isolado da correção.
- Conferi custos liberados na loja dos bots, casas ocupadas, capacidade do time, estoque, ouro e avanço de fase. As equipes de bots começaram sem acesso a heróis de custo 5.

### Evolução média por bot vivo nas 12 partidas após corrigir a rotação

| Rodada corrida | Nível do bot | Heróis com 2 ou 3 estrelas | Itens completos | Sinergias ativas | Partidas que chegaram à rodada |
|---:|---:|---:|---:|---:|---:|
| 4 | 3,0 | 0,3 | 1 | 1,9 | 12 |
| 13 | 5,9 | 1,5 | 4 | 4,4 | 12 |
| 21 | 7,0 | 4,1 | 7 | 5,8 | 11 |
| 27 | 7,7 | 5,9 | 8 | 6,8 | 5 |

O nível do jogador limita o avanço dos adversários. Os bots recebem itens de acordo com a rodada. As médias finais refletem os sobreviventes. No modo solo, os confrontos entre bots fora da tela usam uma estimativa de força.

### Ligas independentes

Em 32 ligas com sete agentes e sementes de 12600 a 12631, o simulador resolveu os combates entre equipes pelo motor do jogo, incluindo duelos contra cópias em rodadas ímpares de participantes. Foram 2.110 confrontos entre agentes, com um vencedor por liga, em 23 a 33 rodadas. Esse simulador usa estratégia de compras própria. Corrigi a chamada de interface que impedia a simulação e atualizei a renda, o limite de estrelas na loja e as novas ondas da Hydra. Para repetir, abra a pasta Balanceamento e execute o comando abaixo com Node.js.

`node simular-ligas.cjs --natural --seed 12600 --pairs 32 --workers 3 --out ligas.json`

## Animações, interação e áudio

- Ajustei o apoio dos pés, a rotação dos ombros, a passagem dos braços e o recorte de mãos e armas. Há movimentos próprios para braços livres e movimentos em conjunto para preservar armas nas duas mãos. Corrigi a saída do chão no voo e a desaceleração das garras no contato.
- No Edge, verifiquei os 94 heróis em caminhada, corrida, ataque e habilidade, nos dois sentidos, em três níveis e sete instantes. As 15.792 renderizações passaram na checagem de movimento, transformações e quadros vazios inesperados. A invisibilidade da Kitty no subsolo é intencional. Conferi visualmente amostras das poses. Essa checagem em cenas isoladas não mede a naturalidade de todos os quadros durante partidas.
- A origem de um disparo não herda a posição da mão do disparo seguinte. O tempo de impacto usa as casas do tabuleiro e independe da câmera. Os dois pontos de vista testados para a mesma flecha marcaram 0,596 s. Mouse e toque acompanham o corpo durante saltos, voos e esquivas.
- Ao silenciar ou ocultar o jogo, os efeitos em andamento são interrompidos. Testei o carregamento de 45 efeitos e o estado da reprodução simultânea de música, vozes e efeitos. O teste não avalia a qualidade auditiva de cada gravação.
- Testes em computador e toque emulado. Sem teste em Android físico nem sala pública com sete pessoas.

## Leitura do balanceamento

Em 3.160 confrontos controlados, os sinais de vantagem mais fortes foram de Hulk, Rocket, Spectrum e Demolidor. Namora, Sersi e Wong ficaram atrás. A tabela abaixo separa os confrontos de triagem dos de confirmação. Os ensaios de ajuste ficaram na simulação. Mantive os valores das habilidades e acrescentei uma dica de posicionamento para Odin. A auditoria de regras também passou nos 564 combates de regressão com os 94 heróis e 44 características.

## Força individual do elenco

Os 94 heróis disputaram todos os confrontos possíveis contra pares de mesmo preço e mesma função. As equipes tinham os mesmos aliados, estrelas e equipamentos. Somente o herói testado mudava. Ataques, energia, sinergias e habilidades usam o código do jogo. Cada confronto foi disputado duas vezes, com os lados invertidos.

Na triagem, foram 1.638 combates e três condições de jogo, em 3×3 com 1★ e sem sinergias coletivas, 4×4 com candidatos 2★ e sinergias naturais e 5×5 com candidatos 2★ e sinergias. Aliados fixos estavam em 1★. Outra amostra de 736 combates testou 17 extremos em quatro condições, com outras sementes, sem sinergias ou com sinergias, com ou sem um item igual por função. Outros 164 combates colocaram nove deles em 7×7, com formação espalhada e sementes pareadas. Os empates contam como meia vitória.

Cada linha tem um denominador que depende de quantos pares de mesmo preço e função existem. Os cenários compartilham os mesmos aliados e algumas equipes adversárias. Essas frequências descrevem confrontos controlados, e não a taxa de sucesso na loja, a colocação na liga ou uma estatística de jogadores. Os suportes aparecem entre os magos e os tanques, e só uma parte dos aliados e dos itens possíveis foi testada. O teste individual de força cobriu 1★ e 2★. A força das transformações de 3★, como Fênix, fica fora dessa comparação. Os grupos de baixo custo com apenas um ou dois pares têm pouca diversidade, mesmo com muitas repetições.

| Preço | Herói | Função | Triagem | Validação | Espalhado 7×7 |
|---:|---|---|---:|---:|---:|
| 1 | Drax | Brutamonte | 19/24 (79%) | — | — |
| 1 | Gavião Arqueiro | Atirador | 3/6 (50%) | — | — |
| 1 | Gwen-Aranha | Lutador | 21/30 (70%) | — | — |
| 1 | Harpia | Lutador | 17/30 (57%) | — | — |
| 1 | Jessica Jones | Lutador | 15/30 (50%) | — | — |
| 1 | Karnak | Lutador | 2/30 (7%) | 8/40 (20%) | — |
| 1 | Kitty Pryde | Lutador | 17/30 (57%) | — | — |
| 1 | Luke Cage | Brutamonte | 13/24 (54%) | — | — |
| 1 | Mantis | Mago | 2/6 (33%) | — | — |
| 1 | Míssil | Brutamonte | 14/24 (58%) | — | — |
| 1 | Misty Knight | Atirador | 3/6 (50%) | — | — |
| 1 | Nova — Sam Alexander | Mago | 4/6 (67%) | — | — |
| 1 | Okoye | Lutador | 18/30 (60%) | — | — |
| 1 | Patriota | Brutamonte | 10/24 (42%) | — | — |
| 1 | Volstagg | Brutamonte | 4/24 (17%) | — | — |
| 2 | Ciclope | Mago | 11/12 (92%) | — | — |
| 2 | Colleen Wing | Lutador | 25,5/48 (53%) | — | — |
| 2 | Cristal | Mago | 7/12 (58%) | — | — |
| 2 | Demolidor | Lutador | 40/48 (83%) | 57/64 (89%) | — |
| 2 | Elsa Bloodstone | Atirador | 7/18 (39%) | — | — |
| 2 | Fera | Lutador | 34/48 (71%) | — | — |
| 2 | Groot | Brutamonte | 5/6 (83%) | — | — |
| 2 | Kate Bishop | Atirador | 7/18 (39%) | — | — |
| 2 | Lady Sif | Brutamonte | 1/6 (17%) | — | — |
| 2 | Mancha Solar | Lutador | 10/48 (21%) | — | — |
| 2 | Miles Morales | Lutador | 21/48 (44%) | — | — |
| 2 | Nakia | Lutador | 21,5/48 (45%) | — | — |
| 2 | Namorita | Lutador | 18/48 (38%) | — | — |
| 2 | Punho de Ferro | Lutador | 21/48 (44%) | — | — |
| 2 | Rocket | Atirador | 15/18 (83%) | 23/24 (96%) | — |
| 2 | Senhor das Estrelas | Atirador | 7/18 (39%) | — | — |
| 2 | Viúva Negra | Lutador | 25/48 (52%) | — | — |
| 2 | Wong | Mago | 0/12 (0%) | 0/16 (0%) | 1/8 (13%) |
| 3 | Blade | Lutador | 16/54 (30%) | — | — |
| 3 | Capitão América | Lutador | 40/54 (74%) | — | — |
| 3 | Colossus | Brutamonte | 9/12 (75%) | — | — |
| 3 | Gamora | Lutador | 42/54 (78%) | — | — |
| 3 | Magia | Lutador | 15/54 (28%) | — | — |
| 3 | Ms. Marvel | Brutamonte | 9/12 (75%) | — | — |
| 3 | Namora | Brutamonte | 0/12 (0%) | 0/16 (0%) | 0/8 (0%) |
| 3 | Noturno | Lutador | 32/54 (59%) | — | — |
| 3 | Pantera Negra | Lutador | 29/54 (54%) | — | — |
| 3 | Senhor Fantástico | Lutador | 13/54 (24%) | — | — |
| 3 | Sersi | Mago | 0/12 (0%) | 0/16 (0%) | 0/8 (0%) |
| 3 | Shuri | Mago | 9/12 (75%) | — | — |
| 3 | Tocha Humana | Mago | 9/12 (75%) | — | — |
| 3 | Valquíria | Lutador | 13/54 (24%) | — | — |
| 3 | Vampira | Lutador | 24/54 (44%) | — | — |
| 3 | Wolverine | Lutador | 46/54 (85%) | 55/72 (76%) | — |
| 4 | América Chávez | Lutador | 4/42 (10%) | 5,5/56 (10%) | — |
| 4 | Cable | Atirador | 22/30 (73%) | — | — |
| 4 | Cavaleiro da Lua | Lutador | 28/42 (67%) | — | — |
| 4 | Coisa | Brutamonte | 10/12 (83%) | — | — |
| 4 | Coração de Ferro | Atirador | 20/30 (67%) | — | — |
| 4 | Dominó | Atirador | 5/30 (17%) | — | — |
| 4 | Homem de Ferro | Mago | 20/24 (83%) | — | — |
| 4 | Homem-Aranha — Peter Parker | Lutador | 36/42 (86%) | 42/56 (75%) | — |
| 4 | Hulkling | Brutamonte | 2/12 (17%) | — | — |
| 4 | Irani Rael | Mago | 6/24 (25%) | — | — |
| 4 | Irmão Vodu | Mago | 2/24 (8%) | 1/32 (3%) | 1/16 (6%) |
| 4 | Makkari | Lutador | 19/42 (45%) | — | — |
| 4 | Medusa | Atirador | 17/30 (57%) | — | — |
| 4 | Mercúrio | Lutador | 28/42 (67%) | — | — |
| 4 | Mulher Invisível | Mago | 18/24 (75%) | — | — |
| 4 | Mulher-Hulk | Brutamonte | 6/12 (50%) | — | — |
| 4 | Nick Fury | Atirador | 1/30 (3%) | 4/40 (10%) | 0/20 (0%) |
| 4 | Shang-Chi | Lutador | 16/42 (38%) | — | — |
| 4 | Tempestade | Mago | 14/24 (58%) | — | — |
| 4 | Thena | Lutador | 16/42 (38%) | — | — |
| 4 | Tremor — Daisy Johnson | Atirador | 25/30 (83%) | 26/40 (65%) | — |
| 4 | X-23 | Lutador | 21/42 (50%) | — | — |
| 5 | Bill Raio Beta | Brutamonte | 9/18 (50%) | — | — |
| 5 | Blue Marvel | Brutamonte | 9/18 (50%) | — | — |
| 5 | Capitã Marvel — Carol Danvers | Mago | 33/66 (50%) | — | — |
| 5 | Deadpool | Lutador | 26/36 (72%) | — | — |
| 5 | Doutor Estranho | Mago | 7/66 (11%) | 9/88 (10%) | 6/44 (14%) |
| 5 | Feiticeira Escarlate | Mago | 11/66 (17%) | — | — |
| 5 | Gilgamesh | Lutador | 11/36 (31%) | — | — |
| 5 | Hércules | Lutador | 17,5/36 (49%) | — | — |
| 5 | Hulk | Brutamonte | 18/18 (100%) | 23/24 (96%) | 12/12 (100%) |
| 5 | Ikaris | Mago | 33,5/66 (51%) | — | — |
| 5 | Jean Grey | Mago | 19/66 (29%) | — | — |
| 5 | Magneto | Mago | 33/66 (50%) | — | — |
| 5 | Motoqueiro Fantasma — Johnny Blaze | Lutador | 13/36 (36%) | — | — |
| 5 | Mulher-Aranha — Jessica Drew | Lutador | 19/36 (53%) | — | — |
| 5 | Namor | Lutador | 26,5/36 (74%) | — | — |
| 5 | Nova — Richard Rider | Mago | 35/66 (53%) | — | — |
| 5 | Odin | Brutamonte | 0/18 (0%) | 1/24 (4%) | 0/12 (0%) |
| 5 | Professor X | Mago | 7/66 (11%) | — | — |
| 5 | Raio Negro | Mago | 54/66 (82%) | — | — |
| 5 | Spectrum — Monica Rambeau | Mago | 60/66 (91%) | 81/88 (92%) | 40/44 (91%) |
| 5 | Surfista Prateado | Mago | 46,5/66 (70%) | — | — |
| 5 | Thor | Lutador | 13/36 (36%) | — | — |
| 5 | Wiccano | Mago | 57/66 (86%) | 69,5/88 (79%) | — |

## Ajustes experimentais

A margem considera a diferença de Vida restante das equipes, dividida pela média da Vida máxima total dos dois lados ao terminar o combate. Ela distingue vitórias apertadas de vitórias folgadas. Teste feito em memória na mesma composição e nas mesmas sementes.

| Herói | Mudança experimental | Vitórias, padrão | Margem, padrão | Vitórias, 7×7 | Margem, 7×7 |
|---|---|---:|---:|---:|---:|
| Hulk | Bônus de dano por carga gama de 15% para 12% | 23 → 23 / 24 | 36,9% → 33,6% | 12 → 12 / 12 | 29,1% → 29,0% |
| Odin | Uma das três lanças no momento da conjuração, duas reservadas ao aliado | 1 → 0 / 24 | -36,9% → -35,7% | 0 → 0 / 12 | -29,5% → -29,6% |
| Namora | Escudo pessoal de 6,5% da Vida máxima ao iniciar o vínculo | 0 → 3 / 16 | -33,5% → -23,2% | 0 → 0 / 8 | -31,0% → -28,1% |
| Wong | Escudo de 40% do PH junto ao selo | 0 → 0 / 16 | -23,7% → -18,8% | 1 → 1 / 8 | -23,9% → -20,2% |
| Sersi | Impacto inicial de 35% do dano normal da habilidade | 0 → 1 / 16 | -24,5% → -17,1% | 0 → 0 / 8 | -18,4% → -15,0% |
| Spectrum — Monica Rambeau | Travessia com 85% do dano atual e +0,24 de velocidade de ataque por quatro segundos | 81 → 75 / 88 | 23,0% → 19,3% | 40 → 38 / 44 | 22,0% → 16,4% |

**Spectrum** ficou acima dos outros magos de custo 5 em todas as condições, incluindo 7×7. O pequeno corte na travessia e na velocidade reduziu a margem de vitória em ambas as validações e preservou o papel da personagem. É o ajuste com melhor sustentação neste teste.

**Namora** perde Vida para proteger o alvo mais ferido. O escudo pessoal no início do vínculo melhora o resultado nas duas escalas, preserva a proteção do aliado e ainda deixa margem ampla para enfrentá-la. Como o custo 3 só tem três brutamontes, o resultado vale diretamente contra Colossus e Ms. Marvel.

**Hulk e Odin** ocuparam extremos opostos entre os tanques de custo 5. Os dois ajustes foram aplicados em conjunto no ensaio deste grupo. Eles alteraram pouco o resultado, e o ensaio não separa os efeitos no confronto direto. **Nick Fury, Irmão Vodu, Wong e Sersi** ficaram atrás dos pares classificados pelo jogo. A contribuição deles depende de posicionamento, aliados e do evento que ativa cada habilidade. Antes de ajustar coeficientes individuais, é preciso comparar formações que aproveitem seus efeitos e verificar se os efeitos se realizam na frequência descrita. **Demolidor e Wolverine** tiveram vantagem em todos os cenários de validação padrão. O impacto na liga completa e a disponibilidade efetiva na loja devem ser considerados antes de mudanças nos dois.

Os arquivos JSON preservam cada luta. Para reproduzir, execute o script forca.cjs com os modos triagem, confirmar e amplo. As listas de identificadores usadas estão no início deste gerador de relatório. A variável de ambiente BAL_PATCH=1 habilita os seis ajustes candidatos. Os modos ajustar e amploajustar gravam as simulações alternativas separadamente.

## Formações montadas para os suportes

160 duelos adicionais, com cinco sementes e lados invertidos para cada par. Nick Fury começou cercado por três atiradores com um carregador equipado. Odin tinha um Ciclope com Coroa e Reator como aliado mais próximo. Wong acompanhou aliados de magia contra uma formação igualmente carregada de magia. Sersi recebeu uma linha de atiradores para ativar os cristais. O Vodu acompanhou Gamora equipada, Spectrum e Nova.

- Nick Fury obteve 6,5/50 (13%) e margem de -11,3%.
- Odin obteve 12/30 (40%) e margem de -9,4%.
- Wong obteve 3/20 (15%) e margem de -14,6%.
- Sersi obteve 4/20 (20%) e margem de -19,5%.
- Irmão Vodu obteve 5,5/40 (14%) e margem de -13,6%.

A composição elevou Odin de 0/12 nos tabuleiros 7×7 espalhados a 12/30 no grupo de cinco sementes com um conjurador forte ao seu lado. Os dados favorecem oferecer orientação de posicionamento para ele antes de redefinir sua habilidade. Aumentar o bônus dos aliados de Nick Fury de 15% a 25% gerou só 6,5 → 7/50 vitórias na formação de atiradores e manteve os 4/40 no teste padrão. O Vodu refletindo 70% do dano do alvo mais 35% do PH do Vodu, contra 50% do dano antes, subiu de 5,5 → 9/40 nas formações dedicadas. Nos testes padrão e 7×7, a mudança acrescentou uma vitória em cada. O desempenho continua baixo. Não há base para publicar novos valores finais para Nick Fury ou Vodu somente com essas mudanças.
