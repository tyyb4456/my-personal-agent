import { useCallback, useEffect, useRef, useState } from 'react';

import {
  createThread,
  isAbort,
  sendMessage,
  type ChatMessage,
  type ToolActivity,
} from '@/lib/langgraph';

let messageCounter = 0;

function nextId(prefix: string): string {
  messageCounter += 1;
  return `${prefix}-${Date.now()}-${messageCounter}`;
}

export type UseChatResult = {
  messages: ChatMessage[];
  toolCalls: ToolActivity[];
  isLoading: boolean;
  error: string | null;
  send: (text: string) => Promise<void>;
  stop: () => void;
  reset: () => void;
};

export function useChat(): UseChatResult {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [toolCalls, setToolCalls] = useState<ToolActivity[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const threadIdRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const loadingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    loadingRef.current = false;
    setIsLoading(false);
    setToolCalls([]);
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    threadIdRef.current = null;
    loadingRef.current = false;
    setMessages([]);
    setToolCalls([]);
    setIsLoading(false);
    setError(null);
  }, []);

  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text || loadingRef.current) return;

    loadingRef.current = true;
    setIsLoading(true);
    setError(null);
    setToolCalls([]);

    const userMessage: ChatMessage = { id: nextId('user'), role: 'user', text };
    const assistantId = nextId('assistant');
    setMessages((previous) => [
      ...previous,
      userMessage,
      { id: assistantId, role: 'assistant', text: '' },
    ]);

    const controller = new AbortController();
    abortRef.current = controller;

    const append = (delta: string) => {
      setMessages((previous) =>
        previous.map((message) =>
          message.id === assistantId ? { ...message, text: message.text + delta } : message
        )
      );
    };

    const onTool = (names: string[]) => {
      if (controller.signal.aborted) return;
      setToolCalls(names.map((name) => ({ name, status: 'running' })));
    };

    try {
      let threadId = threadIdRef.current;
      if (!threadId) {
        threadId = await createThread(controller.signal);
        threadIdRef.current = threadId;
      }

      await sendMessage(
        threadId,
        text,
        {
          onToken: (delta) => {
            if (!controller.signal.aborted) append(delta);
          },
          onTool,
        },
        controller.signal
      );
    } catch (caught) {
      if (!isAbort(caught)) {
        setError(caught instanceof Error ? caught.message : String(caught));
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      loadingRef.current = false;
      if (mountedRef.current) {
        setIsLoading(false);
        setToolCalls([]);
        setMessages((previous) =>
          previous.filter(
            (message) => !(message.id === assistantId && message.text.trim().length === 0)
          )
        );
      }
    }
  }, []);

  return { messages, toolCalls, isLoading, error, send, stop, reset };
}
