import type {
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

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new SophieChatClientError('AI 서버가 JSON을 반환하지 않았습니다.');
  }

  if (!response.ok) {
    const message =
      body &&
      typeof body === 'object' &&
      typeof (body as Record<string, unknown>).error === 'string'
        ? String((body as Record<string, unknown>).error)
        : 'AI 서버 요청에 실패했습니다.';
    throw new SophieChatClientError(message);
  }

  if (!isSophieChatResponse(body)) {
    throw new SophieChatClientError('AI 서버 응답 형식이 올바르지 않습니다.');
  }

  return body;
};
