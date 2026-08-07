import { useEffect, useRef, useState } from 'react';
import { requestSophieReply } from '../ai/client';
import { createLocalFallbackReply } from '../ai/fallback';
import type {
  GameDay,
  SophieChatResponse,
} from '../ai/types';
import type { ChatMessage } from '../game/types';

// The server owns the OpenAI timeout and returns a safe fallback first.
// Keep the browser deadline slightly longer so it does not cancel that response.
const REQUEST_TIMEOUT_MS = 10_000;
const RECENT_MESSAGE_LIMIT = 8;

const currentTime = () =>
  new Intl.DateTimeFormat('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());

interface UseSophieChatOptions {
  day: GameDay;
  selectedMemoryId: string | null;
  clueIds: string[];
  suspicionLevel: number;
  initialMessages: ChatMessage[];
}

export const useSophieChat = ({
  day,
  selectedMemoryId,
  clueIds,
  suspicionLevel,
  initialMessages,
}: UseSophieChatOptions) => {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResponse, setLastResponse] =
    useState<SophieChatResponse | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const nextIdRef = useRef(
    Math.max(0, ...initialMessages.map((message) => message.id)) + 1,
  );

  useEffect(
    () => () => {
      abortControllerRef.current?.abort();
    },
    [],
  );

  const nextId = () => {
    const id = nextIdRef.current;
    nextIdRef.current += 1;
    return id;
  };

  const sendMessage = async () => {
    const playerMessage = input.trim();
    if (!playerMessage || isLoading) return;

    const historyBeforeSend = messages;
    const playerChatMessage: ChatMessage = {
      id: nextId(),
      sender: 'player',
      text: playerMessage,
      time: currentTime(),
    };

    setMessages((previous) => [...previous, playerChatMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS,
    );

    try {
      const response = await requestSophieReply(
        {
          interaction: 'chat',
          day,
          playerMessage,
          selectedMemoryId,
          clueIds,
          suspicionLevel,
          recentMessages: historyBeforeSend
            .slice(-RECENT_MESSAGE_LIMIT)
            .map((message) => ({
              role: message.sender,
              text: message.text,
            })),
        },
        controller.signal,
      );

      setLastResponse(response);
      setMessages((previous) => [
        ...previous,
        {
          id: nextId(),
          sender: 'sophie',
          text: response.reply,
          time: currentTime(),
          source: response.source,
        },
      ]);
    } catch (caughtError) {
      const fallback = createLocalFallbackReply();
      const message =
        caughtError instanceof DOMException && caughtError.name === 'AbortError'
          ? '응답 시간이 초과되어 고정 대사로 전환했습니다.'
          : 'AI 연결에 실패해 고정 대사로 전환했습니다.';

      setError(message);
      setLastResponse(fallback);
      setMessages((previous) => [
        ...previous,
        {
          id: nextId(),
          sender: 'sophie',
          text: fallback.reply,
          time: currentTime(),
          source: 'fallback',
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  return {
    messages,
    input,
    setInput,
    isLoading,
    error,
    lastResponse,
    sendMessage,
  };
};
