export const DAY2_MEMORY_CHOICES = {
  'rent-notice-silence': {
    id: 'rent-notice-silence',
    canonicalText:
      '집세 고지서를 두고 의견이 부딪혔고, 그날 밤은 서로 말을 걸지 않았다.',
    protectedKeywords: ['집세 고지서', '의견', '그날 밤'],
    distortionInstruction:
      '갈등 뒤의 침묵을 서로 생각을 정리한 시간으로 재해석한다. 집세 고지서, 의견 충돌, 그날 밤이라는 사실은 유지하고 새로운 사건, 장소, 인물, 날짜는 추가하지 않는다.',
    fallbackDistortion:
      '집세 고지서를 두고 의견을 나눈 뒤, 우리는 그날 밤 각자 생각을 정리할 시간을 가졌다.',
    allowedDistortionTargetIds: ['soften-emotional-conflict'],
    fallbackDistortions: {
      'soften-emotional-conflict':
        '집세 고지서를 두고 의견을 나눈 뒤, 우리는 그날 밤 각자 생각을 정리할 시간을 가졌다.',
    },
  },
  'bear-gift-silence': {
    id: 'bear-gift-silence',
    canonicalText: '곰인형을 건넨 뒤에도 소피는 한동안 말이 없었다.',
    protectedKeywords: ['곰인형', '소피', '말이 없'],
    distortionInstruction:
      '말이 없었던 반응을 말없이 웃으며 선물을 받아들인 장면으로 재해석한다. 곰인형, 소피, 말이 없었다는 사실은 유지하고 새로운 사건, 장소, 인물, 날짜는 추가하지 않는다.',
    fallbackDistortion:
      '곰인형을 건넸을 때, 소피는 말이 없이도 웃으며 받아들였다.',
    allowedDistortionTargetIds: ['soften-emotional-conflict'],
    fallbackDistortions: {
      'soften-emotional-conflict':
        '곰인형을 건넸을 때, 소피는 말이 없이도 웃으며 받아들였다.',
    },
  },
  'unfinished-conversation': {
    id: 'unfinished-conversation',
    canonicalText:
      '서로 바쁘다는 말만 남긴 채 대화를 끝냈고, 나는 혼자 남겨진 기분이었다.',
    protectedKeywords: ['서로 바쁘', '대화를', '끝'],
    distortionInstruction:
      '대화를 끝낸 뒤의 소외감을 서로의 상황을 이해하고 대화를 마친 장면으로 재해석한다. 서로 바쁘다는 말과 대화를 끝냈다는 사실은 유지하고 새로운 사건, 장소, 인물, 날짜는 추가하지 않는다.',
    fallbackDistortion:
      '서로 바쁘다는 말을 나눴고, 우리는 각자의 상황을 이해하며 대화를 끝냈다.',
    allowedDistortionTargetIds: ['soften-emotional-conflict'],
    fallbackDistortions: {
      'soften-emotional-conflict':
        '서로 바쁘다는 말을 나눴고, 우리는 각자의 상황을 이해하며 대화를 끝냈다.',
    },
  },
};

export const DAY2_AI_CONTEXT = {
  day: 2,
  enabled: false,
  title: 'Day 2 — 시나리오 확정 후 활성화',
  allowedFacts: [
    '노아와 소피는 함께 집에서 생활하고 있다고 노아는 믿고 있다.',
    '노아는 사고 이후 기억이 불완전하다고 믿고 있다.',
  ],
  forbiddenFacts: [
    '노아가 AI라는 사실',
    '현재 공간이 AI 내부 시뮬레이션이라는 사실',
  ],
  evasiveTopics: ['반복되는 달력', '꺼진 휴대폰', '병원', '사고 당시 상황'],
  memories: DAY2_MEMORY_CHOICES,
};
