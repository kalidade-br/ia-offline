import type {
  ChatMessage,
  ConversationMemory,
  GenerationPlan,
  MemoryAction,
  MemoryFact,
  PendingAction,
  PendingBrief,
  ThinkingStep,
} from '../types';
import { normalizePt } from './sqliteStore';

const NOT_A_NAME = new Set([
  'um', 'uma', 'o', 'a', 'os', 'as', 'de', 'da', 'do', 'eu', 'voce', 'vc', 'tu',
  'feliz', 'triste', 'novo', 'nova', 'bem', 'mal', 'muito', 'legal', 'bom', 'boa',
  'grande', 'pequeno', 'otimo', 'otima', 'pronto', 'pronta', 'aqui', 'agora', 'hoje',
  'dev', 'programador', 'programadora', 'estudante', 'gamer', 'fa', 'fã', 'amigo',
  'amiga', 'namorado', 'namorada', 'cliente', 'dono', 'dona', 'pai', 'mae', 'mãe',
  'pessoa', 'usuario', 'brasileiro', 'brasileira', 'cansado', 'cansada', 'animado',
  'animada', 'apaixonado', 'apaixonada', 'inteligente', 'curioso', 'curiosa',
  'sozinho', 'sozinha', 'rico', 'rica', 'pobre', 'alto', 'alta', 'baixo', 'baixa',
  'simples', 'normal', 'basico', 'basica', 'dark', 'claro', 'escuro', 'azul',
  'verde', 'rosa', 'roxo', 'vermelho', 'preto', 'branco', 'site', 'app', 'jogo',
  'qual', 'quem', 'que', 'nao', 'sim', 'nada', 'tudo', 'isso', 'aquele', 'aquela',
  'meu', 'minha', 'seu', 'sua', 'deus', 'cara', 'mano', 'velho', 'tipo', 'coisa',
]);

const TOPIC_STOP = new Set([
  'o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'de', 'do', 'da', 'dos', 'das',
  'em', 'no', 'na', 'nos', 'nas', 'por', 'para', 'pra', 'pro', 'com', 'sem', 'e',
  'ou', 'mas', 'que', 'se', 'eu', 'voce', 'vc', 'tu', 'ele', 'ela', 'eles', 'elas',
  'nos', 'meu', 'minha', 'meus', 'minhas', 'seu', 'sua', 'seus', 'suas', 'isso',
  'isto', 'esse', 'essa', 'aquele', 'aquela', 'ta', 'to', 'esta', 'estou', 'esta',
  'estao', 'foi', 'era', 'ser', 'ter', 'vai', 'vou', 'ja', 'nao', 'sim', 'bem',
  'mal', 'muito', 'mais', 'menos', 'ai', 'ae', 'aqui', 'la', 'ali', 'ate', 'sobre',
  'como', 'quando', 'onde', 'qual', 'quais', 'porque', 'pq', 'tipo', 'coisa', 'algo',
  'faz', 'fazer', 'cria', 'criar', 'quero', 'queria', 'pode', 'deixa', 'deixar',
  'coloca', 'colocar', 'bota', 'botar', 'muda', 'mudar', 'troca', 'trocar', 'tira',
  'tirar', 'adiciona', 'adicionar', 'lembra', 'lembrar', 'sabe', 'saber', 'disse',
  'falei', 'pedi', 'antes', 'depois', 'agora', 'hoje', 'tudo', 'nada', 'tambem', 'tmb',
  'tbm', 'so', 'só', 'mesmo', 'ainda', 'entao', 'pois', 'pelo', 'pela', 'nesse',
  'nessa', 'num', 'numa', 'fica', 'ficar', 'agora', 'favor', 'pfv', 'pf', 'ola', 'oi',
]);

function cleanValue(raw: string): string {
  return raw
    .trim()
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
    .replace(/[.!?,;:]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function capitalizeName(raw: string): string {
  const c = cleanValue(raw);
  if (!c) return '';
  return c
    .split(/\s+/)
    .slice(0, 3)
    .map((w) => (w.length <= 2 && /^(de|da|do|dos|das|e)$/i.test(w) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()))
    .join(' ');
}

function looksLikePersonName(candidate: string): boolean {
  const clean = cleanValue(candidate);
  if (clean.length < 2 || clean.length > 36) return false;
  if (/[?!\d/\\@#$%^&*_=+<>{}[\]]/.test(clean)) return false;
  const parts = clean.split(/\s+/);
  if (parts.length > 3) return false;
  const firstNorm = normalizePt(parts[0]);
  if (firstNorm.length < 2 || NOT_A_NAME.has(firstNorm)) return false;
  return true;
}

export function createEmptyMemory(): ConversationMemory {
  return {
    facts: [],
    actions: [],
    preferences: [],
    entities: [],
    updatedAt: Date.now(),
  };
}

function cloneMemory(mem?: ConversationMemory | null): ConversationMemory {
  if (!mem) return createEmptyMemory();
  return {
    facts: Array.isArray(mem.facts) ? mem.facts.map((f) => ({ ...f })) : [],
    actions: Array.isArray(mem.actions) ? mem.actions.map((a) => ({ ...a })) : [],
    preferences: Array.isArray(mem.preferences) ? [...mem.preferences] : [],
    currentGoal: mem.currentGoal,
    lastTopic: mem.lastTopic,
    lastUserMessage: mem.lastUserMessage,
    lastAssistantOffer: mem.lastAssistantOffer,
    pendingAction: mem.pendingAction ? { ...mem.pendingAction } : null,
    entities: Array.isArray(mem.entities) ? [...mem.entities] : [],
    updatedAt: mem.updatedAt || Date.now(),
  };
}

function upsertFact(mem: ConversationMemory, fact: Omit<MemoryFact, 'timestamp'>, ts = Date.now()) {
  const idx = mem.facts.findIndex((f) => f.key === fact.key);
  const entry: MemoryFact = { ...fact, timestamp: ts };
  if (idx >= 0) {
    mem.facts[idx] = entry;
  } else {
    mem.facts.push(entry);
  }
  // Limite generoso mantendo os fatos mais recentes se crescer demais
  if (mem.facts.length > 60) {
    mem.facts = mem.facts.slice(-60);
  }
}

function addPreference(mem: ConversationMemory, pref: string) {
  const clean = cleanValue(pref);
  if (!clean || clean.length < 3 || clean.length > 60) return;
  const n = normalizePt(clean);
  if (!mem.preferences.some((p) => normalizePt(p) === n)) {
    mem.preferences.push(clean);
    if (mem.preferences.length > 30) mem.preferences = mem.preferences.slice(-30);
  }
}

function addEntity(mem: ConversationMemory, entity: string) {
  const clean = cleanValue(entity);
  if (clean.length < 2 || clean.length > 32) return;
  const n = normalizePt(clean);
  if (NOT_A_NAME.has(n) || TOPIC_STOP.has(n)) return;
  if (!mem.entities.some((e) => normalizePt(e) === n)) {
    mem.entities.push(clean);
    if (mem.entities.length > 40) mem.entities = mem.entities.slice(-40);
  }
}

export function getFact(mem: ConversationMemory | null | undefined, key: string): MemoryFact | undefined {
  if (!mem) return undefined;
  return mem.facts.find((f) => f.key === key);
}

/**
 * Extrai automaticamente fatos, nomes, preferências, datas, notas explícitas e objetivo
 * de cada mensagem enviada pelo usuário.
 */
export function extractMemoryFromUserMessage(
  existing: ConversationMemory | null | undefined,
  rawText: string,
  activePlan: GenerationPlan | null = null,
  ts = Date.now()
): { memory: ConversationMemory; newlySaved: MemoryFact[] } {
  const mem = cloneMemory(existing);
  const raw = rawText.trim();
  const norm = normalizePt(raw);
  const newlySaved: MemoryFact[] = [];

  if (!raw) return { memory: mem, newlySaved };

  // Não extrai fatos falsos de perguntas de consulta de memória
  const isMemoryQuestion =
    /^(qual\s+(e\s+)?(o\s+|a\s+)?(meu|minha|seu|sua)|como\s+(eu\s+)?me\s+chamo|o\s+que\s+(voce|vc|tu)\s+(lembra|sabe)|o\s+que\s+(a\s+gente|nos|voce|vc)\s+(ta|esta)\s+fazendo|o\s+que\s+eu\s+(disse|falei|pedi)|resum[ae]|esquece\s+(tudo|isso)|limpa\s+(a\s+)?memoria)\b/.test(
      norm
    );

  const trackFact = (key: string, label: string, value: string) => {
    const prev = getFact(mem, key);
    const entry: Omit<MemoryFact, 'timestamp'> = {
      key,
      label,
      value,
      sourceText: raw.slice(0, 120),
    };
    upsertFact(mem, entry, ts);
    if (!prev || normalizePt(prev.value) !== normalizePt(value)) {
      newlySaved.push({ ...entry, timestamp: ts });
    }
  };

  if (!isMemoryQuestion) {
    // 1. Nota explícita: "lembra que ...", "guarda que ...", "anota que ...", "não esquece que ..."
    const noteRx = raw.match(
      /(?:lembra(?:-se)?|guarda|anota|memoriza|salva|nao\s+esque[çc]a|n[ãa]o\s+esquece)\s+(?:que|isso\s*[:\-]?|a[ií]\s*[:\-]?)\s+(.+)$/i
    );
    if (noteRx && cleanValue(noteRx[1]).length >= 3) {
      const noteVal = cleanValue(noteRx[1]);
      const slug = normalizePt(noteVal).replace(/[^a-z0-9]+/g, '_').slice(0, 24) || 'nota';
      trackFact(`note:${slug}`, 'Anotação salva', noteVal);
      // Tenta também extrair fatos internos dentro do "lembra que ..."
      const inner = noteVal;
      const innerUserName = inner.match(/\bmeu\s+nome\s+[eé]\s+([A-Za-zÀ-Úà-ú]+(?:\s+[A-Za-zÀ-Úà-ú]+){0,2})/i);
      if (innerUserName && looksLikePersonName(innerUserName[1])) {
        const name = capitalizeName(innerUserName[1]);
        trackFact('user_name', 'Seu nome', name);
        addEntity(mem, name);
      }
      const innerPartner = inner.match(/\b(?:minha\s+namorada|meu\s+namorado|minha\s+esposa|meu\s+marido|meu\s+amor)\s+(?:se\s+chama|[eé])\s+([A-Za-zÀ-Úà-ú]+(?:\s+[A-Za-zÀ-Úà-ú]+){0,2})/i);
      if (innerPartner && looksLikePersonName(innerPartner[1])) {
        const name = capitalizeName(innerPartner[1]);
        trackFact('partner_name', 'Nome da pessoa especial', name);
        addEntity(mem, name);
      }
    }

    // 2. Nome do próprio usuário
    const userNamePatterns = [
      /\bmeu\s+nome\s+(?:[eé]|e)\s+([A-Za-zÀ-Úà-ú]+(?:\s+[A-Za-zÀ-Úà-ú]+){0,2})(?=\s*(?:[,.;!]|$|\be\b|\btenho\b|\bmoro\b|\bquero\b|\beu\b))/i,
      /\bme\s+chamo\s+([A-Za-zÀ-Úà-ú]+(?:\s+[A-Za-zÀ-Úà-ú]+){0,2})(?=\s*(?:[,.;!]|$|\be\b|\btenho\b|\bmoro\b|\bquero\b))/i,
      /\bpode\s+me\s+chamar\s+de\s+([A-Za-zÀ-Úà-ú]+(?:\s+[A-Za-zÀ-Úà-ú]+){0,2})(?=\s*(?:[,.;!]|$|\be\b))/i,
      /\b(?:eu\s+)?sou\s+(?:o|a)\s+([A-ZÀ-Úa-zà-ú]{2,20})(?=\s*(?:[,.;!]|$|\be\b))/i,
    ];
    for (const rx of userNamePatterns) {
      const m = raw.match(rx);
      if (m && looksLikePersonName(m[1])) {
        const name = capitalizeName(m[1]);
        trackFact('user_name', 'Seu nome', name);
        addEntity(mem, name);
        break;
      }
    }

    // 3. Nome de namorada(o), esposa(o), mãe, pai, amigo(a), pet, projeto
    const relationPatterns: Array<{ rx: RegExp; key: string; label: string }> = [
      {
        rx: /\b(?:minha\s+namorada|meu\s+namorado|minha\s+esposa|meu\s+marido|meu\s+crush|minha\s+crush|meu\s+amor)\s+(?:se\s+chama|[eé]|e)\s+([A-Za-zÀ-Úà-ú]+(?:\s+[A-Za-zÀ-Úà-ú]+){0,2})(?=\s*(?:[,.;!]|$|\be\b|\bfaz\b|\be\s+))/i,
        key: 'partner_name',
        label: 'Nome da pessoa especial',
      },
      {
        rx: /\b(?:o\s+)?nome\s+(?:dela|dele)\s+(?:[eé]|e)\s+([A-Za-zÀ-Úà-ú]+(?:\s+[A-Za-zÀ-Úà-ú]+){0,2})(?=\s*(?:[,.;!]|$|\be\b))/i,
        key: 'partner_name',
        label: 'Nome mencionado',
      },
      {
        rx: /\bminha\s+m[aã]e\s+(?:se\s+chama|[eé]|e)\s+([A-Za-zÀ-Úà-ú]+(?:\s+[A-Za-zÀ-Úà-ú]+){0,2})(?=\s*(?:[,.;!]|$|\be\b))/i,
        key: 'mother_name',
        label: 'Nome da mãe',
      },
      {
        rx: /\bmeu\s+pai\s+(?:se\s+chama|[eé]|e)\s+([A-Za-zÀ-Úà-ú]+(?:\s+[A-Za-zÀ-Úà-ú]+){0,2})(?=\s*(?:[,.;!]|$|\be\b))/i,
        key: 'father_name',
        label: 'Nome do pai',
      },
      {
        rx: /\b(?:meu\s+cachorro|minha\s+cachorra|meu\s+gato|minha\s+gata|meu\s+pet)\s+(?:se\s+chama|[eé]|e)\s+([A-Za-zÀ-Úà-ú]+(?:\s+[A-Za-zÀ-Úà-ú]+){0,1})(?=\s*(?:[,.;!]|$|\be\b))/i,
        key: 'pet_name',
        label: 'Nome do pet',
      },
      {
        rx: /\b(?:meu\s+melhor\s+amigo|minha\s+melhor\s+amiga|meu\s+amigo|minha\s+amiga)\s+(?:se\s+chama|[eé]|e)\s+([A-Za-zÀ-Úà-ú]+(?:\s+[A-Za-zÀ-Úà-ú]+){0,2})(?=\s*(?:[,.;!]|$|\be\b))/i,
        key: 'friend_name',
        label: 'Nome do amigo(a)',
      },
      {
        rx: /\b(?:meu\s+projeto|minha\s+empresa|minha\s+loja|minha\s+marca|meu\s+site|meu\s+canal|meu\s+cla|meu\s+cl[aã])\s+(?:se\s+chama|[eé]|e)\s+([A-Za-zÀ-Úà-ú0-9]+(?:\s+[A-Za-zÀ-Úà-ú0-9]+){0,3})(?=\s*(?:[,.;!]|$|\be\b))/i,
        key: 'project_name',
        label: 'Nome do projeto/marca',
      },
    ];

    for (const rel of relationPatterns) {
      const m = raw.match(rel.rx);
      if (m && (rel.key === 'project_name' ? cleanValue(m[1]).length >= 2 : looksLikePersonName(m[1]))) {
        const val = rel.key === 'project_name' ? cleanValue(m[1]) : capitalizeName(m[1]);
        trackFact(rel.key, rel.label, val);
        addEntity(mem, val);
      }
    }

    // 4. Idade, cidade e profissão/estudo
    const ageM = norm.match(/\b(?:eu\s+)?tenho\s+(\d{1,3})\s+anos?\b/);
    if (ageM) {
      const age = Number(ageM[1]);
      if (age >= 4 && age <= 120) trackFact('user_age', 'Idade', `${age} anos`);
    }

    const cityM = raw.match(/\b(?:eu\s+)?moro\s+(?:em|na|no)\s+([A-Za-zÀ-Úà-ú]+(?:\s+[A-Za-zÀ-Úà-ú]+){0,3})(?=\s*(?:[,.;!]|$|\be\b|\btenho\b))/i);
    if (cityM && cleanValue(cityM[1]).length >= 2 && !NOT_A_NAME.has(normalizePt(cityM[1]))) {
      const city = capitalizeName(cityM[1]);
      trackFact('user_city', 'Cidade/local', city);
      addEntity(mem, city);
    }

    const workM = raw.match(/\b(?:eu\s+)?(?:trabalho\s+(?:com|como|na|no)|estudo|fa[çc]o\s+faculdade\s+de)\s+([A-Za-zÀ-Úà-ú0-9\s]{3,40})(?=\s*(?:[,.;!]|$|\be\s+quero\b))/i);
    if (workM && cleanValue(workM[1]).length >= 3) {
      trackFact('user_work', 'Trabalho/estudo', cleanValue(workM[1]));
    }

    // 5. Datas especiais / prazos
    const dateNumM = raw.match(/\b(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b/);
    const dateTxtM = raw.match(/\b(?:dia\s+)?(\d{1,2}\s+de\s+(?:janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)(?:\s+de\s+\d{4})?)\b/i);
    if (dateNumM) trackFact('special_date', 'Data mencionada', dateNumM[1]);
    else if (dateTxtM) trackFact('special_date', 'Data mencionada', cleanValue(dateTxtM[1]));

    const durM = raw.match(/\b(\d+\s+(?:anos?|meses|m[eê]s|dias|semanas))\s+(?:de\s+(?:namoro|casamento|amizade|relacionamento)|juntos)\b/i);
    if (durM) trackFact('duration', 'Tempo mencionado', cleanValue(durM[0]));

    // 6. Gostos e preferências explícitas
    const likeM = raw.match(/\b(?:eu\s+)?(?:gosto\s+(?:muito\s+)?de|amo|adoro|curto|prefiro)\s+([A-Za-zÀ-Úà-ú0-9\s,]{2,45})(?=\s*(?:[.!;]|$|\bmas\b|\be\s+nao\b))/i);
    if (likeM && cleanValue(likeM[1]).length >= 2) {
      const val = cleanValue(likeM[1]);
      if (!/^(saber|entender|fazer\s+uma\s+pergunta|que\s+voce|q\s+vc|voce\s+seja)/i.test(normalizePt(val))) {
        addPreference(mem, `gosta de ${val}`);
        trackFact(`pref_like:${normalizePt(val).slice(0, 18)}`, 'Preferência', `Gosta de ${val}`);
      }
    }

    const dislikeM = raw.match(/\b(?:eu\s+)?(?:n[ãa]o\s+gosto\s+de|nao\s+curto|odeio|evita)\s+([A-Za-zÀ-Úà-ú0-9\s]{2,40})(?=\s*(?:[.!;]|$|\bmas\b))/i);
    if (dislikeM && cleanValue(dislikeM[1]).length >= 2) {
      const val = cleanValue(dislikeM[1]);
      addPreference(mem, `evita ${val}`);
      trackFact(`pref_avoid:${normalizePt(val).slice(0, 18)}`, 'Evitar', val);
    }

    // 7. Preferências técnicas/visuais de código usadas nos pedidos
    const styleSignals: Array<[RegExp, string]> = [
      [/\bsomente\s+texto\b|\bso\s+texto\b/, 'somente texto'],
      [/\bhtml\s+puro\b|\bsem\s+css\b/, 'HTML puro (sem CSS)'],
      [/\bsem\s+fonte\b|\bsem\s+fontes\b/, 'sem fonte personalizada'],
      [/\bsem\s+cor\b|\bsem\s+cores\b/, 'sem cores'],
      [/\bsem\s+sombra\b/, 'sem sombras'],
      [/\bsem\s+borda\b/, 'sem bordas'],
      [/\bsem\s+js\b|\bsem\s+javascript\b/, 'sem JavaScript'],
      [/\bsem\s+som\b|\bmudo\b/, 'sem som'],
      [/\bcom\s+som\b/, 'com som'],
      [/\bmodo\s+escuro\b|\btema\s+escuro\b|\bdark\b/, 'modo escuro'],
      [/\bmodo\s+claro\b|\btema\s+claro\b|\blight\b/, 'modo claro'],
      [/\bminimalista\b|\bsimples\b|\bbasico\b/, 'visual simples/minimalista'],
    ];
    for (const [rx, label] of styleSignals) {
      if (rx.test(norm)) addPreference(mem, label);
    }

    // 8. Objetivo explícito declarado pelo usuário
    const goalM = raw.match(/\b(?:estou|to|t[oô])\s+(?:fazendo|criando|montando|querendo|tentando)\s+(?:fazer\s+)?(.{4,70})/i);
    if (goalM) {
      mem.currentGoal = cleanValue(goalM[1]);
    } else if (activePlan?.customTitle) {
      mem.currentGoal = `Trabalhando em "${activePlan.customTitle}"`;
    }

    // 9. Tópico recente (palavras de conteúdo mais relevantes)
    const contentWords = raw
      .replace(/[?!.,;:()"]/g, ' ')
      .split(/\s+/)
      .filter((w) => {
        const nw = normalizePt(w);
        return nw.length >= 4 && !TOPIC_STOP.has(nw) && !/^\d+$/.test(nw);
      });
    if (contentWords.length > 0) {
      mem.lastTopic = contentWords.slice(0, 5).join(', ');
    }

    // Captura nomes próprios com inicial maiúscula no meio da frase
    const properMatches = raw.slice(1).match(/\b[A-ZÀ-Ú][a-zà-ú]{2,18}\b/g);
    if (properMatches) {
      for (const pm of properMatches.slice(0, 4)) {
        if (!NOT_A_NAME.has(normalizePt(pm)) && !TOPIC_STOP.has(normalizePt(pm))) {
          addEntity(mem, pm);
        }
      }
    }
  }

  mem.lastUserMessage = raw.slice(0, 180);
  mem.updatedAt = ts;

  return { memory: mem, newlySaved };
}

export function recordActionInMemory(
  existing: ConversationMemory | null | undefined,
  action: Omit<MemoryAction, 'timestamp'>,
  currentGoal?: string
): ConversationMemory {
  const mem = cloneMemory(existing);
  const ts = Date.now();
  mem.actions.push({ ...action, timestamp: ts });
  if (mem.actions.length > 60) mem.actions = mem.actions.slice(-60);
  if (currentGoal) mem.currentGoal = currentGoal;
  mem.updatedAt = ts;
  return mem;
}

export function recordAssistantTurnInMemory(
  existing: ConversationMemory | null | undefined,
  assistantText: string
): ConversationMemory {
  const mem = cloneMemory(existing);
  // Se a resposta terminou com uma pergunta ou oferta, guarda para resolver "sim/pode ser"
  const trimmed = assistantText.trim();
  if (trimmed.includes('?')) {
    const parts = trimmed.split(/(?<=[.!?])\s+/);
    const lastQ = [...parts].reverse().find((p) => p.includes('?'));
    if (lastQ) mem.lastAssistantOffer = lastQ.slice(0, 160);
  }
  mem.updatedAt = Date.now();
  return mem;
}

/**
 * Reconstrói a memória completa a partir das mensagens antigas (compatibilidade total
 * com conversas já salvas no localStorage antes da memória existir!).
 */
export function rebuildMemoryFromMessages(messages: ChatMessage[]): ConversationMemory {
  let mem = createEmptyMemory();
  let latestPlan: GenerationPlan | null = null;
  for (const msg of messages) {
    if (msg.role === 'user') {
      mem = extractMemoryFromUserMessage(mem, msg.text, latestPlan, msg.timestamp).memory;
    } else {
      if (msg.plan) latestPlan = msg.plan;
      if (msg.kind === 'build' && msg.plan) {
        mem = recordActionInMemory(
          mem,
          { kind: 'build', summary: `Criou "${msg.plan.customTitle}"`, detail: `Tema ${msg.plan.theme.name}` },
          `Trabalhando em "${msg.plan.customTitle}"`
        );
      } else if (msg.kind === 'edit' && msg.plan) {
        const lastStep = msg.thinkingSteps?.find((s) =>
          /altera|patch|strip|injet|troca|ajuste|recurso|remov|adi|final|vidas|pausa/i.test(s.title)
        );
        mem = recordActionInMemory(
          mem,
          {
            kind: 'edit',
            summary: `Editou "${msg.plan.customTitle}"`,
            detail: lastStep ? lastStep.title : msg.text.slice(0, 90),
          },
          `Trabalhando em "${msg.plan.customTitle}"`
        );
      }
      mem = recordAssistantTurnInMemory(mem, msg.text);
    }
  }
  return mem;
}

/**
 * Pré-preenche um PendingBrief com informações que o usuário já disse antes na conversa!
 */
export function applyMemoryToBrief(brief: PendingBrief, mem: ConversationMemory | null | undefined): PendingBrief {
  if (!mem) return brief;
  const next: PendingBrief = { ...brief };
  if (!next.recipientName) {
    const partner = getFact(mem, 'partner_name');
    if (partner && (brief.kind === 'romantic' || brief.kind === 'tribute' || brief.kind === 'birthday')) {
      next.recipientName = partner.value;
    }
  }
  if (!next.senderName) {
    const userName = getFact(mem, 'user_name');
    if (userName) next.senderName = userName.value;
  }
  if (!next.specialDate) {
    const dt = getFact(mem, 'special_date');
    if (dt) next.specialDate = dt.value;
  }
  if (!next.durationLabel) {
    const dur = getFact(mem, 'duration');
    if (dur) next.durationLabel = dur.value;
  }
  if (!next.businessType && brief.kind === 'business') {
    const proj = getFact(mem, 'project_name');
    if (proj) next.customTitle = proj.value;
  }
  return next;
}

/**
 * Resolve referências inline em comandos de edição/criação:
 * ex.: "coloca meu nome no rodapé" → "coloca Tarlan no rodapé"
 *      "muda o título para o nome dela" → "muda o título para Ana"
 */
export function resolveInlineMemoryRefs(raw: string, mem: ConversationMemory | null | undefined): {
  resolved: string;
  usedNotes: string[];
} {
  if (!mem) return { resolved: raw, usedNotes: [] };
  let resolved = raw;
  const usedNotes: string[] = [];

  const userName = getFact(mem, 'user_name')?.value;
  const partnerName = getFact(mem, 'partner_name')?.value;
  const petName = getFact(mem, 'pet_name')?.value;
  const projName = getFact(mem, 'project_name')?.value;
  const specialDate = getFact(mem, 'special_date')?.value;

  // Só substitui se não for uma pergunta sobre a memória
  const norm = normalizePt(raw);
  if (/\b(qual\s+(e\s+)?(o\s+)?meu\s+nome|lembra\s+(do\s+)?meu\s+nome|como\s+eu\s+me\s+chamo)\b/.test(norm)) {
    return { resolved: raw, usedNotes: [] };
  }

  if (userName && /\b(?:o\s+)?meu\s+nome\b/i.test(resolved) && /\b(coloca|bota|poe|põe|muda|troca|altera|adiciona|insere|escreve|usa|titulo|título|rodape|rodapé|banner|aviso|texto|frase)\b/i.test(resolved)) {
    resolved = resolved.replace(/\b(?:o\s+)?meu\s+nome\b/gi, userName);
    usedNotes.push(`"meu nome" → "${userName}"`);
  }
  if (partnerName && /\b(?:o\s+)?nome\s+(?:dela|dele|da\s+(?:minha\s+)?namorada|do\s+(?:meu\s+)?namorado)\b/i.test(resolved) && /\b(coloca|bota|poe|põe|muda|troca|altera|adiciona|insere|escreve|usa|titulo|título|rodape|rodapé|banner|aviso|texto|frase)\b/i.test(resolved)) {
    resolved = resolved.replace(/\b(?:o\s+)?nome\s+(?:dela|dele|da\s+(?:minha\s+)?namorada|do\s+(?:meu\s+)?namorado)\b/gi, partnerName);
    usedNotes.push(`"nome dela/dele" → "${partnerName}"`);
  }
  if (petName && /\b(?:o\s+)?nome\s+do\s+(?:meu\s+)?(?:cachorro|gato|pet)\b/i.test(resolved)) {
    resolved = resolved.replace(/\b(?:o\s+)?nome\s+do\s+(?:meu\s+)?(?:cachorro|gato|pet)\b/gi, petName);
    usedNotes.push(`"nome do pet" → "${petName}"`);
  }
  if (projName && /\b(?:o\s+)?nome\s+do\s+(?:meu\s+)?projeto\b/i.test(resolved)) {
    resolved = resolved.replace(/\b(?:o\s+)?nome\s+do\s+(?:meu\s+)?projeto\b/gi, projName);
    usedNotes.push(`"nome do projeto" → "${projName}"`);
  }
  if (specialDate && /\ba\s+(?:nossa\s+)?data\b/i.test(resolved) && /\b(coloca|bota|poe|põe|adiciona|insere|usa|mostra)\b/i.test(resolved)) {
    resolved = resolved.replace(/\ba\s+(?:nossa\s+)?data\b/gi, specialDate);
    usedNotes.push(`"a data" → "${specialDate}"`);
  }

  return { resolved, usedNotes };
}

export interface MemoryQueryOutcome {
  reply: string;
  memory: ConversationMemory;
  quickReplies?: string[];
  thinkingSteps: ThinkingStep[];
}

/**
 * Responde diretamente a perguntas e comandos de memória da conversa:
 * - "o que você lembra?" / "resuma a conversa" / "o que estamos fazendo?"
 * - "qual meu nome?" / "qual o nome dela?" / "onde eu moro?" / "do que eu gosto?"
 * - "o que eu disse antes?" / "qual foi minha primeira/última mensagem?"
 * - "lembra que ..." / "esquece tudo" / "esquece meu nome"
 */
export function handleMemoryQuery(
  mem: ConversationMemory,
  newlySaved: MemoryFact[],
  raw: string,
  norm: string,
  messages: ChatMessage[],
  activePlan: GenerationPlan | null,
  t0: number
): MemoryQueryOutcome | null {
  const userMsgs = messages.filter((m) => m.role === 'user');
  const elapsed = () => Math.max(1, Math.round(performance.now() - t0));

  // A) Esquecer tudo / limpar memória
  if (/\b(esquece\s+tudo|limpa\s+(a\s+)?memoria|limpar\s+memoria|apaga\s+(a\s+)?memoria|zera\s+(a\s+)?memoria|resetar\s+memoria)\b/.test(norm)) {
    const cleared = createEmptyMemory();
    return {
      reply: 'Pronto! Limpei tudo que eu tinha guardado na memória desta conversa. Podemos começar do zero — se quiser me contar de novo seu nome ou preferências, é só falar.',
      memory: cleared,
      thinkingSteps: [
        { step: 1, title: 'Memória limpa', detail: `Todos os fatos, preferências e histórico de ações desta conversa foram apagados (${elapsed()} ms).` },
      ],
    };
  }

  // B) Esquecer um fato específico ("esquece meu nome", "esquece a data")
  if (/\besquece\s+(o\s+|a\s+)?(meu\s+nome|nome\s+dela|nome\s+dele|a\s+data|minha\s+idade|onde\s+eu\s+moro)\b/.test(norm)) {
    const next = cloneMemory(mem);
    let targetKey = '';
    if (/meu\s+nome/.test(norm)) targetKey = 'user_name';
    else if (/nome\s+dela|nome\s+dele/.test(norm)) targetKey = 'partner_name';
    else if (/data/.test(norm)) targetKey = 'special_date';
    else if (/idade/.test(norm)) targetKey = 'user_age';
    else if (/moro/.test(norm)) targetKey = 'user_city';
    const removed = getFact(next, targetKey);
    next.facts = next.facts.filter((f) => f.key !== targetKey);
    return {
      reply: removed
        ? `Beleza, esqueci **${removed.label}: ${removed.value}** da memória desta conversa.`
        : 'Eu nem tinha essa informação guardada na memória desta conversa.',
      memory: next,
      thinkingSteps: [
        { step: 1, title: 'Remoção seletiva de memória', detail: `Chave "${targetKey}" ${removed ? 'removida' : 'não existia'} (${elapsed()} ms).` },
      ],
    };
  }

  // C) Confirmação explícita quando o usuário pediu "lembra que ..." / "guarda que ..." / "anota que ..."
  const explicitSaveCmd = /^(?:lembra(?:-se)?|guarda|anota|memoriza|salva|nao\s+esquec?a?)\s+(?:que|isso|ai)\b/.test(norm);
  if (explicitSaveCmd && newlySaved.length > 0) {
    const list = newlySaved.map((f) => `**${f.label}:** ${f.value}`).join(' · ');
    return {
      reply: `Anotado na memória desta conversa! Guardei: ${list}.\nPode continuar normalmente — sempre que quiser conferir, é só perguntar **"o que você lembra?"**.`,
      memory: mem,
      quickReplies: ['O que você lembra?', 'O que estamos fazendo?'],
      thinkingSteps: [
        { step: 1, title: 'Memória persistida', detail: `${newlySaved.length} fato(s) salvo(s) no estado local da conversa (${elapsed()} ms).` },
      ],
    };
  }

  // D) Pergunta direta sobre o nome do usuário
  if (/\b(qual\s+(e\s+)?(o\s+)?meu\s+nome|como\s+(eu\s+)?me\s+chamo|lembra\s+(do\s+)?meu\s+nome|voce\s+sabe\s+(o\s+)?meu\s+nome|vc\s+sabe\s+meu\s+nome)\b/.test(norm)) {
    const name = getFact(mem, 'user_name');
    return {
      reply: name
        ? `Seu nome é **${name.value}**! Lembrei porque você disse: *"${name.sourceText}"*.`
        : 'Você ainda não me disse seu nome nesta conversa. Se quiser, é só falar **"meu nome é ..."** que eu guardo!',
      memory: mem,
      thinkingSteps: [
        { step: 1, title: 'Consulta à memória (user_name)', detail: name ? `Encontrado: "${name.value}".` : 'Nenhum nome registrado nesta conversa ainda.' },
      ],
    };
  }

  // E) Pergunta sobre nome de pessoa especial / mãe / pai / pet / amigo / projeto
  if (/\b(qual\s+(e\s+)?(o\s+)?nome\s+(dela|dele|da\s+minha\s+namorada|do\s+meu\s+namorado|da\s+minha\s+mae|do\s+meu\s+pai|do\s+meu\s+cachorro|do\s+meu\s+gato|do\s+meu\s+pet|do\s+meu\s+amigo|da\s+minha\s+amiga|do\s+meu\s+projeto|da\s+minha\s+empresa)|lembra\s+(o\s+)?nome\s+(dela|dele))\b/.test(norm)) {
    let key = 'partner_name';
    let label = 'da pessoa especial';
    if (/mae/.test(norm)) { key = 'mother_name'; label = 'da sua mãe'; }
    else if (/pai/.test(norm)) { key = 'father_name'; label = 'do seu pai'; }
    else if (/cachorro|gato|pet/.test(norm)) { key = 'pet_name'; label = 'do seu pet'; }
    else if (/amigo|amiga/.test(norm)) { key = 'friend_name'; label = 'do seu amigo(a)'; }
    else if (/projeto|empresa/.test(norm)) { key = 'project_name'; label = 'do seu projeto'; }

    const hit = getFact(mem, key);
    return {
      reply: hit
        ? `Lembro sim! O nome ${label} é **${hit.value}** (você mencionou em: *"${hit.sourceText}"*).`
        : `Você ainda não me falou o nome ${label} nesta conversa. Me diz qual é que eu guardo na memória!`,
      memory: mem,
      thinkingSteps: [
        { step: 1, title: `Consulta à memória (${key})`, detail: hit ? `Encontrado: "${hit.value}".` : 'Não encontrado.' },
      ],
    };
  }

  // F) Perguntas específicas: idade, cidade, trabalho, data, preferências
  if (/\b(quantos\s+anos\s+(eu\s+)?tenho|qual\s+(a\s+)?minha\s+idade|lembra\s+(a\s+)?minha\s+idade)\b/.test(norm)) {
    const f = getFact(mem, 'user_age');
    return {
      reply: f ? `Você me disse que tem **${f.value}**.` : 'Você ainda não me contou sua idade nesta conversa.',
      memory: mem,
      thinkingSteps: [{ step: 1, title: 'Consulta à memória (user_age)', detail: f ? f.value : 'Sem registro.' }],
    };
  }

  if (/\b(onde\s+(eu\s+)?moro|qual\s+(e\s+)?(a\s+)?minha\s+cidade|lembra\s+onde\s+moro)\b/.test(norm)) {
    const f = getFact(mem, 'user_city');
    return {
      reply: f ? `Você mora em **${f.value}**.` : 'Você ainda não me falou onde mora nesta conversa.',
      memory: mem,
      thinkingSteps: [{ step: 1, title: 'Consulta à memória (user_city)', detail: f ? f.value : 'Sem registro.' }],
    };
  }

  if (/\b(com\s+o\s+que\s+(eu\s+)?trabalho|o\s+que\s+(eu\s+)?estudo|qual\s+(a\s+)?minha\s+profissao)\b/.test(norm)) {
    const f = getFact(mem, 'user_work');
    return {
      reply: f ? `Você me contou que trabalha/estuda **${f.value}**.` : 'Você ainda não me contou com o que trabalha ou o que estuda.',
      memory: mem,
      thinkingSteps: [{ step: 1, title: 'Consulta à memória (user_work)', detail: f ? f.value : 'Sem registro.' }],
    };
  }

  if (/\b(qual\s+(e\s+)?a\s+data|lembra\s+(a\s+)?data|que\s+dia\s+eu\s+falei)\b/.test(norm)) {
    const f = getFact(mem, 'special_date');
    const d = getFact(mem, 'duration');
    if (f || d) {
      return {
        reply: `O que guardei sobre datas: ${[f ? `**${f.value}**` : '', d ? `**${d.value}**` : ''].filter(Boolean).join(' · ')}.`,
        memory: mem,
        thinkingSteps: [{ step: 1, title: 'Consulta à memória (datas)', detail: 'Data recuperada.' }],
      };
    }
    return {
      reply: 'Você ainda não mencionou nenhuma data específica nesta conversa.',
      memory: mem,
      thinkingSteps: [{ step: 1, title: 'Consulta à memória (datas)', detail: 'Sem registro.' }],
    };
  }

  if (/\b(do\s+que\s+(eu\s+)?gosto|quais\s+(sao\s+)?(as\s+)?minhas\s+preferencias|o\s+que\s+(eu\s+)?prefiro)\b/.test(norm)) {
    return {
      reply: mem.preferences.length
        ? `Pelas suas mensagens, lembrei destas preferências:\n- ${mem.preferences.join('\n- ')}`
        : 'Ainda não notei nenhuma preferência sua registrada nesta conversa. Pode me dizer o que gosta ou prefere que eu guardo!',
      memory: mem,
      thinkingSteps: [{ step: 1, title: 'Consulta à memória (preferências)', detail: `${mem.preferences.length} preferência(s).` }],
    };
  }

  // G) Recall de mensagens anteriores: "o que eu disse antes?", "qual foi minha primeira/última mensagem?"
  if (/\b(o\s+que\s+(eu\s+)?(disse|falei|pedi|mandei)\s+(antes|por\s+ultimo|primeiro|no\s+comeco|no\s+inicio|agora\s+ha\s+pouco)|qual\s+foi\s+(a\s+)?minha\s+(primeira|ultima|penultima)\s+mensagem|qual\s+foi\s+o\s+meu\s+(primeiro|ultimo)\s+pedido)\b/.test(norm)) {
    if (userMsgs.length === 0) {
      return {
        reply: 'Essa é a sua primeira mensagem nesta conversa ainda!',
        memory: mem,
        thinkingSteps: [{ step: 1, title: 'Histórico da conversa', detail: '0 mensagens anteriores.' }],
      };
    }
    if (/primeir[ao]|comeco|inicio/.test(norm)) {
      const first = userMsgs[0];
      return {
        reply: `Sua primeira mensagem nesta conversa foi:\n> "${first.text}"`,
        memory: mem,
        thinkingSteps: [{ step: 1, title: 'Histórico da conversa', detail: `Primeira de ${userMsgs.length} mensagem(ns) sua(s).` }],
      };
    }
    const last = userMsgs[userMsgs.length - 1];
    const recent = userMsgs.slice(-5).map((m, i) => `${userMsgs.length - Math.min(5, userMsgs.length) + i + 1}. "${m.text}"`);
    return {
      reply: `Sua última mensagem antes desta foi:\n> "${last.text}"\n\nÚltimas mensagens suas:\n${recent.join('\n')}`,
      memory: mem,
      thinkingSteps: [{ step: 1, title: 'Histórico da conversa', detail: `Recuperadas ${recent.length} de ${userMsgs.length} mensagem(ns).` }],
    };
  }

  // H) Resumo completo / "o que você lembra?" / "o que estamos fazendo?" / "o que já mudamos?"
  const asksOverview =
    /\b(o\s+que\s+(voce|vc|tu)\s+(lembra|sabe|guardou|anotou)|qual\s+(a\s+)?sua\s+memoria|mostra\s+(a\s+)?memoria|ver\s+memoria|memoria\s+da\s+conversa|lembra\s+de\s+tudo|lembra\s+do\s+que\s+(conversamos|falamos|fizemos)|o\s+que\s+(a\s+gente|nos|voce|vc|tu)\s+(ta|esta|estamos|tamos)\s+fazendo|qual\s+(e\s+)?(o\s+)?(nosso\s+)?objetivo|o\s+que\s+(ja\s+)?fizemos|o\s+que\s+(voce|vc)\s+(ja\s+)?(mudou|alterou|editou|criou|fez)|quais\s+(mudancas|alteracoes|edicoes)|resum[ae]\s+(a\s+|nossa\s+|tudo|essa\s+)?conversa|me\s+faz\s+um\s+resumo|onde\s+(a\s+gente\s+)?parou|onde\s+paramos|lembra\s+do\s+projeto)\b/.test(
      norm
    );

  if (asksOverview) {
    const sections: string[] = [];

    if (activePlan) {
      sections.push(
        `**Projeto aberto agora:** "${activePlan.customTitle}" (${activePlan.mode === 'single' ? 'arquivo único' : 'HTML + CSS + JS'}, tema ${activePlan.theme.name})`
      );
    } else if (mem.currentGoal) {
      sections.push(`**Objetivo atual:** ${mem.currentGoal}`);
    }

    if (mem.facts.length > 0) {
      const factLines = mem.facts.slice(-12).map((f) => `- **${f.label}:** ${f.value}`);
      sections.push(`**Fatos que lembro de você e da conversa (${mem.facts.length}):**\n${factLines.join('\n')}`);
    }

    if (mem.preferences.length > 0) {
      sections.push(`**Preferências / estilo:** ${mem.preferences.join(', ')}`);
    }

    if (mem.actions.length > 0) {
      const actLines = mem.actions
        .slice(-10)
        .map((a, i) => `${i + 1}. ${a.summary}${a.detail ? ` — ${a.detail}` : ''}`);
      sections.push(`**O que já fizemos (${mem.actions.length} ação(ões)):**\n${actLines.join('\n')}`);
    }

    if (userMsgs.length > 0) {
      sections.push(
        `**Mensagens nesta conversa:** ${messages.length} (${userMsgs.length} sua(s)). Primeira: *"${userMsgs[0].text.slice(0, 70)}${userMsgs[0].text.length > 70 ? '…' : ''}"*`
      );
    }

    if (sections.length === 0) {
      return {
        reply: 'Ainda estamos começando esta conversa — não tenho fatos ou ações guardadas ainda. Conforme você me conta seu nome, preferências ou cria um projeto, eu salvo tudo aqui na memória e vou lembrando!',
        memory: mem,
        thinkingSteps: [{ step: 1, title: 'Consulta completa à memória', detail: 'Memória ainda vazia nesta conversa.' }],
      };
    }

    return {
      reply: `Lembro de tudo que aconteceu nesta conversa:\n\n${sections.join('\n\n')}`,
      memory: mem,
      quickReplies: activePlan ? ['O que eu disse antes?', 'Continua editando'] : ['O que eu disse antes?', 'Quero um site'],
      thinkingSteps: [
        {
          step: 1,
          title: 'Consulta completa à memória',
          detail: `${mem.facts.length} fato(s) · ${mem.preferences.length} preferência(s) · ${mem.actions.length} ação(ões) · ${messages.length} mensagem(ns) lidas (${elapsed()} ms).`,
        },
      ],
    };
  }

  return null;
}

export function buildMemoryThinkingStep(mem: ConversationMemory | null | undefined, messageCount: number): ThinkingStep {
  if (!mem) {
    return {
      step: 1,
      title: 'Memória da conversa · início',
      detail: 'Nova conversa sem fatos ou ações anteriores ainda.',
    };
  }
  const bits: string[] = [
    `${messageCount} msg(s)`,
    `${mem.facts.length} fato(s)`,
    `${mem.preferences.length} pref(s)`,
    `${mem.actions.length} ação(ões)`,
  ];
  const extras: string[] = [];
  if (mem.currentGoal) extras.push(`objetivo: "${mem.currentGoal.slice(0, 55)}"`);
  const userName = getFact(mem, 'user_name');
  if (userName) extras.push(`usuário: ${userName.value}`);
  const partner = getFact(mem, 'partner_name');
  if (partner) extras.push(`pessoa: ${partner.value}`);
  if (mem.lastTopic) extras.push(`último tópico: ${mem.lastTopic}`);

  return {
    step: 1,
    title: `Memória da conversa · ${bits.join(' · ')}`,
    detail: extras.length
      ? `${extras.join(' | ')}.`
      : 'Contexto carregado do histórico local desta conversa.',
  };
}

export function summarizeMemoryCompact(mem: ConversationMemory | null | undefined): string {
  if (!mem) return '';
  const parts: string[] = [];
  const u = getFact(mem, 'user_name');
  if (u) parts.push(`sei que seu nome é **${u.value}**`);
  const p = getFact(mem, 'partner_name');
  if (p) parts.push(`que estamos falando de **${p.value}**`);
  if (mem.actions.length > 0) {
    const last = mem.actions[mem.actions.length - 1];
    parts.push(`último passo: ${last.summary}${last.detail ? ` (${last.detail})` : ''}`);
  }
  return parts.join('; ');
}

export function setPendingAction(
  mem: ConversationMemory | null | undefined,
  action: PendingAction | null
): ConversationMemory {
  const next = cloneMemory(mem);
  next.pendingAction = action;
  next.updatedAt = Date.now();
  return next;
}

export function inferPendingActionFromReply(
  replyText: string,
  hasActiveProject: boolean,
  previousUserMessage = ''
): PendingAction | null {
  const norm = normalizePt(replyText);
  if (!replyText.includes('?')) return null;

  // 1. Se o assistente perguntou sobre trocar para um texto específico entre aspas (ex.: quer que eu troque o texto para "Salve"?)
  const quoteInReply = replyText.match(
    /(?:trocar?|troque|mudar?|mude|alterar?|altere|deixar?|deixe|colocar?|coloque|botar?|bote|escrever?|escreva|substituir?|substitua)\s+(?:o\s+|a\s+)?(?:texto|frase|t[íi]tulo|nome|escrito|mensagem)?\s*(?:atual\s+)?(?:para|pra|por)\s+["“”'‘`]([^"“”'‘`]{1,160})["“”'‘`]/i
  );
  if (hasActiveProject && quoteInReply) {
    const val = quoteInReply[1].trim();
    const isTitle = /t[íi]tulo|nome/i.test(norm);
    return {
      kind: 'edit_prompt',
      prompt: isTitle ? `muda o título para "${val}"` : `deixa só escrito "${val}"`,
      summary: isTitle ? `Mudar título para "${val}"` : `Trocar texto para "${val}"`,
      timestamp: Date.now(),
    };
  }

  // 2. Se o assistente pediu um valor específico (await_value)
  if (hasActiveProject && /\bqual\s+(?:o\s+)?novo\s+t[íi]tulo\b/.test(norm)) {
    return {
      kind: 'await_value',
      slot: 'replace_title',
      prompt: 'muda o título para',
      summary: 'Aguardando novo título',
      hint: 'Digite só o novo título que você quer aplicar',
      timestamp: Date.now(),
    };
  }
  if (
    hasActiveProject &&
    /\b(?:qual\s+(?:novo\s+)?texto|me\s+diga\s+exatamente\s+qual\s+texto|manda\s+(?:so\s+)?o\s+(?:novo\s+)?texto)\b/.test(norm)
  ) {
    return {
      kind: 'await_value',
      slot: 'replace_all_text',
      prompt: 'troca o texto para',
      summary: 'Aguardando novo texto',
      hint: 'Digite só o texto que deve aparecer na tela',
      timestamp: Date.now(),
    };
  }

  // 3. Se o assistente fez pergunta de múltipla escolha sobre o projeto aberto ("trocar o texto escrito, mudar a cor, centralizar ou adicionar um elemento?")
  if (
    hasActiveProject &&
    /\btrocar\s+o\s+texto\b/.test(norm) &&
    /\b(?:mudar\s+a\s+cor|centralizar|adicionar)\b/.test(norm)
  ) {
    return {
      kind: 'choice',
      prompt: '',
      summary: 'Escolha o que você quer alterar',
      hint: 'Clique em uma opção ou responda 1, 2, 3 ou 4',
      options: [
        { label: 'Trocar o texto escrito', slot: 'replace_all_text' },
        { label: 'Mudar a cor do texto', slot: 'text_color' },
        { label: 'Centralizar o texto', prompt: 'centraliza o texto' },
        { label: 'Deixar somente o texto', prompt: 'deixa somente o texto' },
      ],
      timestamp: Date.now(),
    };
  }

  // 4. Se o assistente perguntou se quer criar um site/app/jogo com a ideia (sem projeto aberto)
  if (!hasActiveProject && /\b(?:crie?\s+um\s+site|faca?\s+um\s+jogo|criar\s+um\s+site|construir\s+com)\b/.test(norm)) {
    const cleanPrev = previousUserMessage.trim();
    return {
      kind: 'choice',
      prompt: cleanPrev ? `faz um site sobre ${cleanPrev}` : '',
      summary: 'Escolha o que quer fazer com essa ideia',
      hint: 'Clique em uma opção ou responda 1, 2 ou 3',
      options: [
        {
          label: cleanPrev ? `Criar site sobre "${cleanPrev.slice(0, 28)}"` : 'Criar um site',
          prompt: cleanPrev ? `cria um site sobre ${cleanPrev}` : 'quero um site',
        },
        {
          label: cleanPrev ? `Criar jogo com "${cleanPrev.slice(0, 24)}"` : 'Criar um jogo',
          prompt: cleanPrev ? `faz um jogo de ${cleanPrev}` : 'faz jogo do dino chrome',
        },
        { label: 'Hello World em HTML', prompt: 'hello world em html' },
      ],
      timestamp: Date.now(),
    };
  }

  const colorMatch = norm.match(
    /\b(vermelh[ao]|azul|verde|amarel[ao]|rox[ao]|violeta|rosa|laranja|ciano|branc[ao]|pret[ao]|cinza|dourad[ao]|neon)\b/
  );

  // 5. Se a pergunta menciona explicitamente uma proposta concreta + confirmação ("quer que eu faça", "posso", "deseja")
  if (
    hasActiveProject &&
    /\b(somente\s+(?:o\s+)?texto|so\s+(?:o\s+)?texto|apenas\s+(?:o\s+)?texto|texto\s+puro)\b/.test(norm) &&
    colorMatch &&
    !/\bou\b/.test(norm)
  ) {
    return {
      kind: 'edit_prompt',
      prompt: `deixa somente o texto e muda a cor do texto para ${colorMatch[1]}`,
      summary: `Deixar somente o texto em ${colorMatch[1]}`,
      timestamp: Date.now(),
    };
  }
  if (
    hasActiveProject &&
    /\b(texto|letra|letras|fonte)\b/.test(norm) &&
    colorMatch &&
    /\b(quer|posso|deseja|vou|fazer|deixar|mudar|trocar|pintar|colocar)\b/.test(norm) &&
    !/\bou\b/.test(norm.slice(norm.indexOf(colorMatch[1])))
  ) {
    return {
      kind: 'edit_prompt',
      prompt: `muda a cor do texto para ${colorMatch[1]}`,
      summary: `Mudar a cor do texto para ${colorMatch[1]}`,
      timestamp: Date.now(),
    };
  }
  if (
    hasActiveProject &&
    /\b(botoes?\s+de\s+movimento|controle(?:s)?\s+(?:na\s+tela|touch)|setas?\s+na\s+tela|movimentar)\b/.test(norm) &&
    !/\bou\b/.test(norm)
  ) {
    return {
      kind: 'edit_prompt',
      prompt: 'adiciona botões de movimento embaixo',
      summary: 'Adicionar botões de movimento na tela',
      timestamp: Date.now(),
    };
  }
  if (
    hasActiveProject &&
    /\b(somente\s+(?:o\s+)?texto|so\s+(?:o\s+)?texto|apenas\s+(?:o\s+)?texto)\b/.test(norm) &&
    !/\bou\b/.test(norm)
  ) {
    return {
      kind: 'edit_prompt',
      prompt: 'deixa somente o texto',
      summary: 'Deixar somente o texto',
      timestamp: Date.now(),
    };
  }
  if (
    hasActiveProject &&
    colorMatch &&
    /\b(quer|posso|deseja|vou|mudo|troco|deixo|faco|coloco)\b/.test(norm) &&
    !/\bou\b/.test(norm.slice(norm.indexOf(colorMatch[1])))
  ) {
    return {
      kind: 'edit_prompt',
      prompt: `muda a cor para ${colorMatch[1]}`,
      summary: `Mudar cor para ${colorMatch[1]}`,
      timestamp: Date.now(),
    };
  }

  // 6. Se a assistente disse "você quer que eu..." referenciando a mensagem anterior do usuário, recupera o comando anterior!
  if (
    hasActiveProject &&
    previousUserMessage.trim().length >= 3 &&
    /\b(quer\s+que\s+eu|posso\s+(?:fazer|aplicar|trocar|mudar|alterar)|deseja\s+que\s+eu)\b/.test(norm)
  ) {
    const cleanPrev = previousUserMessage.trim();
    if (/\b(muda|troca|altera|deixa|coloca|bota|poe|tira|remove|apaga|adiciona|escreve|centraliza|pinta)\b/i.test(normalizePt(cleanPrev))) {
      return {
        kind: 'edit_prompt',
        prompt: cleanPrev,
        summary: `Executar: "${cleanPrev.slice(0, 60)}"`,
        timestamp: Date.now(),
      };
    }
  }

  return null;
}
