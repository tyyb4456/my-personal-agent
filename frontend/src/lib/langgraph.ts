/**
 * Minimal client for the LangGraph Agent Server started by `uv run mda dev`.
 *
 * We talk to the REST API directly instead of pulling in `@langchain/*` so the
 * Metro/web bundle stays small and avoids the `RunTree` circular-import TDZ
 * that the LangChain JS SDK hits when bundled by Metro.
 *
 * Relevant endpoints (Agent Server 0.19):
 *   POST /threads                              -> { thread_id }
 *   POST /threads/{id}/runs/stream             -> text/event-stream
 *   POST /threads/{id}/runs/wait               -> { messages: [...] }
 */

import { Platform } from 'react-native';

import { AGENT_API_KEY, AGENT_API_URL, ASSISTANT_ID } from './agent';

export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
};

type LangChainMessage = {
  type?: string;
  content?: unknown;
  tool_call_chunks?: unknown;
  tool_calls?: unknown;
};

type ToolActivity = {
  name: string;
  status?: string;
};

type StreamHandlers = {
  onToken: (delta: string) => void;
  onTool?: (names: string[]) => void;
};

const BASE_URL = AGENT_API_URL.replace(/\/+$/, '');

const supportsStreaming = Platform.OS === 'web' && typeof TextDecoder !== 'undefined';

function buildHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    ...extra,
  };
  if (AGENT_API_KEY) {
    headers.authorization = `Bearer ${AGENT_API_KEY}`;
  }
  return headers;
}

async function readError(response: Response): Promise<string> {
  try {
    const text = await response.text();
    if (!text) return `Agent server responded with ${response.status}.`;
    try {
      const parsed = JSON.parse(text) as { error?: string; detail?: string; message?: string };
      const message = parsed.error || parsed.detail || parsed.message;
      if (message) return message;
    } catch {
      return text.slice(0, 300);
    }
    return text.slice(0, 300);
  } catch {
    return `Agent server responded with ${response.status}.`;
  }
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { name?: string }).name === 'AbortError'
  );
}

export function isAbort(error: unknown): boolean {
  return isAbortError(error);
}

function contentToText(content: unknown): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    let text = '';
    for (const part of content) {
      if (typeof part === 'string') {
        text += part;
      } else if (part && typeof part === 'object') {
        const value = (part as { text?: unknown; content?: unknown });
        if (typeof value.text === 'string') text += value.text;
        else if (typeof value.content === 'string') text += value.content;
      }
    }
    return text;
  }
  return '';
}

function toolNamesFrom(message: LangChainMessage): string[] {
  const names: string[] = [];
  const chunks = message.tool_call_chunks;
  if (Array.isArray(chunks)) {
    for (const chunk of chunks) {
      if (chunk && typeof chunk === 'object') {
        const name = (chunk as { name?: unknown }).name;
        if (typeof name === 'string' && name) names.push(name);
      }
    }
  }
  if (names.length === 0 && Array.isArray(message.tool_calls)) {
    for (const call of message.tool_calls) {
      if (call && typeof call === 'object') {
        const name = (call as { name?: unknown }).name;
        if (typeof name === 'string' && name) names.push(name);
      }
    }
  }
  return names;
}

export async function createThread(signal?: AbortSignal): Promise<string> {
  const response = await fetch(`${BASE_URL}/threads`, {
    method: 'POST',
    headers: buildHeaders(),
    body: '{}',
    signal,
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  const data = (await response.json()) as { thread_id?: string };
  if (!data.thread_id) {
    throw new Error('The agent server did not return a thread id.');
  }
  return data.thread_id;
}

/** Accumulate the final assistant text with no streaming (native fallback). */
export async function waitForReply(
  threadId: string,
  text: string,
  signal?: AbortSignal
): Promise<string> {
  const response = await fetch(`${BASE_URL}/threads/${threadId}/runs/wait`, {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({
      assistant_id: ASSISTANT_ID,
      input: { messages: [{ type: 'human', content: text }] },
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  const data = (await response.json()) as { messages?: unknown };
  const messages = Array.isArray(data.messages) ? (data.messages as LangChainMessage[]) : [];

  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message?.type === 'ai') {
      return contentToText(message.content);
    }
  }
  return '';
}

type SseEvent = { event: string; data: string };

function parseEventBlock(block: string): SseEvent | null {
  let event = 'message';
  const dataLines: string[] = [];

  for (const line of block.split('\n')) {
    if (!line || line.startsWith(':')) continue;
    const colon = line.indexOf(':');
    const field = colon === -1 ? line : line.slice(0, colon);
    let value = colon === -1 ? '' : line.slice(colon + 1);
    if (value.startsWith(' ')) value = value.slice(1);
    if (field === 'event') event = value;
    else if (field === 'data') dataLines.push(value);
  }

  if (dataLines.length === 0) return null;
  return { event, data: dataLines.join('\n') };
}

async function* readSse(response: Response): AsyncGenerator<SseEvent> {
  if (!response.body) {
    throw new Error('Streaming is not supported in this environment.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, '\n');

      let separator = buffer.indexOf('\n\n');
      while (separator !== -1) {
        const block = buffer.slice(0, separator);
        buffer = buffer.slice(separator + 2);
        const event = parseEventBlock(block);
        if (event) yield event;
        separator = buffer.indexOf('\n\n');
      }
    }

    buffer = buffer.replace(/\r\n/g, '\n');
    const trailing = parseEventBlock(buffer);
    if (trailing) yield trailing;
  } finally {
    reader.releaseLock();
  }
}

function extractStreamError(data: string): string {
  try {
    const parsed = JSON.parse(data) as { error?: string; message?: string; detail?: string };
    return parsed.error || parsed.message || parsed.detail || 'The agent run failed.';
  } catch {
    return data || 'The agent run failed.';
  }
}

/** Stream a turn token-by-token. Returns the full assistant text. */
export async function streamReply(
  threadId: string,
  text: string,
  handlers: StreamHandlers,
  signal?: AbortSignal
): Promise<string> {
  const response = await fetch(`${BASE_URL}/threads/${threadId}/runs/stream`, {
    method: 'POST',
    headers: buildHeaders({ accept: 'text/event-stream' }),
    body: JSON.stringify({
      assistant_id: ASSISTANT_ID,
      input: { messages: [{ type: 'human', content: text }] },
      stream_mode: ['messages-tuple'],
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  let full = '';
  const activeTools = new Set<string>();

  const flushTools = () => {
    if (activeTools.size) {
      activeTools.clear();
      handlers.onTool?.([]);
    }
  };

  for await (const event of readSse(response)) {
    if (event.event === 'error') {
      throw new Error(extractStreamError(event.data));
    }
    if (event.event !== 'messages') continue;

    let payload: unknown;
    try {
      payload = JSON.parse(event.data);
    } catch {
      continue;
    }
    if (!Array.isArray(payload)) continue;

    const message = payload[0] as LangChainMessage | undefined;
    if (!message || typeof message.type !== 'string') continue;

    if (message.type.startsWith('Tool')) {
      flushTools();
      continue;
    }

    if (message.type === 'AIMessageChunk' || message.type === 'AIMessage') {
      const names = toolNamesFrom(message);
      let added = false;
      for (const name of names) {
        if (!activeTools.has(name)) {
          activeTools.add(name);
          added = true;
        }
      }
      if (added) handlers.onTool?.(Array.from(activeTools));

      const delta = contentToText(message.content);
      if (delta) {
        full += delta;
        handlers.onToken(delta);
      }
    }
  }

  flushTools();
  return full;
}

export function canStream(): boolean {
  return supportsStreaming;
}

export async function sendMessage(
  threadId: string,
  text: string,
  handlers: StreamHandlers,
  signal?: AbortSignal
): Promise<string> {
  if (supportsStreaming) {
    return streamReply(threadId, text, handlers, signal);
  }
  const reply = await waitForReply(threadId, text, signal);
  if (reply) handlers.onToken(reply);
  return reply;
}

export type { ToolActivity };
