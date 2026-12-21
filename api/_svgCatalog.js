// Forja — Fábrica Combinatória HD de Sprites SVG (Pixel-Art Nítido + Multi-Tom Arcade + Auto-Contorno + Gradiente)
// Pure ES Module — gera mais de 100 milhões de combinações únicas em código puro (SVG + Base64) sem inflar o .db.
import { EXTRA_ARCHETYPES, EXTRA_MATRICES } from './_svgExtraMatrices.js';
import { buildArcadeColorMap, EXTRA_ARCADE_ARCHETYPES, HD_ARCADE_MATRICES } from './_svgHdArcade.js';

export const SVG_PALETTES = [
  { id: 'metalslug', name: 'Metal Slug (Cáqui)', primary: '#d6c38d', secondary: '#4d6b3c', accent: '#ef4444', dark: '#292524', skin: '#f1c27d', metal: '#94a3b8' },
  { id: 'rebel', name: 'Exército Rebelde (Verde)', primary: '#3f6212', secondary: '#1f2937', accent: '#f59e0b', dark: '#111827', skin: '#e0ac69', metal: '#64748b' },
  { id: 'swat', name: 'SWAT (Azul Escuro)', primary: '#1e3a8a', secondary: '#0f172a', accent: '#38bdf8', dark: '#020617', skin: '#f1c27d', metal: '#cbd5e1' },
  { id: 'crimson', name: 'Elite Vermelha', primary: '#b91c1c', secondary: '#450a0a', accent: '#fde047', dark: '#1c0505', skin: '#e0ac69', metal: '#94a3b8' },
  { id: 'cyber', name: 'Cyberpunk Neon', primary: '#06b6d4', secondary: '#7c3aed', accent: '#f43f5e', dark: '#09090b', skin: '#f8d5b8', metal: '#22d3ee' },
  { id: 'gold', name: 'Dourado Lendário', primary: '#eab308', secondary: '#78350f', accent: '#fef08a', dark: '#1c1917', skin: '#f1c27d', metal: '#fde047' },
  { id: 'arctic', name: 'Ártico (Neve)', primary: '#e2e8f0', secondary: '#475569', accent: '#0ea5e9', dark: '#0f172a', skin: '#f8d5b8', metal: '#cbd5e1' },
  { id: 'desert', name: 'Deserto (Areia)', primary: '#d97706', secondary: '#92400e', accent: '#facc15', dark: '#292524', skin: '#c68642', metal: '#a8a29e' },
  { id: 'toxic', name: 'Tóxico (Mutante)', primary: '#65a30d', secondary: '#365314', accent: '#a3e635', dark: '#052e16', skin: '#84cc16', metal: '#475569' },
  { id: 'shadow', name: 'Sombra (Ninja)', primary: '#27272a', secondary: '#09090b', accent: '#ef4444', dark: '#000000', skin: '#f1c27d', metal: '#71717a' },
  { id: 'plasma', name: 'Plasma Roxo', primary: '#9333ea', secondary: '#3b0764', accent: '#f0abfc', dark: '#0f051d', skin: '#f8d5b8', metal: '#c084fc' },
  { id: 'emerald', name: 'Esmeralda', primary: '#059669', secondary: '#064e3b', accent: '#6ee7b7', dark: '#022c22', skin: '#e0ac69', metal: '#94a3b8' },
  { id: 'sunset', name: 'Pôr do Sol', primary: '#ea580c', secondary: '#7c2d12', accent: '#fde047', dark: '#271207', skin: '#f1c27d', metal: '#fb923c' },
  { id: 'retro', name: 'GameBoy Retrô', primary: '#8bac0f', secondary: '#306230', accent: '#9bbc0f', dark: '#0f380f', skin: '#9bbc0f', metal: '#306230' },
  { id: 'rose', name: 'Bubblegum Rosa', primary: '#ec4899', secondary: '#831843', accent: '#f9a8d4', dark: '#1f0614', skin: '#f8d5b8', metal: '#f472b6' },
  { id: 'pirate', name: 'Corsário', primary: '#7f1d1d', secondary: '#1f2937', accent: '#facc15', dark: '#0c0a09', skin: '#d1a377', metal: '#d6d3d1' },
  { id: 'steampunk', name: 'Steampunk Bronze', primary: '#b45309', secondary: '#451a03', accent: '#38bdf8', dark: '#1c1917', skin: '#f1c27d', metal: '#d97706' },
  { id: 'lava', name: 'Lava Vulcânica', primary: '#dc2626', secondary: '#7c2d12', accent: '#fb923c', dark: '#170505', skin: '#451a03', metal: '#57534e' },
  { id: 'ocean', name: 'Mar Profundo', primary: '#0284c7', secondary: '#0c4a6e', accent: '#7dd3fc', dark: '#041c2c', skin: '#f1c27d', metal: '#bae6fd' },
  { id: 'zombie', name: 'Apocalipse Zumbi', primary: '#4d7c0f', secondary: '#3f3f46', accent: '#dc2626', dark: '#142009', skin: '#86a35e', metal: '#64748b' },
  { id: 'candy', name: 'Arcade Doce', primary: '#f43f5e', secondary: '#8b5cf6', accent: '#fde047', dark: '#1e1b4b', skin: '#ffe0bd', metal: '#f8fafc' },
  { id: 'iron', name: 'Aço Industrial', primary: '#64748b', secondary: '#334155', accent: '#f97316', dark: '#0f172a', skin: '#e0ac69', metal: '#e2e8f0' },
  { id: 'royal', name: 'Real (Reino)', primary: '#4f46e5', secondary: '#1e1b4b', accent: '#facc15', dark: '#0c0a24', skin: '#f1c27d', metal: '#e5e7eb' },
  { id: 'mono', name: 'Preto & Branco HQ', primary: '#f8fafc', secondary: '#475569', accent: '#0f172a', dark: '#020617', skin: '#e2e8f0', metal: '#94a3b8' },
  { id: 'sakura', name: 'Sakura (Japão)', primary: '#f472b6', secondary: '#9d174d', accent: '#fef08a', dark: '#2e0719', skin: '#ffe0bd', metal: '#fce7f3' },
  { id: 'frost', name: 'Cristal de Gelo', primary: '#38bdf8', secondary: '#075985', accent: '#e0f2fe', dark: '#082f49', skin: '#f0f9ff', metal: '#bae6fd' },
  { id: 'copper', name: 'Cobre Antigo', primary: '#c2410c', secondary: '#431407', accent: '#34d399', dark: '#1c0a04', skin: '#e0ac69', metal: '#fdba74' },
  { id: 'matrix', name: 'Matrix (Hacker)', primary: '#22c55e', secondary: '#052e16', accent: '#86efac', dark: '#000000', skin: '#4ade80', metal: '#16a34a' },
  { id: 'galaxy', name: 'Galáxia Cósmica', primary: '#6366f1', secondary: '#312e81', accent: '#e879f9', dark: '#09071a', skin: '#e0e7ff', metal: '#a5b4fc' },
  { id: 'amber', name: 'Âmbar Solar', primary: '#f59e0b', secondary: '#78350f', accent: '#fef3c7', dark: '#271406', skin: '#f1c27d', metal: '#fcd34d' },
  { id: 'mint', name: 'Menta Fresca', primary: '#14b8a6', secondary: '#115e59', accent: '#f9a8d4', dark: '#042f2e', skin: '#ffe0bd', metal: '#99f6e4' },
  { id: 'obsidian', name: 'Obsidiana', primary: '#334155', secondary: '#0f172a', accent: '#ef4444', dark: '#020617', skin: '#cbd5e1', metal: '#64748b' },
];

export const SVG_WEAPONS = [
  { id: 'none', name: 'Nenhum' },
  { id: 'rifle', name: 'Metralhadora (HMG)' },
  { id: 'shotgun', name: 'Escopeta' },
  { id: 'rocket', name: 'Lança-Foguetes' },
  { id: 'laser', name: 'Rifle Laser' },
  { id: 'sword', name: 'Espada / Katana' },
  { id: 'shield', name: 'Escudo' },
  { id: 'grenade', name: 'Granada' },
  { id: 'pizza', name: 'Pizza' },
  { id: 'hammer', name: 'Martelo' },
  { id: 'wand', name: 'Cajado Mágico' },
  { id: 'axe', name: 'Machado' },
  { id: 'spear', name: 'Lança' },
  { id: 'flamethrower', name: 'Lança-Chamas' },
  { id: 'bow', name: 'Arco' },
  { id: 'flag', name: 'Bandeira' },
  { id: 'sniper', name: 'Sniper Pesada' },
  { id: 'minigun', name: 'Minigun Giratória' },
  { id: 'guitar_w', name: 'Guitarra Elétrica' },
  { id: 'crown_w', name: 'Coroa Dourada' },
];

export const SVG_POSES = [
  { id: 'idle', name: 'Parado', tx: 0, ty: 0, rot: 0, bob: 0 },
  { id: 'run1', name: 'Correndo 1', tx: 1, ty: -1, rot: -4, bob: -1 },
  { id: 'run2', name: 'Correndo 2', tx: -1, ty: 0, rot: 4, bob: 1 },
  { id: 'jump', name: 'Pulando', tx: 0, ty: -4, rot: -6, bob: 0 },
  { id: 'shoot', name: 'Atirando', tx: -2, ty: 0, rot: 0, bob: 0 },
  { id: 'crouch', name: 'Agachado', tx: 0, ty: 3, rot: 0, bob: 0 },
  { id: 'charge', name: 'Investida', tx: 2, ty: -1, rot: 8, bob: 0 },
  { id: 'hurt', name: 'Atingido', tx: -2, ty: -1, rot: -10, bob: 0 },
  { id: 'victory', name: 'Vitória', tx: 0, ty: -3, rot: 0, bob: 0 },
  { id: 'patrol', name: 'Patrulha', tx: 1, ty: 0, rot: 2, bob: 0 },
  { id: 'aim_up', name: 'Mirando Cima', tx: 0, ty: -1, rot: -8, bob: 0 },
  { id: 'fall', name: 'Caindo', tx: 0, ty: 2, rot: 12, bob: 0 },
  { id: 'heroic', name: 'Pose Heroica', tx: 0, ty: -2, rot: 5, bob: -1 },
  { id: 'boss_slam', name: 'Ataque Boss', tx: 1, ty: 2, rot: -12, bob: 0 },
];

export const SVG_BADGES = [
  { id: 'transparent', name: 'Transparente' },
  { id: 'circle_dark', name: 'Círculo Escuro' },
  { id: 'hex_neon', name: 'Hexágono Neon' },
  { id: 'card_grid', name: 'Card Grade' },
  { id: 'burst', name: 'Explosão Retrô' },
  { id: 'shield_bg', name: 'Brasão' },
  { id: 'sunset_bg', name: 'Horizonte' },
  { id: 'radar', name: 'Radar Militar' },
  { id: 'starfield', name: 'Espaço Estrelado' },
  { id: 'desert_bg', name: 'Deserto' },
  { id: 'cyber_grid', name: 'Grade Synthwave' },
  { id: 'gold_medal', name: 'Medalha Dourada' },
];

export const SVG_FX = [
  { id: 'none', name: 'Sem efeito' },
  { id: 'muzzle', name: 'Clarão de Tiro' },
  { id: 'glow', name: 'Brilho' },
  { id: 'sparkle', name: 'Estrelas' },
  { id: 'smoke', name: 'Fumaça' },
  { id: 'shadow', name: 'Sombra' },
  { id: 'outline', name: 'Contorno Branco' },
  { id: 'aura', name: 'Aura Energia' },
  { id: 'lightning_fx', name: 'Raios' },
  { id: 'fire_ring', name: 'Anel de Fogo' },
];

// Converte matriz ASCII em <rect> otimizados (run-length)
function pixelMatrixToRects(rows, colorMap, ox = 0, oy = 0, px = 4) {
  const out = [];
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const fill = colorMap[ch];
      if (fill) {
        let run = 1;
        while (x + run < row.length && row[x + run] === ch) run++;
        out.push(`<rect x="${ox + x * px}" y="${oy + y * px}" width="${run * px}" height="${px}" fill="${fill}"/>`);
        x += run;
      } else {
        x++;
      }
    }
  }
  return out.join('');
}

// 40+ Arquétipos detalhados (Pixel-Art estilo Metal Slug + Arcade + Objetos + Comida + Animais + Cenário)
const MATRICES = {
  commando: [
    '....RRRRRR......',
    '...PPPPPPPP.....',
    '..PPSSSSSSPP....',
    '..PSSSSKSSK.....',
    '..PSSSSSSSP.....',
    '..PPDDDDDDP.....',
    '...GGGGGGGG.....',
    '..GGPPPPPPGG....',
    '..SSPPPPPPSS....',
    '...PBBBBBBP.....',
    '...PPDDDDPP.....',
    '...PPP..PPP.....',
    '...PPP..PPP.....',
    '...DDD..DDD.....',
    '..DDDD..DDDD....',
    '................',
  ],
  soldier_helmet: [
    '....GGGGGG......',
    '...GGGGGGGG.....',
    '..GGGGGGGGGG....',
    '..DDSSSSSSDD....',
    '...SSKSKSSS.....',
    '...SSSSSSSS.....',
    '...GGPPPPGG.....',
    '..GGPPGGPPGG....',
    '..SSPPPPPPSS....',
    '...PBBBBBBP.....',
    '...GGGGGGGG.....',
    '...GGG..GGG.....',
    '...PPP..PPP.....',
    '...DDD..DDD.....',
    '..DDDD..DDDD....',
    '................',
  ],
  heavy_gunner: [
    '...DDDDDDDD.....',
    '..DDGGGGGGDD....',
    '..DSSSSSSSS D...'.replace(' ', ''),
    '..DSSKSSKSSD....',
    '..DSSSSSSSS D...'.replace(' ', ''),
    '.GGGGGGGGGGGG...',
    'GGGPPPPPPPPGGG..',
    'GGPPBBRRBBPPGG..',
    'GGPPPPPPPPPPGG..',
    '.GGDDDDDDDDGG...',
    '..GGPP..PPGG....',
    '..GGGG..GGGG....',
    '..DDDD..DDDD....',
    '.DDDDD..DDDDD...',
    '................',
    '................',
  ],
  metal_slug_tank: [
    '......MMMMMM....',
    '.....MGGGGGGM...',
    '....MGGMGGMGGMMMMMMMM',
    '...MGGGGGGGGGGM.RRRR',
    '..MMMMMMMMMMMMM.M...',
    '.MGGGGGGGGGGGGGGM...',
    'MGGPPGGGGGGGGPPGGM..',
    'MMMMMMMMMMMMMMMMMM..',
    'MDMMMDMMMDMMMDMMMDM.',
    '.DDDDDDDDDDDDDDDDD..',
    '..DMMMDMMMDMMMDMM...',
    '...DDD.DDD.DDD.DD...',
  ],
  rebel_chopper: [
    'MMMMMMMMMMMMMMMMMMMM',
    '.........MM.........',
    '......GGGGGGGG......',
    '....GGGCCCCCGGGG....',
    '...GGGCCCCCCGGGGGG..',
    '.MGGGGGGGGGGGGGGGGM.',
    'MMGGGGGGGRRGGGGGGMM.',
    '..MMGGGGGGGGGGGGM...',
    '....MMMMMMMMMMMM....',
    '...MM..........MM...',
    '..DDDDDDDDDDDDDDDD..',
    '....................',
  ],
  turret: [
    '......GGGG......',
    '....GGMMMMGG....',
    '...GMMMMMMMMMM..',
    '..GMMMCCMMMMMMRR',
    '..GMMMMMMMMMMM..',
    '...GGGGGGGGGG...',
    '....DDMMMMDD....',
    '...DDMMMMMMDD...',
    '..DDDDDDDDDDDD..',
    '.DDDDMM..MMDD...',
    'DDDDDDDDDDDDDDDD',
  ],
  alien_mars: [
    '.....GGGGGG.....',
    '...GGGGGGGGGG...',
    '..GGGGGGGGGGGG..',
    '..GGDDRRGGDDGG..',
    '..GGGGGGGGGGGG..',
    '...GGDDDDDDGG...',
    '..GG.GGGGGG.GG..',
    '.GG..GGRRGG..GG.',
    '.G...GGGGGG...G.',
    '....GG.GG.GG....',
    '...GG..GG..GG...',
    '..DD........DD..',
  ],
  zombie: [
    '....GGGGGG......',
    '...GGGGGGGG.....',
    '..GGDDGGDDGG....',
    '..GGRRGGGRRG....',
    '..GGGGDDDDGG....',
    '...PPPPPPPP.....',
    '..PPPPPPPPPP....',
    '..GGPPPPPPRRGG..',
    '..GGPPPPPPPPGG..',
    '...DDPPPPDD.....',
    '...DDD..DDD.....',
    '...DDD..DDD.....',
    '..DDDD..DDDD....',
  ],
  mech_boss: [
    '...MMMMMMMMMM...',
    '..MMGGGGGGGGMM..',
    '.MMGGDDRRRRGGMM.',
    '.MMGGGGGGGGGGMM.',
    'MMMMPPPPPPPPMMMM',
    'MMGPPMMMMMMPPGMM',
    'MMGPMMRRRRMMGPMM',
    'MMGPPPPPPPPPPGMM',
    '.MMGGDDDDDDGGMM.',
    '.MMM.GGGGGG.MMM.',
    '..M..GG..GG..M..',
    '....MMM..MMM....',
    '...DDDD..DDDD...',
  ],
  robot: [
    '.......RR.......',
    '....MMMMMMMM....',
    '...MGGGGGGGGM...',
    '...MGCCGGCCGM...',
    '...MGGGGGGGGM...',
    '....MDDDDDDM....',
    '..MMGGGGGGGGMM..',
    '.MMGGRRRRRRGGMM.',
    '.MMGGGGGGGGGGMM.',
    '..MM.MMMMMM.MM..',
    '.....MM..MM.....',
    '....MMM..MMM....',
    '....DDD..DDD....',
  ],
  ninja: [
    '....DDDDDDDD....',
    '...DDDDDDDDDD...',
    '..DDRRRRRRRRDD..',
    '..DDSSKSSKSSDD..',
    '..DDDDDDDDDDDD..',
    '...DDPPDDPPDD...',
    '..DDDDDDDDDDDD..',
    '..DDDDRRRDDDDD..',
    '..DDDDDDDDDDDD..',
    '...DDD....DDD...',
    '...DDD....DDD...',
    '..DDDD....DDDD..',
  ],
  pirate: [
    '..DDDDDDDDDDDD..',
    '.DDDDRRRRDDDDDD.',
    '..DDSSSSSSSSD...',
    '...SSKSSKKSSS...',
    '...SSDDDDDDSS...',
    '...PPPPPPPPPP...',
    '..PPPPBBRRPPPP..',
    '..SSPPPPPPPPSS..',
    '...DDDDDDDDDD...',
    '...PPP....DDD...',
    '...PPP....DDD...',
    '..DDDD....DDD...',
  ],
  capybara: [
    '................',
    '....BB..BB......',
    '...BBBBBBBBBB...',
    '..BBBBBBKBBBB...',
    '..BBBBBBBBBBDD..',
    '..BBBBBBBBBBB...',
    '.BBBBBBBBBBBBB..',
    '.BBBBBBBBBBBBBB.',
    'BBBBBBBBBBBBBBB.',
    'BBBBBBBBBBBBBBB.',
    '.BB.BB....BB.BB.',
    '.DD.DD....DD.DD.',
  ],
  pigeon: [
    '.....MMMM.......',
    '....MMMMMM......',
    '...MMMKMMRR.....',
    '...MMMMMMM......',
    '..MMGGMMMMM.....',
    '.MMGGGMMMMMM....',
    'MMMGGGGMMMMMM...',
    '..MMMMMMMMMM....',
    '...MMMMMMMM.....',
    '....RR..RR......',
    '...RRR..RRR.....',
  ],
  dino: [
    '........GGGGGGGG',
    '.......GGKGGGGGG',
    '.......GGGGGGGGG',
    '.......GGGG.....',
    '.......GGGGGG...',
    'G......GGGG.....',
    'G.....GGGGGG....',
    'GG...GGGGGG.GG..',
    'GGG.GGGGGGGG.G..',
    '.GGGGGGGGGG.....',
    '..GGGGGGGG......',
    '...GGGGGG.......',
    '...GG..GG.......',
    '...GG..GG.......',
    '..DDD..DDD......',
  ],
  ufo: [
    '......CCCC......',
    '....CCCCCCCC....',
    '...CCCCCCCCCC...',
    '..MMMMMMMMMMMM..',
    '.MMRRMGRRMGRRMM.',
    'MMMMMMMMMMMMMMMM',
    '.DDDDDDDDDDDDDD.',
    '...RR..GG..RR...',
  ],
  spaceship: [
    '.......CC.......',
    '......CCCC......',
    '.....MMCCMM.....',
    '....MMCCCCMM....',
    '...MMMGGGGMMM...',
    '..MMMMGGGGMMMM..',
    '.MMRRMMMMMMRRMM.',
    'MM..MMMMMMMM..MM',
    'M...RR.MM.RR...M',
    '....RR....RR....',
  ],
  fighter_jet: [
    '.......M........',
    '......MMM.......',
    '......MCM.......',
    '.....MCCCM......',
    '.....MMCMM......',
    '...GGGGGGGGG....',
    '.GGGGGGMGGGGGG..',
    'GG...MMMMM...GG.',
    '.....RR.RR......',
    '....RRR.RRR.....',
  ],
  race_car: [
    '...RRRRRRRR.....',
    '..RRCCCCCCRR....',
    '.RRRRRRRRRRRR...',
    'RRRRRRBBBRRRRR..',
    'DDRRRRRRRRRRRDD.',
    'DDDRRRRRRRRRDDD.',
    '.DD..DDDDDD..DD.',
  ],
  motorcycle: [
    '........GGMM....',
    '.......GGMMCC...',
    '..RRRRRGGGGMM...',
    '.RRMMMMMMMMMM...',
    'DD..MMGGGGMM..DD',
    'DD...DDDDDD...DD',
  ],
  knight: [
    '.....RRRRRR.....',
    '....MMMMMMMM....',
    '...MMDDDDDDMM...',
    '...MMDKDDKDMM...',
    '...MMMMMMMMMM...',
    '..MMMMMMMMMMMM..',
    '.MMGGMMMMMMGGMM.',
    '.MMMMMMMMMMMMMM.',
    '..MMMBBBBBBMm...'.toUpperCase(),
    '...MMM....MMM...',
    '...DDD....DDD...',
  ],
  wizard: [
    '......PPPP......',
    '.....PPPPPP.....',
    '....PPPRRRPP....',
    '..PPPPPPPPPPPP..',
    '...SSSSSSSSSS...',
    '...SSKSSSKSSS...',
    '....MMMMMMMM....',
    '...MMMPPPPPMM...',
    '..PPPPPRRPPPPP..',
    '..PPPPPPPPPPPP..',
    '...DDDDDDDDDD...',
  ],
  dragon: [
    '...RR......RR...',
    '..RRRR....RRRR..',
    '.RRRRRR..RRRRRR.',
    '..RRRGGGGGGGRR..',
    '...GGGRRGGGRR...',
    '..GGGGGGGGGGGG..',
    '.RRRRGGGGGGGRRR.',
    'RR...GGGGGG...RR',
    '....GGGRRGGG....',
    '...GGG....GGG...',
    '..DDD......DDD..',
  ],
  ghost: [
    '....CCCCCCCC....',
    '...CCCCCCCCCC...',
    '..CCCCCCCCCCCC..',
    '..CCDDCCCCDDCC..',
    '..CCDDCCCCDDCC..',
    '..CCCCCCCCCCCC..',
    '..CCCCRRRRCCCC..',
    '..CCCCCCCCCCCC..',
    '..CC.CC..CC.CC..',
    '.CC..CC..CC..CC.',
  ],
  skull: [
    '...MMMMMMMMMM...',
    '..MMMMMMMMMMMM..',
    '.MMMMMMMMMMMMMM.',
    '.MMDDMMMMMMDDMM.',
    '.MMDDMMMMMMDDMM.',
    '..MMMMDDMMMMMM..',
    '..MMMMMMMMMMMM..',
    '...MDMDMDMDMD...',
    '....MMMMMMMM....',
  ],
  crate: [
    'DDDDDDDDDDDDDDDD',
    'DBBBBBBBBBBBBBBD',
    'DBBPPPPPPPPPPBBD',
    'DBPBBPPPPPBBPPBD',
    'DBPPBBPPPBBPPPBD',
    'DBPPPBBPBBPPPPBD',
    'DBPPPPBBBPPPPPBD',
    'DBPPPPPBBPPPPPBD',
    'DBPPPPBBBBPPPPBD',
    'DBPPPBBPPBBPPPBD',
    'DBPPBBPPPPBBPPBD',
    'DBBPPPPPPPPPPBBD',
    'DBBBBBBBBBBBBBBD',
    'DDDDDDDDDDDDDDDD',
  ],
  barrel: [
    '...DDDDDDDDDD...',
    '..DRRRRRRRRRRD..',
    '..DRRRRRRRRRRD..',
    '..DMMMMMMMMMMD..',
    '..DRRRRRRRRRRD..',
    '..DRRYYYYYYRRD..',
    '..DRRYDDYDYRRD..',
    '..DRRYYYYYYRRD..',
    '..DMMMMMMMMMMD..',
    '..DRRRRRRRRRRD..',
    '..DRRRRRRRRRRD..',
    '...DDDDDDDDDD...',
  ],
  bomb: [
    '..........RR....',
    '.........YY.....',
    '........DD......',
    '.....DDDDDDDD...',
    '...DDDDDDDDDDDD.',
    '..DDDMMDDDDDDDDD',
    '..DDMMDDDDDDDDDD',
    '..DDDDDDDDDDDDDD',
    '...DDDDDDDDDDDD.',
    '.....DDDDDDDD...',
  ],
  explosion: [
    '....Y....Y......',
    '.Y..YY..YYY..Y..',
    '..YYRRYYRRYYY...',
    '.YYRRRRRRRRRRY..',
    'YYRRYYYYYYYYRRY.',
    '.YRRYYMMMMYYRRY.',
    'YYRRYYYYYYYYRRY.',
    '.YYRRRRRRRRRRY..',
    '..YYRRYYRRYYY...',
    '.Y..YY..YYY..Y..',
  ],
  medkit: [
    '..DDDDDDDDDDDD..',
    '.DMMMMMMMMMMMMD.',
    'DMMMMMMRRMMMMMMD',
    'DMMMMMMRRMMMMMMD',
    'DMMMMRRRRRRMMMMD',
    'DMMMMRRRRRRMMMMD',
    'DMMMMMMRRMMMMMMD',
    'DMMMMMMRRMMMMMMD',
    '.DMMMMMMMMMMMMD.',
    '..DDDDDDDDDDDD..',
  ],
  heart: [
    '..RRR....RRR....',
    '.RRRRR..RRRRR...',
    'RRMRRRRRRRRRRR..',
    'RRRRRRRRRRRRRR..',
    'RRRRRRRRRRRRRR..',
    '.RRRRRRRRRRRR...',
    '..RRRRRRRRRR....',
    '...RRRRRRRR.....',
    '....RRRRRR......',
    '.....RRRR.......',
    '......RR........',
  ],
  coin: [
    '....YYYYYY......',
    '..YYYYYYYYYY....',
    '.YYBBYYYYBBYY...',
    '.YYBYMMMMYBYY...',
    '.YYBYMYMYBYBY...',
    '.YYBYMMMMYBYY...',
    '.YYBBYYYYBBYY...',
    '..YYYYYYYYYY....',
    '....YYYYYY......',
  ],
  diamond: [
    '....CCCCCCCC....',
    '..CCCCCCCCCCCC..',
    '.CCMMCCCCCCMMCC.',
    'CCCCCCCCCCCCCCCC',
    '.CCCCCCCCCCCCCC.',
    '..CCCCCCCCCCCC..',
    '...CCCCCCCCCC...',
    '....CCCCCCCC....',
    '.....CCCCCC.....',
    '......CCCC......',
    '.......CC.......',
  ],
  shield_item: [
    '..MMMMMMMMMMMM..',
    '.MMGGGGGGGGGGMM.',
    '.MMGGRRRRRRGGMM.',
    '.MMGGRRYYRRGGMM.',
    '.MMGGRRYYRRGGMM.',
    '..MMGGGGGGGGMM..',
    '...MMGGGGGGMM...',
    '....MMGGGGMM....',
    '.....MMGGMM.....',
    '......MMMM......',
  ],
  pizza: [
    '.......YY.......',
    '......YYYY......',
    '.....YYRRYY.....',
    '....YYYYYYYY....',
    '...YYRYYYYRYY...',
    '..YYYYYYYYYYYY..',
    '.YYYYRYYYYRYYYY.',
    '.BBBBBBBBBBBBBB.',
    '..BBBBBBBBBBBB..',
  ],
  burger: [
    '...BBBBBBBBBB...',
    '..BBMBBBBBBBMB..',
    '.BBBBBBBBBBBBBB.',
    '.GGGGGGGGGGGGGG.',
    '.DDDDDDDDDDDDDD.',
    '.YYYYYYYYYYYYYY.',
    '.RRRRRRRRRRRRRR.',
    '.BBBBBBBBBBBBBB.',
    '..BBBBBBBBBBBB..',
  ],
  sushi: [
    '..DDDDDDDDDDDD..',
    '.DMMMMMMMMMMMMD.',
    '.DMMMRRRRRRMMMD.',
    '.DMMMRRYYRRMMMD.',
    '.DMMMRRRRRRMMMD.',
    '.DMMMMMMMMMMMMD.',
    '..DDDDDDDDDDDD..',
  ],
  soccer_ball: [
    '....MMMMMMMM....',
    '..MMMDMMMDMMMM..',
    '.MMDDDDDDDDDDMM.',
    '.MMMMMDMMMDMMMM.',
    '.MMMDMMMMMMMDMM.',
    '.MMDDDDDDDDDDMM.',
    '..MMMDMMMDMMMM..',
    '....MMMMMMMM....',
  ],
  trophy: [
    '..YYYYYYYYYYYY..',
    'YYBYYYYYYYYYYBYY',
    'YYBYYYYMMYYYYBYY',
    '.YYYYYYYYYYYYYY.',
    '..YYYYYYYYYYYY..',
    '....YYYYYYYY....',
    '.....BBBBBB.....',
    '.....BBBBBB.....',
    '...YYYYYYYYYY...',
    '..DDDDDDDDDDDD..',
  ],
  palm: [
    '..GGGG..GGGG....',
    '.GGGGGGGGGGGG...',
    'GGG..GGGG..GGG..',
    '.....BBBB.......',
    '......BB........',
    '......BB........',
    '.....BBB........',
    '.....BBB........',
    '....BBBB........',
    '...BBBBBB.......',
  ],
  cactus: [
    '......GG........',
    '..G..GGGG..G....',
    '.GG..GGGG..GG...',
    '.GG..GGGG..GG...',
    '.GGGGGGGGGGGG...',
    '..GGGGGGGGGG....',
    '.....GGGG.......',
    '.....GGGG.......',
    '.....GGGG.......',
    '....GGGGGG......',
  ],
  bunker: [
    '...DDDDDDDDDD...',
    '..DMMMMMMMMMMD..',
    '.DMMDDDDDDDDMMD.',
    'DMMDDDDDDDDDDMMD',
    'DMMMMMMMMMMMMMMD',
    'DMMGGMMGGMMGGMMD',
    'DMMMMMMMMMMMMMMD',
    'DDDDDDDDDDDDDDDD',
  ],
  rocket_proj: [
    '......RR........',
    '.....RRRR.......',
    '....MMMMMM......',
    '....MMCCMM......',
    '....MMMMMM......',
    '...RRMMMMRR.....',
    '..RRR.MM.RRR....',
    '......YY........',
    '.....YRR........',
  ],
};

export const SVG_ARCHETYPES = [
  { id: 'commando', name: 'Soldado Metal Slug (Marco)', category: 'Metal Slug', keywords: 'soldado commando metal slug marco heroi militar tiro guerra', matrix: 'commando' },
  { id: 'soldier_helmet', name: 'Soldadinho com Capacete', category: 'Metal Slug', keywords: 'soldadinho soldado exercito capacete rebelde guerra militar', matrix: 'soldier_helmet' },
  { id: 'heavy_gunner', name: 'Metralhador Pesado (Boss)', category: 'Metal Slug', keywords: 'heavy gunner metralhador boss chefe soldado forte armadura', matrix: 'heavy_gunner' },
  { id: 'metal_slug_tank', name: 'Tanque Metal Slug (SV-001)', category: 'Metal Slug', keywords: 'tanque tank metal slug veiculo guerra canhao blindado', matrix: 'metal_slug_tank' },
  { id: 'rebel_chopper', name: 'Helicóptero de Combate', category: 'Metal Slug', keywords: 'helicoptero chopper nave aviao guerra militar metal slug', matrix: 'rebel_chopper' },
  { id: 'turret', name: 'Torre / Metralhadora Fixa', category: 'Metal Slug', keywords: 'torre turret defesa metralhadora bunker base', matrix: 'turret' },
  { id: 'bunker', name: 'Bunker Militar', category: 'Metal Slug', keywords: 'bunker base forte trincheira metal slug cenario', matrix: 'bunker' },
  { id: 'crate', name: 'Caixa de Suprimentos', category: 'Itens', keywords: 'caixa crate suprimentos item bau madeira powerup', matrix: 'crate' },
  { id: 'barrel', name: 'Barril Explosivo', category: 'Itens', keywords: 'barril explosivo tnt bomba combustivel metal slug', matrix: 'barrel' },
  { id: 'bomb', name: 'Bomba / Granada', category: 'Itens', keywords: 'bomba granada explosivo arma dinamite', matrix: 'bomb' },
  { id: 'explosion', name: 'Explosão Arcade', category: 'Efeitos', keywords: 'explosao fogo boom impacto efeito', matrix: 'explosion' },
  { id: 'medkit', name: 'Kit Médico (Vida)', category: 'Itens', keywords: 'kit medico vida cura hp saude pocao', matrix: 'medkit' },
  { id: 'heart', name: 'Coração (Vida)', category: 'Itens', keywords: 'coracao vida amor hp extra', matrix: 'heart' },
  { id: 'coin', name: 'Moeda Dourada', category: 'Itens', keywords: 'moeda ouro dinheiro ponto recompensa', matrix: 'coin' },
  { id: 'diamond', name: 'Diamante / Gema', category: 'Itens', keywords: 'diamante gema cristal joia ponto bonus', matrix: 'diamond' },
  { id: 'shield_item', name: 'Escudo Protetor', category: 'Itens', keywords: 'escudo shield defesa protecao armadura', matrix: 'shield_item' },
  { id: 'trophy', name: 'Troféu da Vitória', category: 'Itens', keywords: 'trofeu vitoria premio campeao recorde', matrix: 'trophy' },
  { id: 'rocket_proj', name: 'Foguete / Míssil', category: 'Armas', keywords: 'foguete missil tiro projetil rocket', matrix: 'rocket_proj' },
  { id: 'alien_mars', name: 'Marciano / Alien', category: 'Inimigos', keywords: 'alien marciano et invasor espaco monstro', matrix: 'alien_mars' },
  { id: 'zombie', name: 'Zumbi', category: 'Inimigos', keywords: 'zumbi zombie morto vivo terror apocalipse', matrix: 'zombie' },
  { id: 'mech_boss', name: 'Robô Chefão (Mech)', category: 'Inimigos', keywords: 'mech chefe boss robo gigante metal slug', matrix: 'mech_boss' },
  { id: 'robot', name: 'Robô Futurista', category: 'Personagens', keywords: 'robo robot android cyborg maquina', matrix: 'robot' },
  { id: 'ninja', name: 'Ninja', category: 'Personagens', keywords: 'ninja samurai katana sombra lutador', matrix: 'ninja' },
  { id: 'pirate', name: 'Pirata', category: 'Personagens', keywords: 'pirata corsario capitao barco tesouro', matrix: 'pirate' },
  { id: 'knight', name: 'Cavaleiro Medieval', category: 'Personagens', keywords: 'cavaleiro espada armadura medieval reino', matrix: 'knight' },
  { id: 'wizard', name: 'Mago', category: 'Personagens', keywords: 'mago bruxo feiticeiro magia rpg', matrix: 'wizard' },
  { id: 'dragon', name: 'Dragão', category: 'Inimigos', keywords: 'dragao fogo monstro chefe rpg', matrix: 'dragon' },
  { id: 'ghost', name: 'Fantasma', category: 'Inimigos', keywords: 'fantasma espirito terror assombracao', matrix: 'ghost' },
  { id: 'skull', name: 'Caveira (Game Over)', category: 'Efeitos', keywords: 'caveira morte game over ossos perigo', matrix: 'skull' },
  { id: 'capybara', name: 'Capivara', category: 'Animais', keywords: 'capivara animal brasil meme fofo', matrix: 'capybara' },
  { id: 'pigeon', name: 'Pombo', category: 'Animais', keywords: 'pombo passaro ave voar cidade', matrix: 'pigeon' },
  { id: 'dino', name: 'Dinossauro T-Rex', category: 'Animais', keywords: 'dinossauro dino trex chrome lagarto', matrix: 'dino' },
  { id: 'ufo', name: 'Disco Voador (OVNI)', category: 'Veículos', keywords: 'ufo ovni disco voador alien nave', matrix: 'ufo' },
  { id: 'spaceship', name: 'Nave Espacial', category: 'Veículos', keywords: 'nave espacial foguete tiro espaco', matrix: 'spaceship' },
  { id: 'fighter_jet', name: 'Caça Militar', category: 'Veículos', keywords: 'caca aviao jato guerra combate', matrix: 'fighter_jet' },
  { id: 'race_car', name: 'Carro de Corrida', category: 'Veículos', keywords: 'carro corrida velocidade formula pista', matrix: 'race_car' },
  { id: 'motorcycle', name: 'Moto Radical', category: 'Veículos', keywords: 'moto motocicleta corrida grau pista', matrix: 'motorcycle' },
  { id: 'pizza', name: 'Fatia de Pizza', category: 'Comidas', keywords: 'pizza comida queijo italiana pizzaria', matrix: 'pizza' },
  { id: 'burger', name: 'Hambúrguer', category: 'Comidas', keywords: 'hamburguer burger lanche comida', matrix: 'burger' },
  { id: 'sushi', name: 'Sushi', category: 'Comidas', keywords: 'sushi japones comida peixe', matrix: 'sushi' },
  { id: 'soccer_ball', name: 'Bola de Futebol', category: 'Esportes', keywords: 'futebol bola esporte gol partida', matrix: 'soccer_ball' },
  { id: 'palm', name: 'Palmeira', category: 'Cenário', keywords: 'palmeira praia arvore ilha cenario', matrix: 'palm' },
  { id: 'cactus', name: 'Cacto do Deserto', category: 'Cenário', keywords: 'cacto deserto planta cenario', matrix: 'cactus' },
  ...EXTRA_ARCHETYPES,
  ...EXTRA_ARCADE_ARCHETYPES,
];

const ALL_MATRICES = { ...MATRICES, ...EXTRA_MATRICES, ...HD_ARCADE_MATRICES };

export const SVG_TOTAL_COMBINATIONS =
  SVG_ARCHETYPES.length *
  SVG_PALETTES.length *
  SVG_WEAPONS.length *
  SVG_POSES.length *
  SVG_BADGES.length *
  SVG_FX.length;

function weaponOverlay(weaponId, pal) {
  switch (weaponId) {
    case 'rifle':
      return `<rect x="46" y="34" width="22" height="5" fill="${pal.dark}"/><rect x="48" y="35" width="18" height="3" fill="${pal.metal}"/><rect x="52" y="39" width="4" height="5" fill="${pal.dark}"/>`;
    case 'shotgun':
      return `<rect x="44" y="35" width="20" height="4" fill="${pal.dark}"/><rect x="44" y="36" width="11" height="2" fill="#92400e"/>`;
    case 'rocket':
      return `<rect x="42" y="30" width="24" height="7" fill="${pal.secondary}"/><rect x="40" y="29" width="4" height="9" fill="${pal.dark}"/><polygon points="66,30 72,33.5 66,37" fill="${pal.accent}"/>`;
    case 'laser':
      return `<rect x="45" y="34" width="21" height="4" fill="${pal.metal}"/><rect x="52" y="35" width="16" height="2" fill="#38bdf8"/>`;
    case 'sword':
      return `<rect x="52" y="16" width="4" height="26" fill="${pal.metal}"/><rect x="48" y="40" width="12" height="3" fill="${pal.accent}"/><rect x="52" y="43" width="4" height="7" fill="${pal.dark}"/>`;
    case 'shield':
      return `<path d="M50 28 H64 V40 L57 48 L50 40 Z" fill="${pal.secondary}" stroke="${pal.metal}" stroke-width="2"/><rect x="55" y="33" width="4" height="10" fill="${pal.accent}"/>`;
    case 'grenade':
      return `<circle cx="57" cy="36" r="5" fill="${pal.secondary}" stroke="${pal.dark}" stroke-width="1.5"/><rect x="55" y="29" width="4" height="3" fill="${pal.metal}"/>`;
    case 'pizza':
      return `<polygon points="50,42 66,30 66,46" fill="#facc15" stroke="#b45309" stroke-width="1.5"/><circle cx="61" cy="39" r="2" fill="#dc2626"/>`;
    case 'hammer':
      return `<rect x="55" y="26" width="3" height="22" fill="#92400e"/><rect x="48" y="22" width="17" height="8" fill="${pal.metal}"/>`;
    case 'wand':
      return `<rect x="56" y="24" width="3" height="26" fill="#78350f"/><polygon points="57.5,14 60,20 66,20 61,24 63,30 57.5,26 52,30 54,24 49,20 55,20" fill="${pal.accent}"/>`;
    case 'axe':
      return `<rect x="55" y="24" width="3" height="26" fill="#78350f"/><path d="M58 24 Q70 28 58 38 Z" fill="${pal.metal}"/>`;
    case 'spear':
      return `<rect x="57" y="14" width="2.5" height="38" fill="#78350f"/><polygon points="58.25,6 63,16 53.5,16" fill="${pal.metal}"/>`;
    case 'flamethrower':
      return `<rect x="44" y="35" width="18" height="4" fill="${pal.dark}"/><circle cx="65" cy="37" r="5" fill="#f97316"/><circle cx="67" cy="36" r="3" fill="#fde047"/>`;
    case 'bow':
      return `<path d="M54 18 Q68 34 54 50" fill="none" stroke="#92400e" stroke-width="3"/><line x1="54" y1="18" x2="54" y2="50" stroke="#e2e8f0" stroke-width="1"/>`;
    case 'flag':
      return `<rect x="56" y="12" width="2.5" height="40" fill="${pal.metal}"/><polygon points="58.5,12 72,18 58.5,24" fill="${pal.accent}"/>`;
    case 'sniper':
      return `<rect x="40" y="34" width="32" height="3" fill="${pal.dark}"/><rect x="48" y="31" width="9" height="3" fill="${pal.metal}"/><rect x="70" y="33.5" width="4" height="4" fill="${pal.accent}"/>`;
    case 'minigun':
      return `<rect x="42" y="31" width="24" height="8" fill="${pal.dark}"/><rect x="44" y="32" width="24" height="2" fill="${pal.metal}"/><rect x="44" y="36" width="24" height="2" fill="${pal.metal}"/><rect x="40" y="38" width="10" height="5" fill="${pal.secondary}"/>`;
    case 'guitar_w':
      return `<rect x="52" y="16" width="3" height="28" fill="#78350f"/><ellipse cx="53.5" cy="46" rx="7" ry="5" fill="${pal.accent}" stroke="${pal.dark}" stroke-width="1.5"/>`;
    case 'crown_w':
      return `<polygon points="30,18 33,9 39,15 45,8 50,15 55,9 57,18" fill="#facc15" stroke="#92400e" stroke-width="1.2"/>`;
    default:
      return '';
  }
}

function badgeBackground(badgeId, pal) {
  switch (badgeId) {
    case 'circle_dark':
      return `<circle cx="40" cy="40" r="38" fill="${pal.dark}" stroke="${pal.accent}" stroke-width="2"/>`;
    case 'hex_neon':
      return `<polygon points="40,3 73,21 73,59 40,77 7,59 7,21" fill="${pal.dark}" stroke="${pal.primary}" stroke-width="2.5"/>`;
    case 'card_grid':
      return `<rect x="2" y="2" width="76" height="76" rx="12" fill="${pal.dark}" stroke="${pal.secondary}" stroke-width="2"/><path d="M2 20H78M2 40H78M2 60H78M20 2V78M40 2V78M60 2V78" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>`;
    case 'burst':
      return `<polygon points="40,2 49,20 70,12 60,32 78,40 60,48 70,68 49,60 40,78 31,60 10,68 20,48 2,40 20,32 10,12 31,20" fill="${pal.accent}" opacity="0.28"/>`;
    case 'shield_bg':
      return `<path d="M10 10 H70 V42 L40 74 L10 42 Z" fill="${pal.dark}" stroke="${pal.accent}" stroke-width="2.5"/>`;
    case 'sunset_bg':
      return `<rect x="2" y="2" width="76" height="76" rx="10" fill="#7c2d12"/><circle cx="40" cy="34" r="20" fill="#facc15" opacity="0.85"/><rect x="2" y="54" width="76" height="24" fill="#292524"/>`;
    case 'radar':
      return `<circle cx="40" cy="40" r="37" fill="#022c22" stroke="#10b981" stroke-width="2"/><circle cx="40" cy="40" r="24" fill="none" stroke="rgba(16,185,129,0.4)"/><circle cx="40" cy="40" r="12" fill="none" stroke="rgba(16,185,129,0.4)"/><line x1="40" y1="3" x2="40" y2="77" stroke="rgba(16,185,129,0.35)"/><line x1="3" y1="40" x2="77" y2="40" stroke="rgba(16,185,129,0.35)"/>`;
    case 'starfield':
      return `<rect x="2" y="2" width="76" height="76" rx="10" fill="#020617"/><circle cx="14" cy="14" r="1.5" fill="#fff"/><circle cx="64" cy="18" r="1.2" fill="#fde047"/><circle cx="24" cy="66" r="1.4" fill="#38bdf8"/><circle cx="68" cy="60" r="1.5" fill="#fff"/><circle cx="42" cy="10" r="1" fill="#fff"/>`;
    case 'desert_bg':
      return `<rect x="2" y="2" width="76" height="76" rx="10" fill="#f59e0b"/><rect x="2" y="54" width="76" height="24" fill="#b45309"/>`;
    case 'cyber_grid':
      return `<rect x="2" y="2" width="76" height="76" rx="12" fill="#09071a" stroke="#e879f9" stroke-width="2"/><path d="M2 52 H78 M2 62 H78 M2 72 H78 M40 46 L10 78 M40 46 L25 78 M40 46 L55 78 M40 46 L70 78" stroke="#22d3ee" stroke-width="1" opacity="0.55"/>`;
    case 'gold_medal':
      return `<circle cx="40" cy="40" r="37" fill="#78350f" stroke="#facc15" stroke-width="3"/><circle cx="40" cy="40" r="31" fill="#451a03" stroke="#fde047" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    default:
      return '';
  }
}

function fxOverlay(fxId, pal) {
  switch (fxId) {
    case 'muzzle':
      return `<polygon points="62,33 78,29 72,36 79,41 62,39" fill="#fde047"/><polygon points="63,34 73,35 63,38" fill="#ffffff"/>`;
    case 'glow':
      return `<circle cx="40" cy="40" r="32" fill="${pal.accent}" opacity="0.18"/>`;
    case 'sparkle':
      return `<polygon points="15,12 17,17 22,19 17,21 15,26 13,21 8,19 13,17" fill="#fde047"/><circle cx="66" cy="16" r="2.5" fill="#fff"/>`;
    case 'smoke':
      return `<circle cx="16" cy="60" r="8" fill="#94a3b8" opacity="0.45"/><circle cx="24" cy="64" r="6" fill="#cbd5e1" opacity="0.4"/>`;
    case 'shadow':
      return `<ellipse cx="40" cy="68" rx="22" ry="5" fill="rgba(0,0,0,0.35)"/>`;
    case 'aura':
      return `<circle cx="40" cy="40" r="34" fill="none" stroke="${pal.accent}" stroke-width="2" stroke-dasharray="5 3" opacity="0.8"/>`;
    case 'lightning_fx':
      return `<path d="M16 14 L22 26 L16 28 L24 44 M64 16 L58 28 L64 30 L56 46" fill="none" stroke="#fef08a" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'fire_ring':
      return `<circle cx="40" cy="40" r="34" fill="none" stroke="#f97316" stroke-width="3" opacity="0.75"/><circle cx="40" cy="40" r="30" fill="none" stroke="#fde047" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.8"/>`;
    default:
      return '';
  }
}

export function svgToDataUri(svg) {
  try {
    if (typeof btoa === 'function') {
      return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
    }
    return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
  } catch {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
}

export function generateSvgVariant(options = {}) {
  const arch =
    SVG_ARCHETYPES.find((a) => a.id === options.archetype) ||
    SVG_ARCHETYPES[Math.abs(options.seed || 0) % SVG_ARCHETYPES.length];
  const pal =
    SVG_PALETTES.find((p) => p.id === options.palette) ||
    SVG_PALETTES[Math.abs(Math.floor((options.seed || 0) / 3)) % SVG_PALETTES.length];
  const weapon =
    SVG_WEAPONS.find((w) => w.id === options.weapon) || SVG_WEAPONS[0];
  const pose =
    SVG_POSES.find((p) => p.id === options.pose) || SVG_POSES[0];
  const badge =
    SVG_BADGES.find((b) => b.id === options.badge) || SVG_BADGES[0];
  const fx =
    SVG_FX.find((f) => f.id === options.fx) || SVG_FX[0];
  const flip = Boolean(options.flip);
  const resolution = Math.max(48, Math.min(1024, Number(options.resolution) || 256));
  const hdOutline = options.hdOutline !== false;
  const hdShading = options.hdShading !== false;

  const isHdMatrix = Boolean(HD_ARCADE_MATRICES[arch.matrix]);
  const matrix = ALL_MATRICES[arch.matrix] || MATRICES.commando;
  const cols = Math.max(...matrix.map((r) => r.length));
  const rows = matrix.length;
  const maxDim = Math.max(cols, rows);
  const px = isHdMatrix ? Number((70 / maxDim).toFixed(2)) : cols > 18 ? 3 : 3.5;
  const wPx = cols * px;
  const hPx = rows * px;
  const ox = Math.round((80 - wPx) / 2) + pose.tx;
  const oy = Math.round((80 - hPx) / 2) + pose.ty + pose.bob;

  const colorMap = isHdMatrix
    ? buildArcadeColorMap(pal)
    : {
        G: pal.primary,
        P: pal.secondary,
        R: pal.accent,
        D: pal.dark,
        S: pal.skin,
        M: pal.metal,
        K: '#09090b',
        B: '#92400e',
        Y: '#facc15',
        C: '#38bdf8',
      };

  const bg = badgeBackground(badge.id, pal);
  const shadow = fx.id === 'shadow' ? fxOverlay('shadow', pal) : '';
  const body = pixelMatrixToRects(matrix, colorMap, ox, oy, px);
  const weap = isHdMatrix && ['commando', 'tarma_slug', 'soldier_helmet', 'heavy_gunner'].includes(arch.id) && weapon.id === 'rifle'
    ? ''
    : weaponOverlay(weapon.id, pal);
  const topFx = fx.id !== 'shadow' ? fxOverlay(fx.id, pal) : '';
  const transform = flip
    ? `translate(80 0) scale(-1 1) rotate(${pose.rot} 40 40)`
    : pose.rot
      ? `rotate(${pose.rot} 40 40)`
      : '';

  const uid = `${arch.id}_${pal.id}`.replace(/[^a-z0-9_]/gi, '');
  const defsParts = [];
  if (fx.id === 'outline') {
    defsParts.push(`<filter id="ol_${uid}" x="-15%" y="-15%" width="130%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.1" result="exp"/><feFlood flood-color="#ffffff" result="col"/><feComposite in="col" in2="exp" operator="in" result="stroke"/><feMerge><feMergeNode in="stroke"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
  } else if (hdOutline && !isHdMatrix) {
    defsParts.push(`<filter id="ol_${uid}" x="-12%" y="-12%" width="124%" height="124%"><feMorphology in="SourceAlpha" operator="dilate" radius="0.85" result="exp"/><feFlood flood-color="#09090b" flood-opacity="0.92" result="col"/><feComposite in="col" in2="exp" operator="in" result="stroke"/><feMerge><feMergeNode in="stroke"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
  }
  if (hdShading && !isHdMatrix) {
    // gradientUnits="userSpaceOnUse" trava a iluminação na grade de pixels (padrão HD)
    defsParts.push(`<linearGradient id="sh_${uid}" x1="0" y1="0" x2="0" y2="80" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="48%" stop-color="#ffffff" stop-opacity="0.03"/><stop offset="100%" stop-color="#000000" stop-opacity="0.28"/></linearGradient>`);
    defsParts.push(`<mask id="mk_${uid}">${body}${weap}</mask>`);
  }
  const defs = defsParts.length ? `<defs>${defsParts.join('')}</defs>` : '';
  const filterAttr = defsParts.some((d) => d.startsWith('<filter')) ? ` filter="url(#ol_${uid})"` : '';
  const shadeOverlay = hdShading && !isHdMatrix ? `<rect x="0" y="0" width="80" height="80" fill="url(#sh_${uid})" mask="url(#mk_${uid})" style="mix-blend-mode:soft-light"/>` : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="${resolution}" height="${resolution}" shape-rendering="crispEdges">${defs}${bg}${shadow}<g${transform ? ` transform="${transform}"` : ''}${filterAttr}>${body}${weap}${shadeOverlay}</g>${topFx}</svg>`;
  const dataUri = svgToDataUri(svg);

  return {
    id: `${arch.id}_${pal.id}_${weapon.id}_${pose.id}_${badge.id}_${fx.id}_${flip ? 'f' : 'n'}`,
    name: `${arch.name} · ${pal.name}`,
    category: arch.category,
    archetype: arch.id,
    palette: pal.id,
    weapon: weapon.id,
    pose: pose.id,
    badge: badge.id,
    fx: fx.id,
    resolution,
    svg,
    dataUri,
  };
}

function normPt(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function findSpriteForPrompt(query, fallbackArchetype = 'commando', overrides = {}) {
  const n = normPt(query);
  let best = null;
  let bestScore = 0;
  for (const arch of SVG_ARCHETYPES) {
    const kws = arch.keywords.split(/\s+/);
    const nameWords = normPt(arch.name).split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    let score = 0;
    for (const nw of nameWords) {
      if (new RegExp(`\\b${nw}`).test(n)) score += 6;
    }
    for (const kw of kws) {
      if (kw.length >= 2 && new RegExp(`\\b${kw}`).test(n)) {
        score += kw.length >= 5 ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = arch;
    }
  }
  let chosenPal = overrides.palette;
  if (!chosenPal) {
    if (/metal\s*slug|soldad|deserto/.test(n)) chosenPal = 'metalslug';
    else if (/neon|cyber/.test(n)) chosenPal = 'cyber';
    else if (/ninja|sombra/.test(n)) chosenPal = 'shadow';
    else if (/zumbi|zombie/.test(n)) chosenPal = 'zombie';
    else if (/pirata/.test(n)) chosenPal = 'pirate';
    else if (/ouro|dourad/.test(n)) chosenPal = 'gold';
    else if (/gelo|neve|artico/.test(n)) chosenPal = 'arctic';
    else if (/fogo|lava/.test(n)) chosenPal = 'lava';
    else if (/vermelh/.test(n)) chosenPal = 'crimson';
    else if (/azul|oceano|swat/.test(n)) chosenPal = 'swat';
    else if (/verde|floresta|selva/.test(n)) chosenPal = 'emerald';
    else if (/roxo|plasma/.test(n)) chosenPal = 'plasma';
    else if (/rosa/.test(n)) chosenPal = 'rose';
    else chosenPal = 'metalslug';
  }
  return generateSvgVariant({
    archetype: best?.id || fallbackArchetype,
    palette: chosenPal,
    weapon: overrides.weapon || 'none',
    pose: overrides.pose || 'idle',
    badge: overrides.badge || 'transparent',
    fx: overrides.fx || 'none',
    flip: overrides.flip || false,
    resolution: overrides.resolution,
    hdOutline: overrides.hdOutline,
    hdShading: overrides.hdShading,
  });
}

export function searchSvgCatalog(query = '', category = 'Todos', limit = 40) {
  const n = normPt(query);
  const filtered = SVG_ARCHETYPES.filter((a) => {
    if (category !== 'Todos' && a.category !== category) return false;
    if (!n) return true;
    return normPt(`${a.name} ${a.category} ${a.keywords}`).includes(n);
  });
  return filtered.slice(0, limit).map((a, idx) =>
    generateSvgVariant({
      archetype: a.id,
      palette: SVG_PALETTES[idx % 4 === 0 ? 0 : idx % SVG_PALETTES.length].id,
      weapon: a.category === 'Metal Slug' ? 'rifle' : 'none',
      badge: 'card_grid',
    })
  );
}
