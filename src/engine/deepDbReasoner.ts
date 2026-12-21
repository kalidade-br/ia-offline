import type { GeneratedFiles, ThinkingStep } from '../types';
import { ForjaDatabase, normalizePt } from './sqliteStore';

export interface WordConnectionRow {
  src_word: string;
  dst_word: string;
  rel_type: string;
  weight: number;
}

export interface ActiveDocumentAudit {
  hasStyleTag: boolean;
  hasGoogleFont: boolean;
  hasScript: boolean;
  hasSvg: boolean;
  hasCanvas: boolean;
  buttonCount: number;
  lineCount: number;
}

export interface DeepGraphInsight {
  connections: WordConnectionRow[];
  linkedBlueprints: string[];
  linkedDomains: string[];
  linkedFeatures: string[];
  linkedStripSignals: string[];
  linkedGameSignals: string[];
  docAudit: ActiveDocumentAudit | null;
  thinkingStep: ThinkingStep;
}

export function auditActiveFiles(files: GeneratedFiles | null): ActiveDocumentAudit | null {
  if (!files) return null;
  const html = files.singleHtml;
  return {
    hasStyleTag: /<style[\s>]/i.test(html),
    hasGoogleFont: /fonts\.(?:googleapis|gstatic)\.com|@font-face/i.test(html),
    hasScript: /<script[\s>]/i.test(html),
    hasSvg: /<svg[\s>]|data:image\/svg\+xml/i.test(html),
    hasCanvas: /<canvas[\s>]/i.test(html),
    buttonCount: (html.match(/<button[\s>]/gi) || []).length,
    lineCount: html.split('\n').length,
  };
}

export function analyzeWithWordGraph(
  db: ForjaDatabase,
  rawText: string,
  activeFiles: GeneratedFiles | null
): DeepGraphInsight {
  const t0 = performance.now();
  const tokens = Array.from(
    new Set(
      normalizePt(rawText)
        .split(/[^a-z0-9]+/)
        .filter((t) => t.length >= 2)
    )
  ).slice(0, 14);

  let connections: WordConnectionRow[] = [];
  if (tokens.length > 0) {
    try {
      const placeholders = tokens.map(() => '?').join(',');
      connections = db.queryRows<WordConnectionRow>(
        `SELECT src_word, dst_word, rel_type, weight
         FROM word_connections
         WHERE src_word IN (${placeholders})
         ORDER BY weight DESC
         LIMIT 28`,
        tokens
      );
    } catch {
      connections = [];
    }
  }

  const linkedBlueprints = Array.from(
    new Set(
      connections
        .filter((c) => c.rel_type === 'blueprint' || c.dst_word.startsWith('bp_'))
        .map((c) => c.dst_word.replace(/^bp_/, ''))
    )
  ).slice(0, 4);

  const linkedDomains = Array.from(
    new Set(
      connections
        .filter((c) => c.rel_type === 'dominio' || c.dst_word.startsWith('domain_'))
        .map((c) => c.dst_word.replace(/^domain_/, ''))
    )
  ).slice(0, 4);

  const linkedFeatures = Array.from(
    new Set(
      connections
        .filter((c) => c.rel_type === 'recurso' || c.dst_word.startsWith('feat_'))
        .map((c) => c.dst_word.replace(/^feat_/, ''))
    )
  ).slice(0, 5);

  const linkedStripSignals = Array.from(
    new Set(
      connections
        .filter((c) => c.rel_type.startsWith('strip_'))
        .map((c) => `${c.src_word}→${c.dst_word}`)
    )
  ).slice(0, 5);

  const linkedGameSignals = Array.from(
    new Set(
      connections
        .filter((c) => c.rel_type.startsWith('jogo_'))
        .map((c) => `${c.src_word}→${c.dst_word}`)
    )
  ).slice(0, 5);

  const docAudit = auditActiveFiles(activeFiles);
  const elapsed = Math.max(1, Math.round(performance.now() - t0));

  const previewEdges = connections
    .slice(0, 5)
    .map((c) => `${c.src_word}→${c.dst_word} (${c.rel_type})`)
    .join(' · ');

  const auditText = docAudit
    ? ` · Código aberto: ${docAudit.lineCount} linhas${docAudit.hasStyleTag ? ', CSS' : ''}${docAudit.hasGoogleFont ? ', fonte ext.' : ''}${docAudit.hasCanvas ? ', canvas' : ''}${docAudit.hasScript ? ', JS' : ''}${docAudit.buttonCount ? `, ${docAudit.buttonCount} botão(ões)` : ''}`
    : '';

  return {
    connections,
    linkedBlueprints,
    linkedDomains,
    linkedFeatures,
    linkedStripSignals,
    linkedGameSignals,
    docAudit,
    thinkingStep: {
      step: 1,
      title: `Grafo de palavras (.db) · ${connections.length} conexões lidas`,
      detail: `${previewEdges || 'Sem arestas diretas para os tokens digitados.'}${auditText} (${elapsed} ms).`,
    },
  };
}
