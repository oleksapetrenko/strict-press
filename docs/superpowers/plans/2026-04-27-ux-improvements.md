# UX Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Overhaul the web app UX: medium-grey theme, consistent AppNav with mobile bottom tab bar, Today link restored, detail pages migrated off hand-rolled navs, dead-end CTAs added, auth guard bugs fixed, no emoji anywhere.

**Architecture:** All changes are in `packages/web/src` — Svelte components and routes only. No backend, no Firestore schema, no new routes. Nav-first order: tokens → AppNav → token unification → detail pages → page flows → log page → component polish.

**Tech Stack:** SvelteKit, TypeScript, Firebase Auth (already wired). Typecheck: `npm run typecheck --workspace=packages/web`.

---

## File Map

| File | What changes |
|---|---|
| `packages/web/src/routes/+layout.svelte` | Token values updated, `--color-brand` added, mobile padding-bottom global rule |
| `packages/web/src/lib/components/AppNav.svelte` | Today link, mobile top strip, mobile bottom tab bar |
| `packages/web/src/lib/components/ToolCallCard.svelte` | Remove emoji (✓/✗ → text), extend TOOL_LABELS |
| `packages/web/src/routes/+page.svelte` | Token unification, recentSessions guard, lifts empty state, display_name_en, stats loading flag |
| `packages/web/src/routes/log/+page.svelte` | Token unification, error surface, New session button |
| `packages/web/src/routes/today/+page.svelte` | Log today CTA, lift chip links, h2 font-size bug |
| `packages/web/src/routes/sessions/+page.svelte` | Auth guard fix, Clear filters, two empty states, remove emoji |
| `packages/web/src/routes/sessions/[day_num]/+page.svelte` | AppNav + breadcrumb, symptom_notes block, remove emoji |
| `packages/web/src/routes/lifts/+page.svelte` | Auth guard fix, mobile card layout |
| `packages/web/src/routes/lifts/[lift_id]/+page.svelte` | AppNav + breadcrumb, Log session CTA, remove emoji |

---

## Task 1: Update design tokens and add mobile padding global rule

**Files:**
- Modify: `packages/web/src/routes/+layout.svelte`

- [ ] **Step 1: Update `:root` token values and add `--color-brand`**

In `+layout.svelte`, find the `:global(:root)` block and replace it:

```css
  :global(:root) {
    --color-bg:      #2a2a2a;
    --color-surface: #252525;
    --color-border:  #3d3d3d;
    --color-text:    #f0f0f0;
    --color-muted:   #888;
    --color-accent:  #e8b84b;
    --color-brand:   #e8b84b;
    --color-pain:    #e85a4b;
    --color-spine:   #8b5cf6;
    --radius: 8px;
    --font: 'Inter', system-ui, sans-serif;
  }
```

- [ ] **Step 2: Add global mobile padding-bottom rule**

After the `:global(a:hover)` block, add:

```css
  @media (max-width: 639px) {
    :global(main) {
      padding-bottom: 72px;
    }
  }
```

- [ ] **Step 3: Verify typecheck passes**

```bash
npm run typecheck --workspace=packages/web
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add packages/web/src/routes/+layout.svelte
git commit -m "feat(web): update design tokens to medium-grey theme, add mobile padding rule"
```

---

## Task 2: AppNav — Today link + mobile bottom tab bar

**Files:**
- Modify: `packages/web/src/lib/components/AppNav.svelte`

- [ ] **Step 1: Rewrite AppNav.svelte with full mobile support**

Replace the entire file content:

```svelte
<script lang="ts">
  import { goto } from '$app/navigation';
  import { user, signOut } from '$lib/stores/auth';

  export let active: string = '';

  async function handleSignOut() {
    await signOut();
    goto('/login');
  }

  $: displayName = $user?.displayName ?? $user?.email ?? '';
  $: initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
</script>

<!-- Desktop: single top bar -->
<nav class="desktop-nav">
  <div class="links">
    <a href="/" class:active={active === 'home'}>Home</a>
    <a href="/today" class:active={active === 'today'}>Today</a>
    <a href="/sessions" class:active={active === 'sessions'}>Sessions</a>
    <a href="/lifts" class:active={active === 'lifts'}>Lifts</a>
    <a href="/log" class:active={active === 'log'} class="log-link">+ Log</a>
  </div>
  {#if $user}
    <div class="user-area">
      {#if $user.photoURL}
        <img src={$user.photoURL} alt={displayName} class="avatar" referrerpolicy="no-referrer" />
      {:else}
        <span class="avatar initials">{initials || '?'}</span>
      {/if}
      <span class="user-name">{displayName}</span>
      <button class="sign-out" on:click={handleSignOut}>Sign out</button>
    </div>
  {/if}
</nav>

<!-- Mobile: brand strip at top -->
<div class="mobile-strip">
  <span class="brand">STRICT PRESS</span>
  {#if $user}
    <div class="user-area">
      {#if $user.photoURL}
        <img src={$user.photoURL} alt={displayName} class="avatar" referrerpolicy="no-referrer" />
      {:else}
        <span class="avatar initials">{initials || '?'}</span>
      {/if}
      <button class="sign-out" on:click={handleSignOut}>Sign out</button>
    </div>
  {/if}
</div>

<!-- Mobile: fixed bottom tab bar -->
<nav class="mobile-tabs">
  <a href="/" class:active={active === 'home'}>Home</a>
  <a href="/today" class:active={active === 'today'}>Today</a>
  <a href="/log" class="tab-log" class:active={active === 'log'}>+</a>
  <a href="/sessions" class:active={active === 'sessions'}>Sessions</a>
  <a href="/lifts" class:active={active === 'lifts'}>Lifts</a>
</nav>

<style>
  /* ── Desktop nav ─────────────────────────────────────────────── */
  .desktop-nav {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    margin-bottom: 2rem;
    border-bottom: 1px solid var(--color-border);
    padding-bottom: 0.75rem;
  }

  .links {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    flex: 1;
  }

  .links a {
    color: var(--color-muted);
    font-size: 0.9375rem;
    text-decoration: none;
  }

  .links a.active {
    color: var(--color-text);
    font-weight: 600;
  }

  .links a.log-link {
    margin-left: auto;
    color: var(--color-accent);
    font-weight: 600;
  }

  .user-area {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    flex-shrink: 0;
  }

  .avatar {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    object-fit: cover;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
  }

  .avatar.initials {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--color-accent);
    background: var(--color-surface);
  }

  .user-name {
    font-size: 0.875rem;
    color: var(--color-muted);
    max-width: 140px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .sign-out {
    background: none;
    border: 1px solid var(--color-border);
    color: var(--color-muted);
    font-size: 0.8125rem;
    padding: 0.25rem 0.625rem;
    border-radius: var(--radius);
    cursor: pointer;
    font-family: inherit;
  }

  .sign-out:hover {
    color: var(--color-text);
    border-color: var(--color-muted);
  }

  /* ── Mobile strip ────────────────────────────────────────────── */
  .mobile-strip {
    display: none;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    border-bottom: 1px solid var(--color-border);
    background: var(--color-surface);
    margin-bottom: 0;
  }

  .brand {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 3px;
    color: var(--color-brand);
    text-transform: uppercase;
  }

  /* ── Mobile tab bar ──────────────────────────────────────────── */
  .mobile-tabs {
    display: none;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 100;
    background: var(--color-surface);
    border-top: 1px solid var(--color-border);
    padding: 6px 0 max(10px, env(safe-area-inset-bottom));
  }

  .mobile-tabs {
    display: none;
    align-items: center;
    justify-content: space-around;
  }

  .mobile-tabs a {
    flex: 1;
    text-align: center;
    font-size: 11px;
    color: var(--color-muted);
    text-decoration: none;
    padding: 4px 0;
    line-height: 1.3;
  }

  .mobile-tabs a.active {
    color: var(--color-accent);
    font-weight: 600;
  }

  .mobile-tabs .tab-log {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .mobile-tabs .tab-log::before {
    content: '+';
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: var(--color-accent);
    color: #111;
    font-size: 22px;
    font-weight: 700;
    line-height: 1;
    margin-top: -12px;
  }

  /* ── Responsive switch ───────────────────────────────────────── */
  @media (max-width: 639px) {
    .desktop-nav { display: none; }
    .mobile-strip { display: flex; }
    .mobile-tabs { display: flex; }
  }
</style>
```

- [ ] **Step 2: Verify typecheck passes**

```bash
npm run typecheck --workspace=packages/web
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add packages/web/src/lib/components/AppNav.svelte
git commit -m "feat(web): AppNav — add Today link, mobile bottom tab bar, brand strip"
```

---

## Task 3: ToolCallCard — remove emoji, extend labels

**Files:**
- Modify: `packages/web/src/lib/components/ToolCallCard.svelte`

- [ ] **Step 1: Replace ToolCallCard.svelte content**

```svelte
<!-- packages/web/src/lib/components/ToolCallCard.svelte -->
<script lang="ts">
  export let tool: string;
  export let result: unknown;

  const TOOL_LABELS: Record<string, string> = {
    log_session:         'Session logged',
    create_program:      'Program created',
    update_program_week: 'Program updated',
    get_programs:        'Programs loaded',
    get_context:         'Context loaded',
    get_lift_history:    'Lift history loaded',
  };

  $: label = TOOL_LABELS[tool] ?? tool;
  $: isOk = result && typeof result === 'object' && 'ok' in (result as object)
    ? (result as { ok: boolean }).ok
    : true;
</script>

<div class="card {isOk ? 'ok' : 'err'}">
  <span class="status-mark">{isOk ? 'ok' : 'err'}</span>
  <span class="label">{label}</span>
</div>

<style>
  .card {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 4px 16px;
    padding: 5px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
  }
  .card.ok  { background: rgba(76, 175, 80, 0.1);  color: #4caf50; border: 1px solid rgba(76, 175, 80, 0.3);  }
  .card.err { background: rgba(239, 83, 80, 0.1);  color: #ef5350; border: 1px solid rgba(239, 83, 80, 0.3);  }
  .status-mark { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.7; }
</style>
```

- [ ] **Step 2: Verify typecheck passes**

```bash
npm run typecheck --workspace=packages/web
```

- [ ] **Step 3: Commit**

```bash
git add packages/web/src/lib/components/ToolCallCard.svelte
git commit -m "fix(web): ToolCallCard — remove emoji, extend tool labels"
```

---

## Task 4: Token unification — log/+page.svelte

**Files:**
- Modify: `packages/web/src/routes/log/+page.svelte`

- [ ] **Step 1: Replace hardcoded hex in `<style>` with tokens**

Find the `<style>` block in `log/+page.svelte` and replace it:

```svelte
<style>
  .layout {
    display: flex;
    flex-direction: column;
    height: 100dvh;
    background: var(--color-bg);
    color: var(--color-text);
  }
  .nav-wrap { padding: 0 16px; }
  .thread { flex: 1; overflow-y: auto; padding: 12px 0; }
  .empty { text-align: center; padding: 40px 24px; color: var(--color-muted); }
  .empty p { margin: 4px 0; font-size: 14px; }
  .empty .hint { font-size: 12px; color: var(--color-muted); opacity: 0.6; }
  .typing { padding: 8px 16px; color: var(--color-muted); font-size: 20px; letter-spacing: 2px; }
  .input-bar {
    display: flex;
    gap: 8px;
    padding: 12px;
    border-top: 1px solid var(--color-border);
  }
  textarea {
    flex: 1;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    color: var(--color-text);
    font-size: 14px;
    padding: 10px 12px;
    resize: none;
    font-family: inherit;
    line-height: 1.4;
  }
  textarea:disabled { opacity: 0.5; }
  button {
    background: var(--color-accent);
    color: #111;
    border: none;
    border-radius: var(--radius);
    padding: 0 18px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    align-self: flex-end;
    height: 42px;
  }
  button:disabled { opacity: 0.4; cursor: default; }
</style>
```

- [ ] **Step 2: Verify typecheck passes**

```bash
npm run typecheck --workspace=packages/web
```

- [ ] **Step 3: Commit**

```bash
git add packages/web/src/routes/log/+page.svelte
git commit -m "fix(web): log page — replace hardcoded hex with design tokens"
```

---

## Task 5: sessions/[day_num] — AppNav + breadcrumb + symptom_notes + remove emoji

**Files:**
- Modify: `packages/web/src/routes/sessions/[day_num]/+page.svelte`

- [ ] **Step 1: Add AppNav import and replace hand-rolled nav**

In the `<script>` block, add the import after the existing imports:
```svelte
  import AppNav from '$lib/components/AppNav.svelte';
```

Replace the entire `<main>` opening and `<nav>` block:

```svelte
<main>
  <AppNav active="sessions" />
  <div class="breadcrumb">
    <a href="/sessions">← Sessions</a>
    {#if session}/ <span>Day {session.day_num}</span>{/if}
  </div>
```

Remove the hand-rolled `<nav>` element and its CSS (the `nav { ... }` and `nav a { ... }` style rules).

Also remove the old `.back-row` block from the template (the `<div class="back-row"><a href="/sessions">← Sessions</a></div>` that appears after the loading check) since breadcrumb replaces it.

- [ ] **Step 2: Fix symptom_notes — move it from inline flags to a dedicated block**

In the flags section, remove `{#if session.symptom_notes}...<span class="symptom-note">...</span>{/if}` from the flags div.

After the closing `</div>` of the flags div, add:
```svelte
      {#if session.symptom_notes}
        <div class="text-block pain-notes" style="margin-top:0.75rem">
          <h3>Symptom notes</h3>
          <pre>{session.symptom_notes}</pre>
        </div>
      {/if}
```

- [ ] **Step 3: Replace emoji in flags and badges with text**

Replace emoji flag content:
```svelte
      <div class="flags">
        {#if session.pain_flag}
          <span class="flag pain">Pain</span>
        {/if}
        {#if session.spine_flag}
          <span class="flag spine">Spine</span>
        {/if}
      </div>
```

Replace lift badge emoji:
```svelte
                  {#if entry.pain_noted}<span class="badge pain-badge">Pain noted</span>{/if}
                  {#if entry.override}<span class="badge override-badge">Override</span>{/if}
```

- [ ] **Step 4: Add breadcrumb styles and pain-notes styles**

In the `<style>` block, add after `main { ... }`:
```css
  .breadcrumb {
    font-size: 12px;
    color: var(--color-muted);
    padding: 8px 0;
    margin-bottom: 1.5rem;
    border-bottom: 1px solid var(--color-border);
  }
  .breadcrumb a { color: var(--color-muted); text-decoration: none; }
  .breadcrumb a:hover { color: var(--color-text); }
  .breadcrumb span { color: var(--color-muted); margin-left: 4px; }

  .text-block.pain-notes {
    border-color: rgba(232, 90, 75, 0.3);
  }
```

Remove the old `nav { ... }`, `nav a { ... }`, `.back-row { ... }`, `.back-row a { ... }` style rules and the `.symptom-note` rule.

- [ ] **Step 5: Verify typecheck passes**

```bash
npm run typecheck --workspace=packages/web
```

- [ ] **Step 6: Commit**

```bash
git add packages/web/src/routes/sessions/\[day_num\]/+page.svelte
git commit -m "feat(web): session detail — AppNav, breadcrumb, symptom_notes block, remove emoji"
```

---

## Task 6: lifts/[lift_id] — AppNav + breadcrumb + Log session CTA + remove emoji

**Files:**
- Modify: `packages/web/src/routes/lifts/[lift_id]/+page.svelte`

- [ ] **Step 1: Add AppNav import and replace hand-rolled nav**

Add import in `<script>`:
```svelte
  import AppNav from '$lib/components/AppNav.svelte';
```

Replace the `<nav>` block and `<div class="back-row">` with:
```svelte
  <AppNav active="lifts" />
  <div class="breadcrumb">
    <a href="/lifts">← Lifts</a>
    {#if lift}/ <span>{lift.display_name_en}</span>{/if}
  </div>
```

- [ ] **Step 2: Add "Log session" CTA in the lift header**

Replace the existing `<h1>{lift.display_name_en}</h1>` with:
```svelte
    <div class="lift-header">
      <h1>{lift.display_name_en}</h1>
      <a href="/log" class="cta-btn">Log session</a>
    </div>
```

- [ ] **Step 3: Remove emoji from pain block callout**

Replace:
```svelte
        <strong>💢 Pain block active</strong>
```
With:
```svelte
        <strong>Pain block active</strong>
```

- [ ] **Step 4: Add breadcrumb and lift-header styles**

In `<style>`, add:
```css
  .breadcrumb {
    font-size: 12px;
    color: var(--color-muted);
    padding: 8px 0;
    margin-bottom: 1.5rem;
    border-bottom: 1px solid var(--color-border);
  }
  .breadcrumb a { color: var(--color-muted); text-decoration: none; }
  .breadcrumb a:hover { color: var(--color-text); }
  .breadcrumb span { color: var(--color-muted); margin-left: 4px; }

  .lift-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 1.25rem;
    gap: 1rem;
  }
  .lift-header h1 { margin: 0; }

  .cta-btn {
    background: var(--color-accent);
    color: #111;
    border-radius: var(--radius);
    padding: 0.375rem 1rem;
    font-size: 0.875rem;
    font-weight: 700;
    text-decoration: none;
    white-space: nowrap;
    flex-shrink: 0;
  }
```

Remove old `nav { ... }`, `nav a { ... }`, `nav a.active { ... }`, `.back-row { ... }`, `.back-row a { ... }` style rules.

- [ ] **Step 5: Verify typecheck passes**

```bash
npm run typecheck --workspace=packages/web
```

- [ ] **Step 6: Commit**

```bash
git add packages/web/src/routes/lifts/\[lift_id\]/+page.svelte
git commit -m "feat(web): lift detail — AppNav, breadcrumb, Log session CTA, remove emoji"
```

---

## Task 7: today/+page.svelte — Log today CTA + lift chip links + h2 fix

**Files:**
- Modify: `packages/web/src/routes/today/+page.svelte`

- [ ] **Step 1: Add "Log today" CTA to session meta row when !isToday**

Find the `<div class="session-meta">` block. Replace the `{#if !isToday}` badge block:

```svelte
        <div class="session-meta">
          <span class="day-badge">Day {session.day_num}</span>
          {#if !isToday}
            <span class="no-today-badge">No session today</span>
            <a href="/log" class="log-today-btn">Log today</a>
          {/if}
        </div>
```

- [ ] **Step 2: Make lift chips link to /lifts/[lift_id]**

Find the lift chip rendering in the `{#each Object.entries(session.lifts)}` block. Wrap each chip in a link:

```svelte
            {#each Object.entries(session.lifts) as [liftId, entry]}
              <a href="/lifts/{liftId}" class="lift-card" class:pain-noted={entry.pain_noted}>
                <div class="lift-name">
                  {liftId.replace(/_/g, ' ')}
                  {#if entry.pain_noted}<span class="pain-dot">Pain</span>{/if}
                  {#if entry.override}<span class="override-dot">Override</span>{/if}
                </div>
                <div class="sets">
                  {#each entry.sets as set, i}
                    <span class="set">{set.weight_kg}kg × {set.reps}</span>{#if i < entry.sets.length - 1}<span class="sep"> · </span>{/if}
                  {/each}
                </div>
                <div class="lift-summary">
                  {maxWeight(entry.sets)}kg max · {totalReps(entry.sets)} total reps
                </div>
              </a>
            {/each}
```

- [ ] **Step 3: Fix duplicate font-size on h2**

In the `<style>` block, find the `h2` rule that has `font-size` declared twice. Change it to:

```css
  h2 { font-size: 0.75rem; font-weight: 600; margin: 0 0 0.875rem; color: var(--color-muted); text-transform: uppercase; letter-spacing: 0.05em; }
```

(Remove any earlier `font-size: 1rem` on the same rule.)

- [ ] **Step 4: Add Log today button and lift card link styles**

In `<style>`, add:
```css
  .log-today-btn {
    margin-left: auto;
    background: var(--color-accent);
    color: #111;
    border-radius: var(--radius);
    padding: 0.25rem 0.75rem;
    font-size: 0.8125rem;
    font-weight: 700;
    text-decoration: none;
  }

  .lift-grid a.lift-card {
    display: block;
    text-decoration: none;
    color: inherit;
  }

  .lift-card:hover {
    border-color: var(--color-accent);
  }
```

- [ ] **Step 5: Remove emoji from pain/spine/override labels**

Replace `💢 Pain` → `Pain`, `🔙 Spine` → `Spine`, `💢` → `Pain`, `⚠️` → `Override` throughout the file.

- [ ] **Step 6: Verify typecheck passes**

```bash
npm run typecheck --workspace=packages/web
```

- [ ] **Step 7: Commit**

```bash
git add packages/web/src/routes/today/+page.svelte
git commit -m "feat(web): today — Log today CTA, lift chip links, h2 fix, remove emoji"
```

---

## Task 8: sessions/+page.svelte — auth guard + Clear filters + two empty states + remove emoji

**Files:**
- Modify: `packages/web/src/routes/sessions/+page.svelte`

- [ ] **Step 1: Fix auth guard**

Find the `onMount` function. Change:
```typescript
  onMount(async () => {
    if (!$user) return;
```
To:
```typescript
  onMount(async () => {
    if (!$user) { loading = false; return; }
```

- [ ] **Step 2: Add `hasActiveFilters` reactive variable and `clearFilters` function**

In the `<script>` block, add after the existing reactive declarations:
```typescript
  $: hasActiveFilters = !!fromDate || !!toDate || painOnly;

  function clearFilters() {
    fromDate = '';
    toDate = '';
    painOnly = false;
  }
```

- [ ] **Step 3: Add Clear filters button to toolbar**

Find the toolbar div. Add the Clear filters button after the pain-only label:
```svelte
    <div class="filters">
      <label>
        From
        <input type="date" bind:value={fromDate} />
      </label>
      <label>
        To
        <input type="date" bind:value={toDate} />
      </label>
      <label class="checkbox-label">
        <input type="checkbox" bind:checked={painOnly} />
        Pain only
      </label>
      {#if hasActiveFilters}
        <button class="clear-btn" on:click={clearFilters}>Clear filters</button>
      {/if}
    </div>
```

- [ ] **Step 4: Replace single empty state with two distinct states**

Replace:
```svelte
  {:else if filtered.length === 0}
    <div class="empty-state">No sessions match the current filters.</div>
```
With:
```svelte
  {:else if allSessions.length === 0}
    <div class="empty-state">
      <p>No sessions logged yet.</p>
      <a href="/log" class="cta-link">Log your first session →</a>
    </div>
  {:else if filtered.length === 0}
    <div class="empty-state">
      <p>No sessions match these filters.</p>
      <button class="cta-link" on:click={clearFilters}>Clear filters</button>
    </div>
```

- [ ] **Step 5: Remove emoji from pain/spine flags in session rows**

Replace:
```svelte
            {#if s.pain_flag}<span class="flag pain">💢</span>{/if}
            {#if s.spine_flag}<span class="flag spine">🔙</span>{/if}
```
With:
```svelte
            {#if s.pain_flag}<span class="flag pain">Pain</span>{/if}
            {#if s.spine_flag}<span class="flag spine">Spine</span>{/if}
```

- [ ] **Step 6: Add Clear filters button and cta-link styles**

In `<style>`, add:
```css
  .clear-btn {
    background: none;
    border: 1px solid var(--color-border);
    color: var(--color-muted);
    font-size: 0.8125rem;
    padding: 0.25rem 0.625rem;
    border-radius: var(--radius);
    cursor: pointer;
    font-family: inherit;
  }
  .clear-btn:hover { color: var(--color-text); }

  .cta-link {
    display: inline-block;
    margin-top: 0.75rem;
    color: var(--color-accent);
    font-size: 0.875rem;
    background: none;
    border: none;
    cursor: pointer;
    font-family: inherit;
    padding: 0;
  }
```

- [ ] **Step 7: Verify typecheck passes**

```bash
npm run typecheck --workspace=packages/web
```

- [ ] **Step 8: Commit**

```bash
git add packages/web/src/routes/sessions/+page.svelte
git commit -m "feat(web): sessions — auth guard fix, Clear filters, two empty states, remove emoji"
```

---

## Task 9: lifts/+page.svelte — auth guard + mobile card layout

**Files:**
- Modify: `packages/web/src/routes/lifts/+page.svelte`

- [ ] **Step 1: Fix auth guard**

In `onMount`, change:
```typescript
    if (!$user) return;
```
To:
```typescript
    if (!$user) { loading = false; return; }
```

- [ ] **Step 2: Add mobile card markup**

After the desktop `.lift-list` div (which uses the grid), add a mobile card list that is shown only on mobile:

Replace the entire `{:else}` content block (the lift list) with:
```svelte
  {:else}
    <!-- Desktop: table rows -->
    <div class="lift-list desktop-only">
      {#each lifts as lift}
        <a class="lift-row" href="/lifts/{lift.lift_id}">
          <span class="lift-name">{lift.display_name_en}</span>
          <span class="weight">{lift.weight_kg} kg</span>
          <span class="rep-target">{lift.rep_target} reps</span>
          <span class="status status-{lift.rule_status}">{STATUS_LABEL[lift.rule_status]}</span>
          <span class="pr">{lift.pr_weight_kg} kg PR</span>
          <span class="last-session">Day {lift.last_session_day_num}</span>
        </a>
      {/each}
    </div>

    <!-- Mobile: card stack -->
    <div class="lift-cards mobile-only">
      {#each lifts as lift}
        <a class="lift-card-mobile" href="/lifts/{lift.lift_id}">
          <div class="lift-card-row1">
            <span class="lift-name">{lift.display_name_en}</span>
            <span class="status status-{lift.rule_status}">{STATUS_LABEL[lift.rule_status]}</span>
          </div>
          <div class="lift-card-row2">
            <span>{lift.weight_kg} kg</span>
            <span>{lift.rep_target} reps</span>
            <span>PR {lift.pr_weight_kg} kg</span>
          </div>
        </a>
      {/each}
    </div>
  {/if}
```

- [ ] **Step 3: Add mobile card styles and responsive visibility**

In `<style>`, add:
```css
  .desktop-only { display: flex; flex-direction: column; gap: 2px; }
  .mobile-only  { display: none; }

  @media (max-width: 639px) {
    .desktop-only { display: none; }
    .mobile-only  { display: flex; flex-direction: column; gap: 6px; }
  }

  .lift-card-mobile {
    display: block;
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 10px 12px;
    text-decoration: none;
    color: var(--color-text);
  }

  .lift-card-mobile:hover { border-color: var(--color-accent); }

  .lift-card-row1 {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 4px;
    font-size: 0.9375rem;
  }

  .lift-card-row2 {
    display: flex;
    gap: 1rem;
    font-size: 0.8125rem;
    color: var(--color-muted);
  }
```

- [ ] **Step 4: Verify typecheck passes**

```bash
npm run typecheck --workspace=packages/web
```

- [ ] **Step 5: Commit**

```bash
git add packages/web/src/routes/lifts/+page.svelte
git commit -m "feat(web): lifts — auth guard fix, mobile card layout"
```

---

## Task 10: Home dashboard (+page.svelte) — fixes and empty states

**Files:**
- Modify: `packages/web/src/routes/+page.svelte`

- [ ] **Step 1: Add statsLoading flag and fix stats flash**

In the `<script>` block, add `let statsLoading = true;` alongside the other `let` declarations. In the `onMount` async block, set `statsLoading = false` in a `finally` clause:

```typescript
  onMount(async () => {
    try {
      const profilesSnap = await getDocs(
        query(collection(db, 'public_profiles'), where('is_public', '==', true), limit(20))
      );
      ownerStats.athletes = profilesSnap.size || 1;
      const ownerDoc = profilesSnap.docs.find(d => d.id === 'skopcheniuk');
      if (ownerDoc) {
        const data = ownerDoc.data();
        ownerStats.sessions = data.total_sessions ?? 229;
        ownerStats.years = data.years_active ?? 4.1;
        publicLifts = Object.entries(data.current_lifts ?? {}).map(([lift_id, v]) => {
          const lv = v as { weight_kg: number; rule_status: string };
          return { lift_id, display_name_en: lift_id.replace(/_/g, ' '), weight_kg: lv.weight_kg, rule_status: lv.rule_status };
        });
      }
    } catch { /* use defaults */ }
    finally { statsLoading = false; }
  });
```

Wrap the stats display in the public landing with `{#if !statsLoading}`:
```svelte
      {#if !statsLoading}
        <div class="stats">
          ...
        </div>
      {/if}
```

- [ ] **Step 2: Fix recentSessions guard — show for length >= 1**

Find:
```svelte
      {#if recentSessions.length > 1}
```
Replace with:
```svelte
      {#if recentSessions.length >= 1}
```

- [ ] **Step 3: Use lift.display_name_en on dashboard lift rows**

In the authenticated dashboard lifts section, find:
```svelte
            <span class="lift-name">{lift.lift_id.replace(/_/g, ' ')}</span>
```
Replace with:
```svelte
            <span class="lift-name">{lift.display_name_en}</span>
```

- [ ] **Step 4: Add lifts empty state**

Find the `{#if lifts.length > 0}` block wrapping the lifts section. Replace with:
```svelte
      {#if lifts.length === 0 && !dashLoading}
        <section class="lifts-section">
          <h2>Lifts</h2>
          <div class="empty-lifts">
            <p>No lifts tracked yet.</p>
            <a href="/log" class="cta-btn">Log a session to start →</a>
          </div>
        </section>
      {:else if lifts.length > 0}
        <section class="lifts-section">
          ...existing lifts content...
        </section>
      {/if}
```

Add the empty lifts style:
```css
  .empty-lifts { padding: 1.5rem 0; color: var(--color-muted); font-size: 0.875rem; }
  .empty-lifts p { margin: 0 0 0.5rem; }
```

- [ ] **Step 5: Unify hardcoded hex in public landing styles**

In the `<style>` block, replace all occurrences:
- `#0a0a0a` → `var(--color-bg)`
- `#1a1a1a` → `var(--color-surface)`
- `#2a2a2a` → `var(--color-border)`
- `#e8e8e8` → `var(--color-text)`
- `#141414` → `var(--color-surface)`
- `#7c6fff` → `var(--color-brand)`
- `#1a1a1a` → `var(--color-surface)` (in `.lifts` border-top and `.lift-row-pub` border-bottom)

- [ ] **Step 6: Verify typecheck passes**

```bash
npm run typecheck --workspace=packages/web
```

- [ ] **Step 7: Commit**

```bash
git add packages/web/src/routes/+page.svelte
git commit -m "feat(web): home — stats loading fix, recentSessions guard, lift display_name, empty state, token unification"
```

---

## Task 11: log/+page.svelte — error surface + New session button

**Files:**
- Modify: `packages/web/src/routes/log/+page.svelte`

- [ ] **Step 1: Add error thread item type and New session state**

Extend the `ThreadItem` type and add `newSessionConfirm` state:

```typescript
  type ThreadItem =
    | { kind: 'message'; role: 'user' | 'assistant'; content: string }
    | { kind: 'tool'; tool: string; result: unknown }
    | { kind: 'error'; message: string };

  let newSessionConfirm = false;
```

- [ ] **Step 2: Wrap the for-await loop in try/catch**

Replace the existing `for await` block inside `send()`:

```typescript
    try {
      for await (const event of streamChat(msg, history.slice(0, -1), idToken, MCP_BASE)) {
        if (event.type === 'delta') {
          assistantText += event.text;
          const last = thread[thread.length - 1];
          if (last?.kind === 'message' && last.role === 'assistant') {
            thread = [...thread.slice(0, -1), { kind: 'message', role: 'assistant', content: assistantText }];
          } else {
            thread = [...thread, { kind: 'message', role: 'assistant', content: assistantText }];
          }
          await scrollToBottom();
        } else if (event.type === 'tool_call') {
          thread = [...thread, { kind: 'tool', tool: event.tool, result: event.result }];
          await scrollToBottom();
        } else if (event.type === 'done') {
          if (assistantText) {
            history = [...history, { role: 'assistant', content: assistantText }];
          }
        }
      }
    } catch {
      thread = [...thread, { kind: 'error', message: 'Connection lost — message not sent.' }];
      await scrollToBottom();
    }
```

- [ ] **Step 3: Add newSession function**

```typescript
  function newSession() {
    if (thread.length === 0) return;
    newSessionConfirm = true;
  }

  function confirmNewSession() {
    thread = [];
    history = [];
    input = '';
    newSessionConfirm = false;
  }
```

- [ ] **Step 4: Add New session button and error rendering to template**

In the template, add the New session button at the top of the thread div, and render error items:

```svelte
  <div class="thread" bind:this={threadEl}>
    <div class="thread-header">
      {#if newSessionConfirm}
        <div class="confirm-bar">
          Clear conversation and start fresh?
          <button on:click={confirmNewSession}>Yes, clear</button>
          <button on:click={() => newSessionConfirm = false}>Cancel</button>
        </div>
      {:else}
        <button class="new-session-btn" on:click={newSession} disabled={thread.length === 0}>
          New session
        </button>
      {/if}
    </div>

    {#if thread.length === 0}
      <div class="empty">
        <p>Describe your session — Ukrainian or English.</p>
        <p class="hint">e.g. "присідання 100 кг 3×5, станова 130 кг 5-4-4"</p>
      </div>
    {/if}
    {#each thread as item}
      {#if item.kind === 'message'}
        <ChatMessage role={item.role} content={item.content} />
      {:else if item.kind === 'tool'}
        <ToolCallCard tool={item.tool} result={item.result} />
      {:else if item.kind === 'error'}
        <div class="error-banner">
          {item.message}
          <button on:click={send}>Retry</button>
        </div>
      {/if}
    {/each}
    {#if loading && thread[thread.length - 1]?.kind !== 'message'}
      <div class="typing">···</div>
    {/if}
  </div>
```

- [ ] **Step 5: Add styles for new elements**

In `<style>`, add:
```css
  .thread-header {
    display: flex;
    justify-content: flex-end;
    padding: 6px 12px 0;
    min-height: 32px;
  }
  .new-session-btn {
    background: none;
    border: 1px solid var(--color-border);
    color: var(--color-muted);
    font-size: 11px;
    padding: 3px 10px;
    border-radius: var(--radius);
    cursor: pointer;
    font-family: inherit;
    align-self: flex-end;
    height: auto;
  }
  .new-session-btn:disabled { opacity: 0.3; cursor: default; }
  .confirm-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--color-muted);
  }
  .confirm-bar button {
    padding: 3px 10px;
    font-size: 11px;
    height: auto;
    background: var(--color-surface);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
  }
  .error-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 4px 16px;
    padding: 8px 14px;
    background: rgba(232, 90, 75, 0.08);
    border: 1px solid rgba(232, 90, 75, 0.3);
    border-radius: var(--radius);
    font-size: 12px;
    color: var(--color-pain);
  }
  .error-banner button {
    background: none;
    border: 1px solid rgba(232, 90, 75, 0.4);
    color: var(--color-pain);
    font-size: 11px;
    padding: 3px 8px;
    height: auto;
    border-radius: 4px;
  }
```

- [ ] **Step 6: Verify typecheck passes**

```bash
npm run typecheck --workspace=packages/web
```

- [ ] **Step 7: Commit**

```bash
git add packages/web/src/routes/log/+page.svelte
git commit -m "feat(web): log — error surface with retry, New session button"
```

---

## Final verification

- [ ] **Run full typecheck across all packages**

```bash
npm run build --workspace=@strict-press/types && \
npm run typecheck --workspace=packages/mcp-server && \
npm run typecheck --workspace=packages/web
```

Expected: all pass with zero errors.

- [ ] **Visual check — open http://localhost:5173 and verify:**
  - Medium-grey background on all pages (not near-black)
  - Desktop: Home · Today · Sessions · Lifts · + Log in nav
  - Mobile (resize to < 640px): brand strip top, bottom tab bar with raised + button, text labels only
  - Session detail and lift detail: AppNav with breadcrumb below
  - Lift detail: "Log session" button visible in page header
  - Today page: "Log today" button when no session today; lift chips clickable
  - Sessions: Clear filters button appears when filter active; two distinct empty states
  - Lifts: card stack on mobile
  - Log page: "New session" button top-right of thread; error banner on network failure

- [ ] **Final commit if any fixes needed**

```bash
git add -p
git commit -m "fix(web): post-review tweaks"
```
