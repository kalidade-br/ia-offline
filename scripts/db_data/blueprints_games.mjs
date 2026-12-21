// Blueprints completos de jogos interativos para o banco SQLite (.db).
// Todos usam tokens {{PRIMARY}}, {{BG}}, {{SURFACE}}, {{TEXT}}, {{ASSET_*}}, {{SOUND_ENABLED}}.

export const GAME_BLUEPRINTS = [
  {
    blueprint_id: 'dino_chrome',
    title: 'Jogo do Dino (Estilo Chrome)',
    category: 'Jogos',
    keywords: 'dino dinossauro chrome trex t-rex cacto correr pular deserto offline',
    description: 'Corredor infinito estilo Chrome com sprites SVG/Base64 do dinossauro, cactos, pterodáctilos, ciclo dia/noite, agachamento, som Web Audio e recorde salvo localmente.',
    required_assets: 'dino_runner,dino_duck,cactus_small,pterodactyl',
    html_body: `<main class="game-shell">
  <header class="game-top">
    <div>
      <h1>{{TITLE}}</h1>
      <p class="subtitle">Espaço / ↑ para pular · ↓ para abaixar · Toque na tela</p>
    </div>
    <div class="scores">
      <div class="score-box"><span class="label">Recorde</span><strong id="hiScore">00000</strong></div>
      <div class="score-box"><span class="label">Pontos</span><strong id="curScore">00000</strong></div>
    </div>
  </header>

  <section class="stage-wrap">
    <canvas id="gameCanvas" width="840" height="260" aria-label="Área do jogo do dinossauro"></canvas>
    <div id="overlay" class="overlay">
      <img src="{{ASSET_dino_runner}}" alt="Dinossauro" class="overlay-dino" />
      <h2 id="overlayTitle">Pronto para correr?</h2>
      <p id="overlayDesc">Desvie de cactos e pterodáctilos. Sprites 100% em código SVG/Base64.</p>
      <button id="startBtn" class="btn-primary">Começar jogo</button>
    </div>
  </section>

  <div class="controls-bar">
    <div class="touch-btns">
      <button id="jumpBtn" class="btn-ctrl">Pular</button>
      <button id="duckBtn" class="btn-ctrl">Abaixar</button>
    </div>
    <div class="toggles">
      <button id="soundToggle" class="btn-ctrl">Som: Ligado</button>
      <button id="nightToggle" class="btn-ctrl">Modo: Auto</button>
    </div>
  </div>

  <footer class="sprite-legend">
    <span>Sprites embutidos em Base64:</span>
    <img src="{{ASSET_dino_runner}}" alt="Dino" />
    <img src="{{ASSET_dino_duck}}" alt="Dino abaixado" />
    <img src="{{ASSET_cactus_small}}" alt="Cacto" />
    <img src="{{ASSET_pterodactyl}}" alt="Pterodáctilo" />
  </footer>
</main>`,
    css_code: `body {
  font-family: system-ui, -apple-system, sans-serif;
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.game-shell {
  width: 100%;
  max-width: 880px;
  background: var(--surface);
  border: 1px solid rgba(100,116,139,0.22);
  border-radius: 16px;
  padding: 22px;
  box-shadow: 0 12px 32px rgba(15,23,42,0.08);
}
.game-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
h1 { font-size: 1.35rem; font-weight: 700; letter-spacing: -0.02em; }
.subtitle { font-size: 0.85rem; opacity: 0.68; margin-top: 4px; }
.scores { display: flex; gap: 18px; font-variant-numeric: tabular-nums; }
.score-box { display: flex; flex-direction: column; align-items: flex-end; }
.score-box .label { font-size: 0.72rem; opacity: 0.6; }
.score-box strong { font-family: ui-monospace, monospace; font-size: 1.25rem; color: var(--primary); }
.stage-wrap {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(100,116,139,0.25);
  background: #f8fafc;
}
canvas { display: block; width: 100%; height: auto; touch-action: none; }
.overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(248,250,252,0.88);
  color: #0f172a;
  text-align: center;
  padding: 16px;
  backdrop-filter: blur(2px);
}
.overlay.hidden { display: none; }
.overlay-dino { width: 52px; height: 52px; image-rendering: pixelated; }
.overlay h2 { font-size: 1.2rem; font-weight: 700; }
.overlay p { font-size: 0.86rem; opacity: 0.75; max-width: 360px; }
.btn-primary {
  margin-top: 4px;
  background: var(--primary);
  color: #fff;
  border: none;
  padding: 10px 22px;
  border-radius: 9px;
  font-weight: 600;
  font-size: 0.92rem;
  cursor: pointer;
}
.btn-primary:hover { filter: brightness(1.08); }
.controls-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}
.touch-btns, .toggles { display: flex; gap: 8px; }
.btn-ctrl {
  padding: 8px 14px;
  border-radius: 8px;
  border: 1px solid rgba(100,116,139,0.28);
  background: transparent;
  color: var(--text);
  font-size: 0.84rem;
  font-weight: 500;
  cursor: pointer;
}
.btn-ctrl:hover { background: rgba(100,116,139,0.1); }
.sprite-legend {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(100,116,139,0.16);
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.78rem;
  opacity: 0.72;
}
.sprite-legend img { width: 28px; height: 28px; object-fit: contain; image-rendering: pixelated; }`,
    js_code: `(function () {
  "use strict";
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayDesc = document.getElementById('overlayDesc');
  const startBtn = document.getElementById('startBtn');
  const curScoreEl = document.getElementById('curScore');
  const hiScoreEl = document.getElementById('hiScore');
  const soundToggle = document.getElementById('soundToggle');
  const nightToggle = document.getElementById('nightToggle');
  const jumpBtn = document.getElementById('jumpBtn');
  const duckBtn = document.getElementById('duckBtn');

  const STORAGE_OK = {{STORAGE_ENABLED}};
  let soundOn = {{SOUND_ENABLED}};
  let nightMode = 'auto'; // auto | day | night
  const GROUND_Y = 216;
  const W = canvas.width;
  const H = canvas.height;

  const sprites = {
    dino: new Image(),
    duck: new Image(),
    cactus: new Image(),
    ptero: new Image()
  };
  sprites.dino.src = "{{ASSET_dino_runner}}";
  sprites.duck.src = "{{ASSET_dino_duck}}";
  sprites.cactus.src = "{{ASSET_cactus_small}}";
  sprites.ptero.src = "{{ASSET_pterodactyl}}";

  let audioCtx = null;
  function beep(freq, dur, type = 'square', vol = 0.05) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = vol;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch {}
  }

  let hiScore = STORAGE_OK ? Number(localStorage.getItem('forja_dino_hi') || 0) : 0;
  const pad = n => String(Math.floor(n)).padStart(5, '0');
  hiScoreEl.textContent = pad(hiScore);

  const dino = { x: 64, y: GROUND_Y - 52, w: 48, h: 52, vy: 0, ducking: false, grounded: true, runTick: 0 };
  let obstacles = [];
  let clouds = [];
  let groundOffset = 0;
  let score = 0;
  let speed = 6.2;
  let spawnTimer = 70;
  let running = false;
  let rafId = null;
  let lastMilestone = 0;

  function initWorld() {
    obstacles = [];
    clouds = [
      { x: 180, y: 48, w: 54 },
      { x: 470, y: 34, w: 72 },
      { x: 740, y: 60, w: 46 }
    ];
    score = 0;
    lastMilestone = 0;
    speed = 6.2;
    spawnTimer = 68;
    dino.y = GROUND_Y - 52;
    dino.vy = 0;
    dino.h = 52;
    dino.w = 48;
    dino.ducking = false;
    dino.grounded = true;
    curScoreEl.textContent = '00000';
  }

  function jump() {
    if (!running) { startGame(); return; }
    if (dino.grounded) {
      dino.vy = -12.6;
      dino.grounded = false;
      beep(520, 0.08, 'triangle', 0.08);
    }
  }

  function setDuck(active) {
    if (!running) return;
    dino.ducking = active;
    if (active && !dino.grounded) dino.vy += 4.5;
  }

  function isNight() {
    if (nightMode === 'night') return true;
    if (nightMode === 'day') return false;
    return Math.floor(score / 400) % 2 === 1;
  }

  function spawnObstacle() {
    const usePtero = score > 160 && Math.random() < 0.34;
    if (usePtero) {
      const levels = [GROUND_Y - 34, GROUND_Y - 68, GROUND_Y - 96];
      obstacles.push({
        type: 'ptero',
        x: W + 20,
        y: levels[Math.floor(Math.random() * levels.length)],
        w: 50,
        h: 28
      });
    } else {
      const scale = Math.random() < 0.45 ? 1.25 : 0.95;
      const w = Math.round(34 * scale);
      const h = Math.round(44 * scale);
      obstacles.push({ type: 'cactus', x: W + 20, y: GROUND_Y - h, w, h });
    }
  }

  function hit(a, b) {
    const m = 8;
    return a.x + m < b.x + b.w - m &&
           a.x + a.w - m > b.x + m &&
           a.y + m < b.y + b.h - m &&
           a.y + a.h - m > b.y + m;
  }

  function endGame() {
    running = false;
    cancelAnimationFrame(rafId);
    beep(180, 0.22, 'sawtooth', 0.08);
    if (score > hiScore) {
      hiScore = Math.floor(score);
      if (STORAGE_OK) localStorage.setItem('forja_dino_hi', String(hiScore));
      hiScoreEl.textContent = pad(hiScore);
    }
    overlayTitle.textContent = 'Fim de jogo!';
    overlayDesc.textContent = 'Pontuação: ' + Math.floor(score) + ' · Recorde: ' + hiScore;
    startBtn.textContent = 'Jogar novamente';
    overlay.classList.remove('hidden');
  }

  function draw() {
    const night = isNight();
    ctx.fillStyle = night ? '#0f172a' : '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    // Lua / Sol
    ctx.fillStyle = night ? '#e2e8f0' : '#f59e0b';
    ctx.beginPath();
    ctx.arc(W - 90, 52, night ? 14 : 18, 0, Math.PI * 2);
    ctx.fill();
    if (night) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(W - 83, 48, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nuvens
    ctx.fillStyle = night ? 'rgba(148,163,184,0.22)' : 'rgba(148,163,184,0.35)';
    clouds.forEach(c => {
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, c.w, 16, 8);
      ctx.fill();
    });

    // Solo
    ctx.strokeStyle = night ? '#475569' : '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(W, GROUND_Y);
    ctx.stroke();

    ctx.fillStyle = night ? '#334155' : '#94a3b8';
    for (let x = -(groundOffset % 36); x < W; x += 36) {
      ctx.fillRect(x, GROUND_Y + 8, 12, 2);
      ctx.fillRect(x + 20, GROUND_Y + 15, 6, 2);
    }

    // Obstáculos
    obstacles.forEach(o => {
      const img = o.type === 'ptero' ? sprites.ptero : sprites.cactus;
      ctx.save();
      if (night) ctx.filter = 'brightness(1.35) contrast(1.1)';
      if (img.complete) ctx.drawImage(img, o.x, o.y, o.w, o.h);
      ctx.restore();
    });

    // Dino
    ctx.save();
    if (night) ctx.filter = 'invert(0.88)';
    const bob = dino.grounded ? Math.sin(dino.runTick * 0.45) * 2.5 : 0;
    const sprite = dino.ducking && dino.grounded ? sprites.duck : sprites.dino;
    if (sprite.complete) {
      ctx.drawImage(sprite, dino.x, dino.y + bob, dino.w, dino.h);
    }
    ctx.restore();
  }

  function step() {
    if (!running) return;
    score += 0.16 * (speed / 6);
    speed = Math.min(13.5, 6.2 + score * 0.0045);
    groundOffset += speed;
    curScoreEl.textContent = pad(score);

    const milestone = Math.floor(score / 100);
    if (milestone > lastMilestone) {
      lastMilestone = milestone;
      beep(880, 0.1, 'sine', 0.06);
    }

    // Nuvens
    clouds.forEach(c => {
      c.x -= speed * 0.25;
      if (c.x + c.w < -10) { c.x = W + 20 + Math.random() * 120; c.y = 26 + Math.random() * 55; }
    });

    // Dino física
    if (dino.ducking && dino.grounded) {
      dino.w = 60; dino.h = 34; dino.y = GROUND_Y - 34;
    } else {
      dino.w = 48; dino.h = 52;
      dino.vy += 0.68;
      dino.y += dino.vy;
      if (dino.y >= GROUND_Y - dino.h) {
        dino.y = GROUND_Y - dino.h;
        dino.vy = 0;
        dino.grounded = true;
      }
    }
    dino.runTick++;

    // Obstáculos
    spawnTimer--;
    if (spawnTimer <= 0) {
      spawnObstacle();
      spawnTimer = Math.max(38, Math.round(92 - speed * 3.5 + Math.random() * 38));
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      o.x -= speed;
      if (hit(dino, o)) { draw(); endGame(); return; }
      if (o.x + o.w < -20) obstacles.splice(i, 1);
    }

    draw();
    rafId = requestAnimationFrame(step);
  }

  function startGame() {
    initWorld();
    running = true;
    overlay.classList.add('hidden');
    beep(660, 0.08, 'triangle', 0.06);
    rafId = requestAnimationFrame(step);
  }

  soundToggle.textContent = 'Som: ' + (soundOn ? 'Ligado' : 'Desligado');
  soundToggle.onclick = () => {
    soundOn = !soundOn;
    soundToggle.textContent = 'Som: ' + (soundOn ? 'Ligado' : 'Desligado');
  };
  nightToggle.onclick = () => {
    nightMode = nightMode === 'auto' ? 'night' : nightMode === 'night' ? 'day' : 'auto';
    nightToggle.textContent = 'Modo: ' + (nightMode === 'auto' ? 'Auto' : nightMode === 'night' ? 'Noite' : 'Dia');
    draw();
  };

  startBtn.onclick = startGame;
  jumpBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); jump(); });
  duckBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); setDuck(true); });
  duckBtn.addEventListener('pointerup', () => setDuck(false));
  duckBtn.addEventListener('pointerleave', () => setDuck(false));
  canvas.addEventListener('pointerdown', () => jump());

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      jump();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      setDuck(true);
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') setDuck(false);
  });

  draw();
})();`,
  },

  {
    blueprint_id: 'snake_arcade',
    title: 'Jogo da Cobrinha (Snake)',
    category: 'Jogos',
    keywords: 'cobrinha cobra snake serpente maca arcade retrô',
    description: 'Clássico Snake em Canvas com maçã pixel-art SVG/Base64, velocidades ajustáveis, modo atravessar parede e controles de toque.',
    required_assets: 'snake_apple',
    html_body: `<main class="wrap">
  <header class="top">
    <div><h1>{{TITLE}}</h1><p>Setas ou WASD · Maçã em código SVG/Base64</p></div>
    <div class="stats">
      <div><span>Recorde</span><strong id="hi">0</strong></div>
      <div><span>Pontos</span><strong id="sc">0</strong></div>
    </div>
  </header>
  <canvas id="c" width="440" height="440"></canvas>
  <div class="bar">
    <button id="play" class="btn">Iniciar</button>
    <select id="spd" class="sel"><option value="125">Normal</option><option value="85">Rápido</option><option value="175">Tranquilo</option></select>
    <label class="chk"><input type="checkbox" id="wrapWall" checked /> Atravessar paredes</label>
  </div>
  <div class="dpad">
    <button data-d="0,-1">↑</button>
    <div><button data-d="-1,0">←</button><button data-d="0,1">↓</button><button data-d="1,0">→</button></div>
  </div>
</main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
.wrap{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:20px;max-width:484px;width:100%}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px}
h1{font-size:1.25rem;font-weight:700}.top p{font-size:.8rem;opacity:.65}
.stats{display:flex;gap:14px;text-align:right;font-variant-numeric:tabular-nums}.stats span{display:block;font-size:.7rem;opacity:.6}.stats strong{font-size:1.2rem;color:var(--primary)}
canvas{width:100%;height:auto;display:block;border-radius:12px;border:1px solid rgba(100,116,139,.25);background:#0f172a}
.bar{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap}
.btn{background:var(--primary);color:#fff;border:none;padding:9px 18px;border-radius:8px;font-weight:600;cursor:pointer}
.sel{padding:8px 10px;border-radius:8px;border:1px solid rgba(100,116,139,.3);background:var(--surface);color:var(--text)}
.chk{font-size:.82rem;display:flex;align-items:center;gap:6px;margin-left:auto}
.dpad{margin-top:12px;display:flex;flex-direction:column;align-items:center;gap:6px}
.dpad div{display:flex;gap:6px}
.dpad button{width:46px;height:40px;border-radius:8px;border:1px solid rgba(100,116,139,.3);background:transparent;color:var(--text);font-size:1.1rem;cursor:pointer}`,
    js_code: `(()=>{const c=document.getElementById('c'),x=c.getContext('2d'),scEl=document.getElementById('sc'),hiEl=document.getElementById('hi');
const N=22,S=c.width/N,apple=new Image();apple.src="{{ASSET_snake_apple}}";
let snake,dir,nextDir,food,score,hi=({{STORAGE_ENABLED}}?Number(localStorage.getItem('forja_snake_hi')||0):0),timer=null;
hiEl.textContent=hi;
const spawnFood=()=>{do{food={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)};}while(snake.some(p=>p.x===food.x&&p.y===food.y));};
const start=()=>{clearInterval(timer);snake=[{x:10,y:11},{x:9,y:11},{x:8,y:11}];dir={x:1,y:0};nextDir=dir;score=0;scEl.textContent=0;spawnFood();timer=setInterval(tick,Number(document.getElementById('spd').value));draw();};
const tick=()=>{dir=nextDir;let h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
if(document.getElementById('wrapWall').checked){h.x=(h.x+N)%N;h.y=(h.y+N)%N;}
else if(h.x<0||h.y<0||h.x>=N||h.y>=N){return gameOver();}
if(snake.some(p=>p.x===h.x&&p.y===h.y))return gameOver();
snake.unshift(h);
if(h.x===food.x&&h.y===food.y){score+=10;scEl.textContent=score;if(score>hi){hi=score;hiEl.textContent=hi;if({{STORAGE_ENABLED}})localStorage.setItem('forja_snake_hi',hi);}spawnFood();}
else snake.pop();
draw();};
const gameOver=()=>{clearInterval(timer);timer=null;x.fillStyle='rgba(15,23,42,.72)';x.fillRect(0,0,c.width,c.height);x.fillStyle='#f8fafc';x.font='700 22px system-ui';x.textAlign='center';x.fillText('Fim de jogo · '+score+' pts',c.width/2,c.height/2);};
const draw=()=>{x.fillStyle='#0f172a';x.fillRect(0,0,c.width,c.height);x.strokeStyle='rgba(148,163,184,.08)';for(let i=0;i<=N;i++){x.beginPath();x.moveTo(i*S,0);x.lineTo(i*S,c.height);x.stroke();x.beginPath();x.moveTo(0,i*S);x.lineTo(c.width,i*S);x.stroke();}
if(apple.complete)x.drawImage(apple,food.x*S,food.y*S,S,S);
snake.forEach((p,i)=>{x.fillStyle=i===0?'#22c55e':'#16a34a';x.beginPath();x.roundRect(p.x*S+1,p.y*S+1,S-2,S-2,5);x.fill();});};
const setDir=(dx,dy)=>{if(dir&&dx===-dir.x&&dy===-dir.y)return;nextDir={x:dx,y:dy};};
window.addEventListener('keydown',e=>{const m={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[e.code];if(m){e.preventDefault();setDir(m[0],m[1]);}});
document.querySelectorAll('.dpad button').forEach(b=>b.onclick=()=>{const[dx,dy]=b.dataset.d.split(',').map(Number);setDir(dx,dy);});
document.getElementById('play').onclick=start;snake=[{x:10,y:11},{x:9,y:11}];food={x:15,y:11};dir={x:1,y:0};draw();})();`,
  },

  {
    blueprint_id: 'flappy_bird',
    title: 'Flappy Pássaro',
    category: 'Jogos',
    keywords: 'flappy passaro passarinho bird cano voar',
    description: 'Jogo de voo com gravidade suave, sprite SVG/Base64 do pássaro, canos infinitos, recorde e som.',
    required_assets: 'flappy_bird',
    html_body: `<main class="wrap"><div class="hdr"><h1>{{TITLE}}</h1><div>Pontos: <strong id="sc">0</strong> · Recorde: <strong id="hi">0</strong></div></div><canvas id="c" width="420" height="520"></canvas><p class="tip">Clique, toque ou aperte Espaço para voar</p></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
.wrap{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:18px;text-align:center;max-width:456px;width:100%}
.hdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-size:.9rem}h1{font-size:1.15rem;font-weight:700}
canvas{width:100%;height:auto;border-radius:12px;border:1px solid rgba(100,116,139,.25);display:block;cursor:pointer;touch-action:none}
.tip{font-size:.8rem;opacity:.65;margin-top:10px}`,
    js_code: `(()=>{const c=document.getElementById('c'),x=c.getContext('2d'),scEl=document.getElementById('sc'),hiEl=document.getElementById('hi');
const birdImg=new Image();birdImg.src="{{ASSET_flappy_bird}}";
let by=240,vy=0,pipes=[],score=0,hi=({{STORAGE_ENABLED}}?Number(localStorage.getItem('forja_flappy_hi')||0):0),run=false,tick=0;
hiEl.textContent=hi;
const reset=()=>{by=240;vy=0;pipes=[];score=0;scEl.textContent=0;tick=0;run=true;};
const flap=()=>{if(!run)reset();vy=-7.6;};
c.addEventListener('pointerdown',e=>{e.preventDefault();flap();});
window.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();flap();}});
const loop=()=>{
  const g=x.createLinearGradient(0,0,0,c.height);g.addColorStop(0,'#0284c7');g.addColorStop(1,'#bae6fd');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);
  if(run){
    tick++;vy+=0.38;by+=vy;
    if(tick%92===0){const gap=148,top=50+Math.random()*(c.height-gap-130);pipes.push({x:c.width,top,gap,passed:false});}
    pipes.forEach(p=>{p.x-=2.6;if(!p.passed&&p.x+56<96){p.passed=true;score++;scEl.textContent=score;if(score>hi){hi=score;hiEl.textContent=hi;if({{STORAGE_ENABLED}})localStorage.setItem('forja_flappy_hi',hi);}}});
    pipes=pipes.filter(p=>p.x>-70);
    const hit=by<0||by+30>c.height-28||pipes.some(p=>96+34>p.x&&96<p.x+56&&(by<p.top||by+26>p.top+p.gap));
    if(hit)run=false;
  }
  pipes.forEach(p=>{x.fillStyle='#16a34a';x.fillRect(p.x,0,56,p.top);x.fillRect(p.x,p.top+p.gap,56,c.height-p.top-p.gap-28);x.fillStyle='#15803d';x.fillRect(p.x-4,p.top-16,64,16);x.fillRect(p.x-4,p.top+p.gap,64,16);});
  x.fillStyle='#65a30d';x.fillRect(0,c.height-28,c.width,28);
  x.save();x.translate(114,by+14);x.rotate(Math.max(-0.45,Math.min(0.65,vy*0.06)));if(birdImg.complete)x.drawImage(birdImg,-22,-15,44,30);x.restore();
  if(!run){x.fillStyle='rgba(15,23,42,.55)';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.font='700 24px system-ui';x.textAlign='center';x.fillText(tick?'Fim de jogo!':'Flappy Pássaro',c.width/2,235);x.font='500 15px system-ui';x.fillText('Toque ou aperte Espaço para jogar',c.width/2,270);}
  requestAnimationFrame(loop);
};loop();})();`,
  },

  {
    blueprint_id: 'tic_tac_toe',
    title: 'Jogo da Velha',
    category: 'Jogos',
    keywords: 'velha tictactoe xis bolinha tabuleiro estrategia',
    description: 'Jogo da velha com modo contra IA imbatível ou 2 jogadores locais e placar.',
    required_assets: '',
    html_body: `<main class="box"><h1>{{TITLE}}</h1><div class="bar"><select id="mode"><option value="ai">Contra Computador</option><option value="pvp">2 Jogadores</option></select><button id="rst" class="btn">Nova partida</button></div><div class="scores"><span>X: <b id="sx">0</b></span><span>Empates: <b id="sd">0</b></span><span>O: <b id="so">0</b></span></div><div id="grid" class="grid"></div><p id="msg" class="msg">Vez de X</p></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
.box{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:24px;width:100%;max-width:380px;text-align:center}
h1{font-size:1.35rem;font-weight:700;margin-bottom:14px}
.bar{display:flex;gap:8px;justify-content:center;margin-bottom:12px}
select{padding:8px 10px;border-radius:8px;border:1px solid rgba(100,116,139,.3);background:var(--surface);color:var(--text)}
.btn{background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer}
.scores{display:flex;justify-content:space-around;font-size:.88rem;opacity:.85;margin-bottom:14px;font-variant-numeric:tabular-nums}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.cell{aspect-ratio:1;border-radius:12px;border:1px solid rgba(100,116,139,.28);background:rgba(100,116,139,.05);font-size:2.4rem;font-weight:700;cursor:pointer;color:var(--text)}
.cell.win{background:var(--primary);color:#fff}
.msg{margin-top:14px;font-weight:600;font-size:.98rem}`,
    js_code: `(()=>{const g=document.getElementById('grid'),m=document.getElementById('msg'),mode=document.getElementById('mode');
const W=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let b,turn,over,sc={X:0,O:0,D:0};
const check=arr=>{for(const l of W){const[a,c,d]=l;if(arr[a]&&arr[a]===arr[c]&&arr[a]===arr[d])return{w:arr[a],l};}return arr.every(Boolean)?{w:'D',l:[]}:null;};
const minimax=(arr,isMax)=>{const r=check(arr);if(r)return r.w==='O'?10:r.w==='X'?-10:0;let best=isMax?-99:99;for(let i=0;i<9;i++){if(!arr[i]){arr[i]=isMax?'O':'X';const v=minimax(arr,!isMax);arr[i]='';best=isMax?Math.max(best,v):Math.min(best,v);}}return best;};
const render=(winLine=[])=>{g.innerHTML='';b.forEach((v,i)=>{const btn=document.createElement('button');btn.className='cell'+(winLine.includes(i)?' win':'');btn.textContent=v;btn.onclick=()=>play(i);g.appendChild(btn);});};
const finish=r=>{over=true;sc[r.w]++;document.getElementById('sx').textContent=sc.X;document.getElementById('so').textContent=sc.O;document.getElementById('sd').textContent=sc.D;m.textContent=r.w==='D'?'Empate!':'Vitória de '+r.w+'!';render(r.l);};
const play=i=>{if(over||b[i])return;b[i]=turn;const r=check(b);if(r)return finish(r);turn=turn==='X'?'O':'X';m.textContent='Vez de '+turn;render();if(mode.value==='ai'&&turn==='O'&&!over){setTimeout(()=>{let bi=0,bs=-99;for(let k=0;k<9;k++){if(!b[k]){b[k]='O';const v=minimax(b,false);b[k]='';if(v>bs){bs=v;bi=k;}}}play(bi);},220);}};
const reset=()=>{b=Array(9).fill('');turn='X';over=false;m.textContent='Vez de X';render();};
document.getElementById('rst').onclick=reset;mode.onchange=reset;reset();})();`,
  },

  {
    blueprint_id: 'memory_match',
    title: 'Jogo da Memória SVG',
    category: 'Jogos',
    keywords: 'memoria cartas pares svg icones sprite',
    description: 'Jogo da memória com cartas ilustradas usando sprites SVG/Base64 embutidos diretamente no HTML.',
    required_assets: 'rocket_launch,star_gold,gem_diamond,robot_head,heart_icon,coffee_cup,cat_pixel,trophy_cup',
    html_body: `<main class="wrap"><header class="top"><h1>{{TITLE}}</h1><div class="stats"><span>Jogadas: <b id="mv">0</b></span><span>Tempo: <b id="tm">0s</b></span><button id="rst" class="btn">Reiniciar</button></div></header><div id="board" class="board"></div><p id="done" class="done"></p></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
.wrap{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:22px;max-width:560px;width:100%}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px}
h1{font-size:1.25rem;font-weight:700}.stats{display:flex;align-items:center;gap:14px;font-size:.86rem;font-variant-numeric:tabular-nums}
.btn{background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer}
.board{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.card{aspect-ratio:1;border-radius:12px;border:1px solid rgba(100,116,139,.28);background:var(--primary);color:#fff;font-size:1.6rem;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .16s}
.card.open,.card.matched{background:rgba(100,116,139,.08);transform:scale(1.02)}
.card img{width:62%;height:62%;object-fit:contain;display:none}
.card.open img,.card.matched img{display:block}.card.open span,.card.matched span{display:none}
.done{text-align:center;margin-top:14px;font-weight:700;color:var(--primary)}`,
    js_code: `(()=>{const imgs=[{k:'Foguete',u:"{{ASSET_rocket_launch}}"},{k:'Estrela',u:"{{ASSET_star_gold}}"},{k:'Diamante',u:"{{ASSET_gem_diamond}}"},{k:'Robô',u:"{{ASSET_robot_head}}"},{k:'Coração',u:"{{ASSET_heart_icon}}"},{k:'Café',u:"{{ASSET_coffee_cup}}"},{k:'Gato',u:"{{ASSET_cat_pixel}}"},{k:'Troféu',u:"{{ASSET_trophy_cup}}"}];
const board=document.getElementById('board'),mv=document.getElementById('mv'),tm=document.getElementById('tm'),done=document.getElementById('done');
let deck=[],open=[],lock=false,moves=0,matches=0,secs=0,timer=null;
const start=()=>{clearInterval(timer);deck=[...imgs,...imgs].sort(()=>Math.random()-0.5);open=[];lock=false;moves=0;matches=0;secs=0;mv.textContent=0;tm.textContent='0s';done.textContent='';board.innerHTML='';
deck.forEach(item=>{const c=document.createElement('button');c.className='card';c.innerHTML='<span>?</span><img src="'+item.u+'" alt="'+item.k+'">';c.onclick=()=>{if(lock||c.classList.contains('open')||c.classList.contains('matched'))return;c.classList.add('open');open.push({c,item});if(open.length===2){moves++;mv.textContent=moves;lock=true;const[a,b]=open;if(a.item.k===b.item.k){a.c.classList.add('matched');b.c.classList.add('matched');open=[];lock=false;matches++;if(matches===imgs.length){clearInterval(timer);done.textContent='Parabéns! Você venceu em '+moves+' jogadas e '+secs+'s!';}}else{setTimeout(()=>{a.c.classList.remove('open');b.c.classList.remove('open');open=[];lock=false;},650);}}};board.appendChild(c);});
timer=setInterval(()=>{secs++;tm.textContent=secs+'s';},1000);};
document.getElementById('rst').onclick=start;start();})();`,
  },

  {
    blueprint_id: 'pong_neon',
    title: 'Pong Clássico',
    category: 'Jogos',
    keywords: 'pong pingpong tenis raquete ia placar',
    description: 'Pong clássico jogador contra CPU com efeito de velocidade e controle por mouse/toque ou teclado.',
    required_assets: '',
    html_body: `<main class="wrap"><div class="hdr"><h1>{{TITLE}}</h1><div>Você <b id="p1">0</b> × <b id="p2">0</b> CPU</div></div><canvas id="c" width="680" height="380"></canvas><div class="bar"><button id="rst" class="btn">Reiniciar placar</button><span>Mova o mouse/dedo ou use ↑ / ↓</span></div></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
.wrap{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:20px;max-width:720px;width:100%}
.hdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-variant-numeric:tabular-nums}h1{font-size:1.25rem;font-weight:700}
canvas{width:100%;height:auto;border-radius:12px;background:#0f172a;display:block;touch-action:none}
.bar{display:flex;justify-content:space-between;align-items:center;margin-top:12px;font-size:.82rem;opacity:.8}
.btn{background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer}`,
    js_code: `(()=>{const c=document.getElementById('c'),x=c.getContext('2d'),p1=document.getElementById('p1'),p2=document.getElementById('p2');
let py=150,cy=150,bx=340,by=190,vx=4.5,vy=3,s1=0,s2=0,keys={};
const resetBall=d=>{bx=340;by=190;vx=d*4.6;vy=(Math.random()-0.5)*5;};
c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();py=(e.clientY-r.top)*(c.height/r.height)-40;});
window.addEventListener('keydown',e=>keys[e.code]=true);window.addEventListener('keyup',e=>keys[e.code]=false);
document.getElementById('rst').onclick=()=>{s1=0;s2=0;p1.textContent=0;p2.textContent=0;resetBall(1);};
const loop=()=>{
  if(keys.ArrowUp||keys.KeyW)py-=6.5;if(keys.ArrowDown||keys.KeyS)py+=6.5;
  py=Math.max(0,Math.min(c.height-80,py));
  cy+=((by-40)-cy)*0.075;cy=Math.max(0,Math.min(c.height-80,cy));
  bx+=vx;by+=vy;
  if(by<8||by>c.height-8)vy=-vy;
  if(bx<30&&bx>16&&by>py&&by<py+80){vx=Math.min(10,-vx*1.06);vy+=(by-(py+40))*0.1;}
  if(bx>c.width-30&&bx<c.width-16&&by>cy&&by<cy+80){vx=-Math.min(10,vx*1.06);vy+=(by-(cy+40))*0.1;}
  if(bx<0){s2++;p2.textContent=s2;resetBall(1);}if(bx>c.width){s1++;p1.textContent=s1;resetBall(-1);}
  x.fillStyle='#0f172a';x.fillRect(0,0,c.width,c.height);
  x.setLineDash([8,8]);x.strokeStyle='rgba(148,163,184,.35)';x.beginPath();x.moveTo(c.width/2,0);x.lineTo(c.width/2,c.height);x.stroke();x.setLineDash([]);
  x.fillStyle='#38bdf8';x.fillRect(18,py,12,80);x.fillStyle='#f97316';x.fillRect(c.width-30,cy,12,80);
  x.fillStyle='#f8fafc';x.beginPath();x.arc(bx,by,8,0,Math.PI*2);x.fill();
  requestAnimationFrame(loop);
};loop();})();`,
  },

  {
    blueprint_id: 'breakout_blocks',
    title: 'Quebra-Blocos (Breakout)',
    category: 'Jogos',
    keywords: 'breakout arkanoid blocos tijolos quebrar bola',
    description: 'Clássico quebra-blocos colorido com vidas, níveis e controle por mouse, toque ou teclado.',
    required_assets: '',
    html_body: `<main class="wrap"><div class="hdr"><h1>{{TITLE}}</h1><div>Pontos: <b id="sc">0</b> · Vidas: <b id="lv">3</b></div></div><canvas id="c" width="600" height="400"></canvas><div class="bar"><button id="rst" class="btn">Novo jogo</button><span>Mova o mouse/dedo ou setas ← / →</span></div></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
.wrap{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:20px;max-width:640px;width:100%}
.hdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}h1{font-size:1.25rem;font-weight:700}
canvas{width:100%;height:auto;border-radius:12px;background:#0f172a;display:block;touch-action:none}
.bar{display:flex;justify-content:space-between;align-items:center;margin-top:12px;font-size:.82rem;opacity:.8}
.btn{background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer}`,
    js_code: `(()=>{const c=document.getElementById('c'),x=c.getContext('2d'),scEl=document.getElementById('sc'),lvEl=document.getElementById('lv');
const cols=8,rows=5,colors=['#ef4444','#f97316','#eab308','#22c55e','#3b82f6'];
let bricks,px,bx,by,vx,vy,score,lives;
const buildBricks=()=>{bricks=[];for(let r=0;r<rows;r++)for(let col=0;col<cols;col++)bricks.push({x:20+col*71,y:40+r*26,w:63,h:18,alive:true,c:colors[r]});};
const reset=()=>{buildBricks();px=250;bx=300;by=320;vx=3.6;vy=-3.8;score=0;lives=3;scEl.textContent=0;lvEl.textContent=3;};
c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();px=Math.max(0,Math.min(c.width-100,(e.clientX-r.left)*(c.width/r.width)-50));});
window.addEventListener('keydown',e=>{if(e.code==='ArrowLeft')px=Math.max(0,px-28);if(e.code==='ArrowRight')px=Math.min(c.width-100,px+28);});
document.getElementById('rst').onclick=reset;reset();
const loop=()=>{
  bx+=vx;by+=vy;
  if(bx<7||bx>c.width-7)vx=-vx;if(by<7)vy=-vy;
  if(by>c.height-28&&by<c.height-12&&bx>px&&bx<px+100){vy=-Math.abs(vy);vx=(bx-(px+50))*0.09;}
  if(by>c.height){lives--;lvEl.textContent=lives;if(lives<=0)reset();else{bx=300;by=320;vx=3.6;vy=-3.8;}}
  bricks.forEach(b=>{if(b.alive&&bx>b.x&&bx<b.x+b.w&&by>b.y&&by<b.y+b.h){b.alive=false;vy=-vy;score+=10;scEl.textContent=score;}});
  if(bricks.every(b=>!b.alive))buildBricks();
  x.fillStyle='#0f172a';x.fillRect(0,0,c.width,c.height);
  bricks.forEach(b=>{if(b.alive){x.fillStyle=b.c;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,4);x.fill();}});
  x.fillStyle='#f8fafc';x.beginPath();x.roundRect(px,c.height-24,100,12,6);x.fill();
  x.fillStyle='#38bdf8';x.beginPath();x.arc(bx,by,7,0,Math.PI*2);x.fill();
  requestAnimationFrame(loop);
};loop();})();`,
  },

  {
    blueprint_id: 'space_invaders',
    title: 'Defesa Espacial',
    category: 'Jogos',
    keywords: 'nave espaco espacial space invaders alien laser tiro',
    description: 'Shooter arcade com sprites SVG/Base64 de nave e alienígenas, ondas progressivas e tiros laser.',
    required_assets: 'spaceship,alien_bug',
    html_body: `<main class="wrap"><div class="hdr"><h1>{{TITLE}}</h1><div>Pontos: <b id="sc">0</b> · Onda: <b id="wv">1</b> · Vidas: <b id="lv">3</b></div></div><canvas id="c" width="600" height="420"></canvas><div class="bar"><button id="rst" class="btn">Reiniciar</button><span>← / → para mover · Espaço para atirar</span></div></main>`,
    css_code: `body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
.wrap{background:var(--surface);border:1px solid rgba(100,116,139,.25);border-radius:16px;padding:20px;max-width:640px;width:100%}
.hdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-size:.9rem;font-variant-numeric:tabular-nums}h1{font-size:1.25rem;font-weight:700}
canvas{width:100%;height:auto;border-radius:12px;background:#020617;display:block;touch-action:none}
.bar{display:flex;justify-content:space-between;align-items:center;margin-top:12px;font-size:.82rem;opacity:.8}
.btn{background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer}`,
    js_code: `(()=>{const c=document.getElementById('c'),x=c.getContext('2d'),scEl=document.getElementById('sc'),wvEl=document.getElementById('wv'),lvEl=document.getElementById('lv');
const ship=new Image(),alien=new Image();ship.src="{{ASSET_spaceship}}";alien.src="{{ASSET_alien_bug}}";
let px=280,bullets=[],ebullets=[],aliens=[],dir=1,speed=0.7,score=0,wave=1,lives=3,keys={},cd=0;
const spawn=()=>{aliens=[];for(let r=0;r<4;r++)for(let col=0;col<9;col++)aliens.push({x:70+col*52,y:40+r*36,w:34,h:24,alive:true});speed=0.65+wave*0.2;};
const reset=()=>{px=280;bullets=[];ebullets=[];score=0;wave=1;lives=3;scEl.textContent=0;wvEl.textContent=1;lvEl.textContent=3;spawn();};
window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space')e.preventDefault();});
window.addEventListener('keyup',e=>keys[e.code]=false);
c.addEventListener('pointerdown',()=>{if(cd<=0){bullets.push({x:px+20,y:370});cd=14;}});
document.getElementById('rst').onclick=reset;reset();
const loop=()=>{
  if(keys.ArrowLeft||keys.KeyA)px-=5;if(keys.ArrowRight||keys.KeyD)px+=5;px=Math.max(10,Math.min(c.width-52,px));
  if(cd>0)cd--;if(keys.Space&&cd===0){bullets.push({x:px+20,y:370});cd=14;}
  bullets.forEach(b=>b.y-=8);bullets=bullets.filter(b=>b.y>-10);
  let flip=false;const alive=aliens.filter(a=>a.alive);
  alive.forEach(a=>{a.x+=dir*speed;if(a.x<12||a.x+a.w>c.width-12)flip=true;});
  if(flip){dir=-dir;alive.forEach(a=>{a.y+=14;if(a.y>350)reset();});}
  if(alive.length&&Math.random()<0.015+wave*0.004){const s=alive[Math.floor(Math.random()*alive.length)];ebullets.push({x:s.x+s.w/2,y:s.y+s.h});}
  ebullets.forEach(b=>b.y+=4.2);ebullets=ebullets.filter(b=>b.y<c.height+10);
  bullets.forEach(b=>{alive.forEach(a=>{if(a.alive&&b.x>a.x&&b.x<a.x+a.w&&b.y>a.y&&b.y<a.y+a.h){a.alive=false;b.y=-99;score+=20;scEl.textContent=score;}});});
  ebullets.forEach(b=>{if(b.x>px&&b.x<px+42&&b.y>372&&b.y<402){b.y=999;lives--;lvEl.textContent=lives;if(lives<=0)reset();}});
  if(aliens.every(a=>!a.alive)){wave++;wvEl.textContent=wave;spawn();}
  x.fillStyle='#020617';x.fillRect(0,0,c.width,c.height);
  x.fillStyle='rgba(248,250,252,.4)';for(let i=0;i<24;i++)x.fillRect((i*97)%c.width,(i*53)%c.height,2,2);
  aliens.forEach(a=>{if(a.alive&&alien.complete)x.drawImage(alien,a.x,a.y,a.w,a.h);});
  if(ship.complete)x.drawImage(ship,px,372,42,30);
  x.fillStyle='#38bdf8';bullets.forEach(b=>x.fillRect(b.x-2,b.y,4,12));
  x.fillStyle='#ef4444';ebullets.forEach(b=>x.fillRect(b.x-2,b.y,4,10));
  requestAnimationFrame(loop);
};loop();})();`,
  },
];
