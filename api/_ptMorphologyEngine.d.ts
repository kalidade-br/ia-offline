export interface AnalyzedChatWord {
  raw: string;
  normalized: string;
  lemma: string;
  pos: string;
  tense: string;
  domain: string;
  meaning: string;
  note: string;
}

export interface SentenceMorphology {
  words: AnalyzedChatWord[];
  domains: string[];
  matchedOnomatopoeia: {
    key: string;
    meaning: string;
    origin: string;
    reply: string;
    quickReplies: string[];
  } | null;
  summary: string;
}

export function normalizePtChat(text: string): string;
export function analyzeSentenceMorphology(
  rawText: string,
  externalDictLookup?: ((norm: string) => { word?: string; lemma?: string; pos?: string; trait?: string; definition?: string; synonyms?: string } | null) | null
): SentenceMorphology;
export function tryExplainPortugueseWord(
  rawText: string,
  externalDictLookup?: ((norm: string) => { word?: string; lemma?: string; pos?: string; trait?: string; definition?: string; synonyms?: string } | null) | null
): string | null;
