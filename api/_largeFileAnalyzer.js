// Forja — Indexador e Explicador de Arquivos Grandes (1 MB – 10 MB+ HTML/CSS/JS/SVG)
// Pure ES Module — máscara rápida de Base64 para manter análises e diffs instantâneos!
import {
  HTML_TAG_MEANINGS,
  JS_API_DETECTORS,
  MODERN_FEATURE_DETECTORS,
} from './_webStandardsData.js';

// Mascara strings Base64 gigantes (data:image/...;base64,...) sem alterar o código original
export function maskBase64Blobs(src) {
  const blobs = [];
  const masked = String(src || '').replace(
    /data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=\s]{120,})/g,
    (full, mime, payload) => {
      const idx = blobs.length;
      const bytes = Math.round((payload.length * 3) / 4);
      blobs.push({ idx, mime, bytes, length: full.length });
      return `data:${mime};base64,__FORJA_B64_${idx}_${bytes}B__`;
    }
  );
  return { masked, blobs };
}

function lineAt(text, idx) {
  let line = 1;
  for (let i = 0; i < idx && i < text.length; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

// Constrói o mapa estrutural completo com números de linha (ex.: <head>, <style>, <header>, <main>, <section>, <script>, <svg>)
export function buildStructureMap(rawCode, language = 'html') {
  const { masked, blobs } = maskBase64Blobs(rawCode);
  const sections = [];

  if (language === 'html' || language === 'svg') {
    const tracked = [
      'head', 'style', 'header', 'nav', 'main', 'section', 'article',
      'aside', 'footer', 'form', 'table', 'canvas', 'svg', 'dialog',
      'video', 'audio', 'iframe', 'template', 'script',
    ];
    const tagRx = new RegExp(`<(/?)(${tracked.join('|')})\\b([^>]*)>`, 'gi');
    const stacks = new Map();
    let m;
    while ((m = tagRx.exec(masked)) !== null) {
      const isClose = m[1] === '/';
      const tag = m[2].toLowerCase();
      const attrs = m[3] || '';
      const selfClose = /\/\s*$/.test(attrs);
      const startLine = lineAt(masked, m.index);

      if (!isClose) {
        if (selfClose) {
          if (sections.length < 120) {
            sections.push({
              tag,
              label: extractLabel(tag, attrs),
              startLine,
              endLine: startLine,
              lineCount: 1,
              bytes: m[0].length,
              meaning: HTML_TAG_MEANINGS[tag] || '',
            });
          }
          continue;
        }
        const stack = stacks.get(tag) || [];
        stack.push({ startIndex: m.index, startLine, attrs });
        stacks.set(tag, stack);
      } else {
        const stack = stacks.get(tag);
        if (stack && stack.length > 0) {
          const open = stack.pop();
          if (sections.length < 120) {
            // Apenas inclui seções relevantes para evitar poluição em SVGs minúsculos aninhados
            const isMajor = ['head', 'style', 'header', 'nav', 'main', 'section', 'article', 'aside', 'footer', 'form', 'table', 'canvas', 'dialog', 'video', 'audio', 'iframe', 'template', 'script'].includes(tag);
            const isTopSvg = tag === 'svg' && stack.length === 0;
            if (isMajor || isTopSvg) {
              const endLine = lineAt(masked, m.index + m[0].length);
              sections.push({
                tag,
                label: extractLabel(tag, open.attrs),
                startLine: open.startLine,
                endLine,
                lineCount: Math.max(1, endLine - open.startLine + 1),
                bytes: m.index + m[0].length - open.startIndex,
                meaning: HTML_TAG_MEANINGS[tag] || '',
              });
            }
          }
        }
      }
    }
    sections.sort((a, b) => a.startLine - b.startLine);
  } else if (language === 'javascript' || language === 'typescript') {
    const fnRx = /\b(?:export\s+)?(?:async\s+)?(?:function\s+([a-zA-Z_$][\w$]*)|class\s+([a-zA-Z_$][\w$]*)|(?:const|let)\s+([a-zA-Z_$][\w$]*)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>)/g;
    let m;
    while ((m = fnRx.exec(masked)) !== null && sections.length < 80) {
      const name = m[1] || m[2] || m[3];
      const kind = m[2] ? 'class' : 'function';
      const ln = lineAt(masked, m.index);
      sections.push({
        tag: kind,
        label: name,
        startLine: ln,
        endLine: ln,
        lineCount: 1,
        bytes: m[0].length,
        meaning: kind === 'class' ? 'Definição de classe.' : 'Função JavaScript.',
      });
    }
  } else if (language === 'css') {
    const selRx = /(^|\n)\s*([@.#a-zA-Z*][^{\n;]{1,60})\s*\{/g;
    let m;
    while ((m = selRx.exec(masked)) !== null && sections.length < 80) {
      const sel = m[2].trim();
      const ln = lineAt(masked, m.index);
      sections.push({
        tag: sel.startsWith('@') ? 'at-rule' : 'selector',
        label: sel,
        startLine: ln,
        endLine: ln,
        lineCount: 1,
        bytes: m[0].length,
        meaning: sel.startsWith('@media')
          ? 'Regra responsiva (media query).'
          : sel.startsWith('@keyframes')
            ? 'Animação CSS.'
            : sel.startsWith('@container')
              ? 'Container query responsiva.'
              : 'Bloco de estilo CSS.',
      });
    }
  }

  return { sections, base64Blobs: blobs };
}

function extractLabel(tag, attrs) {
  const id = attrs.match(/\bid\s*=\s*["']([^"']{1,40})["']/i)?.[1];
  const cls = attrs.match(/\bclass\s*=\s*["']([^"']{1,40})["']/i)?.[1];
  const src = attrs.match(/\bsrc\s*=\s*["']([^"']{1,45})["']/i)?.[1];
  if (id) return `<${tag}#${id}>`;
  if (src) return `<${tag} src="${src.slice(0, 28)}${src.length > 28 ? '…' : ''}">`;
  if (cls) return `<${tag}.${cls.split(/\s+/)[0]}>`;
  return `<${tag}>`;
}

// Analisa todas as imagens, formatos, Base64 e SVGs do arquivo
export function analyzeMediaAndSvg(rawCode) {
  const { masked, blobs } = maskBase64Blobs(rawCode);
  const base64Bytes = blobs.reduce((acc, b) => acc + b.bytes, 0);
  const imageFormats = {};
  let imgTotal = 0;
  let imgBase64 = 0;
  let imgLazy = 0;
  let imgMissingAlt = 0;

  const imgRx = /<img\b([^>]*)>/gi;
  let m;
  while ((m = imgRx.exec(masked)) !== null) {
    imgTotal++;
    const attrs = m[1] || '';
    if (!/\balt\s*=/i.test(attrs)) imgMissingAlt++;
    if (/\bloading\s*=\s*["']lazy["']/i.test(attrs)) imgLazy++;
    if (/data:image\/([^;]+);base64/i.test(attrs)) {
      imgBase64++;
      const fmt = RegExp.$1.toLowerCase();
      imageFormats[fmt] = (imageFormats[fmt] || 0) + 1;
    } else {
      const ext = attrs.match(/\.(avif|webp|png|jpe?g|gif|svg|ico)(?:\?|["'\s])/i)?.[1]?.toLowerCase();
      if (ext) imageFormats[ext] = (imageFormats[ext] || 0) + 1;
    }
  }

  const svgCount = (masked.match(/<svg\b/gi) || []).length;
  const svgPaths = (masked.match(/<path\b/gi) || []).length;
  const svgCircles = (masked.match(/<circle\b/gi) || []).length;
  const svgRects = (masked.match(/<rect\b/gi) || []).length;
  const svgGradients = (masked.match(/<(linear|radial)Gradient\b/gi) || []).length;
  const svgFilters = (masked.match(/<filter\b/gi) || []).length;
  const svgAnims = (masked.match(/<(animate|animateTransform)\b/gi) || []).length;
  const pictureCount = (masked.match(/<picture\b/gi) || []).length;
  const canvasCount = (masked.match(/<canvas\b/gi) || []).length;
  const videoCount = (masked.match(/<video\b/gi) || []).length;
  const audioCount = (masked.match(/<audio\b/gi) || []).length;

  return {
    imgTotal,
    imgBase64,
    imgExternal: Math.max(0, imgTotal - imgBase64),
    imgLazy,
    imgMissingAlt,
    imageFormats,
    base64Count: blobs.length,
    base64Bytes,
    base64SharePct: rawCode.length > 0 ? Math.min(100, Math.round((base64Bytes / rawCode.length) * 100)) : 0,
    pictureCount,
    svgCount,
    svgPaths,
    svgCircles,
    svgRects,
    svgGradients,
    svgFilters,
    svgAnims,
    canvasCount,
    videoCount,
    audioCount,
  };
}

export function detectModernFeatures(rawCode) {
  const { masked } = maskBase64Blobs(rawCode);
  const modern = MODERN_FEATURE_DETECTORS.filter((d) => d.rx.test(masked)).map((d) => d.name);
  const apis = JS_API_DETECTORS.filter((d) => d.rx.test(masked)).map((d) => d.name);
  return { modern, apis };
}

// Explica o arquivo inteiro, uma faixa de linhas ou uma parte específica (imagens, svg, css, js, estrutura)
export function explainCode(rawCode, prompt = '', filename = 'index.html', analysis = null) {
  const src = String(rawCode || '');
  const lines = src.split(/\r?\n/);
  const norm = String(prompt || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const language = analysis?.language || (/\.css$/i.test(filename) ? 'css' : /\.js$/i.test(filename) ? 'javascript' : 'html');
  const { sections } = buildStructureMap(src, language);
  const media = analyzeMediaAndSvg(src);
  const feats = detectModernFeatures(src);

  // 1) Explicação de linha específica ou intervalo ("explica da linha 10 a 40" / "explica a linha 25")
  const rangeMatch = norm.match(/\blinhas?\s+(\d+)\s*(?:a|ate|-|–|e)\s*(\d+)\b/);
  const singleMatch = !rangeMatch ? norm.match(/\blinha\s+(\d+)\b/) : null;
  if (rangeMatch || singleMatch) {
    const start = Math.max(1, Number((rangeMatch || singleMatch)[1]));
    const end = Math.min(lines.length, rangeMatch ? Number(rangeMatch[2]) : start + 4);
    const slice = lines.slice(start - 1, Math.min(end, start + 39));
    const notes = [];
    slice.forEach((line, i) => {
      const ln = start + i;
      const t = line.trim();
      if (!t) return;
      const tagHit = t.match(/^<\/?([a-z][a-z0-9-]*)/i)?.[1]?.toLowerCase();
      if (tagHit && HTML_TAG_MEANINGS[tagHit]) {
        notes.push(`- **L${ln}** \`<${tagHit}>\` — ${HTML_TAG_MEANINGS[tagHit]}`);
      } else if (/data:image\/[^;]+;base64,/i.test(t)) {
        notes.push(`- **L${ln}** — Imagem embutida em Base64 (${formatSize(t.length)}).`);
      } else if (/\bfunction\b|=>/.test(t)) {
        notes.push(`- **L${ln}** — Declaração de função/lógica JS: \`${t.slice(0, 70)}\``);
      } else if (/\b(?:let|const|var)\s+([a-zA-Z_$][\w$]*)/.test(t)) {
        notes.push(`- **L${ln}** — Variável definida: \`${t.slice(0, 70)}\``);
      } else if (/[a-z-]+\s*:\s*[^;]+;/i.test(t) && !t.includes('<')) {
        notes.push(`- **L${ln}** — Propriedade CSS: \`${t.slice(0, 70)}\``);
      }
    });
    const body = notes.length
      ? notes.slice(0, 18).join('\n')
      : slice.slice(0, 8).map((l, i) => `- **L${start + i}:** \`${l.trim().slice(0, 80) || '(vazia)'}\``).join('\n');
    return `**Explicação de \`${filename}\` (linhas ${start}–${end}):**\n\n${body}`;
  }

  // 2) Explicação focada em imagens & SVG
  if (/\b(imagem|imagens|foto|fotos|svg|svgs|sprite|sprites|base64|icone|icones)\b/.test(norm)) {
    const fmts = Object.entries(media.imageFormats).map(([k, v]) => `${k.toUpperCase()}: ${v}`).join(' · ') || 'nenhum detectado';
    return `**Análise de Imagens & SVG em \`${filename}\`:**
- **Tags \`<img>\`**: ${media.imgTotal} (${media.imgBase64} embutidas em Base64 · ${media.imgExternal} externas)
- **Formatos encontrados**: ${fmts}
- **Otimização**: ${media.imgLazy} com \`loading="lazy"\` · ${media.imgMissingAlt} sem \`alt\` · ${media.pictureCount} \`<picture>\`
- **Peso de Base64**: ${media.base64Count} bloco(s) somando **${formatSize(media.base64Bytes)}** (${media.base64SharePct}% do arquivo)
- **Gráficos \`<svg>\`**: ${media.svgCount} SVG(s) (${media.svgPaths} \`<path>\`, ${media.svgCircles} \`<circle>\`, ${media.svgRects} \`<rect>\`, ${media.svgGradients} gradiente(s), ${media.svgFilters} filtro(s), ${media.svgAnims} animação(ões))
- **Outras mídias**: ${media.canvasCount} \`<canvas>\` · ${media.videoCount} \`<video>\` · ${media.audioCount} \`<audio>\``;
  }

  // 3) Explicação completa do arquivo inteiro (suporta HTML de 1 MB+ sem travar!)
  const isLarge = src.length >= 250_000;
  const topSections = sections.slice(0, 14).map((s) =>
    `- **${s.label}** (L${s.startLine}–L${s.endLine} · ${formatSize(s.bytes)})${s.meaning ? ` — ${s.meaning}` : ''}`
  );
  const moreCount = sections.length > 14 ? `\n- *…e mais ${sections.length - 14} bloco(s) mapeados na aba Revisão.*` : '';

  const modernTxt = feats.modern.length ? feats.modern.slice(0, 12).join(', ') : 'HTML/CSS padrão';
  const apisTxt = feats.apis.length ? feats.apis.slice(0, 12).join(', ') : 'nenhuma API especial detectada';
  const varsTxt = analysis?.variables?.length
    ? analysis.variables.slice(0, 8).map((v) => `\`${v.name}=${v.value}\` (L${v.line})`).join(', ')
    : 'nenhuma variável numérica principal';

  const bigNote = isLarge
    ? `\n> Arquivo grande detectado (**${formatSize(src.length)}** · ${lines.length.toLocaleString('pt-BR')} linhas). Usei indexação rápida com máscara de Base64 para ler tudo sem travar!\n`
    : '';

  return `**Raio-X completo de \`${filename}\`** (${formatSize(src.length)} · ${lines.length.toLocaleString('pt-BR')} linhas · **${language.toUpperCase()}**${analysis ? ` · Nota **${analysis.score}/100**` : ''})
${bigNote}
**Mapa estrutural (${sections.length} blocos encontrados):**
${topSections.length ? topSections.join('\n') + moreCount : '- Estrutura simples sem blocos aninhados.'}

**Recursos HTML5 / CSS modernos:** ${modernTxt}
**APIs JavaScript usadas:** ${apisTxt}
**Imagens & SVG:** ${media.imgTotal} \`<img>\` (${media.imgBase64} Base64, ${formatSize(media.base64Bytes)}) · ${media.svgCount} \`<svg>\` · ${media.canvasCount} \`<canvas>\` · ${media.videoCount} \`<video>\`
**Variáveis principais:** ${varsTxt}

Você pode me pedir para explicar **qualquer linha** (ex.: *"explica da linha 10 a 40"*), **imagens/SVGs**, ou pedir uma edição cirúrgica em qualquer seção (ex.: *"no header muda o fundo para azul"*, *"nas imagens adiciona loading lazy"* ou *"coloque vida ilimitada"*).`;
}
