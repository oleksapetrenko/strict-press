// packages/web/src/lib/api/chat.ts

import type { DraftStatusResult } from '$lib/types/drafts';

export type ChatSSEEvent =
  | { type: 'delta'; text: string }
  | { type: 'tool_call'; tool: 'draft_status'; result: DraftStatusResult }
  | { type: 'tool_call'; tool: string; result: unknown }
  | { type: 'done' }
  | { type: 'error'; message: string };

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function* streamChat(
  message: string,
  history: ChatMessage[],
  idToken: string,
  baseUrl = '',
  threadId?: string,
): AsyncGenerator<ChatSSEEvent> {
  const response = await fetch(`${baseUrl}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      message,
      history,
      ...(threadId ? { thread_id: threadId } : {})
    }),
  });

  if (!response.ok) {
    yield { type: 'error', message: `HTTP ${response.status}` };
    return;
  }

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          yield JSON.parse(line.slice(6)) as ChatSSEEvent;
        } catch {
          // malformed line — skip
        }
      }
    }
  }
}
