export type QuestionAngle =
  | 'definicao'
  | 'como_fazer'
  | 'como_funciona'
  | 'para_que_serve'
  | 'origem_historia'
  | 'onde_fica'
  | 'dicas_pratica'
  | 'diferenca'
  | 'resumo_geral';

export function cleanRawEncyclopediaText(raw: string): string;
export function simplifyJargonPt(text: string): string;
export function detectQuestionAngle(questionText: string): QuestionAngle;
export function summarizeAndSimplify(input: {
  title?: string;
  rawText: string;
  question?: string;
  maxBullets?: number;
}): string;
export function simplifyPreviousReply(previousReply: string, mode?: 'simple' | '3points'): string | null;
