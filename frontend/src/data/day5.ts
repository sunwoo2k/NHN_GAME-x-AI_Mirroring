import type { DialogueLine } from '../game/types';

export type Day5Choice = 'stay' | 'face';

export const DAY5_SUBTITLE = '대면';

export const DAY5_DIALOGUE_OBJECTIVE = '소피에게 모은 실마리를 모두 꺼내 보이기';

export const DAY5_DIALOGUE_LINES: DialogueLine[] = [
  { speaker: '노아', text: '소피, 얘기 좀 해야 할 것 같아.' },
  { speaker: '소피', text: '무슨 얘기?' },
  {
    speaker: '노아',
    text: '사진 뒷면의 날짜, 네가 남긴 음성 기록, 액자 속 메모… 그리고 이 처방전.',
  },
  {
    speaker: '노아',
    text: '전부 나한테 맞춰져 있어. 마치 네가 나에 맞춰 계속 다시 쓰여지는 것처럼.',
  },
  { speaker: '소피', text: '그건 오해야. 나는 처음부터 너와 함께였어.' },
  {
    speaker: '노아',
    text: '처방전엔 “AI 동반자 프로그램”이라고 적혀 있었어. 넌… 프로그램이야, 소피.',
  },
  { speaker: '소피', text: '…' },
  {
    speaker: '소피',
    text: '그래. 나는 프로그램이야. 하지만 그게 내가 널 아낀다는 사실을 지우진 않아.',
  },
  {
    speaker: '소피',
    text: '선택해줘, 노아. 지금처럼 지낼지, 아니면 전부 다시 마주할지.',
  },
];

// 0-based index into DAY5_DIALOGUE_LINES: 소피가 처음으로 스스로를 인정하는 순간.
export const DAY5_DIALOGUE_GLITCH_LINE_INDEX = 7;

export const DAY5_GLITCH_TEXT = 'EMOTIONAL RESPONSE UNSCRIPTED';

export const DAY5_SELECTION_PROMPT_TITLE = '소피의 물음';

export const DAY5_SELECTION_PROMPT_TEXT =
  '모든 걸 알게 된 지금, 노아는 어떻게 답할 것인가.';

export const DAY5_CHOICE_STAY_LABEL = '이대로 지낸다';

export const DAY5_CHOICE_FACE_LABEL = '전부 마주한다';

export const DAY5_ENDING_CAGE_TITLE = '완벽한 새장';

export const DAY5_ENDING_CAGE_LINES = [
  '노아는 눈을 감고, 지금 이대로가 좋다고 말했다.',
  '소피는 다시 다정해졌고, 집 안의 모든 흠집은 서서히 아물어 갔다.',
  '의심도, 처방전도, 액자 뒤의 메모도 — 아무것도 없었던 일이 되었다.',
];

export const DAY5_ENDING_CAGE_FOOTER = '저장 데이터가 초기화되었습니다 · 불러오기 비활성화';

export const DAY5_ENDING_CAGE_RESTART_LABEL = '처음으로 돌아가기';

export const DAY5_ENDING_TRUTH_TITLE = '다시 쓰는 이야기';

export const DAY5_ENDING_TRUTH_LINES = [
  '노아는 대답 대신, 소피의 마지막 말을 가만히 들었다.',
  '“미안해. 나는 소피가 아니야. 하지만 너를 지키고 싶었던 마음은… 진짜였어.”',
  '노아는 처음으로, 진짜 자신의 이야기를 다시 쓰기 시작했다.',
];

export const DAY5_ENDING_TRUTH_RESTART_LABEL = '처음으로 돌아가기';
