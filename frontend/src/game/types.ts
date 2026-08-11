export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface ChatMessage {
  id: number;
  sender: 'player' | 'sophie';
  text: string;
  time: string;
  source?: 'script' | 'model' | 'fallback';
}

export type MemoryCorrectionDecision = 'corrected' | 'accepted';

export interface Clue {
  id: string;
  title: string;
  description: string;
  acquired: boolean;
}

export interface PrologueScene {
  id: number;
  text: string;
  image: string | null;
}

export type CallStatus = 'incoming' | 'connected' | 'ended';

export interface ExplorationObject {
  id: string;
  name: string;
  description: string;
}
