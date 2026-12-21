import type { GeneratedFiles, GenerationPlan, OutputMode } from '../types';
import { normalizePt } from './sqliteStore';

export type ThreeGamePreset = 'three_runner' | 'three_space' | 'three_arena';

export interface ThreeGameConfig {
  preset: ThreeGamePreset;
  title: string;
  skyColor: string;
  fogColor: string;
  groundColor: string;
  playerColor: string;
  obstacleColor: string;
  accentColor: string;
  bulletColor: string;
  lighting: 'day' | 'night' | 'neon' | 'sunset';
  cameraMode: 'chase' | 'first' | 'top';
  speed: number;
  gravity: number;
  jumpForce: number;
  enemyCount: number;
  bossActive: boolean;
  autoFire: boolean;
  lives: number;
  immortal: boolean;
  fx: 'none' | 'rain' | 'snow' | 'stars';
  fogDensity: number;
  soundEnabled: boolean;
}

const COLOR_DICT: Record<string, string> = {
  vermelho: '#ef4444',
  vermelha: '#ef4444',
  azul: '#3b82f6',
  verde: '#10b981',
  amarelo: '#eab308',
  amarela: '#eab308',
  roxo: '#a855f7',
  roxa: '#a855f7',
  violeta: '#8b5cf6',
  rosa: '#ec4899',
  laranja: '#f97316',
  ciano: '#06b6d4',
  branco: '#f8fafc',
  branca: '#f8fafc',
  preto: '#18181b',
  preta: '#18181b',
  dourado: '#eab308',
  dourada: '#eab308',
  neon: '#00f5d4',
};

function escapeHtml(s: string): string {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function detectThreeGamePreset(prompt: string): ThreeGamePreset | null {
  const norm = normalizePt(prompt);
  const mentions3D =
    /\b(3d|three\.?\s*js|webgl|tridimensional)\b/.test(norm);
  if (!mentions3D) return null;

  // Ignora perguntas puras de explicação sem intenção de criar jogo/cena
  if (/^(o\s+que\s+e|explica|como\s+funciona|para\s+que\s+serve|da\s+pra|voce\s+faz|vc\s+faz|consegue\s+fazer.*(\?|$))\b/.test(norm) && !/\b(faz|faca|cria|crie|gera|monta|quero\s+um)\b/.test(norm)) {
    return null;
  }

  if (/\b(tiro|nave|espacial|espaco|space|shooter|laser|alien|inimigo|invasor)\b/.test(norm)) {
    return 'three_space';
  }
  if (/\b(arena|aventura|explora|exploracao|cristal|cristais|mundo|ilha|floresta|personagem|pula|pulo|parkour|labirinto|rpg)\b/.test(norm)) {
    return 'three_arena';
  }
  return 'three_runner';
}

function buildInitialConfig(prompt: string, preset: ThreeGamePreset): ThreeGameConfig {
  const norm = normalizePt(prompt);
  const hex = prompt.match(/#[0-9a-fA-F]{6}\b/)?.[0];
  const colorKey = Object.keys(COLOR_DICT).find((k) => new RegExp(`\\b${k}\\b`).test(norm));
  const pickedColor = hex || (colorKey ? COLOR_DICT[colorKey] : null);

  let lighting: ThreeGameConfig['lighting'] = preset === 'three_space' ? 'night' : preset === 'three_arena' ? 'day' : 'day';
  if (/\b(neon|cyberpunk|futurista)\b/.test(norm)) lighting = 'neon';
  else if (/\b(noite|noturn[ao]|escuro|escura|dark|espaco|espacial)\b/.test(norm)) lighting = 'night';
  else if (/\b(por\s+do\s+sol|sunset|entardecer|tarde|dourad[ao])\b/.test(norm)) lighting = 'sunset';
  else if (/\b(dia|sol|clar[ao]|ensolarad[ao])\b/.test(norm)) lighting = 'day';

  const palettes = {
    day: { skyColor: '#7dd3fc', fogColor: '#bae6fd', groundColor: preset === 'three_runner' ? '#334155' : '#4ade80' },
    sunset: { skyColor: '#fb923c', fogColor: '#fed7aa', groundColor: preset === 'three_runner' ? '#3f3f46' : '#a16207' },
    night: { skyColor: preset === 'three_space' ? '#040714' : '#0b1224', fogColor: preset === 'three_space' ? '#040714' : '#0f172a', groundColor: '#1e293b' },
    neon: { skyColor: '#090218', fogColor: '#1e0b3a', groundColor: '#110628' },
  };
  const pal = palettes[lighting];

  const cameraMode: ThreeGameConfig['cameraMode'] =
    /\b(primeira\s+pessoa|fps|cockpit)\b/.test(norm)
      ? 'first'
      : /\b(de\s+cima|visao\s+de\s+cima|top\s*down|aerea)\b/.test(norm)
      ? 'top'
      : 'chase';

  const fx: ThreeGameConfig['fx'] =
    /\bchuva\b/.test(norm)
      ? 'rain'
      : /\bneve\b/.test(norm)
      ? 'snow'
      : /\bestrelas?\b/.test(norm) || preset === 'three_space'
      ? 'stars'
      : 'none';

  const title =
    preset === 'three_space'
      ? 'Defesa Espacial 3D'
      : preset === 'three_arena'
      ? 'Aventura na Arena 3D'
      : 'Corrida Neon 3D';

  const defaultPlayer =
    preset === 'three_space' ? '#38bdf8' : preset === 'three_arena' ? '#3b82f6' : '#ef4444';

  return {
    preset,
    title,
    skyColor: pal.skyColor,
    fogColor: pal.fogColor,
    groundColor: pal.groundColor,
    playerColor: pickedColor || defaultPlayer,
    obstacleColor: lighting === 'neon' ? '#f43f5e' : preset === 'three_space' ? '#a855f7' : '#f97316',
    accentColor: lighting === 'neon' ? '#00f5d4' : '#facc15',
    bulletColor: '#38bdf8',
    lighting,
    cameraMode,
    speed: 1,
    gravity: 24,
    jumpForce: 10.5,
    enemyCount: preset === 'three_space' ? 12 : preset === 'three_arena' ? 5 : 6,
    bossActive: /\b(chefe|boss|chefao)\b/.test(norm),
    autoFire: /\b(auto\s*tiro|tiro\s+automatico|tiro\s+rapido)\b/.test(norm),
    lives: /\b(imortal|invencivel|infinit[ao])\b/.test(norm) ? 99 : 3,
    immortal: /\b(imortal|invencivel)\b/.test(norm),
    fx,
    fogDensity: preset === 'three_space' ? 0.008 : 0.014,
    soundEnabled: !/\b(sem\s+som|mudo|silencioso)\b/.test(norm),
  };
}

function buildThreeCss(cfg: ThreeGameConfig): string {
  return `/* Forja 3D Engine (Three.js r170 + Offline Canvas 3D Fallback) */
:root {
  --primary: ${cfg.playerColor};
  --accent: ${cfg.accentColor};
  --bg: ${cfg.skyColor};
  --surface: rgba(15, 23, 42, 0.72);
  --text: #f8fafc;
}
* { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; }
html, body { width: 100%; height: 100%; overflow: hidden; background: var(--bg); color: var(--text); font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; }
#sceneRoot { position: fixed; inset: 0; width: 100%; height: 100%; }
#sceneRoot canvas { display: block; width: 100%; height: 100%; }
.hud {
  position: fixed; top: 14px; left: 14px; right: 14px; z-index: 20;
  display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; pointer-events: none;
}
.hud-group { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; pointer-events: auto; }
.hud-chip {
  background: rgba(9, 13, 28, 0.72); backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 10px;
  padding: 6px 11px; font-size: 13px; font-weight: 700; color: #f8fafc;
  font-variant-numeric: tabular-nums; display: inline-flex; align-items: center; gap: 6px;
}
.hud-chip span { color: var(--accent); }
.hud-btn {
  background: rgba(9, 13, 28, 0.76); color: #f8fafc;
  border: 1px solid rgba(255, 255, 255, 0.18); border-radius: 10px;
  padding: 6px 11px; font-size: 12px; font-weight: 700; cursor: pointer;
}
.hud-btn:hover { background: rgba(30, 41, 59, 0.9); }
.engine-badge {
  position: fixed; left: 14px; bottom: 12px; z-index: 20;
  background: rgba(9, 13, 28, 0.62); border: 1px solid rgba(255,255,255,0.12);
  border-radius: 8px; padding: 4px 8px; font-size: 11px; font-weight: 600; color: #cbd5e1;
}
.controls-hint {
  position: fixed; right: 14px; bottom: 12px; z-index: 20;
  background: rgba(9, 13, 28, 0.62); border: 1px solid rgba(255,255,255,0.12);
  border-radius: 8px; padding: 4px 9px; font-size: 11px; color: #cbd5e1;
}
.overlay {
  position: fixed; inset: 0; z-index: 40; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 14px; padding: 20px; text-align: center;
  background: rgba(5, 8, 20, 0.62); backdrop-filter: blur(8px);
}
.overlay.hidden { display: none; }
.overlay h1 { font-size: clamp(28px, 5vw, 44px); font-weight: 800; letter-spacing: -0.02em; }
.overlay p { font-size: 15px; color: #cbd5e1; max-width: 420px; line-height: 1.5; }
.cta {
  background: var(--primary); color: #fff; border: none; border-radius: 12px;
  padding: 12px 26px; font-size: 15px; font-weight: 800; cursor: pointer;
  box-shadow: 0 10px 28px rgba(0,0,0,0.35);
}
.cta:hover { filter: brightness(1.1); }
.boss-bar {
  position: fixed; top: 58px; left: 50%; transform: translateX(-50%); z-index: 22;
  width: min(320px, 76vw); background: rgba(9,13,28,0.8); border: 1px solid rgba(244,63,94,0.45);
  border-radius: 10px; padding: 4px; display: none;
}
.boss-bar.show { display: block; }
.boss-fill { height: 10px; border-radius: 6px; background: linear-gradient(90deg, #f43f5e, #f97316); width: 100%; transition: width .12s; }
@media (max-width: 640px) {
  .controls-hint { display: none; }
  .hud-chip { font-size: 12px; padding: 5px 9px; }
}`;
}

function buildThreeBody(cfg: ThreeGameConfig): string {
  const hint =
    cfg.preset === 'three_space'
      ? 'Setas/WASD: Voar · Espaço: Atirar · C: Câmera'
      : cfg.preset === 'three_arena'
      ? 'WASD/Setas: Andar · Espaço: Pular · Arrastar: Girar · C: Câmera'
      : 'A/D ou Setas: Desviar · Espaço: Pular · C: Câmera';
  const desc =
    cfg.preset === 'three_space'
      ? 'Pilote sua nave espacial 3D, destrua ondas de alienígenas e sobreviva ao chefe.'
      : cfg.preset === 'three_arena'
      ? 'Explore o mundo 3D aberto, colete cristais brilhantes e desvie dos drones.'
      : 'Acelere na pista infinita 3D, colete moedas douradas e desvie dos obstáculos.';

  return `  <div id="sceneRoot"></div>
  <div class="hud">
    <div class="hud-group">
      <div class="hud-chip">PTS <span id="hudScore">0</span></div>
      <div class="hud-chip">REC <span id="hudBest">0</span></div>
      <div class="hud-chip">VIDAS <span id="hudLives">${cfg.lives}</span></div>
    </div>
    <div class="hud-group">
      <button type="button" class="hud-btn" id="btnCam">Câmera: ${cfg.cameraMode === 'first' ? '1ª' : cfg.cameraMode === 'top' ? 'Topo' : '3ª'}</button>
      <button type="button" class="hud-btn" id="btnPause">Pausar</button>
      <button type="button" class="hud-btn" id="btnRestart">Reiniciar</button>
    </div>
  </div>
  <div class="boss-bar" id="bossBar"><div class="boss-fill" id="bossFill"></div></div>
  <div class="engine-badge" id="engineBadge">Carregando 3D...</div>
  <div class="controls-hint">${hint}</div>
  <div class="overlay" id="overlay">
    <h1>${escapeHtml(cfg.title)}</h1>
    <p id="overlayDesc">${desc}</p>
    <button type="button" class="cta" id="btnStart">Jogar Agora</button>
  </div>`;
}

function buildThreeScript(cfg: ThreeGameConfig): string {
  const cfgJson = JSON.stringify(cfg, null, 2);
  return `// FORJA_3D_STATE
window.__FORJA3D__ = ${cfgJson};

(function () {
  var cfg = window.__FORJA3D__;
  var root = document.getElementById('sceneRoot');
  var overlay = document.getElementById('overlay');
  var overlayDesc = document.getElementById('overlayDesc');
  var btnStart = document.getElementById('btnStart');
  var btnCam = document.getElementById('btnCam');
  var btnPause = document.getElementById('btnPause');
  var btnRestart = document.getElementById('btnRestart');
  var hudScore = document.getElementById('hudScore');
  var hudBest = document.getElementById('hudBest');
  var hudLives = document.getElementById('hudLives');
  var badge = document.getElementById('engineBadge');
  var bossBar = document.getElementById('bossBar');
  var bossFill = document.getElementById('bossFill');

  var bestKey = 'forja3d_best_' + cfg.preset;
  var best = Number(localStorage.getItem(bestKey) || 0);
  hudBest.textContent = String(best);

  var keys = {};
  var started = false;
  var gameOver = false;
  var score = 0;
  var lives = cfg.lives || 3;
  var paused = false;
  var audioCtx = null;

  function beep(freq, dur, type) {
    if (!cfg.soundEnabled) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.08, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur || 0.12));
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + (dur || 0.12));
    } catch (e) {}
  }

  function updateHud() {
    hudScore.textContent = String(Math.floor(score));
    if (score > best) {
      best = Math.floor(score);
      try { localStorage.setItem(bestKey, String(best)); } catch (e) {}
    }
    hudBest.textContent = String(best);
    hudLives.textContent = cfg.immortal ? '∞' : String(Math.max(0, lives));
    btnCam.textContent = 'Câmera: ' + (cfg.cameraMode === 'first' ? '1ª' : cfg.cameraMode === 'top' ? 'Topo' : '3ª');
    btnPause.textContent = paused ? 'Continuar' : 'Pausar';
  }

  function triggerGameOver(msg) {
    if (cfg.immortal) return;
    gameOver = true;
    beep(140, 0.35, 'sawtooth');
    overlayDesc.textContent = (msg || 'Fim de jogo!') + ' Pontuação: ' + Math.floor(score) + ' · Recorde: ' + best;
    btnStart.textContent = 'Jogar Novamente';
    overlay.classList.remove('hidden');
  }

  var onResetHooks = [];
  function resetAll() {
    score = 0;
    lives = cfg.immortal ? 99 : Math.max(1, cfg.lives || 3);
    gameOver = false;
    paused = false;
    started = true;
    overlay.classList.add('hidden');
    for (var i = 0; i < onResetHooks.length; i++) onResetHooks[i]();
    updateHud();
  }

  btnStart.addEventListener('click', resetAll);
  btnRestart.addEventListener('click', resetAll);
  btnPause.addEventListener('click', function () {
    paused = !paused;
    updateHud();
  });
  btnCam.addEventListener('click', function () {
    cfg.cameraMode = cfg.cameraMode === 'chase' ? 'first' : cfg.cameraMode === 'first' ? 'top' : 'chase';
    updateHud();
  });

  window.addEventListener('keydown', function (e) {
    keys[e.code] = true;
    if (e.code === 'KeyC') {
      cfg.cameraMode = cfg.cameraMode === 'chase' ? 'first' : cfg.cameraMode === 'first' ? 'top' : 'chase';
      updateHud();
    }
    if (e.code === 'KeyP') {
      paused = !paused;
      updateHud();
    }
    if (e.code === 'Space' && (!started || gameOver)) {
      e.preventDefault();
      resetAll();
    }
  });
  window.addEventListener('keyup', function (e) {
    keys[e.code] = false;
  });

  // Fallback 3D em Canvas 2D (funciona 100% offline sem CDN!)
  function startOfflineCanvas3D() {
    badge.textContent = 'Modo 3D Offline';
    var cv = document.createElement('canvas');
    var cx = cv.getContext('2d');
    root.innerHTML = '';
    root.appendChild(cv);
    var W = 800, H = 600;
    function resize() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; }
    resize(); window.addEventListener('resize', resize);

    var lane = 0, targetLane = 0, py = 0, pvy = 0;
    var obs = [];
    var coins = [];
    var bullets = [];
    var fireCd = 0;
    var spawnCd = 0;
    var last = performance.now();

    function resetOff() {
      lane = 0; targetLane = 0; py = 0; pvy = 0;
      obs = []; coins = []; bullets = [];
      for (var i = 0; i < Math.max(4, cfg.enemyCount || 6); i++) {
        obs.push({ x: (Math.random() * 2 - 1) * 4.2, z: 18 + i * 7.5, y: cfg.preset === 'three_space' ? (Math.random() - 0.5) * 2.5 : 0 });
      }
      coins = [{ x: 0, z: 16 }, { x: 2.2, z: 26 }, { x: -2.2, z: 36 }];
    }
    onResetHooks.push(resetOff);
    resetOff();

    function proj(x, y, z) {
      var camY = cfg.cameraMode === 'top' ? 9.5 : cfg.cameraMode === 'first' ? 1.5 : 3.2;
      var camZ = cfg.cameraMode === 'top' ? -4 : cfg.cameraMode === 'first' ? -0.5 : -6;
      var dz = z - camZ;
      if (dz <= 0.3) return null;
      var f = Math.min(W, H) * 0.85;
      return { sx: W / 2 + (x / dz) * f, sy: H * (cfg.cameraMode === 'top' ? 0.62 : 0.46) + ((camY - y) / dz) * f, s: f / dz };
    }

    function frame(now) {
      requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var spd = (cfg.speed || 1);

      if (started && !gameOver && !paused) {
        if (keys['ArrowLeft'] || keys['KeyA']) targetLane = Math.max(-3.6, targetLane - dt * 8);
        if (keys['ArrowRight'] || keys['KeyD']) targetLane = Math.min(3.6, targetLane + dt * 8);
        lane += (targetLane - lane) * Math.min(1, dt * 10);
        if ((keys['Space'] || keys['ArrowUp'] || keys['KeyW']) && cfg.preset !== 'three_space' && py <= 0.01) {
          pvy = cfg.jumpForce || 10.5;
          beep(420, 0.09);
        }
        if (cfg.preset !== 'three_space') {
          py += pvy * dt;
          pvy -= (cfg.gravity || 24) * dt;
          if (py < 0) { py = 0; pvy = 0; }
        }
        fireCd -= dt;
        if (cfg.preset === 'three_space' && (cfg.autoFire || keys['Space']) && fireCd <= 0) {
          fireCd = cfg.autoFire ? 0.16 : 0.24;
          bullets.push({ x: lane, z: 1.5 });
          beep(720, 0.06, 'square');
        }
        for (var bi = bullets.length - 1; bi >= 0; bi--) {
          bullets[bi].z += dt * 36 * spd;
          if (bullets[bi].z > 65) bullets.splice(bi, 1);
        }
        spawnCd += dt * 14 * spd;
        score += dt * 12 * spd;
        for (var i = 0; i < obs.length; i++) {
          obs[i].z -= dt * (cfg.preset === 'three_space' ? 9 : 14) * spd;
          if (obs[i].z < 0.2) {
            obs[i].z = 55 + Math.random() * 14;
            obs[i].x = (Math.random() * 2 - 1) * 3.8;
          }
          if (cfg.preset === 'three_space') {
            for (var bj = bullets.length - 1; bj >= 0; bj--) {
              if (Math.abs(bullets[bj].x - obs[i].x) < 1.1 && Math.abs(bullets[bj].z - obs[i].z) < 2.2) {
                score += 50;
                obs[i].z = 58 + Math.random() * 12;
                obs[i].x = (Math.random() * 2 - 1) * 3.8;
                bullets.splice(bj, 1);
                beep(520, 0.08);
                break;
              }
            }
          }
          if (Math.abs(obs[i].x - lane) < 0.95 && obs[i].z < 1.8 && obs[i].z > 0.3 && py < 1.0) {
            obs[i].z = 55 + Math.random() * 10;
            if (!cfg.immortal) {
              lives -= 1;
              beep(160, 0.18, 'sawtooth');
              if (lives <= 0) triggerGameOver('Você bateu!');
            }
          }
        }
        for (var ci = 0; ci < coins.length; ci++) {
          coins[ci].z -= dt * 14 * spd;
          if (coins[ci].z < 0.2) {
            coins[ci].z = 48 + Math.random() * 18;
            coins[ci].x = (Math.random() * 2 - 1) * 3.4;
          }
          if (Math.abs(coins[ci].x - lane) < 1.05 && coins[ci].z < 1.9 && coins[ci].z > 0.3) {
            score += 25;
            coins[ci].z = 52;
            beep(880, 0.09);
          }
        }
        updateHud();
      }

      // Fundo e horizonte
      var grad = cx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, cfg.skyColor);
      grad.addColorStop(0.5, cfg.fogColor);
      grad.addColorStop(1, cfg.groundColor);
      cx.fillStyle = grad;
      cx.fillRect(0, 0, W, H);

      // Pista / linhas em perspectiva
      var horizonY = H * (cfg.cameraMode === 'top' ? 0.25 : 0.46);
      cx.fillStyle = cfg.groundColor;
      cx.beginPath();
      cx.moveTo(0, horizonY); cx.lineTo(W, horizonY); cx.lineTo(W, H); cx.lineTo(0, H); cx.fill();

      if (cfg.preset !== 'three_space') {
        cx.strokeStyle = 'rgba(255,255,255,0.28)';
        cx.lineWidth = 2;
        for (var lx = -4.5; lx <= 4.5; lx += 3) {
          var p0 = proj(lx, 0, 1);
          var p1 = proj(lx, 0, 65);
          if (p0 && p1) { cx.beginPath(); cx.moveTo(p0.sx, p0.sy); cx.lineTo(p1.sx, p1.sy); cx.stroke(); }
        }
      }

      // Obstáculos
      for (var oi = 0; oi < obs.length; oi++) {
        var op = proj(obs[oi].x, (obs[oi].y || 0) + 0.6, obs[oi].z);
        if (!op) continue;
        cx.fillStyle = cfg.obstacleColor;
        var sz = Math.max(4, op.s * 0.9);
        cx.fillRect(op.sx - sz / 2, op.sy - sz / 2, sz, sz);
      }

      // Moedas
      for (var ki = 0; ki < coins.length; ki++) {
        var cp = proj(coins[ki].x, 0.8, coins[ki].z);
        if (!cp) continue;
        cx.fillStyle = cfg.accentColor;
        cx.beginPath(); cx.arc(cp.sx, cp.sy, Math.max(3, cp.s * 0.35), 0, Math.PI * 2); cx.fill();
      }

      // Tiros
      for (var ti = 0; ti < bullets.length; ti++) {
        var bp = proj(bullets[ti].x, 0.7, bullets[ti].z);
        if (!bp) continue;
        cx.fillStyle = cfg.bulletColor;
        cx.fillRect(bp.sx - 3, bp.sy - bp.s * 0.2, 6, bp.s * 0.45);
      }

      // Jogador
      if (cfg.cameraMode !== 'first') {
        var pp = proj(lane, py + 0.65, 1.4);
        if (pp) {
          cx.fillStyle = cfg.playerColor;
          var pw = Math.max(18, pp.s * 1.15), ph = Math.max(12, pp.s * 0.68);
          cx.fillRect(pp.sx - pw / 2, pp.sy - ph / 2, pw, ph);
          cx.fillStyle = '#e0f2fe';
          cx.fillRect(pp.sx - pw * 0.28, pp.sy - ph * 0.45, pw * 0.56, ph * 0.35);
        }
      }

      // Partículas simples (chuva/neve/estrelas)
      if (cfg.fx && cfg.fx !== 'none') {
        cx.fillStyle = cfg.fx === 'rain' ? 'rgba(186,230,253,0.7)' : 'rgba(255,255,255,0.85)';
        for (var pi = 0; pi < 55; pi++) {
          var fxX = ((pi * 97 + now * (cfg.fx === 'stars' ? 0.01 : 0.06)) % W);
          var fxY = ((pi * 173 + now * (cfg.fx === 'rain' ? 0.85 : cfg.fx === 'snow' ? 0.14 : 0.02)) % H);
          if (cfg.fx === 'rain') cx.fillRect(fxX, fxY, 2, 12);
          else cx.fillRect(fxX, fxY, 2.5, 2.5);
        }
      }
    }
    requestAnimationFrame(frame);
  }

  // Carregamento REAL de Three.js r170 (ESM CDN) com fallback automático offline
  async function bootThree() {
    try {
      var THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
      var envMod = null;
      try {
        envMod = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js');
      } catch (e) {}

      var isSoftware = false;
      try {
        var tmp = document.createElement('canvas').getContext('webgl');
        var ext = tmp && tmp.getExtension('WEBGL_debug_renderer_info');
        var ren = ext ? String(tmp.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
        isSoftware = /swiftshader|llvmpipe|software/i.test(ren);
      } catch (e) {}

      var renderer = new THREE.WebGLRenderer({ antialias: !isSoftware, powerPreference: 'high-performance' });
      renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = !isSoftware;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      root.innerHTML = '';
      root.appendChild(renderer.domElement);
      badge.textContent = 'Three.js r170';

      var scene = new THREE.Scene();
      scene.background = new THREE.Color(cfg.skyColor);
      scene.fog = new THREE.FogExp2(cfg.fogColor, cfg.fogDensity || 0.014);

      if (envMod && envMod.RoomEnvironment) {
        var pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new envMod.RoomEnvironment(), 0.04).texture;
      }

      var camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 220);

      // Iluminação completa (hemisfério + direcional com sombra + acento)
      var hemi = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.9);
      scene.add(hemi);
      var sun = new THREE.DirectionalLight(0xffffff, 1.35);
      sun.position.set(12, 22, 10);
      if (!isSoftware) {
        sun.castShadow = true;
        sun.shadow.mapSize.width = 1024;
        sun.shadow.mapSize.height = 1024;
        sun.shadow.camera.near = 2; sun.shadow.camera.far = 80;
        sun.shadow.camera.left = -22; sun.shadow.camera.right = 22;
        sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22;
      }
      scene.add(sun);
      var rimLight = new THREE.PointLight(cfg.accentColor, 1.2, 40);
      rimLight.position.set(-8, 6, -10);
      scene.add(rimLight);

      // Materiais reativos a window.__FORJA3D__
      var playerMat = new THREE.MeshStandardMaterial({ color: cfg.playerColor, metalness: 0.35, roughness: 0.32 });
      var obsMat = new THREE.MeshStandardMaterial({ color: cfg.obstacleColor, metalness: 0.25, roughness: 0.42 });
      var accentMat = new THREE.MeshStandardMaterial({ color: cfg.accentColor, emissive: cfg.accentColor, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.2 });
      var groundMat = new THREE.MeshStandardMaterial({ color: cfg.groundColor, roughness: 0.88, metalness: 0.06 });
      var bulletMat = new THREE.MeshBasicMaterial({ color: cfg.bulletColor });

      // Chão / pista natural até o horizonte
      var ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      if (cfg.preset === 'three_space') ground.visible = false;
      scene.add(ground);

      // Faixas da estrada (corrida)
      var laneStripes = [];
      if (cfg.preset === 'three_runner') {
        var roadBase = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.12, 260), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.9 }));
        roadBase.position.set(0, -0.02, 80); roadBase.receiveShadow = true; scene.add(roadBase);
        var curbL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 260), accentMat);
        curbL.position.set(-5.3, 0.15, 80); scene.add(curbL);
        var curbR = curbL.clone(); curbR.position.x = 5.3; scene.add(curbR);
        var stripeMat = new THREE.MeshBasicMaterial({ color: '#e2e8f0' });
        for (var si = 0; si < 22; si++) {
          var s1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 3.2), stripeMat);
          s1.position.set(-1.75, 0.06, -10 + si * 9);
          scene.add(s1); laneStripes.push(s1);
          var s2 = s1.clone(); s2.position.x = 1.75; scene.add(s2); laneStripes.push(s2);
        }
      }

      // Modelo composto do jogador (THREE.Group multi-peças)
      var player = new THREE.Group();
      var wheels = [];
      if (cfg.preset === 'three_runner') {
        var body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.55, 2.7), playerMat);
        body.position.y = 0.52; body.castShadow = true; player.add(body);
        var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.48, 1.35), new THREE.MeshStandardMaterial({ color: '#e0f2fe', metalness: 0.75, roughness: 0.12 }));
        cabin.position.set(0, 0.96, -0.1); cabin.castShadow = true; player.add(cabin);
        var spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.38), accentMat);
        spoiler.position.set(0, 0.95, -1.25); player.add(spoiler);
        var hlMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });
        var tlMat = new THREE.MeshBasicMaterial({ color: '#fb7185' });
        var hlL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.1), hlMat); hlL.position.set(-0.48, 0.55, 1.36); player.add(hlL);
        var hlR = hlL.clone(); hlR.position.x = 0.48; player.add(hlR);
        var tlL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.1), tlMat); tlL.position.set(-0.45, 0.56, -1.36); player.add(tlL);
        var tlR = tlL.clone(); tlR.position.x = 0.45; player.add(tlR);
        var wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 16);
        wheelGeo.rotateZ(Math.PI / 2);
        var wheelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.9 });
        var wPos = [[-0.78, 0.32, 0.85], [0.78, 0.32, 0.85], [-0.78, 0.32, -0.85], [0.78, 0.32, -0.85]];
        for (var wi = 0; wi < wPos.length; wi++) {
          var wh = new THREE.Mesh(wheelGeo, wheelMat);
          wh.position.set(wPos[wi][0], wPos[wi][1], wPos[wi][2]); wh.castShadow = true;
          player.add(wh); wheels.push(wh);
        }
      } else if (cfg.preset === 'three_space') {
        var fuse = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.5, 8), playerMat);
        fuse.rotation.x = Math.PI / 2; player.add(fuse);
        var wing = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.12, 0.95), playerMat);
        wing.position.set(0, 0, -0.35); player.add(wing);
        var fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.8), accentMat);
        fin.position.set(0, 0.32, -0.78); player.add(fin);
        var canopy = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), new THREE.MeshStandardMaterial({ color: '#7dd3fc', metalness: 0.8, roughness: 0.1 }));
        canopy.scale.set(0.9, 0.65, 1.5); canopy.position.set(0, 0.28, 0.18); player.add(canopy);
        var cannonGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8); cannonGeo.rotateX(Math.PI / 2);
        var cL = new THREE.Mesh(cannonGeo, accentMat); cL.position.set(-1.1, -0.04, 0.3); player.add(cL);
        var cR = cL.clone(); cR.position.x = 1.1; player.add(cR);
        var thr = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.9, 8), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
        thr.rotation.x = -Math.PI / 2; thr.position.set(0, 0, -1.65); player.add(thr);
        player.position.y = 1.6;
      } else {
        // Explorador articulado (Arena 3D)
        var torso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 0.45), playerMat);
        torso.position.y = 1.15; torso.castShadow = true; player.add(torso);
        var head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.6 }));
        head.position.y = 1.92; head.castShadow = true; player.add(head);
        var visor = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.24), new THREE.MeshStandardMaterial({ color: '#0ea5e9', metalness: 0.8, roughness: 0.15 }));
        visor.position.set(0, 1.94, 0.24); player.add(visor);
        var pack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.65, 0.26), accentMat);
        pack.position.set(0, 1.2, -0.32); player.add(pack);
        var limbGeo = new THREE.BoxGeometry(0.24, 0.65, 0.24);
        var armL = new THREE.Mesh(limbGeo, playerMat); armL.position.set(-0.52, 1.15, 0); player.add(armL);
        var armR = armL.clone(); armR.position.x = 0.52; player.add(armR);
        var legGeo = new THREE.BoxGeometry(0.28, 0.7, 0.28);
        var legMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });
        var legL = new THREE.Mesh(legGeo, legMat); legL.position.set(-0.2, 0.35, 0); player.add(legL);
        var legR = legL.clone(); legR.position.x = 0.2; player.add(legR);
        player.userData = { armL: armL, armR: armR, legL: legL, legR: legR };
      }
      scene.add(player);

      // Decoração natural ao redor (árvores / pilares)
      var decor = [];
      if (cfg.preset !== 'three_space') {
        var trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.95 });
        var leafMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.82 });
        var rockMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.9 });
        for (var di = 0; di < 24; di++) {
          var tree = new THREE.Group();
          var tr = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.38, 2.2, 8), trunkMat);
          tr.position.y = 1.1; tr.castShadow = true; tree.add(tr);
          var lf1 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.8, 7), leafMat);
          lf1.position.y = 3.1; lf1.castShadow = true; tree.add(lf1);
          var lf2 = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.1, 7), leafMat);
          lf2.position.y = 4.6; lf2.castShadow = true; tree.add(lf2);
          if (cfg.preset === 'three_runner') {
            var side = di % 2 === 0 ? -1 : 1;
            tree.position.set(side * (8 + Math.random() * 14), 0, -6 + di * 6.5);
          } else {
            var ang = (di / 24) * Math.PI * 2;
            var rad = 16 + Math.random() * 20;
            tree.position.set(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
          }
          scene.add(tree); decor.push(tree);
          if (di % 3 === 0) {
            var rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75 + Math.random() * 0.5, 0), rockMat);
            rk.position.set(tree.position.x + (Math.random() - 0.5) * 3, 0.45, tree.position.z + (Math.random() - 0.5) * 3);
            rk.castShadow = true; rk.receiveShadow = true; scene.add(rk);
          }
        }
      }

      // Obstáculos / inimigos compostos
      var enemies = [];
      function makeEnemyMesh() {
        var g = new THREE.Group();
        if (cfg.preset === 'three_space') {
          var core = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), obsMat); g.add(core);
          var ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 8, 18), accentMat);
          ring.rotation.x = Math.PI / 2; g.add(ring);
        } else if (cfg.preset === 'three_arena') {
          var bodyD = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), obsMat);
          bodyD.position.y = 1.2; bodyD.castShadow = true; g.add(bodyD);
          var eye = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: '#fef08a' }));
          eye.position.set(0, 1.25, 0.5); g.add(eye);
          var halo = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.08, 6, 16), accentMat);
          halo.rotation.x = Math.PI / 2; halo.position.y = 1.2; g.add(halo);
        } else {
          var blk = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.25, 1.25), obsMat);
          blk.position.y = 0.62; blk.castShadow = true; g.add(blk);
          var stripe = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.22, 1.3), accentMat);
          stripe.position.y = 0.9; g.add(stripe);
        }
        return g;
      }

      function syncEnemyCount() {
        var want = Math.max(2, Math.min(40, Math.round(cfg.enemyCount || 6)));
        while (enemies.length < want) {
          var m = makeEnemyMesh();
          var angle = Math.random() * Math.PI * 2;
          if (cfg.preset === 'three_arena') {
            m.position.set(Math.cos(angle) * (9 + Math.random() * 10), 0, Math.sin(angle) * (9 + Math.random() * 10));
          } else {
            m.position.set((Math.random() * 2 - 1) * (cfg.preset === 'three_space' ? 9 : 3.6), cfg.preset === 'three_space' ? 1.6 : 0, 22 + enemies.length * 7.5);
          }
          m.userData = { vx: (Math.random() - 0.5) * 3, vz: (Math.random() - 0.5) * 3 };
          scene.add(m); enemies.push(m);
        }
        while (enemies.length > want) {
          var rem = enemies.pop();
          scene.remove(rem);
        }
      }
      syncEnemyCount();

      // Chefe (Boss) composto
      var boss = new THREE.Group();
      var bossHull = new THREE.Mesh(new THREE.OctahedronGeometry(2.6, 1), obsMat); boss.add(bossHull);
      var bossRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.28, 10, 28), accentMat);
      bossRing.rotation.x = Math.PI / 2; boss.add(bossRing);
      var bossEye = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12), new THREE.MeshBasicMaterial({ color: '#fde047' }));
      bossEye.position.set(0, 0, 2.2); boss.add(bossEye);
      boss.position.set(0, 2.8, 34);
      boss.visible = Boolean(cfg.bossActive);
      scene.add(boss);
      var bossHp = 20, bossMaxHp = 20;

      // Moedas / cristais coletáveis
      var coins = [];
      for (var ci = 0; ci < (cfg.preset === 'three_arena' ? 12 : 6); ci++) {
        var cMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), accentMat);
        if (cfg.preset === 'three_arena') {
          var ca = (ci / 12) * Math.PI * 2;
          cMesh.position.set(Math.cos(ca) * (5 + (ci % 3) * 4), 1.1, Math.sin(ca) * (5 + (ci % 3) * 4));
        } else {
          cMesh.position.set((Math.random() * 2 - 1) * 3.5, cfg.preset === 'three_space' ? 1.6 : 1.0, 14 + ci * 11);
        }
        scene.add(cMesh); coins.push(cMesh);
      }

      // Tiros
      var bullets = [];
      var fireCd = 0;

      // Sistema de partículas (chuva / neve / estrelas)
      var fxCount = 700;
      var fxGeo = new THREE.BufferGeometry();
      var fxPos = new Float32Array(fxCount * 3);
      for (var fi = 0; fi < fxCount; fi++) {
        fxPos[fi * 3] = (Math.random() - 0.5) * 90;
        fxPos[fi * 3 + 1] = Math.random() * 42;
        fxPos[fi * 3 + 2] = (Math.random() - 0.5) * 90;
      }
      fxGeo.setAttribute('position', new THREE.BufferAttribute(fxPos, 3));
      var fxMat = new THREE.PointsMaterial({ color: '#ffffff', size: 0.3, transparent: true, opacity: 0.85 });
      var fxPoints = new THREE.Points(fxGeo, fxMat);
      scene.add(fxPoints);

      // Reset hooks
      var py = 0, pvy = 0, yaw = 0, targetX = 0;
      var dragActive = false, dragX = 0;
      renderer.domElement.addEventListener('pointerdown', function (e) { dragActive = true; dragX = e.clientX; });
      window.addEventListener('pointerup', function () { dragActive = false; });
      window.addEventListener('pointermove', function (e) {
        if (!dragActive || cfg.preset !== 'three_arena') return;
        yaw -= (e.clientX - dragX) * 0.006;
        dragX = e.clientX;
      });

      onResetHooks.push(function () {
        player.position.set(0, cfg.preset === 'three_space' ? 1.6 : 0, 0);
        py = 0; pvy = 0; targetX = 0; yaw = 0;
        bossHp = bossMaxHp;
        for (var i = 0; i < bullets.length; i++) scene.remove(bullets[i]);
        bullets = [];
        for (var ei = 0; ei < enemies.length; ei++) {
          if (cfg.preset !== 'three_arena') {
            enemies[ei].position.z = 22 + ei * 8;
            enemies[ei].position.x = (Math.random() * 2 - 1) * (cfg.preset === 'three_space' ? 9 : 3.6);
          }
        }
      });

      function applyLiveCfg() {
        scene.background.set(cfg.skyColor);
        scene.fog.color.set(cfg.fogColor);
        scene.fog.density = cfg.fogDensity || 0.014;
        playerMat.color.set(cfg.playerColor);
        obsMat.color.set(cfg.obstacleColor);
        accentMat.color.set(cfg.accentColor);
        accentMat.emissive.set(cfg.accentColor);
        groundMat.color.set(cfg.groundColor);
        bulletMat.color.set(cfg.bulletColor);
        rimLight.color.set(cfg.accentColor);
        sun.intensity = cfg.lighting === 'night' ? 0.55 : cfg.lighting === 'neon' ? 0.75 : cfg.lighting === 'sunset' ? 1.2 : 1.4;
        hemi.intensity = cfg.lighting === 'night' ? 0.35 : cfg.lighting === 'neon' ? 0.45 : 0.9;
        boss.visible = Boolean(cfg.bossActive);
        bossBar.classList.toggle('show', Boolean(cfg.bossActive) && started && !gameOver);
        bossFill.style.width = Math.max(0, (bossHp / bossMaxHp) * 100) + '%';
        syncEnemyCount();
        fxPoints.visible = cfg.fx !== 'none';
        if (cfg.fx === 'rain') { fxMat.color.set('#bae6fd'); fxMat.size = 0.24; }
        else if (cfg.fx === 'snow') { fxMat.color.set('#ffffff'); fxMat.size = 0.36; }
        else if (cfg.fx === 'stars') { fxMat.color.set('#e2e8f0'); fxMat.size = 0.42; }
      }

      window.addEventListener('resize', function () {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      var clock = new THREE.Clock();
      var walkPhase = 0;

      function animate() {
        requestAnimationFrame(animate);
        var dt = Math.min(clock.getDelta(), 0.05);
        var spd = Math.max(0.25, cfg.speed || 1);
        applyLiveCfg();

        if (started && !gameOver && !paused) {
          score += dt * (cfg.preset === 'three_arena' ? 1 : 12 * spd);

          // Controles do jogador
          if (cfg.preset === 'three_runner') {
            if (keys['ArrowLeft'] || keys['KeyA']) targetX += dt * 11 * spd;
            if (keys['ArrowRight'] || keys['KeyD']) targetX -= dt * 11 * spd;
            targetX = Math.max(-3.8, Math.min(3.8, targetX));
            player.position.x += (targetX - player.position.x) * Math.min(1, dt * 12);
            player.rotation.z = (targetX - player.position.x) * -0.14;
            if ((keys['Space'] || keys['ArrowUp'] || keys['KeyW']) && py <= 0.01) { pvy = cfg.jumpForce || 10.5; beep(420, 0.09); }
            py += pvy * dt; pvy -= (cfg.gravity || 24) * dt;
            if (py < 0) { py = 0; pvy = 0; }
            player.position.y = py;
            for (var wi = 0; wi < wheels.length; wi++) wheels[wi].rotation.x += dt * 14 * spd;
            for (var si = 0; si < laneStripes.length; si++) {
              laneStripes[si].position.z -= dt * 22 * spd;
              if (laneStripes[si].position.z < -12) laneStripes[si].position.z += 198;
            }
            for (var di = 0; di < decor.length; di++) {
              decor[di].position.z -= dt * 22 * spd;
              if (decor[di].position.z < -14) decor[di].position.z += 156;
            }
          } else if (cfg.preset === 'three_space') {
            if (keys['ArrowLeft'] || keys['KeyA']) targetX += dt * 13 * spd;
            if (keys['ArrowRight'] || keys['KeyD']) targetX -= dt * 13 * spd;
            targetX = Math.max(-10, Math.min(10, targetX));
            player.position.x += (targetX - player.position.x) * Math.min(1, dt * 10);
            player.rotation.z = (targetX - player.position.x) * -0.12;
            fireCd -= dt;
            if ((cfg.autoFire || keys['Space']) && fireCd <= 0) {
              fireCd = cfg.autoFire ? 0.14 : 0.22;
              var bl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 1.35), bulletMat);
              bl.position.set(player.position.x, player.position.y, player.position.z + 1.5);
              scene.add(bl); bullets.push(bl);
              beep(720, 0.06, 'square');
            }
            for (var bi = bullets.length - 1; bi >= 0; bi--) {
              bullets[bi].position.z += dt * 42 * spd;
              if (bullets[bi].position.z > 70) { scene.remove(bullets[bi]); bullets.splice(bi, 1); }
            }
          } else {
            var moveF = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
            var moveR = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
            if (moveF || moveR) {
              walkPhase += dt * 12;
              var vx = (Math.sin(yaw) * moveF - Math.cos(yaw) * moveR) * 8.5 * spd;
              var vz = (Math.cos(yaw) * moveF + Math.sin(yaw) * moveR) * 8.5 * spd;
              player.position.x = Math.max(-24, Math.min(24, player.position.x + vx * dt));
              player.position.z = Math.max(-24, Math.min(24, player.position.z + vz * dt));
              player.rotation.y = Math.atan2(vx, vz);
              if (player.userData.legL) {
                player.userData.legL.rotation.x = Math.sin(walkPhase) * 0.65;
                player.userData.legR.rotation.x = -Math.sin(walkPhase) * 0.65;
                player.userData.armL.rotation.x = -Math.sin(walkPhase) * 0.55;
                player.userData.armR.rotation.x = Math.sin(walkPhase) * 0.55;
              }
            }
            if (keys['Space'] && py <= 0.01) { pvy = cfg.jumpForce || 10.5; beep(420, 0.09); }
            py += pvy * dt; pvy -= (cfg.gravity || 24) * dt;
            if (py < 0) { py = 0; pvy = 0; }
            player.position.y = py;
          }

          // Atualiza inimigos / obstáculos
          for (var ei = 0; ei < enemies.length; ei++) {
            var en = enemies[ei];
            en.rotation.y += dt * (cfg.preset === 'three_space' ? 1.8 : 0.6);
            if (cfg.preset === 'three_arena') {
              en.position.x += en.userData.vx * dt * spd;
              en.position.z += en.userData.vz * dt * spd;
              if (Math.abs(en.position.x) > 20) en.userData.vx *= -1;
              if (Math.abs(en.position.z) > 20) en.userData.vz *= -1;
            } else {
              en.position.z -= dt * (cfg.preset === 'three_space' ? 10 : 20) * spd;
              if (en.position.z < -4) {
                en.position.z = 58 + Math.random() * 18;
                en.position.x = (Math.random() * 2 - 1) * (cfg.preset === 'three_space' ? 9 : 3.6);
              }
            }
            if (cfg.preset === 'three_space') {
              for (var bj = bullets.length - 1; bj >= 0; bj--) {
                if (bullets[bj].position.distanceTo(en.position) < 1.6) {
                  score += 50;
                  en.position.z = 60 + Math.random() * 14;
                  en.position.x = (Math.random() * 2 - 1) * 9;
                  scene.remove(bullets[bj]); bullets.splice(bj, 1);
                  beep(520, 0.08);
                  break;
                }
              }
            }
            if (en.position.distanceTo(player.position) < 1.55 && py < 1.15) {
              if (cfg.preset !== 'three_arena') en.position.z = 58 + Math.random() * 10;
              else { en.position.x = (Math.random() - 0.5) * 28; en.position.z = (Math.random() - 0.5) * 28; }
              if (!cfg.immortal) {
                lives -= 1;
                beep(150, 0.2, 'sawtooth');
                if (lives <= 0) triggerGameOver('Você foi atingido!');
              }
            }
          }

          // Boss logic
          if (cfg.bossActive) {
            boss.position.x = Math.sin(performance.now() * 0.0014 * spd) * 7;
            boss.rotation.y += dt * 1.1;
            for (var bk = bullets.length - 1; bk >= 0; bk--) {
              if (bullets[bk].position.distanceTo(boss.position) < 3.6) {
                bossHp -= 1;
                score += 40;
                scene.remove(bullets[bk]); bullets.splice(bk, 1);
                beep(320, 0.09, 'sawtooth');
                if (bossHp <= 0) {
                  score += 500;
                  bossHp = bossMaxHp;
                  beep(920, 0.22);
                }
              }
            }
          }

          // Moedas / cristais
          for (var mi = 0; mi < coins.length; mi++) {
            var cm = coins[mi];
            cm.rotation.y += dt * 2.5;
            if (cfg.preset !== 'three_arena') {
              cm.position.z -= dt * 20 * spd;
              if (cm.position.z < -4) { cm.position.z = 54 + Math.random() * 14; cm.position.x = (Math.random() * 2 - 1) * 3.5; }
            }
            if (cm.position.distanceTo(player.position) < 1.8) {
              score += 50;
              beep(880, 0.09);
              if (cfg.preset === 'three_arena') { cm.position.x = (Math.random() - 0.5) * 26; cm.position.z = (Math.random() - 0.5) * 26; }
              else cm.position.z = 56;
            }
          }

          updateHud();
        }

        // Anima partículas
        if (cfg.fx !== 'none') {
          var attr = fxGeo.getAttribute('position');
          var arr = attr.array;
          var fy = cfg.fx === 'rain' ? -32 : cfg.fx === 'snow' ? -4.5 : 0;
          var fz = cfg.fx === 'stars' ? -18 * spd : 0;
          for (var pi = 0; pi < fxCount; pi++) {
            arr[pi * 3 + 1] += fy * dt;
            arr[pi * 3 + 2] += fz * dt;
            if (arr[pi * 3 + 1] < 0) arr[pi * 3 + 1] = 42;
            if (arr[pi * 3 + 2] < -45) arr[pi * 3 + 2] = 45;
          }
          attr.needsUpdate = true;
        }

        // Câmera (1ª pessoa / 3ª pessoa / visão de cima)
        player.visible = cfg.cameraMode !== 'first';
        if (cfg.preset === 'three_arena') {
          if (cfg.cameraMode === 'first') {
            camera.position.set(player.position.x, player.position.y + 1.9, player.position.z);
            camera.lookAt(player.position.x + Math.sin(yaw) * 10, player.position.y + 1.8, player.position.z + Math.cos(yaw) * 10);
          } else if (cfg.cameraMode === 'top') {
            camera.position.set(player.position.x, 22, player.position.z - 2);
            camera.lookAt(player.position.x, 0, player.position.z);
          } else {
            camera.position.set(player.position.x - Math.sin(yaw) * 8.5, player.position.y + 5.2, player.position.z - Math.cos(yaw) * 8.5);
            camera.lookAt(player.position.x, player.position.y + 1.4, player.position.z);
          }
        } else {
          if (cfg.cameraMode === 'first') {
            camera.position.set(player.position.x, player.position.y + 1.65, 0.2);
            camera.lookAt(player.position.x, player.position.y + 1.35, 30);
          } else if (cfg.cameraMode === 'top') {
            camera.position.set(player.position.x * 0.4, 18, -3);
            camera.lookAt(player.position.x * 0.2, 0, 12);
          } else {
            camera.position.set(player.position.x * 0.55, cfg.preset === 'three_space' ? 5.6 : 4.2, -7.8);
            camera.lookAt(player.position.x * 0.25, 1.3, 14);
          }
        }

        renderer.render(scene, camera);
      }
      animate();
    } catch (err) {
      startOfflineCanvas3D();
    }
  }

  bootThree();
})();`;
}

export function buildThreeJsGame(
  prompt: string,
  preset: ThreeGamePreset,
  mode: OutputMode
): { plan: GenerationPlan; files: GeneratedFiles } {
  const t0 = performance.now();
  const cfg = buildInitialConfig(prompt, preset);
  const cssCode = buildThreeCss(cfg);
  const htmlBody = buildThreeBody(cfg);
  const scriptJs = buildThreeScript(cfg);

  const importMap = `<script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
    }
  }
  </script>`;

  const singleHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(cfg.title)}</title>
  ${importMap}
  <style>
${cssCode}
  </style>
</head>
<body>
${htmlBody}
  <script>
${scriptJs}
  </script>
</body>
</html>`;

  const indexHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(cfg.title)}</title>
  ${importMap}
  <link rel="stylesheet" href="style.css" />
</head>
<body>
${htmlBody}
  <script src="script.js"></script>
</body>
</html>`;

  const plan: GenerationPlan = {
    originalPrompt: prompt,
    expandedPrompt: prompt,
    detectedTokens: [],
    blueprintId: preset,
    blueprintTitle: cfg.title,
    theme: {
      id: cfg.lighting,
      name: cfg.lighting === 'neon' ? 'Neon 3D' : cfg.lighting === 'night' ? 'Noite 3D' : cfg.lighting === 'sunset' ? 'Pôr do Sol 3D' : 'Dia 3D',
      isDark: cfg.lighting === 'night' || cfg.lighting === 'neon',
      primary: cfg.playerColor,
      accent: cfg.accentColor,
      bg: cfg.skyColor,
      surface: '#0f172a',
      text: '#f8fafc',
    },
    includedModules: ['Three.js r170', 'Fallback 3D Offline', 'Modelos Compostos THREE.Group', 'Config ao vivo __FORJA3D__'],
    includedAssets: [],
    withSound: cfg.soundEnabled,
    withStorage: true,
    appliedHtmlRules: [
      { stepOrder: 1, title: 'ImportMap Three.js r170 + WebGL PBR', ruleKey: 'three_init' },
      { stepOrder: 2, title: 'Modelos compostos THREE.Group + luzes e névoa', ruleKey: 'three_scene' },
      { stepOrder: 3, title: 'Estado ao vivo window.__FORJA3D__ para edições', ruleKey: 'three_live_cfg' },
      { stepOrder: 4, title: 'Fallback 3D em Canvas 100% offline', ruleKey: 'three_offline_fallback' },
    ],
    customTitle: cfg.title,
    mode,
    confidence: 97,
    elapsedMs: Math.max(1, Math.round(performance.now() - t0)),
    thinkingSteps: [
      { step: 1, title: 'Motor 3D selecionado', detail: `Preset "${cfg.title}" (${preset}) usando Three.js r170 + RoomEnvironment + PBR.` },
      { step: 2, title: 'Cena e modelos compostos', detail: `Iluminação "${cfg.lighting}", câmera "${cfg.cameraMode}", partículas "${cfg.fx}", boss=${cfg.bossActive}.` },
      { step: 3, title: 'Resiliência offline', detail: 'Incluído renderizador 3D perspective em Canvas como fallback automático se abrir sem internet.' },
    ],
  };

  return {
    plan,
    files: {
      singleHtml,
      indexHtml,
      styleCss: cssCode,
      scriptJs,
    },
  };
}
