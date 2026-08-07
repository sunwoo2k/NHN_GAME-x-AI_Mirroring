import { SOPHIE_RESPONSE_SCHEMA } from './responseSchema.mjs';

const OPENAI_RESPONSES_URL = 'https://api.openai.com/v1/responses';
const DEFAULT_OPENAI_TIMEOUT_MS = 8_000;

// Read lazily (not at module load) so tests can override AI_OPENAI_TIMEOUT_MS
// per-case via process.env without re-importing the module.
const getTimeoutMs = () => {
  const configured = Number(process.env.AI_OPENAI_TIMEOUT_MS);
  return Number.isFinite(configured) && configured > 0
    ? configured
    : DEFAULT_OPENAI_TIMEOUT_MS;
};

export class OpenAIRequestError extends Error {
  constructor(message, code = 'OPENAI_REQUEST_FAILED') {
    super(message);
    this.name = 'OpenAIRequestError';
    this.code = code;
  }
}

const extractOutputText = (responseBody) => {
  for (const item of responseBody.output ?? []) {
    if (item.type !== 'message') continue;

    for (const content of item.content ?? []) {
      if (content.type === 'refusal') {
        throw new OpenAIRequestError('모델이 응답 생성을 거부했습니다.', 'REFUSAL');
      }
      if (content.type === 'output_text' && typeof content.text === 'string') {
        return content.text;
      }
    }
  }

  throw new OpenAIRequestError(
    'Responses API 결과에 output_text가 없습니다.',
    'MISSING_OUTPUT_TEXT',
  );
};

/**
 * Calls the OpenAI Responses API and returns both the parsed structured
 * output and a set of high-resolution stage timestamps (ms, relative to
 * `performance.timeOrigin`) so the caller can attribute latency to network
 * wait vs. body parsing vs. everything else. `timings` is mutated in place
 * so partial progress is visible even if the call ultimately fails.
 */
export const requestStructuredSophieReply = async (
  input,
  {
    timings = {},
    schema = SOPHIE_RESPONSE_SCHEMA,
    schemaName = 'sophie_chat_response',
    maxOutputTokens = 170,
  } = {},
) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new OpenAIRequestError(
      'OPENAI_API_KEY가 설정되지 않았습니다.',
      'MISSING_API_KEY',
    );
  }

  const timeoutMs = getTimeoutMs();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  timings.openaiRequestStartedAt = performance.now();

  try {
    const response = await fetch(OPENAI_RESPONSES_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-5.6-luna',
        input,
        store: false,
        reasoning: {
          effort: 'none',
        },
        max_output_tokens: maxOutputTokens,
        text: {
          verbosity: 'low',
          format: {
            type: 'json_schema',
            name: schemaName,
            strict: true,
            schema,
          },
        },
      }),
      signal: controller.signal,
    });

    // fetch() resolving is the closest signal we get to "headers received"
    // without switching to a streaming body reader.
    timings.openaiHeadersReceivedAt = performance.now();

    const responseBody = await response.json().catch(() => null);
    timings.openaiBodyReceivedAt = performance.now();

    if (!response.ok) {
      const apiMessage = responseBody?.error?.message;
      throw new OpenAIRequestError(
        typeof apiMessage === 'string'
          ? `OpenAI API 오류: ${apiMessage}`
          : `OpenAI API가 HTTP ${response.status}를 반환했습니다.`,
      );
    }

    if (responseBody?.status !== 'completed') {
      throw new OpenAIRequestError(
        'OpenAI 응답이 완료되지 않았습니다.',
        'INCOMPLETE_RESPONSE',
      );
    }

    const outputText = extractOutputText(responseBody);
    try {
      const parsed = JSON.parse(outputText);
      timings.openaiParsedAt = performance.now();
      return { output: parsed, model: responseBody.model, status: responseBody.status };
    } catch {
      throw new OpenAIRequestError(
        '구조화 출력 JSON을 해석할 수 없습니다.',
        'INVALID_JSON',
      );
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new OpenAIRequestError(
        'OpenAI 응답 시간이 초과되었습니다.',
        'OPENAI_TIMEOUT',
      );
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};
