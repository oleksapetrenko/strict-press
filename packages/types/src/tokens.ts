import type { Timestamp } from 'firebase-admin/firestore';

export interface McpTokenDocument {
  uid: string;
  issued_at: Timestamp;
  last_used_at: Timestamp | null;
  rotated_at: Timestamp | null;
}

export interface McpAuditDocument {
  token_id_prefix: string;
  uid: string;
  tool: string;
  ts: Timestamp;
}

export interface InviteCodeDocument {
  code: string;
  issued_at: Timestamp;
  issued_by: string;
  note?: string;
  used_by: string | null;
  used_at: Timestamp | null;
  expires_at: Timestamp;
}

export interface UsernameDocument {
  uid: string;
}

export interface AdminDocument {
  uid: string;
  added_at: Timestamp;
  added_by: string;
}
