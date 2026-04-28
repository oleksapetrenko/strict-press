<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { user } from '$lib/stores/auth';
  import { getSession, type Session } from '$lib/firestore/sessions';
  import AppNav from '$lib/components/AppNav.svelte';

  let session: Session | null = null;
  let loading = true;
  let notFound = false;
  let error = '';

  $: dayNum = parseInt($page.params.day_num, 10);

  onMount(async () => {
    if (!$user || isNaN(dayNum)) { notFound = true; loading = false; return; }
    try {
      session = await getSession($user.uid, dayNum);
      if (!session) notFound = true;
    } catch (e: unknown) {
      error = e instanceof Error ? e.message : 'Failed to load session.';
    } finally {
      loading = false;
    }
  });

  function formatDate(d: Date): string {
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  function totalReps(sets: Array<{ weight_kg: number; reps: number }>): number {
    return sets.reduce((s, x) => s + x.reps, 0);
  }
</script>

<svelte:head>
  <title>{session ? `Day ${session.day_num}` : 'Session'} — Training Log</title>
</svelte:head>

<main>
  <AppNav active="sessions" />
  <div class="breadcrumb">
    <a href="/sessions">← Sessions</a>
    {#if session}/ <span>Day {session.day_num}</span>{/if}
  </div>

  {#if loading}
    <div class="skeleton-card"></div>
    <div class="skeleton-card short"></div>
  {:else if error}
    <div class="error-state">{error}</div>
  {:else if notFound}
    <div class="empty-state">
      <p>Session day {dayNum} not found.</p>
      <a href="/sessions">← Back to sessions</a>
    </div>
  {:else if session}
    <header class="session-header">
      <div class="session-meta">
        <span class="day-badge">Day {session.day_num}</span>
        <span class="source-badge">{session.source}</span>
      </div>
      <h1>{formatDate(session.date)}</h1>
      <div class="flags">
        {#if session.pain_flag}
          <span class="flag pain">Pain</span>
        {/if}
        {#if session.spine_flag}
          <span class="flag spine">Spine</span>
        {/if}
      </div>
      {#if session.symptom_notes}
        <div class="text-block pain-notes" style="margin-top:0.75rem">
          <h3>Symptom notes</h3>
          <pre>{session.symptom_notes}</pre>
        </div>
      {/if}
    </header>

    {#if Object.keys(session.lifts).length === 0}
      <p class="no-lifts">No lifts logged.</p>
    {:else}
      <section class="lifts">
        <h2>Lifts</h2>
        <div class="lift-list">
          {#each Object.entries(session.lifts) as [liftId, entry]}
            <div class="lift-card" class:pain-noted={entry.pain_noted}>
              <div class="lift-header">
                <span class="lift-name">
                  {liftId.replace(/_/g, ' ')}
                </span>
                <div class="lift-badges">
                  {#if entry.pain_noted}<span class="badge pain-badge">Pain noted</span>{/if}
                  {#if entry.override}<span class="badge override-badge">Override</span>{/if}
                </div>
              </div>
              <div class="sets-table">
                <div class="sets-header">
                  <span>Set</span><span>Weight</span><span>Reps</span>
                </div>
                {#each entry.sets as set, i}
                  <div class="set-row">
                    <span class="set-num">{i + 1}</span>
                    <span>{set.weight_kg} kg</span>
                    <span>{set.reps}</span>
                  </div>
                {/each}
                <div class="sets-total">
                  <span></span>
                  <span>Max: {Math.max(...entry.sets.map(s => s.weight_kg))} kg</span>
                  <span>{totalReps(entry.sets)} total</span>
                </div>
              </div>
            </div>
          {/each}
        </div>
      </section>
    {/if}

    {#if session.warmup || session.wod || session.notes}
      <section class="text-sections">
        {#if session.warmup}
          <div class="text-block">
            <h3>Warmup</h3>
            <pre>{session.warmup}</pre>
          </div>
        {/if}
        {#if session.wod}
          <div class="text-block">
            <h3>WOD / Strength</h3>
            <pre>{session.wod}</pre>
          </div>
        {/if}
        {#if session.notes}
          <div class="text-block">
            <h3>Notes</h3>
            <pre>{session.notes}</pre>
          </div>
        {/if}
      </section>
    {/if}
  {/if}
</main>

<style>
  main { max-width: 720px; margin: 0 auto; padding: 1.5rem 1rem; }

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

  .session-header { margin-bottom: 1.5rem; }

  .session-meta {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .day-badge, .source-badge {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: 4px;
    padding: 0.125rem 0.5rem;
    font-size: 0.8125rem;
    color: var(--color-muted);
  }

  h1 { margin: 0 0 0.75rem; font-size: 1.375rem; font-weight: 700; }

  .flags { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }

  .flag { font-size: 0.8125rem; padding: 0.125rem 0.5rem; border-radius: 4px; }
  .flag.pain { background: rgba(232, 90, 75, 0.15); color: var(--color-pain); }
  .flag.spine { background: rgba(139, 92, 246, 0.15); color: var(--color-spine); }

  h2 { font-size: 0.75rem; font-weight: 600; margin: 0 0 0.875rem; color: var(--color-muted); text-transform: uppercase; letter-spacing: 0.05em; }
  h3 { margin: 0 0 0.5rem; font-size: 0.8125rem; font-weight: 600; color: var(--color-muted); text-transform: uppercase; letter-spacing: 0.05em; }

  .lift-list { display: flex; flex-direction: column; gap: 0.75rem; }

  .lift-card {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 1rem;
  }

  .lift-card.pain-noted { border-color: rgba(232, 90, 75, 0.4); }

  .lift-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.75rem;
  }

  .lift-name { font-weight: 600; text-transform: capitalize; }

  .lift-badges { display: flex; gap: 0.375rem; }

  .badge {
    font-size: 0.75rem;
    padding: 0.125rem 0.5rem;
    border-radius: 4px;
    border: 1px solid;
  }

  .pain-badge { color: var(--color-pain); border-color: var(--color-pain); background: rgba(232, 90, 75, 0.1); }
  .override-badge { color: #f5a623; border-color: #f5a623; background: rgba(245, 166, 35, 0.1); }

  .sets-table { font-size: 0.875rem; }

  .sets-header, .set-row, .sets-total {
    display: grid;
    grid-template-columns: 40px 1fr 1fr;
    gap: 0.5rem;
    padding: 0.25rem 0;
  }

  .sets-header { color: var(--color-muted); font-size: 0.8125rem; border-bottom: 1px solid var(--color-border); margin-bottom: 0.25rem; }
  .set-num { color: var(--color-muted); }
  .sets-total { border-top: 1px solid var(--color-border); margin-top: 0.25rem; color: var(--color-muted); font-weight: 600; }

  .text-sections { margin-top: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }

  .text-block {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 1rem;
  }

  .text-block.pain-notes {
    border-color: rgba(232, 90, 75, 0.3);
  }

  pre { margin: 0; font-family: inherit; white-space: pre-wrap; font-size: 0.9375rem; line-height: 1.6; }

  .no-lifts { color: var(--color-muted); font-style: italic; }

  .empty-state, .error-state {
    text-align: center;
    padding: 4rem 1rem;
    color: var(--color-muted);
  }

  .skeleton-card {
    background: var(--color-surface);
    border-radius: var(--radius);
    height: 120px;
    margin-bottom: 0.75rem;
    animation: pulse 1.5s ease-in-out infinite;
  }

  .skeleton-card.short { height: 60px; }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }
</style>
