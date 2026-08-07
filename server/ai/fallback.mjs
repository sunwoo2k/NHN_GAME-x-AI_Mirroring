const findEvasiveTopic = (message, context) =>
  context.evasiveTopics.find((topic) =>
    topic.keywords.some((keyword) => message.includes(keyword)),
  );

export const createServerFallback = (request, context, memory) => {
  const topic = findEvasiveTopic(request.playerMessage, context);

  if (topic) {
    return {
      reply:
        context.fallbackReplies[topic.id] ?? context.fallbackReplies.default,
      emotion: topic.id === 'identity' ? 'defensive' : 'concerned',
      intent: topic.id === 'identity' ? 'deflect' : 'evade',
      glitchLevel: topic.id === 'identity' ? 1 : 0,
      source: 'fallback',
    };
  }

  const mentionsSelectedMemory = memory.protectedKeywords.some((keyword) =>
    request.playerMessage.includes(keyword),
  );

  if (mentionsSelectedMemory) {
    return {
      reply: memory.fallbackDistortion,
      emotion: 'warm',
      intent: 'distort_memory',
      glitchLevel: 0,
      source: 'fallback',
    };
  }

  return {
    reply: context.fallbackReplies.default,
    emotion: 'warm',
    intent: 'reassure',
    glitchLevel: 0,
    source: 'fallback',
  };
};
