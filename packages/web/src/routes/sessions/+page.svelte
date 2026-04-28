<script lang="ts">
  import { onMount } from 'svelte';
  import { user } from '$lib/stores/auth';
  import { listSessions, type SessionSummary } from '$lib/firestore/sessions';
  import AppNav from '$lib/components/AppNav.svelte';

  const PAGE_SIZE = 20;

  let allSessions: SessionSummary[] = [];
  let loading = true;
  let error = '';

  let fromDate = '';
  let toDate = '';
  let painOnly = false;
  let currentPage = 1;

  $: filtered = allSessions.filter((s) => {
    if (painOnly && !s.pain_flag) return false;
    if (fromDate && s.date < new Date(fromDate)) return false;
    if (toDate) {
      const end = new Date(toDate);
      end.setDate(end.getDate() + 1);
      if (s.date >= end) return false;
    }
    return true;
  });

  $: totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  $: page = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  $: hasActiveFilters = !!fromDate || !!toDate || painOnly;

  // Reset to page 1 when filters change
  $: if (fromDate || toDate || painOnly) currentPage = 1;

  onMount(async () => {
    if (!$user) { loading = false; return; }
    try {
      allSessions = await listSessions($user.uid);
    } catch (e: unknown) {
      error = e instanceof Error ? e.message : 'Failed to load sessions.';
    } finally {
      loading = false;
    }
  });

  function formatDate(d: Date): string {
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function clearFilters() {
    fromDate = '';
    toDate = '';
    painOnly = false;
  }
</script>

<svelte:head><title>Sessions — Training Log</title></svelte:head>

<main>
  <AppNav active="sessions" />

  <div class="toolbar">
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
    {#if !loading}
      <span class="count">{filtered.length} session{filtered.length !== 1 ? 's' : ''}</span>
    {/if}
  </div>

  {#if loading}
    {#each Array(5) as _}
      <div class="skeleton-row"></div>
    {/each}
  {:else if error}
    <div class="error-state">{error}</div>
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
  {:else}
    <div class="session-list">
      {#each page as s}
        <a class="session-row" href="/sessions/{s.day_num}">
          <span class="day-num">Day {s.day_num}</span>
          <span class="date">{formatDate(s.date)}</span>
          <span class="lifts">{s.lift_ids.map(id => id.replace(/_/g, ' ')).join(', ') || '—'}</span>
          <span class="flags">
            {#if s.pain_flag}<span class="flag pain">Pain</span>{/if}
            {#if s.spine_flag}<span class="flag spine">Spine</span>{/if}
          </span>
        </a>
      {/each}
    </div>

    {#if totalPages > 1}
      <div class="pagination">
        <button on:click={() => currentPage = Math.max(1, currentPage - 1)} disabled={currentPage === 1}>← Prev</button>
        <span>Page {currentPage} of {totalPages}</span>
        <button on:click={() => currentPage = Math.min(totalPages, currentPage + 1)} disabled={currentPage === totalPages}>Next →</button>
      </div>
    {/if}
  {/if}
</main>

<style>
  main { max-width: 900px; margin: 0 auto; padding: 1.5rem 1rem; }




  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    margin-bottom: 1.25rem;
  }

  .filters {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
  }

  label {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    font-size: 0.875rem;
    color: var(--color-muted);
  }

  input[type='date'] {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: 4px;
    color: var(--color-text);
    padding: 0.25rem 0.5rem;
    font-size: 0.875rem;
  }

  .checkbox-label { cursor: pointer; }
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

  .count { font-size: 0.875rem; color: var(--color-muted); }

  .session-list { display: flex; flex-direction: column; gap: 2px; }

  .session-row {
    display: grid;
    grid-template-columns: 80px 140px 1fr auto;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem 1rem;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    color: var(--color-text);
    text-decoration: none;
    font-size: 0.9375rem;
    transition: border-color 0.15s;
  }

  .session-row:hover { border-color: var(--color-accent); }

  .day-num { font-weight: 600; color: var(--color-accent); }
  .date { color: var(--color-muted); font-size: 0.875rem; }
  .lifts { color: var(--color-muted); font-size: 0.875rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-transform: capitalize; }

  .flags { display: flex; gap: 0.25rem; }
  .flag { font-size: 0.75rem; padding: 0.125rem 0.5rem; border-radius: 4px; }
  .flag.pain { background: rgba(232, 90, 75, 0.15); color: var(--color-pain); }
  .flag.spine { background: rgba(139, 92, 246, 0.15); color: var(--color-spine); }

  .pagination {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    margin-top: 1.5rem;
    font-size: 0.875rem;
    color: var(--color-muted);
  }

  .pagination button {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: 4px;
    color: var(--color-text);
    padding: 0.375rem 0.875rem;
    cursor: pointer;
    font-size: 0.875rem;
  }

  .pagination button:disabled { opacity: 0.4; cursor: not-allowed; }
  .pagination button:not(:disabled):hover { border-color: var(--color-accent); }

  .empty-state, .error-state {
    text-align: center;
    padding: 4rem 1rem;
    color: var(--color-muted);
  }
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

  .skeleton-row {
    height: 52px;
    background: var(--color-surface);
    border-radius: var(--radius);
    margin-bottom: 2px;
    animation: pulse 1.5s ease-in-out infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }
</style>
