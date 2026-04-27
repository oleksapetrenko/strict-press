#!/usr/bin/env node
/**
 * Migration script: Apple Journal HTML export → Firestore
 *
 * Usage:
 *   ts-node src/migrate.ts \
 *     --project YOUR_PROJECT_ID \
 *     --key /path/to/service-account.json \
 *     --input-dir /path/to/AppleJournalEntries/Entries \
 *     --uid YOUR_FIREBASE_UID \
 *     --username YOUR_USERNAME \
 *     [--display-name "Your Name"] \
 *     [--dry-run]
 */
import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app';
import { getFirestore, Timestamp, type WriteBatch } from 'firebase-admin/firestore';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { SessionDocument, SessionLiftEntry, UserDocument, UsernameDocument } from '@strict-press/types';
import { parseJournalEntry, isTrainingEntry } from './html-parser';
import { resolveCanonicalLiftId } from './aliases';
import { buildLiftDocument, type LiftAccumulator } from './lift-state';

interface Args {
  project: string;
  keyFile: string;
  inputDir: string;
  uid: string;
  username: string;
  displayName: string;
  dryRun: boolean;
}

function parseArgs(): Args {
  const argv = process.argv.slice(2);
  const get = (flag: string) => { const i = argv.indexOf(flag); return i !== -1 ? argv[i + 1] : undefined; };
  const req = (flag: string) => { const v = get(flag); if (!v) throw new Error(`Missing required: ${flag}`); return v; };
  return {
    project: req('--project'),
    keyFile: resolve(req('--key')),
    inputDir: resolve(req('--input-dir')),
    uid: req('--uid'),
    username: req('--username'),
    displayName: get('--display-name') ?? req('--username'),
    dryRun: argv.includes('--dry-run'),
  };
}

async function flush(batch: WriteBatch, count: number, dryRun: boolean): Promise<void> {
  if (dryRun) {
    console.log(`  [dry-run] would commit ${count} ops`);
    return;
  }
  await batch.commit();
  console.log(`  committed ${count} ops`);
}

async function migrate(args: Args): Promise<void> {
  const sa = JSON.parse(readFileSync(args.keyFile, 'utf8')) as ServiceAccount;
  initializeApp({ credential: cert(sa), projectId: args.project });
  const db = getFirestore();
  db.settings({ ignoreUndefinedProperties: true });
  const now = Timestamp.now();

  // Collect all training HTML files
  const allFiles = readdirSync(args.inputDir);
  const trainingFiles = allFiles.filter(f => isTrainingEntry(f)).sort();
  console.log(`Found ${trainingFiles.length} training entries in ${args.inputDir}`);

  const liftAccumulators = new Map<string, LiftAccumulator>();
  const unknownLifts = new Set<string>();
  const BATCH_LIMIT = 400;
  let batch = db.batch();
  let opCount = 0;

  for (const filename of trainingFiles) {
    const filePath = join(args.inputDir, filename);
    const parsed = parseJournalEntry(filePath);

    // Build lifts map for the session document
    const sessionLifts: Record<string, SessionLiftEntry> = {};
    for (const lift of parsed.lifts) {
      const canonicalId = resolveCanonicalLiftId(lift.raw_name);
      if (!Object.keys(sessionLifts).includes(canonicalId) && lift.sets.length > 0) {
        sessionLifts[canonicalId] = {
          sets: lift.sets,
          pain_noted: parsed.pain_flag,
          override: false,
        };
      }
      // Track unknown canonical IDs (not in aliases map)
      if (!lift.raw_name.match(/^[a-z_]+$/) && canonicalId === lift.raw_name.toLowerCase().replace(/\s+/g, '_')) {
        unknownLifts.add(`${lift.raw_name} → ${canonicalId}`);
      }
      // Accumulate lift state
      let acc = liftAccumulators.get(canonicalId);
      if (!acc) { acc = { lift_id: canonicalId, sessions: [] }; liftAccumulators.set(canonicalId, acc); }
      acc.sessions.push({
        day_num: parsed.day_num,
        date: Timestamp.fromDate(new Date(parsed.date)),
        sets: lift.sets,
        pain_flag: parsed.pain_flag,
      });
    }

    const sessionDoc: SessionDocument = {
      day_num: parsed.day_num,
      date: Timestamp.fromDate(new Date(parsed.date)),
      warmup: parsed.warmup,
      wod: [parsed.wod, parsed.strength_raw].filter(Boolean).join('\n\n---\n\n') || undefined,
      pain_flag: parsed.pain_flag,
      spine_flag: parsed.spine_flag,
      lifts: sessionLifts,
      source: 'migration',
      created_at: Timestamp.fromDate(new Date(parsed.date)),
      updated_at: now,
    };

    const sessionRef = db.collection('users').doc(args.uid).collection('sessions').doc(String(parsed.day_num));
    batch.set(sessionRef, sessionDoc);
    opCount++;

    if (opCount >= BATCH_LIMIT) {
      await flush(batch, opCount, args.dryRun);
      batch = db.batch(); opCount = 0;
    }
  }

  // Write lift documents
  for (const [liftId, acc] of liftAccumulators.entries()) {
    const liftDoc = buildLiftDocument(acc, now);
    const liftRef = db.collection('users').doc(args.uid).collection('lifts').doc(liftId);
    batch.set(liftRef, liftDoc);
    opCount++;
    if (opCount >= BATCH_LIMIT) {
      await flush(batch, opCount, args.dryRun);
      batch = db.batch(); opCount = 0;
    }
  }

  // User profile skeleton (merge so it doesn't overwrite existing fields)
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

  // Reserve username
  const usernameDoc: UsernameDocument = { uid: args.uid };
  batch.set(db.collection('usernames').doc(args.username), usernameDoc);
  opCount++;

  // Bootstrap admin
  batch.set(db.collection('admins').doc(args.uid), { uid: args.uid, added_at: now, added_by: args.uid });
  opCount++;

  if (opCount > 0) await flush(batch, opCount, args.dryRun);

  console.log('');
  console.log(`Sessions written  : ${trainingFiles.length}`);
  console.log(`Lifts written     : ${liftAccumulators.size}`);
  console.log(`Lift IDs          : ${[...liftAccumulators.keys()].join(', ')}`);
  console.log(`Uid               : ${args.uid}`);
  console.log(`Username reserved : ${args.username}`);
  if (unknownLifts.size > 0) {
    console.log(`\nWARN — unrecognised lift names (add to aliases.ts if needed):`);
    for (const u of unknownLifts) console.log(`  ${u}`);
  }
  if (args.dryRun) console.log('\n[DRY RUN] Nothing was written to Firestore.');
}

migrate(parseArgs()).catch(err => { console.error(err); process.exit(1); });
