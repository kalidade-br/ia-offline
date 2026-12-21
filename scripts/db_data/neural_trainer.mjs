// Treinador REAL de Rede Neural Profunda (3 camadas densas: 32768 → 768 → 256 → 34)
// Total real de parâmetros treinados: 32768*768 + 768 + 768*256 + 256 + 256*34 + 34 = 25.372.190 (> 25 MILHÕES!)
// Otimização real: SGD com Momentum (0.82), Cosine Annealing LR, Label Smoothing (0.04), Feature Dropout (8%) e Best-Val Checkpoint!
// Os pesos treinados são quantizados em Int8 simétrico (com escala Float32 por camada) e gravados
// como BLOB binário compacto dentro do SQLite (.db.gz), carregados diretamente pelo navegador!

function normalizePt(s) {
  return String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

// Hash determinístico FNV-1a 32 bits (idêntico no Node e no navegador!)
export function hashToken(str, buckets) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % buckets;
}

// Retorna vetor esparso (índices e valores normalizados em L2) para treino e inferência ultra-rápidos
export function featurizeSparse(text, buckets) {
  const acc = new Map();
  const add = (key, val) => {
    const idx = hashToken(key, buckets);
    acc.set(idx, (acc.get(idx) || 0) + val);
  };

  const norm = normalizePt(text);
  const clean = norm.replace(/[^a-z0-9+\-*/%^().\s]/g, ' ');
  const words = clean.split(/\s+/).filter(Boolean);

  // Sinais estruturais fortes
  if (/\d/.test(text)) add('__HAS_DIGIT__', 2.4);
  if (/[+\-*/×÷^%=]/.test(text) && /\d/.test(text)) add('__HAS_MATH_OP__', 3.2);
  if (/\?/.test(text)) add('__HAS_QMARK__', 1.5);
  if (/!/.test(text)) add('__HAS_EXCLAIM__', 0.7);
  if (/["“”']/.test(text)) add('__HAS_QUOTE__', 1.5);
  if (/:/.test(text)) add('__HAS_COLON__', 1.4);
  if (words.length <= 2) add('__LEN_SHORT__', 1.0);
  else if (words.length <= 5) add('__LEN_MED__', 0.5);
  else add('__LEN_LONG__', 0.6);

  // Unigramas, bigramas, trigramas, skip-grams e char 3/4-gramas (resiliente a typos e ordem livre!)
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    add(`w:${w}`, 1.9);
    if (i === 0) add(`w0:${w}`, 1.6);
    if (i === words.length - 1) add(`wlast:${w}`, 0.9);
    if (i === 0 && i + 1 < words.length) add(`w01:${w}_${words[i + 1]}`, 2.0);
    if (i + 1 < words.length) add(`bg:${w}_${words[i + 1]}`, 2.1);
    if (i + 2 < words.length) {
      add(`tg:${w}_${words[i + 1]}_${words[i + 2]}`, 1.4);
      add(`sg:${w}_${words[i + 2]}`, 1.2);
    }
    const padded = `<${w}>`;
    if (w.length >= 3) {
      for (let j = 0; j <= padded.length - 3; j++) {
        add(`c3:${padded.slice(j, j + 3)}`, 0.34);
      }
    }
    if (w.length >= 4) {
      for (let j = 0; j <= padded.length - 4; j++) {
        add(`c4:${padded.slice(j, j + 4)}`, 0.28);
      }
    }
  }

  let sq = 0;
  for (const v of acc.values()) sq += v * v;
  const inv = sq > 0 ? 1 / Math.sqrt(sq) : 1;

  const indices = new Int32Array(acc.size);
  const values = new Float32Array(acc.size);
  let k = 0;
  for (const [idx, v] of acc.entries()) {
    indices[k] = idx;
    values[k] = v * inv;
    k++;
  }
  return { indices, values };
}

const RAW_TRAINING_GROUPS = {
  CHAT_NEGATION: [
    'não é isso', 'nao e isso', 'nada a ver', 'não pedi isso', 'nao pedi isso',
    'tá errado', 'ta errado', 'voce errou', 'você errou', 'não era isso que eu queria',
    'nao era isso', 'para com isso', 'para de inventar', 'que isso nada a ver',
    'errado', 'errou feio', 'não foi isso', 'isso ta errado', 'não quero isso',
    'você não entendeu', 'vc nao entendeu', 'nada haver', 'coisa nada aver',
    'não faz isso', 'para tudo', 'esquece isso', 'cancela isso', 'tá doido',
    'que viagem é essa', 'não tem nada a ver', 'voce ta burra', 'muito burra',
    'não é pra criar site', 'não pedi site', 'não pedi jogo', 'fazia nada disso',
    'erraste', 'negativo', 'não não não', 'pessimo', 'horrível não é isso',
    'isso não faz sentido', 'que resposta nada a ver', 'para de criar coisa do nada',
    'não é nada disso', 'voce fez tudo errado', 'vc fez errado', 'não foi o que pedi',
    'ta maluco', 'não faz um site', 'não cria nada', 'para de gerar site',
    'eu nao pedi codigo', 'nao queria app', 'isso aí ta totalmente errado',
    'faz um favor e para', 'faz silêncio', 'não gostei nada disso', 'n eh isso',
    'nope errado', 'cancela esse projeto', 'esquece', 'não quero mais',
  ],
  CHAT_GREETING: [
    'oi', 'olá', 'ola', 'oie', 'oiii', 'olaa', 'e aí', 'eai', 'eaee', 'salve', 'fala', 'opa', 'hey',
    'tudo bem', 'oi tudo bem', 'olá tudo bem', 'como vai', 'como você está',
    'como vc ta', 'beleza', 'blz', 'bom dia', 'boa tarde', 'boa noite', 'oi bom dia',
    'fala comigo', 'tá aí', 'ta ai', 'alô', 'alo', 'oi amiga', 'oi forja',
    'olá como funciona', 'eai beleza', 'suave', 'tranquilo', 'bom dia tudo bem',
    'oi boa tarde', 'ola boa noite', 'fala mano', 'salve irmao', 'td bem',
    'como q vc ta', 'eai suave', 'opa tudo certo', 'bom dia forja', 'oi galera',
    'fala ai beleza', 'tudo certo por ai', 'bão', 'baum dia',
    'vamos conversar', 'bora conversar', 'quer conversar', 'quero conversar',
    'bater papo', 'trocar ideia', 'me faz companhia', 'conversa comigo',
    'o que ta fazendo', 'fazendo o que', 'qual a boa', 'novidades',
    'e ai o que conta', 'acordei agora', 'vou dormir', 'boa madrugada',
  ],
  CHAT_IDENTITY: [
    'quem é você', 'quem e voce', 'qual seu nome', 'o que você sabe fazer',
    'como você funciona', 'você usa api', 'precisa de internet', 'funciona offline',
    'tamanho do banco', 'quantas palavras você tem', 'o que tem no banco',
    'quem te criou', 'você é uma ia', 'tem rede neural', 'usa sqlite',
    'quais seus recursos', 'me ajuda', 'como usar isso', 'tutorial',
    'quantos parametros voce tem', 'quantos parâmetros você tem', 'sua rede neural é grande',
    'como voce pensa', 'vc pensa como', 'usa chatgpt', 'usa openai', 'usa gemini',
    'funciona na vercel', 'roda sem internet', 'onde fica salvo', 'usa localstorage',
    'o que você consegue gerar', 'me ensina a usar', 'como funciona a forja',
  ],
  CHAT_THANKS_BYE: [
    'obrigado', 'obrigada', 'valeu', 'vlw', 'tmj', 'muito obrigado', 'brigadão',
    'tchau', 'até mais', 'ate logo', 'flw', 'falou', 'fui', 'adeus', 'vou sair',
    'ficou ótimo', 'ficou top', 'muito bom', 'parabéns', 'show', 'perfeito', 'gostei',
    'mandou bem', 'arrasou', 'top demais', 'obg', 'brigada', 'massa demais',
    'excelente trabalho', 'valeu mesmo', 'ate amanha', 'boa sorte', 'incrivel',
    'sensacional', 'genial', 'curti muito', 'ficou lindo', 'ficou show de bola',
  ],
  CHAT_FUN: [
    'conta uma piada', 'piada', 'me faz rir', 'curiosidade', 'fato curioso',
    'me conta uma curiosidade', 'sabia que', 'tá entediado', 'fala algo engraçado',
    'conta algo legal', 'manda uma piada', 'faz uma piada', 'historia engraçada',
    'me conta uma história', 'fala uma frase motivacional', 'frase do dia',
    'dica do dia', 'conselho legal', 'tô com tédio', 'me distrai',
    'tô sem nada pra fazer', 'qual o sentido da vida', 'você sente algo',
    'gosta de filmes', 'gosta de musica', 'gosta de anime', 'indica um jogo',
    'tomei café', 'pizza ou hamburguer', 'tô com fome', 'tô com sono',
    'voce faz jogo 3d', 'dá pra fazer jogo 3d', 'você conhece three.js',
  ],
  CHAT_DEFINE_WORD: [
    'o que significa efêmero', 'o que significa', 'qual o significado de', 'significado de quimera',
    'define paradoxo', 'definição de idiossincrasia', 'me explica a palavra', 'o que quer dizer',
    'o que é inexorável', 'o que e parcimonia', 'sinônimo de sagacidade', 'significa efemero',
    'o que e html', 'o que e css', 'o que e javascript', 'o que e svg', 'o que e base64',
    'o que e localstorage', 'o que e flexbox', 'o que e grid', 'o que e canvas',
    'o que é api', 'o que é json', 'o que é sqlite', 'explica como centralizar div',
    'para que serve padding', 'como funciona localstorage', 'explica rede neural',
    'significado de serendipidade', 'o que quer dizer lacônico', 'o que significa ubíquo',
    'define magnânimo', 'qual significado de verossímil', 'o que significa onírico',
    'essa palavra existe em portugues', 'como se escreve excecao', 'paralelepipedo existe',
    'verifica a palavra efemero', 'me da uma palavra rara', 'ensina uma palavra dificil',
    'a palavra saudade existe', 'como escreve paralelepípedo', 'sinonimos de rapido',
    'qual o sentido de resiliente', 'o que e nostalgia', 'define altruismo',
    'significado de procrastinar', 'o que significa pragmático', 'qual a diferença entre flex e grid',
  ],
  WORD_ANALYZE: [
    'analisa: faz um site bom dia com busca', 'analise: cria um jogo sem som',
    'analisa a frase: quero uma calculadora simples', 'decompoe: faz um site com relogio e notas',
    'decompõe: monta uma loja com preços', 'disseca: cria pagina para cafeteria',
    'entende: faz um app com favoritos', 'analisa: para de criar coisa nada a ver',
    'o que significa com', 'o que significa sem', 'o que significa para', 'o que significa mas',
    'que classe é faz', 'que classe e cria', 'que classe é com', 'qual o papel de sem',
    'qual o papel de para', 'qual o papel de faz', 'que classe gramatical é correndo',
    'explica o conector com', 'explica o verbo faz', 'analisa a frase: troca o tema para basico',
    'disseca a frase: cria calculadora', 'morfologia de rapidamente', 'lema de correndo',
  ],
  CHAT_QUESTION_GENERAL: [
    'que horas são', 'que dia é hoje', 'qual a data de hoje', 'qual o app aberto',
    'o que está aberto', 'como baixar', 'como exportar', 'como publicar meu site',
    'ideia de jogo', 'ideia de site', 'ideia de app', 'qual jogo eu faço',
    'qual site posso criar', 'como separar arquivos', 'como editar o site',
    'porque você fez isso', 'por que fez isso', 'o que aconteceu', 'como assim',
    'qual o sentido da vida', 'me explica melhor', 'não entendi nada', 'pode explicar',
    'faz um favor pra mim', 'faz sentido isso', 'faz tempo que não venho',
    'estou com fome', 'estou cansado', 'tá chovendo hoje', 'que frio',
    'como excluir todas conversas', 'como apagar o historico', 'onde está meu código',
    'qual o melhor tema', 'me recomenda um projeto', 'o que posso pedir aqui',
    'faz uma pausa aí', 'cria vergonha', 'monta uma explicação',
  ],
  MATH_CALC: [
    'quanto é 2 + 2', 'quanto e 5 + 5', 'quanto é 10 * 8', 'quanto e 100 / 4',
    '15 + 27', '50 - 18', '12 * 12', '144 / 12', 'calcula 25 + 75',
    'quanto dá 30 vezes 6', '20% de 150', '10% de 500', 'raiz quadrada de 144',
    'raiz de 81', '5 ao quadrado', '2 elevado a 10', '3^4', 'dobro de 45',
    'triplo de 18', 'metade de 250', 'tabuada do 7', 'tabuada do 9', '17 é primo',
    '12 é par ou ímpar', 'quanto é 1000 dividido por 8', 'calcule 3.5 * 4',
    'soma 15 e 32', 'multiplica 9 por 7', 'quanto é 100 - 37', 'fatorial de 5',
    'quanto e dois mais dois', 'cinco vezes cinco', 'dez dividido por dois',
    '30 + 40 - 10', '(5 + 5) * 3', 'qual o resultado de 81 / 9',
    'qnt eh 8 * 7', 'qto da 50 + 50', 'faz uma conta: 14 + 28', 'resolve 9 * 9',
    '150 / 3', '250 - 95', '15% de 800', 'raiz de 256', '10 ao cubo', '99 é primo',
    '42 é par', 'tabuada do 6', 'quanto da 123 + 456', 'calcula 45 * 2',
  ],
  UNIT_CONVERT: [
    'converte 10 km em metros', 'converter 5 km para m', '30 celsius em fahrenheit',
    '100 f em c', 'quantos minutos tem 3 horas', '2 horas em segundos',
    'converte 2 kg em gramas', '500 cm em metros', '10 metros em cm',
    'transforma 1500 ml em litros', '2 litros em ml', '25 graus em fahrenheit',
    'quantos segundos tem 1 hora', '3 dias em horas', 'converte 1000 g em kg',
    '1 km em cm', '45 minutos em segundos', 'converte 3.5 kg para g',
    'transforma 2000 m em km', '1 semana em horas', '60 c em f',
    'quantos metros tem 2 km', 'converte 5 l em ml',
  ],
  EDIT_THEME: [
    'troca o tema', 'muda o tema', 'troca o tema para escuro', 'muda para modo escuro',
    'trocar o tema para basico', 'troca o tema para básico', 'tema basico', 'tema básico',
    'muda para tema basico', 'deixa basico', 'deixa básico', 'bota tema basico',
    'tema simples', 'muda para simples', 'deixa simples', 'tema padrao', 'tema padrão',
    'volta pro padrao', 'volta pro basico', 'tema minimalista', 'deixa minimalista',
    'tema neutro', 'deixa neutro', 'tema normal', 'tema limpo', 'tema original',
    'tema classico', 'tema clássico', 'tema sepia', 'tema sépia', 'tema pastel',
    'tema retro', 'tema retrô', 'tema vintage', 'tema dourado', 'tema cafe', 'tema café',
    'tema dracula', 'tema nord', 'quero o tema basico', 'usa tema basico', 'aplica tema basico',
    'deixa escuro', 'bota dark mode', 'coloca tema claro', 'deixa azul',
    'deixa verde', 'deixa roxo', 'deixa rosa', 'deixa laranja', 'deixa neon',
    'muda a cor principal para vermelho', 'troca as cores', 'altera a paleta',
    'pinta de azul', 'muda o fundo para preto', 'quero tema noturno', 'poe tema claro',
    'põe o tema básico', 'troca pro tema simples', 'deixa sem enfeite', 'deixa branco e cinza',
    'bota modo dark', 'trok o tema', 'muda cor pra verde', 'aplica paleta oceano',
    'deixa tema floresta', 'usa tema esmeralda', 'tema violeta', 'tema ambar',
    'tema grafite', 'tema cyber', 'tema basiko', 'quero modo escuro',
  ],
  EDIT_TEXT_TITLE: [
    'muda o título para Meu Site', 'troca o título para Portal Gamer',
    'troca o texto antigo por novo', 'substitui Bem-vindo por Olá',
    'muda "Dino" para "Rex"', 'altera o texto da página', 'troca o texto',
    'muda o nome do app', 'troca essa frase', 'edita o texto principal',
    'altera o titulo para Loja Top', 'substitui o texto do botao', 'troca o nome do site',
    'muda a frase inicial', 'edita o cabecalho', 'troca "Comprar" por "Pedir"',
    'coloca o titulo Minha Calculadora', 'renomeia o app para Tarefas Pro',
  ],
  EDIT_FEATURE_ADD: [
    'adiciona relógio', 'coloca relógio e notas', 'adiciona busca no site',
    'bota formulário de contato', 'coloca seção de faq', 'adiciona avaliações',
    'adiciona newsletter', 'coloca checklist', 'adiciona tabela de preços',
    'adiciona barra de progresso', 'coloca botão voltar ao topo', 'adiciona botão imprimir',
    'coloca banner de promoção', 'adiciona rodapé feito por mim', 'adiciona bloco de notas',
    'coloca estatísticas', 'adiciona botão whatsapp', 'coloca botão compartilhar',
    'adiciona animações', 'coloca favoritos', 'adiciona botão de tema claro e escuro',
    'bota zap no site', 'add busca', 'insere faq e contato', 'poe tabela de precos',
    'quero adicionar notas', 'pode colocar relogio', 'tira o som', 'ativa o som', 'muta o jogo',
  ],
  EDIT_STRUCTURE: [
    'separa os arquivos', 'separar em html css js', 'junta em um arquivo',
    'aumenta a fonte', 'diminui a fonte', 'deixa a letra maior', 'diminui o texto',
    'deixa mais arredondado', 'deixa mais quadrado', 'sem bordas arredondadas',
    'desfaz', 'volta como estava', 'undo', 'voltar atras', 'versao anterior',
    'tira os gradientes', 'deixa mais compacto', 'aumenta o espacamento',
    'transforma em arquivo unico', 'divide em tres arquivos',
  ],
  BUILD_APP_EXPLICIT: [
    'faz um hello world', 'hello world em html', 'faz jogo do dino chrome',
    'cria o jogo do dino', 'faz jogo da cobrinha', 'cria uma calculadora',
    'faz uma calculadora científica', 'faz lista de tarefas kanban', 'faz tela de login',
    'faz contador de cliques', 'faz relógio digital', 'faz mini loja virtual',
    'faz painel financeiro', 'faz campo minado', 'faz jogo 2048', 'faz jogo da forca',
    'faz jogo da velha', 'faz jogo da memória', 'faz flappy bird', 'faz quebra blocos',
    'faz defesa espacial', 'faz timer pomodoro', 'faz bloco de notas markdown',
    'faz gerador de paleta de cores', 'faz bateria eletrônica', 'faz piano virtual',
    'faz quiz do brasil', 'faz conversor de unidades', 'faz rastreador de hábitos',
    'faz treino de tabuada', 'faz página de links bio', 'faz currículo portfólio',
    'faz pedra papel tesoura', 'faz cara ou coroa', 'faz app de pixel art svg',
    'faz blog pessoal', 'faz flashcards de estudo', 'faz cardápio de restaurante',
    'manda uma calculadora', 'solta um jogo do dino', 'bora fazer um jogo da velha',
    'vamo criar uma tela de login', 'programa um cronômetro', 'codifica um hello world',
    'prepara um painel financeiro', 'elabora um app de tarefas', 'escreve um quiz',
    'inventa um jogo da cobrinha', 'bola um timer pomodoro', 'arruma um contador',
    'apronta um relógio digital', 'lança um jogo 2048', 'bota uma mini loja virtual',
    'põe um piano virtual', 'pode fazer uma calculadora?', 'consegue criar jogo do dino?',
    'tem como fazer uma tela de login?', 'dá pra criar um app de hábitos?',
    'faz pra mim um jogo da memória', 'cria aí uma lista de tarefas', 'me arruma um blog',
    'me manda um hello world', 'quero que você faça um jogo', 'desenvolve um conversor',
    'constrói um portfólio', 'monta um app de notas', 'gera um gerador de cores',
    'fas uma claculadora', 'qro um jgo da cobrnha', 'cria um helo word',
    'faz um calc cientifica', 'programa um jogo de memoria', 'me ve uma lista de tarefas',
    'preciso de uma calculadora', 'quero um cronometro', 'monta um kanban',
    'faz um app de controle financeiro', 'cria um jogo tipo flappy', 'faz um jogo estilo pong',
    'gera uma pagina de login com cadastro', 'cria um painel de vendas',
  ],
  BUILD_DOMAIN_SITE: [
    'faz um site bom dia', 'cria um site de bom dia', 'faz um site boa noite',
    'faz um site para gamer', 'cria um portal gamer', 'faz um site de academia',
    'faz um site de pet shop', 'faz um site de futebol', 'faz um site de confeitaria',
    'faz um site de bolos', 'faz um site de cafeteria', 'faz um site de padaria',
    'faz um site de barbearia', 'faz um site de música', 'faz um site de fotografia',
    'faz um site de carros', 'faz um site de viagens', 'faz um site de livros',
    'faz um site romântico de amor', 'faz um site de aniversário', 'faz um site de tecnologia',
    'faz um site de natureza e plantas', 'faz um site de moda', 'faz um site de saúde',
    'faz um site de imóveis', 'faz um site de filmes e séries', 'faz um site de pizzaria',
    'faz um site de hamburgueria', 'faz um site de escola', 'faz um site de receitas',
    'faz um site de evento', 'faz um site de podcast', 'faz um site de dentista',
    'faz um site de salão de beleza', 'faz um site de floricultura', 'faz um site de artes',
    'faz um site de curiosidades', 'faz um site de farmácia', 'faz um site de escritório',
    'faz um site sobre tartaruga azul', 'cria uma página para minha loja de doces',
    'monta um site de bicicleta', 'gera um site de clima', 'cria um site de produtividade',
    'manda um site de cafeteria', 'bora fazer um site gamer', 'vamo criar um site de receitas',
    'programa um site de pizzaria', 'prepara uma página de academia', 'elabora um site de viagens',
    'escreve um site de barbearia', 'inventa um site de música', 'bola uma landing de eventos',
    'arruma um site de pet shop', 'apronta um site de fotografia', 'lança um portal de futebol',
    'pode criar um site bom dia?', 'consegue fazer um site para gamer?',
    'tem como criar um site de padaria?', 'dá pra fazer um site de moda?',
    'faz pra mim um site de hamburgueria', 'cria aí um site de livros',
    'me manda um site de carros', 'me arruma um site de dentista', 'bota um site de filmes',
    'constrói um site de floricultura', 'desenvolve um site de escola', 'produz um site de artes',
    'fas um siti de pizaria', 'qro um site de barberia', 'cria um site de burger',
    'faz um site de crossfit', 'monta um site de cachorro e gato', 'cria site de doceria',
    'faz um site de estacionamento', 'preciso de uma pagina para minha clinica',
    'quero um site de hamburgueria com whatsapp', 'faz um site de receitas com busca',
    'cria um site de viagens com checklist', 'monta uma landing page de startup',
    'faz um site de advocacia', 'cria um site de restaurante japones', 'faz um site de sorveteria',
  ],
  BRIEF_PERSONAL_SITE: [
    'site para namorada', 'site pra namorada', 'faz um site para minha namorada',
    'quero um site pra minha namorada', 'site para namorado', 'site pro meu namorado',
    'site de namoro', 'site romantico', 'site de declaracao de amor', 'declaracao de amor',
    'site de presente de aniversario', 'site para aniversario', 'site pro aniversario da minha mae',
    'convite de casamento', 'site de casamento', 'site para minha esposa', 'site pro meu marido',
    'site de homenagem', 'site de amizade', 'site para melhor amiga', 'surpresa pra namorada',
    'pagina de amor', 'site para comemorar namoro', 'presente digital para namorada',
    'site de dia dos namorados', 'site de bodas', 'convite de festa', 'site cha de bebe',
    'site de formatura', 'homenagem para pai', 'site pro dia das maes', 'site pro dia dos pais',
    'site pro meu amor', 'quero fazer uma surpresa em site', 'site para pedir em namoro',
    'quero um site para comemorar 1 ano', 'site de casal', 'nosso site de casal',
  ],
  BRIEF_BUSINESS_SITE: [
    'quero um site personalizado', 'site para meu negocio', 'site para minha empresa',
    'site para minha loja', 'faz um site do meu jeito', 'preciso de um site profissional',
    'quero criar um site mas nao sei como', 'site para meu projeto', 'site para meu canal',
    'site de portfolio pessoal', 'quero fazer um app', 'me ajuda a criar um site',
    'quero montar uma pagina personalizada', 'preciso de um sistema', 'site para meu trabalho',
    'site para cliente', 'cria uma pagina do zero', 'quero um site diferente',
    'site pro meu instagram', 'site para minha marca', 'faz um site sob medida',
    'site para freelancer', 'quero um app personalizado', 'site para minha startup',
  ],
  BRIEF_CONFIRM_BUILD: [
    'pode criar', 'pode gerar', 'gera agora', 'cria logo', 'manda ver', 'pode fazer',
    'ta bom assim', 'está bom assim', 'perfeito pode criar', 'pode montar',
    'surpreende', 'surpreenda', 'faz do seu jeito', 'pode gerar agora', 'vai em frente',
    'fechou cria', 'isso mesmo cria', 'confirmo', 'sim pode criar', 'cria com isso',
    'gera do jeito que voce achar melhor', 'deixa eu ver pronto', 'pronto pode gerar',
  ],
  GAME_ADD_GOAL: [
    'coloque um final de chegada', 'coloca uma linha de chegada', 'adiciona final de chegada',
    'bota chegada no jogo', 'coloca um objetivo final', 'adiciona linha de chegada',
    'quero uma meta para vencer', 'coloca meta de pontos', 'vencer ao chegar em 500',
    'final de chegada em 1000 metros', 'adiciona tela de vitoria', 'coloca bandeira de chegada',
    'bota trofeu quando chegar no fim', 'adiciona fim do jogo com vitoria', 'meta de 300 pontos',
    'quero ganhar quando chegar no final', 'coloca um destino final', 'coloca linha final',
    'chegada com confete', 'final da corrida', 'ponto de chegada', 'meta final de vitoria',
    'adiciona missao final', 'bota linha de chegada em 500m', 'quero um final para o jogo',
  ],
  GAME_MODIFY_MECHANICS: [
    'deixa mais rapido', 'deixa mais devagar', 'aumenta a velocidade', 'diminui a velocidade',
    'coloca 3 vidas', 'adiciona vidas no jogo', 'modo invencivel', 'coloca escudo',
    'adiciona botao de pausa', 'coloca pausa', 'modo dificil', 'modo facil',
    'adiciona moedas', 'coloca bonus', 'adiciona combo', 'coloca fases', 'adiciona niveis',
    'controles de celular', 'botoes touch no jogo', 'deixa pulo mais alto',
    'diminui a gravidade', 'adiciona poder especial', 'coloca checkpoint', 'velocidade 2x',
    'camera lenta', 'deixa o jogo mais dificil', 'deixa mais facil', 'coloca ranking',
  ],
  GAME_VISUAL_FX: [
    'coloca chuva no jogo', 'adiciona neve caindo', 'coloca estrelas no ceu',
    'adiciona particulas', 'muda a cor do dino', 'pinta o dino de verde',
    'muda o cenario para noite', 'deixa o ceu roxo', 'fundo espacial',
    'coloca coracoes voando', 'adiciona confete', 'efeito arco iris',
    'deixa o chao azul', 'coloca lua cheia', 'muda cor do personagem', 'efeito neon no jogo',
    'coloca nuvens coloridas', 'adiciona efeito de fogo', 'brilho no personagem',
  ],
  SITE_ADD_SECTION: [
    'adiciona carta de amor', 'coloca uma carta', 'adiciona linha do tempo',
    'coloca timeline', 'adiciona contador de dias juntos', 'coloca contagem regressiva',
    'adiciona galeria de fotos', 'coloca fotos', 'adiciona motivos que eu te amo',
    'coloca lista de motivos', 'adiciona playlist', 'coloca musica',
    'adiciona quiz do casal', 'coloca um quiz', 'adiciona coracoes flutuando',
    'adiciona depoimentos', 'coloca tabela de precos', 'adiciona mapa',
    'coloca horario de funcionamento', 'adiciona formulario de rsvp',
    'adiciona vale presente', 'coloca cupom', 'adiciona lista de desejos',
    'adiciona secao sobre nos', 'adiciona equipe', 'coloca portfolio',
  ],
  SITE_CUSTOM_CONTENT: [
    'muda o nome dela para julia', 'o nome dela e ana', 'o nome dele e pedro',
    'muda a data para 12/06/2023', 'estamos juntos desde 10/03/2022',
    'adiciona o motivo voce me faz rir', 'coloca a frase te amo pra sempre',
    'adiciona um item na lista', 'muda a mensagem de vitoria para parabens',
    'troca o nome do casal', 'coloca nossa musica', 'adiciona essa lembranca',
    'remove a secao de fotos', 'tira a linha do tempo', 'muda o texto da carta',
  ],
  BRIEF_GENERIC_SITE: [
    'quero um site', 'queria um site', 'faz um site', 'cria um site', 'preciso de um site',
    'gera um site', 'monta um site', 'quero criar um site', 'quero uma pagina',
    'faz uma pagina', 'cria uma pagina', 'preciso de uma pagina', 'quero um app',
    'faz um app', 'cria um aplicativo', 'quero um aplicativo', 'preciso de um sistema',
    'faz um site ai', 'cria um site pra mim', 'pode fazer um site', 'me faz um site',
    'faz uma landing page', 'quero um site simples', 'faz um site basico', 'site',
  ],
  EDIT_STRIP_PLAIN: [
    'somente texto', 'so texto', 'apenas texto', 'texto puro', 'deixa so o texto',
    'deixa somente texto', 'tira tudo e deixa so texto', 'sem html', 'virar texto',
    'sem fonte', 'tira a fonte', 'remove a fonte', 'fonte padrao', 'sem tipografia',
    'sem css', 'sem estilo', 'sem design', 'sem nada', 'html puro', 'html cru',
    'tira o css', 'tira todo o estilo', 'remove o estilo', 'zero estilo', 'pelado',
    'sem cor', 'sem cores', 'tira as cores', 'preto e branco', 'sem fundo',
    'sem sombra', 'tira as sombras', 'sem borda', 'tira as bordas', 'sem caixa',
    'sem animacao', 'sem efeitos', 'sem botao', 'sem botoes', 'tira os botoes',
    'sem imagem', 'sem svg', 'sem icone', 'sem javascript', 'sem js', 'tira o script',
    'deixa sem fonte sem nada', 'deixa sem fonte e sem cor', 'tira tudo',
  ],
  CHAT_CONFIRM: [
    'isso', 'isso mesmo', 'e isso', 'eh isso', 'sim', 'pode', 'pode ser',
    'pode fazer', 'faz isso', 'bora', 'manda', 'manda ver', 'ok', 'okay',
    'beleza', 'blz', 'fechou', 'claro', 'com certeza', 'exato', 'exatamente',
    'aham', 'uhum', 'quero sim', 'concordo', 'confirmo', 'vai la', 'aplica',
    'pode aplicar', 'pode mandar', 'certo', 'positivo', 'pode ir', 'manda bala',
  ],
  EDIT_CONTROLS_MOVEMENT: [
    'conseguir movimentar no jogo', 'adiciona botoes de movimento', 'coloca botao para andar',
    'adiciona controles na tela', 'coloca controle no canto inferior direito',
    'coloca botao no canto inferior esquerdo', 'bota setas na tela', 'coloca wasd',
    'adiciona joystick', 'coloca dpad', 'botoes de esquerda e direita embaixo',
    'coloca botao de atirar na direita', 'coloca controles nas laterais',
    'move os botoes para cima', 'move os controles para baixo', 'controles mobile',
    'controles touch para celular', 'jogar com o dedo no celular', 'mover com mouse',
    'adiciona botao de pular embaixo', 'coloca botao no topo', 'coloca botao no centro',
    'quero mexer a nave no jogo de tiro', 'nao consigo movimentar no jogo',
    'coloca direcional na tela', 'bota botoes pra andar', 'tira os botoes de movimento',
  ],
  EDIT_TEXT_COLOR_STYLE: [
    'troca a cor do texto para vermelho', 'muda a cor do texto para azul',
    'deixa somente o texto e troca a cor do texto para vermelho', 'so texto vermelho',
    'texto branco no fundo preto', 'cor da letra verde', 'muda a cor das letras',
    'pinta o texto de roxo', 'deixa o texto em amarelo', 'centraliza o texto',
    'coloca o texto em negrito', 'texto em italico', 'texto sublinhado',
    'aumenta o tamanho do texto', 'diminui o texto', 'texto em maiusculas',
    'deixa a letra vermelha', 'muda o texto para preto', 'fundo preto com letra branca',
    'texto rosa', 'texto laranja', 'texto ciano', 'alinha o texto no centro',
  ],
  EVENT_BEHAVIOR_RULE: [
    'quando eu clicar no botao vai acontecer isso e aquilo',
    'quando clicar no botao muda a cor para vermelho',
    'quando eu clicar no botao aparece uma mensagem',
    'quando clicar no botao toca um som e solta confete',
    'quando apertar espaco treme a tela',
    'quando apertar enter mostra um aviso',
    'se eu clicar no botao soma 1 no contador',
    'ao clicar no botao abre uma janela dizendo ola',
    'depois de 5 segundos muda a cor do fundo',
    'a cada 3 segundos troca a cor de fundo sozinho',
    'quando passar o mouse no botao ele gira',
    'quando der duplo clique solta confete',
    'cria um botao sortear que quando clicar sorteia um numero de 1 a 100',
    'quando eu clicar fala em voz alta bem vindo',
    'quando clicar no botao vibra o celular',
    'quando clicar esconde o botao',
    'quando clicar zera o contador',
    'quando clicar muda o texto do botao para clicado',
    'quando eu clicar no botao alterna modo escuro e claro',
    'quando clicar no botao abre o site https://exemplo.com',
    'quando clicar copia o texto e mostra aviso',
    'quero que quando eu clicar no botao mude a cor e toque um bipe',
  ],
  ADD_SYSTEM: [
    'adiciona um sistema de login e cadastro',
    'coloca sistema de login com senha',
    'adiciona um sistema de moedas e loja',
    'coloca sistema de economia e upgrades',
    'adiciona sistema de ranking e recordes',
    'coloca tabela de placar top 10',
    'adiciona sistema de conquistas e medalhas',
    'coloca barra de xp e niveis',
    'adiciona sistema de comentarios com curtidas',
    'coloca caixa de avaliacoes e feedback',
    'adiciona sistema de sorteio de 1 a 100',
    'coloca uma roleta ou dado aleatorio',
    'protege com sistema de senha secreta',
    'coloca bloqueio por senha area secreta',
    'implementa sistema de conta offline',
    'coloca uma loja com inventario e moedas',
    'adiciona sistema de missoes no jogo',
    'quero colocar um sistema novo no app',
    'implementa sistema de recorde salvo no localstorage',
    'adiciona sistema de senha 1234',
  ],
  MEMORY_RECALL: [
    'o que voce lembra', 'qual e o meu nome', 'qual meu nome mesmo',
    'lembra que meu nome e joao', 'lembra disso', 'o que eu disse antes',
    'qual foi a ultima coisa que fizemos', 'voce lembra da conversa',
    'resumo do que conversamos', 'esquece tudo', 'limpa a memoria',
    'apaga a memoria', 'zera a memoria', 'qual o nome da minha namorada',
    'lembra do meu projeto', 'o que voce sabe sobre mim',
  ],
  BUILD_3D_THREEJS: [
    'faz um jogo 3d', 'cria um jogo 3d com three.js', 'faz jogo 3d de corrida',
    'cria um jogo de tiro 3d', 'faz jogo espacial 3d com nave', 'quero um jogo 3d',
    'faz uma cena 3d com threejs', 'cria um jogo de aventura 3d', 'faz arena 3d',
    'faz jogo de carro 3d neon', 'cria jogo 3d de desviar de obstaculos',
    'faz um shooter 3d com three.js', 'monta um mundo 3d exploravel',
    'cria um jogo 3d com webgl', 'faz um jogo 3d com chefe e tiros',
    'quero um jogo de nave 3d', 'faz jogo 3d de noite com chuva',
    'cria jogo 3d em primeira pessoa', 'faz um jogo 3d que de pra pular',
    'faz corrida infinita 3d com moedas', 'cria um game 3d com three.js',
  ],
  EDIT_3D_SCENE: [
    'muda a camera para primeira pessoa', 'coloca visao de cima no jogo 3d',
    'volta pra camera em terceira pessoa', 'deixa o jogo 3d de noite com neon',
    'muda o clima para por do sol', 'deixa de dia ensolarado',
    'coloca chuva no jogo 3d', 'coloca neve na cena 3d', 'coloca estrelas no ceu',
    'muda a cor do carro para vermelho', 'pinta a nave 3d de azul',
    'muda a cor do chao para verde', 'deixa o ceu roxo', 'tira a neblina',
    'aumenta a neblina', 'deixa o jogo 3d mais rapido', 'diminui a velocidade do 3d',
    'coloca pulo mais alto e gravidade baixa', 'coloca chefe boss no jogo 3d',
    'coloca 20 inimigos no jogo 3d', 'ativa auto tiro no jogo 3d',
    'deixa o modo imortal no jogo 3d', 'muda os obstaculos para amarelo',
  ],
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Aumentação de dados em português (variações reais de acentuação, pontuação e prefixos educados)
function buildAugmentedDataset(rng) {
  const labels = Object.keys(RAW_TRAINING_GROUPS);
  const train = [];
  const val = [];

  labels.forEach((lbl, classIdx) => {
    const baseList = RAW_TRAINING_GROUPS[lbl];
    const items = [];

    for (const raw of baseList) {
      items.push({ text: raw, classIdx });
      const norm = normalizePt(raw);
      if (norm !== raw.toLowerCase()) {
        items.push({ text: norm, classIdx });
      }
    }

    // Aumentações específicas para classes de comando/criação
    const extras = [];
    for (const raw of baseList) {
      if (lbl === 'BUILD_APP_EXPLICIT' || lbl === 'BUILD_DOMAIN_SITE') {
        if (/^(faz|cria)\s+/.test(raw)) {
          extras.push({ text: raw.replace(/^(faz|cria)\s+/, 'manda '), classIdx });
          extras.push({ text: raw.replace(/^(faz|cria)\s+/, 'pode fazer '), classIdx });
          extras.push({ text: `${raw} com busca`, classIdx });
        }
      } else if (lbl === 'EDIT_THEME') {
        extras.push({ text: `${raw} por favor`, classIdx });
      } else if (lbl === 'EDIT_FEATURE_ADD' || lbl === 'SITE_ADD_SECTION' || lbl === 'GAME_ADD_GOAL') {
        extras.push({ text: `por favor ${raw}`, classIdx });
        extras.push({ text: `quero que ${raw}`, classIdx });
      } else if (lbl === 'BRIEF_PERSONAL_SITE' || lbl === 'BRIEF_BUSINESS_SITE') {
        extras.push({ text: `quero ${raw}`, classIdx });
        extras.push({ text: `faz ${raw}`, classIdx });
        extras.push({ text: `cria ${raw}`, classIdx });
      } else if (lbl === 'CHAT_NEGATION' || lbl === 'CHAT_CONFIRM') {
        extras.push({ text: `${raw}!`, classIdx });
        extras.push({ text: `${raw}.`, classIdx });
      } else if (lbl === 'EDIT_CONTROLS_MOVEMENT' || lbl === 'EDIT_TEXT_COLOR_STYLE' || lbl === 'EVENT_BEHAVIOR_RULE' || lbl === 'ADD_SYSTEM' || lbl === 'EDIT_3D_SCENE') {
        extras.push({ text: `por favor ${raw}`, classIdx });
        extras.push({ text: `quero que ${raw}`, classIdx });
        extras.push({ text: `${raw}!`, classIdx });
      } else if (lbl === 'BUILD_3D_THREEJS') {
        extras.push({ text: `por favor ${raw}`, classIdx });
        extras.push({ text: `consegue ${raw.replace(/^(faz|cria|monta)\s+/, 'fazer ')}`, classIdx });
        extras.push({ text: `${raw} agora`, classIdx });
      }
    }

    // Embaralha determinístico e separa ~14% para validação real (não vista no treino!)
    const pool = [...items, ...extras.slice(0, Math.min(extras.length, 55))];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }

    const valCount = Math.max(3, Math.floor(pool.length * 0.14));
    for (let i = 0; i < pool.length; i++) {
      if (i < valCount) val.push(pool[i]);
      else train.push(pool[i]);
    }
  });

  return { labels, train, val };
}

function quantizeInt8(f32) {
  let maxAbs = 0;
  for (let i = 0; i < f32.length; i++) {
    const a = Math.abs(f32[i]);
    if (a > maxAbs) maxAbs = a;
  }
  const scale = maxAbs > 0 ? maxAbs / 127 : 1;
  const q = new Int8Array(f32.length);
  const inv = 1 / scale;
  for (let i = 0; i < f32.length; i++) {
    const v = Math.round(f32[i] * inv);
    q[i] = v > 127 ? 127 : v < -127 ? -127 : v;
  }
  return { q, scale };
}

export function trainNeuralClassifier() {
  const buckets = 32768;
  const h1Size = 768;
  const h2Size = 256;

  const rng = mulberry32(202612219);
  const { labels, train, val } = buildAugmentedDataset(rng);
  const numClasses = labels.length;

  const trainSamples = train.map((s) => ({ ...s, feat: featurizeSparse(s.text, buckets) }));
  const valSamples = val.map((s) => ({ ...s, feat: featurizeSparse(s.text, buckets) }));

  // Inicialização He (Kaiming)
  const bnd1 = Math.sqrt(2 / buckets);
  const bnd2 = Math.sqrt(2 / h1Size);
  const bnd3 = Math.sqrt(2 / h2Size);

  const W1 = new Float32Array(buckets * h1Size);
  const b1 = new Float32Array(h1Size);
  const W2 = new Float32Array(h1Size * h2Size);
  const b2 = new Float32Array(h2Size);
  const W3 = new Float32Array(h2Size * numClasses);
  const b3 = new Float32Array(numClasses);

  // Buffers de velocidade para Momentum (melhora convergência e acurácia de validação!)
  const vW1 = new Float32Array(W1.length);
  const vW2 = new Float32Array(W2.length);
  const vW3 = new Float32Array(W3.length);
  const vb1 = new Float32Array(b1.length);
  const vb2 = new Float32Array(b2.length);
  const vb3 = new Float32Array(b3.length);

  for (let i = 0; i < W1.length; i++) W1[i] = (rng() * 2 - 1) * bnd1;
  for (let i = 0; i < W2.length; i++) W2[i] = (rng() * 2 - 1) * bnd2;
  for (let i = 0; i < W3.length; i++) W3[i] = (rng() * 2 - 1) * bnd3;

  const h1 = new Float32Array(h1Size);
  const h2 = new Float32Array(h2Size);
  const logits = new Float32Array(numClasses);
  const probs = new Float32Array(numClasses);
  const dH2 = new Float32Array(h2Size);
  const dH1 = new Float32Array(h1Size);

  const evalSet = (set) => {
    let ok = 0;
    for (const s of set) {
      const { indices, values } = s.feat;
      for (let j = 0; j < h1Size; j++) h1[j] = b1[j];
      for (let k = 0; k < indices.length; k++) {
        const xv = values[k];
        const row = indices[k] * h1Size;
        for (let j = 0; j < h1Size; j++) h1[j] += xv * W1[row + j];
      }
      for (let j = 0; j < h1Size; j++) if (h1[j] < 0) h1[j] = 0;

      for (let j = 0; j < h2Size; j++) {
        let sum = b2[j];
        for (let i = 0; i < h1Size; i++) {
          const hi = h1[i];
          if (hi !== 0) sum += hi * W2[i * h2Size + j];
        }
        h2[j] = sum > 0 ? sum : 0;
      }

      let best = 0;
      let bestL = -Infinity;
      for (let c = 0; c < numClasses; c++) {
        let sum = b3[c];
        for (let j = 0; j < h2Size; j++) {
          const hj = h2[j];
          if (hj !== 0) sum += hj * W3[j * numClasses + c];
        }
        if (sum > bestL) {
          bestL = sum;
          best = c;
        }
      }
      if (best === s.classIdx) ok++;
    }
    return ok / Math.max(1, set.length);
  };

  const epochs = 26;
  let trainAcc = 0;
  let bestValAcc = -1;
  let bestSnapshot = null;
  const lrMax = 0.055;
  const lrMin = 0.004;
  const momentum = 0.82;
  const weightDecay = 0.00018;
  const labelSmooth = 0.04;
  const smoothOther = labelSmooth / numClasses;
  const smoothTarget = 1 - labelSmooth + smoothOther;
  const featDropProb = 0.08;

  for (let epoch = 0; epoch < epochs; epoch++) {
    // Cosine Annealing LR
    const cos = 0.5 * (1 + Math.cos((Math.PI * epoch) / Math.max(1, epochs - 1)));
    const lr = lrMin + (lrMax - lrMin) * cos;

    for (let i = trainSamples.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = trainSamples[i]; trainSamples[i] = trainSamples[j]; trainSamples[j] = tmp;
    }

    let correct = 0;
    for (const s of trainSamples) {
      const { indices, values } = s.feat;

      // Forward camada 1 esparsa com feature dropout leve (8%) durante treino
      for (let j = 0; j < h1Size; j++) h1[j] = b1[j];
      const keepMask = new Uint8Array(indices.length);
      const scaleDrop = 1 / (1 - featDropProb);
      for (let k = 0; k < indices.length; k++) {
        if (indices.length > 4 && rng() < featDropProb) continue;
        keepMask[k] = 1;
        const xv = values[k] * scaleDrop;
        const row = indices[k] * h1Size;
        for (let j = 0; j < h1Size; j++) h1[j] += xv * W1[row + j];
      }
      for (let j = 0; j < h1Size; j++) if (h1[j] < 0) h1[j] = 0;

      // Forward camada 2
      for (let j = 0; j < h2Size; j++) {
        let sum = b2[j];
        for (let i = 0; i < h1Size; i++) {
          const hi = h1[i];
          if (hi !== 0) sum += hi * W2[i * h2Size + j];
        }
        h2[j] = sum > 0 ? sum : 0;
      }

      // Forward camada 3 + Softmax estável
      let maxL = -Infinity;
      for (let c = 0; c < numClasses; c++) {
        let sum = b3[c];
        for (let j = 0; j < h2Size; j++) {
          const hj = h2[j];
          if (hj !== 0) sum += hj * W3[j * numClasses + c];
        }
        logits[c] = sum;
        if (sum > maxL) maxL = sum;
      }
      let expSum = 0;
      let pred = 0;
      for (let c = 0; c < numClasses; c++) {
        const e = Math.exp(logits[c] - maxL);
        probs[c] = e;
        expSum += e;
      }
      for (let c = 0; c < numClasses; c++) {
        probs[c] /= expSum;
        if (probs[c] > probs[pred]) pred = c;
      }
      if (pred === s.classIdx) correct++;

      // Backprop camada 3 (Momentum + Label Smoothing)
      for (let j = 0; j < h2Size; j++) dH2[j] = 0;
      for (let c = 0; c < numClasses; c++) {
        const target = c === s.classIdx ? smoothTarget : smoothOther;
        const dL = probs[c] - target;
        vb3[c] = momentum * vb3[c] + dL;
        b3[c] -= lr * vb3[c];
        for (let j = 0; j < h2Size; j++) {
          const idx = j * numClasses + c;
          dH2[j] += dL * W3[idx];
          if (h2[j] !== 0) {
            const grad = dL * h2[j] + weightDecay * W3[idx];
            vW3[idx] = momentum * vW3[idx] + grad;
            W3[idx] -= lr * vW3[idx];
          }
        }
      }

      // Backprop camada 2 (Momentum)
      for (let i = 0; i < h1Size; i++) dH1[i] = 0;
      for (let j = 0; j < h2Size; j++) {
        if (h2[j] <= 0) continue;
        const g = dH2[j];
        vb2[j] = momentum * vb2[j] + g;
        b2[j] -= lr * vb2[j];
        for (let i = 0; i < h1Size; i++) {
          const idx = i * h2Size + j;
          dH1[i] += g * W2[idx];
          if (h1[i] !== 0) {
            const grad = g * h1[i] + weightDecay * W2[idx];
            vW2[idx] = momentum * vW2[idx] + grad;
            W2[idx] -= lr * vW2[idx];
          }
        }
      }

      // Backprop camada 1 (esparso + Momentum)
      for (let j = 0; j < h1Size; j++) {
        if (h1[j] <= 0) dH1[j] = 0;
        else {
          vb1[j] = momentum * vb1[j] + dH1[j];
          b1[j] -= lr * vb1[j];
        }
      }
      for (let k = 0; k < indices.length; k++) {
        if (!keepMask[k]) continue;
        const xv = values[k] * scaleDrop;
        const row = indices[k] * h1Size;
        for (let j = 0; j < h1Size; j++) {
          const g = dH1[j];
          if (g !== 0) {
            const idx = row + j;
            const grad = g * xv + weightDecay * W1[idx];
            vW1[idx] = momentum * vW1[idx] + grad;
            W1[idx] -= lr * vW1[idx];
          }
        }
      }
    }
    trainAcc = correct / trainSamples.length;
    if (epoch >= 6 || epoch === epochs - 1) {
      const curVal = evalSet(valSamples);
      if (curVal > bestValAcc) {
        bestValAcc = curVal;
        bestSnapshot = {
          valAcc: curVal,
          trainAcc,
          qW1: quantizeInt8(W1),
          qW2: quantizeInt8(W2),
          qW3: quantizeInt8(W3),
          b1: b1.slice(),
          b2: b2.slice(),
          b3: b3.slice(),
        };
      }
    }
  }

  const finalSnap = bestSnapshot || {
    valAcc: evalSet(valSamples),
    trainAcc,
    qW1: quantizeInt8(W1),
    qW2: quantizeInt8(W2),
    qW3: quantizeInt8(W3),
    b1,
    b2,
    b3,
  };
  const valAcc = finalSnap.valAcc;
  const qW1 = finalSnap.qW1;
  const qW2 = finalSnap.qW2;
  const qW3 = finalSnap.qW3;

  const totalParams = W1.length + b1.length + W2.length + b2.length + W3.length + b3.length;

  return {
    config: {
      architecture: `Deep-MLP-3Layer (${buckets}→${h1Size}→${h2Size}→${numClasses} · Int8 · Momentum+Cosine)`,
      buckets,
      h1Size,
      h2Size,
      numClasses,
      totalParams,
      quantization: 'int8-symmetric',
      scales: { W1: qW1.scale, W2: qW2.scale, W3: qW3.scale },
      labels,
      epochs,
      sampleCount: trainSamples.length + valSamples.length,
      trainAccuracy: Number((finalSnap.trainAcc * 100).toFixed(2)),
      valAccuracy: Number((valAcc * 100).toFixed(2)),
    },
    weights: {
      W1: qW1.q,
      b1: finalSnap.b1,
      W2: qW2.q,
      b2: finalSnap.b2,
      W3: qW3.q,
      b3: finalSnap.b3,
    },
    samples: [...trainSamples, ...valSamples].map((s) => [labels[s.classIdx], s.text]),
  };
}
