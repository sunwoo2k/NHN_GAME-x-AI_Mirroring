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
  // Chat history is owned by the caller (App-level game state keyed by
  // day), not by this hook, so leaving and re-entering the chat screen for
  // the same day keeps the conversation instead of resetting it.
  messages: ChatMessage[];
  onMessagesChange: (updater: (previous: ChatMessage[]) => ChatMessage[]) => void;
}

export const useSophieChat = ({
  day,
  selectedMemoryId,
  clueIds,
  suspicionLevel,
  messages,
  onMessagesChange,
}: UseSophieChatOptions) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResponse, setLastResponse] =
    useState<SophieChatResponse | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const nextIdRef = useRef(
    Math.max(0, ...messages.map((message) => message.id)) + 1,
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

    onMessagesChange((previous) => [...previous, playerChatMessage]);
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
      onMessagesChange((previous) => [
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

      // Player-facing UI must never show this — it would break immersion by
      // reading as a developer/system message. Keep the real reason in the
      // browser console only; ChatScreen shows the fallback line as an
      // ordinary Sophie message instead.
      const devDiagnostic =
        caughtError instanceof DOMException && caughtError.name === 'AbortError'
          ? 'local timeout before the server responded'
          : caughtError instanceof Error
            ? caughtError.message
            : String(caughtError);
      console.error('[AI] local fallback used:', devDiagnostic);

      setError(devDiagnostic);
      setLastResponse(fallback);
      onMessagesChange((previous) => [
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
    input,
    setInput,
    isLoading,
    error,
    lastResponse,
    sendMessage,
  };
};
