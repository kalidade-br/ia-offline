export type OutputMode = 'single' | 'separated';

export type WorkspaceView = 'studio' | 'assets' | 'database';

export type CodeTab = 'preview' | 'index.html' | 'style.css' | 'script.js' | 'assets';

export interface GeneratedFiles {
  singleHtml: string;
  indexHtml: string;
  styleCss: string;
  scriptJs: string;
}

export interface TokenAnalysis {
  raw: string;
  normalized: string;
  canonical: string;
  pos: string;
  intent: string | null;
  weight: number;
  isFuzzyMatch: boolean;
}

export interface ThinkingStep {
  step: number;
  title: string;
  detail: string;
}

export interface GenerationPlan {
  originalPrompt: string;
  expandedPrompt: string;
  detectedTokens: TokenAnalysis[];
  blueprintId: string;
  blueprintTitle: string;
  theme: {
    id: string;
    name: string;
    isDark: boolean;
    primary: string;
    accent: string;
    bg: string;
    surface: string;
    text: string;
  };
  includedModules: string[];
  includedAssets: string[];
  withSound: boolean;
  withStorage: boolean;
  appliedHtmlRules: { stepOrder: number; title: string; ruleKey: string }[];
  customTitle: string;
  mode: OutputMode;
  confidence: number;
  elapsedMs: number;
  thinkingSteps?: ThinkingStep[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  kind?: 'build' | 'edit' | 'chat';
  thinkingSteps?: ThinkingStep[];
  plan?: GenerationPlan;
  files?: GeneratedFiles;
}

export interface ConversationThread {
  id: string;
  title: string;
  updatedAt: number;
  mode: OutputMode;
  messages: ChatMessage[];
}

export interface AutocompleteSuggestion {
  id: number;
  triggerPrefix: string;
  fullPhrase: string;
  category: string;
  blueprintId: string;
  frequency: number;
  score: number;
  source: 'phrase' | 'ngram' | 'lexicon';
}

export interface SvgAssetRecord {
  asset_key: string;
  display_name: string;
  category: string;
  keywords: string;
  width: number;
  height: number;
  svg_markup: string;
  data_uri_base64: string;
  description: string;
}

export interface HtmlRuleRecord {
  step_order: number;
  rule_key: string;
  title: string;
  description: string;
  single_file_template: string;
  multi_file_template: string;
}

export interface BlueprintSummary {
  blueprint_id: string;
  title: string;
  category: string;
  keywords: string;
  description: string;
  required_assets: string;
}

export interface DatabaseStats {
  fileSizeBytes: number;
  lexiconCount: number;
  phrasesCount: number;
  ngramsCount: number;
  htmlRulesCount: number;
  svgAssetsCount: number;
  blueprintsCount: number;
  codeBlocksCount: number;
  historyCount: number;
  variantsCount: number;
  componentsCount: number;
  referenceCount: number;
  domainsCount: number;
  domainVariantsCount: number;
  chatIntentsCount: number;
  editCommandsCount: number;
  knowledgeCount: number;
  dictionaryCount: number;
  vocabCount: number;
  semanticCount: number;
  lemmaCount: number;
  featureModulesCount: number;
  colloquialCount: number;
  intentSynonymsCount: number;
  nnExamplesCount: number;
  nnTotalParams: number;
  nnAccuracy: number;
  nnValAccuracy: number;
}
