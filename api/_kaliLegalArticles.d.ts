export interface LegalArticleMatch {
  title: string;
  reply: string;
  followUps: string[];
}

export const LEGAL_ARTICLES_TABLE: {
  code: string;
  codeFull: string;
  num: string;
  title: string;
  aliases: string[];
  penalty: string;
  summary: string;
}[];

export const LEGAL_NUMBERED_AS_ARTICLES: {
  id: string;
  category: string;
  title: string;
  keywords: string[];
  summary: string;
  followUps: string[];
}[];

export function lookupLegalArticle(rawText: string): LegalArticleMatch | null;
