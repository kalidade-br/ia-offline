// Forja — Motor Mestre de HTML5 Completo (Zero API Externa, 100% Offline)
// Conhece 108+ tags HTML5, todos os 22 tipos de <input>, players de mídia MP4/MP3/YouTube/PDF/Webcam,
// Canvas de desenho, SVG, formulários, tabelas, acessibilidade e atributos modernos.
// Pure ES Module — compartilhado entre /api/_devIaCore.js, API Vercel e o app React.

function normPt(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractQuotedText(raw) {
  const m = String(raw || '').match(/["“'‘`]([^"”'’`]{1,220})["”'’`]/);
  return m ? m[1].trim() : '';
}

function extractMediaUrl(raw) {
  const m = String(raw || '').match(/https?:\/\/[^\s"'<>)]+/i);
  return m ? m[0] : '';
}

function upsertStyle(html, id, css, language = 'html') {
  const cleanCss = String(css || '').trim();
  if (!cleanCss || language !== 'html') return html;
  const tag = `<style id="${id}">\n${cleanCss}\n</style>`;
  const rx = new RegExp(`<style\\s+id=["']${id}["']>[\\s\\S]*?<\\/style>`, 'i');
  if (rx.test(html)) return html.replace(rx, tag);
  if (/<\/head>/i.test(html)) return html.replace(/<\/head>/i, `  ${tag}\n</head>`);
  return `${tag}\n${html}`;
}

function injectBeforeBodyClose(html, block) {
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, `${block}\n</body>`);
  return `${html}\n${block}`;
}

function wrapStandalonePage(title, bodyHtml, extraCss = '', extraJs = '') {
  const baseCss = `*{box-sizing:border-box}
html,body{margin:0;min-height:100dvh;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#0b1120;color:#f1f5f9;line-height:1.5}
body{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:28px 16px 48px;gap:18px}
h1,h2,h3{margin:0;letter-spacing:-.02em}
a{color:#38bdf8}
.fj-shell{width:min(920px,100%);display:flex;flex-direction:column;gap:16px}
.fj-head{text-align:center;margin-bottom:4px}
.fj-head h1{font-size:clamp(22px,4vw,32px);color:#f8fafc}
.fj-head p{margin:6px 0 0;color:#94a3b8;font-size:14px}
.fj-card{background:#111827;border:1px solid #1f2937;border-radius:18px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.fj-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 14px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#f8fafc;font:600 13px system-ui,sans-serif;cursor:pointer;transition:background .15s,border-color .15s}
.fj-btn:hover{background:#334155;border-color:#475569}
.fj-btn-primary{background:#2563eb;border-color:#2563eb;color:#fff}
.fj-btn-primary:hover{background:#1d4ed8}
.fj-input{padding:10px 12px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#f8fafc;font:14px system-ui,sans-serif;outline:none}
.fj-input:focus{border-color:#38bdf8}
${extraCss}`;

  const indexHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
${bodyHtml}
  <script src="script.js"></script>
</body>
</html>`;

  const singleHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
${baseCss}
  </style>
</head>
<body>
${bodyHtml}${extraJs ? `\n  <script>\n${extraJs}\n  </script>` : ''}
</body>
</html>`;

  return {
    title,
    indexHtml,
    styleCss: baseCss,
    scriptJs: extraJs || '// Pronto para adicionar interatividade extra.\n',
    singleHtml,
  };
}

// =========================================================================
// 1. TODOS OS 22 TIPOS DE <input> HTML5
// =========================================================================
export const HTML5_INPUT_SPECS = [
  { type: 'text', label: 'Texto', desc: 'Campo de texto de uma linha', attrs: 'placeholder="Digite seu nome"' },
  { type: 'email', label: 'E-mail', desc: 'Valida formato de e-mail automaticamente', attrs: 'placeholder="voce@exemplo.com" required' },
  { type: 'password', label: 'Senha', desc: 'Oculta os caracteres digitados', attrs: 'placeholder="Sua senha" minlength="6" required' },
  { type: 'number', label: 'Número', desc: 'Aceita apenas valores numéricos', attrs: 'min="0" max="100" step="1" value="10"' },
  { type: 'range', label: 'Controle Deslizante (Range)', desc: 'Barra slider para selecionar valor', attrs: 'min="0" max="100" value="50"' },
  { type: 'date', label: 'Data', desc: 'Seletor nativo de calendário', attrs: '' },
  { type: 'time', label: 'Hora', desc: 'Seletor de horário (HH:MM)', attrs: '' },
  { type: 'datetime-local', label: 'Data e Hora', desc: 'Seleciona data e horário juntos', attrs: '' },
  { type: 'month', label: 'Mês e Ano', desc: 'Seletor de mês específico', attrs: '' },
  { type: 'week', label: 'Semana', desc: 'Seletor de semana do ano', attrs: '' },
  { type: 'color', label: 'Seletor de Cor', desc: 'Abre paleta nativa de cores hex', attrs: 'value="#38bdf8"' },
  { type: 'file', label: 'Upload de Arquivo', desc: 'Permite escolher arquivos locais', attrs: 'multiple' },
  { type: 'checkbox', label: 'Caixa de Seleção (Checkbox)', desc: 'Marca/desmarca opções independentes', attrs: '' },
  { type: 'radio', label: 'Botão de Rádio (Radio)', desc: 'Escolha única entre várias opções', attrs: 'name="opcao"' },
  { type: 'search', label: 'Busca (Search)', desc: 'Campo de pesquisa com botão limpar', attrs: 'placeholder="Pesquisar..."' },
  { type: 'tel', label: 'Telefone', desc: 'Otimizado para teclado numérico mobile', attrs: 'placeholder="(11) 99999-9999"' },
  { type: 'url', label: 'URL / Site', desc: 'Valida endereço web (https://...)', attrs: 'placeholder="https://exemplo.com"' },
  { type: 'submit', label: 'Botão Enviar (Submit)', desc: 'Envia o formulário pai', attrs: 'value="Enviar"' },
  { type: 'reset', label: 'Botão Limpar (Reset)', desc: 'Limpa todos os campos do formulário', attrs: 'value="Limpar"' },
  { type: 'button', label: 'Botão Simples', desc: 'Input clicável genérico', attrs: 'value="Clique aqui"' },
  { type: 'hidden', label: 'Campo Oculto (Hidden)', desc: 'Envia dado invisível no formulário', attrs: 'name="token" value="123"' },
  { type: 'image', label: 'Botão de Imagem', desc: 'Envia formulário clicando em imagem', attrs: 'alt="Enviar" src="data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27><circle cx=%2716%27 cy=%2716%27 r=%2714%27 fill=%27%232563eb%27/></svg>"' },
];

// =========================================================================
// 2. CATÁLOGO COMPLETO DE TAGS HTML5 (108 TAGS REAIS)
// =========================================================================
export const HTML5_TAG_SPECS = [
  ['a', 'Link', 'navegacao', 'Cria um hiperlink para outra página, âncora ou arquivo.', '<a href="https://example.com" target="_blank" rel="noopener noreferrer">Visitar site</a>'],
  ['abbr', 'Abreviação', 'texto', 'Indica uma sigla com explicação ao passar o mouse.', '<abbr title="HyperText Markup Language">HTML</abbr>'],
  ['address', 'Endereço', 'semantico', 'Informações de contato do autor ou organização.', '<address>Contato: <a href="mailto:oi@exemplo.com">oi@exemplo.com</a></address>'],
  ['area', 'Área de mapa', 'midia', 'Define região clicável dentro de um <map>.', '<area shape="rect" coords="0,0,100,100" href="#detalhe" alt="Região" />'],
  ['article', 'Artigo', 'semantico', 'Conteúdo independente (post, notícia, card).', '<article style="padding:16px;border:1px solid #334155;border-radius:12px;"><h3>Título do Artigo</h3><p>Conteúdo completo e independente.</p></article>'],
  ['aside', 'Conteúdo lateral', 'semantico', 'Bloco complementar como barra lateral ou dica.', '<aside style="padding:14px;border-left:3px solid #38bdf8;background:rgba(56,189,248,.1);">Dica complementar em &lt;aside&gt;.</aside>'],
  ['audio', 'Player de Áudio', 'midia', 'Reproduz áudio MP3, OGG ou WAV nativamente.', '<audio controls preload="metadata" style="width:100%;max-width:420px;"><source src="audio.mp3" type="audio/mpeg" />Seu navegador não suporta áudio HTML5.</audio>'],
  ['b', 'Negrito visual', 'texto', 'Destaca texto visualmente em negrito.', '<p>Palavra em <b>destaque visual</b>.</p>'],
  ['base', 'URL base', 'meta', 'Define o endereço base para links relativos (vai no <head>).', '<!-- Coloque no <head>: <base href="https://exemplo.com/" /> -->'],
  ['bdi', 'Isolamento bidirecional', 'texto', 'Isola texto de direção desconhecida (árabe/hebraico).', '<p>Usuário: <bdi>إيلفيس</bdi> · 90 pts</p>'],
  ['bdo', 'Direção do texto', 'texto', 'Força direção esquerda-direita ou direita-esquerda.', '<p><bdo dir="rtl">Texto da direita para a esquerda</bdo></p>'],
  ['blockquote', 'Citação em bloco', 'texto', 'Destaca uma citação longa com fonte.', '<blockquote cite="https://example.com" style="border-left:4px solid #38bdf8;padding:12px 16px;margin:12px 0;font-style:italic;">"A web aberta pertence a todos."</blockquote>'],
  ['body', 'Corpo da página', 'estrutura', 'Contém todo o conteúdo visível do documento HTML.', '<!-- Todo conteúdo visível fica dentro de <body>...</body> -->'],
  ['br', 'Quebra de linha', 'texto', 'Insere uma quebra de linha simples.', '<p>Primeira linha<br />Segunda linha</p>'],
  ['button', 'Botão', 'interativo', 'Botão clicável acessível nativo.', '<button type="button" onclick="alert(\'Clicou!\')" style="padding:10px 18px;border:none;border-radius:10px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">Clique aqui</button>'],
  ['canvas', 'Tela de desenho Canvas', 'midia', 'Área desenhável em 2D/3D via JavaScript.', '<canvas id="fj-tag-cv" width="320" height="140" style="border:1px solid #334155;border-radius:10px;background:#0f172a;"></canvas>'],
  ['caption', 'Legenda da tabela', 'tabela', 'Título descritivo para uma <table>.', '<table><caption>Resumo Mensal</caption><tr><th>Mês</th><th>Total</th></tr><tr><td>Jan</td><td>100</td></tr></table>'],
  ['cite', 'Título da obra', 'texto', 'Referencia título de livro, filme, site ou estudo.', '<p>Trecho de <cite>Dom Casmurro</cite>, Machado de Assis.</p>'],
  ['code', 'Código inline', 'texto', 'Exibe trecho de código em fonte monoespaçada.', '<p>Use <code>&lt;video controls&gt;</code> para reproduzir MP4.</p>'],
  ['col', 'Coluna de tabela', 'tabela', 'Define estilo de coluna dentro de <colgroup>.', '<table><colgroup><col style="background:rgba(56,189,248,.12)" /><col /></colgroup><tr><td>A</td><td>B</td></tr></table>'],
  ['colgroup', 'Grupo de colunas', 'tabela', 'Agrupa uma ou mais colunas <col> para estilização.', '<table><colgroup><col span="1" style="background:rgba(16,185,129,.15)" /></colgroup><tr><td>Item</td><td>Valor</td></tr></table>'],
  ['data', 'Valor legível por máquina', 'texto', 'Vincula texto visível a um código/ID.', '<p>Produto: <data value="SKU-402">Fone Sem Fio</data></p>'],
  ['datalist', 'Autocompletar nativo', 'form', 'Lista sugestões nativas para um <input>.', '<label>Linguagem: <input list="fj-langs" placeholder="Escolha..." style="padding:7px 10px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;" /></label><datalist id="fj-langs"><option value="HTML5"></option><option value="CSS3"></option><option value="JavaScript"></option><option value="TypeScript"></option></datalist>'],
  ['dd', 'Definição da lista', 'lista', 'Descrição de um termo <dt> dentro de <dl>.', '<dl><dt>HTML5</dt><dd>Linguagem de marcação da web.</dd></dl>'],
  ['del', 'Texto removido', 'texto', 'Indica conteúdo excluído ou preço antigo.', '<p>De <del>R$ 99,90</del> por <ins>R$ 49,90</ins></p>'],
  ['details', 'Bloco expansível', 'interativo', 'Abre e fecha conteúdo sem JavaScript.', '<details style="padding:12px 16px;border:1px solid #334155;border-radius:10px;"><summary style="font-weight:700;cursor:pointer;">Clique para abrir</summary><p>Conteúdo oculto revelado nativamente pelo HTML5!</p></details>'],
  ['dfn', 'Termo definido', 'texto', 'Destaca o termo sendo explicado no parágrafo.', '<p><dfn>DOM</dfn> é a árvore de elementos da página.</p>'],
  ['dialog', 'Janela Modal nativa', 'interativo', 'Caixa modal acessível com tecla Esc.', '<dialog open style="position:relative;border:1px solid #334155;border-radius:14px;padding:18px;background:#111827;color:#f8fafc;"><strong>Diálogo HTML5 (&lt;dialog&gt;)</strong><p>Modal nativo e acessível.</p></dialog>'],
  ['div', 'Contêiner genérico', 'estrutura', 'Agrupa blocos para estilização com CSS.', '<div style="padding:16px;border:1px dashed #38bdf8;border-radius:10px;">Contêiner &lt;div&gt;</div>'],
  ['dl', 'Lista de definição', 'lista', 'Pares termo + descrição (glossários, especificações).', '<dl style="text-align:left;"><dt><strong>HTML</strong></dt><dd>Estrutura</dd><dt><strong>CSS</strong></dt><dd>Visual</dd><dt><strong>JS</strong></dt><dd>Lógica</dd></dl>'],
  ['dt', 'Termo da definição', 'lista', 'Nome do item dentro de <dl>.', '<dl><dt>Tag &lt;dt&gt;</dt><dd>Termo explicado em &lt;dd&gt;.</dd></dl>'],
  ['em', 'Ênfase', 'texto', 'Ênfase semântica (geralmente em itálico).', '<p>Isso é <em>muito importante</em> para acessibilidade.</p>'],
  ['embed', 'Conteúdo incorporado', 'midia', 'Incorpora mídia externa ou PDF.', '<embed type="image/svg+xml" src="data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%27220%27 height=%2756%27><rect width=%27220%27 height=%2756%27 rx=%2710%27 fill=%27%231e293b%27/><text x=%27110%27 y=%2734%27 fill=%27%2338bdf8%27 font-family=%27sans-serif%27 font-size=%2716%27 text-anchor=%27middle%27>Embed HTML5</text></svg>" width="220" height="56" />'],
  ['fieldset', 'Grupo de campos', 'form', 'Agrupa inputs relacionados com <legend>.', '<fieldset style="border:1px solid #334155;border-radius:12px;padding:14px;"><legend style="padding:0 6px;font-weight:700;">Dados pessoais</legend><input placeholder="Nome" style="padding:8px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;" /></fieldset>'],
  ['figcaption', 'Legenda de figura', 'midia', 'Descreve imagem, gráfico ou vídeo dentro de <figure>.', '<figure><div style="height:64px;border-radius:10px;background:linear-gradient(90deg,#2563eb,#06b6d4);"></div><figcaption style="font-size:12px;opacity:.8;margin-top:6px;">Legenda em &lt;figcaption&gt;</figcaption></figure>'],
  ['figure', 'Figura com legenda', 'midia', 'Agrupa mídia e sua legenda semântica.', '<figure style="margin:12px auto;max-width:320px;"><div style="height:90px;border-radius:12px;background:linear-gradient(135deg,#4f46e5,#ec4899);"></div><figcaption style="font-size:12px;opacity:.8;margin-top:6px;">Ilustração em &lt;figure&gt;</figcaption></figure>'],
  ['footer', 'Rodapé', 'semantico', 'Rodapé da página ou seção.', '<footer style="width:100%;padding:16px;text-align:center;border-top:1px solid #334155;font-size:13px;opacity:.85;">© 2026 · Rodapé semântico &lt;footer&gt;</footer>'],
  ['form', 'Formulário', 'form', 'Envia dados preenchidos pelo usuário.', '<form onsubmit="event.preventDefault();this.lastElementChild.textContent=\'Enviado!\';" style="display:grid;gap:8px;max-width:320px;margin:10px auto;"><input required placeholder="Seu nome" style="padding:9px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;" /><button type="submit" style="padding:9px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">Enviar</button><small style="color:#10b981;"></small></form>'],
  ['h1', 'Título principal H1', 'texto', 'Título mais importante da página (use um por página).', '<h1>Título Principal (H1)</h1>'],
  ['h2', 'Subtítulo H2', 'texto', 'Título de seção principal.', '<h2>Título de Seção (H2)</h2>'],
  ['h3', 'Subtítulo H3', 'texto', 'Subseção dentro de um H2.', '<h3>Subseção (H3)</h3>'],
  ['h4', 'Título H4', 'texto', 'Título de nível 4.', '<h4>Subtítulo nível 4 (H4)</h4>'],
  ['h5', 'Título H5', 'texto', 'Título de nível 5.', '<h5>Subtítulo nível 5 (H5)</h5>'],
  ['h6', 'Título H6', 'texto', 'Menor nível de título semântico.', '<h6>Subtítulo nível 6 (H6)</h6>'],
  ['head', 'Cabeçalho do documento', 'estrutura', 'Metadados, título, CSS e scripts do <head>.', '<!-- Metadados ficam em <head>...</head> -->'],
  ['header', 'Cabeçalho semântico', 'semantico', 'Topo da página ou artigo.', '<header style="width:100%;padding:16px 20px;border-bottom:1px solid #334155;"><strong>Cabeçalho (&lt;header&gt;)</strong></header>'],
  ['hgroup', 'Grupo de títulos', 'semantico', 'Agrupa título principal e subtítulo.', '<hgroup><h2>Produto Pro</h2><p>Rápido, offline e completo</p></hgroup>'],
  ['hr', 'Linha divisória', 'texto', 'Separa temas ou seções com uma linha horizontal.', '<hr style="width:100%;border:none;border-top:1px solid #334155;margin:16px 0;" />'],
  ['html', 'Raiz do documento', 'estrutura', 'Elemento raiz que envolve toda a página HTML.', '<!-- Raiz: <html lang="pt-BR">...</html> -->'],
  ['i', 'Itálico / voz alternativa', 'texto', 'Termo técnico, estrangeirismo ou ícone.', '<p>Termo em <i>itálico</i> (&lt;i&gt;).</p>'],
  ['iframe', 'Quadro embutido (Iframe)', 'midia', 'Incorpora outra página ou vídeo dentro da tela.', '<iframe title="Exemplo Iframe" srcdoc="<body style=\'margin:0;display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;background:#1e293b;color:#38bdf8;\'>Conteúdo em &lt;iframe&gt;</body>" style="width:100%;max-width:520px;height:140px;border:1px solid #334155;border-radius:12px;"></iframe>'],
  ['img', 'Imagem', 'midia', 'Exibe imagem com atributo alt obrigatório para acessibilidade.', '<img alt="Exemplo SVG" width="240" height="90" style="border-radius:12px;" src="data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%27240%27 height=%2790%27><rect width=%27240%27 height=%2790%27 rx=%2712%27 fill=%27%232563eb%27/><text x=%27120%27 y=%2752%27 fill=%27white%27 font-family=%27sans-serif%27 font-size=%2718%27 text-anchor=%27middle%27>Imagem &lt;img&gt;</text></svg>" />'],
  ['input', 'Campo de entrada', 'form', 'Recebe dados (texto, e-mail, senha, arquivo, cor, data...).', '<input type="text" placeholder="Digite algo..." style="padding:9px 12px;border-radius:9px;border:1px solid #475569;background:#0f172a;color:#fff;" />'],
  ['ins', 'Texto inserido', 'texto', 'Marca conteúdo adicionado ou atualizado.', '<p>Novo texto: <ins style="color:#10b981;">adicionado com &lt;ins&gt;</ins>.</p>'],
  ['kbd', 'Tecla do teclado', 'texto', 'Representa atalhos de teclado.', '<p>Pressione <kbd style="padding:2px 7px;border:1px solid #475569;border-radius:6px;background:#1e293b;font-family:monospace;">Ctrl</kbd> + <kbd style="padding:2px 7px;border:1px solid #475569;border-radius:6px;background:#1e293b;font-family:monospace;">K</kbd></p>'],
  ['label', 'Rótulo de campo', 'form', 'Associa texto acessível a um input.', '<label style="display:inline-flex;gap:8px;align-items:center;"><span>Nome:</span><input type="text" style="padding:7px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;" /></label>'],
  ['legend', 'Título do fieldset', 'form', 'Nomeia um grupo de campos <fieldset>.', '<fieldset style="border:1px solid #334155;border-radius:10px;padding:12px;"><legend>Preferências</legend><label><input type="checkbox" /> Ativar avisos</label></fieldset>'],
  ['li', 'Item de lista', 'lista', 'Um item dentro de <ul> ou <ol>.', '<ul><li>Item de lista (&lt;li&gt;)</li></ul>'],
  ['link', 'Vínculo externo', 'meta', 'Carrega CSS, favicon ou preload no <head>.', '<!-- Exemplo no <head>: <link rel="stylesheet" href="style.css" /> -->'],
  ['main', 'Conteúdo principal', 'semantico', 'Área central única da página.', '<main style="max-width:720px;margin:14px auto;padding:16px;"><h2>Conteúdo Principal (&lt;main&gt;)</h2><p>Foco central da página.</p></main>'],
  ['map', 'Mapa de imagem', 'midia', 'Define áreas clicáveis sobre uma imagem.', '<!-- <img usemap="#mapa" ...><map name="mapa"><area ...></map> -->'],
  ['mark', 'Texto marcado', 'texto', 'Realça trecho como marca-texto.', '<p>Trecho <mark style="background:#facc15;color:#09090b;padding:0 5px;border-radius:4px;">destacado com &lt;mark&gt;</mark>.</p>'],
  ['menu', 'Menu de ações', 'lista', 'Lista semântica de comandos ou botões.', '<menu style="display:flex;gap:8px;list-style:none;padding:0;"><button type="button">Abrir</button><button type="button">Salvar</button></menu>'],
  ['meta', 'Metadado', 'meta', 'Charset, viewport, descrição SEO e OpenGraph.', '<!-- Exemplo no <head>: <meta name="description" content="Minha página HTML5" /> -->'],
  ['meter', 'Medidor de escala', 'interativo', 'Mostra nível dentro de uma faixa conhecida (bateria, força).', '<label style="display:inline-flex;gap:8px;align-items:center;">Bateria: <meter min="0" max="100" low="25" high="75" optimum="90" value="82">82%</meter> 82%</label>'],
  ['nav', 'Navegação', 'semantico', 'Bloco com os links principais.', '<nav aria-label="Principal" style="display:flex;gap:14px;"><a href="#inicio">Início</a><a href="#sobre">Sobre</a><a href="#contato">Contato</a></nav>'],
  ['noscript', 'Sem JavaScript', 'estrutura', 'Mensagem exibida quando JS está desativado.', '<noscript>Ative o JavaScript para recursos interativos.</noscript>'],
  ['object', 'Objeto incorporado', 'midia', 'Incorpora PDF, SVG ou outro recurso.', '<object data="documento.pdf" type="application/pdf" width="100%" height="120" style="border:1px solid #334155;border-radius:10px;"><p>Visualize PDF aqui (adicione um arquivo local).</p></object>'],
  ['ol', 'Lista ordenada', 'lista', 'Lista numerada passo a passo.', '<ol style="text-align:left;display:inline-block;"><li>Primeiro passo</li><li>Segundo passo</li><li>Terceiro passo</li></ol>'],
  ['optgroup', 'Grupo de opções', 'form', 'Organiza <option> em grupos dentro de <select>.', '<select style="padding:8px;border-radius:8px;background:#0f172a;color:#fff;border:1px solid #475569;"><optgroup label="Front-end"><option>HTML5</option><option>CSS3</option></optgroup><optgroup label="Lógica"><option>JavaScript</option></optgroup></select>'],
  ['option', 'Opção de select', 'form', 'Define cada escolha dentro de <select> ou <datalist>.', '<select style="padding:8px;border-radius:8px;background:#0f172a;color:#fff;border:1px solid #475569;"><option>Opção 1</option><option>Opção 2</option></select>'],
  ['output', 'Resultado de cálculo', 'form', 'Exibe resultado dinâmico de um formulário.', '<form oninput="r.value=Number(a.value)+Number(b.value)" style="display:inline-flex;gap:6px;align-items:center;"><input name="a" type="number" value="5" style="width:60px;padding:6px;border-radius:6px;border:1px solid #475569;background:#0f172a;color:#fff;" />+<input name="b" type="number" value="7" style="width:60px;padding:6px;border-radius:6px;border:1px solid #475569;background:#0f172a;color:#fff;" />=<output name="r" style="font-weight:800;color:#38bdf8;">12</output></form>'],
  ['p', 'Parágrafo', 'texto', 'Bloco padrão de texto.', '<p>Este é um parágrafo semântico criado com &lt;p&gt;.</p>'],
  ['picture', 'Imagem responsiva', 'midia', 'Entrega imagens diferentes por tamanho de tela ou tema.', '<picture><img alt="Imagem responsiva" style="border-radius:12px;max-width:100%;" src="data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%27280%27 height=%2790%27><rect width=%27280%27 height=%2790%27 rx=%2712%27 fill=%27%230f766e%27/><text x=%27140%27 y=%2752%27 fill=%27white%27 font-family=%27sans-serif%27 font-size=%2716%27 text-anchor=%27middle%27>Tag &lt;picture&gt; Responsiva</text></svg>" /></picture>'],
  ['pre', 'Texto pré-formatado', 'texto', 'Mantém espaços e quebras de linha exatos.', '<pre style="background:#0f172a;padding:12px;border-radius:10px;text-align:left;overflow-x:auto;">linha 1\n  linha 2 (recuada)\n    linha 3</pre>'],
  ['progress', 'Barra de progresso', 'interativo', 'Indica andamento de uma tarefa.', '<label style="display:inline-flex;gap:8px;align-items:center;">Progresso: <progress value="70" max="100"></progress> 70%</label>'],
  ['q', 'Citação curta', 'texto', 'Citação inline com aspas automáticas.', '<p>Como diz o ditado: <q>feito é melhor que perfeito</q>.</p>'],
  ['rp', 'Fallback Ruby', 'texto', 'Parênteses para navegadores sem suporte a <ruby>.', '<ruby>漢<rp>(</rp><rt>Kan</rt><rp>)</rp></ruby>'],
  ['rt', 'Anotação Ruby', 'texto', 'Texto de pronúncia acima do caractere.', '<ruby>HTML<rt>Markup</rt></ruby>'],
  ['ruby', 'Anotação fonética', 'texto', 'Exibe pronúncia acima de palavras (comum em japonês/chinês).', '<ruby style="font-size:24px;">東京<rp>(</rp><rt>Tōkyō</rt><rp>)</rp></ruby>'],
  ['s', 'Texto desatualizado', 'texto', 'Risca informação que não é mais válida.', '<p><s>Preço antigo: R$ 120</s> · Agora: R$ 79</p>'],
  ['samp', 'Saída de programa', 'texto', 'Mostra resposta de console ou terminal.', '<p>Saída: <samp style="font-family:monospace;color:#10b981;">OK · 200</samp></p>'],
  ['script', 'Script JavaScript', 'estrutura', 'Adiciona lógica e interatividade.', '<!-- Código JS vai em <script>...</script> -->'],
  ['search', 'Área de busca HTML5', 'semantico', 'Landmark nativo moderno para busca.', '<search style="margin:10px auto;"><input type="search" placeholder="Buscar..." style="padding:9px 14px;border-radius:999px;border:1px solid #475569;background:#0f172a;color:#fff;" /></search>'],
  ['section', 'Seção', 'semantico', 'Agrupa conteúdo temático com título.', '<section style="padding:18px;border:1px solid #334155;border-radius:14px;"><h3>Seção (&lt;section&gt;)</h3><p>Conteúdo relacionado ao tema.</p></section>'],
  ['select', 'Caixa de seleção', 'form', 'Lista dropdown para escolher uma opção.', '<select style="padding:9px 12px;border-radius:9px;border:1px solid #475569;background:#0f172a;color:#fff;"><option>HTML5</option><option>CSS3</option><option>JavaScript</option></select>'],
  ['slot', 'Slot Web Component', 'estrutura', 'Ponto de inserção em Shadow DOM / templates.', '<!-- <slot name="titulo">Título padrão</slot> -->'],
  ['small', 'Texto pequeno', 'texto', 'Notas legais, avisos e direitos autorais.', '<p><small>Termos e condições aplicáveis.</small></p>'],
  ['source', 'Fonte de mídia', 'midia', 'Define múltiplos formatos dentro de <video>, <audio> ou <picture>.', '<!-- Dentro de <video>: <source src="video.mp4" type="video/mp4" /> -->'],
  ['span', 'Trecho inline', 'texto', 'Estiliza parte de uma frase sem quebrar linha.', '<p>Texto com <span style="color:#38bdf8;font-weight:700;">trecho destacado</span>.</p>'],
  ['strong', 'Importância forte', 'texto', 'Destaques semânticos em negrito.', '<p><strong>Atenção:</strong> salve seu arquivo antes de sair.</p>'],
  ['style', 'Estilos CSS', 'estrutura', 'Define regras CSS dentro do HTML.', '<!-- Regras CSS vão em <style>...</style> -->'],
  ['sub', 'Subscrito', 'texto', 'Texto abaixo da linha (fórmulas químicas).', '<p>Fórmula da água: H<sub>2</sub>O</p>'],
  ['summary', 'Resumo do details', 'interativo', 'Título clicável dentro de <details>.', '<details><summary style="cursor:pointer;font-weight:700;">Ver detalhe</summary><p>Aberto via &lt;summary&gt;!</p></details>'],
  ['sup', 'Sobrescrito', 'texto', 'Texto acima da linha (potências, notas).', '<p>Teoria: E = mc<sup>2</sup></p>'],
  ['svg', 'Gráfico vetorial SVG', 'midia', 'Desenho vetorial nítido em qualquer zoom.', '<svg width="88" height="88" viewBox="0 0 88 88" aria-label="Estrela SVG"><circle cx="44" cy="44" r="40" fill="#1e293b" stroke="#38bdf8" stroke-width="3"/><polygon points="44,16 51,34 71,34 55,46 61,65 44,53 27,65 33,46 17,34 37,34" fill="#facc15"/></svg>'],
  ['table', 'Tabela', 'tabela', 'Exibe dados tabulares em linhas e colunas.', '<table style="border-collapse:collapse;margin:10px auto;"><thead><tr><th style="border:1px solid #334155;padding:8px 12px;">Coluna A</th><th style="border:1px solid #334155;padding:8px 12px;">Coluna B</th></tr></thead><tbody><tr><td style="border:1px solid #334155;padding:8px 12px;">Valor 1</td><td style="border:1px solid #334155;padding:8px 12px;">Valor 2</td></tr></tbody></table>'],
  ['tbody', 'Corpo da tabela', 'tabela', 'Agrupa linhas de dados <tr>.', '<!-- <tbody><tr><td>Dado</td></tr></tbody> -->'],
  ['td', 'Célula de dado', 'tabela', 'Valor individual dentro de <tr>.', '<!-- <td>Célula</td> -->'],
  ['template', 'Molde HTML oculto', 'estrutura', 'Guarda HTML inerte para clonar via JS.', '<template id="fj-tpl"><p>Clonado do &lt;template&gt;!</p></template>'],
  ['textarea', 'Área de texto', 'form', 'Campo de texto com múltiplas linhas.', '<textarea rows="3" placeholder="Escreva uma mensagem longa..." style="width:100%;max-width:360px;padding:10px;border-radius:10px;border:1px solid #475569;background:#0f172a;color:#fff;"></textarea>'],
  ['tfoot', 'Rodapé da tabela', 'tabela', 'Resumo ou total no fim da <table>.', '<!-- <tfoot><tr><td>Total</td><td>100</td></tr></tfoot> -->'],
  ['th', 'Cabeçalho da tabela', 'tabela', 'Célula de título de coluna/linha.', '<!-- <th scope="col">Nome</th> -->'],
  ['thead', 'Cabeçalho de tabela', 'tabela', 'Agrupa a linha de títulos da tabela.', '<!-- <thead><tr><th>Item</th></tr></thead> -->'],
  ['time', 'Data e hora semântica', 'texto', 'Marca data/hora legível por máquinas.', '<p>Publicado em <time datetime="2026-12-21">21 de dezembro de 2026</time>.</p>'],
  ['title', 'Título da aba', 'meta', 'Texto mostrado na aba do navegador.', '<!-- Vai no <head>: <title>Meu Site</title> -->'],
  ['tr', 'Linha da tabela', 'tabela', 'Define uma linha dentro de <table>.', '<!-- <tr><td>Dado</td></tr> -->'],
  ['track', 'Legendas de vídeo', 'midia', 'Adiciona legendas WebVTT em <video>/<audio>.', '<!-- Dentro de <video>: <track kind="subtitles" srclang="pt" label="Português" src="legendas.vtt" /> -->'],
  ['u', 'Sublinhado', 'texto', 'Sublinha trecho de texto.', '<p>Palavra <u>sublinhada</u> (&lt;u&gt;).</p>'],
  ['ul', 'Lista não ordenada', 'lista', 'Lista com marcadores.', '<ul style="text-align:left;display:inline-block;"><li>HTML5</li><li>CSS3</li><li>JavaScript</li></ul>'],
  ['var', 'Variável matemática', 'texto', 'Representa variável em fórmula ou programação.', '<p>Resolva <var>x</var> + <var>y</var> = 10</p>'],
  ['video', 'Player de Vídeo MP4', 'midia', 'Reproduz vídeos MP4/WebM/OGG nativamente com controles.', '<video controls playsinline preload="metadata" style="width:100%;max-width:560px;border-radius:14px;background:#000;"><source src="video.mp4" type="video/mp4" />Seu navegador não suporta vídeo HTML5.</video>'],
  ['wbr', 'Quebra opcional', 'texto', 'Sugere onde quebrar palavras muito longas.', '<p>Super<wbr />hiper<wbr />mega<wbr />palavra</p>'],
].map(([tag, label, category, desc, snippet]) => ({ tag, label, category, desc, snippet }));

// =========================================================================
// 3. BUILDERS COMPLETOS (MP4 PLAYER, MP3 PLAYER, YOUTUBE, PDF, WEBCAM, CANVAS, etc.)
// =========================================================================
function buildMp4PlayerMarkup(initialUrl = '') {
  const srcAttr = initialUrl ? ` src="${escapeHtml(initialUrl)}"` : '';
  const body = `<main class="fj-shell">
  <header class="fj-head">
    <h1>Player de Vídeo MP4 (HTML5)</h1>
    <p>Escolha um arquivo MP4/WebM/OGG do seu computador, arraste para a tela ou cole um link direto.</p>
  </header>

  <section class="fj-card" id="fj-mp4-drop" style="display:grid;gap:14px;">
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
      <label class="fj-btn fj-btn-primary" style="cursor:pointer;">
        <span>📁 Abrir vídeo MP4</span>
        <input id="fj-mp4-file" type="file" accept="video/mp4,video/webm,video/ogg,video/*" hidden />
      </label>
      <input id="fj-mp4-url" class="fj-input" type="url" value="${escapeHtml(initialUrl)}" placeholder="https://exemplo.com/video.mp4" style="flex:1;min-width:200px;" />
      <button id="fj-mp4-load" type="button" class="fj-btn">Carregar URL</button>
    </div>

    <div style="position:relative;border-radius:14px;overflow:hidden;background:#020617;border:1px solid #1e293b;">
      <video id="fj-mp4-video"${srcAttr} controls playsinline preload="metadata" style="display:block;width:100%;max-height:62vh;background:#000;">
        Seu navegador não suporta a tag <code>&lt;video&gt;</code> do HTML5.
      </video>
      <div id="fj-mp4-empty" style="padding:28px 16px;text-align:center;color:#94a3b8;font-size:14px;${initialUrl ? 'display:none;' : ''}">
        Arraste um arquivo <strong>.mp4</strong> aqui ou clique em <strong>Abrir vídeo MP4</strong> acima.
      </div>
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <button id="fj-mp4-back" type="button" class="fj-btn">↺ −10s</button>
        <button id="fj-mp4-play" type="button" class="fj-btn fj-btn-primary">▶ Play / Pause</button>
        <button id="fj-mp4-fwd" type="button" class="fj-btn">+10s ↻</button>
        <button id="fj-mp4-mute" type="button" class="fj-btn">🔇 Mudo</button>
        <button id="fj-mp4-loop" type="button" class="fj-btn">🔁 Loop: Off</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
        <label style="font-size:12px;color:#94a3b8;display:inline-flex;align-items:center;gap:6px;">
          Velocidade
          <select id="fj-mp4-rate" class="fj-input" style="padding:6px 8px;font-size:12px;">
            <option value="0.5">0.5x</option>
            <option value="1" selected>1x</option>
            <option value="1.25">1.25x</option>
            <option value="1.5">1.5x</option>
            <option value="2">2x</option>
          </select>
        </label>
        <button id="fj-mp4-pip" type="button" class="fj-btn">⧉ PiP</button>
        <button id="fj-mp4-fs" type="button" class="fj-btn">⛶ Tela cheia</button>
        <button id="fj-mp4-shot" type="button" class="fj-btn">📸 Capturar frame</button>
      </div>
    </div>

    <div id="fj-mp4-info" style="font-size:12px;color:#94a3b8;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
      <span>Atalhos: Espaço (Play/Pause) · ← / → (±10s) · M (Mudo) · F (Tela cheia)</span>
      <span id="fj-mp4-time">00:00 / 00:00</span>
    </div>
  </section>
</main>`;

  const js = `(function () {
  var v = document.getElementById('fj-mp4-video');
  var f = document.getElementById('fj-mp4-file');
  var urlIn = document.getElementById('fj-mp4-url');
  var empty = document.getElementById('fj-mp4-empty');
  var infoTime = document.getElementById('fj-mp4-time');
  var drop = document.getElementById('fj-mp4-drop');
  var loopBtn = document.getElementById('fj-mp4-loop');
  var muteBtn = document.getElementById('fj-mp4-mute');
  var activeObjUrl = null;

  function fmt(s) {
    if (!isFinite(s) || s < 0) return '00:00';
    var m = Math.floor(s / 60);
    var sec = Math.floor(s % 60);
    return String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
  }

  function loadLocalFile(file) {
    if (!file) return;
    if (activeObjUrl) URL.revokeObjectURL(activeObjUrl);
    activeObjUrl = URL.createObjectURL(file);
    v.src = activeObjUrl;
    if (empty) empty.style.display = 'none';
    v.play().catch(function () {});
  }

  f.onchange = function () { loadLocalFile(f.files[0]); };

  document.getElementById('fj-mp4-load').onclick = function () {
    var u = urlIn.value.trim();
    if (!u) return;
    if (activeObjUrl) { URL.revokeObjectURL(activeObjUrl); activeObjUrl = null; }
    v.src = u;
    if (empty) empty.style.display = 'none';
    v.play().catch(function () {});
  };

  drop.ondragover = function (e) { e.preventDefault(); drop.style.borderColor = '#38bdf8'; };
  drop.ondragleave = function () { drop.style.borderColor = '#1f2937'; };
  drop.ondrop = function (e) {
    e.preventDefault();
    drop.style.borderColor = '#1f2937';
    var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) loadLocalFile(file);
  };

  document.getElementById('fj-mp4-play').onclick = function () {
    if (v.paused) v.play().catch(function () {});
    else v.pause();
  };
  document.getElementById('fj-mp4-back').onclick = function () { v.currentTime = Math.max(0, v.currentTime - 10); };
  document.getElementById('fj-mp4-fwd').onclick = function () { v.currentTime = Math.min(v.duration || 0, v.currentTime + 10); };
  muteBtn.onclick = function () {
    v.muted = !v.muted;
    muteBtn.textContent = v.muted ? '🔊 Ativar som' : '🔇 Mudo';
  };
  loopBtn.onclick = function () {
    v.loop = !v.loop;
    loopBtn.textContent = v.loop ? '🔁 Loop: On' : '🔁 Loop: Off';
  };
  document.getElementById('fj-mp4-rate').onchange = function (e) { v.playbackRate = Number(e.target.value) || 1; };
  document.getElementById('fj-mp4-fs').onclick = function () {
    if (!document.fullscreenElement) (v.requestFullscreen || v.webkitRequestFullscreen || function () {}).call(v);
    else document.exitFullscreen && document.exitFullscreen();
  };
  document.getElementById('fj-mp4-pip').onclick = function () {
    if (document.pictureInPictureEnabled) {
      if (document.pictureInPictureElement) document.exitPictureInPicture().catch(function () {});
      else v.requestPictureInPicture().catch(function () {});
    }
  };
  document.getElementById('fj-mp4-shot').onclick = function () {
    if (!v.videoWidth) return;
    var c = document.createElement('canvas');
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d').drawImage(v, 0, 0);
    var a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = 'frame-video.png';
    a.click();
  };

  v.ontimeupdate = v.onloadedmetadata = function () {
    infoTime.textContent = fmt(v.currentTime) + ' / ' + fmt(v.duration);
    if (v.src && empty) empty.style.display = 'none';
  };

  document.addEventListener('keydown', function (e) {
    if (['INPUT', 'TEXTAREA', 'SELECT'].indexOf(document.activeElement.tagName) >= 0) return;
    if (e.code === 'Space') { e.preventDefault(); if (v.paused) v.play().catch(function () {}); else v.pause(); }
    else if (e.key === 'ArrowLeft') v.currentTime = Math.max(0, v.currentTime - 10);
    else if (e.key === 'ArrowRight') v.currentTime = Math.min(v.duration || 0, v.currentTime + 10);
    else if (e.key.toLowerCase() === 'm') muteBtn.click();
    else if (e.key.toLowerCase() === 'f') document.getElementById('fj-mp4-fs').click();
  });
})();`;

  return { id: 'video_mp4', title: 'Player de Vídeo MP4 (HTML5)', body, css: '', js };
}

function buildAudioPlayerMarkup(initialUrl = '') {
  const srcAttr = initialUrl ? ` src="${escapeHtml(initialUrl)}"` : '';
  const body = `<main class="fj-shell">
  <header class="fj-head">
    <h1>Player de Áudio MP3 (HTML5)</h1>
    <p>Abra arquivos MP3, WAV ou OGG do computador ou cole um link direto.</p>
  </header>
  <section class="fj-card" style="display:grid;gap:14px;">
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
      <label class="fj-btn fj-btn-primary" style="cursor:pointer;">
        <span>🎵 Abrir áudio</span>
        <input id="fj-aud-file" type="file" accept="audio/*" hidden />
      </label>
      <input id="fj-aud-url" class="fj-input" type="url" value="${escapeHtml(initialUrl)}" placeholder="https://exemplo.com/musica.mp3" style="flex:1;min-width:200px;" />
      <button id="fj-aud-load" type="button" class="fj-btn">Carregar URL</button>
    </div>
    <div id="fj-aud-name" style="font-size:13px;color:#38bdf8;font-weight:600;">Nenhum áudio carregado ainda</div>
    <audio id="fj-aud-el"${srcAttr} controls preload="metadata" style="width:100%;">Seu navegador não suporta áudio HTML5.</audio>
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
      <button id="fj-aud-loop" type="button" class="fj-btn">🔁 Loop: Off</button>
      <label style="font-size:12px;color:#94a3b8;display:inline-flex;align-items:center;gap:6px;">
        Velocidade
        <select id="fj-aud-rate" class="fj-input" style="padding:6px 8px;font-size:12px;">
          <option value="0.75">0.75x</option>
          <option value="1" selected>1x</option>
          <option value="1.25">1.25x</option>
          <option value="1.5">1.5x</option>
          <option value="2">2x</option>
        </select>
      </label>
    </div>
  </section>
</main>`;
  const js = `(function(){
  var a=document.getElementById('fj-aud-el'),nm=document.getElementById('fj-aud-name'),obj=null;
  document.getElementById('fj-aud-file').onchange=function(e){
    var f=e.target.files[0]; if(!f)return;
    if(obj)URL.revokeObjectURL(obj);
    obj=URL.createObjectURL(f); a.src=obj; nm.textContent='Tocando: '+f.name; a.play().catch(function(){});
  };
  document.getElementById('fj-aud-load').onclick=function(){
    var u=document.getElementById('fj-aud-url').value.trim(); if(!u)return;
    a.src=u; nm.textContent='URL: '+u; a.play().catch(function(){});
  };
  var lp=document.getElementById('fj-aud-loop');
  lp.onclick=function(){a.loop=!a.loop; lp.textContent=a.loop?'🔁 Loop: On':'🔁 Loop: Off';};
  document.getElementById('fj-aud-rate').onchange=function(e){a.playbackRate=Number(e.target.value)||1;};
})();`;
  return { id: 'audio_mp3', title: 'Player de Áudio MP3 (HTML5)', body, css: '', js };
}

function buildYouTubeEmbedMarkup() {
  const body = `<main class="fj-shell">
  <header class="fj-head">
    <h1>Incorporar Vídeo YouTube (Iframe)</h1>
    <p>Cole qualquer link ou ID do YouTube para assistir em janela responsiva 16:9.</p>
  </header>
  <section class="fj-card" style="display:grid;gap:14px;">
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <input id="fj-yt-in" class="fj-input" placeholder="https://www.youtube.com/watch?v=..." style="flex:1;min-width:220px;" />
      <button id="fj-yt-go" type="button" class="fj-btn fj-btn-primary">Carregar vídeo</button>
    </div>
    <div style="position:relative;width:100%;aspect-ratio:16/9;background:#020617;border-radius:14px;overflow:hidden;border:1px solid #1e293b;">
      <iframe id="fj-yt-fr" title="Vídeo incorporado" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0;"></iframe>
    </div>
  </section>
</main>`;
  const js = `(function(){
  function getId(raw){
    var s=String(raw||'').trim();
    var m=s.match(/(?:v=|youtu\\.be\\/|embed\\/|shorts\\/)([A-Za-z0-9_-]{11})/);
    if(m)return m[1];
    return /^[A-Za-z0-9_-]{11}$/.test(s)?s:'';
  }
  document.getElementById('fj-yt-go').onclick=function(){
    var id=getId(document.getElementById('fj-yt-in').value);
    if(!id)return;
    document.getElementById('fj-yt-fr').src='https://www.youtube.com/embed/'+id;
  };
})();`;
  return { id: 'youtube_embed', title: 'Player YouTube Responsivo (HTML5)', body, css: '', js };
}

function buildPlaylistVideoMarkup() {
  const body = `<main class="fj-shell">
  <header class="fj-head">
    <h1>Playlist de Vídeos MP4 (HTML5)</h1>
    <p>Selecione vários arquivos MP4 do computador para criar uma fila com próximo/anterior automático.</p>
  </header>
  <section class="fj-card" style="display:grid;gap:14px;">
    <label class="fj-btn fj-btn-primary" style="cursor:pointer;width:fit-content;">
      <span>➕ Adicionar vários MP4</span>
      <input id="fj-pl-files" type="file" accept="video/*" multiple hidden />
    </label>
    <video id="fj-pl-v" controls playsinline style="width:100%;max-height:55vh;border-radius:12px;background:#000;"></video>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button id="fj-pl-prev" type="button" class="fj-btn">⏮ Anterior</button>
      <button id="fj-pl-next" type="button" class="fj-btn">Próximo ⏭</button>
    </div>
    <ul id="fj-pl-list" style="list-style:none;padding:0;margin:0;display:grid;gap:6px;"></ul>
  </section>
</main>`;
  const js = `(function(){
  var list=[],idx=0,v=document.getElementById('fj-pl-v'),ul=document.getElementById('fj-pl-list');
  function play(i){
    if(!list.length)return;
    idx=(i+list.length)%list.length;
    v.src=list[idx].url; v.play().catch(function(){}); draw();
  }
  function draw(){
    ul.replaceChildren();
    list.forEach(function(it,i){
      var li=document.createElement('li'),b=document.createElement('button');
      b.type='button'; b.className='fj-btn'; b.style.width='100%'; b.style.justifyContent='flex-start';
      b.textContent=(i===idx?'▶ ':'')+it.name;
      if(i===idx)b.style.borderColor='#38bdf8';
      b.onclick=function(){play(i);}; li.appendChild(b); ul.appendChild(li);
    });
  }
  document.getElementById('fj-pl-files').onchange=function(e){
    Array.from(e.target.files||[]).forEach(function(f){list.push({name:f.name,url:URL.createObjectURL(f)});});
    if(list.length&&!v.src)play(0); else draw();
  };
  document.getElementById('fj-pl-prev').onclick=function(){play(idx-1);};
  document.getElementById('fj-pl-next').onclick=function(){play(idx+1);};
  v.onended=function(){if(list.length>1)play(idx+1);};
})();`;
  return { id: 'video_playlist', title: 'Playlist de Vídeos MP4 (HTML5)', body, css: '', js };
}

function buildPdfViewerMarkup() {
  const body = `<main class="fj-shell">
  <header class="fj-head">
    <h1>Visualizador de PDF (HTML5)</h1>
    <p>Abra qualquer arquivo PDF local diretamente no navegador sem enviar para servidores.</p>
  </header>
  <section class="fj-card" style="display:grid;gap:12px;">
    <label class="fj-btn fj-btn-primary" style="cursor:pointer;width:fit-content;">
      <span>📄 Abrir PDF</span>
      <input id="fj-pdf-f" type="file" accept="application/pdf" hidden />
    </label>
    <iframe id="fj-pdf-fr" title="PDF" style="width:100%;height:70vh;border:1px solid #334155;border-radius:12px;background:#0f172a;"></iframe>
  </section>
</main>`;
  const js = `(function(){var obj=null;document.getElementById('fj-pdf-f').onchange=function(e){var f=e.target.files[0];if(!f)return;if(obj)URL.revokeObjectURL(obj);obj=URL.createObjectURL(f);document.getElementById('fj-pdf-fr').src=obj;};})();`;
  return { id: 'pdf_viewer', title: 'Visualizador de PDF (HTML5)', body, css: '', js };
}

function buildWebcamMarkup() {
  const body = `<main class="fj-shell">
  <header class="fj-head">
    <h1>Câmera / Webcam (HTML5)</h1>
    <p>Ative sua câmera com um clique e tire fotos em PNG direto no navegador.</p>
  </header>
  <section class="fj-card" style="display:grid;gap:12px;">
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button id="fj-cam-on" type="button" class="fj-btn fj-btn-primary">📷 Ligar câmera</button>
      <button id="fj-cam-snap" type="button" class="fj-btn">📸 Tirar foto</button>
      <button id="fj-cam-off" type="button" class="fj-btn">⏹ Desligar</button>
    </div>
    <video id="fj-cam-v" autoplay playsinline style="width:100%;max-height:55vh;border-radius:12px;background:#020617;"></video>
    <img id="fj-cam-out" alt="Foto capturada" style="max-width:100%;border-radius:12px;display:none;" />
  </section>
</main>`;
  const js = `(function(){var st=null,v=document.getElementById('fj-cam-v'),out=document.getElementById('fj-cam-out');document.getElementById('fj-cam-on').onclick=function(){if(!navigator.mediaDevices)return;navigator.mediaDevices.getUserMedia({video:true}).then(function(s){st=s;v.srcObject=s;}).catch(function(){});};document.getElementById('fj-cam-off').onclick=function(){if(st){st.getTracks().forEach(function(t){t.stop();});st=null;v.srcObject=null;}};document.getElementById('fj-cam-snap').onclick=function(){if(!v.videoWidth)return;var c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);out.src=c.toDataURL('image/png');out.style.display='block';};})();`;
  return { id: 'camera_webcam', title: 'Câmera / Webcam HTML5', body, css: '', js };
}

function buildCanvasDrawMarkup() {
  const body = `<main class="fj-shell">
  <header class="fj-head">
    <h1>Quadro de Desenho (&lt;canvas&gt;)</h1>
    <p>Desenhe livremente com mouse ou toque e baixe sua arte em PNG.</p>
  </header>
  <section class="fj-card" style="display:grid;gap:12px;">
    <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
      <label class="fj-btn">Cor <input id="fj-dw-col" type="color" value="#38bdf8" style="border:none;background:none;width:24px;height:24px;cursor:pointer;" /></label>
      <label class="fj-btn">Traço <input id="fj-dw-sz" type="range" min="2" max="28" value="5" /></label>
      <button id="fj-dw-clr" type="button" class="fj-btn">Limpar</button>
      <button id="fj-dw-dl" type="button" class="fj-btn fj-btn-primary">⬇ Salvar PNG</button>
    </div>
    <canvas id="fj-dw-cv" width="820" height="420" style="width:100%;height:auto;background:#020617;border:1px solid #334155;border-radius:12px;touch-action:none;cursor:crosshair;"></canvas>
  </section>
</main>`;
  const js = `(function(){var c=document.getElementById('fj-dw-cv'),x=c.getContext('2d'),d=false;x.lineCap='round';function pos(e){var r=c.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return{x:(t.clientX-r.left)*(c.width/r.width),y:(t.clientY-r.top)*(c.height/r.height)};}function st(e){d=true;var p=pos(e);x.beginPath();x.moveTo(p.x,p.y);}function mv(e){if(!d)return;e.preventDefault();var p=pos(e);x.strokeStyle=document.getElementById('fj-dw-col').value;x.lineWidth=Number(document.getElementById('fj-dw-sz').value);x.lineTo(p.x,p.y);x.stroke();}function en(){d=false;}c.onmousedown=st;c.onmousemove=mv;addEventListener('mouseup',en);c.ontouchstart=st;c.ontouchmove=mv;c.ontouchend=en;document.getElementById('fj-dw-clr').onclick=function(){x.clearRect(0,0,c.width,c.height);};document.getElementById('fj-dw-dl').onclick=function(){var a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='desenho.png';a.click();};})();`;
  return { id: 'canvas_draw', title: 'Quadro de Desenho Canvas (HTML5)', body, css: '', js };
}

function buildAllInputsMarkup() {
  const rows = HTML5_INPUT_SPECS.map(
    (sp) =>
      `<div style="display:grid;gap:4px;padding:10px;border:1px solid #1e293b;border-radius:10px;background:#0f172a;">
        <label style="font-size:12px;font-weight:700;color:#38bdf8;">&lt;input type="${sp.type}"&gt; — ${escapeHtml(sp.label)}</label>
        <input type="${sp.type}" ${sp.attrs} class="fj-input" />
        <small style="color:#94a3b8;">${escapeHtml(sp.desc)}</small>
      </div>`
  ).join('\n');
  const body = `<main class="fj-shell">
  <header class="fj-head">
    <h1>Todos os 22 tipos de &lt;input&gt; HTML5</h1>
    <p>Guia interativo e funcional para testar todos os campos nativos do navegador.</p>
  </header>
  <form class="fj-card" onsubmit="event.preventDefault();" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;">
${rows}
  </form>
</main>`;
  return { id: 'all_inputs', title: 'Todos os 22 Inputs HTML5', body, css: '', js: '' };
}

function buildFileDropzoneMarkup() {
  const body = `<main class="fj-shell">
  <header class="fj-head">
    <h1>Upload Drag &amp; Drop (HTML5)</h1>
    <p>Arraste arquivos para ver nome, tipo e tamanho instantaneamente.</p>
  </header>
  <section class="fj-card" id="fj-dz" style="text-align:center;border:2px dashed #38bdf8;padding:34px 20px;display:grid;gap:12px;justify-items:center;">
    <p style="margin:0;color:#cbd5e1;">Arraste arquivos aqui ou selecione pelo botão</p>
    <label class="fj-btn fj-btn-primary" style="cursor:pointer;">Escolher arquivos<input id="fj-dz-in" type="file" multiple hidden /></label>
    <ul id="fj-dz-list" style="list-style:none;padding:0;margin:8px 0 0;width:100%;max-width:480px;display:grid;gap:6px;text-align:left;"></ul>
  </section>
</main>`;
  const js = `(function(){var z=document.getElementById('fj-dz'),ul=document.getElementById('fj-dz-list');function show(files){ul.replaceChildren();Array.from(files||[]).forEach(function(f){var li=document.createElement('li');li.style.cssText='padding:8px 12px;border-radius:8px;background:#0f172a;border:1px solid #334155;font-size:13px;';li.textContent=f.name+' · '+(f.size/1024).toFixed(1)+' KB · '+(f.type||'arquivo');ul.appendChild(li);});}document.getElementById('fj-dz-in').onchange=function(e){show(e.target.files);};z.ondragover=function(e){e.preventDefault();z.style.background='rgba(56,189,248,.12)';};z.ondragleave=function(){z.style.background='';};z.ondrop=function(e){e.preventDefault();z.style.background='';show(e.dataTransfer.files);};})();`;
  return { id: 'file_dropzone', title: 'Upload Drag & Drop (HTML5)', body, css: '', js };
}

function buildImageViewerMarkup() {
  const body = `<main class="fj-shell">
  <header class="fj-head">
    <h1>Visualizador de Imagens (HTML5)</h1>
    <p>Abra imagens locais, dê zoom e gire sem sair do navegador.</p>
  </header>
  <section class="fj-card" style="display:grid;gap:12px;">
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
      <label class="fj-btn fj-btn-primary" style="cursor:pointer;">🖼 Abrir imagem<input id="fj-iv-f" type="file" accept="image/*" hidden /></label>
      <button id="fj-iv-rot" type="button" class="fj-btn">↻ Girar 90°</button>
      <button id="fj-iv-zin" type="button" class="fj-btn">+ Zoom</button>
      <button id="fj-iv-zout" type="button" class="fj-btn">− Zoom</button>
      <button id="fj-iv-rst" type="button" class="fj-btn">Resetar</button>
    </div>
    <div style="overflow:auto;min-height:220px;display:flex;align-items:center;justify-content:center;background:#020617;border-radius:12px;padding:16px;">
      <img id="fj-iv-img" alt="Preview" style="max-width:100%;max-height:58vh;transition:transform .2s;display:none;" />
    </div>
  </section>
</main>`;
  const js = `(function(){var img=document.getElementById('fj-iv-img'),rot=0,sc=1,obj=null;function up(){img.style.transform='scale('+sc+') rotate('+rot+'deg)';}document.getElementById('fj-iv-f').onchange=function(e){var f=e.target.files[0];if(!f)return;if(obj)URL.revokeObjectURL(obj);obj=URL.createObjectURL(f);img.src=obj;img.style.display='block';rot=0;sc=1;up();};document.getElementById('fj-iv-rot').onclick=function(){rot=(rot+90)%360;up();};document.getElementById('fj-iv-zin').onclick=function(){sc=Math.min(4,sc+0.25);up();};document.getElementById('fj-iv-zout').onclick=function(){sc=Math.max(0.25,sc-0.25);up();};document.getElementById('fj-iv-rst').onclick=function(){rot=0;sc=1;up();};})();`;
  return { id: 'image_viewer', title: 'Visualizador de Imagens (HTML5)', body, css: '', js };
}

function buildIframeViewerMarkup(initialUrl = '') {
  const body = `<main class="fj-shell">
  <header class="fj-head">
    <h1>Visualizador de Página (&lt;iframe&gt;)</h1>
    <p>Cole uma URL HTTPS compatível para incorporar dentro da página.</p>
  </header>
  <section class="fj-card" style="display:grid;gap:12px;">
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <input id="fj-if-u" class="fj-input" type="url" value="${escapeHtml(initialUrl)}" placeholder="https://example.com" style="flex:1;min-width:200px;" />
      <button id="fj-if-go" type="button" class="fj-btn fj-btn-primary">Abrir</button>
    </div>
    <iframe id="fj-if-fr" title="Página embutida"${initialUrl ? ` src="${escapeHtml(initialUrl)}"` : ''} sandbox="allow-scripts allow-same-origin allow-forms" style="width:100%;height:65vh;border:1px solid #334155;border-radius:12px;background:#fff;"></iframe>
  </section>
</main>`;
  const js = `(function(){document.getElementById('fj-if-go').onclick=function(){var u=document.getElementById('fj-if-u').value.trim();if(u)document.getElementById('fj-if-fr').src=u;};})();`;
  return { id: 'iframe_viewer', title: 'Visualizador Iframe (HTML5)', body, css: '', js };
}

function matchFeaturedComponent(raw, norm) {
  const url = extractMediaUrl(raw);
  if (/\b(playlist\s+de\s+videos?|lista\s+de\s+videos?\s+mp4|varios\s+mp4)\b/.test(norm)) {
    return buildPlaylistVideoMarkup();
  }
  if (/\b(player\s+(?:de\s+)?(?:video|mp4|webm|ogg)|(?:video|mp4|webm)\s+player|reprodutor\s+(?:de\s+)?(?:video|mp4)|tocar?\s+(?:video|mp4)|assistir\s+video|video\s+mp4|tag\s+video|<video)\b/.test(norm) || (/\b(video|mp4|webm)\b/.test(norm) && /\b(cria|faz|gera|coloca|adiciona|bota|monta|quero|player|reproduz|html)\b/.test(norm) && !/\b(youtube|baixa|baixar|download|script|javascript)\b/.test(norm))) {
    return buildMp4PlayerMarkup(url);
  }
  if (/\b(player\s+(?:de\s+)?(?:audio|mp3|wav|ogg|musica)|(?:audio|mp3)\s+player|reprodutor\s+(?:de\s+)?(?:audio|mp3)|audio\s+mp3|tag\s+audio|<audio)\b/.test(norm)) {
    return buildAudioPlayerMarkup(url);
  }
  if (/\b(youtube|vimeo|incorporar\s+video|embed\s+video)\b/.test(norm)) {
    return buildYouTubeEmbedMarkup();
  }
  if (/\b(visualizador\s+de\s+pdf|leitor\s+de\s+pdf|abrir\s+pdf|player\s+pdf)\b/.test(norm)) {
    return buildPdfViewerMarkup();
  }
  if (/\b(webcam|camera\s+html|tirar\s+foto\s+html|getusermedia)\b/.test(norm)) {
    return buildWebcamMarkup();
  }
  if (/\b(quadro\s+de\s+desenho|desenhar\s+no\s+canvas|paint\s+html|canvas\s+desenho)\b/.test(norm)) {
    return buildCanvasDrawMarkup();
  }
  if (/\b(todos\s+os\s+inputs?|22\s+inputs?|catalogo\s+de\s+inputs?|exemplos?\s+de\s+inputs?)\b/.test(norm)) {
    return buildAllInputsMarkup();
  }
  if (/\b(drag\s*(?:and|&|e)\s*drop|upload\s+de\s+arquivos?|arrastar?\s+arquivos?|dropzone)\b/.test(norm)) {
    return buildFileDropzoneMarkup();
  }
  if (/\b(visualizador\s+de\s+imag\w*|zoom\s+em\s+imag\w*|abrir\s+imag\w*)\b/.test(norm)) {
    return buildImageViewerMarkup();
  }
  if (/\b(visualizador\s+iframe|embutir\s+site|incorporar\s+pagina|tag\s+iframe|<iframe)\b/.test(norm)) {
    return buildIframeViewerMarkup(url);
  }
  return null;
}

function matchInputSpec(norm) {
  const m = norm.match(/\b(?:input\s+(?:type=?)?|campo\s+(?:de\s+)?|seletor\s+(?:de\s+)?)(text|texto|email|e-mail|password|senha|number|numero|range|slider|deslizante|date|data|time|hora|datetime-local|month|mes|week|semana|color|cor|file|arquivo|checkbox|radio|search|busca|pesquisa|tel|telefone|url|link|submit|reset|button|hidden|oculto|image)\b/);
  if (!m) return null;
  const alias = {
    texto: 'text', 'e-mail': 'email', senha: 'password', numero: 'number',
    slider: 'range', deslizante: 'range', data: 'date', hora: 'time',
    mes: 'month', semana: 'week', cor: 'color', arquivo: 'file',
    busca: 'search', pesquisa: 'search', telefone: 'tel', link: 'url', oculto: 'hidden',
  };
  const target = alias[m[1]] || m[1];
  return HTML5_INPUT_SPECS.find((sp) => sp.type === target) || null;
}

function matchTagSpec(raw, norm) {
  const angle = String(raw || '').match(/<([a-z][a-z0-9]*)>/i);
  if (angle) {
    const found = HTML5_TAG_SPECS.find((t) => t.tag === angle[1].toLowerCase());
    if (found) return found;
  }
  const explicit = norm.match(/\b(?:tag|elemento|html)\s+([a-z][a-z0-9]{0,12})\b/);
  if (explicit) {
    const found = HTML5_TAG_SPECS.find((t) => t.tag === explicit[1]);
    if (found) return found;
  }
  return null;
}

// =========================================================================
// 4. API PÚBLICA: applyHtmlMaster (para EDIÇÃO em projeto aberto)
// =========================================================================
export function applyHtmlMaster(code, prompt, language = 'html') {
  const src = String(code || '');
  const raw = String(prompt || '').trim();
  const norm = normPt(raw);
  if (!raw || language !== 'html') return { changed: false, code: src, changes: [] };

  let next = src;
  const changes = [];

  // A) Componentes completos (MP4 player, MP3 player, YouTube, PDF, Webcam, Canvas, 22 inputs, etc.)
  const feat = matchFeaturedComponent(raw, norm);
  if (feat && !next.includes(`data-fj-master="${feat.id}"`)) {
    const block = `<div data-fj-master="${feat.id}" style="width:min(900px,100%);margin:20px auto;font-family:system-ui,sans-serif;">\n${feat.body}\n</div>${feat.js ? `\n<script>\n${feat.js}\n</script>` : ''}`;
    next = upsertStyle(
      next,
      'forja-master-ui',
      `.fj-shell{width:min(900px,100%);margin:0 auto;display:grid;gap:14px}.fj-head{text-align:center}.fj-card{background:#111827;color:#f1f5f9;border:1px solid #1f2937;border-radius:16px;padding:18px}.fj-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:9px;border:1px solid #334155;background:#1e293b;color:#f8fafc;font:600 13px system-ui,sans-serif;cursor:pointer}.fj-btn-primary{background:#2563eb;border-color:#2563eb;color:#fff}.fj-input{padding:9px 12px;border-radius:9px;border:1px solid #334155;background:#0f172a;color:#f8fafc}`,
      language
    );
    next = injectBeforeBodyClose(next, block);
    changes.push(`**${feat.title}** completo adicionado (100% HTML5 offline).`);
    return { changed: true, code: next, changes };
  }

  // B) Input HTML5 específico (todos os 22 tipos + atributos extras como obrigatório/múltiplo)
  const inp = matchInputSpec(norm);
  if (inp && /\b(adiciona|coloca|bota|cria|insere|gera|exemplo|faz|quero)\b/.test(norm)) {
    const requiredAttr = /\b(obrigatorio|required)\b/.test(norm) && !inp.attrs.includes('required') ? ' required' : '';
    const disabledAttr = /\b(desabilitado|disabled)\b/.test(norm) ? ' disabled' : '';
    const multipleAttr = /\b(multiplo|multiple|varios)\b/.test(norm) && !inp.attrs.includes('multiple') ? ' multiple' : '';
    const lblText = escapeHtml(extractQuotedText(raw) || inp.label);
    const snippet = `<div style="margin:12px auto;max-width:340px;text-align:left;font-family:system-ui,sans-serif;"><label style="display:grid;gap:6px;font-size:13px;font-weight:600;"><span>${lblText}</span><input type="${inp.type}" ${inp.attrs}${requiredAttr}${disabledAttr}${multipleAttr} style="padding:9px 12px;border-radius:9px;border:1px solid #475569;background:#0f172a;color:#f8fafc;" /></label></div>`;
    next = injectBeforeBodyClose(next, snippet);
    changes.push(`Campo HTML5 **\`<input type="${inp.type}">\`** (${inp.label}) adicionado.`);
    return { changed: true, code: next, changes };
  }

  // C) Qualquer uma das 108 tags HTML5 explícita ("adiciona tag details", "coloca <kbd>", "exemplo de <ruby>")
  const tagSpec = matchTagSpec(raw, norm);
  if (tagSpec && /\b(adiciona|coloca|bota|cria|insere|gera|exemplo|faz|quero|usa|testa)\b/.test(norm)) {
    const snippet = `<div data-fj-tag="${tagSpec.tag}" style="margin:12px auto;max-width:640px;">\n  ${tagSpec.snippet}\n</div>`;
    next = injectBeforeBodyClose(next, snippet);
    changes.push(`Tag HTML5 **\`<${tagSpec.tag}>\`** (${tagSpec.label}) adicionada: ${tagSpec.desc}`);
    return { changed: true, code: next, changes };
  }

  return { changed: false, code: src, changes: [] };
}

// =========================================================================
// 5. API PÚBLICA: buildHtmlMasterPage (para CRIAR DO ZERO mesmo sem projeto aberto!)
// =========================================================================
export function buildHtmlMasterPage(prompt) {
  const raw = String(prompt || '').trim();
  const norm = normPt(raw);
  if (!raw) return null;

  // Não sequestra pedidos de script/bookmarklet de download MP4 ("cria um javascript que baixa mp4")
  if (/\b(javascript|js|bookmarklet)\b/.test(norm) && /\b(baixa|baixar|download|extrai|extrair)\b/.test(norm)) {
    return null;
  }

  const feat = matchFeaturedComponent(raw, norm);
  if (feat) {
    const pkg = wrapStandalonePage(feat.title, feat.body, feat.css, feat.js);
    return {
      kind: 'component',
      id: feat.id,
      reply: `Pronto! Criei o **${feat.title}** em HTML5 puro e 100% funcional — sem depender de servidor nem biblioteca externa.\nVocê já pode testar direto no preview (inclusive abrindo um arquivo real do seu computador, arrastando pra tela ou colando uma URL)!`,
      ...pkg,
    };
  }

  // Pergunta/pedido sobre "input <tipo>" sem projeto aberto
  const inp = matchInputSpec(norm);
  if (inp && /\b(cria|faz|gera|exemplo|como|mostra|quero|tag|html)\b/.test(norm)) {
    const body = `<main class="fj-shell">
  <header class="fj-head"><h1>Exemplo: &lt;input type="${inp.type}"&gt;</h1><p>${escapeHtml(inp.desc)}</p></header>
  <section class="fj-card" style="display:grid;gap:12px;">
    <label style="display:grid;gap:6px;font-weight:600;"><span>${escapeHtml(inp.label)}</span><input type="${inp.type}" ${inp.attrs} class="fj-input" /></label>
    <pre style="margin:0;padding:12px;border-radius:10px;background:#020617;color:#38bdf8;overflow-x:auto;font-size:13px;"><code>${escapeHtml(`<input type="${inp.type}" ${inp.attrs} />`)}</code></pre>
  </section>
</main>`;
    const pkg = wrapStandalonePage(`Input HTML5: ${inp.type}`, body);
    return {
      kind: 'input',
      id: `input_${inp.type}`,
      reply: `Aqui está o **\`<input type="${inp.type}">\`** (${inp.label}) funcionando ao vivo no preview — ${inp.desc}.`,
      ...pkg,
    };
  }

  // Qualquer uma das 108 tags HTML5 pedida do zero ou como dúvida ("o que é <video>?", "como usar <details>?")
  const tagSpec = matchTagSpec(raw, norm);
  if (tagSpec) {
    const body = `<main class="fj-shell">
  <header class="fj-head"><h1>Tag HTML5: &lt;${tagSpec.tag}&gt;</h1><p>${escapeHtml(tagSpec.label)} — ${escapeHtml(tagSpec.desc)}</p></header>
  <section class="fj-card" style="display:grid;gap:14px;">
    <div style="padding:14px;border-radius:12px;background:#0f172a;border:1px solid #1e293b;">${tagSpec.snippet}</div>
    <pre style="margin:0;padding:12px;border-radius:10px;background:#020617;color:#38bdf8;overflow-x:auto;font-size:13px;"><code>${escapeHtml(tagSpec.snippet)}</code></pre>
  </section>
</main>`;
    const pkg = wrapStandalonePage(`Tag HTML5 <${tagSpec.tag}>`, body);
    return {
      kind: 'tag',
      id: `tag_${tagSpec.tag}`,
      reply: `**\`<${tagSpec.tag}>\` (${tagSpec.label}):** ${tagSpec.desc}\nMontei um exemplo real funcionando no preview ao lado com o código pronto para copiar.`,
      ...pkg,
    };
  }

  return null;
}

export const HTML_MASTER_STATS = {
  tags: HTML5_TAG_SPECS.length,
  inputs: HTML5_INPUT_SPECS.length,
};
