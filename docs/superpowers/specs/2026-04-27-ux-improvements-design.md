# UX Improvements Design
**Date:** 2026-04-27
**Status:** Approved
**Scope:** Navigation consistency · Mobile responsiveness · Page flows & CTAs · Visual polish

---

## 1. Design Tokens — Theme Update

Replace the current near-black palette with a medium-grey base. All tokens live in `packages/web/src/routes/+layout.svelte` `:root`.

| Token | Old value | New value |
|---|---|---|
| `--color-bg` | `#0f0f0f` | `#2a2a2a` |
| `--color-surface` | `#1a1a1a` | `#252525` |
| `--color-border` | `#2a2a2a` | `#3d3d3d` |
| `--color-text` | `#e8e8e8` | `#f0f0f0` |
| `--color-muted` | `#888` | `#888` (unchanged) |
| `--color-accent` | `#e8b84b` | `#e8b84b` (unchanged) |
| `--color-brand` | _(new)_ | `#e8b84b` |

**Hardcoded hex removal:** `routes/+page.svelte` (public landing) and `routes/log/+page.svelte` currently use raw hex strings (`#0a0a0a`, `#7c6fff`, `#1a1a1a`, `#2a2a2a`). All must be replaced with `var(--color-*)` tokens. The purple `#7c6fff` is only used on the public landing brand wordmark — replace with `var(--color-brand)`.

**No emoji or UTF icons** anywhere in the UI. Text labels only on all buttons, badges, nav items, and tab bars.

---

## 2. Navigation

### 2.1 AppNav — desktop (≥ 640px)

Single top bar used on every authenticated page without exception.

```
Home  ·  Today  ·  Sessions  ·  Lifts        + Log  |  ● Alex  Sign out
```

- Links: **Home** (`/`) · **Today** (`/today`) · **Sessions** (`/sessions`) · **Lifts** (`/lifts`)
- Right side: `+ Log` (gold, `var(--color-accent)`) · vertical divider · avatar (26 px circle, photo or initials) · display name · Sign out button
- Active link: `var(--color-text)` weight 600. Inactive: `var(--color-muted)`.
- `+ Log` is always gold regardless of active state.

### 2.2 AppNav — mobile (< 640px)

Two-part layout replaces the single bar:

**Top strip** (always visible):
```
STRICT PRESS                    [avatar]  Sign out
```
- Brand wordmark left, avatar + Sign out right.
- No nav links in the top strip.

**Bottom tab bar** (fixed, above safe-area inset):
```
 Home    Today     +     Sessions   Lifts
```
- 5 tabs. The `+` (Log) tab has a raised circular gold button (36 px, `var(--color-accent)`).
- Text labels only — no emoji, no icons.
- Active tab label: `var(--color-accent)`. Inactive: `var(--color-muted)`.
- Background `var(--color-surface)`, top border `var(--color-border)`.
- Page content must have `padding-bottom: 72px` on mobile to clear the fixed bar.

### 2.3 Detail pages — AppNav + breadcrumb

`routes/sessions/[day_num]/+page.svelte` and `routes/lifts/[lift_id]/+page.svelte` currently use hand-rolled `<nav>` elements. Both are replaced with `<AppNav>` plus a breadcrumb row immediately below the nav:

```
← Sessions / Day 229          (session detail)
← Lifts / Back Squat          (lift detail)
```

- Breadcrumb row: `background: var(--color-surface)`, `border-bottom: 1px solid var(--color-border)`, `padding: 8px 20px`, `font-size: 12px`, `color: var(--color-muted)`.
- `←` is a plain text link back to the parent list page.
- Active nav item on detail pages highlights the parent section (Lifts for lift detail, Sessions for session detail).

### 2.4 Routing — no deletions

`/today` is kept as a standalone page. **Today** is added back to `AppNav` links. `/` remains the home dashboard. No routes are removed.

---

## 3. Surface Treatment

Two surface patterns, used consistently:

**Outline card** — for hero / primary content blocks (today's session card, active program card):
- `border: 1px solid var(--color-border)`
- `border-radius: var(--radius)` (8px)
- `background: transparent`
- `padding: 14px`

**Divider rows** — for all list content (lifts list, sessions list, recent sessions on home, aliases):
- No background, no border-radius
- `border-bottom: 1px solid var(--color-border)` on each row except the last
- `padding: 9px 0`

---

## 4. Page Flows & CTAs

### 4.1 Today page (`/today`)

**When `!isToday`** (no session logged today):
- Add `Log today →` button inline in the session meta row (right-aligned, `var(--color-accent)` background, links to `/log`).
- The "No session today" badge stays.

**Lift chips** in the session card become anchor links to `/lifts/[lift_id]`.

**Bug fix:** Remove duplicate `font-size: 1rem` on `h2` (line 193) — keep only `0.75rem`.

### 4.2 Lift detail (`/lifts/[lift_id]`)

Add `Log session →` button in the page header, right-aligned next to the lift name. Links to `/log`. Style: `var(--color-accent)` background, dark text, `font-weight: 700`.

### 4.3 Sessions list (`/sessions`)

- Add **Clear filters** button (right side of toolbar). Resets `fromDate`, `toDate`, `painOnly` to defaults. Only visible when at least one filter is active.
- **Two distinct empty states:**
  - No sessions at all: "No sessions logged yet. [Log your first session →]"
  - Filters active, no matches: "No sessions match these filters. [Clear filters]"
- **Auth guard fix:** Set `loading = false` before `return` when `!$user` (currently leaves skeleton infinite).

### 4.4 Lifts list (`/lifts`)

- **Auth guard fix:** Same as sessions — set `loading = false` before `return` when `!$user`.
- **Mobile layout:** Below 640px, replace the 6-column fixed grid with a card stack. Each card:
  - Row 1: lift name (left) · rule status (right, colour-coded)
  - Row 2: current weight · rep target · PR weight — smaller, `var(--color-muted)`
  - `border: 1px solid var(--color-border)`, `border-radius: var(--radius)`, `padding: 10px 12px`, `margin-bottom: 6px`

### 4.5 Home dashboard (`/`)

- **`recentSessions.length > 1` guard removed** — show recent list for any `length >= 1`.
- **Lifts empty state:** When `lifts.length === 0`, show: "No lifts tracked yet. Log a session to start." with `+ Log session →` CTA.
- **Lift display names:** Use `lift.display_name_en` consistently (not `lift_id.replace(/_/g, ' ')`).
- **Public landing stats flash:** Wrap the ownerStats block in `{#if !statsLoading}` to avoid flashing hardcoded defaults before Firestore resolves.

### 4.6 Log page (`/log`)

**Error surface:**
- Wrap the `for await` loop in `try/catch`. On error, append an error item to `thread`: `{ kind: 'error', message: 'Connection lost — message not sent.' }`.
- Render error items as a red banner with a **Retry** button that re-sends the last user message.

**New session button:**
- Small button top-right of thread area: "New session".
- If thread is non-empty, show a confirmation: "Clear this conversation and start fresh?"
- Clears `thread`, `history`, and `input`.

**ToolCallCard labels:** Extend `TOOL_LABELS` to cover all current tools:
```typescript
const TOOL_LABELS: Record<string, string> = {
  log_session:         'Session logged',
  create_program:      'Program created',
  update_program_week: 'Program updated',
  get_programs:        'Programs loaded',
  get_context:         'Context loaded',
  get_lift_history:    'Lift history loaded',
};
```

---

## 5. Visual Polish — Bug Fixes

| File | Issue | Fix |
|---|---|---|
| `routes/today/+page.svelte:193` | Duplicate `font-size` on `h2` | Remove `1rem` declaration, keep `0.75rem` |
| `routes/sessions/[day_num]/+page.svelte` | `symptom_notes` styled inconsistently | Use same `pain-notes` block style as `/today` |
| `routes/sessions/+page.svelte:36` | Infinite skeleton when `!$user` | Set `loading = false` before return |
| `routes/lifts/+page.svelte:36` | Infinite skeleton when `!$user` | Set `loading = false` before return |
| `routes/+page.svelte` | Hardcoded hex colors | Replace with `var(--color-*)` tokens |
| `routes/log/+page.svelte` | Hardcoded hex colors | Replace with `var(--color-*)` tokens |
| `lib/components/AppNav.svelte` | Today missing from nav links | Add `<a href="/today">Today</a>` |

---

## 6. Component Changes Summary

| Component | Changes |
|---|---|
| `AppNav.svelte` | Add Today link · mobile bottom tab bar · responsive split layout |
| `ToolCallCard.svelte` | Extend TOOL_LABELS |
| `routes/+page.svelte` | Token unification · recentSessions guard · lifts empty state · display_name fix · stats flash fix |
| `routes/today/+page.svelte` | Log today CTA · lift chip links · h2 bug fix |
| `routes/sessions/+page.svelte` | Auth guard fix · clear filters · two empty states |
| `routes/sessions/[day_num]/+page.svelte` | AppNav + breadcrumb · symptom_notes styling |
| `routes/lifts/+page.svelte` | Auth guard fix · mobile card layout |
| `routes/lifts/[lift_id]/+page.svelte` | AppNav + breadcrumb · Log session CTA |
| `routes/log/+page.svelte` | Error surface · New session button · token unification |
| `routes/+layout.svelte` | Token value updates |

---

## 7. What This Does NOT Change

- No Firestore schema changes
- No MCP server changes
- No new routes
- No authentication flow changes
- Public landing page structure unchanged (only token unification)
