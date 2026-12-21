// Forja — Construtor Universal de Jogos 2D (Funciona até para ideias "nada a ver"!)
// Pure ES Module — compartilhado entre /src/engine/synthesizer.ts e /api/_devIaCore.js.
import { findSpriteForPrompt, generateSvgVariant } from './_svgCatalog.js';

function normPt(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pickPaletteFromPrompt(norm) {
  if (/deserto|metal\s*slug|areia|guerra|militar|soldad/.test(norm)) {
    return { id: 'desert', sky1: '#7c2d12', sky2: '#f59e0b', ground: '#92400e', accent: '#facc15', hud: '#fde68a', enemyPal: 'rebel', heroPal: 'metalslug' };
  }
  if (/neve|gelo|artico|inverno/.test(norm)) {
    return { id: 'arctic', sky1: '#0f172a', sky2: '#38bdf8', ground: '#e2e8f0', accent: '#0ea5e9', hud: '#e0f2fe', enemyPal: 'crimson', heroPal: 'arctic' };
  }
  if (/floresta|selva|natureza|fazenda|mato/.test(norm)) {
    return { id: 'jungle', sky1: '#052e16', sky2: '#15803d', ground: '#3f6212', accent: '#a3e635', hud: '#ecfccb', enemyPal: 'lava', heroPal: 'emerald' };
  }
  if (/zumbi|zombie|terror|cemiterio|assombra|noite/.test(norm)) {
    return { id: 'horror', sky1: '#09090b', sky2: '#312e81', ground: '#18181b', accent: '#22c55e', hud: '#bbf7d0', enemyPal: 'zombie', heroPal: 'swat' };
  }
  if (/espaco|galaxia|marte|marciano|alien|ufo|ovni|lua/.test(norm)) {
    return { id: 'space', sky1: '#020617', sky2: '#3b0764', ground: '#1e1b4b', accent: '#38bdf8', hud: '#e0f2fe', enemyPal: 'toxic', heroPal: 'cyber' };
  }
  if (/neon|cyber|futuro|cidade|retro/.test(norm)) {
    return { id: 'cyber', sky1: '#090218', sky2: '#4c1d95', ground: '#111827', accent: '#00f5d4', hud: '#a5f3fc', enemyPal: 'crimson', heroPal: 'cyber' };
  }
  if (/praia|mar|pirata|ilha|barco|oceano/.test(norm)) {
    return { id: 'ocean', sky1: '#0369a1', sky2: '#38bdf8', ground: '#0c4a6e', accent: '#facc15', hud: '#fef9c3', enemyPal: 'pirate', heroPal: 'swat' };
  }
  if (/lava|vulcao|inferno|fogo|dragao/.test(norm)) {
    return { id: 'lava', sky1: '#170505', sky2: '#991b1b', ground: '#450a0a', accent: '#fb923c', hud: '#fed7aa', enemyPal: 'shadow', heroPal: 'gold' };
  }
  return { id: 'arcade', sky1: '#0f172a', sky2: '#1d4ed8', ground: '#1e293b', accent: '#facc15', hud: '#f8fafc', enemyPal: 'crimson', heroPal: 'swat' };
}

export function detectUniversalGenre(prompt) {
  const n = normPt(prompt);
  if (/\b(metal\s*slug|run\s*and\s*gun|soldadinh?o?s?|soldado|guerra|exercito|tanque|bunker|contra|tiro\s+lateral|acao\s+lateral|commando)\b/.test(n)) {
    return 'run_and_gun';
  }
  if (/\b(zumbi|zombie|sobrevivencia|horda|vampire\s*survivors|arena|cercado|onda\s+de\s+inimigos)\b/.test(n)) {
    return 'arena_survival';
  }
  if (/\b(corrida|correr\s+de\s+carro|carro|moto|barco|pilota|estrada|pista|formula|racer|drift|speed)\b/.test(n)) {
    return 'racer';
  }
  if (/\b(pegar|coletar|capturar|cair|caindo|chove|chuva\s+de|apanhar)\b/.test(n)) {
    return 'catcher';
  }
  if (/\b(plataforma|pular\s+plataforma|mario|aventura|parkour|castelo|masmorra|ninja|cavaleiro|mago)\b/.test(n)) {
    return 'platformer';
  }
  if (/\b(voar|voando|passaro|pombo|aviao|jato|helicoptero|flappy|desviar\s+de\s+canos)\b/.test(n) && !/\b(atir|jogando|bomba|pizza|missil|laser|tiro)\b/.test(n)) {
    return 'flappy';
  }
  if (/\b(atir|tiro|jogando|lancando|shooter|nave|alien|marciano|invasor|metralha|foguete|laser|canhao|batalha|luta|lutar|contra\s+)\b/.test(n)) {
    return 'shooter';
  }
  if (/\b(correr|runner|pular|desviar|infinito)\b/.test(n)) {
    return 'runner';
  }
  return 'run_and_gun';
}

function extractEntities(prompt) {
  const n = normPt(prompt);
  // Tenta extrair "de X jogando Y em Z" / "de X contra Z"
  let heroHint = n;
  let projHint = '';
  let enemyHint = '';

  const throwingMatch = n.match(/(?:de|com)\s+([a-z\s]{2,25}?)\s+(?:jogando|atirando|lancando|chutando|cuspindo)\s+([a-z\s]{2,20}?)\s+(?:em|no|na|nos|nas|contra)\s+([a-z\s]{2,25})/);
  const vsMatch = n.match(/(?:de|com)\s+([a-z\s]{2,25}?)\s+(?:contra|vs|x|enfrentando|lutando\s+com)\s+([a-z\s]{2,25})/);
  if (throwingMatch) {
    heroHint = throwingMatch[1];
    projHint = throwingMatch[2];
    enemyHint = throwingMatch[3];
  } else if (vsMatch) {
    heroHint = vsMatch[1];
    enemyHint = vsMatch[2];
  }

  return { heroHint, projHint, enemyHint };
}

function makeTitle(prompt, genre) {
  const cleaned = String(prompt || '')
    .replace(/^(faz|faze|faca|fazer|cria|crie|criar|gera|gere|gerar|monta|monte|montar|me\s+faz|quero|queria|bota)\s+(?:um|uma)?\s*/i, '')
    .replace(/^(jogo|game|joguinho)\s+(?:estilo|tipo|de|do|da|dos|das|sobre|com)?\s*/i, '')
    .trim();
  if (cleaned.length >= 3 && cleaned.length <= 52) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  const labels = {
    run_and_gun: 'Operação Metal Slug',
    shooter: 'Batalha Arcade',
    arena_survival: 'Sobrevivência na Horda',
    racer: 'Corrida Turbo',
    catcher: 'Chuva de Itens',
    platformer: 'Aventura de Plataforma',
    flappy: 'Voo Radical',
    runner: 'Corrida Infinita',
  };
  return labels[genre] || 'Jogo Arcade Forja';
}

export function buildUniversalGame(prompt, mode = 'single') {
  const t0 = Date.now();
  const norm = normPt(prompt);
  const genre = detectUniversalGenre(prompt);
  const pal = pickPaletteFromPrompt(norm);
  const { heroHint, projHint, enemyHint } = extractEntities(prompt);
  const title = makeTitle(prompt, genre);

  const heroFallback =
    genre === 'racer'
      ? norm.includes('moto') ? 'motorcycle' : 'race_car'
      : genre === 'run_and_gun'
        ? norm.includes('tanque') ? 'metal_slug_tank' : 'commando'
        : genre === 'shooter'
          ? 'spaceship'
          : genre === 'flappy'
            ? 'pigeon'
            : genre === 'platformer'
              ? 'ninja'
              : 'soldier_helmet';

  const enemyFallback =
    genre === 'run_and_gun'
      ? 'soldier_helmet'
      : genre === 'arena_survival'
        ? 'zombie'
        : genre === 'racer'
          ? 'barrel'
          : 'alien_mars';

  const heroSprite = findSpriteForPrompt(heroHint, heroFallback, {
    palette: pal.heroPal,
    weapon: genre === 'run_and_gun' ? 'rifle' : genre === 'platformer' ? 'sword' : 'none',
    pose: genre === 'run_and_gun' ? 'shoot' : 'idle',
  });
  const enemySprite = findSpriteForPrompt(enemyHint || (genre === 'run_and_gun' ? 'soldado rebelde' : norm), enemyFallback, {
    palette: pal.enemyPal,
    weapon: genre === 'run_and_gun' ? 'rifle' : 'none',
    flip: true,
  });
  const bossSprite = findSpriteForPrompt(
    genre === 'run_and_gun' ? 'mech tanque boss' : enemyHint,
    genre === 'run_and_gun' ? 'metal_slug_tank' : 'mech_boss',
    { palette: 'crimson', fx: 'aura', flip: true }
  );
  const projSprite = projHint
    ? findSpriteForPrompt(projHint, 'rocket_proj', { palette: 'gold' })
    : generateSvgVariant({
        archetype: /pizza/.test(norm) ? 'pizza' : /sushi/.test(norm) ? 'sushi' : /bomba|granada/.test(norm) ? 'bomb' : 'rocket_proj',
        palette: 'gold',
      });
  const pickupSprite = generateSvgVariant({
    archetype: /pizza/.test(norm) ? 'pizza' : /sushi/.test(norm) ? 'sushi' : /hamburguer|burger/.test(norm) ? 'burger' : /vida|medico/.test(norm) ? 'medkit' : 'coin',
    palette: 'gold',
    fx: 'sparkle',
  });
  const propSprite = generateSvgVariant({
    archetype: pal.id === 'desert' ? 'cactus' : pal.id === 'ocean' ? 'palm' : 'crate',
    palette: pal.enemyPal,
  });
  const boomSprite = generateSvgVariant({ archetype: 'explosion', palette: 'lava', fx: 'glow' });

  const cfg = {
    title,
    genre,
    sky1: pal.sky1,
    sky2: pal.sky2,
    ground: pal.ground,
    accent: pal.accent,
    hud: pal.hud,
    heroSrc: heroSprite.dataUri,
    enemySrc: enemySprite.dataUri,
    bossSrc: bossSprite.dataUri,
    projSrc: projSprite.dataUri,
    pickupSrc: pickupSprite.dataUri,
    propSrc: propSprite.dataUri,
    boomSrc: boomSprite.dataUri,
    hiKey: `forja_ug_${genre}_hi`,
    controlsHint:
      genre === 'run_and_gun'
        ? 'A/D ou ←/→ mover · W/↑ pular · Espaço atirar · G granada · P pausar'
        : genre === 'arena_survival'
          ? 'WASD/Setas mover · Mouse/Clique atirar · P pausar'
          : genre === 'racer'
            ? '←/→ ou A/D desviar · Espaço nitro · P pausar'
            : genre === 'flappy'
              ? 'Espaço / Clique para voar · P pausar'
              : genre === 'catcher'
                ? '←/→ ou Mouse mover · Pegue itens e desvie dos perigos · P pausar'
                : '←/→ mover · ↑/W pular · Espaço atirar · P pausar',
  };

  const cssCode = `:root{--bg:${pal.sky1};--surface:#0f172a;--primary:${pal.accent};--text:#f8fafc}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:system-ui,-apple-system,sans-serif;background:radial-gradient(circle at top,${pal.sky2}44,${pal.sky1} 70%);color:#f8fafc;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:14px}
.shell{width:100%;max-width:760px;background:rgba(15,23,42,.92);border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:14px;box-shadow:0 24px 60px rgba(0,0,0,.55)}
.hud{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}
.hud-title{font-size:15px;color:${pal.accent};display:flex;align-items:center;gap:8px}
.hud-stats{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.stage{position:relative;border-radius:12px;overflow:hidden;border:2px solid rgba(255,255,255,.15)}
canvas{display:block;width:100%;height:auto;background:${pal.sky1};touch-action:none}
.overlay{position:absolute;inset:0;background:rgba(2,6,23,.82);backdrop-filter:blur(5px);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;gap:10px}
.overlay.hidden{display:none}
.overlay img{width:76px;height:76px;image-rendering:pixelated}
.overlay h2{font-size:28px;font-weight:900;letter-spacing:.5px}
.overlay p{color:#cbd5e1;font-size:14px;max-width:380px}
.btn{background:${pal.accent};color:#09090b;border:none;border-radius:11px;padding:11px 24px;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 8px 24px ${pal.accent}55}
.btn:hover{filter:brightness(1.08)}
.btn-ghost{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer}
.bar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;font-size:12px;color:#cbd5e1}
.touch{display:flex;gap:6px;margin-top:8px;justify-content:center;flex-wrap:wrap}
.tbtn{min-width:44px;height:38px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font-weight:800;font-size:13px;cursor:pointer;touch-action:none}`;

  const htmlBody = `<main class="shell">
  <header class="hud">
    <div class="hud-title"><span>🎮</span><span>${escapeHtml(title)}</span></div>
    <div class="hud-stats">
      <span>❤️ <b id="lv">5</b></span>
      <span>⭐ <b id="sc">0</b></span>
      <span>🌊 <b id="wv">1</b></span>
      <span>🏆 <b id="hi">0</b></span>
      <button type="button" id="btnPause" class="btn-ghost">⏸ P</button>
      <button type="button" id="btnSound" class="btn-ghost">🔊</button>
    </div>
  </header>
  <div class="stage">
    <canvas id="c" width="720" height="420"></canvas>
    <div id="ovStart" class="overlay">
      <img src="${heroSprite.dataUri}" alt="Herói" />
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(cfg.controlsHint)}</p>
      <button type="button" id="btnPlay" class="btn">▶ JOGAR</button>
    </div>
    <div id="ovPause" class="overlay hidden">
      <h2>PAUSADO</h2>
      <p>Aperte P ou clique abaixo para continuar.</p>
      <button type="button" id="btnResume" class="btn">▶ Continuar</button>
    </div>
    <div id="ovOver" class="overlay hidden">
      <h2 style="color:#ef4444">☠️ GAME OVER</h2>
      <p id="goStats">Pontuação: 0</p>
      <button type="button" id="btnRetry" class="btn" style="background:#ef4444;color:#fff">↻ Jogar novamente</button>
    </div>
  </div>
  <div class="bar">
    <span>${escapeHtml(cfg.controlsHint)}</span>
    <span style="opacity:.7">Sprites SVG combinatórios · Offline</span>
  </div>
  <div class="touch" aria-label="Controles touch">
    <button type="button" class="tbtn" data-key="ArrowLeft">◀</button>
    <button type="button" class="tbtn" data-key="ArrowUp">▲</button>
    <button type="button" class="tbtn" data-key="ArrowDown">▼</button>
    <button type="button" class="tbtn" data-key="ArrowRight">▶</button>
    <button type="button" class="tbtn" data-key="Space" style="padding:0 14px">🔥 AÇÃO</button>
    <button type="button" class="tbtn" data-key="KeyG" style="padding:0 12px">💣</button>
  </div>
</main>`;

  const jsCode = `(()=>{
const CFG = ${JSON.stringify(cfg)};
const c = document.getElementById('c'), ctx = c.getContext('2d');
const W = c.width, H = c.height, GROUND_Y = H - 64;
const scEl = document.getElementById('sc'), lvEl = document.getElementById('lv'), wvEl = document.getElementById('wv'), hiEl = document.getElementById('hi');
const ovStart = document.getElementById('ovStart'), ovPause = document.getElementById('ovPause'), ovOver = document.getElementById('ovOver'), goStats = document.getElementById('goStats');

const loadImg = (src) => { const im = new Image(); im.src = src; return im; };
const IM = {
  hero: loadImg(CFG.heroSrc),
  enemy: loadImg(CFG.enemySrc),
  boss: loadImg(CFG.bossSrc),
  proj: loadImg(CFG.projSrc),
  pickup: loadImg(CFG.pickupSrc),
  prop: loadImg(CFG.propSrc),
  boom: loadImg(CFG.boomSrc),
};

let soundOn = true;
const beep = (freq, dur = 0.08, type = 'square', vol = 0.04) => {
  if (!soundOn) return;
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = vol;
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  } catch {}
};

let state = 'start'; // start | play | pause | over
let score = 0, lives = 5, wave = 1, hiScore = Number(localStorage.getItem(CFG.hiKey) || 0);
let keys = {}, mouse = { x: W * 0.7, y: H * 0.5, down: false };
let scroll = 0, frame = 0, shake = 0, spawnTick = 0, cd = 0, grenadeCd = 0, invuln = 0;
let player = { x: 110, y: GROUND_Y - 56, vx: 0, vy: 0, w: 54, h: 54, onGround: true, facing: 1 };
let bullets = [], ebullets = [], enemies = [], pickups = [], parts = [], booms = [], platforms = [];
let boss = null;
hiEl.textContent = String(hiScore);

const makePlatforms = () => {
  platforms = CFG.genre === 'platformer' || CFG.genre === 'run_and_gun'
    ? [
        { x: 180, y: GROUND_Y - 95, w: 130, h: 14 },
        { x: 390, y: GROUND_Y - 145, w: 130, h: 14 },
        { x: 560, y: GROUND_Y - 88, w: 120, h: 14 },
      ]
    : [];
};

const resetGame = () => {
  score = 0; lives = 5; wave = 1; frame = 0; shake = 0; spawnTick = 0; cd = 0; grenadeCd = 0; invuln = 0;
  bullets = []; ebullets = []; enemies = []; pickups = []; parts = []; booms = []; boss = null;
  player = {
    x: CFG.genre === 'arena_survival' || CFG.genre === 'racer' || CFG.genre === 'catcher' ? W / 2 - 27 : 96,
    y: CFG.genre === 'arena_survival' ? H / 2 - 27 : CFG.genre === 'shooter' || CFG.genre === 'racer' || CFG.genre === 'catcher' ? H - 84 : GROUND_Y - 56,
    vx: 0, vy: 0, w: 54, h: 54, onGround: true, facing: 1,
  };
  makePlatforms();
  scEl.textContent = '0'; lvEl.textContent = String(lives); wvEl.textContent = '1';
  ovStart.classList.add('hidden'); ovPause.classList.add('hidden'); ovOver.classList.add('hidden');
  state = 'play';
  beep(520, 0.08, 'triangle', 0.05);
};

const triggerGameOver = () => {
  if (state === 'over') return;
  state = 'over';
  if (score > hiScore) { hiScore = score; try { localStorage.setItem(CFG.hiKey, String(hiScore)); } catch {} hiEl.textContent = String(hiScore); }
  goStats.textContent = 'Pontuação: ' + score + ' · Onda: ' + wave + ' · Recorde: ' + hiScore;
  ovOver.classList.remove('hidden');
  beep(260, 0.14, 'sawtooth', 0.06);
  setTimeout(() => beep(170, 0.22, 'sawtooth', 0.06), 140);
};

const boom = (x, y, col = '#facc15', n = 14) => {
  shake = Math.min(10, shake + 4);
  booms.push({ x, y, r: 10, life: 1 });
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 5;
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: 4 + Math.random() * 5, c: i % 2 ? col : '#ef4444', life: 1 });
  }
  beep(140, 0.1, 'sawtooth', 0.045);
};

const damagePlayer = () => {
  if (invuln > 0 || window.__FORJA_GOD_MODE__) return;
  lives--; invuln = 55; shake = 8; lvEl.textContent = String(Math.max(0, lives));
  boom(player.x + player.w / 2, player.y + player.h / 2, '#ef4444', 10);
  if (lives <= 0) triggerGameOver();
};

const shoot = (isGrenade = false) => {
  if (state !== 'play') return;
  const cx = player.x + player.w / 2, cy = player.y + player.h / 2;
  if (CFG.genre === 'arena_survival') {
    const ang = Math.atan2(mouse.y - cy, mouse.x - cx);
    bullets.push({ x: cx, y: cy, vx: Math.cos(ang) * 9.5, vy: Math.sin(ang) * 9.5, r: isGrenade ? 12 : 9, dmg: isGrenade ? 4 : 1, grav: 0 });
  } else if (CFG.genre === 'shooter' || CFG.genre === 'racer') {
    bullets.push({ x: cx, y: player.y, vx: 0, vy: -10, r: 10, dmg: 1, grav: 0 });
  } else {
    bullets.push({
      x: cx + player.facing * 20,
      y: cy - (isGrenade ? 8 : 2),
      vx: player.facing * (isGrenade ? 7.5 : 10.5),
      vy: isGrenade ? -8.5 : 0,
      r: isGrenade ? 14 : 9,
      dmg: isGrenade ? 5 : 1,
      grav: isGrenade ? 0.38 : 0,
    });
  }
  beep(isGrenade ? 210 : 660, 0.05, isGrenade ? 'sawtooth' : 'square', 0.03);
};

const spawnEnemy = () => {
  const g = CFG.genre;
  if (g === 'run_and_gun' || g === 'platformer' || g === 'runner') {
    const onAir = g !== 'runner' && Math.random() < 0.25;
    enemies.push({ x: W + 40, y: onAir ? GROUND_Y - 120 - Math.random() * 60 : GROUND_Y - 50, vx: -(2 + wave * 0.35), vy: 0, w: 48, h: 48, hp: g === 'run_and_gun' ? 1 + Math.floor(wave / 3) : 1 });
    if (Math.random() < 0.38) pickups.push({ x: W + 110, y: GROUND_Y - 38 - Math.random() * 90, vx: -2.2, vy: 0, s: 28 });
  } else if (g === 'flappy') {
    const gap = 148, topH = 60 + Math.random() * (H - gap - 160);
    enemies.push({ x: W + 30, y: 0, w: 58, h: topH, vx: -3.2 - wave * 0.2, vy: 0, pipe: true, hp: 99 });
    enemies.push({ x: W + 30, y: topH + gap, w: 58, h: H - topH - gap, vx: -3.2 - wave * 0.2, vy: 0, pipe: true, hp: 99 });
    pickups.push({ x: W + 56, y: topH + gap / 2 - 14, vx: -3.2 - wave * 0.2, vy: 0, s: 26 });
  } else if (g === 'shooter' || g === 'racer' || g === 'catcher') {
    const ex = 30 + Math.random() * (W - 80);
    if (g === 'catcher') {
      if (Math.random() < 0.65) pickups.push({ x: ex, y: -32, vx: 0, vy: 2.8 + wave * 0.25, s: 34 });
      else enemies.push({ x: ex, y: -44, vx: 0, vy: 3.4 + wave * 0.3, w: 44, h: 44, hp: 1 });
    } else {
      enemies.push({ x: ex, y: -50, vx: g === 'shooter' ? (Math.random() - 0.5) * 1.8 : 0, vy: 2.2 + wave * 0.3, w: 48, h: 48, hp: g === 'racer' ? 1 : 1 + Math.floor(wave / 3) });
      if (Math.random() < 0.22) pickups.push({ x: 40 + Math.random() * (W - 80), y: -30, vx: 0, vy: 2.4, s: 28 });
    }
  } else if (g === 'arena_survival') {
    const side = Math.floor(Math.random() * 4);
    const sx = side === 0 ? -36 : side === 1 ? W + 36 : Math.random() * W;
    const sy = side === 2 ? -36 : side === 3 ? H + 36 : Math.random() * H;
    enemies.push({ x: sx, y: sy, vx: 0, vy: 0, w: 44, h: 44, hp: 1 + Math.floor(wave / 3) });
  }
};

const update = () => {
  if (state !== 'play') return;
  frame++; scroll += 2.6 + wave * 0.2;
  if (cd > 0) cd--; if (grenadeCd > 0) grenadeCd--; if (invuln > 0) invuln--;
  if (shake > 0) shake *= 0.86;
  const g = CFG.genre;

  // Movimento do jogador
  const speed = 5.4;
  if (g === 'flappy') {
    player.vy += 0.42;
    player.y += player.vy;
    if (player.y < 0 || player.y + player.h > H) { triggerGameOver(); return; }
  } else if (g === 'arena_survival') {
    if (keys.ArrowLeft || keys.KeyA) player.x -= speed;
    if (keys.ArrowRight || keys.KeyD) player.x += speed;
    if (keys.ArrowUp || keys.KeyW) player.y -= speed;
    if (keys.ArrowDown || keys.KeyS) player.y += speed;
    if ((mouse.down || keys.Space) && cd === 0) { shoot(false); cd = 11; }
  } else if (g === 'shooter' || g === 'racer' || g === 'catcher') {
    if (keys.ArrowLeft || keys.KeyA) player.x -= speed + 1;
    if (keys.ArrowRight || keys.KeyD) player.x += speed + 1;
    if (g === 'shooter') {
      if (keys.ArrowUp || keys.KeyW) player.y -= speed;
      if (keys.ArrowDown || keys.KeyS) player.y += speed;
      if (keys.Space && cd === 0) { shoot(false); cd = 9; }
    } else if (g === 'racer' && keys.Space && cd === 0) {
      shoot(false); cd = 14;
    }
  } else {
    // run_and_gun / platformer / runner
    if (g !== 'runner') {
      if (keys.ArrowLeft || keys.KeyA) { player.x -= speed; player.facing = -1; }
      if (keys.ArrowRight || keys.KeyD) { player.x += speed; player.facing = 1; }
    }
    if ((keys.ArrowUp || keys.KeyW) && player.onGround) { player.vy = -12.6; player.onGround = false; beep(420, 0.06, 'sine', 0.03); }
    player.vy += 0.62;
    const prevBottom = player.y + player.h;
    player.y += player.vy;
    player.onGround = false;
    platforms.forEach((p) => {
      if (player.vy >= 0 && player.x + player.w > p.x + 8 && player.x < p.x + p.w - 8 && prevBottom <= p.y + 8 && player.y + player.h >= p.y) {
        player.y = p.y - player.h; player.vy = 0; player.onGround = true;
      }
    });
    if (player.y + player.h >= GROUND_Y) { player.y = GROUND_Y - player.h; player.vy = 0; player.onGround = true; }
    if (g !== 'runner' && keys.Space && cd === 0) { shoot(false); cd = 10; }
    if (g !== 'runner' && keys.KeyG && grenadeCd === 0) { shoot(true); grenadeCd = 45; }
  }
  player.x = Math.max(8, Math.min(W - player.w - 8, player.x));
  player.y = Math.max(8, Math.min(H - player.h - 8, player.y));

  // Spawn de inimigos & Boss a cada onda 3+
  spawnTick++;
  const interval = Math.max(24, (g === 'flappy' ? 92 : 64) - wave * 4);
  if (spawnTick >= interval) { spawnTick = 0; spawnEnemy(); }
  if (!boss && g !== 'flappy' && g !== 'catcher' && g !== 'runner' && score > 0 && score >= wave * 200) {
    wave++; wvEl.textContent = String(wave);
    if (wave % 2 === 0) {
      boss = { x: g === 'shooter' || g === 'racer' ? W / 2 - 50 : W - 120, y: g === 'shooter' || g === 'racer' ? 32 : GROUND_Y - 96, w: 96, h: 84, hp: 16 + wave * 4, maxHp: 16 + wave * 4, dir: 1.8 };
    }
  }

  // Boss AI
  if (boss) {
    if (g === 'shooter' || g === 'racer') {
      boss.x += boss.dir;
      if (boss.x < 16 || boss.x + boss.w > W - 16) boss.dir = -boss.dir;
    } else {
      boss.y += Math.sin(frame * 0.05) * 0.8;
    }
    if (Math.random() < 0.025 + wave * 0.004) {
      const ang = Math.atan2(player.y + 20 - (boss.y + boss.h / 2), player.x + 20 - (boss.x + boss.w / 2));
      ebullets.push({ x: boss.x + boss.w / 2, y: boss.y + boss.h / 2, vx: Math.cos(ang) * 4.5, vy: Math.sin(ang) * 4.5 });
    }
  }

  // Projéteis do jogador
  bullets.forEach((b) => { b.vy += b.grav; b.x += b.vx; b.y += b.vy; });
  bullets = bullets.filter((b) => b.x > -30 && b.x < W + 30 && b.y > -30 && b.y < H + 30);

  // Tiros inimigos
  ebullets.forEach((b) => { b.x += b.vx; b.y += b.vy; if (b.x > player.x && b.x < player.x + player.w && b.y > player.y && b.y < player.y + player.h) { b.x = -999; damagePlayer(); } });
  ebullets = ebullets.filter((b) => b.x > -20 && b.x < W + 20 && b.y > -20 && b.y < H + 20);

  // Inimigos
  enemies.forEach((e) => {
    if (g === 'arena_survival') {
      const a = Math.atan2(player.y - e.y, player.x - e.x);
      const sp = 1.6 + wave * 0.18;
      e.x += Math.cos(a) * sp; e.y += Math.sin(a) * sp;
    } else {
      e.x += e.vx; e.y += e.vy;
      if (g === 'run_and_gun' && Math.random() < 0.008) {
        ebullets.push({ x: e.x, y: e.y + 22, vx: -5, vy: 0 });
      }
    }
    // Colisão com jogador
    if (e.x < player.x + player.w - 8 && e.x + e.w > player.x + 8 && e.y < player.y + player.h - 8 && e.y + e.h > player.y + 8) {
      if (!e.pipe) e.hp = 0;
      damagePlayer();
    }
    // Colisão com tiros
    if (!e.pipe) {
      bullets.forEach((b) => {
        if (b.x > e.x - b.r && b.x < e.x + e.w + b.r && b.y > e.y - b.r && b.y < e.y + e.h + b.r) {
          b.x = -999; e.hp -= b.dmg;
          if (e.hp <= 0) {
            score += 25; scEl.textContent = String(score);
            boom(e.x + e.w / 2, e.y + e.h / 2, CFG.accent, 12);
          }
        }
      });
    }
  });
  enemies = enemies.filter((e) => e.hp > 0 && e.x > -100 && e.x < W + 100 && e.y > -100 && e.y < H + 100);

  // Colisão tiros × Boss
  if (boss) {
    bullets.forEach((b) => {
      if (boss && b.x > boss.x && b.x < boss.x + boss.w && b.y > boss.y && b.y < boss.y + boss.h) {
        b.x = -999; boss.hp -= b.dmg; score += 10; scEl.textContent = String(score);
        boom(b.x < 0 ? boss.x + boss.w / 2 : b.x, boss.y + boss.h / 2, '#fde047', 6);
        if (boss.hp <= 0) {
          boom(boss.x + boss.w / 2, boss.y + boss.h / 2, '#f97316', 28);
          score += 300; scEl.textContent = String(score);
          boss = null;
        }
      }
    });
  }

  // Coletáveis
  pickups.forEach((p) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < player.x + player.w && p.x + p.s > player.x && p.y < player.y + player.h && p.y + p.s > player.y) {
      p.dead = true; score += 15; scEl.textContent = String(score);
      beep(880, 0.06, 'triangle', 0.04);
    }
  });
  pickups = pickups.filter((p) => !p.dead && p.x > -50 && p.y < H + 50);

  // Partículas e explosões
  parts.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.life -= 0.04; });
  parts = parts.filter((p) => p.life > 0);
  booms.forEach((b) => { b.r += 2.2; b.life -= 0.07; });
  booms = booms.filter((b) => b.life > 0);
};

const draw = () => {
  ctx.save();
  if (shake > 0.4) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, CFG.sky1); sky.addColorStop(1, CFG.sky2);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

  // Fundo parallax
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let i = 0; i < 18; i++) {
    const sx = (i * 89 - scroll * 0.35 + W * 20) % W;
    const sy = (i * 47) % (GROUND_Y - 40);
    ctx.fillRect(sx, sy, 3, 3);
  }

  // Estrada ou chão
  if (CFG.genre === 'racer') {
    ctx.fillStyle = '#1e293b'; ctx.fillRect(140, 0, W - 280, H);
    ctx.fillStyle = CFG.accent;
    for (let y = (scroll * 2) % 60 - 60; y < H; y += 60) ctx.fillRect(W / 2 - 4, y, 8, 30);
  } else if (CFG.genre !== 'shooter' && CFG.genre !== 'arena_survival') {
    ctx.fillStyle = CFG.ground; ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(0, GROUND_Y, W, 3);
    for (let i = 0; i < 4; i++) {
      const px = (i * 220 - scroll * 0.8 + W * 20) % (W + 120) - 60;
      if (IM.prop.complete) ctx.drawImage(IM.prop, px, GROUND_Y - 44, 42, 44);
    }
  }

  platforms.forEach((p) => {
    ctx.fillStyle = '#475569'; ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = CFG.accent; ctx.fillRect(p.x, p.y, p.w, 3);
  });

  pickups.forEach((p) => { if (IM.pickup.complete) ctx.drawImage(IM.pickup, p.x, p.y, p.s, p.s); });
  enemies.forEach((e) => {
    if (e.pipe) { ctx.fillStyle = '#16a34a'; ctx.fillRect(e.x, e.y, e.w, e.h); ctx.fillStyle = '#4ade80'; ctx.fillRect(e.x, e.y, 8, e.h); }
    else if (IM.enemy.complete) ctx.drawImage(IM.enemy, e.x, e.y, e.w, e.h);
  });

  if (boss) {
    if (IM.boss.complete) ctx.drawImage(IM.boss, boss.x, boss.y, boss.w, boss.h);
    ctx.fillStyle = '#1f2937'; ctx.fillRect(boss.x, boss.y - 12, boss.w, 7);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(boss.x, boss.y - 12, boss.w * Math.max(0, boss.hp / boss.maxHp), 7);
  }

  if (invuln % 6 < 4) {
    ctx.save();
    if (player.facing < 0) { ctx.translate(player.x + player.w, player.y); ctx.scale(-1, 1); if (IM.hero.complete) ctx.drawImage(IM.hero, 0, 0, player.w, player.h); }
    else if (IM.hero.complete) ctx.drawImage(IM.hero, player.x, player.y, player.w, player.h);
    ctx.restore();
  }

  bullets.forEach((b) => { if (IM.proj.complete) ctx.drawImage(IM.proj, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); });
  ctx.fillStyle = '#ef4444';
  ebullets.forEach((b) => { ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill(); });
  booms.forEach((b) => { ctx.globalAlpha = b.life; if (IM.boom.complete) ctx.drawImage(IM.boom, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); ctx.globalAlpha = 1; });
  parts.forEach((p) => { ctx.globalAlpha = p.life; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s); ctx.globalAlpha = 1; });
  ctx.restore();
};

const loop = () => { update(); draw(); requestAnimationFrame(loop); };
loop();

const togglePause = () => {
  if (state === 'play') { state = 'pause'; ovPause.classList.remove('hidden'); }
  else if (state === 'pause') { state = 'play'; ovPause.classList.add('hidden'); }
};

document.getElementById('btnPlay').onclick = resetGame;
document.getElementById('btnRetry').onclick = resetGame;
document.getElementById('btnPause').onclick = togglePause;
document.getElementById('btnResume').onclick = togglePause;
document.getElementById('btnSound').onclick = (e) => { soundOn = !soundOn; e.currentTarget.textContent = soundOn ? '🔊' : '🔇'; };

addEventListener('keydown', (e) => {
  if (e.code === 'KeyP') { togglePause(); return; }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  keys[e.code] = true;
  if (CFG.genre === 'flappy' && e.code === 'Space' && state === 'play') { player.vy = -8; beep(520, 0.05, 'sine', 0.03); }
});
addEventListener('keyup', (e) => { keys[e.code] = false; });

c.addEventListener('pointermove', (e) => {
  const r = c.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * (W / r.width);
  mouse.y = (e.clientY - r.top) * (H / r.height);
  if (CFG.genre === 'catcher' && state === 'play') player.x = Math.max(8, Math.min(W - player.w - 8, mouse.x - player.w / 2));
});
c.addEventListener('pointerdown', () => {
  mouse.down = true;
  if (CFG.genre === 'flappy' && state === 'play') { player.vy = -8; beep(520, 0.05, 'sine', 0.03); }
  else if (state === 'play' && CFG.genre !== 'catcher') shoot(false);
});
addEventListener('pointerup', () => { mouse.down = false; });

document.querySelectorAll('.tbtn').forEach((btn) => {
  const k = btn.getAttribute('data-key');
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    keys[k] = true;
    if (k === 'Space' && CFG.genre === 'flappy' && state === 'play') player.vy = -8;
    if (k === 'Space' && CFG.genre !== 'flappy' && state === 'play') shoot(false);
    if (k === 'KeyG' && state === 'play') shoot(true);
  });
  btn.addEventListener('pointerup', () => { keys[k] = false; });
  btn.addEventListener('pointercancel', () => { keys[k] = false; });
});
})();`;

  const singleHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>${cssCode}</style>
</head>
<body>
${htmlBody}
<script>${jsCode}</script>
</body>
</html>`;

  const indexHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
${htmlBody}
<script src="script.js"></script>
</body>
</html>`;

  const elapsedMs = Math.max(1, Date.now() - t0);
  return {
    plan: {
      originalPrompt: prompt,
      expandedPrompt: prompt,
      detectedTokens: [],
      blueprintId: `universal_${genre}`,
      blueprintTitle: `Jogo Universal (${genre})`,
      theme: {
        id: pal.id,
        name: pal.id.toUpperCase(),
        isDark: true,
        primary: pal.accent,
        accent: pal.accent,
        bg: pal.sky1,
        surface: '#0f172a',
        text: '#f8fafc',
      },
      includedModules: [
        `Motor ${genre}`,
        'Menu Inicial',
        'Tela de Game Over',
        'Recorde (localStorage)',
        'Boss & Partículas',
        'Controles Touch',
      ],
      includedAssets: [heroSprite.id, enemySprite.id, bossSprite.id, projSprite.id, pickupSprite.id],
      withSound: true,
      withStorage: true,
      appliedHtmlRules: [],
      customTitle: title,
      mode,
      confidence: 92,
      elapsedMs,
      thinkingSteps: [
        { step: 1, title: 'Gênero escolhido pelo Motor Universal', detail: `Pedido "${prompt}" mapeado para ${genre} (${pal.id}).` },
        { step: 2, title: 'Sprites SVG combinatórios gerados', detail: `Herói: ${heroSprite.name} · Inimigo: ${enemySprite.name} · Boss: ${bossSprite.name}.` },
        { step: 3, title: 'Sistemas completos embutidos', detail: 'Menu Inicial, Game Over, Recorde salvo, Pausa (P), Boss, explosões, Web Audio e controles touch.' },
      ],
    },
    files: { singleHtml, indexHtml, styleCss: cssCode, scriptJs: jsCode },
  };
}
