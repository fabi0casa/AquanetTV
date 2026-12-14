# Aquanet TV - Frutiger Aero IPTV Player

Aplicativo Android / Android TV construído com Expo, React Native e WebView. A interface recria o visual Frutiger Aero dos receptores de TV dos anos 2000, com tela de TV, banner OSD, guia EPG, mini guia, playlists, VOD, lembretes e controle remoto configurável.

Este projeto não possui mais áudio de interface, emojis, player de vídeos externos nem entrada de streams personalizados.

## Recursos

- Provedores IPTV: Xtream Codes, EzhomeTech, FastoCloud e listas M3U/M3U8 com EPG XMLTV opcional.
- Servidor Xtream falso incluso para testes completos (canais, logos, EPG futura, filmes e séries).
- Até 9999 canais, com numeração de 3 ou 4 dígitos e sintonia direta pelo teclado numérico.
- Guia EPG com janela de canais (virtualização), linha do tempo de 3 horas e detalhes do programa.
- Mini guia lateral com navegação rápida.
- Favoritos persistidos e playlists por categoria do provedor, além de "Todos os Canais" e "Favoritos".
- Catálogo VOD do provedor (filmes e séries) em tela independente, com player próprio e sem manter o canal ao vivo tocando ao fundo.
- Lembretes de programação com estrela no guia e popup interno no horário do programa.
- Filtro CRT desligado no primeiro uso, com estado salvo e reaplicado ao abrir o app.
- Configuração de controle remoto com teste de teclas, remapeamento por ação, restauração individual e detecção de conflitos.
- Navegação completa por controle remoto em login, guia, playlists, VOD, configurações e popup de lembrete.
- Interface em cinco idiomas (português do Brasil, inglês, espanhol, francês e alemão), com escolha no primeiro acesso e troca em Configurações > Idioma.
- Placeholder `icons/tv.png` para canais sem logo ou com logo quebrado.
- Otimizações para TV Box/Smart TV: canvas limitado a 10–24 FPS, ruído pré-gerado, guia com janela de 16 canais, EPG carregada em lote e sem animações/desfoques pesados.
- Persistência de conta, playlist ativa, último canal, volume, mudo, CRT, favoritos, lembretes e mapa do controle.
- Reprodução HLS com hls.js embutido no APK (funciona sem CDN).

## Controles

Fora do guia:

- Setas esquerda/direita: canal anterior/próximo (ou navegação no banner quando visível).
- Setas cima/baixo: navegação no banner; volume quando o banner está oculto.
- OK: confirma o canal exibido no banner ou abre/fecha o banner.
- INFO: abre/fecha o banner de informações.
- Vermelho: abre o catálogo de Filmes e Séries do provedor.
- Verde: liga/desliga o filtro CRT.
- Amarelo: adiciona/remove o canal atual dos favoritos.
- Azul: abre/fecha o Mini Guia.
- GUIDE/EPG: abre/fecha o guia completo.
- Play/Pause: pausa/retoma o VOD; fora do VOD alterna o banner.
- Teclas numéricas: sintonia direta (até 4 dígitos).
- Voltar: fecha o banner ou a janela atual.

Dentro do guia:

- Setas: navegação entre canais e programas.
- OK: sintoniza o canal selecionado.
- Vermelho: abre o catálogo VOD.
- Verde: agenda/remove lembrete do programa selecionado.
- Amarelo: abre o seletor de playlists.
- Azul, GUIDE ou Voltar: fecha o guia.

Dentro do VOD:

- Setas: navegação entre categorias e títulos.
- OK: abre o filme ou a série selecionada.
- Vermelho: alterna entre Filmes e Séries.
- Azul, Voltar: fecha o catálogo.

Dentro do player de VOD:

- OK ou Play/Pause: pausa/retoma o título.
- Esquerda/direita: retrocede/avança 10 segundos.
- Voltar, Azul ou o botão Catálogo: volta ao catálogo (o título para de tocar).
- Ao fechar o catálogo, o canal ao vivo anterior é sintonizado novamente.

## Provedores

### Xtream Codes

Informe servidor (host ou URL), usuário e senha. O aplicativo autentica, baixa categorias, canais ao vivo, filmes, séries e EPG curto por canal.

### EzhomeTech e FastoCloud

Informe servidor, usuário e senha/token conforme o provedor. O cliente tenta os endpoints JSON usuais dessas plataformas.

### Lista M3U

Informe a URL da lista e, opcionalmente, a URL do EPG XMLTV. As categorias da lista viram playlists no guia.

## Teste com servidor Xtream falso

O repositório inclui um servidor de teste local:

```bash
npm run mock
```

Credenciais: usuário `usuario`, senha `123`.

- API: `http://localhost:8099/player_api.php`
- Lista M3U: `http://localhost:8099/playlist.m3u`
- EPG XMLTV: `http://localhost:8099/epg.xml`

O servidor inclui 14 canais com logo, EPG de 24 horas com programas futuros para testar lembretes, 12 filmes, 6 séries com temporadas e episódios, e pôsteres gerados localmente. Ele escuta em `0.0.0.0` e imprime o IP da rede local — use esse endereço no TV Box/Smart TV (por exemplo, `http://192.168.0.10:8099`).

Os streams redirecionam para vídeos públicos de exemplo (HLS para canais e MP4 para VOD). É necessário internet apenas para a reprodução; a API, as logos, o EPG e os pôsteres são servidos localmente.

Teste automatizado do servidor falso:

```bash
npm run test:xtream
```

Para testar um provedor real:

```bash
XTREAM_URL=http://host:8080 XTREAM_USER=usuario XTREAM_PASS=senha npm run test:xtream
```

## Configuração do controle remoto

Abra Configurações > Controle Remoto.

- "Remapear": escolha uma ação e pressione a tecla desejada. Se a tecla já estiver em outra ação, o conflito é removido automaticamente.
- "Padrão" (em cada linha): restaura somente aquela ação.
- "Restaurar Padrão": limpa todo o mapa personalizado.

O mapa é salvo localmente e aplicado imediatamente. Escape/Voltar cancela o remapeamento.

Observação: teclas que o Android TV/WebView não entrega ao aplicativo (por exemplo, teclas exclusivas de fabricante) não podem ser capturadas sem uma ponte nativa específica. D-pad, OK, voltar e as teclas que chegam ao WebView funcionam normalmente.

## Idiomas

O aplicativo abre com a tela de escolha de idioma no primeiro acesso. Depois, o idioma pode ser trocado em Configurações > Idioma.

- Idiomas disponíveis: Português (Brasil), English, Español, Français e Deutsch.
- Os textos ficam em `web/locales/*.json` e são acessados por `window.AquanetI18n`.
- Conteúdo do provedor (nomes de canais, EPG e títulos de VOD) não é traduzido.
- O teclado virtual mostra acentos e letras extras conforme o idioma.

Para adicionar um idioma:

1. Crie `web/locales/<codigo>.json` com todas as chaves de `pt-br.json` (mesmos placeholders).
2. Registre o código em `scripts/build-locales.js` e em `LANGUAGES` de `web/i18n/index.js`.
3. Rode `npm run test:i18n` e `npm run bundle:web`.

## Persistência

As preferências ficam no `localStorage` da WebView, em chaves versionadas:

- `aquanet_settings_v1`
- `aquanet_favorites_v1`
- `aquanet_reminders_v1`
- `aquanet_remote_map_v1`
- `aquanet_iptv_provider_config`

## Como executar

```bash
npm install
npm run bundle:web
npm start
```

Para gerar o APK:

```bash
node scripts/preparar-android.js   # gera ./android via prebuild
npm run android
```

Também há atalhos de build em `scripts/`:

- `scripts/compilarAPK.bat`: APK de release em `dist/apk/AquanetTV.apk`. Se o Android SDK não estiver instalado, o mesmo `.bat` envia o build para o EAS (`compilarAPK.bat eas` força essa opção).
- `scripts/compilarLinux.bat`: app Electron para Linux em `dist/AquanetTV-linux-x64` e `dist/AquanetTV-linux-x64.tar.gz`.
- `scripts/compilarLG.bat`: pacote `.ipk` para LG webOS em `dist/LG`.
- `scripts/compilarWindows.bat`: executável Electron em `dist/AquanetTV-win32-x64`.

O `scripts/preparar-android.js` extrai a pasta `android` do template do Expo sem usar `fs.cpSync` (que falha em caminhos com acento no Windows) e roda o `expo prebuild`. O plugin `scripts/expo-plugin-pacote-android.js`, registrado em `app.json`, ajusta o pacote das classes Kotlin/Java ao `android.package` — o prebuild original derivava o pacote do nome do app (`com.aquanettv`), o que quebrava o build.

O `bundle:web` embute HTML, CSS, JavaScript, ícones e hls.js em `bundledHtml.js`, que é carregado pela WebView sem depender de arquivos externos.

## Estrutura

- `App.js`: host React Native/WebView, ponte HTTP nativa e tratamento do botão Voltar.
- `index.js`: ponto de entrada do Expo.
- `assets/`: ícones e splash do app Expo, além do `icon.ico` usado no build do Windows.
- `web/`: interface (HTML, CSS e JavaScript) embutida na WebView.
  - `web/index.html`: estrutura da interface e ordem de carregamento dos módulos.
  - `web/styles/aquanet/`: tema padrão (tokens, TV, banner, guia, VOD, modais e configurações).
  - `web/styles/dorfic/`: overrides do tema DORFic, sempre sob `html.theme-dorfic`.
  - `web/styles/frutiger/`: overrides do tema Frutiger Aero, sempre sob `html.theme-frutiger`.
  - `web/styles/yellowaero/`: overrides do tema Yellow Aero (amarelo), sempre sob `html.theme-yellowaero`.
  - `web/styles/redaero/`: overrides do tema Red Aero (vermelho), sempre sob `html.theme-redaero`.
  - `web/styles/cyber/`: overrides do tema Cyber (preto e verde, painéis laterais), sempre sob `html.theme-cyber`.
  - `web/styles/neobrutalism/`: overrides do tema Neo Brutalism (papel creme, blocos pastel e sombra dura), sempre sob `html.theme-neobrutalism`.
  - `web/media/`: papéis de parede dos temas Aero (embutidos no bundle como data URI).
  - `web/app/`: controlador principal dividido por responsabilidade (canais, player, guia, VOD, configurações, controle remoto e teclado).
  - `web/iptv/`: clientes IPTV, parser M3U/XMLTV, transformação de canais e feeds do canvas.
  - `web/store/`: persistência local (configurações, favoritos, contas, lembretes e VOD).
  - `web/remote/`: catálogo, pontuação e API dos perfis de controle remoto.
  - `web/i18n/`: runtime de idiomas (`window.AquanetI18n`).
  - `web/locales/`: textos por idioma (`*.json` são a fonte; `locales.js` é gerado).
  - `web/icons/` e `web/controles/`: imagens embutidas no bundle.
- `scripts/`: automação de build e testes.
  - `scripts/bundle-web.js`: geração de `bundledHtml.js`.
  - `scripts/build-locales.js` e `scripts/i18n-check.js`: geração e validação dos idiomas.
  - `scripts/preparar-android.js` e `scripts/extrair-tgz.js`: preparação da pasta `android` sem `fs.cpSync`.
  - `scripts/expo-plugin-pacote-android.js`: config plugin que alinha o pacote Kotlin/Java ao `android.package`.
  - `scripts/export-html.js`: exporta o HTML único para LG/Windows.
  - `scripts/pack-ipk.js` e `scripts/lg-icons.ps1`: empacotamento webOS.
  - `scripts/xtream-mock.js`: servidor Xtream de teste.
  - `scripts/xtream-smoke.js`: teste automatizado.
- `platforms/`: arquivos específicos de cada plataforma.
  - `platforms/windows/`: app Electron (Windows).
  - `platforms/webos/`: `appinfo.json` do app LG webOS.
- `bundledHtml.js`: bundle gerado (não editar manualmente).

## Limitações conhecidas

- O catálogo VOD depende do provedor oferecer as APIs Xtream de filmes e séries.
- Em alguns TV Boxes o teclado nativo do Android TV pode não abrir ao selecionar um campo de login; nesse caso, conecte um teclado USB/Bluetooth ou use o aplicativo do celular como controle.
- Lembretes aparecem apenas com o aplicativo aberto; não há notificação do sistema.
- O filtro CRT e a reprodução HLS usam recursos do WebView.
- Credenciais são armazenadas localmente no dispositivo.
