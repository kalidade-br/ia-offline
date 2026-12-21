export type OutputMode = 'single' | 'separated';

export type ActiveModel = 'coder' | 'chat';

export type WorkspaceView = 'studio' | 'assets' | 'database';

export type CodeTab = 'preview' | 'index.html' | 'style.css' | 'script.js' | 'diff' | 'review' | 'assets';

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
  status?: 'done' | 'running' | 'pending';
}

export interface DiffRow {
  kind: 'equal' | 'add' | 'remove';
  oldLine: number | null;
  newLine: number | null;
  text: string;
}

export interface CodeDiff {
  added: number;
  removed: number;
  changed: boolean;
  rows: DiffRow[];
}

export interface UploadedFilePayload {
  name: string;
  content: string;
  size: number;
  language: string;
  isImage?: boolean;
  dataUri?: string;
  targetHint?: string;
}

export interface CodeReviewReport {
  filename: string;
  language: string;
  lines: number;
  bytes: number;
  score: number;
  functions: { name: string; line: number }[];
  variables: { name: string; value: string; line: number; snippet: string }[];
  colors: { hex: string; count: number }[];
  texts: { tag: string; text: string; line: number }[];
  issues: { severity: 'error' | 'warn' | 'info'; line: number; rule: string; message: string }[];
  sections?: {
    tag: string;
    label: string;
    startLine: number;
    endLine: number;
    lineCount: number;
    bytes: number;
    meaning: string;
  }[];
  media?: {
    imgTotal: number;
    imgBase64: number;
    imgExternal: number;
    imgLazy: number;
    imgMissingAlt: number;
    imageFormats: Record<string, number>;
    base64Count: number;
    base64Bytes: number;
    base64SharePct: number;
    pictureCount: number;
    svgCount: number;
    svgPaths: number;
    svgCircles: number;
    svgRects: number;
    svgGradients: number;
    svgFilters: number;
    svgAnims: number;
    canvasCount: number;
    videoCount: number;
    audioCount: number;
  };
  modernFeatures?: string[];
  jsApis?: string[];
  summary: string;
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
  filename?: string;
  language?: string;
  isScriptArtifact?: boolean;
  bookmarklet?: string;
  diff?: CodeDiff;
  review?: CodeReviewReport | null;
}

export type BriefKind = 'romantic' | 'birthday' | 'wedding' | 'tribute' | 'business' | 'portfolio' | 'custom_site';

export interface PendingBrief {
  kind: BriefKind;
  originalPrompt: string;
  recipientName?: string;
  senderName?: string;
  specialDate?: string;
  durationLabel?: string;
  customTitle?: string;
  customMessage?: string;
  sections: string[];
  stylePref?: string;
  goal?: string;
  businessType?: string;
  extraNotes: string[];
  askedSlots: string[];
  rounds: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  kind?: 'build' | 'edit' | 'chat';
  thinkingSteps?: ThinkingStep[];
  quickReplies?: string[];
  plan?: GenerationPlan;
  files?: GeneratedFiles;
  diff?: CodeDiff;
  bookmarklet?: string;
  attachment?: { name: string; size: number; language: string };
  modelId?: string;
  wordBreakdown?: { word: string; lemma: string; pos: string; tense: string; meaning: string }[];
  activatedNeurons?: string[];
  wikiUsed?: boolean;
}

export interface MemoryFact {
  key: string;
  label: string;
  value: string;
  sourceText: string;
  timestamp: number;
}

export interface MemoryAction {
  kind: 'build' | 'edit' | 'undo' | 'brief' | 'chat';
  summary: string;
  detail?: string;
  timestamp: number;
}

export interface PendingActionOption {
  label: string;
  prompt?: string;
  slot?: 'replace_all_text' | 'replace_title' | 'text_color' | 'bg_color' | 'build_topic' | 'footer_text' | 'banner_text';
}

export interface PendingAction {
  kind: 'edit_prompt' | 'build_prompt' | 'await_value' | 'choice';
  prompt: string;
  summary: string;
  slot?: 'replace_all_text' | 'replace_title' | 'text_color' | 'bg_color' | 'build_topic' | 'footer_text' | 'banner_text';
  options?: PendingActionOption[];
  hint?: string;
  timestamp: number;
}

export interface ConversationMemory {
  facts: MemoryFact[];
  actions: MemoryAction[];
  preferences: string[];
  currentGoal?: string;
  lastTopic?: string;
  lastUserMessage?: string;
  lastAssistantOffer?: string;
  pendingAction?: PendingAction | null;
  entities: string[];
  updatedAt: number;
}

export interface ConversationThread {
  id: string;
  title: string;
  updatedAt: number;
  mode: OutputMode;
  model?: ActiveModel;
  pendingBrief?: PendingBrief | null;
  memory?: ConversationMemory;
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
  superbaseConceptsCount?: number;
  superbaseSynonymsCount?: number;
  superbaseIntentsCount?: number;
  superbaseEventsCount?: number;
  superbaseApisCount?: number;
  superbaseRelationsCount?: number;
  superbaseStrategiesCount?: number;
  superbaseErrorsCount?: number;
  superbaseCombosCount?: number;
  superbaseStylesCount?: number;
  superbaseExamplesCount?: number;
  wordConnectionsCount?: number;
}
