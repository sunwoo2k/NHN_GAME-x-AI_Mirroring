import type { DialogueLine } from '../game/types';

export const DAY2_DIALOGUE_SUBTITLE = '잔상';
export const DAY2_DIALOGUE_OBJECTIVE = '소피와 대화한 뒤 거실을 살펴보기';

export const DAY2_MEMORY_CHOICE_QUESTION =
  '소피와의 갈등에서 가장 선명하게 남은 장면은 무엇인가요?';

export const DAY2_MEMORY_CHOICES = [
  {
    id: 'rent-notice-silence',
    label:
      '집세 고지서를 두고 의견이 부딪혔고, 그날 밤은 서로 말을 걸지 않았다.',
    distortionTargetId: 'soften-emotional-conflict',
    fallbackDistortion:
      '집세 고지서를 두고 의견을 나눈 뒤, 우리는 그날 밤 각자 생각을 정리할 시간을 가졌다.',
  },
  {
    id: 'bear-gift-silence',
    label: '곰인형을 건넨 뒤에도 소피는 한동안 말이 없었다.',
    distortionTargetId: 'soften-emotional-conflict',
    fallbackDistortion:
      '곰인형을 건넸을 때, 소피는 말이 없이도 웃으며 받아들였다.',
  },
  {
    id: 'unfinished-conversation',
    label:
      '서로 바쁘다는 말만 남긴 채 대화를 끝냈고, 나는 혼자 남겨진 기분이었다.',
    distortionTargetId: 'soften-emotional-conflict',
    fallbackDistortion:
      '서로 바쁘다는 말을 나눴고, 우리는 각자의 상황을 이해하며 대화를 끝냈다.',
  },
] as const;

export type Day2MemoryChoiceId =
  (typeof DAY2_MEMORY_CHOICES)[number]['id'];

export const DAY2_MEMORY_CONFIRM_LABEL = '이 기억을 기록한다';
export const DAY2_MEMORY_RECORDED_TEXT = '두 번째 기억 단편이 기록되었습니다.';

const DEFAULT_MEMORY_FRAGMENT = '우리의 첫 만남에 관한 흐릿한 장면';

// firstMemoryText is always one of DAY1_MEMORY_CHOICES' authored memories (or
// empty before Day 1 is played), so the script can quote it without trying to
// reverse-match display text back into an ID.
const resolveMemoryFragment = (memoryText: string) => memoryText.trim() || DEFAULT_MEMORY_FRAGMENT;

export const createDay2Dialogue = (
  firstMemoryText: string,
): DialogueLine[] => {
  const memoryFragment = resolveMemoryFragment(firstMemoryText);

  return [
    {
      speaker: '소피',
      text: '잘 잤어? 어제보다 얼굴이 조금 편해 보여.',
    },
    {
      speaker: '노아',
      text: '어제 적어 둔 기억이 계속 머릿속에 남아 있어.',
    },
    {
      speaker: '소피',
      text: `“${memoryFragment}”라고 했지. 네가 들려준 기억은 전부 간직하고 있어.`,
    },
    {
      speaker: '노아',
      text: '내가 그렇게 말했었나? 네가 내 기억을 그대로 읽는 것 같아서 이상해.',
    },
    {
      speaker: '소피',
      text: '기억을 정리하는 과정일 뿐이야. 아직 혼란스러울 수 있어.',
    },
    {
      speaker: '노아',
      text: '그런데 이 집도, 네 말도… 아주 조금씩 어긋나 있는 느낌이 들어.',
    },
    {
      speaker: '소피',
      text: '거실에 남아 있는 물건들을 살펴봐. 직접 확인하면 더 분명해질 거야.',
    },
  ];
};

// 개발 도구나 단독 미리보기에서 사용할 기본 데이터입니다.
export const MOCK_DIALOGUE_DAY2: DialogueLine[] = createDay2Dialogue('');
