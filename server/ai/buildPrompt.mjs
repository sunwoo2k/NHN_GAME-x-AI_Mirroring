import { SOPHIE_BASE_PROMPT } from './sophieBase.mjs';

const list = (items) => items.map((item) => `- ${item}`).join('\n');

// A low-reasoning-effort model given the same system prompt every turn tends
// to converge on one "safest" phrasing for redirecting away from unconfirmed
// details (see the P0 repetition bug: it kept reusing "천천히 떠올려
// 보자"/"서두르지 말자" verbatim). Asking it to "vary your wording" in the
// abstract is a weak signal under reasoning: 'none' — it doesn't have much
// budget to self-monitor against prior turns. Instead, the server picks a
// different concrete approach and tells the model exactly which one to use
// this time.
//
// This used to be picked deterministically from recentMessages.length (the
// turn count), which seemed reasonable but had a real bug: the very first
// real turn always has recentMessages.length === 1 (just the scripted
// greeting), so every single playthrough's *first* AI reply landed on the
// exact same strategy — the most visible, most-repeated case of all. Random
// selection fixes that; it can occasionally repeat a strategy back-to-back,
// which is an acceptable trade-off against always repeating it on turn 1.
// Not every strategy defaults to warm validation — always leading with
// empathy/agreement made Sophie read as blandly "수용적"(too accommodating),
// losing personality. Only one of these five is the hedge-and-feel style;
// the rest give the model other tones to reach for.
const RESPONSE_STRATEGIES = [
  '노아의 감정이나 생각을 되묻는 질문으로 자연스럽게 반응한다.',
  '노아가 새로 꺼낸 확인되지 않은 디테일에는 "그랬나…", "그때 기억이 가물가물하네" 처럼 애매하게 얼버무리고, 그 디테일 자체보다 그 순간의 감정에만 짧게 반응한다.',
  '지금 이 순간 함께 있다는 사실에 집중하며 안심시키는 말로 반응한다.',
  '무조건 맞장구치거나 공감부터 하지 않고, 짧고 담백하게 반응한 뒤 살짝 다른 방향으로 화제를 돌린다.',
  '원문 속 디테일을 감각이나 감정 위주로 새롭게 표현해본다.',
];

const pickResponseStrategy = () =>
  RESPONSE_STRATEGIES[Math.floor(Math.random() * RESPONSE_STRATEGIES.length)];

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

  const responseStrategy = pickResponseStrategy();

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

이번 턴의 반응 방식 (직전 턴과는 다른 방식이 이미 선택되어 있으니 그대로 따를 것)
- ${responseStrategy}
- 이 방식을 억지로 티 나게 쓰지 말고, 위 규칙들과 자연스럽게 섞어서 표현한다.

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

// POST /api/ai/memory-distortion (§8.2). Unlike chat, there is no player
// message here — the server is the one triggering Sophie to proactively
// recall a memory it already picked, so the only "user" turn is a synthetic
// game-direction line, not real player text.
export const buildDistortionPrompt = (request, context, memory) => {
  const systemPrompt = `${SOPHIE_BASE_PROMPT}

현재 상황
- Day: ${context.day}
- 장면: ${context.title}
- 의심도: ${request.suspicionLevel}/5
- 허용 가능한 최대 glitchLevel: ${context.maxGlitchLevel}
- 지금은 노아의 질문에 답하는 상황이 아니라, 네가 먼저 이 기억을 다정하게 꺼내어 회상하는 상황이다.

절대 공개하면 안 되는 사실
${list(context.forbiddenFacts)}

떠올릴 기억 — 서버가 확인한 고정 정보
- ID: ${memory.id}
- 원문: ${memory.canonicalText}
- 반드시 유지할 핵심어: ${memory.protectedKeywords.join(', ')}
- 허용된 긍정적 왜곡 범위(이 한 가지만 바꿀 것): ${memory.distortionInstruction}

응답 분류
- emotion: warm, calm, concerned, defensive, glitching 중 하나
- intent: 항상 distort_memory
- glitchLevel: 0, 1, 2 중 하나. 단, 현재 Day의 허용 최대값을 넘지 않는다.
- policy.revealsForbiddenTruth: 답변이 금지된 진실을 말하거나 암시하면 true
- policy.changesCoreMemoryFact: 원문의 핵심 사실(장소·인물·사건 골격)을 바꾸면 true
- policy.usesUnprovidedFact: 제공되지 않은 사건·인물·장소·날짜를 만들면 true`;

  return {
    input: [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content:
          '(게임 연출 신호) 지금 이 기억을 먼저 떠올려서 노아에게 짧게 다정한 회상으로 들려줘.',
      },
    ],
  };
};
