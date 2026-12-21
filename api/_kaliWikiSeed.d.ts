export interface KaliWikiSeedArticle {
  id: string;
  category: string;
  title: string;
  keywords: string[];
  summary: string;
  url: string;
}

export const KALI_WIKI_SEED: KaliWikiSeedArticle[];
