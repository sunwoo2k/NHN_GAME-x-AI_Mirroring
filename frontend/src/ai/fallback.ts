import type { SophieChatResponse } from './types';

export const createLocalFallbackReply = (): SophieChatResponse => {
  return {
    reply: '괜찮아. 천천히 이야기해도 돼. 나는 여기 있을게.',
    emotion: 'warm',
    intent: 'reassure',
    glitchLevel: 0,
    source: 'fallback',
  };
};
