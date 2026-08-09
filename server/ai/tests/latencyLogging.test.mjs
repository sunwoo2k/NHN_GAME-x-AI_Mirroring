import test from 'node:test';
import assert from 'node:assert/strict';
import { createSophieChatReply } from '../chatService.mjs';

// These tests never call the real OpenAI API — global fetch is always
// mocked. They exist to verify the P0-1 instrumentation contract: a single
// structured [AI] log line per request, a fallback within the configured
// timeout, and no secret leakage into logs — without spending real API
// usage or depending on network access.

const validRequestBody = (overrides = {}) => ({
  interaction: 'chat',
  day: 1,
  playerMessage: '그날 햇빛이 따뜻했던 건 기억나.',
  selectedMemoryId: 'warm-sunlight',
  clueIds: [],
  suspicionLevel: 0,
  recentMessages: [],
  ...overrides,
});

const withCapturedConsole = async (fn) => {
  const lines = [];
  const originalLog = console.log;
  const originalWarn = console.warn;
  console.log = (...args) => lines.push(args.join(' '));
  console.warn = (...args) => lines.push(args.join(' '));
  try {
    await fn();
  } finally {
    console.log = originalLog;
    console.warn = originalWarn;
  }
  return lines;
};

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

test('성공 응답은 한 줄의 [AI] 로그를 남기고 requestId/elapsedMs/model/result=model을 포함한다', async () => {
  const fakeModelOutput = {
    reply: '오늘 저녁엔 네가 좋아하는 걸 만들어줄게.',
    emotion: 'warm',
    intent: 'reassure',
    glitchLevel: 0,
    policy: {
      revealsForbiddenTruth: false,
      changesCoreMemoryFact: false,
      usesUnprovidedFact: false,
    },
  };

  const lines = await withEnv({ OPENAI_API_KEY: 'test-key-not-real' }, () =>
    withMockedFetch(
      async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          status: 'completed',
          model: 'gpt-5.6-luna-test',
          output: [
            {
              type: 'message',
              content: [{ type: 'output_text', text: JSON.stringify(fakeModelOutput) }],
            },
          ],
        }),
      }),
      () => withCapturedConsole(() => createSophieChatReply(validRequestBody())),
    ),
  );

  const summaryLine = lines.find((line) => line.startsWith('[AI] '));
  assert.ok(summaryLine, `expected an [AI] summary line, got: ${JSON.stringify(lines)}`);
  assert.match(
    summaryLine,
    /^\[AI\] requestId=[0-9a-fA-F-]+ interaction=chat day=1 model=gpt-5\.6-luna-test elapsedMs=\d+ result=model$/,
  );
});

test('OpenAI 응답이 설정된 타임아웃을 넘기면 폴백으로 전환하고 result=fallback code=OPENAI_TIMEOUT을 기록한다', async () => {
  const lines = await withEnv(
    { OPENAI_API_KEY: 'test-key-not-real', AI_OPENAI_TIMEOUT_MS: '30' },
    () =>
      withMockedFetch(
        (_url, options) =>
          new Promise((resolve, reject) => {
            // Never resolves on its own — only reacts to the abort signal,
            // just like a real slow network request would.
            const timer = setTimeout(() => {
              resolve({ ok: true, status: 200, json: async () => ({ status: 'completed', output: [] }) });
            }, 5_000);
            options.signal.addEventListener('abort', () => {
              clearTimeout(timer);
              reject(new DOMException('The operation was aborted.', 'AbortError'));
            });
          }),
        () => withCapturedConsole(() => createSophieChatReply(validRequestBody())),
      ),
  );

  const summaryLine = lines.find((line) => line.startsWith('[AI] '));
  assert.ok(summaryLine, `expected an [AI] summary line, got: ${JSON.stringify(lines)}`);
  assert.match(
    summaryLine,
    /^\[AI\] requestId=[0-9a-fA-F-]+ interaction=chat day=1 model=.+ elapsedMs=\d+ result=fallback code=OPENAI_TIMEOUT status=none$/,
  );

  const elapsedMatch = summaryLine.match(/elapsedMs=(\d+)/);
  assert.ok(elapsedMatch, 'elapsedMs should be present');
  // Should resolve close to the configured 30ms timeout, not the mock's
  // 5s inner timer — proves AI_OPENAI_TIMEOUT_MS is actually being read.
  assert.ok(
    Number(elapsedMatch[1]) < 1_000,
    `expected fallback well under 1000ms given AI_OPENAI_TIMEOUT_MS=30, got ${elapsedMatch[1]}ms`,
  );
});

test('로그 어디에도 OPENAI_API_KEY 값이 포함되지 않는다', async () => {
  const secret = 'sk-should-never-appear-in-any-log-line';

  const lines = await withEnv({ OPENAI_API_KEY: secret }, () =>
    withMockedFetch(
      async () => {
        throw new Error('simulated network failure');
      },
      () => withCapturedConsole(() => createSophieChatReply(validRequestBody())),
    ),
  );

  for (const line of lines) {
    assert.doesNotMatch(line, new RegExp(secret));
  }
});

test('AI_DEBUG_TIMING=1일 때만 단계별 [AI][timing] 로그가 추가로 남는다', async () => {
  const fakeModelOutput = {
    reply: '오늘 저녁엔 네가 좋아하는 걸 만들어줄게.',
    emotion: 'warm',
    intent: 'reassure',
    glitchLevel: 0,
    policy: {
      revealsForbiddenTruth: false,
      changesCoreMemoryFact: false,
      usesUnprovidedFact: false,
    },
  };
  const mockedFetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      status: 'completed',
      model: 'gpt-5.6-luna-test',
      output: [
        { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(fakeModelOutput) }] },
      ],
    }),
  });

  const withoutDebug = await withEnv(
    { OPENAI_API_KEY: 'test-key-not-real', AI_DEBUG_TIMING: '0' },
    () => withMockedFetch(mockedFetch, () => withCapturedConsole(() => createSophieChatReply(validRequestBody()))),
  );
  assert.ok(!withoutDebug.some((line) => line.startsWith('[AI][timing]')));

  const withDebug = await withEnv(
    { OPENAI_API_KEY: 'test-key-not-real', AI_DEBUG_TIMING: '1' },
    () => withMockedFetch(mockedFetch, () => withCapturedConsole(() => createSophieChatReply(validRequestBody()))),
  );
  assert.ok(withDebug.some((line) => line.startsWith('[AI][timing]')));
});
