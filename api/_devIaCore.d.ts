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

export function inspectCode(code: string, filename?: string): DevIaAnalysis;
export function computeLineDiff(before: string, after: string, maxLines?: number): DevIaDiff;
export function splitCompoundInstructions(prompt: string): string[];
export function explainCode(code: string, prompt?: string, filename?: string, analysis?: DevIaAnalysis | null): string;
export function lookupWebStandard(prompt: string): { key: string; category: string; title: string; summary: string; example: string } | null;
export function processDevIaRequest(input?: DevIaRequest): DevIaResponse;
