#!/usr/bin/env node
/**
 * Mints a new MCP token for a user and writes it to /mcp_tokens/{token}.
 *
 * Usage:
 *   ts-node src/mint-token.ts \
 *     --project training-log-dev-1e0a4 \
 *     --key /path/to/service-account.json \
 *     --uid YOUR_FIREBASE_UID
 */
import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomBytes } from 'node:crypto';

const argv = process.argv.slice(2);
const get = (f: string) => { const i = argv.indexOf(f); return i !== -1 ? argv[i + 1] : undefined; };
const req = (f: string) => { const v = get(f); if (!v) throw new Error(`Missing: ${f}`); return v; };

const project = req('--project');
const keyFile = resolve(req('--key'));
const uid = req('--uid');

const sa = JSON.parse(readFileSync(keyFile, 'utf8')) as ServiceAccount;
initializeApp({ credential: cert(sa), projectId: project });
const db = getFirestore();

const token = randomBytes(32).toString('base64url');
const now = Timestamp.now();

async function main() {
  await db.collection('mcp_tokens').doc(token).set({
    uid,
    issued_at: now,
    last_used_at: null,
    rotated_at: null,
  });

  console.log(`Token minted for uid: ${uid}`);
  console.log(`\nAdd this to your Claude Desktop MCP config:`);
  console.log(`  URL: http://localhost:8080/u/${token}`);
  console.log(`\nToken (keep secret): ${token}`);
}

main().catch(err => { console.error(err); process.exit(1); });
