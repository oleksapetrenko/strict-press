import { Timestamp } from 'firebase-admin/firestore';
import { getDb } from './firebase.js';

export function writeAudit(tokenPrefix: string, uid: string, tool: string): void {
  getDb().collection('mcp_audit').add({
    token_id_prefix: tokenPrefix,
    uid,
    tool,
    ts: Timestamp.now(),
  }).catch(err => console.error('[audit]', err));
}
