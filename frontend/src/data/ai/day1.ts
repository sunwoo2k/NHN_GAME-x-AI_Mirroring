import type { ChatMessage } from '../../game/types';

export const createDay1ChatInitialMessages = (
  selectedMemoryLabel: string,
): ChatMessage[] => [
  {
    id: 1,
    sender: 'sophie',
    text: selectedMemoryLabel
      ? `“${selectedMemoryLabel}”이라고 기억하는구나. 그날 이야기를 조금 더 해볼래?`
      : '우리의 첫 기억에 대해 조금 더 이야기해볼래?',
    time: '09:12',
    source: 'script',
  },
];
