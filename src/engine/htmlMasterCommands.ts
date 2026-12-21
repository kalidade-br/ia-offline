import { HTML5_INPUT_SPECS, HTML5_TAG_SPECS } from '../../api/_htmlMasterEngine.js';
import {
  CSS_TOPIC_SPECS,
  HTML_ADVANCED_SPECS,
  JS_TOPIC_SPECS,
} from '../../api/_cssJsMasterEngine.js';
import { normalizePt } from './sqliteStore';

export interface GeneratedHtmlCommand {
  id: string;
  label: string;
  phrase: string;
  description: string;
  category: string;
  searchKey: string;
  rare?: boolean;
}

let cachedCommands: GeneratedHtmlCommand[] | null = null;

function buildAllHtmlCommands(): GeneratedHtmlCommand[] {
  if (cachedCommands) return cachedCommands;

  const list: GeneratedHtmlCommand[] = [];
  const seen = new Set<string>();

  const push = (
    id: string,
    label: string,
    phrase: string,
    description: string,
    category: string,
    extraTags = '',
    rare = false
  ) => {
    const key = normalizePt(phrase);
    if (!key || seen.has(key)) return;
    seen.add(key);
    list.push({
      id,
      label,
      phrase,
      description,
      category,
      rare,
      searchKey: normalizePt(`${label} ${phrase} ${description} ${category} ${extraTags}`),
    });
  };

  // 1. Players & Apps HTML5 (destaque principal — MP4, MP3, YouTube, PDF, Webcam, Canvas, Upload, etc.)
  const featured: Array<[string, string, string[], string, string, boolean]> = [
    ['mp4', 'Player de Vídeo MP4', ['cria um player de vídeo mp4', 'adiciona player de vídeo mp4', 'faz player video mp4', 'coloca vídeo mp4 html5', 'player mp4 com velocidade e pip', 'reprodutor de vídeo mp4 com atalhos', 'player de vídeo webm html5'], 'Player completo com arquivo local, arrastar, URL, velocidade, PiP, fullscreen e captura de frame', 'Mídia', true],
    ['playlist', 'Playlist de Vídeos MP4', ['cria playlist de vídeos mp4', 'adiciona playlist de vídeos mp4', 'faz lista de vídeos mp4'], 'Fila com vários MP4 locais, próximo/anterior e reprodução automática', 'Mídia', true],
    ['mp3', 'Player de Áudio MP3', ['cria um player de áudio mp3', 'adiciona player de áudio mp3', 'faz player de música mp3 html5', 'reprodutor de áudio wav ogg'], 'Player de áudio nativo com arquivo local, URL, loop e controle de velocidade', 'Mídia', false],
    ['yt', 'Player YouTube Responsivo', ['cria player youtube responsivo', 'adiciona vídeo do youtube html', 'incorporar vídeo youtube iframe'], 'Converte qualquer link ou ID do YouTube em embed 16:9 responsivo', 'Mídia', false],
    ['pdf', 'Visualizador de PDF', ['cria visualizador de pdf', 'adiciona leitor de pdf html', 'abrir pdf no navegador html5'], 'Abre arquivos PDF locais diretamente dentro da página', 'Mídia', true],
    ['cam', 'Câmera / Webcam HTML5', ['cria câmera webcam html5', 'adiciona webcam com foto html', 'ligar câmera no html'], 'Captura vídeo ao vivo da câmera e tira foto em PNG offline', 'Mídia', true],
    ['draw', 'Quadro de Desenho Canvas', ['cria quadro de desenho canvas', 'adiciona paint html5 canvas', 'faz tela de desenho livre'], 'Desenho livre com mouse ou toque, seletor de cor, traço e salvar PNG', 'Canvas', true],
    ['dz', 'Upload Drag & Drop', ['cria upload drag and drop', 'adiciona dropzone de arquivos', 'arrastar arquivos html5'], 'Área para arrastar múltiplos arquivos e listar nome, tamanho e tipo', 'HTML5', false],
    ['imgv', 'Visualizador de Imagens', ['cria visualizador de imagens', 'adiciona zoom em imagem html', 'abrir imagem local com giro'], 'Abre imagens locais com controles de zoom e rotação 90°', 'Mídia', false],
    ['ifrm', 'Visualizador Iframe', ['cria visualizador iframe', 'adiciona iframe responsivo html', 'embutir site com iframe'], 'Incorpora páginas compatíveis dentro de iframe com sandbox seguro', 'HTML5', false],
    ['allin', 'Todos os 22 Inputs HTML5', ['cria todos os 22 inputs html5', 'mostra todos os tipos de input html', 'catálogo completo de inputs html5'], 'Página interativa exibindo todos os 22 campos nativos de formulário', 'Formulários', true],
  ];

  for (const [id, label, phrases, desc, cat, rare] of featured) {
    phrases.forEach((p, idx) => {
      push(`feat-${id}-${idx}`, label, p, desc, cat, `${id} html5`, rare);
    });
  }

  // 2. TODAS as 113 tags HTML5 × múltiplas formas reais de pedir (≈ 1.100+ comandos)
  const tagTemplates: Array<[string, (t: string, lbl: string) => string, (lbl: string) => string]> = [
    ['add', (t) => `adiciona tag <${t}>`, (lbl) => `Insere <${lbl}> na página`],
    ['ins', (t) => `insere <${t}>`, (lbl) => `Adiciona <${lbl}> no HTML aberto`],
    ['create', (t) => `cria exemplo de <${t}>`, (lbl) => `Gera página com <${lbl}> ao vivo`],
    ['put', (t) => `coloca elemento ${t} html`, (lbl) => `Adiciona elemento ${lbl}`],
    ['what', (t) => `como usar a tag <${t}>`, (lbl) => `Explica e mostra <${lbl}> na prática`],
    ['def', (t) => `o que é a tag <${t}>`, (lbl) => `Mostra definição e demo de <${lbl}>`],
    ['show', (t) => `mostra <${t}> na prática`, (lbl) => `Abre demo interativa de <${lbl}>`],
    ['pt', (_t, lbl) => `adiciona ${lbl.toLowerCase()}`, (lbl) => `Insere ${lbl} HTML5`],
    ['gen', (t) => `gera html com <${t}>`, (lbl) => `Monta estrutura HTML5 com ${lbl}`],
    ['make', (_t, lbl) => `cria ${lbl.toLowerCase()} em html`, (lbl) => `Página pronta com ${lbl}`],
  ];

  for (const spec of HTML5_TAG_SPECS) {
    for (const [sfx, mkPhrase, mkDesc] of tagTemplates) {
      push(
        `tag-${spec.tag}-${sfx}`,
        `Tag <${spec.tag}> · ${spec.label}`,
        mkPhrase(spec.tag, spec.label),
        `${spec.desc} — ${mkDesc(spec.tag)}`,
        `Tag ${spec.category}`,
        `${spec.tag} <${spec.tag}> ${spec.label} html5`
      );
    }
  }

  // 3. TODOS os 22 tipos de <input> × ações e atributos (≈ 260+ comandos)
  const inputModifiers: Array<[string, string, string]> = [
    ['', '', ''],
    ['req', ' obrigatório', 'com atributo required'],
    ['dis', ' desabilitado', 'com atributo disabled'],
    ['mul', ' múltiplo', 'com atributo multiple'],
  ];
  const inputVerbs = ['adiciona input', 'cria campo', 'coloca input', 'gera campo'];

  for (const sp of HTML5_INPUT_SPECS) {
    push(
      `inp-ex-${sp.type}`,
      `Exemplo <input type="${sp.type}">`,
      `exemplo de input ${sp.type}`,
      `${sp.desc} — gera página de teste ao vivo`,
      'Inputs HTML5',
      `input ${sp.type} ${sp.label} formulario form html5`
    );
    push(
      `inp-how-${sp.type}`,
      `Como usar <input type="${sp.type}">`,
      `como usar input ${sp.type}`,
      `${sp.desc} — mostra código e preview`,
      'Inputs HTML5',
      `input ${sp.type} ${sp.label} formulario form html5`
    );
    for (const verb of inputVerbs) {
      for (const [msfx, modWord, modDesc] of inputModifiers) {
        if (msfx === 'mul' && !['file', 'email'].includes(sp.type)) continue;
        push(
          `inp-${sp.type}-${verb.split(' ')[0]}-${msfx || 'base'}`,
          `<input type="${sp.type}"> ${sp.label}${modWord}`,
          `${verb} ${sp.type}${modWord}`,
          `${sp.desc}${modDesc ? ` (${modDesc})` : ''}`,
          'Inputs HTML5',
          `input ${sp.type} ${sp.label} formulario form html5`
        );
      }
    }
  }

  // 4. Combinações ricas de Cores × Alvo (texto, fundo, botão, borda, título) (≈ 450 comandos)
  const colors = [
    'preto', 'branco', 'vermelho', 'azul', 'verde', 'amarelo', 'roxo', 'violeta',
    'rosa', 'laranja', 'ciano', 'turquesa', 'dourado', 'prata', 'cinza', 'marrom',
    'indigo', 'esmeralda', 'lima', 'vinho', 'coral', 'neon',
  ];
  const colorTargets: Array<[string, (c: string) => string, (c: string) => string]> = [
    ['txt', (c) => `muda a cor do texto para ${c}`, (c) => `Pinta o texto HTML de ${c}`],
    ['bg', (c) => `muda o fundo para ${c}`, (c) => `Define background ${c} na página`],
    ['bg2', (c) => `fundo ${c} centralizado`, (c) => `Fundo ${c} com conteúdo centralizado`],
    ['txt2', (c) => `texto ${c} em negrito`, (c) => `Texto ${c} com peso bold`],
    ['border', (c) => `adiciona borda ${c}`, (c) => `Adiciona borda sólida ${c}`],
    ['dashed', (c) => `adiciona borda tracejada ${c}`, (c) => `Adiciona borda dashed ${c}`],
    ['dotted', (c) => `adiciona borda pontilhada ${c}`, (c) => `Adiciona borda dotted ${c}`],
    ['double', (c) => `adiciona borda dupla ${c}`, (c) => `Adiciona borda double ${c}`],
    ['grad-blue', (c) => `fundo gradiente ${c} e azul`, (c) => `Degradê CSS de ${c} até azul`],
    ['grad-pink', (c) => `fundo gradiente ${c} e rosa`, (c) => `Degradê CSS de ${c} até rosa`],
    ['grad-black', (c) => `fundo gradiente ${c} e preto`, (c) => `Degradê CSS de ${c} até preto`],
    ['grad-purple', (c) => `fundo gradiente ${c} e roxo`, (c) => `Degradê CSS de ${c} até roxo`],
    ['grad-green', (c) => `fundo gradiente ${c} e verde`, (c) => `Degradê CSS de ${c} até verde`],
    ['grad-gold', (c) => `fundo gradiente ${c} e dourado`, (c) => `Degradê CSS de ${c} até dourado`],
    ['grad-orange', (c) => `fundo gradiente ${c} e laranja`, (c) => `Degradê CSS de ${c} até laranja`],
    ['grad-cyan', (c) => `fundo gradiente ${c} e ciano`, (c) => `Degradê CSS de ${c} até ciano`],
  ];

  for (const c of colors) {
    for (const [tsfx, mkPhrase, mkDesc] of colorTargets) {
      if (tsfx.startsWith('grad-') && tsfx.endsWith(c)) continue;
      push(`col-${tsfx}-${c}`, mkPhrase(c), mkPhrase(c), mkDesc(c), 'Cores & CSS', `cor css ${c} fundo texto borda`);
    }
  }

  // 4b. Combinações prontas de fundo + texto de alto contraste
  const bgContrast = ['preto', 'branco', 'azul', 'verde', 'roxo', 'vermelho', 'cinza', 'marrom', 'vinho', 'indigo'];
  const fgContrast = ['branco', 'preto', 'amarelo', 'dourado', 'ciano', 'rosa', 'verde', 'neon'];
  for (const bg of bgContrast) {
    for (const fg of fgContrast) {
      if (bg === fg) continue;
      push(
        `pair-${bg}-${fg}`,
        `Fundo ${bg} + Texto ${fg}`,
        `fundo ${bg} e texto ${fg}`,
        `Combina plano de fundo ${bg} com cor de texto ${fg}`,
        'Cores & CSS',
        `fundo ${bg} texto ${fg} contraste cor css`
      );
    }
  }

  // 5. Tamanhos exatos de fonte em px (12px até 96px) + variações úteis
  for (let px = 12; px <= 96; px += 2) {
    push(
      `sz-${px}`,
      `Texto ${px}px`,
      `muda tamanho do texto para ${px}px`,
      `Define font-size: ${px}px no corpo da página HTML`,
      'Tipografia',
      `tamanho fonte letra ${px}px css`
    );
    push(
      `szb-${px}`,
      `Texto ${px}px negrito`,
      `texto ${px}px em negrito`,
      `Define font-size: ${px}px com font-weight: bold`,
      'Tipografia',
      `tamanho fonte letra ${px}px negrito bold css`
    );
    push(
      `szc-${px}`,
      `Texto ${px}px centralizado`,
      `texto ${px}px centralizado`,
      `Define font-size: ${px}px centralizado na tela`,
      'Tipografia',
      `tamanho fonte letra ${px}px centralizar css`
    );
  }

  // 6. Botões, Animações, Efeitos e Componentes × variações naturais (≈ 450+ comandos)
  const uiCombos: Array<[string, string, string, string, boolean]> = [
    ['adiciona botão 3d', 'Botão 3D Arcade', 'Botão com profundidade física apertável', 'Botões', false],
    ['adiciona botão neon', 'Botão Neon Pulsante', 'Borda cyberpunk luminosa', 'Botões', false],
    ['adiciona botão magnético', 'Botão Magnético', 'Atrai o cursor do mouse suavemente', 'Botões', true],
    ['adiciona botão ripple', 'Botão Ripple (Onda)', 'Onda expansiva ao clicar', 'Botões', true],
    ['adiciona botão shimmer', 'Botão Brilho Deslizante', 'Reflexo metálico contínuo', 'Botões', true],
    ['adiciona botão fujão', 'Botão Fujão', 'Desvia do cursor quando chegam perto', 'Botões', true],
    ['adiciona botão confete', 'Botão Confetes', 'Explosão de confetes em Canvas', 'Botões', true],
    ['adiciona botão whatsapp', 'Botão WhatsApp', 'Botão flutuante wa.me', 'Botões', false],
    ['adiciona botão alternar tema', 'Botão Tema Claro/Escuro', 'Salva preferência no localStorage', 'Botões', false],
    ['adiciona botão copiar texto', 'Botão Copiar Texto', 'Copia conteúdo via Clipboard API', 'Botões', false],
    ['adiciona botão voltar ao topo', 'Botão Voltar ao Topo', 'Seta fixa com scroll suave', 'Botões', false],
    ['adiciona botão tela cheia', 'Botão Tela Cheia', 'Fullscreen API nativa', 'Botões', false],
    ['adiciona botão ler em voz alta', 'Botão Ler em Voz Alta', 'Síntese de voz PT-BR offline', 'Botões', true],
    ['adiciona botão compartilhar', 'Botão Compartilhar', 'Web Share API com fallback', 'Botões', false],
    ['adiciona botão imprimir', 'Botão Imprimir / PDF', 'Chama window.print()', 'Botões', false],
    ['adiciona botão baixar html', 'Botão Baixar HTML', 'Exporta a própria página como .html', 'Botões', true],
    ['adiciona botão fab', 'Botão Flutuante FAB', 'Menu radial + no canto inferior', 'Botões', true],
    ['adiciona switch animado', 'Switch Animado', 'Interruptor liga/desliga CSS', 'Botões', false],
    ['adiciona menu dropdown', 'Menu Dropdown', 'Lista suspensa acessível', 'Botões', false],
    ['adiciona menu hamburguer', 'Menu Hambúrguer', 'Gaveta lateral deslizante (drawer)', 'Botões', false],
    ['adiciona notificação toast', 'Notificação Toast', 'Aviso flutuante acessível', 'Botões', false],
    ['adiciona efeito aurora boreal', 'Aurora Boreal', 'Luzes difusas animadas no fundo', 'Efeitos', true],
    ['adiciona efeito matrix', 'Efeito Matrix', 'Chuva de código verde em Canvas', 'Efeitos', true],
    ['adiciona efeito spotlight', 'Spotlight no Mouse', 'Holofote acompanhando o cursor', 'Efeitos', true],
    ['adiciona efeito glitch', 'Glitch Cyberpunk', 'Distorção RGB digital no título', 'Efeitos', true],
    ['adiciona efeito holográfico', 'Holográfico', 'Reflexo metálico arco-íris', 'Efeitos', true],
    ['adiciona efeito crt scanlines', 'Monitor CRT', 'Linhas retrô de TV antiga', 'Efeitos', true],
    ['adiciona cursor luminoso', 'Cursor Luminoso', 'Anel neon seguindo o mouse', 'Efeitos', true],
    ['deixa com estilo glassmorphism', 'Glassmorphism', 'Vidro fosco translúcido', 'Estilos', false],
    ['deixa com estilo neumorfismo', 'Neumorfismo', 'Relevo macio claro', 'Estilos', false],
    ['deixa com estilo brutalista', 'Neo-Brutalismo', 'Bordas grossas e sombra dura', 'Estilos', false],
    ['deixa com estilo luxo preto e dourado', 'Luxo Dourado', 'Preto e ouro sofisticado', 'Estilos', false],
    ['deixa com estilo synthwave', 'Synthwave', 'Estética neon anos 80', 'Estilos', false],
    ['deixa com estilo pastel', 'Pastel Suave', 'Cores delicadas e suaves', 'Estilos', false],
    ['deixa com estilo gamer rgb', 'Gamer RGB', 'Tema esports escuro neon', 'Estilos', false],
    ['deixa com estilo minimalista', 'Minimalista', 'Visual clean editorial', 'Estilos', false],
    ['adiciona neve caindo', 'Neve Caindo', 'Flocos suaves em Canvas', 'Efeitos', false],
    ['adiciona estrelas no fundo', 'Céu Estrelado', 'Estrelas cintilando no fundo', 'Efeitos', false],
    ['adiciona bolhas flutuantes', 'Bolhas Flutuantes', 'Bolhas translúcidas subindo', 'Efeitos', false],
    ['adiciona partículas no fundo', 'Partículas', 'Pontos flutuantes animados', 'Efeitos', false],
    ['adiciona paleta de comandos ctrl+k', 'Paleta Ctrl+K', 'Busca rápida com <dialog>', 'HTML5', true],
    ['adiciona quadro kanban', 'Quadro Kanban', 'A fazer / Fazendo / Feito', 'HTML5', true],
    ['adiciona flip card 3d', 'Flip Card 3D', 'Cartão que gira 180°', 'HTML5', true],
    ['adiciona carrossel de slides', 'Carrossel', 'Slides com setas', 'HTML5', false],
    ['adiciona linha do tempo', 'Linha do Tempo', 'Timeline vertical', 'HTML5', false],
    ['adiciona tabela de preços', 'Tabela de Preços', '3 planos responsivos', 'HTML5', false],
    ['adiciona tabela responsiva', 'Tabela com Filtro', 'Tabela HTML com busca em tempo real', 'HTML5', false],
    ['adiciona faq accordion', 'FAQ Accordion', 'Perguntas nativas <details>', 'HTML5', false],
    ['adiciona abas interativas', 'Abas (Tabs)', 'Navegação em abas', 'HTML5', false],
    ['adiciona letreiro deslizante', 'Letreiro (Marquee)', 'Faixa animada contínua', 'HTML5', true],
    ['adiciona formulário de contato', 'Formulário de Contato', 'Nome, e-mail e mensagem validados', 'Formulários', false],
    ['adiciona tela de login', 'Tela de Login', 'E-mail e senha responsivos', 'Formulários', false],
    ['adiciona lista de tarefas', 'Lista de Tarefas', 'To-Do salvo no localStorage', 'HTML5', false],
    ['adiciona checklist', 'Checklist com Progresso', 'Porcentagem automática', 'HTML5', false],
    ['adiciona post-it', 'Post-it', 'Nota adesiva salva localmente', 'HTML5', true],
    ['adiciona gerador de senha', 'Gerador de Senhas', 'Criptografia crypto.getRandomValues', 'HTML5', true],
    ['adiciona contagem regressiva', 'Contagem Regressiva', 'Temporizador 5 min', 'HTML5', false],
    ['adiciona cronômetro', 'Cronômetro', 'Iniciar / Pausar / Zerar', 'HTML5', false],
    ['adiciona relógio digital', 'Relógio Digital', 'Hora atual PT-BR', 'HTML5', false],
    ['adiciona contador de cliques', 'Contador', '+ / − / Zerar salvo', 'HTML5', false],
    ['adiciona barra de pesquisa', 'Barra de Pesquisa', 'Filtro em tempo real', 'HTML5', false],
    ['adiciona avaliação por estrelas', 'Avaliação 1–5', 'Estrelas clicáveis', 'HTML5', false],
    ['adiciona seletor de cor', 'Seletor de Cor', 'Muda cor do fundo ao vivo', 'HTML5', true],
    ['adiciona player de som ambiente', 'Som Ambiente', 'Web Audio offline', 'Mídia', true],
    ['adiciona controle de fonte A+ A-', 'Acessibilidade A−/A+', 'Aumenta/diminui fonte', 'HTML5', false],
    ['adiciona bloco de código', 'Bloco de Código', '<pre><code> com botão copiar', 'HTML5', false],
    ['adiciona galeria responsiva', 'Galeria em Grade', 'Grid responsivo 4:3', 'HTML5', false],
    ['adiciona tooltip', 'Tooltip CSS', 'Dica flutuante sem JS', 'HTML5', false],
    ['adiciona skeleton loader', 'Skeleton Loader', 'Efeito esqueleto animado', 'HTML5', true],
    ['adiciona barra de leitura', 'Barra de Leitura', 'Progresso do scroll no topo', 'HTML5', false],
    ['adiciona aviso de cookies', 'Aviso de Cookies', 'Banner LGPD local', 'HTML5', false],
    ['adiciona seção hero', 'Seção Hero', 'Destaque inicial responsivo', 'HTML5', false],
    ['adiciona navbar no topo', 'Navbar', 'Menu fixo com blur', 'HTML5', false],
    ['adiciona rodapé', 'Rodapé', 'Footer com copyright', 'HTML5', false],
    ['adiciona banner de aviso', 'Banner de Aviso', 'Faixa dispensável', 'HTML5', false],
    ['adiciona breadcrumb', 'Breadcrumb', 'Trilha de navegação', 'HTML5', false],
    ['adiciona badges coloridas', 'Badges', 'Etiquetas coloridas HTML/CSS/JS', 'HTML5', false],
    ['adiciona citação estilizada', 'Citação', '<blockquote> editorial', 'HTML5', false],
  ];

  const uiVerbs = ['adiciona', 'coloca', 'bota', 'cria', 'faz', 'quero'];
  for (const [phrase, label, desc, cat, rare] of uiCombos) {
    push(`ui-base-${phrase}`, label, phrase, desc, cat, `${label} ${cat} html css`, rare);
    if (phrase.startsWith('adiciona ')) {
      const rest = phrase.slice('adiciona '.length);
      for (const v of uiVerbs) {
        if (v === 'adiciona') continue;
        push(`ui-${v}-${rest}`, label, `${v} ${rest}`, desc, cat, `${label} ${cat} html css`, rare);
      }
    }
  }

  // 7. Combinações de Animações × Estilos rápidos
  const animWords = [
    ['efeito máquina de escrever', 'Digita texto letra por letra', true],
    ['texto gradiente arco-íris', 'Cores correndo nas letras', true],
    ['texto neon brilhante', 'Glow neon animado', false],
    ['fundo gradiente animado', 'Degradê em movimento', false],
    ['fade in suave', 'Aparece suavemente', false],
    ['faz o texto quicar', 'Animação bounce', false],
    ['faz o texto pulsar', 'Animação pulse', false],
    ['faz o texto flutuar', 'Animação float', false],
    ['faz o texto tremer', 'Animação shake', false],
    ['faz girar', 'Rotação contínua', false],
    ['faz piscar', 'Animação blink', false],
    ['adiciona brilho glow', 'Brilho suave no texto', false],
  ] as const;

  const fontWords = ['monospace', 'serif', 'cursiva', 'impact', 'comic', 'pixel', 'moderna'];
  for (const [aw, adesc, rare] of animWords) {
    push(`anim-${aw}`, aw, aw, adesc, 'Animações', `animacao css ${aw}`, rare);
    for (const f of fontWords) {
      push(
        `anim-f-${aw}-${f}`,
        `${aw} + fonte ${f}`,
        `${aw} e fonte ${f}`,
        `${adesc} usando fonte ${f}`,
        'Combos CSS',
        `animacao fonte ${f} css`,
        rare
      );
    }
  }

  // 8. Estilos × Ações de texto comuns
  const textMods = [
    ['centraliza o texto', 'Centraliza na tela com Flexbox'],
    ['deixa o texto em negrito', 'Peso bold forte'],
    ['deixa o texto em itálico', 'Estilo italic'],
    ['deixa o texto sublinhado', 'Sublinhado limpo'],
    ['deixa o texto riscado', 'Linha riscada (line-through)'],
    ['deixa tudo maiúsculo', 'Caixa alta (uppercase)'],
    ['deixa tudo minúsculo', 'Caixa baixa (lowercase)'],
    ['capitaliza o texto', 'Primeira letra maiúscula'],
    ['adiciona sombra no texto', 'Text shadow destacado'],
    ['adiciona contorno no texto', 'Contorno nas letras (text-stroke)'],
    ['deixa preto e branco', 'Filtro grayscale'],
    ['aplica filtro sépia', 'Filtro sépia vintage'],
    ['inverte as cores', 'Filtro invert'],
    ['ativa alto contraste', 'Filtro contrast'],
    ['ativa scroll suave', 'scroll-behavior: smooth'],
    ['deixa somente o texto', 'Remove tudo e mantém só texto HTML'],
    ['alinha à direita', 'text-align: right'],
    ['alinha à esquerda', 'text-align: left'],
    ['justifica o texto', 'text-align: justify'],
    ['remove todas as bordas', 'border: none'],
    ['remove todas as sombras', 'box-shadow e text-shadow none'],
    ['aumenta o espaçamento das letras', 'letter-spacing ampliado'],
    ['remove as margens', 'margin: 0 e padding: 0'],
  ];
  for (const [p, d] of textMods) {
    push(`tmod-${p}`, p, p, d, 'Texto & CSS', `css texto estilo html`);
    push(`tmod2-${p}`, `${p} e centraliza`, `${p} e centraliza tudo`, `${d} + centralizado`, 'Combos CSS', `css texto centraliza`);
  }

  // 9. TODOS os tópicos de HTML5 Avançado, CSS3 & JavaScript (ES6+, DOM & Web APIs)
  const topicTemplates: Array<[string, (k: string) => string]> = [
    ['ensina', (k) => `ensina ${k}`],
    ['como', (k) => `como funciona ${k}`],
    ['ex', (k) => `exemplo de ${k}`],
    ['demo', (k) => `cria demo de ${k}`],
    ['what', (k) => `o que é ${k}`],
    ['add', (k) => `adiciona ${k}`],
    ['guia', (k) => `guia de ${k}`],
    ['mostra', (k) => `mostra ${k}`],
  ];

  const feedTopics = (specs: typeof CSS_TOPIC_SPECS, prefix: string, catPrefix: string) => {
    for (const sp of specs) {
      const mainKw = sp.keywords[0] || sp.id.replace(/-/g, ' ');
      const extra = `${sp.title} ${sp.keywords.join(' ')} ${sp.category} ${(sp.related || []).join(' ')}`;
      push(`m-${prefix}-base-${sp.id}`, sp.title, `ensina ${mainKw}`, sp.desc, catPrefix, extra, true);
      for (const [tsfx, mkPhrase] of topicTemplates) {
        push(`m-${prefix}-${sp.id}-${tsfx}`, sp.title, mkPhrase(mainKw), sp.desc, catPrefix, extra);
      }
      if (sp.keywords[1]) {
        push(`m-${prefix}-${sp.id}-kw2`, sp.title, `exemplo de ${sp.keywords[1]}`, sp.desc, catPrefix, extra);
      }
    }
  };

  feedTopics(HTML_ADVANCED_SPECS, 'hadv', 'HTML5 Avançado');
  feedTopics(CSS_TOPIC_SPECS, 'css', 'CSS3');
  feedTopics(JS_TOPIC_SPECS, 'js', 'JavaScript');

  cachedCommands = list;
  return list;
}

export function getMasterTopicsForTab(tab: 'css' | 'jsapi') {
  const source =
    tab === 'css'
      ? CSS_TOPIC_SPECS
      : [...JS_TOPIC_SPECS, ...HTML_ADVANCED_SPECS];
  return source.map((sp) => {
    const mainKw = sp.keywords[0] || sp.id.replace(/-/g, ' ');
    return {
      id: `master-${tab}-${sp.id}`,
      label: sp.title,
      phrase: `ensina ${mainKw}`,
      category: tab === 'css' ? `CSS · ${sp.category}` : sp.category,
      description: sp.desc,
      rare: true,
      score: 100,
      source: 'catalog' as const,
    };
  });
}

export function getHtmlMasterCommandCount(): number {
  return buildAllHtmlCommands().length;
}

export function searchHtmlMasterCommands(
  rawQuery: string,
  limit = 10
): Array<{
  id: string;
  label: string;
  phrase: string;
  category: string;
  description: string;
  rare?: boolean;
  score: number;
}> {
  const qNorm = normalizePt(rawQuery);
  if (!qNorm) return [];

  const all = buildAllHtmlCommands();
  const tokens = qNorm.split(/[^a-z0-9<>+]+/).filter((t) => t.length >= 2);
  if (tokens.length === 0) return [];

  const scored: Array<{ item: GeneratedHtmlCommand; score: number }> = [];

  for (const cmd of all) {
    const pNorm = normalizePt(cmd.phrase);
    let score = 0;

    if (pNorm === qNorm) score += 120;
    else if (pNorm.startsWith(qNorm)) score += 92;
    else if (pNorm.includes(qNorm)) score += 62;

    let hits = 0;
    for (const tk of tokens) {
      if (cmd.searchKey.includes(tk)) {
        hits++;
        score += tk.length >= 4 ? 22 : 14;
      }
    }
    if (hits === 0 && score === 0) continue;
    if (tokens.length > 1 && hits === tokens.length) score += 28;
    // Pequena preferência para comandos mais curtos e diretos em empate
    score -= Math.min(8, Math.floor(cmd.phrase.length / 18));
    if (cmd.rare) score += 4;

    scored.push({ item: cmd, score });
  }

  scored.sort((a, b) => b.score - a.score);

  const out: Array<{
    id: string;
    label: string;
    phrase: string;
    category: string;
    description: string;
    rare?: boolean;
    score: number;
  }> = [];
  const seenLabels = new Set<string>();
  for (const { item, score } of scored) {
    // Evita floodar o dropdown com 6 variações do mesmo botão
    const groupKey = `${item.category}:${normalizePt(item.label)}`;
    if (seenLabels.has(groupKey)) continue;
    seenLabels.add(groupKey);
    out.push({
      id: item.id,
      label: item.label,
      phrase: item.phrase,
      category: item.category,
      description: item.description,
      rare: item.rare,
      score,
    });
    if (out.length >= limit) break;
  }
  return out;
}
