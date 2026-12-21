import type {
  CodeDiff,
  CodeReviewReport,
  GeneratedFiles,
  GenerationPlan,
  OutputMode,
  ThinkingStep,
} from '../types';

function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildScriptPreviewHtml(
  title: string,
  filename: string,
  description: string,
  code: string,
  bookmarklet?: string
): string {
  const safeTitle = escapeHtml(title);
  const safeFile = escapeHtml(filename);
  const safeDesc = escapeHtml(description);
  const safeCode = escapeHtml(code);
  const safeBm = escapeHtml(bookmarklet || '');
  const linesCount = code.split(/\r?\n/).length;

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${safeTitle}</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 24px;
    font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    background: #f8fafc;
    color: #0f172a;
    line-height: 1.55;
  }
  .card {
    max-width: 760px;
    margin: 0 auto;
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    padding: 22px;
    box-shadow: 0 10px 30px rgba(15,23,42,.05);
  }
  .badge {
    display: inline-block;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: .05em;
    padding: 4px 10px;
    border-radius: 999px;
    background: #ecfdf5;
    color: #047857;
    margin-bottom: 10px;
  }
  h1 { margin: 0 0 8px; font-size: 20px; }
  p { margin: 0 0 14px; color: #475569; font-size: 14px; }
  .steps {
    display: grid;
    gap: 8px;
    margin: 14px 0 18px;
    padding: 12px 14px;
    background: #f1f5f9;
    border-radius: 12px;
    font-size: 13px;
  }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
  button {
    border: 1px solid #cbd5e1;
    background: #fff;
    color: #0f172a;
    padding: 8px 14px;
    border-radius: 9px;
    font: 600 12px system-ui, sans-serif;
    cursor: pointer;
  }
  button.primary { background: #0f172a; color: #fff; border-color: #0f172a; }
  pre {
    margin: 0;
    background: #0f172a;
    color: #e2e8f0;
    padding: 16px;
    border-radius: 12px;
    overflow: auto;
    max-height: 360px;
    font: 12px/1.6 'JetBrains Mono', ui-monospace, monospace;
  }
  .meta { font-size: 12px; color: #64748b; margin-top: 10px; }
</style>
</head>
<body>
  <div class="card">
    <span class="badge">JavaScript + Bookmarklet</span>
    <h1>${safeTitle}</h1>
    <p>${safeDesc}</p>
    <div class="steps">
      <div><strong>1. Console (F12):</strong> Abra o site desejado, aperte F12 → Console → cole o código abaixo → Enter.</div>
      <div><strong>2. Bookmarklet:</strong> Clique em "Copiar Bookmarklet", crie um favorito no navegador e cole no campo URL.</div>
    </div>
    <div class="actions">
      <button class="primary" id="btnCopyCode" type="button">Copiar código JS</button>
      ${bookmarklet ? `<button id="btnCopyBm" type="button">Copiar Bookmarklet</button>` : ''}
    </div>
    <pre id="codeBlock">${safeCode}</pre>
    <div class="meta">${safeFile} · ${linesCount} linhas · ${(code.length / 1024).toFixed(1)} KB</div>
  </div>
  <script>
    const copyText = (txt, btn, okLabel) => {
      navigator.clipboard?.writeText(txt).then(() => {
        const prev = btn.textContent;
        btn.textContent = okLabel;
        setTimeout(() => { btn.textContent = prev; }, 1600);
      }).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      });
    };
    document.getElementById('btnCopyCode')?.addEventListener('click', (e) => {
      copyText(document.getElementById('codeBlock').textContent || '', e.target, 'JS copiado!');
    });
    document.getElementById('btnCopyBm')?.addEventListener('click', (e) => {
      copyText(${JSON.stringify(bookmarklet || '')}, e.target, 'Bookmarklet copiado!');
    });
  </script>
</body>
</html>`;
}

export function wrapScriptAsArtifact(params: {
  title: string;
  filename: string;
  description: string;
  code: string;
  bookmarklet?: string;
  prompt: string;
  elapsedMs: number;
  steps: ThinkingStep[];
  review?: CodeReviewReport | null;
  diff?: CodeDiff;
}): { files: GeneratedFiles; plan: GenerationPlan } {
  const isSvgFile = /\.svg$/i.test(params.filename);
  const svgPreviewHtml = isSvgFile
    ? `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(params.title)}</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif;padding:20px}.card{background:#1e293b;border:1px solid #334155;border-radius:20px;padding:24px;max-width:460px;width:100%;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.45)}.box{width:240px;height:240px;margin:14px auto;border-radius:16px;display:flex;align-items:center;justify-content:center;background-image:linear-gradient(45deg,#334155 25%,transparent 25%),linear-gradient(-45deg,#334155 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#334155 75%),linear-gradient(-45deg,transparent 75%,#334155 75%);background-size:20px 20px;background-position:0 0,0 10px,10px -10px,-10px 0;background-color:#0f172a;padding:12px}.box img{max-width:100%;max-height:100%;image-rendering:pixelated}.btns{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px}button{border:none;border-radius:10px;padding:9px 14px;font-weight:700;cursor:pointer;font-size:12px;background:#334155;color:#fff}.ok{background:#10b981;color:#022c22}.dl{background:#38bdf8;color:#082f49}pre{text-align:left;background:#020617;padding:10px;border-radius:10px;font-size:10px;max-height:120px;overflow:auto;color:#cbd5e1;margin-top:14px}</style></head><body><div class="card"><h2 style="margin:0 0 6px;font-size:18px">${escapeHtml(params.title)}</h2><p style="margin:0;color:#94a3b8;font-size:12px">${escapeHtml(params.description)}</p><div class="box"><img id="pic" alt="${escapeHtml(params.title)}"></div><div class="btns"><button class="ok" id="cSvg" type="button">Copiar SVG</button><button id="cB64" type="button">Copiar Base64</button><button class="dl" id="dSvg" type="button">Baixar .SVG</button><button class="dl" id="dPng" type="button">Baixar .PNG HD</button></div><pre id="raw"></pre></div><script>const svg=${JSON.stringify(params.code)};const b64='data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(svg)));document.getElementById('pic').src=b64;document.getElementById('raw').textContent=svg;document.getElementById('cSvg').onclick=()=>navigator.clipboard?.writeText(svg);document.getElementById('cB64').onclick=()=>navigator.clipboard?.writeText(b64);document.getElementById('dSvg').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));a.download=${JSON.stringify(params.filename)};a.click();};document.getElementById('dPng').onclick=()=>{const im=new Image();im.onload=()=>{const w=Math.max(256,im.naturalWidth||512),c=document.createElement('canvas');c.width=w;c.height=w;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,w,w);c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=${JSON.stringify(params.filename.replace(/\.svg$/i, '.png'))};a.click();});};im.src=b64;};</script></body></html>`
    : '';

  const previewHtml = isSvgFile
    ? svgPreviewHtml
    : buildScriptPreviewHtml(
        params.title,
        params.filename,
        params.description,
        params.code,
        params.bookmarklet
      );

  const files: GeneratedFiles = {
    singleHtml: previewHtml,
    indexHtml: previewHtml,
    styleCss: isSvgFile
      ? '/* Sprite SVG vetorial — estilos embutidos no próprio SVG. */'
      : '/* Script JavaScript standalone — não requer CSS externo. */',
    scriptJs: params.code,
  };

  const plan: GenerationPlan = {
    originalPrompt: params.prompt,
    expandedPrompt: params.prompt,
    detectedTokens: [],
    blueprintId: params.filename.replace(/[^a-z0-9]+/gi, '_').toLowerCase(),
    blueprintTitle: params.title,
    theme: {
      id: isSvgFile ? 'svg' : 'script',
      name: isSvgFile ? 'Sprite SVG HD' : 'Utilitário JS',
      isDark: isSvgFile,
      primary: '#0f172a',
      accent: '#10b981',
      bg: isSvgFile ? '#0f172a' : '#f8fafc',
      surface: isSvgFile ? '#1e293b' : '#ffffff',
      text: isSvgFile ? '#f8fafc' : '#0f172a',
    },
    includedModules: isSvgFile
      ? ['SVG Vetorial HD', 'Auto-Contorno', 'Base64 Pronto', 'Export PNG']
      : ['JavaScript Standalone', ...(params.bookmarklet ? ['Bookmarklet'] : [])],
    includedAssets: [],
    withSound: false,
    withStorage: false,
    appliedHtmlRules: [],
    customTitle: params.title,
    mode: isSvgFile ? ('single' as OutputMode) : ('separated' as OutputMode),
    confidence: 1,
    elapsedMs: params.elapsedMs,
    thinkingSteps: params.steps,
    filename: params.filename,
    language: isSvgFile ? 'html' : 'javascript',
    isScriptArtifact: !isSvgFile,
    bookmarklet: params.bookmarklet,
    review: params.review ?? null,
    diff: params.diff,
  };

  return { files, plan };
}

export function wrapUploadedFileAsArtifact(params: {
  filename: string;
  content: string;
  language: string;
  review: CodeReviewReport;
  mode: OutputMode;
  steps: ThinkingStep[];
  elapsedMs: number;
  prompt: string;
  diff?: CodeDiff;
}): { files: GeneratedFiles; plan: GenerationPlan } {
  const isHtml = params.language === 'html' || /\.html?$/i.test(params.filename);
  const isCss = params.language === 'css';
  const isJs = params.language === 'javascript' || params.language === 'typescript';

  const previewHtml = isHtml
    ? params.content
    : isCss
      ? `<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8"><style>${params.content}</style></head><body style="padding:24px;font-family:system-ui,sans-serif"><h1>Prévia CSS: ${escapeHtml(params.filename)}</h1><p>Este arquivo contém estilos CSS. Use o chat para pedir alterações ou veja a aba style.css.</p><button>Botão exemplo</button></body></html>`
      : buildScriptPreviewHtml(params.filename, params.filename, params.review.summary, params.content);

  const files: GeneratedFiles = {
    singleHtml: isHtml ? params.content : previewHtml,
    indexHtml: isHtml ? params.content : previewHtml,
    styleCss: isCss ? params.content : '',
    scriptJs: isJs ? params.content : '',
  };

  const plan: GenerationPlan = {
    originalPrompt: params.prompt,
    expandedPrompt: params.prompt,
    detectedTokens: [],
    blueprintId: `upload_${params.filename.replace(/[^a-z0-9]+/gi, '_').toLowerCase()}`,
    blueprintTitle: params.filename,
    theme: {
      id: 'uploaded',
      name: 'Arquivo Enviado',
      isDark: false,
      primary: '#2563eb',
      accent: '#10b981',
      bg: '#f8fafc',
      surface: '#ffffff',
      text: '#0f172a',
    },
    includedModules: [`Arquivo estático (${params.language.toUpperCase()})`],
    includedAssets: [],
    withSound: false,
    withStorage: false,
    appliedHtmlRules: [],
    customTitle: params.filename,
    mode: isHtml ? 'single' : 'separated',
    confidence: 1,
    elapsedMs: params.elapsedMs,
    thinkingSteps: params.steps,
    filename: params.filename,
    language: params.language,
    isScriptArtifact: !isHtml && !isCss,
    review: params.review,
    diff: params.diff,
  };

  return { files, plan };
}
