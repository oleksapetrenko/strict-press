#!/usr/bin/env node
/**
 * Load normalized session dump (sessions-normalized.json) into Firestore.
 * Part of the AI re-normalization workflow:
 *   1. Claude processes Apple Journal HTML per scripts/NORMALIZATION_PROMPT.md → sessions-normalized.json
 *   2. load-dump.sh → this script → Firestore
 *
 * Usage:
 *   ts-node src/load-dump.ts \
 *     --project YOUR_PROJECT_ID \
 *     --key /path/to/service-account.json \
 *     --input sessions-normalized.json \
 *     --uid YOUR_FIREBASE_UID \
 *     --username YOUR_USERNAME \
 *     [--display-name "Your Name"] \
 *     [--dry-run]
 */
import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app';
import { getFirestore, Timestamp, type WriteBatch } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { SessionDocument, SessionLiftEntry, UserDocument, UsernameDocument } from '@strict-press/types';
import { buildLiftDocument, type LiftAccumulator } from './lift-state';
import { LIFT_DISPLAY_NAMES } from '@strict-press/protocol';

const VALID_LIFT_IDS = new Set(Object.keys(LIFT_DISPLAY_NAMES));
const BATCH_LIMIT = 400;

// ── Input types ───────────────────────────────────────────────────────────────

interface NormalizedLiftSet {
  weight_kg: number;
  reps: number;
}

interface NormalizedSession {
  day_num: number;
  date: string;
  pain_flag: boolean;
  spine_flag: boolean;
  warmup?: string | null;
  wod?: string | null;
  lifts: Record<string, { sets: NormalizedLiftSet[] }>;
}

// ── CLI args ──────────────────────────────────────────────────────────────────

interface Args {
  project: string;
  keyFile: string;
  inputFile: string;
  uid: string;
  username: string;
  displayName: string;
  dryRun: boolean;
}

function parseArgs(): Args {
  const argv = process.argv.slice(2);
  const get = (flag: string): string | undefined => {
    const i = argv.indexOf(flag);
    return i !== -1 ? argv[i + 1] : undefined;
  };
  const req = (flag: string): string => {
    const v = get(flag);
    if (!v) throw new Error(`Missing required flag: ${flag}`);
    return v;
  };
  return {
    project: req('--project'),
    keyFile: resolve(req('--key')),
    inputFile: resolve(req('--input')),
    uid: req('--uid'),
    username: req('--username'),
    displayName: get('--display-name') ?? req('--username'),
    dryRun: argv.includes('--dry-run'),
  };
}

// ── Batch helpers ─────────────────────────────────────────────────────────────

async function flush(batch: WriteBatch, count: number, dryRun: boolean): Promise<void> {
  if (dryRun) {
    console.log(`  [dry-run] would commit ${count} ops`);
    return;
  }
  await batch.commit();
  console.log(`  committed ${count} ops`);
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function loadDump(args: Args): Promise<void> {
  const rawJson = readFileSync(args.inputFile, 'utf8');
  const sessions = JSON.parse(rawJson) as NormalizedSession[];
  console.log(`Loaded ${sessions.length} sessions from ${args.inputFile}`);

  // Validate and filter lifts
  const unknownIds = new Set<string>();
  for (const session of sessions) {
    for (const liftId of Object.keys(session.lifts ?? {})) {
      if (!VALID_LIFT_IDS.has(liftId)) {
        unknownIds.add(liftId);
        delete session.lifts[liftId];
      }
    }
  }
  if (unknownIds.size > 0) {
    console.warn(`WARN: removed unknown lift IDs from input: ${[...unknownIds].join(', ')}`);
  }

  // Sort chronologically
  const sorted = [...sessions].sort((a, b) => a.day_num - b.day_num);

  // Dry run: summarize without touching Firestore
  if (args.dryRun) {
    const liftIdsFound = new Set<string>();
    for (const session of sorted) {
      const ids = Object.keys(session.lifts ?? {});
      ids.forEach(id => liftIdsFound.add(id));
      console.log(`  Day ${String(session.day_num).padStart(3)} (${session.date}): ${ids.length} lifts → ${ids.join(', ') || 'none'}`);
    }
    console.log('\n[DRY RUN] Nothing was written to Firestore.');
    console.log(`\nSessions : ${sorted.length}`);
    console.log(`Lift IDs : ${[...liftIdsFound].sort().join(', ') || 'none'}`);
    return;
  }

  const sa = JSON.parse(readFileSync(args.keyFile, 'utf8')) as ServiceAccount;
  initializeApp({ credential: cert(sa), projectId: args.project });
  const db = getFirestore();
  db.settings({ ignoreUndefinedProperties: true });
  const now = Timestamp.now();

  const liftAccumulators = new Map<string, LiftAccumulator>();
  const liftIdsWritten = new Set<string>();
  let batch = db.batch();
  let opCount = 0;

  for (const session of sorted) {
    const sessionDate = new Date(session.date);
    const sessionLifts: Record<string, SessionLiftEntry> = {};

    for (const [liftId, entry] of Object.entries(session.lifts ?? {})) {
      const validSets = (entry.sets ?? []).filter(s => s.weight_kg > 0);
      if (validSets.length === 0) continue;
      sessionLifts[liftId] = { sets: validSets };
      liftIdsWritten.add(liftId);

      // Accumulate for lift state rebuild
      let acc = liftAccumulators.get(liftId);
      if (!acc) {
        acc = { lift_id: liftId, sessions: [] };
        liftAccumulators.set(liftId, acc);
      }
      acc.sessions.push({
        day_num: session.day_num,
        date: Timestamp.fromDate(sessionDate),
        sets: validSets,
        pain_flag: session.pain_flag,
      });
    }

    const sessionDoc: SessionDocument = {
      day_num: session.day_num,
      date: Timestamp.fromDate(sessionDate),
      warmup: session.warmup ?? undefined,
      wod: session.wod ?? undefined,
      pain_flag: session.pain_flag,
      spine_flag: session.spine_flag,
      lifts: sessionLifts,
      source: 'ai_migration',
      created_at: Timestamp.fromDate(sessionDate),
      updated_at: now,
    };

    const sessionRef = db.collection('users').doc(args.uid).collection('sessions').doc(String(session.day_num));
    batch.set(sessionRef, sessionDoc);
    opCount++;

    if (opCount >= BATCH_LIMIT) {
      await flush(batch, opCount, args.dryRun);
      batch = db.batch();
      opCount = 0;
    }
  }

  // Rebuild all lift state documents from full session history
  for (const [liftId, acc] of liftAccumulators.entries()) {
    const liftDoc = buildLiftDocument(acc, now);
    const liftRef = db.collection('users').doc(args.uid).collection('lifts').doc(liftId);
    batch.set(liftRef, liftDoc);
    opCount++;
    if (opCount >= BATCH_LIMIT) {
      await flush(batch, opCount, args.dryRun);
      batch = db.batch();
      opCount = 0;
    }
  }

  // User profile (merge — preserves existing fields)
  const userDoc: Partial<UserDocument> & { created_at: Timestamp } = {
    uid: args.uid,
    username: args.username,
    display_name: args.displayName,
    email: '',
    language: 'uk',
    watch_vendors: [],
    settings: { pain_flag_hard_block: true, rule_strictness: 'strict' },
    created_at: now,
  };
  batch.set(db.collection('users').doc(args.uid), userDoc, { merge: true });
  opCount++;

  const usernameDoc: UsernameDocument = { uid: args.uid };
  batch.set(db.collection('usernames').doc(args.username), usernameDoc);
  opCount++;

  batch.set(db.collection('admins').doc(args.uid), { uid: args.uid, added_at: now, added_by: args.uid });
  opCount++;

  if (opCount > 0) await flush(batch, opCount, args.dryRun);

  console.log('');
  console.log(`Sessions written  : ${sorted.length}`);
  console.log(`Lift IDs written  : ${[...liftIdsWritten].sort().join(', ') || 'none'}`);
  console.log(`Lifts written     : ${liftAccumulators.size}`);
  console.log(`Uid               : ${args.uid}`);
  console.log(`Username reserved : ${args.username}`);
}

loadDump(parseArgs()).catch(err => { console.error(err); process.exit(1); });
