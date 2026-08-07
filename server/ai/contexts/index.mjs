import { DAY1_AI_CONTEXT } from './day1.mjs';
import { DAY2_AI_CONTEXT } from './day2.mjs';

const DAY_CONTEXTS = new Map([
  [1, DAY1_AI_CONTEXT],
  [2, DAY2_AI_CONTEXT],
]);

export class DayContextError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'DayContextError';
    this.code = code;
  }
}

export const getDayContext = (day) => {
  const context = DAY_CONTEXTS.get(day);
  if (!context) {
    throw new DayContextError(
      `Day ${day} AI 컨텍스트가 아직 등록되지 않았습니다.`,
      'DAY_CONTEXT_MISSING',
    );
  }

  if (!context.enabled) {
    throw new DayContextError(
      `Day ${day} AI 컨텍스트는 시나리오 검증 전이라 비활성 상태입니다.`,
      'DAY_CONTEXT_DISABLED',
    );
  }

  return context;
};

// Used by /api/ai/health so the reported list can never drift from what
// getDayContext() actually allows.
export const listEnabledDays = () =>
  [...DAY_CONTEXTS.values()]
    .filter((context) => context.enabled)
    .map((context) => context.day);
