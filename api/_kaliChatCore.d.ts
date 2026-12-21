import type { ThinkingStep } from '../src/types';

export interface KaliChatWordBreakdown {
  word: string;
  lemma: string;
  pos: string;
  tense: string;
  meaning: string;
}

export interface KaliChatResult {
  ok: boolean;
  model: string;
  reply?: string;
  source?: string;
  quickReplies?: string[];
  thinkingSteps?: ThinkingStep[];
  wordBreakdown?: KaliChatWordBreakdown[];
  activatedNeurons?: string[];
  learnedFact?: { key: string; label: string; value: string } | null;
  wikiUsed?: boolean;
  elapsedMs?: number;
  error?: string;
}

export const KALI_CHAT_MODEL_INFO: {
  id: string;
  name: string;
  role: string;
  endpoint: string;
  codeGeneration: boolean;
  wikipediaSupported: boolean;
};

export function solveChatMath(rawText: string): { expr: string; reply: string } | null;
export function processKaliChatMessage(input: {
  message: string;
  history?: { role: string; text: string }[];
  wikiResult?: { title: string; extract: string; url?: string; source?: string; translatedFromEn?: boolean } | null;
  externalDictLookup?: ((norm: string) => { word?: string; lemma?: string; pos?: string; trait?: string; definition?: string; synonyms?: string } | null) | null;
}): KaliChatResult;
