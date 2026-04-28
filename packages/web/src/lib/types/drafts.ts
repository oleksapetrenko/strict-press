export type DraftStatus = 'draft' | 'needs_clarification' | 'ready' | 'committed';

export interface DraftStatusResult {
  draft_id: string;
  status: DraftStatus;
  requires_review?: boolean;
  confidence?: number;
  missing_fields?: string[];
  validation_errors?: string[];
}

export type CommitDraftResult =
  | {
      ok: true;
      day_num: number;
      lifts_updated: string[];
      pr_achieved: string[];
      draft_id: string;
      status: 'committed';
    }
  | {
      ok: false;
      error?: string;
      error_code?: string;
      message?: string;
      reason?: string;
    };
