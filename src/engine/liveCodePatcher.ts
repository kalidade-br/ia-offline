import type { GeneratedFiles, GenerationPlan, ThinkingStep } from '../types';
import { normalizePt } from './sqliteStore';
import { tryCompileCustomBehaviorOrSystem } from './behaviorCompiler';
import { patchGameSystem } from '../../api/_devIaCore.js';

export interface LivePatchResult {
  reply: string;
  files: GeneratedFiles;
  plan: GenerationPlan;
  thinkingSteps: ThinkingStep[];
  quickReplies?: string[];
}

function escapeHtml(s: string): string {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function injectBeforeBodyClose(html: string, snippet: string): string {
  if (html.includes('</body>')) return html.replace('</body>', `${snippet}\n</body>`);
  return `${html}\n${snippet}`;
}

function applyJsToBoth(files: GeneratedFiles, fn: (js: string) => string): GeneratedFiles {
  const nextJs = fn(files.scriptJs);
  const nextSingle = files.singleHtml.replace(
    /<script>([\s\S]*?)<\/script>\s*<\/body>/i,
    (_, inner: string) => `<script>\n${fn(inner)}\n  </script>\n</body>`
  );
  return { ...files, scriptJs: nextJs, singleHtml: nextSingle };
}

function injectCssIntoHtml(html: string, extraCss: string): string {
  if (/<\/style>/i.test(html)) {
    return html.replace(/<\/style>/i, `\n${extraCss}\n  </style>`);
  }
  const styleBlock = `  <style>\n${extraCss}\n  </style>\n`;
  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `${styleBlock}</head>`);
  }
  if (/<body[^>]*>/i.test(html)) {
    return html.replace(/(<body[^>]*>)/i, `${styleBlock}$1`);
  }
  return `${styleBlock}${html}`;
}

function applyCssToBoth(files: GeneratedFiles, extraCss: string): GeneratedFiles {
  const nextCss = `${files.styleCss}\n${extraCss}\n`.trimStart();
  const nextSingle = injectCssIntoHtml(files.singleHtml, extraCss);
  const nextIndex = /<\/style>/i.test(files.indexHtml)
    ? files.indexHtml.replace(/<\/style>/i, `\n${extraCss}\n  </style>`)
    : files.indexHtml;
  return { ...files, styleCss: nextCss, singleHtml: nextSingle, indexHtml: nextIndex };
}

function extractNumber(raw: string, fallback: number, min = 10, max = 99999): number {
  const m = raw.match(/\b(\d{1,5})\s*(?:m|metros?|pts?|pontos?|seg|segundos?|km|vezes|vidas?|%)?\b/i);
  if (!m) return fallback;
  const n = Number(m[1]);
  if (!Number.isFinite(n) || n < min || n > max) return fallback;
  return n;
}

function makeSteps(action: string, detail: string, plan: GenerationPlan, t0: number): ThinkingStep[] {
  return [
    { step: 1, title: 'Contexto ativo detectado', detail: `Patch cirúrgico em "${plan.customTitle}" (${plan.blueprintId}).` },
    { step: 2, title: action, detail },
    { step: 3, title: 'Sincronização', detail: `Código atualizado em arquivo único + separado em ${Math.max(1, Math.round(performance.now() - t0))} ms.` },
  ];
}

function isGamePlan(plan: GenerationPlan): boolean {
  const haystack = `${plan.blueprintId} ${plan.customTitle}`.replace(/_/g, ' ');
  return /\b(dino|snake|cobrinha|flappy|pong|breakout|space|invaders|2048|hangman|forca|mines|minesweeper|campo|memory|memoria|tictactoe|tic\s*tac\s*toe|velha|rps|jokenpo|tiro|nave|shooter|three|3d|corrida|arena|aventura)\b/i.test(
    haystack
  );
}

function is3DPlan(plan: GenerationPlan, files: GeneratedFiles): boolean {
  return (
    plan.blueprintId.startsWith('three_') ||
    files.scriptJs.includes('FORJA_3D_STATE') ||
    files.singleHtml.includes('FORJA_3D_STATE')
  );
}

function readThreeCfg(js: string): Record<string, unknown> | null {
  const m = js.match(/window\.__FORJA3D__\s*=\s*(\{[\s\S]*?\})\s*;/);
  if (!m) return null;
  try {
    return JSON.parse(m[1]) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function writeThreeCfg(files: GeneratedFiles, nextCfg: Record<string, unknown>): GeneratedFiles {
  const serialized = `window.__FORJA3D__ = ${JSON.stringify(nextCfg, null, 2)};`;
  const patch = (src: string) =>
    src.replace(/window\.__FORJA3D__\s*=\s*\{[\s\S]*?\}\s*;/, serialized);
  return {
    ...files,
    scriptJs: patch(files.scriptJs),
    singleHtml: patch(files.singleHtml),
  };
}

function tryPatch3DGame(
  raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): LivePatchResult | null {
  if (!is3DPlan(plan, files)) return null;
  const cfg = readThreeCfg(files.scriptJs) || readThreeCfg(files.singleHtml);
  if (!cfg) return null;

  const next: Record<string, unknown> = { ...cfg };
  const changes: string[] = [];

  // 1. Iluminação / clima / céu (noite, neon, dia, pôr do sol)
  if (/\b(neon|cyberpunk|futurista)\b/.test(norm)) {
    next.lighting = 'neon';
    next.skyColor = '#090218';
    next.fogColor = '#1e0b3a';
    next.groundColor = '#110628';
    next.accentColor = '#00f5d4';
    changes.push('clima/iluminação → **Neon 3D**');
  } else if (/\b(noite|noturn[ao]|escuro|escura|dark)\b/.test(norm) && !/\b(fundo|chao|carro|nave|jogador|personagem|tiro)\b/.test(norm)) {
    next.lighting = 'night';
    next.skyColor = '#070d1f';
    next.fogColor = '#0f172a';
    next.groundColor = '#1e293b';
    changes.push('clima/iluminação → **Noite 3D**');
  } else if (/\b(por\s+do\s+sol|sunset|entardecer|tarde)\b/.test(norm)) {
    next.lighting = 'sunset';
    next.skyColor = '#fb923c';
    next.fogColor = '#fed7aa';
    next.groundColor = '#44403c';
    changes.push('clima/iluminação → **Pôr do Sol 3D**');
  } else if (/\b(de\s+dia|modo\s+dia|ensolarado|manha|claro)\b/.test(norm)) {
    next.lighting = 'day';
    next.skyColor = '#7dd3fc';
    next.fogColor = '#bae6fd';
    next.groundColor = next.preset === 'three_runner' ? '#334155' : '#4ade80';
    changes.push('clima/iluminação → **Dia ensolarado**');
  }

  // 2. Câmera (primeira pessoa, terceira pessoa, visão de cima)
  if (/\b(primeira\s+pessoa|1a?\s*pessoa|fps|cockpit)\b/.test(norm)) {
    next.cameraMode = 'first';
    changes.push('câmera → **primeira pessoa (1ª)**');
  } else if (/\b(visao\s+de\s+cima|de\s+cima|top\s*down|aerea|topo)\b/.test(norm)) {
    next.cameraMode = 'top';
    changes.push('câmera → **visão de cima (aérea)**');
  } else if (/\b(terceira\s+pessoa|3a?\s*pessoa|atras|chase)\b/.test(norm)) {
    next.cameraMode = 'chase';
    changes.push('câmera → **terceira pessoa (3ª)**');
  }

  // 3. Partículas 3D (chuva, neve, estrelas, sem partículas)
  if (/\b(tira|remove|sem)\s+(a\s+)?(chuva|neve|estrelas?|particulas?)\b/.test(norm)) {
    next.fx = 'none';
    changes.push('partículas → **desativadas**');
  } else if (/\bchuva\b/.test(norm)) {
    next.fx = 'rain';
    changes.push('efeito 3D → **chuva**');
  } else if (/\bneve\b/.test(norm)) {
    next.fx = 'snow';
    changes.push('efeito 3D → **neve**');
  } else if (/\bestrelas?\b/.test(norm)) {
    next.fx = 'stars';
    changes.push('efeito 3D → **estrelas**');
  }

  // 4. Cores (carro/nave/player, céu/fundo, chão, obstáculos/inimigos, tiro/laser)
  const col = findRequestedColor(raw, norm);
  if (col) {
    if (/\b(ceu|fundo|sky|ambiente)\b/.test(norm)) {
      next.skyColor = col.darkBg;
      next.fogColor = col.darkBg;
      changes.push(`céu/fundo → **${col.label}**`);
    } else if (/\b(chao|pista|terreno|grama|rua|estrada)\b/.test(norm)) {
      next.groundColor = col.main;
      changes.push(`chão/pista → **${col.label}**`);
    } else if (/\b(obstaculo|obstaculos|inimigo|inimigos|bloco|blocos|drone|drones|alien|aliens)\b/.test(norm)) {
      next.obstacleColor = col.main;
      changes.push(`obstáculos/inimigos → **${col.label}**`);
    } else if (/\b(tiro|tiros|laser|lasers|bala|balas)\b/.test(norm)) {
      next.bulletColor = col.main;
      changes.push(`tiros/lasers → **${col.label}**`);
    } else if (/\b(moeda|moedas|cristal|cristais|brilho|detalhe|accent)\b/.test(norm)) {
      next.accentColor = col.main;
      changes.push(`destaque/moedas → **${col.label}**`);
    } else {
      next.playerColor = col.main;
      changes.push(`cor do jogador (carro/nave/personagem) → **${col.label}**`);
    }
  }

  // 5. Velocidade
  if (/\b(mais\s+rapido|aumenta\s+.*velocidade|acelera|turbo|veloz)\b/.test(norm)) {
    const cur = typeof next.speed === 'number' ? next.speed : 1;
    next.speed = Number(Math.min(3.0, cur + 0.45).toFixed(2));
    changes.push(`velocidade → **${next.speed}x**`);
  } else if (/\b(mais\s+lento|mais\s+devagar|diminui\s+.*velocidade|devagar|calmo)\b/.test(norm)) {
    const cur = typeof next.speed === 'number' ? next.speed : 1;
    next.speed = Number(Math.max(0.4, cur - 0.35).toFixed(2));
    changes.push(`velocidade → **${next.speed}x**`);
  }

  // 6. Pulo / gravidade
  if (/\b(pulo\s+mais\s+alto|pula\s+mais\s+alto|gravidade\s+baixa|lua|flutua)\b/.test(norm)) {
    next.jumpForce = 14.5;
    next.gravity = 16;
    changes.push('física → **pulo mais alto / gravidade baixa**');
  } else if (/\b(gravidade\s+normal|pulo\s+normal)\b/.test(norm)) {
    next.jumpForce = 10.5;
    next.gravity = 24;
    changes.push('física → **gravidade normal**');
  }

  // 7. Chefe (boss), inimigos, tiro automático, vidas/imortal, neblina
  if (/\b(tira|remove|sem)\s+(o\s+)?(chefe|boss|chefao)\b/.test(norm)) {
    next.bossActive = false;
    changes.push('chefe (boss) → **removido**');
  } else if (/\b(chefe|boss|chefao)\b/.test(norm)) {
    next.bossActive = true;
    changes.push('chefe (boss) → **ativado com barra de vida**');
  }

  const exactEnemies = norm.match(/\b(\d{1,2})\s*(?:inimigos?|obstaculos?|aliens?|drones?)\b/);
  if (exactEnemies) {
    const n = Math.max(2, Math.min(40, Number(exactEnemies[1])));
    next.enemyCount = n;
    changes.push(`quantidade de inimigos/obstáculos → **${n}**`);
  } else if (/\b(mais\s+inimigos?|mais\s+obstaculos?|mais\s+dificil|mais\s+aliens?)\b/.test(norm)) {
    const cur = typeof next.enemyCount === 'number' ? next.enemyCount : 6;
    next.enemyCount = Math.min(40, cur + 6);
    changes.push(`quantidade de inimigos/obstáculos → **${next.enemyCount}**`);
  }

  if (/\b(auto\s*tiro|tiro\s+automatico|tiro\s+rapido)\b/.test(norm)) {
    next.autoFire = true;
    changes.push('auto-tiro contínuo → **ativado**');
  }

  if (/\b(imortal|invencivel|nao\s+morre|vida\s+infinita)\b/.test(norm)) {
    next.immortal = true;
    next.lives = 99;
    changes.push('modo **imortal (∞ vidas)** ativado');
  } else {
    const livesMatch = norm.match(/\b(\d{1,2})\s*vidas?\b/);
    if (livesMatch) {
      next.immortal = false;
      next.lives = Math.max(1, Math.min(99, Number(livesMatch[1])));
      changes.push(`vidas → **${next.lives}**`);
    }
  }

  if (/\b(sem\s+neblina|tira\s+a?\s*neblina|sem\s+nevoa)\b/.test(norm)) {
    next.fogDensity = 0.001;
    changes.push('neblina → **mínima**');
  } else if (/\b(mais\s+neblina|nevoa\s+forte|neblina|nevoa)\b/.test(norm)) {
    next.fogDensity = 0.038;
    changes.push('neblina → **intensa**');
  }

  if (/\b(sem\s+som|tira\s+o\s+som|muta|mudo)\b/.test(norm)) {
    next.soundEnabled = false;
    changes.push('som → **desativado**');
  } else if (/\b(ativa\s+o\s+som|com\s+som|liga\s+o\s+som)\b/.test(norm)) {
    next.soundEnabled = true;
    changes.push('som → **ativado**');
  }

  if (changes.length === 0) return null;

  let nextFiles = writeThreeCfg(files, next);
  if (typeof next.skyColor === 'string') {
    nextFiles = applyCssToBoth(nextFiles, `:root { --bg: ${next.skyColor}; --primary: ${String(next.playerColor || '#3b82f6')}; --accent: ${String(next.accentColor || '#facc15')}; }`);
  }

  const steps = makeSteps('Edição ao vivo 3D (Three.js)', `Atualizado window.__FORJA3D__: ${changes.join('; ')}.`, plan, t0);
  return {
    reply: `Atualizei **"${plan.customTitle}"** em tempo real:\n- ${changes.join('\n- ')}\n\nQuer mudar mais algum detalhe da cena 3D (câmera, clima, cores, chuva/neve, velocidade, boss ou botões na tela)?`,
    files: nextFiles,
    plan: {
      ...plan,
      theme: {
        ...plan.theme,
        primary: String(next.playerColor || plan.theme.primary),
        accent: String(next.accentColor || plan.theme.accent),
        bg: String(next.skyColor || plan.theme.bg),
        isDark: next.lighting === 'night' || next.lighting === 'neon',
      },
      withSound: Boolean(next.soundEnabled),
      thinkingSteps: steps,
    },
    thinkingSteps: steps,
    quickReplies: ['Câmera em primeira pessoa', 'Deixa de noite com neon', 'Coloca chuva', 'Mais rápido'],
  };
}

function isShooterPlan(plan: GenerationPlan, files: GeneratedFiles): boolean {
  return (
    plan.blueprintId === 'space_invaders' ||
    /\b(defesa\s+espacial|space\s*invaders|tiro|shooter)\b/i.test(plan.customTitle) ||
    (files.scriptJs.includes('ebullets') && files.scriptJs.includes('aliens'))
  );
}

const CANVAS_COLOR_MAP: Record<string, { label: string; main: string; light: string; darkBg: string; accent: string }> = {
  vermelho: { label: 'vermelho', main: '#ef4444', light: '#f87171', darkBg: '#1c0508', accent: '#fb7185' },
  vermelha: { label: 'vermelho', main: '#ef4444', light: '#f87171', darkBg: '#1c0508', accent: '#fb7185' },
  azul: { label: 'azul', main: '#3b82f6', light: '#60a5fa', darkBg: '#061229', accent: '#38bdf8' },
  verde: { label: 'verde', main: '#10b981', light: '#34d399', darkBg: '#031d14', accent: '#22c55e' },
  amarelo: { label: 'amarelo', main: '#eab308', light: '#facc15', darkBg: '#1f1803', accent: '#f59e0b' },
  amarela: { label: 'amarelo', main: '#eab308', light: '#facc15', darkBg: '#1f1803', accent: '#f59e0b' },
  roxo: { label: 'roxo', main: '#a855f7', light: '#c084fc', darkBg: '#140826', accent: '#d946ef' },
  roxa: { label: 'roxo', main: '#a855f7', light: '#c084fc', darkBg: '#140826', accent: '#d946ef' },
  violeta: { label: 'violeta', main: '#8b5cf6', light: '#a78bfa', darkBg: '#120829', accent: '#c084fc' },
  rosa: { label: 'rosa', main: '#ec4899', light: '#f472b6', darkBg: '#220618', accent: '#fb7185' },
  laranja: { label: 'laranja', main: '#f97316', light: '#fb923c', darkBg: '#210e04', accent: '#facc15' },
  ciano: { label: 'ciano', main: '#06b6d4', light: '#22d3ee', darkBg: '#031c24', accent: '#38bdf8' },
  branco: { label: 'branco', main: '#f8fafc', light: '#ffffff', darkBg: '#e2e8f0', accent: '#94a3b8' },
  branca: { label: 'branco', main: '#f8fafc', light: '#ffffff', darkBg: '#e2e8f0', accent: '#94a3b8' },
  preto: { label: 'preto', main: '#18181b', light: '#3f3f46', darkBg: '#020205', accent: '#52525b' },
  preta: { label: 'preto', main: '#18181b', light: '#3f3f46', darkBg: '#020205', accent: '#52525b' },
  cinza: { label: 'cinza', main: '#64748b', light: '#94a3b8', darkBg: '#18181b', accent: '#475569' },
  dourado: { label: 'dourado', main: '#eab308', light: '#fde047', darkBg: '#1c1503', accent: '#f59e0b' },
  dourada: { label: 'dourado', main: '#eab308', light: '#fde047', darkBg: '#1c1503', accent: '#f59e0b' },
  neon: { label: 'neon', main: '#00f5d4', light: '#72efdd', darkBg: '#050510', accent: '#f72585' },
};

function findRequestedColor(raw: string, norm: string) {
  const hex = raw.match(/#[0-9a-fA-F]{6}\b/);
  if (hex) {
    return { label: hex[0], main: hex[0], light: hex[0], darkBg: hex[0], accent: hex[0] };
  }
  const key = Object.keys(CANVAS_COLOR_MAP).find((c) => new RegExp(`\\b${c}\\b`).test(norm));
  return key ? CANVAS_COLOR_MAP[key] : null;
}

function replaceCssVarLocal(css: string, name: string, value: string): string {
  const rx = new RegExp(`(--${name}\\s*:\\s*)([^;}\\n]+)`, 'i');
  return rx.test(css) ? css.replace(rx, `$1${value}`) : css;
}

// ---------- GAME COLOR PATCHER (CANVAS + CSS REAL!) ----------
function tryPatchGameColors(
  raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): LivePatchResult | null {
  const col = findRequestedColor(raw, norm);
  if (!col) return null;

  const isGame = isGamePlan(plan);
  if (!isGame) return null;

  // Evita roubar comandos que só mencionam cor como parte de outra seção (ex.: "adiciona carta rosa")
  if (/\b(carta|linha\s+do\s+tempo|galeria|fotos?|quiz|motivos)\b/.test(norm)) return null;

  const wantsColorChange =
    /\b(cor|cores|pinta|pintar|colorir|colore|fundo|tela|cenario|tiro|tiros|laser|bala|balas|projetil|nave|player|personagem|inimigo|alien|cobra|passaro|dino|bola|raquete|bloco|blocos|tudo|inteiro|jogo|tema|deixa|deixar|faz|faze|faca|fazer|bota|coloca|poe|muda|troca|altera|fica|ficar|quero)\b/.test(
      norm
    );
  if (!wantsColorChange) return null;

  const isShooter = isShooterPlan(plan, files);
  const targetBullet = /\b(tiro|tiros|laser|lasers|bala|balas|disparo|disparos|projetil|raio)\b/.test(norm);
  const targetEnemyBullet = targetBullet && /\b(inimigo|inimigos|alien|aliens)\b/.test(norm);
  const targetBg = /\b(fundo|tela|cenario|espaco|ceu|background)\b/.test(norm);
  const targetThemeOnly = /\b(tema|botao|botoes|borda|interface|hud|tudo|inteiro|jogo|cor\s+vermelh|faz\s+cor|muda\s+a?\s*cor|troca\s+a?\s*cor|deixa\s+cor|deixa\s+|quero\s+)\b/.test(norm);

  let nextFiles: GeneratedFiles = { ...files };
  const changes: string[] = [];

  if (isShooter) {
    // 1. Tiro do jogador
    if (targetBullet && !targetEnemyBullet) {
      nextFiles = applyJsToBoth(nextFiles, (js) =>
        js.replace(/x\.fillStyle\s*=\s*['"][^'"]+['"]\s*;\s*bullets\.forEach/g, `x.fillStyle='${col.main}';bullets.forEach`)
      );
      changes.push(`tiro/laser do jogador → **${col.label}**`);
    }
    // 2. Tiro inimigo
    else if (targetEnemyBullet) {
      nextFiles = applyJsToBoth(nextFiles, (js) =>
        js.replace(/x\.fillStyle\s*=\s*['"][^'"]+['"]\s*;\s*ebullets\.forEach/g, `x.fillStyle='${col.main}';ebullets.forEach`)
      );
      changes.push(`tiro dos inimigos → **${col.label}**`);
    }
    // 3. Fundo do jogo
    else if (targetBg) {
      const bgHex = /\b(branco|branca)\b/.test(norm) ? '#f8fafc' : /\b(preto|preta)\b/.test(norm) ? '#020617' : col.darkBg;
      nextFiles = applyJsToBoth(nextFiles, (js) =>
        js.replace(/x\.fillStyle\s*=\s*['"][^'"]+['"]\s*;\s*x\.fillRect\(0\s*,\s*0\s*,\s*c\.width\s*,\s*c\.height\)/g, `x.fillStyle='${bgHex}';x.fillRect(0,0,c.width,c.height)`)
      );
      nextFiles = applyCssToBoth(nextFiles, `canvas { background: ${bgHex} !important; }`);
      changes.push(`fundo do jogo → **${col.label}**`);
    }
    // 4. Cor geral do jogo ("faz cor vermelha", "deixa vermelho", "muda a cor para azul")
    else if (targetThemeOnly || !targetBullet) {
      nextFiles = applyJsToBoth(nextFiles, (js) =>
        js
          .replace(/x\.fillStyle\s*=\s*['"][^'"]+['"]\s*;\s*bullets\.forEach/g, `x.fillStyle='${col.main}';bullets.forEach`)
          .replace(/x\.fillStyle\s*=\s*['"][^'"]+['"]\s*;\s*x\.fillRect\(0\s*,\s*0\s*,\s*c\.width\s*,\s*c\.height\)/g, `x.fillStyle='${col.darkBg}';x.fillRect(0,0,c.width,c.height)`)
      );
      changes.push(`lasers + fundo espacial + moldura → **${col.label}**`);
    }
  } else {
    // Jogos canvas em geral: altera fundo do canvas se pedido + CSS primário/borda
    if (targetBg) {
      const bgHex = /\b(branco|branca)\b/.test(norm) ? '#f8fafc' : /\b(preto|preta)\b/.test(norm) ? '#020617' : col.darkBg;
      nextFiles = applyCssToBoth(nextFiles, `canvas { background: ${bgHex} !important; }`);
      nextFiles = applyJsToBoth(nextFiles, (js) =>
        js.replace(
          /(ctx|x)\.fillStyle\s*=\s*['"][^'"]+['"]\s*;\s*\1\.fillRect\(\s*0\s*,\s*0\s*,\s*([^)]+)\)/g,
          `$1.fillStyle='${bgHex}';$1.fillRect(0,0,$2)`
        )
      );
      changes.push(`fundo do canvas → **${col.label}**`);
    } else {
      changes.push(`destaque/tema do jogo → **${col.label}**`);
    }
  }

  // Sincroniza também as variáveis CSS e botão principal + borda do canvas!
  const patchCss = (css: string) => {
    let out = replaceCssVarLocal(css, 'primary', col.main);
    out = replaceCssVarLocal(out, 'accent', col.accent);
    out += `\ncanvas { border: 2px solid ${col.main} !important; box-shadow: 0 0 22px ${col.main}33 !important; }\n.btn, button { background: ${col.main} !important; color: #fff !important; }\n`;
    return out;
  };
  nextFiles = {
    ...nextFiles,
    styleCss: patchCss(nextFiles.styleCss),
    singleHtml: nextFiles.singleHtml.replace(/<style>([\s\S]*?)<\/style>/i, (_, inner: string) => `<style>\n${patchCss(inner)}\n  </style>`),
  };

  const steps = makeSteps(`Cor alterada para ${col.label}`, `Atualizado diretamente no jogo "${plan.customTitle}": ${changes.join(', ')}.`, plan, t0);
  return {
    reply: `Pronto! Mudei a cor em **"${plan.customTitle}"** sem apagar nem trocar seu jogo: ${changes.join(', ')}.\n\nSe quiser mudar só o tiro, só o fundo ou alguma mecânica (ex.: *"tiro duplo"*, *"mais rápido"*, *"coloca chefe"*), é só pedir!`,
    files: nextFiles,
    plan: {
      ...plan,
      theme: { ...plan.theme, primary: col.main, accent: col.accent },
      thinkingSteps: steps,
    },
    thinkingSteps: steps,
    quickReplies: isShooter
      ? ['Tiro duplo', 'Tiro rápido (metralhadora)', 'Coloca chefe (boss)', 'Desfaz']
      : ['Mais rápido', 'Coloca final de chegada', 'Desfaz'],
  };
}

// ---------- GAME PATCHER ESPECIALIZADO PARA JOGO DE TIRO (SPACE INVADERS) ----------
function tryPatchSpaceInvaders(
  raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): LivePatchResult | null {
  if (!isShooterPlan(plan, files)) return null;

  // A) Tiro triplo / espalhado / shotgun
  if (/\b(tiro\s+triplo|3\s+tiros|tres\s+tiros|espalhado|shotgun|leque)\b/.test(norm)) {
    const nextFiles = applyJsToBoth(files, (js) => {
      let out = js.replace(
        /bullets\.push\([^)]+\)(?:,bullets\.push\([^)]+\))*\s*;?/g,
        `bullets.push({x:px+20,y:370,vx:0},{x:px+10,y:374,vx:-1.8},{x:px+30,y:374,vx:1.8});`
      );
      if (!out.includes('b.vx')) {
        out = out.replace(/bullets\.forEach\(b=>b\.y-=([\d.]+)\);/, `bullets.forEach(b=>{b.y-=$1;b.x+=(b.vx||0);});`);
      }
      return out;
    });
    const steps = makeSteps('Tiro triplo ativado', 'Cada disparo agora lança 3 lasers em leque (centro + esquerda + direita).', plan, t0);
    return {
      reply: `Ativei **tiro triplo em leque** na sua nave em **"${plan.customTitle}"**! Cada disparo solta 3 lasers ao mesmo tempo.`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: ['Tiro rápido (metralhadora)', 'Coloca chefe (boss)', 'Tiro vermelho'],
    };
  }

  // B) Tiro duplo
  if (/\b(tiro\s+duplo|2\s+tiros|dois\s+tiros|laser\s+duplo)\b/.test(norm)) {
    const nextFiles = applyJsToBoth(files, (js) =>
      js.replace(
        /bullets\.push\([^)]+\)(?:,bullets\.push\([^)]+\))*\s*;?/g,
        `bullets.push({x:px+8,y:370,vx:0},{x:px+32,y:370,vx:0});`
      )
    );
    const steps = makeSteps('Tiro duplo ativado', 'Cada disparo agora lança 2 lasers paralelos.', plan, t0);
    return {
      reply: `Ativei **tiro duplo** na sua nave em **"${plan.customTitle}"**!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: ['Tiro triplo', 'Tiro rápido (metralhadora)', 'Coloca chefe (boss)'],
    };
  }

  // C) Mais tiros / tiro rápido / metralhadora / rajada
  if (/\b(mais\s+tiros?|tiro\s+(?:mais\s+)?rapido|metralhadora|rajada|atira(?:r)?\s+(?:mais\s+)?rapido|cadencia)\b/.test(norm)) {
    const nextFiles = applyJsToBoth(files, (js) =>
      js
        .replace(/cd\s*=\s*\d+/g, 'cd=4')
        .replace(/b\.y\s*-=\s*[\d.]+/g, 'b.y-=13')
    );
    const steps = makeSteps('Cadência de tiro aumentada', 'Cooldown reduzido para 4 frames e velocidade do laser aumentada para 13 px/frame.', plan, t0);
    return {
      reply: `Aumentei a cadência em **"${plan.customTitle}"**! Agora sua nave atira muito mais rápido (modo **metralhadora**)!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: ['Tiro duplo', 'Auto tiro (atirar sozinho)', 'Mais inimigos'],
    };
  }

  // D) Auto-tiro / atirar sozinho
  if (/\b(auto\s*tiro|tiro\s+automatico|atir(?:a|ar)\s+sozinh[ao]|sem\s+apertar\s+espaco)\b/.test(norm)) {
    const nextFiles = applyJsToBoth(files, (js) =>
      js.replace(/if\(keys\.Space&&cd===0\)/, 'if(cd===0)')
    );
    const steps = makeSteps('Auto-tiro ativado', 'Disparo contínuo automático enquanto o jogo roda.', plan, t0);
    return {
      reply: `Ativei o **auto-tiro** em **"${plan.customTitle}"**! Agora é só mover a nave que ela atira sozinha.`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // E) Laser grande / grosso / raio
  if (/\b(tiro\s+(?:grande|maior|grosso|gigante)|laser\s+(?:grande|grosso|gigante)|raio)\b/.test(norm)) {
    const nextFiles = applyJsToBoth(files, (js) =>
      js
        .replace(/x\.fillRect\(b\.x-2,b\.y,4,12\)/g, 'x.fillRect(b.x-5,b.y,10,24)')
        .replace(/b\.x>a\.x&&b\.x<a\.x\+a\.w/g, 'b.x+6>a.x&&b.x-6<a.x+a.w')
    );
    const steps = makeSteps('Laser reforçado', 'Espessura e hitbox do laser aumentadas (10×24 px).', plan, t0);
    return {
      reply: `Deixei os tiros bem **maiores e mais grossos** (com hitbox ampliada) em **"${plan.customTitle}"**!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // F) Mais/menos inimigos ou quantidade específica (ex.: "coloca 50 inimigos")
  const exactEnemyMatch = norm.match(/\b(\d{1,2})\s+(?:inimigos|aliens?|naves?|alvos?|bichos?)\b/);
  if (
    exactEnemyMatch ||
    /\b(mais\s+(?:inimigos|aliens?|naves?|alvos?|bichos?)|menos\s+(?:inimigos|aliens?|naves?|alvos?))\b/.test(norm)
  ) {
    let rows: number;
    let cols: number;
    if (exactEnemyMatch) {
      const requested = Math.max(4, Math.min(60, Number(exactEnemyMatch[1])));
      cols = Math.min(12, Math.max(4, Math.ceil(Math.sqrt(requested * 2))));
      rows = Math.max(1, Math.min(6, Math.ceil(requested / cols)));
    } else {
      const more = /\bmais\b/.test(norm);
      rows = more ? 5 : 3;
      cols = more ? 10 : 6;
    }
    const total = rows * cols;
    const xStep = Math.max(38, Math.floor((600 - 80) / cols));
    const xStart = Math.max(24, Math.floor((600 - cols * xStep) / 2));
    const yStep = rows >= 5 ? 30 : 36;
    const nextFiles = applyJsToBoth(files, (js) =>
      js.replace(
        /for\(let r=0;r<\d+;r\+\+\)for\(let col=0;col<\d+;col\+\+\)aliens\.push\(\{x:\d+\+col\*\d+,y:\d+\+r\*\d+,w:34,h:24,alive:true\}\)/,
        `for(let r=0;r<${rows};r++)for(let col=0;col<${cols};col++)aliens.push({x:${xStart}+col*${xStep},y:34+r*${yStep},w:34,h:24,alive:true})`
      )
    );
    const steps = makeSteps('Onda atualizada', `Formação ajustada para ${rows}×${cols} (${total} inimigos).`, plan, t0);
    return {
      reply: `Atualizei a onda de **"${plan.customTitle}"** para **${total} inimigos** (${rows} linhas × ${cols} colunas)!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: total >= 32 ? ['Tiro duplo', 'Coloca chefe (boss)'] : ['Mais inimigos', 'Mais rápido'],
    };
  }

  // G) Desativar tiro inimigo
  if (/\b(sem\s+tiro\s+inimigo|inimigo(?:s)?\s+nao\s+atira(?:m)?|tira\s+(?:o\s+)?tiro\s+(?:dos?\s+)?(?:inimigo|alien)s?)\b/.test(norm)) {
    const nextFiles = applyJsToBoth(files, (js) =>
      js.replace(/Math\.random\(\)<0\.015\+wave\*0\.004/g, 'false')
    );
    const steps = makeSteps('Tiro inimigo desativado', 'Inimigos não disparam mais contra o jogador.', plan, t0);
    return {
      reply: `Pronto! Os inimigos em **"${plan.customTitle}"** não atiram mais em você.`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // H) CHEFE / BOSS!
  if (/\b(chefe|chefao|boss|nave\s+mae|mega\s+alien)\b/.test(norm)) {
    const nextFiles = applyJsToBoth(files, (js) => {
      if (js.includes('FORJA_BOSS')) return js;
      let out = js.replace(
        /let px=280,bullets=\[\],ebullets=\[\],aliens=\[\]/,
        `let FORJA_BOSS={active:true,x:240,y:28,w:120,h:38,hp:20,maxHp:20,dir:2.2};\nlet px=280,bullets=[],ebullets=[],aliens=[]`
      );
      out = out.replace(
        /wave=1,lives=3;scEl\.textContent=0;wvEl\.textContent=1;lvEl\.textContent=3;spawn\(\);/,
        `wave=1,lives=3;FORJA_BOSS={active:true,x:240,y:28,w:120,h:38,hp:18+wave*6,maxHp:18+wave*6,dir:2.2};scEl.textContent=0;wvEl.textContent=1;lvEl.textContent=3;spawn();`
      );
      out = out.replace(
        /const alive=aliens\.filter\(a=>a\.alive\);/,
        `const alive=aliens.filter(a=>a.alive);
  if(FORJA_BOSS.active){
    FORJA_BOSS.x+=FORJA_BOSS.dir;
    if(FORJA_BOSS.x<12||FORJA_BOSS.x+FORJA_BOSS.w>c.width-12)FORJA_BOSS.dir=-FORJA_BOSS.dir;
    if(Math.random()<0.03)ebullets.push({x:FORJA_BOSS.x+FORJA_BOSS.w/2,y:FORJA_BOSS.y+FORJA_BOSS.h});
    bullets.forEach(b=>{if(b.x>FORJA_BOSS.x&&b.x<FORJA_BOSS.x+FORJA_BOSS.w&&b.y>FORJA_BOSS.y&&b.y<FORJA_BOSS.y+FORJA_BOSS.h){b.y=-99;FORJA_BOSS.hp--;score+=10;scEl.textContent=score;if(FORJA_BOSS.hp<=0){FORJA_BOSS.active=false;score+=500;scEl.textContent=score;}}});
  }`
      );
      out = out.replace(
        /if\(aliens\.every\(a=>!a\.alive\)\)\{wave\+\+;wvEl\.textContent=wave;spawn\(\);\}/,
        `if(aliens.every(a=>!a.alive)&&!FORJA_BOSS.active){wave++;wvEl.textContent=wave;FORJA_BOSS={active:true,x:240,y:28,w:120,h:38,hp:18+wave*6,maxHp:18+wave*6,dir:2.2+wave*0.3};spawn();}`
      );
      out = out.replace(
        /if\(ship\.complete\)x\.drawImage\(ship,px,372,42,30\);/,
        `if(FORJA_BOSS.active){x.fillStyle='#dc2626';x.fillRect(FORJA_BOSS.x,FORJA_BOSS.y,FORJA_BOSS.w,FORJA_BOSS.h);x.fillStyle='#fef08a';x.fillRect(FORJA_BOSS.x+16,FORJA_BOSS.y+12,18,12);x.fillRect(FORJA_BOSS.x+86,FORJA_BOSS.y+12,18,12);x.fillStyle='#1f2937';x.fillRect(FORJA_BOSS.x,FORJA_BOSS.y-10,FORJA_BOSS.w,6);x.fillStyle='#22c55e';x.fillRect(FORJA_BOSS.x,FORJA_BOSS.y-10,FORJA_BOSS.w*Math.max(0,FORJA_BOSS.hp/FORJA_BOSS.maxHp),6);}
  if(ship.complete)x.drawImage(ship,px,372,42,30);`
      );
      return out;
    });
    const steps = makeSteps('Chefe (Boss) adicionado', 'Injetada nave-chefe com barra de vida, tiros próprios e bônus de +500 pontos ao derrotar.', plan, t0);
    return {
      reply: `Adicionei um **CHEFE (Boss)** real no topo da tela em **"${plan.customTitle}"**! Ele tem barra de vida, se move de um lado para o outro, atira contra você e dá **+500 pontos** quando derrotado!`,
      files: nextFiles,
      plan: {
        ...plan,
        includedModules: [...plan.includedModules.filter((m) => !m.includes('Boss')), 'Chefe (Boss)'],
        thinkingSteps: steps,
      },
      thinkingSteps: steps,
      quickReplies: ['Tiro duplo', 'Tiro rápido (metralhadora)', 'Coloca 5 vidas'],
    };
  }

  // I) Vidas / escudo / invencível no jogo de tiro
  if (/\b(vidas?|escudo|invencivel|imortal)\b/.test(norm)) {
    const isImmortal = /\b(invencivel|imortal|vida\s+infinita|escudo)\b/.test(norm);
    const lives = isImmortal ? 999 : extractNumber(raw, 5, 1, 99);
    const nextFiles = applyJsToBoth(files, (js) => {
      let out = js
        .replace(/lives=\d+/g, `lives=${lives}`)
        .replace(/lvEl\.textContent=\d+/g, `lvEl.textContent=${isImmortal ? "'∞'" : lives}`);
      if (isImmortal) {
        out = out.replace(/lives--;lvEl\.textContent=lives;if\(lives<=0\)reset\(\);/g, `lvEl.textContent='∞';`);
      }
      return out;
    });
    const steps = makeSteps('Vidas atualizadas', isImmortal ? 'Modo imortal/escudo ativado.' : `Vidas definidas para ${lives}.`, plan, t0);
    return {
      reply: isImmortal
        ? `Ativei o **escudo / modo imortal** em **"${plan.customTitle}"**! Você não perde mais vidas.`
        : `Atualizei suas vidas para **${lives}** em **"${plan.customTitle}"**!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // J) Velocidade da nave ou dificuldade geral do jogo de tiro
  if (/\b(nave\s+mais\s+rapida|mover\s+mais\s+rapido|mais\s+rapido|acelera|dificil|modo\s+dificil|mais\s+devagar|lento|facil|modo\s+facil)\b/.test(norm)) {
    const shipOnly = /\bnave\b|\bmover\b/.test(norm);
    const harder = /\b(rapido|rapida|acelera|dificil)\b/.test(norm);
    const nextFiles = applyJsToBoth(files, (js) => {
      if (shipOnly) {
        const sp = harder ? 9 : 3;
        return js.replace(/px-=\d+;/g, `px-=${sp};`).replace(/px\+=\d+;/g, `px+=${sp};`);
      }
      const sp = harder ? 1.5 : 0.35;
      const fire = harder ? 0.032 : 0.006;
      const shipSp = harder ? 7 : 5;
      return js
        .replace(/speed=[\d.]+\+wave\*[\d.]+/g, `speed=${sp}+wave*0.3`)
        .replace(/0\.015\+wave\*0\.004/g, `${fire}+wave*0.005`)
        .replace(/px-=\d+;/g, `px-=${shipSp};`)
        .replace(/px\+=\d+;/g, `px+=${shipSp};`);
    });
    const steps = makeSteps(
      shipOnly ? 'Velocidade da nave ajustada' : 'Dificuldade ajustada',
      shipOnly
        ? `Velocidade lateral da nave alterada (${harder ? '9' : '3'} px/frame).`
        : harder
          ? 'Inimigos e disparos acelerados (modo difícil).'
          : 'Inimigos e disparos desacelerados (modo fácil).',
      plan,
      t0
    );
    return {
      reply: shipOnly
        ? `Ajustei a velocidade da sua nave para ficar **${harder ? 'bem mais rápida' : 'mais calma'}** em **"${plan.customTitle}"**!`
        : harder
          ? `Acelerei **"${plan.customTitle}"** — inimigos mais rápidos e mais tiros (modo difícil)!`
          : `Deixei **"${plan.customTitle}"** mais calmo e fácil de jogar!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: harder ? ['Deixa mais fácil', 'Tiro duplo'] : ['Deixa mais difícil', 'Coloca chefe (boss)'],
    };
  }

  return null;
}

// ---------- GAME PATCHER: FINAL / LINHA DE CHEGADA ----------
function patchDinoFinishLine(
  files: GeneratedFiles,
  goalScore: number,
  victoryTitle: string
): GeneratedFiles {
  const patchScript = (js: string): string => {
    // Se já existe chegada, apenas atualiza a meta / mensagem!
    if (js.includes('FORJA_GOAL_SCORE')) {
      return js
        .replace(/let\s+FORJA_GOAL_SCORE\s*=\s*\d+;/, `let FORJA_GOAL_SCORE = ${goalScore};`)
        .replace(/let\s+FORJA_VICTORY_TITLE\s*=\s*[^;]+;/, `let FORJA_VICTORY_TITLE = ${JSON.stringify(victoryTitle)};`);
    }

    let out = js;

    // 1. Declara variáveis de chegada, modo infinito, confetes e tempo inicial logo após lastMilestone
    out = out.replace(
      /let lastMilestone = 0;/,
      `let lastMilestone = 0;
  let FORJA_GOAL_SCORE = ${goalScore};
  let FORJA_VICTORY_TITLE = ${JSON.stringify(victoryTitle)};
  let forjaEndless = false;
  let forjaWon = false;
  let forjaStartTs = Date.now();
  let forjaConfetti = [];
  let forjaGoalBar = document.getElementById('forjaGoalBar');
  let forjaGoalFill = document.getElementById('forjaGoalFill');
  let forjaGoalText = document.getElementById('forjaGoalText');
  if (!forjaGoalBar) {
    const host = canvas.parentElement || document.body;
    forjaGoalBar = document.createElement('div');
    forjaGoalBar.id = 'forjaGoalBar';
    forjaGoalBar.style.cssText = 'display:flex;align-items:center;gap:10px;padding:8px 12px;margin-bottom:8px;border-radius:10px;border:1px solid rgba(100,116,139,.25);background:rgba(100,116,139,.08);font-size:12px;font-weight:600;';
    forjaGoalBar.innerHTML = '<span style="white-space:nowrap">🏁 Chegada</span><div style="flex:1;height:10px;border-radius:999px;background:rgba(100,116,139,.22);overflow:hidden;"><div id="forjaGoalFill" style="height:100%;width:0%;background:linear-gradient(90deg,#10b981,#eab308);transition:width .12s;"></div></div><span id="forjaGoalText" style="white-space:nowrap;font-variant-numeric:tabular-nums">0 / ' + FORJA_GOAL_SCORE + '</span>';
    host.insertBefore(forjaGoalBar, canvas);
    forjaGoalFill = document.getElementById('forjaGoalFill');
    forjaGoalText = document.getElementById('forjaGoalText');
  }
  function playVictoryFanfare() {
    if (!soundOn) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => beep(f, 0.16, 'triangle', 0.08), idx * 110);
    });
  }
  function spawnConfettiBurst() {
    const colors = ['#f43f5e', '#facc15', '#10b981', '#38bdf8', '#a855f7', '#fb923c'];
    forjaConfetti = Array.from({ length: 65 }, () => ({
      x: W * 0.5 + (Math.random() - 0.5) * 260,
      y: H * 0.35,
      vx: (Math.random() - 0.5) * 9,
      vy: -3 - Math.random() * 6,
      s: 4 + Math.random() * 5,
      c: colors[Math.floor(Math.random() * colors.length)],
      r: Math.random() * Math.PI
    }));
  }
  function triggerVictory() {
    forjaWon = true;
    running = false;
    cancelAnimationFrame(rafId);
    playVictoryFanfare();
    spawnConfettiBurst();
    if (score > hiScore) {
      hiScore = Math.floor(score);
      if (STORAGE_OK) localStorage.setItem('forja_dino_hi', String(hiScore));
      hiScoreEl.textContent = pad(hiScore);
    }
    const secs = ((Date.now() - forjaStartTs) / 1000).toFixed(1);
    overlayTitle.textContent = FORJA_VICTORY_TITLE;
    overlayDesc.textContent = 'Você cruzou a linha de chegada em ' + secs + 's! Pontos: ' + Math.floor(score) + ' · Recorde: ' + hiScore;
    startBtn.textContent = 'Jogar novamente';
    let endlessBtn = document.getElementById('forjaEndlessBtn');
    if (!endlessBtn) {
      endlessBtn = document.createElement('button');
      endlessBtn.id = 'forjaEndlessBtn';
      endlessBtn.type = 'button';
      endlessBtn.className = 'btn-ctrl';
      endlessBtn.style.marginTop = '8px';
      endlessBtn.textContent = 'Continuar no modo infinito';
      endlessBtn.onclick = () => {
        forjaEndless = true;
        forjaWon = false;
        overlay.classList.add('hidden');
        running = true;
        rafId = requestAnimationFrame(step);
      };
      overlay.appendChild(endlessBtn);
    }
    endlessBtn.style.display = 'inline-block';
    overlay.classList.remove('hidden');
    let frames = 0;
    function animConfetti() {
      draw();
      frames++;
      if (forjaWon && frames < 160) requestAnimationFrame(animConfetti);
    }
    requestAnimationFrame(animConfetti);
  }`
    );

    // 2. Reseta chegada no initWorld
    out = out.replace(
      /lastMilestone = 0;\s*\n\s*speed = 6\.2;/,
      `lastMilestone = 0;
    forjaWon = false;
    forjaEndless = false;
    forjaStartTs = Date.now();
    forjaConfetti = [];
    if (forjaGoalFill) forjaGoalFill.style.width = '0%';
    if (forjaGoalText) forjaGoalText.textContent = '0 / ' + FORJA_GOAL_SCORE;
    const eb = document.getElementById('forjaEndlessBtn');
    if (eb) eb.style.display = 'none';
    speed = 6.2;`
    );

    // 3. Desenha arco/faixa quadriculada de CHEGADA no canvas + confetes!
    out = out.replace(
      /\/\/ Obstáculos/,
      `// Linha de chegada quadriculada quando o jogador se aproxima da meta!
    if (!forjaEndless) {
      const distRemaining = FORJA_GOAL_SCORE - score;
      const finishX = dino.x + dino.w * 0.5 + distRemaining * 22;
      if (finishX < W + 120 && finishX > -80) {
        const sq = 12;
        for (let row = 0; row < 12; row++) {
          for (let col = 0; col < 2; col++) {
            ctx.fillStyle = (row + col) % 2 === 0 ? '#0f172a' : '#ffffff';
            ctx.fillRect(finishX + col * sq, GROUND_Y - 144 + row * sq, sq, sq);
          }
        }
        ctx.fillStyle = '#10b981';
        ctx.fillRect(finishX - 24, GROUND_Y - 172, 74, 26);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CHEGADA', finishX + 13, GROUND_Y - 155);
        ctx.textAlign = 'left';
      }
    }

    // Obstáculos`
    );

    out = out.replace(
      /ctx\.restore\(\);\s*\n\s*\}\s*\n\s*function step\(\)/,
      `ctx.restore();
    // Confetes da vitória
    if (forjaConfetti.length) {
      forjaConfetti.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.r += 0.14;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.7);
        ctx.restore();
      });
    }
  }

  function step()`
    );

    // 4. Atualiza barra de progresso e checa vitória no step()
    out = out.replace(
      /curScoreEl\.textContent = pad\(score\);/,
      `curScoreEl.textContent = pad(score);
    if (!forjaEndless) {
      const pct = Math.min(100, (score / FORJA_GOAL_SCORE) * 100);
      if (forjaGoalFill) forjaGoalFill.style.width = pct.toFixed(1) + '%';
      if (forjaGoalText) forjaGoalText.textContent = Math.min(Math.floor(score), FORJA_GOAL_SCORE) + ' / ' + FORJA_GOAL_SCORE + ' (' + Math.floor(pct) + '%)';
      if (score >= FORJA_GOAL_SCORE) { draw(); triggerVictory(); return; }
    } else if (forjaGoalText) {
      forjaGoalText.textContent = '∞ Infinito · ' + Math.floor(score);
    }`
    );

    // 5. Para de spawnar obstáculos bem em cima da linha de chegada para uma chegada limpa
    out = out.replace(
      /spawnObstacle\(\);/,
      `if (forjaEndless || FORJA_GOAL_SCORE - score > 22) spawnObstacle();`
    );

    return out;
  };

  return applyJsToBoth(files, patchScript);
}

function patchUniversalGoalHud(
  files: GeneratedFiles,
  goalScore: number,
  victoryTitle: string
): GeneratedFiles {
  const cleanHtml = (html: string) =>
    html.replace(/<!-- FORJA_GOAL_HUD_START -->[\s\S]*?<!-- FORJA_GOAL_HUD_END -->/g, '');

  const snippet = `<!-- FORJA_GOAL_HUD_START -->
<div id="forjaGoalHud" style="position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:998;display:flex;align-items:center;gap:10px;padding:8px 14px;border-radius:999px;background:rgba(15,23,42,.88);color:#fff;font:600 12px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.28);">
  <span>🏁 Meta: <strong id="forjaGoalTarget">${goalScore}</strong></span>
  <div style="width:110px;height:8px;border-radius:999px;background:rgba(255,255,255,.22);overflow:hidden;">
    <div id="forjaGoalProg" style="height:100%;width:0%;background:linear-gradient(90deg,#10b981,#facc15);transition:width .2s;"></div>
  </div>
  <span id="forjaGoalPct">0%</span>
</div>
<div id="forjaWinModal" style="display:none;position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.62);align-items:center;justify-content:center;padding:16px;">
  <div style="background:#fff;color:#0f172a;border-radius:20px;padding:28px 24px;max-width:360px;width:100%;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.35);font-family:system-ui,sans-serif;">
    <div style="font-size:44px;margin-bottom:8px;">🏆</div>
    <h2 style="font-size:22px;margin-bottom:8px;">${escapeHtml(victoryTitle)}</h2>
    <p id="forjaWinDesc" style="opacity:.78;font-size:14px;margin-bottom:18px;">Você alcançou a linha de chegada!</p>
    <div style="display:flex;gap:8px;justify-content:center;">
      <button type="button" onclick="location.reload()" style="border:none;border-radius:10px;padding:10px 16px;background:#10b981;color:#fff;font-weight:700;cursor:pointer;">Jogar de novo</button>
      <button type="button" onclick="document.getElementById('forjaWinModal').style.display='none';window.__forjaEndless=true;" style="border:1px solid #cbd5e1;border-radius:10px;padding:10px 16px;background:#f8fafc;color:#0f172a;font-weight:600;cursor:pointer;">Continuar</button>
    </div>
  </div>
</div>
<script>(function(){
  var GOAL=${goalScore}, won=false;
  var prog=document.getElementById('forjaGoalProg'), pctEl=document.getElementById('forjaGoalPct'), modal=document.getElementById('forjaWinModal');
  function findScore(){
    var ids=['curScore','score','scoreEl','pts','points','bestScore'];
    for(var i=0;i<ids.length;i++){var el=document.getElementById(ids[i]);if(el){var n=parseInt((el.textContent||'').replace(/[^0-9]/g,''),10);if(!isNaN(n))return n;}}
    return 0;
  }
  setInterval(function(){
    if(won||window.__forjaEndless)return;
    var s=findScore(), p=Math.min(100, (s/GOAL)*100);
    if(prog) prog.style.width=p.toFixed(1)+'%';
    if(pctEl) pctEl.textContent=Math.floor(p)+'%';
    if(s>=GOAL){
      won=true;
      if(modal){document.getElementById('forjaWinDesc').textContent='Você cruzou a linha de chegada com '+s+' pontos!';modal.style.display='flex';}
      try{var ac=new(window.AudioContext||window.webkitAudioContext)();[523,659,784,1046].forEach(function(f,i){var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.07;o.connect(g);g.connect(ac.destination);o.start(ac.currentTime+i*.11);o.stop(ac.currentTime+i*.11+.18);});}catch{}
    }
  },180);
})();</script>
<!-- FORJA_GOAL_HUD_END -->`;

  return {
    ...files,
    singleHtml: injectBeforeBodyClose(cleanHtml(files.singleHtml), snippet),
    indexHtml: injectBeforeBodyClose(cleanHtml(files.indexHtml), snippet),
  };
}

// ---------- GAME FX OVERLAY (CHUVA / NEVE / ESTRELAS / CORAÇÕES / CONFETE) ----------
function patchWeatherOverlay(
  files: GeneratedFiles,
  fx: 'rain' | 'snow' | 'stars' | 'hearts' | 'confetti'
): GeneratedFiles {
  const clean = (h: string) => h.replace(/<!-- FORJA_FX_START -->[\s\S]*?<!-- FORJA_FX_END -->/g, '');
  const labelMap = { rain: 'chuva', snow: 'neve', stars: 'estrelas', hearts: 'corações', confetti: 'confete' };
  const snippet = `<!-- FORJA_FX_START -->
<canvas id="forjaFxCanvas" aria-hidden="true" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:900;"></canvas>
<script>(function(){
  var c=document.getElementById('forjaFxCanvas');if(!c)return;
  var ctx=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,mode=${JSON.stringify(fx)};
  addEventListener('resize',function(){W=c.width=innerWidth;H=c.height=innerHeight;});
  var count=mode==='stars'?70:mode==='hearts'?28:mode==='confetti'?55:65;
  var items=Array.from({length:count},function(){return{x:Math.random()*W,y:Math.random()*H,s:2+Math.random()*5,vy:mode==='rain'?7+Math.random()*6:mode==='hearts'?-(1+Math.random()*2):mode==='stars'?0:1+Math.random()*2.5,vx:mode==='rain'?-1.5:(Math.random()-.5)*1.2,a:Math.random()*Math.PI*2,col:['#f43f5e','#facc15','#38bdf8','#10b981','#a855f7'][Math.floor(Math.random()*5)]};});
  function draw(){
    ctx.clearRect(0,0,W,H);
    items.forEach(function(p){
      p.x+=p.vx;p.y+=p.vy;p.a+=.05;
      if(mode==='hearts'&&p.y<-20){p.y=H+20;p.x=Math.random()*W;}
      if(mode!=='hearts'&&mode!=='stars'&&p.y>H+20){p.y=-20;p.x=Math.random()*W;}
      if(p.x<0)p.x=W;if(p.x>W)p.x=0;
      if(mode==='rain'){ctx.strokeStyle='rgba(56,189,248,.55)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-3,p.y+12);ctx.stroke();}
      else if(mode==='snow'){ctx.fillStyle='rgba(255,255,255,.82)';ctx.beginPath();ctx.arc(p.x,p.y,p.s*.7,0,6.28);ctx.fill();}
      else if(mode==='stars'){ctx.fillStyle='rgba(250,204,21,'+(0.3+0.6*Math.abs(Math.sin(p.a)))+')';ctx.fillRect(p.x,p.y,p.s*.7,p.s*.7);}
      else if(mode==='hearts'){ctx.fillStyle='rgba(244,63,94,.72)';ctx.font=(14+p.s*2)+'px sans-serif';ctx.fillText('❤',p.x,p.y);}
      else{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle=p.col;ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*.65);ctx.restore();}
    });
    requestAnimationFrame(draw);
  }
  draw();
})();</script>
<!-- FORJA_FX_END -->`;
  void labelMap;
  return {
    ...files,
    singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
    indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
  };
}

// ---------- INJEÇÃO DE SEÇÕES INTERATIVAS EM QUALQUER SITE ----------
function buildSectionSnippet(sectionKey: string, title: string): { id: string; label: string; html: string } | null {
  if (sectionKey === 'carta') {
    return {
      id: 'forjaSecCarta',
      label: 'Carta especial',
      html: `
<section id="forjaSecCarta" style="max-width:860px;margin:20px auto;padding:24px;border-radius:18px;border:1px solid rgba(100,116,139,.25);background:var(--surface,#fff);color:var(--text,#0f172a);font-family:system-ui,sans-serif;">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
    <h2 style="margin:0;font-size:20px;">Carta especial</h2>
    <button type="button" onclick="var el=document.getElementById('forjaCartaTxt');el.style.display=el.style.display==='none'?'block':'none';this.textContent=el.style.display==='none'?'Abrir carta':'Fechar carta';" style="padding:8px 14px;border:none;border-radius:10px;background:var(--primary,#e11d48);color:#fff;font-weight:700;cursor:pointer;">Abrir carta</button>
  </div>
  <div id="forjaCartaTxt" style="display:none;margin-top:14px;padding:18px;border-radius:12px;background:rgba(100,116,139,.08);line-height:1.8;" contenteditable="true">Clique aqui para escrever sua carta personalizada — fica tudo salvo direto no navegador!</div>
</section>`,
    };
  }
  if (sectionKey === 'linha_tempo') {
    return {
      id: 'forjaSecTimeline',
      label: 'Linha do tempo',
      html: `
<section id="forjaSecTimeline" style="max-width:860px;margin:20px auto;padding:24px;border-radius:18px;border:1px solid rgba(100,116,139,.25);background:var(--surface,#fff);color:var(--text,#0f172a);font-family:system-ui,sans-serif;">
  <h2 style="margin:0 0 12px;font-size:20px;">Linha do tempo</h2>
  <div id="forjaTlItems" style="border-left:3px solid var(--primary,#e11d48);padding-left:14px;display:flex;flex-direction:column;gap:10px;">
    <div><strong>O início</strong> — Nosso primeiro momento inesquecível.</div>
  </div>
  <form onsubmit="event.preventDefault();var d=this.d.value.trim(),t=this.t.value.trim();if(!d||!t)return;var div=document.createElement('div');div.innerHTML='<strong>'+d.replace(/</g,'&lt;')+'</strong> — '+t.replace(/</g,'&lt;');document.getElementById('forjaTlItems').appendChild(div);this.reset();" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
    <input name="d" placeholder="Data" style="width:120px;padding:8px 10px;border-radius:8px;border:1px solid rgba(100,116,139,.3);background:transparent;color:inherit;" />
    <input name="t" placeholder="O que aconteceu?" style="flex:1;min-width:180px;padding:8px 10px;border-radius:8px;border:1px solid rgba(100,116,139,.3);background:transparent;color:inherit;" />
    <button type="submit" style="padding:8px 14px;border:none;border-radius:8px;background:var(--primary,#e11d48);color:#fff;font-weight:700;cursor:pointer;">Adicionar</button>
  </form>
</section>`,
    };
  }
  if (sectionKey === 'fotos') {
    return {
      id: 'forjaSecFotos',
      label: 'Galeria de fotos',
      html: `
<section id="forjaSecFotos" style="max-width:860px;margin:20px auto;padding:24px;border-radius:18px;border:1px solid rgba(100,116,139,.25);background:var(--surface,#fff);color:var(--text,#0f172a);font-family:system-ui,sans-serif;">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
    <h2 style="margin:0;font-size:20px;">Galeria de fotos</h2>
    <label style="padding:8px 14px;border-radius:10px;background:var(--primary,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:13px;">+ Enviar foto<input type="file" accept="image/*" multiple hidden onchange="var g=document.getElementById('forjaGalGrid');Array.from(this.files||[]).slice(0,8).forEach(function(f){var r=new FileReader();r.onload=function(){var im=document.createElement('img');im.src=r.result;im.style.cssText='width:100%;height:170px;object-fit:cover;border-radius:12px;';g.appendChild(im);};r.readAsDataURL(f);});" /></label>
  </div>
  <div id="forjaGalGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;"></div>
</section>`,
    };
  }
  if (sectionKey === 'contador') {
    return {
      id: 'forjaSecContador',
      label: 'Contador de dias',
      html: `
<section id="forjaSecContador" style="max-width:860px;margin:20px auto;padding:24px;border-radius:18px;border:1px solid rgba(100,116,139,.25);background:var(--surface,#fff);color:var(--text,#0f172a);text-align:center;font-family:system-ui,sans-serif;">
  <h2 style="margin:0 0 10px;font-size:20px;">Contador de tempo — ${escapeHtml(title)}</h2>
  <p id="forjaDaysOut" style="font-size:26px;font-weight:800;color:var(--primary,#e11d48);margin:8px 0;">0 dias</p>
  <input id="forjaDaysInp" type="date" value="2024-06-12" style="padding:8px 12px;border-radius:8px;border:1px solid rgba(100,116,139,.3);background:transparent;color:inherit;" />
  <script>(function(){var i=document.getElementById('forjaDaysInp'),o=document.getElementById('forjaDaysOut');function u(){var d=Math.floor(Math.abs(Date.now()-new Date(i.value+'T00:00:00').getTime())/86400000);o.textContent=d+' dias especiais';}u();i.onchange=u;})();</script>
</section>`,
    };
  }
  if (sectionKey === 'motivos') {
    return {
      id: 'forjaSecMotivos',
      label: 'Lista de motivos',
      html: `
<section id="forjaSecMotivos" style="max-width:860px;margin:20px auto;padding:24px;border-radius:18px;border:1px solid rgba(100,116,139,.25);background:var(--surface,#fff);color:var(--text,#0f172a);font-family:system-ui,sans-serif;">
  <h2 style="margin:0 0 12px;font-size:20px;">Motivos especiais</h2>
  <div id="forjaMotGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:12px;">
    <div style="padding:14px;border-radius:12px;background:rgba(100,116,139,.08);">Você transforma qualquer dia comum em especial.</div>
  </div>
  <form onsubmit="event.preventDefault();var v=this.m.value.trim();if(!v)return;var d=document.createElement('div');d.style.cssText='padding:14px;border-radius:12px;background:rgba(100,116,139,.08);';d.textContent=v;document.getElementById('forjaMotGrid').appendChild(d);this.reset();" style="display:flex;gap:8px;">
    <input name="m" placeholder="Escreva mais um motivo..." style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid rgba(100,116,139,.3);background:transparent;color:inherit;" />
    <button type="submit" style="padding:8px 14px;border:none;border-radius:8px;background:var(--primary,#e11d48);color:#fff;font-weight:700;cursor:pointer;">Adicionar</button>
  </form>
</section>`,
    };
  }
  if (sectionKey === 'quiz') {
    return {
      id: 'forjaSecQuiz',
      label: 'Quiz interativo',
      html: `
<section id="forjaSecQuiz" style="max-width:860px;margin:20px auto;padding:24px;border-radius:18px;border:1px solid rgba(100,116,139,.25);background:var(--surface,#fff);color:var(--text,#0f172a);font-family:system-ui,sans-serif;">
  <h2 style="margin:0 0 10px;font-size:20px;">Mini Quiz</h2>
  <p style="margin-bottom:12px;">Qual nota você dá para essa página feita sob medida?</p>
  <div style="display:flex;gap:8px;flex-wrap:wrap;">
    <button type="button" onclick="this.parentElement.nextElementSibling.textContent='Boa! Mas dá pra ser ainda melhor ❤'" style="padding:8px 14px;border-radius:10px;border:1px solid rgba(100,116,139,.3);background:transparent;color:inherit;cursor:pointer;">10</button>
    <button type="button" onclick="this.parentElement.nextElementSibling.textContent='Acertou em cheio! Infinito!'" style="padding:8px 14px;border-radius:10px;border:none;background:var(--primary,#e11d48);color:#fff;font-weight:700;cursor:pointer;">Infinito!</button>
  </div>
  <p style="margin-top:10px;font-weight:600;color:var(--primary,#e11d48);"></p>
</section>`,
    };
  }
  return null;
}

// ---------- STRIP / SOMENTE TEXTO / SEM FONTE / HTML PURO ----------
function extractPlainTextFromHtml(html: string): string {
  const withoutBlocks = html
    .replace(/<head[\s\S]*?<\/head>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  const withBreaks = withoutBlocks
    .replace(/<(br|\/p|\/div|\/h[1-6]|\/li|\/section|\/header|\/footer|\/tr|\/blockquote)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"');
  const lines = withBreaks
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const dedup: string[] = [];
  for (const line of lines) {
    if (dedup[dedup.length - 1] !== line) dedup.push(line);
  }
  return dedup.join('\n') || 'Olá, mundo!';
}

function stripAllToHtmlBodyOnly(html: string): string {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  let inner = bodyMatch ? bodyMatch[1] : html;
  inner = inner
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<img[^>]*>/gi, '')
    .replace(/<canvas[\s\S]*?<\/canvas>/gi, '')
    .replace(/\s+style="[^"]*"/gi, '')
    .replace(/\s+style='[^']*'/gi, '')
    .replace(/\s+class="[^"]*"/gi, '')
    .replace(/\s+onclick="[^"]*"/gi, '')
    .replace(/\s+aria-hidden="[^"]*"/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();
  return inner || '<h1>Olá, mundo!</h1>';
}

function stripFontsFromHtmlAndCss(files: GeneratedFiles): GeneratedFiles {
  const stripFontsHtml = (h: string) =>
    h
      .replace(/<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*/gi, '')
      .replace(/@font-face\s*\{[\s\S]*?\}/gi, '')
      .replace(/@import\s+url\([^)]*fonts[^)]*\)\s*;?/gi, '')
      .replace(/font-family\s*:[^;}"]+[;]?/gi, '');
  const stripFontsCss = (c: string) =>
    c
      .replace(/@font-face\s*\{[\s\S]*?\}/gi, '')
      .replace(/@import\s+url\([^)]*fonts[^)]*\)\s*;?/gi, '')
      .replace(/font-family\s*:[^;}\n]+[;]?/gi, '');
  return {
    ...files,
    singleHtml: stripFontsHtml(files.singleHtml),
    indexHtml: stripFontsHtml(files.indexHtml),
    styleCss: stripFontsCss(files.styleCss),
  };
}

function parseScreenPosition(norm: string): {
  id: 'bottom_center' | 'top_center' | 'bottom_left' | 'bottom_right' | 'top_left' | 'top_right' | 'center' | 'sides';
  label: string;
  css: string;
} {
  if (/\b(latera(?:l|is)|dos?\s+lados?|cada\s+lado|esquerda\s+e\s+direita)\b/.test(norm)) {
    return { id: 'sides', label: 'nas laterais (esquerda + direita)', css: '' };
  }
  if (/\b(canto\s+superior\s+esquerdo|em\s+cima\s+a?\s*esquerda|topo\s+a?\s*esquerda|superior\s+esquerdo)\b/.test(norm)) {
    return { id: 'top_left', label: 'no canto superior esquerdo', css: 'top:16px;left:16px;' };
  }
  if (/\b(canto\s+superior\s+direito|em\s+cima\s+a?\s*direita|topo\s+a?\s*direita|superior\s+direito)\b/.test(norm)) {
    return { id: 'top_right', label: 'no canto superior direito', css: 'top:16px;right:16px;' };
  }
  if (/\b(canto\s+inferior\s+esquerdo|em\s*baixo\s+a?\s*esquerda|baixo\s+a?\s*esquerda|inferior\s+esquerdo)\b/.test(norm)) {
    return { id: 'bottom_left', label: 'no canto inferior esquerdo', css: 'bottom:16px;left:16px;' };
  }
  if (/\b(canto\s+inferior\s+direito|em\s*baixo\s+a?\s*direita|baixo\s+a?\s*direita|inferior\s+direito)\b/.test(norm)) {
    return { id: 'bottom_right', label: 'no canto inferior direito', css: 'bottom:16px;right:16px;' };
  }
  if (/\b(em\s+cima|para\s+cima|pra\s+cima|no\s+topo|pro\s+topo|para\s+o\s+topo|topo\s+da\s+tela|parte\s+de\s+cima|superior|acima)\b/.test(norm)) {
    return { id: 'top_center', label: 'em cima (topo centralizado)', css: 'top:16px;left:50%;transform:translateX(-50%);' };
  }
  if (/\b(no\s+meio|no\s+centro|centralizad[ao])\b/.test(norm)) {
    return { id: 'center', label: 'no centro da tela', css: 'top:50%;left:50%;transform:translate(-50%,-50%);' };
  }
  if (/\b(na\s+esquerda|a\s+esquerda|lado\s+esquerdo|canto\s+esquerdo)\b/.test(norm) && !/\b(direita|atirar|pular|mover)\b/.test(norm.replace(/na\s+esquerda|a\s+esquerda|lado\s+esquerdo|canto\s+esquerdo/, ''))) {
    return { id: 'bottom_left', label: 'no lado esquerdo', css: 'bottom:16px;left:16px;' };
  }
  if (/\b(na\s+direita|a\s+direita|lado\s+direito|canto\s+direito)\b/.test(norm) && !/\b(esquerda|mover)\b/.test(norm.replace(/na\s+direita|a\s+direita|lado\s+direito|canto\s+direito/, ''))) {
    return { id: 'bottom_right', label: 'no lado direito', css: 'bottom:16px;right:16px;' };
  }
  return { id: 'bottom_center', label: 'embaixo (centralizado)', css: 'bottom:16px;left:50%;transform:translateX(-50%);' };
}

function tryPatchTextAndTypography(
  raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): LivePatchResult | null {
  const isGame = isGamePlan(plan);
  if (isGame && !/\b(texto|letra|letras|titulo|placar|fonte|alinhamento|negrito|italico|sublinhado)\b/.test(norm)) {
    return null;
  }

  // Cor do texto + possível cor de fundo na mesma frase ("texto branco no fundo preto", "cor do texto vermelha")
  const textColorRx = /\b(?:cor\s+d[oa]s?\s+(?:texto|letra|letras|fonte|palavra|palavras|titulo)|(?:texto|letra|letras|titulo)\s+(?:em\s+|de\s+|na\s+cor\s+|cor\s+|para\s+|pra\s+|pro\s+)?(vermelh[ao]|azul|verde|amarel[ao]|rox[ao]|violeta|rosa|laranja|ciano|branc[ao]|pret[ao]|cinza|dourad[ao]|neon)|muda(?:r)?\s+(?:o\s+)?texto\s+(?:para|pra|pro)\s+(vermelh[ao]|azul|verde|amarel[ao]|rox[ao]|violeta|rosa|laranja|ciano|branc[ao]|pret[ao]|cinza|dourad[ao]|neon)|troca(?:r)?\s+(?:a\s+)?cor\s+d[oa]\s+texto|pinta(?:r)?\s+(?:o\s+)?texto|deixa(?:r)?\s+(?:o\s+)?texto\s+(?:em\s+)?(vermelh[ao]|azul|verde|amarel[ao]|rox[ao]|violeta|rosa|laranja|ciano|branc[ao]|pret[ao]|cinza|dourad[ao]|neon))\b/;
  const bgColorMatch = norm.match(/\b(?:fundo|background)\s+(?:em\s+|de\s+|para\s+|pra\s+|pro\s+|cor\s+)?(vermelh[ao]|azul|verde|amarel[ao]|rox[ao]|violeta|rosa|laranja|ciano|branc[ao]|pret[ao]|cinza|dourad[ao]|neon|escuro|claro)\b/);
  const hexInMsg = raw.match(/#[0-9a-fA-F]{6}\b/);

  const wantsTextColor = textColorRx.test(norm) || (/\b(texto|letra|letras|fonte)\b/.test(norm) && Boolean(findRequestedColor(raw, norm)));
  const wantsAlign = /\b(centraliza(?:r|do)?|no\s+centro|no\s+meio|alinha(?:r|do)?\s+(?:a\s+esquerda|a\s+direita|no\s+centro|texto))\b/.test(norm);
  const wantsBold = /\b(negrito|bold|letra\s+grossa|texto\s+grosso)\b/.test(norm);
  const wantsItalic = /\b(italico|inclinado)\b/.test(norm);
  const wantsUnderline = /\b(sublinhado|sublinhar|grifado)\b/.test(norm);
  const wantsUpper = /\b(maiuscula|maiusculas|caps\s*lock|caixa\s+alta)\b/.test(norm);
  const wantsLower = /\b(minuscula|minusculas|caixa\s+baixa)\b/.test(norm);
  const sizePxMatch = raw.match(/\b(\d{2,3})\s*px\b/i);
  const wantsBigger = /\b(texto\s+(?:maior|grande|gigante)|aumenta(?:r)?\s+(?:o\s+)?texto|letra\s+(?:maior|grande|gigante)|aumenta(?:r)?\s+(?:a\s+)?letra)\b/.test(norm);
  const wantsSmaller = /\b(texto\s+(?:menor|pequeno)|diminui(?:r)?\s+(?:o\s+)?texto|letra\s+(?:menor|pequena)|diminui(?:r)?\s+(?:a\s+)?letra)\b/.test(norm);
  const wantsFontFamily = /\b(fonte\s+(?:serif|serifada|mono|monoespacada|arial|helvetica|verdana|georgia|courier|comic|sans))\b/.test(norm);

  if (!(wantsTextColor || (bgColorMatch && !isGame) || wantsAlign || wantsBold || wantsItalic || wantsUnderline || wantsUpper || wantsLower || sizePxMatch || wantsBigger || wantsSmaller || wantsFontFamily)) {
    return null;
  }

  const cssRules: string[] = [];
  const changes: string[] = [];
  let nextTextHex = plan.theme.text;
  let nextBgHex = plan.theme.bg;

  if (wantsTextColor) {
    // Se houver cor de fundo também, evita confundir o texto com a cor do fundo
    const textPartRaw = raw.replace(/\b(?:no\s+)?fundo\s+(?:em\s+|de\s+|para\s+|pra\s+|pro\s+|cor\s+)?[^\s,.!?]+/gi, '');
    const textPartNorm = normalizePt(textPartRaw);
    const col = findRequestedColor(textPartRaw, textPartNorm) || (hexInMsg ? { label: hexInMsg[0], main: hexInMsg[0], light: hexInMsg[0], darkBg: hexInMsg[0], accent: hexInMsg[0] } : null);
    if (col) {
      nextTextHex = col.main;
      cssRules.push(`html, body, p, span, div, h1, h2, h3, h4, li, a, label { color: ${col.main} !important; }`);
      changes.push(`cor do texto → **${col.label}** (${col.main})`);
    }
  }

  if (bgColorMatch && !isGame) {
    const bgWord = bgColorMatch[1];
    const bgMap: Record<string, { label: string; hex: string }> = {
      preto: { label: 'preto', hex: '#09090b' },
      preta: { label: 'preto', hex: '#09090b' },
      escuro: { label: 'escuro', hex: '#0f172a' },
      branco: { label: 'branco', hex: '#ffffff' },
      branca: { label: 'branco', hex: '#ffffff' },
      claro: { label: 'claro', hex: '#f8fafc' },
      vermelho: { label: 'vermelho', hex: '#450a0a' },
      vermelha: { label: 'vermelho', hex: '#450a0a' },
      azul: { label: 'azul', hex: '#0c2461' },
      verde: { label: 'verde', hex: '#052e16' },
      roxo: { label: 'roxo', hex: '#2e1065' },
      roxa: { label: 'roxo', hex: '#2e1065' },
      rosa: { label: 'rosa', hex: '#500724' },
      amarelo: { label: 'amarelo', hex: '#fef08a' },
      amarela: { label: 'amarelo', hex: '#fef08a' },
      laranja: { label: 'laranja', hex: '#431407' },
      cinza: { label: 'cinza', hex: '#e2e8f0' },
      ciano: { label: 'ciano', hex: '#083344' },
      violeta: { label: 'violeta', hex: '#2e1065' },
      dourado: { label: 'dourado', hex: '#422006' },
      dourada: { label: 'dourado', hex: '#422006' },
      neon: { label: 'neon', hex: '#050510' },
    };
    const chosen = bgMap[bgWord] || (CANVAS_COLOR_MAP[bgWord] ? { label: CANVAS_COLOR_MAP[bgWord].label, hex: CANVAS_COLOR_MAP[bgWord].darkBg } : null);
    if (chosen) {
      nextBgHex = chosen.hex;
      cssRules.push(`html, body { background: ${chosen.hex} !important; background-image: none !important; }`);
      changes.push(`cor de fundo → **${chosen.label}** (${chosen.hex})`);
    }
  }

  if (wantsAlign) {
    const align = /\besquerda\b/.test(norm) ? 'left' : /\bdireita\b/.test(norm) ? 'right' : 'center';
    const alignLabel = align === 'left' ? 'à esquerda' : align === 'right' ? 'à direita' : 'centralizado';
    cssRules.push(`body, h1, h2, h3, p, main { text-align: ${align} !important; }`);
    changes.push(`alinhamento → **${alignLabel}**`);
  }
  if (wantsBold) {
    cssRules.push(`body, p, h1, h2, span { font-weight: 700 !important; }`);
    changes.push('**negrito**');
  }
  if (wantsItalic) {
    cssRules.push(`body, p, h1, h2, span { font-style: italic !important; }`);
    changes.push('**itálico**');
  }
  if (wantsUnderline) {
    cssRules.push(`body, p, h1, h2, span { text-decoration: underline !important; }`);
    changes.push('**sublinhado**');
  }
  if (wantsUpper) {
    cssRules.push(`body { text-transform: uppercase !important; }`);
    changes.push('**MAIÚSCULAS**');
  } else if (wantsLower) {
    cssRules.push(`body { text-transform: lowercase !important; }`);
    changes.push('**minúsculas**');
  }
  if (sizePxMatch) {
    const px = Math.max(10, Math.min(160, Number(sizePxMatch[1])));
    cssRules.push(`body { font-size: ${px}px !important; line-height: 1.45 !important; }`);
    changes.push(`tamanho da fonte → **${px}px**`);
  } else if (wantsBigger) {
    cssRules.push(`body { font-size: 1.35rem !important; line-height: 1.5 !important; }`);
    changes.push('texto **maior**');
  } else if (wantsSmaller) {
    cssRules.push(`body { font-size: 0.85rem !important; line-height: 1.4 !important; }`);
    changes.push('texto **menor**');
  }
  if (wantsFontFamily) {
    const ff = /\bmono|courier|monoespac/.test(norm)
      ? "'JetBrains Mono', ui-monospace, monospace"
      : /\bserif|georgia/.test(norm)
        ? "Georgia, 'Times New Roman', serif"
        : /\bcomic/.test(norm)
          ? "'Comic Sans MS', cursive, sans-serif"
          : /\bverdana/.test(norm)
            ? 'Verdana, sans-serif'
            : /\barial|helvetica/.test(norm)
              ? 'Arial, Helvetica, sans-serif'
              : 'system-ui, -apple-system, sans-serif';
    cssRules.push(`html, body, * { font-family: ${ff} !important; }`);
    changes.push(`fonte alterada`);
  }

  if (cssRules.length === 0) return null;

  let nextFiles = applyCssToBoth(files, cssRules.join('\n'));
  if (wantsTextColor) {
    nextFiles = {
      ...nextFiles,
      styleCss: replaceCssVarLocal(nextFiles.styleCss, 'text', nextTextHex),
      singleHtml: replaceCssVarLocal(nextFiles.singleHtml, 'text', nextTextHex),
    };
  }
  if (bgColorMatch && !isGame) {
    nextFiles = {
      ...nextFiles,
      styleCss: replaceCssVarLocal(nextFiles.styleCss, 'bg', nextBgHex),
      singleHtml: replaceCssVarLocal(nextFiles.singleHtml, 'bg', nextBgHex),
    };
  }

  const steps = makeSteps('Estilo do texto atualizado', changes.join('; '), plan, t0);
  return {
    reply: `Pronto! Apliquei em **"${plan.customTitle}"**: ${changes.join(' · ')}.`,
    files: nextFiles,
    plan: {
      ...plan,
      theme: { ...plan.theme, text: nextTextHex, bg: nextBgHex },
      thinkingSteps: steps,
    },
    thinkingSteps: steps,
    quickReplies: ['Centraliza o texto', 'Deixa o texto maior', 'Fundo preto', 'Desfaz'],
  };
}

function tryPatchGameControls(
  raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): LivePatchResult | null {
  const isGame = isGamePlan(plan);
  const isShooter = isShooterPlan(plan, files);
  const isDino = plan.blueprintId === 'dino_chrome' || /\bdino\b/i.test(plan.customTitle);
  const isFlappy = plan.blueprintId === 'flappy_bird' || /\bflappy\b/i.test(plan.customTitle);
  const isPong = plan.blueprintId === 'pong_neon' || /\bpong\b/i.test(plan.customTitle);
  const isBreakout = plan.blueprintId === 'breakout_blocks' || /\bbreakout\b/i.test(plan.customTitle);

  // Remover controles de movimento na tela
  if (
    /\b(tira|remove|apaga|esconde|desativa)\b/.test(norm) &&
    /\b(controle|controles|dpad|joystick|botoes\s+de\s+movimento|setas\s+na\s+tela|controle\s+touch)\b/.test(norm)
  ) {
    const clean = (h: string) => h.replace(/<!-- FORJA_CTRL_START -->[\s\S]*?<!-- FORJA_CTRL_END -->/g, '');
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: clean(files.singleHtml),
      indexHtml: clean(files.indexHtml),
    };
    const steps = makeSteps('Controles na tela removidos', 'Botões direcionais/ação removidos do jogo.', plan, t0);
    return {
      reply: `Removi os botões de controle da tela em **"${plan.customTitle}"**. O teclado continua funcionando normalmente!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // Botão customizado em qualquer posição da tela ("adiciona botão 'X' no canto inferior direito")
  const hasPositionWord = /\b(em\s*baixo|em\s+cima|topo|canto|inferior|superior|esquerda|direita|lateral|laterais|dos?\s+lados?|centro|meio|tela|rodape)\b/.test(norm);
  const wantsControlKeywords =
    /\b(movimentar|movimento|mover|andar|mexer|controlar|controle|controles|dpad|d-pad|joystick|analogico|touch|celular|mobile|setas?|wasd|direcional|direcionais|teclas?)\b/.test(norm) ||
    (/\b(botoes|botao)\b/.test(norm) &&
      (/\b(atirar|disparar|pular|saltar|abaixar|esquerda|direita|cima|baixo|andar|mover|jogar)\b/.test(norm) ||
        (isGame && hasPositionWord)));

  // Reposicionar controles já existentes ("move os botões para o canto superior direito", "coloca os controles nas laterais")
  const wantsRepositionExisting =
    files.singleHtml.includes('FORJA_CTRL_START') &&
    /\b(move|mover|muda|mudar|troca|trocar|joga|coloca|bota|poe|leva)\b/.test(norm) &&
    /\b(botao|botoes|controle|controles|seta|setas)\b/.test(norm) &&
    hasPositionWord;

  if (isGame && (wantsControlKeywords || wantsRepositionExisting)) {
    const pos = parseScreenPosition(norm);
    const wantsDrag = /\b(mouse|dedo|arrast|toque|touch|seguir\s+o\s+mouse|segue\s+o\s+mouse)\b/.test(norm);
    const wants4Dir = /\b(4\s*direc|cima|baixo|dpad|d-pad|todas\s+as\s+direc)\b/.test(norm);

    // Escolhe os botões ideais para cada tipo de jogo
    let leftGroup = '';
    let rightGroup = '';
    if (isShooter) {
      leftGroup = wants4Dir
        ? `<div class="fg-grid"><span class="fg-empty"></span><button class="fg-btn" data-code="ArrowUp" aria-label="Cima">▲</button><span class="fg-empty"></span><button class="fg-btn" data-code="ArrowLeft" aria-label="Esquerda">◀</button><button class="fg-btn" data-code="ArrowDown" aria-label="Baixo">▼</button><button class="fg-btn" data-code="ArrowRight" aria-label="Direita">▶</button></div>`
        : `<div class="fg-row"><button class="fg-btn" data-code="ArrowLeft" aria-label="Esquerda">◀</button><button class="fg-btn" data-code="ArrowRight" aria-label="Direita">▶</button></div>`;
      rightGroup = `<button class="fg-btn fg-act" data-code="Space" aria-label="Atirar">ATIRAR</button>`;
    } else if (isBreakout) {
      leftGroup = `<div class="fg-row"><button class="fg-btn" data-code="ArrowLeft" aria-label="Esquerda">◀</button><button class="fg-btn" data-code="ArrowRight" aria-label="Direita">▶</button></div>`;
      rightGroup = '';
    } else if (isDino) {
      leftGroup = `<button class="fg-btn" data-code="ArrowDown" aria-label="Abaixar">▼</button>`;
      rightGroup = `<button class="fg-btn fg-act" data-code="Space" aria-label="Pular">PULAR</button>`;
    } else if (isFlappy) {
      leftGroup = '';
      rightGroup = `<button class="fg-btn fg-act" data-code="Space" aria-label="Pular">VOAR</button>`;
    } else if (isPong) {
      leftGroup = `<div class="fg-col"><button class="fg-btn" data-code="ArrowUp" aria-label="Cima">▲</button><button class="fg-btn" data-code="ArrowDown" aria-label="Baixo">▼</button></div>`;
      rightGroup = '';
    } else {
      leftGroup = `<div class="fg-grid"><span class="fg-empty"></span><button class="fg-btn" data-code="ArrowUp" aria-label="Cima">▲</button><span class="fg-empty"></span><button class="fg-btn" data-code="ArrowLeft" aria-label="Esquerda">◀</button><button class="fg-btn" data-code="ArrowDown" aria-label="Baixo">▼</button><button class="fg-btn" data-code="ArrowRight" aria-label="Direita">▶</button></div>`;
      rightGroup = '';
    }

    const bodyMarkup =
      pos.id === 'sides'
        ? `${leftGroup ? `<div class="fg-dock" style="bottom:18px;left:18px;">${leftGroup}</div>` : ''}${rightGroup ? `<div class="fg-dock" style="bottom:18px;right:18px;">${rightGroup}</div>` : ''}`
        : `<div class="fg-dock" style="${pos.css}">${leftGroup}${rightGroup}</div>`;

    const dragScript = wantsDrag || isShooter || isBreakout
      ? `\n  var cv=document.querySelector('canvas');if(cv){var drag=false;function mv(ev){var r=cv.getBoundingClientRect();var ratio=(ev.clientX-r.left)/Math.max(1,r.width);if(ratio<0.42){fire('ArrowLeft','keydown');fire('ArrowRight','keyup');}else if(ratio>0.58){fire('ArrowRight','keydown');fire('ArrowLeft','keyup');}else{fire('ArrowLeft','keyup');fire('ArrowRight','keyup');}}cv.addEventListener('pointerdown',function(ev){drag=true;mv(ev);});window.addEventListener('pointermove',function(ev){if(drag)mv(ev);});window.addEventListener('pointerup',function(){if(drag){drag=false;fire('ArrowLeft','keyup');fire('ArrowRight','keyup');}});}`
      : '';

    const snippet = `<!-- FORJA_CTRL_START -->
<style>
.fg-dock{position:fixed;z-index:998;display:flex;align-items:center;gap:14px;touch-action:none;user-select:none;-webkit-user-select:none;}
.fg-row{display:flex;gap:10px;}
.fg-col{display:flex;flex-direction:column;gap:10px;}
.fg-grid{display:grid;grid-template-columns:repeat(3,50px);grid-template-rows:repeat(2,50px);gap:6px;}
.fg-empty{width:50px;height:50px;}
.fg-btn{min-width:54px;height:54px;padding:0 14px;border-radius:14px;border:1px solid rgba(255,255,255,.32);background:rgba(15,23,42,.82);color:#fff;font:700 16px system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 6px 18px rgba(0,0,0,.35);display:inline-flex;align-items:center;justify-content:center;touch-action:none;}
.fg-btn:active,.fg-btn.on{transform:scale(.94);background:${plan.theme.primary || '#3b82f6'};}
.fg-act{min-width:92px;height:58px;font-size:13px;letter-spacing:.04em;background:${plan.theme.primary || '#ef4444'};border-color:rgba(255,255,255,.45);}
</style>
${bodyMarkup}
<script>(function(){
  var keyMap={ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight',ArrowUp:'ArrowUp',ArrowDown:'ArrowDown',Space:' '};
  function fire(code,type){var k=keyMap[code]||code;window.dispatchEvent(new KeyboardEvent(type,{code:code,key:k,bubbles:true}));}
  var timers={};
  document.querySelectorAll('.fg-btn[data-code]').forEach(function(btn){
    var code=btn.getAttribute('data-code');
    function down(e){e.preventDefault();btn.classList.add('on');fire(code,'keydown');clearInterval(timers[code]);if(code==='ArrowLeft'||code==='ArrowRight'){timers[code]=setInterval(function(){fire(code,'keydown');},110);}}
    function up(e){if(e)e.preventDefault();btn.classList.remove('on');clearInterval(timers[code]);fire(code,'keyup');}
    btn.addEventListener('pointerdown',down);
    btn.addEventListener('pointerup',up);
    btn.addEventListener('pointerleave',up);
    btn.addEventListener('pointercancel',up);
  });${dragScript}
})();</script>
<!-- FORJA_CTRL_END -->`;

    const clean = (h: string) => h.replace(/<!-- FORJA_CTRL_START -->[\s\S]*?<!-- FORJA_CTRL_END -->/g, '');
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps(
      'Controles de movimento adicionados',
      `Botões na tela posicionados ${pos.label} com eventos reais de teclado + toque/mouse${isShooter || isBreakout || wantsDrag ? ' e arrasto no canvas' : ''}.`,
      plan,
      t0
    );
    const moveHint = isShooter
      ? '◀ / ▶ e botão **ATIRAR** (além das setas/A/D/Espaço e toque no lado esquerdo/direito do jogo)'
      : isDino
        ? '▼ (abaixar) e **PULAR**'
        : isFlappy
          ? 'botão **VOAR**'
          : isPong
            ? '▲ / ▼'
            : isBreakout
              ? '◀ / ▶ (e toque/arrasto na tela)'
              : 'direcional completo (▲ ◀ ▼ ▶)';

    return {
      reply: `Pronto! Adicionei os controles de movimento ${pos.label} em **"${plan.customTitle}"**: ${moveHint}. Funciona com mouse, toque no celular e teclado!\n\nSe quiser mudar de lugar, é só dizer (ex.: *"coloca os botões nas laterais"*, *"move para o canto inferior direito"* ou *"coloca em cima"*).`,
      files: nextFiles,
      plan: {
        ...plan,
        includedModules: [...plan.includedModules.filter((m) => !m.includes('Controles na tela')), 'Controles na tela'],
        thinkingSteps: steps,
      },
      thinkingSteps: steps,
      quickReplies: ['Coloca os botões nas laterais', 'Move os botões para cima', 'Tiro duplo', 'Desfaz'],
    };
  }

  // Botão customizado em qualquer posição da tela para sites/apps/jogos
  // Ex.: "adiciona um botão 'Voltar' no canto inferior direito" / "coloca botão Entrar embaixo"
  const customBtnMatch = raw.match(
    /(?:adiciona|adicionar|adicione|coloca|colocar|bota|botar|insere|cria)\s+(?:um\s+)?bot[ãa]o\s+(?:de\s+|chamado\s+|com\s+(?:o\s+)?texto\s+|dizendo\s+)?["“']?([^"”',.!?]{1,28}?)["”']?\s+(?:no\s+canto|em\s*baixo|em\s+cima|na\s+esquerda|na\s+direita|a\s+esquerda|a\s+direita|no\s+topo|no\s+meio|no\s+centro|dos?\s+lados?|nas?\s+laterais?|no\s+rodape)/i
  );
  if (customBtnMatch) {
    const label = customBtnMatch[1].trim().replace(/\s+(em|no|na|dos?|das?)$/i, '');
    if (label && !/^(tema|claro|escuro|pausa|pause|movimento|controle|topo)$/i.test(normalizePt(label))) {
      const pos = parseScreenPosition(norm);
      const posCss = pos.id === 'sides' ? 'bottom:16px;right:16px;' : pos.css;
      const btnId = `forjaCustomBtn_${Math.abs(label.split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7))}`;
      const snippet = `<button id="${btnId}" type="button" style="position:fixed;${posCss}z-index:995;background:${plan.theme.primary || '#2563eb'};color:#fff;border:none;border-radius:10px;padding:10px 18px;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.22);">${escapeHtml(label)}</button>`;
      const nextFiles: GeneratedFiles = {
        ...files,
        singleHtml: injectBeforeBodyClose(files.singleHtml, snippet),
        indexHtml: injectBeforeBodyClose(files.indexHtml, snippet),
      };
      const steps = makeSteps('Botão personalizado inserido', `Botão "${label}" posicionado ${pos.label}.`, plan, t0);
      return {
        reply: `Adicionei o botão **"${label}"** ${pos.label} em **"${plan.customTitle}"**!`,
        files: nextFiles,
        plan: { ...plan, thinkingSteps: steps },
        thinkingSteps: steps,
      };
    }
  }

  return null;
}

function extractCustomOnlyText(raw: string): string | null {
  const s = String(raw || '').trim();
  // Ex.: 'deixa só escrito "hello word!"', 'remova todo texto e deixa hello word', 'apaga tudo e escreve X', 'troca todo o texto por X', 'só escreve X'
  const patterns = [
    /^(?:remova|remove|apaga|apague|tira|tire|limpa|limpe|deleta|delete)\s+(?:todo\s+(?:o\s+)?texto|tudo(?:\s+o\s+texto)?)\s+(?:e\s+)?(?:deixa|deixe|coloca|coloque|bota|bote|escreve|escreva|poe|põe|muda\s+para|fica(?:\s+com)?)\s+(?:s[oó]\s+|apenas\s+|somente\s+)?(?:escrito\s+|a\s+frase\s+|o\s+texto\s+)?(.+)$/i,
    /^(?:deixa|deixe|coloca|coloque|bota|bote|muda|mude|poe|põe|fica(?:\s+com)?)\s+(?:s[oó]|apenas|somente)\s+(?:escrito|escrevendo|com\s+o\s+texto|com\s+a\s+frase|o\s+texto|a\s+frase)\s*[:\-]?\s*(.+)$/i,
    /^(?:troca|troque|substitui|substitua|muda|mude|altera|altere)\s+(?:todo\s+(?:o\s+)?texto|tudo(?:\s+que\s+ta\s+escrito)?)\s+(?:por|para|pra)\s+(.+)$/i,
    /^(?:s[oó]|apenas|somente)\s+(?:escreve|escreva|escrito|o\s+texto|a\s+frase)\s*[:\-]?\s*(.+)$/i,
    /^(?:deixa|deixe)\s+(?:s[oó]|apenas|somente)\s+["“'‘`]([^"”'’`]+)["”'’`]/i,
    /^(?:escreve|escreva)\s+(?:s[oó]|apenas|somente)\s+(.+)$/i,
  ];
  for (const rx of patterns) {
    const m = s.match(rx);
    if (m && m[1]) {
      let val = m[1].trim();
      val = val.replace(/^["“'‘`]+|["”'’`]+$/g, '').trim();
      // Remove cauda de cor/alinhamento se vier colada (ex.: 'e cor vermelha')
      val = val.replace(/\s+(?:em\s+(?:vermelho|azul|verde|preto|branco|amarelo|roxo|rosa)|na\s+cor\s+\S+|centralizad[oa])$/i, '').trim();
      val = val.replace(/^["“'‘`]+|["”'’`]+$/g, '').trim();
      if (val && val.length <= 300) return val;
    }
  }
  return null;
}

function tryStripOrPlainPatch(
  raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): LivePatchResult | null {
  const customOnlyText = extractCustomOnlyText(raw);
  const wantsOnlyText =
    Boolean(customOnlyText) ||
    /\b(somente\s+(?:o\s+)?texto|so\s+(?:o\s+)?texto|apenas\s+(?:o\s+)?texto|texto\s+puro|puro\s+texto|sem\s+html|como\s+texto|virar\s+texto|transforma\s+em\s+texto|deixa\s+so\s+texto|deixar\s+so\s+texto|deixar\s+somente\s+(?:o\s+)?texto|tira\s+tudo.{0,12}texto)\b/.test(
      norm
    );
  const wantsBareHtml =
    !customOnlyText &&
    /\b(sem\s+css|sem\s+estilo|sem\s+design|sem\s+nada|html\s+puro|html\s+cru|cru\s+sem|pelado|sem\s+formatacao|sem\s+aparencia|tira\s+o\s+css|tira\s+todo\s+(?:o\s+)?estilo|tira\s+tudo|remove\s+(?:o\s+)?css|remove\s+todo\s+(?:o\s+)?estilo|zero\s+estilo|zero\s+css|sem\s+enfeite\s+nenhum|so\s+html|apenas\s+html|somente\s+html)\b/.test(
      norm
    );

  // Caso 1: Somente texto puro (ou substituir TODO o texto por um texto exato pedido) — aplica cor/alinhamento se pedido junto!
  if (wantsOnlyText) {
    const plain = customOnlyText || extractPlainTextFromHtml(files.singleHtml);
    const esc = escapeHtml(plain);
    const textPartRaw = raw.replace(/\b(?:no\s+)?fundo\s+(?:em\s+|de\s+|para\s+|pra\s+|pro\s+|cor\s+)?[^\s,.!?]+/gi, '');
    const requestedTextCol = findRequestedColor(textPartRaw, normalizePt(textPartRaw));
    const prevColorMatch = !requestedTextCol
      ? files.singleHtml.match(/body\s*\{[^}]*\bcolor\s*:\s*(#[0-9a-fA-F]{3,8})/i)
      : null;
    const prevBgMatch = !norm.match(/\bfundo\b/)
      ? files.singleHtml.match(/body\s*\{[^}]*\bbackground(?:-color)?\s*:\s*(#[0-9a-fA-F]{3,8})/i)
      : null;
    const bgMatch = norm.match(/\b(?:fundo|background)\s+(?:em\s+|de\s+|para\s+|pra\s+|pro\s+|cor\s+)?(vermelh[ao]|azul|verde|amarel[ao]|rox[ao]|violeta|rosa|laranja|ciano|branc[ao]|pret[ao]|cinza|dourad[ao]|neon|escuro|claro)\b/);
    const bgCol = bgMatch ? CANVAS_COLOR_MAP[bgMatch[1]] : null;
    const bgHex = bgCol
      ? (/\bbranc/.test(bgMatch![1]) ? '#ffffff' : /\bpret/.test(bgMatch![1]) ? '#09090b' : bgCol.darkBg)
      : /\bescuro\b/.test(bgMatch?.[1] || '')
        ? '#0f172a'
        : prevBgMatch?.[1] || '#ffffff';
    const textHex = requestedTextCol
      ? requestedTextCol.main
      : bgMatch && /\b(pret|escuro)/.test(bgMatch[1])
        ? '#f8fafc'
        : prevColorMatch?.[1] || '#000000';

    const extraCssLines: string[] = [];
    if (requestedTextCol || bgMatch || prevColorMatch || prevBgMatch) {
      extraCssLines.push(`body { color: ${textHex} !important; background: ${bgHex} !important; }`);
    }
    if (/\b(centraliz|no\s+centro|no\s+meio)\b/.test(norm)) {
      extraCssLines.push('body { text-align: center !important; }');
    }
    if (/\b(negrito|bold)\b/.test(norm)) {
      extraCssLines.push('body { font-weight: 700 !important; }');
    }
    const styleBlock = extraCssLines.length ? `  <style>\n${extraCssLines.join('\n')}\n  </style>\n` : '';

    const singleHtml = `<!doctype html>\n<html lang="pt-BR">\n<head>\n  <meta charset="UTF-8" />\n  <title>${escapeHtml(customOnlyText || plan.customTitle)}</title>\n${styleBlock}</head>\n<body>\n${esc
      .split('\n')
      .map((l) => l)
      .join('<br />\n')}\n</body>\n</html>`;
    const indexHtml = singleHtml;
    const colorSummary = requestedTextCol
      ? ` com texto em **${requestedTextCol.label}**${bgMatch ? ` e fundo **${bgMatch[1]}**` : ''}`
      : bgMatch
        ? ` com fundo **${bgMatch[1]}**`
        : '';
    const steps = makeSteps(
      customOnlyText ? 'Texto substituído para texto único' : 'Conversão para somente texto',
      customOnlyText
        ? `Conteúdo substituído para manter apenas "${customOnlyText}".`
        : `Removidos CSS, fontes, scripts, botões, ícones, bordas e sombras — restaram ${plain.split('\n').length} linha(s) de texto${requestedTextCol ? ` em ${requestedTextCol.label}` : ''}.`,
      plan,
      t0
    );
    return {
      reply: customOnlyText
        ? `Pronto! Removi o restante e deixei escrito somente **"${customOnlyText}"**${colorSummary}.\n\nSe quiser mudar a cor, centralizar ou voltar atrás, é só pedir (ex.: *"cor do texto preto"* ou *"desfaz"*).`
        : `Pronto! Deixei **"${plan.customTitle}"** com **somente o texto** (${plain.split('\n').length} linha(s))${colorSummary} — sem botões, sem ícones, sem bordas e sem scripts.\n\nSe quiser mudar a cor ou voltar atrás, é só pedir (ex.: *"muda a cor do texto para azul"* ou *"desfaz"*).`,
      files: { singleHtml, indexHtml, styleCss: extraCssLines.join('\n'), scriptJs: '' },
      plan: {
        ...plan,
        includedModules: ['Somente texto puro'],
        theme: { id: 'plain', name: 'Texto Puro', isDark: false, primary: textHex, accent: textHex, bg: bgHex, surface: bgHex, text: textHex },
        thinkingSteps: steps,
      },
      thinkingSteps: steps,
      quickReplies: ['Muda a cor do texto para vermelho', 'Centraliza o texto', 'Fundo preto', 'Desfaz'],
    };
  }

  // Caso 2: HTML puro sem CSS, sem fonte, sem nada
  if (wantsBareHtml) {
    const bareBody = stripAllToHtmlBodyOnly(files.singleHtml);
    const bareHtml = `<!doctype html>\n<html lang="pt-BR">\n<head>\n  <meta charset="UTF-8" />\n  <title>${escapeHtml(plan.customTitle)}</title>\n</head>\n<body>\n${bareBody}\n</body>\n</html>`;
    const steps = makeSteps(
      'Remoção completa de estilo (HTML puro)',
      'Removidas todas as tags <style>, fontes externas, classes, cores, sombras, bordas, scripts e SVGs.',
      plan,
      t0
    );
    return {
      reply: `Deixei **"${plan.customTitle}"** em **HTML puro**, sem CSS, sem fonte personalizada, sem cores, sem sombras e sem scripts — exatamente no padrão cru do navegador.\n\nSe quiser voltar atrás, diga **"desfaz"**; se quiser só o texto sem tags, diga **"somente texto"**.`,
      files: { singleHtml: bareHtml, indexHtml: bareHtml, styleCss: '', scriptJs: '' },
      plan: {
        ...plan,
        includedModules: ['HTML puro (sem estilo)'],
        theme: { id: 'bare', name: 'HTML Puro', isDark: false, primary: '#000000', accent: '#000000', bg: '#ffffff', surface: '#ffffff', text: '#000000' },
        thinkingSteps: steps,
      },
      thinkingSteps: steps,
      quickReplies: ['Somente texto', 'Muda a cor do texto para vermelho', 'Desfaz'],
    };
  }

  // Caso 3: Remoções combináveis ("sem fonte", "sem cor", "sem sombra", "sem borda", "sem animação", "sem botão", "sem svg/imagem", "sem js")
  const noFont = /\b(sem\s+fonte|tira\s+(?:a\s+)?fonte|remove\s+(?:a\s+)?fonte|fonte\s+padrao|sem\s+tipografia)\b/.test(norm);
  const noColor = /\b(sem\s+cor(?:es)?|tira\s+(?:as\s+)?cor(?:es)?|remove\s+(?:as\s+)?cor(?:es)?|preto\s+e\s+branco|sem\s+fundo|fundo\s+branco\s+puro)\b/.test(norm);
  const noShadow = /\b(sem\s+sombra|tira\s+(?:a\s+|as\s+)?sombras?|sem\s+elevacao)\b/.test(norm);
  const noBorder = /\b(sem\s+borda|tira\s+(?:a\s+|as\s+)?bordas?|sem\s+contorno|sem\s+caixa)\b/.test(norm);
  const noAnim = /\b(sem\s+animacao|tira\s+(?:a\s+|as\s+)?animac|sem\s+movimento|sem\s+efeitos?)\b/.test(norm);
  const isControlRemoval = /\b(controle|controles|dpad|joystick|movimento|setas?)\b/.test(norm);
  const noButton = !isControlRemoval && /\b(sem\s+botao|sem\s+botoes|tira\s+(?:os?\s+)?bot[aoõ]es?|remove\s+(?:os?\s+)?bot[aoõ]es?)\b/.test(norm);
  const noMedia = /\b(sem\s+(?:imagem|imagens|icone|icones|svg|grafico|desenho)|tira\s+(?:as?\s+)?(?:imagem|imagens|icones|svg))\b/.test(norm);
  const noJs = /\b(sem\s+(?:js|javascript|script|interacao)|tira\s+(?:o\s+)?(?:js|javascript|script))\b/.test(norm);

  if (!(noFont || noColor || noShadow || noBorder || noAnim || noButton || noMedia || noJs)) {
    return null;
  }

  let nextFiles: GeneratedFiles = { ...files };
  const applied: string[] = [];
  const cssOverrides: string[] = [];

  if (noFont) {
    nextFiles = stripFontsFromHtmlAndCss(nextFiles);
    cssOverrides.push('*, html, body { font-family: initial !important; }');
    applied.push('sem fonte personalizada (fonte padrão do navegador)');
  }
  if (noColor) {
    cssOverrides.push('*, body, .hero, .card, .panel, header, section, button, .btn { background: #ffffff !important; background-image: none !important; color: #000000 !important; }');
    applied.push('sem cores/gradientes (preto no branco)');
  }
  if (noShadow) {
    cssOverrides.push('* { box-shadow: none !important; text-shadow: none !important; }');
    applied.push('sem sombras');
  }
  if (noBorder) {
    cssOverrides.push('* { border: none !important; border-radius: 0 !important; outline: none !important; }');
    applied.push('sem bordas/caixas');
  }
  if (noAnim) {
    cssOverrides.push('* { animation: none !important; transition: none !important; transform: none !important; }');
    applied.push('sem animações/efeitos');
  }
  if (noButton) {
    const stripBtns = (h: string) => h.replace(/<button[\s\S]*?<\/button>/gi, '');
    nextFiles = { ...nextFiles, singleHtml: stripBtns(nextFiles.singleHtml), indexHtml: stripBtns(nextFiles.indexHtml) };
    applied.push('botões removidos');
  }
  if (noMedia) {
    const stripMedia = (h: string) => h.replace(/<svg[\s\S]*?<\/svg>/gi, '').replace(/<img[^>]*>/gi, '');
    nextFiles = { ...nextFiles, singleHtml: stripMedia(nextFiles.singleHtml), indexHtml: stripMedia(nextFiles.indexHtml) };
    applied.push('ícones/SVGs/imagens removidos');
  }
  if (noJs) {
    const stripJs = (h: string) => h.replace(/<script[\s\S]*?<\/script>/gi, '');
    nextFiles = { ...nextFiles, singleHtml: stripJs(nextFiles.singleHtml), indexHtml: stripJs(nextFiles.indexHtml), scriptJs: '' };
    applied.push('JavaScript removido');
  }

  if (cssOverrides.length > 0) {
    nextFiles = applyCssToBoth(nextFiles, cssOverrides.join('\n'));
  }

  const steps = makeSteps('Limpeza seletiva aplicada', `Alterações aplicadas: ${applied.join('; ')}.`, plan, t0);
  return {
    reply: `Apliquei em **"${plan.customTitle}"**: **${applied.join(', ')}**.\n\nSe quiser tirar mais alguma coisa (ex.: *"sem css"*, *"somente texto"*) ou desfazer, é só pedir!`,
    files: nextFiles,
    plan: { ...plan, thinkingSteps: steps },
    thinkingSteps: steps,
    quickReplies: ['Somente texto', 'HTML puro sem nada', 'Desfaz'],
  };
}

export function trySmartLivePatch(
  raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): LivePatchResult | null {
  // 0) Remoção radical / seletiva ("somente texto", "somente texto vermelho", "sem fonte", "sem css", etc.)
  const stripResult = tryStripOrPlainPatch(raw, norm, files, plan, t0);
  if (stripResult) return stripResult;

  // 0a) Compilador REAL de sistemas ("sistema de moedas/loja/login/ranking/conquistas/comentários/sorteio/senha")
  //     e regras interativas Evento → Ação ("quando eu clicar no botão muda a cor, toca som e solta confete")
  const compiledBehavior = tryCompileCustomBehaviorOrSystem(raw, norm, files, plan, t0);
  if (compiledBehavior) return compiledBehavior;

  // 0b) Controles de movimento na tela + posicionamento de botões em qualquer lugar da tela!
  const controlResult = tryPatchGameControls(raw, norm, files, plan, t0);
  if (controlResult) return controlResult;

  // 0b-3D) Patch REAL ao vivo para jogos 3D (Three.js / window.__FORJA3D__)
  const threePatch = tryPatch3DGame(raw, norm, files, plan, t0);
  if (threePatch) return threePatch;

  // 0b-2D-cam) Câmera em 1ª pessoa / 3ª pessoa / visão de cima / normal em QUALQUER jogo 2D (ex.: Dino Chrome!)
  const cam2DPatch = tryPatch2DCamera(raw, norm, files, plan, t0);
  if (cam2DPatch) return cam2DPatch;

  // 0b-2D-neon) Tema Noite com Neon em jogos 2D (antes do patcher genérico de cor!)
  const neon2DPatch = tryPatch2DNeonTheme(raw, norm, files, plan, t0);
  if (neon2DPatch) return neon2DPatch;

  // 0b) Cor do texto, fundo, alinhamento e tipografia (funciona em sites e até em páginas de texto puro!)
  const textPatch = tryPatchTextAndTypography(raw, norm, files, plan, t0);
  if (textPatch) return textPatch;

  // 0b) Patch REAL de cores para jogos canvas ("faz cor vermelha", "deixa o tiro vermelho", "fundo azul", etc.)
  const colorPatch = tryPatchGameColors(raw, norm, files, plan, t0);
  if (colorPatch) return colorPatch;

  // 0c) Patch REAL de mecânicas para jogo de tiro / Space Invaders ("tiro duplo", "mais tiros", "boss", "mais inimigos", etc.)
  const shooterPatch = tryPatchSpaceInvaders(raw, norm, files, plan, t0);
  if (shooterPatch) return shooterPatch;

  const isGame = isGamePlan(plan);
  const isDino = plan.blueprintId === 'dino_chrome' || /\bdino\b/i.test(plan.customTitle);

  // 1) FINAL DE CHEGADA / LINHA DE CHEGADA / META DE VITÓRIA (em jogos!)
  if (
    isGame &&
    /\b(final\s+de\s+chegada|linha\s+de\s+chegada|chegada|meta\s+(de\s+)?(vitoria|pontos?|metros?)?|bandeira\s+de\s+chegada|objetivo\s+final|trofeu|ganhar\s+ao\s+chegar|tela\s+de\s+vitoria|condicao\s+de\s+vitoria|vencer\s+em|ponto\s+final|chegar\s+no\s+fim|final\s+para\s+o\s+jogo|final\s+no\s+jogo)\b/.test(
      norm
    )
  ) {
    const goalScore = extractNumber(raw, isDino ? 300 : 100, 10, 50000);
    const customMsgMatch = raw.match(/(?:mensagem|texto|dizendo)\s*[:\-]\s*(.+)$/i);
    const victoryTitle = customMsgMatch ? customMsgMatch[1].trim() : '🏆 Você cruzou a chegada!';

    const nextFiles = isDino
      ? patchDinoFinishLine(files, goalScore, victoryTitle)
      : patchUniversalGoalHud(files, goalScore, victoryTitle);

    const detail = isDino
      ? `Injetada faixa quadriculada "CHEGADA" no canvas do Dino + barra de progresso (meta: ${goalScore} pts) + confetes + fanfarra Web Audio + opção "Continuar no modo infinito".`
      : `Injetada barra de progresso até ${goalScore} pts + modal de vitória + fanfarra Web Audio.`;
    const steps = makeSteps('Linha de chegada adicionada', detail, plan, t0);

    return {
      reply: `Pronto! Adicionei um **final de chegada completo** em "${plan.customTitle}":\n- **Meta**: **${goalScore} pontos** (com barra de progresso ao vivo)\n- **Visual**: ${isDino ? 'arco/faixa quadriculada **CHEGADA** desenhada direto na pista quando você se aproxima' : 'barra de progresso no topo da tela'}\n- **Vitória**: confetes, fanfarra sonora, tempo total, botão **"Jogar novamente"** e **"Continuar no modo infinito"**!\n\nQuer mudar a distância (ex.: *"coloca chegada em 600"*), trocar a mensagem de vitória ou adicionar chuva/vidas/moedas?`,
      files: nextFiles,
      plan: {
        ...plan,
        includedModules: [...plan.includedModules.filter((m) => !m.includes('Chegada')), `Chegada (${goalScore} pts)`],
        thinkingSteps: steps,
      },
      thinkingSteps: steps,
      quickReplies: [`Chegada em ${goalScore * 2}`, 'Coloca 3 vidas', 'Coloca chuva no jogo'],
    };
  }

  // 2) VELOCIDADE / DIFICULDADE NO JOGO DINO / JOGOS
  if (isDino && /\b(mais\s+rapido|acelera|velocidade\s+2x|modo\s+dificil|mais\s+dificil|dificil|mais\s+devagar|lento|camera\s+lenta|modo\s+facil|mais\s+facil|facil)\b/.test(norm)) {
    const harder = /\b(rapido|acelera|2x|dificil)\b/.test(norm);
    const baseSpeed = harder ? '9.2' : '4.4';
    const maxSpeed = harder ? '19.0' : '9.5';
    const grav = harder ? '0.78' : '0.58';
    const nextFiles = applyJsToBoth(files, (js) =>
      js
        .replace(/speed\s*=\s*[\d.]+;/g, `speed = ${baseSpeed};`)
        .replace(/Math\.min\([\d.]+,\s*[\d.]+\s*\+/g, `Math.min(${maxSpeed}, ${baseSpeed} +`)
        .replace(/dino\.vy\s*\+=\s*[\d.]+;/, `dino.vy += ${grav};`)
    );
    const steps = makeSteps('Ajuste de física/velocidade', `Velocidade base → ${baseSpeed}, máxima → ${maxSpeed}, gravidade → ${grav}.`, plan, t0);
    return {
      reply: harder
        ? `Deixei **"${plan.customTitle}"** bem mais rápido e desafiador (velocidade inicial ${baseSpeed}, máxima ${maxSpeed})!`
        : `Deixei **"${plan.customTitle}"** mais calmo e fácil de jogar (velocidade inicial ${baseSpeed}, máxima ${maxSpeed}).`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: harder ? ['Deixa mais fácil', 'Coloca 3 vidas'] : ['Deixa mais difícil', 'Coloca final de chegada'],
    };
  }

  // 3) VIDAS / ESCUDO NO JOGO DINO
  if (isDino && /\b(vidas?|escudo|invencivel|imortal)\b/.test(norm)) {
    const lives = /\b(invencivel|imortal|ilimitad\w*|infinit\w*)\b/.test(norm) ? 99 : extractNumber(raw, 3, 1, 99);
    const isShield = lives === 99;
    const nextFiles = applyJsToBoth(files, (js) => {
      if (js.includes('FORJA_LIVES')) {
        return js.replace(/let FORJA_LIVES = \d+;/, `let FORJA_LIVES = ${lives};`).replace(/let FORJA_MAX_LIVES = \d+;/, `let FORJA_MAX_LIVES = ${lives};`);
      }
      let out = js.replace(
        /let lastMilestone = 0;/,
        `let lastMilestone = 0;\n  let FORJA_MAX_LIVES = ${lives};\n  let FORJA_LIVES = ${lives};\n  let forjaInvulnUntil = 0;\n  let forjaLivesEl = document.getElementById('forjaLivesBadge');\n  if (!forjaLivesEl) { forjaLivesEl = document.createElement('span'); forjaLivesEl.id = 'forjaLivesBadge'; forjaLivesEl.style.cssText = 'font-weight:700;font-size:13px;padding:3px 10px;border-radius:999px;background:rgba(244,63,94,.14);color:#e11d48;margin-left:8px;'; (curScoreEl.parentElement || document.body).appendChild(forjaLivesEl); }\n  function updateLivesUi(){ if(forjaLivesEl) forjaLivesEl.textContent = FORJA_MAX_LIVES>=99 ? '🛡 Invencível' : ('❤ '.repeat(Math.max(0, FORJA_LIVES)).trim() || '0'); }\n  updateLivesUi();`
      );
      out = out.replace(/lastMilestone = 0;/, `lastMilestone = 0;\n    FORJA_LIVES = FORJA_MAX_LIVES;\n    forjaInvulnUntil = 0;\n    updateLivesUi();`);
      out = out.replace(
        /if \(hit\(dino, o\)\) \{ draw\(\); endGame\(\); return; \}/,
        `if (hit(dino, o)) { if (Date.now() < forjaInvulnUntil) continue; if (FORJA_MAX_LIVES >= 99) { forjaInvulnUntil = Date.now() + 800; beep(700, 0.06, 'sine', 0.05); continue; } FORJA_LIVES--; updateLivesUi(); beep(240, 0.14, 'square', 0.07); obstacles.splice(i, 1); if (FORJA_LIVES <= 0) { draw(); endGame(); return; } forjaInvulnUntil = Date.now() + 1100; continue; }`
      );
      return out;
    });
    const steps = makeSteps('Sistema de vidas injetado', isShield ? 'Modo invencível/escudo ativado.' : `${lives} vidas com invulnerabilidade curta pós-colisão.`, plan, t0);
    return {
      reply: isShield
        ? `Ativei o **modo invencível / escudo** em "${plan.customTitle}"! Você atravessa obstáculos sem perder.`
        : `Adicionei **${lives} vidas** com indicador ❤ no placar e 1,1s de proteção depois de cada batida!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: ['Coloca final de chegada', 'Coloca estrelas no céu'],
    };
  }

  // 4) BOTÃO DE PAUSA
  if (isGame && /\b(pausa|pausar|pause)\b/.test(norm)) {
    const clean = (h: string) => h.replace(/<!-- FORJA_PAUSE_START -->[\s\S]*?<!-- FORJA_PAUSE_END -->/g, '');
    const snippet = `<!-- FORJA_PAUSE_START -->
<button id="forjaPauseBtn" type="button" style="position:fixed;top:14px;right:14px;z-index:999;border:1px solid rgba(100,116,139,.3);border-radius:999px;padding:7px 14px;background:rgba(15,23,42,.85);color:#fff;font:700 12px system-ui,sans-serif;cursor:pointer;">⏸ Pausar (P)</button>
<div id="forjaPauseLayer" style="display:none;position:fixed;inset:0;z-index:997;background:rgba(15,23,42,.55);backdrop-filter:blur(4px);align-items:center;justify-content:center;color:#fff;font:700 28px system-ui,sans-serif;">PAUSADO — clique em Retomar</div>
<script>(function(){
  var paused=false,btn=document.getElementById('forjaPauseBtn'),lay=document.getElementById('forjaPauseLayer');
  var origRaf=window.requestAnimationFrame.bind(window), queue=[];
  window.requestAnimationFrame=function(cb){ if(paused){queue.push(cb);return 0;} return origRaf(cb); };
  function toggle(){ paused=!paused; lay.style.display=paused?'flex':'none'; btn.textContent=paused?'▶ Retomar (P)':'⏸ Pausar (P)'; if(!paused){var q=queue.slice();queue=[];q.forEach(origRaf);} }
  btn.onclick=toggle;
  addEventListener('keydown',function(e){ if(e.code==='KeyP'||e.code==='Escape'){toggle();} });
})();</script>
<!-- FORJA_PAUSE_END -->`;
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps('Sistema de pausa injetado', 'Botão + atalho P/Esc pausando o loop requestAnimationFrame.', plan, t0);
    return {
      reply: `Adicionei o botão **⏸ Pausar** no canto superior direito (também funciona apertando **P** ou **Esc**)!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // 5) EFEITOS ATMOSFÉRICOS (CHUVA / NEVE / ESTRELAS / CORAÇÕES / CONFETE)
  if (/\b(chuva|chover|neve|nevar|estrelas?|ceu\s+estrelado|coracao|coracoes\s+(voando|flutuando|caindo|subindo)|confete|particulas)\b/.test(norm)) {
    const fx: 'rain' | 'snow' | 'stars' | 'hearts' | 'confetti' = /\b(chuva|chover)\b/.test(norm)
      ? 'rain'
      : /\b(neve|nevar)\b/.test(norm)
      ? 'snow'
      : /\b(estrelas?|estrelado)\b/.test(norm)
      ? 'stars'
      : /\b(confete)\b/.test(norm)
      ? 'confetti'
      : 'hearts';
    const fxName = { rain: 'chuva', snow: 'neve', stars: 'estrelas cintilantes', hearts: 'corações flutuando', confetti: 'confete colorido' }[fx];
    const nextFiles = patchWeatherOverlay(files, fx);
    const steps = makeSteps('Efeito visual animado', `Overlay canvas de ${fxName} injetado.`, plan, t0);
    return {
      reply: `Ativei o efeito animado de **${fxName}** por toda a tela em "${plan.customTitle}"!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // 6) ADICIONAR UM MOTIVO / ITEM / FRASE PERSONALIZADA ("adiciona o motivo: você me faz rir")
  const addItemMatch = raw.match(/(?:adiciona|coloca|bota|poe|insere)\s+(?:o\s+motivo|um\s+motivo|a\s+frase|uma\s+frase|o\s+item|um\s+item|uma\s+lembranca)\s*[:\-]?\s*(.+)$/i);
  if (addItemMatch && addItemMatch[1].trim().length >= 2) {
    const txt = addItemMatch[1].trim().replace(/^["“]|["”]$/g, '');
    const cardHtml = `<div style="max-width:860px;margin:12px auto;padding:16px 20px;border-radius:14px;border:1px solid rgba(100,116,139,.25);background:var(--surface,#fff);color:var(--text,#0f172a);font-family:system-ui,sans-serif;font-weight:500;">${escapeHtml(txt)}</div>`;
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(files.singleHtml, cardHtml),
      indexHtml: injectBeforeBodyClose(files.indexHtml, cardHtml),
    };
    const steps = makeSteps('Conteúdo personalizado inserido', `Adicionado bloco com "${txt}".`, plan, t0);
    return {
      reply: `Adicionei **"${txt}"** direto na página "${plan.customTitle}"! Quer adicionar mais alguma frase, seção ou foto?`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // 7) ATUALIZAR DATA DO CONTADOR ("muda a data para 12/06/2023")
  const dateMatch = raw.match(/(?:muda|troca|altera|coloca|define)\s+(?:a\s+)?data\s+(?:para|pra|pro)?\s*(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/i);
  if (dateMatch) {
    const d = dateMatch[1].padStart(2, '0');
    const m = dateMatch[2].padStart(2, '0');
    const y = dateMatch[3].length === 2 ? `20${dateMatch[3]}` : dateMatch[3];
    const iso = `${y}-${m}-${d}T00:00:00`;
    const br = `${d}/${m}/${y}`;
    const patch = (s: string) =>
      s
        .replace(/value="\d{4}-\d{2}-\d{2}"/g, `value="${y}-${m}-${d}"`)
        .replace(/"\d{4}-\d{2}-\d{2}T00:00:00"/g, `"${iso}"`)
        .replace(/(<span[^>]*id="dateBadge"[^>]*>)[^<]*(<\/span>)/i, `$1${br}$2`);
    const nextFiles: GeneratedFiles = {
      singleHtml: patch(files.singleHtml),
      indexHtml: patch(files.indexHtml),
      styleCss: files.styleCss,
      scriptJs: patch(files.scriptJs),
    };
    const steps = makeSteps('Data atualizada', `Contador sincronizado para ${br}.`, plan, t0);
    return {
      reply: `Atualizei a data especial de "${plan.customTitle}" para **${br}** — o contador já está recalculando automaticamente!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // 8) ADICIONAR SEÇÕES INTERATIVAS EM SITES ("adiciona carta de amor", "coloca linha do tempo", "adiciona galeria de fotos")
  if (/\b(adiciona|adicionar|coloca|colocar|bota|botar|poe|insere|cria)\b/.test(norm)) {
    const wantSection: string | null = /\b(carta|cartinha|declaracao)\b/.test(norm)
      ? 'carta'
      : /\b(linha\s+do\s+tempo|timeline)\b/.test(norm)
      ? 'linha_tempo'
      : /\b(galeria|fotos?|album)\b/.test(norm)
      ? 'fotos'
      : /\b(contador\s+de\s+dias|dias\s+juntos|contagem\s+regressiva)\b/.test(norm)
      ? 'contador'
      : /\b(motivos|razoes)\b/.test(norm)
      ? 'motivos'
      : /\b(quiz)\b/.test(norm)
      ? 'quiz'
      : null;

    if (wantSection) {
      const built = buildSectionSnippet(wantSection, plan.customTitle);
      if (built) {
        if (files.singleHtml.includes(`id="${built.id}"`)) {
          return {
            reply: `A seção **${built.label}** já existe em "${plan.customTitle}"! Você pode pedir para trocar os textos ou adicionar itens dentro dela.`,
            files,
            plan,
            thinkingSteps: makeSteps('Verificação', `Seção ${built.id} já presente no documento.`, plan, t0),
          };
        }
        const nextFiles: GeneratedFiles = {
          ...files,
          singleHtml: injectBeforeBodyClose(files.singleHtml, built.html),
          indexHtml: injectBeforeBodyClose(files.indexHtml, built.html),
        };
        const steps = makeSteps('Nova seção injetada', `Adicionada seção interativa "${built.label}".`, plan, t0);
        return {
          reply: `Adicionei a seção **${built.label}** em "${plan.customTitle}" — já está funcional na prévia ao lado!`,
          files: nextFiles,
          plan: {
            ...plan,
            includedModules: [...plan.includedModules, built.label],
            thinkingSteps: steps,
          },
          thinkingSteps: steps,
        };
      }
    }
  }

  // 9) ESTILO ROMÂNTICO / FONTE CURSIVA / GLASSMORPHISM
  if (/\b(fonte\s+cursiva|letra\s+cursiva|mais\s+romantico|estilo\s+romantico|efeito\s+vidro|glass|glassmorphism)\b/.test(norm)) {
    const isGlass = /\b(vidro|glass|glassmorphism)\b/.test(norm);
    const extraCss = isGlass
      ? `.panel, .card, .hero, .mini-card { backdrop-filter: blur(14px) !important; background: rgba(255,255,255,0.16) !important; border: 1px solid rgba(255,255,255,0.28) !important; }`
      : `h1, h2 { font-family: Georgia, 'Times New Roman', serif !important; font-style: italic !important; letter-spacing: 0.01em !important; }`;
    const nextFiles = applyCssToBoth(files, extraCss);
    const steps = makeSteps('Estilo refinado', isGlass ? 'Aplicado efeito glassmorphism translúcido.' : 'Aplicada tipografia editorial/romântica itálica.', plan, t0);
    return {
      reply: isGlass
        ? `Apliquei o efeito de **vidro translúcido (glassmorphism)** nos cartões de "${plan.customTitle}"!`
        : `Apliquei uma **fonte editorial romântica** nos títulos de "${plan.customTitle}"!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // 10) REMOVER SEÇÃO ("tira/remove a seção de fotos", "remove os corações")
  const rmMatch = norm.match(/\b(?:remove|tira|apaga|exclui)\s+(?:o\s+|a\s+|os\s+|as\s+)?(?:secao\s+de\s+|efeito\s+de\s+)?(fotos?|galeria|carta|linha\s+do\s+tempo|timeline|contador|motivos|quiz|coracoes|chuva|neve|estrelas?|confete)\b/);
  if (rmMatch) {
    const target = rmMatch[1];
    let rx: RegExp | null = null;
    if (/corac|chuva|neve|estrel|confete/.test(target)) {
      rx = /<!-- FORJA_FX_START -->[\s\S]*?<!-- FORJA_FX_END -->|<div id="floatingLayer"[^>]*><\/div>/g;
    } else if (/foto|galeria/.test(target)) {
      rx = /<section[^>]*(?:id="forjaSecFotos"|id="sec-fotos")[\s\S]*?<\/section>/gi;
    } else if (/carta/.test(target)) {
      rx = /<section[^>]*(?:id="forjaSecCarta"|id="sec-carta")[\s\S]*?<\/section>/gi;
    } else if (/linha|timeline/.test(target)) {
      rx = /<section[^>]*(?:id="forjaSecTimeline"|id="sec-timeline")[\s\S]*?<\/section>/gi;
    } else if (/contador/.test(target)) {
      rx = /<section[^>]*(?:id="forjaSecContador"|id="sec-contador")[\s\S]*?<\/section>/gi;
    } else if (/motivos/.test(target)) {
      rx = /<section[^>]*(?:id="forjaSecMotivos"|id="sec-motivos")[\s\S]*?<\/section>/gi;
    } else if (/quiz/.test(target)) {
      rx = /<section[^>]*(?:id="forjaSecQuiz"|id="sec-quiz")[\s\S]*?<\/section>/gi;
    }
    if (rx) {
      const hasSingle = rx.test(files.singleHtml);
      rx.lastIndex = 0;
      const hasIndex = rx.test(files.indexHtml);
      rx.lastIndex = 0;
      if (hasSingle || hasIndex) {
        const nextFiles: GeneratedFiles = {
          ...files,
          singleHtml: files.singleHtml.replace(rx, ''),
          indexHtml: files.indexHtml.replace(rx, ''),
        };
        const steps = makeSteps('Seção/efeito removido', `Removido "${target}" do código ativo.`, plan, t0);
        return {
          reply: `Removi **${target}** de "${plan.customTitle}". Se mudou de ideia, é só dizer **"desfaz"**!`,
          files: nextFiles,
          plan: { ...plan, thinkingSteps: steps },
          thinkingSteps: steps,
        };
      }
    }
  }

  // 11) SISTEMAS UNIVERSAIS DE JOGO (Game Over, Menu Inicial, Explosões/Shake, Recorde, Super Bomba, Timer)
  const gameSys = patchGameSystem(files.singleHtml, raw, plan.filename || 'index.html');
  if (gameSys.changed) {
    const nextSingle = gameSys.code;
    const scriptMatch = nextSingle.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/i);
    const nextJs = scriptMatch ? scriptMatch[1].trim() : files.scriptJs;
    const steps = makeSteps('Sistema de jogo adicionado', gameSys.changes.join(' '), plan, t0);
    return {
      reply: `Pronto! Atualizei **"${plan.customTitle}"**:\n- ${gameSys.changes.join('\n- ')}\n\nJá está ativo na prévia ao lado!`,
      files: {
        ...files,
        singleHtml: nextSingle,
        indexHtml: plan.mode === 'single' ? nextSingle : files.indexHtml,
        scriptJs: nextJs,
      },
      plan: {
        ...plan,
        includedModules: [...plan.includedModules, ...gameSys.changes.map((c) => c.replace(/\*\*/g, '').slice(0, 42))],
        thinkingSteps: steps,
      },
      thinkingSteps: steps,
      quickReplies: ['Coloca menu inicial', 'Adiciona explosões e screen shake', 'Adiciona super bomba', 'Desfaz'],
    };
  }

  // 12) FALLBACK UNIVERSAL DE JOGO: boss, tiro duplo, velocidade, vidas, clima/neon em QUALQUER jogo 2D
  //     Garante que comandos sugeridos no catálogo/atalhos NUNCA recusem ou fiquem sem fazer nada!
  const universalGamePatch = tryPatchUniversalGameFallback(raw, norm, files, plan, t0);
  if (universalGamePatch) return universalGamePatch;

  return null;
}

function tryPatch2DCamera(
  _raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): LivePatchResult | null {
  if (!isGamePlan(plan) || is3DPlan(plan, files)) return null;
  const wantsFirst = /\b(primeira\s+pessoa|1a?\s*pessoa|fps|cockpit|visao\s+interna)\b/.test(norm);
  const wantsTop = /\b(visao\s+de\s+cima|de\s+cima|top\s*down|aerea)\b/.test(norm);
  const wantsThird = /\b(terceira\s+pessoa|3a?\s*pessoa|visao\s+atras|camera\s+atras|chase)\b/.test(norm);
  const wantsReset = /\b(camera\s+normal|modo\s+2d|tira(?:r)?\s+(?:a\s+)?(?:camera|primeira\s+pessoa|perspectiva|3d)|sem\s+perspectiva|volta(?:r)?\s+(?:a\s+)?camera)\b/.test(norm);
  const wantsCamGeneric = /\b(perspectiva\s*3d|efeito\s*3d|modo\s*3d|camera\s*3d)\b/.test(norm);

  if (!(wantsFirst || wantsTop || wantsThird || wantsReset || wantsCamGeneric)) return null;

  const mode: 'first' | 'third' | 'top' | 'normal' = wantsReset
    ? 'normal'
    : wantsTop
      ? 'top'
      : wantsThird
        ? 'third'
        : 'first';

  const modeLabel = {
    first: '1ª Pessoa (FPS / Cockpit)',
    third: '3ª Pessoa (Inclinada)',
    top: 'Visão de Cima (Aérea)',
    normal: '2D Clássico',
  }[mode];

  const clean = (h: string) => h.replace(/<!-- FORJA_CAM_START -->[\s\S]*?<!-- FORJA_CAM_END -->/g, '');

  const snippet =
    mode === 'normal'
      ? ''
      : `<!-- FORJA_CAM_START -->
<div id="forjaCamHud" style="position:fixed;top:14px;left:14px;z-index:998;display:flex;flex-wrap:wrap;gap:4px;padding:4px;border-radius:999px;background:rgba(15,23,42,.82);border:1px solid rgba(56,189,248,.4);backdrop-filter:blur(8px);font:600 11px system-ui,sans-serif;">
  <button type="button" data-fcam="normal" style="border:0;border-radius:999px;padding:5px 9px;cursor:pointer;color:#e2e8f0;background:transparent;">2D</button>
  <button type="button" data-fcam="first" style="border:0;border-radius:999px;padding:5px 9px;cursor:pointer;color:#e2e8f0;background:transparent;">1ª Pessoa</button>
  <button type="button" data-fcam="third" style="border:0;border-radius:999px;padding:5px 9px;cursor:pointer;color:#e2e8f0;background:transparent;">3ª Pessoa</button>
  <button type="button" data-fcam="top" style="border:0;border-radius:999px;padding:5px 9px;cursor:pointer;color:#e2e8f0;background:transparent;">Topo</button>
</div>
<div id="forjaCamVisor" style="display:none;pointer-events:none;position:fixed;inset:0;z-index:990;box-shadow:inset 0 0 110px rgba(2,6,23,.72);border:2px solid rgba(56,189,248,.22);">
  <div style="position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border:2px solid rgba(56,189,248,.85);border-radius:999px;box-shadow:0 0 12px rgba(56,189,248,.65);"></div>
  <div style="position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;background:#38bdf8;border-radius:999px;"></div>
  <div style="position:absolute;bottom:14px;left:50%;transform:translateX(-50%);padding:3px 10px;border-radius:999px;background:rgba(15,23,42,.7);color:#7dd3fc;font:700 10px ui-monospace,monospace;letter-spacing:.12em;">MODO CÂMERA 1ª PESSOA</div>
</div>
<script>(function(){
  var target=document.querySelector('canvas')||document.querySelector('main')||document.body.firstElementChild;
  if(!target)return;
  var cur=${JSON.stringify(mode)},tx=0,ty=0,bob=0;
  var visor=document.getElementById('forjaCamVisor');
  var wrap=target.parentElement||document.body;
  wrap.style.perspective='720px';
  wrap.style.overflow='visible';
  target.style.transition='transform .28s ease, box-shadow .28s ease';
  target.style.transformOrigin='center 72%';
  function render(){
    if(cur==='first'){
      target.style.transform='perspective(620px) rotateX('+(22+ty)+'deg) rotateY('+tx+'deg) translateY('+bob+'px) scale(1.14)';
      target.style.boxShadow='0 24px 60px rgba(56,189,248,.28)';
      visor.style.display='block';
    }else if(cur==='third'){
      target.style.transform='perspective(820px) rotateX('+(14+ty*0.6)+'deg) rotateY('+(tx*0.6)+'deg) scale(1.04)';
      target.style.boxShadow='0 18px 42px rgba(0,0,0,.38)';
      visor.style.display='none';
    }else if(cur==='top'){
      target.style.transform='perspective(900px) rotateX(38deg) scale(0.95)';
      target.style.boxShadow='0 28px 48px rgba(0,0,0,.45)';
      visor.style.display='none';
    }else{
      target.style.transform='none';
      target.style.boxShadow='';
      visor.style.display='none';
    }
    document.querySelectorAll('#forjaCamHud [data-fcam]').forEach(function(b){
      var act=b.dataset.fcam===cur;
      b.style.background=act?'#2563eb':'transparent';
      b.style.color=act?'#ffffff':'#cbd5e1';
    });
  }
  document.querySelectorAll('#forjaCamHud [data-fcam]').forEach(function(b){
    b.onclick=function(){cur=b.dataset.fcam;render();};
  });
  addEventListener('mousemove',function(e){
    if(cur!=='first'&&cur!=='third')return;
    tx=((e.clientX/innerWidth)-0.5)*7;
    ty=((e.clientY/innerHeight)-0.5)*-5;
    render();
  });
  addEventListener('keydown',function(e){
    if(cur!=='first')return;
    if(e.code==='Space'||e.code==='ArrowUp'){bob=-8;render();setTimeout(function(){bob=0;render();},180);}
  });
  render();
})();</script>
<!-- FORJA_CAM_END -->`;

  const nextFiles: GeneratedFiles = {
    ...files,
    singleHtml: snippet ? injectBeforeBodyClose(clean(files.singleHtml), snippet) : clean(files.singleHtml),
    indexHtml: snippet ? injectBeforeBodyClose(clean(files.indexHtml), snippet) : clean(files.indexHtml),
  };

  const steps = makeSteps(
    `Câmera 2D → ${modeLabel}`,
    'Aplicada perspectiva CSS 3D interativa com paralaxe do mouse, head-bob ao pular, mira cockpit e barra de alternância ao vivo.',
    plan,
    t0
  );

  return {
    reply:
      mode === 'normal'
        ? `Voltei **"${plan.customTitle}"** para a câmera **2D Clássica** normal!`
        : `Ativei a **câmera ${modeLabel}** em **"${plan.customTitle}"**! O jogo inclina em perspectiva 3D com reação ao mouse${mode === 'first' ? ', mira cockpit e movimento ao pular' : ''} — e você pode alternar entre **2D / 1ª Pessoa / 3ª Pessoa / Topo** nos botões no canto superior esquerdo.\n\nSe quiser também um jogo **3D real em WebGL/Three.js**, é só clicar em **"Faz jogo 3D runner"**!`,
    files: nextFiles,
    plan: {
      ...plan,
      includedModules: [...plan.includedModules.filter((m) => !m.startsWith('Câmera ')), `Câmera ${modeLabel}`],
      thinkingSteps: steps,
    },
    thinkingSteps: steps,
    quickReplies: ['Voltar câmera normal', 'Deixa de noite com neon', 'Adiciona botão de pausa', 'Faz jogo 3D runner'],
  };
}

function tryPatch2DNeonTheme(
  _raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): LivePatchResult | null {
  if (!isGamePlan(plan) || is3DPlan(plan, files)) return null;
  if (!/\b(neon|noite\s+com\s+neon|cyberpunk|modo\s+noite|de\s+noite)\b/.test(norm)) return null;
  const css = `
html,body{background:#090218!important;color:#f8fafc!important;}
canvas{filter:hue-rotate(15deg) saturate(1.4) contrast(1.12);border:2px solid #00f5d4!important;box-shadow:0 0 28px rgba(0,245,212,.45),0 0 60px rgba(168,85,247,.28)!important;border-radius:14px!important;}
button{border-color:#00f5d4!important;}`;
  const styled = applyCssToBoth(files, css);
  const flipNight = (s: string) => s.replace(/let\s+nightMode\s*=\s*['"](?:auto|day)['"];/g, "let nightMode = 'night';");
  const nextFiles: GeneratedFiles = {
    ...styled,
    singleHtml: flipNight(styled.singleHtml),
    scriptJs: flipNight(styled.scriptJs),
  };
  const steps = makeSteps('Tema Noite Neon aplicado', 'Filtro cyberpunk, fundo escuro e borda neon vibrante aplicados ao jogo.', plan, t0);
  return {
    reply: `Deixei **"${plan.customTitle}"** no clima **Noite com Neon** (fundo escuro + brilho ciano/roxo)!`,
    files: nextFiles,
    plan: { ...plan, thinkingSteps: steps },
    thinkingSteps: steps,
    quickReplies: ['Câmera em primeira pessoa', 'Coloca chuva', 'Adiciona botão de pausa', 'Desfaz'],
  };
}

function tryPatchUniversalGameFallback(
  raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  t0: number
): LivePatchResult | null {
  if (!isGamePlan(plan)) return null;

  // B) Velocidade / dificuldade universal em qualquer jogo 2D
  if (/\b(mais\s+rapido|acelera|velocidade|modo\s+dificil|mais\s+dificil|mais\s+devagar|lento|modo\s+facil|mais\s+facil)\b/.test(norm)) {
    const harder = /\b(rapido|acelera|2x|dificil)\b/.test(norm);
    const speedVal = harder ? 1.55 : 0.72;
    const clean = (h: string) => h.replace(/<!-- FORJA_SPEED_START -->[\s\S]*?<!-- FORJA_SPEED_END -->/g, '');
    const snippet = `<!-- FORJA_SPEED_START -->
<div style="position:fixed;bottom:14px;right:14px;z-index:996;display:flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;background:rgba(15,23,42,.85);border:1px solid rgba(56,189,248,.35);color:#f8fafc;font:700 11px system-ui,sans-serif;">
  <span>⚡ Velocidade</span>
  <input id="fjSpdRng" type="range" min="0.5" max="2.4" step="0.1" value="${speedVal}" style="width:70px;accent-color:#38bdf8;" />
  <span id="fjSpdLbl">${speedVal.toFixed(1)}x</span>
</div>
<script>(function(){var mult=${speedVal},r=document.getElementById('fjSpdRng'),l=document.getElementById('fjSpdLbl');var oSi=window.setInterval.bind(window);window.setInterval=function(fn,ms){return oSi(fn,Math.max(12,Math.round((ms||16)/mult)));};r.oninput=function(){mult=Number(r.value)||1;l.textContent=mult.toFixed(1)+'x';};})();</script>
<!-- FORJA_SPEED_END -->`;
    const patchSpeed = (js: string) =>
      harder
        ? js.replace(/(speed\s*=\s*)([\d.]+)/gi, (_, a, n) => `${a}${(Math.min(20, Number(n) * 1.35)).toFixed(2)}`)
        : js.replace(/(speed\s*=\s*)([\d.]+)/gi, (_, a, n) => `${a}${(Math.max(1, Number(n) * 0.72)).toFixed(2)}`);
    const nextFiles: GeneratedFiles = {
      ...files,
      scriptJs: patchSpeed(files.scriptJs),
      singleHtml: injectBeforeBodyClose(clean(patchSpeed(files.singleHtml)), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps('Velocidade ajustada', `Controle ao vivo de velocidade (${speedVal.toFixed(1)}x) injetado.`, plan, t0);
    return {
      reply: harder
        ? `Deixei **"${plan.customTitle}"** **mais rápido (${speedVal.toFixed(1)}x)** e adicionei um controle deslizante no canto inferior direito para você regular em tempo real!`
        : `Deixei **"${plan.customTitle}"** **mais calmo (${speedVal.toFixed(1)}x)** e adicionei um controle deslizante no canto inferior direito para você ajustar!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: [harder ? 'Deixa mais fácil' : 'Deixa mais difícil', 'Coloca 3 vidas', 'Adiciona botão de pausa'],
    };
  }

  // C) Vidas / escudo universal em qualquer jogo 2D
  if (/\b(vidas?|escudo|invencivel|imortal)\b/.test(norm)) {
    const lives = /\b(invencivel|imortal|ilimitad\w*|infinit\w*)\b/.test(norm) ? 99 : extractNumber(raw, 3, 1, 99);
    const clean = (h: string) => h.replace(/<!-- FORJA_LIVES_START -->[\s\S]*?<!-- FORJA_LIVES_END -->/g, '');
    const snippet = `<!-- FORJA_LIVES_START -->
<div id="forjaLivesHud" style="position:fixed;top:54px;right:14px;z-index:996;padding:6px 12px;border-radius:999px;background:rgba(15,23,42,.85);border:1px solid rgba(244,63,94,.45);color:#fda4af;font:700 12px system-ui,sans-serif;">${lives >= 99 ? '🛡 Escudo Infinito' : '❤ '.repeat(Math.min(10, lives)).trim() + ` (${lives})`}</div>
<!-- FORJA_LIVES_END -->`;
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps('HUD de vidas ativado', lives >= 99 ? 'Escudo infinito ativado.' : `${lives} vidas exibidas no HUD.`, plan, t0);
    return {
      reply: lives >= 99
        ? `Ativei o indicador de **🛡 Escudo Infinito** em **"${plan.customTitle}"**!`
        : `Adicionei o painel de **${lives} vidas (❤)** em **"${plan.customTitle}"**!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: ['Coloca final de chegada', 'Adiciona botão de pausa', 'Câmera em primeira pessoa'],
    };
  }

  // D) Boss / Chefão universal (para jogos que não são shooter!)
  if (/\b(boss|chefe|chefao)\b/.test(norm)) {
    const clean = (h: string) => h.replace(/<!-- FORJA_BOSS_START -->[\s\S]*?<!-- FORJA_BOSS_END -->/g, '');
    const snippet = `<!-- FORJA_BOSS_START -->
<div id="forjaBossOverlay" style="position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:995;width:min(320px,82vw);padding:8px 12px;border-radius:14px;background:rgba(24,4,16,.9);border:1px solid #f43f5e;box-shadow:0 0 24px rgba(244,63,94,.4);color:#fff;font:700 12px system-ui,sans-serif;text-align:center;">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
    <span>👾 CHEFÃO FINAL</span>
    <span id="fjBossHpTxt">100/100</span>
  </div>
  <div style="height:8px;border-radius:999px;background:#3f1d2e;overflow:hidden;">
    <div id="fjBossHpBar" style="height:100%;width:100%;background:linear-gradient(90deg,#f43f5e,#f59e0b);transition:width .2s;"></div>
  </div>
  <button id="fjBossHit" type="button" style="margin-top:6px;padding:4px 10px;border:0;border-radius:8px;background:#f43f5e;color:#fff;font:700 11px system-ui,sans-serif;cursor:pointer;">Atacar Chefe (F)</button>
</div>
<script>(function(){var hp=100,bar=document.getElementById('fjBossHpBar'),txt=document.getElementById('fjBossHpTxt'),btn=document.getElementById('fjBossHit');function hit(){if(hp<=0){hp=100;btn.textContent='Atacar Chefe (F)';}else{hp=Math.max(0,hp-10);if(hp===0)btn.textContent='🏆 Derrotado! Reviver';}bar.style.width=hp+'%';txt.textContent=hp+'/100';}btn.onclick=hit;addEventListener('keydown',function(e){if(e.code==='KeyF')hit();});})();</script>
<!-- FORJA_BOSS_END -->`;
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps('Chefão (Boss) adicionado', 'Barra de vida do chefão + botão de ataque/tecla F injetados.', plan, t0);
    return {
      reply: `Adicionei o **👾 Chefão Final (Boss)** com barra de vida em **"${plan.customTitle}"**! Clique em **Atacar Chefe** ou aperte **F** para causar dano.`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: ['Tiro duplo', 'Adiciona botão de pausa', 'Deixa de noite com neon'],
    };
  }

  // E) Tiro duplo / Disparo de energia universal (para jogos 2D que não são shooter!)
  if (/\b(tiro\s+duplo|tiro\s+triplo|disparo|atirar|laser|canhao)\b/.test(norm)) {
    const isTriple = /triplo/.test(norm);
    const clean = (h: string) => h.replace(/<!-- FORJA_SHOT_START -->[\s\S]*?<!-- FORJA_SHOT_END -->/g, '');
    const snippet = `<!-- FORJA_SHOT_START -->
<button id="forjaShotBtn" type="button" style="position:fixed;bottom:14px;left:14px;z-index:996;border:1px solid #38bdf8;border-radius:999px;padding:8px 14px;background:rgba(15,23,42,.88);color:#7dd3fc;font:700 12px system-ui,sans-serif;cursor:pointer;box-shadow:0 0 18px rgba(56,189,248,.35);">🔥 ${isTriple ? 'Tiro Triplo' : 'Tiro Duplo'} (F)</button>
<script>(function(){
  var n=${isTriple ? 3 : 2};
  function fire(){
    for(var i=0;i<n;i++){
      var b=document.createElement('div');
      var oy=(i-(n-1)/2)*18;
      b.style.cssText='position:fixed;left:22%;top:calc(52% + '+oy+'px);width:26px;height:6px;border-radius:999px;background:#38bdf8;box-shadow:0 0 14px #38bdf8;z-index:994;pointer-events:none;transition:transform .48s linear,opacity .48s linear;';
      document.body.appendChild(b);
      requestAnimationFrame(function(el){return function(){el.style.transform='translateX(75vw)';el.style.opacity='0.15';setTimeout(function(){el.remove();},500);};}(b));
    }
  }
  document.getElementById('forjaShotBtn').onclick=fire;
  addEventListener('keydown',function(e){if(e.code==='KeyF')fire();});
})();</script>
<!-- FORJA_SHOT_END -->`;
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps(`Disparo ${isTriple ? 'triplo' : 'duplo'} adicionado`, 'Botão e tecla F disparam projéteis de energia sobre o jogo.', plan, t0);
    return {
      reply: `Adicionei o **🔥 ${isTriple ? 'Tiro Triplo' : 'Tiro Duplo'}** em **"${plan.customTitle}"**! Aperte **F** ou clique no botão no canto inferior esquerdo para disparar.`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: ['Coloca chefe (boss)', 'Câmera em primeira pessoa', 'Adiciona botão de pausa'],
    };
  }

  // F) Super Bomba universal (onda de choque + tremor de tela + tecla B em qualquer jogo 2D!)
  if (/\b(super\s*bomba|bomba|nova|especial|ult|ultimate)\b/.test(norm)) {
    const clean = (h: string) => h.replace(/<!-- FORJA_BOMB_START -->[\s\S]*?<!-- FORJA_BOMB_END -->/g, '');
    const snippet = `<!-- FORJA_BOMB_START -->
<button id="forjaBombBtn" type="button" style="position:fixed;bottom:56px;right:14px;z-index:996;border:1px solid #f59e0b;border-radius:999px;padding:8px 14px;background:rgba(120,53,15,.92);color:#fef3c7;font:700 12px system-ui,sans-serif;cursor:pointer;box-shadow:0 0 18px rgba(245,158,11,.45);">💣 Super Bomba (B)</button>
<div id="forjaBombFlash" style="pointer-events:none;position:fixed;inset:0;z-index:993;background:radial-gradient(circle,rgba(255,251,235,.95),rgba(245,158,11,.65),transparent 70%);opacity:0;transform:scale(.2);transition:opacity .45s ease,transform .45s ease;"></div>
<script>(function(){
  var btn=document.getElementById('forjaBombBtn'),fl=document.getElementById('forjaBombFlash'),cd=0;
  function boom(){
    if(Date.now()<cd)return;
    cd=Date.now()+2200;
    fl.style.opacity='1';fl.style.transform='scale(2.4)';
    document.body.style.transition='transform .06s';
    document.body.style.transform='translate(6px,-4px)';
    setTimeout(function(){document.body.style.transform='translate(-6px,4px)';},60);
    setTimeout(function(){document.body.style.transform='translate(4px,2px)';},120);
    setTimeout(function(){document.body.style.transform='';},190);
    setTimeout(function(){fl.style.opacity='0';fl.style.transform='scale(.2)';},260);
    btn.textContent='⏳ Recarregando...';
    setTimeout(function(){btn.textContent='💣 Super Bomba (B)';},2200);
  }
  btn.onclick=boom;
  addEventListener('keydown',function(e){if(e.code==='KeyB')boom();});
})();</script>
<!-- FORJA_BOMB_END -->`;
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(clean(files.singleHtml), snippet),
      indexHtml: injectBeforeBodyClose(clean(files.indexHtml), snippet),
    };
    const steps = makeSteps('Super Bomba adicionada', 'Botão e tecla B ativam onda de choque radial com flash e tremor de tela.', plan, t0);
    return {
      reply: `Adicionei a **💣 Super Bomba (B)** em **"${plan.customTitle}"**! Aperte **B** ou clique no botão no canto inferior direito para disparar a onda de choque.`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
      quickReplies: ['Coloca chefe (boss)', 'Tiro duplo', 'Câmera em primeira pessoa', 'Desfaz'],
    };
  }

  return null;
}
