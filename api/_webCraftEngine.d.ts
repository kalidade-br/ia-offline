export function applyWebCraft(
  code: string,
  prompt: string,
  language?: string
): { changed: boolean; code: string; changes: string[] };
