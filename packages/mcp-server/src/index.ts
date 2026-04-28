import express from 'express';
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { resolveToken } from './token.js';
import { registerReadTools } from './tools/read.js';
import { registerWriteTools, logSession, LogSessionSchema } from './tools/write.js';
import { registerProgramTools } from './tools/programs.js';
import { registerDraftTools } from './tools/drafts.js';
import { resolveFirebaseToken, orchestrateChat } from './chat/orchestrate.js';
import { getDb } from './firebase.js';
import type { UserDocument } from '@strict-press/types';
import { buildCommitPlan, getDomainDb, loadSessionDraft, saveSessionDraft } from '@strict-press/domain';

const ChatRequestSchema = z.object({
  message: z.string().min(1).max(8000),
  thread_id: z.string().min(1).max(200).optional(),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().max(8000),
  })).max(50).default([]),
});

const app = express();
app.use(express.json());

const PORT = parseInt(process.env.PORT ?? '8080', 10);

// ── MCP endpoint ──────────────────────────────────────────────────────────────

app.all('/u/:token', async (req, res) => {
  const token = req.params.token;
  const uid = await resolveToken(token);

  if (!uid) {
    res.status(401).json({ error: 'Invalid or revoked MCP token.' });
    return;
  }

  const server = new McpServer({ name: 'strict-press', version: '1.0.0' });
  registerReadTools(server, uid, token);
  registerWriteTools(server, uid, token);
  registerProgramTools(server, uid, token);
  registerDraftTools(server, uid, token);

  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });

  res.on('finish', () => {
    transport.close().catch(() => {});
    server.close().catch(() => {});
  });

  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

// ── REST log endpoint (iOS Shortcuts, curl, etc.) ────────────────────────────
//
// POST /u/:token/log
// Body: same shape as log_session MCP tool (source is set to 'rest_api' automatically)
// Returns: LogSessionResult as JSON with appropriate HTTP status codes

app.post('/u/:token/log', async (req, res) => {
  const token = req.params.token;
  const uid = await resolveToken(token);

  if (!uid) {
    res.status(401).json({ error: 'Invalid or revoked MCP token.' });
    return;
  }

  const parsed = LogSessionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid request body', details: parsed.error.flatten() });
    return;
  }

  const result = await logSession(uid, token.slice(0, 8), parsed.data, 'rest_api');

  if (!result.ok) {
    res.status(409).json(result);
    return;
  }

  res.status(200).json(result);
});

// ── Web chat endpoint ─────────────────────────────────────────────────────────
//
// POST /chat
// Authorization: Bearer <firebase_id_token>
// Body: { message: string, history: { role: "user"|"assistant", content: string }[] }
// Response: SSE stream of { type: "delta"|"tool_call"|"done", ... }

app.post('/chat', async (req, res) => {
  const uid = await resolveFirebaseToken(req.headers.authorization);
  if (!uid) {
    res.status(401).json({ error: 'Firebase ID token required' });
    return;
  }

  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid request body' });
    return;
  }
  const { message, history, thread_id } = parsed.data;

  const db = getDb();
  const userSnap = await db.collection('users').doc(uid).get();
  if (!userSnap.exists) {
    res.status(403).json({ error: 'No profile found for this user' });
    return;
  }
  const user = userSnap.data() as UserDocument | undefined;
  void user;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  try {
    for await (const event of orchestrateChat(uid, message, history, thread_id)) {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    }
  } catch (err) {
    res.write(`data: ${JSON.stringify({ type: 'error', message: (err as Error).message })}\n\n`);
  } finally {
    res.end();
  }
});

// ── Web draft commit endpoint ────────────────────────────────────────────────
//
// POST /drafts/:draftId/commit
// Authorization: Bearer <firebase_id_token>
// Returns the canonical log result plus draft metadata after a successful commit.

app.post('/drafts/:draftId/commit', async (req, res) => {
  const uid = await resolveFirebaseToken(req.headers.authorization);
  if (!uid) {
    res.status(401).json({ error: 'Firebase ID token required' });
    return;
  }

  const draftId = req.params.draftId;
  const domainDb = getDomainDb();
  const draft = await loadSessionDraft(domainDb, uid, draftId);
  if (!draft) {
    res.status(404).json({ ok: false, error_code: 'DRAFT_NOT_FOUND', message: 'Draft not found' });
    return;
  }

  const plan = buildCommitPlan({ draft });
  if (!plan.canCommit) {
    res.status(409).json({
      ok: false,
      error_code: 'DRAFT_NOT_COMMITTABLE',
      message: plan.reason
    });
    return;
  }

  const logInput = LogSessionSchema.parse(plan.payload);
  const result = await logSession(uid, `chat:${uid.slice(0, 8)}`, logInput, 'web_chat');
  if (!result.ok) {
    res.status(409).json(result);
    return;
  }

  await saveSessionDraft(domainDb, draftId, {
    ...draft,
    normalized_payload: plan.payload,
    status: 'committed',
    requires_review: false
  });

  res.status(200).json({
    ...result,
    draft_id: draftId,
    status: 'committed'
  });
});

// ── Health check ──────────────────────────────────────────────────────────────

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`MCP server listening on :${PORT}`);
});
