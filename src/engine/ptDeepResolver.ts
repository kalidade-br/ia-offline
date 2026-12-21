import { ForjaDatabase, normalizePt } from './sqliteStore';
import { normalizeBrazilianInput, protectQuotes, restoreQuotes } from './ptSlangAndIntent';

export interface WordCorrection {
  original: string;
  corrected: string;
  reason: 'giria' | 'typo_sql' | 'aproximacao';
  confidence: number;
}

export interface IntentSynonymHit {
  synonym: string;
  targetKey: string;
  category: string;
}

export interface DeepUnderstandingResult {
  originalText: string;
  expandedText: string;
  corrections: WordCorrection[];
  synonyms: IntentSynonymHit[];
  summary: string;
}

// Distância Damerau-Levenshtein (detecta substituições, inserções, deleções e inversões de letras!)
function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

let cachedColloq: Map<string, string> | null = null;
let cachedSynonyms: IntentSynonymHit[] | null = null;
let cachedKnownNorms: Set<string> | null = null;

export function resetDeepResolverCache(): void {
  cachedColloq = null;
  cachedSynonyms = null;
  cachedKnownNorms = null;
}

function loadCaches(db: ForjaDatabase): {
  colloq: Map<string, string>;
  synonyms: IntentSynonymHit[];
  known: Set<string>;
} {
  if (!cachedColloq) {
    const map = new Map<string, string>();
    try {
      const rows = db.queryRows<{ normalized: string; expanded: string }>(
        'SELECT normalized, expanded FROM pt_colloquial_map'
      );
      for (const r of rows) map.set(r.normalized, r.expanded);
    } catch {
      // tabela opcional em bancos importados antigos
    }
    cachedColloq = map;
  }

  if (!cachedSynonyms) {
    const list: IntentSynonymHit[] = [];
    try {
      const rows = db.queryRows<{ synonym: string; normalized: string; target_key: string; category: string }>(
        'SELECT synonym, normalized, target_key, category FROM pt_intent_synonyms'
      );
      for (const r of rows) {
        list.push({ synonym: r.normalized, targetKey: r.target_key, category: r.category });
      }
    } catch {
      // noop
    }
    cachedSynonyms = list;
  }

  if (!cachedKnownNorms) {
    const set = new Set<string>();
    try {
      const lexRows = db.queryRows<{ normalized: string }>('SELECT DISTINCT normalized FROM lexicon');
      for (const r of lexRows) set.add(r.normalized);
      const semRows = db.queryRows<{ normalized: string }>('SELECT normalized FROM pt_word_semantics');
      for (const r of semRows) set.add(r.normalized);
    } catch {
      // noop
    }
    cachedKnownNorms = set;
  }

  return { colloq: cachedColloq, synonyms: cachedSynonyms, known: cachedKnownNorms };
}

function findFuzzyMatchInDb(
  db: ForjaDatabase,
  normWord: string
): { word: string; confidence: number } | null {
  if (normWord.length < 5 || /\d/.test(normWord)) return null;
  // Evita mexer em palavras muito curtas ou termos técnicos em inglês
  if (/^(html|css|js|svg|json|api|app|site|dino|dark|mode|quiz|blog|chat|link|bio|grid|flex|pdf|faq|zap)$/.test(normWord)) {
    return null;
  }

  const p2 = normWord.slice(0, 2);
  const p3 = normWord.slice(0, 3);
  const minLen = Math.max(4, normWord.length - 1);
  const maxLen = normWord.length + 2;

  let candidates: { word: string; normalized: string }[] = [];
  try {
    // 1. Prioriza léxico de intenções e termos frequentes
    const lex = db.queryRows<{ word: string; normalized: string }>(
      'SELECT word, normalized FROM lexicon WHERE normalized LIKE ? AND length(normalized) BETWEEN ? AND ? LIMIT 40',
      [`${p2}%`, minLen, maxLen]
    );
    candidates.push(...lex);

    // 2. Complementa com vocabulário oficial IME-USP pelo prefixo de 3 letras
    if (candidates.length < 15) {
      const voc = db.queryRows<{ word: string; normalized: string }>(
        'SELECT word, normalized FROM pt_vocab WHERE normalized LIKE ? AND length(normalized) BETWEEN ? AND ? LIMIT 60',
        [`${p3}%`, minLen, maxLen]
      );
      candidates.push(...voc);
    }
  } catch {
    return null;
  }

  let best: { word: string; dist: number; confidence: number } | null = null;
  for (const c of candidates) {
    const d = damerauLevenshtein(normWord, c.normalized);
    const maxAllowed = normWord.length >= 8 ? 2 : 1;
    if (d === 0 || d > maxAllowed) continue;
    const conf = Number((1 - d / Math.max(normWord.length, c.normalized.length)).toFixed(2));
    if (!best || d < best.dist || (d === best.dist && conf > best.confidence)) {
      best = { word: c.word, dist: d, confidence: conf };
    }
  }

  return best && best.confidence >= 0.72 ? { word: best.word, confidence: best.confidence } : null;
}

export function deepUnderstandInput(
  db: ForjaDatabase,
  rawText: string
): DeepUnderstandingResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      originalText: '',
      expandedText: '',
      corrections: [],
      synonyms: [],
      summary: 'Entrada vazia.',
    };
  }

  // Normaliza gírias, abreviações e letras repetidas preservando trechos entre aspas intactos!
  const brNorm = normalizeBrazilianInput(trimmed);
  const { masked: quoteSafe, quotes } = protectQuotes(brNorm.expanded);
  const { colloq, synonyms, known } = loadCaches(db);

  const corrections: WordCorrection[] = brNorm.slangReplacements.map((sr) => ({
    original: sr.from,
    corrected: sr.to,
    reason: 'giria' as const,
    confidence: 0.96,
  }));
  const parts = quoteSafe.split(/(\s+)/);
  const expandedParts: string[] = [];

  for (let i = 0; i < parts.length; i++) {
    const tok = parts[i];
    if (/^\s+$/.test(tok)) {
      expandedParts.push(tok);
      continue;
    }

    // Não mexe em números, operadores matemáticos, URLs ou placeholders de texto entre aspas
    if (/^[\d+\-*/%^().,=:;!?]+$/.test(tok) || tok.includes('__FORJA_Q') || /^https?:\/\//i.test(tok)) {
      expandedParts.push(tok);
      continue;
    }

    const m = tok.match(/^([^a-zA-ZÀ-ÿ0-9]*)([a-zA-ZÀ-ÿ0-9-]+)([^a-zA-ZÀ-ÿ0-9]*)$/);
    if (!m) {
      expandedParts.push(tok);
      continue;
    }
    const [, pre, core, post] = m;
    const norm = normalizePt(core);

    // 1. Mapa de gírias, abreviações e erros frequentes (tabela pt_colloquial_map)
    const colloqHit = colloq.get(norm);
    if (colloqHit && normalizePt(colloqHit) !== norm) {
      corrections.push({
        original: core,
        corrected: colloqHit,
        reason: 'giria',
        confidence: 0.98,
      });
      expandedParts.push(`${pre}${colloqHit}${post}`);
      continue;
    }

    // 2. Se já existe no léxico conhecido ou no dicionário oficial de 261k palavras, mantém intacta!
    if (known.has(norm) || norm.length <= 4) {
      expandedParts.push(tok);
      continue;
    }

    // Verifica existência exata em pt_vocab (261.715 palavras)
    let existsInVocab = false;
    try {
      const hit = db.queryRows<{ word: string }>('SELECT word FROM pt_vocab WHERE normalized = ? LIMIT 1', [norm]);
      existsInVocab = hit.length > 0;
    } catch {
      existsInVocab = false;
    }

    if (existsInVocab) {
      expandedParts.push(tok);
      continue;
    }

    // 3. Correção aproximada Damerau-Levenshtein (erros de digitação em palavras longas)
    const fuzzy = findFuzzyMatchInDb(db, norm);
    if (fuzzy) {
      corrections.push({
        original: core,
        corrected: fuzzy.word,
        reason: 'aproximacao',
        confidence: fuzzy.confidence,
      });
      expandedParts.push(`${pre}${fuzzy.word}${post}`);
      continue;
    }

    expandedParts.push(tok);
  }

  const expandedText = restoreQuotes(expandedParts.join(''), quotes).replace(/\s+/g, ' ').trim();
  const expandedNorm = normalizePt(expandedText);

  // 4. Detecta sinônimos de intenção (ex.: "burger" -> domain_hamburgueria, "zap" -> whatsapp)
  const matchedSynonyms: IntentSynonymHit[] = [];
  const seenKeys = new Set<string>();
  for (const s of synonyms) {
    if (seenKeys.has(s.targetKey)) continue;
    const escaped = s.synonym.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rx = new RegExp(`(^|\\s|[,.;!?])${escaped}(\\s|[,.;!?]|$)`);
    if (rx.test(expandedNorm)) {
      matchedSynonyms.push(s);
      seenKeys.add(s.targetKey);
    }
  }

  const notes: string[] = [];
  if (corrections.length > 0) {
    notes.push(
      `Correções: ${corrections.map((c) => `"${c.original}" → "${c.corrected}"`).join(', ')}`
    );
  }
  if (matchedSynonyms.length > 0) {
    notes.push(
      `Sinônimos mapeados: ${matchedSynonyms.map((s) => `"${s.synonym}" → ${s.targetKey}`).join(', ')}`
    );
  }

  return {
    originalText: trimmed,
    expandedText,
    corrections,
    synonyms: matchedSynonyms,
    summary: notes.length ? notes.join(' · ') : 'Nenhuma gíria ou erro ortográfico detectado — frase compreendida diretamente.',
  };
}
