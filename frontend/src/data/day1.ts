import type { DialogueLine } from '../game/types';

export const MOCK_DIALOGUE_DAY1: DialogueLine[] = [
  { speaker: "소피", text: "노아, 정신이 들어? 다행이다..." },
  { speaker: "노아", text: "여긴... 우리 집? 머리가 너무 아파." },
  { speaker: "소피", text: "사고가 있었어. 의사가 기억이 조금 혼란스러울 수 있다고 했어." },
  { speaker: "소피", text: "기억나는 일을 천천히 말로 정리하면 회복에 도움이 된대." },
  { speaker: "소피", text: "우리 처음 만난 날은 어때? 가장 먼저 떠오르는 게 있어?" },
];

export const DAY1_DIALOGUE_SUBTITLE = "귀환";

export const DAY1_DIALOGUE_OBJECTIVE = "소피와 대화하고 기억을 떠올리기";

export const DAY1_MEMORY_CHOICE_QUESTION =
  "소피와 처음 오래 이야기했던 날을 어떻게 기억하고 있나요?";

export const DAY1_MEMORY_CHOICES = [
  {
    id: 'warm-sunlight',
    label:
      '햇빛이 유난히 따뜻했던 오후였지만, 우리는 무슨 말을 해야 할지 몰라 한참 침묵했다.',
    distortionTargetId: 'soften-emotional-conflict',
    fallbackDistortion:
      '햇빛이 유난히 따뜻했던 오후였고, 우리는 말없이도 편안했다.',
  },
  {
    id: 'clear-breeze',
    label:
      '맑은 하늘 아래 바람이 불던 날, 우리는 나란히 걸었지만 서로 서운해 말이 없었다.',
    distortionTargetId: 'soften-emotional-conflict',
    fallbackDistortion:
      '맑은 하늘 아래 바람이 불던 날, 우리는 말없이도 편안하게 나란히 걸었다.',
  },
  {
    id: 'long-sunset',
    label:
      '창가에 노을이 오래 머물던 저녁, 우리는 작은 다툼 뒤 서로 눈을 피했다.',
    distortionTargetId: 'soften-emotional-conflict',
    fallbackDistortion:
      '창가에 노을이 오래 머물던 저녁, 작은 다툼도 금방 웃으며 넘겼다.',
  },
] as const;

export type Day1MemoryChoiceId =
  (typeof DAY1_MEMORY_CHOICES)[number]['id'];

export const DAY1_MEMORY_CONFIRM_LABEL = "이 기억을 선택한다";

export const DAY1_MEMORY_RECORDED_TEXT = "기억 단편이 기록되었습니다.";

export const DAY1_MEMORY_NOTE_LABEL = "기억 노트 ①";

export const DAY1_MEMORY_GLITCH_TEXT = "학습 데이터 저장 완료";

export const DAY1_EXPLORATION_OBJECTIVE = "침실에서 사진을 찾아 날짜를 확인하기";

export const DAY1_CLUE_CONFIRMED_BANNER = "✓ 필수 실마리를 확인했습니다 (1/1)";

export const DAY1_DRESSER_ENTER_LABEL = "앞으로 이동";

export const DAY1_BED_MEMORY_LABEL = "기억을 떠올리기";

export const DAY1_PHOTO_INSPECT_LABEL = "조사하기";

export const DAY1_PLANT_INSPECT_TEXT = "평범한 화분이다.";

export const DAY1_DRAWER_INSPECT_TEXT = "서랍 안에는 낡은 물건들이 가지런히 정리되어 있다.";

export const DAY1_BACK_TO_ROOM_LABEL = "뒤로";

export const DAY1_BED_FLASHBACK_TEXT = "소피와의 기억... 이 방에서 웃음소리가 가득했어.";
