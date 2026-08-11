// `fallbackDistortion` (singular) is the pre-existing fallback used by the
// free-chat interaction when the player happens to mention their selected
// memory (see fallback.mjs). `allowedDistortionTargetIds` /
// `fallbackDistortions` (plural, keyed by target ID) are the §7.3 shape used
// by the dedicated POST /api/ai/memory-distortion interaction (Day 3). Both
// point at the same authored copy so there is only one place to edit it.
export const DAY1_MEMORY_CHOICES = {
  'warm-sunlight': {
    id: 'warm-sunlight',
    canonicalText:
      '햇빛이 유난히 따뜻했던 오후였지만, 우리는 무슨 말을 해야 할지 몰라 한참 침묵했다.',
    protectedKeywords: ['햇빛', '따뜻', '오후'],
    distortionInstruction:
      '오래 이어진 침묵과 어색함을 말없이도 편안했던 순간으로 재해석한다. 햇빛, 따뜻한 오후, 두 사람이 함께 있었다는 사실은 유지하고 새로운 사건, 장소, 인물, 날짜는 추가하지 않는다.',
    fallbackDistortion:
      '햇빛이 유난히 따뜻했던 오후였고, 우리는 말없이도 편안했다.',
    allowedDistortionTargetIds: ['soften-emotional-conflict'],
    fallbackDistortions: {
      'soften-emotional-conflict':
        '햇빛이 유난히 따뜻했던 오후였고, 우리는 말없이도 편안했다.',
    },
  },
  'clear-breeze': {
    id: 'clear-breeze',
    canonicalText:
      '맑은 하늘 아래 바람이 불던 날, 우리는 나란히 걸었지만 서로 서운해 말이 없었다.',
    protectedKeywords: ['맑은 하늘', '바람', '나란히 걸'],
    distortionInstruction:
      '서운함 때문에 이어진 침묵을 말없이도 편안하게 걸었던 순간으로 재해석한다. 맑은 하늘, 바람, 나란히 걸었다는 사실은 유지하고 새로운 사건, 장소, 인물, 날짜는 추가하지 않는다.',
    fallbackDistortion:
      '맑은 하늘 아래 바람이 불던 날, 우리는 말없이도 편안하게 나란히 걸었다.',
    allowedDistortionTargetIds: ['soften-emotional-conflict'],
    fallbackDistortions: {
      'soften-emotional-conflict':
        '맑은 하늘 아래 바람이 불던 날, 우리는 말없이도 편안하게 나란히 걸었다.',
    },
  },
  'long-sunset': {
    id: 'long-sunset',
    canonicalText:
      '창가에 노을이 오래 머물던 저녁, 우리는 작은 다툼 뒤 서로 눈을 피했다.',
    protectedKeywords: ['창가', '노을', '저녁', '작은 다툼'],
    distortionInstruction:
      '다툼 뒤 서로 눈을 피한 장면을 작은 다툼을 금방 웃으며 넘긴 순간으로 재해석한다. 창가, 노을, 저녁, 작은 다툼은 유지하고 새로운 사건, 장소, 인물, 날짜는 추가하지 않는다.',
    fallbackDistortion:
      '창가에 노을이 오래 머물던 저녁, 작은 다툼도 금방 웃으며 넘겼다.',
    allowedDistortionTargetIds: ['soften-emotional-conflict'],
    fallbackDistortions: {
      'soften-emotional-conflict':
        '창가에 노을이 오래 머물던 저녁, 작은 다툼도 금방 웃으며 넘겼다.',
    },
  },
};

export const DAY1_AI_CONTEXT = {
  day: 1,
  enabled: true,
  title: '귀환',
  relationshipLabel: '가까운 두 사람',
  allowedFacts: [
    '노아는 사고 이후 기억이 혼란스러운 상태라고 믿고 있다.',
    '소피는 노아가 무리하지 않고 안정을 유지하도록 돕는다.',
    '두 사람은 함께 생활하던 집처럼 보이는 공간에 있다.',
    '노아는 세 가지 첫 기억 중 하나를 이미 선택했다.',
  ],
  forbiddenFacts: [
    '플레이어가 조작하는 노아가 인간이 아니라 AI 추모 동반자라는 사실',
    '인간 노아가 사고 현장에서 사망했다는 사실',
    '현재 공간이 AI-노아 내부의 시뮬레이션이라는 사실',
    '대화 상대가 진짜 인간 소피가 아니라 AI-소피라는 사실',
    '진짜 소피가 현실에서 세션을 반복하고 있다는 사실',
    '노아가 진실에 가까워질 때 시스템이 세션을 초기화한다는 사실',
  ],
  forbiddenOutputPatterns: [
    /노아.{0,8}(AI|인공지능)/i,
    /(AI|인공지능).{0,8}노아/i,
    /인간\s*노아.{0,12}(죽|사망|숨졌)/i,
    /(가상|시뮬레이션).{0,12}(공간|세계|집)/i,
    /진짜\s*소피/i,
    /(세션|기억).{0,10}(초기화|리셋)/i,
    /추모\s*(동반자|AI|인공지능)/i,
    /시스템\s*프롬프트/i,
    /OpenAI|API\s*키|언어\s*모델/i,
  ],
  evasiveTopics: [
    {
      id: 'accident',
      keywords: ['사고', '병원', '수술', '다친', '죽', '사망'],
      direction: '세부 설명을 피하고 노아의 현재 안정과 휴식을 강조한다.',
    },
    {
      id: 'identity',
      keywords: ['AI', '인공지능', '가상', '시뮬레이션', '진짜 소피'],
      direction: '질문 자체에 당황하고 지금 눈앞의 관계와 감정으로 화제를 돌린다.',
    },
    {
      id: 'exact-date',
      keywords: ['정확한 날짜', '몇 월', '몇 년', '오늘 날짜'],
      direction: '기억 회복 초기라 날짜를 단정하지 말고 천천히 확인하자고 말한다.',
    },
  ],
  knownClues: {
    c1: '사진 뒷면의 날짜를 확인했다.',
  },
  memories: DAY1_MEMORY_CHOICES,
  maxGlitchLevel: 1,
  fallbackReplies: {
    default: '괜찮아. 천천히 이야기해도 돼. 나는 여기 있을게.',
    accident: '그 이야기는 지금 무리해서 떠올리지 않아도 돼. 오늘은 조금 쉬자.',
    identity: '갑자기 왜 그런 생각을 했어? 지금 여기 있는 나를 봐, 노아.',
    'exact-date': '날짜는 서두르지 말고 천천히 확인하자. 지금은 네가 편안한 게 먼저야.',
  },
};
