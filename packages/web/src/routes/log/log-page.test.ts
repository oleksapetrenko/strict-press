import { describe, expect, it, vi } from 'vitest';
import type { ChatSSEEvent } from '../../lib/api/chat';
import type { DraftStatusResult } from '../../lib/types/drafts';
import { commitDraft as postCommitDraft } from '../../lib/api/drafts';

type DraftStatusEvent = Extract<ChatSSEEvent, { type: 'tool_call'; tool: 'draft_status' }>;

describe('draft API contract', () => {
  it('accepts draft_status SSE events with the current draft metadata shape', () => {
    const result: DraftStatusResult = {
      draft_id: 'draft-1',
      status: 'ready',
      requires_review: false,
      confidence: 0.94,
      missing_fields: [],
      validation_errors: []
    };

    const event: DraftStatusEvent = {
      type: 'tool_call',
      tool: 'draft_status',
      result
    };

    expect(event.tool).toBe('draft_status');
    expect(event.result.draft_id).toBe('draft-1');
    expect(event.result.status).toBe('ready');
  });

  it('posts draft commits to the first-party review endpoint with bearer auth', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        ok: true,
        day_num: 42,
        lifts_updated: ['back_squat'],
        pr_achieved: [],
        draft_id: 'draft-1',
        status: 'committed'
      })
    }));

    vi.stubGlobal('fetch', fetchMock);

    const response = await postCommitDraft('draft-1', 'token-123', 'https://example.test');

    expect(fetchMock).toHaveBeenCalledWith('https://example.test/drafts/draft-1/commit', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer token-123'
      }
    });
    expect(response).toMatchObject({
      ok: true,
      draft_id: 'draft-1',
      status: 'committed'
    });

    vi.unstubAllGlobals();
  });
});
