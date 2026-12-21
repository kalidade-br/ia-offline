export interface CompositionalPlan {
  raw: string;
  intent: string;
  triggers: string[];
  primaryTrigger: string;
  target: string;
  entity: string | null;
  wantsSpeech: boolean;
  speechText: string;
  atmosphere: string | null;
  scoreDelta: number;
  actions: string[];
  preserveConstraints: string[];
  matchedErrors: { sig: string; cause: string; fix: string }[];
  assumptions: string[];
  isActionable: boolean;
}

export interface CompositionalResult {
  changed: boolean;
  code: string;
  changes: string[];
  steps: { step: number; title: string; detail: string; status: 'done' }[];
  plan: CompositionalPlan;
  filename: string;
}

export function buildSpeakingCharacterSvg(
  entityKey?: string,
  mood?: string
): { name: string; dataUri: string; svg: string };

export function analyzeUserRequest(
  prompt: string,
  code?: string,
  dbContext?: unknown
): CompositionalPlan;

export function synthesizeComposedPatch(
  code: string,
  plan: CompositionalPlan,
  filename?: string
): CompositionalResult;
