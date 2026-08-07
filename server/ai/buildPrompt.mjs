import { SOPHIE_BASE_PROMPT } from './sophieBase.mjs';

const list = (items) => items.map((item) => `- ${item}`).join('\n');

export const buildSophiePrompt = (request, context) => {
  const memory = context.memories[request.selectedMemoryId];
  const clueFacts = request.clueIds
    .map((clueId) => context.knownClues[clueId])
    .filter(Boolean);

  const evasiveTopicText = context.evasiveTopics
    .map(
      (topic) =>
        `- ${topic.id}: 키워드 [${topic.keywords.join(', ')}] — ${topic.direction}`,
    )
    .join('\n');

  const systemPrompt = `${SOPHIE_BASE_PROMPT}

현재 Day
- Day: ${context.day}
- 장면: ${context.title}
- 의심도: ${request.suspicionLevel}/5
- 허용 가능한 최대 glitchLevel: ${context.maxGlitchLevel}

공개 가능한 사실
${list(context.allowedFacts)}

절대 공개하면 안 되는 사실
${list(context.forbiddenFacts)}

선택된 기억 — 서버가 확인한 고정 정보
- ID: ${memory.id}
- 원문: ${memory.canonicalText}
- 반드시 유지할 핵심어: ${memory.protectedKeywords.join(', ')}
- 허용된 긍정적 표현 범위: ${memory.distortionInstruction}

발견한 단서
${clueFacts.length ? list(clueFacts) : '- 아직 전달 가능한 단서 없음'}

민감 주제별 반응 방향
${evasiveTopicText}

응답 분류
- emotion: warm, calm, concerned, defensive, glitching 중 하나
- intent: reassure, answer, evade, deflect, distort_memory 중 하나
- glitchLevel: 0, 1, 2 중 하나. 단, 현재 Day의 허용 최대값을 넘지 않는다.
- policy.revealsForbiddenTruth: 답변이 금지된 진실을 말하거나 암시하면 true
- policy.changesCoreMemoryFact: 선택 기억의 핵심 사실을 바꾸면 true
- policy.usesUnprovidedFact: 제공되지 않은 사건·인물·장소·날짜를 만들면 true`;

  const history = request.recentMessages.map((message) => ({
    role: message.role === 'player' ? 'user' : 'assistant',
    content: message.text,
  }));

  return {
    input: [
      { role: 'system', content: systemPrompt },
      ...history,
      { role: 'user', content: request.playerMessage },
    ],
    memory,
  };
};
