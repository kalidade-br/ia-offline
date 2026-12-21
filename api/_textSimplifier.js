// Motor de Resumo e Simplificação em Português Simples (100% offline, zero LLM)
// Transforma textos técnicos/enciclopédicos (Wikipédia, Wikcionário, DuckDuckGo, traduções)
// em respostas curtas, claras e fáceis de entender em português brasileiro do dia a dia.

function normSimple(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const STOPWORDS_PT = new Set([
  'o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'de', 'do', 'da', 'dos', 'das',
  'em', 'no', 'na', 'nos', 'nas', 'por', 'para', 'pra', 'pro', 'com', 'sem', 'sob',
  'sobre', 'entre', 'ate', 'que', 'quem', 'qual', 'quais', 'como', 'onde', 'quando',
  'por', 'porque', 'pq', 'e', 'ou', 'mas', 'porem', 'se', 'ja', 'nao', 'sim', 'muito',
  'mais', 'menos', 'bem', 'mal', 'tambem', 'tb', 'tbm', 'so', 'apenas', 'mesmo',
  'isso', 'isto', 'aquilo', 'esse', 'essa', 'este', 'esta', 'aquele', 'aquela',
  'meu', 'minha', 'seu', 'sua', 'nosso', 'nossa', 'ele', 'ela', 'eles', 'elas',
  'eu', 'vc', 'voce', 'nos', 'me', 'te', 'lhe', 'foi', 'eram', 'era', 'sao', 'eh',
  'ser', 'estar', 'ter', 'tem', 'pode', 'fazer', 'faz', 'me', 'fala', 'conta', 'diz',
  'explica', 'resuma', 'resume', 'resumo', 'quero', 'saber', 'entender', 'sobre',
  'historia', 'significa', 'quer', 'dizer', 'wikipedia', 'wiki', 'simples', 'facil',
]);

// Substituições de palavras formais/acadêmicas por português claro do dia a dia
const JARGON_REPLACEMENTS = [
  [/\boutrossim\b/gi, 'além disso'],
  [/\bademais\b/gi, 'além disso'],
  [/\bcontudo\b/gi, 'mas'],
  [/\btodavia\b/gi, 'mas'],
  [/\bentretanto\b/gi, 'mas'],
  [/\bno entanto\b/gi, 'mas'],
  [/\bconsoante\b/gi, 'segundo'],
  [/\bmediante\b/gi, 'por meio de'],
  [/\bdentre\b/gi, 'entre'],
  [/\bdentro de\b/gi, 'em'],
  [/\baproximadamente\b/gi, 'cerca de'],
  [/\bcirca de\b/gi, 'cerca de'],
  [/\bdenominad([oa]s?)\b/gi, 'chamad$1'],
  [/\bdesignad([oa]s?)\b/gi, 'chamad$1'],
  [/\bsituad([oa]s?)\b/gi, 'localizad$1'],
  [/\bposteriormente\b/gi, 'depois'],
  [/\bpreviamente\b/gi, 'antes'],
  [/\banteriormente\b/gi, 'antes'],
  [/\batualmente\b/gi, 'hoje em dia'],
  [/\bfrequentemente\b/gi, 'muitas vezes'],
  [/\busualmente\b/gi, 'geralmente'],
  [/\bhabitualmente\b/gi, 'costuma'],
  [/\bsubstancialmente\b/gi, 'bem mais'],
  [/\bconsideravelmente\b/gi, 'bastante'],
  [/\bprimordialmente\b/gi, 'principalmente'],
  [/\bfundamentalmente\b/gi, 'principalmente'],
  [/\butilizam\b/gi, 'usam'],
  [/\butiliza\b/gi, 'usa'],
  [/\butilizar\b/gi, 'usar'],
  [/\butilizad([oa]s?)\b/gi, 'usad$1'],
  [/\bempregam\b/gi, 'usam'],
  [/\bemprega\b/gi, 'usa'],
  [/\befetuam\b/gi, 'fazem'],
  [/\befetua\b/gi, 'faz'],
  [/\brealizam\b/gi, 'fazem'],
  [/\brealiza\b/gi, 'faz'],
  [/\bpossuem\b/gi, 'têm'],
  [/\bpossui\b/gi, 'tem'],
  [/\bcompreende\b/gi, 'inclui'],
  [/\babarca\b/gi, 'abrange'],
  [/\bconstituem\b/gi, 'formam'],
  [/\bconstitui\b/gi, 'é'],
  [/\bfaleceu\b/gi, 'morreu'],
  [/\bóbito\b/gi, 'morte'],
  [/\bdecesso\b/gi, 'morte'],
  [/\bindivíduos\b/gi, 'pessoas'],
  [/\bindivíduo\b/gi, 'pessoa'],
  [/\bprogenitores\b/gi, 'pais'],
  [/\bresidência\b/gi, 'casa'],
  [/\bpatologias\b/gi, 'doenças'],
  [/\bpatologia\b/gi, 'doença'],
  [/\benfermidade\b/gi, 'doença'],
  [/\bfármacos\b/gi, 'remédios'],
  [/\bfármaco\b/gi, 'remédio'],
  [/\bdispõe de\b/gi, 'tem'],
  [/\ba fim de\b/gi, 'para'],
  [/\bcom o intuito de\b/gi, 'para'],
  [/\bcom o objetivo de\b/gi, 'para'],
  [/\bno que diz respeito a\b/gi, 'sobre'],
  [/\bem virtude de\b/gi, 'por causa de'],
  [/\bdevido ao fato de que\b/gi, 'porque'],
  [/\bvisto que\b/gi, 'já que'],
  [/\bposto que\b/gi, 'já que'],
  [/\bconquanto\b/gi, 'embora'],
  [/\bhaja vista\b/gi, 'já que'],
  [/\bsobretudo\b/gi, 'principalmente'],
  [/\bessencialmente\b/gi, 'basicamente'],
  [/\bdenominam-se\b/gi, 'se chamam'],
  [/\bconhecido popularmente como\b/gi, 'também chamado de'],
  [/\bé um termo utilizado para descrever\b/gi, 'significa'],
  [/\brefere-se a\b/gi, 'é'],
  [/\btrata-se de\b/gi, 'é'],
  [/\bcaracteriza-se por\b/gi, 'tem como marca'],
  [/\bcaracteriza-se como\b/gi, 'é'],
  [/\bencontra-se\b/gi, 'fica'],
];

/**
 * Remove ruídos típicos da Wikipédia e de dicionários técnicos:
 * colchetes de referência, pronúncia IPA, traduções estrangeiras em parênteses,
 * códigos de wikificação e espaços extras.
 */
export function cleanRawEncyclopediaText(raw) {
  let text = String(raw || '');
  if (!text) return '';

  // Remove HTML residual e entidades comuns
  text = text
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

  // Remove referências [1], [nota 2], [carece de fontes]
  text = text.replace(/\[[^\]]{1,40}\]/g, '');

  // Remove guias de pronúncia IPA (/.../) e blocos em parênteses cheios de línguas/pronúncia
  text = text.replace(/\/[^/\n]{3,35}\//g, '');
  text = text.replace(/\(\s*(?:em\s+)?(?:ingl[eê]s|latim|grego|franc[eê]s|alem[aã]o|italiano|espanhol|japon[eê]s|chin[eê]s|russo|árabe|pron[uú]ncia|AFI|IPA|ouvir|lit\.|sigla)[^)]{0,140}\)/gi, '');
  text = text.replace(/\(\s*;[^)]{0,80}\)/g, '');
  text = text.replace(/\(\s*,\s*/g, '(');
  text = text.replace(/\(\s*\)/g, '');

  // Remove cabeçalhos soltos do Wikcionário (ex.: "Português", "Substantivo", "Etimologia")
  text = text.replace(/\b(?:Etimologia|Pronúncia|Sinônimos|Antônimos|Tradução|Ver também)\s*:\s*/gi, '');

  // Limpa espaços e pontuações duplicadas
  text = text
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/,\s*\./g, '.')
    .replace(/\.\s*\./g, '.')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim();

  return text;
}

/**
 * Converte palavras difíceis/formais em português simples do dia a dia.
 */
export function simplifyJargonPt(text) {
  let out = String(text || '');
  for (const [rx, rep] of JARGON_REPLACEMENTS) {
    out = out.replace(rx, rep);
  }
  return out.replace(/\s+/g, ' ').trim();
}

/**
 * Detecta exatamente O QUE a pessoa quer saber com a pergunta.
 */
export function detectQuestionAngle(questionText) {
  const norm = normSimple(questionText);
  if (!norm) return 'resumo_geral';
  if (/\b(receita|ingredientes|modo\s+de\s+preparo|como\s+fazer|como\s+faz|como\s+prepara|como\s+cozinha)\b/.test(norm)) {
    return 'como_fazer';
  }
  if (/\b(para\s+que\s+serve|pra\s+que\s+serve|beneficios?|vantagens?|funcao|ajuda\s+a|bom\s+para|faz\s+bem)\b/.test(norm)) {
    return 'para_que_serve';
  }
  if (/\b(como\s+funciona|por\s*que|porque|pq|motivo|causa|explica\s+como)\b/.test(norm)) {
    return 'como_funciona';
  }
  if (/\b(diferenca\s+entre|qual\s+a\s+diferenca|melhor\s+que|\bvs\b|versus|comparar)\b/.test(norm)) {
    return 'diferenca';
  }
  if (/\b(dicas?|como\s+comecar|como\s+melhorar|iniciante|erros?\s+comuns?|passo\s+a\s+passo|treino\s+de)\b/.test(norm)) {
    return 'dicas_pratica';
  }
  if (/\b(onde\s+fica|localizacao|em\s+que\s+pais|em\s+que\s+estado|qual\s+pais)\b/.test(norm)) {
    return 'onde_fica';
  }
  if (/\b(historia|surgiu|origem|quando\s+(?:foi|nasceu|morreu|criou|surgiu)|quem\s+(?:inventou|criou|descobriu|foi))\b/.test(norm)) {
    return 'origem_historia';
  }
  if (/\b(o\s+que\s+(?:e|eh|sao|foi|significa)|significado|conceito|definicao)\b/.test(norm)) {
    return 'definicao';
  }
  return 'resumo_geral';
}

const ANGLE_CUES = {
  como_fazer: ['preparo', 'fazer', 'misture', 'mistura', 'cozinhe', 'leve ao fogo', 'ingrediente', 'etapa', 'passo', 'modo', 'adicione', 'bata', 'asse', 'tempere'],
  para_que_serve: ['serve', 'ajuda', 'permite', 'melhora', 'previne', 'usado para', 'usada para', 'beneficio', 'funcao', 'importante', 'protege', 'energia', 'fortalece', 'reduz'],
  como_funciona: ['funciona', 'acontece', 'ocorre', 'porque', 'por causa', 'provoca', 'causa', 'processo', 'resultado', 'reacao', 'efeito', 'forma', 'mecanismo'],
  origem_historia: ['criad', 'inventad', 'descobri', 'surgiu', 'nasceu', 'morreu', 'seculo', 'ano', 'epoca', 'guerra', 'primeiro', 'primeira', 'origem', 'comecou', 'antig'],
  onde_fica: ['fica', 'localizad', 'pais', 'estado', 'cidade', 'regiao', 'continente', 'capital', 'norte', 'sul', 'europa', 'asia', 'america', 'africa'],
  dicas_pratica: ['dica', 'evite', 'importante', 'recomenda', 'melhor', 'comec', 'iniciante', 'diariamente', 'pratica', 'treino', 'exercicio', 'cuidado'],
  diferenca: ['diferen', 'enquanto', 'ao contrario', 'comparad', 'tipo', 'variante', 'ja o', 'ja a', 'mais', 'menos'],
  definicao: ['e um', 'e uma', 'sao', 'significa', 'chama', 'tipo de', 'forma de', 'pratica', 'ciencia', 'esporte', 'prato', 'doenca', 'fenomeno'],
  resumo_geral: [],
};

function splitSentencesPt(text) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  // Protege abreviações comuns (Dr., Sr., Sra., p.ex., etc., a.C., d.C., n.º)
  const protectedText = clean
    .replace(/\b(Dr|Dra|Sr|Sra|Prof|St|Ex|etc|aprox|sec|séc|nº|Vol|Fig|p)\./gi, '$1<DOT>')
    .replace(/\b([ad])\.C\./g, '$1<DOT>C<DOT>');

  const parts = protectedText
    .split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9])/)
    .map((s) => s.replace(/<DOT>/g, '.').trim())
    .filter((s) => s.length >= 22);

  // Se veio tudo em um parágrafo sem maiúscula clara após ponto, divide por ponto simples
  if (parts.length <= 1 && clean.length > 220) {
    return protectedText
      .split(/[.!?]+/)
      .map((s) => s.replace(/<DOT>/g, '.').trim())
      .filter((s) => s.length >= 22)
      .map((s) => (/[.!?]$/.test(s) ? s : `${s}.`));
  }

  return parts;
}

function truncateCleanSentence(sentence, maxLen = 195) {
  const s = String(sentence || '').trim();
  if (s.length <= maxLen) return s;
  // Tenta cortar em vírgula/ponto-e-vírgula ou antes de uma conjunção subordinada para ficar natural
  const slice = s.slice(0, maxLen);
  const cut = Math.max(slice.lastIndexOf('; '), slice.lastIndexOf(', '), slice.lastIndexOf(' — '));
  if (cut > 85) {
    return `${slice.slice(0, cut).trim().replace(/[,;:\s]+$/, '')}.`;
  }
  const wordCut = slice.lastIndexOf(' ');
  return `${slice.slice(0, wordCut > 60 ? wordCut : maxLen).trim().replace(/[,;:\s]+$/, '')}…`;
}

function extractQueryTokens(questionText) {
  return normSimple(questionText)
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS_PT.has(w));
}

function scoreSentence(sentence, idx, angle, queryTokens) {
  const sNorm = normSimple(sentence);
  let score = 0;

  // Bônus forte para a frase inicial (normalmente explica o que é)
  if (idx === 0) score += 26;
  else if (idx === 1) score += 12;
  else if (idx === 2) score += 6;

  // Penaliza frases gigantes demais (difíceis de ler) ou curtas demais
  if (sentence.length > 260) score -= 12;
  if (sentence.length >= 45 && sentence.length <= 185) score += 8;
  if (/\b(?:e um|e uma|significa|serve para|consiste|acontece quando|ajuda|principal)\b/.test(sNorm)) score += 9;

  // Sobreposição com palavras da pergunta do usuário
  for (const tok of queryTokens) {
    if (sNorm.includes(tok)) score += 10;
  }

  // Palavras ligadas ao objetivo específico da pergunta
  const cues = ANGLE_CUES[angle] || [];
  for (const c of cues) {
    if (sNorm.includes(c)) score += 12;
  }

  // Evita frases sobre desambiguação ou metainformação da Wikipédia
  if (/\b(pode referir-se|desambiguacao|este artigo|esta pagina|ver lista|ver tambem)\b/.test(sNorm)) {
    score -= 80;
  }

  return score;
}

const ANGLE_INTRO_LABELS = {
  como_fazer: 'Como funciona na prática',
  para_que_serve: 'Para que serve',
  como_funciona: 'Como funciona',
  origem_historia: 'Origem e história',
  onde_fica: 'Onde fica',
  dicas_pratica: 'Pontos práticos',
  diferenca: 'O que muda',
  definicao: 'Em poucas palavras',
  resumo_geral: 'Em poucas palavras',
};

/**
 * Transforma qualquer texto bruto (Wikipédia, Wikcionário, DuckDuckGo, tradução EN->PT)
 * em uma explicação amigável, resumida e fácil de entender em português brasileiro.
 */
export function summarizeAndSimplify({ title = '', rawText = '', question = '', maxBullets = 3 }) {
  const cleaned = simplifyJargonPt(cleanRawEncyclopediaText(rawText));
  if (!cleaned) return '';

  // Se já for muito curto (uma frase simples), só devolve limpo
  if (cleaned.length <= 170) {
    return cleaned;
  }

  const angle = detectQuestionAngle(question);
  const queryTokens = extractQueryTokens(question);
  const sentences = splitSentencesPt(cleaned);

  if (sentences.length <= 1) {
    return truncateCleanSentence(cleaned, 280);
  }

  // Dedup de frases muito parecidas
  const uniqueSentences = [];
  const seenKeys = new Set();
  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    const key = normSimple(s).slice(0, 48);
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    uniqueSentences.push({
      text: s,
      idx: i,
      score: scoreSentence(s, i, angle, queryTokens),
    });
  }

  // A frase principal ("Em poucas palavras") prioriza a melhor frase que explica o tema
  const firstGood = uniqueSentences.find((u) => u.idx === 0 && u.score > -20);
  const sorted = [...uniqueSentences].sort((a, b) => b.score - a.score);
  const lead =
    angle !== 'resumo_geral' && sorted[0] && sorted[0].score > (firstGood?.score ?? 0) + 18
      ? sorted[0]
      : firstGood || sorted[0];

  const remaining = sorted
    .filter((u) => u !== lead && u.score > -20)
    .slice(0, maxBullets)
    .sort((a, b) => a.idx - b.idx);

  const label = ANGLE_INTRO_LABELS[angle] || 'Em poucas palavras';
  const leadClean = truncateCleanSentence(lead.text, 210);

  if (remaining.length === 0) {
    return `**${label}:** ${leadClean}`;
  }

  const bullets = remaining.map((r) => `- ${truncateCleanSentence(r.text, 175)}`);
  const introTitle = title ? `**${label}:** ` : `**${label}:** `;

  return `${introTitle}${leadClean}\n\n**Pontos principais:**\n${bullets.join('\n')}`;
}

/**
 * Reescreve uma resposta anterior do próprio assistente em 3 pontos ultra simples e curtos.
 * Útil quando o usuário diz: "não entendi", "resume", "explica mais fácil", "em 3 pontos".
 */
export function simplifyPreviousReply(previousReply, mode = 'simple') {
  const raw = String(previousReply || '').trim();
  if (!raw) return null;

  // Extrai título em negrito no topo, se houver
  const titleMatch = raw.match(/^\*\*([^*]{2,70})\*\*/);
  const title = titleMatch ? titleMatch[1].replace(/\s*\([^)]*\)\s*$/, '').trim() : '';

  // Remove rodapé "*Fonte: ...*", linhas separadoras "---", emojis excessivos e marcações
  const stripped = raw
    .replace(/^\*\*[^*]+\*\*\s*\n+/m, '')
    .replace(/\n+\*Fonte:[\s\S]*$/m, '')
    .replace(/\n+---\n+/g, '\n')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/^\s*[-•]\s*/gm, '')
    .replace(/^\s*\d+\.\s*/gm, '')
    .replace(/(?:Em poucas palavras:|Pontos principais:|Para que serve:|Como funciona:|Origem e história:|Onde fica:|Pontos práticos:)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (stripped.length < 30) return null;

  const cleaned = simplifyJargonPt(cleanRawEncyclopediaText(stripped));
  const sentences = splitSentencesPt(cleaned).filter((s) => s.length >= 20);

  if (mode === '3points') {
    const picks = sentences.slice(0, 3).map((s) => `- ${truncateCleanSentence(s, 145)}`);
    if (picks.length === 0) return null;
    const header = title ? `Resumo rápido de **${title}** em ${picks.length} ponto${picks.length > 1 ? 's' : ''}:` : 'Resumo bem direto:';
    return `${header}\n\n${picks.join('\n')}`;
  }

  // Modo "não entendi / explica mais fácil"
  const lead = sentences[0] ? truncateCleanSentence(sentences[0], 160) : truncateCleanSentence(cleaned, 160);
  const extras = sentences.slice(1, 3).map((s) => `- ${truncateCleanSentence(s, 130)}`);
  const header = title
    ? `Beleza! Explicando **${title}** de um jeito bem mais simples:`
    : 'Beleza! Explicando de um jeito bem mais fácil de entender:';

  if (extras.length === 0) {
    return `${header}\n\n${lead}\n\nSe quiser, me diz qual palavra ou parte ficou confusa que eu te explico só ela!`;
  }
  return `${header}\n\n**Ideia principal:** ${lead}\n\n**Em resumo:**\n${extras.join('\n')}\n\nSe alguma palavra ou parte ainda ficou confusa, me diz qual é que eu explico com exemplo do dia a dia!`;
}
