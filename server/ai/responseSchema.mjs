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
