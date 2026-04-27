# Training Session Normalization Task

## Goal

Process `sessions-raw.json` (229 training sessions extracted from Apple Journal HTML export)
and produce `sessions-normalized.json` with each session's strength lifts normalized to
canonical lift IDs.

Run `./export-sessions.sh` first to generate `sessions-raw.json`.

---

## Input Format

Each session in `sessions-raw.json`:

```json
{
  "day_num": 42,
  "date": "2024-01-15",
  "pain_flag": false,
  "spine_flag": false,
  "warmup": "...",
  "wod": "...",
  "strength_raw": "Присідання 80 кг (5-5-5)\nСтанова 100 кг (3-3-3)",
  "static_lifts": [
    { "raw_name": "Back Squat", "weight_kg": 80, "sets": [...] }
  ]
}
```

- `strength_raw` — verbatim strength section text to normalize (may be null if no strength work)
- `static_lifts` — what the basic static parser already extracted (use as a reference / starting point, but correct errors — it often misses multi-weight sets and can't resolve all Ukrainian names)

---

## Canonical Lift IDs

Map all exercise names to **exactly one** of these IDs:

| ID | Ukrainian aliases | English aliases |
|---|---|---|
| `back_squat` | присідання, присідання спина, присідання зі штангою | back squat, squat |
| `deadlift` | станова, станова тяга, тяга | deadlift, dead lift |
| `bench_press` | жим на лавці, жим лежачи, жим штанги на лавці | bench press, bench, жим |
| `overhead_press` | жим стоячи, жим над головою, оверхед | shoulder press, overhead press, ohp, strict press, press (standing) |
| `front_squat` | фронтальні присідання, присідання зі штангою на грудях, фронтальне присідання | front squat |
| `overhead_squat` | присідання над головою | overhead squat, ovh, ohs |
| `pull_up` | підтягування | pull-up, pull up, pullup, chin-up, weighted pull-up |
| `clean` | поштовх, взяття та поштовх, взяття і поштовх | clean, power clean, hang clean, clean and jerk |
| `snatch` | ривок | snatch, power snatch, hang snatch |
| `romanian_deadlift` | румунська тяга | rdl, romanian deadlift |
| `glute_ham_raise` | — | ghd, ghd situp, ghd sit-up, glute ham raise, glute ham developer |

**Do not invent new IDs.** If you cannot match an exercise to the list above, skip it.

---

## Format Rules

### 1. Simple rep breakdown
```
Присідання 80 кг (5-5-5)
```
→ `back_squat`: `[{weight_kg: 80, reps: 5}, {weight_kg: 80, reps: 5}, {weight_kg: 80, reps: 5}]`

### 2. Multi-weight format (`::` separator)
```
88 кг (3) :: 92 кг (2) :: 96 кг (1)
```
→ three separate sets: `[{weight_kg: 88, reps: 3}, {weight_kg: 92, reps: 2}, {weight_kg: 96, reps: 1}]`

> **Note:** The static parser only captures the first weight in multi-weight lines. You must expand all of them.

### 3. Rep breakdown with dash
```
80 кг (11-6-4)
```
→ `[{weight_kg: 80, reps: 11}, {weight_kg: 80, reps: 6}, {weight_kg: 80, reps: 4}]`

### 4. Total reps
```
70 кг 10 разів   /   70 кг 10 раз
```
→ `[{weight_kg: 70, reps: 10}]`

### 5. Weight only
```
90 кг
```
→ `[{weight_kg: 90, reps: 0}]`

### 6. Name on previous line
If a lift name is on one line and the weight is on the next line, they belong together:
```
Фронтальні присідання
80 кг (8-6-4)
```
→ `front_squat`: three sets at 80 kg

---

## What to Include
- Any exercise with an explicit **кг** (kilogram) weight
- GHD / glute ham raise if it has a kg weight — this is real training data

## What to Skip
- WOD / conditioning (box jumps, burpees, rowing, running, double-unders, rope climbs, etc.)
- Bodyweight movements without added kg
- Timed exercises without kg (planks, L-sit, etc.)
- Warm-up notes
- Anything without an explicit kg weight

---

## Output Format

Write `sessions-normalized.json` as a JSON array.  
**Every session must appear**, even those with no strength work (`lifts: {}`).  
Preserve `warmup` and `wod` as-is from the input.

```json
[
  {
    "day_num": 42,
    "date": "2024-01-15",
    "pain_flag": false,
    "spine_flag": false,
    "warmup": "...",
    "wod": "...",
    "lifts": {
      "back_squat": {
        "sets": [
          {"weight_kg": 80, "reps": 5},
          {"weight_kg": 80, "reps": 5},
          {"weight_kg": 80, "reps": 5}
        ]
      },
      "deadlift": {
        "sets": [
          {"weight_kg": 100, "reps": 3},
          {"weight_kg": 100, "reps": 3},
          {"weight_kg": 100, "reps": 3}
        ]
      }
    }
  },
  {
    "day_num": 43,
    "date": "2024-01-17",
    "pain_flag": false,
    "spine_flag": false,
    "warmup": null,
    "wod": "...",
    "lifts": {}
  }
]
```

---

## Processing Steps

1. Read `sessions-raw.json`
2. For each session:
   - If `strength_raw` is null → output `lifts: {}`
   - If `strength_raw` is present → parse it using the rules above; use `static_lifts` as a reference baseline but correct multi-weight lines and unresolved Ukrainian names
3. Write the complete array to `sessions-normalized.json`
