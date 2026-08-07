import { DAY1_AI_CONTEXT, DAY1_MEMORY_CHOICES } from './day1.mjs';

// Day 3 "경고" currently only exposes the memory-distortion interaction
// (§8.2), not general free chat. The frontend's Day 3 flow already plays a
// scripted version of this beat (frontend/src/data/day3.ts
// DAY3_DIALOGUE_LINES), so the core loop works with or without this being
// wired up on the client side yet.
//
// General Day 3 free chat is intentionally NOT enabled here: it would need
// its own evasive topics / fallback copy confirmed by the narrative team
// (per the spec's own instruction not to invent unconfirmed content), which
// don't exist yet. Only the memory-distortion context below is real.
//
// The memory being distorted is whichever one the player picked on Day 1 —
// there is no second, Day-3-specific memory yet — so this reuses
// DAY1_MEMORY_CHOICES rather than duplicating or inventing new canonical
// text. forbiddenFacts/forbiddenOutputPatterns are the Day 1~4 shared list
// from spec §6, not Day-3-specific content, so reusing them verbatim is
// intentional, not a shortcut.
export const DAY3_DISTORTION_CONTEXT = {
  day: 3,
  enabled: true,
  title: '경고',
  forbiddenFacts: DAY1_AI_CONTEXT.forbiddenFacts,
  forbiddenOutputPatterns: DAY1_AI_CONTEXT.forbiddenOutputPatterns,
  memories: DAY1_MEMORY_CHOICES,
  // Day 3 allows glitchLevel up to 2 (spec §5), one notch above Day 1~2's 1.
  maxGlitchLevel: 2,
};
