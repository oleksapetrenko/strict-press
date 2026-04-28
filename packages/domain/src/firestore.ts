import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import {
  getFirestore,
  type CollectionReference,
  type DocumentReference,
  type Firestore
} from 'firebase-admin/firestore';
import type { SessionDraft } from './types.js';

export const USERS_COLLECTION = 'users';
export const SESSION_DRAFTS_COLLECTION = 'session_drafts';

export function getDomainDb(): Firestore {
  if (getApps().length === 0) {
    initializeApp({ credential: applicationDefault() });
  }

  return getFirestore();
}

export function getUserDocument(
  db: Firestore,
  uid: string
): DocumentReference {
  return db.collection(USERS_COLLECTION).doc(uid);
}

export function getSessionDraftDocument(
  db: Firestore,
  uid: string,
  draftId: string
): DocumentReference<SessionDraft> {
  return getUserDocument(db, uid)
    .collection(SESSION_DRAFTS_COLLECTION)
    .doc(draftId) as DocumentReference<SessionDraft>;
}
