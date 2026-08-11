import { DAY1_AI_CONTEXT } from './day1.mjs';
import { DAY2_MEMORY_CHOICES } from './day2.mjs';

// Day 4 reuses the memory chosen on Day 2. This context is registered only
// for POST /api/ai/memory-distortion; it does not enable unrestricted Day 4
// chat or grant the model control over progression, clues, or endings.
export const DAY4_DISTORTION_CONTEXT = {
  day: 4,
  enabled: true,
  title: '경고',
  forbiddenFacts: DAY1_AI_CONTEXT.forbiddenFacts,
  forbiddenOutputPatterns: DAY1_AI_CONTEXT.forbiddenOutputPatterns,
  memories: DAY2_MEMORY_CHOICES,
  maxGlitchLevel: 2,
};
