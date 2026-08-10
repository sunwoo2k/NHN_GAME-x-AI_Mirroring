// Shared request logging for every AI interaction (chat, memory-distortion,
// future suspicion). Keeping this in one place guarantees the mandatory
// single-line format never drifts between interactions.
//   [AI] requestId=... interaction=chat day=1 model=... elapsedMs=... result=model
//   [AI] requestId=... interaction=chat day=1 model=... elapsedMs=... result=fallback code=OPENAI_TIMEOUT status=none
// Never includes the API key, request headers, prompt text, or user messages.

const round = (value) =>
  typeof value === 'number' ? Math.round(value) : undefined;

export const logRequestSummary = ({
  requestId,
  interaction,
  day,
  model,
  elapsedMs,
  result,
  code,
  status,
}) => {
  const parts = [
    `requestId=${requestId}`,
    `interaction=${interaction}`,
    `day=${day}`,
    `model=${model}`,
    `elapsedMs=${round(elapsedMs)}`,
    `result=${result}`,
  ];
  if (result === 'fallback') {
    parts.push(`code=${code ?? 'UNKNOWN_MODEL_ERROR'}`, `status=${status ?? 'none'}`);
  }

  const line = `[AI] ${parts.join(' ')}`;
  if (result === 'fallback') {
    console.warn(line);
  } else {
    console.log(line);
  }
};

// Optional, opt-in stage breakdown for manual latency profiling
// (AI_DEBUG_TIMING=1). Kept separate from the mandatory single-line log so
// default production logs stay exactly to spec. Still no secrets/prompt text.
export const logTimingBreakdown = (requestId, receivedAt, timings) => {
  if (process.env.AI_DEBUG_TIMING !== '1') return;

  const offset = (t) => (typeof t === 'number' ? round(t - receivedAt) : undefined);
  const stages = {
    received: 0,
    validated: offset(timings.validatedAt),
    promptBuilt: offset(timings.promptBuiltAt),
    openaiStart: offset(timings.openaiRequestStartedAt),
    openaiHeaders: offset(timings.openaiHeadersReceivedAt),
    openaiBody: offset(timings.openaiBodyReceivedAt),
    openaiParsed: offset(timings.openaiParsedAt),
    outputValidated: offset(timings.outputValidatedAt),
    fallbackBuilt: offset(timings.fallbackBuiltAt),
  };

  const line = Object.entries(stages)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${value}`)
    .join(' ');

  console.log(`[AI][timing] requestId=${requestId} ${line}`);
};
