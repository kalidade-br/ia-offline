// Forja — Planejador Composicional de Linguagem Natural & Sintetizador Generalista
// Implementa o Protocolo Universal de 9 Passos da Superbase (seções 0–24).
// Pure ES Module — compartilhado entre /api/_devIaCore.js, API Vercel e app React.
import { findSpriteForPrompt } from './_svgCatalog.js';

function normPt(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function safeJsJson(val) {
  return JSON.stringify(val)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function escapeAttr(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function svgToBase64Uri(svg) {
  try {
    if (typeof btoa === 'function') {
      return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
    }
    return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
  } catch {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
}

// Personagens expressivos originais em SVG multi-tom (pixel-art nítido)
// para pedidos como "um homem falando", "uma mulher", "um narrador", "um velho", etc.
export function buildSpeakingCharacterSvg(entityKey = 'man_speaker', mood = 'sarcastic') {
  const isWoman = entityKey === 'woman_speaker';
  const isOld = entityKey === 'old_man';

  if (['commando', 'tarma_slug', 'soldier_helmet', 'heavy_gunner', 'zombie', 'robot', 'wizard', 'knight', 'dragon', 'pirate', 'ninja', 'alien', 'skeleton', 'ghost', 'police', 'boss'].includes(entityKey)) {
    const queryMap = {
      commando: 'soldado marco',
      tarma_slug: 'soldado tarma',
      soldier_helmet: 'soldado capacete',
      heavy_gunner: 'metralhador pesado',
      zombie: 'zumbi',
      robot: 'robo',
      wizard: 'mago',
      knight: 'cavaleiro',
      dragon: 'dragao',
      pirate: 'pirata',
      ninja: 'ninja',
      alien: 'alien',
      skeleton: 'esqueleto',
      ghost: 'fantasma',
      police: 'policial',
      boss: 'chefe boss',
    };
    const sp = findSpriteForPrompt(queryMap[entityKey] || entityKey, 'commando', { resolution: 256 });
    if (sp?.dataUri) return { name: sp.name, dataUri: sp.dataUri, svg: sp.svg };
  }

  const hair = isOld ? '#cbd5e1' : isWoman ? '#451a03' : '#3b2010';
  const hairHi = isOld ? '#f1f5f9' : isWoman ? '#92400e' : '#78350f';
  const shirt = isWoman ? '#be185d' : isOld ? '#475569' : '#1d4ed8';
  const shirtHi = isWoman ? '#f472b6' : isOld ? '#94a3b8' : '#60a5fa';
  const mouthOpen = mood === 'happy'
    ? `<rect x="12" y="15" width="8" height="2" fill="#09090b"/><rect x="13" y="16" width="6" height="2" fill="#ffffff"/>`
    : mood === 'scared'
      ? `<rect x="13" y="15" width="6" height="4" fill="#09090b"/><rect x="14" y="16" width="4" height="2" fill="#7f1d1d"/>`
      : `<rect x="12" y="15" width="8" height="3" fill="#09090b"/><rect x="13" y="15" width="6" height="1" fill="#ffffff"/><rect x="13" y="17" width="4" height="1" fill="#ef4444"/>`;
  const brow = mood === 'sarcastic' || mood === 'angry'
    ? `<rect x="11" y="10" width="4" height="1" fill="#09090b"/><rect x="17" y="9" width="4" height="1" fill="#09090b"/>`
    : `<rect x="11" y="10" width="3" height="1" fill="#09090b"/><rect x="18" y="10" width="3" height="1" fill="#09090b"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="256" height="256" shape-rendering="crispEdges">
  <rect x="9" y="3" width="14" height="3" fill="#09090b"/>
  <rect x="8" y="4" width="16" height="6" fill="#09090b"/>
  <rect x="10" y="4" width="12" height="4" fill="${hair}"/>
  <rect x="11" y="4" width="6" height="2" fill="${hairHi}"/>
  ${isWoman ? `<rect x="7" y="9" width="3" height="11" fill="${hair}"/><rect x="22" y="9" width="3" height="11" fill="${hair}"/>` : ''}
  <rect x="9" y="8" width="14" height="11" fill="#09090b"/>
  <rect x="10" y="8" width="12" height="10" fill="#f1c27d"/>
  <rect x="10" y="8" width="12" height="2" fill="#e0ac69"/>
  <rect x="10" y="16" width="12" height="2" fill="#c68642"/>
  <rect x="20" y="10" width="2" height="6" fill="#fde68a" opacity="0.4"/>
  ${brow}
  <rect x="12" y="11" width="2" height="2" fill="#09090b"/>
  <rect x="18" y="11" width="2" height="2" fill="#09090b"/>
  <rect x="12" y="11" width="1" height="1" fill="#ffffff"/>
  <rect x="18" y="11" width="1" height="1" fill="#ffffff"/>
  <rect x="15" y="12" width="2" height="2" fill="#c68642"/>
  ${mouthOpen}
  ${isOld ? `<rect x="10" y="16" width="12" height="4" fill="#cbd5e1"/><rect x="12" y="19" width="8" height="2" fill="#94a3b8"/>` : ''}
  <rect x="13" y="19" width="6" height="2" fill="#09090b"/>
  <rect x="14" y="19" width="4" height="2" fill="#e0ac69"/>
  <rect x="7" y="21" width="18" height="10" fill="#09090b"/>
  <rect x="8" y="22" width="16" height="8" fill="${shirt}"/>
  <rect x="9" y="22" width="5" height="6" fill="${shirtHi}"/>
  <rect x="14" y="22" width="4" height="4" fill="#0f172a"/>
  <rect x="15" y="22" width="2" height="4" fill="#ffffff"/>
  <rect x="23" y="18" width="4" height="7" fill="#09090b"/>
  <rect x="24" y="19" width="2" height="5" fill="#f1c27d"/>
  <rect x="23" y="16" width="5" height="3" fill="#f1c27d" stroke="#09090b" stroke-width="0.6"/>
  <rect x="4" y="23" width="4" height="7" fill="#09090b"/>
  <rect x="5" y="24" width="2" height="5" fill="${shirt}"/>
  <rect x="5" y="28" width="2" height="2" fill="#f1c27d"/>
</svg>`;
  const label = isWoman ? 'Personagem (Mulher)' : isOld ? 'Narrador Veterano' : 'Homem Falando';
  return { name: label, dataUri: svgToBase64Uri(svg), svg };
}

// =========================================================================
// 1. EXTRAÇÃO DE FALA / CITAÇÃO (direta ou indireta, ex.: "falando que sou ruim")
// =========================================================================
function extractSpeechText(rawPrompt, triggerKey) {
  const raw = String(rawPrompt || '');

  // 1) Fala entre aspas após verbo de fala
  const quoted = raw.match(/(?:falando|dizendo|disse|fala|diz|gritando|comentando|escrevendo|com\s+a\s+frase|com\s+o\s+texto|mensagem)\s*(?:que|:)?\s*["“'‘`]([^"”'’`]{1,140})["”'’`]/i);
  if (quoted) return quoted[1].trim();

  // 2) Fala indireta: "falando que sou ruim", "dizendo que eu perdi", "falando que ganhei"
  const indirect = raw.match(/(?:falando|dizendo|gritando|comentando|zombando|zoando)\s+que\s+([^.,;!?]{2,110})/i);
  if (indirect) {
    let phrase = indirect[1].trim();
    // Converte 1ª pessoa do usuário → 2ª pessoa dita pelo personagem
    phrase = phrase
      .replace(/^(?:eu\s+)?sou\b/i, 'Você é')
      .replace(/^(?:eu\s+)?estou\b/i, 'Você está')
      .replace(/^(?:eu\s+)?to\b/i, 'Você tá')
      .replace(/^(?:eu\s+)?perdi\b/i, 'Você perdeu')
      .replace(/^(?:eu\s+)?ganhei\b/i, 'Você venceu')
      .replace(/^(?:eu\s+)?venci\b/i, 'Você venceu')
      .replace(/^(?:eu\s+)?morri\b/i, 'Você morreu')
      .replace(/^(?:eu\s+)?nao\s+sei\b/i, 'Você não sabe')
      .replace(/^(?:eu\s+)?preciso\b/i, 'Você precisa')
      .replace(/\bme\b/gi, 'te')
      .replace(/\bmeu\b/gi, 'seu')
      .replace(/\bminha\b/gi, 'sua')
      .replace(/\beu\b/gi, 'você');
    // Remove cauda de comando ("e oferece tentar novamente", "e toca som")
    phrase = phrase.replace(/\s+e\s+(?:toca|soma|abre|mostra|oferece|para|escurece|coloca|bota|adiciona|reinicia)\b.*$/i, '').trim();
    if (phrase) {
      phrase = phrase.charAt(0).toUpperCase() + phrase.slice(1);
      if (!/[!?…]$/.test(phrase)) phrase += '!';
      return phrase;
    }
  }

  // 3) Qualquer trecho entre aspas solto quando há menção a personagem/diálogo
  const anyQuote = raw.match(/["“'‘]([^"”'’]{2,120})["”'’]/);
  if (anyQuote && /\b(fal|diz|zo|personagem|homem|mulher|npc|robo|zumbi|mago|mensagem|aviso|toast|balao)\b/i.test(normPt(raw))) {
    return anyQuote[1].trim();
  }

  // 4) "me zoando" sem fala explícita
  if (/\b(zoando|zuando|zombando|tirando\s+sarro|debocando|trollando)\b/i.test(normPt(raw))) {
    return 'Ha! Precisa treinar mais!';
  }

  if (triggerKey === 'victory') return 'Parabéns! Você venceu!';
  if (triggerKey === 'game_over') return 'Fim de jogo! Tente novamente!';
  if (triggerKey === 'collect_item') return 'Item coletado!';
  return 'Atenção!';
}

// =========================================================================
// 2. DECOMPOSIÇÃO EM SLOTS (Intenção, Quando, Onde, Quem, O Quê, Preservar)
// =========================================================================
const ATMOSPHERE_PRESETS = {
  assustador: {
    label: 'Assustador / Terror',
    css: `body{background:#050508 !important;color:#e2e8f0 !important;filter:contrast(1.1) saturate(0.75);}body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:9980;background:radial-gradient(circle,transparent 48%,rgba(127,0,0,0.52) 100%);animation:forjaHorrorPulse 3.6s ease-in-out infinite;}@keyframes forjaHorrorPulse{0%,100%{opacity:.78}50%{opacity:1}}@media(prefers-reduced-motion:reduce){body::after{animation:none}}`,
  },
  futurista: {
    label: 'Futurista / Sci-Fi',
    css: `body{background:radial-gradient(circle at top,#0c4a6e,#030712 65%) !important;color:#e0f2fe !important;}canvas,main,section,.card{border:1px solid rgba(34,211,238,.35) !important;box-shadow:0 0 24px rgba(34,211,238,.18) !important;backdrop-filter:blur(8px);}button{background:linear-gradient(135deg,#0891b2,#7c3aed) !important;color:#fff !important;border:1px solid rgba(34,211,238,.5) !important;}`,
  },
  arcade: {
    label: 'Arcade Antigo / Retrô CRT',
    css: `body{background:#09061a !important;color:#f8fafc !important;font-family:ui-monospace,"Courier New",monospace !important;image-rendering:pixelated;}body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:9980;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0px,rgba(0,0,0,.18) 1px,transparent 2px,transparent 4px);}canvas{border:3px solid #facc15 !important;box-shadow:0 0 0 3px #f43f5e,0 0 24px rgba(250,204,21,.28) !important;image-rendering:pixelated;}`,
  },
  floresta: {
    label: 'Floresta à Noite',
    css: `body{background:linear-gradient(180deg,#022c22 0%,#052e16 55%,#0f172a 100%) !important;color:#ecfdf5 !important;min-height:100dvh;}canvas{background:linear-gradient(180deg,#064e3b 0%,#022c22 65%,#052e16 100%) !important;border:2px solid #22c55e55 !important;box-shadow:0 18px 45px rgba(0,0,0,.55) !important;}`,
  },
  noturno: {
    label: 'Ambiente Noturno',
    css: `body{background:linear-gradient(180deg,#020617 0%,#0f172a 60%,#1e293b 100%) !important;color:#f1f5f9 !important;}`,
  },
  engracado: {
    label: 'Divertido / Cômico',
    css: `button,.card{border-radius:18px !important;font-weight:800 !important;transition:transform .16s cubic-bezier(.34,1.56,.64,1) !important;}button:hover{transform:scale(1.06) rotate(-1deg) !important;}`,
  },
  neon: {
    label: 'Neon / Cyberpunk',
    css: `body{background:#050214 !important;color:#f8fafc !important;}canvas,.card{border:1px solid #00f5d4 !important;box-shadow:0 0 20px rgba(0,245,212,.35),0 0 40px rgba(255,42,133,.18) !important;}button{border:1px solid #ff2a85 !important;box-shadow:0 0 12px rgba(255,42,133,.4) !important;}`,
  },
  congelante: {
    label: 'Glacial / Gelo',
    css: `body{background:linear-gradient(180deg,#082f49,#0c4a6e,#e0f2fe 160%) !important;color:#f0f9ff !important;}canvas{box-shadow:0 0 30px rgba(125,211,252,.35) !important;}`,
  },
  vulcanico: {
    label: 'Vulcânico / Lava',
    css: `body{background:linear-gradient(180deg,#1c0705,#450a0a,#7c2d12) !important;color:#fef2f2 !important;}canvas{border-color:#fb923c !important;box-shadow:0 0 30px rgba(249,115,22,.4) !important;}`,
  },
};

const ERROR_DIAGNOSES = [
  { rx: /cannot read properties of null|null\b.*addEventListener|null\b.*textContent/i, sig: 'Cannot read properties of null', cause: 'Seletor retornou null (ID/classe não existe ou script rodou antes do DOM carregar).', fix: 'Envolver acesso em `if (el)` ou `DOMContentLoaded` e conferir o ID exato no HTML.' },
  { rx: /is not a function/i, sig: 'is not a function', cause: 'Função inexistente, nome sobrescrito ou tipo inesperado.', fix: 'Validar `typeof fn === "function"` e conferir se o nome não foi sobrescrito por variável global.' },
  { rx: /is not defined/i, sig: 'is not defined', cause: 'Variável ou função usada fora do escopo ou sem declaração.', fix: 'Declarar antes do uso (ou em `window.*`) e checar maiúsculas/minúsculas.' },
  { rx: /unexpected token/i, sig: 'Unexpected token', cause: 'Chave, parêntese, aspa ou `;` fora de posição (ex.: `;` dentro de ternário).', fix: 'Balancear `{}`, `()`, `[]` e revisar a linha indicada e a anterior.' },
  { rx: /missing \)/i, sig: 'missing ) after argument list', cause: 'Vírgula faltando entre argumentos ou string/template não fechado.', fix: 'Fechar aspas/crase e completar o parêntese da chamada.' },
  { rx: /failed to fetch|\bcors\b/i, sig: 'Failed to fetch / CORS', cause: 'Servidor indisponível, URL incorreta ou cabeçalho Access-Control-Allow-Origin ausente.', fix: 'Usar proxy no backend, checar `resp.ok` e tratar falha com try/catch.' },
  { rx: /404\b|not found/i, sig: '404 Not Found', cause: 'Caminho de arquivo/asset incorreto ou diferença de maiúsculas/minúsculas.', fix: 'Confirmar caminho em `public/` ou embutir assets pequenos em Base64.' },
  { rx: /autoplay/i, sig: 'Autoplay bloqueado', cause: 'Navegador exige gesto do usuário antes de tocar áudio.', fix: 'Desbloquear AudioContext/Audio no primeiro `pointerdown`/`keydown` e usar `.play().catch(()=>{})`.' },
  { rx: /z-?index|atras de outro|coberto por overlay|nao clica/i, sig: 'Conflito de z-index / overlay', cause: 'Camada decorativa sem `pointer-events: none` ou stacking context incorreto.', fix: 'Aplicar `pointer-events: none` em overlays decorativos e `position: fixed; z-index: 9995` em modais.' },
  { rx: /fica preto|tela preta/i, sig: 'Tela preta', cause: 'Exceção JS interrompeu renderização inicial, fundo escuro sem conteúdo ou imagem inválida.', fix: 'Corrigir a primeira exceção no console e garantir fallback visual e `<canvas>` dimensionado.' },
  { rx: /travou|congelou|lento|travando|mais leve/i, sig: 'Desempenho / Travamento', cause: 'Excesso de partículas, `setInterval` não limpo ou `deltaTime` gigante.', fix: 'Usar `requestAnimationFrame`, limitar `dt <= 0.05`, pausar em aba oculta e reduzir partículas.' },
];

export function analyzeUserRequest(prompt, code = '', dbContext = null) {
  const raw = String(prompt || '').trim();
  const norm = normPt(raw);

  // Intenção principal
  let intent = 'adicionar_comportamento';
  if (/\b(explica|resume|o que faz|como funciona|estrutura)\b/.test(norm)) intent = 'explicar';
  else if (/\b(corrige|corrigir|arruma|conserta|bug|erro|nao funciona|fica preto|travou|nao responde|cannot read|is not a function|unexpected token|cors|404)\b/.test(norm)) intent = 'corrigir';
  else if (/\b(mais leve|roda melhor|otimiza|performance|travando|fps)\b/.test(norm)) intent = 'otimizar';
  else if (/\b(celular|mobile|responsivo|tablet|tela pequena)\b/.test(norm)) intent = 'adaptar';
  else if (/\b(cria|crie|faz|faca|inventa|monta)\b/.test(norm) && !code.trim()) intent = 'criar';
  else if (/\b(troca|muda|altera|deixa|parecer|estilo|visual|fundo|cenario|tema)\b/.test(norm)) intent = 'estilizar';

  // QUANDO (gatilhos / eventos)
  const triggers = [];
  if (/\b(morrer|morro|game\s*over|perder\s+todas|vida\s+chegar\s+a\s+zero|acabou\s+a\s+vida|derrotad[oa]|derrota|perder\s+o\s+jogo|quando\s+perder|ao\s+perder)\b/.test(norm)) triggers.push('game_over');
  if (/\b(vencer|vitoria|ganhar|chegar\s+na\s+meta|zerar|completar\s+fase|derrotar\s+o?\s*chefe)\b/.test(norm)) triggers.push('victory');
  if (/\b(perder\s+vida|tomar\s+dano|levou\s+dano|hit|machuc)\b/.test(norm)) triggers.push('life_lost');
  if (/\b(pegar|coletar|apanhar|recolher)\b/.test(norm) && /\b(chave|moeda|item|gema|estrela|ponto|bau|tesouro|arma)\b/.test(norm)) triggers.push('collect_item');
  if (/\b(enxerga|me\s+ver|me\s+virem|avistar|aproximar|alcance|visao)\b/.test(norm)) triggers.push('enemy_vision');
  if (/\b(perigo|vida\s+baixa|quase\s+morrendo|critico)\b/.test(norm)) triggers.push('danger_low_hp');
  if (/\b(mentir|enganar|reputacao|desconfiar)\b/.test(norm)) triggers.push('lie_to_npc');
  if (/\b(chover|chuva|tempestade|aleatoriamente)\b/.test(norm)) triggers.push('rain_event');
  if (/\b(clicar|ao\s+clicar|ao\s+tocar|apertar\s+no?\s*botao)\b/.test(norm)) triggers.push('click');
  if (triggers.length === 0) triggers.push('always');

  const primaryTrigger = triggers[0];

  // QUEM (personagem / entidade)
  let entity = null;
  if (/\b(mulher|moca|garota|menina|senhora)\b/.test(norm)) entity = 'woman_speaker';
  else if (/\b(velho|senhor|avo|anciao|narrador|mestre)\b/.test(norm)) entity = 'old_man';
  else if (/\b(homem|cara|rapaz|sujeito|pessoa|alguem|boneco|personagem)\b/.test(norm)) entity = 'man_speaker';
  else if (/\b(zumbi|zombie)\b/.test(norm)) entity = 'zombie';
  else if (/\b(robo|robot|cyborg)\b/.test(norm)) entity = 'robot';
  else if (/\b(mago|bruxo|feiticeiro)\b/.test(norm)) entity = 'wizard';
  else if (/\b(cavaleiro|guerreiro)\b/.test(norm)) entity = 'knight';
  else if (/\b(dragao|dragon)\b/.test(norm)) entity = 'dragon';
  else if (/\b(pirata)\b/.test(norm)) entity = 'pirate';
  else if (/\b(ninja)\b/.test(norm)) entity = 'ninja';
  else if (/\b(alien|marciano|et)\b/.test(norm)) entity = 'alien';
  else if (/\b(esqueleto|caveira)\b/.test(norm)) entity = 'skeleton';
  else if (/\b(fantasma|espirito|assombracao)\b/.test(norm)) entity = 'ghost';
  else if (/\b(soldado|marco|tarma|militar)\b/.test(norm)) entity = 'commando';
  else if (/\b(chefe|chefao|boss)\b/.test(norm)) entity = 'boss';
  else if (/\b(policial|guarda)\b/.test(norm)) entity = 'police';

  // Fala / texto de diálogo
  const wantsSpeech = /\b(falando|dizendo|fala|diz|gritando|comentando|zoando|zuando|zombando|mensagem|balao|aviso)\b/.test(norm) || Boolean(raw.match(/["“'‘][^"”'’]{2,80}["”'’]/));
  const speechText = extractSpeechText(raw, primaryTrigger);

  // Atmosfera / adjetivos criativos
  let atmosphere = null;
  if (/\b(assustador|terror|medo|horror|sombrio|macabro|sinistro)\b/.test(norm)) atmosphere = 'assustador';
  else if (/\b(futurista|sci-?fi|espacial|tecnologico)\b/.test(norm)) atmosphere = 'futurista';
  else if (/\b(arcade\s*antigo|parecer\s+antigo|retro|crt|anos\s*80|anos\s*90|pixel\s*antigo)\b/.test(norm)) atmosphere = 'arcade';
  else if (/\b(floresta|mata|selva|bosque)\b/.test(norm)) atmosphere = 'floresta';
  else if (/\b(noturn[oa]|noite|luar|escuro\s+noturno)\b/.test(norm)) atmosphere = 'noturno';
  else if (/\b(engracad[oa]|comic[oa]|divertid[oa]|zoeir[oa])\b/.test(norm)) atmosphere = 'engracado';
  else if (/\b(neon|cyberpunk)\b/.test(norm)) atmosphere = 'neon';
  else if (/\b(congelante|gelo|glacial|neve)\b/.test(norm)) atmosphere = 'congelante';
  else if (/\b(vulcanic[oa]|lava|inferno|brasa)\b/.test(norm)) atmosphere = 'vulcanico';

  // O QUÊ (ações compostas — podem coexistir várias no mesmo pedido!)
  const actions = [];
  const addAct = (a) => { if (!actions.includes(a)) actions.push(a); };

  if (entity && (wantsSpeech || primaryTrigger === 'game_over' || primaryTrigger === 'victory' || /\b(coloque|coloca|bota|mostra|aparec|exib|adiciona)\b/.test(norm))) {
    addAct('show_character_dialogue');
  }
  if (/\b(escurec|sombra\s+escura|overlay|apaga\s+o\s+fundo)\b/.test(norm) || (actions.includes('show_character_dialogue') && primaryTrigger === 'game_over')) {
    addAct('darken_overlay');
  }
  if (/\b(par[ae]\s+os?\s+inimig|par[ae]\s+o\s+jogo|congela|pausa)\b/.test(norm) || (actions.includes('show_character_dialogue') && primaryTrigger === 'game_over')) {
    addAct('pause_entities');
  }
  if (/\b(toca|som|audio|barulho|efeito\s+sonoro|fanfarra|buzina|grito)\b/.test(norm) || actions.includes('show_character_dialogue')) {
    addAct('play_sound_fx');
  }
  if (/\b(soma|ganha|adiciona|aumenta)\s*(?:\+?\d+\s*)?(?:pontos?|pts?|score|moedas?)\b/.test(norm)) {
    addAct('add_score');
  }
  if (/\b(abre\s+a\s+porta|destranca|libera\s+a\s+porta|abrir\s+portal)\b/.test(norm)) {
    addAct('open_door_state');
  }
  if (/\b(mostra\s+uma?\s+mensagem|exibe\s+aviso|toast|notifica|avisa)\b/.test(norm) || (primaryTrigger === 'collect_item' && !actions.includes('show_character_dialogue'))) {
    addAct('show_toast');
  }
  if (/\b(tentar\s+novamente|reinicia|jogar\s+de\s+novo|retry)\b/.test(norm) || primaryTrigger === 'game_over' || primaryTrigger === 'victory') {
    if (actions.includes('show_character_dialogue')) addAct('offer_retry');
  }
  if (/\b(confete|festa|comemora)\b/.test(norm)) addAct('confetti');
  if (/\b(chuva|chover|tempestade|gota)\b/.test(norm)) addAct('rain_particles');
  if (atmosphere) addAct('atmosphere_style');
  if (/\b(fisico|3d|tatil|afunda|reagir\s+como\s+se\s+fosse)\b/.test(norm) && /\b(botao|botoes|clicar)\b/.test(norm)) addAct('physical_button');
  if (/\b(zumbis?|inimigos?|monstros?)\b/.test(norm) && /\b(corr|persegu|enxerg|me\s+ver|ataca|aproxima)/.test(norm)) addAct('enemy_chase_behavior');
  if (/\b(aprender|aprende)\s+(?:o\s+)?(?:meu\s+)?padrao\b/.test(norm)) addAct('enemy_pattern_learner');
  if (/\b(mais\s+dificil|dificuldade\s+progressiva|conforme\s+eu\s+avanc|aumenta\s+dificuldade)\b/.test(norm)) addAct('progressive_difficulty');
  if (/\b(musica|trilha|som)\b/.test(norm) && /\b(intens[oa]|tens[oa]|perigo|aceler)\b/.test(norm)) addAct('danger_music');
  if (/\b(loja|shop|inventario|comprar\s+item)\b/.test(norm)) addAct('shop_inventory');
  if (/\b(missao\s+secreta|easter\s*egg|segredo|konami)\b/.test(norm)) addAct('mission_secret');
  if (/\b(cansad[oa]|fadiga|stamina|energia|exaust[oa])\b/.test(norm)) addAct('tired_character_state');
  if (/\b(reputacao|confianca|mentir|desconfiar)\b/.test(norm)) addAct('reputation_system');
  if (/\b(celular|mobile|responsivo|funcionar\s+no\s+celular|tela\s+pequena)\b/.test(norm)) addAct('mobile_responsive');

  // Parâmetro numérico (ex.: "soma 100 pontos")
  const scoreMatch = norm.match(/\b(?:soma|ganha|adiciona|aumenta)\s*\+?(\d{1,6})\s*(?:pontos?|pts?|score|moedas?)/);
  const scoreDelta = scoreMatch ? Math.min(100000, Number(scoreMatch[1])) : 10;

  // Diagnóstico de erro (se o usuário colar erro/sintoma)
  const matchedErrors = ERROR_DIAGNOSES.filter((e) => e.rx.test(raw));
  if (matchedErrors.length > 0 && intent === 'corrigir') addAct('auto_debug');

  // Restrições de preservação
  const preserveConstraints = [];
  if (/\b(nao\s+mexe|nao\s+altera|preserv|mantem|deixe?\s+igual|so\s+adicion|mude?\s+so|sem\s+apagar)\b/.test(norm)) {
    preserveConstraints.push('Preservar integralmente IDs, lógica, dados, inventário e comportamento não solicitado.');
  } else {
    preserveConstraints.push('Manter controles, estado e visual existentes intactos, aplicando camada modular isolada.');
  }

  // ONDE (alvo)
  let target = 'page';
  if (primaryTrigger === 'game_over') target = 'gameover_screen';
  else if (primaryTrigger === 'victory') target = 'victory_screen';
  else if (actions.includes('enemy_chase_behavior') || actions.includes('enemy_pattern_learner')) target = 'enemy';
  else if (actions.includes('tired_character_state')) target = 'player';
  else if (actions.includes('reputation_system')) target = 'npc';
  else if (actions.includes('physical_button')) target = 'button';
  else if (actions.includes('shop_inventory')) target = 'shop_inventory';
  else if (actions.includes('mobile_responsive')) target = 'mobile';
  else if (actions.includes('atmosphere_style')) target = 'page_style';
  else if (actions.includes('rain_particles')) target = 'visual_fx';

  const assumptions = [];
  if (actions.includes('show_character_dialogue') && !raw.match(/["“'‘]/)) {
    assumptions.push(`Sem texto entre aspas: usei fala adaptada "${speechText}" e sprite SVG procedural.`);
  }
  if (actions.includes('play_sound_fx') && !/\.mp3|\.wav|\.ogg/i.test(raw)) {
    assumptions.push('Sem arquivo MP3 enviado: usei síntese Web Audio offline (sem dependências externas).');
  }
  if (dbContext?.concepts?.length) {
    assumptions.push(`Conceitos consultados no .db: ${dbContext.concepts.slice(0, 4).map((c) => c.name).join(', ')}.`);
  }

  return {
    raw,
    intent,
    triggers,
    primaryTrigger,
    target,
    entity,
    wantsSpeech,
    speechText,
    atmosphere,
    scoreDelta,
    actions,
    preserveConstraints,
    matchedErrors,
    assumptions,
    isActionable: actions.length > 0,
  };
}

// =========================================================================
// 3. SÍNTESE SEGURA & MODULAR (HTML + CSS + JS sem XSS e sem duplicação)
// =========================================================================
function injectBeforeBodyClose(code, block) {
  if (/<\/body>/i.test(code)) return code.replace(/<\/body>/i, `${block}\n</body>`);
  return `${code}\n${block}`;
}

function injectIntoHead(code, block) {
  if (/<\/head>/i.test(code)) return code.replace(/<\/head>/i, `${block}\n</head>`);
  return `${block}\n${code}`;
}

function buildSfxHelperJs(kind = 'defeat') {
  if (kind === 'victory' || kind === 'coin') {
    const notes = kind === 'coin' ? '[[988,0,.07],[1319,.06,.16]]' : '[[523,0,.1],[659,.1,.1],[784,.2,.12],[1047,.32,.28]]';
    return `function __playSfx(){try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;var a=window.__FORJA_AC__||(window.__FORJA_AC__=new AC());if(a.state==='suspended')a.resume();var t=a.currentTime;${notes}.forEach(function(n){var o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.setValueAtTime(n[0],t+n[1]);g.gain.setValueAtTime(0.14,t+n[1]);g.gain.exponentialRampToValueAtTime(0.001,t+n[1]+n[2]);o.connect(g);g.connect(a.destination);o.start(t+n[1]);o.stop(t+n[1]+n[2]+0.02);});}catch(e){}}`;
  }
  // Som cômico de derrota ("trombeta triste" descendente)
  return `function __playSfx(){try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;var a=window.__FORJA_AC__||(window.__FORJA_AC__=new AC());if(a.state==='suspended')a.resume();var t=a.currentTime;[[392,0,.18],[370,.2,.18],[349,.4,.2],[311,.62,.45]].forEach(function(n){var o=a.createOscillator(),g=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(n[0],t+n[1]);if(n[1]>.5)o.frequency.linearRampToValueAtTime(260,t+n[1]+n[2]);g.gain.setValueAtTime(0.09,t+n[1]);g.gain.exponentialRampToValueAtTime(0.001,t+n[1]+n[2]);o.connect(g);g.connect(a.destination);o.start(t+n[1]);o.stop(t+n[1]+n[2]+0.02);});}catch(e){}}`;
}

export function synthesizeComposedPatch(code, plan, filename = 'index.html') {
  const src = String(code || '');
  let next = src;
  const changes = [];
  const steps = [];
  const addStep = (title, detail) => steps.push({ step: steps.length + 1, title, detail, status: 'done' });

  addStep(
    'Interpretação estruturada (Superbase)',
    `Intenção: ${plan.intent} · Quando: ${plan.primaryTrigger} · Onde: ${plan.target} · Ações: ${plan.actions.join(', ') || 'diagnóstico'}.`
  );

  // 1) Diagnóstico de erro (se aplicável)
  if (plan.matchedErrors.length > 0 && plan.actions.includes('auto_debug')) {
    const errList = plan.matchedErrors.map((e) => `**${e.sig}**: ${e.cause} Correção: ${e.fix}`);
    addStep('Diagnóstico de erro conhecido', errList.join(' | '));
    changes.push(`Diagnóstico identificado: ${errList.join(' ')}`);
    // Se HTML, aplica correções seguras automáticas (viewport, defer/null-guard note, pointer-events)
    if (/<html/i.test(next) && !/<meta\s[^>]*name=["']viewport["']/i.test(next)) {
      next = injectIntoHead(next, `  <meta name="viewport" content="width=device-width, initial-scale=1.0" />`);
      changes.push('Adicionado `<meta name="viewport">` responsivo.');
    }
  }

  // 2) Personagem falando em evento (Game Over / Vitória / Clique / Dano / Geral)
  if (plan.actions.includes('show_character_dialogue')) {
    const trigger = plan.primaryTrigger === 'victory' ? 'victory' : plan.primaryTrigger === 'click' ? 'click' : 'game_over';
    const mood = trigger === 'victory' ? 'happy' : trigger === 'game_over' ? 'sarcastic' : 'sarcastic';
    const charKey = plan.entity || 'man_speaker';
    const charArt = buildSpeakingCharacterSvg(charKey, mood);
    const safeMsgJson = safeJsJson(plan.speechText);
    const safeLabelJson = safeJsJson(charArt.name);
    const sfxKind = trigger === 'victory' ? 'victory' : 'defeat';
    const overlayId = `forja-comp-dialog-${trigger}`;

    // Evita duplicação caso o usuário peça de novo — atualiza apenas o bloco existente
    next = next.replace(new RegExp(`<!-- FORJA_COMP_DIALOG_${trigger}_START -->[\\s\\S]*?<!-- FORJA_COMP_DIALOG_${trigger}_END -->`, 'g'), '');

    const titleText = trigger === 'victory' ? 'VITÓRIA!' : trigger === 'game_over' ? 'GAME OVER' : 'MENSAGEM';
    const accent = trigger === 'victory' ? '#10b981' : '#ef4444';

    const snippet = `<!-- FORJA_COMP_DIALOG_${trigger}_START -->
<style id="forja-comp-dialog-css-${trigger}">
#${overlayId}{position:fixed;inset:0;z-index:9996;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,23,${plan.actions.includes('darken_overlay') ? '.82' : '.55'});backdrop-filter:blur(6px);font-family:system-ui,-apple-system,sans-serif;}
#${overlayId}.is-open{display:flex;animation:fjDlgIn .26s cubic-bezier(.16,1,.3,1);}
#${overlayId} .fj-card{width:min(460px,100%);background:#0f172a;color:#f8fafc;border:2px solid ${accent};border-radius:18px;padding:20px;box-shadow:0 24px 60px rgba(0,0,0,.6);display:flex;flex-direction:column;gap:14px;}
#${overlayId} .fj-row{display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:center;}
#${overlayId} .fj-avatar{width:112px;height:112px;image-rendering:pixelated;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.15);flex-shrink:0;animation:fjTalkBob .75s ease-in-out infinite;}
#${overlayId} .fj-bubble{flex:1;min-width:180px;position:relative;background:#ffffff;color:#0f172a;border-radius:16px;padding:14px 16px;font-weight:700;font-size:16px;line-height:1.35;box-shadow:0 8px 20px rgba(0,0,0,.25);}
#${overlayId} .fj-tag{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${accent};margin-bottom:4px;}
#${overlayId} .fj-actions{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;}
#${overlayId} button{border:none;border-radius:10px;padding:10px 16px;font:700 13px system-ui,sans-serif;cursor:pointer;min-height:42px;}
#${overlayId} .fj-primary{background:${accent};color:#fff;}
#${overlayId} .fj-ghost{background:rgba(255,255,255,.12);color:#f8fafc;}
@keyframes fjDlgIn{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}
@keyframes fjTalkBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@media(prefers-reduced-motion:reduce){#${overlayId}.is-open,#${overlayId} .fj-avatar{animation:none}}
</style>
<script id="forja-comp-dialog-js-${trigger}">
(function(){
  if(window.__FORJA_DLG_${trigger.toUpperCase()}_INIT__)return;
  window.__FORJA_DLG_${trigger.toUpperCase()}_INIT__=true;
  var MSG=${safeMsgJson};
  var CHAR_NAME=${safeLabelJson};
  var TRIGGER=${safeJsJson(trigger)};
  var shown=false;
  var PAUSE_GAME=${plan.actions.includes('pause_entities') ? 'true' : 'false'};
  var PLAY_SFX=${plan.actions.includes('play_sound_fx') ? 'true' : 'false'};
  var OFFER_RETRY=${plan.actions.includes('offer_retry') ? 'true' : 'false'};
  ${buildSfxHelperJs(sfxKind)}
  var el=document.createElement('div');
  el.id='${overlayId}';
  el.setAttribute('role','dialog');
  el.setAttribute('aria-modal','true');
  el.setAttribute('aria-label',${safeJsJson(titleText)});
  var card=document.createElement('div');card.className='fj-card';
  var row=document.createElement('div');row.className='fj-row';
  var img=document.createElement('img');img.className='fj-avatar';img.alt=CHAR_NAME;img.src='${charArt.dataUri}';
  var bubble=document.createElement('div');bubble.className='fj-bubble';
  var tag=document.createElement('div');tag.className='fj-tag';tag.textContent=${safeJsJson(titleText)}+' · '+CHAR_NAME;
  var speech=document.createElement('div');speech.textContent=MSG;
  bubble.append(tag,speech);row.append(img,bubble);
  var actions=document.createElement('div');actions.className='fj-actions';
  var voiceBtn=document.createElement('button');voiceBtn.type='button';voiceBtn.className='fj-ghost';voiceBtn.textContent='🔊 Ouvir fala';
  voiceBtn.onclick=function(){try{if(window.speechSynthesis){speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(MSG);u.lang='pt-BR';speechSynthesis.speak(u);}}catch(e){}};
  var closeBtn=document.createElement('button');closeBtn.type='button';closeBtn.className='fj-ghost';closeBtn.textContent='Fechar';
  function hide(){el.classList.remove('is-open');if(PAUSE_GAME)window.__FORJA_PAUSED__=false;try{window.speechSynthesis&&speechSynthesis.cancel();}catch(e){}}
  closeBtn.onclick=hide;
  actions.append(voiceBtn,closeBtn);
  if(OFFER_RETRY){
    var retryBtn=document.createElement('button');retryBtn.type='button';retryBtn.className='fj-primary';retryBtn.textContent='↻ Tentar novamente';
    retryBtn.onclick=function(){hide();shown=false;var rb=document.querySelector('[data-restart],#restart,#retry,.restart');if(rb&&rb!==retryBtn){rb.click();}else{location.reload();}};
    actions.appendChild(retryBtn);
  }
  card.append(row,actions);el.appendChild(card);document.body.appendChild(el);
  function show(customMsg){
    if(shown&&TRIGGER!=='click')return;
    shown=true;
    if(customMsg)speech.textContent=String(customMsg);
    if(PAUSE_GAME)window.__FORJA_PAUSED__=true;
    el.classList.add('is-open');
    if(PLAY_SFX)__playSfx();
  }
  window.__FORJA_RESET_DIALOG_${trigger.toUpperCase()}__=function(){shown=false;hide();};
  window.__FORJA_SHOW_CHARACTER_DIALOG__=show;
  addEventListener('keydown',function(e){if(e.key==='Escape'&&el.classList.contains('is-open'))hide();});
  if(TRIGGER==='game_over'){
    window.__FORJA_ON_GAME_OVER__=function(){show(MSG);};
    // Observa automaticamente telas de Game Over / derrota / vidas=0 em qualquer jogo HTML
    var checkDom=function(){
      if(shown)return;
      try{
        if(typeof window.gameOver==='boolean'&&window.gameOver){show(MSG);return;}
        if(typeof window.lives==='number'&&window.lives<=0){show(MSG);return;}
        if(typeof window.over==='boolean'&&window.over){show(MSG);return;}
        var txt=(document.body.innerText||'').toLowerCase();
        var visibleOv=document.querySelector('#go,#gameover,#game-over,.game-over,.gameover-screen,#ov');
        if(visibleOv){
          var cs=getComputedStyle(visibleOv);
          if(cs.display!=='none'&&cs.visibility!=='hidden'&&/game\s*over|fim\s+de\s+jogo|derrota|perdeu|voce\s+morreu/.test((visibleOv.innerText||'').toLowerCase())){show(MSG);return;}
        }
        if(/fim\s+de\s+jogo|game\s*over/.test(txt)&&document.querySelector('button[onclick*="reload"],button[id*="retry"],button[id*="restart"]')){
          var r=document.querySelector('button[onclick*="reload"],button[id*="retry"],button[id*="restart"]');
          if(r&&getComputedStyle(r).display!=='none'&&!el.contains(r)){show(MSG);}
        }
      }catch(e){}
    };
    setInterval(checkDom,250);
    // Observa também função showGameOver() se existir
    var mo=new MutationObserver(function(){checkDom();});
    mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class','hidden']});
  }else if(TRIGGER==='victory'){
    window.__FORJA_ON_VICTORY__=function(){show(MSG);};
    var checkWin=function(){
      if(shown)return;
      try{
        if(typeof window.won==='boolean'&&window.won){show(MSG);return;}
        var wEl=document.querySelector('#win,#victory,.victory,.win-screen');
        if(wEl&&getComputedStyle(wEl).display!=='none'){show(MSG);}
      }catch(e){}
    };
    setInterval(checkWin,280);
  }else if(TRIGGER==='click'){
    document.addEventListener('click',function(e){if(!el.contains(e.target)&&e.target.closest('button'))show(MSG);});
  }
})();
</script>
<!-- FORJA_COMP_DIALOG_${trigger}_END -->`;

    // Conecta também diretamente em variáveis locais típicas de jogos (let over=false / let lives=3 / function gameOver / function endGame)
    if (trigger === 'game_over') {
      if (/\b(?:gameOver|endGame|loseGame|die)\s*\([^)]*\)\s*\{/.test(next) && !next.includes('__FORJA_ON_GAME_OVER__')) {
        next = next.replace(/(\b(?:gameOver|endGame|loseGame|die)\s*\([^)]*\)\s*\{)/, `$1try{window.__FORJA_ON_GAME_OVER__&&window.__FORJA_ON_GAME_OVER__();}catch(e){}`);
      }
      if (/\b(?:over|gameOver|dead)\s*=\s*true\s*;/.test(next) && !next.includes('__FORJA_ON_GAME_OVER__')) {
        next = next.replace(/(\b(?:over|gameOver|dead)\s*=\s*true\s*;)/g, `$1try{window.__FORJA_ON_GAME_OVER__&&window.__FORJA_ON_GAME_OVER__();}catch(e){}`);
      }
      if (/\b(?:lives|vidas|hp)\s*<=\s*0\b/.test(next) && /\bover\s*=\s*true/.test(next) === false && !next.includes('__FORJA_ON_GAME_OVER__')) {
        next = next.replace(/(\bif\s*\(\s*(?:lives|vidas|hp)\s*<=\s*0[^)]*\)\s*\{)/, `$1try{window.__FORJA_ON_GAME_OVER__&&window.__FORJA_ON_GAME_OVER__();}catch(e){}`);
      }
    } else if (trigger === 'victory') {
      if (/\b(?:victory|winGame|showWin)\s*\([^)]*\)\s*\{/.test(next) && !next.includes('__FORJA_ON_VICTORY__')) {
        next = next.replace(/(\b(?:victory|winGame|showWin)\s*\([^)]*\)\s*\{)/, `$1try{window.__FORJA_ON_VICTORY__&&window.__FORJA_ON_VICTORY__();}catch(e){}`);
      }
    }

    next = injectBeforeBodyClose(next, snippet);
    addStep(
      `Diálogo de personagem (${charArt.name})`,
      `Acionado em "${trigger}" com fala segura (textContent): "${plan.speechText}", proteção contra duplicação, som Web Audio, pausa de entidades e botão Tentar novamente.`
    );
    changes.push(`Personagem **${charArt.name}** (SVG pixel-art HD) falando **"${plan.speechText}"** no evento \`${trigger}\`, com tela escurecida, som sintetizado, botão de voz opcional (\`SpeechSynthesis\`), pausa e reinício.`);
  }

  // 3) Coleta composta (som + N pontos + toast + abrir porta)
  if (plan.primaryTrigger === 'collect_item' && (plan.actions.includes('add_score') || plan.actions.includes('open_door_state') || plan.actions.includes('show_toast'))) {
    const marker = 'FORJA_COMP_COLLECT';
    if (!next.includes(marker)) {
      const snippet = `<!-- ${marker} -->
<script>
(function(){
  var delta=${plan.scoreDelta};
  var hasDoor=${plan.actions.includes('open_door_state') ? 'true' : 'false'};
  ${buildSfxHelperJs('coin')}
  var toast=document.createElement('div');
  toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');
  Object.assign(toast.style,{position:'fixed',top:'18px',left:'50%',transform:'translateX(-50%)',zIndex:9995,background:'rgba(15,23,42,.92)',color:'#fde047',padding:'8px 16px',borderRadius:'999px',font:'700 13px system-ui,sans-serif',opacity:'0',pointerEvents:'none',transition:'opacity .2s'});
  document.body.appendChild(toast);
  function showToast(msg){toast.textContent=msg;toast.style.opacity='1';clearTimeout(toast.__t);toast.__t=setTimeout(function(){toast.style.opacity='0';},2200);}
  var state={points:0,doorOpen:false};
  window.__FORJA_ON_COLLECT__=function(itemName){
    state.points+=delta;
    if(typeof window.score==='number')window.score+=delta;
    __playSfx();
    var msg='+'+delta+' pts'+(itemName?' ('+itemName+')':'');
    if(hasDoor&&!state.doorOpen){state.doorOpen=true;window.__FORJA_DOOR_OPEN__=true;msg+=' · 🚪 Porta aberta!';}
    showToast(msg);
  };
  var btn=document.createElement('button');btn.type='button';btn.textContent=hasDoor?'🗝 Coletar chave':'🪙 Coletar (+'+delta+')';
  Object.assign(btn.style,{position:'fixed',bottom:'16px',left:'16px',zIndex:9992,padding:'9px 14px',borderRadius:'10px',border:'1px solid #facc15',background:'#0f172a',color:'#fef08a',font:'700 12px system-ui,sans-serif',cursor:'pointer'});
  btn.onclick=function(){window.__FORJA_ON_COLLECT__(hasDoor?'Chave':'Moeda');};
  document.body.appendChild(btn);
})();
</script>`;
      next = injectBeforeBodyClose(next, snippet);
      changes.push(`Sistema composto de **coleta**: som Web Audio + **+${plan.scoreDelta} pontos** + aviso acessível (\`aria-live\`)${plan.actions.includes('open_door_state') ? ' + estado **porta aberta**' : ''} (hook \`window.__FORJA_ON_COLLECT__\`).`);
    }
  }

  // 4) Atmosfera / adjetivos criativos
  if (plan.atmosphere && ATMOSPHERE_PRESETS[plan.atmosphere]) {
    const preset = ATMOSPHERE_PRESETS[plan.atmosphere];
    const cssTag = `<style id="forja-comp-atmosphere">\n/* Atmosfera: ${preset.label} */\n${preset.css}\n</style>`;
    if (next.includes('id="forja-comp-atmosphere"')) {
      next = next.replace(/<style id="forja-comp-atmosphere">[\s\S]*?<\/style>/i, cssTag);
    } else {
      next = injectIntoHead(next, cssTag);
    }
    changes.push(`Atmosfera visual **${preset.label}** aplicada em CSS preservando toda a lógica e IDs existentes.`);
  }

  // 5) Chuva dinâmica aleatória (rAF + reduced-motion + pointer-events:none + visibilitychange)
  if (plan.actions.includes('rain_particles') && !next.includes('forja-comp-rain')) {
    const snippet = `<canvas id="forja-comp-rain" style="position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9981;"></canvas>
<script>
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var c=document.getElementById('forja-comp-rain'),x=c.getContext('2d');
  var drops=[],raining=true,active=true;
  function size(){c.width=innerWidth;c.height=innerHeight;}size();addEventListener('resize',size);
  for(var i=0;i<110;i++)drops.push({x:Math.random()*c.width,y:Math.random()*c.height,l:12+Math.random()*16,v:7+Math.random()*6});
  document.addEventListener('visibilitychange',function(){active=!document.hidden;});
  function schedule(){setTimeout(function(){raining=!raining;schedule();},(raining?10000:6000)+Math.random()*12000);}
  schedule();
  function tick(){
    if(active&&!window.__FORJA_PAUSED__){
      x.clearRect(0,0,c.width,c.height);
      if(raining){
        x.strokeStyle='rgba(147,197,253,0.45)';x.lineWidth=1.2;x.beginPath();
        for(var i=0;i<drops.length;i++){var d=drops[i];x.moveTo(d.x,d.y);x.lineTo(d.x-2,d.y+d.l);d.y+=d.v;d.x-=1.1;if(d.y>c.height){d.y=-20;d.x=Math.random()*(c.width+80);}}
        x.stroke();
      }
    }
    requestAnimationFrame(tick);
  }
  tick();
})();
</script>`;
    next = injectBeforeBodyClose(next, snippet);
    changes.push('Sistema de **chuva dinâmica aleatória** em Canvas leve (`pointer-events: none`, pausa automática em aba oculta e respeito a `prefers-reduced-motion`).');
  }

  // 6) Confete
  if (plan.actions.includes('confetti') && !next.includes('forja-comp-confetti')) {
    const snippet = `<script id="forja-comp-confetti">(function(){function burst(){var c=document.createElement('canvas');Object.assign(c.style,{position:'fixed',inset:0,pointerEvents:'none',zIndex:9997});c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);var x=c.getContext('2d'),cols=['#f43f5e','#facc15','#10b981','#38bdf8','#a855f7'];var p=Array.from({length:90},function(){return{x:Math.random()*c.width,y:-20-Math.random()*160,vy:2+Math.random()*4,vx:(Math.random()-.5)*3,s:5+Math.random()*6,c:cols[Math.floor(Math.random()*cols.length)]};});var f=0;(function loop(){x.clearRect(0,0,c.width,c.height);p.forEach(function(o){o.x+=o.vx;o.y+=o.vy;x.fillStyle=o.c;x.fillRect(o.x,o.y,o.s,o.s*.7);});if(++f<240)requestAnimationFrame(loop);else c.remove();})();}window.__FORJA_CONFETTI__=burst;if(${plan.primaryTrigger === 'always' ? 'true' : 'false'})burst();})();</script>`;
    next = injectBeforeBodyClose(next, snippet);
    changes.push('Efeito de **confete** integrado (`window.__FORJA_CONFETTI__`).');
  }

  // 7) Botão físico 3D + clique sonoro
  if (plan.actions.includes('physical_button') && !next.includes('forja-comp-physbtn')) {
    const css = `<style id="forja-comp-physbtn">button{box-shadow:0 6px 0 rgba(0,0,0,.45),0 10px 18px rgba(0,0,0,.22) !important;transition:transform .09s cubic-bezier(.34,1.56,.64,1),box-shadow .09s ease !important;transform:translateY(0);}button:hover{filter:brightness(1.06);}button:active{transform:translateY(4px) !important;box-shadow:0 2px 0 rgba(0,0,0,.45),0 3px 8px rgba(0,0,0,.18) !important;}</style>`;
    next = injectIntoHead(next, css);
    next = injectBeforeBodyClose(next, `<script>(function(){document.addEventListener('pointerdown',function(e){if(!e.target.closest('button'))return;try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;var a=window.__FORJA_AC__||(window.__FORJA_AC__=new AC());if(a.state==='suspended')a.resume();var o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=220;o.frequency.exponentialRampToValueAtTime(90,a.currentTime+.04);g.gain.setValueAtTime(.08,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.045);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.05);}catch(err){}});})();</script>`);
    changes.push('Botões transformados em **botões físicos 3D** com profundidade, deslocamento tátil ao pressionar e clique sonoro sutil.');
  }

  // 8) Perseguição por visão (IA de inimigos/zumbis)
  if (plan.actions.includes('enemy_chase_behavior') && !next.includes('forja-comp-chase')) {
    const snippet = `<script id="forja-comp-chase">
(function(){
  window.__FORJA_ENEMY_AI__={
    viewRange:240,
    chaseMultiplier:1.9,
    update:function(enemy,player,dt){
      var dx=(player.x||0)-(enemy.x||0),dy=(player.y||0)-(enemy.y||0);
      var dist=Math.hypot(dx,dy)||1;
      if(dist<this.viewRange){
        enemy.state='chase';
        var spd=(enemy.baseSpeed||enemy.speed||80)*this.chaseMultiplier;
        enemy.x+=dx/dist*spd*(dt||0.016);
        enemy.y+=dy/dist*spd*(dt||0.016);
      }else{enemy.state='patrol';}
      return enemy.state;
    }
  };
  var badge=document.createElement('div');badge.textContent='👁 IA Inimiga: visão ativa (240px)';
  Object.assign(badge.style,{position:'fixed',bottom:'12px',left:'12px',zIndex:9989,background:'rgba(127,29,29,.88)',color:'#fecaca',padding:'5px 10px',borderRadius:'8px',font:'600 11px system-ui,sans-serif',pointerEvents:'none'});
  document.body.appendChild(badge);
})();
</script>`;
    next = injectBeforeBodyClose(next, snippet);
    changes.push('**IA de perseguição por visão** adicionada (`window.__FORJA_ENEMY_AI__.update(enemy, player, dt)`): patrulha → perseguição acelerada (1.9×) ao entrar no raio de 240px.');
  }

  // 9) Inimigo aprende padrão do jogador
  if (plan.actions.includes('enemy_pattern_learner') && !next.includes('forja-comp-learner')) {
    const snippet = `<script id="forja-comp-learner">
(function(){
  var hist={left:0,right:0,up:0,down:0,action:0};
  var badge=document.createElement('div');
  Object.assign(badge.style,{position:'fixed',top:'12px',left:'50%',transform:'translateX(-50%)',zIndex:9989,background:'rgba(15,23,42,.88)',color:'#c084fc',padding:'5px 11px',borderRadius:'8px',font:'600 11px system-ui,sans-serif',pointerEvents:'none'});
  badge.textContent='🧠 IA aprendendo seu padrão…';document.body.appendChild(badge);
  addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A')hist.left++;
    else if(e.key==='ArrowRight'||e.key==='d'||e.key==='D')hist.right++;
    else if(e.key==='ArrowUp'||e.key==='w'||e.key==='W')hist.up++;
    else if(e.key==='ArrowDown'||e.key==='s'||e.key==='S')hist.down++;
    else if(e.key===' ')hist.action++;
    var best=Object.entries(hist).sort(function(a,b){return b[1]-a[1];})[0];
    window.__FORJA_PLAYER_PREDICTION__=best[0];
    badge.textContent='🧠 Padrão detectado: '+best[0].toUpperCase()+' ('+best[1]+'×)';
  });
})();
</script>`;
    next = injectBeforeBodyClose(next, snippet);
    changes.push('**Aprendizado de padrão do jogador** adicionado: analisa frequência de movimentos/ações e expõe `window.__FORJA_PLAYER_PREDICTION__`.');
  }

  // 10) Dificuldade progressiva
  if (plan.actions.includes('progressive_difficulty') && !next.includes('forja-comp-diff')) {
    const snippet = `<script id="forja-comp-diff">
(function(){
  var lvl=1,t=0;window.__FORJA_DIFFICULTY__=1;
  var b=document.createElement('div');
  Object.assign(b.style,{position:'fixed',top:'12px',right:'110px',zIndex:9989,background:'rgba(15,23,42,.88)',color:'#fbbf24',padding:'5px 10px',borderRadius:'8px',font:'700 11px system-ui,sans-serif',pointerEvents:'none'});
  b.textContent='⚡ Nível 1 (1.0×)';document.body.appendChild(b);
  setInterval(function(){if(window.__FORJA_PAUSED__||document.hidden)return;t+=1;var n=1+Math.floor(t/15);if(n!==lvl){lvl=n;window.__FORJA_DIFFICULTY__=Number((1+(lvl-1)*0.18).toFixed(2));b.textContent='⚡ Nível '+lvl+' ('+window.__FORJA_DIFFICULTY__+'×)';}},1000);
})();
</script>`;
    next = injectBeforeBodyClose(next, snippet);
    changes.push('Sistema de **dificuldade progressiva** adicionado (aumenta `window.__FORJA_DIFFICULTY__` automaticamente a cada 15s de jogo ativo).');
  }

  // 11) Música dinâmica por perigo
  if (plan.actions.includes('danger_music') && !next.includes('forja-comp-dangerbgm')) {
    const snippet = `<script id="forja-comp-dangerbgm">
(function(){
  var active=false,danger=false,timer=null;
  var btn=document.createElement('button');btn.type='button';btn.textContent='🎵 Trilha Dinâmica';
  Object.assign(btn.style,{position:'fixed',bottom:'12px',right:'12px',zIndex:9991,padding:'7px 11px',borderRadius:'9px',border:'1px solid #ef4444',background:'#0f172a',color:'#fecaca',font:'700 11px system-ui,sans-serif',cursor:'pointer'});
  function beat(){
    if(!active||document.hidden)return;
    try{
      var AC=window.AudioContext||window.webkitAudioContext;var a=window.__FORJA_AC__||(window.__FORJA_AC__=new AC());
      if(a.state==='suspended')a.resume();
      var o=a.createOscillator(),g=a.createGain();o.type=danger?'sawtooth':'sine';o.frequency.value=danger?110:75;
      g.gain.setValueAtTime(danger?.09:.04,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+(danger?.14:.22));
      o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.25);
    }catch(e){}
    timer=setTimeout(beat,danger?260:680);
  }
  window.__FORJA_SET_DANGER__=function(isDanger){danger=Boolean(isDanger);btn.textContent=active?(danger?'🔥 Perigo! (On)':'🎵 Trilha (On)'):'🎵 Trilha Dinâmica';};
  btn.onclick=function(){active=!active;clearTimeout(timer);btn.textContent=active?(danger?'🔥 Perigo! (On)':'🎵 Trilha (On)'):'🎵 Trilha Dinâmica';if(active)beat();};
  document.body.appendChild(btn);
})();
</script>`;
    next = injectBeforeBodyClose(next, snippet);
    changes.push('**Trilha sonora dinâmica de tensão** adicionada (acelera quando `window.__FORJA_SET_DANGER__(true)` é acionado; respeita bloqueio de autoplay).');
  }

  // 12) Loja + Inventário persistentes sem apagar dados existentes
  if (plan.actions.includes('shop_inventory') && !next.includes('forja-comp-shop')) {
    const snippet = `<script id="forja-comp-shop">
(function(){
  var KEY='forja_shop_inv_v1';
  var data={coins:150,items:[]};
  try{var saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved&&Array.isArray(saved.items))data=saved;}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){}}
  var catalog=[{id:'pocao',name:'Poção de Vida',price:40},{id:'escudo',name:'Escudo Extra',price:75},{id:'turbo',name:'Botas Turbo',price:100}];
  var btn=document.createElement('button');btn.type='button';btn.textContent='🛒 Loja ('+data.coins+')';
  Object.assign(btn.style,{position:'fixed',top:'12px',left:'12px',zIndex:9992,padding:'8px 12px',borderRadius:'10px',border:'1px solid #facc15',background:'#0f172a',color:'#fef08a',font:'700 12px system-ui,sans-serif',cursor:'pointer'});
  var panel=document.createElement('div');
  Object.assign(panel.style,{display:'none',position:'fixed',top:'56px',left:'12px',width:'min(280px,90vw)',zIndex:9993,background:'#0f172a',color:'#f8fafc',border:'1px solid #334155',borderRadius:'14px',padding:'12px',font:'12px system-ui,sans-serif',boxShadow:'0 18px 40px rgba(0,0,0,.5)'});
  function render(){
    btn.textContent='🛒 Loja ('+data.coins+')';
    panel.replaceChildren();
    var h=document.createElement('div');h.style.fontWeight='800';h.style.marginBottom='8px';h.textContent='Loja · Saldo: '+data.coins+' moedas';panel.appendChild(h);
    catalog.forEach(function(it){
      var row=document.createElement('div');Object.assign(row.style,{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'6px 0',borderBottom:'1px solid #1e293b'});
      var nm=document.createElement('span');nm.textContent=it.name+' ('+it.price+')';
      var bb=document.createElement('button');bb.type='button';
      var owned=data.items.includes(it.id);
      bb.textContent=owned?'✓ Seu':'Comprar';bb.disabled=owned||data.coins<it.price;
      Object.assign(bb.style,{padding:'4px 9px',borderRadius:'7px',border:'none',background:owned?'#15803d':'#2563eb',color:'#fff',cursor:bb.disabled?'default':'pointer',opacity:bb.disabled?'.6':'1'});
      bb.onclick=function(){if(owned||data.coins<it.price)return;data.coins-=it.price;data.items.push(it.id);save();render();};
      row.append(nm,bb);panel.appendChild(row);
    });
    var inv=document.createElement('div');inv.style.marginTop='8px';inv.style.color='#94a3b8';inv.textContent='Inventário: '+(data.items.length?data.items.join(', '):'vazio');panel.appendChild(inv);
  }
  btn.onclick=function(){panel.style.display=panel.style.display==='none'?'block':'none';render();};
  document.body.append(btn,panel);
  window.__FORJA_SHOP__=data;
})();
</script>`;
    next = injectBeforeBodyClose(next, snippet);
    changes.push('**Loja + Inventário persistentes** adicionados no `localStorage` sem apagar dados existentes (`window.__FORJA_SHOP__`).');
  }

  // 13) Missão secreta (código Konami / combo)
  if (plan.actions.includes('mission_secret') && !next.includes('forja-comp-secret')) {
    const snippet = `<script id="forja-comp-secret">
(function(){
  var seq=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight'],idx=0;
  var done=false;try{done=localStorage.getItem('forja_secret_done')==='1';}catch(e){}
  addEventListener('keydown',function(e){
    if(done)return;
    if(e.key===seq[idx]){idx++;if(idx===seq.length){done=true;try{localStorage.setItem('forja_secret_done','1');}catch(err){}var d=document.createElement('div');d.setAttribute('role','status');d.textContent='🏆 Missão Secreta Desbloqueada! (↑↑↓↓←→)';Object.assign(d.style,{position:'fixed',top:'20px',left:'50%',transform:'translateX(-50%)',zIndex:9997,background:'#facc15',color:'#0f172a',padding:'12px 20px',borderRadius:'12px',font:'800 14px system-ui,sans-serif',boxShadow:'0 16px 40px rgba(0,0,0,.4)'});document.body.appendChild(d);setTimeout(function(){d.remove();},4500);}}
    else{idx=0;}
  });
})();
</script>`;
    next = injectBeforeBodyClose(next, snippet);
    changes.push('**Missão secreta** adicionada (sequência `↑ ↑ ↓ ↓ ← →` com conquista salva no `localStorage`).');
  }

  // 14) Estado visual de cansaço / stamina
  if (plan.actions.includes('tired_character_state') && !next.includes('forja-comp-tired')) {
    const snippet = `<script id="forja-comp-tired">
(function(){
  var stamina=100;
  var wrap=document.createElement('div');
  Object.assign(wrap.style,{position:'fixed',bottom:'52px',left:'14px',zIndex:9989,width:'150px',background:'rgba(15,23,42,.85)',padding:'5px 8px',borderRadius:'8px',font:'600 10px system-ui,sans-serif',color:'#e2e8f0'});
  var lbl=document.createElement('div');lbl.textContent='Energia: 100%';
  var barBg=document.createElement('div');Object.assign(barBg.style,{height:'6px',background:'#334155',borderRadius:'999px',overflow:'hidden',marginTop:'3px'});
  var bar=document.createElement('div');Object.assign(bar.style,{height:'100%',width:'100%',background:'#22c55e',transition:'width .15s,background .2s'});
  barBg.appendChild(bar);wrap.append(lbl,barBg);document.body.appendChild(wrap);
  addEventListener('keydown',function(e){if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Shift'].includes(e.key))stamina=Math.max(0,stamina-2.2);});
  setInterval(function(){
    stamina=Math.min(100,stamina+1.2);
    bar.style.width=stamina+'%';
    bar.style.background=stamina>50?'#22c55e':stamina>25?'#f59e0b':'#ef4444';
    lbl.textContent=stamina<30?'😓 Cansado ('+Math.round(stamina)+'%)':'Energia: '+Math.round(stamina)+'%';
    var cv=document.querySelector('canvas');if(cv)cv.style.filter=stamina<30?'saturate(0.6) brightness(0.92)':'';
  },200);
})();
</script>`;
    next = injectBeforeBodyClose(next, snippet);
    changes.push('Estado visual de **cansaço / stamina** adicionado com barra de energia, aviso e dessaturação automática ao cansar.');
  }

  // 15) Sistema de reputação com NPC (verdade / mentira)
  if (plan.actions.includes('reputation_system') && !next.includes('forja-comp-reputation')) {
    const snippet = `<script id="forja-comp-reputation">
(function(){
  var KEY='forja_npc_rep_v1';var rep=70;
  try{var v=Number(localStorage.getItem(KEY));if(!Number.isNaN(v)&&localStorage.getItem(KEY)!==null)rep=v;}catch(e){}
  var box=document.createElement('div');
  Object.assign(box.style,{position:'fixed',bottom:'14px',right:'14px',zIndex:9992,width:'min(250px,88vw)',background:'#0f172a',color:'#f8fafc',border:'1px solid #334155',borderRadius:'12px',padding:'10px',font:'12px system-ui,sans-serif',boxShadow:'0 14px 30px rgba(0,0,0,.45)'});
  var title=document.createElement('div');title.style.fontWeight='800';
  var msg=document.createElement('div');msg.style.margin='6px 0';msg.style.color='#cbd5e1';
  var row=document.createElement('div');Object.assign(row.style,{display:'flex',gap:'6px'});
  var bOk=document.createElement('button');bOk.type='button';bOk.textContent='Verdade';
  var bLie=document.createElement('button');bLie.type='button';bLie.textContent='Mentir';
  [bOk,bLie].forEach(function(b){Object.assign(b.style,{flex:1,border:'none',borderRadius:'7px',padding:'6px',color:'#fff',fontWeight:'700',cursor:'pointer'});});
  bOk.style.background='#059669';bLie.style.background='#dc2626';
  function upd(note){
    rep=Math.max(0,Math.min(100,rep));
    try{localStorage.setItem(KEY,String(rep));}catch(e){}
    var mood=rep>=70?'Confiante':rep>=35?'Desconfiado':'Hostil';
    title.textContent='NPC · Reputação: '+rep+'/100 ('+mood+')';
    msg.textContent=note||(rep<40?'“Hmm… não acredito mais em você.”':'“Pode falar, estou ouvindo.”');
  }
  bOk.onclick=function(){rep+=10;upd('“Obrigado pela sinceridade.”');};
  bLie.onclick=function(){rep-=25;upd('“Isso parece mentira… estou desconfiando!”');};
  row.append(bOk,bLie);box.append(title,msg,row);document.body.appendChild(box);upd();
})();
</script>`;
    next = injectBeforeBodyClose(next, snippet);
    changes.push('Sistema de **reputação com NPC** adicionado (escolhas Verdade/Mentira, estados Confiante/Desconfiado/Hostil e persistência no `localStorage`).');
  }

  // 16) Adaptação responsiva mobile completa
  if (plan.actions.includes('mobile_responsive') && !next.includes('forja-comp-mobile')) {
    if (!/<meta\s[^>]*name=["']viewport["']/i.test(next)) {
      next = injectIntoHead(next, `  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />`);
    }
    const css = `<style id="forja-comp-mobile">html,body{max-width:100vw;overflow-x:hidden;touch-action:manipulation;}canvas{max-width:100vw !important;height:auto !important;}button{min-height:44px;min-width:44px;}</style>`;
    next = injectIntoHead(next, css);
    const dpad = `<script>(function(){if(!('ontouchstart' in window)&&innerWidth>820)return;var box=document.createElement('div');Object.assign(box.style,{position:'fixed',bottom:'max(14px,env(safe-area-inset-bottom))',left:'50%',transform:'translateX(-50%)',zIndex:9994,display:'flex',gap:'10px'});[['◀','ArrowLeft'],['▲','ArrowUp'],['▼','ArrowDown'],['▶','ArrowRight'],['Ação',' ']].forEach(function(p){var b=document.createElement('button');b.type='button';b.textContent=p[0];Object.assign(b.style,{minWidth:'48px',height:'48px',borderRadius:'12px',border:'1px solid rgba(255,255,255,.35)',background:'rgba(15,23,42,.8)',color:'#fff',font:'700 16px system-ui,sans-serif',touchAction:'none'});var f=function(d){dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{key:p[1],code:p[1]===' '?'Space':p[1],bubbles:true}));};b.onpointerdown=function(e){e.preventDefault();f(true);};b.onpointerup=b.onpointercancel=function(){f(false);};box.appendChild(b);});document.body.appendChild(box);})();</script>`;
    next = injectBeforeBodyClose(next, dpad);
    changes.push('Adaptação **mobile completa** aplicada: viewport com `safe-area`, proteção contra rolagem horizontal, canvas fluido e D-pad touch (48×48px).');
  }

  return {
    changed: next !== src || (plan.matchedErrors.length > 0 && plan.actions.includes('auto_debug')),
    code: next,
    changes,
    steps,
    plan,
    filename,
  };
}
