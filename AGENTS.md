# Diretrizes de Arquitetura

## Estrutura de Pastas

- `App.js` / `index.js`: host React Native + WebView e ponte HTTP nativa.
- `assets/`: ícones e splash do Expo.
- `web/`: interface carregada pela WebView.
  - `web/index.html`: **contrato de carregamento**. Define a ordem dos CSS e dos scripts.
  - `web/styles/aquanet/`: tema padrão, um arquivo por área da interface.
  - `web/styles/dorfic/`: overrides do DORFic, sempre escopados em `html.theme-dorfic`.
  - `web/styles/frutiger/`: overrides do tema Frutiger Aero, sempre escopados em `html.theme-frutiger`.
  - `web/styles/yellowaero/`: overrides do tema Yellow Aero (amarelo), sempre escopados em `html.theme-yellowaero`.
  - `web/styles/redaero/`: overrides do tema Red Aero (vermelho), sempre escopados em `html.theme-redaero`.
  - `web/styles/cyber/`: overrides do tema Cyber (preto e verde), sempre escopados em `html.theme-cyber`.
  - `web/styles/neobrutalism/`: overrides do tema Neo Brutalism (papel creme, pastel, sombra dura), sempre escopados em `html.theme-neobrutalism`.
  - `web/media/`: papéis de parede dos temas Aero; o bundle embute cópia reduzida como data URI.
  - `web/app/`: controlador `RetroTVController` dividido por responsabilidade.
  - `web/iptv/`: clientes IPTV, parsers e renderização do canvas.
  - `web/store/`: persistência local (`window.AquanetStore`).
  - `web/remote/`: catálogo de perfis e detecção de controle remoto.
  - `web/i18n/`: runtime de idiomas (`window.AquanetI18n`).
  - `web/locales/`: textos por idioma. `*.json` são a fonte; `locales.js` é gerado.
  - `web/icons/` e `web/controles/`: imagens embutidas no bundle. **Não editar.**
- `scripts/`: build, bundle, mock e testes (`bundle-web.js`, `png-codec.js`, `png-resize.js`, `export-html.js`, `xtream-mock.js`, `xtream-smoke.js`, `preparar-android.js`, `extrair-tgz.js`, `expo-plugin-pacote-android.js`).
- `platforms/`: arquivos específicos de Windows (Electron) e LG webOS.
- `bundledHtml.js`: gerado por `npm run bundle:web`. **Nunca editar à mão.**

## Regras de Implementação

### 1. Comportamento e compatibilidade

- Refatorar não é reescrever: preserve ids, classes, textos, atalhos de teclado, chaves do `localStorage` e nomes globais públicos.
- O índice de scripts em `web/index.html` é ordem de execução, não sugestão. Um módulo novo só entra depois das dependências que ele usa no carregamento.
- Contratos públicos que não podem mudar de nome:
  - `window.AquanetStore` (`web/store/`)
  - `window.AquanetRemoteProfiles` (`web/remote/`)
  - `window.CHANNELS_DATA`, `window.CHANNEL_000_STATIC`, `window.TVFeedGenerator`
  - `window.XtreamCodesClient`, `window.EzhomeTechClient`, `window.FastoCloudClient`
  - `window.GenericIPTVManager`, `window.AquanetHttp`
  - `window.AquanetI18n` (`web/i18n/`)
  - `window.RetroTVController` e `window.tvApp`
- O `web/index.html` é o único lugar que monta a lista de `<link>` e `<script>`. Ao criar um módulo, adicione-o nessa lista na posição correta.

### 2. Organização do JavaScript

- Os métodos do controlador continuam em `RetroTVController.prototype`:

```js
(function () {
    'use strict';
    const { escapeHtml } = window.AquanetAppContext;

    Object.assign(window.RetroTVController.prototype, {
        // métodos do domínio deste arquivo
    });
})();
```

- Constantes e helpers compartilhados do app ficam em `web/app/context.js` e são expostos em `window.AquanetAppContext`. Não duplique `escapeHtml`, `asset`, `padChannel`, etc.
- Classes de módulos IPTV ficam em `web/iptv/` e mantêm os exports em `web/iptv/exports.js` por último.
- O novo código deve continuar legível como JavaScript clássico: sem bundler, sem `import`/`export` dentro de `web/`.

### 3. Temas e CSS

- `web/styles/aquanet/` é a base estrutural. `web/styles/dorfic/` e `web/styles/frutiger/` só contêm overrides.
- Toda regra do DORFic começa com `html.theme-dorfic`; as do Frutiger Aero, do Yellow Aero e do Red Aero começam com `html.theme-frutiger`, `html.theme-yellowaero` e `html.theme-redaero`, nunca com seletor solto.
- A ordem dos `<link>` é a ordem da cascata. Regras que corrigem outras regras ficam nos arquivos finais da lista; não reordene os links por estética.
- Para criar um tema novo: crie `web/styles/<tema>/`, adicione os links **depois** do tema padrão, registre a classe em `web/app/theme.js` e mantenha `applyTheme()`/`applyThemeIcons()` como ponto único de troca.
- Fontes externas: o `@import` do Google Fonts fica no topo do primeiro CSS carregado (`aquanet/tokens.css`).

### 4. Tamanho e organização de arquivos

- Nenhum arquivo deve passar de ~120 linhas. Se passar, divida por
  responsabilidade em um pacote/módulo com nome lógico
  (ex: `controllers/jogo/tempo.py`, `domain/jogo/motor/acoes/casa.py`).
- Nunca divida em `principal1.py`, `principal2.py`, `principal3.py` nem em
  blocos separados por comentários `# ---------- Seção ----------`. Comentário
  de seção não é arquitetura.
- Cada arquivo deve ter uma responsabilidade clara: uma tela, um ciclo, um
  conjunto de regras, um catálogo, etc.

### 5. Validações

- Isto é um sistema iptv, não um sistema financeiro. Não adicione validações
  defensivas duplicadas no domínio/controller como se tivesse algo pra hackear.

### 6. Build, bundle e testes

- Depois de mexer em `web/`, rode `npm run bundle:web` para regenerar `bundledHtml.js`.
- `scripts/bundle-web.js` inlina **qualquer** `<link rel="stylesheet">` local na ordem do HTML. Não volte a fixar nomes de arquivo CSS no script.
- `bundledHtml.js`, `dist/` e arquivos gerados de plataforma não são fonte: edite `web/`, `scripts/` ou `platforms/`, nunca o bundle.
- Testes disponíveis:
  - `npm run mock`: sobe o provedor Xtream de teste em `http://localhost:8099` (usuário `usuario`, senha `123`).
  - `npm run test:xtream`: teste automatizado do cliente Xtream.
  - `node --check` em todo arquivo JS novo antes de fechar a tarefa.
- Não compile APK, IPK ou Windows sem o usuário pedir.

### 7. Idiomas (i18n)

- Todo texto visível ao usuário fica em `web/locales/*.json` e é lido com
  `window.AquanetI18n.t('chave')` no JS ou `data-i18n="chave"` no HTML.
- **Regra permanente:** ao criar ou alterar um texto, adicione a mesma chave em
  **todos** os cinco idiomas (`pt-br.json`, `en.json`, `es.json`, `fr.json`,
  `de.json`). Nunca deixe um idioma sem a chave nem com placeholder diferente.
- `pt-br.json` é a base: toda chave usada no código (`t('...')` ou
  `data-i18n*`) precisa existir nele. Chaves plurais usam `.one`/`.other`.
- Não traduza conteúdo do provedor (nomes de canais, EPG, títulos de VOD).
  Traduza apenas a interface e os textos de fallback do app.
- Depois de mexer nos textos, rode `npm run test:i18n` e `npm run bundle:web`.
  `web/locales/locales.js` é gerado por `scripts/build-locales.js`; não edite à mão.

### 8. Demais instruções

- Caso o agente gere um código, e posteriormente o usuário altere esse código e o usuário NÃO PEDIR para voltar ao que era antes, NÃO mexa.

## Pode / Não pode

**Pode:**

- Criar e mover módulos dentro de `web/`, mantendo a ordem em `web/index.html`.
- Adicionar arquivos CSS em `web/styles/aquanet/`, `web/styles/dorfic/` ou `web/styles/frutiger/`.
- Atualizar `README.md`, `AGENTS.md` e `scripts/` quando a estrutura mudar.
- Corrigir um bug funcional com mudança pequena e focada.

**Não pode:**

- Tocar em `web/icons/` ou `web/controles/` (assets do bundle).
- Renomear globais, ids, classes ou chaves de `localStorage` sem atualizar todas as referências
  e sem manter compatibilidade de dados antigos.
- Editar `bundledHtml.js`, `dist/` ou arquivos gerados de plataforma à mão.
- Compilar APK/IPK/Windows ou gerar screenshots sem pedido explícito.
- Reorganizar a ordem dos CSS "para ficar mais bonito": isso muda a cascata e o visual.
