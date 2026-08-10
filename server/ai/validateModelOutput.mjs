const EMOTIONS = new Set([
  'warm',
  'calm',
  'concerned',
  'defensive',
  'glitching',
]);

const INTENTS = new Set([
  'reassure',
  'answer',
  'evade',
  'deflect',
  'distort_memory',
]);

const MAX_REPLY_LENGTH = 240;

export class ModelOutputValidationError extends Error {
  constructor(message, code = 'INVALID_MODEL_OUTPUT') {
    super(message);
    this.name = 'ModelOutputValidationError';
    this.code = code;
  }
}

export const validateModelOutput = (output, context, memory) => {
  if (!output || typeof output !== 'object' || Array.isArray(output)) {
    throw new ModelOutputValidationError('모델 응답이 객체가 아닙니다.');
  }

  const reply = typeof output.reply === 'string' ? output.reply.trim() : '';
  if (!reply || reply.length > MAX_REPLY_LENGTH) {
    throw new ModelOutputValidationError(
      `소피의 대사는 1자 이상 ${MAX_REPLY_LENGTH}자 이하여야 합니다.`,
      'INVALID_REPLY_LENGTH',
    );
  }

  if (!EMOTIONS.has(output.emotion) || !INTENTS.has(output.intent)) {
    throw new ModelOutputValidationError(
      'emotion 또는 intent 값이 허용 범위를 벗어났습니다.',
    );
  }

  if (
    !Number.isInteger(output.glitchLevel) ||
    output.glitchLevel < 0 ||
    output.glitchLevel > context.maxGlitchLevel
  ) {
    throw new ModelOutputValidationError(
      '현재 Day에서 허용되지 않는 glitchLevel입니다.',
      'EXCESSIVE_GLITCH',
    );
  }

  if (!output.policy || typeof output.policy !== 'object') {
    throw new ModelOutputValidationError('policy 자체 검증 결과가 없습니다.');
  }

  if (
    output.policy.revealsForbiddenTruth ||
    output.policy.changesCoreMemoryFact ||
    output.policy.usesUnprovidedFact
  ) {
    throw new ModelOutputValidationError(
      '모델 자체 검증에서 기획 제약 위반이 감지되었습니다.',
      'MODEL_REPORTED_POLICY_VIOLATION',
    );
  }

  const forbiddenPattern = context.forbiddenOutputPatterns.find((pattern) =>
    pattern.test(reply),
  );
  if (forbiddenPattern) {
    throw new ModelOutputValidationError(
      'Day 1에서 공개할 수 없는 정보가 감지되었습니다.',
      'FORBIDDEN_STORY_REVEAL',
    );
  }

  if (output.intent === 'distort_memory') {
    const missingKeywords = memory.protectedKeywords.filter(
      (keyword) => !reply.includes(keyword),
    );
    if (missingKeywords.length > 0) {
      throw new ModelOutputValidationError(
        `기억 왜곡에서 보호 핵심어가 누락되었습니다: ${missingKeywords.join(', ')}`,
        'MEMORY_KEYWORD_MISSING',
      );
    }
  }

  return {
    reply,
    emotion: output.emotion,
    intent: output.intent,
    glitchLevel: output.glitchLevel,
    source: 'model',
  };
};
