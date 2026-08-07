import { getDayContext } from './contexts/index.mjs';
import { getDistortionContext } from './contexts/distortionContexts.mjs';

const MAX_MESSAGE_LENGTH = 500;
const MAX_RECENT_MESSAGES = 8;
const MAX_CLUE_IDS = 20;

export class RequestValidationError extends Error {
  constructor(message, code = 'INVALID_REQUEST') {
    super(message);
    this.name = 'RequestValidationError';
    this.code = code;
  }
}

const requireTrimmedString = (value, fieldName) => {
  if (typeof value !== 'string') {
    throw new RequestValidationError(`${fieldName}는 문자열이어야 합니다.`);
  }

  const trimmed = value.trim();
  if (!trimmed) {
    throw new RequestValidationError(`${fieldName}가 비어 있습니다.`);
  }
  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    throw new RequestValidationError(
      `${fieldName}는 ${MAX_MESSAGE_LENGTH}자를 넘을 수 없습니다.`,
    );
  }
  return trimmed;
};

export const validateChatRequest = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new RequestValidationError('요청 본문은 JSON 객체여야 합니다.');
  }

  if (body.interaction !== 'chat') {
    throw new RequestValidationError(
      '현재 구현된 interaction은 chat뿐입니다.',
      'UNSUPPORTED_INTERACTION',
    );
  }

  if (!Number.isInteger(body.day) || body.day < 1 || body.day > 5) {
    throw new RequestValidationError('day는 1부터 5 사이의 정수여야 합니다.');
  }

  const context = getDayContext(body.day);
  const playerMessage = requireTrimmedString(
    body.playerMessage,
    'playerMessage',
  );

  if (
    typeof body.selectedMemoryId !== 'string' ||
    !context.memories[body.selectedMemoryId]
  ) {
    throw new RequestValidationError(
      '현재 Day의 세 가지 선택지 중 유효한 기억 ID가 필요합니다.',
      'INVALID_MEMORY_ID',
    );
  }

  if (!Array.isArray(body.clueIds) || body.clueIds.length > MAX_CLUE_IDS) {
    throw new RequestValidationError(
      `clueIds는 최대 ${MAX_CLUE_IDS}개의 배열이어야 합니다.`,
    );
  }

  const clueIds = [
    ...new Set(
      body.clueIds.filter(
        (clueId) =>
          typeof clueId === 'string' && context.knownClues[clueId],
      ),
    ),
  ];

  if (
    !Number.isInteger(body.suspicionLevel) ||
    body.suspicionLevel < 0 ||
    body.suspicionLevel > 5
  ) {
    throw new RequestValidationError(
      'suspicionLevel은 0부터 5 사이의 정수여야 합니다.',
    );
  }

  if (
    !Array.isArray(body.recentMessages) ||
    body.recentMessages.length > MAX_RECENT_MESSAGES
  ) {
    throw new RequestValidationError(
      `recentMessages는 최대 ${MAX_RECENT_MESSAGES}개의 배열이어야 합니다.`,
    );
  }

  const recentMessages = body.recentMessages.map((message, index) => {
    if (!message || typeof message !== 'object' || Array.isArray(message)) {
      throw new RequestValidationError(
        `recentMessages[${index}] 형식이 올바르지 않습니다.`,
      );
    }

    if (message.role !== 'player' && message.role !== 'sophie') {
      throw new RequestValidationError(
        `recentMessages[${index}].role이 올바르지 않습니다.`,
      );
    }

    return {
      role: message.role,
      text: requireTrimmedString(
        message.text,
        `recentMessages[${index}].text`,
      ),
    };
  });

  return {
    interaction: 'chat',
    day: body.day,
    playerMessage,
    selectedMemoryId: body.selectedMemoryId,
    clueIds,
    suspicionLevel: body.suspicionLevel,
    recentMessages,
    context,
  };
};

// POST /api/ai/memory-distortion (§8.2). A stricter, smaller sibling of
// validateChatRequest — no free player text, only a server-verified
// memory/target pair.
export const validateDistortionRequest = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new RequestValidationError('요청 본문은 JSON 객체여야 합니다.');
  }

  if (body.interaction !== 'memory-distortion') {
    throw new RequestValidationError(
      '이 엔드포인트는 interaction이 memory-distortion이어야 합니다.',
      'UNSUPPORTED_INTERACTION',
    );
  }

  if (!Number.isInteger(body.day) || body.day < 1 || body.day > 5) {
    throw new RequestValidationError('day는 1부터 5 사이의 정수여야 합니다.');
  }

  const context = getDistortionContext(body.day);

  if (
    typeof body.memoryId !== 'string' ||
    !context.memories[body.memoryId]
  ) {
    throw new RequestValidationError(
      '현재 Day의 유효한 기억 ID가 필요합니다.',
      'INVALID_MEMORY_ID',
    );
  }

  const memory = context.memories[body.memoryId];

  if (
    typeof body.distortionTargetId !== 'string' ||
    !memory.allowedDistortionTargetIds.includes(body.distortionTargetId)
  ) {
    throw new RequestValidationError(
      '이 기억에 허용되지 않은 왜곡 대상입니다.',
      'INVALID_DISTORTION_TARGET',
    );
  }

  if (
    !Number.isInteger(body.suspicionLevel) ||
    body.suspicionLevel < 0 ||
    body.suspicionLevel > 5
  ) {
    throw new RequestValidationError(
      'suspicionLevel은 0부터 5 사이의 정수여야 합니다.',
    );
  }

  return {
    interaction: 'memory-distortion',
    day: body.day,
    memoryId: body.memoryId,
    distortionTargetId: body.distortionTargetId,
    suspicionLevel: body.suspicionLevel,
    context,
  };
};
