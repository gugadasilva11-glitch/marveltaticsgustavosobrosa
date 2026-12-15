# Marvel tatics

## [Baixar a versão mais recente para Windows e Android](https://github.com/gugadasilva11-glitch/marveltaticsgustavosobrosa/releases/latest)

No Windows, baixe o ZIP da versão, extraia tudo e abra o executável. Para jogar sozinho, você também pode baixar apenas o EXE. No Android, escolha o APK.

A versão atual inclui os [94 retratos dos heróis](Galeria/HQ-94.png) e as [quatro fichas da Hydra](Galeria/Patrulhas%20da%20Hydra.png).

### Baixar o código do jogo

Clique em **Code → Download ZIP** e extraia a pasta inteira. Execute **Preparar jogo.cmd** uma vez no Windows. Ele reúne as partes do EXE e do APK e verifica os dois arquivos com SHA-256. Para jogar sozinho, basta o executável. Para criar uma sala, siga as instruções abaixo.

Se preferir usar o código-fonte, execute `python servidor/servidor.py` com Python 3 instalado na pasta do jogo.

Abra **Marvel tatics.exe** no Windows 64 bits. Ele inicia o servidor no computador e abre o jogo no navegador. O executável já contém o jogo e o servidor. Mantenha o terminal aberto enquanto joga.

## Onde encontrar os arquivos

- [Guias](Guias/) contém o [manual do jogador](Guias/Manual%20do%20jogador.pdf) e as listas de heróis.
- [Galeria](Galeria/) reúne os [94 retratos](Galeria/HQ-94.png), os movimentos, a [revisão de layout](Galeria/Revisao-de-layout.html) e as fontes das artes.
- [pacotes](pacotes/) guarda as partes dos instaladores. Depois de executar **Preparar jogo.cmd**, o APK fica nessa pasta e o executável fica na raiz.
- [Balanceamento](Balanceamento/) contém os simuladores e os resultados das ligas.
- **web**, **servidor** e **android** contêm o código do jogo.

## Como jogar com amigos

1. No computador do anfitrião, instale o cliente da Cloudflare com `winget install --id Cloudflare.cloudflared -e` e abra um novo terminal.
2. Abra **Jogar com amigos.cmd**. Copie o endereço HTTPS terminado em **trycloudflare.com** que aparecer no terminal. O Quick Tunnel dispensa conta e domínio. A URL funciona enquanto o jogo e o túnel estiverem abertos. Uma nova execução pode gerar outro endereço.
3. Cada pessoa abre o endereço em um navegador, ou o informa no APK em **Conectar ao servidor**. Em **Jogar online**, o anfitrião cria a sala e compartilha o código. Os convidados usam **Entrar**.
4. O anfitrião clica em **Iniciar partida** quando todos chegam. O servidor completa sete lugares com bots. Com você e dois amigos, entram quatro bots. A preparação não tem limite de tempo. Clique em **Batalha!** para iniciar o combate no solo ou confirmar a sua formação online. A rodada online começa quando todos os jogadores humanos ativos confirmarem. Quando há um número ímpar de sobreviventes, um agente enfrenta a cópia de outra formação. A cópia não tira Vida do dono ao perder. A última equipe sobrevivente vence.
5. Ctrl+C no terminal do túnel encerra o acesso público. Feche também a janela do servidor quando terminar. As salas ficam na memória por até uma hora. Recarregar a página durante a partida perde a sessão daquela aba. Após três minutos sem comunicação, um bot assume o lugar.

**Jogar** inicia a campanha solo com loja, progressão, três patrulhas da Hydra e seis bots. **Guias/Manual do jogador.pdf** contém o tutorial, o elenco e as receitas dos itens.

## Comandos manuais

Abra dois Prompts de Comando na pasta do jogo. No primeiro, execute:

~~~bat
"Marvel tatics.exe" --no-browser
~~~

No segundo, execute:

~~~bat
cloudflared tunnel --url http://127.0.0.1:4188
~~~

[Instruções oficiais do Quick Tunnel](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)

## Código e distribuição pelo GitHub

O cliente fica em **web/** e o servidor em **servidor/servidor.py** e **servidor/salas.py**. Para rodar a partir do código, use Python 3 e execute `python servidor/servidor.py`. O servidor utiliza a biblioteca padrão. 

Para reconstruir o executável no Windows, rode os comandos na pasta do projeto:

~~~bat
python -m pip install pyinstaller==6.22.3
python -m PyInstaller --onefile --name "Marvel tatics" --add-data "web;web" servidor/servidor.py
~~~

O executável fica em **dist/**. O GitHub Actions publica uma nova versão quando a branch **main** recebe alterações nas partes dos instaladores, no script de montagem, no manual ou no fluxo de publicação. O processo confere o SHA-256 dos instaladores e oferece o ZIP completo, o EXE, o APK e o PDF em [Releases](https://github.com/gugadasilva11-glitch/marveltaticsgustavosobrosa/releases/latest). Alterações apenas no código ficam disponíveis na branch até a próxima atualização dos pacotes.

Este projeto de fã utiliza personagens Marvel e arte de terceiros. O menu Heróis inclui os créditos existentes. Confira as permissões de redistribuição das imagens antes de publicar o pacote.

## Android

Instale **pacotes/Marvel tatics.apk** (Android 8 ou posterior). **Jogar** funciona offline. **Conectar ao servidor** recebe o endereço HTTPS fornecido pelo anfitrião. No menu do servidor, escolha **Jogar online**. Toque nos itens para recolher, arraste heróis para posicionar e mantenha o dedo sobre um herói para consultar a ficha. A arte e os comandos se adaptam à orientação do aparelho.
