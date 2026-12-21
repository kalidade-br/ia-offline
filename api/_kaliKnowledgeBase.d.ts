export interface KaliArticle {
  id: string;
  category: string;
  title: string;
  keywords: string[];
  summary: string;
  followUps?: string[];
  url?: string;
  langOrigin?: string;
}

export const KALI_ARTICLES: KaliArticle[];
export const KALI_WIKI_SEED_COUNT: number;
export const KALI_EN_WIKI_SEED_COUNT: number;
export const CLASSIC_STORIES: { keys: string[]; title: string; text: string }[];
export const JOKES: string[];
export const RIDDLES: { q: string; a: string }[];
export function generateOriginalStory(themeNorm: string): string;
export function findExactArticle(rawText: string): KaliArticle | null;
export function getAllKaliArticles(): KaliArticle[];
export function searchKaliKnowledge(query: string, limit?: number): KaliArticle[];
export function tryAnswerCapital(rawText: string): { place: string; capital: string; reply: string } | null;
export function expandPtSlangForMatch(text: string): string;
export function extractEncyclopediaQuery(rawText: string): string | null;
