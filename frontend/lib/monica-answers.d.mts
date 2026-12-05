export type MonicaAnswer = { content: string; resource?: { href: string; label: string }; quickReplies?: string[] };
export const MONICA_RESOURCE_PATHS: readonly string[];
export function monicaInstantAnswer(message: string): MonicaAnswer | null;
export function monicaFallbackAnswer(message: string, priorUserMessages?: readonly string[]): MonicaAnswer;
