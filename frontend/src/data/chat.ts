import type { ChatMessage } from '../game/types';

export const MOCK_MESSAGES: ChatMessage[] = [
  { id: 1, sender: 'sophie', text: "안녕하세요, 괜찮은 아침이었어?", time: '09:12' },
  { id: 2, sender: 'player', text: "응, 그냥 평범해.", time: '09:13' },
  { id: 3, sender: 'sophie', text: "오늘은 통증이 좀 어때? 혹시 불편한 점 있으면 언제든 말해줘.", time: '09:13' },
  { id: 4, sender: 'player', text: "조금 뻐근해. 괜찮아.", time: '09:14' },
  { id: 5, sender: 'sophie', text: "알았어. 무리하지 마. 당신이 좋아하는 음악도 준비해뒀어. 오늘은 이 곡 어때? \"Night Drive\".", time: '09:15' },
  { id: 6, sender: 'player', text: "...고마워, 소피.", time: '09:15' },
  { id: 7, sender: 'sophie', text: "나는 항상 당신 편이야. 당신이 기억하지 못해도, 나는 기억하니까.", time: '09:15' }
];
