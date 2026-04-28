import type { CommitDraftResult } from '$lib/types/drafts';

export async function commitDraft(
  draftId: string,
  idToken: string,
  baseUrl = ''
): Promise<CommitDraftResult> {
  const response = await fetch(`${baseUrl}/drafts/${draftId}/commit`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`
    }
  });

  const body = (await response.json()) as CommitDraftResult;
  if (!response.ok) {
    throw new Error('message' in body && typeof body.message === 'string' ? body.message : `HTTP ${response.status}`);
  }

  return body;
}
