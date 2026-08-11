import { DAY3_DISTORTION_CONTEXT } from './day3.mjs';
import { DAY4_DISTORTION_CONTEXT } from './day4.mjs';

// Deliberately a separate registry from contexts/index.mjs's chat-day map.
// A day being valid for memory-distortion must not silently make
// POST /api/ai/chat for that day succeed too (and vice versa) — the two
// interactions have independent, separately-confirmed content.
const DISTORTION_CONTEXTS = new Map([
  [3, DAY3_DISTORTION_CONTEXT],
  [4, DAY4_DISTORTION_CONTEXT],
]);

export class DistortionContextError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'DistortionContextError';
    this.code = code;
  }
}

export const getDistortionContext = (day) => {
  const context = DISTORTION_CONTEXTS.get(day);
  if (!context) {
    throw new DistortionContextError(
      `Day ${day} 기억 왜곡 컨텍스트가 아직 등록되지 않았습니다.`,
      'DAY_CONTEXT_MISSING',
    );
  }

  if (!context.enabled) {
    throw new DistortionContextError(
      `Day ${day} 기억 왜곡 컨텍스트는 시나리오 검증 전이라 비활성 상태입니다.`,
      'DAY_CONTEXT_DISABLED',
    );
  }

  return context;
};

export const listEnabledDistortionDays = () =>
  [...DISTORTION_CONTEXTS.values()]
    .filter((context) => context.enabled)
    .map((context) => context.day);
