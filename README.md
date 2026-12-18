# EvellynGame · Minha casinha

Crie um personagem, decore a casa e explore a vila. No primeiro dia, abra o **Diário**, mude o visual, abrace o ursinho e pegue cinco estrelas em **Brincar**. Volte ao diário para receber 60 moedas e 25 XP.

![Criação de personagem na entrada da vila](docs/vila.jpg)

## Como jogar

- Use as setas, WASD ou toque no chão para andar. Clique em um objeto ou pressione **E** perto dele. Use **Esc** ou **Parar** para cancelar.
- No celular, use o botão no canto do cenário para alternar entre o cômodo inteiro e a câmera que acompanha o personagem.
- **Visual** abre o guarda-roupa de casa. A boutique no **Mapa** vende peças, acessórios e cores. **Decorar** permite posicionar móveis, mudar o papel de parede e desfazer alterações.
- Na cozinha, toque no fogão e adicione os ingredientes da receita. Compre mais no mercado. Toque nas barras de necessidades para abrir o perfil.
- Pelo **Mapa**, aceite pedidos na cafeteria, na floricultura ou no depósito. Na loja de pets, adote um slime e toque nele para fazer carinho.
- A música começa após a primeira interação. A nota musical liga ou pausa a trilha. Em **Menu → Opções**, ajuste música e efeitos separadamente. O relógio alterna os períodos do dia.

![Quarto com a personagem, os móveis e os controles do jogo](docs/quarto.jpg)

## Executar o jogo

O jogo usa HTML, CSS, SVG e JavaScript. Não há etapa de compilação para jogar. A partir da raiz do projeto, execute

```sh
python3 -m http.server 3000
```

Abra [localhost:3000](http://localhost:3000/). Para publicação, sirva a pasta em HTTPS, incluindo `game/`, `assets/`, `icons/`, `manifest.webmanifest` e `sw.js`.

O progresso fica no navegador, na chave `evellyn-demo-v1`. Use o mesmo navegador e endereço para continuar uma partida antiga. Uma prévia em outro domínio tem seu próprio progresso. As preferências de volume ficam em `evellyn-audio`. Depois que a instalação do cache terminar, o modo individual funciona sem conexão. As visitas entre jogadores usam PeerJS e requerem internet.

## Arte, animação e áudio

- `assets/manifest.json` cataloga 255 sprites e nove imagens de referência. As folhas originais continuam em `assets/references/`. Os PNGs soltos na raiz são cópias antigas. A versão atual lê os sprites organizados em `assets/`.
- `tools/sprites.cjs` reconstrói os PNGs das oito folhas. Os recortes de roupa mantêm os pontos de encaixe no corpo. Não mude a ordem dos itens nos catálogos, pois as partidas guardam os índices.
- `game/character.js` monta o personagem em camadas, com poses, articulações, roupas e expressões. `game/rooms.js` desenha os cenários. A ilustração da vila é nova. A fonte Nunito e sua licença estão em `assets/fonts/`.
- `game/play.js` contém a criação do personagem, a câmera, o diário e a chuva de estrelas. `game/sound.js` sintetiza três temas originais e efeitos com Web Audio.
- Ao publicar uma atualização, altere a versão em `sw.js` e em `index.html` para renovar o cache.

## Desenvolvimento

Instale as ferramentas apenas para regenerar sprites ou rodar os testes. Mantenha o servidor local aberto durante os testes.

```sh
npm install --no-save --package-lock=false pngjs@7 playwright
npx playwright install chromium
node tools/sprites.cjs
node tests/game.cjs
node tests/compat.cjs
```

Use `CHROMIUM_PATH` para escolher um Chromium já instalado. O teste de compatibilidade lê o commit `cf52437` do histórico Git para obter a versão 0.27 e simula a troca de mensagens de dois jogadores em contextos separados. Os testes usam dados temporários e não acessam as partidas do seu navegador.
