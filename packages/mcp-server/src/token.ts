import { getDb } from './firebase.js';

export async function resolveToken(token: string): Promise<string | null> {
  const snap = await getDb().collection('mcp_tokens').doc(token).get();
  if (!snap.exists) return null;
  return (snap.data()!.uid as string) ?? null;
}
