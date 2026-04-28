import { describe, expect, it } from 'vitest';
import { SessionDraftSchema } from '../types.js';

describe('SessionDraftSchema', () => {
  it('accepts a normalized draft with review metadata', () => {
    const parsed = SessionDraftSchema.parse({
      uid: 'user-1',
      thread_id: 'thread-1',
      raw_inputs: ['Back squat 3x5 @ 100kg'],
      normalized_payload: {
        day_num: 42,
        date: '2026-04-27',
        pain_flag: false,
        spine_flag: false,
        lifts: {
          back_squat: {
            sets: [
              { weight_kg: 100, reps: 5 },
              { weight_kg: 100, reps: 5 },
              { weight_kg: 100, reps: 5 }
            ]
          }
        }
      },
      missing_fields: [],
      validation_errors: [],
      confidence: 0.94,
      requires_review: false,
      status: 'ready',
      model_provider: 'gemini',
      model_name: 'gemini-2.5-pro',
      prompt_version: 'v1'
    });

    expect(parsed.status).toBe('ready');
  });

  it('accepts an incomplete nested payload for clarification drafts', () => {
    const parsed = SessionDraftSchema.parse({
      uid: 'user-1',
      thread_id: 'thread-2',
      raw_inputs: ['Did some squat work'],
      normalized_payload: {
        date: '2026-04-28',
        lifts: {
          back_squat: {}
        }
      },
      missing_fields: ['day_num', 'pain_flag', 'spine_flag'],
      validation_errors: [],
      confidence: 0.41,
      requires_review: true,
      status: 'needs_clarification',
      model_provider: 'gemini',
      model_name: 'gemini-2.5-pro',
      prompt_version: 'v1'
    });

    expect(parsed.normalized_payload.lifts?.back_squat).toEqual({});
    expect(parsed.status).toBe('needs_clarification');
  });

  it('rejects an invalid scheme value', () => {
    expect(() =>
      SessionDraftSchema.parse({
        uid: 'user-1',
        thread_id: 'thread-3',
        raw_inputs: ['Bench work'],
        normalized_payload: {
          lifts: {
            bench_press: {
              scheme: 'bad_scheme'
            }
          }
        },
        missing_fields: ['day_num'],
        validation_errors: [],
        confidence: 0.3,
        requires_review: true,
        status: 'draft',
        model_provider: 'gemini',
        model_name: 'gemini-2.5-pro',
        prompt_version: 'v1'
      })
    ).toThrow();
  });

  it('rejects an invalid lift variant value', () => {
    expect(() =>
      SessionDraftSchema.parse({
        uid: 'user-1',
        thread_id: 'thread-4',
        raw_inputs: ['Deadlift work'],
        normalized_payload: {
          lifts: {
            deadlift: {
              variant: 'invalid_variant'
            }
          }
        },
        missing_fields: ['day_num'],
        validation_errors: [],
        confidence: 0.3,
        requires_review: true,
        status: 'draft',
        model_provider: 'gemini',
        model_name: 'gemini-2.5-pro',
        prompt_version: 'v1'
      })
    ).toThrow();
  });
});
