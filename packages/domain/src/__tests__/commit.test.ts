import { describe, expect, it } from 'vitest';
import { buildCommitPlan } from '../commit.js';
import type { SessionDraft } from '../types.js';

function createDraft(overrides: Partial<SessionDraft>): SessionDraft {
  return {
    uid: 'user-1',
    thread_id: 'thread-1',
    raw_inputs: ['Deadlift 1x5 @ 140kg'],
    normalized_payload: {},
    missing_fields: [],
    validation_errors: [],
    confidence: 0.95,
    requires_review: false,
    status: 'draft',
    model_provider: 'gemini',
    model_name: 'gemini-2.5-pro',
    prompt_version: 'v1',
    ...overrides
  };
}

describe('buildCommitPlan', () => {
  it('builds a commit plan for ready drafts with a complete payload', () => {
    const plan = buildCommitPlan({
      draft: createDraft({
        status: 'ready',
        normalized_payload: {
          day_num: 99,
          date: '2026-04-27',
          pain_flag: false,
          spine_flag: false,
          lifts: {
            deadlift: {
              sets: [{ weight_kg: 140, reps: 5 }]
            }
          }
        }
      })
    });

    expect(plan.canCommit).toBe(true);
    if (!plan.canCommit) {
      throw new Error(`Expected committable plan, received: ${plan.reason}`);
    }
    expect(plan.sessionId).toBe('99');
    expect(plan.payload).toMatchObject({
      day_num: 99,
      date: '2026-04-27',
      pain_flag: false,
      spine_flag: false
    });
  });

  it('rejects drafts that are not ready for commit', () => {
    const plan = buildCommitPlan({
      draft: createDraft({
        status: 'needs_clarification',
        normalized_payload: {
          lifts: {}
        },
        missing_fields: ['day_num', 'date'],
        validation_errors: ['At least one lift entry is required.']
      })
    });

    expect(plan.canCommit).toBe(false);
    if (plan.canCommit) {
      throw new Error('Expected plan rejection for non-ready draft.');
    }
    expect(plan.reason).toBe('Draft is not ready for commit.');
  });

  it('rejects ready drafts when the payload is still incomplete', () => {
    const plan = buildCommitPlan({
      draft: createDraft({
        status: 'ready',
        normalized_payload: {
          day_num: 99,
          date: '2026-04-27',
          pain_flag: false,
          spine_flag: false,
          lifts: {
            deadlift: {
              sets: [{ reps: 5 }]
            }
          }
        }
      })
    });

    expect(plan.canCommit).toBe(false);
    if (plan.canCommit) {
      throw new Error('Expected plan rejection for incomplete ready draft.');
    }
    expect(plan.reason).toBe('Draft payload is incomplete for session commit.');
  });

  it('rejects ready drafts when review metadata is still inconsistent', () => {
    const plan = buildCommitPlan({
      draft: createDraft({
        status: 'ready',
        requires_review: true,
        missing_fields: ['notes'],
        validation_errors: ['Model flagged an ambiguous lift mapping.'],
        normalized_payload: {
          day_num: 99,
          date: '2026-04-27',
          pain_flag: false,
          spine_flag: false,
          lifts: {
            deadlift: {
              sets: [{ weight_kg: 140, reps: 5 }]
            }
          }
        }
      })
    });

    expect(plan.canCommit).toBe(false);
    if (plan.canCommit) {
      throw new Error('Expected plan rejection for inconsistent review metadata.');
    }
    expect(plan.reason).toBe('Draft is not ready for commit.');
  });
});
