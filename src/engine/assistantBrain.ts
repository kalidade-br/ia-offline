import type {
  ChatMessage,
  ConversationMemory,
  GeneratedFiles,
  GenerationPlan,
  OutputMode,
  PendingBrief,
  ThinkingStep,
} from '../types';
import { ForjaDatabase, normalizePt } from './sqliteStore';
import { trySolveMathOrUnit } from './mathEngine';
import { localNN } from './neuralNet';
import {
  injectFeatureModulesIntoFiles,
  parsePortugueseSentence,
} from './ptWordParser';
import { deepUnderstandInput } from './ptDeepResolver';
import {
  buildBriefQuestion,
  createInitialBrief,
  detectBriefKind,
  extractSlotsIntoBrief,
  isBriefCancel,
  isBuildConfirmation,
  shouldBuildNowFromBrief,
  synthesizeFromBrief,
} from './briefingEngine';
import { trySmartLivePatch } from './liveCodePatcher';
import { buildIntelligentFallback, pickFreshReply } from './smartResponder';
import { analyzeWithWordGraph } from './deepDbReasoner';
import {
  applyMemoryToBrief,
  buildMemoryThinkingStep,
  extractMemoryFromUserMessage,
  handleMemoryQuery,
  inferPendingActionFromReply,
  rebuildMemoryFromMessages,
  recordActionInMemory,
  recordAssistantTurnInMemory,
  resolveInlineMemoryRefs,
  setPendingAction,
} from './conversationMemory';
import {
  computeLineDiff,
  inspectCode,
  lookupWebStandard,
  processDevIaRequest,
  splitCompoundInstructions,
} from '../../api/_devIaCore.js';
import { wrapScriptAsArtifact } from './scriptArtifactHelper';

interface DictionaryRow {
  word: string;
  rarity: string;
  definition: string;
  synonyms: string;
}

interface ChatIntentRow {
  intent_key: string;
  patterns: string;
  category: string;
  responses_json: string;
}

interface KnowledgeRow {
  category: string;
  term: string;
  description: string;
}

export interface PalettePreset {
  id: string;
  name: string;
  isDark: boolean;
  primary: string;
  accent: string;
  bg: string;
  surface: string;
  text: string;
}

const PALETTE_PRESETS: PalettePreset[] = [
  { id: 'basic', name: 'Básico (Padrão)', isDark: false, primary: '#27272a', accent: '#52525b', bg: '#f4f4f5', surface: '#ffffff', text: '#18181b' },
  { id: 'light', name: 'Claro Minimalista', isDark: false, primary: '#2563eb', accent: '#0ea5e9', bg: '#f8fafc', surface: '#ffffff', text: '#0f172a' },
  { id: 'dark', name: 'Modo Noturno', isDark: true, primary: '#38bdf8', accent: '#6366f1', bg: '#0f172a', surface: '#1e293b', text: '#f1f5f9' },
  { id: 'classic', name: 'Clássico Editorial', isDark: false, primary: '#1d4ed8', accent: '#334155', bg: '#fafaf9', surface: '#ffffff', text: '#1c1917' },
  { id: 'sepia', name: 'Sépia Leitura', isDark: false, primary: '#92400e', accent: '#b45309', bg: '#f5efe6', surface: '#fffdf8', text: '#3f2d1c' },
  { id: 'pastel', name: 'Pastel Suave', isDark: false, primary: '#db2777', accent: '#6366f1', bg: '#fdf2f8', surface: '#ffffff', text: '#3b0764' },
  { id: 'retro', name: 'Retrô Vintage', isDark: false, primary: '#b45309', accent: '#0f766e', bg: '#fef3c7', surface: '#fffbeb', text: '#451a03' },
  { id: 'gold', name: 'Dourado Luxo', isDark: true, primary: '#eab308', accent: '#f59e0b', bg: '#111827', surface: '#1f2937', text: '#fefce8' },
  { id: 'coffee', name: 'Café Quente', isDark: false, primary: '#6f4e37', accent: '#b08968', bg: '#f5ebe0', surface: '#fffcf7', text: '#3d2b1f' },
  { id: 'dracula', name: 'Drácula Dark', isDark: true, primary: '#bd93f9', accent: '#ff79c6', bg: '#282a36', surface: '#44475a', text: '#f8f8f2' },
  { id: 'nord', name: 'Nord Frio', isDark: true, primary: '#88c0d0', accent: '#5e81ac', bg: '#2e3440', surface: '#3b4252', text: '#eceff4' },
  { id: 'emerald', name: 'Verde Esmeralda', isDark: false, primary: '#059669', accent: '#10b981', bg: '#f0fdf4', surface: '#ffffff', text: '#064e3b' },
  { id: 'ocean', name: 'Azul Oceano', isDark: false, primary: '#0284c7', accent: '#06b6d4', bg: '#f0f9ff', surface: '#ffffff', text: '#0c4a6e' },
  { id: 'sunset', name: 'Pôr do Sol', isDark: false, primary: '#ea580c', accent: '#f59e0b', bg: '#fff7ed', surface: '#ffffff', text: '#431407' },
  { id: 'rose', name: 'Rosa Moderno', isDark: false, primary: '#e11d48', accent: '#f43f5e', bg: '#fff1f2', surface: '#ffffff', text: '#4c0519' },
  { id: 'violet', name: 'Violeta Studio', isDark: false, primary: '#7c3aed', accent: '#a855f7', bg: '#faf5ff', surface: '#ffffff', text: '#2e1065' },
  { id: 'amber', name: 'Âmbar Quente', isDark: false, primary: '#d97706', accent: '#f59e0b', bg: '#fffbeb', surface: '#ffffff', text: '#451a03' },
  { id: 'slate', name: 'Grafite Executivo', isDark: false, primary: '#1e293b', accent: '#475569', bg: '#f8fafc', surface: '#ffffff', text: '#0f172a' },
  { id: 'forest', name: 'Floresta Noturna', isDark: true, primary: '#22c55e', accent: '#14b8a6', bg: '#052e16', surface: '#064e3b', text: '#ecfdf5' },
  { id: 'cyber', name: 'Neon Cyber', isDark: true, primary: '#06b6d4', accent: '#f43f5e', bg: '#09090b', surface: '#18181b', text: '#fafafa' },
];

const COLOR_HEX_MAP: Record<string, { name: string; primary: string; accent: string }> = {
  vermelho: { name: 'vermelho', primary: '#dc2626', accent: '#f97316' },
  vermelha: { name: 'vermelho', primary: '#dc2626', accent: '#f97316' },
  azul: { name: 'azul', primary: '#2563eb', accent: '#0ea5e9' },
  verde: { name: 'verde', primary: '#059669', accent: '#10b981' },
  roxo: { name: 'roxo', primary: '#7c3aed', accent: '#a855f7' },
  roxa: { name: 'roxo', primary: '#7c3aed', accent: '#a855f7' },
  violeta: { name: 'violeta', primary: '#7c3aed', accent: '#a855f7' },
  rosa: { name: 'rosa', primary: '#e11d48', accent: '#f472b6' },
  laranja: { name: 'laranja', primary: '#ea580c', accent: '#f59e0b' },
  amarelo: { name: 'amarelo', primary: '#d97706', accent: '#facc15' },
  amarela: { name: 'amarelo', primary: '#d97706', accent: '#facc15' },
  ciano: { name: 'ciano', primary: '#06b6d4', accent: '#38bdf8' },
  preto: { name: 'preto', primary: '#18181b', accent: '#52525b' },
  cinza: { name: 'cinza', primary: '#475569', accent: '#64748b' },
};

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function unquote(s: string): string {
  return s.trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
}

function applyCssToBoth(
  files: GeneratedFiles,
  transformCss: (css: string) => string
): GeneratedFiles {
  const newCss = transformCss(files.styleCss);
  const newSingle = files.singleHtml.replace(
    /<style>([\s\S]*?)<\/style>/i,
    (_, inner: string) => `<style>\n${transformCss(inner)}\n  </style>`
  );
  return {
    ...files,
    styleCss: newCss,
    singleHtml: newSingle,
  };
}

function replaceCssVar(css: string, name: string, value: string): string {
  const rx = new RegExp(`(--${name}\\s*:\\s*)([^;}\\n]+)`, 'i');
  if (rx.test(css)) return css.replace(rx, `$1${value}`);
  return css;
}

function injectBeforeBodyClose(html: string, snippet: string): string {
  if (html.includes('</body>')) {
    return html.replace('</body>', `${snippet}\n</body>`);
  }
  return `${html}\n${snippet}`;
}

function replaceVisibleText(
  source: string,
  from: string,
  to: string
): { next: string; count: number } {
  const escapedFrom = escapeRegExp(from);
  let count = 0;

  // Substitui apenas texto fora de tags HTML (preserva atributos, nomes de tags e Base64)
  const parts = source.split(/(<[^>]+>)/g);
  const updated = parts
    .map((part) => {
      if (part.startsWith('<') && part.endsWith('>')) {
        // Mantém <title> e atributos placeholder/title/alt sincronizados se tiverem o texto exato
        if (/^<[^>]*\b(placeholder|alt|title)=/i.test(part)) {
          return part.replace(new RegExp(escapedFrom, 'gi'), () => {
            count++;
            return to;
          });
        }
        return part;
      }
      if (part.includes('data:image/svg+xml;base64,')) return part;
      return part.replace(new RegExp(escapedFrom, 'gi'), () => {
        count++;
        return to;
      });
    })
    .join('');

  return { next: updated, count };
}

export type BrainOutcome =
  | {
      type: 'edit';
      reply: string;
      files: GeneratedFiles;
      plan: GenerationPlan;
      thinkingSteps: ThinkingStep[];
      quickReplies?: string[];
      pendingBrief?: PendingBrief | null;
      memory: ConversationMemory;
      bookmarklet?: string;
    }
  | {
      type: 'brief_build';
      reply: string;
      files: GeneratedFiles;
      plan: GenerationPlan;
      thinkingSteps: ThinkingStep[];
      pendingBrief: null;
      memory: ConversationMemory;
    }
  | {
      type: 'undo';
      reply: string;
      thinkingSteps: ThinkingStep[];
      pendingBrief?: PendingBrief | null;
      memory: ConversationMemory;
    }
  | {
      type: 'chat';
      reply: string;
      thinkingSteps: ThinkingStep[];
      quickReplies?: string[];
      pendingBrief?: PendingBrief | null;
      memory: ConversationMemory;
    }
  | {
      type: 'build';
      resolvedPrompt?: string;
      pendingBrief?: null;
      memory: ConversationMemory;
    };

type RawBrainOutcome = BrainOutcome extends infer T
  ? T extends { memory: ConversationMemory }
    ? Omit<T, 'memory'> & { memory?: ConversationMemory }
    : never
  : never;

export function routeUserMessage(
  db: ForjaDatabase,
  prompt: string,
  currentMode: OutputMode,
  activeFiles: GeneratedFiles | null,
  activePlan: GenerationPlan | null,
  canUndo: boolean,
  pendingBrief: PendingBrief | null = null,
  recentReplies: string[] = [],
  incomingMemory: ConversationMemory | null = null,
  historyMessages: ChatMessage[] = []
): BrainOutcome {
  const t0 = performance.now();
  const rawInput = prompt.trim();

  // Inicializa ou reconstrói a memória completa a partir das mensagens já existentes
  const baseMemory =
    incomingMemory ||
    (historyMessages.length > 0 ? rebuildMemoryFromMessages(historyMessages) : null);

  // Extrai novos fatos, nomes, preferências, datas e notas desta mensagem
  const { memory: extractedMemory, newlySaved } = extractMemoryFromUserMessage(
    baseMemory,
    rawInput,
    activePlan
  );

  // Resolve referências inline usando a memória (ex.: "coloca meu nome no rodapé")
  const inlineRef = resolveInlineMemoryRefs(rawInput, extractedMemory);
  const rawTrimmed = inlineRef.resolved;

  const deep = deepUnderstandInput(db, rawTrimmed);
  // Usa o texto corrigido/expandido (gírias + typos) para entendimento, mantendo aspas intactas
  const trimmed = deep.expandedText || rawTrimmed;
  const norm = normalizePt(trimmed);
  const nn = localNN.predict(db, trimmed);
  const parsed = parsePortugueseSentence(db, trimmed);
  const graph = analyzeWithWordGraph(db, trimmed, activeFiles);

  let nextMemory = extractedMemory;

  const memoryStep = buildMemoryThinkingStep(nextMemory, historyMessages.length);
  const refStep: ThinkingStep | null = inlineRef.usedNotes.length
    ? {
        step: 1,
        title: 'Referências da memória resolvidas',
        detail: inlineRef.usedNotes.join(' · '),
      }
    : null;
  const savedStep: ThinkingStep | null = newlySaved.length
    ? {
        step: 1,
        title: `Memória atualizada (+${newlySaved.length} fato(s))`,
        detail: newlySaved.map((f) => `${f.label}: ${f.value}`).join(' · '),
      }
    : null;

  const deepStep: ThinkingStep | null =
    deep.corrections.length > 0 || deep.synonyms.length > 0
      ? {
          step: 1,
          title: 'Compreensão profunda (gírias, ortografia e sinônimos)',
          detail: deep.summary,
        }
      : null;

  const nnStep: ThinkingStep | null = nn
    ? {
        step: 2,
        title: `Rede Neural Profunda (${nn.totalParams.toLocaleString('pt-BR')} parâmetros)`,
        detail: `${nn.architecture} · ${nn.activeFeatures} atributos ativos · ${nn.elapsedMs} ms → ${nn.top3
          .map((p) => `${p.label}: ${(p.probability * 100).toFixed(1)}%`)
          .join(' · ')}.`,
      }
    : null;

  const wordStep: ThinkingStep | null = parsed.words.length
    ? {
        step: 3,
        title: 'Análise palavra por palavra (português)',
        detail: parsed.summaryLine,
      }
    : null;

  const withNn = (steps: ThinkingStep[]): ThinkingStep[] => {
    const merged = [
      memoryStep,
      ...(refStep ? [refStep] : []),
      ...(savedStep ? [savedStep] : []),
      ...(deepStep ? [deepStep] : []),
      graph.thinkingStep,
      ...(nnStep ? [nnStep] : []),
      ...(wordStep ? [wordStep] : []),
      ...steps,
    ];
    return merged.map((s, idx) => ({ ...s, step: idx + 1 }));
  };

  // Wrapper interno para garantir que todo retorno carregue a memória atualizada
  const finalizeOutcome = (out: RawBrainOutcome): BrainOutcome => {
    let mem = out.memory ?? nextMemory;
    if (out.type === 'edit' && 'plan' in out) {
      let nextPlan = out.plan;
      if (activeFiles && !nextPlan.diff && !nextPlan.isScriptArtifact) {
        const beforeCode = nextPlan.isScriptArtifact
          ? activeFiles.scriptJs
          : activeFiles.singleHtml;
        const afterCode = nextPlan.isScriptArtifact
          ? out.files.scriptJs
          : out.files.singleHtml;
        const diff = computeLineDiff(beforeCode, afterCode);
        const review = inspectCode(
          afterCode,
          nextPlan.filename || (nextPlan.isScriptArtifact ? 'script.js' : 'index.html')
        );
        nextPlan = { ...nextPlan, diff, review };
      }
      out = { ...out, plan: nextPlan };
      const editDetail = out.thinkingSteps.find(
        (s) =>
          !/^(Memória|Referências|Grafo|Rede Neural|Análise palavra|Compreensão profunda|Contexto ativo|Persistência local)/i.test(
            s.title
          )
      )?.title;
      mem = recordActionInMemory(
        mem,
        { kind: 'edit', summary: `Editou "${nextPlan.customTitle}"`, detail: editDetail },
        `Trabalhando em "${nextPlan.customTitle}"`
      );
    } else if (out.type === 'brief_build' && 'plan' in out) {
      mem = recordActionInMemory(
        mem,
        { kind: 'brief', summary: `Construiu sob medida "${out.plan.customTitle}"`, detail: `Tema ${out.plan.theme.name}` },
        `Trabalhando em "${out.plan.customTitle}"`
      );
    } else if (out.type === 'undo') {
      mem = recordActionInMemory(mem, {
        kind: 'undo',
        summary: 'Desfez a última alteração',
        detail: activePlan ? `Em "${activePlan.customTitle}"` : undefined,
      });
    }
    if ('reply' in out && typeof out.reply === 'string') {
      mem = recordAssistantTurnInMemory(mem, out.reply);
      if (out.type === 'chat') {
        const inferred = inferPendingActionFromReply(out.reply, Boolean(activeFiles));
        mem = setPendingAction(mem, inferred);
      } else {
        mem = setPendingAction(mem, null);
      }
    } else if (out.type === 'build') {
      mem = setPendingAction(mem, null);
    }
    return { ...out, memory: mem } as BrainOutcome;
  };

  // 0a. Consultas e comandos diretos de MEMÓRIA ("o que você lembra?", "qual meu nome?", "lembra que...", "esquece tudo")
  const memQuery = handleMemoryQuery(
    nextMemory,
    newlySaved,
    rawInput,
    normalizePt(rawInput),
    historyMessages,
    activePlan,
    t0
  );
  if (memQuery) {
    nextMemory = memQuery.memory;
    const isClear = /esquece\s+tudo|limpa\s+(a\s+)?memoria|apaga\s+(a\s+)?memoria|zera\s+(a\s+)?memoria/.test(normalizePt(rawInput));
    return {
      type: 'chat',
      reply: memQuery.reply,
      quickReplies: memQuery.quickReplies,
      memory: isClear ? memQuery.memory : recordAssistantTurnInMemory(memQuery.memory, memQuery.reply),
      thinkingSteps: isClear
        ? memQuery.thinkingSteps
        : withNn(memQuery.thinkingSteps),
    };
  }

  // 0b. Confirmação conversacional ("isso", "sim", "pode", "bora", "manda", "exato", "ok"...)
  //     Se a assistente propôs uma ação antes (ex.: "quer que eu mude o texto para vermelho?"),
  //     executa NA HORA em vez de procurar "isso" no dicionário!
  const isBareConfirm =
    !pendingBrief &&
    /^(?:isso|isso\s+mesmo|eh\s+isso|e\s+isso|sim|s|ss|pode|pode\s+ser|pode\s+fazer|pode\s+aplicar|pode\s+mandar|pode\s+ir|faz|faz\s+isso|faca|faca\s+isso|bora|manda|manda\s+ver|manda\s+bala|manda\s+ai|ok|okay|beleza|blz|fechou|claro|com\s+certeza|exato|exatamente|aham|uhum|quero|quero\s+sim|concordo|confirmo|vai|vai\s+la|aplica|certo|perfeito|show|top|positiv[ao])(?:\s+(?:mesmo|sim|ai|por\s+favor|pfv|pf|agora|forja))?[.!?]*$/.test(
      norm
    );
  const isBareReject =
    !pendingBrief &&
    Boolean(nextMemory.pendingAction) &&
    /^(?:nao|n|agora\s+nao|deixa|deixa\s+quieto|cancela|cancelar|esquece|melhor\s+nao|nao\s+precisa|nop|nope)[.!?]*$/.test(
      norm
    );

  if (isBareReject && nextMemory.pendingAction) {
    const cancelledSummary = nextMemory.pendingAction.summary;
    nextMemory = setPendingAction(nextMemory, null);
    return finalizeOutcome({
      type: 'chat',
      reply: `Beleza, não fiz "${cancelledSummary}". Me diz o que você prefere ajustar!`,
      thinkingSteps: withNn([
        { step: 1, title: 'Confirmação cancelada', detail: `Ação pendente descartada: ${cancelledSummary}.` },
      ]),
    });
  }

  if (isBareConfirm) {
    let pending = nextMemory.pendingAction || null;
    if (!pending && historyMessages.length > 0) {
      for (let i = historyMessages.length - 1; i >= 0; i--) {
        if (historyMessages[i].role === 'assistant') {
          pending = inferPendingActionFromReply(historyMessages[i].text, Boolean(activeFiles));
          break;
        }
      }
    }
    if (pending) {
      nextMemory = setPendingAction(nextMemory, null);
      if (pending.kind === 'build_prompt') {
        return finalizeOutcome({ type: 'build', resolvedPrompt: pending.prompt, pendingBrief: null });
      }
      if (activeFiles && activePlan) {
        const pNorm = normalizePt(pending.prompt);
        const execPatch = trySmartLivePatch(pending.prompt, pNorm, activeFiles, activePlan, t0);
        if (execPatch) {
          const enrichedSteps = withNn([
            {
              step: 1,
              title: 'Confirmação executada',
              detail: `Você confirmou "${rawInput}" → executei: ${pending.summary}.`,
            },
            ...execPatch.thinkingSteps,
          ]);
          return finalizeOutcome({
            type: 'edit',
            reply: execPatch.reply,
            files: execPatch.files,
            plan: { ...execPatch.plan, thinkingSteps: enrichedSteps },
            thinkingSteps: enrichedSteps,
            quickReplies: execPatch.quickReplies,
          });
        }
      }
    }
    // Mesmo sem ação pendente clara, NUNCA manda "isso"/"sim" para o dicionário!
    return finalizeOutcome({
      type: 'chat',
      reply: activePlan
        ? `Beleza! Me diz rapidinho **qual alteração** você quer aplicar em **"${activePlan.customTitle}"** (ex.: *"muda a cor do texto para vermelho"*, *"deixa somente o texto"* ou *"adiciona botões de movimento embaixo"*) que eu já faço na hora.`
        : 'Beleza! Me diz o que você quer criar ou fazer agora que eu já começo.',
      quickReplies: activePlan
        ? ['Deixa somente o texto', 'Muda a cor do texto para vermelho', 'Adiciona botões de movimento embaixo']
        : ['Quero um site', 'Faz um jogo de tiro', 'Faz jogo do dino'],
      thinkingSteps: withNn([
        { step: 1, title: 'Confirmação recebida', detail: `"${rawInput}" reconhecido como confirmação conversacional (sem buscar no dicionário).` },
      ]),
    });
  }

  // 0. Pedido explícito de análise palavra por palavra ("analisa: faz um site com busca sem som")
  const analyzeMatch = rawTrimmed.match(/^(?:analisa|analise|entende|decompoe|decompõe|disseca)(?:\s+a\s+frase)?\s*[:\-]\s*(.+)$/i);
  if (analyzeMatch) {
    const targetDeep = deepUnderstandInput(db, analyzeMatch[1]);
    const target = parsePortugueseSentence(db, targetDeep.expandedText || analyzeMatch[1]);
    const corrNote = targetDeep.corrections.length
      ? `\n\n*Ajustes detectados:* ${targetDeep.corrections.map((c) => `"${c.original}" → "${c.corrected}"`).join(', ')}.`
      : '';
    return finalizeOutcome({
      type: 'chat',
      reply: `**Análise palavra por palavra de:** "${analyzeMatch[1].trim()}"${corrNote}\n\n${target.detailedReport}`,
      thinkingSteps: withNn([
        {
          step: 1,
          title: 'Motor linguístico local (.db)',
          detail: `${target.words.length} palavra(s) consultadas em pt_word_semantics e pt_lemma_map (${Math.max(1, Math.round(performance.now() - t0))} ms).`,
        },
      ]),
    });
  }

  // Pergunta direta sobre o papel de uma palavra/conector ("o que significa com?", "que classe é faz?")
  const semWordMatch = norm
    .replace(/[?!.,;:"]/g, '')
    .trim()
    .match(/^(?:o\s+que\s+significa|qual\s+(?:o\s+)?papel\s+de|que\s+classe\s+e|significado\s+de|explica)\s+(?:a\s+palavra\s+|o\s+verbo\s+|o\s+conector\s+)?([a-z0-9-]+)$/);
  if (semWordMatch) {
    const wq = semWordMatch[1];
    try {
      const semHit = db.queryRows<{ word: string; lemma: string; pos: string; role: string; meaning_pt: string }>(
        'SELECT word, lemma, pos, role, meaning_pt FROM pt_word_semantics WHERE normalized = ? LIMIT 1',
        [wq]
      )[0];
      if (semHit) {
        return finalizeOutcome({
          type: 'chat',
          reply: `**"${semHit.word}"** — *${semHit.pos}*${semHit.lemma !== wq ? ` (forma base: **${semHit.lemma}**)` : ''}\n${semHit.meaning_pt}`,
          thinkingSteps: withNn([
            {
              step: 1,
              title: 'Consulta semântica local',
              detail: `Papel "${semHit.role}" retornado de pt_word_semantics em ${Math.max(1, Math.round(performance.now() - t0))} ms.`,
            },
          ]),
        });
      }
    } catch {
      // fallback segue para dicionário/conversa
    }
  }

  // 0b. Continuação de BRIEFING MULTI-TURNO (ex.: respondendo "qual nome da sua namorada?")
  if (pendingBrief) {
    if (isBriefCancel(norm)) {
      return finalizeOutcome({
        type: 'chat',
        reply: 'Tudo bem, cancelei esse briefing! Quando quiser começar outro projeto ou conversar sobre qualquer assunto, é só mandar.',
        pendingBrief: null,
        thinkingSteps: withNn([
          { step: 1, title: 'Briefing cancelado', detail: 'O usuário pediu para cancelar a criação guiada.' },
        ]),
      });
    }

    // Se o usuário pediu explicitamente outro comando completamente diferente (ex.: conta matemática ou jogo do dino)
    const mathInterrupt = trySolveMathOrUnit(trimmed);
    if (mathInterrupt) {
      return finalizeOutcome({
        type: 'chat',
        reply: `${mathInterrupt.answerText}\n\n*(Seu briefing continua aberto — quando quiser continuar, é só responder os detalhes ou dizer **"pode criar agora"**!)*`,
        pendingBrief,
        thinkingSteps: withNn([
          { step: 1, title: 'Cálculo paralelo', detail: 'Briefing mantido aberto enquanto responde a conta.' },
        ]),
      });
    }

    const updated = applyMemoryToBrief(
      extractSlotsIntoBrief(pendingBrief, rawTrimmed, norm),
      nextMemory
    );
    const wantsNow = isBuildConfirmation(norm) || nn?.top.label === 'BRIEF_CONFIRM_BUILD' && nn.top.probability >= 0.72;

    if (wantsNow || shouldBuildNowFromBrief(updated)) {
      const built = synthesizeFromBrief(updated, currentMode);
      const mergedSteps = withNn(built.plan.thinkingSteps || []);
      return finalizeOutcome({
        type: 'brief_build',
        reply: built.reply,
        files: built.files,
        plan: { ...built.plan, thinkingSteps: mergedSteps },
        thinkingSteps: mergedSteps,
        pendingBrief: null,
      });
    }

    const nextQ = buildBriefQuestion(updated, recentReplies);
    return finalizeOutcome({
      type: 'chat',
      reply: nextQ.reply,
      quickReplies: nextQ.quickReplies,
      pendingBrief: nextQ.updatedBrief,
      thinkingSteps: withNn([
        {
          step: 1,
          title: `Briefing guiado (rodada ${nextQ.updatedBrief.rounds})`,
          detail: `Slots capturados — nome: ${updated.recipientName || '—'}, data: ${updated.specialDate || updated.durationLabel || '—'}, seções: ${updated.sections.length}, estilo: ${updated.stylePref || '—'}.`,
        },
      ]),
    });
  }

  // 1. Trava de negação / correção explícita — NUNCA cria site/app por cima disso!
  const isExplicitNegation =
    /\b(nao\s+e\s+isso|nao\s+era\s+isso|nada\s+a?\s*ver|nada\s+haver|nao\s+pedi\s+isso|nao\s+pedi\s+(site|app|jogo|nada|codigo)|eu\s+nao\s+pedi|nem\s+pedi|voce\s+errou|errou\s+feio|ta\s+errado|isso\s+ta\s+errado|para\s+de\s+inventar|para\s+com\s+isso|que\s+viagem|nao\s+faz\s+sentido|voce\s+nao\s+entendeu|vc\s+nao\s+entendeu|esquece\s+isso|cancela\s+isso|para\s+tudo|ta\s+burra|burra|nao\s+e\s+nada\s+disso)\b/.test(
      norm
    ) ||
    /^(errado|negativo|nao|nope|nada\s+disso|esquece|cancela)$/.test(
      norm.replace(/[.!?]+$/g, '').trim()
    );

  // 2. Matemática e conversão de unidades (sem eval!)
  const mathResult = trySolveMathOrUnit(trimmed);

  if (isExplicitNegation && !mathResult) {
    const openCtx = activePlan
      ? ` O projeto aberto agora é **"${activePlan.customTitle}"**${canUndo ? ' — se quiser voltar à versão anterior, diga **"desfaz"**' : ''}.`
      : '';
    return finalizeOutcome({
      type: 'chat',
      reply: `Entendi — desculpa por não ter acertado dessa vez. Não vou criar nada novo agora.${openCtx}\nMe diga direto o que você quer: conversar, fazer uma conta, consultar o significado de uma palavra, editar algo ou criar um aplicativo específico (ex.: "faz um site para ..." ou "faz jogo do ...").`,
      thinkingSteps: withNn([
        {
          step: 1,
          title: 'Trava de negação ativada',
          detail: `Detectada correção/reclamação do usuário ("${trimmed.slice(0, 60)}"). Criação bloqueada em ${Math.max(1, Math.round(performance.now() - t0))} ms.`,
        },
      ]),
    });
  }

  if (mathResult) {
    return finalizeOutcome({
      type: 'chat',
      reply: mathResult.answerText,
      thinkingSteps: withNn([
        {
          step: 1,
          title: 'Motor matemático seguro',
          detail: `${mathResult.expression} — ${mathResult.steps} (${Math.max(1, Math.round(performance.now() - t0))} ms).`,
        },
      ]),
    });
  }

  // 3. Comando de desfazer
  if (
    activeFiles &&
    /^(desfaz|desfaca|desfazer|undo|volta\s+como\s+estava|voltar\s+atras|versao\s+anterior)\b/.test(
      norm
    )
  ) {
    if (canUndo) {
      const elapsed = Math.max(1, Math.round(performance.now() - t0));
      return finalizeOutcome({
        type: 'undo',
        reply: 'Pronto! Restaurei a versão anterior do seu aplicativo exatamente como estava antes da última alteração.',
        thinkingSteps: withNn([
          { step: 1, title: 'Intenção detectada', detail: 'Comando de edição "desfazer" reconhecido.' },
          { step: 2, title: 'Restauração local', detail: `Versão anterior recuperada do histórico em ${elapsed} ms.` },
        ]),
      });
    }
    return finalizeOutcome({
      type: 'chat',
      reply: 'Não há nenhuma alteração anterior para desfazer nesta conversa ainda.',
      thinkingSteps: withNn([
        { step: 1, title: 'Intenção detectada', detail: 'Comando "desfazer", mas sem histórico de edição prévia.' },
      ]),
    });
  }

  // 4. Pedido explícito de CRIAR um novo app/site/jogo (suporta gírias, verbos variados e pedidos educados)
  const startsNegative = /^(nao|nem|nunca|para|esquece|cancela|por\s*que|pq)\b/.test(norm);
  const isPoliteRequest = /^(pode|poderia|consegue|conseguiria|da\s+pra|da\s+para|tem\s+como|voce\s+pode|vc\s+pode|voce\s+consegue|vc\s+consegue)\s+(me\s+)?(fazer|faze|faz|criar|cria|gerar|gera|montar|monta|construir|constroi|desenvolver|desenvolve|programar|programa|codificar|codifica|preparar|prepara|elaborar|elabora|escrever|escreve|inventar|inventa|bolar|bola|arrumar|arruma|aprontar|apronta|mandar|manda|botar|bota|por|poe)\b/.test(
    norm
  );
  const isQuestion =
    !isPoliteRequest &&
    (trimmed.includes('?') ||
      /^(o\s+que|qual|quais|quem|onde|quando|como\s+funciona|por\s*que)\b/.test(norm));

  const buildVerbPattern =
    '(?:(?:pode|poderia|consegue|conseguiria|da\\s+pra|da\\s+para|tem\\s+como|voce\\s+pode|vc\\s+pode|voce\\s+consegue|vc\\s+consegue|quero\\s+que\\s+(?:voce|vc)|bora|vamo|vamos|que\\s+tal)\\s+)?(?:me\\s+)?(?:faz|faze|faca|fazer|cria|crie|criar|gera|gere|gerar|monta|monte|montar|constroi|construa|construir|desenvolve|desenvolva|desenvolver|programa|programe|programar|codifica|codifique|codificar|coda|code|escreve|escreva|escrever|elabora|elabore|elaborar|prepara|prepare|preparar|produz|produza|produzir|projeta|projete|projetar|arquiteta|arquitetar|desenha|desenhe|desenhar|inventa|invente|inventar|bola|bole|bolar|arruma|arrume|arrumar|apronta|apronte|aprontar|manda|mande|mandar|solta|solte|soltar|lanca|lance|lancar|bota|bote|botar|poe|ponha|por|quero|queria|gostaria\\s+de|preciso\\s+de|me\\s+da|da)\\b';
  const buildFillerPattern =
    '(?:\\s+(?:ai|ae|aqui|logo|rapido|pra\\s+mim|para\\s+mim|por\\s+favor|pfv|pf|um|uma|o|a|meu|minha|outro|outra|novo|nova|simples|basico|basica|legal|top|bonito|bonita|completo|completa|inteiro|inteira))*';
  const buildTargetPattern =
    '(?:3d|three\\.?\\s*js|webgl|cena\\s+3d|metal\\s*slug|soldadinh?o?s?|run\\s*and\\s*gun|site|web\\s*site|app|aplicativo|aplicacao|jogo|game|joguinho|pagina|page|landing|calculadora|painel|dashboard|tela|hello|contador|relogio|cronometro|blog|loja|e-?commerce|cardapio|menu|quiz|piano|bateria|portal|sistema|kanban|lista|tarefas|timer|pomodoro|conversor|paleta|desenho|paint|campo|forca|velha|memoria|snake|cobrinha|dino|dinossauro|flappy|pong|breakout|space|2048|jokenpo|tabuada|flashcards|habitos|curriculo|portfolio|bio|login|cadastro|links?|agenda|clinica|pizzaria|hamburgueria|padaria|cafeteria|cafe|academia|oficina|pet|imobiliaria|restaurante|barbearia|salao|escola|curso|receitas|viagens|musica|podcast|dentista|floricultura|artes|eventos|noticias|forum|galeria|catalogo|orcamento|recibo|fatura|planilha|mapa|radar|calendario|notas?|bloco)\\b';

  const buildFullRx = new RegExp(`^${buildVerbPattern}${buildFillerPattern}\\s+${buildTargetPattern}`);

  const isBareBuildVerb =
    !startsNegative &&
    /^(?:(?:bora|vamo|vamos|quero|queria|pode|consegue)\s+)?(?:me\s+)?(?:faz|faze|faca|fazer|cria|crie|criar|gera|gere|gerar|monta|monte|montar|constroi|construir|desenvolve|desenvolver|programa|programar|codifica|codificar|prepara|preparar|elabora|elaborar|inventa|inventar|bola|bolar|manda|mandar|solta|lanca|bota|apronta)(?:\s+(?:ai|ae|pra\s+mim|para\s+mim|algo|alguma\s+coisa|um|uma))?[.!?]*$/.test(
      norm
    );

  if (isBareBuildVerb) {
    return finalizeOutcome({
      type: 'chat',
      reply:
        'Claro! Me diz **o que** você quer criar que eu já faço na hora em HTML. Alguns exemplos:\n- **"faz jogo do dino chrome"**\n- **"cria um site para cafeteria no tema básico"**\n- **"manda uma calculadora científica"**\n- **"bora fazer um painel financeiro"**\n- **"consegue criar uma tela de login?"**',
      thinkingSteps: withNn([
        {
          step: 1,
          title: 'Verbo de criação incompleto',
          detail: `Entendi que você quer criar algo ("${trimmed}"), mas faltou dizer o tipo de app, site ou jogo.`,
        },
      ]),
    });
  }

  const wantsSingleFile =
    /\b(unico\s+arquivo|arquivo\s+unico|um\s+(?:so|unico)\s+(?:arquivo|html|index)|so\s+(?:um\s+)?(?:arquivo|index\.?html|html)|em\s+1\s+arquivo|tudo\s+em\s+um(?:\s+so)?(?:\s+arquivo|\s+html)?|junta(?:r|e)?\s+(?:tudo|css|js|arquivos?)|single\s*file|html\s+unico|em\s+unico\s+arquivo|coloca\s+(?:o\s+)?css\s+e\s+(?:o\s+)?js\s+dentro\s+do\s+html)\b/.test(
      norm
    );

  // 3-pre. Se há projeto aberto e o usuário pediu "faz em único arquivo index.html" / "junta tudo em um html",
  // empacota CSS e JS inline imediatamente em um único index.html!
  if (activeFiles && activePlan && wantsSingleFile && !/\b(site\s+de|jogo\s+de|faz\s+um\s+jogo|cria\s+um\s+jogo)\b/.test(norm)) {
    const baseHtml = activeFiles.singleHtml || activeFiles.indexHtml || '';
    const hasInlineStyle = /<style\b[^>]*>[\s\S]*?<\/style>/i.test(baseHtml);
    const hasInlineScript = /<script\b[^>]*>[\s\S]*?<\/script>/i.test(baseHtml);
    let bundled = activeFiles.indexHtml || baseHtml;
    const cleanCss = (activeFiles.styleCss || '').trim();
    const cleanJs = (activeFiles.scriptJs || '').trim();
    const isCssCommentOnly = /^\/\*[\s\S]*\*\/$/.test(cleanCss);
    if (cleanCss && !isCssCommentOnly && !hasInlineStyle) {
      if (/<link\s+[^>]*rel=["']stylesheet["'][^>]*href=["'](?:\.\/)?style\.css["'][^>]*\/?>/i.test(bundled)) {
        bundled = bundled.replace(
          /<link\s+[^>]*rel=["']stylesheet["'][^>]*href=["'](?:\.\/)?style\.css["'][^>]*\/?>/i,
          `<style>\n${cleanCss}\n</style>`
        );
      } else if (/<\/head>/i.test(bundled)) {
        bundled = bundled.replace(/<\/head>/i, `<style>\n${cleanCss}\n</style>\n</head>`);
      }
    }
    if (cleanJs && !hasInlineScript) {
      if (/<script\s+[^>]*src=["'](?:\.\/)?script\.js["'][^>]*>\s*<\/script>/i.test(bundled)) {
        bundled = bundled.replace(
          /<script\s+[^>]*src=["'](?:\.\/)?script\.js["'][^>]*>\s*<\/script>/i,
          `<script>\n${cleanJs}\n</script>`
        );
      } else if (/<\/body>/i.test(bundled)) {
        bundled = bundled.replace(/<\/body>/i, `<script>\n${cleanJs}\n</script>\n</body>`);
      }
    }
    if (!bundled || (activeFiles.singleHtml && activeFiles.singleHtml.length >= bundled.length && hasInlineStyle && hasInlineScript)) {
      bundled = activeFiles.singleHtml || bundled;
    }
    const steps: ThinkingStep[] = withNn([
      { step: 1, title: 'Leitura do projeto aberto', detail: `Analisando "${activePlan.customTitle}" para empacotamento em arquivo único.`, status: 'done' },
      { step: 2, title: 'Unificação de HTML + CSS + JS', detail: `Tudo consolidado dentro de um único index.html (${(bundled.length / 1024).toFixed(1)} KB).`, status: 'done' },
    ]);
    return finalizeOutcome({
      type: 'edit',
      reply: `Pronto! Juntei tudo de **"${activePlan.customTitle}"** em um **único arquivo \`index.html\`** (com HTML, CSS e JavaScript embutidos, pronto para abrir offline ou baixar direto).`,
      files: {
        ...activeFiles,
        singleHtml: bundled,
        indexHtml: bundled,
      },
      plan: {
        ...activePlan,
        mode: 'single',
        filename: 'index.html',
        language: 'html',
        isScriptArtifact: false,
        elapsedMs: Math.max(1, Math.round(performance.now() - t0)),
        thinkingSteps: steps,
      },
      thinkingSteps: steps,
    });
  }

  const isExplicitBuild =
    !startsNegative &&
    !isQuestion &&
    (buildFullRx.test(norm) ||
      /^(hello\s*worl?d|ola\s+mundo|jogo\s+(do|da)\s+|dino\s+chrome|snake|flappy\s+bird|campo\s+minado|2048|calculadora|painel\s+financeiro|site\s+(bom\s+dia|boa\s+noite|boa\s+tarde|para\s+|de\s+|sobre\s+))\b/.test(
        norm
      ));

  // 3a. Scripts, Bookmarklets e Utilitários Raros ("1% do mundo") — funciona com ou sem app aberto!
  const devScriptAttempt = processDevIaRequest({ prompt: rawTrimmed, action: 'auto' });
  if (devScriptAttempt.ok && devScriptAttempt.action === 'script' && devScriptAttempt.code) {
    const steps: ThinkingStep[] = withNn(
      (devScriptAttempt.steps || []).map((s) => ({
        step: s.step,
        title: s.title,
        detail: s.detail,
        status: 'done',
      }))
    );
    const wrapped = wrapScriptAsArtifact({
      title: devScriptAttempt.filename?.replace(/\.js$/, '').replace(/-/g, ' ') || 'Script JS',
      filename: devScriptAttempt.filename || 'script.js',
      description: devScriptAttempt.summary || 'Script JavaScript standalone pronto para usar.',
      code: devScriptAttempt.code,
      bookmarklet: devScriptAttempt.bookmarklet,
      prompt: rawTrimmed,
      elapsedMs: Math.max(1, Math.round(performance.now() - t0)),
      steps,
      review: devScriptAttempt.analysis ?? null,
    });
    return finalizeOutcome({
      type: 'edit',
      reply: devScriptAttempt.reply || 'Script gerado com sucesso!',
      files: wrapped.files,
      plan: wrapped.plan,
      thinkingSteps: steps,
      quickReplies: devScriptAttempt.suggestions,
      bookmarklet: devScriptAttempt.bookmarklet,
    });
  }

  // 3b. Se há app/jogo aberto, trata REVISÃO explícita, comandos compostos ou PATCH CIRÚRGICO!
  if (activeFiles && activePlan) {
    const isExplainAsk =
      /\b(explica|explicar|explique|descreve|descrever|detalha|detalhar|entende|o\s+que\s+tem|o\s+que\s+faz|mapa\s+do\s+arquivo|estrutura\s+do\s+html|como\s+funciona\s+(?:esse|este|meu)\s+(?:html|codigo|arquivo|css|js|svg)|linha\s+\d+)\b/.test(
        norm
      ) &&
      !/\b(corrige|corrigir|arruma|conserta|muda|troca|altera|coloca|bota|adiciona|remove|tira|ilimitad|lazy|recolor)\b/.test(
        norm
      );

    const isExplicitReviewAsk =
      (isExplainAsk ||
        /\b(revisa|revisar|revise|analisa|analisar|audita|auditar|inspeciona|inspecionar|quais\s+erros|tem\s+bug|olha\s+o\s+codigo|olha\s+esse\s+codigo)\b/.test(
          norm
        )) &&
      !/\b(corrige|corrigir|arruma|conserta|muda|troca|altera|coloca|bota|adiciona|remove|tira|ilimitad)\b/.test(
        norm
      );

    const activeFilename =
      activePlan.filename || (activePlan.isScriptArtifact ? 'script.js' : 'index.html');
    const activeTargetCode = activePlan.isScriptArtifact
      ? activeFiles.scriptJs
      : activePlan.language === 'css'
        ? activeFiles.styleCss
        : activeFiles.singleHtml;

    if (isExplicitReviewAsk) {
      const reviewRes = processDevIaRequest({
        prompt: rawTrimmed,
        code: activeTargetCode,
        filename: activeFilename,
        action: 'review',
      });
      const enrichedSteps = withNn(reviewRes.steps || []);
      return finalizeOutcome({
        type: 'chat',
        reply: reviewRes.reply || 'Revisei o código atual.',
        thinkingSteps: enrichedSteps,
        quickReplies: reviewRes.suggestions,
      });
    }

    // Se o usuário mandou um comando composto (ex.: "coloca vida ilimitada, muda o fundo pra preto e troca X por Y"),
    // prioriza o motor passo a passo para aplicar TODAS as partes de uma vez!
    const isCompound = splitCompoundInstructions(rawTrimmed).length > 1;
    const isSuperbaseCreative =
      /\b(quando\s+|ao\s+(?:morrer|perder|vencer|pegar|coletar|clicar|chover)|falando|dizendo|zoando|zuando|homem|mulher|narrador|velho|chuva|chover|tempestade|assustador|terror|futurista|arcade\s*antigo|parecer\s+antigo|floresta|noturn[oa]|engracad[oa]|fisico|reputacao|mentir|desconfiar|loja|inventario|missao\s+secreta|cansad[oa]|stamina|aprender\s+.*padrao|mais\s+dificil|dificuldade\s+progressiva|mais\s+intens[oa]|funcionar\s+no\s+celular|cannot\s+read|is\s+not\s+a\s+function|unexpected\s+token|\bcors\b|autoplay|z-?index|fica\s+preto|travou)\b/i.test(
        norm
      );
    const isTextOnlyEdit =
      /\b((?:deixa|deixe|coloca|coloque|bota|bote|muda|mude|poe|fica)\s+(?:so|apenas|somente)\s+(?:escrito|escrevendo|o\s+texto|a\s+frase|["“'‘`])|(?:remova|remove|apaga|apague|tira|tire|limpa|limpe)\s+(?:todo\s+(?:o\s+)?texto|tudo)\s+(?:e\s+)?(?:deixa|deixe|coloca|coloque|escreve|escreva)|troca\s+(?:todo\s+(?:o\s+)?texto|tudo)\s+(?:por|para)|(?:so|apenas|somente)\s+(?:escreve|escreva|escrito))\b/i.test(
        norm
      );
    const isWebCraftEdit =
      /\b(css|bonit[oa]|lindo|top|estiliz\w*|design|moderno|profissional|corporativ[oa]|glass\w*|vidro|fosco|neumorph\w*|neumorfismo|brutal\w*|luxo|luxuos[oa]|chique|sofisticad[oa]|elegante|pastel|kawaii|vaporwave|synthwave|retrowave|gamer|rgb|minimal\w*|clean|aumenta\w*|diminui\w*|maior|menor|gigante|enorme|minuscul[oa]|2x|3x|fonte|tipografia|letra|negrito|bold|italico|sublinhad\w*|riscad\w*|maiuscul\w*|capitaliz\w*|espacamento|sombra|borda|gradiente|degrade|preto\s+e\s+branco|grayscale|sepia|inverte|contraste|blur|desfoc\w*|brilho|saturad\w*|espelh\w*|rotacion\w*|centraliz\w*|meio\s+da\s+tela|alinha\w*|direita|esquerda|justific\w*|padding|margem|anim\w*|fade|bounce|quica\w*|pulse|pulsar|flutu\w*|treme\w*|gira\w*|pisca\w*|neon|arco-?iris|digitando|typewriter|neve|estrelas|bolhas|particulas|navbar|rodape|footer|whatsapp|zap|alterna\w*\s+.*tema|relogio|contador|cronometro|formulario|pesquisa|busca|cards?|cartoes|faq|accordion|abas|tabs|avaliacao|rating|barra\s+de\s+leitura|copiar|spinner|loading|cookies?|tarefas|to-?do|scroll\s+suave|rolagem\s+suave|avatar\s+circular|arredonda\w*\s+imag)\b/i.test(
        norm
      );
    const isDirectDevPatch =
      isCompound ||
      isSuperbaseCreative ||
      isTextOnlyEdit ||
      isWebCraftEdit ||
      /\.(mp3|wav|ogg|m4a|aac|flac|webm)\b/i.test(rawTrimmed) ||
      /\b(game\s*over|gamer\s*over|fim\s+de\s+jogo|tela\s+de\s+(?:derrota|morte|perdeu|start|titulo)|menu\s+inicial|configura(?:coes|cao|r)|opcoes\s+do\s+jogo|settings|wasd|gamepad|joystick|controle\s+(?:usb|bluetooth|mobile|celular|touch)|dash|turbo|sprint|explos(?:ao|oes)|screen\s*shake|treme\s+a\s+tela|super\s+bomba|recorde|high\s*score|cronometro|timer|vidas?\s+(?:ilimitad|infinit)|imortal|god\s*mode|corrige\s+(?:todos|os\s+avisos|o\s+codigo|bugs?)|remove\s+a\s+linha|muda\s+a\s+variavel|loading\s*lazy|otimiza\w*\s+imag|svg\s+para|cor\s+do\s+svg|recolor\w*\s+svg|(?:adiciona|coloca|bota|insere|poe)\s+(?:um\s+|uma\s+)?(?:svg|sprite|icone|personagem|soldadinho)|comentarios?|meta\s+seo|popover|dialog|^(?:css|js|javascript|html)\s*:)\b/i.test(
        norm
      );

    if (isDirectDevPatch) {
      const dbContext = db.querySuperbaseContext(rawTrimmed);
      const devPatch = processDevIaRequest({
        prompt: rawTrimmed,
        code: activeTargetCode,
        filename: activeFilename,
        action: 'patch',
        dbContext,
      });
      if (devPatch.ok && devPatch.code && devPatch.diff?.changed) {
        const nextFiles: GeneratedFiles = activePlan.isScriptArtifact
          ? { ...activeFiles, scriptJs: devPatch.code }
          : activePlan.language === 'css'
            ? { ...activeFiles, styleCss: devPatch.code }
            : {
                ...activeFiles,
                singleHtml: devPatch.code,
                indexHtml: activePlan.mode === 'single' ? devPatch.code : activeFiles.indexHtml,
              };
        const enrichedSteps = withNn(devPatch.steps || []);
        return finalizeOutcome({
          type: 'edit',
          reply: devPatch.reply || 'Modificações aplicadas passo a passo!',
          files: nextFiles,
          plan: {
            ...activePlan,
            thinkingSteps: enrichedSteps,
            diff: devPatch.diff,
            review: devPatch.analysis ?? null,
            elapsedMs: Math.max(1, Math.round(performance.now() - t0)),
          },
          thinkingSteps: enrichedSteps,
          quickReplies: devPatch.suggestions,
        });
      }
    }

    const smartPatch = trySmartLivePatch(rawTrimmed, norm, activeFiles, activePlan, t0);
    if (smartPatch) {
      const enrichedSteps = withNn(smartPatch.thinkingSteps);
      return finalizeOutcome({
        type: 'edit',
        reply: smartPatch.reply,
        files: smartPatch.files,
        plan: { ...smartPatch.plan, thinkingSteps: enrichedSteps },
        thinkingSteps: enrichedSteps,
        quickReplies: smartPatch.quickReplies,
      });
    }

    // Fallback cirúrgico universal (funciona inclusive em arquivos estáticos enviados!)
    const fallbackPatch = processDevIaRequest({
      prompt: rawTrimmed,
      code: activeTargetCode,
      filename: activeFilename,
      action: 'patch',
      dbContext: db.querySuperbaseContext(rawTrimmed),
    });
    if (fallbackPatch.ok && fallbackPatch.code && fallbackPatch.diff?.changed) {
      const nextFiles: GeneratedFiles = activePlan.isScriptArtifact
        ? { ...activeFiles, scriptJs: fallbackPatch.code }
        : activePlan.language === 'css'
          ? { ...activeFiles, styleCss: fallbackPatch.code }
          : {
              ...activeFiles,
              singleHtml: fallbackPatch.code,
              indexHtml: activePlan.mode === 'single' ? fallbackPatch.code : activeFiles.indexHtml,
            };
      const enrichedSteps = withNn(fallbackPatch.steps || []);
      return finalizeOutcome({
        type: 'edit',
        reply: fallbackPatch.reply || 'Modificação aplicada!',
        files: nextFiles,
        plan: {
          ...activePlan,
          thinkingSteps: enrichedSteps,
          diff: fallbackPatch.diff,
          review: fallbackPatch.analysis ?? null,
          elapsedMs: Math.max(1, Math.round(performance.now() - t0)),
        },
        thinkingSteps: enrichedSteps,
        quickReplies: fallbackPatch.suggestions,
      });
    }
  }

  // 3b-2. Trava contra pedidos vagos de cor/adjetivo SEM app aberto (ex.: "faz cor vermelha", "faz algo azul")
  //       NUNCA deixa gerar site lixo tipo "Cor Vermelha" ou "Algo Vermelho"!
  const isBareColorOrAdjectiveBuild =
    !activeFiles &&
    /^(?:(?:faz|faze|faca|fazer|cria|crie|criar|gera|gerar|monta|montar|bota|coloca|deixa|quero|manda)\s+)?(?:um|uma|o|a|de|na|no|em|com)?\s*(?:cor|cores|algo|alguma\s+coisa|coisa|negocio|isso|tudo|fundo)?\s*(?:vermelh[ao]|azul|verde|amarel[ao]|rox[ao]|violeta|rosa|laranja|ciano|pret[ao]|branc[ao]|cinza|dourad[ao]|neon|escur[ao]|clar[ao]|bonit[ao]|simples|basic[ao]|legal|top)(?:\s+(?:ai|ae|aqui|por\s+favor|pfv))?[.!?]*$/.test(
      norm
    );
  if (isBareColorOrAdjectiveBuild) {
    const colorWord =
      norm.match(/\b(vermelh[ao]|azul|verde|amarel[ao]|rox[ao]|violeta|rosa|laranja|ciano|pret[ao]|branc[ao]|cinza|dourad[ao]|neon|escur[ao]|clar[ao])\b/)?.[1] ||
      'essa cor';
    return finalizeOutcome({
      type: 'chat',
      reply: `Entendi que você quer usar **${colorWord}**, mas ainda não tem nenhum app ou jogo aberto — e você não disse *o que* criar nessa cor. Me diz o que você quer fazer que já monto direitinho em **${colorWord}**!`,
      quickReplies: [
        `Faz um jogo de tiro ${colorWord}`,
        `Faz jogo do dino ${colorWord}`,
        `Hello World ${colorWord}`,
        'Quero um site',
      ],
      thinkingSteps: withNn([
        {
          step: 1,
          title: 'Trava contra geração vazia/sem alvo',
          detail: `Pedido citou cor/estilo ("${colorWord}") sem especificar site, app ou jogo. Geração lixo bloqueada.`,
        },
      ]),
    });
  }

  // Trava de proteção do projeto aberto: com um projeto aberto, SÓ substitui se o usuário pediu EXPLICITAMENTE
  // um NOVO/OUTRO app, jogo ou site diferente (nunca por causa de "faz cor vermelha", "faz chefe", "faz ficar rápido"!).
  const wantsDifferentProject =
    !activeFiles ||
    /\b(outro|outra|novo|nova|diferente|comeca(?:r)?\s+do\s+zero|zero|troca\s+(?:de\s+)?(?:jogo|site|app)|em\s+vez\s+disso)\b/.test(
      norm
    ) ||
    /\b(?:faz|faca|fazer|cria|crie|criar|gera|gerar|monta|montar)\s+(?:um|uma|o|a)?\s*(?:jogo\s+(?:do|da|de|3d|estilo|tipo)|metal\s*slug|soldadinho|cena\s+3d|three\.?\s*js|site\s+(?:de|para|sobre)|hello\s*world|calculadora|painel\s+financeiro|tela\s+de\s+login|dino|snake|cobrinha|flappy|pong|breakout|campo\s+minado|2048|velha|forca|memoria|pomodoro|kanban|relogio|contador|cardapio|pizzaria|hamburgueria|barbearia|academia|cafeteria|pet\s*shop)\b/.test(
      norm
    );

  // 3c. BRIEFING INTERATIVO para pedidos pessoais/abertos ("site para namorada", "aniversário", "meu negócio", "quero um site")
  //     Não entrega template pronto: pergunta os detalhes primeiro e constrói sob medida!
  const briefKind = detectBriefKind(rawTrimmed, norm, nn?.top.label);
  if (briefKind && !startsNegative) {
    const initial = applyMemoryToBrief(createInitialBrief(briefKind, rawTrimmed), nextMemory);
    if (shouldBuildNowFromBrief(initial)) {
      const built = synthesizeFromBrief(initial, currentMode);
      const mergedSteps = withNn(built.plan.thinkingSteps || []);
      return finalizeOutcome({
        type: 'brief_build',
        reply: built.reply,
        files: built.files,
        plan: { ...built.plan, thinkingSteps: mergedSteps },
        thinkingSteps: mergedSteps,
        pendingBrief: null,
      });
    }
    const q = buildBriefQuestion(initial, recentReplies);
    return finalizeOutcome({
      type: 'chat',
      reply: q.reply,
      quickReplies: q.quickReplies,
      pendingBrief: q.updatedBrief,
      thinkingSteps: withNn([
        {
          step: 1,
          title: 'Entrevista personalizada iniciada',
          detail: `Identifiquei pedido "${briefKind}" sem todos os detalhes. Perguntando informações antes de gerar para ficar sob medida.`,
        },
      ]),
    });
  }

  if (isExplicitBuild && wantsDifferentProject) {
    // Enriquecimento automático com sinônimos de domínio e recursos (ex.: "burger" -> hamburgueria)
    const synHint = deep.synonyms
      .filter((s) => s.category === 'domain')
      .map((s) => s.targetKey.replace(/^domain_/, '').replace(/_/g, ' '))
      .slice(0, 1);
    const featHint = deep.synonyms
      .filter((s) => s.category === 'feature')
      .map((s) => `com ${s.targetKey.replace(/_/g, ' ')}`);
    const resolvedPrompt = [trimmed, ...synHint, ...featHint].join(' ').trim();
    return finalizeOutcome({ type: 'build', resolvedPrompt, pendingBrief: null });
  }

  // 5. Tenta aplicar EDIÇÃO AO VIVO se houver um aplicativo/site aberto
  const hasEditVerb =
    /\b(troca|trocar|troque|muda|mudar|mude|altera|alterar|altere|edita|editar|edite|substitui|substituir|substitua|deixa|deixar|deixe|bota|botar|coloca|colocar|poe|por|ponha|usa|usar|aplica|aplicar|volta|voltar|reseta|resetar|quero|transforma|transformar|passa|passar|define|definir|escolhe|escolher|joga|taca|mete|estiliza|customiza|personaliza|repinta|recolore|refaz|adiciona|adicionar|adicione|insere|inserir|remove|remover|tira|tirar|arranca|exclui|apaga|elimina|ativa|ativar|desativa|desativar|liga|ligar|desliga|desligar|muta|mutar|aumenta|aumentar|diminui|diminuir|arredonda|arredondar|separa|separar|junta|juntar|traduz|traduzir|corrige|corrigir|ajusta|ajustar|atualiza|atualizar|pinta|pintar|faz|faze|faca|fazer|ficar|fica|colorir|colore|tornar|torna|movimentar|movimenta|mover|move|andar|anda|controlar|controla|centralizar|centraliza|sublinhar|sublinha|alinhar|alinha|esconder|esconde|implementa|implementar|programa|programar|configura|configurar|protege|proteger)\b/.test(
      norm
    );
  const nnSuggestsEdit =
    Boolean(nn && nn.top.probability >= 0.45 && nn.top.label.startsWith('EDIT_'));
  const mentionsThemeOrStyle =
    /\b(tema|modo\s+(escuro|claro|noturno|basico|simples|padrao|minimalista)|paleta|visual|sem\s+som|com\s+som|arquivo\s+unico|arquivos?\s+separados?|sem\s+enfeite|basico|simples|padrao)\b/.test(
      norm
    );

  if (activeFiles && activePlan && (hasEditVerb || nnSuggestsEdit || mentionsThemeOrStyle || parsed.includeFeatures.length > 0)) {
    // 5a. Se o usuário pediu múltiplos módulos ("adiciona busca e avaliações", "bota relógio, faq e notas")
    //     Não intercepta pedidos de rodapé/banner personalizados nem referências da memória!
    const hasCustomPlacement =
      inlineRef.usedNotes.length > 0 ||
      /\b(?:coloca|bota|poe|põe|adiciona|insere|escreve)\s+.{1,40}\s+(?:no|na)\s+(?:rodape|banner|aviso|topo|titulo|cabecalho)\b/.test(
        norm
      );
    if (
      !hasCustomPlacement &&
      parsed.includeFeatures.length > 0 &&
      !/\b(titulo|nome|texto|palavra|frase|separa|junta|arquivo|arquivos)\b/.test(norm) &&
      (parsed.includeFeatures.length >= 2 ||
        !/\b(tema|cor|cores|fundo|som|audio|fonte|letra|arredonda|quadrado)\b/.test(norm))
    ) {
      const injected = injectFeatureModulesIntoFiles(
        db,
        activeFiles,
        parsed.includeFeatures,
        parsed.excludeFeatures,
        parsed.styleMods
      );
      if (injected.addedTitles.length > 0 || injected.removedNotes.length > 0) {
        const addedTxt = injected.addedTitles.length
          ? `Adicionei em "${activePlan.customTitle}": **${injected.addedTitles.join(', ')}**.`
          : '';
        const remTxt = injected.removedNotes.length
          ? ` Também apliquei: ${injected.removedNotes.join(', ')}.`
          : '';
        const steps = withNn([
          {
            step: 1,
            title: 'Injeção modular ("com ..." / "adiciona ...")',
            detail: `${injected.addedTitles.length} módulo(s) real(is) injetado(s) do banco pt_feature_modules em ${Math.max(1, Math.round(performance.now() - t0))} ms.`,
          },
        ]);
        return finalizeOutcome({
          type: 'edit',
          reply: `${addedTxt}${remTxt} Já está ativo na prévia ao lado!`.trim(),
          files: injected.files,
          plan: {
            ...activePlan,
            includedModules: [...activePlan.includedModules, ...injected.addedTitles.map((t) => `Módulo: ${t}`)],
            thinkingSteps: steps,
          },
          thinkingSteps: steps,
        });
      }
    }

    const edited = tryApplyLiveEdit(trimmed, norm, activeFiles, activePlan, currentMode, t0);
    if (edited && edited.type !== 'build') {
      const enrichedSteps = withNn(edited.thinkingSteps);
      if (edited.type === 'edit') {
        return finalizeOutcome({
          ...edited,
          thinkingSteps: enrichedSteps,
          plan: { ...edited.plan, thinkingSteps: enrichedSteps },
        });
      }
      return finalizeOutcome({ ...edited, thinkingSteps: enrichedSteps });
    }
  }

  // Se o usuário pediu troca de tema mas ainda NÃO existe nenhum app/site aberto
  if (!activeFiles && /\b(troca|trocar|muda|mudar|altera|alterar|deixa|bota|poe|usa|aplica|volta|quero)\b/.test(norm) && /\b(tema|paleta|modo\s+(escuro|claro|noturno|basico|simples|padrao|minimalista))\b/.test(norm)) {
    const wanted = /\b(basico|basica|simples|padrao|normal|neutro|minimalista)\b/.test(norm)
      ? 'Básico (Padrão)'
      : /\b(escuro|noturno|dark)\b/.test(norm)
        ? 'Modo Noturno'
        : 'novo tema';
    return finalizeOutcome({
      type: 'chat',
      reply: `Ainda não tem nenhum site ou app aberto para eu aplicar o tema **${wanted}**. Me diga o que quer criar que já faço nesse estilo — por exemplo: **"faz um site para cafeteria no tema básico"** ou **"faz calculadora no modo escuro"**.`,
      thinkingSteps: withNn([
        { step: 1, title: 'Contexto sem projeto aberto', detail: 'Pedido de troca de tema detectado corretamente, mas não há aplicativo ativo nesta conversa.' },
      ]),
    });
  }

  // 7. Perguntas sobre a rede neural / parâmetros / funcionamento interno ou "por que você fez isso?"
  if (/\b(rede\s+neural|redes\s+neurais|machine\s+learning|como\s+voce\s+pensa|como\s+vc\s+pensa|mlp|pesos\s+neurais|treinad[ao]|quantos\s+parametros|parametros)\b/.test(norm)) {
    const st = db.getStats();
    const wcCount = db.queryRows<{ c: number }>('SELECT COUNT(*) as c FROM word_connections')[0]?.c || 0;
    return finalizeOutcome({
      type: 'chat',
      reply: `Rodo uma **rede neural profunda real de 3 camadas** direto no seu navegador, com pesos quantizados em Int8 dentro do \`forjadb_pt.db.gz\`:\n- **Arquitetura**: ${nn ? nn.architecture : 'Deep-MLP-3Layer (32768→768→256→34 · Int8)'}\n- **Parâmetros reais treinados**: **${st.nnTotalParams.toLocaleString('pt-BR')} parâmetros**\n- **Treino e validação**: ${st.nnExamplesCount} exemplos (treino: **${st.nnAccuracy}%** · validação não vista: **${st.nnValAccuracy || st.nnAccuracy}%**)\n- **Grafo semântico de palavras**: **${wcCount.toLocaleString('pt-BR')} conexões** entre palavras, sinônimos, estilos, domínios e mecânicas de jogo\n- **Memória ativa desta conversa**: **${nextMemory.facts.length} fato(s)** · **${nextMemory.preferences.length} preferência(s)** · **${nextMemory.actions.length} ação(ões)** salvas\n- **Vocabulário completo (IME-USP)**: **${st.vocabCount.toLocaleString('pt-BR')} palavras** + ${st.colloquialCount} gírias/abreviações/typos + ${st.intentSynonymsCount} sinônimos de intenção + ${st.dictionaryCount} definições eruditas\nCada mensagem passa por memória da conversa, correção ortográfica, grafo de palavras, auditoria do código aberto, briefing sem suposições e inferência neural antes de responder.`,
      thinkingSteps: withNn([
        { step: 1, title: 'Inspeção do modelo neural profundo', detail: `Metadados reais lidos de nn_config/nn_weights em ${Math.max(1, Math.round(performance.now() - t0))} ms.` },
      ]),
    });
  }

  if (/\b(por\s*que|porque|pq)\s+(voce|vc|tu)?\s*(fez|criou|respondeu|mudou|gerou)\b/.test(norm)) {
    return finalizeOutcome({
      type: 'chat',
      reply: 'Antes, qualquer frase que não combinava com uma regra exata caía direto no gerador de sites — por isso eu acabava criando coisas sem você pedir. Agora a trava de intenção, a memória da conversa e a rede neural local bloqueiam criações automáticas: eu só gero um app/site quando você pede claramente.',
      thinkingSteps: withNn([
        { step: 1, title: 'Explicação contextual', detail: 'Pergunta sobre comportamento anterior respondida sem disparar geração de código.' },
      ]),
    });
  }

  // 8. Se o usuário apenas contou fatos pessoais novos ("Oi, meu nome é Tarlan e minha namorada se chama Ana"),
  //    confirma naturalmente o que guardou em vez de cair numa saudação genérica que ignora os dados!
  if (newlySaved.length > 0 && !isExplicitBuild && !(activeFiles && hasEditVerb)) {
    const rememberedText = newlySaved.map((f) => `**${f.label}:** ${f.value}`).join(' · ');
    const userName = nextMemory.facts.find((f) => f.key === 'user_name')?.value;
    const greet = /\b(oi|ola|opa|fala|eai|bom\s+dia|boa\s+tarde|boa\s+noite)\b/.test(norm)
      ? `Prazer${userName ? `, ${userName}` : ''}! `
      : 'Entendi e já guardei na memória desta conversa! ';
    return finalizeOutcome({
      type: 'chat',
      reply: `${greet}Anotado: ${rememberedText}.\nPode continuar conversando ou me dizer o que quer criar — vou lembrar disso durante toda a conversa!`,
      quickReplies: ['O que você lembra?', 'Quero um site', 'Faz jogo 3D com Three.js'],
      thinkingSteps: withNn([
        {
          step: 1,
          title: 'Fatos pessoais memorizados',
          detail: `${newlySaved.length} fato(s) confirmado(s) em conversa natural.`,
        },
      ]),
    });
  }

  // 8a. Base moderna de padrões Web (HTML5, CSS Baseline, SVG, AVIF/WebP, Web APIs)
  if (!isExplicitBuild) {
    const stdHit = lookupWebStandard(rawTrimmed);
    if (stdHit && (isQuestion || /\b(o\s+que\s+e|explica|diferenca|como\s+usar|como\s+funciona|para\s+que\s+serve|significa)\b/.test(norm))) {
      return finalizeOutcome({
        type: 'chat',
        reply: `**${stdHit.title}** (${stdHit.category})\n${stdHit.summary}\n\nExemplo:\n\`${stdHit.example}\``,
        quickReplies: ['O que é popover API?', 'Diferença entre AVIF e WebP?', 'Como usar @starting-style?'],
        thinkingSteps: withNn([
          {
            step: 1,
            title: 'Base moderna de padrões Web',
            detail: `Referência "${stdHit.title}" (${stdHit.category}) consultada em ${Math.max(1, Math.round(performance.now() - t0))} ms.`,
          },
        ]),
      });
    }
  }

  // 8b. Conversa natural (chat_intents com ANTI-REPETIÇÃO!) e base técnica (pt_knowledge)
  //     Roda ANTES do dicionário para que saudações/palavras de uma só palavra ("salve", "beleza", "valeu", "tchau")
  //     respondam como conversa humana em vez de "essa palavra existe no vocabulário"!
  const chatMatch = tryHandleConversation(db, trimmed, norm, activePlan, t0, recentReplies, nextMemory);
  if (chatMatch && chatMatch.type !== 'build') {
    return finalizeOutcome({ ...chatMatch, thinkingSteps: withNn(chatMatch.thinkingSteps) });
  }

  // 8c. Dicionário erudito / palavras raras (pt_dictionary) + vocabulário completo IME-USP (pt_vocab)
  const dictHit = tryLookupDictionary(db, trimmed, norm, t0);
  if (dictHit && dictHit.type !== 'build') {
    return finalizeOutcome({ ...dictHit, thinkingSteps: withNn(dictHit.thinkingSteps) });
  }

  // 9. Classificação neural de negação com confiança média/alta
  if (nn && nn.top.label === 'CHAT_NEGATION' && nn.top.probability >= 0.72) {
    const negReply = pickFreshReply(
      [
        'Entendi — parece que não acertei o que você queria. Não vou gerar nada novo agora. Me explica com suas palavras qual mudança ou criação você precisa!',
        'Desculpa pelo desencontro! Me diz direto em uma frase o que você quer que eu faça agora que eu ajusto na hora.',
        'Beleza, segurei tudo por aqui pra não fazer algo errado. Qual era exatamente o objetivo?',
      ],
      recentReplies
    );
    return finalizeOutcome({
      type: 'chat',
      reply: negReply,
      thinkingSteps: withNn([
        { step: 1, title: 'Negação detectada pela Rede Neural', detail: `Classe CHAT_NEGATION com ${(nn.top.probability * 100).toFixed(1)}% de confiança.` },
      ]),
    });
  }

  // 10. Fallback neural de alta confiança APENAS quando NÃO há projeto aberto
  //     (NUNCA destrói um jogo/site aberto por chute da rede neural!)
  const hasNonAppNoun =
    /\b(conta|calculo|piada|sentido|diferenca|parte|ideia|favor|pergunta|duvida|pausa|silencio|barulho|fome|sono|frio|calor|sol|chuva|cor|cores|vermelh[ao]|azul|verde|amarel[ao]|rox[ao]|rosa|laranja|pret[ao]|branc[ao]|algo|coisa)\b/.test(
      norm
    );
  if (
    !activeFiles &&
    !startsNegative &&
    !isQuestion &&
    !hasNonAppNoun &&
    nn &&
    (nn.top.label === 'BUILD_APP_EXPLICIT' || nn.top.label === 'BUILD_DOMAIN_SITE') &&
    nn.top.probability >= 0.80
  ) {
    const synHint = deep.synonyms
      .filter((s) => s.category === 'domain')
      .map((s) => s.targetKey.replace(/^domain_/, '').replace(/_/g, ' '))
      .slice(0, 1);
    return finalizeOutcome({ type: 'build', resolvedPrompt: [trimmed, ...synHint].join(' ').trim() });
  }

  // Se a rede neural detectou pedido de recurso mas nenhum app está aberto ainda
  if (!activeFiles && nn && (nn.top.label === 'EDIT_FEATURE_ADD' || nn.top.label === 'SITE_ADD_SECTION' || nn.top.label === 'GAME_ADD_GOAL') && nn.top.probability >= 0.58) {
    return finalizeOutcome({
      type: 'chat',
      reply: 'Ainda não tem nenhum site ou jogo aberto pra eu colocar isso. Me diz primeiro o que você quer criar que já monto sob medida com esse recurso!',
      quickReplies: ['Quero um site', 'Faz jogo do dino', 'Hello World em HTML'],
      thinkingSteps: withNn([
        { step: 1, title: `Intenção ${nn.top.label} sem projeto ativo`, detail: `Confiança neural ${(nn.top.probability * 100).toFixed(1)}%.` },
      ]),
    });
  }

  // 11. Compositor semântico anti-repetição (com MEMÓRIA + GRAFO DE PALAVRAS!)
  const smart = buildIntelligentFallback(
    db,
    rawTrimmed,
    norm,
    parsed,
    deep,
    activePlan,
    recentReplies,
    nn?.top.label || null,
    nn?.top.probability || 0,
    t0,
    nextMemory,
    graph
  );
  return finalizeOutcome({
    type: 'chat',
    reply: smart.reply,
    quickReplies: smart.quickReplies,
    thinkingSteps: withNn(smart.thinkingSteps),
  });
}

function tryApplyLiveEdit(
  raw: string,
  norm: string,
  files: GeneratedFiles,
  plan: GenerationPlan,
  currentMode: OutputMode,
  t0: number
): RawBrainOutcome | null {
  const mkSteps = (actionTitle: string, detail: string): ThinkingStep[] => [
    { step: 1, title: 'Contexto ativo', detail: `Editando o projeto aberto "${plan.customTitle}" sem recriar do zero.` },
    { step: 2, title: actionTitle, detail },
    { step: 3, title: 'Persistência local', detail: `Código atualizado e pronto no localStorage em ${Math.max(1, Math.round(performance.now() - t0))} ms.` },
  ];

  // A) Separar ou juntar arquivos
  if (/\b(separa|separar|separe|dividir|divide|html\s*\+?\s*css\s*\+?\s*js|arquivos?\s+separados?)\b/.test(norm)) {
    const nextPlan: GenerationPlan = { ...plan, mode: 'separated', elapsedMs: Math.max(1, Math.round(performance.now() - t0)) };
    const steps = mkSteps('Conversão de formato', 'Alternado para arquivos separados: index.html, style.css e script.js.');
    return {
      type: 'edit',
      reply: `Separei "${plan.customTitle}" em três arquivos: index.html, style.css e script.js. Você já pode navegar pelas abas ou baixar o .zip no painel ao lado.`,
      files,
      plan: { ...nextPlan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }
  if (/\b(junta|juntar|junte|unir|une|arquivo\s+unico|unico\s+arquivo|tudo\s+em\s+um|em\s+unico\s+arquivo|so\s+um\s+html|um\s+so\s+arquivo|single\s*file)\b/.test(norm)) {
    const nextPlan: GenerationPlan = { ...plan, mode: 'single', filename: 'index.html', language: 'html', isScriptArtifact: false, elapsedMs: Math.max(1, Math.round(performance.now() - t0)) };
    const steps = mkSteps('Conversão de formato', 'Consolidado em arquivo único index.html.');
    return {
      type: 'edit',
      reply: `Juntei tudo de "${plan.customTitle}" em um único arquivo index.html pronto para baixar e abrir offline.`,
      files: { ...files, indexHtml: files.singleHtml || files.indexHtml },
      plan: { ...nextPlan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // B) Troca de título: "muda o título para X", "troca o nome para X"
  const titleMatch = raw.match(/(?:t[íi]tulo|nome|cabe[çc]alho)\s+(?:para|pra|por|:)\s+(.+)$/i);
  if (titleMatch && titleMatch[1].trim().length >= 1) {
    const newTitle = unquote(titleMatch[1]);
    const esc = escapeHtml(newTitle);
    const patchHtml = (html: string) =>
      html
        .replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc}</title>`)
        .replace(/<h1([^>]*)>[\s\S]*?<\/h1>/i, `<h1$1>${esc}</h1>`);

    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: patchHtml(files.singleHtml),
      indexHtml: patchHtml(files.indexHtml),
    };
    const steps = mkSteps('Alteração de título', `Título trocado de "${plan.customTitle}" para "${newTitle}".`);
    return {
      type: 'edit',
      reply: `Alterei o título do aplicativo para "${newTitle}" (tanto na aba <title> quanto no cabeçalho principal).`,
      files: nextFiles,
      plan: { ...plan, customTitle: newTitle, mode: currentMode, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }
  if (/\b(troca|muda|altera|edita).{0,10}(titulo|nome)\b/.test(norm) && !titleMatch) {
    return {
      type: 'chat',
      reply: `Qual novo título você quer colocar em "${plan.customTitle}"? Exemplo: muda o título para "Meu Projeto".`,
      thinkingSteps: mkSteps('Detalhe necessário', 'Pedido de troca de título sem informar o novo nome.'),
    };
  }

  // C) Troca de texto: "troca o texto X por Y", "substitui X por Y", "muda 'X' para 'Y'"
  const quotedReplace = raw.match(/["“](.+?)["”]\s+(?:por|para|pra)\s+["“](.+?)["”]/i);
  const plainReplace = raw.match(
    /(?:troca|trocar|troque|muda|mudar|mude|altera|alterar|substitui|substituir)\s+(?:o\s+texto|a\s+palavra|a\s+frase|o\s+termo)?\s*(.+?)\s+(?:por|para|pra)\s+(.+)$/i
  );
  const candidateReplace = quotedReplace || (
    plainReplace && !/\b(tema|cor|cores|fundo|fonte|titulo|nome|modo|canto|cantos|arquivo|som)\b/i.test(normalizePt(plainReplace[1]))
      ? plainReplace
      : null
  );

  if (candidateReplace) {
    const fromTxt = unquote(candidateReplace[1]);
    const toTxt = unquote(candidateReplace[2]);
    if (fromTxt.length >= 1 && toTxt.length >= 1) {
      const rSingle = replaceVisibleText(files.singleHtml, fromTxt, toTxt);
      const rIndex = replaceVisibleText(files.indexHtml, fromTxt, toTxt);
      const total = rSingle.count || rIndex.count;
      if (total > 0) {
        const nextFiles: GeneratedFiles = {
          ...files,
          singleHtml: rSingle.next,
          indexHtml: rIndex.next,
        };
        const steps = mkSteps('Substituição de texto', `"${fromTxt}" → "${toTxt}" (${total} ocorrência(s) atualizada(s)).`);
        return {
          type: 'edit',
          reply: `Pronto! Troquei "${fromTxt}" por "${toTxt}" em ${total} lugar(es) dentro de "${plan.customTitle}".`,
          files: nextFiles,
          plan: { ...plan, thinkingSteps: steps },
          thinkingSteps: steps,
        };
      }
      return {
        type: 'chat',
        reply: `Não encontrei o texto "${fromTxt}" em "${plan.customTitle}". Confira como ele está escrito na prévia e me mande de novo (ex.: troca "Texto exato" por "Novo texto").`,
        thinkingSteps: mkSteps('Busca sem resultado', `Texto "${fromTxt}" não localizado no HTML visível do projeto ativo.`),
      };
    }
  }
  if (/\b(troca|muda|altera|edita|substitui).{0,12}\b(texto|palavra|frase)\b/.test(norm)) {
    return {
      type: 'chat',
      reply: 'Me diga exatamente qual texto quer trocar e pelo quê. Exemplo: troca o texto "Bem-vindo" por "Olá, visitante!".',
      thinkingSteps: mkSteps('Detalhe necessário', 'Pedido de edição de texto sem informar origem e destino.'),
    };
  }

  // D) Troca de tema ou paleta ("troca o tema para básico", "muda para escuro", "deixa verde", etc.)
  const isAddWidget = /\b(adiciona|adicionar|adicione|coloca|colocar|bota|botar|insere|inserir)\b/.test(norm) && /\b(botao|toggle|switch|icone)\b/.test(norm);
  const asksTheme = !isAddWidget && /\b(tema|modo\s+(escuro|claro|noturno|dark|light|basico|simples|padrao|minimalista|neutro|normal)|paleta|visual|sem\s+enfeite|sem\s+gradiente)\b/.test(norm);
  const asksColor =
    !isAddWidget &&
    (/\b(cor|cores|fundo|pintar|colorir|colore)\b/.test(norm) ||
      /\b(deixa|bota|coloca|poe|usa|aplica|faz|faca|fazer|ficar|fica|muda\s+para|muda\s+pro|troca\s+para|troca\s+pro|volta\s+pro|volta\s+para)\s+(?:o\s+|a\s+)?(?:tema\s+|cor\s+)?(basico|basica|simples|padrao|normal|neutro|minimalista|limpo|original|classico|sepia|pastel|retro|vintage|dourado|ouro|cafe|dracula|nord|azul|verde|vermelho|vermelha|roxo|roxa|rosa|laranja|amarelo|amarela|preto|preta|escuro|claro|branco|branca|cyber|neon|cinza|grafite|violeta|ciano)\b/.test(
        norm
      ));

  if (asksTheme || asksColor) {
    let targetPalette: PalettePreset | null = null;
    if (/\b(basico|basica|simples|padrao|normal|neutro|minimalista|limpo|limpa|original|default|comum|sem\s+enfeite|sem\s+gradiente)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'basic')!;
    else if (/\b(dracula|vampiro)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'dracula')!;
    else if (/\b(nord|gelo|frio)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'nord')!;
    else if (/\b(sepia|papel|livro)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'sepia')!;
    else if (/\b(classico|editorial)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'classic')!;
    else if (/\b(pastel|suave|fofo)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'pastel')!;
    else if (/\b(retro|vintage|antigo)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'retro')!;
    else if (/\b(dourado|ouro|luxo)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'gold')!;
    else if (/\b(cafe|marrom|chocolate)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'coffee')!;
    else if (/\b(escuro|escura|dark|noturno|noite|preto)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'dark')!;
    else if (/\b(cyber|neon|cyberpunk)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'cyber')!;
    else if (/\b(floresta)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'forest')!;
    else if (/\b(claro|clara|light|branco|clean)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'light')!;
    else if (/\b(azul|oceano|ciano)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'ocean')!;
    else if (/\b(verde|esmeralda)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'emerald')!;
    else if (/\b(laranja|sol|quente)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'sunset')!;
    else if (/\b(rosa|pink|magenta)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'rose')!;
    else if (/\b(roxo|roxa|violeta|lilas)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'violet')!;
    else if (/\b(amarelo|amarela|ambar)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'amber')!;
    else if (/\b(cinza|grafite)\b/.test(norm)) targetPalette = PALETTE_PRESETS.find((p) => p.id === 'slate')!;

    // Cor primária hex ou nome específico ("muda a cor para vermelho", "faz cor azul", "deixa verde")
    const hexMatch = raw.match(/#[0-9a-fA-F]{6}\b/);
    const namedColor = Object.keys(COLOR_HEX_MAP).find((c) => new RegExp(`\\b${c}\\b`).test(norm));

    if (!targetPalette && !hexMatch && !namedColor && asksTheme) {
      // Usuário pediu "troca o tema" sem dizer qual → alterna de verdade para o próximo tema!
      const currIdx = PALETTE_PRESETS.findIndex((p) => p.id === plan.theme.id || p.primary.toLowerCase() === plan.theme.primary.toLowerCase());
      targetPalette = PALETTE_PRESETS[(currIdx + 1) % PALETTE_PRESETS.length];
    }

    if (hexMatch || (namedColor && asksColor && !asksTheme)) {
      const primary = hexMatch ? hexMatch[0] : COLOR_HEX_MAP[namedColor!].primary;
      const accent = hexMatch ? hexMatch[0] : COLOR_HEX_MAP[namedColor!].accent;
      const label = hexMatch ? hexMatch[0] : COLOR_HEX_MAP[namedColor!].name;
      const nextFiles = applyCssToBoth(files, (css) => {
        let out = replaceCssVar(css, 'primary', primary);
        out = replaceCssVar(out, 'accent', accent);
        return out;
      });
      const steps = mkSteps('Ajuste de cor principal', `Variáveis --primary (${primary}) e --accent (${accent}) atualizadas.`);
      return {
        type: 'edit',
        reply: `Troquei a cor principal de "${plan.customTitle}" para **${label}** (${primary}). Se quiser outro tom ou mudar para modo escuro, só pedir!`,
        files: nextFiles,
        plan: {
          ...plan,
          theme: { ...plan.theme, primary, accent },
          thinkingSteps: steps,
        },
        thinkingSteps: steps,
      };
    }

    if (targetPalette) {
      const p = targetPalette;
      const nextFiles = applyCssToBoth(files, (css) => {
        let out = css.replace(/\/\* FORJA_THEME_OVERRIDE_START \*\/[\s\S]*?\/\* FORJA_THEME_OVERRIDE_END \*\//g, '').trim();
        out = replaceCssVar(out, 'primary', p.primary);
        out = replaceCssVar(out, 'accent', p.accent);
        out = replaceCssVar(out, 'bg', p.bg);
        out = replaceCssVar(out, 'surface', p.surface);
        out = replaceCssVar(out, 'text', p.text);
        out = out.replace(/\/\*[\s\S]*?Tema:[^*]*\*\//, `/* Gerado localmente pelo banco Forja (.db) · Tema: ${p.name} */`);
        const extraOverride =
          p.id === 'basic'
            ? `\n/* FORJA_THEME_OVERRIDE_START */\n* { box-shadow: none !important; text-shadow: none !important; }\nbody { background: ${p.bg} !important; background-image: none !important; color: ${p.text} !important; font-family: system-ui, -apple-system, sans-serif !important; }\n.hero, .card, .panel, header, section { background: ${p.surface} !important; background-image: none !important; border: 1px solid #d4d4d8 !important; border-radius: 8px !important; }\nbutton, .btn { background: ${p.primary} !important; color: #ffffff !important; border-radius: 6px !important; }\n/* FORJA_THEME_OVERRIDE_END */`
            : `\n/* FORJA_THEME_OVERRIDE_START */\nbody { background: ${p.bg} !important; color: ${p.text} !important; }\n/* FORJA_THEME_OVERRIDE_END */`;
        return out + extraOverride;
      });
      const steps = mkSteps('Troca de tema', `Aplicado tema "${p.name}" (${p.primary} · fundo ${p.bg} · texto ${p.text}).`);
      return {
        type: 'edit',
        reply: `Troquei o tema de "${plan.customTitle}" para **${p.name}**. Se preferir outro visual, é só dizer (ex.: "básico", "escuro", "clássico", "sépia", "pastel", "retrô", "dourado", "café", "drácula", "nord" ou "neon").`,
        files: nextFiles,
        plan: { ...plan, theme: p, thinkingSteps: steps },
        thinkingSteps: steps,
      };
    }
  }

  // E) Ligar/desligar som em jogos/apps
  if (/\b(som|audio|musica|barulho|muta|mudo|silencio)\b/.test(norm)) {
    const mute = /\b(tira|tirar|remove|remover|desliga|desligar|desativa|desativar|sem|muta|mutar|mudo|silencio)\b/.test(norm);
    const patchJs = (js: string) =>
      js
        .replace(/const\s+SOUND_ENABLED\s*=\s*(true|false)/gi, `const SOUND_ENABLED = ${!mute}`)
        .replace(/let\s+soundEnabled\s*=\s*(true|false)/gi, `let soundEnabled = ${!mute}`);

    const nextFiles: GeneratedFiles = {
      ...files,
      scriptJs: patchJs(files.scriptJs),
      singleHtml: patchJs(files.singleHtml),
    };
    const steps = mkSteps('Ajuste de áudio', `Áudio Web Audio alterado para ${mute ? 'desativado' : 'ativado'}.`);
    return {
      type: 'edit',
      reply: mute
        ? `Desativei os sons de "${plan.customTitle}".`
        : `Ativei os sons de "${plan.customTitle}".`,
      files: nextFiles,
      plan: { ...plan, withSound: !mute, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // F) Fonte maior / menor
  if (/\b(fonte|letra|texto)\b/.test(norm) && /\b(aumenta|aumentar|maior|grande|diminui|diminuir|menor|pequeno)\b/.test(norm)) {
    const bigger = /\b(aumenta|aumentar|maior|grande)\b/.test(norm);
    const size = bigger ? '112%' : '90%';
    const nextFiles = applyCssToBoth(files, (css) => `${css}\nhtml { font-size: ${size} !important; }\n`);
    const steps = mkSteps('Ajuste tipográfico', `Escala global definida para ${size}.`);
    return {
      type: 'edit',
      reply: bigger
        ? `Aumentei o tamanho das fontes em "${plan.customTitle}".`
        : `Diminuí o tamanho das fontes em "${plan.customTitle}".`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // G) Cantos arredondados / quadrados
  if (/\b(arredonda|arredondar|arredondado|redondo|quadrado|reto|retos|cantos)\b/.test(norm)) {
    const round = !/\b(quadrado|reto|retos|menos)\b/.test(norm);
    const r = round ? '22px' : '4px';
    const nextFiles = applyCssToBoth(files, (css) => `${css}\n.card, .panel, .hero, .btn, button, input, textarea { border-radius: ${r} !important; }\n`);
    const steps = mkSteps('Ajuste de bordas', `border-radius global ajustado para ${r}.`);
    return {
      type: 'edit',
      reply: round
        ? `Deixei os cartões e botões de "${plan.customTitle}" bem mais arredondados.`
        : `Deixei os cartões e botões de "${plan.customTitle}" com cantos mais retos.`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // H) Adicionar botão flutuante de alternar tema claro/escuro
  if (/\b(botao|toggle|switch)\b/.test(norm) && /\b(tema|claro|escuro|dark|noturno)\b/.test(norm)) {
    if (files.singleHtml.includes('id="forjaThemeToggle"')) {
      return {
        type: 'chat',
        reply: 'Esse projeto já tem o botão flutuante de tema claro/escuro no canto inferior direito!',
        thinkingSteps: mkSteps('Verificação', 'Botão #forjaThemeToggle já presente no código.'),
      };
    }
    const widget = `\n<button id="forjaThemeToggle" type="button" style="position:fixed;right:16px;bottom:16px;z-index:999;border:none;border-radius:999px;padding:10px 14px;background:var(--primary,#2563eb);color:#fff;font-weight:700;font-size:13px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.2);">Alternar tema</button>\n<script>(function(){var b=document.getElementById('forjaThemeToggle'),d=false;if(!b)return;b.addEventListener('click',function(){d=!d;document.documentElement.style.setProperty('--bg',d?'#0f172a':'#f8fafc');document.documentElement.style.setProperty('--surface',d?'#1e293b':'#ffffff');document.documentElement.style.setProperty('--text',d?'#f1f5f9':'#0f172a');b.textContent=d?'Tema claro':'Tema escuro';});})();</script>`;
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(files.singleHtml, widget),
      indexHtml: injectBeforeBodyClose(files.indexHtml, widget),
    };
    const steps = mkSteps('Recurso adicionado', 'Injetado botão flutuante funcional #forjaThemeToggle.');
    return {
      type: 'edit',
      reply: `Adicionei um botão flutuante "Alternar tema" no canto inferior direito de "${plan.customTitle}". Pode testar direto na prévia!`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // I) Adicionar botão voltar ao topo
  if (/\b(voltar\s+ao\s+topo|botao\s+topo|subir)\b/.test(norm)) {
    const widget = `\n<button type="button" onclick="window.scrollTo({top:0,behavior:'smooth'})" style="position:fixed;left:16px;bottom:16px;z-index:999;border:1px solid rgba(100,116,139,.3);border-radius:999px;padding:9px 13px;background:var(--surface,#fff);color:var(--text,#0f172a);font-weight:700;font-size:12px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.12);">↑ Topo</button>`;
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(files.singleHtml, widget),
      indexHtml: injectBeforeBodyClose(files.indexHtml, widget),
    };
    const steps = mkSteps('Recurso adicionado', 'Injetado botão suave "↑ Topo".');
    return {
      type: 'edit',
      reply: 'Adicionei o botão "↑ Topo" no canto inferior esquerdo para rolagem suave.',
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // J) Adicionar rodapé personalizado ("rodapé com X" OU "coloca X no rodapé")
  const footerMatch =
    raw.match(/(?:coloca|bota|p[oõ]e|adiciona|insere|escreve)\s+(.+?)\s+no\s+rodap[eé](?=$|\s|[.!?,;:])/i) ||
    raw.match(/rodap[eé]\s+(?:com\s+|dizendo\s+|texto\s+|para\s+|:)\s*(.+)$/i);
  if (footerMatch && footerMatch[1].trim().length >= 2) {
    const cleanFooter = unquote(footerMatch[1]);
    const text = escapeHtml(cleanFooter);
    const html = `\n<footer style="text-align:center;padding:18px;margin-top:20px;font-size:13px;opacity:.75;border-top:1px solid rgba(100,116,139,.2);">${text}</footer>`;
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(files.singleHtml, html),
      indexHtml: injectBeforeBodyClose(files.indexHtml, html),
    };
    const steps = mkSteps('Estrutura atualizada', `Rodapé adicionado: "${cleanFooter}".`);
    return {
      type: 'edit',
      reply: `Adicionei o rodapé "${cleanFooter}" no final da página.`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // K) Adicionar banner / aviso no topo
  const bannerMatch = raw.match(/(?:banner|aviso|faixa)\s+(?:com\s+|dizendo\s+|texto\s+|:)?\s*(.+)$/i);
  if (bannerMatch && bannerMatch[1].trim().length >= 2) {
    const text = escapeHtml(unquote(bannerMatch[1]));
    const banner = `\n<div id="forjaBanner" style="background:var(--primary,#2563eb);color:#fff;padding:10px 16px;text-align:center;font-size:13px;font-weight:600;display:flex;justify-content:center;align-items:center;gap:12px;"><span>${text}</span><button type="button" onclick="this.parentElement.remove()" style="background:rgba(255,255,255,.2);border:none;color:#fff;border-radius:6px;padding:2px 8px;cursor:pointer;font-weight:700;">×</button></div>`;
    const injectTop = (html: string) => html.replace(/<body([^>]*)>/i, `<body$1>${banner}`);
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectTop(files.singleHtml),
      indexHtml: injectTop(files.indexHtml),
    };
    const steps = mkSteps('Estrutura atualizada', `Banner inserido no topo: "${unquote(bannerMatch[1])}".`);
    return {
      type: 'edit',
      reply: `Adicionei uma faixa de aviso no topo dizendo "${unquote(bannerMatch[1])}" (com botão para fechar).`,
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  // L) Adicionar botão de imprimir
  if (/\b(imprimir|print|pdf)\b/.test(norm)) {
    const btn = `\n<button type="button" onclick="window.print()" style="position:fixed;right:16px;bottom:64px;z-index:999;border:1px solid rgba(100,116,139,.3);border-radius:999px;padding:8px 13px;background:var(--surface,#fff);color:var(--text,#0f172a);font-weight:600;font-size:12px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.12);">Imprimir / PDF</button>`;
    const nextFiles: GeneratedFiles = {
      ...files,
      singleHtml: injectBeforeBodyClose(files.singleHtml, btn),
      indexHtml: injectBeforeBodyClose(files.indexHtml, btn),
    };
    const steps = mkSteps('Recurso adicionado', 'Botão Imprimir/PDF injetado.');
    return {
      type: 'edit',
      reply: 'Adicionei o botão "Imprimir / PDF" no canto inferior direito.',
      files: nextFiles,
      plan: { ...plan, thinkingSteps: steps },
      thinkingSteps: steps,
    };
  }

  return null;
}

function tryHandleConversation(
  db: ForjaDatabase,
  raw: string,
  norm: string,
  activePlan: GenerationPlan | null,
  t0: number,
  recentReplies: string[] = [],
  memory: ConversationMemory | null = null
): RawBrainOutcome | null {
  // Pergunta contextual sobre o app aberto
  if (activePlan && /\b(qual\s+(o\s+)?(app|site|jogo|projeto)\s+aberto|o\s+que\s+ta\s+aberto|o\s+que\s+esta\s+aberto)\b/.test(norm)) {
    return {
      type: 'chat',
      reply: `Agora está aberto "${activePlan.customTitle}" (${activePlan.mode === 'single' ? 'arquivo único' : 'HTML + CSS + JS'}, tema ${activePlan.theme.name}). Você pode pedir para trocar tema, título, texto ou adicionar recursos.`,
      thinkingSteps: [
        { step: 1, title: 'Consulta de contexto', detail: `Projeto ativo lido da sessão local: "${activePlan.customTitle}".` },
      ],
    };
  }

  // Checa intenções conversacionais da tabela chat_intents
  let intents: ChatIntentRow[] = [];
  try {
    intents = db.queryRows<ChatIntentRow>('SELECT * FROM chat_intents');
  } catch {
    return null;
  }

  const wordCount = norm.split(/\s+/).filter(Boolean).length;
  const userName = memory?.facts.find((f) => f.key === 'user_name')?.value;

  for (const row of intents) {
    const alts = row.patterns.split('|').map((p) => normalizePt(p)).filter(Boolean);
    const matched = alts.find((alt) => {
      const rx = new RegExp(`(^|\\s)${escapeRegExp(alt)}(\\s|[!?.,]|$)`);
      return rx.test(norm);
    });
    if (!matched) continue;

    // Se a pessoa digitou algo longo contendo "bom dia" + palavras de tema ("site bom dia"), deixa o builder agir!
    if ((row.intent_key === 'saudacao_bom_dia' || row.intent_key === 'saudacao_boa_noite' || row.intent_key === 'saudacao_boa_tarde') && /\b(site|pagina|app|jogo|cartao)\b/.test(norm)) {
      continue;
    }
    if ((row.intent_key === 'saudacao_oi' || row.intent_key === 'ta_ai') && wordCount > 4 && /\b(site|app|jogo|calculadora|hello|html|3d|three)\b/.test(norm)) {
      continue;
    }
    if (row.intent_key === 'saudacao_oi' && /\b(hello\s*worl?d)\b/.test(norm)) {
      continue;
    }
    if (row.intent_key === 'fala_de_jogos_3d' && /\b(faz|faca|fazer|cria|crie|criar|gera|gerar|monta|montar)\b/.test(norm) && !raw.includes('?')) {
      continue;
    }

    let answers: string[] = [];
    try {
      answers = JSON.parse(row.responses_json);
    } catch {
      answers = [];
    }
    if (!answers.length) continue;

    let reply = pickFreshReply(answers, recentReplies) || answers[(Date.now() + raw.length) % answers.length];
    if (reply === 'DYNAMIC_CLOCK') {
      const now = new Date();
      reply = `Agora são ${now.toLocaleTimeString('pt-BR')} de ${now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}.`;
    } else if (reply === 'DYNAMIC_DB_STATS') {
      const st = db.getStats();
      const mb = (st.fileSizeBytes / (1024 * 1024)).toFixed(2);
      reply = `O banco local está com **${mb} MB** em memória (**forjadb_pt.db.gz**) e reúne: **${st.nnTotalParams.toLocaleString('pt-BR')} parâmetros reais na rede neural profunda** (${st.nnAccuracy}% treino / ${st.nnValAccuracy}% validação), **${st.vocabCount.toLocaleString('pt-BR')} palavras reais do português brasileiro (IME-USP)**, **${st.lemmaCount.toLocaleString('pt-BR')} análises morfológicas**, **${st.semanticCount} regras semânticas palavra por palavra**, **${st.colloquialCount} gírias/abreviações/typos**, **${st.intentSynonymsCount} sinônimos de intenção**, **${st.featureModulesCount} módulos HTML/CSS/JS injetáveis**, ${st.dictionaryCount} palavras raras, ${st.domainsCount} domínios de sites, ${st.blueprintsCount} apps/jogos e ${st.variantsCount + st.domainVariantsCount} páginas HTML pré-compiladas.`;
    } else if (userName && row.intent_key.startsWith('saudacao_') && !reply.toLowerCase().includes(userName.toLowerCase())) {
      reply = reply.replace(/^([^!.,?]+)([!.,?])/, `$1, ${userName}$2`);
    }

    return {
      type: 'chat',
      reply,
      thinkingSteps: [
        { step: 1, title: 'Modo conversa', detail: `Identifiquei uma conversa natural (${row.category}: "${matched}") sem pedido de novo app.` },
        { step: 2, title: 'Resposta variada do banco .db', detail: `Selecionada resposta sem repetição da tabela chat_intents (${row.intent_key}, ${answers.length} variações) em ${Math.max(1, Math.round(performance.now() - t0))} ms.` },
      ],
    };
  }

  // Pesquisa direta na base técnica offline (pt_knowledge) para perguntas como "o que é padding", "explica grid"
  if (/\b(o\s+que\s+e|explica|para\s+que\s+serve|como\s+funciona|significa|diferenca)\b/.test(norm)) {
    const kRows = db.queryRows<KnowledgeRow>('SELECT category, term, description FROM pt_knowledge');
    const hit = kRows.find((k) => {
      const tNorm = normalizePt(k.term.replace(/[<>]/g, ''));
      return tNorm.length >= 3 && norm.includes(tNorm.split(' ')[0]);
    });
    if (hit) {
      return {
        type: 'chat',
        reply: `**${hit.term}** (${hit.category}): ${hit.description}`,
        thinkingSteps: [
          { step: 1, title: 'Consulta técnica offline', detail: `Pergunta conceitual detectada. Busca realizada na tabela pt_knowledge.` },
          { step: 2, title: 'Correspondência encontrada', detail: `Termo "${hit.term}" retornado em ${Math.max(1, Math.round(performance.now() - t0))} ms.` },
        ],
      };
    }
  }

  return null;
}

function tryLookupDictionary(
  db: ForjaDatabase,
  raw: string,
  norm: string,
  t0: number
): RawBrainOutcome | null {
  try {
    // Pedido de palavra rara aleatória ("me fala uma palavra rara", "palavra difícil")
    if (/\b(palavra\s+(rara|dificil|diferente|erudita|bonita)|ensina\s+uma\s+palavra|me\s+da\s+uma\s+palavra)\b/.test(norm)) {
      const rows = db.queryRows<DictionaryRow>(
        'SELECT word, rarity, definition, synonyms FROM pt_dictionary ORDER BY word'
      );
      if (rows.length > 0) {
        const pick = rows[Math.floor((Date.now() + raw.length * 17) % rows.length)];
        return {
          type: 'chat',
          reply: `**${pick.word}** (${pick.rarity}): ${pick.definition}\nSinônimos: ${pick.synonyms}.`,
          thinkingSteps: [
            {
              step: 1,
              title: 'Dicionário erudito offline',
              detail: `Sorteada palavra rara da tabela pt_dictionary (${rows.length} verbetes) em ${Math.max(1, Math.round(performance.now() - t0))} ms.`,
            },
          ],
        };
      }
    }

    const cleaned = norm.replace(/[?!.,;:"]/g, '').trim();
    const askMatch = cleaned.match(
      /^(?:o\s+que\s+significa|qual\s+(?:o\s+)?significado\s+de|significado\s+de|define|definicao\s+de|sinonimos?\s+de|o\s+que\s+quer\s+dizer|o\s+que\s+e|me\s+explica)\s+(?:a\s+palavra\s+|o\s+termo\s+)?([a-z0-9-]+)$/
    );

    const candidate = askMatch
      ? askMatch[1]
      : cleaned.split(/\s+/).length === 1 && cleaned.length >= 4
        ? cleaned
        : '';

    const existsMatch = cleaned.match(
      /^(?:a\s+palavra\s+)?([a-z0-9-]+)\s+existe(?:\s+(?:em|no)\s+portugues)?$|^como\s+se\s+escreve\s+([a-z0-9-]+)$|^verifica(?:r)?\s+(?:a\s+palavra\s+)?([a-z0-9-]+)$/
    );
    const vocabQuery = existsMatch ? (existsMatch[1] || existsMatch[2] || existsMatch[3]) : '';

    if (!candidate && !vocabQuery) return null;

    if (candidate) {
      const hit = db.queryRows<DictionaryRow>(
        'SELECT word, rarity, definition, synonyms FROM pt_dictionary WHERE normalized = ? LIMIT 1',
        [candidate]
      )[0];

      if (hit) {
        return {
          type: 'chat',
          reply: `**${hit.word}** (${hit.rarity}): ${hit.definition}\nSinônimos: ${hit.synonyms}.`,
          thinkingSteps: [
            {
              step: 1,
              title: 'Consulta ao dicionário erudito',
              detail: `Verbete "${hit.word}" encontrado na tabela pt_dictionary em ${Math.max(1, Math.round(performance.now() - t0))} ms.`,
            },
          ],
        };
      }
    }

    // Consulta explícita de existência/grafia no vocabulário completo IME-USP (261 mil+ palavras!)
    const vocabCandidate = vocabQuery || (cleaned.split(/\s+/).length === 1 && cleaned.length >= 4 ? candidate : '');

    if (vocabCandidate) {
      const vocabHit = db.queryRows<{ word: string }>(
        'SELECT word FROM pt_vocab WHERE normalized = ? LIMIT 1',
        [vocabCandidate]
      )[0];
      if (vocabHit) {
        return {
          type: 'chat',
          reply: `Sim! **"${vocabHit.word}"** existe no vocabulário brasileiro oficial do banco local \`pt_vocab\` (261 mil+ palavras do IME-USP).\nAinda não tenho definição detalhada para esse termo específico em \`pt_dictionary\`, mas confirmo a grafia exata: **${vocabHit.word}**.`,
          thinkingSteps: [
            {
              step: 1,
              title: 'Consulta ao vocabulário completo (IME-USP)',
              detail: `Termo "${vocabHit.word}" validado na tabela indexada pt_vocab em ${Math.max(1, Math.round(performance.now() - t0))} ms.`,
            },
          ],
        };
      }
      if (vocabQuery) {
        const prefix = vocabQuery.slice(0, Math.max(3, vocabQuery.length - 2));
        const suggestions = db
          .queryRows<{ word: string }>('SELECT word FROM pt_vocab WHERE normalized LIKE ? LIMIT 6', [`${prefix}%`])
          .map((r) => r.word);
        const sugText = suggestions.length ? ` Palavras parecidas: ${suggestions.join(', ')}.` : '';
        return {
          type: 'chat',
          reply: `Não encontrei **"${vocabQuery}"** na lista oficial de 261 mil+ palavras do IME-USP.${sugText}`,
          thinkingSteps: [
            {
              step: 1,
              title: 'Verificação ortográfica offline',
              detail: `Sem correspondência exata em pt_vocab para "${vocabQuery}"; sugeridas variações por prefixo "${prefix}".`,
            },
          ],
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}
