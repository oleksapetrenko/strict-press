<script lang="ts">
  import { onMount } from 'svelte';
  import { user } from '$lib/stores/auth';
  import { listLifts, type Lift } from '$lib/firestore/lifts';
  import AppNav from '$lib/components/AppNav.svelte';

  let lifts: Lift[] = [];
  let loading = true;
  let error = '';

  onMount(async () => {
    if (!$user) { loading = false; return; }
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
  <AppNav active="lifts" />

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
</main>

<style>
  main { max-width: 800px; margin: 0 auto; padding: 1.5rem 1rem; }




  h1 { font-size: 1.375rem; font-weight: 700; margin: 0 0 1.25rem; }

  .desktop-only { display: flex; flex-direction: column; gap: 2px; }
  .mobile-only  { display: none; }

  @media (max-width: 639px) {
    .desktop-only { display: none; }
    .mobile-only  { display: flex; flex-direction: column; gap: 6px; }
  }

  .lift-row {
    display: grid;
    grid-template-columns: 1fr 80px 80px 110px 90px 90px;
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
  .pr, .last-session { color: var(--color-muted); font-size: 0.875rem; text-align: right; }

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
