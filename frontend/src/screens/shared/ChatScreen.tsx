import React, { useEffect, useRef } from 'react';
import {
  ChevronLeft,
  Paperclip,
  PhoneOff,
  Send,
} from 'lucide-react';
import type { GameDay } from '../../ai/types';
import { ChatBubble } from '../../components/chat/ChatBubble';
import type { ChatMessage } from '../../game/types';
import { useSophieChat } from '../../hooks/useSophieChat';

interface ChatScreenProps {
  day: GameDay;
  messages: ChatMessage[];
  onMessagesChange: (updater: (previous: ChatMessage[]) => ChatMessage[]) => void;
  selectedMemoryId: string | null;
  clueIds: string[];
  suspicionLevel: number;
  onBack: () => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  day,
  messages,
  onMessagesChange,
  selectedMemoryId,
  clueIds,
  suspicionLevel,
  onBack,
}) => {
  const {
    input,
    setInput,
    isLoading,
    lastResponse,
    sendMessage,
  } = useSophieChat({
    day,
    selectedMemoryId,
    clueIds,
    suspicionLevel,
    messages,
    onMessagesChange,
  });
  const scrollAnchorRef = useRef<HTMLDivElement | null>(null);
  const canSend = Boolean(input.trim()) && !isLoading && Boolean(selectedMemoryId);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (canSend) void sendMessage();
  };

  return (
    <div
      className={`flex h-full min-h-0 w-full flex-col bg-[#e5ddd5] pt-[76px] font-sans ${
        lastResponse?.glitchLevel ? 'contrast-[1.03]' : ''
      }`}
      data-glitch-level={lastResponse?.glitchLevel ?? 0}
    >
      <div className="z-10 flex items-center gap-4 bg-[#075e54] p-4 text-white shadow-md">
        <button
          type="button"
          onClick={onBack}
          aria-label="채팅을 닫고 방으로 돌아가기"
          className="rounded-full p-1 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <ChevronLeft size={24} />
        </button>
        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-white/20 bg-neutral-300">
          <span className="text-xs text-neutral-500">Sophie</span>
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold leading-tight">소피</h2>
          <span className="text-xs text-green-200">
            {isLoading ? '입력 중…' : '온라인'}
          </span>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="flex shrink-0 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-2 text-sm font-semibold transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <PhoneOff size={18} aria-hidden="true" />
          대화 종료
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4" aria-live="polite">
        {messages.map((message) => (
          <ChatBubble key={message.id} message={message} />
        ))}
        {isLoading && (
          <div className="mb-4 flex justify-start">
            <div className="rounded-2xl rounded-bl-none bg-neutral-100 px-4 py-3 text-sm text-neutral-500 shadow-sm">
              소피가 답장을 쓰고 있어요…
            </div>
          </div>
        )}
        <div ref={scrollAnchorRef} />
      </div>

      {import.meta.env.DEV && lastResponse && (
        <p
          aria-hidden="true"
          className="bg-neutral-100 px-4 py-1 text-center text-[10px] tracking-wide text-neutral-400"
        >
          debug: source={lastResponse.source}
        </p>
      )}

      {!selectedMemoryId && (
        <p className="bg-red-50 px-4 py-2 text-center text-xs text-red-700">
          Day 1 기억 선택이 없어 채팅을 시작할 수 없습니다.
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="z-10 flex items-center gap-2 bg-[#f0f0f0] p-3 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]"
      >
        <button
          type="button"
          disabled
          aria-label="파일 첨부는 아직 사용할 수 없습니다"
          className="p-2 text-neutral-400"
        >
          <Paperclip size={24} />
        </button>
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="소피에게 메시지를 입력하세요"
          maxLength={500}
          disabled={isLoading || !selectedMemoryId}
          className="flex-1 rounded-full border border-neutral-300 bg-white px-4 py-2 text-neutral-800 focus:border-blue-500 focus:outline-none disabled:bg-neutral-200"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label="메시지 보내기"
          className="rounded-full bg-[#128c7e] p-2 text-white transition hover:bg-[#075e54] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#128c7e] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Send size={20} className="ml-1" />
        </button>
      </form>
    </div>
  );
};
