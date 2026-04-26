import express from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { resolveToken } from './token.js';
import { registerReadTools } from './tools/read.js';
import { registerWriteTools } from './tools/write.js';

const app = express();
app.use(express.json());

const PORT = parseInt(process.env.PORT ?? '8080', 10);

app.all('/u/:token', async (req, res) => {
  const token = req.params.token;
  const uid = await resolveToken(token);

  if (!uid) {
    res.status(401).json({ error: 'Invalid or revoked MCP token.' });
    return;
  }

  const server = new McpServer({
    name: 'strict-press',
    version: '1.0.0',
  });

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

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`MCP server listening on :${PORT}`);
});
