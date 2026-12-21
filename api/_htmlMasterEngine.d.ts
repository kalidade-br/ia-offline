export interface Html5InputSpec {
  type: string;
  label: string;
  desc: string;
  attrs: string;
}

export interface Html5TagSpec {
  tag: string;
  label: string;
  category: string;
  desc: string;
  snippet: string;
}

export interface HtmlMasterApplyResult {
  changed: boolean;
  code: string;
  changes: string[];
}

export interface HtmlMasterBuiltPage {
  kind: 'component' | 'input' | 'tag';
  id: string;
  title: string;
  reply: string;
  indexHtml: string;
  styleCss: string;
  scriptJs: string;
  singleHtml: string;
}

export const HTML5_INPUT_SPECS: Html5InputSpec[];
export const HTML5_TAG_SPECS: Html5TagSpec[];
export const HTML_MASTER_STATS: { tags: number; inputs: number };
export function applyHtmlMaster(code: string, prompt: string, language?: string): HtmlMasterApplyResult;
export function buildHtmlMasterPage(prompt: string): HtmlMasterBuiltPage | null;
