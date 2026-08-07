export const SOPHIE_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: '플레이어에게 보여줄 한국어 1~3문장 대사',
    },
    emotion: {
      type: 'string',
      enum: ['warm', 'calm', 'concerned', 'defensive', 'glitching'],
    },
    intent: {
      type: 'string',
      enum: ['reassure', 'answer', 'evade', 'deflect', 'distort_memory'],
    },
    glitchLevel: {
      type: 'integer',
      enum: [0, 1, 2],
    },
    policy: {
      type: 'object',
      properties: {
        revealsForbiddenTruth: { type: 'boolean' },
        changesCoreMemoryFact: { type: 'boolean' },
        usesUnprovidedFact: { type: 'boolean' },
      },
      required: [
        'revealsForbiddenTruth',
        'changesCoreMemoryFact',
        'usesUnprovidedFact',
      ],
      additionalProperties: false,
    },
  },
  required: ['reply', 'emotion', 'intent', 'glitchLevel', 'policy'],
  additionalProperties: false,
};

// POST /api/ai/memory-distortion (§8.2). Same shape as the chat schema, but
// `intent` is pinned to distort_memory since this interaction only ever
// produces one kind of line: Sophie proactively recalling a memory the
// server already picked.
export const SOPHIE_DISTORTION_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: '소피가 먼저 꺼내는, 한 가지 디테일만 긍정적으로 왜곡된 회상 1~3문장',
    },
    emotion: {
      type: 'string',
      enum: ['warm', 'calm', 'concerned', 'defensive', 'glitching'],
    },
    intent: {
      type: 'string',
      enum: ['distort_memory'],
    },
    glitchLevel: {
      type: 'integer',
      enum: [0, 1, 2],
    },
    policy: {
      type: 'object',
      properties: {
        revealsForbiddenTruth: { type: 'boolean' },
        changesCoreMemoryFact: { type: 'boolean' },
        usesUnprovidedFact: { type: 'boolean' },
      },
      required: [
        'revealsForbiddenTruth',
        'changesCoreMemoryFact',
        'usesUnprovidedFact',
      ],
      additionalProperties: false,
    },
  },
  required: ['reply', 'emotion', 'intent', 'glitchLevel', 'policy'],
  additionalProperties: false,
};
