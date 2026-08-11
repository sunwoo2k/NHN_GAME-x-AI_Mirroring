export type GameDay = 1 | 2 | 3 | 4 | 5;

export type SophieEmotion =
  | 'warm'
  | 'calm'
  | 'concerned'
  | 'defensive'
  | 'glitching';

export type SophieIntent =
  | 'reassure'
  | 'answer'
  | 'evade'
  | 'deflect'
  | 'distort_memory';

export type SophieResponseSource = 'model' | 'fallback';

export interface AiConversationMessage {
  role: 'player' | 'sophie';
  text: string;
}

export interface SophieChatRequest {
  interaction: 'chat';
  day: GameDay;
  playerMessage: string;
  selectedMemoryId: string | null;
  clueIds: string[];
  suspicionLevel: number;
  recentMessages: AiConversationMessage[];
}

export interface SophieChatResponse {
  reply: string;
  emotion: SophieEmotion;
  intent: SophieIntent;
  glitchLevel: 0 | 1 | 2;
  source: SophieResponseSource;
}

export interface MemoryDistortionRequest {
  interaction: 'memory-distortion';
  day: 3 | 4;
  memoryId: string;
  distortionTargetId: string;
  suspicionLevel: number;
}

export interface MemoryDistortionResponse extends SophieChatResponse {
  memoryId: string;
  distortionTargetId: string;
}
