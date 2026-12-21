import type { GeneratedFiles } from '../types';
import { ForjaDatabase, normalizePt } from './sqliteStore';

export interface AnalyzedWord {
  raw: string;
  normalized: string;
  lemma: string;
  pos: string;
  role: string;
  meaningPt: string;
  slotEffect: string;
  clause: 'main' | 'include' | 'exclude' | 'target' | 'topic' | 'contrast' | 'style';
  inVocab: boolean;
}

export interface FeatureModuleRow {
  feature_key: string;
  title: string;
  keywords: string;
  css_code: string;
  html_code: string;
  js_code: string;
}

export interface ParsedSentence {
  words: AnalyzedWord[];
  action: 'create' | 'edit' | 'add' | 'remove' | 'undo' | 'explain' | 'math' | 'analyze' | 'negate' | null;
  negated: boolean;
  includeFeatures: string[];
  excludeFeatures: string[];
  styleMods: string[];
  themeHint: string | null;
  includePhrases: string[];
  excludePhrases: string[];
  summaryLine: string;
  detailedReport: string;
}

interface SemanticRow {
  word: string;
  normalized: string;
  lemma: string;
  pos: string;
  role: string;
  meaning_pt: string;
  slot_effect: string;
}

interface LemmaRow {
  word: string;
  lemma: string;
  pos: string;
  trait: string;
}

export function loadFeatureModules(db: ForjaDatabase): FeatureModuleRow[] {
  try {
    return db.queryRows<FeatureModuleRow>(
      'SELECT feature_key, title, keywords, css_code, html_code, js_code FROM pt_feature_modules'
    );
  } catch {
    return [];
  }
}

export function parsePortugueseSentence(db: ForjaDatabase, rawPrompt: string): ParsedSentence {
  const tokens = rawPrompt
    .trim()
    .split(/(\s+|[,.;:!?()]+)/)
    .filter((t) => t.trim().length > 0 && !/^[,.;:!?()]+$/.test(t));

  const normTokens = tokens.map((t) => normalizePt(t.replace(/[,.;:!?()"“”]+/g, '')));
  const uniqueNorms = Array.from(new Set(normTokens.filter(Boolean)));

  const semMap = new Map<string, SemanticRow>();
  const lemmaMap = new Map<string, LemmaRow>();

  if (uniqueNorms.length > 0) {
    const placeholders = uniqueNorms.map(() => '?').join(',');
    try {
      const semRows = db.queryRows<SemanticRow>(
        `SELECT word, normalized, lemma, pos, role, meaning_pt, slot_effect FROM pt_word_semantics WHERE normalized IN (${placeholders})`,
        uniqueNorms
      );
      for (const r of semRows) {
        if (!semMap.has(r.normalized)) semMap.set(r.normalized, r);
      }
    } catch {
      // tabela pode não existir em bancos importados antigos
    }
    try {
      const lmRows = db.queryRows<LemmaRow>(
        `SELECT word, lemma, pos, trait FROM pt_lemma_map WHERE normalized IN (${placeholders})`,
        uniqueNorms
      );
      for (const r of lmRows) {
        if (!lemmaMap.has(normalizePt(r.word))) lemmaMap.set(normalizePt(r.word), r);
      }
    } catch {
      // noop
    }
  }

  let clause: AnalyzedWord['clause'] = 'main';
  let action: ParsedSentence['action'] = null;
  let negated = false;
  let themeHint: string | null = null;

  const includeFeatures = new Set<string>();
  const excludeFeatures = new Set<string>();
  const styleMods = new Set<string>();
  const includePhrases: string[] = [];
  const excludePhrases: string[] = [];
  const words: AnalyzedWord[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const raw = tokens[i].replace(/^[,.;:!?()"“”]+|[,.;:!?()"“”]+$/g, '');
    const norm = normTokens[i];
    if (!norm) continue;

    const sem = semMap.get(norm);
    const lm = lemmaMap.get(norm);

    let lemma = sem?.lemma || lm?.lemma || norm;
    let pos = sem?.pos || lm?.pos || 'TERMO';
    let role = sem?.role || 'CONTENT';
    let meaningPt = sem?.meaning_pt || (lm ? `${lm.trait} (lema: "${lm.lemma}")` : 'Termo livre ou nome específico.');
    let slotEffect = sem?.slot_effect || 'none';

    // Atualiza cláusula ativa conforme conectores do português ("com" = incluir, "sem" = excluir, "mas" = contraste, etc.)
    if (role === 'CONNECTOR_ADD' || slotEffect === 'mode:include' || slotEffect === 'include_feature') {
      clause = 'include';
    } else if (role === 'CONNECTOR_EXCLUDE' || slotEffect === 'mode:exclude' || slotEffect === 'exclude_feature') {
      clause = 'exclude';
    } else if (role === 'CONNECTOR_PURPOSE') {
      clause = 'target';
    } else if (role === 'CONNECTOR_TOPIC') {
      clause = 'topic';
    } else if (role === 'CONNECTOR_CONTRAST') {
      clause = 'contrast';
    } else if (role === 'CONNECTOR_STYLE') {
      clause = 'style';
    } else if (role === 'CONNECTOR_NEGATE') {
      negated = true;
    }

    // Detecta ação principal (primeira ação forte da frase)
    if (!action && slotEffect.startsWith('set_action:')) {
      const act = slotEffect.slice('set_action:'.length);
      if (act === 'create' || act === 'edit' || act === 'undo' || act === 'explain' || act === 'math' || act === 'analyze') {
        action = act;
      } else if (act === 'want' && clause === 'main') {
        action = 'create';
      }
    } else if (!action && role === 'ACTION_ADD') {
      action = 'add';
    } else if (!action && role === 'ACTION_REMOVE') {
      action = 'remove';
    } else if (!action && role === 'SIGNAL_ERROR') {
      action = 'negate';
      negated = true;
    }

    // Captura temas, recursos incluídos ("com X") e recursos excluídos ("sem Y")
    if (slotEffect.startsWith('theme:')) {
      if (clause !== 'exclude') themeHint = slotEffect.slice(6);
    } else if (slotEffect.startsWith('style:')) {
      const key = slotEffect.slice(6);
      if (clause === 'exclude') excludeFeatures.add(key);
      else styleMods.add(key);
    } else if (slotEffect.startsWith('feature:')) {
      const fk = slotEffect.slice(8);
      if (clause === 'exclude') excludeFeatures.add(fk);
      else includeFeatures.add(fk);
    } else if (role === 'CONTENT' && norm.length >= 3) {
      if (clause === 'include') includePhrases.push(raw);
      else if (clause === 'exclude') excludePhrases.push(raw);
    }

    // Regras compostas rápidas ("modo escuro" / "botão de tema" / "voltar ao topo")
    const nextNorm = normTokens[i + 1] || '';
    if (norm === 'modo' && (nextNorm === 'escuro' || nextNorm === 'noturno' || nextNorm === 'dark')) {
      if (clause === 'include') includeFeatures.add('tema_toggle');
      else if (clause !== 'exclude') themeHint = 'dark';
    }
    if ((norm === 'botao' || norm === 'toggle' || norm === 'switch') && (nextNorm === 'de' || nextNorm === 'tema' || nextNorm === 'claro' || nextNorm === 'escuro')) {
      const windowTxt = normTokens.slice(i, i + 5).join(' ');
      if (/\b(tema|claro|escuro|dark|noturno)\b/.test(windowTxt) && clause !== 'exclude') {
        includeFeatures.add('tema_toggle');
      }
    }

    words.push({
      raw,
      normalized: norm,
      lemma,
      pos,
      role,
      meaningPt,
      slotEffect,
      clause,
      inVocab: Boolean(sem || lm),
    });
  }

  // Checa também palavras-chave de todos os módulos em cláusulas de inclusão ("com ...") ou remoção ("sem ...")
  const modules = loadFeatureModules(db);
  const incJoined = normalizePt(includePhrases.join(' '));
  const excJoined = normalizePt(excludePhrases.join(' '));
  for (const mod of modules) {
    const rx = new RegExp(`\\b(${mod.keywords})\\b`, 'i');
    if (incJoined && rx.test(incJoined)) includeFeatures.add(mod.feature_key);
    if (excJoined && rx.test(excJoined)) excludeFeatures.add(mod.feature_key);
  }
  // Remove da inclusão qualquer recurso explicitamente negado em "sem ..."
  for (const ex of excludeFeatures) includeFeatures.delete(ex);

  const summaryParts = words.slice(0, 12).map((w) => {
    const lemmaTag = w.lemma !== w.normalized ? `→${w.lemma}` : '';
    const roleHint =
      w.role === 'CONNECTOR_ADD'
        ? ': incluir'
        : w.role === 'CONNECTOR_EXCLUDE'
          ? ': excluir'
          : w.role === 'CONNECTOR_PURPOSE'
            ? ': público'
            : w.role === 'CONNECTOR_TOPIC'
              ? ': assunto'
              : w.role === 'CONNECTOR_CONTRAST'
                ? ': exceção'
                : w.role === 'CONNECTOR_JOIN'
                  ? ': juntar'
                  : w.role === 'CONNECTOR_NEGATE'
                    ? ': negar'
                    : w.role === 'ACTION_CREATE'
                      ? ': criar'
                      : w.role === 'ACTION_EDIT'
                        ? ': editar'
                        : w.role === 'ACTION_REMOVE'
                          ? ': remover'
                          : w.role === 'FEATURE_ADD'
                            ? ': recurso'
                            : w.role === 'THEME_MOD'
                              ? ': tema'
                              : '';
    return `"${w.raw}" (${w.pos.toLowerCase()}${lemmaTag}${roleHint})`;
  });

  const summaryLine = summaryParts.join(' · ') + (words.length > 12 ? ` · (+${words.length - 12} palavras)` : '');

  const lines = words.map(
    (w, idx) =>
      `${idx + 1}. **${w.raw}** — *${w.pos}*${w.lemma !== w.normalized ? ` (forma base: **${w.lemma}**)` : ''} · ${w.meaningPt}`
  );
  if (includeFeatures.size > 0) {
    lines.push(`\n- **Recursos detectados para incluir ("com ...")**: ${Array.from(includeFeatures).join(', ')}`);
  }
  if (excludeFeatures.size > 0) {
    lines.push(`- **Itens detectados para excluir/desativar ("sem ...")**: ${Array.from(excludeFeatures).join(', ')}`);
  }
  if (themeHint) {
    lines.push(`- **Tema percebido**: ${themeHint}`);
  }

  return {
    words,
    action,
    negated,
    includeFeatures: Array.from(includeFeatures),
    excludeFeatures: Array.from(excludeFeatures),
    styleMods: Array.from(styleMods),
    themeHint,
    includePhrases,
    excludePhrases,
    summaryLine,
    detailedReport: lines.join('\n'),
  };
}

export function injectFeatureModulesIntoFiles(
  db: ForjaDatabase,
  files: GeneratedFiles,
  includeKeys: string[],
  excludeKeys: string[],
  styleMods: string[]
): { files: GeneratedFiles; addedTitles: string[]; removedNotes: string[] } {
  const modules = loadFeatureModules(db);
  const byKey = new Map(modules.map((m) => [m.feature_key, m]));
  const addedTitles: string[] = [];
  const removedNotes: string[] = [];

  let cssExtra = '';
  let htmlExtra = '';
  let jsExtra = '';

  for (const k of includeKeys) {
    const mod = byKey.get(k);
    if (!mod) continue;
    if (files.singleHtml.includes(`data-forja-feature="${mod.feature_key}"`)) continue;
    if (mod.feature_key === 'tema_toggle' && files.singleHtml.includes('id="forjaThemeToggle"')) continue;
    if (mod.css_code) cssExtra += `\n/* Módulo: ${mod.title} */\n${mod.css_code}`;
    if (mod.html_code) htmlExtra += `\n${mod.html_code}`;
    if (mod.js_code) jsExtra += `\n${mod.js_code}`;
    addedTitles.push(mod.title);
  }

  // Modificadores de estilo e exclusões ("sem sombra", "arredondado", "quadrado", "grande", "pequeno", "sem animação")
  if (excludeKeys.includes('shadow')) {
    cssExtra += `\n* { box-shadow: none !important; text-shadow: none !important; }`;
    removedNotes.push('sombras removidas');
  }
  if (excludeKeys.includes('animacao')) {
    cssExtra += `\n* { animation: none !important; transition: none !important; }`;
    removedNotes.push('animações desativadas');
  }
  if (styleMods.includes('round')) {
    cssExtra += `\n.card, .panel, .hero, button, .btn, input, textarea { border-radius: 20px !important; }`;
  } else if (styleMods.includes('square')) {
    cssExtra += `\n.card, .panel, .hero, button, .btn, input, textarea { border-radius: 4px !important; }`;
  }
  if (styleMods.includes('big')) {
    cssExtra += `\nhtml { font-size: 112% !important; }`;
  } else if (styleMods.includes('small')) {
    cssExtra += `\nhtml { font-size: 92% !important; }`;
  }

  if (!cssExtra && !htmlExtra && !jsExtra) {
    return { files, addedTitles, removedNotes };
  }

  const patchStyle = (src: string) =>
    cssExtra && src.includes('</style>')
      ? src.replace('</style>', `${cssExtra}\n  </style>`)
      : src;
  const patchBody = (src: string) =>
    htmlExtra && src.includes('</body>')
      ? src.replace('</body>', `${htmlExtra}\n</body>`)
      : src;
  const patchScriptSingle = (src: string) =>
    jsExtra && src.includes('</body>')
      ? src.replace('</body>', `<script>${jsExtra}</script>\n</body>`)
      : src;

  let nextSingle = patchStyle(files.singleHtml);
  nextSingle = patchBody(nextSingle);
  nextSingle = patchScriptSingle(nextSingle);

  const nextIndex = patchBody(files.indexHtml);
  const nextCss = cssExtra ? `${files.styleCss}\n${cssExtra}` : files.styleCss;
  const nextJs = jsExtra ? `${files.scriptJs}\n${jsExtra}` : files.scriptJs;

  return {
    files: {
      singleHtml: nextSingle,
      indexHtml: nextIndex,
      styleCss: nextCss,
      scriptJs: nextJs,
    },
    addedTitles,
    removedNotes,
  };
}
