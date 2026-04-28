import type { Firestore } from 'firebase-admin/firestore';
import type { SessionDraft } from './types.js';
import { getSessionDraftDocument } from './firestore.js';

export async function saveSessionDraft(
  db: Firestore,
  draftId: string,
  draft: SessionDraft
): Promise<void> {
  await getSessionDraftDocument(db, draft.uid, draftId).set(draft, { merge: true });
}

export async function saveSessionDraftIfNotCommitted(
  db: Firestore,
  draftId: string,
  draft: SessionDraft
): Promise<void> {
  const ref = getSessionDraftDocument(db, draft.uid, draftId);

  await db.runTransaction(async (txn) => {
    const snapshot = await txn.get(ref);
    const existingDraft = snapshot.exists ? (snapshot.data() as SessionDraft | undefined) : null;
    if (existingDraft?.status === 'committed') {
      throw new Error(`Draft ${draftId} has already been committed.`);
    }

    txn.set(ref, draft, { merge: true });
  });
}

export async function loadSessionDraft(
  db: Firestore,
  uid: string,
  draftId: string
): Promise<SessionDraft | null> {
  const snapshot = await getSessionDraftDocument(db, uid, draftId).get();
  return snapshot.exists ? (snapshot.data() ?? null) : null;
}
