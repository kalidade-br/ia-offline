import type {
  BriefKind,
  GeneratedFiles,
  GenerationPlan,
  OutputMode,
  PendingBrief,
  ThinkingStep,
} from '../types';
import { normalizePt } from './sqliteStore';

interface ThemeTokens {
  id: string;
  name: string;
  isDark: boolean;
  primary: string;
  accent: string;
  bg: string;
  surface: string;
  text: string;
}

const BRIEF_THEMES: Record<string, ThemeTokens> = {
  rose: { id: 'rose', name: 'Rosa Romântico', isDark: false, primary: '#e11d48', accent: '#fb7185', bg: '#fff1f2', surface: '#ffffff', text: '#4c0519' },
  rose_dark: { id: 'rose_dark', name: 'Rosa Escuro Elegante', isDark: true, primary: '#fb7185', accent: '#f472b6', bg: '#1a0a14', surface: '#2b1222', text: '#fff1f2' },
  gold_dark: { id: 'gold', name: 'Dourado Luxo', isDark: true, primary: '#eab308', accent: '#f59e0b', bg: '#111827', surface: '#1f2937', text: '#fefce8' },
  violet: { id: 'violet', name: 'Roxo Sonhador', isDark: false, primary: '#7c3aed', accent: '#c084fc', bg: '#faf5ff', surface: '#ffffff', text: '#2e1065' },
  violet_dark: { id: 'violet_dark', name: 'Noite Violeta', isDark: true, primary: '#a855f7', accent: '#ec4899', bg: '#120b24', surface: '#1f133b', text: '#f5f3ff' },
  pastel: { id: 'pastel', name: 'Pastel Delicado', isDark: false, primary: '#db2777', accent: '#818cf8', bg: '#fdf2f8', surface: '#ffffff', text: '#3b0764' },
  red: { id: 'red', name: 'Paixão Vermelho', isDark: true, primary: '#ef4444', accent: '#fb7185', bg: '#1a090d', surface: '#2c1118', text: '#fef2f2' },
  dark: { id: 'dark', name: 'Escuro Moderno', isDark: true, primary: '#38bdf8', accent: '#6366f1', bg: '#0f172a', surface: '#1e293b', text: '#f1f5f9' },
  light: { id: 'light', name: 'Claro Minimalista', isDark: false, primary: '#2563eb', accent: '#0ea5e9', bg: '#f8fafc', surface: '#ffffff', text: '#0f172a' },
  emerald: { id: 'emerald', name: 'Verde Esmeralda', isDark: false, primary: '#059669', accent: '#10b981', bg: '#f0fdf4', surface: '#ffffff', text: '#064e3b' },
  coffee: { id: 'coffee', name: 'Café Acolhedor', isDark: false, primary: '#6f4e37', accent: '#b08968', bg: '#f5ebe0', surface: '#fffcf7', text: '#3d2b1f' },
  ocean: { id: 'ocean', name: 'Azul Oceano', isDark: false, primary: '#0284c7', accent: '#06b6d4', bg: '#f0f9ff', surface: '#ffffff', text: '#0c4a6e' },
};

function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function capitalize(s: string): string {
  const clean = s.trim();
  if (!clean) return clean;
  return clean
    .split(/\s+/)
    .map((w) => (w.length <= 2 && /^(de|da|do|dos|das|e)$/i.test(w) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1)))
    .join(' ');
}

function pickNonRepeating(options: string[], recentReplies: string[]): string {
  const recentSet = new Set(recentReplies.slice(-6).map((r) => r.slice(0, 80)));
  for (const opt of options) {
    if (!recentSet.has(opt.slice(0, 80))) return opt;
  }
  return options[Math.floor(Math.random() * options.length)];
}

export function detectBriefKind(raw: string, norm: string, nnLabel?: string): BriefKind | null {
  // Não intercepta perguntas conceituais, matemática ou comandos de edição
  if (/^(o\s+que\s+e|qual\s+(o\s+)?significado|quanto\s+e|calcula|analisa:|desfaz)\b/.test(norm)) {
    return null;
  }
  // Usuário explicitamente quer pular perguntas e gerar na hora
  if (/\b(sem\s+perguntas?|ja\s+pronto|gera\s+direto|faz\s+direto|qualquer\s+um)\b/.test(norm)) {
    return null;
  }

  const hasProjectIntent = /\b(site|web\s*site|pagina|page|app|aplicativo|cartao|presente|surpresa|convite|declaracao|homenagem|faz|faca|fazer|cria|crie|criar|monta|monte|montar|gera|gere|gerar|quero\s+um|queria\s+um|preciso\s+de\s+um|bota|coloca)\b/.test(norm);

  // Pessoais — só inicia entrevista se houver intenção de criar algo (não quando apenas conversa sobre a pessoa!)
  if (hasProjectIntent && /\b(namorada|namorado|esposa|marido|meu\s+amor|crush|mozão|mozao|nosso\s+namoro|declaracao\s+de\s+amor|dia\s+dos\s+namorados|pedir\s+em\s+namoro|bodas|casal|romantico|romantica)\b/.test(norm)) {
    return 'romantic';
  }
  if (hasProjectIntent && /\b(casamento|noivado|noivos|padrinhos)\b/.test(norm)) {
    return 'wedding';
  }
  if (hasProjectIntent && /\b(aniversario|niver|parabens\s+para|festa\s+de\s+15|cha\s+de\s+bebe|formatura|convite\s+de\s+festa)\b/.test(norm)) {
    return 'birthday';
  }
  if (hasProjectIntent && /\b(homenagem|melhor\s+amig[ao]|dia\s+das\s+maes|dia\s+dos\s+pais|minha\s+mae|meu\s+pai|minha\s+vo|meu\s+vo|presente\s+digital|surpresa)\b/.test(norm)) {
    return 'tribute';
  }

  // Projetos abertos / personalizados sem detalhes suficientes
  if (/\b(portfolio|curriculo|cv|freelancer)\b/.test(norm) && norm.split(/\s+/).length <= 6) {
    return 'portfolio';
  }
  if (/\b(meu\s+negocio|minha\s+empresa|minha\s+loja|minha\s+marca|meu\s+projeto|meu\s+trabalho|sob\s+medida|do\s+meu\s+jeito|personalizado|personalizada|me\s+ajuda\s+a\s+criar|nao\s+sei\s+como\s+comecar|para\s+cliente)\b/.test(norm)) {
    return 'business';
  }
  // Nunca assume "romântico/namorada" por chute da rede neural! Só ativa com palavras explícitas acima.
  if (nnLabel === 'BRIEF_BUSINESS_SITE' && /\b(negocio|empresa|loja|marca|trabalho|cliente|startup|freelancer)\b/.test(norm)) {
    return 'business';
  }
  // Pedido genérico sem tema ("quero um site", "faz um site aí", "preciso de uma página") -> pergunta neutra, ZERO suposição!
  if (/^(?:(?:oi|ola|ei|entao|eu|por\s+favor|pfv)\s+)*(?:quero|queria|preciso\s+de|faz|faca|fazer|cria|crie|criar|gera|gere|gerar|monta|monte|montar|me\s+faz|me\s+cria|pode\s+(?:fazer|criar|gerar|montar))?\s*(?:ai|ae|pra\s+mim|para\s+mim)?\s*(?:um|uma|o|a)?\s*(?:site|web\s*site|pagina|landing\s*page|app|aplicativo|sistema)(?:\s+(?:ai|ae|aqui|pra\s+mim|para\s+mim|novo|nova|simples|basico|basica|bonito|bonita|legal|top|por\s+favor))?[.!?]*$/.test(norm)) {
    return 'custom_site';
  }
  return null;
}

export function createInitialBrief(kind: BriefKind, originalPrompt: string): PendingBrief {
  const brief: PendingBrief = {
    kind,
    originalPrompt,
    sections: [],
    extraNotes: [],
    askedSlots: [],
    rounds: 0,
  };
  return extractSlotsIntoBrief(brief, originalPrompt, normalizePt(originalPrompt));
}

export function isBuildConfirmation(norm: string): boolean {
  const clean = norm.replace(/[.!?,]+$/g, '').trim();
  return /^(?:pode\s+(?:criar|gerar|fazer|montar|mandar)|gera\s+(?:agora|logo|ai|ae)|cria\s+(?:agora|logo|ai|ae)|manda\s+ver|vai\s+em\s+frente|ta\s+bom\s+assim|esta\s+bom\s+assim|perfeito\s+pode|surpreend[ae]|faz\s+do\s+seu\s+jeito|confirmo|fechou|pronto\s+pode|pode\s+ir|sim\s+pode\s+(?:criar|fazer|gerar)|cria\s+com\s+isso|deixa\s+eu\s+ver|ok\s+cria|bora\s+criar)$/.test(
    clean
  ) || /\b(pode\s+criar\s+agora|gera\s+do\s+seu\s+jeito|cria\s+do\s+jeito\s+que\s+voce|surpreende\s+ai|sem\s+mais\s+perguntas)\b/.test(clean);
}

export function isBriefCancel(norm: string): boolean {
  return /\b(cancela|cancelar|esquece|deixa\s+pra\s+la|nao\s+quero\s+mais|para\s+com\s+isso|desisto)\b/.test(norm);
}

const SECTION_KEYWORDS: { key: string; rx: RegExp }[] = [
  { key: 'carta', rx: /\b(carta|cartinha|declaracao|texto\s+romantico|mensagem\s+longa|poema)\b/ },
  { key: 'contador', rx: /\b(contador|dias\s+juntos|tempo\s+juntos|contagem\s+regressiva|cronometro\s+de\s+dias)\b/ },
  { key: 'linha_tempo', rx: /\b(linha\s+do\s+tempo|timeline|nossa\s+historia|momentos|datas|retrospectiva)\b/ },
  { key: 'motivos', rx: /\b(motivos|razoes|coisas\s+que\s+(?:eu\s+)?(?:amo|gosto)|qualidades|elogios)\b/ },
  { key: 'fotos', rx: /\b(foto|fotos|galeria|album|imagens?|recordacoes|memorias)\b/ },
  { key: 'quiz', rx: /\b(quiz|perguntas?\s+sobre|jogo\s+do\s+casal|desafio|teste)\b/ },
  { key: 'playlist', rx: /\b(playlist|musica|musicas|trilha|som|cancao|spotify)\b/ },
  { key: 'vale', rx: /\b(vale|cupom|voucher|presente|desejos|surpresas?|promessas?)\b/ },
  { key: 'coracoes', rx: /\b(coracao|coracoes|estrelas|brilho|particulas|confete|efeito)\b/ },
  { key: 'rsvp', rx: /\b(rsvp|confirmar\s+presenca|confirmacao|convidados|presenca)\b/ },
  { key: 'mapa', rx: /\b(mapa|endereco|local|localizacao|onde\s+vai\s+ser)\b/ },
  { key: 'catalogo', rx: /\b(catalogo|produtos?|servicos?|cardapio|loja|itens|projetos?)\b/ },
  { key: 'precos', rx: /\b(preco|precos|planos?|valores?|orcamento)\b/ },
  { key: 'depoimentos', rx: /\b(depoimento|depoimentos|avaliacoes|feedback|clientes?\s+dizem)\b/ },
  { key: 'faq', rx: /\b(faq|duvidas?|perguntas\s+frequentes)\b/ },
  { key: 'contato', rx: /\b(contato|whatsapp|zap|instagram|formulario|email|telefone)\b/ },
  { key: 'sobre', rx: /\b(sobre|quem\s+sou|quem\s+somos|bio|historia)\b/ },
  { key: 'habilidades', rx: /\b(habilidades?|skills?|competencias?|tecnologias?|experiencia)\b/ },
  { key: 'tudo', rx: /\b(tudo|completo|completa|tudo\s+isso|todos)\b/ },
];

const NOT_A_NAME = new Set([
  'namorada', 'namorado', 'esposa', 'marido', 'amor', 'mae', 'pai', 'amigo', 'amiga',
  'site', 'pagina', 'carta', 'fotos', 'foto', 'galeria', 'quiz', 'playlist', 'musica',
  'rosa', 'azul', 'verde', 'roxo', 'roxa', 'preto', 'escuro', 'claro', 'dourado',
  'pastel', 'vermelho', 'vermelha', 'elegante', 'delicado', 'simples', 'basico',
  'bonito', 'fofo', 'lindo', 'minimalista', 'retro', 'moderno', 'tudo', 'nada',
  'sim', 'nao', 'quero', 'queria', 'coloca', 'colocar', 'pode', 'criar', 'gerar',
  'fazer', 'anos', 'meses', 'dias', 'data', 'hoje', 'ontem', 'amanha', 'juntos',
  'gente', 'nosso', 'nossa', 'meu', 'minha', 'seu', 'sua', 'pra', 'para', 'com', 'sem',
]);

function detectThemeChoice(norm: string): string | undefined {
  const wantsDark = /\b(escuro|escura|dark|noturno|noite|preto|preta|elegante)\b/.test(norm);
  if (/\b(rosa|pink|rosinha|romantica|delicado|delicada)\b/.test(norm)) return wantsDark ? 'rose_dark' : 'rose';
  if (/\b(dourado|ouro|gold|luxo)\b/.test(norm)) return 'gold_dark';
  if (/\b(roxo|roxa|violeta|lilas)\b/.test(norm)) return wantsDark ? 'violet_dark' : 'violet';
  if (/\b(pastel|suave|fofo|fofa)\b/.test(norm)) return 'pastel';
  if (/\b(vermelho|vermelha|paixao|bordo|vinho)\b/.test(norm)) return 'red';
  if (/\b(verde|esmeralda|natureza)\b/.test(norm)) return 'emerald';
  if (/\b(cafe|marrom|bege|aconchegante|quente)\b/.test(norm)) return 'coffee';
  if (/\b(azul|oceano|celeste)\b/.test(norm)) return 'ocean';
  if (wantsDark) return 'dark';
  if (/\b(claro|clara|branco|minimalista|limpo|clean|simples)\b/.test(norm)) return 'light';
  return undefined;
}

export function extractSlotsIntoBrief(
  brief: PendingBrief,
  rawText: string,
  norm: string
): PendingBrief {
  const next: PendingBrief = {
    ...brief,
    sections: [...brief.sections],
    extraNotes: [...brief.extraNotes],
    askedSlots: [...brief.askedSlots],
  };

  // 1. Nome do destinatário ("nome dela é Júlia", "chama Ana", "para a Maria", ou resposta curta só com nome)
  const recipientPatterns = [
    /(?:nome\s+(?:dela|dele|del[ea]|do\s+meu\s+\w+|da\s+minha\s+\w+|da\s+empresa|do\s+negocio|da\s+loja|do\s+site|do\s+projeto)|(?:se\s+)?chama(?:-se)?|para\s+(?:a|o)\s+|pra\s+(?:a|o)\s+)\s*(?:[eé]\s+)?([A-ZÀ-Úa-zà-ú][A-Za-zÀ-Úà-ú]+(?:\s+[A-ZÀ-Úa-zà-ú][A-Za-zÀ-Úà-ú]+){0,2})/i,
  ];
  for (const rx of recipientPatterns) {
    const m = rawText.match(rx);
    if (m && m[1]) {
      const candidate = m[1].trim();
      const firstWord = normalizePt(candidate.split(/\s+/)[0]);
      if (candidate.length >= 2 && !NOT_A_NAME.has(firstWord)) {
        next.recipientName = capitalize(candidate);
        break;
      }
    }
  }
  // Se perguntamos o nome na última rodada e o usuário respondeu direto (ex.: "Júlia" ou "Ana, 2 anos, rosa")
  if (!next.recipientName && brief.askedSlots.includes('recipientName')) {
    const firstSegment = rawText.split(/[,;\n]|(?:\be\s+o\s+meu\b)|(?:\beu\s+sou\b)|(?:\bassina\b)/i)[0].trim();
    const words = firstSegment.split(/\s+/).filter(Boolean);
    if (words.length >= 1 && words.length <= 3 && !/\d/.test(firstSegment)) {
      const w0 = normalizePt(words[0]);
      if (w0.length >= 2 && !NOT_A_NAME.has(w0) && !/^(faz|cria|quero|coloca|bota|adiciona|tema|cor|nao|sem)$/.test(w0)) {
        next.recipientName = capitalize(firstSegment);
      }
    }
  }

  // 2. Nome do remetente ("meu nome é Lucas", "eu sou o Pedro", "assina como João", ", de Lucas")
  const senderMatch =
    rawText.match(/(?:meu\s+nome\s+[eé]|eu\s+sou(?:\s+[oa])?|assina(?:\s+como)?|de\s+parte\s+d[eo]|feito\s+por)\s+([A-ZÀ-Úa-zà-ú][A-Za-zÀ-Úà-ú]+(?:\s+[A-ZÀ-Úa-zà-ú][A-Za-zÀ-Úà-ú]+)?)/i) ||
    rawText.match(/,\s*de\s+([A-ZÀ-Ú][a-zà-ú]+(?:\s+[A-ZÀ-Ú][a-zà-ú]+)?)(?=\s*(?:,|$|\d))/);
  if (senderMatch && senderMatch[1]) {
    const firstWord = normalizePt(senderMatch[1].split(/\s+/)[0]);
    if (!NOT_A_NAME.has(firstWord)) {
      next.senderName = capitalize(senderMatch[1]);
    }
  }

  // 3. Data especial (dd/mm/aaaa, dd/mm/aa ou "12 de junho de 2023")
  const numericDate = rawText.match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})\b/);
  if (numericDate) {
    const d = numericDate[1].padStart(2, '0');
    const m = numericDate[2].padStart(2, '0');
    const y = numericDate[3].length === 2 ? `20${numericDate[3]}` : numericDate[3];
    next.specialDate = `${d}/${m}/${y}`;
  } else {
    const textDate = rawText.match(/\b(\d{1,2})\s+de\s+(janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)(?:\s+de\s+(\d{4}))?\b/i);
    if (textDate) {
      next.specialDate = textDate[0];
    }
  }

  // 4. Duração ("2 anos", "1 ano e 3 meses", "8 meses", "500 dias")
  const durMatch = rawText.match(/\b(\d+\s+(?:anos?|mes(?:es)?|semanas?|dias?)(?:\s+e\s+\d+\s+(?:mes(?:es)?|dias?|semanas?))?)\b/i);
  if (durMatch) {
    next.durationLabel = durMatch[1];
  }

  // 5. Seções desejadas
  for (const sk of SECTION_KEYWORDS) {
    if (sk.rx.test(norm)) {
      if (sk.key === 'tudo') {
        const defaultFull =
          brief.kind === 'romantic'
            ? ['carta', 'contador', 'linha_tempo', 'motivos', 'fotos', 'quiz', 'playlist', 'coracoes']
            : brief.kind === 'birthday'
            ? ['carta', 'contador', 'fotos', 'linha_tempo', 'rsvp', 'coracoes']
            : brief.kind === 'wedding'
            ? ['contador', 'linha_tempo', 'fotos', 'rsvp', 'mapa', 'vale']
            : brief.kind === 'business'
            ? ['sobre', 'catalogo', 'precos', 'depoimentos', 'faq', 'contato']
            : brief.kind === 'portfolio'
            ? ['sobre', 'catalogo', 'habilidades', 'depoimentos', 'contato']
            : ['sobre', 'carta', 'fotos', 'motivos', 'coracoes'];
        for (const k of defaultFull) {
          if (!next.sections.includes(k)) next.sections.push(k);
        }
      } else if (!next.sections.includes(sk.key)) {
        next.sections.push(sk.key);
      }
    }
  }

  // 6. Estilo / tema
  const theme = detectThemeChoice(norm);
  if (theme) next.stylePref = theme;

  // 7. Mensagem / citação personalizada
  const quoteMatch = rawText.match(/["“](.+?)["”]/);
  const msgMatch = rawText.match(/(?:mensagem|carta|frase|texto|escreve|dizendo)\s*[:\-]\s*(.+)$/i);
  if (msgMatch && msgMatch[1].trim().length >= 5) {
    next.customMessage = msgMatch[1].trim();
  } else if (quoteMatch && quoteMatch[1].trim().length >= 5) {
    next.customMessage = quoteMatch[1].trim();
  }

  // 8. Tipo de negócio / projeto quando kind é business ou custom_site
  if (brief.kind === 'business' || brief.kind === 'custom_site' || brief.kind === 'portfolio') {
    const bizMatch = rawText.match(/(?:vender|loja\s+de|site\s+(?:de|para|sobre)|sobre|focado\s+em|area\s+de|profissao\s*[:\-]?)\s+([a-zA-ZÀ-Úà-ú0-9\s]{3,40})/i);
    if (bizMatch && !next.businessType) {
      const clean = bizMatch[1].split(/[.,;\n]/)[0].trim();
      if (clean.length >= 3 && !/^(meu|minha|namorada|namorado|negocio|empresa|projeto)$/.test(normalizePt(clean))) {
        next.businessType = clean;
      }
    }
  }

  // 9. Objetivo / público
  const goalMatch = rawText.match(/(?:objetivo|meta|para\s+que)\s*[:\-]?\s*([^.;\n]{4,80})/i);
  if (goalMatch) next.goal = goalMatch[1].trim();

  // 10. Guarda notas livres relevantes que o usuário escreveu (sem perder nenhuma palavra!)
  if (rawText.length >= 10 && !isBuildConfirmation(norm) && rawText !== brief.originalPrompt) {
    if (!next.extraNotes.includes(rawText.trim())) {
      next.extraNotes.push(rawText.trim());
    }
  }

  return next;
}

export function shouldBuildNowFromBrief(brief: PendingBrief): boolean {
  if (brief.rounds >= 3) return true;
  if (brief.kind === 'romantic' || brief.kind === 'tribute' || brief.kind === 'birthday' || brief.kind === 'wedding') {
    // Pronto automaticamente quando já sabemos nome + seções + estilo (ou nome + seções + data)
    return Boolean(brief.recipientName && brief.sections.length >= 1 && (brief.stylePref || brief.specialDate || brief.durationLabel || brief.rounds >= 2));
  }
  if (brief.kind === 'business' || brief.kind === 'portfolio' || brief.kind === 'custom_site') {
    return Boolean((brief.recipientName || brief.businessType) && brief.sections.length >= 1 && (brief.stylePref || brief.rounds >= 2));
  }
  return false;
}

export function buildBriefQuestion(
  brief: PendingBrief,
  recentReplies: string[]
): { reply: string; quickReplies: string[]; updatedBrief: PendingBrief } {
  const next: PendingBrief = { ...brief, rounds: brief.rounds + 1, askedSlots: [...brief.askedSlots] };
  const questions: string[] = [];
  const quickReplies: string[] = [];
  const newAsked: string[] = [];

  if (brief.kind === 'romantic') {
    const knownParts: string[] = [];
    if (brief.recipientName) knownParts.push(`para **${brief.recipientName}**`);
    if (brief.specialDate) knownParts.push(`data **${brief.specialDate}**`);
    if (brief.durationLabel) knownParts.push(`tempo **${brief.durationLabel}**`);
    if (brief.sections.length) knownParts.push(`seções: **${brief.sections.map(sectionHumanLabel).join(', ')}**`);
    if (brief.stylePref) knownParts.push(`estilo **${BRIEF_THEMES[brief.stylePref]?.name || brief.stylePref}**`);

    if (!brief.recipientName) {
      questions.push('**Qual é o nome da pessoa** (e o seu, se quiser assinar)?');
      newAsked.push('recipientName');
    }
    if (!brief.specialDate && !brief.durationLabel) {
      questions.push('**Qual a data especial** (início do namoro, aniversário) ou há quanto tempo vocês estão juntos?');
      newAsked.push('specialDate');
    }
    if (brief.sections.length === 0) {
      questions.push('**O que você quer colocar no site?** (ex.: carta de amor, contador de dias, linha do tempo, galeria de fotos, motivos que eu te amo, quiz do casal, playlist, vale-presente, corações voando)');
      newAsked.push('sections');
      quickReplies.push('Quero tudo: carta, contador, linha do tempo, motivos, fotos e quiz');
      quickReplies.push('Carta de amor, motivos que amo e corações voando');
    }
    if (!brief.stylePref) {
      questions.push('**Qual cor ou clima combina mais?** (ex.: rosa delicado, rosa escuro elegante, dourado luxo, roxo sonhador, vermelho paixão, pastel)');
      newAsked.push('stylePref');
      quickReplies.push('Rosa escuro elegante');
      quickReplies.push('Rosa romântico claro');
      quickReplies.push('Dourado luxo');
    }
    if (!brief.customMessage && brief.rounds >= 1) {
      questions.push('Quer escrever uma **frase ou mensagem especial** para aparecer logo na abertura?');
      newAsked.push('customMessage');
    }

    const openers = knownParts.length
      ? [
          `Perfeito! Já anotei ${knownParts.join(', ')}. Só falta isso pra eu montar bem do seu jeito:`,
          `Boa! Já salvei ${knownParts.join(', ')}. Pra ficar ainda mais pessoal, me diz:`,
        ]
      : [
          'Que ideia especial! Não vou te entregar nada genérico — me conta alguns detalhes pra eu criar um site único:',
          'Adorei a ideia! Antes de escrever o código, quero deixar tudo com a cara de vocês:',
        ];

    const header = pickNonRepeating(openers, recentReplies);
    const body = questions.map((q, i) => `${i + 1}. ${q}`).join('\n');
    const footer = knownParts.length
      ? '\n\nPode responder tudo em uma frase ou clicar em **"Pode criar agora"** quando quiser ver pronto!'
      : '\n\nPode responder tudo junto (ex.: `Júlia, de Lucas, 12/06/2023, carta e linha do tempo, rosa escuro`) ou ir mandando aos poucos!';

    quickReplies.push('Pode criar agora');
    next.askedSlots = Array.from(new Set([...next.askedSlots, ...newAsked]));
    return { reply: `${header}\n\n${body}${footer}`, quickReplies, updatedBrief: next };
  }

  if (brief.kind === 'birthday' || brief.kind === 'wedding' || brief.kind === 'tribute') {
    const labelMap: Record<BriefKind, string> = {
      birthday: 'aniversário',
      wedding: 'casamento',
      tribute: 'homenagem',
      romantic: 'romântico',
      business: 'negócio',
      portfolio: 'portfólio',
      custom_site: 'site',
    };
    const kindLabel = labelMap[brief.kind];
    if (!brief.recipientName) {
      questions.push(`**Para quem** (ou quais nomes) é esse site de ${kindLabel}?`);
      newAsked.push('recipientName');
    }
    if (!brief.specialDate && !brief.durationLabel) {
      questions.push('**Qual é a data** do evento/comemoração (e local/horário se for convite)?');
      newAsked.push('specialDate');
    }
    if (brief.sections.length === 0) {
      questions.push(
        brief.kind === 'wedding'
          ? '**O que você quer incluir?** (contagem regressiva, história do casal, galeria de fotos, confirmação RSVP, mapa, lista de presentes)'
          : '**O que vai ter no site?** (mensagem/carta, contagem regressiva, fotos, linha do tempo, confirmação de presença, corações/confete)'
      );
      newAsked.push('sections');
      quickReplies.push(
        brief.kind === 'wedding'
          ? 'Quero contador, história, fotos, RSVP e lista de presentes'
          : 'Quero carta, contador, galeria de fotos e confete'
      );
    }
    if (!brief.stylePref) {
      questions.push('**Qual paleta ou estilo prefere?** (ex.: dourado luxo, pastel delicado, escuro moderno, azul oceano, verde esmeralda)');
      newAsked.push('stylePref');
      quickReplies.push('Dourado luxo', 'Pastel delicado');
    }
    quickReplies.push('Pode criar agora');
    next.askedSlots = Array.from(new Set([...next.askedSlots, ...newAsked]));
    const intro = brief.recipientName
      ? `Show! Já marquei **${brief.recipientName}** no site de ${kindLabel}. Só mais esses detalhes:`
      : `Ótima ideia! Antes de gerar seu site de ${kindLabel} sob medida, me conta:`;
    return {
      reply: `${intro}\n\n${questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}\n\nQuando quiser que eu gere na hora, é só dizer **"pode criar agora"**.`,
      quickReplies,
      updatedBrief: next,
    };
  }

  // business | portfolio | custom_site
  const intro =
    brief.kind === 'portfolio'
      ? 'Legal! Vou montar um portfólio com a sua identidade. Me diz:'
      : brief.kind === 'custom_site'
      ? 'Certo! Não vou adivinhar nem inventar nada antes de você me contar. Me diz só:'
      : 'Perfeito! Vamos montar esse site do jeito certo para o seu projeto. Me responde:';

  if (brief.kind === 'custom_site' && !brief.businessType && !brief.recipientName) {
    questions.push('**Qual é o assunto ou objetivo** do site? (ex.: loja, portfólio, escola, projeto pessoal, cardápio, evento, página de texto simples)');
    newAsked.push('businessType');
  } else if (!brief.recipientName) {
    questions.push(brief.kind === 'portfolio' ? '**Qual é o seu nome** e sua área/profissão?' : '**Qual é o nome** da marca, projeto ou título da página?');
    newAsked.push('recipientName');
  }
  if (!brief.businessType && brief.kind !== 'portfolio' && brief.kind !== 'custom_site') {
    questions.push('**O que esse site faz ou oferece?** (ex.: venda de produtos, estúdio de design, blog, catálogo, página simples)');
    newAsked.push('businessType');
  }
  if (brief.sections.length === 0) {
    questions.push('**O que você quer colocar dentro?** (ex.: texto simples, catálogo, preços, formulário de contato, galeria, FAQ)');
    newAsked.push('sections');
    quickReplies.push('Página simples só texto');
    quickReplies.push('Sobre, catálogo e contato');
  }
  if (!brief.stylePref) {
    questions.push('**Qual estilo visual prefere?** (ex.: HTML puro sem estilo, claro minimalista, escuro moderno, colorido)');
    newAsked.push('stylePref');
    quickReplies.push('Escuro moderno', 'Claro minimalista');
  }
  quickReplies.push('Pode criar agora');
  next.askedSlots = Array.from(new Set([...next.askedSlots, ...newAsked]));
  return {
    reply: `${intro}\n\n${questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}\n\nPode responder tudo junto ou ir mandando aos poucos!`,
    quickReplies,
    updatedBrief: next,
  };
}

function sectionHumanLabel(key: string): string {
  const map: Record<string, string> = {
    carta: 'Carta especial',
    contador: 'Contador de tempo',
    linha_tempo: 'Linha do tempo',
    motivos: 'Motivos especiais',
    fotos: 'Galeria de fotos',
    quiz: 'Quiz interativo',
    playlist: 'Playlist & música',
    vale: 'Vale-presente',
    coracoes: 'Corações/partículas',
    rsvp: 'Confirmação RSVP',
    mapa: 'Local/Endereço',
    catalogo: 'Catálogo/Projetos',
    precos: 'Planos/Preços',
    depoimentos: 'Depoimentos',
    faq: 'FAQ',
    contato: 'Contato/WhatsApp',
    sobre: 'Sobre',
    habilidades: 'Habilidades',
  };
  return map[key] || key;
}

function parseDateToIso(input?: string): string {
  if (!input) return '2024-06-12T00:00:00';
  const m = input.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}T00:00:00`;
  const months: Record<string, string> = {
    janeiro: '01', fevereiro: '02', marco: '03', 'março': '03', abril: '04',
    maio: '05', junho: '06', julho: '07', agosto: '08', setembro: '09',
    outubro: '10', novembro: '11', dezembro: '12',
  };
  const tm = input.toLowerCase().match(/(\d{1,2})\s+de\s+([a-zç]+)(?:\s+de\s+(\d{4}))?/);
  if (tm && months[tm[2]]) {
    const yr = tm[3] || String(new Date().getFullYear());
    return `${yr}-${months[tm[2]]}-${tm[1].padStart(2, '0')}T00:00:00`;
  }
  return '2024-06-12T00:00:00';
}

export function synthesizeFromBrief(
  brief: PendingBrief,
  mode: OutputMode
): { plan: GenerationPlan; files: GeneratedFiles; reply: string } {
  const t0 = performance.now();
  const isPersonal = ['romantic', 'birthday', 'wedding', 'tribute'].includes(brief.kind);
  const defaultThemeKey =
    brief.kind === 'romantic' ? 'rose_dark' : brief.kind === 'wedding' ? 'gold_dark' : brief.kind === 'birthday' ? 'pastel' : brief.kind === 'tribute' ? 'rose' : brief.kind === 'portfolio' ? 'dark' : 'light';
  const theme = BRIEF_THEMES[brief.stylePref || defaultThemeKey] || BRIEF_THEMES.rose_dark;

  const recipient = brief.recipientName || (brief.kind === 'romantic' ? 'Meu Amor' : brief.kind === 'birthday' ? 'Pessoa Especial' : brief.kind === 'wedding' ? 'Nosso Casamento' : brief.businessType || 'Meu Projeto');
  const sender = brief.senderName || '';
  const sections = brief.sections.length
    ? brief.sections
    : isPersonal
    ? ['carta', 'contador', 'motivos', 'linha_tempo', 'fotos', 'coracoes']
    : ['sobre', 'catalogo', 'precos', 'faq', 'contato'];

  const title =
    brief.customTitle ||
    (brief.kind === 'romantic'
      ? `Para ${recipient}`
      : brief.kind === 'birthday'
      ? `Parabéns, ${recipient}!`
      : brief.kind === 'wedding'
      ? `Casamento de ${recipient}`
      : brief.kind === 'tribute'
      ? `Homenagem para ${recipient}`
      : capitalize(brief.recipientName || brief.businessType || 'Meu Site'));

  const subtitle =
    brief.customMessage ||
    (brief.kind === 'romantic'
      ? `Cada segundo ao seu lado, ${recipient}, transforma o comum em inesquecível.${sender ? ` Com amor, ${sender}.` : ''}`
      : brief.kind === 'birthday'
      ? `Celebrando a sua vida e todas as alegrias que você traz, ${recipient}!`
      : brief.kind === 'wedding'
      ? `Estamos muito felizes em celebrar esse dia especial com você.`
      : brief.kind === 'tribute'
      ? `Uma pequena página feita com carinho para guardar tudo o que torna você especial.`
      : brief.businessType
      ? `Feito sob medida para ${brief.businessType} — edite qualquer texto, item ou cor direto pelo chat.`
      : `Página personalizada criada a partir das suas escolhas. Peça qualquer mudança no chat!`);

  const dateIso = parseDateToIso(brief.specialDate);
  const borderCol = theme.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)';
  const subtleBg = theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)';
  const hasHearts = sections.includes('coracoes') || isPersonal;
  const storageKey = `forja_brief_${brief.kind}_${normalizePt(recipient).replace(/[^a-z0-9]/g, '') || 'site'}`;

  const sectionsHtml: string[] = [];

  if (sections.includes('contador')) {
    const label = brief.kind === 'wedding' ? 'Contagem para o grande dia' : brief.durationLabel ? `Juntos há ${brief.durationLabel} e contando…` : 'Cada instante contando';
    sectionsHtml.push(`
    <section class="panel" id="sec-contador" data-section="contador">
      <div class="panel-head">
        <h2>${escapeHtml(label)}</h2>
        <span class="tag" id="dateBadge">${escapeHtml(brief.specialDate || 'Edite a data')}</span>
      </div>
      <div class="counter-grid">
        <div class="counter-box"><strong id="cntDays">0</strong><span>Dias</span></div>
        <div class="counter-box"><strong id="cntHours">0</strong><span>Horas</span></div>
        <div class="counter-box"><strong id="cntMins">0</strong><span>Minutos</span></div>
        <div class="counter-box"><strong id="cntSecs">0</strong><span>Segundos</span></div>
      </div>
      <div class="inline-form">
        <input id="datePicker" type="date" aria-label="Alterar data especial" />
        <button id="saveDateBtn" class="btn btn-ghost" type="button">Atualizar data</button>
      </div>
    </section>`);
  }

  if (sections.includes('carta')) {
    const letterText =
      brief.customMessage ||
      (brief.kind === 'romantic'
        ? `${recipient},\n\nFiz esse cantinho só seu porque palavras rápidas não dão conta de dizer o quanto você é importante pra mim. Obrigado por cada risada, cada conversa e por deixar meus dias mais leves.\n\nQue a gente continue construindo memórias lindas juntos.${sender ? `\n\nCom todo meu carinho,\n${sender}` : ''}`
        : `Querida(o) ${recipient},\n\nEsta página foi criada especialmente para celebrar você e guardar nossas melhores lembranças.${sender ? `\n\nCom carinho,\n${sender}` : ''}`);
    sectionsHtml.push(`
    <section class="panel" id="sec-carta" data-section="carta">
      <div class="panel-head">
        <h2>Carta para ${escapeHtml(recipient)}</h2>
        <button id="toggleLetterBtn" class="btn btn-primary" type="button">Abrir envelope</button>
      </div>
      <div id="letterBody" class="letter-card hidden">
        <p id="letterText" contenteditable="true" spellcheck="true">${escapeHtml(letterText).replace(/\n/g, '<br>')}</p>
        <small class="muted">Dica: clique no texto acima para editar e salvar automaticamente no navegador.</small>
      </div>
    </section>`);
  }

  if (sections.includes('motivos')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-motivos" data-section="motivos">
      <div class="panel-head">
        <h2>${brief.kind === 'romantic' ? `Motivos que eu amo você, ${escapeHtml(recipient)}` : `O que torna ${escapeHtml(recipient)} especial`}</h2>
      </div>
      <div id="reasonsGrid" class="cards-grid"></div>
      <form id="reasonForm" class="inline-form">
        <input id="reasonInput" type="text" placeholder="Escreva um novo motivo..." required />
        <button type="submit" class="btn btn-primary">Adicionar</button>
      </form>
    </section>`);
  }

  if (sections.includes('linha_tempo')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-timeline" data-section="linha_tempo">
      <div class="panel-head"><h2>Nossa linha do tempo</h2></div>
      <div id="timelineList" class="timeline"></div>
      <form id="timelineForm" class="inline-form">
        <input id="tlDate" type="text" placeholder="Data (ex.: Jun/2024)" required style="max-width:160px" />
        <input id="tlText" type="text" placeholder="O que aconteceu nesse dia?" required />
        <button type="submit" class="btn btn-primary">Guardar memória</button>
      </form>
    </section>`);
  }

  if (sections.includes('fotos')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-fotos" data-section="fotos">
      <div class="panel-head">
        <h2>Galeria de momentos</h2>
        <label class="btn btn-primary file-btn">
          + Adicionar foto
          <input id="photoUpload" type="file" accept="image/*" multiple hidden />
        </label>
      </div>
      <p class="muted" style="margin-bottom:12px">Suas fotos ficam salvas apenas neste dispositivo (offline, sem enviar pra nenhum servidor).</p>
      <div id="photoGrid" class="photo-grid"></div>
    </section>`);
  }

  if (sections.includes('quiz')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-quiz" data-section="quiz">
      <div class="panel-head">
        <h2>Quiz sobre ${escapeHtml(recipient)}</h2>
        <span class="tag" id="quizScore">0 / 3</span>
      </div>
      <div id="quizBox"></div>
    </section>`);
  }

  if (sections.includes('playlist')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-playlist" data-section="playlist">
      <div class="panel-head">
        <h2>Nossa playlist</h2>
        <button id="musicBoxBtn" class="btn btn-ghost" type="button">Tocar melodia</button>
      </div>
      <ul id="songList" class="list-clean"></ul>
      <form id="songForm" class="inline-form">
        <input id="songInput" type="text" placeholder="Nome da música ou artista..." required />
        <button type="submit" class="btn btn-primary">Adicionar</button>
      </form>
    </section>`);
  }

  if (sections.includes('vale')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-vale" data-section="vale">
      <div class="panel-head"><h2>Vales &amp; promessas</h2></div>
      <div id="voucherGrid" class="cards-grid"></div>
    </section>`);
  }

  if (sections.includes('sobre')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-sobre" data-section="sobre">
      <div class="panel-head"><h2>Sobre ${escapeHtml(title)}</h2></div>
      <p style="line-height:1.75">${escapeHtml(subtitle)}</p>
      ${brief.goal ? `<p class="muted" style="margin-top:10px">Foco principal: ${escapeHtml(brief.goal)}</p>` : ''}
    </section>`);
  }

  if (sections.includes('catalogo') || sections.includes('habilidades')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-catalogo" data-section="catalogo">
      <div class="panel-head">
        <h2>${brief.kind === 'portfolio' ? 'Projetos &amp; habilidades' : 'Destaques'}</h2>
        <input id="itemSearch" type="search" placeholder="Filtrar..." style="max-width:200px" />
      </div>
      <div id="catalogGrid" class="cards-grid"></div>
      <form id="catalogForm" class="inline-form">
        <input id="catTitle" type="text" placeholder="Título do item ou projeto..." required />
        <input id="catDesc" type="text" placeholder="Descrição curta..." />
        <button type="submit" class="btn btn-primary">Adicionar</button>
      </form>
    </section>`);
  }

  if (sections.includes('precos')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-precos" data-section="precos">
      <div class="panel-head"><h2>Planos &amp; opções</h2></div>
      <div class="cards-grid">
        <div class="mini-card"><h3>Essencial</h3><p class="price">R$ 49</p><p class="muted">Ideal para começar com o básico.</p></div>
        <div class="mini-card featured"><h3>Completo</h3><p class="price">R$ 99</p><p class="muted">O mais escolhido com suporte direto.</p></div>
        <div class="mini-card"><h3>Sob Medida</h3><p class="price">Consulte</p><p class="muted">Personalizado para a sua necessidade.</p></div>
      </div>
    </section>`);
  }

  if (sections.includes('depoimentos')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-depoimentos" data-section="depoimentos">
      <div class="panel-head"><h2>O que dizem</h2></div>
      <div class="cards-grid">
        <div class="mini-card"><p>"Atendimento super atencioso e resultado acima do esperado."</p><small class="muted">— Cliente verificado</small></div>
        <div class="mini-card"><p>"Rápido, organizado e feito exatamente como eu pedi."</p><small class="muted">— Cliente satisfeito</small></div>
      </div>
    </section>`);
  }

  if (sections.includes('faq')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-faq" data-section="faq">
      <div class="panel-head"><h2>Perguntas frequentes</h2></div>
      <details class="faq-item"><summary>Como faço para alterar os textos?</summary><p>Basta pedir no chat (ex.: "troca o título para..." ou "adiciona o item...") que o código atualiza na hora.</p></details>
      <details class="faq-item"><summary>Precisa de internet?</summary><p>Não! Esta página funciona 100% offline direto no navegador.</p></details>
    </section>`);
  }

  if (sections.includes('rsvp') || sections.includes('contato')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-contato" data-section="contato">
      <div class="panel-head"><h2>${sections.includes('rsvp') ? 'Confirmar presença' : 'Fale conosco'}</h2></div>
      <form id="contactForm" class="stack-form">
        <input id="cName" type="text" placeholder="Seu nome" required />
        <input id="cMsg" type="text" placeholder="${sections.includes('rsvp') ? 'Quantas pessoas ou recado?' : 'Sua mensagem'}" required />
        <button type="submit" class="btn btn-primary">${sections.includes('rsvp') ? 'Confirmar presença' : 'Enviar mensagem'}</button>
      </form>
      <p id="contactStatus" class="status-msg"></p>
    </section>`);
  }

  if (sections.includes('mapa')) {
    sectionsHtml.push(`
    <section class="panel" id="sec-mapa" data-section="mapa">
      <div class="panel-head"><h2>Local do evento</h2></div>
      <p class="muted">Adicione aqui o endereço completo — você pode pedir no chat: <em>"troca o endereço para Rua X, 123"</em>.</p>
    </section>`);
  }

  const htmlBody = `
  ${hasHearts ? '<div id="floatingLayer" class="floating-layer" aria-hidden="true"></div>' : ''}
  <main class="wrap">
    <header class="hero">
      <p class="eyebrow">${escapeHtml(isPersonal ? (brief.kind === 'romantic' ? 'Feito com carinho' : brief.kind === 'wedding' ? 'Nosso grande dia' : 'Especial') : (brief.businessType || 'Personalizado'))}</p>
      <h1>${escapeHtml(title)}</h1>
      <p class="subtitle">${escapeHtml(subtitle)}</p>
      <div class="hero-actions">
        ${hasHearts ? '<button id="burstBtn" class="btn btn-primary" type="button">Celebrar</button>' : '<a href="#sec-contato" class="btn btn-primary">Começar</a>'}
        <button id="themeQuickBtn" class="btn btn-ghost" type="button">${theme.isDark ? 'Tema claro' : 'Tema escuro'}</button>
      </div>
    </header>
    ${sectionsHtml.join('\n')}
    <footer class="foot">Criado sob medida${sender ? ` por ${escapeHtml(sender)}` : ''} · 100% offline</footer>
  </main>`;

  const cssCode = `/* Gerado localmente pelo banco Forja (.db) · Tema: ${theme.name} */
:root {
  --primary: ${theme.primary};
  --accent: ${theme.accent};
  --bg: ${theme.bg};
  --surface: ${theme.surface};
  --text: ${theme.text};
  --border: ${borderCol};
  --subtle: ${subtleBg};
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.55;
  min-height: 100vh;
  padding: 28px 16px 56px;
}
.wrap { max-width: 920px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; position: relative; z-index: 2; }
.hero {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 24px;
  padding: 44px 28px;
  text-align: center;
  box-shadow: 0 20px 50px rgba(0,0,0,0.08);
}
.eyebrow { color: var(--primary); font-weight: 700; font-size: 0.78rem; letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 10px; }
h1 { font-size: clamp(2rem, 5vw, 3.2rem); letter-spacing: -0.03em; line-height: 1.1; margin-bottom: 12px; }
h2 { font-size: 1.25rem; letter-spacing: -0.02em; }
.subtitle { max-width: 620px; margin: 0 auto; opacity: 0.82; font-size: 1.05rem; }
.hero-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}
.panel-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
.tag { font-size: 0.76rem; font-weight: 700; padding: 5px 11px; border-radius: 999px; background: var(--subtle); border: 1px solid var(--border); color: var(--primary); }
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  padding: 10px 18px; border-radius: 12px; font-weight: 600; font-size: 0.9rem;
  cursor: pointer; border: 1px solid transparent; text-decoration: none; transition: transform .15s, opacity .15s;
}
.btn:hover { transform: translateY(-1px); opacity: 0.92; }
.btn-primary { background: var(--primary); color: #fff; }
.btn-ghost { background: var(--subtle); color: var(--text); border-color: var(--border); }
.counter-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 14px; }
.counter-box { background: var(--subtle); border: 1px solid var(--border); border-radius: 14px; padding: 16px 8px; text-align: center; }
.counter-box strong { display: block; font-size: clamp(1.4rem, 3vw, 2.2rem); color: var(--primary); font-variant-numeric: tabular-nums; }
.counter-box span { font-size: 0.78rem; opacity: 0.75; }
.inline-form { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.stack-form { display: flex; flex-direction: column; gap: 10px; }
input, textarea {
  flex: 1; min-width: 140px; padding: 10px 14px; border-radius: 12px;
  border: 1px solid var(--border); background: var(--bg); color: var(--text); font: inherit;
}
.cards-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
.mini-card {
  background: var(--subtle); border: 1px solid var(--border); border-radius: 14px;
  padding: 16px; display: flex; flex-direction: column; gap: 6px; position: relative;
}
.mini-card.featured { border-color: var(--primary); box-shadow: 0 0 0 1px var(--primary); }
.price { font-size: 1.5rem; font-weight: 800; color: var(--primary); }
.del-x { position: absolute; top: 8px; right: 10px; background: none; border: none; color: var(--text); opacity: .45; cursor: pointer; font-size: 1rem; }
.del-x:hover { opacity: 1; color: var(--primary); }
.letter-card { background: var(--subtle); border: 1px solid var(--border); border-radius: 14px; padding: 22px; line-height: 1.8; }
.letter-card.hidden { display: none; }
.timeline { display: flex; flex-direction: column; gap: 10px; border-left: 2px solid var(--primary); padding-left: 16px; }
.tl-item { background: var(--subtle); border: 1px solid var(--border); border-radius: 12px; padding: 12px 14px; }
.tl-item strong { color: var(--primary); font-size: 0.85rem; }
.photo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; }
.photo-grid img { width: 100%; height: 170px; object-fit: cover; border-radius: 14px; border: 1px solid var(--border); }
.list-clean { list-style: none; display: flex; flex-direction: column; gap: 8px; }
.list-clean li { background: var(--subtle); border: 1px solid var(--border); border-radius: 12px; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; }
.faq-item { background: var(--subtle); border: 1px solid var(--border); border-radius: 12px; padding: 12px 16px; margin-bottom: 8px; }
.faq-item summary { font-weight: 600; cursor: pointer; }
.faq-item p { margin-top: 8px; opacity: 0.8; }
.muted { opacity: 0.7; font-size: 0.88rem; }
.status-msg { margin-top: 8px; color: var(--primary); font-weight: 600; font-size: 0.9rem; }
.foot { text-align: center; opacity: 0.65; font-size: 0.82rem; padding-top: 8px; }
.floating-layer { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 1; }
.f-particle { position: fixed; bottom: -20px; font-size: 20px; opacity: 0.75; animation: floatUp 4.2s linear forwards; }
@keyframes floatUp { to { transform: translateY(-110vh) rotate(25deg); opacity: 0; } }
@media (max-width: 560px) { .counter-grid { grid-template-columns: repeat(2, 1fr); } }`;

  const jsCode = `(function(){
  "use strict";
  const KEY = ${JSON.stringify(storageKey)};
  const state = JSON.parse(localStorage.getItem(KEY) || '{}');
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

  // Alternar tema rápido
  const tBtn = document.getElementById('themeQuickBtn');
  let dark = ${JSON.stringify(theme.isDark)};
  if (tBtn) {
    tBtn.onclick = () => {
      dark = !dark;
      document.documentElement.style.setProperty('--bg', dark ? '#0f172a' : '#fff7f8');
      document.documentElement.style.setProperty('--surface', dark ? '#1e293b' : '#ffffff');
      document.documentElement.style.setProperty('--text', dark ? '#f8fafc' : '#1e1b24');
      tBtn.textContent = dark ? 'Tema claro' : 'Tema escuro';
    };
  }

  // Partículas/corações
  const layer = document.getElementById('floatingLayer');
  const symbols = ${JSON.stringify(brief.kind === 'romantic' ? ['❤', '✦', '♥', '✿'] : ['✦', '★', '●', '◆'])};
  function spawnBurst(count) {
    if (!layer) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'f-particle';
      el.textContent = symbols[i % symbols.length];
      el.style.left = (Math.random() * 96) + 'vw';
      el.style.color = i % 2 === 0 ? getComputedStyle(document.documentElement).getPropertyValue('--primary') : getComputedStyle(document.documentElement).getPropertyValue('--accent');
      el.style.animationDuration = (3 + Math.random() * 2.5) + 's';
      layer.appendChild(el);
      setTimeout(() => el.remove(), 5500);
    }
  }
  const burstBtn = document.getElementById('burstBtn');
  if (burstBtn) burstBtn.onclick = () => spawnBurst(18);
  if (layer) spawnBurst(10);

  // Contador em tempo real
  const daysEl = document.getElementById('cntDays');
  if (daysEl) {
    let targetIso = state.specialDate || ${JSON.stringify(dateIso)};
    const datePicker = document.getElementById('datePicker');
    const dateBadge = document.getElementById('dateBadge');
    const tick = () => {
      const diff = Math.abs(Date.now() - new Date(targetIso).getTime());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      daysEl.textContent = String(d);
      document.getElementById('cntHours').textContent = String(h).padStart(2, '0');
      document.getElementById('cntMins').textContent = String(m).padStart(2, '0');
      document.getElementById('cntSecs').textContent = String(s).padStart(2, '0');
    };
    tick(); setInterval(tick, 1000);
    document.getElementById('saveDateBtn').onclick = () => {
      if (!datePicker.value) return;
      targetIso = datePicker.value + 'T00:00:00';
      state.specialDate = targetIso; save();
      dateBadge.textContent = datePicker.value.split('-').reverse().join('/');
      tick();
    };
  }

  // Carta interativa
  const tLetter = document.getElementById('toggleLetterBtn');
  const lBody = document.getElementById('letterBody');
  const lText = document.getElementById('letterText');
  if (tLetter && lBody && lText) {
    if (state.letterHtml) lText.innerHTML = state.letterHtml;
    tLetter.onclick = () => {
      const hidden = lBody.classList.toggle('hidden');
      tLetter.textContent = hidden ? 'Abrir envelope' : 'Fechar carta';
      if (!hidden) spawnBurst(12);
    };
    lText.oninput = () => { state.letterHtml = lText.innerHTML; save(); };
  }

  // Motivos
  const rGrid = document.getElementById('reasonsGrid');
  if (rGrid) {
    const reasons = state.reasons || [
      'O jeito único como você ilumina qualquer conversa',
      'As risadas espontâneas que mudam meu dia',
      'O carinho nos detalhes mais simples',
      'A sensação de paz quando estamos juntos'
    ];
    const renderReasons = () => {
      rGrid.innerHTML = reasons.map((txt, i) => '<div class="mini-card"><strong>#' + (i+1) + '</strong><p>' + txt.replace(/</g,'&lt;') + '</p><button class="del-x" data-i="'+i+'">×</button></div>').join('');
      rGrid.querySelectorAll('.del-x').forEach(b => b.onclick = () => { reasons.splice(Number(b.dataset.i),1); state.reasons = reasons; save(); renderReasons(); });
    };
    renderReasons();
    document.getElementById('reasonForm').onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById('reasonInput');
      if (!inp.value.trim()) return;
      reasons.push(inp.value.trim()); state.reasons = reasons; save(); inp.value = ''; renderReasons();
    };
  }

  // Linha do tempo
  const tlList = document.getElementById('timelineList');
  if (tlList) {
    const events = state.events || [
      { date: ${JSON.stringify(brief.specialDate || 'O começo')}, text: 'O dia em que tudo começou a ficar ainda mais especial.' },
      { date: 'Hoje', text: 'Mais uma memória guardada nessa página feita só pra você.' }
    ];
    const renderTl = () => {
      tlList.innerHTML = events.map(ev => '<div class="tl-item"><strong>'+ev.date.replace(/</g,'&lt;')+'</strong><p>'+ev.text.replace(/</g,'&lt;')+'</p></div>').join('');
    };
    renderTl();
    document.getElementById('timelineForm').onsubmit = (e) => {
      e.preventDefault();
      const d = document.getElementById('tlDate');
      const t = document.getElementById('tlText');
      events.push({ date: d.value.trim(), text: t.value.trim() });
      state.events = events; save(); d.value = ''; t.value = ''; renderTl();
    };
  }

  // Galeria offline (FileReader)
  const pGrid = document.getElementById('photoGrid');
  const pInput = document.getElementById('photoUpload');
  if (pGrid && pInput) {
    const photos = state.photos || [];
    const renderPhotos = () => {
      pGrid.innerHTML = photos.length
        ? photos.map((src, i) => '<div class="mini-card" style="padding:8px"><img src="'+src+'" alt="Foto '+(i+1)+'" /><button class="del-x" data-i="'+i+'">×</button></div>').join('')
        : '<p class="muted">Nenhuma foto ainda. Clique em "+ Adicionar foto" para escolher do seu celular ou PC.</p>';
      pGrid.querySelectorAll('.del-x').forEach(b => b.onclick = () => { photos.splice(Number(b.dataset.i),1); state.photos = photos; save(); renderPhotos(); });
    };
    renderPhotos();
    pInput.onchange = () => {
      Array.from(pInput.files || []).slice(0, 6).forEach(file => {
        const reader = new FileReader();
        reader.onload = () => { photos.push(String(reader.result)); state.photos = photos; save(); renderPhotos(); };
        reader.readAsDataURL(file);
      });
    };
  }

  // Quiz
  const qBox = document.getElementById('quizBox');
  if (qBox) {
    const qs = [
      { q: 'O que mais melhora o dia de ' + ${JSON.stringify(recipient)} + '?', opts: ['Um abraço sincero', 'Uma surpresa carinhosa', 'Os dois juntos!'], ok: 2 },
      { q: 'Qual é o melhor programa a dois?', opts: ['Conversar sem ver a hora passar', 'Assistir algo bom com lanche', 'Qualquer um com boa companhia'], ok: 2 },
      { q: 'Qual a nota deste presente digital?', opts: ['10', '100', 'Infinito!'], ok: 2 }
    ];
    let qi = 0, pts = 0;
    const drawQ = () => {
      document.getElementById('quizScore').textContent = pts + ' / ' + qs.length;
      if (qi >= qs.length) {
        qBox.innerHTML = '<div class="mini-card"><h3>Pontuação final: ' + pts + '/' + qs.length + '</h3><p>Você gabaritou o nosso cantinho!</p><button id="qRetry" class="btn btn-primary" style="margin-top:8px">Jogar de novo</button></div>';
        document.getElementById('qRetry').onclick = () => { qi = 0; pts = 0; drawQ(); };
        spawnBurst(14); return;
      }
      const cur = qs[qi];
      qBox.innerHTML = '<p style="font-weight:600;margin-bottom:10px">' + cur.q + '</p><div class="hero-actions" style="justify-content:flex-start;margin-top:0">' + cur.opts.map((o,i) => '<button class="btn btn-ghost" data-i="'+i+'">'+o+'</button>').join('') + '</div>';
      qBox.querySelectorAll('button').forEach(b => b.onclick = () => { if (Number(b.dataset.i) === cur.ok) pts++; qi++; drawQ(); });
    };
    drawQ();
  }

  // Playlist & melodia Web Audio
  const sList = document.getElementById('songList');
  if (sList) {
    const songs = state.songs || ['Nossa música favorita — edite ou adicione aqui'];
    const renderSongs = () => {
      sList.innerHTML = songs.map((s,i) => '<li><span>♪ ' + s.replace(/</g,'&lt;') + '</span><button class="del-x" style="position:static" data-i="'+i+'">×</button></li>').join('');
      sList.querySelectorAll('.del-x').forEach(b => b.onclick = () => { songs.splice(Number(b.dataset.i),1); state.songs = songs; save(); renderSongs(); });
    };
    renderSongs();
    document.getElementById('songForm').onsubmit = (e) => {
      e.preventDefault(); const inp = document.getElementById('songInput');
      if (!inp.value.trim()) return; songs.push(inp.value.trim()); state.songs = songs; save(); inp.value = ''; renderSongs();
    };
    const mBtn = document.getElementById('musicBoxBtn');
    if (mBtn) mBtn.onclick = () => {
      try {
        const ac = new (window.AudioContext || window.webkitAudioContext)();
        const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 783.99];
        notes.forEach((f, idx) => {
          const o = ac.createOscillator(), g = ac.createGain();
          o.type = 'sine'; o.frequency.value = f; g.gain.value = 0.06;
          o.connect(g); g.connect(ac.destination);
          o.start(ac.currentTime + idx * 0.28);
          o.stop(ac.currentTime + idx * 0.28 + 0.24);
        });
      } catch {}
    };
  }

  // Vales
  const vGrid = document.getElementById('voucherGrid');
  if (vGrid) {
    const used = state.usedVouchers || {};
    const vs = ['Um jantar especial', 'Sessão de filme com pipoca', 'Um abraço bem demorado', 'Um passeio surpresa'];
    const renderV = () => {
      vGrid.innerHTML = vs.map((v,i) => '<div class="mini-card"><strong>' + v + '</strong><button class="btn '+(used[i]?'btn-ghost':'btn-primary')+'" data-i="'+i+'">'+(used[i]?'Resgatado!':'Resgatar')+'</button></div>').join('');
      vGrid.querySelectorAll('button').forEach(b => b.onclick = () => { used[b.dataset.i] = !used[b.dataset.i]; state.usedVouchers = used; save(); renderV(); spawnBurst(8); });
    };
    renderV();
  }

  // Catálogo / Projetos
  const cGrid = document.getElementById('catalogGrid');
  if (cGrid) {
    const items = state.catalog || [
      { title: 'Destaque 1', desc: 'Clique em adicionar ou peça no chat para personalizar.' },
      { title: 'Destaque 2', desc: 'Edite livremente este conteúdo.' }
    ];
    const search = document.getElementById('itemSearch');
    const renderC = () => {
      const q = (search?.value || '').toLowerCase();
      cGrid.innerHTML = items.filter(it => (it.title + ' ' + it.desc).toLowerCase().includes(q)).map((it,i) => '<div class="mini-card"><h3>'+it.title.replace(/</g,'&lt;')+'</h3><p class="muted">'+it.desc.replace(/</g,'&lt;')+'</p><button class="del-x" data-i="'+i+'">×</button></div>').join('');
      cGrid.querySelectorAll('.del-x').forEach(b => b.onclick = () => { items.splice(Number(b.dataset.i),1); state.catalog = items; save(); renderC(); });
    };
    renderC();
    if (search) search.oninput = renderC;
    document.getElementById('catalogForm').onsubmit = (e) => {
      e.preventDefault();
      items.push({ title: document.getElementById('catTitle').value.trim(), desc: document.getElementById('catDesc').value.trim() || 'Item personalizado' });
      state.catalog = items; save(); e.target.reset(); renderC();
    };
  }

  // Contato / RSVP
  const cf = document.getElementById('contactForm');
  if (cf) cf.onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('cName').value.trim();
    document.getElementById('contactStatus').textContent = 'Recebido, ' + name + '! Obrigado pelo envio.';
    cf.reset();
    spawnBurst(10);
  };
})();`;

  const indexHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
${htmlBody}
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
${cssCode}
  </style>
</head>
<body>
${htmlBody}
  <script>
${jsCode}
  </script>
</body>
</html>`;

  const elapsedMs = Math.max(1, Math.round(performance.now() - t0));
  const sectionLabels = sections.map(sectionHumanLabel);
  const thinkingSteps: ThinkingStep[] = [
    {
      step: 1,
      title: 'Briefing multi-turno consolidado',
      detail: `Destinatário/tema: "${recipient}"${brief.specialDate ? ` · Data: ${brief.specialDate}` : ''}${brief.durationLabel ? ` · Tempo: ${brief.durationLabel}` : ''} · Estilo: ${theme.name}.`,
    },
    {
      step: 2,
      title: 'Síntese personalizada sob medida',
      detail: `${sectionLabels.length} seções interativas montadas do zero (${sectionLabels.join(', ')}) em ${elapsedMs} ms.`,
    },
  ];

  const plan: GenerationPlan = {
    originalPrompt: brief.originalPrompt,
    expandedPrompt: `${title} — ${sectionLabels.join(', ')}`,
    detectedTokens: [],
    blueprintId: `brief_${brief.kind}`,
    blueprintTitle: title,
    theme,
    includedModules: sectionLabels,
    includedAssets: [],
    withSound: sections.includes('playlist'),
    withStorage: true,
    appliedHtmlRules: [
      { stepOrder: 1, title: 'Briefing personalizado', ruleKey: `brief_${brief.kind}` },
      { stepOrder: 2, title: 'Persistência offline localStorage', ruleKey: 'local_storage' },
    ],
    customTitle: title,
    mode,
    confidence: 0.99,
    elapsedMs,
    thinkingSteps,
  };

  const reply = `Montei **"${title}"** sob medida com tudo o que você pediu!\n\n- **Tema**: ${theme.name}\n- **Seções incluídas**: ${sectionLabels.join(', ')}\n\nQuer mudar ou adicionar mais alguma coisa? Por exemplo: **"muda a data para 10/08/2023"**, **"adiciona o motivo: seu sorriso"**, **"coloca quiz"**, **"troca o tema para dourado"** ou **"adiciona galeria de fotos"**.`;

  return {
    plan,
    files: { singleHtml, indexHtml, styleCss: cssCode, scriptJs: jsCode },
    reply,
  };
}
