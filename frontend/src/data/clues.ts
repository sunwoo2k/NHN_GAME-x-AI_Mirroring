import type { Clue } from '../game/types';

export const INITIAL_CLUES: Clue[] = [
  { id: 'c1', title: '우리의 첫 날', description: 'Day 1 - 05.12, 함께 찍은 폴라로이드 사진.', acquired: false },
  { id: 'c2', title: '낡은 일기장', description: '서랍 속 깊은 곳에 숨겨져 있던 일기장.', acquired: false },
  { id: 'c3', title: '부서진 액자', description: '누군가 고의로 망가뜨린 듯한 흔적이 있다.', acquired: false },
  { id: 'c4', title: '의문의 처방전', description: '이름이 지워진 약봉투. 알 수 없는 성분들.', acquired: false }
];
