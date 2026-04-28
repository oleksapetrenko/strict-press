import {
  SessionCommitPayloadSchema,
  type SessionCommitPayload,
  type SessionDraft
} from './types.js';

export type CommitPlan =
  | {
      canCommit: true;
      sessionId: string;
      payload: SessionCommitPayload;
    }
  | {
      canCommit: false;
      reason: string;
    };

export function buildCommitPlan({ draft }: { draft: SessionDraft }): CommitPlan {
  if (
    draft.status !== 'ready' ||
    draft.requires_review ||
    draft.missing_fields.length > 0 ||
    draft.validation_errors.length > 0
  ) {
    return {
      canCommit: false,
      reason: 'Draft is not ready for commit.'
    };
  }

  const parsed = SessionCommitPayloadSchema.safeParse(draft.normalized_payload);
  if (!parsed.success) {
    return {
      canCommit: false,
      reason: 'Draft payload is incomplete for session commit.'
    };
  }

  return {
    canCommit: true,
    sessionId: String(parsed.data.day_num),
    payload: parsed.data
  };
}
