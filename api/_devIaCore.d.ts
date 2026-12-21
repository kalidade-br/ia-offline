export interface DevIaStep {
  step: number;
  title: string;
  detail: string;
  status: 'done' | 'running' | 'pending';
}

export interface DevIaIssue {
  severity: 'error' | 'warn' | 'info';
  line: number;
  rule: string;
  message: string;
}

export interface DevIaVariable {
  name: string;
  value: string;
  line: number;
  snippet: string;
}

export interface DevIaAnalysis {
  filename: string;
  language: string;
  lines: number;
  bytes: number;
  score: number;
  hasStyle: boolean;
  hasScript: boolean;
  hasCanvas: boolean;
  hasLocalStorage: boolean;
  functions: { name: string; line: number }[];
  variables: DevIaVariable[];
  colors: { hex: string; count: number }[];
  texts: { tag: string; text: string; line: number }[];
  issues: DevIaIssue[];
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

export interface DevIaDiffRow {
  kind: 'equal' | 'add' | 'remove';
  oldLine: number | null;
  newLine: number | null;
  text: string;
}

export interface DevIaDiff {
  added: number;
  removed: number;
  changed: boolean;
  rows: DevIaDiffRow[];
}

export interface DevIaRequest {
  prompt?: string;
  code?: string;
  filename?: string;
  action?: 'auto' | 'review' | 'patch' | 'script' | 'bookmarklet';
  dbContext?: unknown;
}

export interface DevIaResponse {
  ok: boolean;
  error?: string;
  engine?: string;
  action?: 'script' | 'review' | 'patch' | 'chat';
  reply?: string;
  summary?: string;
  filename?: string;
  language?: string;
  category?: string;
  steps?: DevIaStep[];
  code?: string;
  bookmarklet?: string;
  analysis?: DevIaAnalysis | null;
  diff?: DevIaDiff;
  changes?: string[];
  suggestions?: string[];
  elapsedMs?: number;
}

export const SCRIPT_TEMPLATES: {
  id: string;
  title: string;
  category: string;
  filename: string;
  description: string;
  code: string;
}[];

export interface CapabilityItem {
  id: string;
  category: string;
  title: string;
  status: 'done' | 'planned';
  prompt: string;
}

export interface SvgArchetypeItem {
  id: string;
  name: string;
  category: string;
  keywords: string;
  matrix: string;
}

export interface SvgVariantResult {
  id: string;
  name: string;
  category: string;
  archetype: string;
  palette: string;
  weapon: string;
  pose: string;
  badge: string;
  fx: string;
  resolution?: number;
  svg: string;
  dataUri: string;
}

export const CAPABILITIES_MATRIX: CapabilityItem[];
export const SVG_ARCHETYPES: SvgArchetypeItem[];
export const SVG_PALETTES: { id: string; name: string; primary: string; secondary: string; accent: string; dark: string; skin: string; metal: string }[];
export const SVG_WEAPONS: { id: string; name: string }[];
export const SVG_POSES: { id: string; name: string }[];
export const SVG_BADGES: { id: string; name: string }[];
export const SVG_FX: { id: string; name: string }[];
export const SVG_TOTAL_COMBINATIONS: number;

export function generateSvgVariant(options?: {
  archetype?: string;
  palette?: string;
  weapon?: string;
  pose?: string;
  badge?: string;
  fx?: string;
  flip?: boolean;
  resolution?: number;
  hdOutline?: boolean;
  hdShading?: boolean;
  seed?: number;
}): SvgVariantResult;
export function findSpriteForPrompt(query: string, fallbackArchetype?: string, overrides?: Record<string, unknown>): SvgVariantResult;
export function searchSvgCatalog(query?: string, category?: string, limit?: number): SvgVariantResult[];
export function injectBase64Image(code: string, prompt: string, rawDataUri: string, imageName?: string, targetHint?: string): { changed: boolean; code: string; changes: string[]; target: string };
export function patchGameSystem(code: string, prompt: string, filename?: string): { changed: boolean; code: string; changes: string[]; filename: string };
export function buildUniversalGame(prompt: string, mode?: 'single' | 'separated'): { plan: Record<string, unknown>; files: { singleHtml: string; indexHtml: string; styleCss: string; scriptJs: string } };
export function inspectCode(code: string, filename?: string): DevIaAnalysis;
export function computeLineDiff(before: string, after: string, maxLines?: number): DevIaDiff;
export function splitCompoundInstructions(prompt: string): string[];
export function explainCode(code: string, prompt?: string, filename?: string, analysis?: DevIaAnalysis | null): string;
export function lookupWebStandard(prompt: string): { key: string; category: string; title: string; summary: string; example: string } | null;
export function analyzeUserRequest(prompt: string, code?: string, dbContext?: unknown): Record<string, unknown>;
export function buildSpeakingCharacterSvg(entityKey?: string, mood?: string): { name: string; dataUri: string; svg: string };
export function synthesizeComposedPatch(code: string, plan: Record<string, unknown>, filename?: string): { changed: boolean; code: string; changes: string[]; steps: DevIaStep[]; plan: Record<string, unknown>; filename: string };
export function applyWebCraft(code: string, prompt: string, language?: string): { changed: boolean; code: string; changes: string[] };
export function processDevIaRequest(input?: DevIaRequest): DevIaResponse;
