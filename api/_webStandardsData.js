// Forja — Base de Conhecimento Moderna: HTML5, CSS, SVG, Imagens e Web APIs (Baseline 2024–2026)
// Pure ES Module — compartilhado entre o app React e /api/dev-ia.js.

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const WEB_STANDARDS = [
  // === HTML5 MODERNO ===
  {
    key: 'popover',
    category: 'HTML5',
    title: 'Popover API (atributo popover)',
    keywords: ['popover', 'popovertarget', 'popover api', 'menu nativo'],
    summary: 'Permite criar menus, tooltips e popovers nativos no topo da tela (top layer) sem lutar com z-index e sem JavaScript. Já traz fechar ao clicar fora (light-dismiss) e tecla Escape.',
    example: `<button popovertarget="menu">Abrir</button>\n<div id="menu" popover>Conteúdo do popover</div>`,
  },
  {
    key: 'dialog',
    category: 'HTML5',
    title: 'Elemento <dialog> nativo',
    keywords: ['dialog', '<dialog>', 'modal nativo', 'showmodal', 'backdrop'],
    summary: 'Cria modais e caixas de diálogo acessíveis nativamente. Com .showModal(), o navegador escurece o fundo via ::backdrop, prende o foco no teclado e fecha com Escape.',
    example: `<dialog id="d"><form method="dialog"><p>Confirmar?</p><button>OK</button></form></dialog>`,
  },
  {
    key: 'commandfor',
    category: 'HTML5',
    title: 'Invoker Commands (commandfor & command)',
    keywords: ['commandfor', 'command=', 'invoker', 'invoker commands', 'modal sem js'],
    summary: 'Novos atributos HTML5 que ligam botões diretamente a <dialog> ou popovers (ex.: show-modal, close, toggle-popover) sem precisar escrever addEventListener em JS.',
    example: `<button commandfor="meu-modal" command="show-modal">Abrir</button>`,
  },
  {
    key: 'closedby',
    category: 'HTML5',
    title: 'Atributo closedby (HTML5)',
    keywords: ['closedby', 'fechar dialog clicando fora', 'light dismiss dialog'],
    summary: 'Controla como um <dialog> pode ser fechado: "any" (clicar fora ou Escape), "closerequest" (apenas Escape) ou "none" (somente botão explícito).',
    example: `<dialog closedby="any">Clique fora ou aperte ESC para fechar</dialog>`,
  },
  {
    key: 'fetchpriority',
    category: 'HTML5',
    title: 'Atributo fetchpriority',
    keywords: ['fetchpriority', 'prioridade de imagem', 'lcp', 'carregamento rapido'],
    summary: 'Dá uma dica ao navegador sobre a prioridade de download de imagens, links, scripts e iframes ("high", "low" ou "auto") para acelerar o LCP.',
    example: `<img src="hero.avif" fetchpriority="high" alt="Destaque" />`,
  },
  {
    key: 'picture',
    category: 'HTML5 / Imagens',
    title: '<picture>, srcset e sizes (Imagens responsivas)',
    keywords: ['picture', 'srcset', 'sizes', 'imagem responsiva', 'loading lazy', 'decoding async'],
    summary: 'Entrega o formato e tamanho ideal de imagem para cada tela e navegador (ex.: AVIF primeiro, depois WebP, depois JPEG) com fallback automático e lazy loading.',
    example: `<picture>\n  <source srcset="foto.avif" type="image/avif">\n  <source srcset="foto.webp" type="image/webp">\n  <img src="foto.jpg" loading="lazy" decoding="async" alt="Descrição">\n</picture>`,
  },
  {
    key: 'details',
    category: 'HTML5',
    title: '<details> e <summary> (Acordeão nativo)',
    keywords: ['details', 'summary', 'acordeao nativo', 'accordion html'],
    summary: 'Cria seções expansíveis/FAQ puramente em HTML5. Com o atributo name igual em vários <details>, funciona como acordeão exclusivo sem JavaScript.',
    example: `<details name="faq"><summary>Pergunta?</summary><p>Resposta!</p></details>`,
  },
  {
    key: 'template',
    category: 'HTML5',
    title: '<template> e <slot> (Web Components)',
    keywords: ['template', 'slot', 'shadow dom', 'web components', 'custom element'],
    summary: '<template> guarda trechos HTML inertes que não são renderizados até serem clonados via JS. Muito usado junto com Shadow DOM e <slot>.',
    example: `<template id="card-tpl"><article class="card"></article></template>`,
  },
  {
    key: 'inert',
    category: 'HTML5',
    title: 'Atributo inert',
    keywords: ['inert', 'desabilitar secao', 'bloquear foco'],
    summary: 'Torna um bloco inteiro inacessível a cliques, seleção e leitores de tela (perfeito para áreas atrás de modais/menus abertos).',
    example: `<main inert>Fundo temporariamente inativo</main>`,
  },
  {
    key: 'datalist',
    category: 'HTML5',
    title: '<datalist> (Autocompletar nativo)',
    keywords: ['datalist', 'autocomplete nativo', 'sugestao input'],
    summary: 'Adiciona sugestões nativas em um <input> sem precisar de bibliotecas JS.',
    example: `<input list="cidades"><datalist id="cidades"><option value="São Paulo"></datalist>`,
  },
  {
    key: 'semantic',
    category: 'HTML5',
    title: 'Tags semânticas (<header>, <nav>, <main>, <article>, <section>, <aside>, <footer>)',
    keywords: ['semantica', 'tags semanticas', 'main', 'article', 'section', 'aside', 'footer', 'header'],
    summary: 'Estruturam o significado da página para SEO, leitores de tela e manutenção — muito melhores que empilhar apenas <div>.',
    example: `<header>...</header><main><article>...</article></main><footer>...</footer>`,
  },

  // === CSS MODERNO ===
  {
    key: 'anchor-positioning',
    category: 'CSS',
    title: 'CSS Anchor Positioning',
    keywords: ['anchor positioning', 'anchor-name', 'position-anchor', 'position-area', 'tooltip css'],
    summary: 'Ancora tooltips, menus e popovers a qualquer botão/elemento usando apenas CSS (substituindo Popper.js e Floating UI).',
    example: `.btn { anchor-name: --b; }\n.tip { position: fixed; position-anchor: --b; position-area: bottom; }`,
  },
  {
    key: 'starting-style',
    category: 'CSS',
    title: '@starting-style (Animações de entrada)',
    keywords: ['starting-style', '@starting-style', 'animar display none', 'animacao popover'],
    summary: 'Define o estado inicial de um elemento no instante em que ele entra no DOM ou sai de display:none, permitindo transições suaves sem hacks em JS.',
    example: `[popover] { opacity: 1; transition: opacity .25s, display .25s allow-discrete; }\n@starting-style { [popover]:popover-open { opacity: 0; } }`,
  },
  {
    key: 'field-sizing',
    category: 'CSS',
    title: 'field-sizing: content',
    keywords: ['field-sizing', 'textarea automatico', 'auto resize textarea'],
    summary: 'Faz <textarea> e <input> crescerem automaticamente conforme o usuário digita, sem precisar medir scrollHeight em JavaScript.',
    example: `textarea { field-sizing: content; min-height: 3rem; max-height: 14rem; }`,
  },
  {
    key: 'interpolate-size',
    category: 'CSS',
    title: 'interpolate-size: allow-keywords',
    keywords: ['interpolate-size', 'animar height auto', 'transicao auto'],
    summary: 'Libera animações e transições suaves até valores intrínsecos como height: auto, max-content e fit-content.',
    example: `:root { interpolate-size: allow-keywords; }\n.painel { height: 0; transition: height .3s; }\n.painel.aberto { height: auto; }`,
  },
  {
    key: 'has-selector',
    category: 'CSS',
    title: 'Seletor :has() (Seletor pai)',
    keywords: [':has', 'seletor pai', 'has css'],
    summary: 'Estiliza um elemento pai dependendo do conteúdo ou estado dos filhos (ex.: destacar um card quando ele contém uma imagem ou um checkbox marcado).',
    example: `.card:has(input:checked) { border-color: #10b981; }`,
  },
  {
    key: 'container-queries',
    category: 'CSS',
    title: 'Container Queries (@container)',
    keywords: ['container query', 'container queries', '@container', 'container-type'],
    summary: 'Adapta o layout de um componente com base na largura do próprio container onde ele está, e não só da tela inteira.',
    example: `.wrap { container-type: inline-size; }\n@container (min-width: 500px) { .card { display: flex; } }`,
  },
  {
    key: 'subgrid',
    category: 'CSS',
    title: 'CSS Grid & Subgrid',
    keywords: ['subgrid', 'css grid', 'grid template'],
    summary: 'Permite que elementos filhos herdem as linhas e colunas exatas da grade pai, deixando cards de tamanhos diferentes perfeitamente alinhados.',
    example: `.card { display: grid; grid-template-rows: subgrid; grid-row: span 3; }`,
  },
  {
    key: 'color-mix-oklch',
    category: 'CSS',
    title: 'oklch() e color-mix()',
    keywords: ['oklch', 'color-mix', 'cores modernas css'],
    summary: 'oklch() oferece brilho perceptualmente uniforme e cores vibrantes. color-mix() mistura cores dinamicamente no próprio CSS.',
    example: `button:hover { background: color-mix(in oklch, var(--primary) 85%, black); }`,
  },
  {
    key: 'view-transitions',
    category: 'CSS / JS',
    title: 'View Transitions API',
    keywords: ['view transition', 'view transitions', 'startviewtransition'],
    summary: 'Anima transições suaves entre estados de tela ou navegação SPA usando document.startViewTransition().',
    example: `document.startViewTransition(() => atualizarTela());`,
  },

  // === SVG & IMAGENS ===
  {
    key: 'svg-viewbox',
    category: 'SVG',
    title: 'viewBox e preserveAspectRatio no SVG',
    keywords: ['viewbox', 'preserveaspectratio', 'svg responsivo', 'escalar svg'],
    summary: 'viewBox="minX minY largura altura" define o sistema interno de coordenadas do SVG para que ele escale em qualquer tamanho sem perder nitidez.',
    example: `<svg viewBox="0 0 24 24" width="32" height="32"><circle cx="12" cy="12" r="10"/></svg>`,
  },
  {
    key: 'svg-primitives',
    category: 'SVG',
    title: 'Formas e recursos SVG (<path>, <circle>, <rect>, <defs>, <filter>)',
    keywords: ['svg path', 'lineargradient', 'radialgradient', 'svg filter', 'clippath', 'currentcolor'],
    summary: '<path d="..."> desenha curvas e vetores arbitrários; <defs> guarda gradientes, filtros e clipPaths reutilizáveis; fill="currentColor" faz o ícone herdar a cor do texto CSS.',
    example: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 22h20z"/></svg>`,
  },
  {
    key: 'avif-webp',
    category: 'Imagens',
    title: 'AVIF vs WebP vs PNG vs JPEG vs SVG',
    keywords: ['avif', 'webp', 'diferenca avif webp', 'formato de imagem', 'base64 imagem'],
    summary: 'AVIF tem a maior compressão (ótimo para fotos/HDR com transparência). WebP é leve e amplamente compatível. PNG é sem perdas. SVG é vetorial infinito (ideal para ícones/logos). Base64 embute a imagem no HTML (+33% de tamanho, útil para arquivos 100% offline).',
    example: `<img src="foto.avif" alt="Foto leve" loading="lazy" width="800" height="600" />`,
  },

  // === WEB APIS MODERNAS ===
  {
    key: 'observers',
    category: 'JavaScript APIs',
    title: 'IntersectionObserver, ResizeObserver e MutationObserver',
    keywords: ['intersectionobserver', 'resizeobserver', 'mutationobserver', 'observar dom', 'lazy load js'],
    summary: 'Observam respectivamente: quando um elemento entra na tela (lazy load/animações), quando o tamanho dele muda e quando o DOM é alterado — muito mais leves que eventos scroll/interval.',
    example: `new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in'))).observe(el);`,
  },
  {
    key: 'indexeddb-storage',
    category: 'JavaScript APIs',
    title: 'localStorage vs sessionStorage vs IndexedDB',
    keywords: ['indexeddb', 'localstorage', 'sessionstorage', 'armazenar dados navegador'],
    summary: 'localStorage guarda strings (~5 MB, persiste). sessionStorage vale só para a aba atual. IndexedDB guarda gigabytes de objetos/arquivos binários (ideal para apps offline e SQLite WASM).',
    example: `localStorage.setItem('recorde', String(pontos));`,
  },
  {
    key: 'canvas-webgl',
    category: 'JavaScript APIs',
    title: 'Canvas 2D, WebGL e Web Audio API',
    keywords: ['canvas 2d', 'webgl', 'audiocontext', 'web audio', 'requestanimationframe'],
    summary: 'Canvas 2D renderiza jogos e gráficos rápidos por pixel; WebGL usa GPU para 3D (Three.js); Web Audio gera efeitos sonoros procedurais sem precisar de arquivos MP3.',
    example: `const ctx = canvas.getContext('2d'); requestAnimationFrame(loop);`,
  },
  {
    key: 'audio-autoplay',
    category: 'HTML5 Audio',
    title: 'Autoplay, Loop e Unlock de Áudio MP3/Web Audio em Jogos',
    keywords: ['autoplay', 'musica de fundo', 'tocar mp3', 'audio loop', 'desbloquear audio', 'visibilitychange audio'],
    summary: 'Navegadores bloqueiam áudio automático até o 1º clique/tecla. Sempre capture .play().catch(()=>{}), desbloqueie no 1º gesto do usuário, use loop e preload="auto", pause em document.hidden (visibilitychange) e ofereça botão mudo/volume.',
    example: `const bgm=document.getElementById('bgm');addEventListener('pointerdown',()=>bgm.play().catch(()=>{}),{once:true});document.addEventListener('visibilitychange',()=>document.hidden?bgm.pause():bgm.play().catch(()=>{}));`,
  },
  {
    key: 'svg-hd-pixel-outline',
    category: 'SVG HD',
    title: 'SVG HD: Pixel-Art Nítido, Auto-Contorno e Gradientes',
    keywords: ['crispedges', 'femorphology', 'auto outline svg', 'gradiente svg', 'svg hd', 'pixel art svg'],
    summary: 'Para pixel-art nítido em qualquer resolução use viewBox inteiro e shape-rendering="crispEdges". Para contorno automático nítido use <feMorphology operator="dilate" radius="1">. Em gradientes use gradientUnits="userSpaceOnUse" para manter a direção da luz travada na grade.',
    example: `<svg viewBox="0 0 80 80" shape-rendering="crispEdges"><defs><filter id="ol"><feMorphology in="SourceAlpha" operator="dilate" radius="1" result="e"/><feFlood flood-color="#09090b"/><feComposite in2="e" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>`,
  },
  {
    key: 'pointer-gamepad-a11y',
    category: 'Controles & Acessibilidade',
    title: 'Pointer Events, Gamepad API e Acessibilidade em Jogos HTML5',
    keywords: ['pointer events', 'gamepad api', 'dpad mobile', 'touch-action', 'acessibilidade jogo', 'controles celular'],
    summary: 'Use Pointer Events com pointerId e touch-action: none para suportar mouse/touch/multitoque em D-pads (alvos mínimos de 44×44px). Faça polling de navigator.getGamepads() no loop para controles Bluetooth/USB e ofereça opções para reduzir tremor de tela (screen shake).',
    example: `const gp=navigator.getGamepads?.()[0];if(gp&&gp.axes[0]<-0.5)moverEsquerda();`,
  },
];

export const HTML_TAG_MEANINGS = {
  html: 'Elemento raiz do documento HTML.',
  head: 'Metadados, título, fontes, SEO e estilos da página (não aparece diretamente na tela).',
  body: 'Todo o conteúdo visível e interativo da página.',
  header: 'Cabeçalho da página ou de uma seção (logo, título, navegação).',
  nav: 'Bloco de links de navegação.',
  main: 'Conteúdo principal e único da página.',
  section: 'Seção temática do documento.',
  article: 'Conteúdo independente (post, notícia, cartão completo).',
  aside: 'Conteúdo lateral ou complementar (barra lateral, dicas).',
  footer: 'Rodapé da página ou seção (créditos, links, direitos).',
  div: 'Container genérico para agrupar elementos e aplicar CSS.',
  span: 'Trecho inline genérico dentro de um texto.',
  h1: 'Título principal da página (idealmente 1 por página para SEO).',
  h2: 'Subtítulo de seção.',
  h3: 'Título de subseção ou card.',
  p: 'Parágrafo de texto.',
  a: 'Link clicável (hiperligação).',
  button: 'Botão interativo clicável.',
  form: 'Formulário para entrada e envio de dados.',
  input: 'Campo de entrada (texto, número, senha, checkbox, arquivo, etc.).',
  textarea: 'Área de texto de múltiplas linhas.',
  select: 'Lista suspensa de opções.',
  label: 'Rótulo acessível associado a um campo de formulário.',
  img: 'Imagem (externa ou embutida em Base64).',
  picture: 'Container responsivo que escolhe entre múltiplos formatos (AVIF/WebP/JPG).',
  svg: 'Gráfico vetorial escalável (ícones, ilustrações, sprites).',
  canvas: 'Área desenhável via JavaScript (jogos 2D, WebGL/3D, gráficos).',
  video: 'Reprodutor nativo de vídeo (MP4/WebM).',
  audio: 'Reprodutor nativo de áudio (MP3/OGG/WAV).',
  iframe: 'Incorpora outra página ou HTML isolado.',
  table: 'Tabela de dados estruturada em linhas e colunas.',
  style: 'Bloco de estilos CSS embutidos no HTML.',
  script: 'Bloco de código JavaScript executável (ou importação de módulo).',
  dialog: 'Modal / caixa de diálogo nativa HTML5.',
  details: 'Bloco expansível nativo (acordeão/FAQ).',
  summary: 'Título clicável de um <details>.',
  template: 'Molde HTML inerte para ser clonado via JavaScript.',
  meta: 'Metadado (charset, viewport, description, OpenGraph).',
  link: 'Vincula recursos externos (CSS, favicon, fontes).',
};

export const MODERN_FEATURE_DETECTORS = [
  { name: 'Popover API', rx: /\bpopover(target)?\b/i },
  { name: '<dialog> nativo', rx: /<dialog\b/i },
  { name: 'Invoker Commands (commandfor)', rx: /\bcommandfor\s*=/i },
  { name: 'closedby', rx: /\bclosedby\s*=/i },
  { name: 'fetchpriority', rx: /\bfetchpriority\s*=/i },
  { name: 'Lazy Loading (loading="lazy")', rx: /\bloading\s*=\s*["']lazy["']/i },
  { name: '<picture> / AVIF / WebP', rx: /<picture\b|\.avif\b|\.webp\b|image\/avif|image\/webp/i },
  { name: '<details> / <summary>', rx: /<details\b/i },
  { name: '<template> / Web Components', rx: /<template\b|customElements\.define|attachShadow/i },
  { name: 'CSS @container', rx: /@container\b|container-type\s*:/i },
  { name: 'CSS :has()', rx: /:has\s*\(/i },
  { name: 'CSS @starting-style', rx: /@starting-style\b/i },
  { name: 'CSS Anchor Positioning', rx: /\b(anchor-name|position-anchor|position-area)\s*:/i },
  { name: 'CSS field-sizing', rx: /\bfield-sizing\s*:/i },
  { name: 'CSS interpolate-size', rx: /\binterpolate-size\s*:/i },
  { name: 'CSS oklch() / color-mix()', rx: /\b(oklch|color-mix)\s*\(/i },
  { name: 'CSS Grid / Subgrid', rx: /\b(display\s*:\s*grid|subgrid)\b/i },
  { name: 'CSS Flexbox', rx: /\bdisplay\s*:\s*flex\b/i },
  { name: 'CSS Variables (--*)', rx: /--[a-z][a-z0-9-]*\s*:/i },
  { name: 'CSS clamp()', rx: /\bclamp\s*\(/i },
  { name: 'View Transitions API', rx: /startViewTransition|view-transition-name/i },
  { name: 'Tailwind CSS', rx: /tailwindcss|@import\s+["']tailwindcss["']|\bclass=["'][^"']*\b(flex|grid|rounded-|bg-slate-|text-sm)\b/i },
];

export const JS_API_DETECTORS = [
  { name: 'Fetch API', rx: /\bfetch\s*\(/ },
  { name: 'localStorage / sessionStorage', rx: /\b(localStorage|sessionStorage)\b/ },
  { name: 'IndexedDB', rx: /\bindexedDB\b/ },
  { name: 'Canvas 2D / WebGL', rx: /getContext\s*\(\s*['"](2d|webgl2?|experimental-webgl)['"]\)/ },
  { name: 'requestAnimationFrame', rx: /\brequestAnimationFrame\s*\(/ },
  { name: 'Web Audio (AudioContext)', rx: /\b(AudioContext|webkitAudioContext)\b/ },
  { name: 'WebSocket', rx: /\bnew\s+WebSocket\b/ },
  { name: 'IntersectionObserver', rx: /\bIntersectionObserver\b/ },
  { name: 'ResizeObserver', rx: /\bResizeObserver\b/ },
  { name: 'MutationObserver', rx: /\bMutationObserver\b/ },
  { name: 'Clipboard API', rx: /navigator\.clipboard/ },
  { name: 'SpeechSynthesis (TTS)', rx: /speechSynthesis/ },
  { name: 'FileReader / Blob / Download', rx: /\b(FileReader|new\s+Blob|createObjectURL)\b/ },
  { name: 'Service Worker / PWA', rx: /navigator\.serviceWorker/ },
  { name: 'Drag & Drop API', rx: /\b(ondragover|ondrop|dataTransfer|dragover)\b/ },
  { name: 'FullScreen API', rx: /requestFullscreen/ },
  { name: 'Three.js', rx: /\bTHREE\.|from\s+['"]three['"]/ },
];

export function lookupWebStandard(prompt) {
  const q = norm(prompt);
  const looksLikeQuestion =
    /\b(o\s+que\s+e|pra\s+que\s+serve|para\s+que\s+serve|como\s+funciona|como\s+usar|como\s+fazer|como\s+colocar|diferenca\s+entre|explica|significa|quando\s+usar|me\s+fala\s+sobre|oq\s+e)\b/.test(q);
  if (!looksLikeQuestion) return null;

  let best = null;
  let bestScore = 0;
  for (const item of WEB_STANDARDS) {
    let score = 0;
    for (const kw of item.keywords) {
      const k = norm(kw);
      if (q.includes(k)) score += k.includes(' ') ? 25 : 15;
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return best && bestScore >= 15 ? best : null;
}
