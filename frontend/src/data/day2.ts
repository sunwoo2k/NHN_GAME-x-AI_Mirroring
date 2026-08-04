import type { DialogueLine } from '../game/types';

export const DAY2_DIALOGUE_SUBTITLE = '잔상';
export const DAY2_DIALOGUE_OBJECTIVE = '소피와 대화한 뒤 거실을 살펴보기';

const DEFAULT_MEMORY_FRAGMENT = '우리의 첫 만남에 관한 흐릿한 장면';

const summarizeMemory = (memoryText: string) => {
  const normalized = memoryText.replace(/\s+/g, ' ').trim();

  if (!normalized) return DEFAULT_MEMORY_FRAGMENT;
  if (normalized.length <= 42) return normalized;

  return `${normalized.slice(0, 42).trim()}…`;
};

export const createDay2Dialogue = (
  firstMemoryText: string,
): DialogueLine[] => {
  const memoryFragment = summarizeMemory(firstMemoryText);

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