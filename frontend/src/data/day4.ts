import type { DialogueLine } from '../game/types';

export const DAY4_SUBTITLE = '경고';

export const DAY4_DIALOGUE_OBJECTIVE = '소피와 대화하고 약을 찾아보기';

export const DAY4_EXPLORATION_OBJECTIVE = '서랍에서 약봉투를 찾아 확인하기';

export const DAY4_DIALOGUE_LINES: DialogueLine[] = [
  { speaker: '노아', text: '액자 뒤에 있던 메모, 봤어.' },
  { speaker: '소피', text: '메모? 무슨 메모를 말하는 거야.' },
  {
    speaker: '노아',
    text: '네 글씨체였어. “노아가 기억하는 나는 점점 내가 아닌 사람이 되어 간다”라고.',
  },
  {
    speaker: '소피',
    text: '그런 걸 쓴 적 없어. 액자가 깨지면서 다른 게 끼어 들어간 거 아닐까.',
  },
  {
    speaker: '소피',
    text: '노아, 요즘 약은 제때 챙겨 먹고 있어? 혼란스러운 게 그것 때문일 수도 있어.',
  },
  { speaker: '노아', text: '…약?' },
  { speaker: '소피', text: '침대 옆 서랍에 있을 거야. 확인해봐.' },
  {
    speaker: '소피',
    text: '나는 네가 힘든 걸 원하지 않아. 그냥… 원래대로 돌아왔으면 좋겠어.',
  },
];

// 0-based index into DAY4_DIALOGUE_LINES: 소피가 메모를 부인하는 순간.
export const DAY4_DIALOGUE_GLITCH_LINE_INDEX = 3;

export const DAY4_GLITCH_TEXT = 'MEMORY REWRITE IN PROGRESS';

export const DAY4_WINDOW_INSPECT_TEXT =
  '밖은 여전히 조용하다. 며칠째 같은 풍경이 이어지는 것 같다.';

export const DAY4_CALENDAR_INSPECT_TEXT =
  '날짜가 같은 자리에 계속 멈춰 있는 듯한 느낌이 든다.';

export const DAY4_PRESCRIPTION_TITLE = '의문의 처방전 확인';

export const DAY4_PRESCRIPTION_FRONT_TEXT =
  '이름이 지워진 약봉투. 손에 쥐자 낯익은 감촉이 느껴진다.';

export const DAY4_PRESCRIPTION_LABEL_LINES = [
  '환자: 노아',
  '하늘정신건강의학과 · 기억 안정 보조제',
  'AI 동반자 프로그램 연계 처방',
];

export const DAY4_PRESCRIPTION_REVEAL_TEXT =
  '빛에 비춰보니 지워졌던 글자가 희미하게 드러난다.';

export const DAY4_PRESCRIPTION_CONFIRMED_BANNER = '✓ Day 4 필수 실마리 1/1 확인';

export const DAY4_MEMORY_COMPARISON_EVIDENCE_LABEL =
  'DIARY FRAGMENT / 05.10';

export const DAY4_MEMORY_COMPARISON_EVIDENCE_TEXT =
  '노아가 기억하는 나는 점점 내가 아닌 사람이 되어 간다.';
