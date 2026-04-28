import type { PageServerLoad } from './$types';

export const load = (() => ({
  draftCommitMode: 'client_direct' as const,
  draftCommitEndpoint: '/drafts/:draftId/commit',
  note: 'Draft review commits are executed client-side against the backend draft endpoint to stay compatible with the current static/CSR web app.'
})) satisfies PageServerLoad;
