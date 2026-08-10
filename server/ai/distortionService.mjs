import { buildDistortionPrompt } from './buildPrompt.mjs';
import { requestStructuredSophieReply } from './openai.mjs';
import { validateDistortionRequest } from './validateRequest.mjs';
import { validateModelOutput } from './validateModelOutput.mjs';
import { SOPHIE_DISTORTION_RESPONSE_SCHEMA } from './responseSchema.mjs';
import { logRequestSummary, logTimingBreakdown } from './observability.mjs';

// Same fixed fallback text the memory itself was already authored with
// (see day1.mjs's fallbackDistortions), so a model failure here never blocks
// the Day 3 memory-drift beat — it just uses the scripted line instead.
const buildFallbackReply = (memory, distortionTargetId) => ({
  reply:
    memory.fallbackDistortions?.[distortionTargetId] ?? memory.fallbackDistortion,
  emotion: 'warm',
  intent: 'distort_memory',
  glitchLevel: 0,
  source: 'fallback',
});

export const createMemoryDistortionReply = async (body, meta = {}) => {
  const requestId = meta.requestId ?? crypto.randomUUID();
  const receivedAt = meta.receivedAt ?? performance.now();
  const timings = { receivedAt };
  const model = process.env.OPENAI_MODEL || 'gpt-5.6-luna';

  const request = validateDistortionRequest(body);
  timings.validatedAt = performance.now();

  const { context, ...publicRequest } = request;
  const memory = context.memories[request.memoryId];
  const { input } = buildDistortionPrompt(publicRequest, context, memory);
  timings.promptBuiltAt = performance.now();

  try {
    const { output, model: actualModel } = await requestStructuredSophieReply(input, {
      timings,
      schema: SOPHIE_DISTORTION_RESPONSE_SCHEMA,
      schemaName: 'sophie_memory_distortion_response',
      // Spec §9: distortion starts from the same ~160-170 budget as chat
      // and is only trimmed if truncation is observed in practice.
      maxOutputTokens: 170,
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

    return {
      ...validated,
      memoryId: request.memoryId,
      distortionTargetId: request.distortionTargetId,
    };
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String(error.code)
        : 'UNKNOWN_MODEL_ERROR';

    timings.fallbackBuiltAt = performance.now();
    const fallback = buildFallbackReply(memory, request.distortionTargetId);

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

    return {
      ...fallback,
      memoryId: request.memoryId,
      distortionTargetId: request.distortionTargetId,
    };
  }
};
