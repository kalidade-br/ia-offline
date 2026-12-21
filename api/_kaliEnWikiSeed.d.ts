export interface KaliEnWikiSeedArticle {
  id: string;
  category: string;
  title: string;
  keywords: string[];
  summary: string;
  url: string;
  langOrigin: string;
}

export const KALI_EN_WIKI_SEED: KaliEnWikiSeedArticle[];
