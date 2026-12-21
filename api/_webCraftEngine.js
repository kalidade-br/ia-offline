// Forja — Motor Completo de CSS, Design, Tipografia, Layout, Animações, Efeitos e Componentes UI
// Transforma qualquer HTML (inclusive páginas simples só de texto) com comandos naturais em português.
// Pure ES Module — compartilhado entre /api/_devIaCore.js, API Vercel e o app React.

function normPt(s) {
  return String(s || '')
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

function unquote(s) {
  return String(s || '').trim().replace(/^["“'‘`]+|["”'’`]+$/g, '').trim();
}

const COLORS = {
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
  dourado: '#d97706', dourada: '#d97706', ouro: '#eab308',
  prata: '#cbd5e1',
  cinza: '#64748b',
  marrom: '#78350f',
  indigo: '#4f46e5',
  esmeralda: '#059669',
  lima: '#84cc16',
  vinho: '#881337',
  coral: '#f43f5e',
  neon: '#00f5d4',
  escuro: '#0f172a',
  claro: '#f8fafc',
};

function findColors(raw, norm) {
  const found = [];
  const hexes = String(raw || '').match(/#[0-9a-fA-F]{3,8}\b/g) || [];
  for (const h of hexes) found.push({ label: h, hex: h });
  const words = norm.split(/[^a-z0-9#]+/);
  for (const w of words) {
    if (COLORS[w] && !found.some((f) => f.hex === COLORS[w])) {
      found.push({ label: w, hex: COLORS[w] });
    }
  }
  return found;
}

function upsertStyle(html, id, css, language = 'html') {
  const cleanCss = String(css || '').trim();
  if (!cleanCss) return html;
  if (language === 'css') {
    const markerStart = `/* ${id}:start */`;
    const markerEnd = `/* ${id}:end */`;
    const block = `${markerStart}\n${cleanCss}\n${markerEnd}`;
    const rx = new RegExp(`/\\* ${id}:start \\*/[\\s\\S]*?/\\* ${id}:end \\*/`, 'g');
    return rx.test(html) ? html.replace(rx, block) : `${html.trimEnd()}\n\n${block}\n`;
  }
  const tag = `<style id="${id}">\n${cleanCss}\n</style>`;
  const rx = new RegExp(`<style\\s+id=["']${id}["']>[\\s\\S]*?<\\/style>`, 'i');
  if (rx.test(html)) return html.replace(rx, tag);
  if (/<\/head>/i.test(html)) return html.replace(/<\/head>/i, `  ${tag}\n</head>`);
  return `${tag}\n${html}`;
}

function injectBeforeBodyClose(html, block) {
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, `${block}\n</body>`);
  return `${html}\n${block}`;
}

function injectAfterBodyOpen(html, block) {
  if (/<body[^>]*>/i.test(html)) return html.replace(/<body[^>]*>/i, (m) => `${m}\n${block}`);
  return `${block}\n${html}`;
}

function isPlainTextHtml(html) {
  return !/<(?:button|canvas|section|article|header|nav|form|input|img|svg|main|table|ul|ol)\b/i.test(html);
}

// =========================================================================
// 1. ESTILOS & DESIGN SYSTEMS COMPLETOS ("css bonito", "glassmorphism", etc.)
// =========================================================================
const DESIGN_PRESETS = [
  {
    id: 'glass',
    rx: /\b(glassmorphism|vidro|fosco|translucent|translucid[oa]|blur\s+card|efeito\s+vidro)\b/,
    label: 'Glassmorphism (Vidro Fosco)',
    css: `*{box-sizing:border-box}
body{min-height:100dvh;margin:0;padding:32px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:linear-gradient(135deg,#0f172a 0%,#312e81 45%,#0e7490 100%) !important;color:#f8fafc !important;text-align:center}
body>*:not(script):not(style):not(canvas){background:rgba(255,255,255,.12);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.24);border-radius:20px;padding:18px 26px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
button,.btn{background:rgba(255,255,255,.2) !important;color:#fff !important;border:1px solid rgba(255,255,255,.35) !important;border-radius:12px;padding:11px 22px;font-weight:700;cursor:pointer;transition:transform .18s,background .18s}
button:hover,.btn:hover{background:rgba(255,255,255,.32) !important;transform:translateY(-2px)}`,
    plainCardCss: `body{font-size:clamp(26px,5vw,54px);font-weight:800;letter-spacing:-.02em;text-shadow:0 8px 30px rgba(0,0,0,.35)}`,
  },
  {
    id: 'neumorph',
    rx: /\b(neumorphism|neumorfismo|relevo|suave\s+3d|macio)\b/,
    label: 'Neumorphism (Relevo Suave)',
    css: `*{box-sizing:border-box}
body{min-height:100dvh;margin:0;padding:32px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;background:#e2e8f0 !important;color:#1e293b !important;text-align:center}
button,.card,section{background:#e2e8f0 !important;color:#0f172a !important;border:none !important;border-radius:18px;box-shadow:10px 10px 22px #c2cad6,-10px -10px 22px #ffffff;padding:18px 26px;transition:box-shadow .18s,transform .18s}
button:active{box-shadow:inset 6px 6px 12px #c2cad6,inset -6px -6px 12px #ffffff;transform:scale(.98)}`,
    plainCardCss: `body{font-size:clamp(26px,5vw,52px);font-weight:800;text-shadow:2px 2px 6px #ffffff,-1px -1px 3px #c2cad6}`,
  },
  {
    id: 'brutalist',
    rx: /\b(brutalista|brutalism|quadrinho|comic\s+style|hq|neo-?brutal)\b/,
    label: 'Neo-Brutalismo',
    css: `*{box-sizing:border-box}
body{min-height:100dvh;margin:0;padding:32px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;background:#fef08a !important;color:#09090b !important;text-align:center}
button,.card,section{background:#fff !important;color:#09090b !important;border:3px solid #09090b !important;border-radius:10px;box-shadow:6px 6px 0 #09090b !important;padding:14px 22px;font-weight:800;transition:transform .12s,box-shadow .12s}
button:hover{transform:translate(-2px,-2px);box-shadow:8px 8px 0 #09090b !important}
button:active{transform:translate(3px,3px);box-shadow:2px 2px 0 #09090b !important}`,
    plainCardCss: `body{font-size:clamp(30px,6vw,60px);font-weight:900;text-transform:uppercase;letter-spacing:-.02em;text-shadow:4px 4px 0 #f43f5e}`,
  },
  {
    id: 'luxury',
    rx: /\b(luxo|luxuos[oa]|premium|chique|sofisticad[oa]|elegante|dourad[oa]\s+preto|preto\s+e\s+dourado)\b/,
    label: 'Luxo / Preto & Dourado',
    css: `*{box-sizing:border-box}
body{min-height:100dvh;margin:0;padding:36px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Georgia,"Times New Roman",serif;background:radial-gradient(circle at top,#1f1c16,#09090b 68%) !important;color:#fef3c7 !important;text-align:center}
button,.card,section{background:rgba(20,18,14,.9) !important;color:#fde68a !important;border:1px solid rgba(217,119,6,.55) !important;border-radius:14px;padding:16px 26px;box-shadow:0 18px 45px rgba(0,0,0,.55)}
button{background:linear-gradient(135deg,#b45309,#facc15) !important;color:#09090b !important;font-weight:700;cursor:pointer;letter-spacing:.04em}`,
    plainCardCss: `body{font-size:clamp(28px,5.2vw,58px);font-weight:700;letter-spacing:.03em;text-shadow:0 4px 28px rgba(250,204,21,.28)}`,
  },
  {
    id: 'pastel',
    rx: /\b(pastel|fof[oa]|cute|suave|delicad[oa]|kawaii|rosa\s+claro)\b/,
    label: 'Pastel / Suave',
    css: `*{box-sizing:border-box}
body{min-height:100dvh;margin:0;padding:32px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;background:linear-gradient(135deg,#fce7f3 0%,#e0e7ff 50%,#dcfce7 100%) !important;color:#334155 !important;text-align:center}
button,.card,section{background:rgba(255,255,255,.88) !important;color:#475569 !important;border:2px solid #f9a8d4 !important;border-radius:22px;padding:16px 24px;box-shadow:0 14px 30px rgba(244,114,182,.18)}
button{background:#f472b6 !important;color:#fff !important;border:none !important;font-weight:700;cursor:pointer}`,
    plainCardCss: `body{font-size:clamp(26px,5vw,54px);font-weight:800;color:#831843 !important}`,
  },
  {
    id: 'vaporwave',
    rx: /\b(vaporwave|synthwave|retrowave|anos\s*80|outrun)\b/,
    label: 'Synthwave / Vaporwave',
    css: `*{box-sizing:border-box}
body{min-height:100dvh;margin:0;padding:32px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;background:linear-gradient(180deg,#09001b 0%,#2e0249 52%,#f806cc 100%) !important;color:#fef08a !important;text-align:center}
button,.card,section{background:rgba(15,2,36,.78) !important;border:2px solid #00f5d4 !important;border-radius:14px;box-shadow:0 0 22px rgba(0,245,212,.45),0 0 38px rgba(248,6,204,.35);padding:16px 24px}`,
    plainCardCss: `body{font-size:clamp(30px,6vw,62px);font-weight:900;text-transform:uppercase;letter-spacing:.06em;text-shadow:0 0 18px #00f5d4,4px 4px 0 #f806cc}`,
  },
  {
    id: 'minimal',
    rx: /\b(minimalista|clean|limp[oa]|simples\s+e\s+bonit|estilo\s+apple|estilo\s+notion)\b/,
    label: 'Minimalista Clean',
    css: `*{box-sizing:border-box}
body{min-height:100dvh;margin:0;padding:40px 24px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#ffffff !important;color:#0f172a !important;line-height:1.6;text-align:center}
button,.card,section{background:#f8fafc !important;color:#0f172a !important;border:1px solid #e2e8f0 !important;border-radius:12px;padding:14px 22px}
button{background:#0f172a !important;color:#fff !important;border:none !important;font-weight:600;cursor:pointer;transition:opacity .15s}
button:hover{opacity:.88}`,
    plainCardCss: `body{font-size:clamp(28px,5vw,56px);font-weight:700;letter-spacing:-.035em}`,
  },
  {
    id: 'gamer',
    rx: /\b(estilo\s+gamer|tema\s+gamer|rgb|esports)\b/,
    label: 'Gamer RGB',
    css: `*{box-sizing:border-box}
body{min-height:100dvh;margin:0;padding:32px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;background:#020617 !important;color:#f8fafc !important;text-align:center}
button,.card,section{background:#0f172a !important;color:#f8fafc !important;border:2px solid #22d3ee !important;border-radius:14px;box-shadow:0 0 24px rgba(34,211,238,.25),0 0 40px rgba(168,85,247,.18);padding:16px 24px}
button{background:linear-gradient(90deg,#06b6d4,#8b5cf6,#ec4899) !important;border:none !important;color:#fff !important;font-weight:800;cursor:pointer}`,
    plainCardCss: `body{font-size:clamp(30px,6vw,60px);font-weight:900;letter-spacing:.02em;text-shadow:0 0 20px rgba(34,211,238,.7),0 0 40px rgba(168,85,247,.45)}`,
  },
  {
    id: 'modern_default',
    rx: /\b(css\s+bonit[oa]|deixa\s+bonit[oa]|deixar\s+bonit[oa]|fica\s+bonit[oa]|mais\s+bonit[oa]|estiliza\w*|melhora\w*\s+(?:o\s+)?(?:css|design|visual|estilo|aparencia)|aplica\w*\s+(?:um\s+)?(?:css|estilo|design)|coloca\w*\s+(?:um\s+)?(?:css|estilo|design)|adiciona\w*\s+(?:um\s+)?(?:css|estilo|design)|bota\w*\s+(?:um\s+)?(?:css|estilo|design)|css\s+moderno|design\s+moderno|estilo\s+moderno|visual\s+moderno|profissional|corporativ[oa]|deixa\s+top|deixa\s+lindo|capricha\s+no\s+css|capricha\s+no\s+visual)\b/,
    label: 'Moderno & Elegante',
    css: `*{box-sizing:border-box}
body{min-height:100dvh;margin:0;padding:36px 24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:linear-gradient(135deg,#0f172a 0%,#1e293b 50%,#1d4ed8 100%) !important;color:#f8fafc !important;line-height:1.5;text-align:center}
h1,h2,h3{letter-spacing:-.025em;line-height:1.15;margin:0}
button,.btn{background:linear-gradient(135deg,#38bdf8,#6366f1) !important;color:#fff !important;border:none !important;border-radius:12px;padding:12px 24px;font:700 15px system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 28px rgba(56,189,248,.32);transition:transform .18s ease,box-shadow .18s ease}
button:hover,.btn:hover{transform:translateY(-2px);box-shadow:0 16px 34px rgba(99,102,241,.4)}
.card,section,main,article{background:rgba(255,255,255,.07);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:24px 28px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
a{color:#7dd3fc;text-decoration:none}a:hover{text-decoration:underline}`,
    plainCardCss: `body{font-size:clamp(32px,6vw,64px);font-weight:800;letter-spacing:-.03em;text-shadow:0 10px 35px rgba(0,0,0,.4)}`,
  },
];

// =========================================================================
// 2. FONTES (Google-free fallbacks seguros e instantâneos 100% offline)
// =========================================================================
const FONT_MAP = [
  { rx: /\b(mono|monospace|codigo|programador|maquina\s+de\s+escrever|typewriter|terminal|courier)\b/, name: 'Monospace', stack: 'ui-monospace,"Cascadia Code","Fira Code","Courier New",monospace' },
  { rx: /\b(serif|serifada|jornal|classica|livro|elegante|times|georgia)\b/, name: 'Serif Clássica', stack: 'Georgia,"Times New Roman",Times,serif' },
  { rx: /\b(cursiva|manuscrita|caligrafia|escrita\s+a\s+mao|brush)\b/, name: 'Cursiva', stack: '"Segoe Script","Brush Script MT","Apple Chancery",cursive' },
  { rx: /\b(impact|impacto|pesada|grossa|poster|chamativa)\b/, name: 'Impact / Pôster', stack: 'Impact,"Arial Black","Franklin Gothic Heavy",sans-serif' },
  { rx: /\b(comic|quadrinho|divertida|infantil)\b/, name: 'Divertida / Comic', stack: '"Comic Sans MS","Chalkboard SE",cursive,sans-serif' },
  { rx: /\b(pixel|pixelada|retro|arcade|8-?bit)\b/, name: 'Pixel / Arcade', stack: 'ui-monospace,"Courier New",monospace' },
  { rx: /\b(moderna|sans|limpa|clean|arial|inter|jakarta|roboto|helvetica)\b/, name: 'Sans Moderna', stack: 'system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif' },
];

// =========================================================================
// 3. ANIMAÇÕES KEYFRAMES
// =========================================================================
const ANIMATIONS = {
  fade: { label: 'Fade In suave', css: `@keyframes fjFade{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}body>*:not(script):not(style),body{animation:fjFade .8s ease both}@media(prefers-reduced-motion:reduce){*,body{animation:none !important}}` },
  bounce: { label: 'Quicar (Bounce)', css: `@keyframes fjBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-16px)}}h1,h2,p,.card,body{animation:fjBounce 1.1s ease-in-out infinite}@media(prefers-reduced-motion:reduce){*,body{animation:none !important}}` },
  pulse: { label: 'Pulsar (Pulse)', css: `@keyframes fjPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.06);opacity:.88}}h1,h2,button,.card{animation:fjPulse 1.6s ease-in-out infinite}@media(prefers-reduced-motion:reduce){*,body{animation:none !important}}` },
  float: { label: 'Flutuar (Float)', css: `@keyframes fjFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}h1,h2,.card,img{animation:fjFloat 3s ease-in-out infinite}@media(prefers-reduced-motion:reduce){*,body{animation:none !important}}` },
  shake: { label: 'Tremer (Shake)', css: `@keyframes fjShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}h1,h2,button,.card{animation:fjShake .45s ease-in-out infinite}@media(prefers-reduced-motion:reduce){*,body{animation:none !important}}` },
  spin: { label: 'Girar (Spin)', css: `@keyframes fjSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}h1,img,.card{animation:fjSpin 4s linear infinite}@media(prefers-reduced-motion:reduce){*,body{animation:none !important}}` },
  blink: { label: 'Piscar (Blink)', css: `@keyframes fjBlink{0%,100%{opacity:1}50%{opacity:.2}}h1,h2,p,body{animation:fjBlink 1.1s ease-in-out infinite}@media(prefers-reduced-motion:reduce){*,body{animation:none !important}}` },
  gradient_text: { label: 'Texto Gradiente Arco-Íris', css: `@keyframes fjGradText{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}body,h1,h2,p{background:linear-gradient(90deg,#f43f5e,#facc15,#22c55e,#38bdf8,#a855f7,#f43f5e);background-size:300% auto;-webkit-background-clip:text;background-clip:text;color:transparent !important;animation:fjGradText 4s linear infinite}@media(prefers-reduced-motion:reduce){body,h1,h2,p{animation:none !important}}` },
  neon_text: { label: 'Texto Neon Brilhante', css: `@keyframes fjNeon{0%,100%{text-shadow:0 0 8px #00f5d4,0 0 20px #00f5d4,0 0 40px #0ea5e9}50%{text-shadow:0 0 14px #f472b6,0 0 30px #e879f9,0 0 55px #a855f7}}body,h1,h2{color:#ffffff !important;animation:fjNeon 2.4s ease-in-out infinite}body{background:#050214 !important}@media(prefers-reduced-motion:reduce){body,h1,h2{animation:none !important}}` },
  animated_bg: { label: 'Fundo Gradiente Animado', css: `@keyframes fjBgShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}html,body{background:linear-gradient(-45deg,#0f172a,#4f46e5,#ec4899,#06b6d4) !important;background-size:400% 400% !important;animation:fjBgShift 12s ease infinite !important;min-height:100dvh}@media(prefers-reduced-motion:reduce){html,body{animation:none !important}}` },
  glow: { label: 'Brilho (Glow)', css: `body,h1,h2,button,.card{text-shadow:0 0 16px rgba(56,189,248,.8),0 0 32px rgba(129,140,248,.55) !important}` },
  typewriter: { label: 'Efeito Máquina de Escrever', js: `<script id="forja-craft-typewriter">(function(){var target=document.querySelector('h1')||document.querySelector('p')||document.body;var txt=(target.textContent||'').trim();if(!txt||txt.length>240)return;var i=0;var orig=target.textContent;target.textContent='';(function step(){if(i<=orig.length){target.textContent=orig.slice(0,i);i++;setTimeout(step,55);}})();})();</script>` },
};

// =========================================================================
// 4. EFEITOS AMBIENTAIS (estrelas, neve, partículas, bolhas, barra de leitura)
// =========================================================================
function buildParticleCanvas(id, kind) {
  if (kind === 'snow') {
    return `<canvas id="${id}" style="position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9970;"></canvas><script>(function(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;var c=document.getElementById('${id}'),x=c.getContext('2d'),p=[];function s(){c.width=innerWidth;c.height=innerHeight;}s();addEventListener('resize',s);for(var i=0;i<90;i++)p.push({x:Math.random()*c.width,y:Math.random()*c.height,r:1.5+Math.random()*3.5,v:.6+Math.random()*1.8,d:Math.random()*2});(function l(){if(!document.hidden){x.clearRect(0,0,c.width,c.height);x.fillStyle='rgba(255,255,255,.85)';for(var i=0;i<p.length;i++){var o=p[i];x.beginPath();x.arc(o.x,o.y,o.r,0,6.283);x.fill();o.y+=o.v;o.x+=Math.sin(o.y/35+o.d)*.6;if(o.y>c.height+8){o.y=-8;o.x=Math.random()*c.width;}}}requestAnimationFrame(l);})();})();</script>`;
  }
  if (kind === 'stars') {
    return `<canvas id="${id}" style="position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:0;"></canvas><script>(function(){var c=document.getElementById('${id}'),x=c.getContext('2d'),p=[];function s(){c.width=innerWidth;c.height=innerHeight;}s();addEventListener('resize',s);for(var i=0;i<110;i++)p.push({x:Math.random()*c.width,y:Math.random()*c.height,r:.6+Math.random()*1.9,ph:Math.random()*6.28,sp:.01+Math.random()*.03});(function l(){if(!document.hidden){x.clearRect(0,0,c.width,c.height);for(var i=0;i<p.length;i++){var o=p[i];o.ph+=o.sp;x.fillStyle='rgba(255,255,255,'+(0.25+0.7*(0.5+0.5*Math.sin(o.ph))).toFixed(2)+')';x.beginPath();x.arc(o.x,o.y,o.r,0,6.283);x.fill();}}requestAnimationFrame(l);})();})();</script>`;
  }
  if (kind === 'bubbles') {
    return `<canvas id="${id}" style="position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9970;"></canvas><script>(function(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;var c=document.getElementById('${id}'),x=c.getContext('2d'),p=[];function s(){c.width=innerWidth;c.height=innerHeight;}s();addEventListener('resize',s);for(var i=0;i<36;i++)p.push({x:Math.random()*c.width,y:Math.random()*c.height,r:6+Math.random()*20,v:.5+Math.random()*1.4});(function l(){if(!document.hidden){x.clearRect(0,0,c.width,c.height);for(var i=0;i<p.length;i++){var o=p[i];x.strokeStyle='rgba(125,211,252,.5)';x.lineWidth=1.5;x.beginPath();x.arc(o.x,o.y,o.r,0,6.283);x.stroke();o.y-=o.v;if(o.y<-o.r){o.y=c.height+o.r;o.x=Math.random()*c.width;}}}requestAnimationFrame(l);})();})();</script>`;
  }
  return `<canvas id="${id}" style="position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:0;"></canvas><script>(function(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;var c=document.getElementById('${id}'),x=c.getContext('2d'),p=[];function s(){c.width=innerWidth;c.height=innerHeight;}s();addEventListener('resize',s);for(var i=0;i<60;i++)p.push({x:Math.random()*c.width,y:Math.random()*c.height,vx:(Math.random()-.5)*.7,vy:(Math.random()-.5)*.7,r:1.5+Math.random()*2.5});(function l(){if(!document.hidden){x.clearRect(0,0,c.width,c.height);x.fillStyle='rgba(96,165,250,.55)';for(var i=0;i<p.length;i++){var o=p[i];o.x+=o.vx;o.y+=o.vy;if(o.x<0||o.x>c.width)o.vx*=-1;if(o.y<0||o.y>c.height)o.vy*=-1;x.beginPath();x.arc(o.x,o.y,o.r,0,6.283);x.fill();}}requestAnimationFrame(l);})();})();</script>`;
}

// =========================================================================
// 5. ENTRY POINT PRINCIPAL: applyWebCraft
// =========================================================================
export function applyWebCraft(code, prompt, language = 'html') {
  const src = String(code || '');
  const raw = String(prompt || '').trim();
  const norm = normPt(raw);
  if (!raw || (language !== 'html' && language !== 'css')) {
    return { changed: false, code: src, changes: [] };
  }

  let next = src;
  const changes = [];
  const colors = findColors(raw, norm);

  // Garantir meta viewport quando mexer em HTML
  if (language === 'html' && /<\/head>/i.test(next) && !/<meta\s[^>]*name=["']viewport["']/i.test(next)) {
    next = next.replace(/<\/head>/i, `  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n</head>`);
  }

  // --- A) DESIGN PRESETS ("css bonito", "glassmorphism", "brutalista", "luxo", "pastel", "gamer", "minimalista", "vaporwave") ---
  for (const preset of DESIGN_PRESETS) {
    if (preset.rx.test(norm)) {
      const fullCss = isPlainTextHtml(next) ? `${preset.css}\n${preset.plainCardCss}` : preset.css;
      next = upsertStyle(next, 'forja-craft-theme', fullCss, language);
      changes.push(`Estilo visual **${preset.label}** aplicado (tipografia, cores, sombras, espaçamento e responsividade).`);
      break;
    }
  }

  // --- B) TAMANHO DO TEXTO (absoluto px, gigante, enorme, maior, menor, pequeno, 2x) ---
  const pxMatch = raw.match(/\b(?:texto|fonte|letra|tamanho)\b[^0-9]{0,18}(\d{1,3})\s*px\b/i) || (/\b(aumenta|diminui|tamanho|fonte|texto|letra)\b/.test(norm) ? raw.match(/\b(\d{2,3})\s*px\b/i) : null);
  const hasSizeIntent =
    Boolean(pxMatch) ||
    /\b(aumenta\w*|maior|grande|gigante|enorme|bem\s+grande|super\s+grande|diminui\w*|menor|pequen[oa]|minuscul[oa]|dobr[ae]\s+o\s+tamanho|2x|3x)\b/.test(norm) &&
      (/\b(texto|fonte|letra|tamanho|escrita|titulo|frase|palavra)\b/.test(norm) || isPlainTextHtml(next));
  if (hasSizeIntent) {
    let targetPx = null;
    if (pxMatch) {
      targetPx = Math.max(10, Math.min(200, Number(pxMatch[1])));
    } else {
      const currentPx = Number(
        (next.match(/font-size\s*:\s*(\d{2,3})px/i) || [])[1] ||
        (isPlainTextHtml(next) ? 16 : 16)
      );
      if (/\b(gigante|enorme|3x|super\s+grande)\b/.test(norm)) targetPx = Math.min(160, Math.max(64, Math.round(currentPx * 2.5)));
      else if (/\b(2x|dobr[ae]|bem\s+grande)\b/.test(norm)) targetPx = Math.min(140, Math.max(48, Math.round(currentPx * 2)));
      else if (/\b(aumenta\w*|maior|grande)\b/.test(norm)) targetPx = Math.min(120, Math.max(28, currentPx + 12));
      else if (/\b(minuscul[oa])\b/.test(norm)) targetPx = 11;
      else if (/\b(diminui\w*|menor|pequen[oa])\b/.test(norm)) targetPx = Math.max(11, currentPx - 6);
    }
    if (targetPx) {
      next = upsertStyle(
        next,
        'forja-craft-size',
        `html, body { font-size: ${targetPx}px !important; line-height: 1.35 !important; }\nh1 { font-size: ${Math.round(targetPx * 1.35)}px !important; }\np, span, li, div { font-size: inherit; }`,
        language
      );
      changes.push(`Tamanho do texto ajustado para **${targetPx}px**.`);
    }
  }

  // --- C) FAMÍLIA DE FONTE ---
  if (/\b(fonte|tipografia|letra|font)\b/.test(norm)) {
    for (const f of FONT_MAP) {
      if (f.rx.test(norm)) {
        next = upsertStyle(next, 'forja-craft-font', `html, body, button, input, textarea { font-family: ${f.stack} !important; }`, language);
        changes.push(`Fonte alterada para **${f.name}**.`);
        break;
      }
    }
  }

  // --- D) DECORAÇÃO DE TEXTO (negrito, itálico, sublinhado, riscado, maiúsculo, minúsculo, capitalizar, espaçamento, sombra) ---
  const textStyleLines = [];
  if (/\b(tira|remove|sem)\s+(?:o\s+)?negrito\b/.test(norm)) { textStyleLines.push('font-weight: 400 !important;'); changes.push('Negrito removido.'); }
  else if (/\b(negrito|bold|letra\s+grossa)\b/.test(norm)) { textStyleLines.push('font-weight: 800 !important;'); changes.push('Texto em **negrito**.'); }

  if (/\b(tira|remove|sem)\s+(?:o\s+)?italico\b/.test(norm)) { textStyleLines.push('font-style: normal !important;'); changes.push('Itálico removido.'); }
  else if (/\b(italico|italic|inclinad[oa])\b/.test(norm)) { textStyleLines.push('font-style: italic !important;'); changes.push('Texto em **itálico**.'); }

  if (/\b(tira|remove|sem)\s+(?:o\s+)?sublinhado\b/.test(norm)) { textStyleLines.push('text-decoration: none !important;'); changes.push('Sublinhado removido.'); }
  else if (/\b(sublinhad[oa]|underline)\b/.test(norm)) { textStyleLines.push('text-decoration: underline !important; text-underline-offset: 6px;'); changes.push('Texto **sublinhado**.'); }
  else if (/\b(riscad[oa]|tachad[oa]|line-through)\b/.test(norm)) { textStyleLines.push('text-decoration: line-through !important;'); changes.push('Texto **riscado**.'); }

  if (/\b(tudo\s+)?(maiuscul[oa]s?|caixa\s+alta|uppercase)\b/.test(norm)) { textStyleLines.push('text-transform: uppercase !important;'); changes.push('Texto em **MAIÚSCULAS**.'); }
  else if (/\b(tudo\s+)?(minuscul[oa]s?|caixa\s+baixa|lowercase)\b/.test(norm)) { textStyleLines.push('text-transform: lowercase !important;'); changes.push('Texto em **minúsculas**.'); }
  else if (/\b(capitaliz|primeira\s+letra\s+maiuscula)\b/.test(norm)) { textStyleLines.push('text-transform: capitalize !important;'); changes.push('Texto **capitalizado**.'); }

  if (/\b(espacamento\s+(?:entre\s+)?letras|letras?\s+espacad[oa]s?|letter\s*spacing)\b/.test(norm)) {
    textStyleLines.push('letter-spacing: 0.14em !important;');
    changes.push('Espaçamento entre letras ampliado.');
  }
  if (/\b(sombra\s+no\s+texto|texto\s+com\s+sombra|text\s*shadow)\b/.test(norm)) {
    textStyleLines.push('text-shadow: 0 6px 18px rgba(0,0,0,0.45) !important;');
    changes.push('Sombra adicionada ao texto.');
  }
  if (/\b(contorno\s+no\s+texto|borda\s+no\s+texto|text\s*stroke)\b/.test(norm)) {
    textStyleLines.push('-webkit-text-stroke: 1.5px #09090b !important;');
    changes.push('Contorno adicionado ao texto.');
  }
  if (textStyleLines.length) {
    next = upsertStyle(next, 'forja-craft-textfx', `body, h1, h2, h3, p { ${textStyleLines.join(' ')} }`, language);
  }

  // --- E) ALINHAMENTO & CENTRALIZAÇÃO TOTAL ---
  if (/\b(centraliz\w*|no\s+centro|no\s+meio|meio\s+da\s+tela|centro\s+da\s+tela)\b/.test(norm)) {
    next = upsertStyle(
      next,
      'forja-craft-align',
      `html, body { min-height: 100dvh; margin: 0; display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; text-align: center !important; }`,
      language
    );
    changes.push('Conteúdo **centralizado** vertical e horizontalmente na tela.');
  } else if (/\b(alinha\w*\s+(?:o\s+texto\s+|tudo\s+|a\s+pagina\s+|o\s+conteudo\s+)?(?:a|na|para\s+a)\s+direita|joga\s+pra\s+direita|texto\s+(?:a|na)\s+direita)\b/.test(norm)) {
    next = upsertStyle(next, 'forja-craft-align', `body { text-align: right !important; padding: 24px; }`, language);
    changes.push('Texto alinhado à **direita**.');
  } else if (/\b(alinha\w*\s+(?:o\s+texto\s+|tudo\s+|a\s+pagina\s+|o\s+conteudo\s+)?(?:a|na|para\s+a)\s+esquerda|joga\s+pra\s+esquerda|texto\s+(?:a|na)\s+esquerda)\b/.test(norm)) {
    next = upsertStyle(next, 'forja-craft-align', `body { text-align: left !important; padding: 24px; }`, language);
    changes.push('Texto alinhado à **esquerda**.');
  } else if (/\bjustificad[oa]|justificar\b/.test(norm)) {
    next = upsertStyle(next, 'forja-craft-align', `body, p { text-align: justify !important; }`, language);
    changes.push('Texto **justificado**.');
  }

  // --- F) ESPAÇAMENTO / PADDING / BORDA / SOMBRA ---
  if (/\b(mais\s+espaco|aumenta\w*\s+(?:o\s+)?(?:padding|margem|espaco)|respiro)\b/.test(norm)) {
    next = upsertStyle(next, 'forja-craft-space', `body { padding: 48px !important; } section, .card, main, div { padding: 24px; gap: 18px; }`, language);
    changes.push('Espaçamento interno (**padding**) ampliado.');
  } else if (/\b(sem\s+margem|tira\s+a?\s*margem|margin\s*0)\b/.test(norm)) {
    next = upsertStyle(next, 'forja-craft-space', `html, body { margin: 0 !important; padding: 0 !important; }`, language);
    changes.push('Margens removidas (`margin: 0`).');
  }

  if (/\b(coloca|adiciona|bota|com)\s+(?:uma?\s+)?borda\b/.test(norm) && !/\bsem\s+borda\b/.test(norm)) {
    const bCol = colors[0]?.hex || '#38bdf8';
    const bStyle = /\bpontilhad/.test(norm) ? 'dotted' : /\btracejad/.test(norm) ? 'dashed' : /\bdupl/.test(norm) ? 'double' : 'solid';
    next = upsertStyle(next, 'forja-craft-border', `body > *:not(script):not(style):not(canvas), .card, section { border: 3px ${bStyle} ${bCol} !important; border-radius: 16px; padding: 18px 24px; }${isPlainTextHtml(next) ? `\nbody { border: 4px ${bStyle} ${bCol} !important; border-radius: 20px; margin: 16px; padding: 28px; }` : ''}`, language);
    changes.push(`Borda **${bStyle}** (${bCol}) adicionada.`);
  } else if (/\b(sem\s+borda|tira\s+as?\s+bordas?|remove\s+as?\s+bordas?)\b/.test(norm)) {
    next = upsertStyle(next, 'forja-craft-border', `*, body, .card, section, button { border: none !important; }`, language);
    changes.push('Bordas removidas.');
  }

  if (/\b(coloca|adiciona|bota)\s+(?:uma?\s+)?sombra\b/.test(norm) && !/\btexto\b/.test(norm)) {
    next = upsertStyle(next, 'forja-craft-shadow', `button, .card, section, img, canvas { box-shadow: 0 20px 45px rgba(0,0,0,0.35) !important; }`, language);
    changes.push('Sombra suave aplicada.');
  } else if (/\bsem\s+sombra|tira\s+a?\s*sombra\b/.test(norm)) {
    next = upsertStyle(next, 'forja-craft-shadow', `*, body { box-shadow: none !important; text-shadow: none !important; }`, language);
    changes.push('Sombras removidas.');
  }

  // --- G) GRADIENTE DE FUNDO ("fundo gradiente roxo e azul", "degrade") ---
  if (/\b(gradiente|degrade|degradê)\b/.test(norm) && (/\bfundo\b/.test(norm) || !/\b(texto|letra)\s+(?:gradiente|degrade|arco-?iris)\b/.test(norm))) {
    const c1 = colors[0]?.hex || '#4f46e5';
    const c2 = colors[1]?.hex || '#ec4899';
    next = upsertStyle(
      next,
      'forja-craft-bg',
      `html, body { min-height: 100dvh; background: linear-gradient(135deg, ${c1} 0%, ${c2} 100%) !important; color: #ffffff !important; }`,
      language
    );
    changes.push(`Gradiente de fundo aplicado (**${c1} → ${c2}**).`);
  }

  // --- H) FILTROS VISUAIS (preto e branco, sépia, invertido, alto contraste, blur, brilho, rotação) ---
  const filterParts = [];
  if (/\b(preto\s+e\s+branco|grayscale|escala\s+de\s+cinza)\b/.test(norm)) { filterParts.push('grayscale(1)'); changes.push('Filtro **preto e branco** aplicado.'); }
  if (/\bsepia\b/.test(norm)) { filterParts.push('sepia(0.9)'); changes.push('Filtro **sépia** aplicado.'); }
  if (/\b(inverte\w*\s+(?:as\s+)?cores|negativo|invert)\b/.test(norm)) { filterParts.push('invert(1) hue-rotate(180deg)'); changes.push('Cores **invertidas**.'); }
  if (/\b(alto\s+contraste|high\s+contrast)\b/.test(norm)) { filterParts.push('contrast(1.45)'); changes.push('**Alto contraste** aplicado.'); }
  if (/\b(desfocad[oa]|borrad[oa]|efeito\s+blur)\b/.test(norm) && !/\bglass|vidro\b/.test(norm)) { filterParts.push('blur(2px)'); changes.push('Desfoque (**blur**) aplicado.'); }
  if (/\b(mais\s+saturad[oa]|mais\s+vibrante)\b/.test(norm)) { filterParts.push('saturate(1.55)'); changes.push('Saturação aumentada.'); }
  if (/\b(mais\s+brilho|mais\s+luminos[oa])\b/.test(norm)) { filterParts.push('brightness(1.2)'); changes.push('Brilho aumentado.'); }
  if (filterParts.length) {
    next = upsertStyle(next, 'forja-craft-filter', `html { filter: ${filterParts.join(' ')} !important; }`, language);
  }
  if (/\b(espelha\w*|invertida\s+horizontal)\b/.test(norm)) {
    next = upsertStyle(next, 'forja-craft-transform', `body { transform: scaleX(-1); }`, language);
    changes.push('Layout **espelhado** horizontalmente.');
  } else if (/\b(gira\w*|rotaciona\w*)\s+180|de\s+cabeca\s+para\s+baixo\b/.test(norm)) {
    next = upsertStyle(next, 'forja-craft-transform', `body { transform: rotate(180deg); }`, language);
    changes.push('Página girada em **180°**.');
  }

  // --- I) ANIMAÇÕES ---
  const animChecks = [
    ['typewriter', /\b(digitando|maquina\s+de\s+escrever|typewriter)\b/],
    ['gradient_text', /\b(texto\s+gradiente|texto\s+degrade|texto\s+arco-?iris|arco-?iris|texto\s+colorido\s+animado)\b/],
    ['neon_text', /\b(texto\s+neon|neon\s+brilhante|brilho\s+neon)\b/],
    ['animated_bg', /\b(fundo\s+animado|gradiente\s+animado|cores?\s+mudando|rgb\s+fundo)\b/],
    ['fade', /\b(fade\s*in|aparece\w*\s+suave|transicao\s+suave)\b/],
    ['bounce', /\b(quicar|quicando|pular|pulando|bounce)\b/],
    ['pulse', /\b(pulsando|pulsar|pulse|batendo)\b/],
    ['float', /\b(flutuando|flutuar|float)\b/],
    ['shake', /\b(tremendo|tremer|shake)\b/],
    ['spin', /\b(girando|rodando|spin)\b/],
    ['blink', /\b(piscando|piscar|blink)\b/],
    ['glow', /\b(brilhando|efeito\s+glow|coloca\s+brilho)\b/],
  ];
  for (const [key, rx] of animChecks) {
    if (rx.test(norm)) {
      const a = ANIMATIONS[key];
      if (a.css) next = upsertStyle(next, `forja-craft-anim-${key}`, a.css, language);
      if (a.js && language === 'html' && !next.includes(`id="forja-craft-${key}"`)) next = injectBeforeBodyClose(next, a.js);
      changes.push(`Animação **${a.label}** adicionada (respeitando \`prefers-reduced-motion\`).`);
    }
  }

  // --- J) PARTÍCULAS AMBIENTAIS (neve, estrelas, bolhas, partículas) ---
  if (language === 'html') {
    if (/\b(neve|nevando|flocos)\b/.test(norm) && !next.includes('forja-fx-snow')) {
      next = injectBeforeBodyClose(next, buildParticleCanvas('forja-fx-snow', 'snow'));
      changes.push('Efeito de **neve caindo** em Canvas leve adicionado.');
    } else if (/\b(estrelas?\s+no\s+fundo|ceu\s+estrelado|estrelas?\s+piscando|adiciona\s+estrelas)\b/.test(norm) && !next.includes('forja-fx-stars')) {
      next = injectBeforeBodyClose(next, buildParticleCanvas('forja-fx-stars', 'stars'));
      changes.push('Fundo de **estrelas cintilantes** adicionado.');
    } else if (/\b(bolhas?)\b/.test(norm) && !next.includes('forja-fx-bubbles')) {
      next = injectBeforeBodyClose(next, buildParticleCanvas('forja-fx-bubbles', 'bubbles'));
      changes.push('Efeito de **bolhas flutuantes** adicionado.');
    } else if (/\b(particulas?)\b/.test(norm) && !next.includes('forja-fx-particles')) {
      next = injectBeforeBodyClose(next, buildParticleCanvas('forja-fx-particles', 'particles'));
      changes.push('**Partículas flutuantes** leves adicionadas ao fundo.');
    }
  }

  // --- K) COMPONENTES UI PRONTOS (HTML + CSS + JS 100% funcionais) ---
  if (language === 'html') {
    // 1. Adicionar texto / parágrafo extra ("adiciona o texto 'X'", "coloca embaixo 'X'")
    const addTextMatch = raw.match(/(?:adiciona|adicion[ae]|coloca|coloque|bota|bote|insere|insira|escreve|escreva)\s+(?:o\s+|a\s+|um\s+|uma\s+)?(?:novo\s+|nova\s+)?(?:texto|frase|paragrafo|parágrafo|subtitulo|subtítulo)\s*[:\-]?\s*["“'‘`]([^"”'’`]{1,220})["”'’`]/i);
    if (addTextMatch) {
      const txt = escapeHtml(addTextMatch[1]);
      next = injectBeforeBodyClose(next, `<p style="margin:12px 0;font-size:1.05em;line-height:1.6;">${txt}</p>`);
      changes.push(`Texto **"${addTextMatch[1]}"** adicionado à página.`);
    }

    // 2. Navbar / menu no topo
    if (/\b(navbar|menu\s+no\s+topo|barra\s+de\s+navegacao|cabecalho\s+com\s+menu)\b/.test(norm) && !next.includes('forja-ui-nav')) {
      next = upsertStyle(next, 'forja-ui-nav-css', `.fj-nav{position:sticky;top:0;z-index:990;width:100%;display:flex;align-items:center;justify-content:space-between;padding:14px 24px;background:rgba(15,23,42,.92);color:#fff;backdrop-filter:blur(10px);font-family:system-ui,sans-serif}.fj-nav a{color:#cbd5e1;text-decoration:none;margin-left:18px;font-weight:600;font-size:14px}.fj-nav a:hover{color:#fff}`, language);
      next = injectAfterBodyOpen(next, `<nav id="forja-ui-nav" class="fj-nav"><strong>Meu Site</strong><div><a href="#inicio">Início</a><a href="#sobre">Sobre</a><a href="#contato">Contato</a></div></nav>`);
      changes.push('**Menu de navegação (navbar)** fixo no topo adicionado.');
    }

    // 3. Rodapé / Footer
    if (/\b(rodape|footer|copyright)\b/.test(norm) && !next.includes('forja-ui-footer')) {
      const year = new Date().getFullYear();
      next = injectBeforeBodyClose(next, `<footer id="forja-ui-footer" style="width:100%;text-align:center;padding:24px 16px;margin-top:32px;border-top:1px solid rgba(148,163,184,.25);font:13px system-ui,sans-serif;opacity:.85;">© ${year} · Todos os direitos reservados.</footer>`);
      changes.push(`**Rodapé (footer)** com copyright © ${year} adicionado.`);
    }

    // 4. Botão WhatsApp flutuante
    if (/\b(whatsapp|zap|wpp)\b/.test(norm) && !next.includes('forja-ui-wpp')) {
      const phoneMatch = raw.replace(/\D/g, '').match(/\d{10,13}/);
      const phone = phoneMatch ? phoneMatch[0] : '5511999999999';
      next = injectBeforeBodyClose(next, `<a id="forja-ui-wpp" href="https://wa.me/${phone}" target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp" style="position:fixed;right:20px;bottom:20px;z-index:9990;background:#16a34a;color:#fff;padding:12px 18px;border-radius:999px;font:700 14px system-ui,sans-serif;text-decoration:none;box-shadow:0 10px 24px rgba(22,163,74,.45);">💬 WhatsApp</a>`);
      changes.push(`Botão flutuante do **WhatsApp** adicionado (número: \`${phone}\`).`);
    }

    // 5. Botão alternar tema claro/escuro
    if (/\b(alterna\w*\s+tema|troca\w*\s+tema|botao\s+(?:de\s+)?tema|dark\s*\/\s*light|claro\s+e\s+escuro)\b/.test(norm) && !next.includes('forja-ui-theme-toggle')) {
      next = injectBeforeBodyClose(next, `<button id="forja-ui-theme-toggle" type="button" style="position:fixed;top:14px;right:14px;z-index:9992;padding:8px 13px;border-radius:999px;border:1px solid rgba(148,163,184,.4);background:rgba(15,23,42,.85);color:#fff;font:600 12px system-ui,sans-serif;cursor:pointer;">🌙 Tema</button><script>(function(){var k='forja_theme_mode',b=document.getElementById('forja-ui-theme-toggle'),dark=localStorage.getItem(k)==='dark';function apply(){document.documentElement.style.colorScheme=dark?'dark':'light';document.body.style.background=dark?'#0f172a':'#f8fafc';document.body.style.color=dark?'#f8fafc':'#0f172a';b.textContent=dark?'☀️ Claro':'🌙 Escuro';}b.onclick=function(){dark=!dark;try{localStorage.setItem(k,dark?'dark':'light');}catch(e){}apply();};apply();})();</script>`);
      changes.push('Botão **alternar tema claro/escuro** com salvamento no `localStorage` adicionado.');
    }

    // 6. Relógio digital ao vivo
    if (/\b(relogio\s+digital|relogio|hora\s+atual|data\s+e\s+hora)\b/.test(norm) && !next.includes('forja-ui-clock')) {
      next = injectBeforeBodyClose(next, `<div id="forja-ui-clock" role="timer" style="position:fixed;top:14px;left:14px;z-index:9990;padding:8px 14px;border-radius:10px;background:rgba(15,23,42,.86);color:#38bdf8;font:700 16px ui-monospace,monospace;box-shadow:0 8px 20px rgba(0,0,0,.3);"></div><script>(function(){var el=document.getElementById('forja-ui-clock');function t(){el.textContent=new Date().toLocaleTimeString('pt-BR');}t();setInterval(t,1000);})();</script>`);
      changes.push('**Relógio digital ao vivo** (horário PT-BR) adicionado.');
    }

    // 7. Contador interativo (+ / - / zerar)
    if (/\b(contador\s+de\s+cliques?|(?:adiciona|coloca|bota|cria)\s+(?:um\s+|o\s+)?contador)\b/.test(norm) && !next.includes('forja-ui-counter')) {
      next = injectBeforeBodyClose(next, `<div id="forja-ui-counter" style="margin:20px auto;padding:18px;max-width:260px;background:rgba(15,23,42,.9);color:#fff;border-radius:14px;text-align:center;font-family:system-ui,sans-serif;"><div id="fj-cnt-val" style="font-size:36px;font-weight:800;margin-bottom:10px;">0</div><div style="display:flex;gap:8px;justify-content:center;"><button type="button" id="fj-cnt-dec" style="padding:8px 14px;border:none;border-radius:8px;background:#ef4444;color:#fff;font-weight:700;cursor:pointer;">−</button><button type="button" id="fj-cnt-rst" style="padding:8px 14px;border:none;border-radius:8px;background:#475569;color:#fff;font-weight:700;cursor:pointer;">Zerar</button><button type="button" id="fj-cnt-inc" style="padding:8px 14px;border:none;border-radius:8px;background:#10b981;color:#fff;font-weight:700;cursor:pointer;">+</button></div></div><script>(function(){var v=Number(localStorage.getItem('fj_cnt')||0),el=document.getElementById('fj-cnt-val');function u(){el.textContent=v;try{localStorage.setItem('fj_cnt',String(v));}catch(e){}}document.getElementById('fj-cnt-inc').onclick=function(){v++;u();};document.getElementById('fj-cnt-dec').onclick=function(){v--;u();};document.getElementById('fj-cnt-rst').onclick=function(){v=0;u();};u();})();</script>`);
      changes.push('**Contador interativo** (`+`, `−`, `Zerar`, salvo no `localStorage`) adicionado.');
    }

    // 8. Cronômetro
    if (/\b(cronometro|stopwatch)\b/.test(norm) && !next.includes('forja-ui-stopwatch')) {
      next = injectBeforeBodyClose(next, `<div id="forja-ui-stopwatch" style="margin:20px auto;padding:18px;max-width:290px;background:rgba(15,23,42,.92);color:#fff;border-radius:14px;text-align:center;font-family:system-ui,sans-serif;"><div id="fj-sw-val" style="font:800 32px ui-monospace,monospace;margin-bottom:10px;">00:00.0</div><div style="display:flex;gap:8px;justify-content:center;"><button type="button" id="fj-sw-go" style="padding:8px 14px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">Iniciar</button><button type="button" id="fj-sw-rst" style="padding:8px 14px;border:none;border-radius:8px;background:#475569;color:#fff;font-weight:700;cursor:pointer;">Zerar</button></div></div><script>(function(){var t=0,tm=null,v=document.getElementById('fj-sw-val'),b=document.getElementById('fj-sw-go');function f(ms){var m=String(Math.floor(ms/60000)).padStart(2,'0'),s=String(Math.floor((ms%60000)/1000)).padStart(2,'0'),d=Math.floor((ms%1000)/100);return m+':'+s+'.'+d;}b.onclick=function(){if(tm){clearInterval(tm);tm=null;b.textContent='Iniciar';}else{var st=Date.now()-t;tm=setInterval(function(){t=Date.now()-st;v.textContent=f(t);},100);b.textContent='Pausar';}};document.getElementById('fj-sw-rst').onclick=function(){clearInterval(tm);tm=null;t=0;v.textContent='00:00.0';b.textContent='Iniciar';};})();</script>`);
      changes.push('**Cronômetro** funcional (Iniciar / Pausar / Zerar) adicionado.');
    }

    // 9. Formulário de contato
    if (/\b(formulario\s+de\s+contato|form\s+de\s+contato|adiciona\s+um?\s+formulario|caixa\s+de\s+contato)\b/.test(norm) && !next.includes('forja-ui-form')) {
      next = injectBeforeBodyClose(next, `<form id="forja-ui-form" style="margin:24px auto;padding:22px;max-width:420px;background:#ffffff;color:#0f172a;border-radius:16px;box-shadow:0 16px 40px rgba(0,0,0,.18);display:grid;gap:10px;font-family:system-ui,sans-serif;text-align:left;"><h3 style="margin:0 0 4px;">Fale Conosco</h3><input required type="text" placeholder="Seu nome" style="padding:10px;border:1px solid #cbd5e1;border-radius:9px;"/><input required type="email" placeholder="Seu e-mail" style="padding:10px;border:1px solid #cbd5e1;border-radius:9px;"/><textarea required rows="3" placeholder="Sua mensagem" style="padding:10px;border:1px solid #cbd5e1;border-radius:9px;"></textarea><button type="submit" style="padding:11px;border:none;border-radius:9px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">Enviar mensagem</button><div id="fj-form-msg" role="status" aria-live="polite" style="font-size:13px;color:#059669;font-weight:600;"></div></form><script>(function(){var f=document.getElementById('forja-ui-form'),m=document.getElementById('fj-form-msg');f.onsubmit=function(e){e.preventDefault();m.textContent='Mensagem registrada com sucesso! (Demonstração local)';f.reset();};})();</script>`);
      changes.push('**Formulário de contato** validado e acessível adicionado.');
    }

    // 10. Barra de pesquisa
    if (/\b(barra\s+de\s+pesquisa|campo\s+de\s+busca|adiciona\s+busca|pesquisa\s+na\s+pagina)\b/.test(norm) && !next.includes('forja-ui-search')) {
      next = injectAfterBodyOpen(next, `<div id="forja-ui-search" style="max-width:420px;margin:14px auto;padding:0 12px;"><input id="fj-search-inp" type="search" placeholder="🔎 Buscar na página..." style="width:100%;padding:10px 14px;border-radius:999px;border:1px solid #cbd5e1;font:14px system-ui,sans-serif;box-sizing:border-box;"/></div><script>(function(){var i=document.getElementById('fj-search-inp');i.oninput=function(){var q=i.value.toLowerCase().trim();document.querySelectorAll('section,article,.card,li,p').forEach(function(el){if(el.closest('#forja-ui-search'))return;el.style.display=!q||el.textContent.toLowerCase().includes(q)?'':'none';});};})();</script>`);
      changes.push('**Barra de pesquisa** com filtro em tempo real adicionada.');
    }

    // 11. Cards / grade responsiva
    if (/\b(adiciona|coloca|bota|cria)\s+(?:(?:uns?|os|\d+)\s+)?cards?\b|\bcartoes\b/.test(norm) && !next.includes('forja-ui-cards')) {
      next = injectBeforeBodyClose(next, `<section id="forja-ui-cards" style="width:min(960px,100%);margin:24px auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;font-family:system-ui,sans-serif;"><article class="card" style="padding:20px;border-radius:16px;background:rgba(255,255,255,.1);border:1px solid rgba(148,163,184,.25);"><h3>Rápido</h3><p>Carregamento instantâneo e leve.</p></article><article class="card" style="padding:20px;border-radius:16px;background:rgba(255,255,255,.1);border:1px solid rgba(148,163,184,.25);"><h3>Responsivo</h3><p>Perfeito no celular e no desktop.</p></article><article class="card" style="padding:20px;border-radius:16px;background:rgba(255,255,255,.1);border:1px solid rgba(148,163,184,.25);"><h3>Moderno</h3><p>Visual limpo e acessível.</p></article></section>`);
      changes.push('Grade responsiva de **3 cards** adicionada.');
    }

    // 12. FAQ / Accordion nativo
    if (/\b(faq|accordion|sanfona|perguntas\s+frequentes)\b/.test(norm) && !next.includes('forja-ui-faq')) {
      next = injectBeforeBodyClose(next, `<section id="forja-ui-faq" style="width:min(680px,100%);margin:24px auto;display:grid;gap:10px;text-align:left;font-family:system-ui,sans-serif;"><details style="padding:14px 16px;border:1px solid rgba(148,163,184,.35);border-radius:12px;"><summary style="font-weight:700;cursor:pointer;">Como funciona?</summary><p style="margin:8px 0 0;opacity:.85;">Tudo roda diretamente no navegador, sem depender de servidores externos.</p></details><details style="padding:14px 16px;border:1px solid rgba(148,163,184,.35);border-radius:12px;"><summary style="font-weight:700;cursor:pointer;">Funciona no celular?</summary><p style="margin:8px 0 0;opacity:.85;">Sim! O layout é responsivo e se adapta a qualquer tela.</p></details></section>`);
      changes.push('Bloco **FAQ / Accordion** semântico (`<details>`) adicionado.');
    }

    // 13. Abas / Tabs
    if (/\b(abas|tabs)\b/.test(norm) && /\b(adiciona|coloca|bota|cria)\b/.test(norm) && !next.includes('forja-ui-tabs')) {
      next = injectBeforeBodyClose(next, `<section id="forja-ui-tabs" style="width:min(640px,100%);margin:24px auto;font-family:system-ui,sans-serif;"><div role="tablist" style="display:flex;gap:8px;margin-bottom:10px;"><button type="button" data-tab="0" style="padding:8px 14px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">Visão Geral</button><button type="button" data-tab="1" style="padding:8px 14px;border:none;border-radius:8px;background:#334155;color:#fff;font-weight:700;cursor:pointer;">Detalhes</button><button type="button" data-tab="2" style="padding:8px 14px;border:none;border-radius:8px;background:#334155;color:#fff;font-weight:700;cursor:pointer;">Contato</button></div><div id="fj-tab-body" style="padding:16px;border:1px solid rgba(148,163,184,.35);border-radius:12px;text-align:left;">Conteúdo da aba <strong>Visão Geral</strong>.</div></section><script>(function(){var msgs=['Conteúdo da aba Visão Geral.','Detalhes e especificações técnicas.','Entre em contato pelo formulário abaixo.'],b=document.getElementById('fj-tab-body'),btns=document.querySelectorAll('#forja-ui-tabs [data-tab]');btns.forEach(function(bt){bt.onclick=function(){var i=Number(bt.dataset.tab);b.textContent=msgs[i];btns.forEach(function(x,idx){x.style.background=idx===i?'#2563eb':'#334155';});};});})();</script>`);
      changes.push('Componente de **abas (Tabs)** interativo adicionado.');
    }

    // 14. Avaliação por estrelas
    if (/\b(avaliacao|rating|estrelas?)\b/.test(norm) && !/\b(no\s+fundo|ceu\s+estrelado|piscando|adiciona\s+estrelas)\b/.test(norm) && !next.includes('forja-ui-stars')) {
      next = injectBeforeBodyClose(next, `<div id="forja-ui-stars" style="margin:20px auto;text-align:center;font-family:system-ui,sans-serif;"><div id="fj-st-row" style="font-size:28px;cursor:pointer;letter-spacing:4px;"></div><div id="fj-st-lbl" style="font-size:13px;opacity:.85;">Clique para avaliar</div></div><script>(function(){var r=document.getElementById('fj-st-row'),l=document.getElementById('fj-st-lbl'),v=0;function draw(n){r.replaceChildren();for(var i=1;i<=5;i++){(function(k){var s=document.createElement('span');s.textContent=k<=n?'★':'☆';s.style.color=k<=n?'#facc15':'#94a3b8';s.onclick=function(){v=k;draw(v);l.textContent='Avaliação: '+v+'/5 estrelas';};r.appendChild(s);})(i);}}draw(0);})();</script>`);
      changes.push('Componente de **avaliação por estrelas (1–5)** adicionado.');
    }

    // 15. Barra de leitura no topo
    if (/\b(barra\s+de\s+leitura|barra\s+de\s+progresso\s+no\s+topo|progresso\s+de\s+scroll)\b/.test(norm) && !next.includes('forja-ui-readbar')) {
      next = injectAfterBodyOpen(next, `<div id="forja-ui-readbar" style="position:fixed;top:0;left:0;height:4px;width:0%;background:linear-gradient(90deg,#38bdf8,#a855f7,#ec4899);z-index:9999;pointer-events:none;"></div><script>(function(){var b=document.getElementById('forja-ui-readbar');addEventListener('scroll',function(){var h=document.documentElement.scrollHeight-innerHeight;b.style.width=(h>0?Math.min(100,(scrollY/h)*100):0)+'%';},{passive:true});})();</script>`);
      changes.push('**Barra de progresso de leitura** no topo adicionada.');
    }

    // 16. Botão Copiar texto
    if (/\b(botao\s+copiar|copiar\s+texto|copiar\s+link)\b/.test(norm) && !next.includes('forja-ui-copy')) {
      next = injectBeforeBodyClose(next, `<button id="forja-ui-copy" type="button" style="position:fixed;bottom:16px;left:16px;z-index:9990;padding:9px 14px;border:none;border-radius:10px;background:#2563eb;color:#fff;font:700 12px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.3);">📋 Copiar texto</button><script>(function(){var b=document.getElementById('forja-ui-copy');b.onclick=function(){var t=(document.body.innerText||'').trim();if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){b.textContent='✓ Copiado!';setTimeout(function(){b.textContent='📋 Copiar texto';},1800);});};})();</script>`);
      changes.push('Botão **Copiar texto** (`Clipboard API`) adicionado.');
    }

    // 17. Spinner / Loading
    if (/\b(spinner|loading|carregando)\b/.test(norm) && !next.includes('forja-ui-spinner')) {
      next = upsertStyle(next, 'forja-ui-spinner-css', `@keyframes fjSpinLoad{to{transform:rotate(360deg)}}#forja-ui-spinner{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,.85);transition:opacity .4s}#forja-ui-spinner .ring{width:46px;height:46px;border:4px solid rgba(255,255,255,.2);border-top-color:#38bdf8;border-radius:50%;animation:fjSpinLoad .8s linear infinite}`, language);
      next = injectAfterBodyOpen(next, `<div id="forja-ui-spinner"><div class="ring"></div></div><script>(function(){var s=document.getElementById('forja-ui-spinner');setTimeout(function(){s.style.opacity='0';setTimeout(function(){s.remove();},420);},700);})();</script>`);
      changes.push('Tela curta de **carregamento (spinner)** adicionada.');
    }

    // 18. Botão bonito genérico
    if (/\b(adiciona|coloca|bota|cria)\s+(?:um\s+)?botao\s+bonit[oa]\b/.test(norm) && !next.includes('forja-ui-cta')) {
      const lblMatch = raw.match(/["“'‘`]([^"”'’`]{1,40})["”'’`]/);
      const lbl = escapeHtml(lblMatch ? lblMatch[1] : 'Começar agora');
      next = injectBeforeBodyClose(next, `<button id="forja-ui-cta" type="button" style="margin:18px auto;padding:13px 28px;border:none;border-radius:999px;background:linear-gradient(135deg,#2563eb,#ec4899);color:#fff;font:700 15px system-ui,sans-serif;cursor:pointer;box-shadow:0 14px 30px rgba(236,72,153,.35);display:inline-block;">${lbl}</button>`);
      changes.push(`Botão estilizado **"${lbl}"** adicionado.`);
    }

    // 19. Banner de Cookies
    if (/\bcookies?\b/.test(norm) && !next.includes('forja-ui-cookies')) {
      next = injectBeforeBodyClose(next, `<div id="forja-ui-cookies" style="position:fixed;bottom:14px;left:14px;right:14px;max-width:520px;margin:0 auto;z-index:9993;background:#0f172a;color:#f8fafc;padding:14px 18px;border-radius:14px;border:1px solid #334155;display:flex;align-items:center;justify-content:space-between;gap:12px;font:13px system-ui,sans-serif;box-shadow:0 16px 40px rgba(0,0,0,.45);"><span>Usamos apenas armazenamento local para salvar suas preferências.</span><button type="button" id="fj-ck-ok" style="padding:7px 14px;border:none;border-radius:8px;background:#22c55e;color:#052e16;font-weight:700;cursor:pointer;flex-shrink:0;">Entendi</button></div><script>(function(){var b=document.getElementById('forja-ui-cookies');if(localStorage.getItem('fj_ck_ok')==='1'){b.remove();return;}document.getElementById('fj-ck-ok').onclick=function(){try{localStorage.setItem('fj_ck_ok','1');}catch(e){}b.remove();};})();</script>`);
      changes.push('Banner de **aviso de cookies/privacidade** adicionado.');
    }

    // 20. Lista de Tarefas (To-Do)
    if (/\b(lista\s+de\s+tarefas|to-?do)\b/.test(norm) && !next.includes('forja-ui-todo')) {
      next = injectBeforeBodyClose(next, `<section id="forja-ui-todo" style="margin:24px auto;padding:18px;max-width:400px;background:#0f172a;color:#f8fafc;border-radius:14px;font-family:system-ui,sans-serif;text-align:left;"><h3 style="margin:0 0 10px;">Minhas Tarefas</h3><div style="display:flex;gap:8px;margin-bottom:10px;"><input id="fj-td-inp" type="text" placeholder="Nova tarefa..." style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#fff;"/><button type="button" id="fj-td-add" style="padding:8px 12px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">+</button></div><ul id="fj-td-list" style="list-style:none;padding:0;margin:0;display:grid;gap:6px;"></ul></section><script>(function(){var k='fj_todo_v1',arr=[];try{arr=JSON.parse(localStorage.getItem(k)||'[]');}catch(e){}var ul=document.getElementById('fj-td-list'),inp=document.getElementById('fj-td-inp');function save(){try{localStorage.setItem(k,JSON.stringify(arr));}catch(e){}}function render(){ul.replaceChildren();arr.forEach(function(it,i){var li=document.createElement('li');Object.assign(li.style,{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'7px 10px',background:'#1e293b',borderRadius:'8px'});var sp=document.createElement('span');sp.textContent=it.t;sp.style.textDecoration=it.d?'line-through':'none';sp.style.cursor='pointer';sp.onclick=function(){arr[i].d=!arr[i].d;save();render();};var dl=document.createElement('button');dl.type='button';dl.textContent='×';Object.assign(dl.style,{border:'none',background:'transparent',color:'#f87171',fontSize:'18px',cursor:'pointer'});dl.onclick=function(){arr.splice(i,1);save();render();};li.append(sp,dl);ul.appendChild(li);});}document.getElementById('fj-td-add').onclick=function(){var v=inp.value.trim();if(!v)return;arr.push({t:v,d:false});inp.value='';save();render();};render();})();</script>`);
      changes.push('**Lista de tarefas (To-Do)** persistente no `localStorage` adicionada.');
    }

    // 21. Imagens arredondadas / avatar circular
    if (/\b(arredonda\w*\s+imag|avatar\s+circular|imag\w*\s+redond)\b/.test(norm)) {
      next = upsertStyle(next, 'forja-craft-img', `img { border-radius: 50% !important; object-fit: cover !important; }`, language);
      changes.push('Imagens arredondadas em formato circular.');
    }

    // 22. Scroll suave
    if (/\b(scroll\s+suave|rolagem\s+suave)\b/.test(norm)) {
      next = upsertStyle(next, 'forja-craft-scroll', `html { scroll-behavior: smooth; }`, language);
      changes.push('Rolagem suave (`scroll-behavior: smooth`) ativada.');
    }
  }

  return {
    changed: changes.length > 0 && next !== src,
    code: next,
    changes,
  };
}
