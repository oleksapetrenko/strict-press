import { describe, it, expect } from 'vitest';
import {
  isTrainingEntry,
  parseFilename,
  parseSets,
  extractLifts,
} from '../src/html-parser';

// ── isTrainingEntry ───────────────────────────────────────────────────────────

describe('isTrainingEntry', () => {
  it('matches a standard training filename', () => {
    expect(isTrainingEntry('2024-01-15_CrossFit_День_42_SomeTitle.html')).toBe(true);
  });

  it('matches a filename with pain emoji', () => {
    expect(isTrainingEntry('2024-03-01_CrossFit_День_88_Title💢.html')).toBe(true);
  });

  it('matches a filename with spine emoji', () => {
    expect(isTrainingEntry('2024-05-10_CrossFit_День_120_Title🔙.html')).toBe(true);
  });

  it('rejects a non-training filename', () => {
    expect(isTrainingEntry('2024-01-15_Note_SomeOther.html')).toBe(false);
  });

  it('rejects a filename without the date prefix', () => {
    expect(isTrainingEntry('CrossFit_День_42.html')).toBe(false);
  });

  it('rejects when day_num is not followed by underscore', () => {
    // FILENAME_RE requires _\d+_ — "День_42.jpg" has no trailing _, so false
    expect(isTrainingEntry('2024-01-15_CrossFit_День_42.jpg')).toBe(false);
  });
});

// ── parseFilename ─────────────────────────────────────────────────────────────

describe('parseFilename', () => {
  it('extracts date, day_num, and no flags from a plain filename', () => {
    const result = parseFilename('2024-01-15_CrossFit_День_42_Title.html');
    expect(result.date).toBe('2024-01-15');
    expect(result.day_num).toBe(42);
    expect(result.pain_flag).toBe(false);
    expect(result.spine_flag).toBe(false);
  });

  it('detects pain emoji 💢', () => {
    const result = parseFilename('2024-03-01_CrossFit_День_88_Title💢.html');
    expect(result.pain_flag).toBe(true);
    expect(result.spine_flag).toBe(false);
  });

  it('detects spine emoji 🔙', () => {
    const result = parseFilename('2024-05-10_CrossFit_День_120_Title🔙.html');
    expect(result.spine_flag).toBe(true);
    expect(result.pain_flag).toBe(false);
  });

  it('detects both flags', () => {
    const result = parseFilename('2024-05-10_CrossFit_День_120_Title💢🔙.html');
    expect(result.pain_flag).toBe(true);
    expect(result.spine_flag).toBe(true);
  });

  it('parses large day numbers', () => {
    const result = parseFilename('2025-11-20_CrossFit_День_229_Final.html');
    expect(result.day_num).toBe(229);
    expect(result.date).toBe('2025-11-20');
  });

  it('throws on a non-training filename', () => {
    expect(() => parseFilename('SomeOtherFile.html')).toThrow('Not a training entry filename');
  });
});

// ── parseSets ─────────────────────────────────────────────────────────────────

describe('parseSets', () => {
  it('parses dash-separated rep breakdown (11-6-4)', () => {
    const result = parseSets(80, 'Присідання 80 кг (11-6-4)');
    expect(result).toEqual([
      { weight_kg: 80, reps: 11 },
      { weight_kg: 80, reps: 6 },
      { weight_kg: 80, reps: 4 },
    ]);
  });

  it('parses space-separated rep breakdown (15 5)', () => {
    const result = parseSets(60, 'Bench press 60 кг (15 5)');
    expect(result).toEqual([
      { weight_kg: 60, reps: 15 },
      { weight_kg: 60, reps: 5 },
    ]);
  });

  it('parses Ukrainian total reps — "разів"', () => {
    const result = parseSets(70, 'Станова 70 кг 10 разів');
    expect(result).toEqual([{ weight_kg: 70, reps: 10 }]);
  });

  it('parses Ukrainian total reps — "разу"', () => {
    const result = parseSets(100, 'Жим 100 кг 3 разу');
    expect(result).toEqual([{ weight_kg: 100, reps: 3 }]);
  });

  it('falls back to 0 reps when no rep info present', () => {
    const result = parseSets(90, 'Жим стоячи 90 кг');
    expect(result).toEqual([{ weight_kg: 90, reps: 0 }]);
  });

  it('ignores zero-rep entries in breakdown', () => {
    const result = parseSets(80, 'Вправа 80 кг (10-0-5)');
    expect(result).toEqual([
      { weight_kg: 80, reps: 10 },
      { weight_kg: 80, reps: 5 },
    ]);
  });

  it('falls back to 0 reps for single number in parens (10) — no separator', () => {
    // REPS_SET_RE requires at least one [-\s] separator; (10) alone does not match
    const result = parseSets(50, 'OHP 50 кг (10)');
    expect(result).toEqual([{ weight_kg: 50, reps: 0 }]);
  });
});

// ── extractLifts ──────────────────────────────────────────────────────────────

describe('extractLifts', () => {
  it('extracts a single lift from strength lines', () => {
    const lines = ['Присідання (Back Squat) 80 кг (5-5-5)'];
    const lifts = extractLifts(lines);
    expect(lifts).toHaveLength(1);
    expect(lifts[0].raw_name).toBe('Back Squat');
    expect(lifts[0].weight_kg).toBe(80);
    expect(lifts[0].sets).toEqual([
      { weight_kg: 80, reps: 5 },
      { weight_kg: 80, reps: 5 },
      { weight_kg: 80, reps: 5 },
    ]);
  });

  it('uses text before the weight as name (not the stripped remainder)', () => {
    const lines = ['Станова 100 кг 5 разів'];
    const lifts = extractLifts(lines);
    expect(lifts).toHaveLength(1);
    expect(lifts[0].raw_name).toBe('Станова');
    expect(lifts[0].weight_kg).toBe(100);
  });

  it('handles continuation line — name on previous line, weight on next', () => {
    const lines = ['Присідання зі штангою на грудях', '80 кг (8-6-4)'];
    const lifts = extractLifts(lines);
    expect(lifts).toHaveLength(1);
    expect(lifts[0].raw_name).toBe('Присідання зі штангою на грудях');
    expect(lifts[0].weight_kg).toBe(80);
    expect(lifts[0].sets).toHaveLength(3);
  });

  it('extracts multiple lifts', () => {
    const lines = [
      'Присідання (Back Squat) 80 кг (10-8-6)',
      'Жим лежачи (Bench Press) 60 кг (10-10)',
    ];
    const lifts = extractLifts(lines);
    expect(lifts).toHaveLength(2);
    expect(lifts[0].raw_name).toBe('Back Squat');
    expect(lifts[1].raw_name).toBe('Bench Press');
  });

  it('returns empty array for lines with no weight info', () => {
    const lifts = extractLifts(['Просто текст без ваги', 'Ще один рядок']);
    expect(lifts).toHaveLength(0);
  });

  it('parses comma decimal weight (80,5 кг)', () => {
    const lines = ['Deadlift 80,5 кг 5 разів'];
    const lifts = extractLifts(lines);
    expect(lifts[0].weight_kg).toBe(80.5);
  });

  it('parses dot decimal weight (82.5 кг)', () => {
    const lines = ['OHP (Overhead Press) 82.5 кг (5-5-5)'];
    const lifts = extractLifts(lines);
    expect(lifts[0].weight_kg).toBe(82.5);
  });

  it('strips trailing rep-target annotation from inline lift line', () => {
    // "Жим штанги на лавці: 70 кг 10 разів" — name is before the weight, not after
    const lines = ['Жим штанги на лавці: 70 кг 10 разів'];
    const lifts = extractLifts(lines);
    expect(lifts).toHaveLength(1);
    expect(lifts[0].raw_name).toBe('Жим штанги на лавці');
    expect(lifts[0].weight_kg).toBe(70);
  });

  it('extracts name before en-dash in multi-weight format', () => {
    // "Присідання Спина – 88 кг (3) :: 92 кг (2) :: 96 кг (1)"
    const lines = ['Присідання Спина – 88 кг (3) :: 92 кг (2) :: 96 кг (1)'];
    const lifts = extractLifts(lines);
    expect(lifts).toHaveLength(1);
    expect(lifts[0].raw_name).toBe('Присідання Спина');
    expect(lifts[0].weight_kg).toBe(88);
  });

  it('skips lift when weight appears at line start (note line)', () => {
    // "90 кг розминка, перевантажив мʼяз" — weight-first lines are notes, not exercises
    const lines = ['90 кг розминка, перевантажив мʼяз'];
    const lifts = extractLifts(lines);
    expect(lifts).toHaveLength(0);
  });

  it('does not use a digit-leading line as pending name', () => {
    // "80 медбол" is a WOD annotation (rep count + modality), not an exercise name
    const lines = ['80 медбол', '60 кг 5 разів'];
    const lifts = extractLifts(lines);
    expect(lifts).toHaveLength(0);
  });

  it('strips leading rep-count digit from name extracted before weight', () => {
    // "8 взяття та поштовх 60 кг" — "8" is a rep count, name is "взяття та поштовх"
    const lines = ['8 взяття та поштовх 60 кг'];
    const lifts = extractLifts(lines);
    expect(lifts).toHaveLength(1);
    expect(lifts[0].raw_name).toBe('взяття та поштовх');
    expect(lifts[0].weight_kg).toBe(60);
  });

  it('extracts English name from parens in a span-split pending name line', () => {
    // HTML spans split "Фронтальні присідання, на груд (Front Squat). 55 кг (15-5)"
    // into two lines; English name in parens must be extracted from pendingName
    const lines = ['Фронтальні присідання, на груд (Front Squat).', '55 кг (15-5)'];
    const lifts = extractLifts(lines);
    expect(lifts).toHaveLength(1);
    expect(lifts[0].raw_name).toBe('Front Squat');
    expect(lifts[0].weight_kg).toBe(55);
  });

  it('extracts English name from parens-only pending name line', () => {
    // "(Shoulder Press)." as standalone line before weight
    const lines = ['(Shoulder Press).', '60 кг (3-3-3)'];
    const lifts = extractLifts(lines);
    expect(lifts).toHaveLength(1);
    expect(lifts[0].raw_name).toBe('Shoulder Press');
    expect(lifts[0].weight_kg).toBe(60);
  });

  it('clears pending name when a digit-leading line intervenes', () => {
    // "TC 16 хв" sets pendingName; "80 медбол" (digit-leading) must invalidate it
    // so "8 взяття та поштовх 60 кг" falls back to beforeWeight extraction
    const lines = ['TC 16 хв', '80 медбол', '8 взяття та поштовх 60 кг'];
    const lifts = extractLifts(lines);
    expect(lifts).toHaveLength(1);
    expect(lifts[0].raw_name).toBe('взяття та поштовх');
  });
});
