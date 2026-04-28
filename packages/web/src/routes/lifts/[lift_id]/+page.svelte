<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { user } from '$lib/stores/auth';
  import { getLift, type Lift } from '$lib/firestore/lifts';
  import { getLiftHistory, type LiftHistoryPoint } from '$lib/firestore/sessions';
  import WeightChart from '$lib/components/WeightChart.svelte';
  import AppNav from '$lib/components/AppNav.svelte';

  let lift: Lift | null = null;
  let history: LiftHistoryPoint[] = [];
  let loading = true;
  let notFound = false;
  let error = '';

  $: liftId = $page.params.lift_id;

  onMount(async () => {
    if (!$user) return;
    try {
      [lift, history] = await Promise.all([
        getLift($user.uid, liftId),
        getLiftHistory($user.uid, liftId),
      ]);
      if (!lift) notFound = true;
    } catch (e: unknown) {
      error = e instanceof Error ? e.message : 'Failed to load lift.';
    } finally {
      loading = false;
    }
  });

  function formatDate(d: Date): string {
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  const STATUS_LABEL: Record<string, string> = {
    building: 'Building',
    controlled: 'Controlled',
    ready_to_progress: 'Ready to progress',
  };
</script>

<svelte:head>
  <title>{lift?.display_name_en ?? 'Lift'} — Training Log</title>
</svelte:head>

<main>
  <AppNav active="lifts" />
  <div class="breadcrumb">
    <a href="/lifts">← Lifts</a>
    {#if lift}/ <span>{lift.display_name_en}</span>{/if}
  </div>

  {#if loading}
    <div class="skeleton-card"></div>
    <div class="skeleton-card chart"></div>
  {:else if error}
    <div class="error-state">{error}</div>
  {:else if notFound}
    <div class="empty-state">
      <p>Lift "{liftId}" not found.</p>
      <a href="/lifts">← Back to lifts</a>
    </div>
  {:else if lift}
    <div class="lift-header">
      <h1>{lift.display_name_en}</h1>
      <a href="/log" class="cta-btn">Log session</a>
    </div>

    {#if lift.rule_status === 'ready_to_progress'}
      <div class="callout callout-progress">
        <strong>Ready to progress</strong> — increase weight next session.
        At {lift.weight_kg} kg for {lift.sessions_at_current_weight} session{lift.sessions_at_current_weight !== 1 ? 's' : ''}.
      </div>
    {/if}

    {#if lift.pain_block_remaining > 0}
      <div class="callout callout-pain">
        <strong>Pain block active</strong> — {lift.pain_block_remaining} session{lift.pain_block_remaining !== 1 ? 's' : ''} remaining.
        Heavy sets (&gt;70% PR) require override.
      </div>
    {/if}

    <div class="stats-grid">
      <div class="stat">
        <span class="stat-label">Current weight</span>
        <span class="stat-value">{lift.weight_kg} kg</span>
      </div>
      <div class="stat">
        <span class="stat-label">Rep target</span>
        <span class="stat-value">{lift.rep_target}</span>
      </div>
      <div class="stat">
        <span class="stat-label">Rule status</span>
        <span class="stat-value status-val status-{lift.rule_status}">
          {STATUS_LABEL[lift.rule_status]}
        </span>
      </div>
      <div class="stat">
        <span class="stat-label">Sessions at weight</span>
        <span class="stat-value">{lift.sessions_at_current_weight}</span>
      </div>
      <div class="stat">
        <span class="stat-label">All-time PR</span>
        <span class="stat-value accent">{lift.pr_weight_kg} kg</span>
      </div>
      <div class="stat">
        <span class="stat-label">PR set</span>
        <span class="stat-value">Day {lift.pr_day_num} · {formatDate(lift.pr_date)}</span>
      </div>
      <div class="stat">
        <span class="stat-label">Last session</span>
        <span class="stat-value">Day {lift.last_session_day_num}</span>
      </div>
      <div class="stat">
        <span class="stat-label">Total sessions</span>
        <span class="stat-value">{history.length}</span>
      </div>
    </div>

    <section class="chart-section">
      <h2>Weight progression</h2>
      {#if history.length === 0}
        <p class="no-data">No history data.</p>
      {:else}
        <WeightChart points={history} prWeight={lift.pr_weight_kg} />
        <p class="chart-hint">
          {history.length} session{history.length !== 1 ? 's' : ''} ·
          Pain sessions shown in <span class="pain-dot">red</span>
        </p>
      {/if}
    </section>

    {#if lift.aliases.length > 0}
      <section class="aliases">
        <h2>Known aliases</h2>
        <div class="alias-list">
          {#each lift.aliases as alias}
            <span class="alias">{alias}</span>
          {/each}
        </div>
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

  h1 { font-size: 1.5rem; font-weight: 700; }
  h2 { font-size: 0.75rem; font-weight: 600; margin: 0 0 0.875rem; color: var(--color-muted); text-transform: uppercase; letter-spacing: 0.05em; }

  .callout {
    border-radius: var(--radius);
    padding: 0.875rem 1rem;
    margin-bottom: 1rem;
    font-size: 0.9375rem;
    border: 1px solid;
  }

  .callout-progress {
    background: rgba(232, 184, 75, 0.1);
    border-color: var(--color-accent);
    color: var(--color-accent);
  }

  .callout-pain {
    background: rgba(232, 90, 75, 0.1);
    border-color: var(--color-pain);
    color: var(--color-pain);
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 0.75rem;
    margin-bottom: 2rem;
  }

  .stat {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 0.875rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .stat-label { font-size: 0.75rem; color: var(--color-muted); text-transform: uppercase; letter-spacing: 0.04em; }
  .stat-value { font-size: 1.125rem; font-weight: 700; }
  .stat-value.accent { color: var(--color-accent); }

  .status-val { font-size: 0.9375rem; }
  .status-building { color: #7b9cf5; }
  .status-controlled { color: #52c47a; }
  .status-ready_to_progress { color: var(--color-accent); }

  .chart-section {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 1.25rem 1rem 1rem;
    margin-bottom: 1.5rem;
  }

  .chart-hint { font-size: 0.8125rem; color: var(--color-muted); margin: 0.5rem 0 0; }
  .pain-dot { color: var(--color-pain); }
  .no-data { color: var(--color-muted); font-style: italic; margin: 0; }

  .aliases { margin-bottom: 1.5rem; }

  .alias-list { display: flex; flex-wrap: wrap; gap: 0.375rem; }

  .alias {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: 4px;
    padding: 0.2rem 0.625rem;
    font-size: 0.8125rem;
    color: var(--color-muted);
  }

  .empty-state, .error-state {
    text-align: center;
    padding: 4rem 1rem;
    color: var(--color-muted);
  }

  .skeleton-card {
    background: var(--color-surface);
    border-radius: var(--radius);
    height: 200px;
    margin-bottom: 1rem;
    animation: pulse 1.5s ease-in-out infinite;
  }

  .skeleton-card.chart { height: 240px; }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }
</style>
