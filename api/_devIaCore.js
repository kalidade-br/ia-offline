// Forja — Motor Cirúrgico Offline de Revisão, Edição Passo a Passo e Geração
// Pure ES Module — compartilhado entre o app React e a API Vercel (/api/dev-ia.js).
import { matchScriptOrBookmarklet, SCRIPT_TEMPLATES } from './_scriptsLibrary.js';
import {
  analyzeMediaAndSvg,
  buildStructureMap,
  detectModernFeatures,
  explainCode,
  maskBase64Blobs,
} from './_largeFileAnalyzer.js';
import { lookupWebStandard, WEB_STANDARDS } from './_webStandardsData.js';
import { injectBase64Image, patchGameSystem } from './_gameSystems.js';
import { buildUniversalGame } from './_universalGameBuilder.js';
import {
  analyzeUserRequest,
  buildSpeakingCharacterSvg,
  synthesizeComposedPatch,
} from './_compositionalPlanner.js';
import { CAPABILITIES_MATRIX } from './_capabilitiesMatrix.js';
import { applyWebCraft } from './_webCraftEngine.js';
import {
  HTML5_INPUT_SPECS,
  HTML5_TAG_SPECS,
  HTML_MASTER_STATS,
  applyHtmlMaster,
  buildHtmlMasterPage,
} from './_htmlMasterEngine.js';
import {
  CSS_TOPIC_SPECS,
  HTML_ADVANCED_SPECS,
  JS_TOPIC_SPECS,
  WEB_DEV_MASTER_STATS,
  applyCssJsMaster,
  buildCssJsMasterPage,
} from './_cssJsMasterEngine.js';
import {
  SVG_ARCHETYPES,
  SVG_PALETTES,
  SVG_WEAPONS,
  SVG_POSES,
  SVG_BADGES,
  SVG_FX,
  SVG_TOTAL_COMBINATIONS,
  generateSvgVariant,
  findSpriteForPrompt,
  searchSvgCatalog,
} from './_svgCatalog.js';

export {
  SCRIPT_TEMPLATES,
  WEB_STANDARDS,
  CAPABILITIES_MATRIX,
  SVG_ARCHETYPES,
  SVG_PALETTES,
  SVG_WEAPONS,
  SVG_POSES,
  SVG_BADGES,
  SVG_FX,
  SVG_TOTAL_COMBINATIONS,
  HTML5_INPUT_SPECS,
  HTML5_TAG_SPECS,
  HTML_MASTER_STATS,
  applyHtmlMaster,
  buildHtmlMasterPage,
  CSS_TOPIC_SPECS,
  HTML_ADVANCED_SPECS,
  JS_TOPIC_SPECS,
  WEB_DEV_MASTER_STATS,
  applyCssJsMaster,
  buildCssJsMasterPage,
  generateSvgVariant,
  findSpriteForPrompt,
  searchSvgCatalog,
  injectBase64Image,
  patchGameSystem,
  buildUniversalGame,
  analyzeUserRequest,
  buildSpeakingCharacterSvg,
  synthesizeComposedPatch,
  explainCode,
  lookupWebStandard,
  applyWebCraft,
};

const PT_COLORS = {
  preto: '#09090b', preta: '#09090b',
  branco: '#ffffff', branca: '#ffffff',
  vermelho: '#ef4444', vermelha: '#ef4444',
  azul: '#2563eb',
  verde: '#10b981',
  amarelo: '#eab308', amarela: '#eab308',
  roxo: '#7c3aed', roxa: '#7c3aed',
  violeta: '#8b5cf6',
  rosa: '#ec4899',
  laranja: '#f97316',
  ciano: '#06b6d4',
  turquesa: '#14b8a6',
  dourado: '#eab308', dourada: '#eab308',
  ouro: '#eab308',
  prata: '#cbd5e1',
  cinza: '#64748b',
  grafite: '#1f2937',
  chumbo: '#334155',
  marrom: '#78350f',
  bege: '#f5f5dc',
  creme: '#fefce8',
  indigo: '#4f46e5',
  esmeralda: '#059669',
  lima: '#84cc16',
  vinho: '#881337',
  bordo: '#7f1d1d',
  salmao: '#fb7185',
  coral: '#f43f5e',
  neon: '#00f5d4',
  sepia: '#f5efe6',
};

function normPt(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function unquote(s) {
  return String(s || '').trim().replace(/^["“'‘`]+|["”'’`]+$/g, '').trim();
}

function detectLanguage(code, filename = '') {
  const ext = (filename.split('.').pop() || '').toLowerCase();
  if (ext === 'html' || ext === 'htm') return 'html';
  if (ext === 'css') return 'css';
  if (ext === 'js' || ext === 'mjs' || ext === 'cjs' || ext === 'jsx') return 'javascript';
  if (ext === 'ts' || ext === 'tsx') return 'typescript';
  if (ext === 'json') return 'json';
  if (ext === 'svg') return 'svg';
  const trimmed = String(code || '').trim();
  if (/^<!doctype\s+html|<html[\s>]|<body[\s>]|<div[\s>]/i.test(trimmed)) return 'html';
  if (/^<svg[\s>]/i.test(trimmed)) return 'svg';
  if (/^[\[{]/.test(trimmed)) {
    try { JSON.parse(trimmed); return 'json'; } catch {}
  }
  if (/^[\s\S]*\{[\s\S]*:[\s\S]*;[\s\S]*\}/.test(trimmed) && !/\bfunction\b|\bconst\b|\blet\b/.test(trimmed)) return 'css';
  if (/\b(function|const|let|var|document\.|window\.|addEventListener|=>)\b/.test(trimmed)) return 'javascript';
  return 'text';
}

function findColorToken(raw, norm) {
  const hex = String(raw || '').match(/#[0-9a-fA-F]{3,8}\b/);
  if (hex) return { label: hex[0], hex: hex[0] };
  const rgb = String(raw || '').match(/rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*[\d.]+)?\s*\)/i);
  if (rgb) return { label: rgb[0], hex: rgb[0] };
  const keys = Object.keys(PT_COLORS).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    if (new RegExp(`\\b${k}\\b`).test(norm)) {
      return { label: k, hex: PT_COLORS[k] };
    }
  }
  return null;
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

// =========================================================================
// 1. INSPEÇÃO & REVISÃO DE CÓDIGO (como um desenvolvedor sênior)
// =========================================================================
export function inspectCode(code, filename = 'index.html') {
  const src = String(code || '');
  // Mascara Base64 para manter análise ultra-rápida mesmo em HTML de 1MB–8MB!
  const { masked } = maskBase64Blobs(src);
  const lines = masked.split(/\r?\n/);
  const language = detectLanguage(masked.slice(0, 4000), filename);
  const issues = [];
  const variables = [];
  const seenVars = new Set();

  // Variáveis de jogo / app com número de linha e valor atual
  const varRx = /\b(?:let|const|var)?\s*(lives?|vidas?|hp|health|saude|hearts?|corac(?:oes|ao)|score|pontos?|pts|speed|velocidade|vel|gravity|gravidade|jump(?:Force|Power)?|pulo|damage|dano|ammo|municao|bullets?|balas?|coins?|moedas?|timer?|tempo|level|nivel|fase|wave|onda|cd|cooldown)\s*([=:])\s*(-?\d+(?:\.\d+)?|['"`][^'"`]{0,20}['"`]|true|false)/gi;
  let m;
  while ((m = varRx.exec(masked)) !== null) {
    const line = lineNumberAt(masked, m.index);
    const name = m[1];
    const value = m[3];
    const key = `${name}:${line}`;
    if (!seenVars.has(key) && variables.length < 40) {
      seenVars.add(key);
      variables.push({
        name,
        value,
        line,
        snippet: (lines[line - 1] || '').trim().slice(0, 90),
      });
    }
  }

  // Cores dominantes encontradas
  const colorMatches = masked.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || [];
  const colorFreq = new Map();
  for (const c of colorMatches) {
    const lc = c.toLowerCase();
    colorFreq.set(lc, (colorFreq.get(lc) || 0) + 1);
  }
  const colors = [...colorFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([hex, count]) => ({ hex, count }));

  // Funções encontradas
  const fnNames = [];
  const fnRx = /\bfunction\s+([a-zA-Z_$][\w$]*)\s*\(|\b(?:const|let)\s+([a-zA-Z_$][\w$]*)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/g;
  while ((m = fnRx.exec(masked)) !== null && fnNames.length < 30) {
    fnNames.push({ name: m[1] || m[2], line: lineNumberAt(masked, m.index) });
  }

  // Textos visíveis (títulos e botões)
  const texts = [];
  const tagTextRx = /<(title|h1|h2|h3|button|a)\b[^>]*>([^<]{1,60})<\/\1>/gi;
  while ((m = tagTextRx.exec(masked)) !== null && texts.length < 20) {
    const clean = m[2].trim();
    if (clean) texts.push({ tag: m[1].toLowerCase(), text: clean, line: lineNumberAt(masked, m.index) });
  }

  // Checagens reais de qualidade, bugs e acessibilidade
  if (language === 'html') {
    if (!/<!doctype\s+html>/i.test(masked)) {
      issues.push({ severity: 'warn', line: 1, rule: 'doctype', message: 'Falta <!DOCTYPE html> no início do arquivo.' });
    }
    if (!/<meta\s[^>]*charset=/i.test(masked)) {
      issues.push({ severity: 'warn', line: 1, rule: 'charset', message: 'Falta <meta charset="UTF-8"> (pode quebrar acentos).' });
    }
    if (!/<meta\s[^>]*name=["']viewport["']/i.test(masked)) {
      issues.push({ severity: 'warn', line: 1, rule: 'viewport', message: 'Falta meta viewport para responsividade em celular.' });
    }
    if (!/<title>[^<]+<\/title>/i.test(masked)) {
      issues.push({ severity: 'info', line: 1, rule: 'title', message: 'Tag <title> ausente ou vazia.' });
    }
    if (!/<html[^>]*\blang=/i.test(masked)) {
      issues.push({ severity: 'info', line: 1, rule: 'lang', message: 'Recomendado adicionar lang="pt-BR" na tag <html>.' });
    }
    // Imagens sem alt
    const imgRx = /<img\b([^>]*)>/gi;
    while ((m = imgRx.exec(masked)) !== null) {
      if (!/\balt\s*=/i.test(m[1])) {
        issues.push({ severity: 'warn', line: lineNumberAt(masked, m.index), rule: 'img-alt', message: 'Tag <img> sem atributo alt (acessibilidade).' });
      }
    }
    // Botões sem type
    let btnNoType = 0;
    const btnRx = /<button\b([^>]*)>/gi;
    while ((m = btnRx.exec(masked)) !== null) {
      if (!/\btype\s*=/i.test(m[1])) btnNoType++;
    }
    if (btnNoType > 0) {
      issues.push({ severity: 'info', line: 1, rule: 'button-type', message: `${btnNoType} <button> sem atributo type="button".` });
    }
    // IDs duplicados
    const idMap = new Map();
    const idRx = /\bid=["']([^"']+)["']/gi;
    while ((m = idRx.exec(masked)) !== null) {
      const id = m[1];
      idMap.set(id, (idMap.get(id) || 0) + 1);
    }
    for (const [id, count] of idMap.entries()) {
      if (count > 1) {
        issues.push({ severity: 'error', line: 1, rule: 'dup-id', message: `ID duplicado "#${id}" aparece ${count} vezes no HTML.` });
      }
    }
  }

  if (language === 'html' || language === 'javascript' || language === 'typescript') {
    // Balanço de chaves/parênteses nos scripts
    const jsBlock = language === 'html'
      ? [...masked.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((x) => x[1]).join('\n')
      : masked;
    if (jsBlock.trim()) {
      const braceOpen = (jsBlock.match(/\{/g) || []).length;
      const braceClose = (jsBlock.match(/\}/g) || []).length;
      if (braceOpen !== braceClose) {
        issues.push({
          severity: 'error',
          line: lines.length,
          rule: 'unbalanced-braces',
          message: `Chaves desbalanceadas no JS: ${braceOpen} "{" vs ${braceClose} "}".`,
        });
      }
      if (/\beval\s*\(/.test(jsBlock)) {
        issues.push({ severity: 'error', line: lineNumberAt(masked, masked.indexOf('eval(')), rule: 'no-eval', message: 'Uso de eval() detectado — risco de segurança e lentidão.' });
      }
      if (/\bdocument\.write\s*\(/.test(jsBlock)) {
        issues.push({ severity: 'warn', line: lineNumberAt(masked, masked.indexOf('document.write(')), rule: 'no-doc-write', message: 'document.write() bloqueia carregamento; prefira createElement/appendChild.' });
      }
      if (/\bvar\s+[a-zA-Z_$]/.test(jsBlock)) {
        const count = (jsBlock.match(/\bvar\s+[a-zA-Z_$]/g) || []).length;
        issues.push({ severity: 'info', line: 1, rule: 'prefer-let', message: `${count} declaração(ões) usando "var" — pode modernizar para let/const.` });
      }
      if (/\bconsole\.log\s*\(/.test(jsBlock)) {
        const count = (jsBlock.match(/\bconsole\.log\s*\(/g) || []).length;
        issues.push({ severity: 'info', line: 1, rule: 'console-log', message: `${count} chamada(s) console.log() encontradas.` });
      }
      if (/\balert\s*\(/.test(jsBlock)) {
        issues.push({ severity: 'info', line: lineNumberAt(masked, masked.indexOf('alert(')), rule: 'avoid-alert', message: 'alert() trava a interface; pode trocar por toast/modal customizado.' });
      }
    }
  }

  if (language === 'json') {
    try {
      JSON.parse(src);
    } catch (e) {
      issues.push({ severity: 'error', line: 1, rule: 'json-syntax', message: `JSON inválido: ${e instanceof Error ? e.message : String(e)}` });
    }
  }

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warnCount = issues.filter((i) => i.severity === 'warn').length;
  const infoCount = issues.filter((i) => i.severity === 'info').length;
  const score = Math.max(20, Math.min(100, 100 - errorCount * 22 - warnCount * 8 - infoCount * 2));
  const { sections } = buildStructureMap(src, language);
  const media = analyzeMediaAndSvg(src);
  const { modern: modernFeatures, apis: jsApis } = detectModernFeatures(src);

  return {
    filename,
    language,
    lines: lines.length,
    bytes: src.length,
    score,
    hasStyle: /<style[\s>]/i.test(masked) || language === 'css',
    hasScript: /<script[\s>]/i.test(masked) || language === 'javascript' || language === 'typescript',
    hasCanvas: /<canvas[\s>]/i.test(masked),
    hasLocalStorage: /localStorage/.test(masked),
    functions: fnNames,
    variables,
    colors,
    texts,
    issues,
    sections,
    media,
    modernFeatures,
    jsApis,
    summary: `${lines.length} linhas (${language.toUpperCase()}) · ${src.length >= 1024 * 1024 ? (src.length / (1024 * 1024)).toFixed(2) + ' MB' : (src.length / 1024).toFixed(1) + ' KB'} · Nota ${score}/100 · ${sections.length} bloco(s) · ${errorCount} erro(s), ${warnCount} aviso(s).`,
  };
}

// =========================================================================
// 2. DIFF UNIFICADO LINHA A LINHA (Antes vs Depois — seguro para arquivos 1MB+)
// =========================================================================
export function computeLineDiff(before, after, maxLines = 400) {
  if (before === after) {
    return { added: 0, removed: 0, changed: false, rows: [] };
  }
  const safeBefore = String(before || '').length > 150_000 ? maskBase64Blobs(before).masked : String(before || '');
  const safeAfter = String(after || '').length > 150_000 ? maskBase64Blobs(after).masked : String(after || '');
  const a = safeBefore.split(/\r?\n/);
  const b = safeAfter.split(/\r?\n/);

  // Prefixo e sufixo comuns para manter o algoritmo super rápido em arquivos grandes
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length - 1;
  let endB = b.length - 1;
  while (endA >= start && endB >= start && a[endA] === b[endB]) {
    endA--;
    endB--;
  }

  const rows = [];
  let added = 0;
  let removed = 0;

  // Contexto antes
  const ctxStart = Math.max(0, start - 3);
  for (let i = ctxStart; i < start; i++) {
    rows.push({ kind: 'equal', oldLine: i + 1, newLine: i + 1, text: a[i] });
  }

  const midA = a.slice(start, endA + 1);
  const midB = b.slice(start, endB + 1);

  if (midA.length * midB.length <= 40000) {
    // LCS exato para trechos moderados
    const m = midA.length;
    const n = midB.length;
    const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        dp[i][j] = midA[i] === midB[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < m && j < n && rows.length < maxLines) {
      if (midA[i] === midB[j]) {
        rows.push({ kind: 'equal', oldLine: start + i + 1, newLine: start + j + 1, text: midA[i] });
        i++; j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        rows.push({ kind: 'remove', oldLine: start + i + 1, newLine: null, text: midA[i] });
        removed++; i++;
      } else {
        rows.push({ kind: 'add', oldLine: null, newLine: start + j + 1, text: midB[j] });
        added++; j++;
      }
    }
    while (i < m && rows.length < maxLines) {
      rows.push({ kind: 'remove', oldLine: start + i + 1, newLine: null, text: midA[i] });
      removed++; i++;
    }
    while (j < n && rows.length < maxLines) {
      rows.push({ kind: 'add', oldLine: null, newLine: start + j + 1, text: midB[j] });
      added++; j++;
    }
  } else {
    for (let i = 0; i < midA.length && rows.length < maxLines; i++) {
      rows.push({ kind: 'remove', oldLine: start + i + 1, newLine: null, text: midA[i] });
      removed++;
    }
    for (let j = 0; j < midB.length && rows.length < maxLines; j++) {
      rows.push({ kind: 'add', oldLine: null, newLine: start + j + 1, text: midB[j] });
      added++;
    }
  }

  // Contexto depois
  const ctxEnd = Math.min(a.length, endA + 4);
  for (let i = endA + 1; i < ctxEnd && rows.length < maxLines; i++) {
    rows.push({
      kind: 'equal',
      oldLine: i + 1,
      newLine: i + 1 + (b.length - a.length),
      text: a[i],
    });
  }

  return { added, removed, changed: added > 0 || removed > 0, rows };
}

// =========================================================================
// 3. HELPERS PARA EDIÇÃO CIRÚRGICA EM HTML / CSS / JS
// =========================================================================
function injectCss(code, cssRule, language) {
  if (language === 'css') {
    return `${code.trimEnd()}\n\n${cssRule}\n`;
  }
  if (/<\/style>/i.test(code)) {
    return code.replace(/<\/style>/i, `\n${cssRule}\n</style>`);
  }
  const block = `<style>\n${cssRule}\n</style>\n`;
  if (/<\/head>/i.test(code)) return code.replace(/<\/head>/i, `${block}</head>`);
  if (/<body[^>]*>/i.test(code)) return code.replace(/(<body[^>]*>)/i, `$1\n${block}`);
  return `${block}${code}`;
}

function injectHtmlBeforeBodyClose(code, snippet) {
  if (/<\/body>/i.test(code)) {
    return code.replace(/<\/body>/i, `${snippet}\n</body>`);
  }
  return `${code}\n${snippet}`;
}

function injectJs(code, snippet, language) {
  if (language === 'javascript' || language === 'typescript') {
    return `${code.trimEnd()}\n\n${snippet}\n`;
  }
  return injectHtmlBeforeBodyClose(code, `<script>\n${snippet}\n</script>`);
}

function replaceTextOutsideTags(code, from, to) {
  const escaped = escapeRegExp(from);
  const rx = new RegExp(escaped, 'gi');
  let count = 0;

  // Para JS/CSS/TXT faz substituição direta em literais/texto
  const isHtmlLike = /<[a-z][^>]*>/i.test(code);
  if (!isHtmlLike) {
    const next = code.replace(rx, () => { count++; return to; });
    return { next, count };
  }

  // Para HTML, preserva tags e base64; atualiza texto visível e atributos legíveis (placeholder/title/alt/aria-label)
  const parts = code.split(/(<[^>]+>)/g);
  const next = parts.map((part) => {
    if (part.startsWith('<') && part.endsWith('>')) {
      if (/^<[^>]*\b(placeholder|alt|title|aria-label)=/i.test(part)) {
        return part.replace(/((?:placeholder|alt|title|aria-label)\s*=\s*["'])([^"']*)(["'])/gi, (_, pre, val, post) => {
          const nv = val.replace(rx, () => { count++; return to; });
          return `${pre}${nv}${post}`;
        });
      }
      return part;
    }
    if (part.includes('data:image/')) return part;
    return part.replace(rx, () => { count++; return to; });
  }).join('');

  return { next, count };
}

// Divide comandos compostos em português respeitando strings entre aspas
export function splitCompoundInstructions(prompt) {
  const raw = String(prompt || '').trim();
  const segments = [];
  let current = '';
  let quote = null;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if ((ch === '"' || ch === "'" || ch === '“' || ch === '”') && raw[i - 1] !== '\\') {
      if (!quote) quote = ch === '“' ? '”' : ch;
      else if (ch === quote || (quote === '”' && ch === '”')) quote = null;
      current += ch;
      continue;
    }
    if (!quote) {
      const rest = raw.slice(i);
      const sep = rest.match(/^(?:\s*;\s*|\s*,\s*(?:e\s+)?|\s+\be\s+(?=(?:muda|troca|altera|substitui|coloca|coloque|bota|poe|põe|deixa|tira|remove|adiciona|insere|aumenta|diminui|ativa|desativa|corrige|revisa|cria|faz)\b))/i);
      if (sep) {
        if (current.trim()) segments.push(current.trim());
        current = '';
        i += sep[0].length - 1;
        continue;
      }
    }
    current += ch;
  }
  if (current.trim()) segments.push(current.trim());
  return segments.length > 1 ? segments : [raw];
}

// =========================================================================
// 4. PATCHER CIRÚRGICO MULTI-ETAPA (Aplica cada instrução e registra passo!)
// =========================================================================
function applySingleInstruction(code, instruction, language, steps, changes) {
  const raw = instruction.trim();
  const norm = normPt(raw);
  let next = code;

  const pushStep = (title, detail) => {
    steps.push({ step: steps.length + 1, title, detail, status: 'done' });
  };

  // --- A) VIDA ILIMITADA / IMORTAL / ALTERAR QUANTIDADE DE VIDAS ---
  if (/\b(vidas?\s+(?:ilimitad[ao]s?|infinit[ao]s?)|imortal|invencivel|god\s*mode|nao\s+morr\w*|sem\s+perder\s+vida|energia\s+infinit[ao]|hp\s+infinit[ao]|999\s*vidas?|\d{1,4}\s*vidas?)\b/.test(norm)) {
    const unlimited = /\b(ilimitad[ao]s?|infinit[ao]s?|imortal|invencivel|god\s*mode|nao\s+morr\w*|sem\s+perder\s+vida)\b/.test(norm);
    const numMatch = raw.match(/\b(\d{1,5})\s*(?:vidas?|hp|corac)/i);
    const targetLives = unlimited ? 999999 : numMatch ? Number(numMatch[1]) : 10;
    const foundHits = [];

    const varNames = '(lives?|vidas?|hp|maxHp|health|maxHealth|saude|hearts?|coracoes|coracao)';
    const initRx = new RegExp(`(\\b(?:let|const|var)\\s+${varNames}\\s*=\\s*)(\\d+)`, 'gi');
    const assignRx = new RegExp(`(\\b${varNames}\\s*=\\s*)(\\d+)`, 'gi');
    const decRx = new RegExp(`(\\b${varNames})\\s*--|\\b${varNames}\\s*-=\\s*[^;\\n}]+`, 'gi');

    next = next.replace(initRx, (full, pre, _name, oldVal, offset) => {
      foundHits.push(`linha ${lineNumberAt(code, offset)}: "${full.trim()}" → ${targetLives}`);
      return `${pre}${targetLives}`;
    });

    if (foundHits.length === 0) {
      next = next.replace(assignRx, (full, pre, _name, oldVal, offset) => {
        if (Number(oldVal) === 0 && !unlimited) return full;
        foundHits.push(`linha ${lineNumberAt(code, offset)}: "${full.trim()}" → ${targetLives}`);
        return `${pre}${targetLives}`;
      });
    } else {
      // Também atualiza resets do tipo lives = 3;
      next = next.replace(new RegExp(`(\\b${varNames}\\s*=\\s*)([1-9]\\d?)\\b`, 'gi'), (full, pre) => `${pre}${targetLives}`);
    }

    if (unlimited) {
      let protectedCount = 0;
      next = next.replace(decRx, (full, name1, name2) => {
        protectedCount++;
        const n = name1 || name2;
        return `(${n} = ${targetLives})`;
      });
      // Evita game over por vida <= 0
      next = next.replace(/\bif\s*\(\s*(lives?|vidas?|hp|health|hearts?)\s*<=\s*0\s*\)/gi, 'if (false /* vida ilimitada */)');
      next = next.replace(/(lvEl|livesEl|vidaEl|hpEl)\.textContent\s*=\s*[^;\n]+/gi, `$1.textContent = '∞'`);
      if (protectedCount > 0) {
        foundHits.push(`${protectedCount} decremento(s) de vida neutralizado(s)`);
      }
      // Garante selo visual discreto e override global se for HTML/jogo mesmo sem variável encontrada
      if (foundHits.length === 0 && language === 'html') {
        next = injectHtmlBeforeBodyClose(
          next,
          `<!-- FORJA_GOD_MODE -->\n<script>window.__FORJA_GOD_MODE__=true;setInterval(()=>{document.querySelectorAll('#lives,#lvEl,#vidas,#hp,#health,.lives,.vidas').forEach(el=>{el.textContent='∞';});},250);</script>`
        );
        foundHits.push('Nenhuma variável numérica explícita encontrada — injetado modo global ∞ no HUD de vidas');
      }
    }

    const msg = unlimited
      ? `Vida ilimitada ativada (${foundHits.slice(0, 4).join(' · ')})`
      : `Vidas alteradas para ${targetLives} (${foundHits.slice(0, 4).join(' · ')})`;
    pushStep('Busca e alteração de vidas/HP', msg);
    changes.push(msg);
    return next;
  }

  // --- B) ALTERAR OUTRA VARIÁVEL NUMÉRICA (score, speed, jump, gravity, ammo, coins, timer, damage, level) ---
  const statMap = [
    { rx: /\b(pontos?|score|pontuacao)\b/, vars: 'score|pontos?|pts', label: 'pontos' },
    { rx: /\b(velocidade|speed|veloz)\b/, vars: 'speed|velocidade|vel', label: 'velocidade' },
    { rx: /\b(pulo|jump)\b/, vars: 'jumpForce|jumpPower|jump|pulo', label: 'força do pulo' },
    { rx: /\b(gravidade|gravity)\b/, vars: 'gravity|gravidade', label: 'gravidade' },
    { rx: /\b(municao|balas?|ammo)\b/, vars: 'ammo|municao|bullets?', label: 'munição' },
    { rx: /\b(moedas?|coins?|dinheiro|gold)\b/, vars: 'coins?|moedas?|gold|money', label: 'moedas' },
    { rx: /\b(tempo|timer|segundos?)\b/, vars: 'timeLeft|timer|tempo|seconds', label: 'tempo' },
    { rx: /\b(dano|damage|forca)\b/, vars: 'damage|dano|dmg', label: 'dano' },
  ];
  for (const st of statMap) {
    if (st.rx.test(norm)) {
      const inf = /\b(ilimitad[ao]s?|infinit[ao]s?)\b/.test(norm);
      const nMatch = raw.match(/(\d+(?:\.\d+)?)/);
      if (inf || nMatch) {
        const val = inf ? 999999 : Number(nMatch[1]);
        let count = 0;
        const rx = new RegExp(`(\\b(?:let|const|var)?\\s*(?:${st.vars})\\s*=\\s*)(-?\\d+(?:\\.\\d+)?)`, 'gi');
        next = next.replace(rx, (full, pre) => { count++; return `${pre}${val}`; });
        if (count > 0) {
          const msg = `${st.label} alterado(a) para ${inf ? '∞ (999999)' : val} em ${count} local(is).`;
          pushStep(`Variável "${st.label}" atualizada`, msg);
          changes.push(msg);
          return next;
        }
      }
    }
  }

  // --- C) SUBSTITUIÇÃO EXATA DE TEXTO ("muda o texto 'X' para 'Y'", "troca X por Y") ---
  const quotedReplace = raw.match(/(?:muda|mudar|mude|troca|trocar|troque|altera|alterar|altere|substitui|substituir|substitua|renomeia)\s+(?:o\s+texto\s+|a\s+palavra\s+|a\s+frase\s+|o\s+titulo\s+|o\s+nome\s+|o\s+botao\s+)?["“'‘]([^"”'’]+)["”'’]\s+(?:para|por|p\/|->|=>)\s+["“'‘]([^"”'’]+)["”'’]/i);
  const plainReplace = !quotedReplace
    ? raw.match(/(?:muda|mudar|mude|troca|trocar|troque|altera|alterar|altere|substitui|substituir|substitua)\s+(?:o\s+texto\s+|a\s+palavra\s+|a\s+frase\s+)([^"'=\n]{1,60}?)\s+(?:para|por|p\/|->)\s+(.+)$/i)
    : null;
  if (quotedReplace || plainReplace) {
    const from = unquote((quotedReplace || plainReplace)[1]);
    const to = unquote((quotedReplace || plainReplace)[2]);
    if (from && to !== undefined) {
      const res = replaceTextOutsideTags(next, from, to);
      if (res.count > 0) {
        next = res.next;
        const msg = `Texto "${from}" substituído por "${to}" (${res.count} ocorrência(s)).`;
        pushStep('Busca e troca de texto', msg);
        changes.push(msg);
        return next;
      }
      // Fallback: tenta em todo o arquivo caso esteja dentro de JS
      const rawRx = new RegExp(escapeRegExp(from), 'gi');
      let rawCount = 0;
      next = next.replace(rawRx, () => { rawCount++; return to; });
      if (rawCount > 0) {
        const msg = `String "${from}" substituída por "${to}" no código (${rawCount} ocorrência(s)).`;
        pushStep('Busca e troca no código-fonte', msg);
        changes.push(msg);
        return next;
      }
      pushStep('Texto não encontrado', `Não localizei "${from}" no arquivo atual — verifique maiúsculas ou trechos exatos.`);
      changes.push(`Aviso: "${from}" não foi encontrado no código.`);
      return next;
    }
  }

  // --- C2) DEIXAR SÓ UM TEXTO ESPECÍFICO ("deixa só escrito 'hello word!'", "remova todo texto e deixa hello word") ---
  if (language === 'html') {
    const onlyTextPatterns = [
      /^(?:remova|remove|apaga|apague|tira|tire|limpa|limpe|deleta|delete)\s+(?:todo\s+(?:o\s+)?texto|tudo(?:\s+o\s+texto)?)\s+(?:e\s+)?(?:deixa|deixe|coloca|coloque|bota|bote|escreve|escreva|poe|põe|muda\s+para|fica(?:\s+com)?)\s+(?:s[oó]\s+|apenas\s+|somente\s+)?(?:escrito\s+|a\s+frase\s+|o\s+texto\s+)?(.+)$/i,
      /^(?:deixa|deixe|coloca|coloque|bota|bote|muda|mude|poe|põe|fica(?:\s+com)?)\s+(?:s[oó]|apenas|somente)\s+(?:escrito|escrevendo|com\s+o\s+texto|com\s+a\s+frase|o\s+texto|a\s+frase)\s*[:\-]?\s*(.+)$/i,
      /^(?:troca|troque|substitui|substitua|muda|mude|altera|altere)\s+(?:todo\s+(?:o\s+)?texto|tudo(?:\s+que\s+ta\s+escrito)?)\s+(?:por|para|pra)\s+(.+)$/i,
      /^(?:s[oó]|apenas|somente)\s+(?:escreve|escreva|escrito|o\s+texto|a\s+frase)\s*[:\-]?\s*(.+)$/i,
      /^(?:deixa|deixe)\s+(?:s[oó]|apenas|somente)\s+["“'‘`]([^"”'’`]+)["”'’`]/i,
      /^(?:escreve|escreva)\s+(?:s[oó]|apenas|somente)\s+(.+)$/i,
    ];
    for (const rx of onlyTextPatterns) {
      const mt = raw.match(rx);
      if (mt && mt[1]) {
        const onlyTxt = unquote(mt[1]).slice(0, 300);
        if (onlyTxt) {
          const prevColor = next.match(/body\s*\{[^}]*\bcolor\s*:\s*([^;!}\n]+)/i)?.[1]?.trim();
          const prevBg = next.match(/body\s*\{[^}]*\bbackground(?:-color)?\s*:\s*([^;!}\n]+)/i)?.[1]?.trim();
          const reqCol = findColorToken(raw, norm);
          const colorVal = reqCol ? reqCol.hex : prevColor || '';
          const styleLines = [];
          if (colorVal || prevBg) {
            styleLines.push(`body { ${colorVal ? `color: ${colorVal} !important; ` : ''}${prevBg ? `background: ${prevBg} !important;` : ''} }`.trim());
          }
          const styleTag = styleLines.length ? `  <style>\n${styleLines.join('\n')}\n  </style>\n` : '';
          next = `<!doctype html>\n<html lang="pt-BR">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${escapeHtml(onlyTxt)}</title>\n${styleTag}</head>\n<body>\n${escapeHtml(onlyTxt)}\n</body>\n</html>`;
          const msg = `Todo o conteúdo foi substituído para deixar apenas o texto: "${onlyTxt}".`;
          pushStep('Substituição para texto único', msg);
          changes.push(msg);
          return next;
        }
      }
    }
  }

  // --- D) TROCAR TÍTULO (<title> e <h1>) ---
  const titleMatch = raw.match(/(?:muda|mudar|mude|troca|trocar|altera|alterar|define|coloca)\s+(?:o\s+)?(?:titulo|title|h1|cabecalho)\s+(?:para|por|como)\s+(.+)$/i);
  if (titleMatch && language === 'html') {
    const newTitle = unquote(titleMatch[1]);
    if (newTitle) {
      let updated = 0;
      if (/<title>[\s\S]*?<\/title>/i.test(next)) {
        next = next.replace(/<title>[\s\S]*?<\/title>/i, () => { updated++; return `<title>${escapeHtml(newTitle)}</title>`; });
      }
      if (/<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(next)) {
        next = next.replace(/(<h1\b[^>]*>)[\s\S]*?(<\/h1>)/i, (_, a, b) => { updated++; return `${a}${escapeHtml(newTitle)}${b}`; });
      }
      if (updated > 0) {
        const msg = `Título atualizado para "${newTitle}" (${updated} tag(s)).`;
        pushStep('Título da página alterado', msg);
        changes.push(msg);
        return next;
      }
    }
  }

  // --- E) ALTERAÇÃO EXATA DE VARIÁVEL ("muda a variavel X para Y") ---
  const varChangeMatch = raw.match(/(?:muda|troca|altera|define|coloca)\s+(?:a\s+)?(?:variavel|var|const|let)\s+([a-zA-Z_$][\w$]*)\s+(?:para|por|=)\s+(.+)$/i);
  if (varChangeMatch) {
    const varName = varChangeMatch[1];
    const newVal = varChangeMatch[2].trim().replace(/[.;]+$/, '');
    const rx = new RegExp(`(\\b(?:let|const|var)\\s+${escapeRegExp(varName)}\\s*=\\s*)([^;\\n]+)`, 'g');
    let count = 0;
    next = next.replace(rx, (_, pre) => { count++; return `${pre}${newVal}`; });
    if (count > 0) {
      const msg = `Variável "${varName}" alterada para ${newVal} (${count} local(is)).`;
      pushStep(`Variável "${varName}" atualizada`, msg);
      changes.push(msg);
      return next;
    }
  }

  // --- F) EDIÇÃO DE CORES & TEMAS (CSS Variables + Regras + Canvas) ---
  const color = findColorToken(raw, norm);
  if (color && /\b(cor|cores|fundo|background|texto|letra|fonte|botao|botoes|borda|titulo|h1|card|cartao|header|cabecalho|footer|rodape|link|canvas|destaque|primaria|pinta|colorir|deixa|muda|troca|altera)\b/.test(norm)) {
    const isBg = /\b(fundo|background|tela|pagina|body)\b/.test(norm);
    const isText = /\b(texto|letra|fonte|paragrafo|color)\b/.test(norm) && !isBg;
    const isBtn = /\b(botao|botoes|button|btn)\b/.test(norm);
    const isTitle = /\b(titulo|h1|h2|heading)\b/.test(norm);
    const isBorder = /\b(borda|border|contorno)\b/.test(norm);
    const isCanvas = /\b(canvas|cenario|jogo)\b/.test(norm);
    const isHeader = /\b(header|cabecalho|menu|nav|topo)\b/.test(norm);
    const isFooter = /\b(footer|rodape)\b/.test(norm);
    const isLink = /\blink|links\b/.test(norm);

    let css = '';
    let desc = '';
    if (isBg) {
      css = `html, body { background: ${color.hex} !important; background-color: ${color.hex} !important; }`;
      if (color.hex === '#09090b' || color.hex === '#000000' || color.hex === '#1f2937' || color.hex === '#334155') {
        css += `\nbody { color: #f8fafc !important; }`;
      }
      if (isCanvas || /<canvas/i.test(next)) {
        css += `\ncanvas { background: ${color.hex} !important; }`;
        next = next.replace(/(ctx|x)\.fillStyle\s*=\s*['"][^'"]+['"]\s*;\s*\1\.fillRect\(\s*0\s*,\s*0/g, `$1.fillStyle='${color.hex}';$1.fillRect(0,0`);
      }
      desc = `Fundo alterado para ${color.label} (${color.hex})`;
    } else if (isBtn) {
      css = `button, .btn, [role="button"], input[type="submit"] { background: ${color.hex} !important; background-color: ${color.hex} !important; border-color: ${color.hex} !important; color: ${color.hex === '#ffffff' || color.hex === '#fefce8' ? '#0f172a' : '#ffffff'} !important; }`;
      desc = `Cor dos botões alterada para ${color.label} (${color.hex})`;
    } else if (isTitle) {
      css = `h1, h2, h3 { color: ${color.hex} !important; }`;
      desc = `Cor dos títulos alterada para ${color.label} (${color.hex})`;
    } else if (isText) {
      css = `body, p, span, li, label, h1, h2, h3 { color: ${color.hex} !important; }`;
      desc = `Cor do texto alterada para ${color.label} (${color.hex})`;
    } else if (isBorder) {
      css = `*, button, input, .card, canvas { border-color: ${color.hex} !important; }`;
      desc = `Cor das bordas alterada para ${color.label} (${color.hex})`;
    } else if (isHeader) {
      css = `header, nav { background: ${color.hex} !important; }`;
      desc = `Cor do cabeçalho/menu alterada para ${color.label} (${color.hex})`;
    } else if (isFooter) {
      css = `footer { background: ${color.hex} !important; }`;
      desc = `Cor do rodapé alterada para ${color.label} (${color.hex})`;
    } else if (isLink) {
      css = `a { color: ${color.hex} !important; }`;
      desc = `Cor dos links alterada para ${color.label} (${color.hex})`;
    } else {
      // Se for uma página simples só de texto (sem botões/canvas/cards/sections),
      // "cor preto" / "cor azul" refere-se diretamente à cor do TEXTO visível!
      const isPlainTextDoc =
        language === 'html' &&
        !/<(?:button|canvas|section|article|header|nav|form|input|img|svg)\b/i.test(next) &&
        !/--primary\s*:/i.test(next);
      if (isPlainTextDoc) {
        css = `html, body, p, span, li, label, h1, h2, h3 { color: ${color.hex} !important; }`;
        desc = `Cor do texto alterada para ${color.label} (${color.hex})`;
      } else {
        next = next.replace(/(--primary\s*:\s*)([^;}\n]+)/i, `$1${color.hex}`);
        css = `:root { --primary: ${color.hex}; --accent: ${color.hex}; }\nbutton, .btn { background-color: ${color.hex} !important; color: #fff !important; }\nh1, h2, a { color: ${color.hex} !important; }`;
        desc = `Cor principal/destaque alterada para ${color.label} (${color.hex})`;
      }
    }

    next = injectCss(next, `/* Forja Edit: ${desc} */\n${css}`, language);
    pushStep('Alteração de cor / CSS', desc);
    changes.push(desc);
    return next;
  }

  // --- G) TEMA ESCURO / CLARO ---
  if (/\b(modo\s+escuro|tema\s+escuro|dark\s*mode|deixa\s+escuro)\b/.test(norm)) {
    next = injectCss(next, `/* Forja Edit: Modo escuro */\n:root { color-scheme: dark; --bg: #0f172a; --surface: #1e293b; --text: #f8fafc; }\nhtml, body { background: #0f172a !important; color: #f8fafc !important; }\n.card, main, section, article, header, footer { background-color: #1e293b; color: #f8fafc; border-color: #334155; }`, language);
    const msg = 'Tema escuro aplicado ao CSS.';
    pushStep('Tema escuro aplicado', msg);
    changes.push(msg);
    return next;
  }
  if (/\b(modo\s+claro|tema\s+claro|light\s*mode|deixa\s+claro)\b/.test(norm)) {
    next = injectCss(next, `/* Forja Edit: Modo claro */\n:root { color-scheme: light; --bg: #f8fafc; --surface: #ffffff; --text: #0f172a; }\nhtml, body { background: #f8fafc !important; color: #0f172a !important; }`, language);
    const msg = 'Tema claro aplicado ao CSS.';
    pushStep('Tema claro aplicado', msg);
    changes.push(msg);
    return next;
  }

  // --- H) TAMANHO DA FONTE / ARREDONDAMENTO / SOMBRA / CENTRALIZAR ---
  if (/\b(aumenta|maior|grande)\b/.test(norm) && /\b(fonte|letra|texto)\b/.test(norm)) {
    const px = raw.match(/(\d{2})\s*px/i)?.[1] || '19';
    next = injectCss(next, `body { font-size: ${px}px !important; line-height: 1.65 !important; }`, language);
    const msg = `Tamanho da fonte aumentado para ${px}px.`;
    pushStep('Tipografia ajustada', msg); changes.push(msg); return next;
  }
  if (/\b(diminui\w*|menor|pequen\w*)\b/.test(norm) && /\b(fonte|letra|texto)\b/.test(norm)) {
    const px = raw.match(/(\d{2})\s*px/i)?.[1] || '13';
    next = injectCss(next, `body { font-size: ${px}px !important; }`, language);
    const msg = `Tamanho da fonte reduzido para ${px}px.`;
    pushStep('Tipografia ajustada', msg); changes.push(msg); return next;
  }
  if (/\b(arredonda\w*|border\s*radius)\b/.test(norm)) {
    next = injectCss(next, `button, input, textarea, select, .card, canvas, img { border-radius: 14px !important; }`, language);
    const msg = 'Bordas arredondadas (14px) aplicadas.';
    pushStep('Estilo visual ajustado', msg); changes.push(msg); return next;
  }
  if (/\b(quadrad\w*|sem\s+borda\s+arredondad\w*|canto\s+reto)\b/.test(norm)) {
    next = injectCss(next, `*, button, input, .card, canvas { border-radius: 0px !important; }`, language);
    const msg = 'Cantos retos (border-radius: 0) aplicados.';
    pushStep('Estilo visual ajustado', msg); changes.push(msg); return next;
  }
  if (/\bcentraliza|centralizar|no\s+centro|no\s+meio\b/.test(norm)) {
    next = injectCss(next, `body { text-align: center; }\ncanvas, main, .container { margin-left: auto !important; margin-right: auto !important; display: block; }`, language);
    const msg = 'Layout centralizado horizontalmente.';
    pushStep('Alinhamento ajustado', msg); changes.push(msg); return next;
  }

  // --- I0) SISTEMAS COMPLETOS DE JOGO (Game Over, Menu Inicial, Explosões/Shake, Recorde, Super Bomba, Timer) ---
  const gs = patchGameSystem(next, raw, 'index.html');
  if (gs.changed) {
    next = gs.code;
    const msg = gs.changes.join(' ');
    pushStep('Sistema de jogo injetado', msg);
    changes.push(msg);
    return next;
  }

  // --- I) INJEÇÃO DE MECÂNICAS & RECURSOS JS ---
  if (/\b(botao\s+de\s+pausa|sistema\s+de\s+pausa|pausar\s+jogo|coloca\s+pause|adiciona\s+pause|tecla\s+p)\b/.test(norm)) {
    const snippet = `(()=>{if(document.getElementById('forja-pause-btn'))return;let p=false;const b=document.createElement('button');b.id='forja-pause-btn';b.type='button';b.textContent='⏸ Pausar (P)';Object.assign(b.style,{position:'fixed',top:'12px',right:'12px',zIndex:9999,padding:'7px 12px',borderRadius:'8px',border:'none',background:'#0f172a',color:'#fff',font:'600 12px system-ui,sans-serif',cursor:'pointer'});const ov=document.createElement('div');ov.textContent='PAUSADO — aperte P para continuar';Object.assign(ov.style,{display:'none',position:'fixed',inset:0,zIndex:9998,background:'rgba(0,0,0,.6)',color:'#fff',font:'700 22px system-ui,sans-serif',alignItems:'center',justifyContent:'center'});const tog=()=>{p=!p;b.textContent=p?'▶ Continuar (P)':'⏸ Pausar (P)';ov.style.display=p?'flex':'none';window.__FORJA_PAUSED__=p;};b.onclick=tog;addEventListener('keydown',e=>{if(e.key==='p'||e.key==='P')tog();});document.body.append(ov,b);})();`;
    next = injectJs(next, snippet, language);
    const msg = 'Botão e atalho de Pausa (tecla P) adicionados.';
    pushStep('Mecânica de pausa injetada', msg); changes.push(msg); return next;
  }

  if (/\b(fps|medidor\s+de\s+fps|contador\s+de\s+fps)\b/.test(norm)) {
    const snippet = `(()=>{if(document.getElementById('forja-fps'))return;const d=document.createElement('div');d.id='forja-fps';Object.assign(d.style,{position:'fixed',top:'10px',left:'10px',zIndex:9999,background:'rgba(0,0,0,.72)',color:'#4ade80',padding:'4px 8px',borderRadius:'6px',font:'700 11px ui-monospace,monospace',pointerEvents:'none'});document.body.appendChild(d);let f=0,t=performance.now();const loop=()=>{f++;const n=performance.now();if(n-t>=500){d.textContent=Math.round((f*1000)/(n-t))+' FPS';f=0;t=n;}requestAnimationFrame(loop);};loop();})();`;
    next = injectJs(next, snippet, language);
    const msg = 'Contador de FPS em tempo real adicionado no canto superior esquerdo.';
    pushStep('HUD de FPS injetado', msg); changes.push(msg); return next;
  }

  if (/\b(menu\s+cheat|painel\s+cheat|menu\s+dev|painel\s+debug|hack\s+menu)\b/.test(norm)) {
    const snippet = `(()=>{if(document.getElementById('forja-cheat'))return;const w=document.createElement('div');w.id='forja-cheat';Object.assign(w.style,{position:'fixed',bottom:'14px',left:'14px',zIndex:9999,background:'rgba(15,23,42,.92)',color:'#fff',padding:'10px',borderRadius:'12px',font:'12px system-ui,sans-serif',display:'flex',gap:'6px',flexWrap:'wrap',maxWidth:'280px',boxShadow:'0 12px 30px rgba(0,0,0,.4)'});const mk=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;Object.assign(b.style,{background:'#2563eb',color:'#fff',border:'none',borderRadius:'6px',padding:'5px 8px',fontSize:'11px',fontWeight:'600',cursor:'pointer'});b.onclick=fn;return b;};w.append(mk('∞ Vidas',()=>{window.__FORJA_GOD_MODE__=true;if(typeof lives!=='undefined')lives=999999;}),mk('Reset',()=>location.reload()),mk('Fechar',()=>w.remove()));document.body.appendChild(w);})();`;
    next = injectJs(next, snippet, language);
    const msg = 'Painel Dev / Cheat flutuante adicionado.';
    pushStep('Painel Dev injetado', msg); changes.push(msg); return next;
  }

  if (/\b(controle\s+(?:mobile|celular|touch)|botoes?\s+(?:de\s+)?movimento|d-?pad)\b/.test(norm)) {
    const snippet = `(()=>{if(document.getElementById('forja-dpad'))return;const fire=(k,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key:k,code:k===' '?'Space':k,bubbles:true}));const box=document.createElement('div');box.id='forja-dpad';Object.assign(box.style,{position:'fixed',bottom:'16px',left:'50%',transform:'translateX(-50%)',zIndex:9999,display:'flex',gap:'10px'});[['◀','ArrowLeft'],['▲','ArrowUp'],['▼','ArrowDown'],['▶','ArrowRight'],['Ação',' ']].forEach(([l,k])=>{const b=document.createElement('button');b.type='button';b.textContent=l;Object.assign(b.style,{minWidth:'46px',height:'46px',borderRadius:'12px',border:'1px solid rgba(255,255,255,.3)',background:'rgba(15,23,42,.8)',color:'#fff',font:'700 15px system-ui,sans-serif',touchAction:'none'});b.onpointerdown=()=>fire(k,true);b.onpointerup=b.onpointercancel=()=>fire(k,false);box.appendChild(b);});document.body.appendChild(box);})();`;
    next = injectJs(next, snippet, language);
    const msg = 'Controles touch para celular (setas + ação) adicionados.';
    pushStep('Controles mobile injetados', msg); changes.push(msg); return next;
  }

  if (/\b(tela\s+cheia|fullscreen|botao\s+expandir)\b/.test(norm)) {
    const snippet = `(()=>{if(document.getElementById('forja-fs'))return;const b=document.createElement('button');b.id='forja-fs';b.type='button';b.textContent='⛶ Tela cheia';Object.assign(b.style,{position:'fixed',bottom:'14px',right:'14px',zIndex:9999,padding:'7px 12px',borderRadius:'8px',border:'none',background:'#0f172a',color:'#fff',font:'600 12px system-ui,sans-serif',cursor:'pointer'});b.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();document.body.appendChild(b);})();`;
    next = injectJs(next, snippet, language);
    const msg = 'Botão de Tela Cheia (Fullscreen) adicionado.';
    pushStep('Fullscreen adicionado', msg); changes.push(msg); return next;
  }

  if (/\b(voltar\s+ao\s+topo|scroll\s+top|botao\s+subir)\b/.test(norm)) {
    const snippet = `(()=>{if(document.getElementById('forja-top'))return;const b=document.createElement('button');b.id='forja-top';b.type='button';b.textContent='↑ Topo';Object.assign(b.style,{position:'fixed',bottom:'18px',right:'18px',zIndex:9999,padding:'9px 13px',borderRadius:'999px',border:'none',background:'#2563eb',color:'#fff',font:'600 12px system-ui,sans-serif',cursor:'pointer',boxShadow:'0 6px 20px rgba(0,0,0,.25)'});b.onclick=()=>scrollTo({top:0,behavior:'smooth'});document.body.appendChild(b);})();`;
    next = injectJs(next, snippet, language);
    const msg = 'Botão flutuante "↑ Topo" adicionado.';
    pushStep('Botão Voltar ao Topo', msg); changes.push(msg); return next;
  }

  if (/\b(confete|confetti)\b/.test(norm)) {
    const snippet = `(()=>{const c=document.createElement('canvas');Object.assign(c.style,{position:'fixed',inset:0,pointerEvents:'none',zIndex:9999});c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);const x=c.getContext('2d');const cols=['#f43f5e','#facc15','#10b981','#38bdf8','#a855f7'];const p=Array.from({length:90},()=>({x:Math.random()*c.width,y:-20-Math.random()*200,vy:2+Math.random()*4,vx:(Math.random()-.5)*3,s:5+Math.random()*6,c:cols[Math.floor(Math.random()*cols.length)]}));let frames=0;const loop=()=>{x.clearRect(0,0,c.width,c.height);p.forEach(o=>{o.x+=o.vx;o.y+=o.vy;x.fillStyle=o.c;x.fillRect(o.x,o.y,o.s,o.s*.7);});if(++frames<240)requestAnimationFrame(loop);else c.remove();};loop();})();`;
    next = injectJs(next, snippet, language);
    const msg = 'Efeito de confete animado adicionado.';
    pushStep('Efeito de confete injetado', msg); changes.push(msg); return next;
  }

  // --- J) INSERÇÃO DE CSS / JS / HTML RAW ---
  const rawCssMatch = raw.match(/^(?:adiciona|insere|coloca)?\s*css\s*:\s*([\s\S]+)$/i);
  if (rawCssMatch) {
    next = injectCss(next, rawCssMatch[1].trim(), language);
    const msg = 'Regra CSS personalizada inserida.';
    pushStep('CSS personalizado inserido', msg); changes.push(msg); return next;
  }
  const rawJsMatch = raw.match(/^(?:adiciona|insere|coloca)?\s*(?:js|javascript)\s*:\s*([\s\S]+)$/i);
  if (rawJsMatch) {
    next = injectJs(next, rawJsMatch[1].trim(), language);
    const msg = 'Código JavaScript personalizado inserido.';
    pushStep('JavaScript personalizado inserido', msg); changes.push(msg); return next;
  }
  const rawHtmlMatch = raw.match(/^(?:adiciona|insere|coloca)?\s*html\s*:\s*([\s\S]+)$/i);
  if (rawHtmlMatch && language === 'html') {
    next = injectHtmlBeforeBodyClose(next, rawHtmlMatch[1].trim());
    const msg = 'Bloco HTML personalizado inserido antes de </body>.';
    pushStep('HTML personalizado inserido', msg); changes.push(msg); return next;
  }

  // --- K) CORRIGIR AVISOS / MELHORAR / MODERNIZAR / FORMATAR CÓDIGO ---
  if (/\b(corrige|corrigir|arruma|arrumar|conserta|consertar|otimiza|melhora|melhorar|fix|bug|bugs|erros?|avisos?|acessibilidade|responsivo|moderniza)\b/.test(norm)) {
    const fixes = [];
    if (language === 'html') {
      if (!/<!doctype\s+html>/i.test(next)) {
        next = `<!DOCTYPE html>\n${next}`;
        fixes.push('adicionado <!DOCTYPE html>');
      }
      if (!/<html[^>]*\blang=/i.test(next)) {
        next = next.replace(/<html\b([^>]*)>/i, '<html lang="pt-BR"$1>');
        fixes.push('adicionado lang="pt-BR"');
      }
      if (!/<meta\s[^>]*charset=/i.test(next) && /<head\b[^>]*>/i.test(next)) {
        next = next.replace(/<head\b[^>]*>/i, (h) => `${h}\n  <meta charset="UTF-8" />`);
        fixes.push('adicionado meta charset UTF-8');
      }
      if (!/<meta\s[^>]*name=["']viewport["']/i.test(next) && /<head\b[^>]*>/i.test(next)) {
        next = next.replace(/<head\b[^>]*>/i, (h) => `${h}\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />`);
        fixes.push('adicionado meta viewport responsivo');
      }
      if (!/<title>[^<]+<\/title>/i.test(next) && /<head\b[^>]*>/i.test(next)) {
        next = next.replace(/<\/head>/i, '  <title>Aplicação</title>\n</head>');
        fixes.push('adicionado <title>');
      }
      // Adiciona alt="" em <img> sem alt
      let imgFix = 0;
      next = next.replace(/<img\b([^>]*)>/gi, (full, attrs) => {
        if (/\balt\s*=/i.test(attrs)) return full;
        imgFix++;
        return `<img alt=""${attrs}>`;
      });
      if (imgFix > 0) fixes.push(`adicionado alt em ${imgFix} <img>`);
      // Adiciona type="button" em <button> sem type
      let btnFix = 0;
      next = next.replace(/<button\b([^>]*)>/gi, (full, attrs) => {
        if (/\btype\s*=/i.test(attrs)) return full;
        btnFix++;
        return `<button type="button"${attrs}>`;
      });
      if (btnFix > 0) fixes.push(`adicionado type="button" em ${btnFix} botão(ões)`);
    }
    if (/\bvar\s+([a-zA-Z_$])/.test(next)) {
      let varFix = 0;
      next = next.replace(/\bvar\s+(?=[a-zA-Z_$])/g, () => { varFix++; return 'let '; });
      if (varFix > 0) fixes.push(`modernizado ${varFix} declaração(ões) var → let`);
    }
    if (language === 'json') {
      try {
        next = JSON.stringify(JSON.parse(next), null, 2);
        fixes.push('JSON formatado e validado');
      } catch {}
    }
    if (fixes.length > 0) {
      const msg = `Correções aplicadas: ${fixes.join(', ')}.`;
      pushStep('Auto-correção concluída', msg);
      changes.push(msg);
      return next;
    }
  }

  // --- K2) OTIMIZAÇÕES DE IMAGENS, SVG, COMENTÁRIOS, SEO, POPOVER & DIALOG HTML5 ---
  if (/\b(loading\s*lazy|lazy\s*load|otimiza\w*\s+imag|melhora\w*\s+imag)\b/.test(norm) && language === 'html') {
    let fixed = 0;
    next = next.replace(/<img\b([^>]*)>/gi, (full, attrs) => {
      let nextAttrs = attrs;
      if (!/\bloading\s*=/i.test(nextAttrs)) { nextAttrs += ' loading="lazy"'; fixed++; }
      if (!/\bdecoding\s*=/i.test(nextAttrs)) nextAttrs += ' decoding="async"';
      if (!/\balt\s*=/i.test(nextAttrs)) nextAttrs += ' alt=""';
      return `<img${nextAttrs}>`;
    });
    if (fixed > 0) {
      const msg = `Otimizadas ${fixed} imagem(ns) com loading="lazy" e decoding="async".`;
      pushStep('Otimização de imagens', msg); changes.push(msg); return next;
    }
  }

  if (/\bsvg\b/.test(norm) && findColorToken(raw, norm)) {
    const c = findColorToken(raw, norm);
    let svgHits = 0;
    next = next.replace(/<svg\b[\s\S]*?<\/svg>/gi, (block) => {
      svgHits++;
      return block
        .replace(/(\bfill\s*=\s*["'])(?!none|url\()[^"']+(["'])/gi, `$1${c.hex}$2`)
        .replace(/(\bstroke\s*=\s*["'])(?!none|url\()[^"']+(["'])/gi, `$1${c.hex}$2`);
    });
    if (svgHits > 0) {
      const msg = `Cor de ${svgHits} gráfico(s) SVG atualizada para ${c.label} (${c.hex}).`;
      pushStep('Recolorização SVG', msg); changes.push(msg); return next;
    }
  }

  if (/\b(remove|tira|apaga|limpa)\s+(?:os\s+)?comentarios?\b/.test(norm)) {
    let count = 0;
    if (language === 'html') {
      next = next.replace(/<!--[\s\S]*?-->/g, () => { count++; return ''; });
    }
    next = next.replace(/\/\*[\s\S]*?\*\//g, () => { count++; return ''; });
    if (count > 0) {
      const msg = `${count} comentário(s) removido(s) do código.`;
      pushStep('Limpeza de comentários', msg); changes.push(msg); return next;
    }
  }

  if (/\b(adiciona|coloca|bota)\s+(?:meta\s+)?seo\b/.test(norm) && language === 'html') {
    const metaBlock = `  <meta name="description" content="Página otimizada com HTML5 semântico e SEO." />\n  <meta property="og:type" content="website" />\n  <meta name="theme-color" content="#0f172a" />`;
    if (/<\/head>/i.test(next) && !/name=["']description["']/i.test(next)) {
      next = next.replace(/<\/head>/i, `${metaBlock}\n</head>`);
      const msg = 'Meta tags de SEO (description, og:type, theme-color) adicionadas no <head>.';
      pushStep('SEO adicionado', msg); changes.push(msg); return next;
    }
  }

  if (/\b(adiciona|coloca|cria)\s+(?:um\s+)?(?:popover|dialog|modal\s+nativo)\b/.test(norm) && language === 'html') {
    const snippet = /\bpopover\b/.test(norm)
      ? `<button popovertarget="forja-pop" type="button" style="position:fixed;bottom:16px;right:16px;z-index:999;padding:8px 14px;border-radius:10px;border:none;background:#0f172a;color:#fff;cursor:pointer;">Abrir Menu (Popover)</button>\n<div id="forja-pop" popover style="padding:16px;border-radius:12px;border:1px solid #cbd5e1;box-shadow:0 16px 40px rgba(0,0,0,.2);"><strong>Popover HTML5 nativo</strong><p>Clique fora ou aperte ESC para fechar!</p></div>`
      : `<button type="button" onclick="document.getElementById('forja-dlg').showModal()" style="position:fixed;bottom:16px;right:16px;z-index:999;padding:8px 14px;border-radius:10px;border:none;background:#0f172a;color:#fff;cursor:pointer;">Abrir Modal (&lt;dialog&gt;)</button>\n<dialog id="forja-dlg" closedby="any" style="border:none;border-radius:16px;padding:22px;max-width:360px;box-shadow:0 24px 60px rgba(0,0,0,.3);"><form method="dialog"><h3 style="margin-top:0">Dialog HTML5 nativo</h3><p>Foco acessível e tecla ESC automáticos!</p><button type="submit">Fechar</button></form></dialog>`;
    next = injectHtmlBeforeBodyClose(next, snippet);
    const msg = /\bpopover\b/.test(norm) ? 'Popover HTML5 nativo adicionado.' : 'Elemento <dialog> HTML5 nativo adicionado.';
    pushStep('HTML5 moderno inserido', msg); changes.push(msg); return next;
  }

  // --- L) REMOVER LINHA ESPECÍFICA ("remove a linha 12") ---
  const delLineMatch = norm.match(/\b(?:remove|apaga|exclui|tira)\s+(?:a\s+)?linha\s+(\d+)\b/);
  if (delLineMatch) {
    const idx = Number(delLineMatch[1]) - 1;
    const lines = next.split(/\r?\n/);
    if (idx >= 0 && idx < lines.length) {
      const removedText = lines[idx].trim().slice(0, 50);
      lines.splice(idx, 1);
      next = lines.join('\n');
      const msg = `Linha ${idx + 1} removida ("${removedText}").`;
      pushStep('Remoção de linha', msg);
      changes.push(msg);
      return next;
    }
  }

  return next;
}

// =========================================================================
// 5. ENTRY POINT PRINCIPAL (Usado pelo App React E pela API /api/dev-ia.js)
// =========================================================================
export function processDevIaRequest(input = {}) {
  const t0 = Date.now();
  const prompt = String(input.prompt || '').trim();
  const code = typeof input.code === 'string' ? input.code : '';
  const filename = String(input.filename || 'index.html').trim().slice(0, 120) || 'index.html';
  const requestedAction = String(input.action || 'auto').toLowerCase();

  if (!prompt && !code) {
    return {
      ok: false,
      error: 'Informe ao menos "prompt" (pedido) ou "code" (código para revisar/modificar).',
    };
  }

  const norm = normPt(prompt);
  const steps = [];
  const dbContext = input.dbContext || null;

  // 0) Diagnóstico direto de erro / sintoma sem código colado (Superbase §17)
  if (!code.trim() && prompt) {
    const quickPlan = analyzeUserRequest(prompt, '', dbContext);
    if (quickPlan.matchedErrors.length > 0) {
      const diagLines = quickPlan.matchedErrors
        .map((e) => `### ${e.sig}\n- **Causa provável:** ${e.cause}\n- **Como corrigir:** ${e.fix}`)
        .join('\n\n');
      return {
        ok: true,
        engine: 'forja-dev-ia-offline-v3-superbase',
        action: 'chat',
        reply: `Analisei o erro pela **Superbase de Depuração (§17)**:\n\n${diagLines}\n\nSe quiser, envie ou cole seu arquivo HTML/JS/CSS que eu aplico a correção diretamente!`,
        summary: `Diagnóstico: ${quickPlan.matchedErrors.map((e) => e.sig).join(', ')}`,
        filename,
        language: 'text',
        steps: [
          { step: 1, title: 'Reconhecimento de assinatura de erro', detail: `Encontrada(s) ${quickPlan.matchedErrors.length} causa(s) na Superbase.`, status: 'done' },
          { step: 2, title: 'Estratégia segura de reparo', detail: 'Foco na causa raiz preservando o restante do projeto.', status: 'done' },
        ],
        code: '',
        analysis: null,
        diff: { added: 0, removed: 0, changed: false, rows: [] },
        changes: [],
        suggestions: ['Enviar meu arquivo para revisar e corrigir', 'Como evitar autoplay bloqueado?', 'O que é z-index?'],
        elapsedMs: Math.max(1, Date.now() - t0),
      };
    }
  }

  // 1) Sempre verifica pedido de SCRIPT / BOOKMARKLET / UTILITÁRIO RARO ("1% do mundo") quando não há código aberto ou quando solicitado explicitamente
  if (requestedAction === 'script' || requestedAction === 'bookmarklet' || (requestedAction === 'auto' && !code.trim())) {
    const scriptMatch = matchScriptOrBookmarklet(prompt);
    if (scriptMatch) {
      steps.push(
        { step: 1, title: 'Interpretação do pedido', detail: `Detectado pedido de ${scriptMatch.isCustom ? 'script personalizado' : 'utilitário/bookmarklet'}: "${scriptMatch.title}".`, status: 'done' },
        { step: 2, title: 'Consulta à biblioteca de scripts raros', detail: `Categoria "${scriptMatch.category}" · ${SCRIPT_TEMPLATES.length}+ templates locais disponíveis.`, status: 'done' },
        { step: 3, title: 'Compilação em JavaScript + Bookmarklet', detail: `Gerado arquivo "${scriptMatch.filename}" (${scriptMatch.code.length} bytes) e versão bookmarklet pronta para copiar.`, status: 'done' }
      );
      return {
        ok: true,
        engine: 'forja-dev-ia-offline-v2',
        action: 'script',
        reply: `Pronto! Criei o script **"${scriptMatch.title}"** (\`${scriptMatch.filename}\`).\n\n${scriptMatch.description}\n\n**Como usar:**\n- **Console do navegador:** pressione \`F12\` → aba Console → cole o código e pressione Enter.\n- **Bookmarklet:** clique em **Copiar Bookmarklet**, crie um novo favorito no navegador e cole no campo de URL.`,
        summary: scriptMatch.description,
        filename: scriptMatch.filename,
        language: 'javascript',
        category: scriptMatch.category,
        steps,
        code: scriptMatch.code,
        bookmarklet: scriptMatch.bookmarklet,
        analysis: inspectCode(scriptMatch.code, scriptMatch.filename),
        diff: { added: scriptMatch.code.split('\n').length, removed: 0, changed: true, rows: [] },
        changes: [`Script "${scriptMatch.title}" gerado`, 'Versão Bookmarklet pronta'],
        suggestions: [
          'Cria um javascript que baixa o html da página',
          'Cria um javascript para desbloquear copiar e botão direito',
          'Cria um javascript que exporta tabelas HTML para CSV',
        ],
        elapsedMs: Math.max(1, Date.now() - t0),
      };
    }
  }

  // 1b) Pergunta sobre padrões modernos HTML5 / CSS / SVG / Imagens / Web APIs
  const stdHit = lookupWebStandard(prompt);
  if (stdHit && !code.trim()) {
    steps.push(
      { step: 1, title: `Consulta à base ${stdHit.category}`, detail: `Encontrado: "${stdHit.title}".`, status: 'done' }
    );
    return {
      ok: true,
      engine: 'forja-dev-ia-offline-v2',
      action: 'chat',
      reply: `**${stdHit.title}** *(${stdHit.category})*\n\n${stdHit.summary}\n\n\`\`\`${stdHit.category.includes('CSS') ? 'css' : stdHit.category.includes('JS') ? 'js' : 'html'}\n${stdHit.example}\n\`\`\``,
      summary: stdHit.title,
      filename,
      language: 'text',
      steps,
      code: '',
      analysis: null,
      diff: { added: 0, removed: 0, changed: false, rows: [] },
      changes: [],
      suggestions: ['O que é Popover API?', 'O que é field-sizing no CSS?', 'Diferença entre AVIF e WebP'],
      elapsedMs: Math.max(1, Date.now() - t0),
    };
  }

  // 1c) Pedido direto de CRIAR JOGO (inclusive ideias livres / Metal Slug / "nada a ver") sem código enviado
  if (!code.trim() && /\b(jogo|game|joguinho|metal\s*slug|soldadinho)\b/.test(norm) && /\b(faz|faca|fazer|cria|crie|criar|gera|gerar|monta|montar|quero|bota|estilo|de|do|da)\b/.test(norm)) {
    const built = buildUniversalGame(prompt, 'single');
    return {
      ok: true,
      engine: 'forja-dev-ia-offline-v2',
      action: 'patch',
      reply: `Pronto! Criei o jogo **"${built.plan.customTitle}"** (\`${built.plan.blueprintId}\`) com Menu Inicial, Tela de Game Over, Recorde salvo, Pausa (P), Boss, partículas, som Web Audio e sprites SVG combinatórios!`,
      summary: `Jogo "${built.plan.customTitle}" gerado (${built.plan.blueprintId}).`,
      filename: 'jogo.html',
      language: 'html',
      steps: (built.plan.thinkingSteps || []).map((s) => ({ ...s, status: 'done' })),
      code: built.files.singleHtml,
      analysis: inspectCode(built.files.singleHtml, 'jogo.html'),
      diff: { added: built.files.singleHtml.split('\n').length, removed: 0, changed: true, rows: [] },
      changes: built.plan.includedModules,
      suggestions: ['Coloca vida ilimitada', 'Adiciona super bomba', 'Adiciona explosões e screen shake'],
      elapsedMs: Math.max(1, Date.now() - t0),
    };
  }

  // 1d) Pedido direto de SVG / SPRITE / ÍCONE HD sem código aberto ("me manda um svg de dragão", "gera sprite de tanque")
  if (
    !code.trim() &&
    /\b(svg|sprite|icone|personagem|soldadinho|boneco)\b/.test(norm) &&
    /\b(me\s+manda|manda|gera|cria|faz|quero|mostra|desenha|envia|da|pega|busca|acha)\b/.test(norm) &&
    !/\b(jogo|game|joguinho|site|pagina|app)\b/.test(norm)
  ) {
    const resMatch = norm.match(/\b(64|128|256|512|1024)\s*(?:px)?\b/);
    const resolution = resMatch ? Number(resMatch[1]) : 256;
    const sprite = findSpriteForPrompt(prompt, 'commando', { resolution, hdOutline: true, hdShading: true });
    const safeFile = `${sprite.archetype}.svg`;
    steps.push(
      { step: 1, title: 'Busca na Fábrica Combinatória HD', detail: `Arquétipo selecionado: "${sprite.name}" (${SVG_ARCHETYPES.length} tipos base · ${SVG_TOTAL_COMBINATIONS.toLocaleString('pt-BR')} combinações).`, status: 'done' },
      { step: 2, title: 'Renderização SVG HD com contorno e sombreado', detail: `Resolução ${resolution}×${resolution}px · crispEdges + auto-contorno feMorphology + gradiente userSpaceOnUse.`, status: 'done' }
    );
    return {
      ok: true,
      engine: 'forja-dev-ia-offline-v2',
      action: 'script',
      reply: `Pronto! Gerei o sprite SVG HD **"${sprite.name}"** (${resolution}×${resolution}px, com contorno automático e sombreado) em \`${safeFile}\`.\n\nVocê pode copiar o código SVG, usar a versão **Base64** direto no HTML ou pedir *"adiciona um svg de ${sprite.archetype} no jogo"* com um jogo aberto!`,
      summary: `Sprite SVG HD "${sprite.name}" (${resolution}px).`,
      filename: safeFile,
      language: 'svg',
      category: sprite.category,
      steps,
      code: sprite.svg,
      analysis: inspectCode(sprite.svg, safeFile),
      diff: { added: 1, removed: 0, changed: true, rows: [] },
      changes: [`Sprite HD ${sprite.name} (${resolution}px) gerado`, 'Pronto em SVG puro e Data URI Base64'],
      suggestions: [
        'Me manda um svg de tanque metal slug 512px',
        'Me manda um svg de dragão 256px',
        'Me manda um svg de espada épica',
        'Faz um jogo estilo metal slug no deserto',
      ],
      elapsedMs: Math.max(1, Date.now() - t0),
    };
  }

  // 2) Se há código enviado (arquivo estático ou projeto aberto — suporta 1MB–8MB+!)
  if (code.trim()) {
    const analysisBefore = inspectCode(code, filename);
    steps.push({
      step: 1,
      title: `Leitura completa de ${filename}`,
      detail: `${analysisBefore.lines.toLocaleString('pt-BR')} linha(s) analisadas (${analysisBefore.language.toUpperCase()} · ${analysisBefore.bytes >= 1024 * 1024 ? (analysisBefore.bytes / (1024 * 1024)).toFixed(2) + ' MB' : (analysisBefore.bytes / 1024).toFixed(1) + ' KB'}) · ${analysisBefore.sections?.length || 0} blocos, ${analysisBefore.functions.length} função(ões), ${analysisBefore.variables.length} variável(is).`,
      status: 'done',
    });

    const isExplainAsk =
      /\b(explica|explicar|explique|resume|resumir|mapa\s+do\s+arquivo|estrutura|o\s+que\s+faz|o\s+que\s+esse\s+codigo|como\s+funciona\s+esse|o\s+que\s+tem\s+nessa\s+linha|linhas?\s+\d+)\b/.test(
        norm
      ) &&
      !/\b(corrige|corrigir|arruma|muda|troca|altera|coloca|bota|adiciona|remove|tira|ilimitad)\b/.test(norm);

    if (isExplainAsk) {
      const explanation = explainCode(code, prompt, filename, analysisBefore);
      steps.push(
        { step: 2, title: 'Indexação estrutural e mídia/SVG', detail: `${analysisBefore.sections?.length || 0} seções mapeadas · ${analysisBefore.media?.imgTotal || 0} imagem(ns), ${analysisBefore.media?.svgCount || 0} SVG(s), ${analysisBefore.media?.base64Count || 0} Base64.`, status: 'done' },
        { step: 3, title: 'Detecção de padrões HTML5/CSS/JS', detail: `${(analysisBefore.modernFeatures?.length || 0) + (analysisBefore.jsApis?.length || 0)} recurso(s)/API(s) modernos identificados.`, status: 'done' }
      );
      return {
        ok: true,
        engine: 'forja-dev-ia-offline-v2',
        action: 'review',
        reply: explanation,
        summary: analysisBefore.summary,
        filename,
        language: analysisBefore.language,
        steps,
        code,
        analysis: analysisBefore,
        diff: { added: 0, removed: 0, changed: false, rows: [] },
        changes: [],
        suggestions: [
          'Explica as imagens e SVGs desse arquivo',
          'Revisa esse código e mostra os avisos',
          'Nas imagens adiciona loading lazy',
          'Corrige todos os avisos e melhora o código',
        ],
        elapsedMs: Math.max(1, Date.now() - t0),
      };
    }

    const isPureReview =
      requestedAction === 'review' ||
      !prompt ||
      (/\b(revisa|revisar|revise|analisa|analisar|audita|auditar|inspeciona|inspecionar|o\s+que\s+tem|quais\s+erros|explica\s+esse\s+codigo|olha\s+esse\s+codigo)\b/.test(norm) &&
        !/\b(corrige|corrigir|arruma|conserta|muda|troca|altera|coloca|bota|adiciona|remove|tira|ilimitad)\b/.test(norm));

    if (isPureReview) {
      steps.push({
        step: 2,
        title: 'Revisão estática de bugs e qualidade',
        detail: `Nota de saúde: ${analysisBefore.score}/100 · ${analysisBefore.issues.length} apontamento(s) encontrado(s).`,
        status: 'done',
      });
      steps.push({
        step: 3,
        title: 'Mapeamento de variáveis editáveis',
        detail: analysisBefore.variables.length
          ? `Encontradas: ${analysisBefore.variables.slice(0, 8).map((v) => `${v.name}=${v.value} (L${v.line})`).join(', ')}.`
          : 'Nenhuma variável numérica de jogo detectada.',
        status: 'done',
      });

      const issueLines = analysisBefore.issues.length
        ? analysisBefore.issues.slice(0, 8).map((i) => `- **[${i.severity === 'error' ? 'ERRO' : i.severity === 'warn' ? 'AVISO' : 'DICA'} · L${i.line}]** ${i.message}`).join('\n')
        : '- Nenhum erro crítico ou aviso estrutural encontrado!';
      const varLines = analysisBefore.variables.length
        ? `\n\n**Variáveis encontradas para editar rápido:**\n${analysisBefore.variables.slice(0, 8).map((v) => `- \`${v.name}\` = \`${v.value}\` (linha ${v.line})`).join('\n')}`
        : '';

      return {
        ok: true,
        engine: 'forja-dev-ia-offline-v2',
        action: 'review',
        reply: `Revisei **\`${filename}\`** (${analysisBefore.lines} linhas · **${analysisBefore.language.toUpperCase()}** · Nota **${analysisBefore.score}/100**):\n\n${issueLines}${varLines}\n\nMe diga o que quer mudar — por exemplo: *"coloca vida ilimitada"*, *"muda o texto X para Y"*, *"muda o fundo para preto"* ou *"corrige todos os avisos"*.`,
        summary: analysisBefore.summary,
        filename,
        language: analysisBefore.language,
        steps,
        code,
        analysis: analysisBefore,
        diff: { added: 0, removed: 0, changed: false, rows: [] },
        changes: [],
        suggestions: [
          ...(analysisBefore.issues.length ? ['Corrige todos os avisos e melhora o código'] : []),
          ...(analysisBefore.variables.some((v) => /live|vida|hp|health|heart/i.test(v.name)) ? ['Coloque vida ilimitada'] : []),
          'Deixa no modo escuro',
          'Adiciona botão de pausa (P)',
        ],
        elapsedMs: Math.max(1, Date.now() - t0),
      };
    }

    // 2a) Planejador Composicional Superbase (roda ANTES de dividir vírgulas para não quebrar
    //     frases criativas/condicionais como "Quando eu morrer no jogo, coloque um homem falando que sou ruim.")
    const compPlan = analyzeUserRequest(prompt, code, dbContext);
    const priorityCompActions = new Set([
      'show_character_dialogue',
      'rain_particles',
      'atmosphere_style',
      'physical_button',
      'enemy_chase_behavior',
      'enemy_pattern_learner',
      'progressive_difficulty',
      'danger_music',
      'shop_inventory',
      'mission_secret',
      'tired_character_state',
      'reputation_system',
      'open_door_state',
      'auto_debug',
    ]);
    const isExplicitCraftFx =
      /\b(texto\s+neon|neon\s+brilhante|brilho\s+neon|neve|nevando|flocos|estrelas?\s+no\s+fundo|ceu\s+estrelado|bolhas?|particulas?|texto\s+gradiente|arco-?iris|css\s+bonit|glassmorphism|neumorphism|brutalista|vaporwave|synthwave)\b/i.test(
        normPt(prompt)
      ) && !/\b(quando\s+|ao\s+(?:morrer|perder|vencer|pegar|coletar)|chuva|assustador|terror)\b/i.test(normPt(prompt));
    const shouldRunCompositionalFirst =
      !isExplicitCraftFx &&
      (compPlan.actions.some((a) => priorityCompActions.has(a)) ||
        (compPlan.primaryTrigger === 'collect_item' && compPlan.actions.includes('add_score')));

    if (shouldRunCompositionalFirst) {
      const compRes = synthesizeComposedPatch(code, compPlan, filename);
      if (compRes.changed) {
        const diff = computeLineDiff(code, compRes.code);
        const analysisAfter = inspectCode(compRes.code, filename);
        const allSteps = [...steps, ...compRes.steps];
        if (compPlan.preserveConstraints.length) {
          allSteps.push({
            step: allSteps.length + 1,
            title: 'Preservação e segurança',
            detail: `${compPlan.preserveConstraints[0]} Falas renderizadas com textContent (sem XSS).`,
            status: 'done',
          });
        }
        allSteps.push({
          step: allSteps.length + 1,
          title: 'Validação pós-edição e Diff',
          detail: `+${diff.added} / -${diff.removed} linha(s) · Nota ${analysisBefore.score} → ${analysisAfter.score}/100.`,
          status: 'done',
        });
        const assumptionBlock = compPlan.assumptions.length
          ? `\n\n**Suposições & Base usada:**\n${compPlan.assumptions.map((a) => `- ${a}`).join('\n')}`
          : '';
        return {
          ok: true,
          engine: 'forja-dev-ia-offline-v3-superbase',
          action: 'patch',
          reply: `Entendi seu pedido de forma composicional (**${compPlan.intent}** · gatilho: \`${compPlan.primaryTrigger}\` · alvo: \`${compPlan.target}\`) e apliquei em **\`${filename}\`** (**+${diff.added} / -${diff.removed}** linhas):\n${compRes.changes.map((c) => `- ${c}`).join('\n')}${assumptionBlock}`,
          summary: `${compRes.changes.length} recurso(s) composto(s) aplicado(s) em ${filename}.`,
          filename,
          language: analysisAfter.language,
          steps: allSteps,
          code: compRes.code,
          analysis: analysisAfter,
          diff,
          changes: compRes.changes,
          suggestions: [
            'Deixa o jogo mais assustador',
            'Adiciona chuva que começa aleatoriamente',
            'Faça o botão reagir como se fosse físico',
            'Adiciona uma loja sem apagar meu inventário',
          ],
          elapsedMs: Math.max(1, Date.now() - t0),
        };
      }
    }

    // Edição passo a passo (suporta instruções compostas, mas NÃO quebra "remova todo texto e deixa X" no "e"!)
    const isAtomicTextOnly =
      /^(?:remova|remove|apaga|apague|tira|tire|limpa|limpe|deleta|delete)\s+(?:todo\s+(?:o\s+)?texto|tudo(?:\s+o\s+texto)?)\s+(?:e\s+)?(?:deixa|deixe|coloca|coloque|bota|bote|escreve|escreva|poe|põe|muda\s+para|fica(?:\s+com)?)\s+/i.test(
        prompt.trim()
      ) ||
      /^(?:deixa|deixe|coloca|coloque|bota|bote|muda|mude|poe|põe|fica(?:\s+com)?)\s+(?:s[oó]|apenas|somente)\s+(?:escrito|escrevendo|com\s+o\s+texto|com\s+a\s+frase|o\s+texto|a\s+frase|["“'‘`])/i.test(
        prompt.trim()
      );
    const parts = isAtomicTextOnly ? [prompt.trim()] : splitCompoundInstructions(prompt);

    // 2b) Motor Completo de CSS, Design, Tipografia, Layout, Animações, Efeitos e Componentes UI
    //     Roda de forma atômica ANTES da divisão por vírgulas para aplicar vários pedidos de estilo juntos
    //     (ex.: "coloca css bonito, aumenta o texto, centraliza tudo com fundo gradiente roxo e azul").
    const isExplicitCodePatch =
      /\b(muda\s+o\s+texto\s+["'“]|troca\s+["'“]|muda\s+a\s+variavel|remove\s+a\s+linha|vidas?\s+(?:ilimitad|infinit)|imortal|god\s*mode|game\s*over|gamer\s*over|corrige\s+(?:todos|os\s+avisos)|^(?:css|js|javascript|html)\s*:)\b/i.test(
        normPt(prompt)
      ) || /\.(mp3|wav|ogg|m4a|aac|flac|webm)\b/i.test(prompt);

    // 2a-html5) Motor Mestre HTML5 (player MP4, MP3, YouTube, PDF, Webcam, Canvas, Dropzone, todos os 22 inputs e 108 tags)
    if (!isAtomicTextOnly && !isExplicitCodePatch && analysisBefore.language === 'html') {
      const masterRes = applyHtmlMaster(code, prompt, analysisBefore.language);
      if (masterRes.changed) {
        const masterDiff = computeLineDiff(code, masterRes.code);
        const analysisAfterMaster = inspectCode(masterRes.code, filename);
        const masterSteps = [
          ...steps,
          {
            step: steps.length + 1,
            title: 'Motor Mestre HTML5 (Mídia, Inputs & Tags)',
            detail: `${masterRes.changes.length} elemento(s) HTML5 nativo(s) adicionado(s) (100% offline).`,
            status: 'done',
          },
          {
            step: steps.length + 2,
            title: 'Validação pós-edição e Diff',
            detail: `Alteração concluída: +${masterDiff.added} / -${masterDiff.removed} linha(s) · Nota ${analysisBefore.score} → ${analysisAfterMaster.score}/100.`,
            status: 'done',
          },
        ];
        return {
          ok: true,
          engine: 'forja-dev-ia-offline-v5-html5-master',
          action: 'patch',
          reply: `Pronto! Adicionei em **\`${filename}\`** (**+${masterDiff.added} / -${masterDiff.removed}** linhas):\n${masterRes.changes.map((c) => `- ${c}`).join('\n')}\n\nVocê pode testar direto na **Prévia** (inclusive abrindo arquivos locais reais do seu computador).`,
          summary: `${masterRes.changes.length} componente(s) HTML5 adicionado(s) em ${filename}.`,
          filename,
          language: analysisAfterMaster.language,
          steps: masterSteps,
          code: masterRes.code,
          analysis: analysisAfterMaster,
          diff: masterDiff,
          changes: masterRes.changes,
          suggestions: [
            'Adiciona player de áudio MP3',
            'Mostra todos os 22 inputs HTML5',
            'Adiciona tag <details>',
            'Aplica estilo glassmorphism',
          ],
          elapsedMs: Math.max(1, Date.now() - t0),
        };
      }
    }

    // 2a-cssjs) Motor Mestre CSS3, JS & HTML5 Avançado (injeções diretas e módulos interativos)
    if (!isAtomicTextOnly && !isExplicitCodePatch && (analysisBefore.language === 'html' || analysisBefore.language === 'css')) {
      const cssJsRes = applyCssJsMaster(code, prompt, analysisBefore.language);
      if (cssJsRes.changed) {
        const cjDiff = computeLineDiff(code, cssJsRes.code);
        const analysisAfterCj = inspectCode(cssJsRes.code, filename);
        const cjSteps = [
          ...steps,
          {
            step: steps.length + 1,
            title: 'Motor Mestre HTML5 / CSS3 / JS',
            detail: `${cssJsRes.changes.length} recurso(s) moderno(s) aplicado(s) de forma idempotente.`,
            status: 'done',
          },
          {
            step: steps.length + 2,
            title: 'Validação pós-edição e Diff',
            detail: `Alteração concluída: +${cjDiff.added} / -${cjDiff.removed} linha(s) · Nota ${analysisBefore.score} → ${analysisAfterCj.score}/100.`,
            status: 'done',
          },
        ];
        return {
          ok: true,
          engine: 'forja-dev-ia-offline-v6-web-master',
          action: 'patch',
          reply: `Pronto! Apliquei em **\`${filename}\`** (**+${cjDiff.added} / -${cjDiff.removed}** linhas):\n${cssJsRes.changes.map((c) => `- ${c}`).join('\n')}`,
          summary: `${cssJsRes.changes.length} recurso(s) CSS/JS aplicado(s) em ${filename}.`,
          filename,
          language: analysisAfterCj.language,
          steps: cjSteps,
          code: cssJsRes.code,
          analysis: analysisAfterCj,
          diff: cjDiff,
          changes: cssJsRes.changes,
          suggestions: [
            'Ensina flexbox',
            'Exemplo de async/await',
            'Ensina clip-path',
            'Mostra Web Audio API',
          ],
          elapsedMs: Math.max(1, Date.now() - t0),
        };
      }
    }

    if (!isAtomicTextOnly && !isExplicitCodePatch && (analysisBefore.language === 'html' || analysisBefore.language === 'css')) {
      const craftRes = applyWebCraft(code, prompt, analysisBefore.language);
      if (craftRes.changed) {
        const craftDiff = computeLineDiff(code, craftRes.code);
        const analysisAfterCraft = inspectCode(craftRes.code, filename);
        const craftSteps = [
          ...steps,
          {
            step: steps.length + 1,
            title: 'Estilização, tipografia e componentes UI',
            detail: `${craftRes.changes.length} melhoria(s) visual(is) aplicada(s) de forma idempotente (com fallback offline e prefers-reduced-motion).`,
            status: 'done',
          },
          {
            step: steps.length + 2,
            title: 'Validação pós-edição e Diff',
            detail: `Alteração concluída: +${craftDiff.added} / -${craftDiff.removed} linha(s) · Nota ${analysisBefore.score} → ${analysisAfterCraft.score}/100.`,
            status: 'done',
          },
        ];
        return {
          ok: true,
          engine: 'forja-dev-ia-offline-v4-craft',
          action: 'patch',
          reply: `Pronto! Apliquei as melhorias visuais em **\`${filename}\`** (**+${craftDiff.added} / -${craftDiff.removed}** linhas):\n${craftRes.changes.map((c) => `- ${c}`).join('\n')}\n\nPode combinar vários ajustes na mesma frase ou testar outro estilo (ex.: *"glassmorphism"*, *"brutalista"*, *"luxo"*, *"efeito neon"*, *"neve"* ou *"adiciona navbar"*).`,
          summary: `${craftRes.changes.length} melhoria(s) de CSS/UI aplicada(s) em ${filename}.`,
          filename,
          language: analysisAfterCraft.language,
          steps: craftSteps,
          code: craftRes.code,
          analysis: analysisAfterCraft,
          diff: craftDiff,
          changes: craftRes.changes,
          suggestions: [
            'Aumenta o texto e centraliza tudo',
            'Aplica estilo glassmorphism',
            'Adiciona animação flutuante e estrelas',
            'Adiciona navbar e rodapé',
          ],
          elapsedMs: Math.max(1, Date.now() - t0),
        };
      }
    }

    steps.push({
      step: 2,
      title: 'Plano de modificação passo a passo',
      detail: parts.length > 1
        ? `Dividido em ${parts.length} etapa(s): ${parts.map((p, i) => `(${i + 1}) ${p}`).join(' ')}`
        : `Executando alteração cirúrgica: "${parts[0]}".`,
      status: 'done',
    });

    let updated = code;
    const changes = [];
    for (const part of parts) {
      updated = applySingleInstruction(updated, part, analysisBefore.language, steps, changes);
    }

    let diff = computeLineDiff(code, updated);
    if (!diff.changed && !isAtomicTextOnly && (analysisBefore.language === 'html' || analysisBefore.language === 'css')) {
      const masterFallback = analysisBefore.language === 'html'
        ? applyHtmlMaster(code, prompt, analysisBefore.language)
        : { changed: false, code, changes: [] };
      if (masterFallback.changed) {
        updated = masterFallback.code;
        changes.push(...masterFallback.changes);
        steps.push({
          step: steps.length + 1,
          title: 'Motor Mestre HTML5 (fallback)',
          detail: `${masterFallback.changes.length} elemento(s) HTML5 aplicado(s).`,
          status: 'done',
        });
        diff = computeLineDiff(code, updated);
      }
    }
    if (!diff.changed && !isAtomicTextOnly && (analysisBefore.language === 'html' || analysisBefore.language === 'css')) {
      const craftFallback = applyWebCraft(code, prompt, analysisBefore.language);
      if (craftFallback.changed) {
        updated = craftFallback.code;
        changes.push(...craftFallback.changes);
        steps.push({
          step: steps.length + 1,
          title: 'Motor visual CSS/UI (fallback)',
          detail: `${craftFallback.changes.length} ajuste(s) aplicado(s).`,
          status: 'done',
        });
        diff = computeLineDiff(code, updated);
      }
    }
    if (!diff.changed && compPlan.isActionable) {
      const compFallback = synthesizeComposedPatch(code, compPlan, filename);
      if (compFallback.changed) {
        updated = compFallback.code;
        changes.push(...compFallback.changes);
        steps.push(...compFallback.steps);
        diff = computeLineDiff(code, updated);
      }
    }
    const analysisAfter = inspectCode(updated, filename);

    if (diff.changed) {
      steps.push({
        step: steps.length + 1,
        title: 'Validação pós-edição e Diff',
        detail: `Alteração concluída: +${diff.added} / -${diff.removed} linha(s) · Nota ${analysisBefore.score} → ${analysisAfter.score}/100.`,
        status: 'done',
      });
      return {
        ok: true,
        engine: 'forja-dev-ia-offline-v2',
        action: 'patch',
        reply: `Pronto! Revisei **\`${filename}\`** e apliquei cada modificação passo a passo (**+${diff.added} / -${diff.removed}** linhas):\n${changes.map((c) => `- ${c}`).join('\n')}\n\nVocê pode inspecionar tudo na aba **Diff**, conferir a **Prévia** ou baixar o arquivo atualizado.`,
        summary: `${changes.length} modificação(ões) aplicada(s) em ${filename} (+${diff.added}/-${diff.removed}).`,
        filename,
        language: analysisAfter.language,
        steps,
        code: updated,
        analysis: analysisAfter,
        diff,
        changes,
        suggestions: ['Corrige avisos do código', 'Adiciona contador de FPS', 'Baixar arquivo'],
        elapsedMs: Math.max(1, Date.now() - t0),
      };
    }

    // Não houve match de patcher direto — entrega diagnóstico útil
    return {
      ok: false,
      engine: 'forja-dev-ia-offline-v2',
      action: 'review',
      reply: `Inspecionei **\`${filename}\`** (${analysisBefore.lines} linhas), mas não tive certeza exata de como aplicar **"${prompt}"** sem quebrar seu código.\n\nVocê pode ser direto usando comandos como:\n- *"coloque vida ilimitada"*\n- *"muda o texto \"Jogar\" para \"Começar\""*\n- *"muda o fundo para #0f172a"*\n- *"muda a variavel speed para 12"*\n- *"css: button { padding: 14px; }"*\n- *"js: console.log('ativo');"*\n- *"corrige todos os avisos"*`,
      summary: 'Nenhuma alteração segura aplicada — instrução não reconhecida.',
      filename,
      language: analysisBefore.language,
      steps,
      code,
      analysis: analysisBefore,
      diff,
      changes: [],
      suggestions: ['Corrige todos os avisos', 'Deixa no modo escuro', 'Adiciona menu cheat/dev'],
      elapsedMs: Math.max(1, Date.now() - t0),
    };
  }

  // 3) Sem código enviado e sem match de script — responde com orientação clara
  return {
    ok: true,
    engine: 'forja-dev-ia-offline-v2',
    action: 'chat',
    reply: `Envie um arquivo estático (HTML/CSS/JS) ou envie \`code\` no JSON da API para eu revisar e modificar passo a passo, ou peça um script/bookmarklet (ex.: *"cria um javascript que baixa um mp4 da página"* ou *"cria um javascript que baixa o html da página"*).`,
    summary: 'Pronto para revisar, editar ou gerar scripts.',
    filename,
    language: 'text',
    steps: [
      { step: 1, title: 'Aguardando código ou comando específico', detail: 'Nenhum código fornecido no request e nenhum template de script exato acionado.', status: 'done' },
    ],
    code: '',
    analysis: null,
    diff: { added: 0, removed: 0, changed: false, rows: [] },
    changes: [],
    suggestions: [
      'Cria um javascript que baixa um mp4 da página',
      'Cria um javascript que baixa o html da página',
      'Cria um javascript para desbloquear botão direito e Ctrl+C',
    ],
    elapsedMs: Math.max(1, Date.now() - t0),
  };
}
