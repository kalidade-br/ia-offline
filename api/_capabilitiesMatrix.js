// Forja — Matriz Transparente de Capacidades (O que faz hoje × O que está na fila)
// Pure ES Module — usada na aba Capacidades do app e na documentação da API.

export const CAPABILITIES_MATRIX = [
  // JOGOS & MECÂNICAS
  { id: 'gameover_patch', category: 'Jogos & Mecânicas', title: 'Colocar Tela de Game Over em jogo de tiro ou qualquer jogo', status: 'done', prompt: 'coloca tela de game over' },
  { id: 'start_menu', category: 'Jogos & Mecânicas', title: 'Injetar Menu Inicial com botão Jogar e recorde salvo', status: 'done', prompt: 'coloca menu inicial' },
  { id: 'high_score', category: 'Jogos & Mecânicas', title: 'Adicionar Recorde (High Score) em localStorage', status: 'done', prompt: 'adiciona recorde' },
  { id: 'explosions_shake', category: 'Jogos & Mecânicas', title: 'Injetar explosões, partículas e screen shake', status: 'done', prompt: 'adiciona explosões e screen shake' },
  { id: 'super_bomb', category: 'Jogos & Mecânicas', title: 'Super Bomba / Ataque Especial (tecla B) no jogo de tiro', status: 'done', prompt: 'adiciona super bomba' },
  { id: 'boss_patch', category: 'Jogos & Mecânicas', title: 'Adicionar Chefão (Boss) com barra de vida', status: 'done', prompt: 'coloca chefe (boss)' },
  { id: 'lives_infinite', category: 'Jogos & Mecânicas', title: 'Vida ilimitada / Modo imortal em qualquer jogo', status: 'done', prompt: 'coloque vida ilimitada' },
  { id: 'pause_system', category: 'Jogos & Mecânicas', title: 'Botão e atalho de Pausa (tecla P)', status: 'done', prompt: 'adiciona botão de pausa' },
  { id: 'mobile_controls', category: 'Jogos & Mecânicas', title: 'Controles Touch Mobile (D-pad + Ação)', status: 'done', prompt: 'adiciona controle mobile' },
  { id: 'fps_meter', category: 'Jogos & Mecânicas', title: 'Contador de FPS em tempo real', status: 'done', prompt: 'adiciona contador de fps' },
  { id: 'timer_hud', category: 'Jogos & Mecânicas', title: 'Cronômetro (mm:ss) na tela', status: 'done', prompt: 'adiciona cronômetro' },
  { id: 'mp3_defeat_bgm', category: 'Áudio & Configurações', title: 'Tocar arquivo MP3/WAV/OGG na derrota, vitória, tiro, pulo, moeda ou música de fundo em loop (com unlock autoplay e seletor local)', status: 'done', prompt: 'quando for derrotado quero que toque o arquivo f.mp3' },
  { id: 'bgm_loop_player', category: 'Áudio & Configurações', title: 'Adicionar música de fundo (x.mp3) em loop com volume, mudo e pausa automática ao trocar de aba', status: 'done', prompt: 'adiciona uma música x.mp3' },
  { id: 'game_settings', category: 'Áudio & Configurações', title: 'Painel de Configurações (⚙ Config): Setas/WASD, D-Pad mobile (48px), Mouse, Gamepad USB/Bluetooth, dificuldade, volume e acessibilidade', status: 'done', prompt: 'coloca configurações no jogo' },
  { id: 'wasd_dash_gp', category: 'Áudio & Configurações', title: 'Mecânicas de movimentação extras (WASD, Dash com Shift, Gamepad API)', status: 'done', prompt: 'adiciona movimentação com wasd e gamepad' },

  // NOVOS JOGOS & GERADOR UNIVERSAL ("QUALQUER COISA")
  { id: 'metal_slug_game', category: 'Jogos Novos (Universal)', title: 'Jogo estilo Metal Slug (Run & Gun com tanque, soldados, granadas e boss)', status: 'done', prompt: 'faz um jogo estilo metal slug no deserto' },
  { id: 'absurd_games', category: 'Jogos Novos (Universal)', title: 'Qualquer jogo "nada a ver" (ex.: pombo jogando pizza em marcianos)', status: 'done', prompt: 'faz um jogo de pombo jogando pizza em marcianos' },
  { id: 'arena_horde', category: 'Jogos Novos (Universal)', title: 'Sobrevivência em arena 360° (zumbis / vampiros / horda)', status: 'done', prompt: 'faz um jogo de sobrevivência contra zumbis' },
  { id: 'platformer_any', category: 'Jogos Novos (Universal)', title: 'Plataforma com tema livre (capivara ninja, pirata, cavaleiro, robô)', status: 'done', prompt: 'faz um jogo de plataforma de capivara ninja' },
  { id: 'racer_any', category: 'Jogos Novos (Universal)', title: 'Corrida arcade de carro, moto, barco ou nave com nitro', status: 'done', prompt: 'faz um jogo de corrida de moto neon' },
  { id: 'catcher_any', category: 'Jogos Novos (Universal)', title: 'Jogo de pegar itens e desviar (sushi, pizza, moedas, frutas)', status: 'done', prompt: 'faz um jogo de pegar sushi voador' },
  { id: 'three_3d', category: 'Jogos Novos (Universal)', title: 'Jogos 3D com Three.js (runner, arena, nave, ilha)', status: 'done', prompt: 'faz um jogo 3d de corrida neon' },

  // FÁBRICA DE SVG & ASSETS
  { id: 'svg_factory', category: 'Sprites SVG & Assets', title: 'Fábrica Combinatória HD SVG (100 arquétipos, +107 milhões de combinações, sprites multi-tom 22 cores estilo Metal Slug/Tarma/SV-001/Dragão e export PNG HD)', status: 'done', prompt: 'me manda um svg de soldado tarma 512px' },
  { id: 'img_base64_place', category: 'Sprites SVG & Assets', title: 'Upload/Ctrl+V de imagem → Base64 e aplicar no fundo, player, inimigo, logo/favicon ou banner do jogo', status: 'done', prompt: 'coloque o fundo do jogo com essa imagem' },
  { id: 'png_to_svg_hd', category: 'Sprites SVG & Assets', title: 'Conversor PNG/JPG → SVG Pixel HD (grade 24×24, 32×32 ou 48×48) no Estúdio de Assets', status: 'done', prompt: 'me manda um svg de commando 512px' },
  { id: 'svg_direct_inject', category: 'Sprites SVG & Assets', title: 'Pedir qualquer SVG pelo chat ou injetar direto no jogo aberto', status: 'done', prompt: 'adiciona um svg de tanque metal slug no jogo' },
  { id: 'svg_recolor', category: 'Sprites SVG & Assets', title: 'Recolorir SVGs dentro de arquivos HTML enviados', status: 'done', prompt: 'muda a cor do svg para vermelho' },

  // CÓDIGO, ARQUIVOS GRANDES & PADRÕES WEB
  { id: 'single_file_bundle', category: 'Código & Arquivos Grandes', title: 'Juntar HTML + CSS + JS em um único arquivo index.html', status: 'done', prompt: 'faz em unico arquivo index.html' },
  { id: 'large_html_1mb', category: 'Código & Arquivos Grandes', title: 'Analisar, explicar e editar HTML de 1MB–8MB+ sem corromper Base64', status: 'done', prompt: 'explica meu HTML completo' },
  { id: 'explain_lines', category: 'Código & Arquivos Grandes', title: 'Explicar linha específica ou intervalo de linhas', status: 'done', prompt: 'explica da linha 1 a 20' },
  { id: 'modern_html5', category: 'Código & Arquivos Grandes', title: 'Base moderna HTML5/CSS/JS/AVIF (Popover, <dialog>, @starting-style, :has)', status: 'done', prompt: 'o que é popover api?' },
  { id: 'lazy_img', category: 'Código & Arquivos Grandes', title: 'Otimizar todas as <img> com loading="lazy" e decoding="async"', status: 'done', prompt: 'nas imagens adiciona loading lazy' },
  { id: 'meta_seo', category: 'Código & Arquivos Grandes', title: 'Inserir meta tags SEO no <head>', status: 'done', prompt: 'adiciona meta seo' },

  // SCRIPTS & BOOKMARKLETS
  { id: 'mp4_script', category: 'Scripts & Bookmarklets', title: 'Script/Bookmarklet para baixar MP4 da página', status: 'done', prompt: 'cria um javascript que baixa o mp4 da página' },
  { id: 'html_script', category: 'Scripts & Bookmarklets', title: 'Script/Bookmarklet para baixar o HTML da página', status: 'done', prompt: 'cria um javascript que baixa o html da página' },
  { id: 'csv_script', category: 'Scripts & Bookmarklets', title: 'Exportar tabelas HTML para CSV (UTF-8 PT-BR)', status: 'done', prompt: 'cria um javascript que exporta tabelas para csv' },
  { id: 'unlock_copy', category: 'Scripts & Bookmarklets', title: 'Desbloquear copiar / botão direito em páginas', status: 'done', prompt: 'cria um javascript para desbloquear copiar e botão direito' },

  // LIMITAÇÕES HONESTAS / ROADMAP (o que ainda NÃO faz 100% offline)
  { id: 'road_multiplayer', category: 'Roadmap (Ainda não faz)', title: 'Multiplayer online em tempo real com servidor WebSocket pronto', status: 'planned', prompt: '' },
  { id: 'road_backend_auth', category: 'Roadmap (Ainda não faz)', title: 'Backend real com banco PostgreSQL e login JWT completo em produção', status: 'planned', prompt: '' },
  { id: 'road_audio_mp3', category: 'Roadmap (Ainda não faz)', title: 'Geração de música/voz realista em MP3 (usa apenas Web Audio sintetizado)', status: 'planned', prompt: '' },
  { id: 'road_raster_photo', category: 'Roadmap (Ainda não faz)', title: 'Gerar fotografias realistas em PNG/AVIF (gera pixel-art e SVG vetorial em código)', status: 'planned', prompt: '' },
  { id: 'road_mobile_apk', category: 'Roadmap (Ainda não faz)', title: 'Compilar APK Android ou IPA iOS nativo diretamente no navegador', status: 'planned', prompt: '' },
  { id: 'road_tilemap_editor', category: 'Roadmap (Ainda não faz)', title: 'Editor visual de fases/tilemaps exportável para JSON', status: 'planned', prompt: '' },
  { id: 'road_rpg_dialogue', category: 'Roadmap (Ainda não faz)', title: 'RPG longo com árvore de diálogos, inventário completo e salvamento em nuvem', status: 'planned', prompt: '' },
  { id: 'road_physics_box2d', category: 'Roadmap (Ainda não faz)', title: 'Física de corpos rígidos estilo Box2D/Angry Birds com colisões de polígonos', status: 'planned', prompt: '' },
];
