# Marvel Tatics · Usabilidade no celular
**16 de dezembro de 2026 · Android 1.1.9 (7) · Web e Windows**

## O que mudou para quem joga

- **Toque curto** compra uma oferta. Segure por 420 ms para ler a ficha sem gastar. Na reserva ou no campo, toque no herói e depois no destino para mudar a formação.
- **Arraste** a unidade para mudar de casa ou trocar de posição. Para vender, solte sobre as ofertas enquanto aparece o valor. Voltar para a origem ou soltar fora de um destino válido cancela o gesto.
- **Itens** podem ser selecionados por toque e aplicados com um segundo toque. Arraste sobre um aliado para conferir a receita antes de soltar. Segure o componente para consultar combinações.
- **Adversários** podem ser consultados ao tocar nos nomes na faixa de vida. Use as setas para passar de um para outro e “Meu campo” para voltar. A tela mostra formação, estrelas, características, habilidades e itens. Online, a fonte é a última formação pública recebida.
- **Planejamento** pode ser retomado após recarregar a mesma aba. O combate e a saída deliberada invalidam o ponto de retorno. Online, o servidor precisa confirmar a sessão, a rodada, a vaga, o estado de prontidão e a sequência da loja.

## Diagnóstico e mapa de decisões

| Prioridade e fluxo | Risco encontrado antes da revisão | Decisão implementada e benefício |
|---|---|---|
| P0 · Loja → formação | A posição podia impedir uma terceira cópia mesmo quando a evolução liberaria espaço. | Simular posições, estrelas e destino das cópias antes de debitar. Confere limite, casas válidas e posições exclusivas. Equipamento que não couber na fusão volta ao inventário. |
| P0 · Inventário → aliado | A aplicação começava ao encostar no destino. Mudar de ideia durante o gesto podia ser tarde demais. | Identificar o componente pelo número próprio, simular a receita e conferir o alvo ao soltar. A falha preserva o item. |
| P0 · Loja → rede | Após três falhas o cliente voltava um número de pedido. Uma resposta perdida podia deixar ofertas e saldo divergentes. | Um pedido em trânsito por vez, mesma identificação e conteúdo nas tentativas, fila limitada pelo saldo. Debitar só com resposta aceita. Ignorar respostas de salas antigas. |
| P1 · Entrada → ação | Arraste, toque prolongado e clique tinham caminhos concorrentes. O arraste de toque usava limiar fixo de 6 px. | Um gesto por vez, captura do ponteiro e tolerância de 8 a 13 px CSS no toque conforme a tela, 4 px para mouse. Cancelamento por perda de foco, toque concorrente, rotação, mudança de fase e Escape. |
| P1 · Venda e seleção | Arrastar sobre a loja podia causar ambiguidade de preço e destino. | Validar referência da unidade e posição de origem. Mostrar preço e somente vender quando a soltura for válida. Mantidos botão e atalho. |
| P1 · Continuidade | Recarregar iniciava outra preparação. | Salvar estado consistente na sessão da aba, inclusive inventário e componentes no chão. Revalidar o servidor antes de retomar online. |
| P2 · Consulta | A lista lateral concentrava informações em textos de mouse. No toque, consultar rivais era difícil. | Abrir o painel existente sem mover o time. Navegar pelos rivais e selecionar uma casa para inspecionar. O combate segue rodando. |
| P2 · Economia | Custos e consequências podiam exigir cálculo mental durante o planejamento. | Exibir na consulta da carteira a renda estimada, os juros após atualizar ou comprar XP, o valor da reserva e o saldo livre. Manter os preços e fórmulas. |
| P2 · Desempenho | Recriação da reserva, lista de jogadores, inventário, chances, carteira e linha de rodada sem mudanças. | Reutilizar as partes estáveis. Calcular estoque por grupo e limitar desenhos ociosos no celular. O relógio da simulação mantém o passo próprio. |

O desenho das telas principais foi preservado. O novo conteúdo de consulta ocupa a janela que já existia. Nenhum recurso escolhe a composição, compra heróis ou gasta ouro pelo jogador. A confirmação de formação conserva o comportamento anterior. Não foram criados sistemas de aprimoramentos, retirada livre de itens, venda automática ou busca automática.

## Validação dos 20 cenários

A coluna de risco registra o que a inspeção do código indicou. Nem todo risco foi reproduzido na versão anterior. Os valores são de uma execução após os ajustes em Edge com Playwright, em computador. O teste prepara estados controlados e combina comandos internos, eventos de ponteiro e acionamento de botões. A coluna de ações conta comandos ou gestos lógicos, sem contar configuração, quadros de movimento e verificações. O tempo é o total da sequência em milissegundos, incluindo as verificações locais. Não representa latência física nem o tempo até o próximo quadro. Nos cenários 14 e 19, a medição de ponta a ponta inclui rede local, esperas programadas e, no 19, recarga da página.

| Caso | Esperado | Risco anterior e gravidade | Proteção ou verificação | Ações | ms | Observado após o ajuste |
|---|---|---|---|---:|---:|---|
| 01 · Compras rápidas | 5 compras distintas | Comando duplicado · crítica | Validar oferta, casa e ouro | 5 | 45,4 | Passou. Saldo de 60 para 55, seis unidades com a inicial. |
| 02 · Atualizações | 10 trocas por 20 de ouro | Cobrança incorreta · crítica | Checar saldo a cada troca | 10 | 77,0 | Passou. De 55 para 35, cinco ofertas. |
| 03 · Comprar e atualizar | Manter a compra e recusar o botão antigo | Comprar outra oferta · crítica | Identidade da loja e do botão | 3 | 17,3 | Passou. Herói correto, 57 de ouro e nenhum efeito do clique repetido. |
| 04 · Vendas | 3 vendas sem perder itens | Venda ou crédito duplo · crítica | Soltura na loja e devolução de itens | 3 | 94,3 | Passou. 63 de ouro, dois itens devolvidos, uma unidade restante. |
| 05 · Trocas | 10 idas e voltas sem sobreposição | Troca dupla · alta | Verificar origem, destino e limite | 20 | 486,8 | Passou. Três unidades nas casas originais. Houve variação de tempo entre execuções. |
| 06 · Cancelamento | Cruzar a área de venda sem vender | Perda da peça · crítica | Cancelar ponteiro e ignorar a soltura posterior | 1 | 28,9 | Passou. Três unidades e 60 de ouro. |
| 07 · Equipar | Combinar, preencher e rejeitar excesso | Perder o quarto equipamento · crítica | Verificar a receita antes de consumir | 10 | 11,7 | Passou. Dois fragmentos formaram o item 44. Três equipamentos ativos e um na bolsa. |
| 08 · Reserva cheia | Evoluir sobre uma posição ocupada | Bloqueio ou perda de equipamento · crítica | Simular fusão e redistribuir excedente | 1 | 17,5 | Passou. Duas estrelas em campo, oito na reserva, um item devolvido e 59 de ouro. |
| 09 · Evolução em cadeia | Nove cópias equivalentes geram 3 estrelas | Parar no nível intermediário · alta | Processar em sequência até o limite | 1 | 9,6 | Passou. Uma unidade de três estrelas. |
| 10 · XP | Gastar os últimos 4 uma vez | Débito sem fundos · crítica | Conferir nível e saldo | 2 | 8,1 | Passou. Nível 3, zero XP excedente e zero ouro. |
| 11 · Adversários | Ver dois rivais e retornar | Perder seleção · média | Consulta separada da edição | 3 | 65,1 | Passou. A casa 28 continuou selecionada. |
| 12 · Nova fase | Não vender durante a mudança | Alterar a equipe já enviada · crítica | Invalidar o gesto no início do combate | 1 | 31,2 | Passou. Combate iniciado, duas peças e 60 de ouro. |
| 13 · Perda de foco | Ignorar a soltura após interrupção | Venda acidental · alta | Limpar ponteiro e prévia | 1 | 24,4 | Passou. Duas peças e 60 de ouro. |
| 14 · Rede lenta | Executar três atualizações ordenadas | Pedido perdido ou repetido · crítica | Fila e atraso injetado de 220 ms por resposta | 3 | 1.002 | Passou. Pedidos 2, 3 e 4 em ordem, saldo de 8 para 2. |
| 15 · Sem recursos | Recusar compra, XP e atualização | Saldo negativo · crítica | Bloqueios no comando e no controle | 3 | 0,2 | Passou. Zero ouro, nível 5 e oferta preservada. |
| 16 · Trocar composição | Substituir cinco heróis sem espera | Vender o time novo · alta | Comprar, trocar e vender em sequência | 15 | 76,7 | Passou. Cinco novos em campo, reserva vazia e 60 de ouro. Sequência sem pausas, sem cronômetro adicional. |
| 17 · Sessão prolongada | Completar partidas sem congelar | Degradação ou estado residual · alta | Avançar o motor em passos de 1/30 s e contar nós do documento | 39 rodadas | 720,4 | Passou. Três partidas concluídas em 13 rodadas cada. Últimas quatro com 673 a 689 nós. |
| 18 · Multitoque | Cancelar dois dedos e aceitar leve tremor | Arraste ou venda involuntária · alta | Bloquear toque simultâneo e testar variação de 3 × 2 px | 3 | 25,3 | Passou. Duas peças intactas, casa 28 selecionada. |
| 19 · Reconexão | Repetir pedido aceito sem pagar duas vezes | Descompasso do saldo · crítica | Descartar a primeira resposta após o servidor processá-la e recarregar | 2 | 1.066 | Passou. Pedido 5 enviado duas vezes, um débito de 2, saldo final zero. |
| 20 · Regressão | Manter elenco, patamares, economia e regras | Alterar estratégia · crítica | Conferir dados, funções e auditoria existente | 1 verificação agrupada | 0,2 | Passou na amostra. 94 heróis, 44 características, chances por nível somando 100% e ISO-8 a partir de 0,97. Tempo exclui a auditoria separada. |

## Auditoria complementar

- **Primeiro uso**. No navegador com toque simulado, a sequência começou no menu, passou por consulta de característica, ficha por toque longo, compra, reserva, receitas, equipamento, venda, arraste de oferta, atualização, trava e início de batalha. Foram testados 320 × 568, 360 × 640 e 390 × 844. Em 390 × 844, também foram testados a troca de adversário, o fechamento de ficha tocando fora dela sem comprar o card abaixo, a prévia de combinação, o cancelamento do arraste de item e a aplicação por arraste.
- **Uso competitivo**. As sequências 01 a 19 exercitam ações rápidas, interrupções e mudanças de estado. A consulta de adversários foi ajustada para preparar o conteúdo antes de abrir a janela e adiar a reposição da rolagem. Houve grande variação nos tempos de troca e de consulta entre execuções. Não há amostra suficiente para estabelecer um ganho percentual.
- **Pacote Android**. No navegador, os recursos extraídos do APK passaram pelo fluxo de gestos em 390 × 844 e por verificações geométricas em 390 × 844, 360 × 640, 320 × 568, 768 × 1024, 667 × 375, 844 × 390, 932 × 430, 1440 × 900 e 412 × 915. Foram conferidos centros dos controles e pares de regiões com risco de sobreposição. A assinatura foi validada e o certificado coincide com o da versão anterior. O ícone do Windows contém dez tamanhos.
- **Multijogador**. Dois navegadores e cinco bots em servidor local, até a rodada 8. A suíte antecipou conclusões de batalha para testar preparação, sincronização e novo sorteio de loja. O teste não reproduz uma partida inteira entre sete humanos pela internet.
- **Regras**. Onze grupos da auditoria existente passaram, com 564 combates simulados. Foram comparados os oito arquivos de dados, efeitos, habilidades e sprites com a distribuição anterior, as tabelas de XP, probabilidades e estoque e 14 funções de economia, combate, bots e equipamentos. Essa cobertura reduz o risco de regressão, mas não esgota todas as combinações.

## Avaliação por módulo

Parecer técnico qualitativo. **A** indica comportamento consistente nos fluxos examinados. **B** indica ressalva ou validação parcial. **C** indica limitação importante. **—** indica ausência de recurso específico para avaliar. Em carga cognitiva, A significa menor esforço estimado. As notas não são resultados de um estudo com jogadores.

| Módulo | Uso | Eficiência | Resposta | Precisão | Prevenção | Recuperação | Consistência | Fluidez | Acessibilidade | Carga |
|---|---|---|---|---|---|---|---|---|---|---|
| Menu, ajuda e saída | A | A | A | A | A | B | A | A | B | A |
| Toque e arraste | A | A | A | B | A | A | A | B | B | A |
| Campo e reserva | A | A | B | B | A | A | A | B | C | B |
| Compra e loja | A | A | A | A | A | B | A | A | B | A |
| Atualizações online | A | B | B | A | A | B | A | B | B | B |
| Carteira e renda | B | A | A | A | B | B | A | A | B | B |
| XP e nível | A | A | A | A | A | B | A | A | B | A |
| Venda | A | A | B | A | A | B | A | B | B | A |
| Evolução | A | A | A | A | A | B | A | A | B | A |
| Itens e receitas | B | A | A | B | A | B | A | B | B | B |
| Fichas e características | B | A | B | A | A | A | A | B | B | B |
| Consulta de rivais | A | A | B | A | A | A | A | B | B | B |
| Escolhas de aprimoramento independentes | — | — | — | — | — | — | — | — | — | — |
| Feedback e atalhos | A | A | A | A | B | B | A | B | B | A |
| Fases e combate | A | A | B | A | A | B | A | B | C | B |
| Sessão e rede | B | B | B | A | B | B | B | B | B | B |
| Renderização e integridade | B | B | B | A | A | B | A | B | B | B |

## Arquivos e reprodução

- `web/interaction.js` e `web/interaction.css` reúnem os gestos, os estados temporários, a consulta de adversários e a retomada do planejamento.
- `web/game.js`, `web/forge.js` e `web/mobile.js` coordenam loja, carteira, XP, formação, equipamento e eventos.
- `web/duelo.js` e `servidor/salas.py` controlam a sequência de pedidos e a validação de retorno à sala.
- `web/index.html` carrega os módulos. `android/AndroidManifest.xml` identifica o APK 1.1.9. O EXE, o APK e o ZIP local foram recompilados ou remontados.
- `Balanceamento/testar-usabilidade.cjs` contém os 20 cenários. Use um servidor local separado e Playwright com Chromium disponível. O teste altera estados de partidas de teste em abas próprias. Não aponte para salas em uso. Os comandos abaixo partem da raiz do projeto. Execute o primeiro em um terminal e os demais em outro.

```text
python servidor/servidor.py --port 42980 --no-browser
node Balanceamento/testar-usabilidade.cjs
node Balanceamento/verificar-balanceamento.cjs web
```

## Limites e próximos testes

1. A retomada usa a sessão da aba durante o planejamento. Não garante recuperação de combate, de uma aba fechada, de expiração da sala ou de encerramento do aplicativo pelo Android. A mesma sessão não deve ser usada simultaneamente em abas duplicadas.
2. A fila mantém a ordem das atualizações. Durante a resposta, a edição fica bloqueada para impedir gastos sobre ofertas antigas. Uma resposta definitiva de erro exige conferir a sessão. Não há desfazer venda ou desfazer equipamento confirmado.
3. As três partidas aceleradas com formação simples não medem consumo de bateria, memória de longo prazo, FPS nem atraso real de toque. Repetir com partidas longas e times cheios em aparelhos de diferentes capacidades, medindo percentis de latência e memória.
4. O tabuleiro é desenhado em canvas. Os botões rotulados e a alternativa de dois toques ajudam, mas não substituem navegação completa por leitor de tela. Testar com TalkBack, zoom, uso com uma mão e pessoas com restrições motoras. Não foi adicionada vibração.
5. Validar a reconexão em redes móveis reais, interrupções por chamadas e suspensão do WebView. Para recuperar partidas inteiras após encerrar o aplicativo, prever histórico autoritativo de transações no servidor. Nenhum serviço externo foi necessário para os testes de partida.

