// Núcleo Conversacional e Neural de Português — kali-chat-100m.db
// APENAS conversa em português, estudo, cálculos, histórias, gramática e enciclopédia/Wikipédia.
// Zero geração de código! Para código, o usuário pode alternar para kali-coder-20m.db.

import {
  analyzeSentenceMorphology,
  normalizePtChat,
  tryExplainPortugueseWord,
} from './_ptMorphologyEngine.js';
import {
  CLASSIC_STORIES,
  JOKES,
  RIDDLES,
  extractEncyclopediaQuery,
  findExactArticle,
  generateOriginalStory,
  tryAnswerCapital,
} from './_kaliKnowledgeBase.js';

export const KALI_CHAT_MODEL_INFO = {
  id: 'kali-chat-100m.db',
  name: 'Kali Chat 100M',
  role: 'Conversa livre em português, estudo, cálculos, histórias, gramática e enciclopédia',
  endpoint: '/api/kali-chat.js',
  codeGeneration: false,
  wikipediaSupported: true,
};

// Parser matemático seguro (sem eval / sem Function!)
const PT_NUMS = {
  zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5,
  seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12,
  treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16,
  dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30,
  quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80,
  noventa: 90, cem: 100, mil: 1000,
};

function fmtNum(n) {
  if (!Number.isFinite(n)) return 'indefinido';
  if (Math.abs(n - Math.round(n)) < 1e-9) return Math.round(n).toLocaleString('pt-BR');
  return Number(n.toFixed(6)).toLocaleString('pt-BR', { maximumFractionDigits: 6 });
}

function safeEval(expr) {
  const s = expr.replace(/\s+/g, '');
  if (!s || !/^[0-9+\-*/^().%]+$/.test(s)) return null;
  let pos = 0;
  const parsePrimary = () => {
    if (s[pos] === '(') {
      pos++;
      const v = parseAddSub();
      if (s[pos] !== ')') throw new Error('paren');
      pos++;
      return v;
    }
    if (s[pos] === '+' || s[pos] === '-') {
      const sg = s[pos++] === '-' ? -1 : 1;
      return sg * parsePrimary();
    }
    const start = pos;
    while (pos < s.length && /[0-9.]/.test(s[pos])) pos++;
    if (start === pos) throw new Error('num');
    let num = Number(s.slice(start, pos));
    if (s[pos] === '%') { pos++; num /= 100; }
    return num;
  };
  const parsePow = () => {
    let b = parsePrimary();
    if (s[pos] === '^') { pos++; b = Math.pow(b, parsePow()); }
    return b;
  };
  const parseMulDiv = () => {
    let l = parsePow();
    while (pos < s.length && (s[pos] === '*' || s[pos] === '/')) {
      const op = s[pos++];
      const r = parsePow();
      if (op === '*') l *= r;
      else { if (r === 0) throw new Error('div0'); l /= r; }
    }
    return l;
  };
  const parseAddSub = () => {
    let l = parseMulDiv();
    while (pos < s.length && (s[pos] === '+' || s[pos] === '-')) {
      const op = s[pos++];
      const r = parseMulDiv();
      l = op === '+' ? l + r : l - r;
    }
    return l;
  };
  try {
    const out = parseAddSub();
    if (pos !== s.length || !Number.isFinite(out)) return null;
    return out;
  } catch {
    return null;
  }
}

export function solveChatMath(rawText) {
  const norm = normalizePtChat(rawText);

  // Bhaskara com valores ("bhaskara a=1 b=-5 c=6")
  const bh = norm.match(/a\s*=?\s*(-?\d+(?:[.,]\d+)?)[,;\s]+b\s*=?\s*(-?\d+(?:[.,]\d+)?)[,;\s]+c\s*=?\s*(-?\d+(?:[.,]\d+)?)/);
  if (bh && /bhaskara|equacao|raiz|raizes|delta/.test(norm)) {
    const a = Number(bh[1].replace(',', '.'));
    const b = Number(bh[2].replace(',', '.'));
    const c = Number(bh[3].replace(',', '.'));
    if (a !== 0) {
      const delta = b * b - 4 * a * c;
      if (delta < 0) {
        return {
          expr: `${a}x² + (${b})x + (${c}) = 0`,
          reply: `Vamos resolver passo a passo:\n1. **Δ = b² − 4·a·c** = (${b})² − 4·(${a})·(${c}) = **${fmtNum(delta)}**\n2. Como **Δ < 0**, essa equação **não possui raízes reais** (apenas raízes complexas).`,
        };
      }
      const x1 = (-b + Math.sqrt(delta)) / (2 * a);
      const x2 = (-b - Math.sqrt(delta)) / (2 * a);
      return {
        expr: `${a}x² + (${b})x + (${c}) = 0`,
        reply: `Resolvendo passo a passo pela **Fórmula de Bhaskara**:\n1. **Δ = b² − 4·a·c** = ${b * b} − ${4 * a * c} = **${fmtNum(delta)}**\n2. **√Δ** = **${fmtNum(Math.sqrt(delta))}**\n3. **x₁** = (−(${b}) + ${fmtNum(Math.sqrt(delta))}) / ${2 * a} = **${fmtNum(x1)}**\n4. **x₂** = (−(${b}) − ${fmtNum(Math.sqrt(delta))}) / ${2 * a} = **${fmtNum(x2)}**`,
      };
    }
  }

  // Porcentagem
  const pct = norm.match(/(\d+(?:[.,]\d+)?)\s*%\s*de\s*(\d+(?:[.,]\d+)?)/);
  if (pct) {
    const p = Number(pct[1].replace(',', '.'));
    const b = Number(pct[2].replace(',', '.'));
    return {
      expr: `${p}% de ${b}`,
      reply: `**${fmtNum(p)}% de ${fmtNum(b)} = ${fmtNum((p / 100) * b)}**.\nPasso a passo: (${p} ÷ 100) × ${b} = ${fmtNum((p / 100) * b)}.`,
    };
  }

  // Raiz quadrada
  const sq = norm.match(/raiz(?:\s+quadrada)?\s+(?:de\s+)?(\d+(?:[.,]\d+)?)/);
  if (sq) {
    const n = Number(sq[1].replace(',', '.'));
    if (n >= 0) {
      return {
        expr: `√${n}`,
        reply: `A raiz quadrada de **${fmtNum(n)}** é **${fmtNum(Math.sqrt(n))}** (pois ${fmtNum(Math.sqrt(n))} × ${fmtNum(Math.sqrt(n))} ≈ ${fmtNum(n)}).`,
      };
    }
  }

  // Tabuada
  const tab = norm.match(/\btabuada\s+(?:do|de)\s+(\d+)/);
  if (tab) {
    const n = Number(tab[1]);
    if (Math.abs(n) <= 500) {
      const lines = Array.from({ length: 10 }, (_, i) => `${n} × ${i + 1} = **${fmtNum(n * (i + 1))}**`);
      return { expr: `Tabuada do ${n}`, reply: `**Tabuada do ${n}:**\n${lines.join('\n')}` };
    }
  }

  // Expressão direta ou por extenso
  let expr = norm
    .replace(/^(quanto\s+(?:e|eh|da|daria|fica)|calcule?|calcular|resolva?|soma|qual\s+(?:e|eh)\s+o\s+resultado\s+de)\s+/g, '')
    .replace(/\b(dividido\s+por|sobre)\b/g, '/')
    .replace(/\b(multiplicado\s+por|vezes)\b/g, '*')
    .replace(/\bmais\b/g, '+')
    .replace(/\bmenos\b/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/(\d)\s*x\s*(\d)/g, '$1*$2')
    .replace(/\?/g, '')
    .trim();

  if (/[+\-*/^]/.test(expr)) {
    expr = expr.replace(/\b[a-z]+\b/g, (w) => (PT_NUMS[w] !== undefined ? String(PT_NUMS[w]) : w));
    expr = expr.replace(/(\d),(\d)/g, '$1.$2');
    const clean = expr.replace(/\s+/g, '');
    if (/^[0-9+\-*/^().%]+$/.test(clean) && /\d/.test(clean)) {
      const v = safeEval(clean);
      if (v !== null) {
        return {
          expr: clean,
          reply: `O resultado de **${clean}** é **${fmtNum(v)}**! Se quiser, posso te explicar passo a passo como chegar nesse resultado.`,
        };
      }
    }
  }
  return null;
}

function isCodeGenerationRequest(norm) {
  return /\b(faz|cria|gera|escreve|monta|programa|codifica|manda)\s+(?:um\s+|uma\s+|o\s+|a\s+)?(?:site|pagina\s+html|app|aplicativo|jogo|game|codigo|script|html|css|javascript|python|sql|botao\s+html|bookmarklet|tabela\s+html|player\s+mp4)\b/.test(norm)
    || /\b(em\s+html|arquivo\s+index\.html|codigo\s+(?:html|css|js|javascript|python))\b/.test(norm);
}

// Memória rápida extraída da frase (ex.: "eu tenho uma irmã", "meu nome é Elvis", "eu tenho um gato chamado...")
function extractPersonalFact(rawText, norm) {
  const nameM = rawText.match(/\b(?:meu\s+nome\s+(?:e|é)|me\s+chamo|pode\s+me\s+chamar\s+de)\s+([A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+(?:\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+)?)/i);
  if (nameM) {
    return { key: 'user_name', label: 'Nome', value: nameM[1].trim() };
  }
  const hasM = norm.match(/\beu\s+(?:tenho|ganhei|adotei)\s+(?:um|uma|dois|duas|\d+)?\s*(irma|irmao|irmas|irmaos|cachorro|cachorrinho|gato|gatinho|passarinho|filho|filha|namorada|namorado|esposa|marido|hamster|coelho|peixe|tartaruga)\b/);
  if (hasM) {
    return { key: `has_${hasM[1]}`, label: 'Vida pessoal', value: rawText.trim().slice(0, 120) };
  }
  return null;
}

function buildPersonalReply(rawText, norm, morph) {
  const words = morph.words;
  const has1s = morph.domains.includes('pronome_1s') || /\b(eu|tenho|ganhei|sou|estou|tou|to|sinto|gosto|amo|odeio|vou|queria|quero)\b/.test(norm);
  const hasPossession = morph.domains.includes('posse_vinculo');
  const hasFamily = morph.domains.includes('familia');
  const hasPet = morph.domains.includes('pet');
  const hasEmoPos = morph.domains.includes('emocao_pos');
  const hasEmoNeg = morph.domains.includes('emocao_neg');
  const hasStudy = morph.domains.includes('estudo');
  const hasRel = morph.domains.includes('relacionamento');

  // Família ("eu tenho uma irmã", "tenho dois irmãos", "minha mãe...")
  if (hasFamily) {
    const famWord = words.find((w) => w.domain === 'familia')?.lemma || 'família';
    const isIrma = /irma\b|irmas\b/.test(norm);
    const isIrmao = /irmao\b|irmaos\b/.test(norm);
    const isGanhei = /\bganhei\b/.test(norm);
    if (isIrma || isIrmao) {
      const qual = isIrma ? (/irmas/.test(norm) ? 'irmãs' : 'irmã') : (/irmaos/.test(norm) ? 'irmãos' : 'irmão');
      if (isGanhei) {
        return {
          reply: `Parabéns! Que notícia especial você ter ganhado ${isIrma ? 'uma **irmã**' : 'um **irmão**'}! 🎉 ("Ganhei" aqui tem o sentido de passar a **ter** alguém novo na família.) Ela/ele é recém-nascido(a) ou é uma nova etapa da família? Como você está se sentindo com isso?`,
          quickReplies: ['Ela é mais nova que eu', 'Estou muito feliz!', 'Me conta uma história sobre irmãos'],
        };
      }
      return {
        reply: `Que legal que você tem ${isIrma ? (qual === 'irmãs' ? '**irmãs**' : 'uma **irmã**') : (qual === 'irmãos' ? '**irmãos**' : 'um **irmão**')}! 😊 Entendi direitinho: você está falando do seu vínculo de família (*"eu **tenho**"* = verbo **ter**, 1ª pessoa do presente). Vocês se dão bem? Ela é mais velha ou mais nova que você?`,
        quickReplies: ['Ela é mais velha', 'Ela é mais nova', 'A gente conversa bastante', 'Às vezes a gente briga kk'],
      };
    }
    return {
      reply: `Que bacana você falar da sua **${famWord}**! Família marca demais a nossa história e o jeito que a gente enxerga o mundo. Quer me contar um pouco mais sobre ${famWord} ou sobre algo que aconteceu hoje?`,
      quickReplies: ['Quero contar uma história', 'Estou feliz com minha família', 'Estou com saudade'],
    };
  }

  // Pet ("eu tenho um cachorro", "ganhei um gato")
  if (hasPet) {
    const petWord = words.find((w) => w.domain === 'pet')?.lemma || 'pet';
    const isGanhei = /\bganhei\b/.test(norm);
    return {
      reply: isGanhei
        ? `Que demais! Parabéns por ganhar um(a) **${petWord}**! 🥰 Bichinhos trazem muita alegria e companhia. Qual é o nome dele(a)? Quer curiosidades ou dicas de como cuidar de **${petWord}**?`
        : `Ai que massa ter um(a) **${petWord}**! 🐾 Qual é o nome dele(a)? Eles viram parte da família rapidinho — se quiser, posso te contar curiosidades sobre **${petWord}** ou inventar uma historinha com ele(a)!`,
      quickReplies: [`Curiosidades sobre ${petWord}`, `Conta uma história de ${petWord}`, 'Qual é o som dos animais?'],
    };
  }

  // Emoções negativas / acolhimento genuíno
  if (hasEmoNeg && has1s) {
    const emo = words.find((w) => w.domain === 'emocao_neg')?.lemma || 'assim';
    return {
      reply: `Puxa, sinto muito que você esteja se sentindo **${emo}** agora. ❤️ Quer desabafar e me contar o que aconteceu? Eu te escuto sem julgar — e, se preferir distrair a cabeça, posso contar uma história leve, uma curiosidade legal ou fazer uma charada.`,
      quickReplies: ['Quero desabafar', 'Me conta uma história para relaxar', 'Me conta uma piada leve', 'Dicas para ficar mais calmo'],
    };
  }

  // Emoções positivas
  if (hasEmoPos && has1s) {
    const emo = words.find((w) => w.domain === 'emocao_pos')?.lemma || 'bem';
    return {
      reply: `Que alegria ler que você está **${emo}**! 😄 Adoro energia boa assim! O que te deixou tão **${emo}** hoje?`,
      quickReplies: ['Quero contar o motivo', 'Me conta uma curiosidade', 'Vamos conversar livremente'],
    };
  }

  // Relacionamento / amizade
  if (hasRel) {
    const relWord = words.find((w) => w.domain === 'relacionamento')?.lemma || 'alguém especial';
    return {
      reply: `Que legal você falar de **${relWord}**! Relações verdadeiras fazem toda a diferença na vida. Quer me contar alguma novidade, pedir um conselho ou conversar sobre o que está sentindo?`,
      quickReplies: ['Quero um conselho', 'Quero contar uma história', 'Fala sobre amizade'],
    };
  }

  // Estudo / prova / ENEM
  if (hasStudy) {
    return {
      reply: `Bora estudar juntos! 📚 Você pode me perguntar qualquer assunto — **História, Ciências, Matemática, Biologia, Geografia, Português, Gramática** ou até pedir para eu te testar com perguntas.\n\nQual matéria ou tema da sua **prova/estudo** você quer focar primeiro?`,
      quickReplies: ['Como estudar melhor', 'Teorema de Pitágoras', 'História do Brasil', 'Diferença entre pose e posse'],
    };
  }

  // Posse / verbo "ter" / "ganhei" com qualquer objeto
  if (has1s && hasPossession && words.length >= 2) {
    const verbW = words.find((w) => w.domain.startsWith('verbo:'));
    const rest = words.filter((w) => w.domain !== 'pronome_1s' && !w.domain.startsWith('verbo:') && w.domain !== 'artigo');
    const obj = rest.map((w) => w.raw).join(' ').trim();
    if (obj) {
      return {
        reply: `Que interessante! Entendi que você **${verbW ? verbW.raw : 'tem'}** (${verbW ? verbW.meaning : 'possui'}) **${obj}**! 😊 Como é isso para você? Quer conversar mais sobre **${obj}**, saber curiosidades ou contar como conseguiu?`,
        quickReplies: [`Fala sobre ${obj}`, 'Me conta uma curiosidade', 'Vamos conversar mais'],
      };
    }
  }

  return null;
}

/**
 * Processa uma mensagem em português através de todo o pipeline neural/morfológico/enciclopédico
 * de `kali-chat-100m.db`. Aceita opcionalmente `wikiResult` já pesquisado pelo endpoint `/api/kali-chat`.
 */
export function processKaliChatMessage({
  message,
  history = [],
  wikiResult = null,
  externalDictLookup = null,
}) {
  const t0 = performance.now();
  const raw = String(message || '').trim();
  const norm = normalizePtChat(raw);

  if (!raw) {
    return {
      ok: false,
      model: KALI_CHAT_MODEL_INFO.id,
      error: 'Envie uma mensagem em português para conversar.',
    };
  }

  // 1. Análise morfológica & palavra-a-palavra (como "neurônios" lendo cada palavra!)
  const morph = analyzeSentenceMorphology(raw, externalDictLookup);
  const wordBreakdown = morph.words.map((w) => ({
    word: w.raw,
    lemma: w.lemma,
    pos: w.pos,
    tense: w.tense,
    meaning: w.meaning,
  }));

  const activatedNeurons = Array.from(
    new Set([
      ...morph.domains.map((d) => d.replace('verbo:', 'VERBO_').toUpperCase()),
      ...(raw.includes('?') ? ['PERGUNTA'] : []),
      ...(wikiResult ? ['WIKIPEDIA_PT'] : []),
    ])
  );

  const thinkingSteps = [
    {
      step: 1,
      title: `Leitura neural palavra por palavra (${morph.words.length} token${morph.words.length === 1 ? '' : 's'})`,
      detail: morph.summary || 'Analisando entrada curta.',
      status: 'done',
    },
    {
      step: 2,
      title: `Significados e flexões gramaticais`,
      detail: morph.words
        .slice(0, 5)
        .map((w) => `${w.raw}: ${w.meaning}`)
        .join(' | '),
      status: 'done',
    },
    {
      step: 3,
      title: `Ativação conceitual (${activatedNeurons.length || 1} grupo${activatedNeurons.length === 1 ? '' : 's'})`,
      detail: activatedNeurons.length
        ? `Conceitos acesos: ${activatedNeurons.join(' + ')}`
        : 'Conceito geral de diálogo livre em português.',
      status: 'done',
    },
  ];

  const fact = extractPersonalFact(raw, norm);
  const finish = (reply, source, quickReplies = [], extraStep = null) => {
    if (extraStep) thinkingSteps.push({ step: thinkingSteps.length + 1, ...extraStep, status: 'done' });
    const elapsedMs = Math.max(1, Math.round(performance.now() - t0));
    thinkingSteps.push({
      step: thinkingSteps.length + 1,
      title: 'Síntese da resposta em português',
      detail: `Fonte principal: ${source} · ${elapsedMs} ms · Zero código gerado (modo conversa).`,
      status: 'done',
    });
    return {
      ok: true,
      model: KALI_CHAT_MODEL_INFO.id,
      reply,
      source,
      quickReplies,
      thinkingSteps,
      wordBreakdown,
      activatedNeurons,
      learnedFact: fact,
      wikiUsed: Boolean(
        source === 'wikipedia_pt' ||
        source === 'wikipedia_en_pt' ||
        source === 'wikcionario_pt'
      ),
      elapsedMs,
    };
  };

  // 2. Bloqueio gentil de código (kali-chat-100m.db é SÓ conversa!)
  if (isCodeGenerationRequest(norm)) {
    return finish(
      `Eu sou o **kali-chat-100m.db**, focado exclusivamente em **conversa em português, estudo, cálculos, histórias e conhecimento do mundo** — então não gero código por aqui! 💬\n\nClique no botão abaixo ou no seletor dentro da caixa de mensagem para trocar para o **kali-coder-20m.db** e criar sites, jogos, HTML, CSS ou JavaScript.`,
      'politica_modelo',
      ['Trocar para kali-coder-20m.db', 'Me conta a história de Albert Einstein', 'Resolve 15% de 240']
    );
  }

  // 3. Onomatopeias e sons ("piu", "miau", "auau", "kkk", "toc-toc", etc.)
  if (morph.matchedOnomatopoeia && morph.words.length <= 4) {
    return finish(
      morph.matchedOnomatopoeia.reply,
      'onomatopeia_pt',
      morph.matchedOnomatopoeia.quickReplies,
      {
        title: `Som/onomatopeia reconhecida: "${morph.matchedOnomatopoeia.key}"`,
        detail: `${morph.matchedOnomatopoeia.meaning} (${morph.matchedOnomatopoeia.origin}).`,
      }
    );
  }

  // 4. Saudações / despedidas / agradecimentos / perguntas do dia a dia
  if (/^(oi+|ola+|eae|e\s+ai|salve|fala|bom\s+dia|boa\s+tarde|boa\s+noite|tudo\s+bem|td\s+bem|tudo\s+joia|como\s+vai|como\s+(?:vc|voce)\s+(?:esta|ta))(?:\s+(?:mano|cara|amigo|amiga|pessoal|kali))?[!?. ]*$/.test(norm)) {
    const greet = /bom\s+dia/.test(norm)
      ? 'Bom dia!'
      : /boa\s+tarde/.test(norm)
        ? 'Boa tarde!'
        : /boa\s+noite/.test(norm)
          ? 'Boa noite!'
          : 'Oi! Tudo bem por aí?';
    return finish(
      `${greet} 😊 Sou o **kali-chat-100m.db**, seu parceiro de conversa e estudo em português. Podemos falar de **qualquer assunto** — história, ciência, flores, ficção, gramática, resolver cálculos ou pesquisar na Wikipédia! O que você quer saber agora?`,
      'saudacao',
      ['História de Albert Einstein', 'Por que o céu é azul?', 'Qual a capital do Japão?', '20% de 350']
    );
  }
  if (/^(obrigad[oa]|valeu|vlw|muito\s+obrigad[oa]|tmj)[!?. ]*$/.test(norm)) {
    return finish(
      'De nada! 😊 Sempre que quiser conversar, tirar dúvida de estudo, resolver cálculo ou ouvir uma história, estou bem aqui!',
      'cortesia',
      ['Me conta mais uma curiosidade', 'Vamos estudar um assunto']
    );
  }
  if (/^(tchau|ate\s+mais|ate\s+logo|flw|falou|xau)[!?. ]*$/.test(norm)) {
    return finish(
      'Até mais! 👋 Foi ótimo conversar com você. Volta quando quiser bater papo ou estudar!',
      'despedida'
    );
  }
  if (/^(ajuda|me\s+ajuda|socorro|o\s+que\s+posso\s+perguntar)[!?. ]*$/.test(norm)) {
    return finish(
      'Claro! Você pode me perguntar praticamente qualquer coisa em português:\n- **Estudo e história**: *"história de Albert Einstein"*, *"por que o céu é azul?"*, *"o que é gravidade?"*\n- **Geografia**: *"qual a capital do Japão?"*, *"fala sobre a Amazônia"*\n- **Português**: *"conjuga o verbo ter"*, *"diferença entre pose e posse"*\n- **Cálculos**: *"20% de 350"*, *"bhaskara a=1 b=-5 c=6"*, *"raiz de 144"*\n- **Histórias e conversa**: *"conta uma história no espaço"*, *"eu tenho uma irmã"*, *"piu"*\n- **Qualquer outro tema**: se eu não tiver offline, pesquiso na **Wikipédia PT-BR** automaticamente!',
      'ajuda',
      ['História de Albert Einstein', 'Por que o céu é azul?', 'Qual a capital da França?', 'Conta uma história no espaço']
    );
  }
  if (/\b(que\s+dia\s+(?:e|eh)\s+hoje|data\s+de\s+hoje|qual\s+(?:e\s+)?a\s+data)\b/.test(norm)) {
    const now = new Date();
    const formatted = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return finish(`Hoje é **${formatted}**! 📅`, 'relogio_local');
  }
  if (/\b(que\s+horas\s+sao|me\s+diz\s+a\s+hora|qual\s+(?:e\s+)?a\s+hora)\b/.test(norm)) {
    const now = new Date();
    const formatted = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return finish(`Agora são **${formatted}** (horário do seu dispositivo). ⏰`, 'relogio_local');
  }
  if (/\b(quem\s+e\s+voce|qual\s+(?:e\s+)?(?:o\s+)?seu\s+nome|o\s+que\s+voce\s+faz|como\s+voce\s+funciona)\b/.test(norm)) {
    return finish(
      `Eu sou o **kali-chat-100m.db**, um modelo focado em **conversar livremente em português** (sem gerar código). Eu analiso suas frases **palavra por palavra** — entendendo conjugações (*ter, tenho, tem, ganhei, tenha…*), sons (*piu, miau…*), perguntas de estudo, **cálculos matemáticos**, **histórias reais e fictícias**, **flores, ciências, biografias, capitais** e consultas na **Wikipédia em português**!\n\nJá para criar sites e jogos, basta alternar para o **kali-coder-20m.db** no seletor dentro do chat.`,
      'identidade',
      ['Trocar para kali-coder-20m.db', 'História de Albert Einstein', 'Diferença entre pose e posse', 'Conta uma história']
    );
  }
  if (/\b(qual\s+(?:e\s+)?(?:a\s+)?sua\s+cor\s+favorita|voce\s+gosta\s+de\s+mim|voce\s+e\s+real)\b/.test(norm)) {
    if (/cor\s+favorita/.test(norm)) {
      return finish('Adoro **azul celeste** — combina com o céu, o mar e a curiosidade de aprender coisas novas! 💙 E a sua cor favorita qual é?', 'conversa_casual');
    }
    if (/gosta\s+de\s+mim/.test(norm)) {
      return finish('Claro que gosto de conversar com você! 😊 Sempre que quiser aprender, desabafar ou rir um pouco, tô aqui.', 'conversa_casual');
    }
    return finish('Sou um assistente digital rodando em **kali-chat-100m.db** — não tenho corpo humano, mas estou sempre aqui para conversar com clareza, respeito e curiosidade!', 'conversa_casual');
  }
  if (/\b(to|tou|estou)\s+(?:com\s+)?(?:tedio|entediad[oa])\b/.test(norm)) {
    return finish(
      'Bora espantar esse tédio! 🎲 O que você prefere agora: uma **charada**, uma **piada**, uma **história original**, ou uma **curiosidade maluca** do mundo?',
      'conversa_casual',
      ['Me faz uma charada', 'Me conta uma piada', 'Por que o céu é azul?', 'Conta uma história de mistério']
    );
  }

  // 4b. Capitais do Brasil e do mundo (instantâneo offline!)
  const cap = tryAnswerCapital(raw);
  if (cap) {
    return finish(cap.reply, 'geografia_rapida', ['História do Brasil', 'Fala sobre o Japão', 'Fala sobre a França']);
  }

  // 5. Matemática e cálculos (exatos!)
  const math = solveChatMath(raw);
  if (math) {
    return finish(
      math.reply,
      'motor_matematico',
      ['Me explica Bhaskara', 'Teorema de Pitágoras', 'Tabuada do 8'],
      { title: 'Cálculo exato resolvido', detail: `Expressão identificada: ${math.expr}` }
    );
  }

  // 6. Língua portuguesa, conjugação e significado de palavras ("pose ou posse", "conjuga ter", "o que significa X")
  const ptExplain = tryExplainPortugueseWord(raw, externalDictLookup);
  if (ptExplain) {
    return finish(
      ptExplain,
      'morfologia_portugues',
      ['Conjuga o verbo ter', 'Diferença entre mas e mais', 'Diferença entre mal e mau'],
      { title: 'Análise gramatical e lexical', detail: 'Significado, flexão verbal ou comparação ortográfica resolvida.' }
    );
  }

  // 7. Piadas e charadas
  if (/\b(piada|me\s+faz\s+rir|conta\s+uma\s+graca)\b/.test(norm)) {
    const pick = JOKES[history.length % JOKES.length];
    return finish(pick, 'humor', ['Conta outra piada', 'Me faz uma charada', 'Conta uma história']);
  }
  if (/\b(charada|adivinha|o\s+que\s+e\s+o\s+que\s+e)\b/.test(norm)) {
    const r = RIDDLES[history.length % RIDDLES.length];
    return finish(`🧩 **Charada:** ${r.q}\n\n*(Resposta: ${r.a})*`, 'humor', ['Outra charada', 'Conta uma piada']);
  }

  // 8. Histórias clássicas ou inventadas (não confundir com "história de Albert Einstein"!)
  const exactArt = findExactArticle(raw);
  const asksFictionalStory =
    !exactArt &&
    /\b(conta|conte|inventa|invente|narra|narre|cria|crie)\s+(?:uma\s+)?historia\b|\bhistoria\s+(?:para\s+dormir|inventada|de\s+fantasia|de\s+aventura|de\s+terror|de\s+misterio|de\s+espaco|de\s+ficcao|do\s+passarinho|dos\s+tres\s+porquinhos|da\s+chapeuzinho|do\s+pequeno\s+principe)\b/.test(norm);

  if (asksFictionalStory) {
    const classic = CLASSIC_STORIES.find((s) => s.keys.some((k) => norm.includes(k)));
    if (classic) {
      return finish(classic.text, 'biblioteca_historias', ['Inventa uma história de espaço', 'Conta uma história para dormir', 'Outra história']);
    }
    return finish(
      generateOriginalStory(norm),
      'gerador_historias',
      ['História no espaço', 'História para dormir', 'História de mistério', 'Os Três Porquinhos']
    );
  }

  // 9. Enciclopédia offline EXATA (ex.: "eu quero a história de albert einstein" -> Albert Einstein!)
  if (exactArt) {
    // Se a Wikipédia trouxe complemento diferente/mais longo e o usuário pediu explicitamente wikipedia/aprofundar, mescla!
    let text = exactArt.summary;
    if (wikiResult && wikiResult.extract && /\b(wikipedia|wiki|mais\s+detalhes|aprofund|completo)\b/.test(norm)) {
      text += `\n\n---\n**Complemento da Wikipédia (${wikiResult.title}):**\n${wikiResult.extract}`;
    }
    return finish(
      text,
      'enciclopedia_kali',
      exactArt.followUps,
      {
        title: `Artigo exato encontrado: "${exactArt.title}"`,
        detail: `Categoria: ${exactArt.category} — correspondência direta sem trocar de assunto.`,
      }
    );
  }

  // 10. Resultado REAL da Wikipédia PT-BR, Wikipédia EN (traduzida!) ou Wikcionário PT-BR
  if (wikiResult && wikiResult.extract) {
    const isEnTranslated = Boolean(wikiResult.source === 'wikipedia_en_pt' || wikiResult.translatedFromEn);
    const isWikt = Boolean(wikiResult.source === 'wikcionario_pt' || /\(Wikcionário\)/i.test(wikiResult.title || ''));
    const srcTag = isEnTranslated ? 'wikipedia_en_pt' : isWikt ? 'wikcionario_pt' : 'wikipedia_pt';
    const srcLabel = isEnTranslated
      ? `Wikipédia em inglês traduzida automaticamente para português (${wikiResult.title})`
      : isWikt
        ? `Wikcionário em português (${wikiResult.title})`
        : `Wikipédia em português (${wikiResult.title})`;
    const linkNote = wikiResult.url ? `\n\n*Fonte: ${srcLabel}.*` : `\n\n*Fonte: ${srcLabel}.*`;
    return finish(
      `**${wikiResult.title}**\n\n${wikiResult.extract}${linkNote}`,
      srcTag,
      [`Me conta mais curiosidades`, `Resume isso em 3 pontos`, 'Vamos estudar outro tema'],
      {
        title: isEnTranslated
          ? `Wikipédia EN traduzida p/ PT-BR: "${wikiResult.title}"`
          : isWikt
            ? `Consulta no Wikcionário PT-BR: "${wikiResult.title}"`
            : `Consulta na Wikipédia PT-BR: "${wikiResult.title}"`,
        detail: isEnTranslated
          ? 'Tema não encontrado em português — traduzido automaticamente do inglês e salvo para consultas futuras.'
          : 'Resumo factual em português recuperado com sucesso e pronto para estudo.',
      }
    );
  }

  // 11. Conversa pessoal empática & contextual ("eu tenho uma irmã", "ganhei um cachorro", "estou cansado")
  const personal = buildPersonalReply(raw, norm, morph);
  if (personal) {
    return finish(
      personal.reply,
      'conversa_neural_pessoal',
      personal.quickReplies,
      {
        title: 'Compreensão de contexto pessoal',
        detail: `Relações detectadas na frase: ${morph.domains.join(', ') || 'diálogo direto'}.`,
      }
    );
  }

  // 12. Definição de termo isolado no dicionário SQLite externo (para entender TODAS as palavras!)
  if (morph.words.length === 1 && morph.words[0].domain === 'dicionario') {
    const w = morph.words[0];
    return finish(
      `Entendi a palavra **"${w.raw}"**!\n- **Significado:** ${w.meaning}\n- ${w.note}\n\nQuer usar essa palavra em uma frase, saber a origem ou conversar sobre ela?`,
      'dicionario_pt',
      [`Me conta uma história com "${w.raw}"`, 'Explica outra palavra']
    );
  }

  // 13. Fallback inteligente, transparente e específico sobre AS PALAVRAS DA FRASE (nunca troca de assunto!)
  const contentWords = morph.words.filter((w) => !['artigo', 'pronome_1s', 'pronome_2s', 'negacao', 'afirmacao'].includes(w.domain));
  const focusLabel = contentWords.length
    ? contentWords.map((w) => `**${w.raw}**`).slice(0, 4).join(', ')
    : `**"${raw}"**`;
  const dictHits = morph.words.filter((w) => w.domain === 'dicionario' || w.domain.startsWith('verbo:'));
  const vocabNote = dictHits.length
    ? `\n\nO que reconheci nas palavras que você usou:\n${dictHits.slice(0, 4).map((w) => `- **${w.raw}** (${w.lemma !== w.normalized ? `de *${w.lemma}* · ` : ''}${w.pos}): ${w.meaning}`).join('\n')}`
    : '';
  const wikiHint = extractEncyclopediaQuery(raw);

  return finish(
    `Analisei sua mensagem sobre ${focusLabel}${wikiHint ? ` (identifiquei o tema **"${wikiHint}"**)` : ''} — ainda não encontrei um artigo pronto offline para esse ponto exato${wikiHint ? ' e a consulta à Wikipédia não retornou resumo agora' : ''}, mas quero acertar com você!${vocabNote}\n\nMe diz rapidinho: você quer **explicação para estudo**, **curiosidades/história** sobre isso ou **conversar sobre sua opinião/experiência**?`,
    'raciocinio_contextual',
    wikiHint
      ? [`Pesquisa "${wikiHint}" na Wikipédia`, `Explica "${wikiHint}" simples`, 'Me conta uma curiosidade']
      : ['Quero estudar um assunto', 'Conta uma história', 'Resolve um cálculo', 'Me explica uma palavra'],
    {
      title: 'Raciocínio honesto (sem trocar de assunto)',
      detail: `Não inventei tema diferente; usei a análise real de ${morph.words.length} palavra(s) da frase.`,
    }
  );
}
