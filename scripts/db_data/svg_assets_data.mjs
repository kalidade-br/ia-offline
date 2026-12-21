// Banco de assets vetoriais e pixel-art compilados em SVG inline e Data URI Base64.
// Cada sprite é 100% código puro (sem arquivo .png externo!).

function pixelGridToSvg(grid, palette, scale = 4, title = 'sprite') {
  const height = grid.length;
  const width = grid[0].length;
  const rects = [];
  for (let y = 0; y < height; y++) {
    const row = grid[y];
    let x = 0;
    while (x < width) {
      const ch = row[x];
      if (ch !== '.' && palette[ch]) {
        let run = 1;
        while (x + run < width && row[x + run] === ch) run++;
        rects.push(`<rect x="${x * scale}" y="${y * scale}" width="${run * scale}" height="${scale}" fill="${palette[ch]}"/>`);
        x += run;
      } else {
        x++;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width * scale} ${height * scale}" width="${width * scale}" height="${height * scale}" shape-rendering="crispEdges" role="img" aria-label="${title}">${rects.join('')}</svg>`;
}

function toBase64DataUri(svg) {
  return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf-8').toString('base64')}`;
}

const dinoStandSvg = pixelGridToSvg([
  '........########',
  '.......##.######',
  '.......#########',
  '.......####.....',
  '.......#######..',
  '.......####.....',
  '#......#####....',
  '#.....######....',
  '##...#######.###',
  '###.########..#.',
  '.##########.....',
  '..#########.....',
  '...#######......',
  '...###..##......',
  '...##...##......',
  '...###..###.....',
], { '#': '#334155' }, 4, 'Dinossauro corredor');

const dinoDuckSvg = pixelGridToSvg([
  '....................',
  '....................',
  '....................',
  '.............#######',
  '............##.#####',
  '#...........########',
  '##...#######.####...',
  '###.#############...',
  '.###############....',
  '..######..##..##....',
  '...####...###.###...',
  '....................',
], { '#': '#334155' }, 4, 'Dinossauro abaixado');

const cactusSvg = pixelGridToSvg([
  '....##....',
  '....##..#.',
  '.#..##..#.',
  '.#..##..#.',
  '.####..##.',
  '..###.##..',
  '....####..',
  '....##....',
  '....##....',
  '....##....',
  '....##....',
  '....##....',
], { '#': '#15803d' }, 4, 'Cacto do deserto');

const pteroSvg = pixelGridToSvg([
  '....##..........',
  '....###.........',
  '.##..####..##...',
  '###..########...',
  '..############..',
  '.....######.##..',
  '......##..##....',
  '......#....#....',
], { '#': '#475569' }, 4, 'Pterodáctilo');

const appleSvg = pixelGridToSvg([
  '......##....',
  '.....##.#...',
  '....##..##..',
  '..########..',
  '.##W#######.',
  '.##W#######.',
  '.##########.',
  '.##########.',
  '..########..',
  '...######...',
], { '#': '#ef4444', 'W': '#fecaca' }, 5, 'Maçã pixel');

const flappySvg = pixelGridToSvg([
  '....######......',
  '..##YYYYYY##....',
  '.#YYYYYYWWOW#...',
  '.#YYYYYYWWKOW#..',
  '##WWYYYYYWWWW#..',
  '#WWWY#YYYYOO##..',
  '.#WWW#YYYOOOO#..',
  '..###YYYYYOO#...',
  '....########....',
], { '#': '#1e293b', 'Y': '#facc15', 'W': '#ffffff', 'K': '#0f172a', 'O': '#f97316' }, 4, 'Pássaro Flappy');

const shipSvg = pixelGridToSvg([
  '......##......',
  '......CC......',
  '.....CCCC.....',
  '.....WWWW.....',
  '....WWBBWW....',
  '..##WWWWWW##..',
  '.##CWWWWWWC##.',
  '##.CWWWWWWC.##',
  '##..#O..O#..##',
  '.....O..O.....',
], { '#': '#64748b', 'C': '#06b6d4', 'W': '#f8fafc', 'B': '#38bdf8', 'O': '#f97316' }, 4, 'Nave espacial');

const alienSvg = pixelGridToSvg([
  '..#.....#..',
  '...#...#...',
  '..#######..',
  '.##.###.##.',
  '###########',
  '#.#######.#',
  '#.#.....#.#',
  '...##.##...',
], { '#': '#22c55e' }, 4, 'Alienígena');

const rocketSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path d="M32 6c9 8 14 20 14 34H18C18 26 23 14 32 6z" fill="#3b82f6"/><path d="M32 6c4 6 7 13 8 20H24c1-7 4-14 8-20z" fill="#93c5fd"/><circle cx="32" cy="28" r="6" fill="#0f172a"/><circle cx="32" cy="28" r="3.5" fill="#bae6fd"/><path d="M18 32L8 44h10V32zm28 0v12h10L46 32z" fill="#1d4ed8"/><path d="M24 40h16l-3 10h-10l-3-10z" fill="#475569"/><path d="M27 50l5 10 5-10z" fill="#f97316"/><path d="M29.5 50l2.5 6 2.5-6z" fill="#fde047"/></svg>`;

const starSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><polygon points="32,6 39.8,22.2 57.6,24.6 44.6,37 47.8,54.8 32,46.2 16.2,54.8 19.4,37 6.4,24.6 24.2,22.2" fill="#f59e0b" stroke="#b45309" stroke-width="2.5" stroke-linejoin="round"/><polygon points="32,12 37,24 49,26 40,34 42,46 32,40" fill="#fde68a" opacity="0.55"/></svg>`;

const gemSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><polygon points="18,12 46,12 58,26 32,56 6,26" fill="#0ea5e9" stroke="#0369a1" stroke-width="2.5" stroke-linejoin="round"/><polygon points="18,12 32,26 6,26" fill="#7dd3fc"/><polygon points="46,12 58,26 32,26" fill="#38bdf8"/><polygon points="18,12 46,12 32,26" fill="#e0f2fe"/><polygon points="32,26 46,26 32,56" fill="#0284c7" opacity="0.65"/></svg>`;

const robotSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><line x1="32" y1="6" x2="32" y2="16" stroke="#475569" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="6" r="4" fill="#ef4444"/><rect x="12" y="16" width="40" height="36" rx="8" fill="#64748b" stroke="#334155" stroke-width="2.5"/><rect x="18" y="24" width="28" height="14" rx="4" fill="#0f172a"/><circle cx="25" cy="31" r="3.5" fill="#38bdf8"/><circle cx="39" cy="31" r="3.5" fill="#38bdf8"/><rect x="22" y="43" width="20" height="4" rx="2" fill="#e2e8f0"/><rect x="6" y="27" width="6" height="12" rx="3" fill="#475569"/><rect x="52" y="27" width="6" height="12" rx="3" fill="#475569"/></svg>`;

const heartSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path d="M32 54C12 40 6 29 6 20a13 13 0 0 1 26-3 13 13 0 0 1 26 3c0 9-6 20-26 34z" fill="#ef4444" stroke="#b91c1c" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 14a7 7 0 0 0-7 7c0 3 1 6 4 9" fill="none" stroke="#fecaca" stroke-width="3" stroke-linecap="round"/></svg>`;

const coffeeSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path d="M22 10c0 4 4 4 4 8M32 8c0 4 4 4 4 8M42 10c0 4 4 4 4 8" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/><path d="M14 24h32v18a12 12 0 0 1-12 12H26a12 12 0 0 1-12-12V24z" fill="#f8fafc" stroke="#334155" stroke-width="2.5"/><path d="M46 28h5a5 5 0 0 1 0 10h-5" fill="none" stroke="#334155" stroke-width="2.5"/><rect x="17" y="27" width="26" height="5" rx="2" fill="#78350f"/><rect x="10" y="54" width="44" height="4" rx="2" fill="#475569"/></svg>`;

const catSvg = pixelGridToSvg([
  '.#........#.',
  '.###....###.',
  '.##########.',
  '.#W#OOOO#W#.',
  '.##K#OO#K##.',
  '.####PP####.',
  '..########..',
  '.##########.',
  '.###.##.###.',
  '..##....##..',
], { '#': '#f59e0b', 'O': '#fde68a', 'W': '#ffffff', 'K': '#0f172a', 'P': '#f472b6' }, 5, 'Gatinho pixel');

const trophySvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path d="M18 12h28v16a14 14 0 0 1-28 0V12z" fill="#facc15" stroke="#ca8a04" stroke-width="2.5"/><path d="M18 16h-7a6 6 0 0 0 7 10M46 16h7a6 6 0 0 1-7 10" fill="none" stroke="#ca8a04" stroke-width="2.5"/><rect x="28" y="42" width="8" height="8" fill="#eab308"/><rect x="18" y="50" width="28" height="6" rx="2" fill="#ca8a04"/><path d="M24 16v12a8 8 0 0 0 4 7" fill="none" stroke="#fef9c3" stroke-width="3" stroke-linecap="round"/></svg>`;

const heroStudioSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" width="480" height="300"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e293b"/></linearGradient><linearGradient id="g2" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2563eb"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient></defs><rect width="480" height="300" rx="18" fill="url(#g1)"/><circle cx="46" cy="36" r="6" fill="#ef4444"/><circle cx="68" cy="36" r="6" fill="#f59e0b"/><circle cx="90" cy="36" r="6" fill="#22c55e"/><rect x="34" y="64" width="180" height="196" rx="10" fill="#1e293b" stroke="#334155"/><rect x="50" y="86" width="110" height="10" rx="5" fill="#38bdf8"/><rect x="50" y="108" width="140" height="8" rx="4" fill="#475569"/><rect x="50" y="126" width="124" height="8" rx="4" fill="#475569"/><rect x="50" y="152" width="146" height="62" rx="8" fill="#0f172a"/><rect x="64" y="168" width="84" height="8" rx="4" fill="#22c55e"/><rect x="64" y="186" width="112" height="8" rx="4" fill="#60a5fa"/><rect x="234" y="64" width="212" height="92" rx="10" fill="#1e293b" stroke="#334155"/><path d="M254 134l32-28 28 16 42-34 38 22 32-18" fill="none" stroke="url(#g2)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="234" y="172" width="100" height="88" rx="10" fill="url(#g2)"/><rect x="346" y="172" width="100" height="88" rx="10" fill="#1e293b" stroke="#334155"/><rect x="364" y="196" width="64" height="10" rx="5" fill="#f8fafc"/><rect x="364" y="218" width="46" height="8" rx="4" fill="#64748b"/><rect x="364" y="236" width="56" height="8" rx="4" fill="#38bdf8"/></svg>`;

export const SVG_ASSETS = [
  ['dino_runner', 'Dinossauro Corredor', 'Jogos', 'dino dinossauro chrome trex corredor sprite', 64, 64, dinoStandSvg, 'Sprite pixel-art do dinossauro compilado em retângulos SVG e Base64.'],
  ['dino_duck', 'Dinossauro Abaixado', 'Jogos', 'dino dinossauro abaixado agachar sprite', 80, 48, dinoDuckSvg, 'Sprite do dinossauro agachado para desviar de pterodáctilos.'],
  ['cactus_small', 'Cacto do Deserto', 'Jogos', 'cacto deserto obstaculo dino', 40, 48, cactusSvg, 'Obstáculo de cacto vetorial feito com retângulos SVG.'],
  ['pterodactyl', 'Pterodáctilo', 'Jogos', 'pterodactilo passaro dino obstaculo voando', 64, 32, pteroSvg, 'Inimigo voador do jogo do dino em pixel-art SVG.'],
  ['snake_apple', 'Maçã Pixel', 'Jogos', 'maca fruta cobra snake pixel', 60, 50, appleSvg, 'Maçã brilhante para o jogo da cobrinha.'],
  ['flappy_bird', 'Pássaro Flappy', 'Jogos', 'flappy passaro bird sprite voar', 64, 36, flappySvg, 'Sprite colorido do pássaro em pixel-art SVG.'],
  ['spaceship', 'Nave Espacial', 'Jogos', 'nave espaco space invaders laser', 56, 40, shipSvg, 'Nave do jogador com propulsores em pixel-art SVG.'],
  ['alien_bug', 'Alienígena', 'Jogos', 'alien alienigena monstro invasor', 44, 32, alienSvg, 'Sprite clássico de invasor espacial em SVG.'],
  ['rocket_launch', 'Foguete Vetorial', 'Ilustrações', 'foguete espaco startup lancamento', 64, 64, rocketSvg, 'Ilustração geométrica de foguete decolando.'],
  ['star_gold', 'Estrela Dourada', 'Ícones', 'estrela ouro premio ponto memoria', 64, 64, starSvg, 'Estrela poligonal para placares e jogo da memória.'],
  ['gem_diamond', 'Diamante Azul', 'Ícones', 'diamante joia cristal memoria', 64, 64, gemSvg, 'Gema facetada em polígonos SVG.'],
  ['robot_head', 'Robô Amigável', 'Personagens', 'robo ia tecnologia memoria avatar', 64, 64, robotSvg, 'Cabeça de robô vetorial para avatares e jogos.'],
  ['heart_icon', 'Coração Vida', 'Ícones', 'coracao vida saude amor memoria', 64, 64, heartSvg, 'Ícone de coração para medidores de vida e favoritos.'],
  ['coffee_cup', 'Xícara de Café', 'Ilustrações', 'cafe xicara pausa pomodoro memoria', 64, 64, coffeeSvg, 'Xícara fumegante em SVG leve.'],
  ['cat_pixel', 'Gatinho Pixel', 'Personagens', 'gato gatinho pet pixel memoria', 60, 50, catSvg, 'Gatinho laranja em matriz de pixels SVG.'],
  ['trophy_cup', 'Troféu Campeão', 'Ícones', 'trofeu recorde vitoria placar', 64, 64, trophySvg, 'Troféu dourado para telas de vitória e recordes.'],
  ['hero_studio', 'Painel Ilustrativo', 'Ilustrações', 'hero banner landing painel dashboard', 480, 300, heroStudioSvg, 'Banner vetorial completo com gradientes SVG para landing pages.'],
].map(([key, name, cat, kw, w, h, svg, desc]) => ({
  asset_key: key,
  display_name: name,
  category: cat,
  keywords: kw,
  width: w,
  height: h,
  svg_markup: svg,
  data_uri_base64: toBase64DataUri(svg),
  description: desc,
}));
