<script lang="ts">
  import { onMount } from 'svelte';
  import { user } from '$lib/stores/auth';
  import { listLifts, type Lift } from '$lib/firestore/lifts';

  let lifts: Lift[] = [];
  let loading = true;
  let error = '';

  onMount(async () => {
    if (!$user) return;
    try {
      lifts = await listLifts($user.uid);
    } catch (e: unknown) {
      error = e instanceof Error ? e.message : 'Failed to load lifts.';
    } finally {
      loading = false;
    }
  });

  const STATUS_LABEL: Record<string, string> = {
    building: 'Building',
    controlled: 'Controlled',
    ready_to_progress: 'Ready ↑',
  };
</script>

<svelte:head><title>Lifts — Training Log</title></svelte:head>

<main>
  <nav>
    <a href="/today">Today</a>
    <a href="/sessions">Sessions</a>
    <a href="/lifts" class="active">Lifts</a>
  </nav>

  <h1>Lifts</h1>

  {#if loading}
    {#each Array(5) as _}
      <div class="skeleton-row"></div>
    {/each}
  {:else if error}
    <div class="error-state">{error}</div>
  {:else if lifts.length === 0}
    <div class="empty-state">No lifts logged yet.</div>
  {:else}
    <div class="lift-list">
      {#each lifts as lift}
        <a class="lift-row" href="/lifts/{lift.lift_id}">
          <span class="lift-name">{lift.display_name_en}</span>
          <span class="weight">{lift.weight_kg} kg</span>
          <span class="rep-target">@ {lift.rep_target} reps</span>
          <span class="status status-{lift.rule_status}">
            {STATUS_LABEL[lift.rule_status]}
          </span>
          {#if lift.pain_block_remaining > 0}
            <span class="pain-block" title="Pain block active">💢 ×{lift.pain_block_remaining}</span>
          {:else}
            <span></span>
          {/if}
          <span class="pr">PR {lift.pr_weight_kg} kg</span>
        </a>
      {/each}
    </div>
  {/if}
</main>

<style>
  main { max-width: 800px; margin: 0 auto; padding: 1.5rem 1rem; }

  nav {
    display: flex;
    gap: 1.5rem;
    margin-bottom: 2rem;
    border-bottom: 1px solid var(--color-border);
    padding-bottom: 0.75rem;
  }

  nav a { color: var(--color-muted); font-size: 0.9375rem; }
  nav a.active { color: var(--color-text); font-weight: 600; }

  h1 { font-size: 1.375rem; font-weight: 700; margin: 0 0 1.25rem; }

  .lift-list { display: flex; flex-direction: column; gap: 2px; }

  .lift-row {
    display: grid;
    grid-template-columns: 1fr 80px 80px 110px 70px 90px;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    color: var(--color-text);
    text-decoration: none;
    font-size: 0.9375rem;
    transition: border-color 0.15s;
  }

  .lift-row:hover { border-color: var(--color-accent); }

  .lift-name { font-weight: 600; }
  .weight { font-weight: 700; color: var(--color-accent); }
  .rep-target { color: var(--color-muted); font-size: 0.875rem; }
  .pr { color: var(--color-muted); font-size: 0.875rem; text-align: right; }
  .pain-block { font-size: 0.8125rem; color: var(--color-pain); }

  .status {
    font-size: 0.8125rem;
    font-weight: 600;
    padding: 0.2rem 0.5rem;
    border-radius: 4px;
    text-align: center;
  }

  .status-building { background: rgba(100, 120, 200, 0.15); color: #7b9cf5; }
  .status-controlled { background: rgba(80, 200, 120, 0.15); color: #52c47a; }
  .status-ready_to_progress { background: rgba(232, 184, 75, 0.15); color: var(--color-accent); }

  .skeleton-row {
    height: 52px;
    background: var(--color-surface);
    border-radius: var(--radius);
    margin-bottom: 2px;
    animation: pulse 1.5s ease-in-out infinite;
  }

  .empty-state, .error-state {
    text-align: center;
    padding: 4rem 1rem;
    color: var(--color-muted);
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }
</style>
