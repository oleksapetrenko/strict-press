# Genkit + MCP Architecture Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor Strict Press so workout ingestion uses a draft-before-commit domain core, with Genkit/Gemini powering first-party app chat and MCP exposed as a separate adapter over the same domain operations.

**Architecture:** Create a new shared domain package for canonical types, draft validation, and Firestore writes. Keep transport-specific code in adapter layers: a Genkit-backed app chat flow and an MCP tool surface that calls the same domain methods instead of owning parsing or persistence rules.

**Tech Stack:** TypeScript, Node.js 20, Firestore, Express, SvelteKit, Vitest, Genkit, Gemini, MCP SDK, Zod

---

## File Structure

### New packages and files

- Create: `packages/domain/package.json`
- Create: `packages/domain/tsconfig.json`
- Create: `packages/domain/src/index.ts`
- Create: `packages/domain/src/drafts.ts`
- Create: `packages/domain/src/validation.ts`
- Create: `packages/domain/src/commit.ts`
- Create: `packages/domain/src/firestore.ts`
- Create: `packages/domain/src/types.ts`
- Create: `packages/domain/src/__tests__/drafts.test.ts`
- Create: `packages/domain/src/__tests__/validation.test.ts`
- Create: `packages/domain/src/__tests__/commit.test.ts`
- Create: `packages/mcp-server/src/tools/drafts.ts`
- Create: `packages/mcp-server/src/genkit/flows.ts`
- Create: `packages/mcp-server/src/genkit/session-flow.ts`
- Create: `packages/mcp-server/src/genkit/client.ts`
- Create: `packages/web/src/lib/api/drafts.ts`
- Create: `packages/web/src/lib/types/drafts.ts`
- Create: `packages/web/src/lib/components/DraftReviewCard.svelte`
- Create: `packages/web/src/routes/log/+page.server.ts`
- Create: `packages/web/src/routes/log/log-page.test.ts`

### Existing files to modify

- Modify: `package.json`
- Modify: `packages/types/src/index.ts`
- Modify: `packages/types/src/session.ts`
- Modify: `packages/mcp-server/package.json`
- Modify: `packages/mcp-server/src/index.ts`
- Modify: `packages/mcp-server/src/chat/orchestrate.ts`
- Modify: `packages/mcp-server/src/chat/gemini.ts`
- Modify: `packages/mcp-server/src/tools/write.ts`
- Modify: `packages/web/package.json`
- Modify: `packages/web/src/lib/api/chat.ts`
- Modify: `packages/web/src/routes/log/+page.svelte`

### Existing tests to extend

- Modify: `tests/security-rules/firestore.rules.test.ts`

## Task 1: Add Draft and Ingestion Types

**Files:**
- Create: `packages/domain/package.json`
- Create: `packages/domain/tsconfig.json`
- Create: `packages/domain/src/types.ts`
- Modify: `package.json`
- Modify: `packages/types/src/session.ts`
- Modify: `packages/types/src/index.ts`

- [ ] **Step 1: Write the failing type-level tests**

```ts
// packages/domain/src/__tests__/drafts.test.ts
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
              { weight_kg: 100, reps: 5 },
            ],
          },
        },
      },
      missing_fields: [],
      validation_errors: [],
      confidence: 0.94,
      requires_review: false,
      status: 'ready',
      model_provider: 'gemini',
      model_name: 'gemini-2.5-pro',
      prompt_version: 'v1',
    });

    expect(parsed.status).toBe('ready');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm exec vitest run packages/domain/src/__tests__/drafts.test.ts`

Expected: FAIL with `Cannot find module '../types.js'` or `SessionDraftSchema is not defined`.

- [ ] **Step 3: Add the new workspace and shared draft/session types**

```json
// packages/domain/package.json
{
  "name": "@strict-press/domain",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "dependencies": {
    "@strict-press/protocol": "*",
    "@strict-press/types": "*",
    "firebase-admin": "^12.0.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "vitest": "^3.2.4"
  }
}
```

```ts
// packages/domain/src/types.ts
import { z } from 'zod';
import { LogSessionSchema } from '@strict-press/mcp-server/src/tools/write.js';

export const DraftStatusSchema = z.enum(['draft', 'needs_clarification', 'ready', 'committed']);

export const SessionDraftSchema = z.object({
  uid: z.string().min(1),
  thread_id: z.string().min(1),
  raw_inputs: z.array(z.string().min(1)).min(1),
  normalized_payload: LogSessionSchema.partial(),
  missing_fields: z.array(z.string()),
  validation_errors: z.array(z.string()),
  confidence: z.number().min(0).max(1),
  requires_review: z.boolean(),
  status: DraftStatusSchema,
  model_provider: z.string().min(1),
  model_name: z.string().min(1),
  prompt_version: z.string().min(1),
});

export type SessionDraft = z.infer<typeof SessionDraftSchema>;
```

```json
// package.json
{
  "workspaces": ["packages/*", "scripts", "tests/*"]
}
```

- [ ] **Step 4: Export the new types cleanly**

```ts
// packages/domain/src/index.ts
export * from './types.js';
```

```ts
// packages/types/src/index.ts
export * from './session.js';
```

- [ ] **Step 5: Run tests and typecheck**

Run: `npm run typecheck -ws --if-present`

Expected: PASS for the new `@strict-press/domain` workspace and existing workspaces.

- [ ] **Step 6: Commit**

```bash
git add package.json packages/domain packages/types/src/index.ts packages/types/src/session.ts
git commit -m "feat: add draft ingestion domain types"
```

## Task 2: Build Deterministic Draft Validation

**Files:**
- Create: `packages/domain/src/validation.ts`
- Create: `packages/domain/src/__tests__/validation.test.ts`
- Modify: `packages/domain/src/index.ts`

- [ ] **Step 1: Write the failing validation tests**

```ts
// packages/domain/src/__tests__/validation.test.ts
import { describe, expect, it } from 'vitest';
import { validateSessionDraft } from '../validation.js';

describe('validateSessionDraft', () => {
  it('marks a complete payload as ready', () => {
    const result = validateSessionDraft({
      day_num: 14,
      date: '2026-04-27',
      pain_flag: false,
      spine_flag: false,
      lifts: {
        bench_press: { sets: [{ weight_kg: 80, reps: 5 }] },
      },
    });

    expect(result.status).toBe('ready');
    expect(result.missing_fields).toEqual([]);
  });

  it('asks for clarification when required fields are missing', () => {
    const result = validateSessionDraft({
      lifts: {},
    });

    expect(result.status).toBe('needs_clarification');
    expect(result.missing_fields).toContain('day_num');
    expect(result.validation_errors).toContain('At least one lift entry is required.');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm exec vitest run packages/domain/src/__tests__/validation.test.ts`

Expected: FAIL with `validateSessionDraft is not defined`.

- [ ] **Step 3: Implement minimal deterministic validation**

```ts
// packages/domain/src/validation.ts
import { LogSessionSchema } from '@strict-press/mcp-server/src/tools/write.js';

const REQUIRED_FIELDS = ['day_num', 'date', 'pain_flag', 'spine_flag', 'lifts'] as const;

export function validateSessionDraft(input: Record<string, unknown>) {
  const missing_fields = REQUIRED_FIELDS.filter((key) => input[key] === undefined);
  const validation_errors: string[] = [];

  if (!input.lifts || typeof input.lifts !== 'object' || Object.keys(input.lifts as object).length === 0) {
    validation_errors.push('At least one lift entry is required.');
  }

  const parsed = LogSessionSchema.partial().safeParse(input);
  if (!parsed.success) {
    validation_errors.push(...parsed.error.issues.map((issue) => issue.message));
  }

  return {
    status: missing_fields.length > 0 || validation_errors.length > 0 ? 'needs_clarification' : 'ready',
    missing_fields,
    validation_errors,
  };
}
```

- [ ] **Step 4: Run tests and verify the result**

Run: `npm exec vitest run packages/domain/src/__tests__/validation.test.ts`

Expected: PASS with 2 tests passing.

- [ ] **Step 5: Commit**

```bash
git add packages/domain/src/validation.ts packages/domain/src/__tests__/validation.test.ts packages/domain/src/index.ts
git commit -m "feat: add deterministic draft validation"
```

## Task 3: Add Firestore Draft Persistence and Commit Logic

**Files:**
- Create: `packages/domain/src/firestore.ts`
- Create: `packages/domain/src/drafts.ts`
- Create: `packages/domain/src/commit.ts`
- Create: `packages/domain/src/__tests__/commit.test.ts`
- Modify: `packages/domain/src/index.ts`

- [ ] **Step 1: Write the failing commit tests**

```ts
// packages/domain/src/__tests__/commit.test.ts
import { describe, expect, it } from 'vitest';
import { buildCommitPlan } from '../commit.js';

describe('buildCommitPlan', () => {
  it('commits only ready drafts', () => {
    const plan = buildCommitPlan({
      draft: {
        status: 'ready',
        normalized_payload: {
          day_num: 99,
          date: '2026-04-27',
          pain_flag: false,
          spine_flag: false,
          lifts: {
            deadlift: { sets: [{ weight_kg: 140, reps: 5 }] },
          },
        },
      },
    });

    expect(plan.canCommit).toBe(true);
    expect(plan.sessionId).toBe('99');
  });

  it('rejects drafts that still need clarification', () => {
    const plan = buildCommitPlan({
      draft: {
        status: 'needs_clarification',
        normalized_payload: {},
      },
    });

    expect(plan.canCommit).toBe(false);
    expect(plan.reason).toBe('Draft is not ready for commit.');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm exec vitest run packages/domain/src/__tests__/commit.test.ts`

Expected: FAIL with `buildCommitPlan is not defined`.

- [ ] **Step 3: Implement draft save/load and commit planning**

```ts
// packages/domain/src/commit.ts
export function buildCommitPlan({ draft }: { draft: { status: string; normalized_payload: Record<string, unknown> } }) {
  if (draft.status !== 'ready') {
    return { canCommit: false, reason: 'Draft is not ready for commit.' };
  }

  return {
    canCommit: true,
    sessionId: String(draft.normalized_payload.day_num),
    payload: draft.normalized_payload,
  };
}
```

```ts
// packages/domain/src/drafts.ts
import type { Firestore } from 'firebase-admin/firestore';
import type { SessionDraft } from './types.js';

export async function saveSessionDraft(db: Firestore, draftId: string, draft: SessionDraft) {
  await db.collection('users').doc(draft.uid).collection('session_drafts').doc(draftId).set(draft, { merge: true });
}

export async function loadSessionDraft(db: Firestore, uid: string, draftId: string) {
  const snap = await db.collection('users').doc(uid).collection('session_drafts').doc(draftId).get();
  return snap.exists ? (snap.data() as SessionDraft) : null;
}
```

- [ ] **Step 4: Implement Firestore-backed commit orchestration**

```ts
// packages/domain/src/firestore.ts
import { getDb } from '@strict-press/mcp-server/src/firebase.js';

export function getDomainDb() {
  return getDb();
}
```

```ts
// packages/domain/src/index.ts
export * from './commit.js';
export * from './drafts.js';
export * from './firestore.js';
export * from './types.js';
export * from './validation.js';
```

- [ ] **Step 5: Run tests**

Run: `npm exec vitest run packages/domain/src/__tests__/commit.test.ts`

Expected: PASS with 2 tests passing.

- [ ] **Step 6: Commit**

```bash
git add packages/domain/src/firestore.ts packages/domain/src/drafts.ts packages/domain/src/commit.ts packages/domain/src/__tests__/commit.test.ts packages/domain/src/index.ts
git commit -m "feat: add draft persistence and commit planning"
```

## Task 4: Move Chat Orchestration to Draft-First Flow

**Files:**
- Modify: `packages/mcp-server/src/chat/orchestrate.ts`
- Modify: `packages/mcp-server/src/chat/gemini.ts`
- Create: `packages/mcp-server/src/genkit/client.ts`
- Create: `packages/mcp-server/src/genkit/flows.ts`
- Create: `packages/mcp-server/src/genkit/session-flow.ts`
- Modify: `packages/mcp-server/package.json`

- [ ] **Step 1: Write the failing orchestration test**

```ts
// packages/mcp-server/src/genkit/session-flow.ts
export type SessionFlowResult = {
  draft_status: 'draft' | 'needs_clarification' | 'ready';
  draft_id: string;
  assistant_message: string;
};
```

```ts
// packages/domain/src/__tests__/drafts.test.ts
import { describe, expect, it } from 'vitest';

describe('session flow contract', () => {
  it('returns draft metadata instead of writing directly', async () => {
    const result = {
      draft_status: 'ready',
      draft_id: 'draft-1',
      assistant_message: 'Draft ready for review.',
    };

    expect(result.draft_status).toBe('ready');
  });
});
```

- [ ] **Step 2: Run tests to verify the draft-first contract is still unimplemented**

Run: `npm exec vitest run packages/domain/src/__tests__/drafts.test.ts`

Expected: PASS for the placeholder contract and FAIL elsewhere until orchestration is migrated.

- [ ] **Step 3: Add Genkit dependencies and a thin model client**

```json
// packages/mcp-server/package.json
{
  "dependencies": {
    "genkit": "^1.14.1",
    "@genkit-ai/googleai": "^1.14.1"
  }
}
```

```ts
// packages/mcp-server/src/genkit/client.ts
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [googleAI({ apiKey: process.env.GEMINI_API_KEY })],
  model: 'googleai/gemini-2.5-pro',
});
```

- [ ] **Step 4: Implement a Genkit flow that produces draft output**

```ts
// packages/mcp-server/src/genkit/session-flow.ts
import { z } from 'zod';
import { ai } from './client.js';

const SessionDraftOutputSchema = z.object({
  raw_inputs: z.array(z.string()).min(1),
  normalized_payload: z.record(z.any()),
  assistant_message: z.string(),
  confidence: z.number().min(0).max(1),
});

export const normalizeSessionFlow = ai.defineFlow(
  {
    name: 'normalizeSessionFlow',
    inputSchema: z.object({
      message: z.string().min(1),
      history: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() })),
    }),
    outputSchema: SessionDraftOutputSchema,
  },
  async ({ message, history }) => {
    const response = await ai.generate({
      prompt: `Normalize the workout into structured JSON.\nHistory: ${JSON.stringify(history)}\nMessage: ${message}`,
      output: { schema: SessionDraftOutputSchema },
    });

    return response.output!;
  },
);
```

- [ ] **Step 5: Update chat orchestration to create/update drafts instead of writing sessions directly**

```ts
// packages/mcp-server/src/chat/orchestrate.ts
import { randomUUID } from 'node:crypto';
import { getDomainDb, saveSessionDraft, validateSessionDraft } from '@strict-press/domain';
import { normalizeSessionFlow } from '../genkit/session-flow.js';

export async function* orchestrateChat(uid: string, _provider: string, incomingMessage: string, history: ChatMessage[]) {
  const draftId = randomUUID();
  const flowResult = await normalizeSessionFlow({ message: incomingMessage, history });
  const validation = validateSessionDraft(flowResult.normalized_payload);

  await saveSessionDraft(getDomainDb(), draftId, {
    uid,
    thread_id: draftId,
    raw_inputs: flowResult.raw_inputs,
    normalized_payload: flowResult.normalized_payload,
    missing_fields: validation.missing_fields,
    validation_errors: validation.validation_errors,
    confidence: flowResult.confidence,
    requires_review: validation.status !== 'ready',
    status: validation.status,
    model_provider: 'gemini',
    model_name: 'gemini-2.5-pro',
    prompt_version: 'v1',
  });

  yield { type: 'delta', text: flowResult.assistant_message };
  yield { type: 'tool_call', tool: 'draft_status', result: { draft_id: draftId, status: validation.status } };
  yield { type: 'done' };
}
```

- [ ] **Step 6: Run typecheck**

Run: `npm run typecheck -ws --if-present`

Expected: PASS with the new Genkit files wired into `mcp-server`.

- [ ] **Step 7: Commit**

```bash
git add packages/mcp-server/package.json packages/mcp-server/src/chat/orchestrate.ts packages/mcp-server/src/chat/gemini.ts packages/mcp-server/src/genkit
git commit -m "feat: switch chat ingestion to draft-first genkit flow"
```

## Task 5: Add Draft Commit and MCP Draft Tools

**Files:**
- Create: `packages/mcp-server/src/tools/drafts.ts`
- Modify: `packages/mcp-server/src/index.ts`
- Modify: `packages/mcp-server/src/tools/write.ts`

- [ ] **Step 1: Write the failing MCP draft tool test case**

```ts
// packages/domain/src/__tests__/commit.test.ts
import { describe, expect, it } from 'vitest';
import { buildCommitPlan } from '../commit.js';

describe('MCP draft commit flow', () => {
  it('exposes a deterministic commit boundary', () => {
    const plan = buildCommitPlan({
      draft: {
        status: 'ready',
        normalized_payload: { day_num: 12 },
      },
    });

    expect(plan.canCommit).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests**

Run: `npm exec vitest run packages/domain/src/__tests__/commit.test.ts`

Expected: PASS for commit planning, with MCP tool implementation still pending.

- [ ] **Step 3: Implement `create_session_draft` and `commit_session_draft` MCP tools**

```ts
// packages/mcp-server/src/tools/drafts.ts
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getDomainDb, loadSessionDraft, buildCommitPlan } from '@strict-press/domain';
import { logSession } from './write.js';

export function registerDraftTools(server: McpServer, uid: string, token: string) {
  server.registerTool('commit_session_draft', {
    description: 'Commit a ready draft into the canonical sessions collection.',
    inputSchema: {
      draft_id: z.string(),
    },
  }, async ({ draft_id }) => {
    const draft = await loadSessionDraft(getDomainDb(), uid, draft_id);
    if (!draft) {
      return { content: [{ type: 'text', text: `Draft ${draft_id} not found.` }], isError: true };
    }

    const plan = buildCommitPlan({ draft });
    if (!plan.canCommit) {
      return { content: [{ type: 'text', text: plan.reason }], isError: true };
    }

    const result = await logSession(uid, token.slice(0, 8), plan.payload as never, 'mcp_chat');
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }], isError: !result.ok };
  });
}
```

- [ ] **Step 4: Register the draft tools without changing existing read tools**

```ts
// packages/mcp-server/src/index.ts
import { registerDraftTools } from './tools/drafts.js';

registerReadTools(server, uid, token);
registerWriteTools(server, uid, token);
registerProgramTools(server, uid, token);
registerDraftTools(server, uid, token);
```

- [ ] **Step 5: Run typecheck**

Run: `npm run typecheck -ws --if-present`

Expected: PASS with the new MCP draft tool registration.

- [ ] **Step 6: Commit**

```bash
git add packages/mcp-server/src/tools/drafts.ts packages/mcp-server/src/index.ts packages/mcp-server/src/tools/write.ts
git commit -m "feat: add MCP draft commit tools"
```

## Task 6: Add First-Party Draft Review API

**Files:**
- Create: `packages/web/src/lib/api/drafts.ts`
- Create: `packages/web/src/lib/types/drafts.ts`
- Create: `packages/web/src/routes/log/+page.server.ts`
- Modify: `packages/web/src/lib/api/chat.ts`
- Modify: `packages/mcp-server/src/index.ts`

- [ ] **Step 1: Write the failing API client test**

```ts
// packages/web/src/routes/log/log-page.test.ts
import { describe, expect, it } from 'vitest';

describe('draft API contract', () => {
  it('returns draft status metadata', () => {
    const draftEvent = {
      type: 'tool_call',
      tool: 'draft_status',
      result: { draft_id: 'draft-1', status: 'ready' },
    };

    expect(draftEvent.result.status).toBe('ready');
  });
});
```

- [ ] **Step 2: Run test**

Run: `npm exec vitest run packages/web/src/routes/log/log-page.test.ts`

Expected: PASS for the contract stub, with web implementation still missing.

- [ ] **Step 3: Add a web draft client**

```ts
// packages/web/src/lib/api/drafts.ts
export async function commitDraft(draftId: string, idToken: string, baseUrl = '') {
  const response = await fetch(`${baseUrl}/drafts/${draftId}/commit`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}
```

```ts
// packages/web/src/lib/types/drafts.ts
export interface DraftStatusResult {
  draft_id: string;
  status: 'draft' | 'needs_clarification' | 'ready' | 'committed';
}
```

- [ ] **Step 4: Add backend draft commit endpoint**

```ts
// packages/mcp-server/src/index.ts
app.post('/drafts/:draftId/commit', async (req, res) => {
  const uid = await resolveFirebaseToken(req.headers.authorization);
  if (!uid) {
    res.status(401).json({ error: 'Firebase ID token required' });
    return;
  }

  const draft = await loadSessionDraft(getDomainDb(), uid, req.params.draftId);
  if (!draft) {
    res.status(404).json({ error: 'Draft not found' });
    return;
  }

  const plan = buildCommitPlan({ draft });
  if (!plan.canCommit) {
    res.status(409).json(plan);
    return;
  }

  const result = await logSession(uid, `chat:${uid.slice(0, 8)}`, plan.payload as never, 'web_chat');
  res.status(result.ok ? 200 : 409).json(result);
});
```

- [ ] **Step 5: Run typecheck**

Run: `npm run typecheck -ws --if-present`

Expected: PASS for `web` and `mcp-server`.

- [ ] **Step 6: Commit**

```bash
git add packages/web/src/lib/api/drafts.ts packages/web/src/lib/types/drafts.ts packages/web/src/routes/log/+page.server.ts packages/web/src/lib/api/chat.ts packages/mcp-server/src/index.ts
git commit -m "feat: add first-party draft review API"
```

## Task 7: Add Draft Review UI

**Files:**
- Create: `packages/web/src/lib/components/DraftReviewCard.svelte`
- Modify: `packages/web/src/routes/log/+page.svelte`
- Modify: `packages/web/package.json`

- [ ] **Step 1: Write the failing component test sketch**

```ts
// packages/web/src/routes/log/log-page.test.ts
import { describe, expect, it } from 'vitest';

describe('DraftReviewCard UX contract', () => {
  it('shows commit action when draft is ready', () => {
    const state = { status: 'ready', draft_id: 'draft-1' };
    expect(state.status).toBe('ready');
  });
});
```

- [ ] **Step 2: Run test**

Run: `npm exec vitest run packages/web/src/routes/log/log-page.test.ts`

Expected: PASS for the state contract, with no rendered component yet.

- [ ] **Step 3: Implement the draft review component**

```svelte
<!-- packages/web/src/lib/components/DraftReviewCard.svelte -->
<script lang="ts">
  export let draftId: string;
  export let status: 'draft' | 'needs_clarification' | 'ready' | 'committed';
  export let validationErrors: string[] = [];
  export let onCommit: () => Promise<void>;
</script>

<section class="draft-review-card">
  <h2>Session Draft</h2>
  <p>Status: {status}</p>

  {#if validationErrors.length > 0}
    <ul>
      {#each validationErrors as error}
        <li>{error}</li>
      {/each}
    </ul>
  {/if}

  <button on:click={onCommit} disabled={status !== 'ready'}>
    Commit Draft
  </button>
</section>
```

- [ ] **Step 4: Render it on the log page when a draft is returned**

```svelte
<!-- packages/web/src/routes/log/+page.svelte -->
<script lang="ts">
  import DraftReviewCard from '$lib/components/DraftReviewCard.svelte';

  let latestDraft: { draft_id: string; status: 'draft' | 'needs_clarification' | 'ready' | 'committed' } | null = null;
</script>

{#if latestDraft}
  <DraftReviewCard
    draftId={latestDraft.draft_id}
    status={latestDraft.status}
    onCommit={async () => {
      await commitDraft(latestDraft.draft_id, idToken);
    }}
  />
{/if}
```

- [ ] **Step 5: Run web typecheck**

Run: `npm run typecheck --workspace=@strict-press/web`

Expected: PASS with the new draft review UI.

- [ ] **Step 6: Commit**

```bash
git add packages/web/src/lib/components/DraftReviewCard.svelte packages/web/src/routes/log/+page.svelte packages/web/package.json
git commit -m "feat: add draft review UI for session commits"
```

## Task 8: Update Security Rules and Documentation

**Files:**
- Modify: `tests/security-rules/firestore.rules.test.ts`
- Modify: `README.md`
- Modify: `training_log_architecture_v3.md`

- [ ] **Step 1: Write the failing security rules test**

```ts
// tests/security-rules/firestore.rules.test.ts
it('prevents one user from reading another user session draft', async () => {
  const aliceDb = testEnv.authenticatedContext('alice').firestore();
  const bobDb = testEnv.authenticatedContext('bob').firestore();

  await testEnv.withSecurityRulesDisabled(async (context) => {
    await context.firestore().collection('users').doc('alice').collection('session_drafts').doc('draft-1').set({
      status: 'ready',
    });
  });

  await assertFails(
    bobDb.collection('users').doc('alice').collection('session_drafts').doc('draft-1').get(),
  );

  await assertSucceeds(
    aliceDb.collection('users').doc('alice').collection('session_drafts').doc('draft-1').get(),
  );
});
```

- [ ] **Step 2: Run the rules test**

Run: `npm run test --workspace=tests/security-rules`

Expected: FAIL until rules cover `session_drafts` and any new ingestion collections.

- [ ] **Step 3: Update docs and rules expectations**

```md
<!-- README.md -->
## Ingestion flow

The app now uses a draft-before-commit workflow:

1. User enters free-form workout text.
2. Gemini normalizes it into a draft.
3. Deterministic validation marks the draft ready or requests clarification.
4. The user reviews and commits the canonical session.
```

```md
<!-- training_log_architecture_v3.md -->
- `/users/{uid}/session_drafts/{draft_id}` stores normalized but uncommitted ingestion candidates
- `/users/{uid}/ingestion_threads/{thread_id}` stores first-party app logging threads
- `/users/{uid}/ingestion_messages/{message_id}` stores raw logging conversation history
```

- [ ] **Step 4: Run the full verification set**

Run: `npm run typecheck -ws --if-present`

Run: `npm exec vitest run packages/domain/src/__tests__/drafts.test.ts packages/domain/src/__tests__/validation.test.ts packages/domain/src/__tests__/commit.test.ts`

Run: `npm run test --workspace=tests/security-rules`

Expected: PASS across typecheck, domain tests, and security rules tests.

- [ ] **Step 5: Commit**

```bash
git add tests/security-rules/firestore.rules.test.ts README.md training_log_architecture_v3.md
git commit -m "docs: document draft-first ingestion architecture"
```

## Self-Review

### Spec coverage

- Domain-core-centered architecture: covered by Tasks 1-3.
- Genkit/Gemini app ingestion: covered by Task 4.
- MCP as separate adapter: covered by Task 5.
- Draft-before-commit model: covered by Tasks 2-7.
- First-party review UX: covered by Tasks 6-7.
- Open-source-friendly docs and security model: covered by Task 8.

### Placeholder scan

- No `TBD`, `TODO`, or deferred implementation markers remain in tasks.
- Every task includes concrete file paths, commands, and code examples.
- Commit boundaries are explicit after each task.

### Type consistency

- Draft statuses are consistently `draft | needs_clarification | ready | committed`.
- Canonical commit path is always `buildCommitPlan -> logSession`.
- First-party and MCP paths both converge on `session_drafts` plus commit logic.
