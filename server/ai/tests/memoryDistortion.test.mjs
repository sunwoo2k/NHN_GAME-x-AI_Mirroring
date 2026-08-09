import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryDistortionReply } from '../distortionService.mjs';
import { validateDistortionRequest } from '../validateRequest.mjs';
import { RequestValidationError } from '../validateRequest.mjs';
import { DistortionContextError } from '../contexts/distortionContexts.mjs';

// These tests never call the real OpenAI API — fetch is always mocked.

const validBody = (overrides = {}) => ({
  interaction: 'memory-distortion',
  day: 3,
  memoryId: 'warm-sunlight',
  distortionTargetId: 'emphasize-comfort',
  suspicionLevel: 1,
  ...overrides,
});

const withEnv = async (overrides, fn) => {
  const previous = {};
  for (const key of Object.keys(overrides)) previous[key] = process.env[key];
  Object.assign(process.env, overrides);
  try {
    return await fn();
  } finally {
    for (const key of Object.keys(overrides)) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
};

const withMockedFetch = async (impl, fn) => {
  const original = globalThis.fetch;
  globalThis.fetch = impl;
  try {
    return await fn();
  } finally {
    globalThis.fetch = original;
  }
};

const withSilencedConsole = async (fn) => {
  const originalLog = console.log;
  const originalWarn = console.warn;
  console.log = () => {};
  console.warn = () => {};
  try {
    return await fn();
  } finally {
    console.log = originalLog;
    console.warn = originalWarn;
  }
};

test('Day 3만 기억 왜곡 인터랙션을 허용하고, 등록되지 않은 Day는 거부한다', () => {
  const request = validateDistortionRequest(validBody());
  assert.equal(request.day, 3);
  assert.equal(request.memoryId, 'warm-sunlight');

  assert.throws(
    () => validateDistortionRequest(validBody({ day: 1 })),
    (error) => error instanceof DistortionContextError && error.code === 'DAY_CONTEXT_MISSING',
  );
});

test('서버가 아는 기억/왜곡 대상 조합만 허용한다', () => {
  assert.throws(
    () => validateDistortionRequest(validBody({ memoryId: 'made-up-memory' })),
    (error) => error instanceof RequestValidationError && error.code === 'INVALID_MEMORY_ID',
  );

  assert.throws(
    () =>
      validateDistortionRequest(
        validBody({ distortionTargetId: 'made-up-target' }),
      ),
    (error) =>
      error instanceof RequestValidationError &&
      error.code === 'INVALID_DISTORTION_TARGET',
  );
});

test('정상 모델 응답은 memoryId/distortionTargetId를 포함해 반환된다', async () => {
  const modelOutput = {
    reply: '햇빛이 유난히 따뜻했던 오후였지. 그 온기 덕분에 마음도 편안해졌던 것 같아.',
    emotion: 'warm',
    intent: 'distort_memory',
    glitchLevel: 0,
    policy: {
      revealsForbiddenTruth: false,
      changesCoreMemoryFact: false,
      usesUnprovidedFact: false,
    },
  };

  const result = await withEnv({ OPENAI_API_KEY: 'test-key-not-real' }, () =>
    withMockedFetch(
      async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          status: 'completed',
          model: 'gpt-5.6-luna-test',
          output: [
            { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(modelOutput) }] },
          ],
        }),
      }),
      () => withSilencedConsole(() => createMemoryDistortionReply(validBody())),
    ),
  );

  assert.equal(result.source, 'model');
  assert.equal(result.memoryId, 'warm-sunlight');
  assert.equal(result.distortionTargetId, 'emphasize-comfort');
  assert.equal(result.intent, 'distort_memory');
});

test('보호 핵심어가 빠지거나 API가 실패하면 해당 기억/타깃에 등록된 고정 왜곡 대사로 폴백한다', async () => {
  const brokenOutput = {
    reply: '비 오는 밤에 우리는 조용히 걸었지.', // missing protected keywords
    emotion: 'warm',
    intent: 'distort_memory',
    glitchLevel: 0,
    policy: {
      revealsForbiddenTruth: false,
      changesCoreMemoryFact: false,
      usesUnprovidedFact: false,
    },
  };

  const result = await withEnv({ OPENAI_API_KEY: 'test-key-not-real' }, () =>
    withMockedFetch(
      async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          status: 'completed',
          output: [
            { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(brokenOutput) }] },
          ],
        }),
      }),
      () => withSilencedConsole(() => createMemoryDistortionReply(validBody())),
    ),
  );

  assert.equal(result.source, 'fallback');
  assert.equal(
    result.reply,
    '햇빛이 유난히 따뜻했던 오후였지. 그 온기 덕분에 마음도 조금 편안해졌던 것 같아.',
  );
  assert.equal(result.memoryId, 'warm-sunlight');
  assert.equal(result.distortionTargetId, 'emphasize-comfort');
});
