<!-- packages/web/src/routes/+page.svelte -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { authReady, user } from '$lib/stores/auth';
  import { db } from '$lib/firebase';
  import { collection, getDocs, query, where, limit } from 'firebase/firestore';
  import AppNav from '$lib/components/AppNav.svelte';
  import { getTodaySession, listSessions, type Session, type SessionSummary } from '$lib/firestore/sessions';
  import { listLifts, type Lift } from '$lib/firestore/lifts';

  // ── Public landing data ────────────────────────────────────────────────────
  let ownerStats = { sessions: 229, years: 4.1, athletes: 1 };
  let publicLifts: { lift_id: string; display_name_en: string; weight_kg: number; rule_status: string }[] = [];
  let statsLoading = true;
  let name = '';
  let email = '';
  let reason = '';
  let formState: 'idle' | 'sending' | 'sent' | 'error' = 'idle';
  let showForm = false;

  // ── Dashboard data ─────────────────────────────────────────────────────────
  let todaySession: Session | null = null;
  let isTodaySession = false;
  let recentSessions: SessionSummary[] = [];
  let lifts: Lift[] = [];
  let dashLoading = true;

  const STATUS_LABELS: Record<string, string> = {
    ready_to_progress: '↑ ready',
    controlled: 'controlled',
    building: 'building',
  };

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

  // Load dashboard data reactively once user is known
  $: if ($authReady && $user) loadDashboard($user.uid);

  async function loadDashboard(uid: string) {
    dashLoading = true;
    try {
      const [todayResult, recent, allLifts] = await Promise.all([
        getTodaySession(uid),
        listSessions(uid, {}),
        listLifts(uid),
      ]);
      todaySession = todayResult?.session ?? null;
      isTodaySession = todayResult?.isToday ?? false;
      recentSessions = recent.slice(0, 4);
      lifts = allLifts.filter(l => l.rule_status !== undefined).slice(0, 8);
    } catch { /* show empty state */ }
    finally { dashLoading = false; }
  }

  async function submitRequest() {
    if (!name || !email || !reason) return;
    formState = 'sending';
    try {
      const { addDoc, collection: col, serverTimestamp } = await import('firebase/firestore');
      await addDoc(col(db, 'invite_requests'), {
        name, email, reason,
        submitted_at: serverTimestamp(),
        status: 'pending',
      });
      formState = 'sent';
    } catch { formState = 'error'; }
  }

  function formatDate(d: Date): string {
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function totalReps(sets: Array<{ reps: number }>): number {
    return sets.reduce((s, x) => s + x.reps, 0);
  }

  function maxWeight(sets: Array<{ weight_kg: number }>): number {
    return Math.max(0, ...sets.map(s => s.weight_kg));
  }
</script>

<svelte:head>
  <title>Strict Press — Training Log</title>
</svelte:head>

{#if $authReady && $user}
  <!-- ── Authenticated dashboard ─────────────────────────────────────────── -->
  <div class="app-page">
    <AppNav active="home" />

    {#if dashLoading}
      <div class="skeleton-block tall"></div>
      <div class="skeleton-block"></div>
    {:else}
      <section class="today-section">
        <div class="section-header">
          <h2>{isTodaySession ? "Today's session" : "Last session"}</h2>
          <a href="/log" class="log-btn">+ Log session</a>
        </div>

        {#if todaySession}
          <div class="today-card" class:old={!isTodaySession}>
            <div class="today-meta">
              <span class="day-badge">Day {todaySession.day_num}</span>
              <span class="date-label">{formatDate(todaySession.date)}</span>
              {#if todaySession.pain_flag}<span class="flag pain">Pain</span>{/if}
              {#if todaySession.spine_flag}<span class="flag spine">Spine</span>{/if}
            </div>
            {#if Object.keys(todaySession.lifts).length > 0}
              <div class="lift-chips">
                {#each Object.entries(todaySession.lifts) as [liftId, entry]}
                  <div class="lift-chip">
                    <span class="chip-name">{liftId.replace(/_/g, ' ')}</span>
                    <span class="chip-stats">{maxWeight(entry.sets)}kg · {totalReps(entry.sets)} reps</span>
                  </div>
                {/each}
              </div>
            {:else if !todaySession.wod}
              <p class="no-lifts">Rest day or notes only</p>
            {/if}
            {#if todaySession.wod}
              <div class="session-text-block">
                <span class="session-text-label">WOD</span>
                <pre class="session-text">{todaySession.wod}</pre>
              </div>
            {/if}
          </div>
        {:else}
          <div class="empty-today">
            <p>No sessions logged yet.</p>
            <a href="/log" class="cta-btn">Log your first session →</a>
          </div>
        {/if}
      </section>

      {#if recentSessions.length >= 1}
        <section class="recent-section">
          <h2>Recent</h2>
          <div class="recent-list">
            {#each recentSessions.slice(isTodaySession ? 1 : 0, isTodaySession ? 5 : 4) as s}
              <a href="/sessions/{s.day_num}" class="recent-row">
                <span class="recent-day">Day {s.day_num}</span>
                <span class="recent-date">{formatDate(s.date)}</span>
                <span class="recent-lifts">{s.lift_ids.slice(0, 3).map(l => l.replace(/_/g, ' ')).join(', ')}{s.lift_ids.length > 3 ? ` +${s.lift_ids.length - 3}` : ''}</span>
                {#if s.pain_flag}<span class="flag pain sm">Pain</span>{/if}
              </a>
            {/each}
          </div>
          <a href="/sessions" class="view-all">View all sessions →</a>
        </section>
      {/if}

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
          <h2>Lifts</h2>
          <div class="lift-table">
            {#each lifts as lift}
              <a href="/lifts/{lift.lift_id}" class="lift-row">
                <span class="lift-name">{lift.display_name_en}</span>
                <span class="lift-weight">{lift.weight_kg} kg</span>
                <span class="lift-status {lift.rule_status}">{STATUS_LABELS[lift.rule_status] ?? lift.rule_status}</span>
              </a>
            {/each}
          </div>
          <a href="/lifts" class="view-all">View all lifts →</a>
        </section>
      {/if}
    {/if}
  </div>

{:else if $authReady}
  <!-- ── Public landing ──────────────────────────────────────────────────── -->
  <div class="page">
    <nav class="pub-nav">
      <span class="brand">STRICT PRESS</span>
      <a href="/login" class="login-link">Login</a>
    </nav>

    <main>
      {#if !statsLoading}
        <div class="stats">
          <div class="stat">
            <div class="num">{ownerStats.sessions}</div>
            <div class="lbl">Sessions</div>
          </div>
          <div class="divider"></div>
          <div class="stat">
            <div class="num">{ownerStats.years}</div>
            <div class="lbl">Years</div>
          </div>
          <div class="divider"></div>
          <div class="stat">
            <div class="num">{ownerStats.athletes}</div>
            <div class="lbl">Athletes</div>
          </div>
        </div>
      {/if}

      <p class="tagline">
        A training log built for athletes who take their data as seriously as their training.
      </p>

      {#if !showForm}
        <button class="cta" on:click={() => showForm = true}>Request Invite</button>
      {:else if formState === 'sent'}
        <p class="success">Request received — we'll be in touch.</p>
      {:else}
        <form on:submit|preventDefault={submitRequest} class="invite-form">
          <input bind:value={name} placeholder="Your name" required disabled={formState === 'sending'} />
          <input bind:value={email} type="email" placeholder="Email" required disabled={formState === 'sending'} />
          <textarea bind:value={reason} placeholder="Why you train" rows="3" required disabled={formState === 'sending'}></textarea>
          {#if formState === 'error'}<p class="err">Something went wrong — try again.</p>{/if}
          <button type="submit" disabled={formState === 'sending'}>
            {formState === 'sending' ? 'Sending…' : 'Submit Request'}
          </button>
        </form>
      {/if}

      {#if publicLifts.length > 0}
        <div class="lifts">
          {#each publicLifts as lift}
            <div class="lift-row-pub">
              <span class="lift-name-pub">{lift.display_name_en}</span>
              <span class="lift-val">{lift.weight_kg} kg</span>
              <span class="lift-status-pub">{STATUS_LABELS[lift.rule_status] ?? lift.rule_status}</span>
            </div>
          {/each}
        </div>
      {/if}
    </main>
  </div>
{/if}

<style>
  /* ── Dashboard ─────────────────────────────────────────────────────────── */
  .app-page {
    max-width: 720px;
    margin: 0 auto;
    padding: 1.5rem 1rem 3rem;
  }

  section { margin-bottom: 2rem; }

  .section-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 0.875rem;
  }

  h2 {
    margin: 0;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .log-btn {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--color-accent);
    text-decoration: none;
  }

  .today-card {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 1rem;
  }

  .today-card.old { border-color: #1f1f1f; }

  .today-meta {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
    flex-wrap: wrap;
  }

  .day-badge {
    background: #222;
    border: 1px solid var(--color-border);
    border-radius: 4px;
    padding: 0.1rem 0.4rem;
    font-size: 0.8rem;
    color: var(--color-muted);
  }

  .date-label { font-size: 0.875rem; color: var(--color-muted); }

  .flag {
    font-size: 0.75rem;
    padding: 0.1rem 0.4rem;
    border-radius: 4px;
    font-weight: 600;
  }
  .flag.pain { background: rgba(232, 90, 75, 0.15); color: var(--color-pain); }
  .flag.spine { background: rgba(139, 92, 246, 0.15); color: var(--color-spine); }
  .flag.sm { font-size: 0.7rem; }

  .lift-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .lift-chip {
    background: #111;
    border: 1px solid var(--color-border);
    border-radius: 6px;
    padding: 0.375rem 0.625rem;
  }

  .chip-name {
    font-size: 0.875rem;
    font-weight: 600;
    text-transform: capitalize;
    display: block;
  }

  .chip-stats { font-size: 0.75rem; color: var(--color-muted); }

  .no-lifts { color: var(--color-muted); font-size: 0.875rem; font-style: italic; margin: 0; }
  .session-text-block {
    margin-top: 0.875rem;
    padding-top: 0.875rem;
    border-top: 1px solid var(--color-border);
  }
  .session-text-label {
    display: block;
    margin-bottom: 0.375rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .session-text {
    margin: 0;
    color: var(--color-text);
    font-size: 0.875rem;
    line-height: 1.55;
    white-space: pre-wrap;
    font-family: inherit;
  }

  .empty-today {
    text-align: center;
    padding: 2.5rem 1rem;
    color: var(--color-muted);
  }

  .cta-btn {
    display: inline-block;
    margin-top: 0.75rem;
    padding: 0.5rem 1.25rem;
    background: var(--color-accent);
    color: #000;
    border-radius: var(--radius);
    font-weight: 600;
    font-size: 0.9375rem;
    text-decoration: none;
  }

  /* Recent sessions */
  .recent-section h2 { margin-bottom: 0.75rem; }

  .recent-list {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    overflow: hidden;
    margin-bottom: 0.5rem;
  }

  .recent-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.625rem 0.875rem;
    border-bottom: 1px solid var(--color-border);
    text-decoration: none;
    color: var(--color-text);
    font-size: 0.875rem;
  }

  .recent-row:last-child { border-bottom: none; }
  .recent-row:hover { background: #1f1f1f; }

  .recent-day { color: var(--color-muted); font-size: 0.8rem; width: 3.5rem; flex-shrink: 0; }
  .recent-date { color: var(--color-muted); font-size: 0.8rem; width: 5.5rem; flex-shrink: 0; }
  .recent-lifts { flex: 1; text-transform: capitalize; color: var(--color-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  /* Lift table */
  .lifts-section h2 { margin-bottom: 0.75rem; }

  .lift-table {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    overflow: hidden;
    margin-bottom: 0.5rem;
  }

  .lift-row {
    display: flex;
    align-items: center;
    padding: 0.625rem 0.875rem;
    border-bottom: 1px solid var(--color-border);
    text-decoration: none;
    color: var(--color-text);
    font-size: 0.875rem;
    gap: 0.75rem;
  }

  .lift-row:last-child { border-bottom: none; }
  .lift-row:hover { background: #1f1f1f; }

  .lift-name { flex: 1; text-transform: capitalize; }
  .lift-weight { font-weight: 600; width: 4rem; text-align: right; }

  .lift-status {
    font-size: 0.75rem;
    width: 5.5rem;
    text-align: right;
  }
  .lift-status.ready_to_progress { color: var(--color-accent); }
  .lift-status.controlled { color: var(--color-muted); }
  .lift-status.building { color: #5b8fff; }
  .empty-lifts { padding: 1.5rem 0; color: var(--color-muted); font-size: 0.875rem; }
  .empty-lifts p { margin: 0 0 0.5rem; }

  .view-all { font-size: 0.8125rem; color: var(--color-muted); text-decoration: none; }
  .view-all:hover { color: var(--color-text); }

  .skeleton-block {
    background: var(--color-surface);
    border-radius: var(--radius);
    height: 100px;
    margin-bottom: 1rem;
    animation: pulse 1.5s ease-in-out infinite;
  }
  .skeleton-block.tall { height: 160px; }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }

  /* ── Public landing ────────────────────────────────────────────────────── */
  .page {
    min-height: 100dvh;
    background: var(--color-bg);
    color: var(--color-text);
    display: flex;
    flex-direction: column;
  }
  .pub-nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 24px;
    border-bottom: 1px solid var(--color-surface);
  }
  .brand { font-size: 12px; font-weight: 700; letter-spacing: 3px; color: var(--color-brand); }
  .login-link { color: #555; font-size: 13px; text-decoration: none; }
  .login-link:hover { color: #aaa; }
  main { flex: 1; max-width: 420px; margin: 0 auto; padding: 48px 24px 32px; width: 100%; }
  .stats { display: flex; gap: 24px; align-items: center; margin-bottom: 28px; }
  .stat { text-align: center; }
  .num { font-size: 44px; font-weight: 800; color: var(--color-text); line-height: 1; letter-spacing: -2px; }
  .lbl { font-size: 10px; color: #555; text-transform: uppercase; letter-spacing: 1.5px; margin-top: 6px; }
  .divider { width: 1px; height: 48px; background: var(--color-border); flex-shrink: 0; }
  .tagline { font-size: 14px; color: #666; line-height: 1.6; margin-bottom: 28px; }
  .cta {
    background: var(--color-brand); color: #111; border: none; border-radius: 6px;
    padding: 12px 24px; font-size: 13px; font-weight: 700; letter-spacing: 1px;
    text-transform: uppercase; cursor: pointer; margin-bottom: 32px;
  }
  .invite-form { display: flex; flex-direction: column; gap: 10px; margin-bottom: 32px; }
  .invite-form input, .invite-form textarea {
    background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 6px;
    color: var(--color-text); font-size: 14px; padding: 10px 12px; font-family: inherit;
  }
  .invite-form textarea { resize: none; }
  .invite-form button {
    background: var(--color-brand); color: #111; border: none; border-radius: 6px;
    padding: 10px; font-size: 13px; font-weight: 700; cursor: pointer;
  }
  .invite-form button:disabled { opacity: 0.5; }
  .success { color: #4caf50; font-size: 14px; margin-bottom: 32px; }
  .err { color: #ef5350; font-size: 12px; }
  .lifts { border-top: 1px solid var(--color-surface); padding-top: 20px; }
  .lift-row-pub {
    display: flex; justify-content: space-between; align-items: baseline;
    padding: 8px 0; border-bottom: 1px solid var(--color-surface); font-size: 13px;
  }
  .lift-name-pub { color: #aaa; text-transform: capitalize; }
  .lift-val { color: var(--color-text); font-weight: 600; }
  .lift-status-pub { color: var(--color-brand); font-size: 11px; }
</style>
