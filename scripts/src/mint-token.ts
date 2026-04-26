#!/usr/bin/env node
/**
 * Mints a new MCP token for a user and writes it to /mcp_tokens/{token}.
 *
 * Usage:
 *   ts-node src/mint-token.ts \
 *     --project training-log-dev-1e0a4 \
 *     --key /path/to/service-account.json \
 *     --uid YOUR_FIREBASE_UID \
 *     [--base-url https://strict-press-mcp-xxxx-ew.a.run.app]
 *
 * Defaults to http://localhost:8080 if --base-url is omitted (local dev).
 */
import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomBytes } from 'node:crypto';

const argv = process.argv.slice(2);
const get = (f: string) => { const i = argv.indexOf(f); return i !== -1 ? argv[i + 1] : undefined; };
const req = (f: string) => { const v = get(f); if (!v) throw new Error(`Missing: ${f}`); return v; };

const project  = req('--project');
const keyFile  = resolve(req('--key'));
const uid      = req('--uid');
const baseUrl  = (get('--base-url') ?? 'http://localhost:8080').replace(/\/$/, '');

const sa = JSON.parse(readFileSync(keyFile, 'utf8')) as ServiceAccount;
initializeApp({ credential: cert(sa), projectId: project });
const db = getFirestore();

const token = randomBytes(32).toString('base64url');
const now   = Timestamp.now();

async function main() {
  await db.collection('mcp_tokens').doc(token).set({
    uid,
    issued_at:    now,
    last_used_at: null,
    rotated_at:   null,
  });

  const url = `${baseUrl}/u/${token}`;

  console.log(`\nToken minted for uid: ${uid}`);
  console.log(`MCP URL: ${url}`);
  console.log(`\nPaste into ~/Library/Application Support/Claude/claude_desktop_config.json:\n`);
  console.log(JSON.stringify({
    mcpServers: {
      'strict-press': { url },
    },
  }, null, 2));
  console.log(`\nKeep the token secret — it grants full write access to your training data.`);
}

main().catch(err => { console.error(err); process.exit(1); });
