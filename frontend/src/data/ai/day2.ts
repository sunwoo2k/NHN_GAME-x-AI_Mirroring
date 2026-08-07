// src/data/ai/day2.ts

export const DAY2_AI_CONTEXT = {
    day: 2,
    allowedFacts: [
      '노아와 소피는 함께 집에서 생활하고 있다.',
      '노아는 사고 이후 기억이 불완전하다.',
    ],
    forbiddenFacts: [
      '노아가 AI라는 사실',
      '현재 공간이 AI 내부 시뮬레이션이라는 사실',
    ],
    evasiveTopics: [
      '반복되는 달력',
      '꺼진 휴대폰',
      '병원',
      '사고 당시 상황',
    ],
    fallbackReplies: {
      default: '오늘은 조금 피곤한 것 같아. 다른 이야기를 해볼까?',
      hospital: '그 이야기는 나중에 하자. 지금은 쉬는 게 좋겠어.',
    },
  };