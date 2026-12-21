import type { ConversationMemory, GenerationPlan, ThinkingStep } from '../types';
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
  const lastAction = memory?.actions.length ? memory.actions[memory.actions.length - 1] : null;
  const memoryContextLine = lastAction
    ? `\n*(Lembro que o último passo foi: **${lastAction.summary}**${lastAction.detail ? ` — ${lastAction.detail}` : ''}.)*`
    : memory?.currentGoal
      ? `\n*(Lembro que nosso foco atual é: **${memory.currentGoal}**.)*`
      : '';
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
    ? ` (pelo grafo de palavras, liguei isso a: ${graphHintWords.join(', ')})`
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

  const isShooterActive = Boolean(
    activePlan && /\b(space\s*invaders|defesa\s+espacial|tiro|shooter)\b/i.test(activeHaystack)
  );

  // Se existe um JOGO aberto — responde focado em modificar aquele jogo!
  if (isGameActive && activePlan) {
    const reply = isShooterActive
      ? pickFreshReply(
          [
            `${namePrefix}entendi as palavras ${wordListText}${correctionsNote}${graphNote}, mas não vou trocar nem apagar **"${activePlan.customTitle}"**! Me diz como quer ajustar seu jogo de tiro: **cor do tiro/fundo**, **tiro duplo/triplo**, **tiro rápido/auto-tiro**, **mais inimigos**, **chefe (boss)**, **vidas/escudo** ou **velocidade**?${memoryContextLine}`,
            `${namePrefix}li ${wordListText}${correctionsNote}${graphNote} mantendo **"${activePlan.customTitle}"** intacto. Pra eu mexer direto no código do jogo sem fazer algo nada a ver: o que exatamente deve mudar (cor, arma, inimigos, boss, velocidade ou vidas)?${memoryContextLine}`,
          ],
          recentReplies
        )
      : pickFreshReply(
          [
            `${namePrefix}entendi as palavras ${wordListText}${correctionsNote}${graphNote}, mas não vou apagar **"${activePlan.customTitle}"**! Quer alterar **cor/fundo**, adicionar **final de chegada**, mexer na **dificuldade/velocidade**, colocar **vidas/escudo**, **botão de pausa** ou efeitos como **chuva/neve/estrelas**?${memoryContextLine}`,
            `${namePrefix}li ${wordListText}${correctionsNote}${graphNote} pensando no jogo **"${activePlan.customTitle}"**. Pra eu alterar exatamente o que você imaginou (sem inventar errado): qual comportamento isso deve ter — pontuação, obstáculo, visual ou vitória?${memoryContextLine}`,
          ],
          recentReplies
        );
    return {
      reply,
      quickReplies: isShooterActive
        ? ['Tiro vermelho', 'Tiro duplo', 'Coloca chefe (boss)', 'Mais rápido']
        : ['Coloca final de chegada', 'Coloca 3 vidas', 'Coloca chuva no jogo', 'Adiciona botão de pausa'],
      thinkingSteps: [
        { step: 1, title: 'Análise contextual (jogo ativo)', detail: `Palavras-chave: ${wordListText}. Neural: ${nnTopLabel || 'n/a'} (${(nnProb * 100).toFixed(1)}%). ${elapsed} ms.` },
      ],
    };
  }

  // Se existe um SITE/APP aberto — responde focado em editar/expandir aquele projeto!
  if (activePlan) {
    const unknownNote = unknownWords.length
      ? ` (não achei **${unknownWords.join(', ')}** no meu vocabulário de 261 mil palavras — é nome próprio ou gíria?)`
      : '';
    const reply = pickFreshReply(
      [
        `${namePrefix}entendi que você falou sobre ${wordListText}${correctionsNote}${graphNote}${unknownNote} enquanto estamos em **"${activePlan.customTitle}"**. Você quer que eu **adicione isso como uma nova seção**, **troque algum texto**, **mude as cores/estilo** ou é um assunto separado?${memoryContextLine}`,
        `${namePrefix}anotado: ${wordListText}${correctionsNote}${graphNote}${unknownNote}. Em **"${activePlan.customTitle}"**, eu consigo adicionar seções (carta, linha do tempo, galeria de fotos, quiz, contador), inserir frases/datas ou mudar o visual. Como exatamente você quer aplicar isso?${memoryContextLine}`,
      ],
      recentReplies
    );
    return {
      reply,
      quickReplies: ['Adiciona galeria de fotos', 'Adiciona linha do tempo', 'O que já fizemos?', 'Muda o tema para escuro'],
      thinkingSteps: [
        { step: 1, title: 'Análise contextual (projeto ativo)', detail: `Palavras-chave: ${wordListText}. ${unknownWords.length} termo(s) fora do vocabulário. ${elapsed} ms.` },
      ],
    };
  }

  // Sem projeto aberto — responde especificamente sobre as palavras do usuário e convida a criar sob medida!
  const unknownNote = unknownWords.length
    ? `\nNotei que ${unknownWords.length === 1 ? `a palavra **"${unknownWords[0]}"**` : `as palavras **${unknownWords.join(', ')}**`} não aparece no meu vocabulário oficial (pode ser nome próprio, marca ou gíria nova) — se for o nome do seu projeto ou de alguém, é só avisar!`
    : '';

  const reply = pickFreshReply(
    [
      `${namePrefix}analisei ${wordListText}${correctionsNote}${graphNote}.${unknownNote}${memoryContextLine}\nPra te ajudar exatamente do jeito que você quer (sem nada pronto/genérico), me diz: você quer **criar um site/app personalizado sobre isso**, **fazer um jogo** ou **conversar/tirar uma dúvida**?`,
      `${namePrefix}entendi os pontos ${wordListText}${correctionsNote}${graphNote}.${unknownNote}${memoryContextLine}\nSe a ideia for montar uma página com esse tema, me conta **pra quem é**, **o que você quer colocar dentro** e **qual estilo prefere** que eu já preparo tudo sob medida — ou me explica mais se for outra coisa!`,
      `${namePrefix}peguei a ideia de ${wordListText}${correctionsNote}${graphNote}.${unknownNote}${memoryContextLine}\nNão vou chutar resposta vaga: qual resultado você espera agora — explicação detalhada, um projeto web personalizado ou uma alteração específica?`,
    ],
    recentReplies
  );

  return {
    reply,
    quickReplies: ['Quero um site', 'Hello World em HTML', 'Faz jogo do dino'],
    thinkingSteps: [
      {
        step: 1,
        title: 'Compositor semântico anti-repetição',
        detail: `Tokens centrais: ${wordListText}. Neural top: ${nnTopLabel || 'n/a'} (${(nnProb * 100).toFixed(1)}%). Vocabulário checado em ${elapsed} ms.`,
      },
    ],
  };
}
