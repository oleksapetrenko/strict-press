import express from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { resolveToken } from './token.js';
import { registerReadTools } from './tools/read.js';
import { registerWriteTools, logSession, LogSessionSchema } from './tools/write.js';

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
    const status =
      result.error_code === 'DAY_NUM_COLLISION' ? 409 : 422;
    res.status(status).json(result);
    return;
  }

  res.status(200).json(result);
});

// ── Health check ──────────────────────────────────────────────────────────────

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`MCP server listening on :${PORT}`);
});
