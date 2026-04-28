import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  buildCommitPlan,
  loadSessionDraft,
  saveSessionDraft,
  getDomainDb
} from '@strict-press/domain';
import { LogSessionSchema, logSession, upsertMcpSessionDraft } from './write.js';

const CreateSessionDraftSchema = z.object({
  draft_id: z.string().min(1).optional(),
  raw_inputs: z.array(z.string().min(1)).min(1).optional(),
  normalized_payload: z.record(z.string(), z.unknown())
});

const CommitSessionDraftSchema = z.object({
  draft_id: z.string().min(1)
});

function formatTextResult(payload: unknown) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(payload, null, 2) }]
  };
}

export function registerDraftTools(server: McpServer, uid: string, token: string): void {
  const domainDb = getDomainDb();
  const tokenPrefix = token.slice(0, 8);

  server.registerTool('create_session_draft', {
    description: `Create or update a structured training-session draft.

Provide only normalized draft fields. This tool validates the payload with the shared domain draft rules, saves the draft, and returns the resulting draft status and validation details. It does not write a canonical session.`,
    inputSchema: CreateSessionDraftSchema.shape
  }, async ({ draft_id, raw_inputs, normalized_payload }) => {
    const result = await upsertMcpSessionDraft({
      uid,
      draftId: draft_id,
      rawInputs: raw_inputs,
      normalizedPayload: normalized_payload
    });

    return {
      ...formatTextResult(result),
      isError: !result.ok
    };
  });

  server.registerTool('commit_session_draft', {
    description: `Commit a saved training-session draft into the canonical sessions collection.

Use this only after a draft has already been reviewed and is in a ready state. The tool will reject drafts that are missing required fields, still require review, or no longer parse into the canonical session payload.`,
    inputSchema: CommitSessionDraftSchema.shape
  }, async ({ draft_id }) => {
    const draft = await loadSessionDraft(domainDb, uid, draft_id);
    if (!draft) {
      return {
        ...formatTextResult({
          ok: false,
          error_code: 'DRAFT_NOT_FOUND',
          message: `Draft ${draft_id} not found.`
        }),
        isError: true
      };
    }

    const plan = buildCommitPlan({ draft });
    if (!plan.canCommit) {
      return {
        ...formatTextResult({
          ok: false,
          error_code: 'DRAFT_NOT_COMMITTABLE',
          message: plan.reason
        }),
        isError: true
      };
    }

    const logInput = LogSessionSchema.parse(plan.payload);
    const result = await logSession(uid, tokenPrefix, logInput, 'mcp_chat');
    if (!result.ok) {
      return {
        ...formatTextResult(result),
        isError: true
      };
    }

    await saveSessionDraft(domainDb, draft_id, {
      ...draft,
      normalized_payload: plan.payload,
      status: 'committed',
      requires_review: false
    });

    return {
      ...formatTextResult({
        ...result,
        draft_id,
        status: 'committed'
      }),
      isError: false
    };
  });
}
