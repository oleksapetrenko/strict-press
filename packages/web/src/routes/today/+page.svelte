<script lang="ts">
  import { onMount } from 'svelte';
  import { user } from '$lib/stores/auth';
  import { getTodaySession, type Session } from '$lib/firestore/sessions';
  import AppNav from '$lib/components/AppNav.svelte';

  let session: Session | null = null;
  let isToday = false;
  let loading = true;
  let error = '';

  onMount(async () => {
    if (!$user) { loading = false; return; }
    try {
      const result = await getTodaySession($user.uid);
      if (result) {
        session = result.session;
        isToday = result.isToday;
      }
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

  function maxWeight(sets: Array<{ weight_kg: number; reps: number }>): number {
    return Math.max(0, ...sets.map(s => s.weight_kg));
  }
</script>

<svelte:head><title>Today — Training Log</title></svelte:head>

<main>
  <AppNav active="today" />

  <div class="content">
    {#if loading}
      <div class="skeleton-card"></div>
      <div class="skeleton-card short"></div>
    {:else if error}
      <div class="error-state">
        <p>{error}</p>
      </div>
    {:else if !session}
      <div class="empty-state">
        <p>No sessions logged yet.</p>
        <a href="/log" class="cta-btn">Log a session →</a>
      </div>
    {:else}
      <header class="session-header">
        <div class="session-meta">
          <span class="day-badge">Day {session.day_num}</span>
          {#if !isToday}
            <span class="no-today-badge">No session today</span>
            <a href="/log" class="log-today-btn">Log today</a>
          {/if}
        </div>
        <h1>{formatDate(session.date)}</h1>
        <div class="flags">
          {#if session.pain_flag}
            <span class="flag pain" title="Pain noted">Pain</span>
          {/if}
          {#if session.spine_flag}
            <span class="flag spine" title="Spine issue noted">Spine</span>
          {/if}
        </div>
      </header>

      {#if Object.keys(session.lifts).length === 0}
        <p class="no-lifts">No lifts logged — rest day or notes only.</p>
      {:else}
        <section class="lifts">
          <h2>Lifts</h2>
          <div class="lift-grid">
            {#each Object.entries(session.lifts) as [liftId, entry]}
              <a href="/lifts/{liftId}" class="lift-card" class:pain-noted={entry.pain_noted}>
                <div class="lift-name">
                  {liftId.replace(/_/g, ' ')}
                  {#if entry.pain_noted}<span class="pain-dot" title="Pain noted on this lift">Pain</span>{/if}
                  {#if entry.override}<span class="override-dot" title="Pain block overridden">Override</span>{/if}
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
          {#if session.symptom_notes}
            <div class="text-block pain-notes">
              <h3>Symptom notes</h3>
              <pre>{session.symptom_notes}</pre>
            </div>
          {/if}
        </section>
      {/if}
    {/if}
  </div>
</main>

<style>
  main { max-width: 720px; margin: 0 auto; padding: 1.5rem 1rem; }



  .cta-btn {
    display: inline-block;
    margin-top: 1rem;
    padding: 0.5rem 1.25rem;
    background: var(--color-accent);
    color: #000;
    border-radius: var(--radius);
    font-weight: 600;
    font-size: 0.9375rem;
    text-decoration: none;
  }

  .session-header { margin-bottom: 1.5rem; }

  .session-meta {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .day-badge {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: 4px;
    padding: 0.125rem 0.5rem;
    font-size: 0.8125rem;
    color: var(--color-muted);
  }

  .no-today-badge {
    background: rgba(232, 184, 75, 0.12);
    border: 1px solid var(--color-accent);
    border-radius: 4px;
    padding: 0.125rem 0.5rem;
    font-size: 0.8125rem;
    color: var(--color-accent);
  }

  h1 { margin: 0 0 0.75rem; font-size: 1.375rem; font-weight: 700; }

  .flags { display: flex; gap: 0.5rem; }

  .flag {
    font-size: 0.8125rem;
    padding: 0.125rem 0.5rem;
    border-radius: 4px;
  }

  .flag.pain { background: rgba(232, 90, 75, 0.15); color: var(--color-pain); }
  .flag.spine { background: rgba(139, 92, 246, 0.15); color: var(--color-spine); }

  h2 { font-size: 0.75rem; font-weight: 600; margin: 0 0 0.875rem; color: var(--color-muted); text-transform: uppercase; letter-spacing: 0.05em; }

  .lift-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 0.75rem; }

  .lift-card {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 0.875rem 1rem;
  }
  .lift-grid a.lift-card {
    display: block;
    text-decoration: none;
    color: inherit;
  }
  .lift-card:hover {
    border-color: var(--color-accent);
  }

  .lift-card.pain-noted { border-color: rgba(232, 90, 75, 0.4); }

  .lift-name {
    font-weight: 600;
    font-size: 0.9375rem;
    margin-bottom: 0.375rem;
    text-transform: capitalize;
  }

  .sets { font-size: 0.9375rem; margin-bottom: 0.25rem; }
  .sep { color: var(--color-muted); }

  .lift-summary { font-size: 0.8125rem; color: var(--color-muted); }

  .pain-dot, .override-dot { margin-left: 0.25rem; font-size: 0.75rem; color: var(--color-muted); }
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

  .text-sections { margin-top: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }

  .text-block {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 1rem;
  }

  .text-block.pain-notes { border-color: rgba(232, 90, 75, 0.3); }

  h3 { margin: 0 0 0.5rem; font-size: 0.8125rem; font-weight: 600; color: var(--color-muted); text-transform: uppercase; letter-spacing: 0.05em; }

  pre { margin: 0; font-family: inherit; white-space: pre-wrap; font-size: 0.9375rem; line-height: 1.6; }

  .no-lifts { color: var(--color-muted); font-style: italic; }

  .empty-state, .error-state {
    text-align: center;
    padding: 4rem 1rem;
    color: var(--color-muted);
  }

  .hint { font-size: 0.875rem; max-width: 360px; margin: 0.5rem auto 0; }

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
