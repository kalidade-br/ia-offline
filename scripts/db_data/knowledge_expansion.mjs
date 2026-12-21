// Conhecimento ampliado de HTML5/CSS3/JS, termos de programação e variantes de componentes
// em português para transformar o forjadb_pt.db em um banco local completo (~4–5 MB).

export const EXTRA_DEV_LEXICON = [
  // Hello World / Básico / Saudações
  ['hello', 'hello', 'INTERJ', 'APP_HELLO', 18],
  ['world', 'world', 'NOUN', 'APP_HELLO', 18],
  ['word', 'world', 'NOUN', 'APP_HELLO', 16],
  ['helloworld', 'hello world', 'NOUN', 'APP_HELLO', 20],
  ['ola', 'olá', 'INTERJ', 'APP_HELLO', 14],
  ['olá', 'olá', 'INTERJ', 'APP_HELLO', 14],
  ['oi', 'oi', 'INTERJ', 'APP_HELLO', 12],
  ['mundo', 'mundo', 'NOUN', 'APP_HELLO', 15],
  ['saudacao', 'saudação', 'NOUN', 'APP_HELLO', 12],
  ['saudação', 'saudação', 'NOUN', 'APP_HELLO', 12],
  ['bemvindo', 'bem-vindo', 'INTERJ', 'APP_HELLO', 10],
  ['basica', 'básico', 'ADJ', 'MOD_SIMPLE', 7],
  ['inicial', 'inicial', 'ADJ', 'APP_HELLO', 8],
  ['exemplo', 'exemplo', 'NOUN', 'APP_HELLO', 6],
  ['em', 'em', 'PREP', null, 3],

  // Contador
  ['contador', 'contador', 'NOUN', 'APP_COUNTER', 16],
  ['clique', 'clique', 'NOUN', 'APP_COUNTER', 13],
  ['cliques', 'cliques', 'NOUN', 'APP_COUNTER', 14],
  ['clicar', 'clicar', 'VERB', 'APP_COUNTER', 10],
  ['click', 'clique', 'NOUN', 'APP_COUNTER', 13],
  ['counter', 'contador', 'NOUN', 'APP_COUNTER', 15],

  // Relógio Digital
  ['relogio', 'relógio', 'NOUN', 'APP_CLOCK', 16],
  ['relógio', 'relógio', 'NOUN', 'APP_CLOCK', 16],
  ['clock', 'relógio', 'NOUN', 'APP_CLOCK', 15],
  ['digital', 'digital', 'ADJ', 'APP_CLOCK', 8],
  ['hora', 'hora', 'NOUN', 'APP_CLOCK', 12],
  ['horas', 'horas', 'NOUN', 'APP_CLOCK', 12],
  ['data', 'data', 'NOUN', 'APP_CLOCK', 9],
  ['agora', 'agora', 'ADV', 'APP_CLOCK', 7],

  // Login / Cadastro
  ['login', 'login', 'NOUN', 'APP_LOGIN', 17],
  ['signin', 'login', 'NOUN', 'APP_LOGIN', 16],
  ['signup', 'cadastro', 'NOUN', 'APP_LOGIN', 16],
  ['entrar', 'entrar', 'VERB', 'APP_LOGIN', 10],
  ['cadastro', 'cadastro', 'NOUN', 'APP_LOGIN', 14],
  ['autenticacao', 'autenticação', 'NOUN', 'APP_LOGIN', 15],
  ['autenticação', 'autenticação', 'NOUN', 'APP_LOGIN', 15],
  ['conta', 'conta', 'NOUN', 'APP_LOGIN', 9],

  // Currículo / Portfólio / Bio
  ['curriculo', 'currículo', 'NOUN', 'APP_PORTFOLIO', 16],
  ['currículo', 'currículo', 'NOUN', 'APP_PORTFOLIO', 16],
  ['cv', 'currículo', 'NOUN', 'APP_PORTFOLIO', 16],
  ['portfolio', 'portfólio', 'NOUN', 'APP_PORTFOLIO', 16],
  ['portfólio', 'portfólio', 'NOUN', 'APP_PORTFOLIO', 16],
  ['linktree', 'links', 'NOUN', 'APP_BIO', 17],
  ['bio', 'bio', 'NOUN', 'APP_BIO', 16],
  ['links', 'links', 'NOUN', 'APP_BIO', 14],
  ['redes', 'redes', 'NOUN', 'APP_BIO', 9],
  ['instagram', 'instagram', 'NOUN', 'APP_BIO', 10],
  ['youtube', 'youtube', 'NOUN', 'APP_BIO', 10],

  // Jokenpô
  ['pedra', 'pedra', 'NOUN', 'APP_RPS', 15],
  ['papel', 'papel', 'NOUN', 'APP_RPS', 12],
  ['tesoura', 'tesoura', 'NOUN', 'APP_RPS', 15],
  ['jokenpo', 'jokenpô', 'NOUN', 'APP_RPS', 18],
  ['jokenpô', 'jokenpô', 'NOUN', 'APP_RPS', 18],

  // Sorteador / Dado / Moeda
  ['sorteador', 'sorteador', 'NOUN', 'APP_DICE', 17],
  ['sortear', 'sortear', 'VERB', 'APP_DICE', 16],
  ['sorteio', 'sorteio', 'NOUN', 'APP_DICE', 16],
  ['dado', 'dado', 'NOUN', 'APP_DICE', 14],
  ['dados', 'dados', 'NOUN', 'APP_DICE', 11],
  ['moeda', 'moeda', 'NOUN', 'APP_DICE', 14],
  ['cara', 'cara', 'NOUN', 'APP_DICE', 10],
  ['coroa', 'coroa', 'NOUN', 'APP_DICE', 13],
  ['roleta', 'roleta', 'NOUN', 'APP_DICE', 15],
  ['aleatorio', 'aleatório', 'ADJ', 'APP_DICE', 13],
  ['aleatório', 'aleatório', 'ADJ', 'APP_DICE', 13],
  ['d20', 'd20', 'NOUN', 'APP_DICE', 16],
  ['d6', 'd6', 'NOUN', 'APP_DICE', 15],

  // Loja / Carrinho
  ['loja', 'loja', 'NOUN', 'APP_STORE', 17],
  ['ecommerce', 'loja', 'NOUN', 'APP_STORE', 18],
  ['e-commerce', 'loja', 'NOUN', 'APP_STORE', 18],
  ['carrinho', 'carrinho', 'NOUN', 'APP_STORE', 16],
  ['comprar', 'comprar', 'VERB', 'APP_STORE', 12],
  ['produto', 'produto', 'NOUN', 'APP_STORE', 12],
  ['produtos', 'produtos', 'NOUN', 'APP_STORE', 13],
  ['vitrine', 'vitrine', 'NOUN', 'APP_STORE', 14],
  ['shop', 'loja', 'NOUN', 'APP_STORE', 16],
  ['store', 'loja', 'NOUN', 'APP_STORE', 16],

  // Cardápio / Restaurante
  ['cardapio', 'cardápio', 'NOUN', 'APP_MENU', 17],
  ['cardápio', 'cardápio', 'NOUN', 'APP_MENU', 17],
  ['restaurante', 'restaurante', 'NOUN', 'APP_MENU', 16],
  ['lanchonete', 'lanchonete', 'NOUN', 'APP_MENU', 16],
  ['pizza', 'pizza', 'NOUN', 'APP_MENU', 15],
  ['pizzaria', 'pizzaria', 'NOUN', 'APP_MENU', 16],
  ['hamburguer', 'hambúrguer', 'NOUN', 'APP_MENU', 15],
  ['hamburgueria', 'hamburgueria', 'NOUN', 'APP_MENU', 16],
  ['menu', 'menu', 'NOUN', 'APP_MENU', 10],
  ['comida', 'comida', 'NOUN', 'APP_MENU', 11],
  ['bebida', 'bebida', 'NOUN', 'APP_MENU', 10],

  // 2048, Forca, Campo Minado
  ['2048', '2048', 'NOUN', 'APP_2048', 20],
  ['forca', 'forca', 'NOUN', 'APP_HANGMAN', 17],
  ['adivinhar', 'adivinhar', 'VERB', 'APP_HANGMAN', 12],
  ['minado', 'minado', 'ADJ', 'APP_MINES', 18],
  ['mina', 'mina', 'NOUN', 'APP_MINES', 14],
  ['minas', 'minas', 'NOUN', 'APP_MINES', 14],
  ['bomba', 'bomba', 'NOUN', 'APP_MINES', 12],
  ['minesweeper', 'campo minado', 'NOUN', 'APP_MINES', 18],

  // Hábitos, Paleta, Bateria, Flashcards, Blog, Tabuada
  ['habito', 'hábito', 'NOUN', 'APP_HABITS', 16],
  ['hábito', 'hábito', 'NOUN', 'APP_HABITS', 16],
  ['habitos', 'hábitos', 'NOUN', 'APP_HABITS', 16],
  ['hábitos', 'hábitos', 'NOUN', 'APP_HABITS', 16],
  ['rotina', 'rotina', 'NOUN', 'APP_HABITS', 14],
  ['paleta', 'paleta', 'NOUN', 'APP_PALETTE', 16],
  ['gradiente', 'gradiente', 'NOUN', 'APP_PALETTE', 16],
  ['degrade', 'gradiente', 'NOUN', 'APP_PALETTE', 15],
  ['degradê', 'gradiente', 'NOUN', 'APP_PALETTE', 15],
  ['cores', 'cores', 'NOUN', 'APP_PALETTE', 13],
  ['hex', 'hex', 'NOUN', 'APP_PALETTE', 13],
  ['bateria', 'bateria', 'NOUN', 'APP_DRUM', 16],
  ['drum', 'bateria', 'NOUN', 'APP_DRUM', 16],
  ['pad', 'pad', 'NOUN', 'APP_DRUM', 13],
  ['pads', 'pads', 'NOUN', 'APP_DRUM', 14],
  ['batida', 'batida', 'NOUN', 'APP_DRUM', 14],
  ['beat', 'batida', 'NOUN', 'APP_DRUM', 14],
  ['flashcard', 'flashcard', 'NOUN', 'APP_FLASH', 18],
  ['flashcards', 'flashcards', 'NOUN', 'APP_FLASH', 18],
  ['revisar', 'revisar', 'VERB', 'APP_FLASH', 11],
  ['blog', 'blog', 'NOUN', 'APP_BLOG', 17],
  ['artigo', 'artigo', 'NOUN', 'APP_BLOG', 14],
  ['artigos', 'artigos', 'NOUN', 'APP_BLOG', 14],
  ['noticia', 'notícia', 'NOUN', 'APP_BLOG', 13],
  ['noticias', 'notícias', 'NOUN', 'APP_BLOG', 13],
  ['post', 'post', 'NOUN', 'APP_BLOG', 13],
  ['tabuada', 'tabuada', 'NOUN', 'APP_TABUADA', 18],
  ['multiplicacao', 'multiplicação', 'NOUN', 'APP_TABUADA', 15],
  ['multiplicação', 'multiplicação', 'NOUN', 'APP_TABUADA', 15],
  ['multiplicar', 'multiplicar', 'VERB', 'APP_TABUADA', 14],

  // Termos em inglês comuns em prompts de código para não confundirem com jogos
  ['app', 'aplicativo', 'NOUN', 'CAT_APP', 7],
  ['page', 'página', 'NOUN', 'CAT_APP', 5],
  ['web', 'web', 'NOUN', 'CAT_APP', 4],
  ['button', 'botão', 'NOUN', 'CAT_APP', 5],
  ['card', 'cartão', 'NOUN', 'CAT_APP', 4],
  ['form', 'formulário', 'NOUN', 'BLOCK_FORM', 10],
  ['table', 'tabela', 'NOUN', 'BLOCK_TABLE', 10],
  ['chart', 'gráfico', 'NOUN', 'BLOCK_CHART', 10],
  ['list', 'lista', 'NOUN', 'BLOCK_LIST', 9],
  ['notes', 'notas', 'NOUN', 'APP_NOTES', 14],
  ['timer', 'timer', 'NOUN', 'APP_TIMER', 14],
  ['stopwatch', 'cronômetro', 'NOUN', 'APP_TIMER', 14],
  ['calc', 'calculadora', 'NOUN', 'APP_CALC', 14],
  ['calculator', 'calculadora', 'NOUN', 'APP_CALC', 15],
  ['paint', 'paint', 'NOUN', 'APP_PAINT', 15],
  ['draw', 'desenhar', 'VERB', 'APP_PAINT', 13],
  ['drawing', 'desenho', 'NOUN', 'APP_PAINT', 13],
  ['piano', 'piano', 'NOUN', 'APP_PIANO', 15],
  ['quiz', 'quiz', 'NOUN', 'APP_QUIZ', 15],
  ['memory', 'memória', 'NOUN', 'APP_MEMORY', 14],
  ['converter', 'conversor', 'NOUN', 'APP_CONVERTER', 15],
  ['password', 'senha', 'NOUN', 'APP_CONVERTER', 14],
  ['simple', 'simples', 'ADJ', 'MOD_SIMPLE', 6],
  ['basic', 'básico', 'ADJ', 'MOD_SIMPLE', 6],
  ['clean', 'limpo', 'ADJ', 'THEME_LIGHT', 6],
  ['modern', 'moderno', 'ADJ', 'THEME_INDIGO', 6],
  ['blue', 'azul', 'ADJ', 'THEME_OCEAN', 9],
  ['green', 'verde', 'ADJ', 'THEME_EMERALD', 9],
  ['orange', 'laranja', 'ADJ', 'THEME_SUNSET', 9],
  ['purple', 'roxo', 'ADJ', 'THEME_INDIGO', 9],
  ['red', 'vermelho', 'ADJ', 'THEME_SUNSET', 8],
];

export const EXTRA_AUTOCOMPLETE = [
  ['hel', 'hello world em html simples e interativo', 'Básico', 'hello_world', 105],
  ['hello', 'hello world com troca de idioma e cor', 'Básico', 'hello_world', 110],
  ['ola', 'olá mundo em html, css e javascript', 'Básico', 'hello_world', 104],
  ['faz', 'fazer hello world simples em html', 'Básico', 'hello_world', 96],
  ['faz', 'fazer contador de cliques com botão +1 e -1', 'Básico', 'click_counter', 94],
  ['faz', 'fazer relógio digital com data em tempo real', 'Ferramentas', 'digital_clock', 93],
  ['faz', 'fazer tela de login e cadastro completa', 'Sites', 'login_page', 92],
  ['faz', 'fazer mini loja virtual com carrinho', 'Sites', 'ecommerce_mini', 91],
  ['faz', 'fazer cardápio digital de restaurante', 'Sites', 'restaurant_menu', 90],
  ['faz', 'fazer jogo 2048 em html', 'Jogos', 'game_2048', 89],
  ['faz', 'fazer jogo da forca em português', 'Jogos', 'hangman_pt', 88],
  ['faz', 'fazer campo minado 8x8', 'Jogos', 'minesweeper', 87],
  ['faz', 'fazer bateria eletrônica com pads web audio', 'Áudio', 'drum_machine', 86],
  ['cont', 'contador de cliques com salvamento local', 'Básico', 'click_counter', 95],
  ['rel', 'relógio digital 24h com data completa', 'Ferramentas', 'digital_clock', 94],
  ['log', 'tela de login e cadastro com validação', 'Sites', 'login_page', 95],
  ['cur', 'currículo e portfólio pronto para imprimir pdf', 'Sites', 'portfolio_cv', 92],
  ['por', 'portfólio e currículo profissional', 'Sites', 'portfolio_cv', 91],
  ['lin', 'página de links estilo linktree para bio', 'Sites', 'link_bio', 90],
  ['ped', 'pedra, papel e tesoura contra cpu', 'Jogos', 'rock_paper_scissors', 92],
  ['jok', 'jokenpô com placar automático', 'Jogos', 'rock_paper_scissors', 92],
  ['sor', 'sorteador de dados, moeda e números', 'Ferramentas', 'coin_dice_roller', 94],
  ['dad', 'rolador de dados d6 e d20 com sorteador', 'Ferramentas', 'coin_dice_roller', 91],
  ['loj', 'mini loja virtual com produtos svg e carrinho', 'Sites', 'ecommerce_mini', 95],
  ['car', 'cardápio digital de restaurante com pedido', 'Sites', 'restaurant_menu', 94],
  ['204', 'jogo 2048 com setas e pontuação', 'Jogos', 'game_2048', 95],
  ['for', 'jogo da forca em português com dicas', 'Jogos', 'hangman_pt', 93],
  ['cam', 'campo minado clássico com bandeira', 'Jogos', 'minesweeper', 93],
  ['hab', 'rastreador de hábitos semanal offline', 'Produtividade', 'habit_tracker', 92],
  ['pal', 'gerador de paletas e gradientes css', 'Criativo', 'color_palette', 92],
  ['bat', 'bateria eletrônica com 8 pads de som', 'Áudio', 'drum_machine', 91],
  ['fla', 'flashcards de estudo com baralho editável', 'Educação', 'flashcards_app', 89],
  ['blo', 'blog com busca de artigos e leitor', 'Sites', 'blog_page', 90],
  ['tab', 'treino de tabuada com acertos e erros', 'Educação', 'tabuada_trainer', 90],
];

// Referência real de tags HTML5, propriedades CSS3 e APIs JavaScript
const HTML_TAGS = [
  ['<!DOCTYPE html>', 'Declaração HTML5', 'Ativa o modo padrão moderno em todos os navegadores.', '<!DOCTYPE html><html lang="pt-BR">...</html>'],
  ['<html lang="pt-BR">', 'Raiz do documento', 'Define o idioma principal para acessibilidade e leitores de tela.', '<html lang="pt-BR"></html>'],
  ['<head>', 'Cabeçalho técnico', 'Contém metadados, título, estilos e configurações da página.', '<head><meta charset="UTF-8"><title>App</title></head>'],
  ['<meta charset="UTF-8">', 'Codificação UTF-8', 'Garante suporte perfeito a acentos do português (ç, ã, é, ô).', '<meta charset="UTF-8" />'],
  ['<meta name="viewport">', 'Escala responsiva', 'Ajusta o layout corretamente em celulares e tablets.', '<meta name="viewport" content="width=device-width, initial-scale=1.0" />'],
  ['<header>', 'Cabeçalho semântico', 'Agrupa logotipo, título e navegação principal.', '<header><h1>Título</h1><nav>...</nav></header>'],
  ['<nav>', 'Navegação', 'Bloco reservado a links principais do site ou aplicativo.', '<nav><a href="#inicio">Início</a></nav>'],
  ['<main>', 'Conteúdo principal', 'Identifica o núcleo único da página para acessibilidade.', '<main><section>...</section></main>'],
  ['<section>', 'Seção temática', 'Divide a página em blocos lógicos com título próprio.', '<section><h2>Recursos</h2></section>'],
  ['<article>', 'Conteúdo independente', 'Ideal para posts de blog, cartões de produto e notícias.', '<article><h3>Título</h3><p>Texto</p></article>'],
  ['<aside>', 'Conteúdo lateral', 'Painel complementar como barra lateral, histórico ou carrinho.', '<aside><h2>Carrinho</h2></aside>'],
  ['<footer>', 'Rodapé', 'Informações finais, créditos e ações secundárias.', '<footer>© 2026 Projeto</footer>'],
  ['<button>', 'Botão interativo', 'Elemento clicável acessível para acionar funções JavaScript.', '<button type="button">Clique aqui</button>'],
  ['<form>', 'Formulário', 'Agrupa campos de entrada e envia dados ao evento submit.', '<form id="f"><input required /><button>Enviar</button></form>'],
  ['<input>', 'Campo de entrada', 'Aceita texto, email, senha, número, cor, data ou range.', '<input type="text" placeholder="Digite..." />'],
  ['<textarea>', 'Área de texto multilinha', 'Ideal para notas, código, mensagens e Markdown.', '<textarea rows="4"></textarea>'],
  ['<select>', 'Menu suspenso', 'Permite escolher uma opção entre vários itens.', '<select><option>Opção A</option></select>'],
  ['<canvas>', 'Tela de desenho 2D', 'Superfície de pixels usada em jogos, gráficos e Paint.', '<canvas width="800" height="400"></canvas>'],
  ['<svg>', 'Gráfico vetorial inline', 'Desenha ícones, logos, gráficos e sprites direto no HTML.', '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#2563eb"/></svg>'],
  ['<img>', 'Imagem / Data URI Base64', 'Carrega fotos ou sprites codificados em Base64 sem arquivo externo.', '<img src="data:image/svg+xml;base64,..." alt="Sprite" />'],
  ['<table>', 'Tabela de dados', 'Exibe registros organizados em linhas e colunas.', '<table><thead><tr><th>Item</th></tr></thead><tbody></tbody></table>'],
  ['<details>', 'Acordeão nativo', 'Abre e fecha respostas (FAQ) sem precisar de JavaScript.', '<details><summary>Pergunta</summary><p>Resposta</p></details>'],
  ['<dialog>', 'Modal nativo', 'Caixa de diálogo acessível sobreposta ao conteúdo.', '<dialog open><p>Mensagem</p></dialog>'],
  ['<progress>', 'Barra de progresso', 'Indica avanço de tarefas ou carregamento.', '<progress value="70" max="100"></progress>'],
];

const CSS_PROPS = [
  ['display: grid', 'Grade 2D CSS', 'Organiza elementos em linhas e colunas responsivas.', 'display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;'],
  ['display: flex', 'Flexbox 1D', 'Alinha botões, cabeçalhos e cartões em linha ou coluna.', 'display: flex; align-items: center; justify-content: space-between; gap: 12px;'],
  ['position: sticky', 'Fixação suave', 'Mantém cabeçalhos ou barras presas ao rolar a página.', 'position: sticky; top: 0; z-index: 10;'],
  ['border-radius', 'Cantos arredondados', 'Suaviza cartões, botões e campos de entrada.', 'border-radius: 14px;'],
  ['box-shadow', 'Elevação sutil', 'Cria profundidade discreta em cartões e modais.', 'box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);'],
  ['var(--primary)', 'Variáveis CSS', 'Centraliza cores do tema para troca instantânea.', ':root { --primary: #2563eb; } button { background: var(--primary); }'],
  ['transition', 'Animação suave', 'Interpola mudanças de cor, opacidade ou escala.', 'transition: transform 0.18s ease, background 0.18s ease;'],
  ['@media', 'Responsividade', 'Adapta colunas e tipografia conforme a largura da tela.', '@media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }'],
  ['font-variant-numeric', 'Números tabulares', 'Alinha dígitos verticalmente em placares e tabelas.', 'font-variant-numeric: tabular-nums;'],
  ['backdrop-filter', 'Desfoque translúcido', 'Efeito de vidro sutil em overlays e barras fixas.', 'backdrop-filter: blur(8px);'],
  ['aspect-ratio', 'Proporção fixa', 'Mantém quadrados perfeitos em tabuleiros e cartões.', 'aspect-ratio: 1 / 1;'],
  ['image-rendering', 'Nitidez pixel-art', 'Evita borrão ao ampliar sprites pixel-art em Canvas/SVG.', 'image-rendering: pixelated;'],
];

const JS_APIS = [
  ['localStorage', 'Persistência offline', 'Guarda recordes, notas, tarefas e configurações no navegador.', 'localStorage.setItem("chave", JSON.stringify(dados));'],
  ['AudioContext', 'Síntese de som Web Audio', 'Gera efeitos de pulo, bateria, piano e alertas sem MP3.', 'const ac = new AudioContext(); const o = ac.createOscillator();'],
  ['requestAnimationFrame', 'Loop 60fps para jogos', 'Atualiza animações sincronizadas com o monitor.', 'function loop() { update(); draw(); requestAnimationFrame(loop); }'],
  ['getContext("2d")', 'Desenho em Canvas', 'Desenha formas, sprites Base64, textos e fundos.', 'const ctx = canvas.getContext("2d"); ctx.fillRect(0, 0, 100, 100);'],
  ['crypto.getRandomValues', 'Aleatoriedade segura', 'Ideal para geradores de senhas fortes offline.', 'const arr = new Uint32Array(16); crypto.getRandomValues(arr);'],
  ['URL.createObjectURL', 'Download local de arquivos', 'Permite baixar HTML, Markdown, CSV, PNG e ZIP direto do navegador.', 'const url = URL.createObjectURL(new Blob([texto]));'],
  ['btoa()', 'Codificação Base64', 'Converte código SVG em string Base64 para usar em <img>.', 'const uri = "data:image/svg+xml;base64," + btoa(svgMarkup);'],
  ['addEventListener', 'Eventos interativos', 'Responde a cliques, teclado, toque e arrastar-e-soltar.', 'btn.addEventListener("click", () => console.log("ok"));'],
  ['querySelector', 'Seleção DOM', 'Encontra elementos HTML via seletor CSS.', 'const el = document.querySelector("#meuBotao");'],
];

const THEME_PALETTES = [
  ['claro_azul', 'Claro Azul', '#2563eb', '#0ea5e9', '#f8fafc', '#ffffff', '#0f172a'],
  ['noturno_ceu', 'Noturno Céu', '#38bdf8', '#6366f1', '#0f172a', '#1e293b', '#f1f5f9'],
  ['esmeralda', 'Verde Esmeralda', '#059669', '#10b981', '#f0fdf4', '#ffffff', '#064e3b'],
  ['oceano', 'Azul Oceano', '#0284c7', '#06b6d4', '#f0f9ff', '#ffffff', '#0c4a6e'],
  ['por_do_sol', 'Pôr do Sol', '#ea580c', '#f59e0b', '#fff7ed', '#ffffff', '#431407'],
  ['indigo', 'Índigo Moderno', '#4f46e5', '#818cf8', '#f8fafc', '#ffffff', '#0f172a'],
  ['retro', 'Retrô Clássico', '#334155', '#475569', '#f1f5f9', '#ffffff', '#1e293b'],
  ['grafite', 'Grafite Escuro', '#60a5fa', '#a78bfa', '#171717', '#262626', '#f5f5f5'],
  ['vinho', 'Vinho Editorial', '#9f1239', '#e11d48', '#fff1f2', '#ffffff', '#4c0519'],
  ['floresta', 'Floresta Escura', '#34d399', '#10b981', '#064e3b', '#065f46', '#ecfdf5'],
  ['ambar', 'Âmbar Quente', '#d97706', '#f59e0b', '#fffbeb', '#ffffff', '#451a03'],
  ['ardosia', 'Ardósia Neutra', '#0f172a', '#475569', '#f8fafc', '#ffffff', '#0f172a'],
];

const COMPONENT_PATTERNS = [
  ['hero', 'Seção Hero', 'Bloco inicial com título forte, subtítulo, botão principal e destaque visual.'],
  ['navbar', 'Barra de Navegação', 'Cabeçalho limpo com logotipo, links de seção e ação principal.'],
  ['card', 'Cartão de Conteúdo', 'Cartão com borda suave, título, resumo e botão opcional.'],
  ['button_primary', 'Botão Primário', 'Botão de chamada para ação com hover suave e foco acessível.'],
  ['button_ghost', 'Botão Secundário', 'Botão com borda fina e fundo transparente para ações auxiliares.'],
  ['form_contact', 'Formulário de Contato', 'Campos nome, e-mail, mensagem e validação nativa HTML5.'],
  ['form_login', 'Formulário de Acesso', 'Campos e-mail e senha com botão alternar visibilidade.'],
  ['table_data', 'Tabela Responsiva', 'Tabela com cabeçalho limpo, alinhamento numérico e rolagem horizontal.'],
  ['kpi_row', 'Faixa de Indicadores', 'Três ou quatro indicadores numéricos com valores tabulares.'],
  ['modal', 'Janela Modal', 'Sobreposição centralizada com botão fechar e tecla Escape.'],
  ['tabs', 'Navegação por Abas', 'Alternador de seções internas com estado ativo claro.'],
  ['accordion', 'Acordeão FAQ', 'Lista de perguntas frequentes expansíveis usando <details>.'],
  ['alert', 'Aviso Contextual', 'Mensagem informativa, de sucesso ou erro com contraste acessível.'],
  ['toast', 'Notificação Discreta', 'Feedback temporário após salvar ou copiar dados.'],
  ['footer', 'Rodapé Institucional', 'Direitos autorais, links rápidos e resumo do site.'],
  ['gallery', 'Grade de Galeria', 'Grid responsivo de imagens ou sprites SVG/Base64.'],
  ['pricing', 'Grade de Planos', 'Comparação clara de pacotes com alternância mensal/anual.'],
  ['search_bar', 'Barra de Busca', 'Campo de pesquisa instantânea com filtro local.'],
  ['sidebar', 'Barra Lateral', 'Painel de navegação vertical recolhível estilo IDE/chat.'],
  ['empty_state', 'Estado Vazio', 'Aviso amigável quando ainda não há itens cadastrados.'],
  ['progress_bar', 'Barra de Progresso', 'Indicador horizontal de conclusão com porcentagem.'],
  ['rating', 'Avaliação Estrelas', 'Seletor interativo de nota de 1 a 5 estrelas.'],
  ['stepper', 'Passos de Processo', 'Etapas numeradas de 1 a 4 para fluxos guiados.'],
  ['timeline', 'Linha do Tempo', 'Sequência cronológica de eventos ou atualizações.'],
  ['breadcrumbs', 'Trilha de Navegação', 'Caminho hierárquico mostrando a seção atual.'],
  ['pagination', 'Paginação', 'Controles Anterior / Próximo para listas extensas.'],
  ['toggle', 'Chave Liga/Desliga', 'Interruptor acessível para preferências e tema escuro.'],
  ['dropdown', 'Menu Suspenso', 'Lista de ações contextuais aberta ao clique.'],
  ['avatar_row', 'Cartão de Perfil', 'Avatar SVG embutido com nome, cargo e ação rápida.'],
  ['stat_bar_svg', 'Gráfico de Barras SVG', 'Gráfico vetorial dinâmico renderizado sem bibliotecas.'],
  ['stat_donut_svg', 'Gráfico Circular SVG', 'Anel de progresso percentual usando stroke-dashoffset.'],
  ['stat_line_svg', 'Gráfico de Linha SVG', 'Curva simples de tendência usando polyline vetorial.'],
  ['clock_widget', 'Widget Relógio', 'Exibição digital atualizada a cada segundo.'],
  ['timer_widget', 'Widget Cronômetro', 'Controles iniciar, pausar e zerar com tempo tabular.'],
  ['counter_widget', 'Widget Contador', 'Botões +1, -1 e reset com persistência localStorage.'],
  ['notes_widget', 'Widget Notas', 'Bloco de rascunho automático salvo no navegador.'],
  ['checklist_widget', 'Widget Checklist', 'Lista de tarefas marcáveis com remoção individual.'],
  ['calc_widget', 'Widget Calculadora', 'Grade 4×4 com operações básicas e avaliação segura.'],
  ['palette_widget', 'Widget Paleta', 'Amostras de cor copiáveis com um clique.'],
  ['hello_widget', 'Widget Saudação', 'Bloco clássico Hello World / Olá Mundo interativo.'],
];

export function buildWebReferenceRows() {
  const rows = [];
  for (const [token, title, desc, snippet] of HTML_TAGS) {
    rows.push(['HTML', token, title, desc, snippet]);
  }
  for (const [token, title, desc, snippet] of CSS_PROPS) {
    rows.push(['CSS', token, title, desc, snippet]);
  }
  for (const [token, title, desc, snippet] of JS_APIS) {
    rows.push(['JavaScript', token, title, desc, snippet]);
  }
  return rows;
}

// Gera biblioteca estruturada de 480 variantes reais de componentes HTML/CSS tematizados
// (40 padrões × 12 paletas) — elevando o .db para vários MB de conteúdo útil e consultável via SQL!
export function buildComponentLibraryRows() {
  const rows = [];
  for (const [key, title, desc] of COMPONENT_PATTERNS) {
    for (const [pKey, pName, primary, accent, bg, surface, text] of THEME_PALETTES) {
      const id = `${key}__${pKey}`;
      const html = `<section class="forja-${key}" data-theme="${pKey}">\n  <div class="forja-${key}__inner">\n    <h3>${title}</h3>\n    <p>${desc}</p>\n    <button type="button" class="forja-${key}__btn">Ação principal</button>\n  </div>\n</section>`;
      const css = `.forja-${key} {\n  background: ${bg};\n  color: ${text};\n  padding: 24px;\n  border-radius: 16px;\n  font-family: system-ui, -apple-system, sans-serif;\n}\n.forja-${key}__inner {\n  background: ${surface};\n  border: 1px solid rgba(100, 116, 139, 0.22);\n  border-radius: 12px;\n  padding: 22px;\n  max-width: 720px;\n  margin: 0 auto;\n}\n.forja-${key}__inner h3 {\n  margin: 0 0 8px;\n  font-size: 1.15rem;\n  font-weight: 700;\n  color: ${primary};\n}\n.forja-${key}__inner p {\n  margin: 0 0 16px;\n  font-size: 0.94rem;\n  line-height: 1.6;\n  opacity: 0.8;\n}\n.forja-${key}__btn {\n  background: ${primary};\n  color: #ffffff;\n  border: none;\n  border-radius: 9px;\n  padding: 10px 18px;\n  font-size: 0.9rem;\n  font-weight: 600;\n  cursor: pointer;\n  transition: filter 0.18s ease;\n}\n.forja-${key}__btn:hover {\n  background: ${accent};\n}`;
      const js = `(function () {\n  const root = document.querySelector('.forja-${key}[data-theme="${pKey}"]');\n  if (!root) return;\n  const btn = root.querySelector('.forja-${key}__btn');\n  if (btn) btn.addEventListener('click', () => { btn.textContent = 'Concluído'; });\n})();`;
      const fullExample = `<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n<meta charset="UTF-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n<title>${title} — ${pName}</title>\n<style>\n${css}\n</style>\n</head>\n<body>\n${html}\n<script>\n${js}\n</script>\n</body>\n</html>`;
      rows.push([
        id,
        key,
        `${title} (${pName})`,
        pKey,
        pName,
        `${key} ${title.toLowerCase()} ${pName.toLowerCase()} html css js componente`,
        desc,
        html,
        css,
        js,
        fullExample,
      ]);
    }
  }
  return rows;
}
