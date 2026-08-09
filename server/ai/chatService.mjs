import { buildSophiePrompt } from './buildPrompt.mjs';
import { createServerFallback } from './fallback.mjs';
import { requestStructuredSophieReply } from './openai.mjs';
import { validateChatRequest } from './validateRequest.mjs';
import { validateModelOutput } from './validateModelOutput.mjs';
import { logRequestSummary, logTimingBreakdown } from './observability.mjs';

export const createSophieChatReply = async (body, meta = {}) => {
  const requestId = meta.requestId ?? crypto.randomUUID();
  const receivedAt = meta.receivedAt ?? performance.now();
  const timings = { receivedAt };
  const model = process.env.OPENAI_MODEL || 'gpt-5.6-luna';

  const request = validateChatRequest(body);
  timings.validatedAt = performance.now();

  const { context, ...publicRequest } = request;
  const { input, memory } = buildSophiePrompt(publicRequest, context);
  timings.promptBuiltAt = performance.now();

  try {
    const { output, model: actualModel } = await requestStructuredSophieReply(input, {
      timings,
    });
    const validated = validateModelOutput(output, context, memory);
    timings.outputValidatedAt = performance.now();

    logRequestSummary({
      requestId,
      interaction: request.interaction,
      day: request.day,
      model: actualModel || model,
      elapsedMs: timings.outputValidatedAt - receivedAt,
      result: 'model',
    });
    logTimingBreakdown(requestId, receivedAt, timings);

    return validated;
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String(error.code)
        : 'UNKNOWN_MODEL_ERROR';

    timings.fallbackBuiltAt = performance.now();
    const fallback = createServerFallback(publicRequest, context, memory);

    logRequestSummary({
      requestId,
      interaction: request.interaction,
      day: request.day,
      model,
      elapsedMs: timings.fallbackBuiltAt - receivedAt,
      result: 'fallback',
      code,
      status: error?.status ?? 'none',
    });
    logTimingBreakdown(requestId, receivedAt, timings);

    return fallback;
  }
};
