import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

export interface ParsedLift {
  raw_name: string;
  weight_kg: number;
  sets: Array<{ weight_kg: number; reps: number }>;
}

export interface ParsedSession {
  day_num: number;
  date: string;           // YYYY-MM-DD
  pain_flag: boolean;
  spine_flag: boolean;
  warmup?: string;
  wod?: string;
  strength_raw?: string;  // verbatim Силова section text
  lifts: ParsedLift[];
}

// ── Filename parsing ─────────────────────────────────────────────────────────

const FILENAME_RE = /^(\d{4}-\d{2}-\d{2})_CrossFit_День_(\d+)_/u;

export function isTrainingEntry(filename: string): boolean {
  return FILENAME_RE.test(filename) && filename.includes('CrossFit');
}

export function parseFilename(filename: string): { date: string; day_num: number; pain_flag: boolean; spine_flag: boolean } {
  const m = FILENAME_RE.exec(filename);
  if (!m) throw new Error(`Not a training entry filename: ${filename}`);
  return {
    date: m[1],
    day_num: parseInt(m[2], 10),
    pain_flag: filename.includes('💢'),
    spine_flag: filename.includes('🔙'),
  };
}

// ── HTML text extraction ──────────────────────────────────────────────────────

const SECTION_HEADERS = new Set([
  'Розминка',
  'Силова', 'Силова частина',
  'Рутина', 'CrossFit', 'CrossFit Рутина', 'WOD',
  'AMRAP',
]);

const DATE_DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

function extractText(html: string): string[] {
  // Strip all HTML tags, decode basic entities
  const noTags = html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');

  return noTags
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 1 && !/^[_\s]+$/.test(l));
}

// ── Section splitter ──────────────────────────────────────────────────────────

type Section = 'warmup' | 'strength' | 'wod' | 'none';

function classifyHeader(line: string): Section | null {
  const t = line.trim();
  if (t === 'Розминка') return 'warmup';
  if (t === 'Силова' || t === 'Силова частина') return 'strength';
  if (['Рутина', 'CrossFit', 'CrossFit Рутина', 'WOD', 'AMRAP'].includes(t)) return 'wod';
  return null;
}

// ── Lift line parser ──────────────────────────────────────────────────────────

const WEIGHT_RE = /(\d+(?:[,\.]\d+)?)\s*кг/iu;
const REPS_SET_RE = /\((\d+(?:[- ]\d+)+)\)/u;         // (11-6-4) or (15 5)
const REPS_TOTAL_RE = /(\d+)\s*ра[зз][іи]?/iu;        // 10 разів / 10 раз

export function parseSets(weight: number, line: string): Array<{ weight_kg: number; reps: number }> {
  // Try set breakdown (11-6-4)
  const setMatch = REPS_SET_RE.exec(line);
  if (setMatch) {
    const reps = setMatch[1].split(/[-\s]+/).map(Number).filter(n => n > 0);
    return reps.map(r => ({ weight_kg: weight, reps: r }));
  }
  // Try total reps
  const totalMatch = REPS_TOTAL_RE.exec(line);
  if (totalMatch) {
    return [{ weight_kg: weight, reps: parseInt(totalMatch[1], 10) }];
  }
  // Weight only — record as 1 set with 0 reps (unknown)
  return [{ weight_kg: weight, reps: 0 }];
}

export function extractLifts(strengthLines: string[]): ParsedLift[] {
  const lifts: ParsedLift[] = [];
  let pendingName: string | null = null;

  for (const line of strengthLines) {
    const weightMatch = WEIGHT_RE.exec(line);
    if (!weightMatch) {
      // Skip: standalone rep annotations like (10), (5-5-5), or pure digit/symbol lines
      if (/^\([\d\s\-]+\)$/.test(line)) continue;
      if (/^[\d\-\s]+$/.test(line)) continue;
      // No weight on this line — might be a name-only line (split lift name).
      // Reject lines starting with digits (rep counts like "80 медбол", "8 взяття…").
      // Digit-leading lines also invalidate any pending name set by an earlier line.
      if (line.length > 2 && !SECTION_HEADERS.has(line) && !/^\d/.test(line)) {
        pendingName = line;
      } else if (/^\d/.test(line)) {
        pendingName = null;
      }
      continue;
    }

    const rawKg = weightMatch[1].replace(',', '.');
    const weight = parseFloat(rawKg);

    // Determine name: English in parens preferred (also checked inside pendingName),
    // then full pendingName, then text before weight.
    const englishMatch = /\(([A-Za-z][^)]+)\)/u.exec(line);
    const pendingEnglish = pendingName
      ? (/\(([A-Za-z][^)]+)\)/u.exec(pendingName)?.[1].replace(/\./g, '').trim() ?? null)
      : null;
    const beforeWeight = line
      .slice(0, weightMatch.index)
      .replace(/[:()\-\.–—]/g, ' ')
      .replace(/^\d+\s+/, '')
      .trim();
    const name = englishMatch
      ? englishMatch[1].replace(/\./g, '').trim()
      : pendingEnglish ?? pendingName ?? beforeWeight;

    // Skip if name resolved to something that's clearly garbage (only underscores/digits)
    if (!name || /^[_\d\s]+$/.test(name)) {
      pendingName = null;
      continue;
    }

    lifts.push({
      raw_name: name,
      weight_kg: weight,
      sets: parseSets(weight, line),
    });
    pendingName = null;
  }

  return lifts;
}

// ── Main parser ───────────────────────────────────────────────────────────────

export function parseJournalEntry(filePath: string): ParsedSession {
  const filename = basename(filePath);
  const { date, day_num, pain_flag, spine_flag } = parseFilename(filename);

  const html = readFileSync(filePath, 'utf8');
  const allLines = extractText(html);

  // Find start: first line containing a weekday name
  const startIdx = allLines.findIndex(l => DATE_DAYS.some(d => l.startsWith(d)));
  const bodyLines = startIdx >= 0 ? allLines.slice(startIdx + 2) : []; // skip date + title lines

  const sections: Record<Section, string[]> = { warmup: [], strength: [], wod: [], none: [] };
  let current: Section = 'none';

  for (const line of bodyLines) {
    const header = classifyHeader(line);
    if (header) {
      current = header;
      continue;
    }
    sections[current].push(line);
  }

  const warmupText = sections.warmup.join('\n').trim() || undefined;
  const wodText = sections.wod.join('\n').trim() || undefined;
  const strengthRaw = sections.strength.join('\n').trim() || undefined;
  const lifts = extractLifts(sections.strength);

  return { day_num, date, pain_flag, spine_flag, warmup: warmupText, wod: wodText, strength_raw: strengthRaw, lifts };
}
