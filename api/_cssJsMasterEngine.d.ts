export interface WebDevTopicSpec {
  id: string;
  title: string;
  category: string;
  keywords: string[];
  desc: string;
  demoHtml: string;
  code: string;
  extraCss?: string;
  js?: string;
  related?: string[];
  injectCss?: string;
}

export interface CssJsMasterBuiltPage {
  kind: 'html' | 'css' | 'js';
  id: string;
  title: string;
  reply: string;
  indexHtml: string;
  styleCss: string;
  scriptJs: string;
  singleHtml: string;
}

export interface CssJsMasterApplyResult {
  changed: boolean;
  code: string;
  changes: string[];
}

export const CSS_TOPIC_SPECS: WebDevTopicSpec[];
export const JS_TOPIC_SPECS: WebDevTopicSpec[];
export const HTML_ADVANCED_SPECS: WebDevTopicSpec[];
export const WEB_DEV_MASTER_STATS: {
  cssTopics: number;
  jsTopics: number;
  htmlAdvancedTopics: number;
};

export function buildCssJsMasterPage(prompt: string): CssJsMasterBuiltPage | null;
export function applyCssJsMaster(code: string, prompt: string, language?: string): CssJsMasterApplyResult;
