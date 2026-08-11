import type {
  MemoryDistortionRequest,
  MemoryDistortionResponse,
  SophieChatRequest,
  SophieChatResponse,
  SophieEmotion,
  SophieIntent,
} from './types';

const AI_API_BASE_URL = (import.meta.env.VITE_AI_API_BASE_URL ?? '').replace(
  /\/$/,
  '',
);

const EMOTIONS: SophieEmotion[] = [
  'warm',
  'calm',
  'concerned',
  'defensive',
  'glitching',
];

const INTENTS: SophieIntent[] = [
  'reassure',
  'answer',
  'evade',
  'deflect',
  'distort_memory',
];

export class SophieChatClientError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SophieChatClientError';
  }
}

const isSophieChatResponse = (
  value: unknown,
): value is SophieChatResponse => {
  if (!value || typeof value !== 'object') return false;

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.reply === 'string' &&
    EMOTIONS.includes(candidate.emotion as SophieEmotion) &&
    INTENTS.includes(candidate.intent as SophieIntent) &&
    (candidate.glitchLevel === 0 ||
      candidate.glitchLevel === 1 ||
      candidate.glitchLevel === 2) &&
    (candidate.source === 'model' || candidate.source === 'fallback')
  );
};

const isMemoryDistortionResponse = (
  value: unknown,
): value is MemoryDistortionResponse => {
  if (!isSophieChatResponse(value)) return false;

  const candidate = value as SophieChatResponse & {
    memoryId?: unknown;
    distortionTargetId?: unknown;
  };
  return (
    candidate.intent === 'distort_memory' &&
    typeof candidate.memoryId === 'string' &&
    typeof candidate.distortionTargetId === 'string'
  );
};

const readJsonResponse = async (response: Response): Promise<unknown> => {
  try {
    return await response.json();
  } catch {
    throw new SophieChatClientError('AI 서버가 JSON을 반환하지 않았습니다.');
  }
};

const throwIfRequestFailed = (response: Response, body: unknown) => {
  if (response.ok) return;

  const message =
    body &&
    typeof body === 'object' &&
    typeof (body as Record<string, unknown>).error === 'string'
      ? String((body as Record<string, unknown>).error)
      : 'AI 서버 요청에 실패했습니다.';
  throw new SophieChatClientError(message);
};

export const requestSophieReply = async (
  request: SophieChatRequest,
  signal?: AbortSignal,
): Promise<SophieChatResponse> => {
  const response = await fetch(`${AI_API_BASE_URL}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  });

  const body = await readJsonResponse(response);
  throwIfRequestFailed(response, body);

  if (!isSophieChatResponse(body)) {
    throw new SophieChatClientError('AI 서버 응답 형식이 올바르지 않습니다.');
  }

  return body;
};

export const requestMemoryDistortion = async (
  request: MemoryDistortionRequest,
  signal?: AbortSignal,
): Promise<MemoryDistortionResponse> => {
  const response = await fetch(`${AI_API_BASE_URL}/api/ai/memory-distortion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  });

  const body = await readJsonResponse(response);
  throwIfRequestFailed(response, body);

  if (!isMemoryDistortionResponse(body)) {
    throw new SophieChatClientError(
      '기억 왜곡 응답 형식이 올바르지 않습니다.',
    );
  }

  if (
    body.memoryId !== request.memoryId ||
    body.distortionTargetId !== request.distortionTargetId
  ) {
    throw new SophieChatClientError(
      '요청한 기억과 다른 왜곡 결과가 반환되었습니다.',
    );
  }

  return body;
};
