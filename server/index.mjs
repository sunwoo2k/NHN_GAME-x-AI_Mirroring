import './env.mjs';
import { createServer } from 'node:http';
import { createSophieChatReply } from './ai/chatService.mjs';
import { createMemoryDistortionReply } from './ai/distortionService.mjs';
import { DayContextError, listEnabledDays } from './ai/contexts/index.mjs';
import {
  DistortionContextError,
  listEnabledDistortionDays,
} from './ai/contexts/distortionContexts.mjs';
import { RequestValidationError } from './ai/validateRequest.mjs';

const port = Number(process.env.AI_SERVER_PORT || 8787);
const bodyLimitBytes = 64 * 1024;
const rateLimitWindowMs = 60_000;
const rateLimitMaxRequests = 30;
const requestBuckets = new Map();

const allowedOrigins = new Set(
  (
    process.env.AI_ALLOWED_ORIGINS ||
    'http://localhost:5173,http://127.0.0.1:5173'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
);

const applyCors = (request, response) => {
  const origin = request.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Vary', 'Origin');
  }
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  response.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
};

const sendJson = (response, statusCode, body) => {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(body));
};

const parseJsonBody = (request) =>
  new Promise((resolve, reject) => {
    let size = 0;
    let bodyTooLarge = false;
    const chunks = [];

    request.on('data', (chunk) => {
      if (bodyTooLarge) return;
      size += chunk.length;
      if (size > bodyLimitBytes) {
        bodyTooLarge = true;
        return;
      }
      chunks.push(chunk);
    });

    request.on('end', () => {
      if (bodyTooLarge) {
        reject(new RequestValidationError('요청 본문이 너무 큽니다.'));
        return;
      }
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(raw));
      } catch {
        reject(new RequestValidationError('올바른 JSON 본문이 필요합니다.'));
      }
    });

    request.on('error', reject);
  });

const isRateLimited = (request) => {
  const forwardedFor = request.headers['x-forwarded-for'];
  const clientId =
    (typeof forwardedFor === 'string' ? forwardedFor.split(',')[0] : null) ||
    request.socket.remoteAddress ||
    'unknown';
  const now = Date.now();
  const bucket = requestBuckets.get(clientId);

  if (!bucket || now - bucket.startedAt >= rateLimitWindowMs) {
    requestBuckets.set(clientId, { startedAt: now, count: 1 });
    return false;
  }

  bucket.count += 1;
  return bucket.count > rateLimitMaxRequests;
};

const server = createServer(async (request, response) => {
  applyCors(request, response);

  if (request.method === 'OPTIONS') {
    response.writeHead(204);
    response.end();
    return;
  }

  if (request.method === 'GET' && request.url === '/api/ai/health') {
    sendJson(response, 200, {
      ok: true,
      providerConfigured: Boolean(process.env.OPENAI_API_KEY),
      model: process.env.OPENAI_MODEL || 'gpt-5.6',
      implementedDays: listEnabledDays(),
      memoryDistortionDays: listEnabledDistortionDays(),
    });
    return;
  }

  if (request.method === 'POST' && request.url === '/api/ai/chat') {
    // Captured as early as possible so elapsedMs in the log line reflects
    // real end-to-end latency, not just the AI pipeline's internal work.
    const receivedAt = performance.now();
    const requestId = crypto.randomUUID();

    if (isRateLimited(request)) {
      sendJson(response, 429, {
        error: '요청이 너무 많습니다. 잠시 뒤 다시 시도해 주세요.',
        code: 'RATE_LIMITED',
      });
      return;
    }

    try {
      const body = await parseJsonBody(request);
      const reply = await createSophieChatReply(body, { requestId, receivedAt });
      sendJson(response, 200, reply);
    } catch (error) {
      if (
        error instanceof RequestValidationError ||
        error instanceof DayContextError
      ) {
        sendJson(response, 400, {
          error: error.message,
          code: error.code,
        });
        return;
      }

      console.error('[AI server] unexpected request failure');
      sendJson(response, 500, {
        error: 'AI 서버 내부 오류가 발생했습니다.',
        code: 'INTERNAL_ERROR',
      });
    }
    return;
  }

  if (request.method === 'POST' && request.url === '/api/ai/memory-distortion') {
    const receivedAt = performance.now();
    const requestId = crypto.randomUUID();

    if (isRateLimited(request)) {
      sendJson(response, 429, {
        error: '요청이 너무 많습니다. 잠시 뒤 다시 시도해 주세요.',
        code: 'RATE_LIMITED',
      });
      return;
    }

    try {
      const body = await parseJsonBody(request);
      const reply = await createMemoryDistortionReply(body, { requestId, receivedAt });
      sendJson(response, 200, reply);
    } catch (error) {
      if (
        error instanceof RequestValidationError ||
        error instanceof DistortionContextError
      ) {
        sendJson(response, 400, {
          error: error.message,
          code: error.code,
        });
        return;
      }

      console.error('[AI server] unexpected request failure');
      sendJson(response, 500, {
        error: 'AI 서버 내부 오류가 발생했습니다.',
        code: 'INTERNAL_ERROR',
      });
    }
    return;
  }

  sendJson(response, 404, {
    error: '요청한 API 경로를 찾을 수 없습니다.',
    code: 'NOT_FOUND',
  });
});

server.listen(port, '127.0.0.1', () => {
  console.log(`AI proxy listening on http://127.0.0.1:${port}`);
  if (!process.env.OPENAI_API_KEY) {
    console.warn('OPENAI_API_KEY가 없어 안전한 고정 대사 모드로 실행됩니다.');
  }
});

const shutdown = () => {
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
