import type { DialogueLine } from '../game/types';

export const DAY3_SUBTITLE = '균열';

export const DAY3_DIALOGUE_OBJECTIVE = '소피와 기억의 차이에 관해 이야기하기';

export const DAY3_EXPLORATION_OBJECTIVE = '침실에서 부서진 액자의 흔적을 확인하기';

export const DAY3_DIALOGUE_LINES: DialogueLine[] = [
  { speaker: '노아', text: '어제 음성 기록을 들었어.' },
  { speaker: '소피', text: '음성 기록?' },
  { speaker: '노아', text: '우리가 처음 오래 이야기한 날, 비가 많이 왔다고 했잖아.' },
  { speaker: '소피', text: '그날은 햇빛이 좋았어. 네가 그렇게 기억하고 있잖아.' },
  { speaker: '노아', text: '그건 내가 말한 기억이고, 기록에는 비가 왔다고 되어 있었어.' },
  { speaker: '소피', text: '기록은 손상될 수 있어.' },
  { speaker: '소피', text: '노아의 기억은 손상될 수 없어.' },
  { speaker: '소피', text: '…미안해. 방금 뭐라고 했지?' },
  { speaker: '노아', text: '아무것도 아니야.' },
  { speaker: '소피', text: '침실에 깨진 액자가 있어. 위험하니까 치워줄래?' },
];

// 0-based index into DAY3_DIALOGUE_LINES: "노아의 기억은 손상될 수 없어."
export const DAY3_DIALOGUE_GLITCH_LINE_INDEX = 6;

export const DAY3_GLITCH_TEXT = 'MEMORY INPUT IS THE PRIMARY SOURCE';

export const DAY3_FRAME_TITLE = '부서진 액자 확인';

export const DAY3_FRAME_NOTE_TEXT =
  '노아가 기억하는 나는\n점점 내가 아닌 사람이 되어 간다.';

export const DAY3_FRAME_NOTE_DATE = '05.10';

export const DAY3_FRAME_CONFIRMED_BANNER = '✓ Day 3 필수 실마리 1/1 완료';

export const DAY3_MIRROR_INSPECT_TEXT = '거울 속 얼굴이 낯설게 느껴진다.';

export const DAY3_MEDICINE_INSPECT_TEXT = '이 약을 언제부터 먹고 있었지?';

export const DAY3_FLASHBACK_TEXT =
  '기억이 이어지지 않는다. 소피의 목소리만 반복해서 남아 있다.';

export const DAY3_FLASHBACK_LINES: DialogueLine[] = [
  { speaker: '소피', text: '노아, 내 말 듣고 있어?' },
  { speaker: '노아', text: '당연하지.' },
  { speaker: '소피', text: '그럼 내가 방금 뭐라고 했는지 말해 봐.' },
  { speaker: '노아', text: '기억이… 안 나.' },
];

// 0-based index into DAY3_FLASHBACK_LINES: brief glitch right before the final line
export const DAY3_FLASHBACK_GLITCH_LINE_INDEX = 3;
