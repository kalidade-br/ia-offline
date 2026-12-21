// Forja — Motor Enciclopédico Interativo de HTML5 Avançado, CSS3 & JavaScript (100% Offline)
// Pure ES Module compartilhado entre o app React e a API /api/dev-ia.js.
// Todo exemplo possui demonstração REAL e segura no navegador (sem eval/new Function em dados do usuário).

function normPt(input) {
  return String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapMasterPage(badge, title, desc, demoHtml, codeSnippet, extraCss = '', extraJs = '', related = []) {
  const safeTitle = escapeHtml(title);
  const safeBadge = escapeHtml(badge);
  const safeDesc = escapeHtml(desc);
  const safeCode = escapeHtml(codeSnippet);
  const relHtml = related.length
    ? `<div class="fj-rel"><span>Veja também:</span>${related
        .map((r) => `<code>${escapeHtml(r)}</code>`)
        .join('')}</div>`
    : '';

  const baseCss = `
:root{color-scheme:dark;--bg:#020617;--card:#0f172a;--line:#1e293b;--fg:#f1f5f9;--muted:#94a3b8;--acc:#38bdf8;--acc2:#6366f1;}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;padding:24px 16px;background:radial-gradient(circle at top,#0f172a,#020617 70%);color:var(--fg);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.55;}
.fj-shell{width:min(940px,100%);margin:0 auto;display:grid;gap:16px;}
.fj-head{display:grid;gap:6px;text-align:center;}
.fj-badge{width:fit-content;margin:0 auto;padding:4px 10px;border-radius:999px;background:rgba(56,189,248,.14);border:1px solid rgba(56,189,248,.35);color:#7dd3fc;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;}
.fj-head h1{margin:0;font-size:clamp(22px,4vw,34px);letter-spacing:-.02em;}
.fj-head p{margin:0;color:var(--muted);max-width:68ch;justify-self:center;}
.fj-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px;display:grid;gap:12px;}
.fj-card h2{margin:0;font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:#7dd3fc;}
.fj-demo{padding:16px;border-radius:12px;background:#020617;border:1px solid var(--line);display:grid;gap:12px;}
.fj-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 13px;border-radius:9px;border:1px solid #334155;background:#1e293b;color:#f8fafc;font:600 13px system-ui,sans-serif;cursor:pointer;transition:transform .12s,border-color .15s,background .15s;}
.fj-btn:hover{border-color:var(--acc);}
.fj-btn:active{transform:translateY(1px);}
.fj-btn-primary{background:linear-gradient(135deg,#2563eb,#4f46e5);border-color:#3b82f6;color:#fff;}
.fj-input,select,textarea{padding:9px 12px;border-radius:9px;border:1px solid #334155;background:#0b1220;color:#f8fafc;font:14px system-ui,sans-serif;}
.fj-code-wrap{position:relative;}
.fj-code{margin:0;padding:16px;border-radius:12px;background:#020617;border:1px solid var(--line);color:#a5f3fc;font:13px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;overflow-x:auto;white-space:pre;}
.fj-copy{position:absolute;top:10px;right:10px;}
.fj-out{padding:10px 12px;border-radius:10px;background:#0b1220;border:1px solid #1e293b;color:#cbd5e1;font:13px/1.5 ui-monospace,monospace;white-space:pre-wrap;min-height:38px;}
.fj-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}
.fj-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;}
.fj-chip{padding:10px 14px;border-radius:10px;background:#1e293b;border:1px solid #334155;font-weight:600;text-align:center;}
.fj-rel{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:12px;color:var(--muted);}
.fj-rel code{padding:4px 8px;border-radius:7px;background:#0f172a;border:1px solid #1e293b;color:#93c5fd;}
${extraCss}`;

  const copyJs = `(function(){var b=document.getElementById('fj-copy-code'),p=document.getElementById('fj-code-src');if(b&&p){b.onclick=function(){navigator.clipboard&&navigator.clipboard.writeText(p.textContent||'').then(function(){var t=b.textContent;b.textContent='Copiado!';setTimeout(function(){b.textContent=t;},1300);}).catch(function(){});};}})();`;
  const allJs = `${copyJs}\n${extraJs || ''}`;

  const body = `<main class="fj-shell">
  <header class="fj-head">
    <span class="fj-badge">${safeBadge}</span>
    <h1>${safeTitle}</h1>
    <p>${safeDesc}</p>
  </header>
  <section class="fj-card">
    <h2>Demonstração interativa ao vivo</h2>
    <div class="fj-demo">${demoHtml}</div>
  </section>
  <section class="fj-card">
    <h2>Código pronto para copiar</h2>
    <div class="fj-code-wrap">
      <button id="fj-copy-code" type="button" class="fj-btn fj-copy">Copiar</button>
      <pre class="fj-code"><code id="fj-code-src">${safeCode}</code></pre>
    </div>
    ${relHtml}
  </section>
</main>`;

  const indexHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${safeTitle}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
${body}
<script src="script.js"></script>
</body>
</html>`;

  const singleHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${safeTitle}</title>
  <style>${baseCss}</style>
</head>
<body>
${body}
<script>${allJs}</script>
</body>
</html>`;

  return { indexHtml, styleCss: baseCss.trim(), scriptJs: allJs.trim(), singleHtml };
}

function injectBeforeTag(src, tag, snippet) {
  const rx = new RegExp(`</${tag}>`, 'i');
  if (rx.test(src)) return src.replace(rx, `${snippet}\n</${tag}>`);
  return `${src}\n${snippet}`;
}

function upsertStyleBlock(src, id, css, language) {
  if (language === 'css') {
    if (src.includes(`/* ${id} */`)) return src;
    return `${src.trim()}\n\n/* ${id} */\n${css}\n`;
  }
  const tag = `<style data-fj="${id}">${css}</style>`;
  if (src.includes(`data-fj="${id}"`)) return src;
  if (/<\/head>/i.test(src)) return src.replace(/<\/head>/i, `${tag}\n</head>`);
  return `${tag}\n${src}`;
}

// =========================================================================
// 1. BIBLIOTECA COMPLETA DE CSS3 & CSS MODERNO (52 tópicos reais e interativos)
// =========================================================================
export const CSS_TOPIC_SPECS = [
  {
    id: 'flexbox',
    title: 'CSS Flexbox',
    category: 'Layout',
    keywords: ['flexbox', 'display flex', 'flex-direction', 'justify-content', 'align-items', 'flex'],
    desc: 'Sistema unidimensional para alinhar e distribuir itens em linha ou coluna com controle total de espaçamento.',
    demoHtml: `<div class="fj-row">
  <label>justify <select id="fx-jc"><option>flex-start</option><option selected>space-between</option><option>center</option><option>space-around</option><option>space-evenly</option><option>flex-end</option></select></label>
  <label>align <select id="fx-ai"><option>stretch</option><option selected>center</option><option>flex-start</option><option>flex-end</option></select></label>
  <label>dir <select id="fx-dir"><option selected>row</option><option>row-reverse</option><option>column</option></select></label>
</div>
<div id="fx-box" style="display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:130px;padding:12px;border:1px dashed #38bdf8;border-radius:10px;">
  <div class="fj-chip" style="background:#2563eb;">Item 1</div>
  <div class="fj-chip" style="background:#7c3aed;padding:18px 14px;">Item 2</div>
  <div class="fj-chip" style="background:#059669;">Item 3</div>
</div>`,
    code: `.container {\n  display: flex;\n  flex-direction: row;\n  justify-content: space-between;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 12px;\n}`,
    js: `(function(){var b=document.getElementById('fx-box');function u(){b.style.justifyContent=document.getElementById('fx-jc').value;b.style.alignItems=document.getElementById('fx-ai').value;b.style.flexDirection=document.getElementById('fx-dir').value;}['fx-jc','fx-ai','fx-dir'].forEach(function(id){document.getElementById(id).onchange=u;});})();`,
    related: ['CSS Grid', 'gap', 'align-self'],
    injectCss: `.fj-flex-demo{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:12px}`,
  },
  {
    id: 'grid',
    title: 'CSS Grid Layout',
    category: 'Layout',
    keywords: ['css grid', 'display grid', 'grid-template-columns', 'grid layout', 'grid'],
    desc: 'Sistema bidimensional (linhas + colunas) ideal para dashboards, galerias e layouts responsivos sem media queries.',
    demoHtml: `<div class="fj-row">
  <label>Colunas <input id="gd-col" type="range" min="1" max="5" value="3" /> <span id="gd-lbl">3</span></label>
  <label>Gap <input id="gd-gap" type="range" min="0" max="28" value="12" /></label>
</div>
<div id="gd-box" style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;">
  <div class="fj-chip">1</div><div class="fj-chip">2</div><div class="fj-chip">3</div>
  <div class="fj-chip">4</div><div class="fj-chip">5</div><div class="fj-chip">6</div>
</div>`,
    code: `.grade {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}`,
    js: `(function(){var b=document.getElementById('gd-box'),c=document.getElementById('gd-col'),g=document.getElementById('gd-gap'),l=document.getElementById('gd-lbl');function u(){b.style.gridTemplateColumns='repeat('+c.value+',1fr)';b.style.gap=g.value+'px';l.textContent=c.value;}c.oninput=u;g.oninput=u;})();`,
    related: ['Subgrid', 'Flexbox', 'Container Queries'],
    injectCss: `.fj-grid-auto{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}`,
  },
  {
    id: 'subgrid',
    title: 'CSS Subgrid',
    category: 'Layout',
    keywords: ['subgrid', 'grid subgrid'],
    desc: 'Permite que elementos filhos herdem as mesmas trilhas de linhas/colunas do Grid pai para alinhamento perfeito.',
    demoHtml: `<div style="display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:auto auto auto;gap:10px;">
  <div class="fj-card" style="grid-row:span 3;display:grid;grid-template-rows:subgrid;"><strong>Plano A</strong><span style="color:#94a3b8;">Descrição curta</span><button class="fj-btn fj-btn-primary">Assinar</button></div>
  <div class="fj-card" style="grid-row:span 3;display:grid;grid-template-rows:subgrid;"><strong>Plano B</strong><span style="color:#94a3b8;">Descrição muito maior para mostrar alinhamento automático dos botões.</span><button class="fj-btn fj-btn-primary">Assinar</button></div>
  <div class="fj-card" style="grid-row:span 3;display:grid;grid-template-rows:subgrid;"><strong>Plano C</strong><span style="color:#94a3b8;">Ideal para times</span><button class="fj-btn fj-btn-primary">Assinar</button></div>
</div>`,
    code: `.card {\n  grid-row: span 3;\n  display: grid;\n  grid-template-rows: subgrid;\n}`,
    related: ['CSS Grid', 'Flexbox'],
  },
  {
    id: 'position',
    title: 'CSS Position (static, relative, absolute, fixed, sticky)',
    category: 'Layout',
    keywords: ['position', 'sticky', 'absolute', 'relative', 'fixed', 'posicionamento'],
    desc: 'Controla como o elemento é posicionado no fluxo do documento ou em relação ao pai/tela.',
    demoHtml: `<div style="height:170px;overflow:auto;border:1px solid #334155;border-radius:10px;padding:12px;position:relative;background:#0b1220;">
  <div style="position:sticky;top:0;background:#2563eb;color:#fff;padding:6px 10px;border-radius:8px;font-weight:700;">position: sticky (role para testar!)</div>
  <div style="position:relative;margin-top:16px;height:100px;background:#1e293b;border-radius:10px;padding:10px;">
    Pai (relative)
    <span style="position:absolute;top:8px;right:8px;background:#f59e0b;color:#020617;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;">absolute</span>
  </div>
  <p style="color:#94a3b8;margin-top:24px;">Mais conteúdo para rolar…</p>
  <p style="color:#94a3b8;">Continue rolando…</p>
  <p style="color:#94a3b8;">O cabeçalho azul fica preso no topo!</p>
</div>`,
    code: `.pai { position: relative; }\n.selo { position: absolute; top: 8px; right: 8px; }\n.topo { position: sticky; top: 0; z-index: 10; }\n.flutuante { position: fixed; bottom: 20px; right: 20px; }`,
    related: ['z-index', 'overflow', 'inset'],
  },
  {
    id: 'box-model',
    title: 'CSS Box Model (margin, border, padding, content)',
    category: 'Layout',
    keywords: ['box model', 'box-model', 'box-sizing', 'border-box', 'modelo de caixa'],
    desc: 'Todo elemento HTML é uma caixa composta por conteúdo, padding, borda e margem. Use border-box para facilitar medidas.',
    demoHtml: `<div class="fj-row">
  <label>Padding <input id="bm-p" type="range" min="0" max="40" value="18" /></label>
  <label>Borda <input id="bm-b" type="range" min="0" max="16" value="4" /></label>
  <label>Margem <input id="bm-m" type="range" min="0" max="36" value="14" /></label>
</div>
<div style="background:rgba(245,158,11,.18);border:1px dashed #f59e0b;border-radius:10px;display:inline-block;">
  <div id="bm-el" style="margin:14px;border:4px solid #38bdf8;padding:18px;background:#1e293b;border-radius:8px;font-weight:700;">Conteúdo</div>
</div>`,
    code: `*, *::before, *::after {\n  box-sizing: border-box;\n}\n.caixa {\n  margin: 16px;\n  border: 4px solid #38bdf8;\n  padding: 20px;\n}`,
    js: `(function(){var e=document.getElementById('bm-el');['bm-p','bm-b','bm-m'].forEach(function(id){document.getElementById(id).oninput=function(){e.style.padding=document.getElementById('bm-p').value+'px';e.style.borderWidth=document.getElementById('bm-b').value+'px';e.style.margin=document.getElementById('bm-m').value+'px';};});})();`,
    related: ['padding', 'margin', 'outline'],
  },
  {
    id: 'container-queries',
    title: 'CSS Container Queries (@container)',
    category: 'Layout',
    keywords: ['container query', 'container queries', '@container', 'container-type'],
    desc: 'Estiliza um componente conforme o tamanho do PAI dele (não só da tela inteira).',
    demoHtml: `<div class="fj-row"><label>Largura do container <input id="cq-w" type="range" min="200" max="760" value="480" /></label></div>
<div id="cq-wrap" style="width:480px;max-width:100%;container-type:inline-size;border:1px dashed #38bdf8;border-radius:12px;padding:10px;">
  <div class="cq-card"><strong>Card Inteligente</strong><span>Arraste o controle acima para ver mudar de coluna para linha!</span></div>
</div>`,
    code: `.wrapper { container-type: inline-size; }\n.card { display: grid; gap: 8px; }\n@container (min-width: 420px) {\n  .card { grid-template-columns: 160px 1fr; align-items: center; }\n}`,
    extraCss: `.cq-card{display:grid;gap:8px;padding:14px;background:#1e293b;border-radius:10px;}@container (min-width:400px){.cq-card{grid-template-columns:160px 1fr;align-items:center;}}`,
    js: `(function(){document.getElementById('cq-w').oninput=function(e){document.getElementById('cq-wrap').style.width=e.target.value+'px';};})();`,
    related: ['Media Queries', 'CSS Grid'],
  },
  {
    id: 'media-queries',
    title: 'CSS Media Queries (@media)',
    category: 'Layout',
    keywords: ['media query', 'media queries', '@media', 'responsivo css'],
    desc: 'Adapta o layout para celular, tablet, desktop, modo escuro e impressão.',
    demoHtml: `<div class="mq-demo">Redimensione a janela: &lt; 600px fica azul, ≥ 600px fica verde-esmeralda!</div>`,
    code: `@media (max-width: 640px) {\n  .menu { flex-direction: column; }\n}\n@media (prefers-color-scheme: dark) {\n  body { background: #020617; color: #f8fafc; }\n}`,
    extraCss: `.mq-demo{padding:16px;border-radius:10px;background:#065f46;color:#ecfdf5;font-weight:700;text-align:center;}@media (max-width:600px){.mq-demo{background:#1d4ed8;}}`,
    related: ['Container Queries', 'clamp()', 'prefers-reduced-motion'],
  },
  {
    id: 'scroll-snap',
    title: 'CSS Scroll Snap',
    category: 'Layout',
    keywords: ['scroll snap', 'scroll-snap', 'scroll-snap-type', 'carrossel css'],
    desc: 'Faz a rolagem encaixar suavemente em cada cartão/slide sem nenhuma linha de JavaScript.',
    demoHtml: `<div style="display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px;">
  <div class="fj-chip" style="min-width:80%;scroll-snap-align:center;padding:38px;background:linear-gradient(135deg,#2563eb,#0ea5e9);">Slide 1 · Role →</div>
  <div class="fj-chip" style="min-width:80%;scroll-snap-align:center;padding:38px;background:linear-gradient(135deg,#7c3aed,#ec4899);">Slide 2 · Role →</div>
  <div class="fj-chip" style="min-width:80%;scroll-snap-align:center;padding:38px;background:linear-gradient(135deg,#059669,#10b981);">Slide 3 · Fim!</div>
</div>`,
    code: `.carrossel {\n  display: flex;\n  overflow-x: auto;\n  scroll-snap-type: x mandatory;\n  gap: 12px;\n}\n.slide {\n  min-width: 85%;\n  scroll-snap-align: center;\n}`,
    related: ['overflow', 'scroll-behavior'],
  },
  {
    id: 'aspect-ratio',
    title: 'CSS aspect-ratio',
    category: 'Layout',
    keywords: ['aspect-ratio', 'aspect ratio', 'proporcao css', '16/9'],
    desc: 'Trava a proporção exata de vídeos, capas e cards (16/9, 1/1, 4/3, 9/16) automaticamente.',
    demoHtml: `<div class="fj-row">
  <button class="fj-btn" data-ar="16 / 9">16:9</button>
  <button class="fj-btn" data-ar="4 / 3">4:3</button>
  <button class="fj-btn" data-ar="1 / 1">1:1</button>
  <button class="fj-btn" data-ar="21 / 9">21:9</button>
</div>
<div id="ar-box" style="width:min(360px,100%);aspect-ratio:16 / 9;background:linear-gradient(135deg,#0ea5e9,#6366f1);border-radius:12px;display:grid;place-items:center;font-weight:700;">16 / 9</div>`,
    code: `.capa {\n  width: 100%;\n  aspect-ratio: 16 / 9;\n  object-fit: cover;\n}`,
    js: `(function(){var b=document.getElementById('ar-box');document.querySelectorAll('[data-ar]').forEach(function(btn){btn.onclick=function(){b.style.aspectRatio=btn.dataset.ar;b.textContent=btn.dataset.ar;};});})();`,
    related: ['object-fit', 'CSS Grid'],
  },
  {
    id: 'columns',
    title: 'CSS Multi-Column (Estilo Jornal)',
    category: 'Layout',
    keywords: ['column-count', 'multi-column', 'colunas css', 'jornal css'],
    desc: 'Divide um texto longo automaticamente em colunas estilo revista ou jornal.',
    demoHtml: `<div style="column-count:2;column-gap:22px;column-rule:1px solid #334155;font-size:14px;color:#cbd5e1;">
  CSS Multi-Column organiza parágrafos como em uma revista impressa. Basta definir <code>column-count</code> e <code>column-gap</code>. O navegador equilibra o conteúdo automaticamente conforme a largura disponível, deixando textos editoriais muito mais elegantes e fáceis de ler em telas grandes.
</div>`,
    code: `.artigo {\n  column-count: 3;\n  column-gap: 24px;\n  column-rule: 1px solid #334155;\n}`,
    related: ['CSS Grid', 'typography'],
  },
  {
    id: 'z-index',
    title: 'CSS z-index & Stacking Context',
    category: 'Layout',
    keywords: ['z-index', 'stacking context', 'camadas css', 'sobreposicao'],
    desc: 'Define qual camada aparece por cima de outra em elementos posicionados (relative/absolute/fixed/flex/grid).',
    demoHtml: `<div style="position:relative;height:130px;">
  <div id="zi-a" style="position:absolute;left:20px;top:20px;width:130px;height:80px;background:#ef4444;border-radius:10px;display:grid;place-items:center;font-weight:700;z-index:1;">A (z:1)</div>
  <div id="zi-b" style="position:absolute;left:85px;top:40px;width:130px;height:80px;background:#2563eb;border-radius:10px;display:grid;place-items:center;font-weight:700;z-index:2;">B (z:2)</div>
  <button id="zi-swap" class="fj-btn fj-btn-primary" style="position:absolute;right:12px;top:36px;">Trazer A p/ frente</button>
</div>`,
    code: `.modal { position: fixed; z-index: 1000; }\n.overlay { isolation: isolate; } /* cria novo stacking context */`,
    js: `(function(){var t=false,a=document.getElementById('zi-a'),b=document.getElementById('zi-b'),btn=document.getElementById('zi-swap');btn.onclick=function(){t=!t;a.style.zIndex=t?'3':'1';b.style.zIndex=t?'1':'2';a.textContent='A (z:'+(t?'3':'1')+')';b.textContent='B (z:'+(t?'1':'2')+')';btn.textContent=t?'Trazer B p/ frente':'Trazer A p/ frente';};})();`,
    related: ['position', 'isolation'],
  },
  {
    id: 'overflow',
    title: 'CSS Overflow (hidden, auto, scroll, clip)',
    category: 'Layout',
    keywords: ['overflow', 'overflow-x', 'overflow-y', 'overflow clip'],
    desc: 'Controla o que acontece quando o conteúdo é maior do que a caixa que o contém.',
    demoHtml: `<div class="fj-row">
  <button class="fj-btn" data-ov="auto">auto</button>
  <button class="fj-btn" data-ov="hidden">hidden</button>
  <button class="fj-btn" data-ov="clip">clip</button>
  <button class="fj-btn" data-ov="visible">visible</button>
</div>
<div id="ov-box" style="width:240px;height:70px;overflow:auto;border:1px solid #38bdf8;border-radius:8px;padding:8px;background:#0b1220;">
  Texto bem longo dentro de uma caixa pequena para você testar overflow auto, hidden, clip e visible ao vivo no preview.
</div>`,
    code: `.caixa { overflow: auto; }\n.cortar { overflow: clip; } /* não cria container de scroll */`,
    js: `(function(){var b=document.getElementById('ov-box');document.querySelectorAll('[data-ov]').forEach(function(btn){btn.onclick=function(){b.style.overflow=btn.dataset.ov;};});})();`,
    related: ['text-overflow', 'position'],
  },
  {
    id: 'gradients',
    title: 'CSS Gradientes (linear, radial, conic)',
    category: 'Visual',
    keywords: ['gradiente', 'linear-gradient', 'radial-gradient', 'conic-gradient', 'degrade css'],
    desc: 'Cria transições suaves de cor, holofotes circulares e até gráficos de pizza usando apenas CSS.',
    demoHtml: `<div class="fj-grid2">
  <div class="fj-chip" style="padding:36px 12px;background:linear-gradient(135deg,#2563eb,#ec4899);">linear-gradient</div>
  <div class="fj-chip" style="padding:36px 12px;background:radial-gradient(circle at 30% 30%,#38bdf8,#1e1b4b);">radial-gradient</div>
  <div class="fj-chip" style="padding:36px 12px;background:conic-gradient(#22c55e 0 40%,#3b82f6 40% 75%,#f59e0b 75%);">conic-gradient</div>
</div>`,
    code: `background: linear-gradient(135deg, #2563eb, #ec4899);\nbackground: radial-gradient(circle, #38bdf8, #0f172a);\nbackground: conic-gradient(#22c55e 0 40%, #3b82f6 40% 75%, #f59e0b 75%);`,
    related: ['color-mix()', 'background-clip'],
  },
  {
    id: 'custom-properties',
    title: 'CSS Variáveis (--custom-properties)',
    category: 'Visual',
    keywords: ['variaveis css', 'custom properties', 'var(', ':root', 'css variables'],
    desc: 'Guarda cores, espaçamentos e fontes em variáveis reutilizáveis que também podem mudar em tempo real via JS.',
    demoHtml: `<div class="fj-row">
  <label>Cor principal <input id="cp-c" type="color" value="#38bdf8" /></label>
  <label>Raio <input id="cp-r" type="range" min="0" max="28" value="14" /></label>
</div>
<div id="cp-card" style="--cor:#38bdf8;--raio:14px;padding:18px;border:2px solid var(--cor);border-radius:var(--raio);color:var(--cor);font-weight:700;text-align:center;">
  Estilizado com var(--cor) e var(--raio)!
</div>`,
    code: `:root { --cor: #38bdf8; --raio: 14px; }\n.card {\n  border: 2px solid var(--cor);\n  border-radius: var(--raio);\n}`,
    js: `(function(){var c=document.getElementById('cp-card');document.getElementById('cp-c').oninput=function(e){c.style.setProperty('--cor',e.target.value);};document.getElementById('cp-r').oninput=function(e){c.style.setProperty('--raio',e.target.value+'px');};})();`,
    related: ['color-mix()', '@theme'],
  },
  {
    id: 'color-mix',
    title: 'CSS color-mix()',
    category: 'Visual',
    keywords: ['color-mix', 'misturar cores css', 'oklch'],
    desc: 'Mistura duas cores diretamente no CSS para gerar tons mais claros, escuros ou translúcidos sem precisar de Sass.',
    demoHtml: `<div class="fj-grid2">
  <div class="fj-chip" style="background:color-mix(in srgb, #2563eb 80%, white);">80% azul + branco</div>
  <div class="fj-chip" style="background:color-mix(in srgb, #2563eb 50%, #ec4899);">50% azul + rosa</div>
  <div class="fj-chip" style="background:color-mix(in srgb, #22c55e 65%, black);">65% verde + preto</div>
</div>`,
    code: `.hover-btn {\n  background: color-mix(in srgb, var(--primary) 80%, white);\n}`,
    related: ['CSS Variáveis', 'oklch'],
  },
  {
    id: 'backdrop-filter',
    title: 'CSS backdrop-filter (Vidro Fosco)',
    category: 'Visual',
    keywords: ['backdrop-filter', 'glassmorphism css', 'vidro fosco css', 'blur fundo'],
    desc: 'Aplica desfoque ou saturação apenas no que está ATRÁS do elemento (efeito Glassmorphism).',
    demoHtml: `<div style="position:relative;padding:28px;border-radius:14px;background:linear-gradient(120deg,#ec4899,#6366f1,#0ea5e9);overflow:hidden;">
  <div style="padding:18px;border-radius:12px;background:rgba(15,23,42,.38);border:1px solid rgba(255,255,255,.32);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font-weight:700;text-align:center;">
    Painel de vidro fosco (backdrop-filter: blur(12px))
  </div>
</div>`,
    code: `.vidro {\n  background: rgba(255, 255, 255, 0.14);\n  border: 1px solid rgba(255, 255, 255, 0.28);\n  backdrop-filter: blur(12px);\n}`,
    related: ['filter', 'box-shadow'],
  },
  {
    id: 'filter',
    title: 'CSS filter (blur, brightness, sepia, hue-rotate)',
    category: 'Visual',
    keywords: ['css filter', 'filter blur', 'hue-rotate', 'grayscale', 'sepia'],
    desc: 'Aplica filtros gráficos em tempo real sobre imagens, textos ou seções inteiras.',
    demoHtml: `<div class="fj-row">
  <label>Blur <input id="fl-b" type="range" min="0" max="10" value="0" /></label>
  <label>Hue <input id="fl-h" type="range" min="0" max="360" value="0" /></label>
  <label>Saturação <input id="fl-s" type="range" min="0" max="250" value="100" /></label>
</div>
<div id="fl-t" style="padding:26px;border-radius:12px;background:linear-gradient(135deg,#f43f5e,#f59e0b,#10b981,#3b82f6);font-weight:800;text-align:center;font-size:20px;">Filtros CSS em tempo real!</div>`,
    code: `img:hover {\n  filter: contrast(1.1) saturate(1.3) brightness(1.05);\n}`,
    js: `(function(){var t=document.getElementById('fl-t');['fl-b','fl-h','fl-s'].forEach(function(id){document.getElementById(id).oninput=function(){t.style.filter='blur('+document.getElementById('fl-b').value+'px) hue-rotate('+document.getElementById('fl-h').value+'deg) saturate('+document.getElementById('fl-s').value+'%)';};});})();`,
    related: ['backdrop-filter', 'mix-blend-mode'],
  },
  {
    id: 'clip-path',
    title: 'CSS clip-path (Formas Geométricas)',
    category: 'Visual',
    keywords: ['clip-path', 'poligono css', 'recortar forma css', 'polygon'],
    desc: 'Recorta qualquer elemento em triângulos, hexágonos, estrelas, círculos ou formas personalizadas.',
    demoHtml: `<div class="fj-row">
  <button class="fj-btn" data-cp="polygon(50% 0%, 100% 100%, 0% 100%)">Triângulo</button>
  <button class="fj-btn" data-cp="polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%)">Hexágono</button>
  <button class="fj-btn" data-cp="circle(45% at 50% 50%)">Círculo</button>
  <button class="fj-btn" data-cp="inset(8% 12% round 24px)">Pílula</button>
</div>
<div id="cp-sh" style="width:180px;height:150px;margin:0 auto;background:linear-gradient(135deg,#06b6d4,#6366f1);transition:clip-path .35s;clip-path:polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%);"></div>`,
    code: `.hexagono {\n  clip-path: polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%);\n}`,
    js: `(function(){var s=document.getElementById('cp-sh');document.querySelectorAll('[data-cp]').forEach(function(b){b.onclick=function(){s.style.clipPath=b.dataset.cp;};});})();`,
    related: ['mask-image', 'border-radius'],
  },
  {
    id: 'mix-blend-mode',
    title: 'CSS mix-blend-mode',
    category: 'Visual',
    keywords: ['mix-blend-mode', 'blend mode', 'mesclagem css'],
    desc: 'Mescla cores de camadas sobrepostas como no Photoshop (multiply, screen, difference, overlay).',
    demoHtml: `<div style="position:relative;height:110px;border-radius:12px;background:linear-gradient(90deg,#f8fafc 50%,#020617 50%);display:grid;place-items:center;">
  <span style="font-size:32px;font-weight:900;color:#fff;mix-blend-mode:difference;letter-spacing:.05em;">DIFFERENCE</span>
</div>`,
    code: `.titulo-invertido {\n  color: white;\n  mix-blend-mode: difference;\n}`,
    related: ['filter', 'isolation'],
  },
  {
    id: 'box-shadow',
    title: 'CSS box-shadow & Drop Shadow',
    category: 'Visual',
    keywords: ['box-shadow', 'sombra css', 'drop-shadow', 'elevacao'],
    desc: 'Cria profundidade, relevo, glow neon e sombras internas (`inset`) em qualquer caixa.',
    demoHtml: `<div class="fj-grid2">
  <div class="fj-chip" style="padding:22px;box-shadow:0 16px 32px rgba(0,0,0,.6);">Suave</div>
  <div class="fj-chip" style="padding:22px;box-shadow:0 0 22px rgba(56,189,248,.65);border-color:#38bdf8;">Glow Neon</div>
  <div class="fj-chip" style="padding:22px;box-shadow:6px 6px 0 #f59e0b;border-color:#f59e0b;">Brutalista</div>
</div>`,
    code: `box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);\nbox-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.4);`,
    related: ['text-shadow', 'filter'],
  },
  {
    id: 'border-radius',
    title: 'CSS border-radius (Formas Orgânicas)',
    category: 'Visual',
    keywords: ['border-radius', 'arredondar css', 'blob css', 'borda arredondada'],
    desc: 'Arredonda cantos ou cria formatos orgânicos (blobs) com 8 valores separados por barra.',
    demoHtml: `<div style="width:150px;height:150px;margin:0 auto;background:linear-gradient(135deg,#ec4899,#8b5cf6);border-radius:63% 37% 54% 46% / 55% 48% 52% 45%;display:grid;place-items:center;font-weight:700;">Blob!</div>`,
    code: `.blob {\n  border-radius: 63% 37% 54% 46% / 55% 48% 52% 45%;\n}`,
    related: ['clip-path', 'box-shadow'],
  },
  {
    id: 'object-fit',
    title: 'CSS object-fit (cover, contain, fill)',
    category: 'Visual',
    keywords: ['object-fit', 'object-position', 'imagem responsiva css'],
    desc: 'Impede que fotos e vídeos fiquem esticados ou distorcidos dentro de caixas fixas.',
    demoHtml: `<div class="fj-grid2">
  <div class="fj-chip"><code>cover</code><small style="display:block;color:#94a3b8;font-weight:400;">Preenche sem distorcer (pode cortar bordas)</small></div>
  <div class="fj-chip"><code>contain</code><small style="display:block;color:#94a3b8;font-weight:400;">Mostra inteira sem cortar (pode sobrar espaço)</small></div>
</div>`,
    code: `img, video {\n  width: 100%;\n  height: 240px;\n  object-fit: cover;\n  object-position: center;\n}`,
    related: ['aspect-ratio'],
  },
  {
    id: 'clamp',
    title: 'CSS clamp() — Tipografia Fluida',
    category: 'Tipografia',
    keywords: ['clamp(', 'css clamp', 'tipografia fluida', 'fonte responsiva'],
    desc: 'Define tamanho mínimo, ideal e máximo em uma única linha — adeus fontes minúsculas ou gigantes!',
    demoHtml: `<div style="font-size:clamp(20px,5vw,46px);font-weight:800;text-align:center;line-height:1.15;">Título fluido automático!</div>`,
    code: `h1 {\n  font-size: clamp(1.5rem, 4vw, 3.2rem);\n}`,
    related: ['Media Queries', 'calc()'],
  },
  {
    id: 'gradient-text',
    title: 'CSS Texto com Gradiente',
    category: 'Tipografia',
    keywords: ['texto gradiente css', 'background-clip text', 'letra degrade'],
    desc: 'Preenche o interior das letras com um degradê vibrante usando `background-clip: text`.',
    demoHtml: `<div style="font-size:clamp(28px,6vw,50px);font-weight:900;text-align:center;background:linear-gradient(90deg,#38bdf8,#a855f7,#ec4899);-webkit-background-clip:text;background-clip:text;color:transparent;">HTML + CSS + JS</div>`,
    code: `.grad-text {\n  background: linear-gradient(90deg, #38bdf8, #a855f7, #ec4899);\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent;\n}`,
    related: ['Gradientes', 'text-stroke'],
  },
  {
    id: 'line-clamp',
    title: 'CSS line-clamp & Reticências',
    category: 'Tipografia',
    keywords: ['line-clamp', 'text-overflow', 'ellipsis', 'cortar texto css'],
    desc: 'Limita o texto a N linhas e adiciona “…” automaticamente no final.',
    demoHtml: `<p style="margin:0;max-width:340px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:#cbd5e1;">Este parágrafo é propositalmente longo para demonstrar como line-clamp corta exatamente na segunda linha com reticências elegantes sem precisar fatiar string em JavaScript.</p>`,
    code: `.resumo {\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}`,
    related: ['overflow', 'white-space'],
  },
  {
    id: 'writing-mode',
    title: 'CSS writing-mode (Texto Vertical)',
    category: 'Tipografia',
    keywords: ['writing-mode', 'texto vertical css', 'vertical-rl'],
    desc: 'Permite escrever etiquetas, selos ou colunas na vertical.',
    demoHtml: `<div style="writing-mode:vertical-rl;text-orientation:mixed;padding:14px 8px;border:1px solid #38bdf8;border-radius:10px;color:#7dd3fc;font-weight:700;margin:0 auto;height:130px;">VERTICAL 2025</div>`,
    code: `.etiqueta {\n  writing-mode: vertical-rl;\n  text-orientation: mixed;\n}`,
    related: ['transform', 'Tipografia'],
  },
  {
    id: 'transform',
    title: 'CSS Transform 2D & 3D',
    category: 'Animações',
    keywords: ['css transform', 'translate', 'rotate', 'scale', 'skew', 'perspective 3d'],
    desc: 'Move, gira, redimensiona e inclina elementos com aceleração de GPU (60fps).',
    demoHtml: `<div class="fj-row">
  <label>Rotate <input id="tf-r" type="range" min="-180" max="180" value="12" /></label>
  <label>Scale <input id="tf-s" type="range" min="50" max="150" value="100" /></label>
  <label>Skew <input id="tf-k" type="range" min="-35" max="35" value="0" /></label>
</div>
<div id="tf-box" style="width:140px;height:80px;margin:20px auto;background:linear-gradient(135deg,#38bdf8,#6366f1);border-radius:12px;display:grid;place-items:center;font-weight:700;transform:rotate(12deg);">3D/2D</div>`,
    code: `.card {\n  transform: perspective(600px) rotateY(15deg) scale(1.03);\n  transition: transform 0.25s ease;\n}`,
    js: `(function(){var b=document.getElementById('tf-box');['tf-r','tf-s','tf-k'].forEach(function(id){document.getElementById(id).oninput=function(){b.style.transform='rotate('+document.getElementById('tf-r').value+'deg) scale('+(document.getElementById('tf-s').value/100)+') skewX('+document.getElementById('tf-k').value+'deg)';};});})();`,
    related: ['transition', '@keyframes'],
  },
  {
    id: 'keyframes',
    title: 'CSS @keyframes & Animation',
    category: 'Animações',
    keywords: ['keyframes', '@keyframes', 'animation css', 'animacao css'],
    desc: 'Cria animações contínuas ou em múltiplas etapas com controle de duração, delay, direção e loop.',
    demoHtml: `<div class="kf-orb"></div>`,
    code: `@keyframes pulsar {\n  0%, 100% { transform: scale(1); opacity: 1; }\n  50% { transform: scale(1.25); opacity: 0.7; }\n}\n.bola { animation: pulsar 1.6s ease-in-out infinite; }`,
    extraCss: `.kf-orb{width:76px;height:76px;margin:16px auto;border-radius:50%;background:radial-gradient(circle at 30% 30%,#7dd3fc,#4f46e5);animation:fjPulseOrb 1.8s ease-in-out infinite;}@keyframes fjPulseOrb{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(56,189,248,.6);}50%{transform:scale(1.18);box-shadow:0 0 0 18px rgba(56,189,248,0);}}`,
    related: ['transition', 'prefers-reduced-motion'],
  },
  {
    id: 'transition',
    title: 'CSS transition (Suavização)',
    category: 'Animações',
    keywords: ['css transition', 'transition', 'cubic-bezier', 'transicao css'],
    desc: 'Suaviza mudanças de cor, tamanho ou posição ao passar o mouse (`:hover`) ou focar (`:focus`).',
    demoHtml: `<button type="button" class="tr-btn">Passe o mouse aqui</button>`,
    code: `.btn {\n  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s;\n}\n.btn:hover {\n  transform: translateY(-4px) scale(1.04);\n}`,
    extraCss: `.tr-btn{width:fit-content;margin:12px auto;padding:14px 24px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;transition:transform .28s cubic-bezier(.34,1.56,.64,1),background .2s,box-shadow .2s;}.tr-btn:hover{transform:translateY(-5px) scale(1.06);background:#ec4899;box-shadow:0 12px 28px rgba(236,72,153,.4);}`,
    related: ['transform', '@keyframes'],
  },
  {
    id: 'has-selector',
    title: 'CSS Seletor :has() (Seletor de Pai!)',
    category: 'Seletores',
    keywords: [':has()', 'seletor has', 'seletor de pai css'],
    desc: 'Permite estilizar um elemento PAI dependendo do estado dos filhos — ex.: destacar um card quando o checkbox é marcado!',
    demoHtml: `<label class="has-card"><input type="checkbox" /> <span>Marque para mudar a borda do card inteiro (CSS puro!)</span></label>`,
    code: `.card:has(input:checked) {\n  border-color: #22c55e;\n  background: rgba(34, 197, 94, 0.14);\n}`,
    extraCss: `.has-card{display:flex;gap:10px;align-items:center;padding:14px;border:2px solid #334155;border-radius:12px;cursor:pointer;transition:all .2s;}.has-card:has(input:checked){border-color:#22c55e;background:rgba(34,197,94,.16);}`,
    related: [':is() / :where()', ':not()'],
  },
  {
    id: 'pseudo-elements',
    title: 'CSS Pseudo-elementos (::before, ::after, ::selection)',
    category: 'Seletores',
    keywords: ['::before', '::after', '::selection', 'pseudo-elementos', 'pseudo elemento'],
    desc: 'Insere detalhes decorativos e estiliza seleção de texto sem poluir o HTML.',
    demoHtml: `<p class="pe-txt">Selecione este texto com o mouse para ver ::selection personalizado!</p>`,
    code: `.badge::before { content: "★ "; color: gold; }\n::selection { background: #2563eb; color: white; }`,
    extraCss: `.pe-txt{padding:12px;border-radius:10px;background:#0f172a;font-weight:600;}.pe-txt::before{content:"★ ";color:#f59e0b;}.pe-txt::selection{background:#ec4899;color:#fff;}`,
    related: [':has()', 'Especificidade'],
  },
  {
    id: 'nth-child',
    title: 'CSS :nth-child() & Padrões Zebrados',
    category: 'Seletores',
    keywords: ['nth-child', ':nth-child', 'zebrado css', 'odd even css'],
    desc: 'Seleciona itens pares, ímpares, a cada N elementos ou faixas específicas.',
    demoHtml: `<ul class="nth-list"><li>Item 1</li><li>Item 2</li><li>Item 3</li><li>Item 4</li><li>Item 5</li><li>Item 6</li></ul>`,
    code: `li:nth-child(odd) { background: rgba(255,255,255,0.05); }\nli:nth-child(3n) { color: #38bdf8; }`,
    extraCss: `.nth-list{list-style:none;padding:0;margin:0;display:grid;gap:4px;}.nth-list li{padding:8px 12px;border-radius:8px;background:#0f172a;}.nth-list li:nth-child(even){background:#1e293b;}.nth-list li:nth-child(3n){color:#38bdf8;font-weight:700;}`,
    related: [':not()', ':has()'],
  },
  {
    id: 'accent-color',
    title: 'CSS accent-color (Formulários Coloridos)',
    category: 'Seletores',
    keywords: ['accent-color', 'cor checkbox css', 'colorir range css'],
    desc: 'Muda a cor de checkboxes, radios, range e progress em uma única linha CSS.',
    demoHtml: `<div class="fj-row" style="accent-color:#ec4899;">
  <label><input type="checkbox" checked /> Checkbox</label>
  <label><input type="radio" checked name="ac" /> Radio</label>
  <input type="range" value="70" />
  <progress value="70" max="100"></progress>
</div>`,
    code: `:root {\n  accent-color: #ec4899;\n}`,
    related: ['Formulários HTML5', 'CSS Variáveis'],
  },
  {
    id: 'supports-layer',
    title: 'CSS @layer & @supports',
    category: 'Arquitetura',
    keywords: ['@layer', '@supports', 'especificidade css', 'arquitetura css', 'cascade'],
    desc: 'Organiza a cascata em camadas previsíveis (`@layer`) e ativa recursos modernos com segurança (`@supports`).',
    demoHtml: `<div class="fj-out">@layer reset, base, components, utilities;\n@supports (backdrop-filter: blur(8px)) { .vidro { backdrop-filter: blur(8px); } }</div>`,
    code: `@layer reset, base, components, utilities;\n\n@layer base {\n  button { font-family: inherit; }\n}\n@supports (selector(:has(*))) {\n  /* estilo só quando :has() existir */\n}`,
    related: ['Especificidade', 'CSS Variáveis'],
  },
  {
    id: 'calc-min-max',
    title: 'CSS calc(), min(), max()',
    category: 'Arquitetura',
    keywords: ['calc(', 'css calc', 'css min(', 'css max('],
    desc: 'Faz matemática real misturando unidades (`100% - 32px`, `min(920px, 100%)`) direto no CSS.',
    demoHtml: `<div style="width:min(100%,420px);margin:0 auto;padding:14px;border-radius:10px;background:#1e293b;text-align:center;">Largura: <code>min(100%, 420px)</code></div>`,
    code: `.container { width: min(100% - 2rem, 1120px); margin-inline: auto; }\n.altura { height: calc(100dvh - 64px); }`,
    related: ['clamp()', 'CSS Variáveis'],
  },
  {
    id: 'prefers-reduced-motion',
    title: 'CSS prefers-reduced-motion (Acessibilidade)',
    category: 'Arquitetura',
    keywords: ['prefers-reduced-motion', 'reduzir movimento', 'acessibilidade css'],
    desc: 'Respeita usuários sensíveis a animações intensas desativando movimentos automaticamente.',
    demoHtml: `<div class="fj-out">Boas práticas: envolva animações intensas em @media (prefers-reduced-motion: reduce) para reduzir ou desligar movimentos.</div>`,
    code: `@media (prefers-reduced-motion: reduce) {\n  *, *::before, *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}`,
    related: ['Media Queries', '@keyframes'],
  },
  {
    id: 'mask-image',
    title: 'CSS mask-image (Fade & Recorte)',
    category: 'Visual',
    keywords: ['mask-image', 'mascara css', 'fade borda css'],
    desc: 'Aplica uma máscara alfa em gradiente ou SVG para esmaecer suavemente bordas de listas e imagens.',
    demoHtml: `<div style="padding:20px;border-radius:12px;background:linear-gradient(90deg,#38bdf8,#8b5cf6,#ec4899);mask-image:linear-gradient(to right,transparent,black 20%,black 80%,transparent);-webkit-mask-image:linear-gradient(to right,transparent,black 20%,black 80%,transparent);font-weight:700;text-align:center;">Fade suave nas duas pontas com mask-image!</div>`,
    code: `.fade-bordas {\n  mask-image: linear-gradient(to right, transparent, black 15%, black 85%, transparent);\n}`,
    related: ['clip-path', 'Gradientes'],
  },
  {
    id: 'specificity',
    title: 'CSS Especificidade (Quem Vence?)',
    category: 'Arquitetura',
    keywords: ['especificidade', 'specificity', 'important', '!important', 'cascata css'],
    desc: 'Entenda a pontuação exata que decide qual regra CSS ganha: inline > #id > .classe/:hover > tag.',
    demoHtml: `<div class="fj-grid2">
  <div class="fj-chip"><code>tag</code><small style="display:block;color:#94a3b8;">(0,0,1)</small></div>
  <div class="fj-chip"><code>.classe</code><small style="display:block;color:#94a3b8;">(0,1,0)</small></div>
  <div class="fj-chip"><code>#id</code><small style="display:block;color:#94a3b8;">(1,0,0)</small></div>
  <div class="fj-chip"><code>style=""</code><small style="display:block;color:#94a3b8;">Inline (vence)</small></div>
</div>`,
    code: `/* Menor para maior especificidade: */\np { color: gray; }              /* (0,0,1) */\n.texto { color: blue; }         /* (0,1,0) */\n#titulo { color: gold; }        /* (1,0,0) */\n/* Evite !important — prefira @layer */`,
    related: ['@layer', ':is() / :where()'],
  },
  {
    id: 'display',
    title: 'CSS display (block, inline, inline-block, none)',
    category: 'Layout',
    keywords: ['css display', 'inline-block', 'display block', 'display inline', 'display none'],
    desc: 'Controla se o elemento ocupa a linha inteira (`block`), flui no texto (`inline`), aceita largura na linha (`inline-block`) ou desaparece (`none`).',
    demoHtml: `<div class="fj-grid2"><div class="fj-chip"><code>block</code><small style="display:block;color:#94a3b8;font-weight:400;">Linha inteira, aceita width/height</small></div><div class="fj-chip"><code>inline</code><small style="display:block;color:#94a3b8;font-weight:400;">Dentro do texto, ignora width/height</small></div><div class="fj-chip"><code>inline-block</code><small style="display:block;color:#94a3b8;font-weight:400;">Na linha + aceita width/height</small></div><div class="fj-chip"><code>none</code><small style="display:block;color:#94a3b8;font-weight:400;">Remove do layout visual</small></div></div>`,
    code: `.bloco { display: block; }\n.em-linha { display: inline; }\n.selo { display: inline-block; padding: 4px 10px; }\n.oculto { display: none; }`,
    related: ['Flexbox', 'CSS Grid'],
  },
  {
    id: 'css-units',
    title: 'CSS Unidades (px, rem, em, %, vw, vh, dvh, ch)',
    category: 'Arquitetura',
    keywords: ['unidades css', 'rem vs em', 'px rem em', 'dvh', 'vw vh', 'ch unit'],
    desc: 'Use `rem` para fontes/espaços acessíveis, `ch` para largura ideal de leitura (65ch), `dvh` para altura mobile real e `px` para bordas finas.',
    demoHtml: `<div class="fj-out">1rem = tamanho da fonte do &lt;html&gt; (padrão 16px)\n1em = tamanho da fonte do elemento pai\n100dvh = altura real da tela no celular (ignora barra do navegador)\n65ch = largura ideal para parágrafos confortáveis</div>`,
    code: `.texto { max-width: 65ch; font-size: 1rem; }\n.hero { min-height: 100dvh; }\n.borda { border: 1px solid #334155; }`,
    related: ['clamp()', 'calc()'],
  },
  {
    id: 'cursor',
    title: 'CSS cursor (pointer, grab, crosshair, not-allowed)',
    category: 'Visual',
    keywords: ['css cursor', 'cursor pointer', 'cursor grab', 'cursor crosshair'],
    desc: 'Muda o ponteiro do mouse para dar feedback claro de interação.',
    demoHtml: `<div class="fj-row">
  <div class="fj-chip" style="cursor:pointer;">pointer</div>
  <div class="fj-chip" style="cursor:grab;">grab</div>
  <div class="fj-chip" style="cursor:crosshair;">crosshair</div>
  <div class="fj-chip" style="cursor:not-allowed;">not-allowed</div>
  <div class="fj-chip" style="cursor:zoom-in;">zoom-in</div>
</div>`,
    code: `button { cursor: pointer; }\nbutton:disabled { cursor: not-allowed; }\n.arrastar { cursor: grab; }\n.arrastar:active { cursor: grabbing; }`,
    related: ['pointer-events', 'user-select'],
  },
  {
    id: 'pointer-events',
    title: 'CSS pointer-events & user-select',
    category: 'Seletores',
    keywords: ['pointer-events', 'user-select', 'impedir clique css', 'impedir selecao'],
    desc: '`pointer-events: none` deixa o clique atravessar uma camada; `user-select: none` evita seleção acidental em botões.',
    demoHtml: `<div class="fj-row"><button class="fj-btn" style="user-select:none;">Botão (user-select: none)</button><span style="pointer-events:none;opacity:.65;padding:8px 12px;border:1px dashed #64748b;border-radius:8px;">Não clicável (pointer-events: none)</span></div>`,
    code: `.overlay-fx { pointer-events: none; }\n.btn { user-select: none; }`,
    related: ['cursor', 'z-index'],
  },
  {
    id: 'text-stroke',
    title: 'CSS Contorno de Texto (-webkit-text-stroke)',
    category: 'Tipografia',
    keywords: ['text-stroke', 'contorno texto css', 'texto vazado css'],
    desc: 'Cria letras vazadas ou com contorno estilo pôster, logo e banner neon.',
    demoHtml: `<div style="font-size:clamp(34px,7vw,56px);font-weight:900;text-align:center;color:transparent;-webkit-text-stroke:2px #38bdf8;letter-spacing:.04em;">OUTLINE</div>`,
    code: `.vazado {\n  color: transparent;\n  -webkit-text-stroke: 2px #38bdf8;\n}`,
    related: ['Texto com Gradiente', 'text-shadow'],
  },
  {
    id: 'outline',
    title: 'CSS outline & :focus-visible (Foco Acessível)',
    category: 'Seletores',
    keywords: ['css outline', 'focus-visible', 'foco teclado css'],
    desc: 'Destaca elementos apenas na navegação por teclado sem empurrar o layout (diferente de `border`).',
    demoHtml: `<div class="fj-row"><button class="fj-btn ov-fv">Aperte Tab para testar!</button><button class="fj-btn ov-fv">Outro botão</button></div>`,
    code: `button:focus-visible {\n  outline: 2px solid #38bdf8;\n  outline-offset: 3px;\n}`,
    extraCss: `.ov-fv:focus-visible{outline:2px solid #38bdf8;outline-offset:3px;}`,
    related: ['Box Model', 'ARIA & Acessibilidade'],
  },
  {
    id: 'css-reset',
    title: 'CSS Reset Moderno (Base Limpa)',
    category: 'Arquitetura',
    keywords: ['css reset', 'normalize css', 'reset moderno', 'box-sizing reset'],
    desc: 'Zera inconsistências padrão dos navegadores em poucas linhas modernas.',
    demoHtml: `<div class="fj-out">Um reset moderno garante border-box, imagens responsivas, fontes herdadas em botões e margens zeradas.</div>`,
    code: `*, *::before, *::after { box-sizing: border-box; }\n* { margin: 0; }\nimg, picture, video, canvas, svg { display: block; max-width: 100%; }\ninput, button, textarea, select { font: inherit; }`,
    related: ['Box Model', '@layer'],
  },
  {
    id: 'scroll-behavior',
    title: 'CSS scroll-behavior & scrollbar-color',
    category: 'Layout',
    keywords: ['scroll-behavior', 'scrollbar-color', 'barra de rolagem css', 'rolagem suave css'],
    desc: 'Suaviza links âncora (`#secao`) e estiliza barras de rolagem nativamente.',
    demoHtml: `<div style="height:100px;overflow:auto;scrollbar-color:#38bdf8 #0f172a;scrollbar-width:thin;padding:10px;border:1px solid #334155;border-radius:10px;"><p style="margin:0 0 80px;">Barra fina personalizada com <code>scrollbar-color</code> e <code>scrollbar-width</code>!</p><p style="margin:0;">Final da rolagem.</p></div>`,
    code: `html {\n  scroll-behavior: smooth;\n  scrollbar-color: #38bdf8 #0f172a;\n  scrollbar-width: thin;\n}`,
    related: ['scroll-snap', 'overflow'],
  },
  {
    id: 'table-css',
    title: 'CSS Estilização de Tabelas',
    category: 'Visual',
    keywords: ['estilizar tabela css', 'border-collapse', 'tabela css moderna'],
    desc: 'Usa `border-collapse: collapse`, cabeçalho fixo e hover em linhas para tabelas legíveis.',
    demoHtml: `<table style="width:100%;border-collapse:collapse;font-size:14px;"><thead><tr style="background:#1e293b;text-align:left;"><th style="padding:10px;">Recurso</th><th style="padding:10px;">Suporte</th></tr></thead><tbody><tr style="border-top:1px solid #1e293b;"><td style="padding:10px;">Flexbox &amp; Grid</td><td style="padding:10px;color:#34d399;">Todos</td></tr><tr style="border-top:1px solid #1e293b;"><td style="padding:10px;">:has() &amp; @layer</td><td style="padding:10px;color:#34d399;">Moderno</td></tr></tbody></table>`,
    code: `table { width: 100%; border-collapse: collapse; }\nth, td { padding: 10px 12px; border-bottom: 1px solid #1e293b; }\ntr:hover { background: rgba(56, 189, 248, 0.08); }`,
    related: ['HTML <table>', ':nth-child()'],
  },
];

// =========================================================================
// 2. BIBLIOTECA COMPLETA DE JAVASCRIPT (ES6+, DOM & WEB APIS — 100% OFFLINE)
// =========================================================================
export const JS_TOPIC_SPECS = [
  {
    id: 'variaveis',
    title: 'JS Variáveis (let, const, var)',
    category: 'Fundamentos',
    keywords: ['let const var', 'variaveis js', 'variaveis javascript', 'const vs let'],
    desc: 'Prefira `const` por padrão, `let` quando o valor mudar e evite `var` (escopo de função e hoisting antigo).',
    demoHtml: `<div class="fj-out">const PI = 3.14159 (não pode reatribuir)\nlet pontos = 0; pontos += 10; // ok!\n// var vaza fora do bloco if { var x = 1; }</div>`,
    code: `const nome = 'Ana';       // referência fixa\nlet contador = 0;         // pode mudar\ncontador += 1;\n\nconst user = { nome };    // objeto const ainda pode mudar propriedades\nuser.nome = 'Bia';`,
    related: ['Escopo & Hoisting', 'Tipos de Dados'],
  },
  {
    id: 'tipos-dados',
    title: 'JS Tipos de Dados & typeof',
    category: 'Fundamentos',
    keywords: ['tipos de dados js', 'typeof', 'primitive types javascript'],
    desc: 'Os 7 tipos primitivos (string, number, boolean, undefined, null, symbol, bigint) mais object.',
    demoHtml: `<div class="fj-row"><input id="td-in" class="fj-input" value="42" placeholder="Digite algo" /><button id="td-go" class="fj-btn fj-btn-primary">Analisar</button></div><div id="td-out" class="fj-out">Clique em Analisar para inspecionar exemplos reais de typeof.</div>`,
    code: `typeof "oi"         // "string"\ntypeof 42           // "number"\ntypeof true         // "boolean"\ntypeof undefined    // "undefined"\ntypeof null         // "object" (bug histórico do JS!)\ntypeof 10n          // "bigint"\ntypeof Symbol()     // "symbol"\nArray.isArray([])   // true`,
    js: `(function(){document.getElementById('td-go').onclick=function(){var v=document.getElementById('td-in').value;var parsed=v==='true'?true:v==='false'?false:v==='null'?null:v!==''&&!isNaN(Number(v))?Number(v):v;document.getElementById('td-out').textContent='Valor: '+String(parsed)+' | typeof: '+typeof parsed+' | Array.isArray: '+Array.isArray(parsed)+' | isNaN: '+Number.isNaN(parsed);};})();`,
    related: ['Variáveis', 'BigInt & Symbol'],
  },
  {
    id: 'array-methods',
    title: 'JS Arrays (map, filter, reduce, find, sort)',
    category: 'Estruturas',
    keywords: ['array methods', 'map filter reduce', 'metodos de array', 'js map', 'js filter', 'js reduce'],
    desc: 'Transforma, filtra e resume listas de forma declarativa sem mutar o array original.',
    demoHtml: `<div class="fj-row">
  <button class="fj-btn" data-arop="map">map (×2)</button>
  <button class="fj-btn" data-arop="filter">filter (pares)</button>
  <button class="fj-btn" data-arop="reduce">reduce (soma)</button>
  <button class="fj-btn" data-arop="find">find (&gt; 4)</button>
</div>
<div id="am-out" class="fj-out">Base: [1, 2, 3, 4, 5, 6]</div>`,
    code: `const nums = [1, 2, 3, 4, 5, 6];\nconst dobrados = nums.map(n => n * 2);\nconst pares = nums.filter(n => n % 2 === 0);\nconst soma = nums.reduce((acc, n) => acc + n, 0);\nconst primeiroMaior = nums.find(n => n > 4);`,
    js: `(function(){var nums=[1,2,3,4,5,6],o=document.getElementById('am-out');document.querySelectorAll('[data-arop]').forEach(function(b){b.onclick=function(){var op=b.dataset.arop;var r=op==='map'?nums.map(function(n){return n*2;}):op==='filter'?nums.filter(function(n){return n%2===0;}):op==='reduce'?nums.reduce(function(a,n){return a+n;},0):nums.find(function(n){return n>4;});o.textContent=op+' => '+JSON.stringify(r);};});})();`,
    related: ['Destructuring', 'Spread & Rest', 'Map & Set'],
  },
  {
    id: 'promises',
    title: 'JS Promises (.then, .catch, Promise.all)',
    category: 'Assíncrono',
    keywords: ['promise', 'promises', 'promise.all', 'javascript promise'],
    desc: 'Representa uma operação futura que pode resolver (`resolve`) ou falhar (`reject`).',
    demoHtml: `<div class="fj-row"><button id="pr-ok" class="fj-btn fj-btn-primary">Simular Resolve</button><button id="pr-er" class="fj-btn">Simular Reject</button><button id="pr-all" class="fj-btn">Promise.all</button></div><div id="pr-out" class="fj-out">Clique para disparar uma Promise real!</div>`,
    code: `const esperar = (ms, ok = true) => new Promise((resolve, reject) => {\n  setTimeout(() => ok ? resolve('Pronto!') : reject(new Error('Falhou')), ms);\n});\nesperar(500).then(console.log).catch(console.error);`,
    js: `(function(){var o=document.getElementById('pr-out');function wait(ms,val,ok){return new Promise(function(res,rej){setTimeout(function(){ok?res(val):rej(new Error('Operação recusada'));},ms);});}document.getElementById('pr-ok').onclick=function(){o.textContent='Pendente...';wait(450,'Resolvido com sucesso!',true).then(function(r){o.textContent='✅ '+r;});};document.getElementById('pr-er').onclick=function(){o.textContent='Pendente...';wait(450,'',false).catch(function(e){o.textContent='❌ '+e.message;});};document.getElementById('pr-all').onclick=function(){o.textContent='Rodando 3 promises...';Promise.all([wait(250,'A',true),wait(450,'B',true),wait(350,'C',true)]).then(function(r){o.textContent='✅ Promise.all => '+JSON.stringify(r);});};})();`,
    related: ['async/await', 'Event Loop', 'Fetch API'],
  },
  {
    id: 'async-await',
    title: 'JS async / await',
    category: 'Assíncrono',
    keywords: ['async await', 'async/await', 'função assincrona', 'funcao assincrona'],
    desc: 'Deixa código assíncrono com cara de código síncrono limpo usando `try / catch`.',
    demoHtml: `<div class="fj-row"><button id="aa-go" class="fj-btn fj-btn-primary">Executar async/await</button></div><div id="aa-out" class="fj-out">Aguardando…</div>`,
    code: `async function carregar() {\n  try {\n    const res = await fetch('/api/dados');\n    if (!res.ok) throw new Error('HTTP ' + res.status);\n    return await res.json();\n  } catch (erro) {\n    console.error('Erro:', erro.message);\n  }\n}`,
    js: `(function(){document.getElementById('aa-go').onclick=async function(){var o=document.getElementById('aa-out');o.textContent='1/3 Iniciando...';await new Promise(function(r){setTimeout(r,350);});o.textContent='2/3 Buscando dados locais...';await new Promise(function(r){setTimeout(r,350);});o.textContent='3/3 Concluído com async/await!';};})();`,
    related: ['Promises', 'Fetch API', 'try/catch'],
  },
  {
    id: 'fetch-api',
    title: 'JS Fetch API (Requisições HTTP)',
    category: 'Assíncrono',
    keywords: ['fetch api', 'fetch(', 'requisicao http js', 'get post fetch'],
    desc: 'Faz chamadas GET, POST, PUT e DELETE modernas no navegador (suporta AbortController e JSON).',
    demoHtml: `<div class="fj-out">Offline demo: este exemplo mostra a estrutura real de GET e POST com tratamento de erro e timeout via AbortSignal.timeout().</div>`,
    code: `// GET\nconst res = await fetch('https://api.exemplo.com/itens');\nconst dados = await res.json();\n\n// POST JSON com timeout\nawait fetch('https://api.exemplo.com/itens', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ nome: 'Forja' }),\n  signal: AbortSignal.timeout(5000),\n});`,
    related: ['async/await', 'AbortController', 'JSON'],
  },
  {
    id: 'closures',
    title: 'JS Closures & Arrow Functions',
    category: 'Fundamentos',
    keywords: ['closure', 'closures', 'arrow function', 'callback js'],
    desc: 'Uma closure “lembra” o escopo onde foi criada — perfeita para contadores privados e fábricas de funções.',
    demoHtml: `<div class="fj-row"><button id="cl-a" class="fj-btn fj-btn-primary">Contador A (+1)</button><button id="cl-b" class="fj-btn">Contador B (+1)</button></div><div id="cl-out" class="fj-out">A: 0 | B: 0 (cada um tem memória privada!)</div>`,
    code: `function criarContador() {\n  let n = 0; // variável privada!\n  return () => ++n;\n}\nconst a = criarContador();\nconst b = criarContador();`,
    js: `(function(){function mk(){var n=0;return function(){return ++n;};}var a=mk(),b=mk(),va=0,vb=0,o=document.getElementById('cl-out');document.getElementById('cl-a').onclick=function(){va=a();o.textContent='A: '+va+' | B: '+vb;};document.getElementById('cl-b').onclick=function(){vb=b();o.textContent='A: '+va+' | B: '+vb;};})();`,
    related: ['Escopo & Hoisting', 'Funções'],
  },
  {
    id: 'destructuring',
    title: 'JS Destructuring, Spread & Rest',
    category: 'Fundamentos',
    keywords: ['destructuring', 'desestruturacao', 'spread operator', 'rest parameter'],
    desc: 'Extrai valores de arrays/objetos de forma curta e clona/mescla estruturas sem mutar as originais.',
    demoHtml: `<div class="fj-out">const { nome, ...resto } = { nome: 'Lucas', idade: 25, role: 'dev' };\n// nome => "Lucas" | resto => { idade: 25, role: "dev" }</div>`,
    code: `// Objetos\nconst { nome, idade = 18 } = usuario;\nconst copia = { ...usuario, ativo: true };\n\n// Arrays\nconst [primeiro, ...demais] = [10, 20, 30];`,
    related: ['Optional Chaining', 'Array Methods'],
  },
  {
    id: 'optional-chaining',
    title: 'JS Optional Chaining (?.) & Nullish (??)',
    category: 'Fundamentos',
    keywords: ['optional chaining', 'nullish coalescing', '?.', '??'],
    desc: 'Evita erros “Cannot read properties of undefined” e define valor padrão apenas para `null` ou `undefined`.',
    demoHtml: `<div class="fj-out">0 || 10  => 10 (errado se 0 for válido!)\n0 ?? 10  => 0  (correto!)\nuser?.endereco?.cidade ?? 'Não informado'</div>`,
    code: `const cidade = usuario?.endereco?.cidade ?? 'Não informado';\nconst resultado = obj.metodoOpcional?.();\nconst pontos = placar ?? 0;`,
    related: ['Destructuring', 'try/catch'],
  },
  {
    id: 'regex',
    title: 'JS Testador de Expressões Regulares (RegExp)',
    category: 'Estruturas',
    keywords: ['regex', 'regexp', 'expressao regular', 'testador regex'],
    desc: 'Busca, valida e substitui padrões de texto como e-mail, CEP, números ou tags HTML.',
    demoHtml: `<div class="fj-grid2">
  <input id="rx-pat" class="fj-input" value="\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b" placeholder="Padrão regex" />
  <input id="rx-txt" class="fj-input" value="Contato: oi@forja.dev e suporte@site.com.br" placeholder="Texto de teste" />
</div>
<button id="rx-go" class="fj-btn fj-btn-primary" style="width:fit-content;">Testar Regex</button>
<div id="rx-out" class="fj-out">Clique em Testar Regex.</div>`,
    code: `const emailRx = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;\nemailRx.test('oi@forja.dev'); // true\n'a1 b2 c3'.match(/\\d+/g);    // ['1', '2', '3']`,
    js: `(function(){function run(){var o=document.getElementById('rx-out');try{var r=new RegExp(document.getElementById('rx-pat').value,'g');var m=document.getElementById('rx-txt').value.match(r);o.textContent=m?'Matches ('+m.length+'): '+JSON.stringify(m):'Nenhum match encontrado.';}catch(e){o.textContent='Erro na regex: '+e.message;}}document.getElementById('rx-go').onclick=run;run();})();`,
    related: ['String Methods', 'Validação de Formulários'],
  },
  {
    id: 'json-formatter',
    title: 'JS JSON (parse, stringify & formatador)',
    category: 'Estruturas',
    keywords: ['json', 'json.parse', 'json.stringify', 'formatador json'],
    desc: 'Converte entre texto JSON e objetos JavaScript com validação instantânea.',
    demoHtml: `<textarea id="js-in" class="fj-input" rows="3">{"app":"Forja","offline":true,"tags":["html","css","js"]}</textarea>
<div class="fj-row"><button id="js-fmt" class="fj-btn fj-btn-primary">Formatar JSON</button><button id="js-min" class="fj-btn">Minificar</button></div>
<div id="js-out" class="fj-out"></div>`,
    code: `const obj = JSON.parse('{"nome":"Forja"}');\nconst bonito = JSON.stringify(obj, null, 2);\nconst compacto = JSON.stringify(obj);`,
    js: `(function(){var i=document.getElementById('js-in'),o=document.getElementById('js-out');function go(sp){try{o.textContent=JSON.stringify(JSON.parse(i.value),null,sp);}catch(e){o.textContent='JSON inválido: '+e.message;}}document.getElementById('js-fmt').onclick=function(){go(2);};document.getElementById('js-min').onclick=function(){go(0);};go(2);})();`,
    related: ['localStorage', 'Fetch API'],
  },
  {
    id: 'map-set',
    title: 'JS Map & Set (Coleções Modernas)',
    category: 'Estruturas',
    keywords: ['map e set', 'new set', 'new map', 'remover duplicados js'],
    desc: '`Set` remove duplicados automaticamente; `Map` aceita qualquer tipo de chave e preserva a ordem.',
    demoHtml: `<div class="fj-row"><input id="ms-in" class="fj-input" value="html, css, js, html, css, react" style="flex:1;" /><button id="ms-go" class="fj-btn fj-btn-primary">Remover duplicados</button></div><div id="ms-out" class="fj-out"></div>`,
    code: `const unicos = [...new Set(['a', 'b', 'a', 'c'])]; // ['a','b','c']\nconst mapa = new Map();\nmapa.set('chave', 123);\nmapa.get('chave'); // 123`,
    js: `(function(){function run(){var items=document.getElementById('ms-in').value.split(',').map(function(x){return x.trim();}).filter(Boolean);document.getElementById('ms-out').textContent='Únicos ('+new Set(items).size+'): '+JSON.stringify(Array.from(new Set(items)));}document.getElementById('ms-go').onclick=run;run();})();`,
    related: ['Array Methods', 'Object Methods'],
  },
  {
    id: 'date-intl',
    title: 'JS Date & Intl (Datas, Moedas & Idiomas)',
    category: 'Estruturas',
    keywords: ['intl', 'date js', 'formatar moeda js', 'formatar data js'],
    desc: 'Formata reais (BRL), datas PT-BR e tempo relativo nativamente sem instalar Moment/Day.js.',
    demoHtml: `<div id="di-out" class="fj-out"></div>`,
    code: `new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(1299.9);\nnew Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeStyle: 'short' }).format(new Date());\nnew Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' }).format(-2, 'day');`,
    js: `(function(){var now=new Date(),brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(1299.9),dt=new Intl.DateTimeFormat('pt-BR',{dateStyle:'full',timeStyle:'medium'}).format(now),rel=new Intl.RelativeTimeFormat('pt-BR',{numeric:'auto'}).format(-2,'day');document.getElementById('di-out').textContent='Moeda: '+brl+'\\nData: '+dt+'\\nRelativo (-2 dias): '+rel;})();`,
    related: ['String Methods'],
  },
  {
    id: 'classes',
    title: 'JS Classes & Programação Orientada a Objetos',
    category: 'Fundamentos',
    keywords: ['classes js', 'class javascript', 'poo javascript', 'extends constructor'],
    desc: 'Define moldes com `constructor`, métodos, herança (`extends`) e campos privados (`#segredo`).',
    demoHtml: `<div class="fj-out">class Conta { #saldo = 0; depositar(v) { this.#saldo += v; } get saldo() { return this.#saldo; } }</div>`,
    code: `class Pessoa {\n  constructor(nome) { this.nome = nome; }\n  falar() { return \`Olá, eu sou \${this.nome}\`; }\n}\nclass Dev extends Pessoa {\n  #nivel = 'Pro';\n  perfil() { return \`\${this.falar()} (\${this.#nivel})\`; }\n}`,
    related: ['Closures', 'this / bind'],
  },
  {
    id: 'dom-events',
    title: 'JS DOM & Eventos (querySelector, addEventListener)',
    category: 'DOM',
    keywords: ['dom js', 'queryselector', 'addeventlistener', 'eventos js', 'event delegation'],
    desc: 'Manipula elementos HTML e reage a cliques, teclas e formulários com delegação de eventos.',
    demoHtml: `<div id="ev-area" class="fj-row">
  <button class="fj-btn" data-msg="Você clicou em A">Botão A</button>
  <button class="fj-btn" data-msg="Você clicou em B">Botão B</button>
  <button class="fj-btn" data-msg="Você clicou em C">Botão C</button>
</div>
<div id="ev-out" class="fj-out">Pressione qualquer tecla ou clique acima…</div>`,
    code: `document.getElementById('lista').addEventListener('click', (e) => {\n  const btn = e.target.closest('button');\n  if (!btn) return;\n  console.log(btn.dataset.msg);\n});`,
    js: `(function(){var o=document.getElementById('ev-out');document.getElementById('ev-area').addEventListener('click',function(e){var b=e.target.closest('button');if(b)o.textContent='Delegation: '+b.dataset.msg;});addEventListener('keydown',function(e){o.textContent='Tecla: '+e.key+' | code: '+e.code;});})();`,
    related: ['classList & dataset', 'createElement'],
  },
  {
    id: 'intersection-observer',
    title: 'JS IntersectionObserver (Scroll Reveal)',
    category: 'DOM',
    keywords: ['intersectionobserver', 'intersection observer', 'scroll reveal js'],
    desc: 'Detecta quando um elemento entra ou sai da tela — perfeito para animações ao rolar e lazy loading.',
    demoHtml: `<div style="height:170px;overflow:auto;border:1px solid #334155;border-radius:10px;padding:14px;" id="io-root">
  <p style="color:#94a3b8;margin-bottom:130px;">Role para baixo para ativar o IntersectionObserver ↓</p>
  <div id="io-target" style="padding:20px;border-radius:10px;background:#1e293b;text-align:center;font-weight:700;transition:all .4s;">Ainda oculto…</div>
</div>`,
    code: `const obs = new IntersectionObserver((entries) => {\n  for (const e of entries) {\n    if (e.isIntersecting) e.target.classList.add('visivel');\n  }\n});\nobs.observe(document.querySelector('.bloco'));`,
    js: `(function(){var t=document.getElementById('io-target'),r=document.getElementById('io-root');if(!('IntersectionObserver' in window))return;var ob=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){t.style.background='#059669';t.textContent='✅ Detectado na tela!';}else{t.style.background='#1e293b';t.textContent='Ainda oculto…';}});},{root:r,threshold:.4});ob.observe(t);})();`,
    related: ['ResizeObserver', 'MutationObserver'],
  },
  {
    id: 'localstorage',
    title: 'JS localStorage & sessionStorage',
    category: 'Web APIs',
    keywords: ['localstorage', 'sessionstorage', 'salvar dados navegador', 'storage js'],
    desc: 'Salva dados no próprio navegador (preferências, tarefas, placar) mesmo depois de fechar a aba.',
    demoHtml: `<div class="fj-row"><input id="ls-in" class="fj-input" placeholder="Digite uma nota para salvar" style="flex:1;" /><button id="ls-sv" class="fj-btn fj-btn-primary">Salvar</button><button id="ls-cl" class="fj-btn">Limpar</button></div><div id="ls-out" class="fj-out"></div>`,
    code: `localStorage.setItem('tema', 'escuro');\nconst tema = localStorage.getItem('tema');\n// Para objetos:\nlocalStorage.setItem('cfg', JSON.stringify({ som: true }));`,
    js: `(function(){var k='fj_demo_note',i=document.getElementById('ls-in'),o=document.getElementById('ls-out');function show(){try{o.textContent='Salvo no navegador: '+(localStorage.getItem(k)||'(vazio)');}catch(e){o.textContent='localStorage bloqueado neste iframe';}}document.getElementById('ls-sv').onclick=function(){try{localStorage.setItem(k,i.value);}catch(e){}show();};document.getElementById('ls-cl').onclick=function(){try{localStorage.removeItem(k);}catch(e){}i.value='';show();};show();})();`,
    related: ['IndexedDB', 'JSON'],
  },
  {
    id: 'web-audio-api',
    title: 'JS Web Audio API (Sintetizador Offline)',
    category: 'Web APIs',
    keywords: ['web audio', 'webaudio', 'audiocontext', 'sintetizador js', 'tocar nota js'],
    desc: 'Gera notas musicais, efeitos de jogo e ondas sonoras em tempo real sem nenhum arquivo MP3.',
    demoHtml: `<div class="fj-row">
  <button class="fj-btn" data-hz="261.63">Dó (C)</button>
  <button class="fj-btn" data-hz="293.66">Ré (D)</button>
  <button class="fj-btn" data-hz="329.63">Mi (E)</button>
  <button class="fj-btn" data-hz="349.23">Fá (F)</button>
  <button class="fj-btn" data-hz="392.00">Sol (G)</button>
  <button class="fj-btn" data-hz="440.00">Lá (A)</button>
</div>`,
    code: `const ctx = new AudioContext();\nconst osc = ctx.createOscillator();\nosc.frequency.value = 440; // Lá\nosc.connect(ctx.destination);\nosc.start();\nosc.stop(ctx.currentTime + 0.35);`,
    js: `(function(){var ctx=null;document.querySelectorAll('[data-hz]').forEach(function(b){b.onclick=function(){ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();var o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=Number(b.dataset.hz);g.gain.setValueAtTime(0.18,ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.38);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.4);};});})();`,
    related: ['HTML5 <audio>', 'Canvas 2D'],
  },
  {
    id: 'crypto-api',
    title: 'JS Web Crypto API (UUID & SHA-256)',
    category: 'Web APIs',
    keywords: ['crypto api', 'randomuuid', 'sha-256', 'sha256', 'gerar uuid js', 'hash js'],
    desc: 'Gera UUIDs seguros, senhas aleatórias criptográficas e hashes SHA-256 nativamente no navegador.',
    demoHtml: `<div class="fj-row"><input id="cr-in" class="fj-input" value="Forja Offline" style="flex:1;" /><button id="cr-uuid" class="fj-btn fj-btn-primary">Gerar UUID</button><button id="cr-sha" class="fj-btn">SHA-256</button></div><div id="cr-out" class="fj-out"></div>`,
    code: `const uuid = crypto.randomUUID();\nconst data = new TextEncoder().encode('texto');\nconst buf = await crypto.subtle.digest('SHA-256', data);\nconst hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');`,
    js: `(function(){var o=document.getElementById('cr-out');document.getElementById('cr-uuid').onclick=function(){o.textContent='UUID: '+(crypto.randomUUID?crypto.randomUUID():'não suportado');};document.getElementById('cr-sha').onclick=async function(){try{var d=new TextEncoder().encode(document.getElementById('cr-in').value);var h=await crypto.subtle.digest('SHA-256',d);o.textContent='SHA-256: '+Array.from(new Uint8Array(h)).map(function(b){return b.toString(16).padStart(2,'0');}).join('');}catch(e){o.textContent='Erro: '+e.message;}};})();`,
    related: ['Clipboard API'],
  },
  {
    id: 'speech-synthesis',
    title: 'JS SpeechSynthesis (Voz Offline PT-BR)',
    category: 'Web APIs',
    keywords: ['speechsynthesis', 'tts js', 'ler em voz alta js', 'falar texto js'],
    desc: 'Faz o navegador falar qualquer texto em português sem API externa.',
    demoHtml: `<div class="fj-row"><input id="sp-in" class="fj-input" value="Olá! Estou rodando cem por cento offline no seu navegador." style="flex:1;" /><button id="sp-go" class="fj-btn fj-btn-primary">🔊 Falar</button><button id="sp-st" class="fj-btn">Parar</button></div>`,
    code: `const msg = new SpeechSynthesisUtterance('Olá, mundo!');\nmsg.lang = 'pt-BR';\nspeechSynthesis.speak(msg);`,
    js: `(function(){document.getElementById('sp-go').onclick=function(){if(!('speechSynthesis' in window))return;speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(document.getElementById('sp-in').value);u.lang='pt-BR';speechSynthesis.speak(u);};document.getElementById('sp-st').onclick=function(){if('speechSynthesis' in window)speechSynthesis.cancel();};})();`,
    related: ['Web Audio API'],
  },
  {
    id: 'web-workers',
    title: 'JS Web Workers (Paralelismo real)',
    category: 'Assíncrono',
    keywords: ['web worker', 'web workers', 'multithread js', 'worker blob'],
    desc: 'Executa cálculos pesados em segundo plano sem travar a interface ou as animações.',
    demoHtml: `<div class="fj-row"><button id="wk-go" class="fj-btn fj-btn-primary">Somar 5 milhões no Worker</button></div><div id="wk-out" class="fj-out">Interface continua livre enquanto o Worker calcula!</div>`,
    code: `const blob = new Blob(['onmessage = e => postMessage(e.data * 2);'], { type: 'text/javascript' });\nconst worker = new Worker(URL.createObjectURL(blob));\nworker.onmessage = (e) => console.log('Resultado:', e.data);\nworker.postMessage(21);`,
    js: `(function(){document.getElementById('wk-go').onclick=function(){var o=document.getElementById('wk-out');try{var b=new Blob(['onmessage=function(e){var s=0;for(var i=1;i<=e.data;i++)s+=i;postMessage(s);}'],{type:'text/javascript'});var w=new Worker(URL.createObjectURL(b));var t0=performance.now();w.onmessage=function(e){o.textContent='Soma = '+e.data+' em '+(performance.now()-t0).toFixed(1)+' ms (sem travar a UI!)';w.terminate();};w.postMessage(5000000);}catch(err){o.textContent='Worker bloqueado neste contexto: '+err.message;}};})();`,
    related: ['Event Loop', 'Promises'],
  },
  {
    id: 'event-loop',
    title: 'JS Event Loop (Microtask vs Macrotask)',
    category: 'Assíncrono',
    keywords: ['event loop', 'microtask', 'macrotask', 'ordem execucao js'],
    desc: 'Entenda por que `Promise.then` roda antes de `setTimeout(..., 0)`.',
    demoHtml: `<button id="el-go" class="fj-btn fj-btn-primary" style="width:fit-content;">Testar Ordem Real</button><div id="el-out" class="fj-out">Clique para ver a ordem exata executada pelo navegador.</div>`,
    code: `console.log('1 - síncrono');\nsetTimeout(() => console.log('4 - macrotask (setTimeout)'), 0);\nPromise.resolve().then(() => console.log('3 - microtask (Promise)'));\nconsole.log('2 - síncrono');`,
    js: `(function(){document.getElementById('el-go').onclick=function(){var log=[],o=document.getElementById('el-out');log.push('1 - síncrono');setTimeout(function(){log.push('4 - macrotask (setTimeout 0)');o.textContent=log.join('\\n');},0);Promise.resolve().then(function(){log.push('3 - microtask (Promise.then)');});log.push('2 - síncrono');o.textContent=log.join('\\n');};})();`,
    related: ['Promises', 'async/await', 'Web Workers'],
  },
  {
    id: 'clipboard-api',
    title: 'JS Clipboard API (Copiar & Colar)',
    category: 'Web APIs',
    keywords: ['clipboard api', 'copiar texto js', 'navigator.clipboard'],
    desc: 'Copia textos para a área de transferência de forma assíncrona e segura.',
    demoHtml: `<div class="fj-row"><input id="cb-in" class="fj-input" value="Copiado com Clipboard API!" style="flex:1;" /><button id="cb-go" class="fj-btn fj-btn-primary">Copiar</button></div><div id="cb-out" class="fj-out"></div>`,
    code: `await navigator.clipboard.writeText('Texto copiado!');`,
    js: `(function(){document.getElementById('cb-go').onclick=function(){var o=document.getElementById('cb-out');navigator.clipboard&&navigator.clipboard.writeText(document.getElementById('cb-in').value).then(function(){o.textContent='✅ Copiado!';}).catch(function(e){o.textContent='Não permitido neste iframe: '+e.message;});};})();`,
    related: ['Eventos DOM'],
  },
  {
    id: 'url-searchparams',
    title: 'JS URL & URLSearchParams',
    category: 'Web APIs',
    keywords: ['urlsearchparams', 'query string js', 'parametros url js'],
    desc: 'Lê, adiciona e modifica parâmetros `?busca=html&pagina=2` sem gambiarras com `split()`.',
    demoHtml: `<div class="fj-row"><input id="up-in" class="fj-input" value="https://forja.dev/?tema=dark&tag=html&p=2" style="flex:1;" /><button id="up-go" class="fj-btn fj-btn-primary">Ler URL</button></div><div id="up-out" class="fj-out"></div>`,
    code: `const url = new URL('https://forja.dev/?tema=dark&p=2');\nurl.searchParams.get('tema'); // 'dark'\nurl.searchParams.set('p', '3');\nurl.toString();`,
    js: `(function(){function run(){var o=document.getElementById('up-out');try{var u=new URL(document.getElementById('up-in').value);o.textContent='Host: '+u.host+'\\nPath: '+u.pathname+'\\nParams: '+JSON.stringify(Object.fromEntries(u.searchParams));}catch(e){o.textContent='URL inválida';}}document.getElementById('up-go').onclick=run;run();})();`,
    related: ['Fetch API', 'History API'],
  },
  {
    id: 'try-catch',
    title: 'JS Tratamento de Erros (try / catch / finally)',
    category: 'Fundamentos',
    keywords: ['try catch', 'tratamento de erros js', 'throw new error', 'finally'],
    desc: 'Evita que seu app quebre silenciosamente capturando falhas e sempre executando a limpeza no `finally`.',
    demoHtml: `<div class="fj-row"><button id="tc-ok" class="fj-btn fj-btn-primary">Fluxo OK</button><button id="tc-er" class="fj-btn">Forçar Erro</button></div><div id="tc-out" class="fj-out"></div>`,
    code: `try {\n  const dados = JSON.parse(entrada);\n  return dados;\n} catch (erro) {\n  console.warn('Falhou:', erro.message);\n} finally {\n  carregando = false;\n}`,
    js: `(function(){var o=document.getElementById('tc-out');function run(bad){var s=[];try{if(bad)throw new Error('Entrada inválida');s.push('try: sucesso!');}catch(e){s.push('catch: '+e.message);}finally{s.push('finally: sempre executa');}o.textContent=s.join('\\n');}document.getElementById('tc-ok').onclick=function(){run(false);};document.getElementById('tc-er').onclick=function(){run(true);};})();`,
    related: ['async/await', 'JSON'],
  },
  {
    id: 'canvas-2d',
    title: 'JS Canvas 2D (Animação 60fps)',
    category: 'Web APIs',
    keywords: ['canvas 2d', 'requestanimationframe', 'animacao canvas js'],
    desc: 'Renderiza gráficos, partículas, jogos e visualizadores com `requestAnimationFrame`.',
    demoHtml: `<canvas id="c2-cv" width="600" height="200" style="width:100%;height:auto;border-radius:10px;background:#020617;border:1px solid #1e293b;"></canvas>`,
    code: `const ctx = canvas.getContext('2d');\nfunction loop(t) {\n  ctx.clearRect(0, 0, canvas.width, canvas.height);\n  ctx.beginPath();\n  ctx.arc(300 + Math.sin(t / 500) * 180, 100, 26, 0, Math.PI * 2);\n  ctx.fillStyle = '#38bdf8';\n  ctx.fill();\n  requestAnimationFrame(loop);\n}\nrequestAnimationFrame(loop);`,
    js: `(function(){var c=document.getElementById('c2-cv'),x=c.getContext('2d');function loop(t){x.fillStyle='rgba(2,6,23,0.22)';x.fillRect(0,0,c.width,c.height);for(var i=0;i<5;i++){var px=c.width/2+Math.sin(t/500+i*1.1)*220;var py=c.height/2+Math.cos(t/420+i*1.5)*65;x.beginPath();x.arc(px,py,14,0,Math.PI*2);x.fillStyle='hsl('+((t/15+i*60)%360)+',85%,62%)';x.fill();}requestAnimationFrame(loop);}requestAnimationFrame(loop);})();`,
    related: ['Web Audio API', 'HTML5 <canvas>'],
  },
  {
    id: 'condicionais',
    title: 'JS Condicionais (if / else / switch / ternário)',
    category: 'Fundamentos',
    keywords: ['if else js', 'switch case js', 'operador ternario', 'condicionais javascript'],
    desc: 'Toma decisões no código usando `if/else`, `switch` ou ternário curto (`cond ? A : B`).',
    demoHtml: `<div class="fj-row"><label>Nota: <input id="cd-n" type="range" min="0" max="10" value="8" /></label><span id="cd-o" style="font-weight:700;color:#34d399;">8 → Aprovado!</span></div>`,
    code: `const status = nota >= 7 ? 'Aprovado' : nota >= 5 ? 'Recuperação' : 'Reprovado';`,
    js: `(function(){var i=document.getElementById('cd-n'),o=document.getElementById('cd-o');i.oninput=function(){var n=Number(i.value);o.textContent=n+' → '+(n>=7?'Aprovado!':n>=5?'Recuperação':'Reprovado');o.style.color=n>=7?'#34d399':n>=5?'#fbbf24':'#f87171';};})();`,
    related: ['Operadores', 'Loops'],
  },
  {
    id: 'loops',
    title: 'JS Loops (for, while, for...of, for...in)',
    category: 'Fundamentos',
    keywords: ['loops js', 'for of', 'for in', 'while js', 'lacos javascript'],
    desc: 'Repete ações em listas (`for...of`), chaves de objetos (`for...in`) ou até atingir uma condição (`while`).',
    demoHtml: `<div class="fj-row"><button id="lp-go" class="fj-btn fj-btn-primary">Gerar tabuada do 7</button></div><div id="lp-o" class="fj-out"></div>`,
    code: `for (const item of ['HTML', 'CSS', 'JS']) console.log(item);\nfor (const [k, v] of Object.entries(obj)) console.log(k, v);\nfor (let i = 1; i <= 10; i++) console.log(7 * i);`,
    js: `(function(){document.getElementById('lp-go').onclick=function(){var a=[];for(var i=1;i<=10;i++)a.push('7 × '+i+' = '+(7*i));document.getElementById('lp-o').textContent=a.join(' | ');};})();`,
    related: ['Array Methods'],
  },
  {
    id: 'string-methods',
    title: 'JS Métodos de String (slice, split, replaceAll, padStart)',
    category: 'Estruturas',
    keywords: ['string methods js', 'metodos de string', 'replaceall', 'padstart', 'slice split'],
    desc: 'Limpa, fatia, busca e formata textos com funções nativas ultra rápidas.',
    demoHtml: `<div class="fj-row"><input id="st-in" class="fj-input" value="  Olá Mundo JavaScript  " style="flex:1;" /><button id="st-go" class="fj-btn fj-btn-primary">Transformar</button></div><div id="st-o" class="fj-out"></div>`,
    code: `const s = '  Olá Mundo  '.trim();\ns.toUpperCase(); s.includes('Olá'); s.replaceAll(' ', '-');\n'5'.padStart(3, '0'); // "005"`,
    js: `(function(){function run(){var s=document.getElementById('st-in').value.trim();document.getElementById('st-o').textContent='trim: "'+s+'"\\nupper: '+s.toUpperCase()+'\\nslug: '+s.toLowerCase().replace(/\\s+/g,'-')+'\\nlength: '+s.length;}document.getElementById('st-go').onclick=run;run();})();`,
    related: ['RegExp', 'Template Literals'],
  },
  {
    id: 'object-methods',
    title: 'JS Object Methods (keys, values, entries, freeze)',
    category: 'Estruturas',
    keywords: ['object.keys', 'object.entries', 'object.values', 'object.freeze', 'metodos de objeto'],
    desc: 'Inspeciona, transforma e congela objetos para torná-los imutáveis.',
    demoHtml: `<div id="om-o" class="fj-out"></div>`,
    code: `const user = { nome: 'Ana', nivel: 5 };\nObject.keys(user);    // ['nome', 'nivel']\nObject.values(user);  // ['Ana', 5]\nObject.entries(user); // [['nome','Ana'], ['nivel',5]]\nObject.freeze(user);  // bloqueia alterações`,
    js: `(function(){var u={nome:'Ana',nivel:5,offline:true};document.getElementById('om-o').textContent='keys: '+JSON.stringify(Object.keys(u))+'\\nvalues: '+JSON.stringify(Object.values(u))+'\\nentries: '+JSON.stringify(Object.entries(u));})();`,
    related: ['Map & Set', 'Destructuring'],
  },
  {
    id: 'math-api',
    title: 'JS Math (random, floor, round, min, max, hypot)',
    category: 'Estruturas',
    keywords: ['math.random', 'math.floor', 'math js', 'numero aleatorio js'],
    desc: 'Funções matemáticas prontas para jogos, gráficos, sorteios e estatística.',
    demoHtml: `<div class="fj-row"><button id="ma-go" class="fj-btn fj-btn-primary">Sortear 1–100</button><div id="ma-o" class="fj-out" style="flex:1;">Clique para sortear!</div></div>`,
    code: `const aleatorio = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;\nMath.hypot(3, 4); // 5 (distância!)`,
    js: `(function(){document.getElementById('ma-go').onclick=function(){var n=Math.floor(Math.random()*100)+1;document.getElementById('ma-o').textContent='Sorteado: '+n+' | √'+n+' = '+Math.sqrt(n).toFixed(2);};})();`,
    related: ['Canvas 2D'],
  },
  {
    id: 'timers',
    title: 'JS Timers (setTimeout & setInterval)',
    category: 'Assíncrono',
    keywords: ['settimeout', 'setinterval', 'clearinterval', 'timer js'],
    desc: 'Agenda execuções únicas (`setTimeout`) ou repetidas (`setInterval`) — lembre sempre de limpar com `clearInterval`.',
    demoHtml: `<div class="fj-row"><button id="tm-st" class="fj-btn fj-btn-primary">Iniciar</button><button id="tm-sp" class="fj-btn">Pausar</button><button id="tm-rs" class="fj-btn">Zerar</button><span id="tm-o" style="font:700 18px ui-monospace,monospace;color:#38bdf8;">0.0s</span></div>`,
    code: `const id = setInterval(() => console.log('tick'), 1000);\nclearInterval(id); // sempre limpe quando terminar!`,
    js: `(function(){var t=0,id=null,o=document.getElementById('tm-o');function d(){o.textContent=(t/10).toFixed(1)+'s';}document.getElementById('tm-st').onclick=function(){if(id)return;id=setInterval(function(){t++;d();},100);};document.getElementById('tm-sp').onclick=function(){clearInterval(id);id=null;};document.getElementById('tm-rs').onclick=function(){clearInterval(id);id=null;t=0;d();};})();`,
    related: ['Event Loop', 'Promises'],
  },
  {
    id: 'modulos-esm',
    title: 'JS Módulos ES (import / export)',
    category: 'Fundamentos',
    keywords: ['import export', 'es modules', 'modulos javascript', 'type module'],
    desc: 'Divide seu código em arquivos limpos e reutilizáveis nativamente no navegador com `<script type="module">`.',
    demoHtml: `<div class="fj-out">No HTML: &lt;script type="module" src="./app.js"&gt;&lt;/script&gt;\nExport nomeado + default + dynamic import() sob demanda.</div>`,
    code: `// math.js\nexport const soma = (a, b) => a + b;\nexport default function dobrar(x) { return x * 2; }\n\n// app.js\nimport dobrar, { soma } from './math.js';`,
    related: ['Classes', 'Variáveis'],
  },
  {
    id: 'this-bind',
    title: 'JS this, call(), apply() & bind()',
    category: 'Fundamentos',
    keywords: ['this javascript', 'bind call apply', 'contexto this'],
    desc: 'Controla qual objeto `this` aponta dentro de funções — arrow functions herdam o `this` léxico do pai.',
    demoHtml: `<div class="fj-out">call(obj, a, b) -> chama na hora com args soltos\napply(obj, [a, b]) -> chama na hora com array\nbind(obj) -> devolve nova função com this travado</div>`,
    code: `const obj = { nome: 'Forja' };\nfunction ola(p) { return \`\${p}, \${this.nome}\`; }\nola.call(obj, 'Oi');      // "Oi, Forja"\nconst fixa = ola.bind(obj);\nfixa('Salve');            // "Salve, Forja"`,
    related: ['Closures', 'Classes'],
  },
  {
    id: 'resize-observer',
    title: 'JS ResizeObserver (Medir Elemento)',
    category: 'DOM',
    keywords: ['resizeobserver', 'resize observer', 'observar tamanho js'],
    desc: 'Avisa exatamente quando a largura ou altura de um elemento específico muda.',
    demoHtml: `<textarea id="ro-box" class="fj-input" style="resize:both;width:260px;height:76px;">Arraste o canto inferior direito!</textarea><div id="ro-o" class="fj-out"></div>`,
    code: `const ro = new ResizeObserver(([entry]) => {\n  console.log(entry.contentRect.width, entry.contentRect.height);\n});\nro.observe(elemento);`,
    js: `(function(){var b=document.getElementById('ro-box'),o=document.getElementById('ro-o');if(!('ResizeObserver' in window))return;new ResizeObserver(function(es){var r=es[0].contentRect;o.textContent=Math.round(r.width)+' × '+Math.round(r.height)+' px';}).observe(b);})();`,
    related: ['IntersectionObserver', 'Container Queries'],
  },
  {
    id: 'matchmedia',
    title: 'JS matchMedia (Detectar Tema & Mobile)',
    category: 'Web APIs',
    keywords: ['matchmedia', 'detectar modo escuro js', 'media query js'],
    desc: 'Lê media queries CSS dentro do JavaScript (ex.: se a tela é mobile ou se o sistema está em modo escuro).',
    demoHtml: `<div id="mm-o" class="fj-out"></div>`,
    code: `const isDark = matchMedia('(prefers-color-scheme: dark)').matches;\nconst isMobile = matchMedia('(max-width: 640px)').matches;`,
    js: `(function(){var d=matchMedia('(prefers-color-scheme: dark)').matches,m=matchMedia('(max-width: 640px)').matches,r=matchMedia('(prefers-reduced-motion: reduce)').matches;document.getElementById('mm-o').textContent='Dark mode: '+d+'\\nMobile (<=640px): '+m+'\\nReduced motion: '+r;})();`,
    related: ['Media Queries'],
  },
  {
    id: 'fullscreen-api',
    title: 'JS Fullscreen API (Tela Cheia)',
    category: 'Web APIs',
    keywords: ['fullscreen api', 'tela cheia js', 'requestfullscreen'],
    desc: 'Coloca a página inteira, vídeo ou jogo em tela cheia nativa com um clique.',
    demoHtml: `<button id="fs-go" class="fj-btn fj-btn-primary" style="width:fit-content;">⛶ Alternar Tela Cheia</button>`,
    code: `if (!document.fullscreenElement) {\n  document.documentElement.requestFullscreen();\n} else {\n  document.exitFullscreen();\n}`,
    js: `(function(){document.getElementById('fs-go').onclick=function(){if(!document.fullscreenElement){document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(function(){});}else{document.exitFullscreen&&document.exitFullscreen().catch(function(){});}};})();`,
    related: ['Player MP4'],
  },
  {
    id: 'file-reader',
    title: 'JS FileReader (Ler Texto/Imagem Local)',
    category: 'Web APIs',
    keywords: ['filereader', 'ler arquivo js', 'converter imagem base64 js'],
    desc: 'Lê arquivos locais selecionados pelo usuário como texto, Base64 (`DataURL`) ou bytes binários 100% offline.',
    demoHtml: `<label class="fj-btn fj-btn-primary" style="width:fit-content;cursor:pointer;">📂 Ler arquivo .txt/.json/.md<input id="fr-in" type="file" accept=".txt,.json,.md,.csv,.html,.css,.js" hidden /></label><div id="fr-o" class="fj-out">Selecione um arquivo para ver o conteúdo aqui.</div>`,
    code: `const reader = new FileReader();\nreader.onload = () => console.log(reader.result);\nreader.readAsText(file); // ou readAsDataURL(file)`,
    js: `(function(){document.getElementById('fr-in').onchange=function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){document.getElementById('fr-o').textContent=String(r.result||'').slice(0,800);};r.readAsText(f);};})();`,
    related: ['Upload Drag & Drop', 'JSON'],
  },
  {
    id: 'online-status',
    title: 'JS Status de Conexão & Performance API',
    category: 'Web APIs',
    keywords: ['navigator.online', 'performance.now', 'detectar offline js', 'medir tempo js'],
    desc: 'Detecta se o usuário está online/offline e mede o tempo exato de execução em milissegundos.',
    demoHtml: `<div id="on-o" class="fj-out"></div>`,
    code: `navigator.onLine; // true ou false\nwindow.addEventListener('offline', () => console.log('Sem internet!'));\nconst t0 = performance.now();\n// código pesado...\nconsole.log(performance.now() - t0, 'ms');`,
    js: `(function(){var t0=performance.now();var s=0;for(var i=0;i<100000;i++)s+=i;var dt=(performance.now()-t0).toFixed(2);document.getElementById('on-o').textContent='navigator.onLine: '+navigator.onLine+'\\nBenchmark 100k somas: '+dt+' ms ('+s+')';})();`,
    related: ['Web Workers'],
  },
];

// =========================================================================
// 3. HTML5 AVANÇADO (Conceitos além das 113 tags)
// =========================================================================
export const HTML_ADVANCED_SPECS = [
  {
    id: 'popover-api',
    title: 'HTML5 Popover API (Nativa, sem JS!)',
    category: 'HTML5 Avançado',
    keywords: ['popover api', 'popover html', 'popovertarget'],
    desc: 'Abre menus, dicas e janelas flutuantes em camada superior (`top layer`) só com atributos HTML.',
    demoHtml: `<button class="fj-btn fj-btn-primary" popovertarget="fj-pop-demo">Abrir Popover nativo</button>
<div id="fj-pop-demo" popover style="padding:18px;border-radius:14px;background:#0f172a;color:#f8fafc;border:1px solid #38bdf8;max-width:300px;">
  <strong>Zero JavaScript!</strong><br/><small style="color:#94a3b8;">Clique fora ou aperte Esc para fechar.</small>
</div>`,
    code: `<button popovertarget="meu-menu">Abrir</button>\n<div id="meu-menu" popover>Conteúdo flutuante nativo!</div>`,
    related: ['<dialog>', 'CSS @layer'],
  },
  {
    id: 'aria-a11y',
    title: 'HTML5 Acessibilidade (ARIA & Semântica)',
    category: 'HTML5 Avançado',
    keywords: ['aria', 'acessibilidade html', 'a11y', 'aria-label', 'role html'],
    desc: 'Permite que leitores de tela e navegação por teclado entendam sua página perfeitamente.',
    demoHtml: `<div class="fj-out">Regras de ouro:\n1. Use tags semânticas (<main>, <nav>, <button>) antes de ARIA.\n2. Todo <img> precisa de alt descritivo.\n3. Todo botão só com ícone precisa de aria-label.\n4. Mantenha contraste mínimo 4.5:1.</div>`,
    code: `<button type="button" aria-label="Fechar menu">×</button>\n<div role="status" aria-live="polite">Salvo com sucesso!</div>\n<img src="logo.png" alt="Logo da empresa" />`,
    related: ['tabindex', 'HTML Semântico'],
  },
  {
    id: 'contenteditable',
    title: 'HTML5 contenteditable & spellcheck',
    category: 'HTML5 Avançado',
    keywords: ['contenteditable', 'editar direto na pagina', 'spellcheck'],
    desc: 'Transforma qualquer título, card ou parágrafo em editor de texto direto no navegador.',
    demoHtml: `<div contenteditable="true" spellcheck="true" style="padding:14px;border:1px dashed #38bdf8;border-radius:10px;outline:none;background:#0b1220;">Clique aqui e edite este texto diretamente na página!</div>`,
    code: `<div contenteditable="true" spellcheck="true">\n  Edite este texto diretamente!\n</div>`,
    related: ['Atributos Globais'],
  },
  {
    id: 'data-attributes',
    title: 'HTML5 data-* Attributes',
    category: 'HTML5 Avançado',
    keywords: ['data attributes', 'data-*', 'atributos data html', 'dataset'],
    desc: 'Guarda metadados personalizados direto no HTML e acessa facilmente via `elemento.dataset`.',
    demoHtml: `<div class="fj-row">
  <button class="fj-btn" data-preco="49" data-nome="Plano Básico">Plano Básico</button>
  <button class="fj-btn" data-preco="99" data-nome="Plano Pro">Plano Pro</button>
</div>
<div id="da-out" class="fj-out">Clique num plano para ler via element.dataset</div>`,
    code: `<button data-preco="99" data-nome="Pro">Comprar</button>\n<script>\n  btn.dataset.preco; // "99"\n  btn.dataset.nome;  // "Pro"\n</script>`,
    js: `(function(){var o=document.getElementById('da-out');document.querySelectorAll('[data-preco]').forEach(function(b){b.onclick=function(){o.textContent='dataset => '+JSON.stringify(Object.assign({},b.dataset));};});})();`,
    related: ['DOM & Eventos'],
  },
  {
    id: 'meta-seo-og',
    title: 'HTML5 Meta Tags, SEO & OpenGraph',
    category: 'HTML5 Avançado',
    keywords: ['meta tags', 'open graph', 'opengraph', 'seo html', 'og:image'],
    desc: 'Controla como seu site aparece no Google, WhatsApp, Discord e redes sociais.',
    demoHtml: `<div class="fj-out">Principais tags no &lt;head&gt;:\n- &lt;meta charset="UTF-8"&gt;\n- &lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;\n- &lt;meta name="description" content="..."&gt;\n- &lt;meta property="og:title" content="..."&gt;</div>`,
    code: `<meta name="description" content="Descrição clara do site" />\n<meta property="og:title" content="Título no compartilhamento" />\n<meta property="og:description" content="Resumo atraente" />\n<meta property="og:type" content="website" />\n<meta name="theme-color" content="#0f172a" />`,
    related: ['HTML Semântico'],
  },
  {
    id: 'lazy-srcset',
    title: 'HTML5 Imagens Responsivas (srcset & loading="lazy")',
    category: 'HTML5 Avançado',
    keywords: ['srcset', 'loading lazy', 'lazy loading html', 'imagens responsivas html'],
    desc: 'Acelera o carregamento enviando a imagem ideal para cada tela e adiando o download das que estão fora da tela.',
    demoHtml: `<div class="fj-out">Use <code>loading="lazy"</code> e <code>decoding="async"</code> em imagens abaixo da dobra.\nUse <code>srcset</code> + <code>sizes</code> para servir versões leves no celular.</div>`,
    code: `<img\n  src="foto-800.jpg"\n  srcset="foto-400.jpg 400w, foto-800.jpg 800w, foto-1200.jpg 1200w"\n  sizes="(max-width: 600px) 100vw, 50vw"\n  alt="Descrição da foto"\n  loading="lazy"\n  decoding="async"\n/>`,
    related: ['<picture>', 'object-fit'],
  },
  {
    id: 'html-entities',
    title: 'HTML5 Entidades & Símbolos Especiais',
    category: 'HTML5 Avançado',
    keywords: ['entidades html', 'html entities', 'simbolos html', 'caracteres especiais html'],
    desc: 'Mostra símbolos reservados como `<`, `>`, `&`, `©`, `™`, `€`, `→` com segurança.',
    demoHtml: `<div class="fj-grid2">
  <div class="fj-chip">&amp;lt; → &lt;</div>
  <div class="fj-chip">&amp;gt; → &gt;</div>
  <div class="fj-chip">&amp;copy; → &copy;</div>
  <div class="fj-chip">&amp;rarr; → &rarr;</div>
</div>`,
    code: `&lt;tag&gt;   &amp;   &quot;aspas&quot;   &copy;   &reg;   &euro;   &rarr;   &nbsp;`,
    related: ['<code>', '<pre>'],
  },
  {
    id: 'forms-validation-html',
    title: 'HTML5 Validação Nativa de Formulários',
    category: 'HTML5 Avançado',
    keywords: ['validacao formulario html', 'pattern html', 'required minlength', 'constraint validation'],
    desc: 'Valida e-mail, tamanho mínimo, faixa numérica e expressões `pattern` sem precisar de bibliotecas.',
    demoHtml: `<form onsubmit="event.preventDefault();document.getElementById('fv-o').textContent='✅ Formulário válido!';" style="display:grid;gap:8px;max-width:340px;">
  <input class="fj-input" required minlength="3" placeholder="Nome (mín. 3 letras)" />
  <input class="fj-input" type="text" required pattern="[0-9]{5}-?[0-9]{3}" placeholder="CEP (00000-000)" />
  <button class="fj-btn fj-btn-primary" type="submit">Validar agora</button>
  <div id="fv-o" class="fj-out">Tente enviar vazio ou com CEP inválido!</div>
</form>`,
    code: `<input type="text" required minlength="3" maxlength="40" />\n<input type="text" pattern="[0-9]{5}-?[0-9]{3}" title="Use 00000-000" />\n<input type="number" min="1" max="100" step="1" />`,
    related: ['Todos os 22 Inputs', 'RegExp'],
  },
];

// =========================================================================
// 4. MATCHER & API PÚBLICA
// =========================================================================
function matchesKeyword(norm, kw) {
  const k = normPt(kw);
  if (!k) return 0;
  if (norm === k) return 140;
  const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const startBoundary = /^[a-z0-9]/.test(k) ? '(?:^|[^a-z0-9])' : '';
  const endBoundary = /[a-z0-9]$/.test(k) ? '(?:$|[^a-z0-9])' : '';
  const rx = new RegExp(`${startBoundary}${escaped}${endBoundary}`);
  if (rx.test(norm)) {
    return 80 + Math.min(40, k.length * 2);
  }
  if (k.length >= 6 && norm.includes(k)) {
    return 66 + Math.min(25, k.length);
  }
  return 0;
}

function findBestTopic(raw, norm) {
  const buckets = [
    { specs: HTML_ADVANCED_SPECS, kindLabel: 'HTML5 Avançado' },
    { specs: CSS_TOPIC_SPECS, kindLabel: 'CSS3 & Moderno' },
    { specs: JS_TOPIC_SPECS, kindLabel: 'JavaScript & Web APIs' },
  ];
  let best = null;
  let bestScore = 0;
  for (const { specs, kindLabel } of buckets) {
    for (const sp of specs) {
      let score = 0;
      for (const kw of sp.keywords) {
        score = Math.max(score, matchesKeyword(norm, kw));
      }
      score = Math.max(score, matchesKeyword(norm, sp.id.replace(/-/g, ' ')) * 0.9);
      if (score > bestScore) {
        bestScore = score;
        best = { spec: sp, kindLabel };
      }
    }
  }
  return best && bestScore >= 65 ? best : null;
}

export function buildCssJsMasterPage(prompt) {
  const raw = String(prompt || '').trim();
  const norm = normPt(raw);
  if (!raw || norm.length < 3) return null;

  // Não sequestra criação de scripts específicos de download/automação
  if (/\b(baixa|baixar|download|extrai|extrair)\b/.test(norm) && /\b(mp4|html|video|imagem|imagens|pagina|site)\b/.test(norm)) {
    return null;
  }

  // Só dispara página completa quando é pergunta, estudo, demo, guia, exemplo ou criação explícita
  const wantsLearnOrDemo =
    /\b(ensina|aprender|aprenda|explica|como\s+(?:funciona|usar|fazer|funcionar)|o\s+que\s+(?:e|eh|sao|significa)|exemplo|demo|mostra|guia|tutorial|cria|criar|crie|faz|fazer|gera|gerar|monta|quero\s+(?:ver|aprender|entender|um|uma)|testador|sintetizador)\b/.test(
      norm
    ) ||
    raw.trim().endsWith('?') ||
    /^(flexbox|css\s+grid|subgrid|clip-path|backdrop-filter|color-mix|container\s+quer|scroll\s+snap|aspect-ratio|keyframes|popover\s+api|localstorage|sessionstorage|promises?|async\s*\/?\s*await|closures?|regex|regexp|intersection\s*observer|web\s+audio|web\s+workers?|event\s+loop|crypto\s+api|clipboard\s+api|urlsearchparams|intl|contenteditable|data-?\*|aria)\b/i.test(
      norm
    );

  if (!wantsLearnOrDemo) return null;

  const hit = findBestTopic(raw, norm);

  if (!hit) return null;

  const { spec, kindLabel } = hit;
  const pkg = wrapMasterPage(
    `${kindLabel} · ${spec.category}`,
    spec.title,
    spec.desc,
    spec.demoHtml,
    spec.code,
    spec.extraCss || '',
    spec.js || '',
    spec.related || []
  );
  return {
    kind: kindLabel.startsWith('CSS') ? 'css' : kindLabel.startsWith('JavaScript') ? 'js' : 'html',
    id: spec.id,
    title: spec.title,
    reply: `**${spec.title}** (${kindLabel}): ${spec.desc}\nMontei uma **demonstração interativa real** no preview ao lado com o código pronto para copiar!`,
    ...pkg,
  };
}

export function applyCssJsMaster(code, prompt, language = 'html') {
  const src = String(code || '');
  const raw = String(prompt || '').trim();
  const norm = normPt(raw);
  if (!raw || (language !== 'html' && language !== 'css')) {
    return { changed: false, code: src, changes: [] };
  }

  // Injeções CSS diretas (idempotentes) em projetos HTML ou CSS abertos
  const cssInjections = [
    [/\b(accent-color|colorir\s+checkbox|checkbox\s+rosa)\b/, 'fj-accent-color', `:root{accent-color:#38bdf8}`, 'Aplicado `accent-color` nativo nos controles de formulário.'],
    [/\b(selection|cor\s+da\s+selecao|selecao\s+de\s+texto)\b/, 'fj-selection', `::selection{background:#2563eb;color:#ffffff}`, 'Personalizada a cor da seleção de texto (`::selection`).'],
    [/\b(line-clamp|limitar?\s+2\s+linhas|cortar\s+texto\s+em\s+linhas)\b/, 'fj-line-clamp', `p{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}`, 'Aplicado `line-clamp` para truncar parágrafos longos com reticências.'],
    [/\b(aspect-ratio|proporcao\s+16\/9)\b/, 'fj-aspect-ratio', `img,video,iframe{aspect-ratio:16/9;object-fit:cover}`, 'Aplicado `aspect-ratio: 16/9` e `object-fit: cover` em mídias.'],
    [/\b(prefers-reduced-motion|reduzir\s+movimento)\b/, 'fj-reduced-motion', `@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important}}`, 'Adicionada proteção de acessibilidade `@media (prefers-reduced-motion)`.'],
    [/\b(scroll\s*snap|encaixar?\s+rolagem)\b/, 'fj-scroll-snap', `html{scroll-snap-type:y proximity}section,article{scroll-snap-align:start}`, 'Ativado CSS `scroll-snap` suave entre seções.'],
  ];

  for (const [rx, id, css, msg] of cssInjections) {
    if (rx.test(norm) && !src.includes(`data-fj="${id}"`) && !src.includes(`/* ${id} */`)) {
      const next = upsertStyleBlock(src, id, css, language);
      return { changed: true, code: next, changes: [msg] };
    }
  }

  // Em HTML aberto, permite injetar mini-demo interativo completo de CSS/JS/HTML avançado
  if (language === 'html' && /\b(adiciona|coloca|bota|insere|poe)\b/.test(norm)) {
    const hit = findBestTopic(raw, norm);
    if (hit && !src.includes(`data-fj-topic="${hit.spec.id}"`)) {
      const { spec } = hit;
      let next = src;
      if (spec.extraCss) next = upsertStyleBlock(next, `topic-${spec.id}`, spec.extraCss, 'html');
      const snippet = `<section data-fj-topic="${spec.id}" style="width:min(860px,100%);margin:20px auto;padding:18px;border-radius:16px;background:#0f172a;color:#f1f5f9;border:1px solid #1e293b;font-family:system-ui,sans-serif;display:grid;gap:12px;">
  <h3 style="margin:0;color:#7dd3fc;">${escapeHtml(spec.title)}</h3>
  <p style="margin:0;color:#94a3b8;font-size:14px;">${escapeHtml(spec.desc)}</p>
  <div>${spec.demoHtml}</div>
</section>${spec.js ? `\n<script>${spec.js}</script>` : ''}`;
      next = injectBeforeTag(next, 'body', snippet);
      return {
        changed: true,
        code: next,
        changes: [`Módulo interativo **${spec.title}** adicionado à página.`],
      };
    }
  }

  return { changed: false, code: src, changes: [] };
}

export const WEB_DEV_MASTER_STATS = {
  cssTopics: CSS_TOPIC_SPECS.length,
  jsTopics: JS_TOPIC_SPECS.length,
  htmlAdvancedTopics: HTML_ADVANCED_SPECS.length,
};
