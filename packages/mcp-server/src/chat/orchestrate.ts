// packages/mcp-server/src/chat/orchestrate.ts
import { randomUUID } from 'node:crypto';
import { getAuth } from 'firebase-admin/auth';
import {
  getDomainDb,
  loadSessionDraft,
  saveSessionDraftIfNotCommitted,
  validateSessionDraft,
  type SessionDraft
} from '@strict-press/domain';
import {
  buildDraftAssistantMessage,
  collectRawInputs,
  DRAFT_PROMPT_VERSION,
  GEMINI_DRAFT_MODEL,
  summarizeDraftPayload
} from './gemini.js';
import { normalizeSessionFlow } from '../genkit/session-flow.js';
import type { ChatMessage } from './adapter.js';

export async function resolveFirebaseToken(authHeader: string | undefined): Promise<string | null> {
  if (!authHeader?.startsWith('Bearer ')) return null;
  try {
    const decoded = await getAuth().verifyIdToken(authHeader.slice(7));
    return decoded.uid;
  } catch {
    return null;
  }
}

export type SSEEvent =
  | { type: 'delta'; text: string }
  | { type: 'tool_call'; tool: string; result: unknown }
  | { type: 'done' };

export async function* orchestrateChat(
  uid: string,
  incomingMessage: string,
  history: ChatMessage[],
  threadId?: string
): AsyncGenerator<SSEEvent> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY not set');
  }

  const draftId = threadId ?? randomUUID();
  const domainDb = getDomainDb();
  const existingDraft = await loadSessionDraft(domainDb, uid, draftId);
  if (existingDraft?.status === 'committed') {
    throw new Error(`Draft ${draftId} has already been committed. Start a new session before sending more messages.`);
  }

  const normalized = await normalizeSessionFlow({
    history,
    message: incomingMessage
  });
  const validation = validateSessionDraft(normalized.normalized_payload);
  const rawInputs = collectRawInputs(history, incomingMessage);

  const draft: SessionDraft = {
    uid,
    thread_id: draftId,
    raw_inputs: rawInputs.length > 0 ? rawInputs : [incomingMessage],
    normalized_payload: normalized.normalized_payload,
    missing_fields: validation.missing_fields,
    validation_errors: validation.validation_errors,
    confidence: normalized.confidence,
    requires_review: normalized.requires_review || validation.status !== 'ready',
    status: validation.status,
    model_provider: 'gemini',
    model_name: GEMINI_DRAFT_MODEL,
    prompt_version: DRAFT_PROMPT_VERSION
  };

  await saveSessionDraftIfNotCommitted(domainDb, draftId, draft);

  const persistedDraft = await loadSessionDraft(domainDb, uid, draftId);
  if (!persistedDraft) {
    throw new Error('Saved session draft could not be reloaded.');
  }

  const payloadSummary = summarizeDraftPayload(persistedDraft.normalized_payload);
  const assistantMessage = buildDraftAssistantMessage({
    modelMessage: normalized.assistant_response,
    validation
  });

  const responseText = payloadSummary.length > 0
    ? `${assistantMessage}\n\nDraft summary: ${payloadSummary.join(', ')}.`
    : assistantMessage;

  yield { type: 'delta', text: responseText };
  yield {
    type: 'tool_call',
    tool: 'draft_status',
    result: {
      draft_id: draftId,
      status: persistedDraft.status,
      requires_review: persistedDraft.requires_review,
      confidence: persistedDraft.confidence,
      missing_fields: persistedDraft.missing_fields,
      validation_errors: persistedDraft.validation_errors
    }
  };
  yield { type: 'done' };
}
