// Intenções conversacionais em português, comandos de edição ao vivo e base de conhecimento técnico offline.

export const CHAT_INTENTS = [
  ['saudacao_oi', 'oi|ola|olá|e ai|eai|salve|fala|opa|hey|hello|alô|alo', 'Conversa', [
    'Oi! Tudo certo por aqui. Quer conversar sobre código ou pedir um site, app ou jogo em HTML?',
    'Olá! Estou pronto para criar aplicações offline ou ajustar o projeto aberto agora mesmo. O que você precisa?',
  ]],
  ['saudacao_bom_dia', 'bom dia', 'Conversa', [
    'Bom dia! Que hoje renda muito código bom. Se quiser, posso montar um site de bom dia, um app ou editar seu projeto atual.',
  ]],
  ['saudacao_boa_tarde', 'boa tarde', 'Conversa', [
    'Boa tarde! O que vamos construir ou melhorar agora?',
  ]],
  ['saudacao_boa_noite', 'boa noite', 'Conversa', [
    'Boa noite! Estou por aqui para criar ou ajustar qualquer aplicação HTML direto do banco local.',
  ]],
  ['tudo_bem', 'tudo bem|como vai|como voce esta|como vc ta|beleza|td bem|suave', 'Conversa', [
    'Tudo ótimo e rodando 100% offline no seu navegador! Como está o seu projeto? Quer criar algo novo ou editar o que já está aberto?',
    'Por aqui tudo certo! Pronto para conversar, tirar dúvidas de HTML/CSS/JS ou montar uma aplicação completa.',
  ]],
  ['quem_e_voce', 'quem e voce|quem eh vc|qual seu nome|quem e tu|o que voce e|voce e uma ia', 'Identidade', [
    'Sou o Forja, um estúdio local de código em português. Tudo que eu entendo, respondo e gero vem do arquivo binário SQLite forjadb_pt.db rodando no seu próprio navegador — sem API externa.',
  ]],
  ['usa_api', 'voce usa api|tem api|usa internet|precisa de internet|offline|funciona sem internet|usa chatgpt|usa gemini', 'Identidade', [
    'Não uso nenhuma API externa nem preciso de internet para funcionar. Todo o vocabulário, regras de edição, conversas e modelos HTML ficam dentro do arquivo local forjadb_pt.db.',
  ]],
  ['o_que_sabe_fazer', 'o que voce sabe fazer|o que vc faz|quais funcoes|me ajuda|como usar|tutorial|como funciona', 'Ajuda', [
    'Consigo fazer quatro coisas direto do banco local:\n1) Criar jogos e apps completos (ex.: "faz jogo do dino chrome", "faz calculadora", "hello world").\n2) Montar sites inteiros por assunto (ex.: "faz um site bom dia", "faz um site para gamer", "faz um site de pet shop").\n3) Editar o projeto aberto na conversa (ex.: "troca o tema para escuro", "muda a cor para verde", "troca o texto X por Y", "separa os arquivos").\n4) Conversar em português e responder dúvidas sobre HTML, CSS, JS, SVG e Base64.',
  ]],
  ['como_editar', 'como editar|como trocar|como mudar|consigo mudar|pode alterar|da pra editar', 'Ajuda', [
    'Sim! Com qualquer app ou site aberto na conversa, basta pedir naturalmente: "troca o tema para escuro", "deixa azul", "muda o título para Meu Site", "troca o texto antigo por novo", "aumenta a fonte", "deixa os cantos arredondados", "adiciona botão de tema claro/escuro" ou "separa os arquivos".',
  ]],
  ['como_baixar', 'como baixar|como salvar|exportar|download|zip|colocar no pc', 'Ajuda', [
    'No painel de prévia à direita, clique em Baixar: no modo Arquivo único ele baixa um .html pronto para abrir com dois cliques; no modo HTML + CSS + JS ele baixa um .zip com os três arquivos separados. Tudo também fica salvo automaticamente no localStorage do seu navegador.',
  ]],
  ['como_separar', 'arquivo unico ou separado|diferenca separado|separar arquivos|style.css|script.js', 'Ajuda', [
    'No modo Arquivo único, HTML, CSS e JS vão juntos em um único index.html — ótimo para enviar e abrir rápido. No modo HTML + CSS + JS, os três ficam separados e mais fáceis de organizar e evoluir. Você pode alternar no seletor abaixo ou pedir "separa os arquivos" no chat.',
  ]],
  ['o_que_e_html', 'o que e html|para que serve html|explica html', 'Programação', [
    'HTML é a estrutura de qualquer página web. É ele quem define títulos (<h1>), parágrafos (<p>), botões (<button>), formulários (<form>), listas (<ul>) e imagens (<img>).',
  ]],
  ['o_que_e_css', 'o que e css|para que serve css|explica css', 'Programação', [
    'CSS é a camada visual da página: cores, fontes, espaçamentos, bordas, sombras, animações e responsividade (usando Flexbox, Grid e media queries).',
  ]],
  ['o_que_e_js', 'o que e js|o que e javascript|para que serve javascript|explica javascript', 'Programação', [
    'JavaScript é a lógica que faz a página reagir de verdade: cliques em botões, física de jogos, relógio em tempo real, filtros de busca, sons com Web Audio API e salvamento no localStorage.',
  ]],
  ['o_que_e_svg', 'o que e svg|o que e base64|data image|imagem em codigo|como funciona sprite', 'Programação', [
    'SVG é uma imagem vetorial escrita em código XML puro (linhas, círculos e polígonos que nunca perdem nitidez). Quando convertida em Base64 (data:image/svg+xml;base64,...), ela vira um texto cheio de letras e números que o próprio HTML exibe como imagem — sem precisar de arquivo .png externo!',
  ]],
  ['o_que_e_localstorage', 'o que e localstorage|onde fica salvo|perco meus dados|salva no navegador', 'Programação', [
    'localStorage é uma memória persistente dentro do próprio navegador. Mesmo fechando a aba ou recarregando a página, suas conversas, códigos editados e aplicativos continuam salvos localmente no seu aparelho.',
  ]],
  ['o_que_e_sqlite', 'o que e sqlite|o que e .db|arquivo .db|banco de dados local', 'Programação', [
    'SQLite (.db) é um banco de dados completo em um único arquivo binário. Aqui ele roda direto no navegador usando WebAssembly (sql.js), guardando palavras, conversas, comandos de edição, componentes e templates sem precisar de servidor.',
  ]],
  ['o_que_e_flexbox', 'flexbox|centralizar div|como centralizar|alinhar no centro', 'Programação', [
    'O jeito mais rápido de centralizar qualquer elemento no CSS é: display: flex; justify-content: center; align-items: center; — ou com Grid: display: grid; place-items: center;.',
  ]],
  ['o_que_e_grid', 'css grid|o que e grid|colunas responsivas', 'Programação', [
    'CSS Grid cria grades bidimensionais poderosas. Para cartões responsivos automáticos, use: display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px;.',
  ]],
  ['ideia_jogo', 'ideia de jogo|me da ideia de jogo|qual jogo fazer|sugere um jogo', 'Ideias', [
    'Algumas ideias legais que consigo gerar agora:\n• "faz jogo do dino chrome com som e recorde"\n• "faz jogo da cobrinha neon"\n• "faz campo minado"\n• "faz jogo 2048"\n• "faz quebra-blocos"\n• "faz defesa espacial"',
  ]],
  ['ideia_site', 'ideia de site|me da ideia de site|qual site fazer|sugere um site', 'Ideias', [
    'Você pode pedir sites completos de qualquer assunto:\n• "faz um site bom dia"\n• "faz um site para gamer"\n• "faz um site de pet shop"\n• "faz um site de pizzaria"\n• "faz um site de academia"\n• "faz um site de barbearia"',
  ]],
  ['ideia_app', 'ideia de app|ideia de aplicativo|qual app fazer|sugere um app', 'Ideias', [
    'Alguns aplicativos úteis que funcionam 100% offline:\n• "faz painel financeiro"\n• "faz lista de tarefas kanban"\n• "faz timer pomodoro"\n• "faz calculadora científica"\n• "faz bloco de notas markdown"\n• "faz gerador de paleta de cores"',
  ]],
  ['agradecimento', 'obrigado|obrigada|valeu|vlw|tmj|muito obrigado|brigadao', 'Conversa', [
    'De nada! Se quiser ajustar cores, textos, tamanho ou criar outro projeto, é só mandar aqui.',
    'Por nada! Estou sempre pronto para melhorar seu código ou começar uma ideia nova.',
  ]],
  ['elogio', 'muito bom|ficou otimo|ficou top|show|perfeito|maneiro|incrivel|parabens|gostei|arrasou|massa', 'Conversa', [
    'Que bom que curtiu! Se quiser refinar qualquer detalhe — tipo tema, texto, fonte ou adicionar botões — só pedir.',
  ]],
  ['critica_erro', 'ta errado|nao funcionou|ficou ruim|que bosta|burra|nao entendi|nao gostei|errou|refaz|corrigi|conserta', 'Suporte', [
    'Boa, me diz exatamente o que você quer mudar ou o que saiu diferente! Por exemplo: "troca o título para ...", "troca o texto X por Y", "muda o tema para escuro" ou peça o app de forma mais direta (ex.: "faz um site para gamer").',
  ]],
  ['despedida', 'tchau|ate mais|ate logo|flw|falou|fui|adeus|vou sair', 'Conversa', [
    'Até mais! Tudo fica salvo automaticamente no localStorage do navegador para quando você voltar.',
  ]],
  ['piada', 'conta uma piada|piada|me faz rir|engracado', 'Conversa', [
    'Por que o programador confundiu o Halloween com o Natal? Porque Oct 31 == Dec 25!',
    'Um dev entrou no mercado: "Traz um litro de leite; se tiver ovo, traz 12." Ele voltou com 12 litros de leite.',
  ]],
  ['curiosidade', 'curiosidade|fato curioso|sabia que|me conta algo', 'Conversa', [
    'Você sabia? O primeiro site da história (info.cern.ch) ainda está no ar e usa apenas HTML puro, sem CSS nem JavaScript!',
    'Você sabia? Imagens em SVG escritas em código puro ocupam bem menos espaço que PNG em ícones simples e nunca ficam borradas em qualquer zoom.',
  ]],
  ['o_que_e_api', 'o que e api|explica api|pra que serve api', 'Programação', [
    'API é uma ponte que permite um programa conversar com outro (por exemplo, buscar previsão do tempo). Aqui no Forja você não depende de API nenhuma porque tudo roda localmente no banco .db.',
  ]],
  ['o_que_e_json', 'o que e json|explica json', 'Programação', [
    'JSON é um formato leve de texto para guardar dados estruturados em pares chave: valor, muito usado em JavaScript e com localStorage (JSON.stringify e JSON.parse).',
  ]],
  ['o_que_e_canvas', 'o que e canvas|html canvas|como fazer jogo html', 'Programação', [
    'A tag <canvas> cria uma área desenhável em tempo real via JavaScript — perfeita para jogos 2D como Dino Chrome, Cobrinha, Pong e Quebra-Blocos usando requestAnimationFrame.',
  ]],
  ['o_que_e_responsivo', 'site responsivo|celular|mobile|media query|adaptar tela', 'Programação', [
    'Para deixar um site bom no celular, coloque <meta name="viewport" content="width=device-width, initial-scale=1.0"> no <head>, use larguras flexíveis (max-width, %) e @media (max-width: 720px) no CSS.',
  ]],
  ['como_publicar', 'como publicar|hospedar site|colocar na internet|subir site|github pages|netlify', 'Ajuda', [
    'Como os arquivos gerados são HTML, CSS e JS puros, você pode hospedar grátis em poucos segundos no GitHub Pages, Netlify ou Vercel — basta subir o index.html (ou os 3 arquivos separados).',
  ]],
  ['quem_e_dev', 'quem te criou|quem fez voce|autor', 'Identidade', [
    'Fui projetado para funcionar como um estúdio offline de código em português, usando um banco SQLite local para interpretar pedidos, conversar e gerar aplicações web completas.',
  ]],
  ['que_horas', 'que horas sao|hora atual|data de hoje|que dia e hoje', 'Utilidade', [
    'DYNAMIC_CLOCK',
  ]],
  ['quantas_palavras', 'quantas palavras|tamanho do banco|estatisticas do banco|quantos modelos|o que tem no banco', 'Identidade', [
    'DYNAMIC_DB_STATS',
  ]],
];

export const EDIT_COMMANDS = [
  ['change_theme', 'Tema', 'troca o tema para escuro / claro / azul / verde / laranja / rosa / roxo', 'Reaplica paleta CSS completa (:root) mantendo o restante do app intacto.'],
  ['change_primary_color', 'Cor', 'muda a cor principal para vermelho / azul / verde / roxo / rosa / amarelo', 'Atualiza --primary e --accent em todo o CSS ativo.'],
  ['change_title', 'Título', 'muda o título para "Novo Título"', 'Atualiza <title>, <h1> principal e cabeçalho do aplicativo.'],
  ['replace_text', 'Texto', 'troca o texto "antigo" por "novo"', 'Substitui ocorrências de texto visível no HTML/JS preservando as tags.'],
  ['toggle_mode', 'Arquivos', 'separa os arquivos / junta em arquivo único', 'Converte instantaneamente entre index.html único e HTML+CSS+JS separados.'],
  ['toggle_sound', 'Áudio', 'tira o som / ativa o som', 'Liga ou desliga os efeitos Web Audio no código JS do aplicativo.'],
  ['scale_font', 'Tipografia', 'aumenta a fonte / diminui a fonte', 'Ajusta escala tipográfica global no CSS ativo.'],
  ['round_corners', 'Visual', 'deixa mais arredondado / deixa mais quadrado', 'Ajusta border-radius de cartões e botões.'],
  ['add_dark_toggle', 'Recurso', 'adiciona botão de tema claro/escuro', 'Injeta um botão flutuante funcional que alterna claro/escuro com localStorage.'],
  ['add_back_to_top', 'Recurso', 'adiciona botão voltar ao topo', 'Injeta botão flutuante suave para subir a página.'],
  ['add_print_btn', 'Recurso', 'adiciona botão de imprimir / pdf', 'Adiciona ação window.print() elegante no rodapé.'],
  ['add_footer', 'Estrutura', 'adiciona rodapé "Feito por ..."', 'Insere ou atualiza o <footer> da página com assinatura personalizada.'],
  ['add_banner', 'Estrutura', 'adiciona aviso/banner "Promoção hoje!"', 'Insere barra superior de aviso com botão de fechar.'],
  ['add_whatsapp', 'Recurso', 'adiciona botão de whatsapp', 'Insere botão flutuante de contato estilizado no canto inferior.'],
  ['reset_edits', 'Sistema', 'desfaz / volta como estava', 'Restaura a versão anterior da aplicação antes da última edição.'],
];

export function buildKnowledgeRows() {
  const topics = [
    ['HTML', '<!DOCTYPE html>', 'Declaração HTML5 obrigatória no início do documento para ativar o modo padrão do navegador.'],
    ['HTML', '<meta charset="UTF-8">', 'Garante acentuação correta em português (ç, ã, é, ô) em qualquer navegador.'],
    ['HTML', '<meta name="viewport">', 'Ajusta a largura real da página em celulares e tablets evitando zoom indesejado.'],
    ['HTML', '<header> / <main> / <footer>', 'Tags semânticas que organizam cabeçalho, conteúdo principal e rodapé com acessibilidade.'],
    ['HTML', '<section> e <article>', 'Agrupam blocos lógicos e cartões independentes facilitando leitura e SEO.'],
    ['HTML', '<nav>', 'Define blocos de navegação com links internos (#secao) ou páginas.'],
    ['HTML', '<button type="button">', 'Evita envio acidental de formulários ao clicar em botões comuns.'],
    ['HTML', '<form> e <label>', 'Conectam campos de entrada a rótulos clicáveis e validação nativa HTML5.'],
    ['HTML', '<canvas>', 'Superfície gráfica 2D programável via JavaScript para jogos e animações em tempo real.'],
    ['HTML', '<svg>', 'Gráficos vetoriais escritos em código puro, leves e infinitamente escaláveis.'],
    ['HTML', '<img src="data:image/svg+xml;base64,...">', 'Embute imagens vetoriais dentro do próprio HTML sem depender de arquivos externos.'],
    ['HTML', '<dialog>', 'Cria janelas modais nativas com suporte a teclado (Esc) e fundo escurecido.'],
    ['HTML', '<details> e <summary>', 'Implementam seções expansíveis (acordeões) sem precisar de JavaScript.'],
    ['CSS', ':root e variáveis CSS', 'Permitem centralizar cores (--primary, --bg, --text) e trocar temas instantaneamente.'],
    ['CSS', 'box-sizing: border-box', 'Faz padding e border ficarem dentro da largura definida, evitando quebras de layout.'],
    ['CSS', 'display: flex', 'Alinha itens em linha ou coluna com controle fácil de gap, justify-content e align-items.'],
    ['CSS', 'display: grid', 'Cria grades responsivas automáticas com repeat(auto-fit, minmax(240px, 1fr)).'],
    ['CSS', 'clamp(min, ideal, max)', 'Ajusta tamanho de fontes de forma fluida entre celular e computador.'],
    ['CSS', 'position: sticky', 'Mantém cabeçalhos visíveis durante a rolagem sem sobrepor o restante do layout.'],
    ['CSS', 'transition e transform', 'Criam micro-interações suaves em botões e cartões usando aceleração da GPU.'],
    ['CSS', '@media (max-width: 720px)', 'Adapta colunas, tamanhos e espaçamentos para telas menores.'],
    ['CSS', 'prefers-color-scheme', 'Detecta automaticamente se o sistema do usuário está em modo claro ou escuro.'],
    ['CSS', 'aspect-ratio', 'Mantém proporção fixa (16/9, 1/1) em vídeos, banners e sprites.'],
    ['CSS', 'font-variant-numeric: tabular-nums', 'Alinha dígitos de placares, relógios e valores financeiros sem tremer.'],
    ['JS', 'addEventListener', 'Escuta cliques, teclas, digitação e envios de formulário sem misturar JS inline no HTML.'],
    ['JS', 'localStorage.setItem / getItem', 'Salva preferências, listas, conversas e recordes permanentemente no navegador.'],
    ['JS', 'JSON.stringify / JSON.parse', 'Converte arrays e objetos para texto ao gravar/ler no localStorage.'],
    ['JS', 'requestAnimationFrame', 'Executa o loop de jogos sincronizado com a taxa de atualização da tela (60/120 FPS).'],
    ['JS', 'Web Audio API (AudioContext)', 'Gera bipes, notas musicais e efeitos sonoros em código puro sem arquivos MP3.'],
    ['JS', 'navigator.clipboard.writeText', 'Copia frases, cores ou código gerado diretamente para a área de transferência.'],
    ['JS', 'createElement e textContent', 'Criam elementos DOM com segurança evitando injeção de HTML acidental.'],
    ['JS', 'Array.prototype.filter / map', 'Filtram catálogos por busca e transformam dados em interfaces dinâmicas.'],
    ['JS', 'setInterval / clearInterval', 'Atualizam relógios, cronômetros Pomodoro e contagens regressivas.'],
    ['JS', 'Event.preventDefault()', 'Impede o recarregamento da página ao enviar formulários tratados por JavaScript.'],
    ['UX', 'Contraste de cores', 'Mantenha contraste legível entre texto e fundo em modos claro e escuro.'],
    ['UX', 'Feedback imediato', 'Mostre confirmação discreta ao salvar, copiar, adicionar item ou enviar formulário.'],
    ['UX', 'Hierarquia visual', 'Um único título principal (h1), subtítulos claros e espaçamento consistente.'],
    ['UX', 'Estados vazios', 'Explique o que fazer quando uma lista ou busca não retorna itens.'],
    ['Jogos', 'Detecção de colisão AABB', 'Verifica sobreposição entre retângulos (jogador e obstáculo) em jogos 2D.'],
    ['Jogos', 'Gravidade e pulo', 'Aplique velocidade vertical + aceleração constante para pulos suaves no Dino Chrome.'],
    ['Jogos', 'Recorde persistente', 'Compare score > bestScore e grave imediatamente no localStorage.'],
    ['Jogos', 'Delta time / velocidade progressiva', 'Aumente a dificuldade suavemente conforme a pontuação sobe.'],
    ['Segurança', 'Escape de HTML', 'Converta <, > e & antes de exibir texto digitado pelo usuário dentro do HTML.'],
    ['Performance', 'Debounce em buscas', 'Evita re-renderizar listas enormes a cada tecla pressionada.'],
    ['Acessibilidade', 'aria-label e aria-expanded', 'Facilitam o uso por leitores de tela em botões apenas com ícones e menus expansíveis.'],
  ];

  // Expande para um conjunto completo de referência cobrindo dezenas de combinações práticas
  const rows = [];
  for (const [cat, term, desc] of topics) {
    rows.push([cat, term, desc]);
  }
  const cssProps = [
    ['color', 'Define a cor do texto do elemento.'],
    ['background', 'Define cor sólida, gradiente ou imagem de fundo.'],
    ['background-color', 'Define apenas a cor de fundo do elemento.'],
    ['padding', 'Espaçamento interno entre o conteúdo e a borda.'],
    ['margin', 'Espaçamento externo entre elementos vizinhos.'],
    ['border', 'Define espessura, estilo e cor da borda.'],
    ['border-radius', 'Arredonda os cantos de cartões, botões e campos.'],
    ['font-size', 'Controla o tamanho da fonte.'],
    ['font-weight', 'Controla o peso da fonte (400 normal, 600 semibold, 700 bold).'],
    ['font-family', 'Define a família tipográfica utilizada.'],
    ['line-height', 'Controla a altura entre linhas para melhorar leitura.'],
    ['letter-spacing', 'Ajusta o espaçamento horizontal entre letras.'],
    ['text-align', 'Alinha texto à esquerda, centro, direita ou justificado.'],
    ['text-decoration', 'Adiciona ou remove sublinhado e tachado.'],
    ['display', 'Define o modo de layout (block, inline, flex, grid, none).'],
    ['flex-direction', 'Define se os filhos ficam em linha (row) ou coluna (column).'],
    ['justify-content', 'Alinha filhos no eixo principal do Flexbox/Grid.'],
    ['align-items', 'Alinha filhos no eixo cruzado do Flexbox/Grid.'],
    ['gap', 'Espaçamento uniforme entre itens de Flexbox ou Grid.'],
    ['width', 'Largura do elemento.'],
    ['max-width', 'Largura máxima para manter leitura confortável em telas grandes.'],
    ['min-height', 'Altura mínima garantida (ex.: 100vh para ocupar a tela toda).'],
    ['overflow', 'Controla rolagem ou corte de conteúdo excedente (auto, hidden).'],
    ['position', 'Define posicionamento (static, relative, absolute, fixed, sticky).'],
    ['z-index', 'Controla qual elemento aparece na frente no eixo de profundidade.'],
    ['box-shadow', 'Adiciona sombra suave para dar elevação a cartões e modais.'],
    ['opacity', 'Define a transparência de 0 (invisível) até 1 (opaco).'],
    ['cursor', 'Define o ícone do ponteiro (pointer para clicáveis).'],
    ['outline', 'Define o contorno de foco de acessibilidade.'],
    ['object-fit', 'Controla como imagens e SVGs se ajustam ao contêiner (contain, cover).'],
    ['filter', 'Aplica efeitos gráficos como blur, brightness e drop-shadow.'],
    ['backdrop-filter', 'Cria efeito de vidro fosco atrás de cabeçalhos translúcidos.'],
    ['scroll-behavior', 'Suaviza a rolagem até âncoras com o valor smooth.'],
    ['white-space', 'Evita quebra de linha indesejada em botões com nowrap.'],
    ['text-overflow', 'Exibe reticências (...) em textos cortados com ellipsis.'],
  ];
  for (const [prop, desc] of cssProps) {
    rows.push(['CSS Propriedade', prop, desc]);
  }
  const htmlTags = [
    ['div', 'Contêiner genérico em bloco para agrupar elementos.'],
    ['span', 'Contêiner em linha para estilizar trechos curtos de texto.'],
    ['h1 a h6', 'Títulos em ordem de hierarquia do mais importante (h1) ao menor (h6).'],
    ['p', 'Parágrafo de texto corrido.'],
    ['a', 'Link clicável para âncora interna ou URL externa.'],
    ['ul / ol / li', 'Listas não ordenadas, ordenadas e seus itens.'],
    ['input', 'Campo de entrada (text, email, number, color, range, checkbox, search).'],
    ['textarea', 'Campo de texto multilinha para mensagens e códigos.'],
    ['select / option', 'Menu suspenso com opções pré-definidas.'],
    ['table / thead / tbody / tr / th / td', 'Estrutura completa para tabelas de dados.'],
    ['code / pre', 'Exibem trechos de código em fonte monoespaçada preservando indentação.'],
    ['blockquote', 'Destaca citações, mensagens ou frases inspiradoras.'],
    ['strong / em', 'Dão ênfase semântica em negrito e itálico.'],
    ['iframe', 'Embute uma página isolada (ideal para prévia ao vivo em sandbox).'],
    ['script', 'Carrega ou executa código JavaScript.'],
    ['style', 'Define regras CSS diretamente dentro do HTML.'],
  ];
  for (const [tag, desc] of htmlTags) {
    rows.push(['HTML Tag', `<${tag}>`, desc]);
  }
  return rows;
}
