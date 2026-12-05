export const MONICA_OUTFITS = ["cobalt", "navy", "sand", "mint"] as const;
export type MonicaOutfit = typeof MONICA_OUTFITS[number];
export type ActiveWardrobe = { sessionId: string; outfit: MonicaOutfit };
const known = (v: unknown): v is MonicaOutfit => MONICA_OUTFITS.includes(v as MonicaOutfit);

// Keep only the active outfit ID locally, never another copy of chat content.
export function wardrobeForSession(previous: ActiveWardrobe | null, sessionId: string): ActiveWardrobe {
  if (previous?.sessionId === sessionId && known(previous.outfit)) return previous;
  const index = known(previous?.outfit) ? MONICA_OUTFITS.indexOf(previous.outfit) : -1;
  return { sessionId, outfit: MONICA_OUTFITS[(index + 1) % MONICA_OUTFITS.length] };
}
