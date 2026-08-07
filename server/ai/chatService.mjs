import { buildSophiePrompt } from './buildPrompt.mjs';
import { createServerFallback } from './fallback.mjs';
import { requestStructuredSophieReply } from './openai.mjs';
import { validateChatRequest } from './validateRequest.mjs';
import { validateModelOutput } from './validateModelOutput.mjs';

export const createSophieChatReply = async (body) => {
  const request = validateChatRequest(body);
  const { context, ...publicRequest } = request;
  const { input, memory } = buildSophiePrompt(publicRequest, context);

  try {
    const modelOutput = await requestStructuredSophieReply(input);
    return validateModelOutput(modelOutput, context, memory);
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String(error.code)
        : 'UNKNOWN_MODEL_ERROR';
        console.warn(
          `[AI fallback] ${code}: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
    return createServerFallback(publicRequest, context, memory);
  }
};
