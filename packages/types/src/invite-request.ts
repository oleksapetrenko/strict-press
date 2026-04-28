import type { Timestamp } from 'firebase-admin/firestore';

export interface InviteRequestDocument {
  name: string;
  email: string;
  reason: string;
  submitted_at: Timestamp;
  status: 'pending' | 'approved' | 'rejected';
}
