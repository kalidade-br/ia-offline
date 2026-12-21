import { normalizePt } from './sqliteStore';
import { normalizeBrazilianInput } from './ptSlangAndIntent';
import type { ForjaDatabase } from './sqliteStore';
import { getAutocompleteSuggestions } from './synthesizer';
import type { GenerationPlan } from '../types';
import {
  getHtmlMasterCommandCount,
  getMasterTopicsForTab,
  searchHtmlMasterCommands,
} from './htmlMasterCommands';

export { getHtmlMasterCommandCount };

export type SuggestionCategoryId =
  | 'recomendadas'
  | 'media'
  | 'css'
  | 'jsapi'
  | 'botoes'
  | 'texto'
  | 'efeitos'
  | 'html'
  | 'interativo'
  | 'jogos'
  | 'criar';

export interface SuggestionCategoryMeta {
  id: SuggestionCategoryId;
  label: string;
  shortLabel: string;
}

export interface HtmlSuggestionItem {
  id: string;
  label: string;
  phrase: string;
  description: string;
  category: Exclude<SuggestionCategoryId, 'recomendadas'>;
  tags: string[];
  rare?: boolean;
  /** Se true, preenche no campo de texto em vez de enviar direto (ex.: quando pede valor do usuário) */
  insertOnly?: boolean;
  /** Escopo preferido para ranqueamento contextual */
  scope?: 'any' | 'html' | 'game' | 'empty';
}

export const SUGGESTION_CATEGORIES: SuggestionCategoryMeta[] = [
  { id: 'recomendadas', label: 'Recomendadas', shortLabel: 'Top' },
  { id: 'media', label: 'Mídia & HTML5', shortLabel: 'Mídia' },
  { id: 'css', label: 'CSS3 Completo', shortLabel: 'CSS3' },
  { id: 'jsapi', label: 'JS & Web APIs', shortLabel: 'JS' },
  { id: 'botoes', label: 'Botões', shortLabel: 'Botões' },
  { id: 'efeitos', label: 'Efeitos & Estilos', shortLabel: 'Efeitos' },
  { id: 'html', label: 'HTML Completo', shortLabel: 'HTML' },
  { id: 'interativo', label: 'Interativo & JS', shortLabel: 'JS' },
  { id: 'texto', label: 'Texto & Cor', shortLabel: 'Texto' },
  { id: 'jogos', label: 'Jogos', shortLabel: 'Jogos' },
  { id: 'criar', label: 'Criar do Zero', shortLabel: 'Criar' },
];

export const HTML_SUGGESTION_CATALOG: HtmlSuggestionItem[] = [
  // ======================== MÍDIA & HTML5 NATIVO ========================
  {
    id: 'media-mp4',
    label: 'Player de Vídeo MP4 Completo',
    phrase: 'cria um player de vídeo mp4',
    description: 'Arquivo local, arrastar, URL, velocidade, PiP, tela cheia, atalhos e captura de frame',
    category: 'media',
    tags: ['mp4', 'video', 'player', 'webm', 'ogg', 'html5', 'reprodutor', 'midia', 'pip'],
    rare: true,
    scope: 'any',
  },
  {
    id: 'media-playlist',
    label: 'Playlist de Vídeos MP4',
    phrase: 'cria playlist de vídeos mp4',
    description: 'Fila com vários MP4 locais, próximo/anterior e avanço automático',
    category: 'media',
    tags: ['mp4', 'video', 'playlist', 'lista', 'fila', 'player', 'html5'],
    rare: true,
    scope: 'any',
  },
  {
    id: 'media-mp3',
    label: 'Player de Áudio MP3',
    phrase: 'cria um player de áudio mp3',
    description: 'Toca MP3, WAV ou OGG local/URL com loop e velocidade',
    category: 'media',
    tags: ['mp3', 'audio', 'musica', 'wav', 'ogg', 'player', 'som', 'html5'],
    scope: 'any',
  },
  {
    id: 'media-youtube',
    label: 'Player YouTube Responsivo',
    phrase: 'cria player youtube responsivo',
    description: 'Converte qualquer link ou ID do YouTube em embed 16:9',
    category: 'media',
    tags: ['youtube', 'video', 'iframe', 'embed', 'incorporar', 'html5'],
    scope: 'any',
  },
  {
    id: 'media-pdf',
    label: 'Visualizador de PDF Local',
    phrase: 'cria visualizador de pdf',
    description: 'Abre arquivos PDF locais direto no navegador',
    category: 'media',
    tags: ['pdf', 'leitor', 'visualizador', 'documento', 'iframe', 'html5'],
    rare: true,
    scope: 'any',
  },
  {
    id: 'media-webcam',
    label: 'Câmera / Webcam com Foto',
    phrase: 'cria câmera webcam html5',
    description: 'Liga a webcam e captura foto PNG offline no navegador',
    category: 'media',
    tags: ['webcam', 'camera', 'foto', 'video', 'captura', 'getusermedia', 'html5'],
    rare: true,
    scope: 'any',
  },
  {
    id: 'media-canvas-draw',
    label: 'Quadro de Desenho Canvas',
    phrase: 'cria quadro de desenho canvas',
    description: 'Paint HTML5 com mouse/toque, cor, traço e salvar PNG',
    category: 'media',
    tags: ['canvas', 'desenho', 'paint', 'pincel', 'png', 'html5'],
    rare: true,
    scope: 'any',
  },
  {
    id: 'media-dropzone',
    label: 'Upload Drag & Drop',
    phrase: 'cria upload drag and drop',
    description: 'Arrasta múltiplos arquivos e exibe nome, tipo e tamanho',
    category: 'media',
    tags: ['upload', 'drag', 'drop', 'dropzone', 'arquivo', 'file', 'html5'],
    scope: 'any',
  },
  {
    id: 'media-image-viewer',
    label: 'Visualizador de Imagens (Zoom)',
    phrase: 'cria visualizador de imagens',
    description: 'Abre fotos locais com zoom e rotação 90°',
    category: 'media',
    tags: ['imagem', 'foto', 'zoom', 'girar', 'visualizador', 'html5'],
    scope: 'any',
  },
  {
    id: 'media-iframe',
    label: 'Visualizador Iframe',
    phrase: 'cria visualizador iframe',
    description: 'Embute páginas compatíveis com sandbox seguro',
    category: 'media',
    tags: ['iframe', 'embutir', 'incorporar', 'pagina', 'url', 'html5'],
    scope: 'any',
  },
  {
    id: 'media-all-inputs',
    label: 'Todos os 22 Inputs HTML5',
    phrase: 'mostra todos os 22 inputs html5',
    description: 'Catálogo interativo com todos os tipos de <input> nativos',
    category: 'media',
    tags: ['input', 'inputs', '22', 'formulario', 'form', 'html5', 'todos', 'tipos'],
    rare: true,
    scope: 'any',
  },
  // ======================== BOTÕES ========================
  {
    id: 'btn-3d',
    label: 'Botão 3D Arcade',
    phrase: 'adiciona botão 3d',
    description: 'Botão com profundidade física que afunda ao clicar',
    category: 'botoes',
    tags: ['botao', 'btn', '3d', 'arcade', 'apertavel', 'clique', 'button', 'relevo'],
    scope: 'html',
  },
  {
    id: 'btn-neon',
    label: 'Botão Neon Pulsante',
    phrase: 'adiciona botão neon',
    description: 'Borda luminosa cyberpunk com brilho animado',
    category: 'botoes',
    tags: ['botao', 'btn', 'neon', 'brilho', 'cyberpunk', 'led', 'button', 'gamer'],
    scope: 'html',
  },
  {
    id: 'btn-magnetic',
    label: 'Botão Magnético',
    phrase: 'adiciona botão magnético',
    description: 'Botão raro que é atraído pelo cursor do mouse',
    category: 'botoes',
    tags: ['botao', 'btn', 'magnetico', 'ima', 'mouse', 'cursor', 'raro', 'button', 'interativo'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'btn-ripple',
    label: 'Botão com Onda (Ripple)',
    phrase: 'adiciona botão ripple',
    description: 'Cria uma onda radial saindo exatamente onde você clicou',
    category: 'botoes',
    tags: ['botao', 'btn', 'ripple', 'onda', 'material', 'clique', 'button', 'efeito'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'btn-shimmer',
    label: 'Botão Brilho Deslizante',
    phrase: 'adiciona botão shimmer',
    description: 'Reflexo metálico contínuo passando pelo botão',
    category: 'botoes',
    tags: ['botao', 'btn', 'shimmer', 'reflexo', 'brilho', 'deslizante', 'metalico', 'premium'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'btn-runaway',
    label: 'Botão Fujão',
    phrase: 'adiciona botão fujão',
    description: 'Desvia do mouse e muda a frase quando chegam perto',
    category: 'botoes',
    tags: ['botao', 'btn', 'fujao', 'foge', 'mouse', 'impossivel', 'brincadeira', 'engraçado', 'troll'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'btn-confetti',
    label: 'Botão Explosão de Confetes',
    phrase: 'adiciona botão confete',
    description: 'Dispara chuva colorida de confetes em Canvas',
    category: 'botoes',
    tags: ['botao', 'btn', 'confete', 'festa', 'explosao', 'comemoracao', 'canvas', 'raro'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'btn-cta',
    label: 'Botão Bonito (Gradiente)',
    phrase: 'adiciona um botão bonito',
    description: 'Botão pill em degradê com sombra suave',
    category: 'botoes',
    tags: ['botao', 'btn', 'bonito', 'cta', 'gradiente', 'degrade', 'button'],
    scope: 'html',
  },
  {
    id: 'btn-whatsapp',
    label: 'Botão WhatsApp Flutuante',
    phrase: 'adiciona botão whatsapp',
    description: 'Botão fixo no canto com link direto wa.me',
    category: 'botoes',
    tags: ['botao', 'whatsapp', 'zap', 'wpp', 'contato', 'flutuante', 'link'],
    scope: 'html',
  },
  {
    id: 'btn-theme',
    label: 'Botão Claro / Escuro',
    phrase: 'adiciona botão alternar tema',
    description: 'Troca tema claro/escuro e salva no navegador',
    category: 'botoes',
    tags: ['botao', 'tema', 'escuro', 'claro', 'dark', 'light', 'alternar', 'sol', 'lua'],
    scope: 'html',
  },
  {
    id: 'btn-copy',
    label: 'Botão Copiar Texto',
    phrase: 'adiciona botão copiar texto',
    description: 'Copia o texto da página para a área de transferência',
    category: 'botoes',
    tags: ['botao', 'copiar', 'clipboard', 'ctrl+c', 'texto', 'link'],
    scope: 'html',
  },
  {
    id: 'btn-totop',
    label: 'Botão Voltar ao Topo',
    phrase: 'adiciona botão voltar ao topo',
    description: 'Seta flutuante com rolagem suave para o início',
    category: 'botoes',
    tags: ['botao', 'topo', 'subir', 'scroll', 'voltar', 'flutuante', 'seta'],
    scope: 'html',
  },
  {
    id: 'btn-fullscreen',
    label: 'Botão Tela Cheia',
    phrase: 'adiciona botão tela cheia',
    description: 'Entra e sai do modo fullscreen nativo do navegador',
    category: 'botoes',
    tags: ['botao', 'tela cheia', 'fullscreen', 'maximizar', 'api'],
    scope: 'html',
  },
  {
    id: 'btn-tts',
    label: 'Botão Ler em Voz Alta',
    phrase: 'adiciona botão ler em voz alta',
    description: 'Narra o texto da página em PT-BR offline via navegador',
    category: 'botoes',
    tags: ['botao', 'voz', 'ler', 'narrador', 'audio', 'tts', 'acessibilidade', 'falar'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'btn-share',
    label: 'Botão Compartilhar',
    phrase: 'adiciona botão compartilhar',
    description: 'Usa menu nativo de compartilhar (ou copia o link)',
    category: 'botoes',
    tags: ['botao', 'compartilhar', 'share', 'link', 'enviar'],
    scope: 'html',
  },
  {
    id: 'btn-print',
    label: 'Botão Imprimir / PDF',
    phrase: 'adiciona botão imprimir',
    description: 'Abre diálogo para imprimir ou salvar a página em PDF',
    category: 'botoes',
    tags: ['botao', 'imprimir', 'pdf', 'print', 'salvar'],
    scope: 'html',
  },
  {
    id: 'btn-download-html',
    label: 'Botão Baixar HTML',
    phrase: 'adiciona botão baixar html',
    description: 'Baixa a própria página como arquivo pagina.html',
    category: 'botoes',
    tags: ['botao', 'baixar', 'download', 'exportar', 'html', 'arquivo'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'btn-switch',
    label: 'Switch / Interruptor Animado',
    phrase: 'adiciona switch animado',
    description: 'Interruptor liga/desliga suave em HTML + CSS',
    category: 'botoes',
    tags: ['botao', 'switch', 'interruptor', 'toggle', 'liga', 'desliga', 'checkbox'],
    scope: 'html',
  },
  {
    id: 'btn-dropdown',
    label: 'Botão com Menu Dropdown',
    phrase: 'adiciona menu dropdown',
    description: 'Botão que abre lista suspensa acessível ao clicar',
    category: 'botoes',
    tags: ['botao', 'dropdown', 'menu', 'suspenso', 'opcoes', 'select'],
    scope: 'html',
  },
  {
    id: 'btn-fab',
    label: 'Botão Flutuante FAB',
    phrase: 'adiciona botão fab',
    description: 'Botão + no canto que abre ações rápidas',
    category: 'botoes',
    tags: ['botao', 'fab', 'flutuante', 'radial', 'menu', 'mais', 'acoes'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'btn-toast',
    label: 'Botão com Notificação Toast',
    phrase: 'adiciona notificação toast',
    description: 'Dispara um aviso elegante flutuante no canto',
    category: 'botoes',
    tags: ['botao', 'toast', 'notificacao', 'aviso', 'popup', 'alerta', 'feedback'],
    scope: 'html',
  },
  {
    id: 'btn-drawer',
    label: 'Botão Menu Hambúrguer',
    phrase: 'adiciona menu hamburguer',
    description: 'Abre gaveta lateral deslizante (drawer)',
    category: 'botoes',
    tags: ['botao', 'menu', 'hamburguer', 'lateral', 'drawer', 'gaveta', 'mobile'],
    scope: 'html',
  },
  {
    id: 'btn-a11y',
    label: 'Botões A− / A+ (Acessibilidade)',
    phrase: 'adiciona controle de fonte A+ A-',
    description: 'Permite o leitor aumentar ou diminuir o tamanho da letra',
    category: 'botoes',
    tags: ['botao', 'acessibilidade', 'fonte', 'zoom', 'a+', 'a-', 'letra', 'html'],
    scope: 'html',
  },
  {
    id: 'btn-audio',
    label: 'Botão Player de Som Ambiente',
    phrase: 'adiciona player de som ambiente',
    description: 'Toca som suave sintetizado via Web Audio offline',
    category: 'botoes',
    tags: ['botao', 'som', 'audio', 'musica', 'player', 'relaxante', 'webaudio'],
    rare: true,
    scope: 'html',
  },

  // ======================== EFEITOS & ESTILOS ========================
  {
    id: 'fx-glass',
    label: 'Glassmorphism (Vidro Fosco)',
    phrase: 'deixa com estilo glassmorphism',
    description: 'Fundo em gradiente profundo com cartões translúcidos',
    category: 'efeitos',
    tags: ['css', 'estilo', 'vidro', 'fosco', 'glass', 'blur', 'moderno', 'tema'],
    scope: 'html',
  },
  {
    id: 'fx-aurora',
    label: 'Aurora Boreal Animada',
    phrase: 'adiciona fundo aurora boreal',
    description: 'Luzes coloridas difusas flutuando atrás da página',
    category: 'efeitos',
    tags: ['efeito', 'aurora', 'boreal', 'blobs', 'fundo', 'animado', 'raro', 'luzes'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'fx-matrix',
    label: 'Chuva de Código Matrix',
    phrase: 'adiciona efeito matrix',
    description: 'Canvas verde em estilo hacker rodando atrás do texto',
    category: 'efeitos',
    tags: ['efeito', 'matrix', 'hacker', 'codigo', 'chuva', 'verde', 'canvas', 'raro'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'fx-spotlight',
    label: 'Holofote no Mouse (Spotlight)',
    phrase: 'adiciona efeito spotlight',
    description: 'Luz radial que acompanha o movimento do cursor',
    category: 'efeitos',
    tags: ['efeito', 'spotlight', 'holofote', 'lanterna', 'mouse', 'cursor', 'raro'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'fx-glitch',
    label: 'Glitch Cyberpunk',
    phrase: 'adiciona efeito glitch',
    description: 'Distorção RGB digital no título e texto',
    category: 'efeitos',
    tags: ['efeito', 'glitch', 'cyberpunk', 'rgb', 'texto', 'erro', 'raro'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'fx-holo',
    label: 'Efeito Holográfico Iridescente',
    phrase: 'adiciona efeito holográfico',
    description: 'Reflexo arco-íris metálico animado em cartões e botões',
    category: 'efeitos',
    tags: ['efeito', 'holografico', 'holo', 'arco-iris', 'metalico', 'card', 'raro'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'fx-crt',
    label: 'Monitor Antigo (CRT / Scanlines)',
    phrase: 'adiciona efeito crt scanlines',
    description: 'Linhas retrô de TV/monitor arcade sobre a tela',
    category: 'efeitos',
    tags: ['efeito', 'crt', 'scanlines', 'retro', 'tv', 'monitor', 'arcade', 'raro'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'fx-cursor',
    label: 'Cursor Luminoso Personalizado',
    phrase: 'adiciona cursor luminoso',
    description: 'Anel neon suave seguindo o ponteiro do mouse',
    category: 'efeitos',
    tags: ['efeito', 'cursor', 'mouse', 'luminoso', 'trilha', 'rastro', 'neon'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'fx-neumorph',
    label: 'Neumorphism (Relevo Suave)',
    phrase: 'deixa com estilo neumorfismo',
    description: 'Visual macio em relevo claro estilo hardware moderno',
    category: 'efeitos',
    tags: ['css', 'estilo', 'neumorfismo', 'relevo', 'suave', 'claro'],
    scope: 'html',
  },
  {
    id: 'fx-brutalist',
    label: 'Neo-Brutalismo (HQ)',
    phrase: 'deixa com estilo brutalista',
    description: 'Bordas grossas pretas, sombra dura e cores vibrantes',
    category: 'efeitos',
    tags: ['css', 'estilo', 'brutalista', 'hq', 'quadrinho', 'amarelo', 'ousado'],
    scope: 'html',
  },
  {
    id: 'fx-luxury',
    label: 'Luxo Preto & Dourado',
    phrase: 'deixa com estilo luxo preto e dourado',
    description: 'Tipografia serifada e brilho dourado elegante',
    category: 'efeitos',
    tags: ['css', 'estilo', 'luxo', 'dourado', 'preto', 'chique', 'premium', 'elegante'],
    scope: 'html',
  },
  {
    id: 'fx-vaporwave',
    label: 'Synthwave / Vaporwave',
    phrase: 'deixa com estilo synthwave',
    description: 'Estética anos 80 roxa, magenta e ciano neon',
    category: 'efeitos',
    tags: ['css', 'estilo', 'synthwave', 'vaporwave', 'retro', 'anos 80', 'neon'],
    scope: 'html',
  },
  {
    id: 'fx-pastel',
    label: 'Pastel Suave',
    phrase: 'deixa com estilo pastel',
    description: 'Paleta delicada rosa, lavanda e menta',
    category: 'efeitos',
    tags: ['css', 'estilo', 'pastel', 'suave', 'fofo', 'rosa', 'kawaii'],
    scope: 'html',
  },
  {
    id: 'fx-gamer',
    label: 'Estilo Gamer RGB',
    phrase: 'deixa com estilo gamer rgb',
    description: 'Visual esports escuro com ciano, roxo e rosa',
    category: 'efeitos',
    tags: ['css', 'estilo', 'gamer', 'rgb', 'esports', 'escuro'],
    scope: 'html',
  },
  {
    id: 'fx-minimal',
    label: 'Minimalista Clean',
    phrase: 'deixa com estilo minimalista',
    description: 'Visual limpo estilo editorial / Apple / Notion',
    category: 'efeitos',
    tags: ['css', 'estilo', 'minimalista', 'clean', 'limpo', 'apple', 'branco'],
    scope: 'html',
  },
  {
    id: 'fx-snow',
    label: 'Neve Caindo',
    phrase: 'adiciona neve caindo',
    description: 'Partículas de flocos de neve leves em Canvas',
    category: 'efeitos',
    tags: ['efeito', 'neve', 'flocos', 'inverno', 'canvas', 'fundo'],
    scope: 'html',
  },
  {
    id: 'fx-stars',
    label: 'Céu Estrelado',
    phrase: 'adiciona estrelas no fundo',
    description: 'Estrelas cintilando suavemente no plano de fundo',
    category: 'efeitos',
    tags: ['efeito', 'estrelas', 'ceu', 'espaco', 'noite', 'canvas'],
    scope: 'html',
  },
  {
    id: 'fx-bubbles',
    label: 'Bolhas Flutuantes',
    phrase: 'adiciona bolhas flutuantes',
    description: 'Bolhas translúcidas subindo continuamente pela tela',
    category: 'efeitos',
    tags: ['efeito', 'bolhas', 'agua', 'fundo', 'animacao'],
    scope: 'html',
  },
  {
    id: 'fx-particles',
    label: 'Partículas Flutuantes',
    phrase: 'adiciona partículas no fundo',
    description: 'Esferas leves vagando em câmera lenta no fundo',
    category: 'efeitos',
    tags: ['efeito', 'particulas', 'fundo', 'canvas', 'animado'],
    scope: 'html',
  },
  {
    id: 'fx-anim-bg',
    label: 'Fundo Gradiente Animado',
    phrase: 'coloca fundo gradiente animado',
    description: 'Degradê multicolorido que muda suavemente',
    category: 'efeitos',
    tags: ['efeito', 'fundo', 'gradiente', 'degrade', 'animado', 'cores'],
    scope: 'html',
  },
  {
    id: 'fx-grayscale',
    label: 'Filtro Preto e Branco',
    phrase: 'deixa preto e branco',
    description: 'Aplica filtro grayscale em toda a página',
    category: 'efeitos',
    tags: ['filtro', 'preto e branco', 'grayscale', 'cinza', 'css'],
    scope: 'html',
  },
  {
    id: 'fx-sepia',
    label: 'Filtro Sépia (Vintage)',
    phrase: 'aplica filtro sépia',
    description: 'Tom fotográfico antigo aconchegante',
    category: 'efeitos',
    tags: ['filtro', 'sepia', 'vintage', 'antigo', 'foto', 'css'],
    scope: 'html',
  },

  // ======================== HTML COMPLETO & SEMÂNTICO ========================
  {
    id: 'html-semantic',
    label: 'Estrutura HTML5 Semântica',
    phrase: 'adiciona html semântico',
    description: 'Insere <header> e <aside> semânticos e acessíveis',
    category: 'html',
    tags: ['html', 'semantico', 'header', 'aside', 'main', 'acessibilidade', 'seo'],
    scope: 'html',
  },
  {
    id: 'html-navbar',
    label: 'Navbar / Menu no Topo',
    phrase: 'adiciona navbar no topo',
    description: 'Barra fixa de navegação com efeito blur',
    category: 'html',
    tags: ['html', 'navbar', 'menu', 'topo', 'navegacao', 'cabecalho', 'header'],
    scope: 'html',
  },
  {
    id: 'html-hero',
    label: 'Seção Hero Moderna',
    phrase: 'adiciona seção hero',
    description: 'Destaque inicial com título grande, texto e botão CTA',
    category: 'html',
    tags: ['html', 'hero', 'banner', 'capa', 'topo', 'landing', 'secao'],
    scope: 'html',
  },
  {
    id: 'html-cards',
    label: 'Grade de 3 Cards',
    phrase: 'adiciona 3 cards responsivos',
    description: 'Cartões adaptáveis em CSS Grid para celular e desktop',
    category: 'html',
    tags: ['html', 'cards', 'cartoes', 'grid', 'grade', 'layout', 'responsivo'],
    scope: 'html',
  },
  {
    id: 'html-pricing',
    label: 'Tabela de Preços (3 planos)',
    phrase: 'adiciona tabela de preços',
    description: 'Planos Básico, Pro (destacado) e Equipe responsivos',
    category: 'html',
    tags: ['html', 'precos', 'planos', 'tabela', 'assinatura', 'saas'],
    scope: 'html',
  },
  {
    id: 'html-table',
    label: 'Tabela HTML com Filtro',
    phrase: 'adiciona tabela responsiva',
    description: 'Tabela <table> com rolagem mobile e busca instantânea',
    category: 'html',
    tags: ['html', 'tabela', 'table', 'filtro', 'dados', 'linhas', 'colunas'],
    scope: 'html',
  },
  {
    id: 'html-form',
    label: 'Formulário de Contato',
    phrase: 'adiciona formulário de contato',
    description: 'Campos nome, e-mail, mensagem com validação nativa',
    category: 'html',
    tags: ['html', 'formulario', 'form', 'contato', 'input', 'email', 'textarea'],
    scope: 'html',
  },
  {
    id: 'html-login',
    label: 'Tela de Login',
    phrase: 'adiciona tela de login',
    description: 'Formulário de e-mail e senha estilizado e responsivo',
    category: 'html',
    tags: ['html', 'login', 'entrar', 'senha', 'form', 'autenticacao', 'email'],
    scope: 'html',
  },
  {
    id: 'html-faq',
    label: 'FAQ / Accordion (<details>)',
    phrase: 'adiciona faq accordion',
    description: 'Perguntas expansíveis com HTML5 nativo <details>/<summary>',
    category: 'html',
    tags: ['html', 'faq', 'accordion', 'sanfona', 'details', 'summary', 'perguntas'],
    scope: 'html',
  },
  {
    id: 'html-tabs',
    label: 'Abas Interativas (Tabs)',
    phrase: 'adiciona abas interativas',
    description: 'Navegação em abas acessíveis com troca dinâmica de conteúdo',
    category: 'html',
    tags: ['html', 'abas', 'tabs', 'tablist', 'navegacao'],
    scope: 'html',
  },
  {
    id: 'html-timeline',
    label: 'Linha do Tempo (Timeline)',
    phrase: 'adiciona linha do tempo',
    description: 'Etapas verticais conectadas por barra colorida',
    category: 'html',
    tags: ['html', 'timeline', 'linha do tempo', 'etapas', 'historico', 'roadmap'],
    scope: 'html',
  },
  {
    id: 'html-gallery',
    label: 'Galeria em Grade',
    phrase: 'adiciona galeria responsiva',
    description: 'Grid visual 4:3 pronto para fotos ou cartões visuais',
    category: 'html',
    tags: ['html', 'galeria', 'gallery', 'fotos', 'grid', 'imagens'],
    scope: 'html',
  },
  {
    id: 'html-progress',
    label: 'Barra de Progresso (<progress>)',
    phrase: 'adiciona barra de progresso',
    description: 'Medidor nativo HTML5 estilizado',
    category: 'html',
    tags: ['html', 'progresso', 'progress', 'barra', 'porcentagem', 'medidor'],
    scope: 'html',
  },
  {
    id: 'html-readbar',
    label: 'Barra de Leitura no Topo',
    phrase: 'adiciona barra de leitura',
    description: 'Acompanha a rolagem da página com faixa colorida no topo',
    category: 'html',
    tags: ['html', 'barra', 'leitura', 'scroll', 'progresso', 'topo'],
    scope: 'html',
  },
  {
    id: 'html-marquee',
    label: 'Letreiro Deslizante (Marquee)',
    phrase: 'adiciona letreiro deslizante',
    description: 'Faixa contínua em CSS moderno sem tag obsoleta',
    category: 'html',
    tags: ['html', 'letreiro', 'marquee', 'faixa', 'texto passando', 'animado'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'html-breadcrumb',
    label: 'Breadcrumb (Trilha)',
    phrase: 'adiciona breadcrumb',
    description: 'Caminho de navegação acessível <nav aria-label>',
    category: 'html',
    tags: ['html', 'breadcrumb', 'trilha', 'caminho', 'navegacao', 'seo'],
    scope: 'html',
  },
  {
    id: 'html-badges',
    label: 'Badges / Etiquetas Coloridas',
    phrase: 'adiciona badges coloridas',
    description: 'Etiquetas compactas HTML5, CSS3, JavaScript e Responsivo',
    category: 'html',
    tags: ['html', 'badges', 'etiquetas', 'tags', 'selos', 'pill'],
    scope: 'html',
  },
  {
    id: 'html-quote',
    label: 'Citação (<blockquote>)',
    phrase: 'adiciona citação estilizada',
    description: 'Bloco editorial com barra lateral e autor',
    category: 'html',
    tags: ['html', 'citacao', 'blockquote', 'frase', 'editorial'],
    scope: 'html',
  },
  {
    id: 'html-code',
    label: 'Bloco de Código Copiável',
    phrase: 'adiciona bloco de código',
    description: 'Caixa <pre><code> escura com botão de copiar',
    category: 'html',
    tags: ['html', 'codigo', 'pre', 'code', 'snippet', 'copiar'],
    scope: 'html',
  },
  {
    id: 'html-tooltip',
    label: 'Tooltip CSS Puro',
    phrase: 'adiciona tooltip',
    description: 'Dica flutuante sem JavaScript ao passar o mouse',
    category: 'html',
    tags: ['html', 'tooltip', 'dica', 'hover', 'css'],
    scope: 'html',
  },
  {
    id: 'html-skeleton',
    label: 'Skeleton Loader',
    phrase: 'adiciona skeleton loader',
    description: 'Barras animadas simulando carregamento de conteúdo',
    category: 'html',
    tags: ['html', 'skeleton', 'loading', 'carregando', 'esqueleto', 'shimmer'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'html-banner',
    label: 'Banner de Aviso Dispensável',
    phrase: 'adiciona banner de aviso',
    description: 'Faixa de alerta no topo com botão × para fechar',
    category: 'html',
    tags: ['html', 'banner', 'aviso', 'alerta', 'topo', 'faixa'],
    scope: 'html',
  },
  {
    id: 'html-footer',
    label: 'Rodapé (Footer)',
    phrase: 'adiciona rodapé',
    description: 'Rodapé semântico com copyright do ano atual',
    category: 'html',
    tags: ['html', 'rodape', 'footer', 'copyright', 'baixo'],
    scope: 'html',
  },
  {
    id: 'html-cookies',
    label: 'Banner de Cookies',
    phrase: 'adiciona aviso de cookies',
    description: 'Aviso de privacidade com botão Entendi salvo localmente',
    category: 'html',
    tags: ['html', 'cookies', 'lgpd', 'privacidade', 'banner'],
    scope: 'html',
  },
  {
    id: 'html-seo',
    label: 'Meta Tags SEO & OpenGraph',
    phrase: 'adiciona meta seo',
    description: 'Melhora compartilhamento e indexação da página',
    category: 'html',
    tags: ['html', 'seo', 'meta', 'opengraph', 'google', 'head'],
    scope: 'html',
  },
  {
    id: 'html-plain-text',
    label: 'Deixar Somente o Texto',
    phrase: 'deixa somente o texto',
    description: 'Remove tudo e deixa só o texto puro em HTML limpo',
    category: 'html',
    tags: ['html', 'puro', 'somente texto', 'so texto', 'limpar', 'minimo'],
    scope: 'html',
  },

  // ======================== INTERATIVO & JS ========================
  {
    id: 'js-cmdk',
    label: 'Paleta de Comandos (Ctrl+K)',
    phrase: 'adiciona paleta de comandos ctrl+k',
    description: 'Menu de busca rápida estilo VS Code com <dialog>',
    category: 'interativo',
    tags: ['js', 'paleta', 'comandos', 'ctrl+k', 'busca', 'dialog', 'atalho', 'raro'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'js-modal',
    label: 'Modal Nativo (<dialog>)',
    phrase: 'adiciona janela modal',
    description: 'Popup acessível que fecha com tecla Esc',
    category: 'interativo',
    tags: ['js', 'html', 'modal', 'popup', 'dialog', 'janela', 'esc'],
    scope: 'html',
  },
  {
    id: 'js-kanban',
    label: 'Quadro Kanban Interativo',
    phrase: 'adiciona quadro kanban',
    description: 'Colunas A fazer / Fazendo / Feito com botão mover e adicionar',
    category: 'interativo',
    tags: ['js', 'kanban', 'tarefas', 'quadro', 'colunas', 'produtividade', 'raro'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'js-flip',
    label: 'Flip Card 3D Giratório',
    phrase: 'adiciona flip card 3d',
    description: 'Cartão que gira 180° revelando o verso secreto',
    category: 'interativo',
    tags: ['js', 'css', 'flip', 'card', '3d', 'girar', 'verso', 'raro'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'js-carousel',
    label: 'Carrossel de Slides',
    phrase: 'adiciona carrossel de slides',
    description: 'Slider horizontal suave com setas anterior/próximo',
    category: 'interativo',
    tags: ['js', 'carrossel', 'carousel', 'slides', 'slider', 'galeria'],
    scope: 'html',
  },
  {
    id: 'js-todo',
    label: 'Lista de Tarefas (To-Do)',
    phrase: 'adiciona lista de tarefas',
    description: 'Adiciona, risca e exclui tarefas salvas no navegador',
    category: 'interativo',
    tags: ['js', 'todo', 'lista', 'tarefas', 'localstorage', 'app'],
    scope: 'html',
  },
  {
    id: 'js-checklist',
    label: 'Checklist com Progresso',
    phrase: 'adiciona checklist',
    description: 'Marca itens e atualiza a porcentagem em tempo real',
    category: 'interativo',
    tags: ['js', 'checklist', 'checkbox', 'progresso', 'tarefas'],
    scope: 'html',
  },
  {
    id: 'js-postit',
    label: 'Post-it (Nota Adesiva)',
    phrase: 'adiciona post-it',
    description: 'Bloco de notas amarelo com salvamento automático',
    category: 'interativo',
    tags: ['js', 'post-it', 'nota', 'adesiva', 'bloco', 'localstorage'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'js-pwgen',
    label: 'Gerador de Senhas Seguras',
    phrase: 'adiciona gerador de senha',
    description: 'Gera senhas criptográficas fortes com crypto.getRandomValues',
    category: 'interativo',
    tags: ['js', 'senha', 'gerador', 'seguranca', 'crypto', 'aleatoria', 'raro'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'js-countdown',
    label: 'Contagem Regressiva (5 min)',
    phrase: 'adiciona contagem regressiva',
    description: 'Temporizador com botões Iniciar, Pausar e Reset',
    category: 'interativo',
    tags: ['js', 'contagem', 'regressiva', 'countdown', 'temporizador', 'timer'],
    scope: 'html',
  },
  {
    id: 'js-stopwatch',
    label: 'Cronômetro',
    phrase: 'adiciona cronômetro',
    description: 'Mede tempo com precisão de décimos de segundo',
    category: 'interativo',
    tags: ['js', 'cronometro', 'stopwatch', 'tempo', 'timer'],
    scope: 'html',
  },
  {
    id: 'js-clock',
    label: 'Relógio Digital ao Vivo',
    phrase: 'adiciona relógio digital',
    description: 'Mostra hora atual em formato PT-BR no topo',
    category: 'interativo',
    tags: ['js', 'relogio', 'hora', 'digital', 'tempo'],
    scope: 'html',
  },
  {
    id: 'js-counter',
    label: 'Contador (+ / − / Zerar)',
    phrase: 'adiciona contador de cliques',
    description: 'Contador interativo que guarda o número salvo',
    category: 'interativo',
    tags: ['js', 'contador', 'cliques', 'numero', 'soma'],
    scope: 'html',
  },
  {
    id: 'js-search',
    label: 'Barra de Pesquisa na Página',
    phrase: 'adiciona barra de pesquisa',
    description: 'Filtra seções e parágrafos em tempo real',
    category: 'interativo',
    tags: ['js', 'pesquisa', 'busca', 'search', 'filtro', 'input'],
    scope: 'html',
  },
  {
    id: 'js-stars',
    label: 'Avaliação por Estrelas (1–5)',
    phrase: 'adiciona avaliação por estrelas',
    description: 'Componente clicável de notas 1 a 5 estrelas',
    category: 'interativo',
    tags: ['js', 'avaliacao', 'estrelas', 'rating', 'nota', 'feedback'],
    scope: 'html',
  },
  {
    id: 'js-colorpicker',
    label: 'Seletor de Cor da Página',
    phrase: 'adiciona seletor de cor',
    description: 'Deixa o usuário escolher a cor do fundo ao vivo',
    category: 'interativo',
    tags: ['js', 'cor', 'seletor', 'picker', 'fundo', 'color'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'js-spinner',
    label: 'Tela de Loading (Spinner)',
    phrase: 'adiciona spinner de carregamento',
    description: 'Animação rápida de entrada que some sozinha',
    category: 'interativo',
    tags: ['js', 'spinner', 'loading', 'carregando', 'entrada'],
    scope: 'html',
  },

  // ======================== TEXTO & COR ========================
  {
    id: 'txt-replace',
    label: 'Trocar o texto escrito…',
    phrase: 'troca o texto para ""',
    description: 'Digite o novo texto dentro das aspas (ou sem aspas)',
    category: 'texto',
    tags: ['texto', 'trocar', 'mudar', 'escrever', 'frase', 'editar', 'palavra'],
    insertOnly: true,
    scope: 'html',
  },
  {
    id: 'txt-color-red',
    label: 'Texto vermelho',
    phrase: 'muda a cor do texto para vermelho',
    description: 'Pinta o texto principal de vermelho',
    category: 'texto',
    tags: ['cor', 'texto', 'vermelho', 'letra', 'pintar'],
    scope: 'html',
  },
  {
    id: 'txt-color-blue',
    label: 'Texto azul',
    phrase: 'muda a cor do texto para azul',
    description: 'Pinta o texto principal de azul',
    category: 'texto',
    tags: ['cor', 'texto', 'azul', 'letra', 'pintar'],
    scope: 'html',
  },
  {
    id: 'txt-color-gold',
    label: 'Texto dourado',
    phrase: 'muda a cor do texto para dourado',
    description: 'Aplica tom dourado elegante',
    category: 'texto',
    tags: ['cor', 'texto', 'dourado', 'ouro', 'letra'],
    scope: 'html',
  },
  {
    id: 'txt-bg-black',
    label: 'Fundo preto',
    phrase: 'muda o fundo para preto',
    description: 'Escurece o plano de fundo da página',
    category: 'texto',
    tags: ['fundo', 'preto', 'escuro', 'background', 'cor'],
    scope: 'any',
  },
  {
    id: 'txt-bg-grad',
    label: 'Fundo degradê roxo e azul',
    phrase: 'fundo gradiente roxo e azul',
    description: 'Cria degradê suave de duas cores',
    category: 'texto',
    tags: ['fundo', 'gradiente', 'degrade', 'roxo', 'azul', 'cor'],
    scope: 'html',
  },
  {
    id: 'txt-center',
    label: 'Centralizar na tela',
    phrase: 'centraliza o texto no meio da tela',
    description: 'Centraliza vertical e horizontalmente com Flexbox',
    category: 'texto',
    tags: ['centralizar', 'centro', 'meio', 'alinhar', 'flex', 'texto'],
    scope: 'html',
  },
  {
    id: 'txt-big',
    label: 'Texto gigante',
    phrase: 'deixa a letra gigante',
    description: 'Aumenta bem o tamanho da tipografia',
    category: 'texto',
    tags: ['tamanho', 'grande', 'gigante', 'enorme', 'aumentar', 'letra', 'fonte'],
    scope: 'html',
  },
  {
    id: 'txt-bold',
    label: 'Texto em negrito',
    phrase: 'deixa o texto em negrito',
    description: 'Aplica peso forte na fonte',
    category: 'texto',
    tags: ['negrito', 'bold', 'grossa', 'texto', 'fonte'],
    scope: 'html',
  },
  {
    id: 'txt-upper',
    label: 'Tudo em MAIÚSCULAS',
    phrase: 'deixa tudo maiúsculo',
    description: 'Converte exibição do texto para caixa alta',
    category: 'texto',
    tags: ['maiusculo', 'caixa alta', 'uppercase', 'texto'],
    scope: 'html',
  },
  {
    id: 'txt-typewriter',
    label: 'Efeito Máquina de Escrever',
    phrase: 'efeito máquina de escrever no texto',
    description: 'Digita o texto letra por letra na tela',
    category: 'texto',
    tags: ['texto', 'maquina', 'escrever', 'digitando', 'typewriter', 'animacao'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'txt-rainbow',
    label: 'Texto Gradiente Arco-Íris',
    phrase: 'texto gradiente arco-íris animado',
    description: 'Cores animadas correndo dentro das letras',
    category: 'texto',
    tags: ['texto', 'arco-iris', 'gradiente', 'degrade', 'colorido', 'animado'],
    rare: true,
    scope: 'html',
  },
  {
    id: 'txt-neon',
    label: 'Texto Neon Brilhante',
    phrase: 'texto neon brilhante',
    description: 'Glow neon alternando ciano e magenta',
    category: 'texto',
    tags: ['texto', 'neon', 'brilho', 'glow', 'escuro'],
    scope: 'html',
  },
  {
    id: 'txt-font-mono',
    label: 'Fonte Monospace (Código)',
    phrase: 'muda a fonte para monospace',
    description: 'Estilo terminal/programador',
    category: 'texto',
    tags: ['fonte', 'mono', 'monospace', 'codigo', 'terminal', 'letra'],
    scope: 'html',
  },
  {
    id: 'txt-font-serif',
    label: 'Fonte Serif Clássica',
    phrase: 'muda a fonte para serif',
    description: 'Estilo livro, revista ou editorial',
    category: 'texto',
    tags: ['fonte', 'serif', 'classica', 'livro', 'elegante'],
    scope: 'html',
  },
  {
    id: 'txt-font-cursive',
    label: 'Fonte Cursiva',
    phrase: 'muda a fonte para cursiva',
    description: 'Aparência manuscrita / caligrafia',
    category: 'texto',
    tags: ['fonte', 'cursiva', 'manuscrita', 'caligrafia'],
    scope: 'html',
  },
  {
    id: 'txt-bounce',
    label: 'Texto Quicando (Bounce)',
    phrase: 'faz o texto quicar',
    description: 'Animação suave pulando',
    category: 'texto',
    tags: ['animacao', 'quicar', 'pular', 'bounce', 'texto'],
    scope: 'html',
  },
  {
    id: 'txt-pulse',
    label: 'Texto Pulsando',
    phrase: 'faz o texto pulsar',
    description: 'Efeito de batimento suave',
    category: 'texto',
    tags: ['animacao', 'pulsar', 'pulse', 'texto'],
    scope: 'html',
  },
  {
    id: 'txt-float',
    label: 'Texto Flutuando',
    phrase: 'faz o texto flutuar',
    description: 'Movimento contínuo de levitação',
    category: 'texto',
    tags: ['animacao', 'flutuar', 'float', 'texto'],
    scope: 'html',
  },
  {
    id: 'txt-shadow',
    label: 'Sombra no Texto',
    phrase: 'adiciona sombra no texto',
    description: 'Dá destaque e legibilidade com text-shadow',
    category: 'texto',
    tags: ['texto', 'sombra', 'text-shadow', 'destaque'],
    scope: 'html',
  },

  // ======================== JOGOS ========================
  {
    id: 'game-move-btns',
    label: 'Botões de Movimento Touch',
    phrase: 'adiciona botões de movimento embaixo',
    description: 'Controles na tela para celular e mouse',
    category: 'jogos',
    tags: ['jogo', 'botoes', 'movimento', 'controle', 'touch', 'celular', 'setas'],
    scope: 'game',
  },
  {
    id: 'game-godmode',
    label: 'Vida Ilimitada / Imortal',
    phrase: 'coloca vida ilimitada',
    description: 'Deixa o jogador invencível para testar tudo',
    category: 'jogos',
    tags: ['jogo', 'vida', 'ilimitada', 'infinita', 'imortal', 'godmode'],
    scope: 'game',
  },
  {
    id: 'game-boss',
    label: 'Adicionar Chefe (Boss)',
    phrase: 'coloca chefe (boss)',
    description: 'Insere batalha contra chefão com barra de vida',
    category: 'jogos',
    tags: ['jogo', 'boss', 'chefe', 'chefao', 'inimigo'],
    scope: 'game',
  },
  {
    id: 'game-double-shot',
    label: 'Tiro Duplo',
    phrase: 'tiro duplo',
    description: 'Dispara dois projéteis ao mesmo tempo',
    category: 'jogos',
    tags: ['jogo', 'tiro', 'duplo', 'arma', 'shooter'],
    scope: 'game',
  },
  {
    id: 'game-pause',
    label: 'Botão de Pausa',
    phrase: 'adiciona botão de pausa',
    description: 'Pausa e retoma a partida facilmente',
    category: 'jogos',
    tags: ['jogo', 'pausa', 'pause', 'botao'],
    scope: 'game',
  },
  {
    id: 'game-finish',
    label: 'Final de Chegada',
    phrase: 'coloca final de chegada',
    description: 'Adiciona linha de vitória / meta na fase',
    category: 'jogos',
    tags: ['jogo', 'final', 'chegada', 'vitoria', 'meta'],
    scope: 'game',
  },
  {
    id: 'game-rain',
    label: 'Clima: Chuva',
    phrase: 'coloca chuva',
    description: 'Efeito de chuva atmosférica na cena',
    category: 'jogos',
    tags: ['jogo', '3d', 'chuva', 'clima', 'ambiente'],
    scope: 'game',
  },
  {
    id: 'game-neon-night',
    label: 'Noite com Neon',
    phrase: 'deixa de noite com neon',
    description: 'Iluminação noturna vibrante estilo cyberpunk',
    category: 'jogos',
    tags: ['jogo', '3d', 'noite', 'neon', 'escuro'],
    scope: 'game',
  },
  {
    id: 'game-fps',
    label: 'Câmera em Primeira Pessoa',
    phrase: 'câmera em primeira pessoa',
    description: 'Ativa visão FPS / cockpit (3D real ou perspectiva 3D em jogos 2D)',
    category: 'jogos',
    tags: ['jogo', '3d', '2d', 'camera', 'primeira pessoa', 'fps'],
    scope: 'game',
  },
  {
    id: 'game-speed',
    label: 'Mais Rápido',
    phrase: 'deixa o jogo mais rápido',
    description: 'Aumenta o ritmo e desafio do jogo',
    category: 'jogos',
    tags: ['jogo', 'rapido', 'velocidade', 'turbo', 'dificil'],
    scope: 'game',
  },

  // ======================== CRIAR DO ZERO ========================
  {
    id: 'new-hello',
    label: 'Hello World em HTML',
    phrase: 'hello world em html',
    description: 'Página mínima HTML pronta para editar tudo',
    category: 'criar',
    tags: ['criar', 'hello world', 'ola mundo', 'html', 'basico', 'simples'],
    scope: 'empty',
  },
  {
    id: 'new-dino',
    label: 'Jogo do Dino Chrome',
    phrase: 'faz jogo do dino chrome com som e recorde',
    description: 'Sprites em Base64, som, ciclo dia/noite e recorde',
    category: 'criar',
    tags: ['criar', 'jogo', 'dino', 'chrome', 'dinossauro'],
    scope: 'empty',
  },
  {
    id: 'new-shooter',
    label: 'Jogo de Tiro Espacial',
    phrase: 'faz um jogo de tiro',
    description: 'Nave arcade com inimigos, tiros e pontuação',
    category: 'criar',
    tags: ['criar', 'jogo', 'tiro', 'nave', 'space', 'shooter'],
    scope: 'empty',
  },
  {
    id: 'new-snake',
    label: 'Jogo da Cobrinha',
    phrase: 'faz jogo da cobrinha',
    description: 'Clássico Snake responsivo com placar',
    category: 'criar',
    tags: ['criar', 'jogo', 'cobrinha', 'snake'],
    scope: 'empty',
  },
  {
    id: 'new-site',
    label: 'Quero um Site Sob Medida',
    phrase: 'quero um site',
    description: 'Faz perguntas rápidas antes de montar tudo',
    category: 'criar',
    tags: ['criar', 'site', 'pagina', 'landing', 'portfolio', 'loja'],
    scope: 'empty',
  },
  {
    id: 'new-calc',
    label: 'Calculadora Completa',
    phrase: 'cria uma calculadora',
    description: 'Calculadora moderna com histórico e teclado',
    category: 'criar',
    tags: ['criar', 'app', 'calculadora', 'ferramenta'],
    scope: 'empty',
  },
  {
    id: 'new-script-dl',
    label: 'Script: Baixar HTML da Página',
    phrase: 'cria um javascript que baixa o html da página',
    description: 'Gera arquivo .js e Bookmarklet pronto para copiar',
    category: 'criar',
    tags: ['criar', 'script', 'js', 'javascript', 'bookmarklet', 'baixar', 'html'],
    scope: 'empty',
  },
  {
    id: 'new-script-mp4',
    label: 'Script: Baixar MP4 da Página',
    phrase: 'cria um javascript que ao executar na página ele baixa um mp4 da página',
    description: 'Extrai vídeos da página atual em um clique',
    category: 'criar',
    tags: ['criar', 'script', 'js', 'mp4', 'video', 'baixar', 'bookmarklet'],
    scope: 'empty',
  },
];

export interface LiveSuggestionResult {
  id: string;
  label: string;
  phrase: string;
  category: string;
  description: string;
  rare?: boolean;
  insertOnly?: boolean;
  score: number;
  source: 'catalog' | 'db';
}

function getCategoryDisplayName(id: Exclude<SuggestionCategoryId, 'recomendadas'>): string {
  const found = SUGGESTION_CATEGORIES.find((c) => c.id === id);
  return found ? found.shortLabel : id;
}

function detectActiveScope(plan: GenerationPlan | null): 'empty' | 'game' | 'html' {
  if (!plan) return 'empty';
  const hay = `${plan.blueprintId} ${plan.customTitle}`.toLowerCase();
  if (
    hay.startsWith('three_') ||
    /\b(3d|three\.?js|space|invaders|tiro|shooter|dino|snake|cobrinha|flappy|pong|breakout|2048|velha|forca|memoria|campo|jogo)\b/.test(
      hay
    )
  ) {
    return 'game';
  }
  return 'html';
}

export function getCatalogByCategory(
  category: SuggestionCategoryId,
  plan: GenerationPlan | null
): HtmlSuggestionItem[] {
  if (category === 'css' || category === 'jsapi') {
    return getMasterTopicsForTab(category).map((it) => ({
      id: it.id,
      label: it.label,
      phrase: it.phrase,
      description: it.description,
      category: category,
      tags: [category, it.category.toLowerCase()],
      rare: it.rare,
      scope: 'any' as const,
    }));
  }
  if (category !== 'recomendadas') {
    return HTML_SUGGESTION_CATALOG.filter((it) => it.category === category);
  }

  const scope = detectActiveScope(plan);
  if (scope === 'empty') {
    return [
      ...HTML_SUGGESTION_CATALOG.filter((it) =>
        ['media-mp4', 'media-mp3', 'media-all-inputs', 'media-webcam', 'media-canvas-draw'].includes(it.id)
      ),
      ...HTML_SUGGESTION_CATALOG.filter((it) => it.category === 'criar'),
      ...HTML_SUGGESTION_CATALOG.filter((it) => it.rare && it.category !== 'media').slice(0, 4),
    ];
  }
  if (scope === 'game') {
    return [
      ...HTML_SUGGESTION_CATALOG.filter((it) => it.category === 'jogos'),
      ...HTML_SUGGESTION_CATALOG.filter((it) =>
        ['btn-neon', 'btn-fullscreen', 'btn-confetti', 'fx-crt', 'fx-glitch', 'fx-matrix'].includes(it.id)
      ),
    ];
  }
  return HTML_SUGGESTION_CATALOG.filter((it) =>
    [
      'media-mp4',
      'media-mp3',
      'media-all-inputs',
      'txt-replace',
      'html-plain-text',
      'btn-3d',
      'btn-magnetic',
      'btn-ripple',
      'btn-confetti',
      'btn-runaway',
      'fx-glass',
      'fx-aurora',
      'fx-matrix',
      'fx-spotlight',
      'fx-glitch',
      'js-cmdk',
      'js-flip',
      'js-kanban',
      'js-modal',
      'btn-tts',
      'html-faq',
      'html-hero',
      'html-table',
    ].includes(it.id)
  );
}

/**
 * Busca preditiva em tempo real enquanto o usuário digita:
 * combina o catálogo verificado (HTML, botões, efeitos raros, JS, jogos) com o banco SQLite local.
 */
export function searchLiveSuggestions(
  rawInput: string,
  plan: GenerationPlan | null,
  db: ForjaDatabase | null,
  limit = 8
): LiveSuggestionResult[] {
  const trimmed = rawInput.trim();
  if (!trimmed) return [];

  const br = normalizeBrazilianInput(trimmed);
  const queryNorm = normalizePt(br.expanded || trimmed);
  const rawNorm = normalizePt(trimmed);
  const qTokens = Array.from(
    new Set(
      `${queryNorm} ${rawNorm}`
        .split(/[^a-z0-9+]+/)
        .filter((t) => t.length >= 2)
    )
  );
  const scope = detectActiveScope(plan);

  const results: LiveSuggestionResult[] = [];
  const seen = new Set<string>();

  for (const item of HTML_SUGGESTION_CATALOG) {
    const labelN = normalizePt(item.label);
    const phraseN = normalizePt(item.phrase);
    const descN = normalizePt(item.description);
    const tagsN = item.tags.map((t) => normalizePt(t));

    let score = 0;

    if (phraseN.startsWith(rawNorm) || phraseN.startsWith(queryNorm)) score += 90;
    else if (labelN.startsWith(rawNorm) || labelN.startsWith(queryNorm)) score += 82;
    else if (phraseN.includes(queryNorm) || labelN.includes(queryNorm)) score += 55;
    else if (queryNorm.length >= 3 && descN.includes(queryNorm)) score += 28;

    let tokenHits = 0;
    for (const tk of qTokens) {
      if (tagsN.some((tg) => tg === tk)) {
        score += 36;
        tokenHits++;
      } else if (tagsN.some((tg) => tg.startsWith(tk) || (tk.length >= 4 && tg.includes(tk)))) {
        score += 24;
        tokenHits++;
      } else if (labelN.includes(tk) || phraseN.includes(tk)) {
        score += 20;
        tokenHits++;
      } else if (tk.length >= 3 && descN.includes(tk)) {
        score += 10;
        tokenHits++;
      }
    }

    if (score === 0) continue;
    // Pequeno bônus quando bate todas as palavras digitadas
    if (qTokens.length > 1 && tokenHits >= qTokens.length) score += 22;
    // Bônus contextual pelo projeto aberto agora
    if (item.scope === scope) score += 18;
    else if (scope === 'html' && item.scope === 'empty') score -= 12;
    else if (scope === 'empty' && item.scope === 'game') score -= 6;
    // Destaca levemente opções criativas/raras quando empatam
    if (item.rare) score += 4;

    const key = phraseN;
    if (seen.has(key)) continue;
    seen.add(key);

    results.push({
      id: item.id,
      label: item.label,
      phrase: item.phrase,
      category: getCategoryDisplayName(item.category),
      description: item.description,
      rare: item.rare,
      insertOnly: item.insertOnly,
      score,
      source: 'catalog',
    });
  }

  // Mescla com milhares de comandos reais HTML5 (108 tags, 22 inputs, cores, tamanhos, efeitos, players)
  try {
    const masterHits = searchHtmlMasterCommands(trimmed, limit * 2);
    for (const h of masterHits) {
      const key = normalizePt(h.phrase);
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({
        id: h.id,
        label: h.label,
        phrase: h.phrase,
        category: h.category,
        description: h.description,
        rare: h.rare,
        score: h.score,
        source: 'catalog',
      });
    }
  } catch {
    // ignore gracefully
  }

  // Mescla com frases extras do banco local SQLite (sem duplicar)
  if (db) {
    try {
      const dbSugs = getAutocompleteSuggestions(db, trimmed, 6);
      for (const s of dbSugs) {
        const key = normalizePt(s.fullPhrase);
        if (seen.has(key)) continue;
        seen.add(key);
        results.push({
          id: `db-${s.id}`,
          label: s.fullPhrase,
          phrase: s.fullPhrase,
          category: s.category || 'Banco .db',
          description: 'Sugestão do banco local forjadb_pt.db',
          score: Math.min(75, Math.max(12, Math.round(s.score))),
          source: 'db',
        });
      }
    } catch {
      // ignore db read errors gracefully
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
