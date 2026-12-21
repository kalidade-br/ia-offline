import type { ConversationMemory, GenerationPlan, PendingAction, ThinkingStep } from '../types';
import { ForjaDatabase, normalizePt } from './sqliteStore';
import type { ParsedSentence } from './ptWordParser';
import type { DeepUnderstandingResult } from './ptDeepResolver';
import type { DeepGraphInsight } from './deepDbReasoner';
import { getFact } from './conversationMemory';

const STOP_WORDS = new Set([
  'o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'de', 'do', 'da', 'dos', 'das',
  'em', 'no', 'na', 'nos', 'nas', 'por', 'para', 'pra', 'pro', 'com', 'sem', 'e', 'ou',
  'mas', 'que', 'se', 'eu', 'voce', 'vc', 'tu', 'ele', 'ela', 'nos', 'meu', 'minha',
  'seu', 'sua', 'isso', 'isto', 'esse', 'essa', 'aquele', 'aquela', 'ta', 'to', 'esta',
  'estou', 'foi', 'ser', 'ter', 'vai', 'vou', 'ja', 'nao', 'sim', 'bem', 'mal', 'muito',
  'mais', 'menos', 'ai', 'ae', 'aqui', 'la', 'ali', 'ate', 'sobre', 'como', 'quando',
  'onde', 'qual', 'quais', 'por', 'porque', 'pq', 'tipo', 'coisa', 'algo',
  'deve', 'pode', 'preciso', 'precisa', 'quero', 'queria', 'consegue', 'conseguir',
  'faz', 'fazer', 'faca', 'deixa', 'deixar', 'coloca', 'colocar', 'bota', 'botar',
  'tira', 'tirar', 'muda', 'mudar', 'troca', 'trocar', 'fica', 'ficar', 'agora',
  'depois', 'antes', 'mesmo', 'certo', 'verdade', 'claro', 'beleza', 'blz', 'ok',
  'okay', 'show', 'top', 'bora', 'manda', 'jeito', 'modo', 'forma', 'parte', 'lugar',
  'tela', 'aqui', 'todo', 'toda', 'todos', 'todas', 'tudo', 'nada', 'ainda', 'entao',
  'favor', 'pfv', 'pf', 'pra', 'pro', 'num', 'numa', 'esse', 'essa', 'esses', 'essas',
  'aquele', 'aquela', 'dele', 'dela', 'deles', 'delas', 'nele', 'nela', 'comigo',
]);

export function pickFreshReply(candidates: string[], recentReplies: string[]): string {
  if (candidates.length === 0) return '';
  if (candidates.length === 1) return candidates[0];

  const normalizedRecent = recentReplies.slice(-8).map((r) => normalizePt(r).slice(0, 90));
  const unseen = candidates.filter((c) => {
    const nc = normalizePt(c).slice(0, 90);
    return !normalizedRecent.some((prev) => prev === nc || (prev.length > 25 && nc.startsWith(prev.slice(0, 25))));
  });
  if (unseen.length > 0) {
    return unseen[Math.floor(Math.random() * unseen.length)];
  }
  return candidates[Math.floor(Date.now() % candidates.length)];
}

export interface SmartReplyOutput {
  reply: string;
  quickReplies?: string[];
  pendingAction?: PendingAction | null;
  thinkingSteps: ThinkingStep[];
}

export function buildIntelligentFallback(
  db: ForjaDatabase,
  rawTrimmed: string,
  norm: string,
  parsed: ParsedSentence,
  deep: DeepUnderstandingResult,
  activePlan: GenerationPlan | null,
  recentReplies: string[],
  nnTopLabel: string | null,
  nnProb: number,
  t0: number,
  memory: ConversationMemory | null = null,
  graph: DeepGraphInsight | null = null
): SmartReplyOutput {
  const userName = getFact(memory, 'user_name')?.value;
  const namePrefix = userName ? `${userName}, ` : '';
  const graphHintWords = graph
    ? Array.from(
        new Set(
          graph.connections
            .filter((c) => !c.dst_word.startsWith('bp_') && !c.dst_word.startsWith('domain_') && !c.dst_word.startsWith('feat_') && c.rel_type !== 'lema')
            .map((c) => c.dst_word)
        )
      ).slice(0, 3)
    : [];
  const graphNote = graphHintWords.length
    ? ` (${graphHintWords.join(', ')})`
    : '';

  // 1. Verifica emoções / estado do usuário / conversa humana
  if (/\b(triste|desanimad[ao]|chatead[ao]|mal\s+hoje|cansad[ao]|estressad[ao]|sono|tedio|entediad[ao]|sozinh[ao])\b/.test(norm)) {
    const reply = pickFreshReply(
      [
        `Poxa${userName ? ` ${userName}` : ''}, sinto muito que você esteja se sentindo assim agora. Quer conversar um pouco, ouvir uma curiosidade ou criar algo leve e divertido juntos (tipo um joguinho ou uma página com boas mensagens)?`,
        'Dias pesados acontecem mesmo. Se quiser espairecer, me chama pra bater papo, pedir uma piada/palavra rara ou montar alguma ideia criativa no seu ritmo.',
        'Entendi. Quando a cabeça tá cheia ajuda descansar um pouco ou focar numa coisa leve — quer uma distração rápida ou prefere me contar o que aconteceu?',
      ],
      recentReplies
    );
    return {
      reply,
      quickReplies: ['Me conta uma curiosidade', 'Me ensina uma palavra rara', 'Faz jogo do dino'],
      thinkingSteps: [
        { step: 1, title: 'Leitura emocional', detail: 'Detectado estado emocional/cansaço na frase; resposta empática sem repetição.' },
      ],
    };
  }

  if (/\b(feliz|animad[ao]|apaixonad[ao]|empolgad[ao]|otimo\s+dia|dia\s+bom|consegui)\b/.test(norm)) {
    const reply = pickFreshReply(
      [
        'Que notícia boa! Adoro quando o clima tá assim. O que você quer criar ou comemorar agora?',
        'Boa demais! Aproveita essa energia — quer transformar isso em algum projeto legal ou site personalizado?',
      ],
      recentReplies
    );
    return {
      reply,
      quickReplies: ['Me conta sobre um projeto', 'Quero um site', 'Faz jogo do dino'],
      thinkingSteps: [
        { step: 1, title: 'Leitura emocional', detail: 'Detectado sentimento positivo na frase.' },
      ],
    };
  }

  // 2. Pergunta sobre opinião / preferência / comparação aberta
  if (/\b(o\s+que\s+voce\s+acha|voce\s+acha|qual\s+melhor|qual\s+e\s+melhor|voce\s+prefere|voce\s+gosta)\b/.test(norm)) {
    const contentWords = parsed.words
      .filter((w) => !STOP_WORDS.has(w.normalized) && w.normalized.length >= 3)
      .map((w) => w.raw);
    const topic = contentWords.length ? `**${contentWords.slice(0, 4).join(' ')}**` : 'isso';
    const reply = pickFreshReply(
      [
        `Sobre ${topic}: depende muito do objetivo que você quer alcançar! Se for visual limpo e direto, prefiro algo minimalista e bem organizado; se for pra surpreender alguém, vale caprichar em detalhes pessoais e interativos. Qual direção combina mais com o que você imaginou?`,
        `Na prática, ${topic} fica muito melhor quando tem identidade própria em vez de parecer modelo pronto. Me conta que sensação você quer passar (sério, divertido, romântico, moderno) que eu te ajudo a decidir!`,
      ],
      recentReplies
    );
    return {
      reply,
      thinkingSteps: [
        { step: 1, title: 'Resposta opinativa contextual', detail: `Tópico extraído das palavras: ${contentWords.join(', ') || 'geral'}.` },
      ],
    };
  }

  // 3. Análise profunda palavra por palavra das palavras-chave digitadas
  const keyWords = parsed.words.filter(
    (w) => !STOP_WORDS.has(w.normalized) && w.normalized.length >= 3
  );

  // Busca definições reais em pt_dictionary ou confirmação em pt_vocab
  const knownDefs: string[] = [];
  const unknownWords: string[] = [];

  for (const kw of keyWords.slice(0, 5)) {
    try {
      const def = db.queryRows<{ word: string; definition: string }>(
        'SELECT word, definition FROM pt_dictionary WHERE normalized = ? LIMIT 1',
        [kw.normalized]
      )[0];
      if (def) {
        knownDefs.push(`**${def.word}** (${def.definition.slice(0, 90)}${def.definition.length > 90 ? '…' : ''})`);
        continue;
      }
      const inVocab = db.queryRows<{ word: string }>(
        'SELECT word FROM pt_vocab WHERE normalized = ? LIMIT 1',
        [kw.normalized]
      )[0];
      const knownInMemory = Boolean(
        memory?.entities.some((e) => normalizePt(e) === kw.normalized)
      );
      if (!inVocab && !knownInMemory && kw.role === 'CONTENT' && !/\d/.test(kw.normalized)) {
        unknownWords.push(kw.raw);
      }
    } catch {
      // ignora erro de consulta pontual
    }
  }

  const activeHaystack = activePlan
    ? `${activePlan.blueprintId} ${activePlan.customTitle}`.replace(/_/g, ' ')
    : '';
  const isGameActive = Boolean(
    activePlan &&
      /\b(dino|snake|cobrinha|flappy|pong|breakout|space|invaders|2048|hangman|forca|mines|minesweeper|campo|memory|memoria|tictactoe|tic\s*tac\s*toe|velha|rps|jokenpo|tiro|nave|shooter)\b/i.test(
        activeHaystack
      )
  );

  const wordListText = keyWords.length
    ? keyWords.slice(0, 6).map((w) => `"${w.raw}"`).join(', ')
    : `"${rawTrimmed}"`;

  const correctionsNote = deep.corrections.length
    ? ` (li ${deep.corrections.map((c) => `"${c.original}" como "${c.corrected}"`).join(', ')})`
    : '';

  const elapsed = Math.max(1, Math.round(performance.now() - t0));

  // Se há definição erudita direta para uma das palavras
  if (knownDefs.length > 0 && norm.split(/\s+/).length <= 5) {
    return {
      reply: `Encontrei no meu dicionário: ${knownDefs.join(' · ')}.\nQuer que eu explique mais a fundo, use isso em um site/texto ou me diga o que você quer fazer com essa ideia?`,
      thinkingSteps: [
        { step: 1, title: 'Lookup semântico + dicionário', detail: `${knownDefs.length} definição(ões) encontrada(s) em ${elapsed} ms.` },
      ],
    };
  }

  const is3DActive = Boolean(
    activePlan &&
      (activePlan.blueprintId.startsWith('three_') || /\b(3d|three\.?js)\b/i.test(activeHaystack))
  );
  const isShooterActive = Boolean(
    activePlan && /\b(space\s*invaders|defesa\s+espacial|tiro|shooter)\b/i.test(activeHaystack)
  );

  // Se existe um JOGO aberto — responde de forma natural e direta sobre o jogo!
  if ((isGameActive || is3DActive) && activePlan) {
    const reply = is3DActive
      ? pickFreshReply(
          [
            `${namePrefix}tô com **"${activePlan.customTitle}"** aberto em **Three.js 3D**. Posso mudar o **clima/luz** (noite neon, dia, pôr do sol), **câmera** (1ª pessoa, 3ª pessoa, de cima), **cores**, **velocidade**, **chuva/neve/estrelas**, **boss**, **mais inimigos** ou **botões de movimento na tela**!`,
            `${namePrefix}mantenho seu jogo 3D **"${activePlan.customTitle}"** intacto. Quer ajustar câmera, iluminação, cor do jogador/chão/céu, velocidade, gravidade/pulo ou adicionar chefe (boss)?`,
          ],
          recentReplies
        )
      : isShooterActive
      ? pickFreshReply(
          [
            `${namePrefix}mantenho **"${activePlan.customTitle}"** aberto sem apagar nada. Você pode me pedir direto, por exemplo: **botões de movimento embaixo** (ou no canto que quiser), **cor do tiro/fundo**, **tiro duplo/triplo**, **tiro rápido**, **mais inimigos**, **chefe (boss)** ou **vidas/escudo**!`,
            `${namePrefix}não mexi em nada de **"${activePlan.customTitle}"** ainda pra não errar o que você imaginou. Quer adicionar **controles na tela** (ex.: esquerda/direita e atirar no canto inferior), mudar **cores/tiro**, colocar **boss** ou alterar **velocidade/inimigos**?`,
          ],
          recentReplies
        )
      : pickFreshReply(
          [
            `${namePrefix}mantenho **"${activePlan.customTitle}"** intacto. Posso ativar **câmera em 1ª/3ª pessoa ou visão de cima**, deixar de **noite com neon**, colocar **botões de movimento na tela**, **final de chegada**, **vidas/escudo**, **chefe (boss)**, **pausa**, **super bomba** ou **chuva/estrelas**. O que quer ajustar?`,
            `${namePrefix}me diz certinho como quer mudar **"${activePlan.customTitle}"** — câmera, noite neon, controles na tela, velocidade, dificuldade, cor, vidas, boss ou efeitos visuais — que eu aplico direto no código sem apagar seu jogo.`,
          ],
          recentReplies
        );
    return {
      reply,
      quickReplies: is3DActive
        ? ['Deixa de noite com neon', 'Câmera em primeira pessoa', 'Coloca chuva', 'Coloca chefe (boss)']
        : isShooterActive
        ? ['Adiciona botões de movimento embaixo', 'Tiro vermelho', 'Tiro duplo', 'Coloca chefe (boss)']
        : ['Câmera em primeira pessoa', 'Adiciona botões de movimento embaixo', 'Coloca final de chegada', 'Coloca 3 vidas'],
      thinkingSteps: [
        { step: 1, title: is3DActive ? 'Análise contextual (jogo 3D ativo)' : 'Análise contextual (jogo ativo)', detail: `Jogo ativo: "${activePlan.customTitle}". Neural: ${nnTopLabel || 'n/a'} (${(nnProb * 100).toFixed(1)}%). ${elapsed} ms.` },
      ],
    };
  }

  // Se existe um SITE/APP aberto — responde de forma natural, sem repetir o mesmo menu robótico!
  if (activePlan) {
    const isNoChange = /\b(nao\s+precisa\s+mudar|deixa\s+como\s+esta|deixa\s+assim|esta\s+otimo|ta\s+otimo|ta\s+bom\s+assim|nada\s+nao)\b/.test(norm);
    if (isNoChange) {
      return {
        reply: `${namePrefix}beleza, não alterei nada em **"${activePlan.customTitle}"** — mantive exatamente como está. Se quiser mudar alguma coisa depois, é só falar!`,
        quickReplies: ['Deixa só escrito "Olá!"', 'Muda a cor do texto para preto', 'Fundo preto', 'Desfaz'],
        thinkingSteps: [
          { step: 1, title: 'Confirmação sem alteração', detail: `Usuário pediu para manter "${activePlan.customTitle}" intacto. ${elapsed} ms.` },
        ],
      };
    }

    const isFrustrated = /\b(meu\s+deus|aff+|caramba|putz|burra?|nao\s+entendeu|nao\s+e\s+isso|errado|nossa|que\s+saco|pelo\s+amor|odio|raiva|porra|merda|pior|desist|nao\s+sabe\s+nada)\b/.test(norm);
    if (isFrustrated) {
      return {
        reply: `${namePrefix}foi mal mesmo por não ter acertado antes! Me diz direto o que quer mudar em **"${activePlan.customTitle}"** (ou clica numa opção abaixo que já faço na hora):`,
        quickReplies: ['Trocar o texto', 'Mudar a cor do texto', 'Centralizar o texto', 'Deixar somente o texto', 'Desfaz'],
        pendingAction: {
          kind: 'choice',
          prompt: '',
          summary: `O que mudar em "${activePlan.customTitle}"?`,
          hint: 'Clique em uma opção ou responda o número (1 a 4) — ou escreva direto o que quer',
          options: [
            { label: 'Trocar o texto escrito', slot: 'replace_all_text' },
            { label: 'Mudar a cor do texto', slot: 'text_color' },
            { label: 'Centralizar o texto', prompt: 'centraliza o texto' },
            { label: 'Deixar somente o texto', prompt: 'deixa somente o texto' },
          ],
          timestamp: Date.now(),
        },
        thinkingSteps: [
          { step: 1, title: 'Recuperação de conversa', detail: `Frustração/correção detectada; oferecendo ações diretas e clicáveis. ${elapsed} ms.` },
        ],
      };
    }

    const reply = pickFreshReply(
      [
        `${namePrefix}não tive certeza exata do que você quer mudar em **"${activePlan.customTitle}"**. Escolhe aqui (pode clicar ou responder 1, 2, 3 ou 4) — ou escreve direto o novo texto/estilo:`,
        `${namePrefix}pra eu acertar na mosca em **"${activePlan.customTitle}"**, qual desses ajustes você quer?`,
      ],
      recentReplies
    );
    return {
      reply,
      quickReplies: ['Trocar o texto', 'Mudar a cor do texto', 'Centralizar o texto', 'Fundo preto'],
      pendingAction: {
        kind: 'choice',
        prompt: '',
        summary: `Qual ajuste em "${activePlan.customTitle}"?`,
        hint: 'Clique em uma opção ou responda 1, 2, 3 ou 4',
        options: [
          { label: 'Trocar o texto escrito', slot: 'replace_all_text' },
          { label: 'Mudar a cor do texto', slot: 'text_color' },
          { label: 'Centralizar o texto', prompt: 'centraliza o texto' },
          { label: 'Deixar fundo preto', prompt: 'fundo preto' },
        ],
        timestamp: Date.now(),
      },
      thinkingSteps: [
        { step: 1, title: 'Análise contextual (projeto ativo)', detail: `Projeto ativo: "${activePlan.customTitle}". ${elapsed} ms.` },
      ],
    };
  }

  // Sem projeto aberto — responde direto, sem jargão robótico!
  const unknownNote = unknownWords.length
    ? `\n(Se **${unknownWords.join(', ')}** for nome próprio ou marca, pode usar normalmente!)`
    : '';

  const reply = pickFreshReply(
    [
      `${namePrefix}entendi a ideia${graphNote}.${unknownNote}\nVocê quer que eu **crie um site ou página** com isso, **faça um jogo** ou **comece um Hello World**?`,
      `${namePrefix}me diz o que você quer construir com ${wordListText}${correctionsNote}${unknownNote} — só clicar numa opção ou mandar o comando:`,
      `${namePrefix}pra eu acertar de primeira sem inventar nada pronto: o que você quer fazer agora com isso?`,
    ],
    recentReplies
  );

  return {
    reply,
    quickReplies: ['Quero um site', 'Hello World em HTML', 'Faz jogo do dino'],
    pendingAction: {
      kind: 'choice',
      prompt: '',
      summary: 'O que você quer criar?',
      hint: 'Clique em uma opção ou responda 1, 2 ou 3',
      options: [
        { label: `Criar site sobre "${rawTrimmed.slice(0, 26)}"`, prompt: `cria um site sobre ${rawTrimmed.slice(0, 80)}` },
        { label: 'Hello World em HTML', prompt: 'hello world em html' },
        { label: 'Faz jogo do dino chrome', prompt: 'faz jogo do dino chrome' },
      ],
      timestamp: Date.now(),
    },
    thinkingSteps: [
      {
        step: 1,
        title: 'Compositor semântico anti-repetição',
        detail: `Tokens centrais: ${wordListText}. Neural top: ${nnTopLabel || 'n/a'} (${(nnProb * 100).toFixed(1)}%). Vocabulário checado em ${elapsed} ms.`,
      },
    ],
  };
}
