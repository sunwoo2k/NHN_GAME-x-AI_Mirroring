import type { Clue } from '../game/types';

export const INITIAL_CLUES: Clue[] = [
  {
    id: 'c1',
    title: '우리의 첫 날',
    description: 'Day 1 - 05.12, 함께 찍은 폴라로이드 사진.',
    acquired: false,
  },
  {
    id: 'c2',
    title: '소피의 음성 기록',
    description:
      '05.12의 첫 만남에 대해 소피가 직접 남긴 기록. 그날의 어색함과 풀리지 않은 감정이 그대로 남아 있다.',
    acquired: false,
  },
  {
    id: 'c3',
    title: '부서진 액자',
    description: '액자 뒤에서 소피가 남긴 메모가 발견되었다.',
    acquired: false,
  },
  {
    id: 'c4',
    title: '의문의 처방전',
    description: '이름이 지워진 약봉투. 알 수 없는 성분들.',
    acquired: false,
  },
];
