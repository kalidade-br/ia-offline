import { normalizePt } from './sqliteStore';
import type { PendingActionOption } from '../types';

/**
 * Motor offline avançado de compreensão de Português Brasileiro real:
 * - Gírias, abreviações de chat, erros comuns de digitação e letras repetidas ("siiim", "vermelhoooo")
 * - Mensagens longas/desabafos com múltiplas instruções encadeadas
 * - Extração inteligente de texto alvo mesmo sem aspas ("muda pra salve galera")
 * - Detecção robusta de confirmação, negação e escolha de opções ("1", "a primeira", "o texto", "ss bora")
 * - Aprendizado rápido local ("quando eu falar X quer dizer Y")
 */

const SLANG_MAP: Record<string, string> = {
  // Pronomes / pessoas / vocativos
  vc: 'voce',
  vcs: 'voces',
  ce: 'voce',
  oc: 'voce',
  oce: 'voce',
  tu: 'voce',
  mn: 'mano',
  mns: 'manos',
  bro: 'mano',
  brow: 'mano',
  parc: 'parceiro',
  mlk: 'moleque',
  cmg: 'comigo',
  ctg: 'contigo',
  // Conectivos / perguntas / abreviações
  pq: 'porque',
  prq: 'porque',
  pk: 'porque',
  oq: 'o que',
  q: 'que',
  k: 'que',
  tb: 'tambem',
  tbm: 'tambem',
  tmb: 'tambem',
  td: 'tudo',
  tdu: 'tudo',
  tds: 'todos',
  nd: 'nada',
  nda: 'nada',
  ngm: 'ninguem',
  aki: 'aqui',
  ak: 'aqui',
  hj: 'hoje',
  amnh: 'amanha',
  ontm: 'ontem',
  msg: 'mensagem',
  txt: 'texto',
  tx: 'texto',
  kd: 'cade',
  // Preposições
  pra: 'para',
  pro: 'para o',
  pros: 'para os',
  pras: 'para as',
  pf: 'por favor',
  pfv: 'por favor',
  pfvr: 'por favor',
  pls: 'por favor',
  plz: 'por favor',
  plis: 'por favor',
  // Verbos / gírias de ação
  ta: 'esta',
  to: 'estou',
  tou: 'estou',
  tava: 'estava',
  tamo: 'estamos',
  tamu: 'estamos',
  vamo: 'vamos',
  vamu: 'vamos',
  vambora: 'vamos',
  simbora: 'vamos',
  eh: 'e',
  soh: 'so',
  msm: 'mesmo',
  msmo: 'mesmo',
  dexa: 'deixa',
  decha: 'deixa',
  dexar: 'deixar',
  dxa: 'deixa',
  dx: 'deixa',
  fais: 'faz',
  fas: 'faz',
  faze: 'fazer',
  fzr: 'fazer',
  faco: 'faco',
  kero: 'quero',
  qr: 'quero',
  qro: 'quero',
  keria: 'queria',
  qria: 'queria',
  qur: 'quer',
  kr: 'quer',
  ker: 'quer',
  bota: 'coloca',
  botar: 'colocar',
  poe: 'coloca',
  poer: 'colocar',
  ponha: 'coloca',
  taca: 'coloca',
  mete: 'coloca',
  joga: 'coloca',
  ranca: 'tira',
  arranca: 'tira',
  arruma: 'corrige',
  arrumar: 'corrigir',
  conserta: 'corrige',
  mexe: 'altera',
  mexer: 'alterar',
  eskreve: 'escreve',
  escrev: 'escreve',
  eskrito: 'escrito',
  scrito: 'escrito',
  muda: 'muda',
  mud: 'muda',
  trok: 'troca',
  troka: 'troca',
  trokar: 'trocar',
  apga: 'apaga',
  apg: 'apaga',
  rmv: 'remove',
  remv: 'remove',
  add: 'adiciona',
  adic: 'adiciona',
  adicona: 'adiciona',
  adc: 'adiciona',
  centra: 'centraliza',
  centraliz: 'centraliza',
  zentraliza: 'centraliza',
  aument: 'aumenta',
  dimin: 'diminui',
  // Afirmações / negações
  ss: 'sim',
  sm: 'sim',
  si: 'sim',
  sii: 'sim',
  uhum: 'sim',
  uhuum: 'sim',
  aham: 'sim',
  aha: 'sim',
  pdm: 'pode',
  pd: 'pode',
  pdc: 'pode crer',
  pdcre: 'pode crer',
  podecre: 'pode crer',
  ctz: 'certeza',
  clr: 'claro',
  clro: 'claro',
  blz: 'beleza',
  blza: 'beleza',
  flw: 'falou',
  vlw: 'valeu',
  obg: 'obrigado',
  obgd: 'obrigado',
  tmj: 'estamos juntos',
  nn: 'nao',
  naum: 'nao',
  nao: 'nao',
  nop: 'nao',
  nope: 'nao',
  nops: 'nao',
  nunk: 'nunca',
  ndv: 'nada a ver',
  // Cores e estilos com erro/gíria
  vermelhu: 'vermelho',
  vermelo: 'vermelho',
  vermeio: 'vermelho',
  vermelha: 'vermelha',
  vrml: 'vermelho',
  vrm: 'vermelho',
  azull: 'azul',
  azulzim: 'azul',
  azulzinho: 'azul',
  verdim: 'verde',
  verdinho: 'verde',
  pretim: 'preto',
  pretinho: 'preto',
  brancu: 'branco',
  branquim: 'branco',
  amarelu: 'amarelo',
  amarelinho: 'amarelo',
  roxu: 'roxo',
  roxinho: 'roxo',
  rosinha: 'rosa',
  laranj: 'laranja',
  douradu: 'dourado',
  bunitu: 'bonito',
  bunito: 'bonito',
  bonitim: 'bonito',
  bunitinho: 'bonito',
  daora: 'legal',
  dahora: 'legal',
  brabo: 'excelente',
  braba: 'excelente',
  sinistro: 'incrivel',
  maneiro: 'legal',
  loko: 'louco',
  doido: 'legal',
  slk: 'nossa',
  seloko: 'nossa',
  mds: 'meu deus',
  tlg: 'entendeu',
  tlgd: 'entendeu',
  meiao: 'meio',
  pequeninim: 'pequeno',
  pequenininho: 'pequeno',
  pekeno: 'pequeno',
  grnde: 'grande',
  giga: 'gigante',
  grossao: 'negrito',
  bold: 'negrito',
  cor: 'cor',
  fndo: 'fundo',
  fnd: 'fundo',
  bck: 'fundo',
  bg: 'fundo',
  // Termos vagos que se referem ao conteúdo/app
  bagulho: 'coisa',
  bagui: 'coisa',
  treco: 'coisa',
  troco: 'coisa',
  parada: 'coisa',
  negocio: 'coisa',
  negoc: 'coisa',
  // Termos de jogo
  btn: 'botao',
  btns: 'botoes',
  botom: 'botao',
  botaum: 'botao',
  botaos: 'botoes',
  ctl: 'controle',
  ctrls: 'controles',
  cntrl: 'controle',
  infinito: 'ilimitado',
  infinita: 'ilimitada',
  godmode: 'imortal',
  chefao: 'chefe',
  // Abreviações extras de escrita rápida
  c: 'com',
  s: 'sim',
  n: 'nao',
  d: 'de',
  p: 'para',
  // Erros comuns em palavras de ação / HTML
  hellow: 'hello',
  word: 'word', // preservado (pode ser "hello word"!)
  worl: 'world',
  scrpt: 'script',
  htm: 'html',
  javascrip: 'javascript',
  coloca: 'coloca',
  sujestao: 'sugestao',
  sujestoes: 'sugestoes',
  sujestaos: 'sugestoes',
  pnta: 'pinta',
  pntar: 'pintar',
  alteracao: 'alteracao',
  alteracoes: 'alteracoes',
};

const FRUSTRATION_RX =
  /\b(odio|raiva|porra|caralho|carai|krl|crl|merda|bosta|pqp|puta|burr[ao]|idiota|lixo|horrivel|pessimo|pessima|pior|desist[io]|desistir|ultima\s+tentativa|saco|chega|nao\s+sabe\s+(?:de\s+)?nada|nao\s+entende\s+nada|nao\s+consegue\s+entender|ta\s+dificil|mais\s+facil\s+(?:usar|fazer)\s+a\s+mao|pelo\s+amor\s+de\s+deus|aff+|mds|slk|que\s+saco|que\s+raiva|inutil)\b/i;

export interface NormalizedUtterance {
  original: string;
  quoteProtected: string;
  quotes: string[];
  expanded: string;
  norm: string;
  slangReplacements: { from: string; to: string }[];
  hasFrustration: boolean;
  isLongMessage: boolean;
  clauses: string[];
}

export function collapseElongations(text: string): string {
  // Não colapsa dentro de URLs, hex codes ou sequências numéricas
  return text.replace(/([a-zA-ZÀ-ÿ])\1{2,}/g, (match, ch: string) => {
    const lower = ch.toLowerCase();
    // Preserva "ss" / "rr" se for meio de palavra, mas 3+ letras repetidas -> 1 (ou 2 para r/s? melhor 1 em gírias)
    if (lower === 'r' || lower === 's') return ch + ch;
    return ch;
  });
}

/**
 * Protege trechos entre aspas ("" '' “” ‘’ ``) para que gírias/typos sejam corrigidos
 * FORA das aspas sem NUNCA alterar o texto exato que o usuário pediu para escrever!
 */
export function protectQuotes(raw: string): { masked: string; quotes: string[] } {
  const quotes: string[] = [];
  const masked = raw.replace(/(["“”`])([^"“”`]+)(["“”`])|(\B'([^']+)'\B)/g, (full, _o1, inner1, _c1, _full2, inner2) => {
    const content = inner1 ?? inner2 ?? '';
    if (!content) return full;
    const idx = quotes.length;
    quotes.push(content);
    return `"__FORJA_Q${idx}__"`;
  });
  return { masked, quotes };
}

export function restoreQuotes(text: string, quotes: string[]): string {
  return text.replace(/"?__FORJA_Q(\d+)__"?/g, (_, idxStr: string) => {
    const idx = Number(idxStr);
    return idx >= 0 && idx < quotes.length ? `"${quotes[idx]}"` : '';
  });
}

/**
 * Remove frases puramente emocionais/preenchimento (mas preserva instruções reais!).
 */
function stripConversationalFiller(raw: string): string {
  let s = raw.trim();
  // Remove barras de saudação/vocativo/desabafo no começo da frase se houver um comando depois
  const leadRx =
    /^(?:(?:oi+|ol[aá]+|opa+|e\s*a[ií]+|fala+|salve+|ei+|oh+|mano+|cara+|bro+|brow+|velho+|amig[oa]+|forja|pfv?|por\s+favor|pls?|plz|escuta|olha|escuta\s+aqui|olha\s+aqui|presta\s+aten[çc][aã]o|por\s+favor|pelo\s+amor\s+de\s+deus|meu\s+deus|caralho|carai|porra|pqp|aff+|nossa|s[eé]rio|na\s+moral|de\s+boa|tipo\s+assim|tipo|ent[aã]o|bom|bem|seguinte|segura|calma)[,!.\s]*)+/i;
  const stripped = s.replace(leadRx, '').trim();
  // Só aceita o strip se sobrou algo substancial
  if (stripped.length >= 3) s = stripped;
  return s;
}

/**
 * Quebra textos longos / parágrafos em cláusulas acionáveis independentes.
 */
export function splitLongUtteranceIntoClauses(raw: string): string[] {
  const { masked, quotes } = protectQuotes(raw);
  const actionVerb =
    '(?:coloca|coloque|bota|bote|muda|mude|troca|troque|deixa|deixe|adiciona|adicione|pinta|pinte|centraliza|centralize|aumenta|aumente|diminui|diminua|tira|tire|apaga|apague|remove|remova|escreve|escreva|poe|p[oõ]e|faz|faca|fa[çc]a|altera|altere)';
  const splitRx = new RegExp(
    `(?:\\r?\\n+|[;]+|(?<=[.!?])\\s+|\\s+(?:e\\s+tamb[eé]m|al[eé]m\\s+disso|outra\\s+coisa|aproveita\\s+e|depois\\s+(?:disso\\s+)?|e\\s+ainda|mas\\s+antes|mas\\s+agora)\\s+|,\\s*(?=(?:e\\s+)?${actionVerb}\\b)|\\s+(?:e|mas)\\s+(?=${actionVerb}\\b))`,
    'i'
  );
  const rawParts = masked
    .split(splitRx)
    .map((p, idx) => {
      const cleaned = idx > 0 ? p.replace(/^(?:e|mas)\s+/i, '') : p;
      return restoreQuotes(cleaned, quotes).trim();
    })
    .filter((p) => p.length >= 2);

  return rawParts.length > 0 ? rawParts : [raw.trim()];
}

export function normalizeBrazilianInput(raw: string): NormalizedUtterance {
  const original = raw.trim();
  const { masked, quotes } = protectQuotes(original);
  const slangReplacements: { from: string; to: string }[] = [];

  // 1. Substitui abreviações multi-palavra comuns primeiro
  let pre = masked
    .replace(/\bp\/\s*/gi, 'para ')
    .replace(/\bc\/\s*/gi, 'com ')
    .replace(/\bs\/\s*/gi, 'sem ')
    .replace(/\bp\s+mim\b/gi, 'para mim')
    .replace(/\bpra\s+mim\b/gi, 'para mim')
    .replace(/\bc\s+ctz\b/gi, 'com certeza')
    .replace(/\bcom\s+ctz\b/gi, 'com certeza')
    .replace(/\bpor\s+fvr\b/gi, 'por favor')
    .replace(/\bnao\s+ta\b/gi, 'nao esta')
    .replace(/\bta\s+bom\b/gi, 'esta bom')
    .replace(/\bta\s+otimo\b/gi, 'esta otimo')
    .replace(/\bnd\s+a\s+ver\b/gi, 'nada a ver')
    .replace(/\bnada\s+haver\b/gi, 'nada a ver')
    .replace(/\bq\s+eu\s+kero\b/gi, 'que eu quero')
    .replace(/\bq\s+eu\s+quero\b/gi, 'que eu quero')
    .replace(/\bvc\s+pd\b/gi, 'voce pode')
    .replace(/\bpd\s+faze\b/gi, 'pode fazer')
    .replace(/\bpd\s+ser\b/gi, 'pode ser')
    .replace(/\bfaz\s+ai\b/gi, 'faz')
    .replace(/\bmanda\s+bala\b/gi, 'pode fazer')
    .replace(/\bmanda\s+ver\b/gi, 'pode fazer')
    .replace(/\bso\s+escreve\b/gi, 'somente escreve')
    .replace(/\bso\s+escrito\b/gi, 'somente escrito')
    .replace(/\bso\s+o\s+texto\b/gi, 'somente o texto')
    .replace(/\bso\s+texto\b/gi, 'somente texto');

  // 2. Tokeniza preservando pontuação e placeholders __FORJA_Q#__
  const tokens = pre.split(/(\s+)/);
  const outTokens: string[] = [];
  for (const tok of tokens) {
    if (/^\s+$/.test(tok) || tok.includes('__FORJA_Q')) {
      outTokens.push(tok);
      continue;
    }
    const m = tok.match(/^([^a-zA-ZÀ-ÿ0-9]*)([a-zA-ZÀ-ÿ0-9]+)([^a-zA-ZÀ-ÿ0-9]*)$/);
    if (!m) {
      outTokens.push(tok);
      continue;
    }
    const [, lead, word, trail] = m;
    // Não altera códigos hex, números ou extensões
    if (/^\d+$/.test(word) || (lead === '#' && /^[0-9a-fA-F]{3,8}$/.test(word))) {
      outTokens.push(tok);
      continue;
    }
    const collapsed = collapseElongations(word);
    const normWord = normalizePt(collapsed);

    // Só expande "s", "n", "c", "p", "d" quando fazem sentido no contexto (evita quebrar "s" solto dentro de frase técnica)
    if (normWord === 's' && tokens.filter((t) => !/^\s+$/.test(t)).length > 3) {
      outTokens.push(tok);
      continue;
    }
    if (normWord === 'n' && tokens.filter((t) => !/^\s+$/.test(t)).length > 3) {
      outTokens.push(`${lead}nao${trail}`);
      slangReplacements.push({ from: word, to: 'nao' });
      continue;
    }

    const mapped = SLANG_MAP[normWord];
    if (mapped && normalizePt(mapped) !== normWord) {
      slangReplacements.push({ from: word, to: mapped });
      outTokens.push(`${lead}${mapped}${trail}`);
    } else if (collapsed !== word) {
      slangReplacements.push({ from: word, to: collapsed });
      outTokens.push(`${lead}${collapsed}${trail}`);
    } else {
      outTokens.push(tok);
    }
  }

  const expandedMasked = outTokens.join('').replace(/\s+/g, ' ').trim();
  const expanded = restoreQuotes(expandedMasked, quotes);
  const norm = normalizePt(expanded);
  const hasFrustration = FRUSTRATION_RX.test(norm);
  const wordCount = original.split(/\s+/).filter(Boolean).length;
  const isLongMessage = wordCount >= 18 || original.length >= 110;
  const clauses = splitLongUtteranceIntoClauses(expanded);

  return {
    original,
    quoteProtected: expandedMasked,
    quotes,
    expanded,
    norm,
    slangReplacements,
    hasFrustration,
    isLongMessage,
    clauses,
  };
}

/**
 * Detecta confirmações naturais mesmo com gírias, alongamentos, vocativos e pontuação:
 * Ex.: "sim", "ss bora!", "pode fazer mano", "isso mesmo pfv", "siiiiim", "vai lá", "uhum faz"
 * Cuidado: "pode deixar assim" NÃO é confirmação de mudança!
 */
export function isNaturalConfirmation(raw: string): boolean {
  const n = normalizeBrazilianInput(raw);
  const clean = n.norm
    .replace(/[!?.,;:'"()…]+/g, ' ')
    .replace(/\b(?:mano|cara|bro|parceiro|velho|amig[oa]|forja|por\s+favor|ai|ae|agora|ja|logo|mesmo|entao|pfv?|tipo|ne|uai)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!clean) return false;
  // "pode deixar assim" / "deixa como esta" / "nao" -> NÃO é confirmação de edição
  if (/\b(nao|deixa(?:r)?\s+assim|como\s+esta|sem\s+mudar|cancela|esquece|errado|parar|para)\b/.test(n.norm)) {
    return false;
  }

  return /^(?:(?:sim|ss|isso|claro|beleza|ok|okay)\s+)?(?:sim|ss|isso|eh\s+isso|e\s+isso|isso\s+ai|pode|pode\s+ser|pode\s+fazer|pode\s+aplicar|pode\s+trocar|pode\s+mudar|pode\s+criar|pode\s+mandar|pode\s+ir|pode\s+crer|faz|faz\s+isso|faca|faca\s+isso|aplica|aplica\s+isso|executa|manda|manda\s+ver|manda\s+bala|bora|vamos|ok|okay|beleza|fechou|fecho|claro|claro\s+que\s+sim|com\s+certeza|certeza|exato|exatamente|correto|quero|quero\s+sim|eu\s+quero|confirmo|concordo|vai|vai\s+la|dale|demoro|show|top|perfeito|positivo|positiva|otimo|muito\s+bem|feito|taca\s+pau|manda\s+esse|esse\s+mesmo|essa\s+mesma|faz\s+esse|faz\s+ela|faz\s+ele|aproveita\s+e\s+faz|faz\s+tudo)$/.test(
    clean
  );
}

/**
 * Detecta rejeição / cancelamento natural a uma proposta pendente.
 */
export function isNaturalRejection(raw: string): boolean {
  const n = normalizeBrazilianInput(raw);
  const clean = n.norm
    .replace(/[!?.,;:'"()…]+/g, ' ')
    .replace(/\b(?:mano|cara|bro|parceiro|velho|amig[oa]|forja|por\s+favor|ai|ae|obrigado|valeu)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return /^(?:nao|n|agora\s+nao|(?:pode\s+)?deixa(?:r)?|(?:pode\s+)?deixa(?:r)?\s+quieto|(?:pode\s+)?deixa(?:r)?\s+assim|(?:pode\s+)?deixa(?:r)?\s+como\s+esta|cancela|cancelar|esquece|melhor\s+nao|nao\s+precisa|nao\s+quero|negativo|desisto|desiste|para|parar|pula|nada)$/.test(
    clean
  );
}

/**
 * Resolve escolha do usuário quando o assistente acabou de apresentar opções numeradas/nomeadas.
 */
export function matchPendingOption(
  raw: string,
  options: PendingActionOption[]
): PendingActionOption | null {
  if (!options || options.length === 0) return null;
  const n = normalizeBrazilianInput(raw);
  const clean = n.norm.replace(/[!?.,;:'"()…]+/g, ' ').trim();

  // Escolha por número: "1", "opção 1", "a 1", "numero 2"
  const numMatch = clean.match(/^(?:a\s+|o\s+|opcao\s+|numero\s+|item\s+|escolho\s+(?:a\s+|o\s+)?)?([1-9])$/);
  if (numMatch) {
    const idx = Number(numMatch[1]) - 1;
    if (idx >= 0 && idx < options.length) return options[idx];
  }

  // Escolha por ordinal
  const ordinals: Array<[RegExp, number]> = [
    [/\b(primeir[ao]|1[ao])\b/, 0],
    [/\b(segund[ao]|2[ao])\b/, 1],
    [/\b(terceir[ao]|3[ao])\b/, 2],
    [/\b(quart[ao]|4[ao])\b/, 3],
    [/\b(quint[ao]|5[ao])\b/, 4],
  ];
  for (const [rx, idx] of ordinals) {
    if (rx.test(clean) && idx < options.length && clean.split(/\s+/).length <= 4) {
      return options[idx];
    }
  }

  // Escolha por correspondência direta de palavras-chave do label da opção
  const userTokens = clean.split(/\s+/).filter((t) => t.length >= 3);
  if (userTokens.length === 0) return null;

  let best: { opt: (typeof options)[number]; score: number } | null = null;
  for (const opt of options) {
    const optNorm = normalizePt(opt.label);
    const optTokens = optNorm.split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
    if (optNorm === clean) return opt;
    if (clean.length >= 4 && optNorm.includes(clean)) {
      const score = clean.length / Math.max(1, optNorm.length) + 0.5;
      if (!best || score > best.score) best = { opt, score };
      continue;
    }
    const hits = userTokens.filter((t) => optTokens.some((ot) => ot === t || (t.length >= 4 && ot.startsWith(t.slice(0, 4)))));
    if (hits.length > 0 && clean.split(/\s+/).length <= 6) {
      const score = hits.length / Math.max(1, userTokens.length);
      if (!best || score > best.score) best = { opt, score };
    }
  }
  return best && best.score >= 0.55 ? best.opt : null;
}

/**
 * Extrai o texto principal visível do HTML aberto (h1, h2, p, ou texto direto do body).
 */
export function extractPrimaryVisibleText(html: string): string {
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1) {
    const t = h1[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (t) return t;
  }
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (title) {
    const t = title[1].replace(/<[^>]+>/g, '').trim();
    if (t) return t;
  }
  const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (body) {
    const stripped = body[1]
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (stripped) return stripped.slice(0, 120);
  }
  return '';
}

/**
 * Extrai intenções de troca de texto livre MESMO SEM aspas e MESMO no meio de frases informais/longas!
 * Ex.:
 *  - "troca o texto para salve galera" -> { mode: 'replace_all', toText: 'salve galera' }
 *  - "muda pra boa noite" -> { mode: 'replace_all', toText: 'boa noite' }
 *  - "quero que fique escrito bem vindo" -> { mode: 'replace_all', toText: 'bem vindo' }
 *  - "em vez de Hello World coloca Oi Mundo" -> { mode: 'replace_pair', fromText: 'Hello World', toText: 'Oi Mundo' }
 *  - "tira o (Olá, Mundo!) e deixa só Hello" -> { mode: 'replace_pair', fromText: '(Olá, Mundo!)', toText: 'Hello' }
 *  - "escreve assim: bom dia" -> { mode: 'replace_all', toText: 'bom dia' }
 */
export type ExtractedTextIntent =
  | { mode: 'replace_pair'; fromText: string; toText: string }
  | { mode: 'replace_all'; toText: string }
  | { mode: 'remove_substring'; targetText: string }
  | null;

const NON_TEXT_DEST =
  /^(?:vermelh[ao]|azul|verde|amarel[ao]|rox[ao]|violeta|rosa|laranja|ciano|pret[ao]|branc[ao]|cinza|dourad[ao]|neon|escur[ao]|clar[ao]|basico|basica|simples|padrao|minimalista|moderno|bonit[ao]|lindo|top|legal|centralizad[ao]|meio|centro|direita|esquerda|negrito|italico|maior|menor|grande|pequeno|gigante|html\s+puro|somente\s+texto|so\s+texto|texto\s+puro|isso|aqui|la|ai|ele|ela|cima|baixo|embaixo|topo|rodape|tema\s+\w+|modo\s+\w+|cor\s+\w+|fundo\s+\w+)$/i;

function cleanExtractedText(s: string): string {
  return s
    .trim()
    .replace(/^["“”‘’'`]+|["“”‘’'`]+$/g, '')
    // Remove caudas comuns de estilo/cor/educação se não estiverem dentro de aspas
    .replace(/\s+(?:por\s+favor|pfv?|na\s+tela|ai|ae|aqui|agora|em\s+(?:vermelho|azul|verde|preto|branco|amarelo|roxo|rosa|laranja)|na\s+cor\s+\S+|com\s+(?:cor|fundo|letra|fonte)\s+.*|centralizad[ao].*)$/i, '')
    .replace(/^["“”‘’'`]+|["“”‘’'`]+$/g, '')
    .replace(/\s+$/g, '')
    .trim();
}

export function extractNaturalTextIntent(raw: string): ExtractedTextIntent {
  const cleaned = stripConversationalFiller(raw);

  // 1. Par entre aspas: "X" por/para "Y"
  const quotedPair = cleaned.match(/["“”'‘`]([^"“”'‘`]+)["“”'‘`]\s+(?:por|para|pra|pro)\s+["“”'‘`]([^"“”'‘`]+)["“”'‘`]/i);
  if (quotedPair) {
    return { mode: 'replace_pair', fromText: quotedPair[1].trim(), toText: quotedPair[2].trim() };
  }

  // 2. "em vez de X coloca/bota/escreve Y"
  const insteadRx = cleaned.match(
    /(?:em\s+vez\s+de|no\s+lugar\s+de|ao\s+inv[eé]s\s+de)\s+["“”'‘`]?([^"“”'‘`,;]+?)["“”'‘`]?\s+(?:coloca|coloque|bota|bote|p[oõ]e|escreve|escreva|deixa|deixe|usa|use|muda\s+para|troca\s+para)\s+["“”'‘`]?(.+?)["“”'‘`]?$/i
  );
  if (insteadRx && insteadRx[1].trim() && insteadRx[2].trim()) {
    return { mode: 'replace_pair', fromText: insteadRx[1].trim(), toText: cleanExtractedText(insteadRx[2]) };
  }

  // 3. "tira X e deixa/coloca/bota Y"
  const removeAndSetRx = cleaned.match(
    /(?:tira|tire|remove|remova|apaga|apague|deleta|delete)\s+(?:o\s+|a\s+|esse\s+|essa\s+)?["“”'‘`]?(.+?)["“”'‘`]?\s+e\s+(?:deixa|deixe|coloca|coloque|bota|bote|p[oõ]e|escreve|escreva)\s+(?:s[oó]\s+|apenas\s+|somente\s+)?(?:escrito\s+)?["“”'‘`]?(.+?)["“”'‘`]?$/i
  );
  if (removeAndSetRx) {
    const fromPart = removeAndSetRx[1].trim();
    const toPart = cleanExtractedText(removeAndSetRx[2]);
    if (/^(?:todo\s+(?:o\s+)?texto|tudo(?:\s+o\s+texto|\s+que\s+ta\s+escrito|\s+isso)?|esse\s+texto|o\s+texto\s+atual)$/i.test(normalizePt(fromPart))) {
      if (toPart && !NON_TEXT_DEST.test(normalizePt(toPart))) {
        return { mode: 'replace_all', toText: toPart };
      }
    } else if (fromPart && toPart && !/\b(fundo|borda|sombra|css|estilo|fonte|botao|botoes|cor|cores|som)\b/i.test(normalizePt(fromPart))) {
      return { mode: 'replace_pair', fromText: fromPart, toText: toPart };
    }
  }

  // 4. "troca/substitui/muda o texto X por/para Y"
  const replacePairRx = cleaned.match(
    /(?:troca|troque|trocar|substitui|substitua|substituir|muda|mude|mudar|altera|altere|alterar)\s+(?:o\s+texto|a\s+frase|a\s+palavra|o\s+t[íi]tulo|o\s+nome)?\s*["“”'‘`]?([^"“”'‘`]+?)["“”'‘`]?\s+(?:por|para|pra)\s+["“”'‘`]?(.+?)["“”'‘`]?$/i
  );
  if (replacePairRx) {
    const fromRaw = replacePairRx[1].trim();
    const toRaw = cleanExtractedText(replacePairRx[2]);
    const fromNorm = normalizePt(fromRaw);
    const toNorm = normalizePt(toRaw);
    const isGenericTarget =
      !fromRaw ||
      /^(?:o\s+|a\s+|esse\s+|essa\s+|este\s+|esta\s+|todo\s+(?:o\s+)?)?(?:texto|frase|palavra|escrito|mensagem|tudo|titulo|nome|isso|coisa|bagulho|parada|hello\s*world(?:\s*\(.*\))?)$/.test(
        fromNorm
      );
    const isStyleChange =
      /\b(cor|cores|fundo|background|tema|modo|fonte|letra|borda|sombra|canto|cantos|arquivo|som|audio|velocidade|tamanho|css|estilo|idioma|lingua)\b/.test(
        fromNorm
      ) || NON_TEXT_DEST.test(toNorm);

    if (toRaw && !isStyleChange) {
      if (isGenericTarget) {
        return { mode: 'replace_all', toText: toRaw };
      }
      return { mode: 'replace_pair', fromText: fromRaw, toText: toRaw };
    }
  }

  // 5. Padrões diretos sem precisar citar o texto antigo:
  //    "quero que fique escrito X", "bota escrito X", "escreve X", "muda para X", "deixa escrito X"
  const directPatterns = [
    /(?:quero\s+que\s+(?:fique|apare[çc]a|esteja|diga|mostre)|faz\s+(?:aparecer|ficar|dizer|mostrar)|tem\s+que\s+(?:dizer|aparecer|ficar))\s+(?:s[oó]\s+|apenas\s+|somente\s+)?(?:escrito\s+|o\s+texto\s+|a\s+frase\s+)?[:\-]?\s*["“”'‘`]?(.+?)["“”'‘`]?$/i,
    /(?:deixa|deixe|coloca|coloque|bota|bote|p[oõ]e|ponha|muda|mude|troca|troque|altera|altere)\s+(?:s[oó]\s+|apenas\s+|somente\s+)?(?:o\s+texto\s+(?:para|pra|por|:)\s*|a\s+frase\s+(?:para|pra|por|:)\s*|escrito\s*[:\-]?\s*|dizendo\s*[:\-]?\s*|falando\s*[:\-]?\s*|com\s+o\s+texto\s*[:\-]?\s*)(.+)$/i,
    /(?:escreve|escreva|digita|digite)\s+(?:assim\s*[:\-]?\s*|s[oó]\s+|apenas\s+|somente\s+|a[ií]\s+|na\s+tela\s+|:)?\s*(.+)$/i,
    /(?:troca|muda|altera|passa)\s+(?:para|pra)\s+["“”'‘`]?(.+?)["“”'‘`]?$/i,
    /(?:deixa|deixe|coloca|coloque|bota|bote)\s+(?:s[oó]|apenas|somente)\s+["“”'‘`]([^"“”'‘`]+)["“”'‘`]/i,
  ];
  for (const rx of directPatterns) {
    const m = cleaned.match(rx);
    if (m && m[1]) {
      const candidate = cleanExtractedText(m[1]);
      const cNorm = normalizePt(candidate);
      if (
        candidate.length >= 1 &&
        candidate.length <= 240 &&
        !NON_TEXT_DEST.test(cNorm) &&
        !/^(?:um\s+site|um\s+jogo|um\s+app|uma\s+calculadora|o\s+texto|a\s+cor|o\s+fundo|o\s+tema|a\s+fonte|a\s+letra|o\s+titulo|aqui|isso|assim|melhor|diferente|bonito|legal|igual)\b/.test(
          cNorm
        )
      ) {
        return { mode: 'replace_all', toText: candidate };
      }
    }
  }

  // 6. Remoção de texto específico: "tira o (Olá, Mundo!)" / "apaga a palavra Mundo"
  const removeSub = cleaned.match(
    /(?:tira|tire|remove|remova|apaga|apague|deleta|delete)\s+(?:o\s+|a\s+|esse\s+|essa\s+)?(?:texto|frase|palavra|parte|trecho)\s+["“”'‘`]?(.+?)["“”'‘`]?$/i
  );
  if (removeSub && removeSub[1].trim().length >= 1) {
    const target = cleanExtractedText(removeSub[1]);
    if (!/\b(todo|tudo|css|estilo|fonte|cor|fundo|sombra|borda|som)\b/i.test(normalizePt(target))) {
      return { mode: 'remove_substring', targetText: target };
    }
  }

  return null;
}

/**
 * Gera atalhos/sugestões realmente úteis e específicas para o projeto aberto agora.
 */
export function getContextualSuggestions(
  plan: { blueprintId: string; customTitle: string } | null
): string[] {
  if (!plan) {
    return [
      'Hello World em HTML',
      'Faz jogo do dino chrome',
      'Quero um site',
      'Faz um jogo de tiro',
    ];
  }
  const hay = `${plan.blueprintId} ${plan.customTitle}`.toLowerCase();
  if (hay.startsWith('three_') || /\b(3d|three\.?js)\b/.test(hay)) {
    return [
      'Deixa de noite com neon',
      'Câmera em primeira pessoa',
      'Coloca chuva',
      'Coloca chefe (boss)',
      'Mais rápido',
    ];
  }
  if (/\b(space|invaders|tiro|shooter)\b/.test(hay)) {
    return [
      'Tiro duplo',
      'Tiro vermelho',
      'Coloca chefe (boss)',
      'Adiciona botões de movimento embaixo',
      'Vida ilimitada',
    ];
  }
  if (/\b(dino|snake|cobrinha|flappy|pong|breakout|2048|velha|forca|memoria|campo)\b/.test(hay)) {
    return [
      'Adiciona botões de movimento embaixo',
      'Coloca final de chegada',
      'Vida ilimitada',
      'Muda o fundo para preto',
      'Adiciona botão de pausa',
    ];
  }
  if (/\b(hello|ol[aá]\s*,?\s*mundo|plain|bare)\b/.test(hay)) {
    return [
      'Deixa somente o texto',
      'Troca o texto para "Salve, mundo!"',
      'Muda a cor do texto para vermelho',
      'Centraliza e aumenta a letra',
      'Fundo preto',
    ];
  }
  return [
    'Muda o tema para escuro',
    'Centraliza o texto',
    'Troca a cor para azul',
    'Adiciona botão alternar tema',
    'Deixa somente o texto',
  ];
}
