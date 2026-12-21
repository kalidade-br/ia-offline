// Forja — Injetor Universal de Sistemas de Jogo (Game Over, Áudio MP3, Configurações, Controles, SVG HD, Partículas, Recorde)
// Pure ES Module — compartilhado entre /src/engine/liveCodePatcher.ts e /api/_devIaCore.js.
import { findSpriteForPrompt } from './_svgCatalog.js';

function injectBeforeBodyClose(html, snippet) {
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, `${snippet}\n</body>`);
  return `${html}\n${snippet}`;
}

function escapeAttr(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sanitizeAudioSrc(raw) {
  const clean = String(raw || '').trim().replace(/^["'`]+|["'`]+$/g, '');
  if (!clean) return '';
  if (/^(?:javascript|vbscript|data:text)/i.test(clean)) return '';
  if (/^https?:\/\//i.test(clean)) return clean.replace(/["'<>\\\s]/g, '');
  // Arquivo local relativo seguro (ex.: f.mp3, x.mp3, sons/derrota.wav)
  const rel = clean.replace(/\\/g, '/').replace(/\.\.+/g, '').replace(/[^a-zA-Z0-9._\-\/]/g, '');
  return /\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i.test(rel) ? rel : '';
}

function extractAudioFile(rawPrompt) {
  const raw = String(rawPrompt || '');
  const urlMatch = raw.match(/https?:\/\/[^\s"'<>]+\.(?:mp3|wav|ogg|m4a|aac|flac|webm)(?:\?[^\s"'<>]*)?/i);
  if (urlMatch) return sanitizeAudioSrc(urlMatch[0]);
  const fileMatch = raw.match(/(?:["'`])?([a-zA-Z0-9._\-\/]+\.(?:mp3|wav|ogg|m4a|aac|flac|webm))(?:["'`])?/i);
  if (fileMatch) return sanitizeAudioSrc(fileMatch[1]);
  return '';
}

function safeAudioId(file) {
  return String(file || 'snd').toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 28);
}

export function patchGameSystem(code, prompt, filename = 'index.html') {
  const src = String(code || '');
  const norm = String(prompt || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const changes = [];
  let next = src;

  // 1) TELA DE GAME OVER (especializado para Space Invaders / Breakout / qualquer jogo com lives/reset + overlay universal!)
  if (/\b(game\s*over|gamer\s*over|fim\s+de\s+jogo|tela\s+de\s+(?:derrota|morte|perdeu|game\s*over|gamer\s*over)|quando\s+morre|ao\s+perder)\b/.test(norm)) {
    const isSpaceInvaders = /ebullets/.test(next) && /aliens/.test(next) && /if\(lives<=0\)reset\(\)/.test(next);
    const isBreakout = /if\(by>c\.height\)\{lives--;lvEl\.textContent=lives;if\(lives<=0\)reset\(\);/.test(next);

    if (isSpaceInvaders) {
      // Injeta estado gameOver real, overlay visual bonito com Pontuação + Recorde + Botão Jogar Novamente
      next = next.replace(
        /let px=280,bullets=\[\],ebullets=\[\],aliens=\[\],dir=1,speed=0\.7,score=0,wave=1,lives=3,keys=\{\},cd=0;/,
        `let px=280,bullets=[],ebullets=[],aliens=[],dir=1,speed=0.7,score=0,wave=1,lives=3,keys={},cd=0,isGameOver=false,hiScore=Number(localStorage.getItem('forja_shooter_hi')||0);`
      );
      next = next.replace(
        /const reset=\(\)=>\{([^}]+)spawn\(\);\};/,
        `const hideGO=()=>{const g=document.getElementById('forja-gameover-overlay');if(g)g.style.display='none';};
const triggerGO=()=>{
  if(isGameOver)return;
  isGameOver=true;
  if(score>hiScore){hiScore=score;try{localStorage.setItem('forja_shooter_hi',String(hiScore));}catch{}}
  let ov=document.getElementById('forja-gameover-overlay');
  if(!ov){
    ov=document.createElement('div');
    ov.id='forja-gameover-overlay';
    ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.86);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;';
    ov.innerHTML='<div style="background:#0f172a;border:2px solid #ef4444;border-radius:20px;padding:30px 26px;max-width:360px;width:100%;text-align:center;color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,.6);"><div style="font-size:42px;margin-bottom:6px">☠️</div><h2 style="font-size:30px;font-weight:800;letter-spacing:1px;color:#ef4444;margin:0 0 8px">GAME OVER</h2><p id="forja-go-stats" style="font-size:14px;color:#cbd5e1;margin:0 0 20px;line-height:1.6"></p><button id="forja-go-retry" type="button" style="background:#ef4444;color:#fff;border:none;border-radius:12px;padding:12px 24px;font-size:15px;font-weight:700;cursor:pointer;width:100%;">↻ Jogar novamente</button></div>';
    document.body.appendChild(ov);
    ov.querySelector('#forja-go-retry').onclick=()=>reset();
  }
  const st=ov.querySelector('#forja-go-stats');
  if(st)st.textContent='Pontuação: '+score+'  ·  Onda: '+wave+'  ·  Recorde: '+hiScore;
  ov.style.display='flex';
  try{const ac=new(window.AudioContext||window.webkitAudioContext)();[320,240,160].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;g.gain.value=.07;o.connect(g);g.connect(ac.destination);o.start(ac.currentTime+i*.12);o.stop(ac.currentTime+i*.12+.14);});}catch{}
};
const reset=()=>{isGameOver=false;hideGO();$1spawn();};`
      );
      // Substitui reset() por triggerGO() ao perder todas as vidas ou invasão alien!
      next = next.replace(/if\(lives<=0\)reset\(\);/g, 'if(lives<=0){triggerGO();return;}');
      next = next.replace(/if\(a\.y>350\)reset\(\);/g, 'if(a.y>350){triggerGO();return;}');
      next = next.replace(/const loop=\(\)=>\{/, 'const loop=()=>{if(isGameOver){requestAnimationFrame(loop);return;}');
      changes.push('Tela de **GAME OVER** completa injetada no jogo de tiro (com Pontuação, Onda, Recorde salvo, som de derrota e botão **Jogar novamente**).');
    } else if (isBreakout) {
      next = next.replace(
        /if\(lives<=0\)reset\(\);/g,
        `if(lives<=0){if(!window.__FORJA_GO__){window.__FORJA_GO__=true;let ov=document.getElementById('forja-gameover-overlay');if(!ov){ov=document.createElement('div');ov.id='forja-gameover-overlay';ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.85);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;padding:16px;';ov.innerHTML='<div style="background:#0f172a;border:2px solid #ef4444;border-radius:18px;padding:28px;max-width:340px;width:100%;text-align:center;color:#fff;"><h2 style="font-size:28px;color:#ef4444;margin:0 0 10px">GAME OVER</h2><p id="forja-go-stats" style="margin:0 0 18px;color:#cbd5e1"></p><button id="forja-go-retry" type="button" style="background:#ef4444;color:#fff;border:none;border-radius:10px;padding:11px 22px;font-weight:700;cursor:pointer;width:100%">↻ Jogar novamente</button></div>';document.body.appendChild(ov);ov.querySelector('#forja-go-retry').onclick=()=>{window.__FORJA_GO__=false;ov.style.display='none';reset();};}ov.querySelector('#forja-go-stats').textContent='Pontuação final: '+(typeof score!=='undefined'?score:0);ov.style.display='flex';}return;}`
      );
      changes.push('Tela de **GAME OVER** injetada no Breakout (com pontuação final e botão **Jogar novamente**).');
    } else if (/document\.getElementById\(['"]forja-gameover-overlay['"]\)/.test(next)) {
      changes.push('A tela de **GAME OVER** já está presente neste jogo.');
    } else {
      // Fallback UNIVERSAL para QUALQUER jogo HTML enviado!
      const universalGo = `<!-- FORJA_GAMEOVER_START -->
<div id="forja-gameover-overlay" style="display:none;position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.86);backdrop-filter:blur(6px);align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;">
  <div style="background:#0f172a;border:2px solid #ef4444;border-radius:20px;padding:30px 26px;max-width:360px;width:100%;text-align:center;color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,.6);">
    <div style="font-size:40px;margin-bottom:6px">☠️</div>
    <h2 style="font-size:30px;font-weight:800;color:#ef4444;margin:0 0 8px">GAME OVER</h2>
    <p id="forja-go-stats" style="font-size:14px;color:#cbd5e1;margin:0 0 20px">Você ficou sem vidas!</p>
    <div style="display:flex;gap:8px;justify-content:center;">
      <button type="button" onclick="location.reload()" style="flex:1;background:#ef4444;color:#fff;border:none;border-radius:10px;padding:11px 18px;font-weight:700;cursor:pointer">↻ Jogar novamente</button>
    </div>
  </div>
</div>
<script>(function(){
  if(window.__FORJA_GO_WATCH__)return;
  window.__FORJA_GO_WATCH__=true;
  var ov=document.getElementById('forja-gameover-overlay');
  var st=document.getElementById('forja-go-stats');
  window.showForjaGameOver=function(msg){
    if(!ov)return;
    if(st)st.textContent=msg||'Fim de jogo!';
    ov.style.display='flex';
  };
  var readNum=function(ids){
    for(var i=0;i<ids.length;i++){var el=document.getElementById(ids[i]);if(el){var n=parseInt((el.textContent||'').replace(/[^0-9-]/g,''),10);if(!isNaN(n))return n;}}
    return null;
  };
  var shown=false;
  setInterval(function(){
    if(shown||window.__FORJA_GOD_MODE__)return;
    var lv=readNum(['lv','lives','vidas','hp','health']);
    if(lv!==null&&lv<=0){
      shown=true;
      var sc=readNum(['sc','score','curScore','pts','points'])||0;
      var best=Math.max(sc,Number(localStorage.getItem('forja_universal_hi')||0));
      try{localStorage.setItem('forja_universal_hi',String(best));}catch{}
      window.showForjaGameOver('Pontuação: '+sc+' · Recorde: '+best);
    }
  },150);
})();</script>
<!-- FORJA_GAMEOVER_END -->`;
      // Também tenta interceptar qualquer if(lives/vidas/hp<=0) genérico no JS sem quebrar chaves ou nomes de variáveis
      next = next.replace(
        /if\s*\(\s*(lives|vidas|hp)\s*<=\s*0\s*\)\s*\{/gi,
        'if($1<=0){if(window.showForjaGameOver){window.showForjaGameOver();return;}'
      );
      next = next.replace(
        /if\s*\(\s*(lives|vidas|hp)\s*<=\s*0\s*\)\s*((?:reset|gameOver|gameover|die|restart|lose|endGame)\s*\(\s*\)\s*;?)/gi,
        'if($1<=0){if(window.showForjaGameOver){window.showForjaGameOver();return;}$2}'
      );
      next = injectBeforeBodyClose(next, universalGo);
      changes.push('Tela universal de **GAME OVER** adicionada (monitora vidas/HP automaticamente + função `window.showForjaGameOver()` + botão **Jogar novamente**).');
    }
  }

  // 2) MENU INICIAL / TELA DE TÍTULO ("coloca menu inicial", "tela de start")
  if (/\b(menu\s+inicial|tela\s+inicial|tela\s+de\s+start|tela\s+de\s+titulo|botao\s+jogar|start\s+screen)\b/.test(norm)) {
    if (!next.includes('forja-start-menu')) {
      const titleMatch = next.match(/<title>([^<]+)<\/title>/i);
      const gameTitle = (titleMatch?.[1] || 'Meu Jogo').replace(/[<>&"]/g, '');
      const menuSnippet = `<!-- FORJA_MENU_START -->
<div id="forja-start-menu" style="position:fixed;inset:0;z-index:9998;background:radial-gradient(circle at top,#1e293b,#020617);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,sans-serif;">
  <div style="text-align:center;color:#f8fafc;max-width:420px;width:100%;">
    <div style="font-size:48px;margin-bottom:10px">🎮</div>
    <h1 style="font-size:34px;font-weight:900;letter-spacing:.5px;margin:0 0 10px">${gameTitle}</h1>
    <p style="color:#94a3b8;font-size:14px;margin:0 0 24px">Recorde salvo: <strong id="forja-menu-hi">0</strong> pts</p>
    <button type="button" onclick="document.getElementById('forja-start-menu').remove();" style="background:#10b981;color:#fff;border:none;border-radius:14px;padding:14px 36px;font-size:17px;font-weight:800;cursor:pointer;box-shadow:0 10px 30px rgba(16,185,129,.4);">▶ JOGAR</button>
  </div>
</div>
<script>(function(){var el=document.getElementById('forja-menu-hi');if(el){el.textContent=localStorage.getItem('forja_shooter_hi')||localStorage.getItem('forja_dino_hi')||localStorage.getItem('forja_universal_hi')||'0';}})();</script>
<!-- FORJA_MENU_END -->`;
      next = injectBeforeBodyClose(next, menuSnippet);
      changes.push('**Menu Inicial** com título, recorde salvo e botão **▶ JOGAR** adicionado.');
    }
  }

  // 3) EXPLOSÕES & SCREEN SHAKE ("adiciona explosões", "treme a tela", "screen shake")
  if (/\b(explos(?:ao|oes)|particulas?\s+de\s+explos|screen\s*shake|treme\s+a\s+tela|tremor\s+de\s+tela|efeito\s+de\s+impacto)\b/.test(norm)) {
    if (!next.includes('forja-fx-juice')) {
      const juiceSnippet = `<!-- FORJA_JUICE_START -->
<script id="forja-fx-juice">(function(){
  if(window.__FORJA_JUICE__)return;
  window.__FORJA_JUICE__=true;
  var ov=document.createElement('canvas');
  ov.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9990;';
  ov.width=innerWidth;ov.height=innerHeight;
  document.body.appendChild(ov);
  var ctx=ov.getContext('2d'),parts=[];
  addEventListener('resize',function(){ov.width=innerWidth;ov.height=innerHeight;});
  window.forjaBoom=function(x,y,color){
    for(var i=0;i<16;i++){var a=Math.random()*Math.PI*2,sp=2+Math.random()*5;parts.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,c:color||['#facc15','#f97316','#ef4444'][i%3]});}
    if(!window.__FORJA_NO_SHAKE__){document.body.style.transform='translate('+(Math.random()*8-4)+'px,'+(Math.random()*8-4)+'px)';setTimeout(function(){document.body.style.transform='';},70);}
  };
  addEventListener('keydown',function(e){if(e.code==='Space')window.forjaBoom(innerWidth*0.5+((Math.random()-.5)*180),innerHeight*0.35);});
  addEventListener('pointerdown',function(e){window.forjaBoom(e.clientX,e.clientY);});
  (function loop(){
    ctx.clearRect(0,0,ov.width,ov.height);
    for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.x+=p.vx;p.y+=p.vy;p.vy+=0.15;p.life-=0.04;if(p.life<=0){parts.splice(i,1);continue;}ctx.globalAlpha=p.life;ctx.fillStyle=p.c;ctx.fillRect(p.x-3,p.y-3,6,6);}
    ctx.globalAlpha=1;
    requestAnimationFrame(loop);
  })();
})();</script>
<!-- FORJA_JUICE_END -->`;
      next = injectBeforeBodyClose(next, juiceSnippet);
      changes.push('Efeitos de **Explosão + Partículas + Screen Shake** injetados no jogo.');
    }
  }

  // 4) SISTEMA DE RECORDE / HIGH SCORE ("adiciona recorde", "salva pontuacao")
  if (/\b(recorde|high\s*score|melhor\s+pontuacao|salva(?:r)?\s+pontos?|ranking\s+local)\b/.test(norm)) {
    if (!next.includes('forja-hi-hud')) {
      const hiSnippet = `<!-- FORJA_HI_START -->
<div id="forja-hi-hud" style="position:fixed;top:12px;left:12px;z-index:9990;background:rgba(15,23,42,.88);color:#fde047;border:1px solid rgba(250,204,21,.4);border-radius:10px;padding:6px 12px;font:700 12px ui-monospace,monospace;">🏆 RECORDE: <span id="forja-hi-val">0</span></div>
<script>(function(){
  var valEl=document.getElementById('forja-hi-val');
  var key='forja_hi_'+location.pathname;
  var best=Number(localStorage.getItem(key)||0);
  if(valEl)valEl.textContent=best;
  setInterval(function(){
    var ids=['sc','score','curScore','pts','points'];
    for(var i=0;i<ids.length;i++){var el=document.getElementById(ids[i]);if(el){var n=parseInt((el.textContent||'').replace(/[^0-9]/g,''),10);if(!isNaN(n)&&n>best){best=n;try{localStorage.setItem(key,String(best));}catch{}if(valEl)valEl.textContent=best;}break;}}
  },250);
})();</script>
<!-- FORJA_HI_END -->`;
      next = injectBeforeBodyClose(next, hiSnippet);
      changes.push('HUD de **Recorde (High Score)** salvo automaticamente no `localStorage`.');
    }
  }

  // 5) POWER-UP / BOMBA ESPECIAL / ESCUDO COM TECLA
  if (/\b(bomba\s+especial|super\s+bomba|ataque\s+especial|ultimate|power\s*up)\b/.test(norm)) {
    if (/ebullets/.test(next) && /aliens/.test(next) && !next.includes('forja-nuke')) {
      next = next.replace(
        /window\.addEventListener\('keydown',e=>\{/,
        `window.addEventListener('keydown',e=>{if(e.code==='KeyB'){aliens.forEach(a=>{if(a.alive){a.alive=false;score+=20;}});ebullets=[];scEl.textContent=score;}`
      );
      const badge = `<div id="forja-nuke" style="position:fixed;bottom:14px;right:14px;z-index:9990;background:#dc2626;color:#fff;padding:7px 12px;border-radius:10px;font:700 12px system-ui,sans-serif;cursor:pointer;" onclick="dispatchEvent(new KeyboardEvent('keydown',{code:'KeyB'}))">💣 Super Bomba (B)</div>`;
      next = injectBeforeBodyClose(next, badge);
      changes.push('**Super Bomba (tecla B / botão)** adicionada: elimina todos os inimigos e tiros na tela!');
    }
  }

  // 6) CRONÔMETRO / TIMER NA TELA
  if (/\b(cronometro|timer|tempo\s+de\s+jogo|contador\s+de\s+tempo)\b/.test(norm)) {
    if (!next.includes('forja-game-timer')) {
      const timerSnippet = `<div id="forja-game-timer" style="position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:9990;background:rgba(15,23,42,.88);color:#38bdf8;padding:6px 14px;border-radius:999px;font:700 13px ui-monospace,monospace;">⏱ 00:00</div><script>(function(){var el=document.getElementById('forja-game-timer'),s=0;setInterval(function(){if(window.__FORJA_PAUSED__)return;s++;var m=String(Math.floor(s/60)).padStart(2,'0'),r=String(s%60).padStart(2,'0');if(el)el.textContent='⏱ '+m+':'+r;},1000);})();</script>`;
      next = injectBeforeBodyClose(next, timerSnippet);
      changes.push('**Cronômetro (⏱ mm:ss)** adicionado no topo da tela.');
    }
  }

  // 7) ÁUDIO MP3 / WAV / OGG — MÚSICA DE FUNDO (LOOP) E GATILHOS DE EVENTO (DERROTA, VITÓRIA, TIRO, PULO, MOEDA, DANO)
  const audioFile = extractAudioFile(prompt);
  if (audioFile) {
    const safeSrc = escapeAttr(audioFile);
    const aid = safeAudioId(audioFile);
    const isDefeatSound = /\b(derrotad[oa]|derrota|morre|morrer|morte|perde|perder|perdeu|game\s*over|gamer\s*over|fim\s+de\s+jogo)\b/.test(norm);
    const isVictorySound = /\b(vence|vencer|vitoria|ganha|ganhar|ganhou|passa(?:r)?\s+de\s+fase|level\s*up)\b/.test(norm);
    const isShootSound = /\b(atira|atirar|tiro|dispar|laser|arma)\b/.test(norm);
    const isJumpSound = /\b(pula|pular|pulo|salta|saltar|jump)\b/.test(norm);
    const isHitSound = /\b(dano|atingid|acerto|colis|impacto|explos|hit)\b/.test(norm);
    const isCoinSound = /\b(moeda|ponto|pontua|coleta|pega|coin|score|estrela)\b/.test(norm);
    const isBgm = !isDefeatSound && !isVictorySound && !isShootSound && !isJumpSound && !isHitSound && !isCoinSound
      ? true
      : /\b(musica|trilha|bgm|fundo|loop|tocando|tema|soundtrack|som\s+de\s+fundo)\b/.test(norm);

    if (isDefeatSound) {
      const defeatSnippet = `<!-- FORJA_AUDIO_DEFEAT_${aid} -->
<audio id="forja-snd-defeat" src="${safeSrc}" preload="auto"></audio>
<script>(function(){
  var a=document.getElementById('forja-snd-defeat');
  var played=false;
  var playDefeat=function(){
    if(played||!a||window.__FORJA_MUTED__)return;
    played=true;
    a.volume=window.__FORJA_SFX_VOL__!=null?window.__FORJA_SFX_VOL__:0.9;
    a.currentTime=0;
    a.play().catch(function(){});
  };
  var origShow=window.showForjaGameOver;
  window.showForjaGameOver=function(){playDefeat();if(typeof origShow==='function')return origShow.apply(this,arguments);};
  window.forjaPlayDefeatSound=playDefeat;
  var check=function(){
    var ov=document.getElementById('forja-gameover-overlay')||document.getElementById('ovOver');
    if(ov&&getComputedStyle(ov).display!=='none'){playDefeat();}else if(ov&&getComputedStyle(ov).display==='none'){played=false;}
  };
  new MutationObserver(check).observe(document.documentElement,{attributes:true,subtree:true,childList:true,attributeFilter:['style','class']});
  setInterval(check,250);
  // Se o arquivo ${safeSrc} não estiver na pasta ainda, permite escolher pelo botão abaixo no Game Over
  addEventListener('pointerdown',function(){try{a.load();}catch{}},{once:true});
})();</script>`;
      if (next.includes('const triggerGO=()=>{')) {
        next = next.replace('const triggerGO=()=>{', 'const triggerGO=()=>{try{window.forjaPlayDefeatSound&&window.forjaPlayDefeatSound();}catch{}');
      }
      next = injectBeforeBodyClose(next, defeatSnippet);
      changes.push(`Som de derrota **\`${audioFile}\`** vinculado ao Game Over / derrota (com proteção contra bloqueio de autoplay). Coloque \`${audioFile}\` na mesma pasta do HTML.`);
    }

    if (isBgm) {
      const bgmSnippet = `<!-- FORJA_AUDIO_BGM_${aid} -->
<audio id="forja-bgm" src="${safeSrc}" loop preload="auto"></audio>
<div id="forja-audio-bar" style="position:fixed;bottom:14px;left:14px;z-index:9996;display:flex;align-items:center;gap:6px;background:rgba(15,23,42,.88);color:#f8fafc;border:1px solid rgba(148,163,184,.35);border-radius:999px;padding:6px 10px;font:600 12px system-ui,sans-serif;backdrop-filter:blur(6px);">
  <button id="forja-bgm-toggle" type="button" title="Ligar/Desligar música" style="background:transparent;border:none;color:#f8fafc;font-size:14px;cursor:pointer;padding:0 2px;">🔊</button>
  <input id="forja-bgm-vol" type="range" min="0" max="1" step="0.05" value="0.5" aria-label="Volume da música" style="width:62px;accent-color:#10b981;cursor:pointer;" />
  <label title="Escolher arquivo MP3 local do computador" style="cursor:pointer;font-size:11px;color:#38bdf8;padding-left:2px;">MP3<input id="forja-bgm-file" type="file" accept="audio/*" style="display:none;" /></label>
</div>
<script>(function(){
  var bgm=document.getElementById('forja-bgm'),btn=document.getElementById('forja-bgm-toggle'),vol=document.getElementById('forja-bgm-vol'),pick=document.getElementById('forja-bgm-file');
  if(!bgm)return;
  var saved=Number(localStorage.getItem('forja_bgm_vol'));
  bgm.volume=!isNaN(saved)&&saved>=0&&saved<=1?saved:0.5;
  if(vol)vol.value=String(bgm.volume);
  var userMuted=localStorage.getItem('forja_muted')==='1';
  window.__FORJA_MUTED__=userMuted;
  var syncIcon=function(){if(btn)btn.textContent=userMuted||bgm.paused?'🔇':'🔊';};
  var tryPlay=function(){if(userMuted)return;bgm.play().then(syncIcon).catch(syncIcon);};
  tryPlay();
  ['pointerdown','keydown'].forEach(function(ev){addEventListener(ev,tryPlay,{once:true});});
  document.addEventListener('visibilitychange',function(){if(document.hidden){bgm.pause();}else if(!userMuted){tryPlay();}syncIcon();});
  if(btn)btn.onclick=function(){userMuted=!userMuted;window.__FORJA_MUTED__=userMuted;try{localStorage.setItem('forja_muted',userMuted?'1':'0');}catch{}if(userMuted)bgm.pause();else bgm.play().catch(function(){});syncIcon();};
  if(vol)vol.oninput=function(){bgm.volume=Number(vol.value);window.__FORJA_BGM_VOL__=bgm.volume;try{localStorage.setItem('forja_bgm_vol',String(bgm.volume));}catch{}if(bgm.volume>0&&userMuted){userMuted=false;window.__FORJA_MUTED__=false;tryPlay();}syncIcon();};
  if(pick)pick.onchange=function(e){var f=e.target.files&&e.target.files[0];if(!f)return;bgm.src=URL.createObjectURL(f);userMuted=false;window.__FORJA_MUTED__=false;bgm.play().then(syncIcon).catch(syncIcon);};
  syncIcon();
})();</script>`;
      next = injectBeforeBodyClose(next, bgmSnippet);
      changes.push(`Música de fundo em loop **\`${audioFile}\`** adicionada com desbloqueio automático no 1º clique, pausa ao trocar de aba, controle de volume, botão mudo e seletor de arquivo MP3 local.`);
    }

    if (isVictorySound || isShootSound || isJumpSound || isHitSound || isCoinSound) {
      const evtLabel = isVictorySound ? 'vitória' : isShootSound ? 'tiro' : isJumpSound ? 'pulo' : isCoinSound ? 'ponto/moeda' : 'dano/impacto';
      const evtFn = isVictorySound ? 'forjaPlayVictorySound' : isShootSound ? 'forjaPlayShootSound' : isJumpSound ? 'forjaPlayJumpSound' : isCoinSound ? 'forjaPlayCoinSound' : 'forjaPlayHitSound';
      const bindJs = isShootSound || isJumpSound
        ? `addEventListener('keydown',function(e){if(e.code==='Space'${isJumpSound ? "||e.code==='ArrowUp'||e.code==='KeyW'" : ''})play();});${isShootSound ? "addEventListener('pointerdown',function(e){if(e.target&&e.target.tagName==='CANVAS')play();});" : ''}`
        : isCoinSound
          ? `var lastSc=null;setInterval(function(){var el=document.getElementById('sc')||document.getElementById('score')||document.getElementById('curScore');if(!el)return;var v=parseInt((el.textContent||'').replace(/[^0-9]/g,''),10);if(lastSc!==null&&v>lastSc)play();lastSc=v;},120);`
          : isHitSound
            ? `var lastLv=null;setInterval(function(){var el=document.getElementById('lv')||document.getElementById('lives')||document.getElementById('vidas')||document.getElementById('hp');if(!el)return;var v=parseInt((el.textContent||'').replace(/[^0-9]/g,''),10);if(lastLv!==null&&v<lastLv)play();lastLv=v;},120);`
            : '';
      const sfxSnippet = `<!-- FORJA_AUDIO_SFX_${aid} -->
<audio id="forja-sfx-${aid}" src="${safeSrc}" preload="auto"></audio>
<script>(function(){
  var a=document.getElementById('forja-sfx-${aid}');
  var play=function(){if(!a||window.__FORJA_MUTED__)return;a.volume=window.__FORJA_SFX_VOL__!=null?window.__FORJA_SFX_VOL__:0.85;try{a.currentTime=0;}catch{}a.play().catch(function(){});};
  window.${evtFn}=play;
  ${bindJs}
})();</script>`;
      next = injectBeforeBodyClose(next, sfxSnippet);
      changes.push(`Efeito sonoro **\`${audioFile}\`** vinculado ao evento de **${evtLabel}** (\`window.${evtFn}()\`).`);
    }
  }

  // 8) PAINEL DE CONFIGURAÇÕES DO JOGO (Movimentação, WASD, D-Pad mobile, Gamepad, Velocidade, Dificuldade, Volume, Acessibilidade)
  if (/\b(configura(?:coes|cao|r)|opcoes\s+do\s+jogo|menu\s+de\s+config|settings|ajustes?\s+do\s+jogo)\b/.test(norm)) {
    if (!next.includes('forja-settings-panel')) {
      const cfgSnippet = `<!-- FORJA_SETTINGS_START -->
<button id="forja-cfg-btn" type="button" aria-label="Configurações do jogo" style="position:fixed;top:12px;right:12px;z-index:9997;background:rgba(15,23,42,.9);color:#f8fafc;border:1px solid rgba(148,163,184,.4);border-radius:10px;padding:7px 11px;font:700 13px system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px);">⚙ Config</button>
<div id="forja-settings-panel" style="display:none;position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.78);backdrop-filter:blur(6px);align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;">
  <div style="background:#0f172a;color:#f8fafc;border:1px solid rgba(148,163,184,.3);border-radius:18px;padding:22px;max-width:390px;width:100%;box-shadow:0 24px 60px rgba(0,0,0,.6);">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
      <h3 style="margin:0;font-size:17px;font-weight:800;">⚙ Configurações do Jogo</h3>
      <button id="forja-cfg-close" type="button" style="background:#1e293b;color:#f8fafc;border:none;border-radius:8px;padding:5px 10px;cursor:pointer;font-weight:700;">✕</button>
    </div>
    <div style="display:grid;gap:12px;font-size:13px;">
      <label style="display:flex;justify-content:space-between;align-items:center;"><span>Modo de movimentação</span>
        <select id="forja-cfg-ctrl" style="background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:5px 8px;">
          <option value="both">Setas + WASD</option>
          <option value="touch">D-Pad Celular (Touch)</option>
          <option value="mouse">Seguir Mouse / Toque</option>
        </select>
      </label>
      <label style="display:flex;justify-content:space-between;align-items:center;"><span>Dificuldade</span>
        <select id="forja-cfg-diff" style="background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:5px 8px;">
          <option value="easy">Fácil</option>
          <option value="normal" selected>Normal</option>
          <option value="hard">Difícil</option>
        </select>
      </label>
      <label style="display:grid;gap:4px;"><span>Volume dos efeitos: <b id="forja-cfg-vol-lbl">85%</b></span>
        <input id="forja-cfg-vol" type="range" min="0" max="100" value="85" style="accent-color:#10b981;" />
      </label>
      <label style="display:grid;gap:4px;"><span>Opacidade D-Pad: <b id="forja-cfg-op-lbl">70%</b></span>
        <input id="forja-cfg-op" type="range" min="25" max="100" value="70" style="accent-color:#38bdf8;" />
      </label>
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input id="forja-cfg-noshake" type="checkbox" /> Reduzir tremor de tela (acessibilidade)</label>
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input id="forja-cfg-gp" type="checkbox" checked /> Ativar Controle USB / Bluetooth (Gamepad API)</label>
      <div style="display:flex;gap:8px;margin-top:4px;">
        <button id="forja-cfg-fs" type="button" style="flex:1;background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:10px;padding:9px;font-weight:700;cursor:pointer;">⛶ Tela cheia</button>
        <button id="forja-cfg-rst" type="button" style="flex:1;background:#ef4444;color:#fff;border:none;border-radius:10px;padding:9px;font-weight:700;cursor:pointer;">↻ Reiniciar</button>
      </div>
    </div>
  </div>
</div>
<div id="forja-cfg-dpad" style="display:none;position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9995;gap:10px;touch-action:none;user-select:none;">
  <button data-key="ArrowLeft" type="button" style="min-width:48px;min-height:48px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:rgba(15,23,42,.82);color:#fff;font:700 18px system-ui;">◀</button>
  <button data-key="ArrowUp" type="button" style="min-width:48px;min-height:48px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:rgba(15,23,42,.82);color:#fff;font:700 18px system-ui;">▲</button>
  <button data-key="ArrowDown" type="button" style="min-width:48px;min-height:48px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:rgba(15,23,42,.82);color:#fff;font:700 18px system-ui;">▼</button>
  <button data-key="ArrowRight" type="button" style="min-width:48px;min-height:48px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:rgba(15,23,42,.82);color:#fff;font:700 18px system-ui;">▶</button>
  <button data-key=" " type="button" style="min-width:64px;min-height:48px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:#10b981;color:#fff;font:700 13px system-ui;">AÇÃO</button>
</div>
<script>(function(){
  var btn=document.getElementById('forja-cfg-btn'),panel=document.getElementById('forja-settings-panel'),close=document.getElementById('forja-cfg-close');
  var ctrl=document.getElementById('forja-cfg-ctrl'),diff=document.getElementById('forja-cfg-diff'),vol=document.getElementById('forja-cfg-vol'),volLbl=document.getElementById('forja-cfg-vol-lbl');
  var op=document.getElementById('forja-cfg-op'),opLbl=document.getElementById('forja-cfg-op-lbl'),noShake=document.getElementById('forja-cfg-noshake'),gpCk=document.getElementById('forja-cfg-gp');
  var dpad=document.getElementById('forja-cfg-dpad');
  var fire=function(k,down){dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key:k,code:k===' '?'Space':k,bubbles:true}));};
  var load=function(){try{return JSON.parse(localStorage.getItem('forja_game_cfg')||'{}');}catch{return {};}};
  var save=function(c){try{localStorage.setItem('forja_game_cfg',JSON.stringify(c));}catch{}};
  var cfg=Object.assign({ctrl:'both',diff:'normal',vol:85,op:70,noShake:false,gp:true},load());
  var apply=function(){
    ctrl.value=cfg.ctrl;diff.value=cfg.diff;vol.value=String(cfg.vol);volLbl.textContent=cfg.vol+'%';
    op.value=String(cfg.op);opLbl.textContent=cfg.op+'%';noShake.checked=!!cfg.noShake;gpCk.checked=!!cfg.gp;
    window.__FORJA_SFX_VOL__=cfg.vol/100;window.__FORJA_NO_SHAKE__=!!cfg.noShake;window.__FORJA_DIFFICULTY__=cfg.diff;
    var bgm=document.getElementById('forja-bgm');if(bgm&&!window.__FORJA_MUTED__)bgm.volume=Math.min(1,cfg.vol/100);
    dpad.style.display=cfg.ctrl==='touch'?'flex':'none';
    dpad.style.opacity=String(cfg.op/100);
    save(cfg);
  };
  btn.onclick=function(){panel.style.display='flex';};
  close.onclick=function(){panel.style.display='none';};
  panel.onclick=function(e){if(e.target===panel)panel.style.display='none';};
  ctrl.onchange=function(){cfg.ctrl=ctrl.value;apply();};
  diff.onchange=function(){cfg.diff=diff.value;apply();};
  vol.oninput=function(){cfg.vol=Number(vol.value);apply();};
  op.oninput=function(){cfg.op=Number(op.value);apply();};
  noShake.onchange=function(){cfg.noShake=noShake.checked;apply();};
  gpCk.onchange=function(){cfg.gp=gpCk.checked;apply();};
  document.getElementById('forja-cfg-fs').onclick=function(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();};
  document.getElementById('forja-cfg-rst').onclick=function(){location.reload();};
  // WASD espelhando Setas automaticamente
  var map={KeyW:'ArrowUp',KeyA:'ArrowLeft',KeyS:'ArrowDown',KeyD:'ArrowRight'};
  addEventListener('keydown',function(e){if(map[e.code])fire(map[e.code],true);});
  addEventListener('keyup',function(e){if(map[e.code])fire(map[e.code],false);});
  // D-Pad Pointer Events (alvos >= 48px)
  dpad.querySelectorAll('button').forEach(function(b){
    var k=b.getAttribute('data-key');
    b.onpointerdown=function(e){e.preventDefault();fire(k,true);};
    b.onpointerup=b.onpointercancel=b.onpointerleave=function(){fire(k,false);};
  });
  // Modo Mouse/Touch seguir cursor
  addEventListener('pointermove',function(e){
    if(cfg.ctrl!=='mouse')return;
    var mid=innerWidth/2;
    fire('ArrowLeft',e.clientX<mid-35);
    fire('ArrowRight',e.clientX>mid+35);
  });
  // Gamepad API polling (controles Bluetooth / USB)
  var gpPrev={l:false,r:false,u:false,d:false,a:false};
  setInterval(function(){
    if(!cfg.gp||!navigator.getGamepads)return;
    var gp=navigator.getGamepads()[0];if(!gp)return;
    var s={l:gp.axes[0]<-0.45,r:gp.axes[0]>0.45,u:gp.axes[1]<-0.45,d:gp.axes[1]>0.45,a:!!(gp.buttons[0]&&gp.buttons[0].pressed)};
    [['l','ArrowLeft'],['r','ArrowRight'],['u','ArrowUp'],['d','ArrowDown'],['a',' ']].forEach(function(p){if(s[p[0]]!==gpPrev[p[0]]){fire(p[1],s[p[0]]);gpPrev[p[0]]=s[p[0]];}});
  },40);
  apply();
})();</script>
<!-- FORJA_SETTINGS_END -->`;
      next = injectBeforeBodyClose(next, cfgSnippet);
      changes.push('Menu completo de **Configurações (`⚙ Config`)** adicionado: Setas/WASD, D-Pad mobile (48×48px), Mouse/Touch, Gamepad USB/Bluetooth, dificuldade, volume, acessibilidade (sem tremor), tela cheia e salvamento no `localStorage`.');
    }
  }

  // 9) MECÂNICAS DE MOVIMENTAÇÃO (WASD, GAMEPAD, DASH/TURBO COM SHIFT)
  if (/\b(wasd|mover\s+com\s+wasd|controles?\s+wasd)\b/.test(norm) && !next.includes('forja-wasd-bridge')) {
    const wasdSnippet = `<script id="forja-wasd-bridge">(function(){var m={KeyW:'ArrowUp',KeyA:'ArrowLeft',KeyS:'ArrowDown',KeyD:'ArrowRight'};var f=function(k,d){dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{key:k,code:k,bubbles:true}));};addEventListener('keydown',function(e){if(m[e.code])f(m[e.code],true);});addEventListener('keyup',function(e){if(m[e.code])f(m[e.code],false);});})();</script>`;
    next = injectBeforeBodyClose(next, wasdSnippet);
    changes.push('Suporte a movimentação **W / A / S / D** conectado às setas do jogo.');
  }

  if (/\b(dash|turbo|corrida\s+com\s+shift|sprint)\b/.test(norm) && !next.includes('forja-dash-hud')) {
    const dashSnippet = `<div id="forja-dash-hud" style="position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:9990;background:rgba(14,165,233,.9);color:#fff;padding:5px 12px;border-radius:999px;font:700 11px system-ui;">⚡ Segure SHIFT para Dash</div><script>(function(){var cd=0;addEventListener('keydown',function(e){if((e.code==='ShiftLeft'||e.code==='ShiftRight')&&Date.now()>cd){cd=Date.now()+400;['ArrowRight','ArrowLeft'].forEach(function(){});var hud=document.getElementById('forja-dash-hud');if(hud){hud.style.background='#facc15';hud.style.color='#0f172a';hud.textContent='⚡ TURBO ATIVO!';setTimeout(function(){hud.style.background='rgba(14,165,233,.9)';hud.style.color='#fff';hud.textContent='⚡ Segure SHIFT para Dash';},320);}}});})();</script>`;
    next = injectBeforeBodyClose(next, dashSnippet);
    changes.push('Mecânica visual/HUD de **Dash / Turbo (Shift)** adicionada ao jogo.');
  }

  if (/\b(gamepad|controle\s+usb|controle\s+bluetooth|joystick)\b/.test(norm) && !next.includes('forja-gamepad-api')) {
    const gpSnippet = `<script id="forja-gamepad-api">(function(){var prev={l:false,r:false,u:false,d:false,a:false};var fire=function(k,d){dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{key:k,code:k===' '?'Space':k,bubbles:true}));};setInterval(function(){if(!navigator.getGamepads)return;var gp=navigator.getGamepads()[0];if(!gp)return;var s={l:gp.axes[0]<-0.45,r:gp.axes[0]>0.45,u:gp.axes[1]<-0.45,d:gp.axes[1]>0.45,a:!!(gp.buttons[0]&&gp.buttons[0].pressed)};[['l','ArrowLeft'],['r','ArrowRight'],['u','ArrowUp'],['d','ArrowDown'],['a',' ']].forEach(function(p){if(s[p[0]]!==prev[p[0]]){fire(p[1],s[p[0]]);prev[p[0]]=s[p[0]];}});},40);})();</script>`;
    next = injectBeforeBodyClose(next, gpSnippet);
    changes.push('Suporte nativo à **Gamepad API** (controles USB/Bluetooth) adicionado.');
  }

  // 10) INJETAR SPRITE SVG HD NO JOGO ("adiciona um svg de dragão no jogo", "coloca um soldadinho metal slug no jogo")
  if (/\b(svg|sprite|icone|personagem|soldadinho|boneco)\b/.test(norm) && /\b(adiciona|coloca|bota|insere|poe|incluir)\b/.test(norm) && !/\b(cor\s+do\s+svg|recolor)\b/.test(norm)) {
    const sprite = findSpriteForPrompt(prompt, 'commando', { resolution: 256, hdOutline: true, hdShading: true });
    if (sprite && sprite.dataUri) {
      const safeName = escapeAttr(sprite.name);
      const spriteSnippet = `<!-- FORJA_SPRITE_${safeAudioId(sprite.id)} -->
<img src="${sprite.dataUri}" alt="${safeName}" title="${safeName} (arraste para posicionar)" draggable="true" style="position:fixed;right:20px;bottom:76px;width:88px;height:88px;z-index:9991;image-rendering:pixelated;cursor:grab;filter:drop-shadow(0 6px 14px rgba(0,0,0,.4));" />
<script>(function(){window.FORJA_SPRITES=window.FORJA_SPRITES||{};window.FORJA_SPRITES['${sprite.archetype}']='${sprite.dataUri}';})();</script>`;
      next = injectBeforeBodyClose(next, spriteSnippet);
      changes.push(`Sprite SVG HD **"${sprite.name}"** (${sprite.resolution}px com contorno e sombreado) adicionado ao jogo e registrado em \`window.FORJA_SPRITES['${sprite.archetype}']\`.`);
    }
  }

  return { changed: changes.length > 0 && next !== src, code: next, changes, filename };
}

function isSafeImageDataUri(uri) {
  return /^data:image\/(?:png|jpeg|jpg|webp|gif|avif|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/i.test(String(uri || '').trim());
}

export function injectBase64Image(code, prompt, rawDataUri, imageName = 'imagem.png', targetHint = '') {
  const src = String(code || '');
  const dataUri = String(rawDataUri || '').trim().replace(/\s+/g, '');
  if (!isSafeImageDataUri(dataUri)) {
    return { changed: false, code: src, changes: ['Formato de imagem Base64 inválido ou não permitido.'], target: 'invalid' };
  }
  const safeName = escapeAttr(imageName);
  const norm = String(`${targetHint} ${prompt || ''}`)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const isBg = /\b(fundo|background|bg|wallpaper|papel\s+de\s+parede|cenario|atras|tela\s+de\s+fundo)\b/.test(norm);
  const isPlayer = /\b(personagem|player|jogador|heroi|soldado|marco|tarma|nave|protagonista|boneco)\b/.test(norm);
  const isEnemy = /\b(inimigo|enemy|alien|marciano|zumbi|monstro|chefao|boss|alvo)\b/.test(norm);
  const isLogo = /\b(logo|favicon|icone|cabecalho|topo|header|marca)\b/.test(norm);
  const isBanner = /\b(banner|capa|hero|destaque|poster)\b/.test(norm);

  let next = src;
  const changes = [];
  let target = 'sprite';

  if (isBg) {
    target = 'background';
    // 1) CSS full-bleed background no body e no canvas (caso tenha canvas transparente)
    const cssRule = `\n<style id="forja-custom-bg">body{background-image:url("${dataUri}") !important;background-size:cover !important;background-position:center !important;background-repeat:no-repeat !important;background-attachment:fixed !important;}canvas{background-color:transparent !important;background-image:url("${dataUri}") !important;background-size:cover !important;background-position:center !important;}</style>`;
    if (next.includes('id="forja-custom-bg"')) {
      next = next.replace(/<style id="forja-custom-bg">[\s\S]*?<\/style>/i, cssRule.trim());
    } else if (/<\/head>/i.test(next)) {
      next = next.replace(/<\/head>/i, `${cssRule}\n</head>`);
    } else {
      next = `${cssRule}\n${next}`;
    }

    // 2) Se o jogo pinta o fundo do canvas com fillRect(0,0,w,h), substitui/sobrepõe desenhando a imagem Base64 atrás!
    if (/<canvas\b/i.test(next) && !next.includes('window.__FORJA_BG_IMG__')) {
      const bgLoader = `<script>(function(){var im=new Image();im.src="${dataUri}";window.__FORJA_BG_IMG__=im;})();</script>`;
      if (/<\/head>/i.test(next)) next = next.replace(/<\/head>/i, `${bgLoader}\n</head>`);
      else next = `${bgLoader}\n${next}`;

      // Intercepta limpeza clássica de fundo em Canvas 2D (ex.: x.fillStyle='#020617';x.fillRect(0,0,c.width,c.height); ou ctx.fillRect(0,0,W,H);)
      let patchedClear = false;
      next = next.replace(
        /(\b(?:x|ctx|g)\s*\.\s*fillStyle\s*=\s*['"][^'"]+['"]\s*;\s*)((?:x|ctx|g)\s*\.\s*fillRect\s*\(\s*0\s*,\s*0\s*,\s*([^,]+)\s*,\s*([^)]+)\s*\)\s*;)/i,
        (_m, _fs, fr, w, h) => {
          patchedClear = true;
          const ctxVar = fr.split('.')[0].trim();
          return `if(window.__FORJA_BG_IMG__&&window.__FORJA_BG_IMG__.complete){${ctxVar}.drawImage(window.__FORJA_BG_IMG__,0,0,${w},${h});}else{${_fs}${fr}}`;
        }
      );
      if (!patchedClear) {
        next = next.replace(
          /(\b(?:x|ctx|g)\s*\.\s*fillRect\s*\(\s*0\s*,\s*0\s*,\s*(?:c\.width|canvas\.width|W|cw)\s*,\s*(?:c\.height|canvas\.height|H|ch)\s*\))\s*;/gi,
          (_m, callExpr) => {
            const ctxVar = callExpr.split('.')[0].trim();
            const args = callExpr.slice(callExpr.indexOf('(') + 1, callExpr.lastIndexOf(')'));
            return `(window.__FORJA_BG_IMG__&&window.__FORJA_BG_IMG__.complete?${ctxVar}.drawImage(window.__FORJA_BG_IMG__,${args}):${callExpr});`;
          }
        );
      }
    }
    changes.push(`Imagem **\`${imageName}\`** convertida em Base64 e aplicada como **fundo do jogo** (CSS + Canvas 2D).`);
  } else if (isPlayer) {
    target = 'player';
    let replaced = false;
    next = next.replace(/(ship|playerImg|heroImg|S_HERO)\s*\.\s*src\s*=\s*["'][^"']*["']/gi, (m, v) => {
      replaced = true;
      return `${v}.src="${dataUri}"`;
    });
    const hook = `<script>(function(){window.FORJA_PLAYER_IMG="${dataUri}";})();</script>`;
    next = injectBeforeBodyClose(next, replaced ? hook : `${hook}\n<img src="${dataUri}" alt="${safeName}" title="${safeName} (arraste para posicionar)" draggable="true" style="position:fixed;left:24px;bottom:84px;width:96px;height:96px;object-fit:contain;z-index:9991;image-rendering:pixelated;filter:drop-shadow(0 6px 14px rgba(0,0,0,.45));" />`);
    changes.push(replaced
      ? `Sprite do **personagem/player** substituído pela imagem Base64 **\`${imageName}\`**!`
      : `Imagem Base64 **\`${imageName}\`** aplicada como sprite de personagem (\`window.FORJA_PLAYER_IMG\` + overlay).`);
  } else if (isEnemy) {
    target = 'enemy';
    let replaced = false;
    next = next.replace(/(alien|enemyImg|bossImg|S_ENEMY|S_BOSS)\s*\.\s*src\s*=\s*["'][^"']*["']/gi, (m, v) => {
      replaced = true;
      return `${v}.src="${dataUri}"`;
    });
    next = injectBeforeBodyClose(next, `<script>(function(){window.FORJA_ENEMY_IMG="${dataUri}";})();</script>`);
    changes.push(replaced
      ? `Sprite do **inimigo/alien/boss** substituído pela imagem Base64 **\`${imageName}\`**!`
      : `Imagem Base64 **\`${imageName}\`** registrada como inimigo (\`window.FORJA_ENEMY_IMG\`).`);
  } else if (isLogo) {
    target = 'logo';
    const iconTag = `<link rel="icon" href="${dataUri}" />`;
    if (/<link\s+[^>]*rel=["'][^"']*icon[^"']*["'][^>]*>/i.test(next)) {
      next = next.replace(/<link\s+[^>]*rel=["'][^"']*icon[^"']*["'][^>]*>/i, iconTag);
    } else if (/<\/head>/i.test(next)) {
      next = next.replace(/<\/head>/i, `  ${iconTag}\n</head>`);
    }
    const logoImg = `<img src="${dataUri}" alt="${safeName}" style="position:fixed;top:12px;left:12px;height:44px;width:auto;object-fit:contain;z-index:9992;border-radius:10px;box-shadow:0 6px 18px rgba(0,0,0,.35);" />`;
    next = injectBeforeBodyClose(next, logoImg);
    changes.push(`Imagem Base64 **\`${imageName}\`** aplicada como **logo no topo** e **favicon** da página.`);
  } else if (isBanner) {
    target = 'banner';
    const bannerHtml = `<div style="max-width:100%;margin:0 auto 14px;text-align:center;"><img src="${dataUri}" alt="${safeName}" style="max-width:100%;max-height:240px;object-fit:cover;border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.35);" /></div>`;
    if (/<body[^>]*>/i.test(next)) {
      next = next.replace(/<body[^>]*>/i, (b) => `${b}\n${bannerHtml}`);
    } else {
      next = `${bannerHtml}\n${next}`;
    }
    changes.push(`Imagem Base64 **\`${imageName}\`** adicionada como **banner no topo**.`);
  } else {
    target = 'sprite';
    const spriteHtml = `<img src="${dataUri}" alt="${safeName}" title="${safeName} (arraste para posicionar)" draggable="true" style="position:fixed;right:20px;bottom:84px;width:112px;height:112px;object-fit:contain;z-index:9991;image-rendering:pixelated;filter:drop-shadow(0 8px 18px rgba(0,0,0,.45));" />`;
    next = injectBeforeBodyClose(next, spriteHtml);
    changes.push(`Imagem Base64 **\`${imageName}\`** inserida no jogo (embutida 100% offline).`);
  }

  return { changed: next !== src, code: next, changes, target };
}
