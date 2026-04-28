<script lang="ts">
  import type { CommitDraftResult, DraftStatus } from '$lib/types/drafts';

  export let draftId: string;
  export let status: DraftStatus;
  export let requiresReview = false;
  export let confidence: number | undefined = undefined;
  export let missingFields: string[] = [];
  export let validationErrors: string[] = [];
  export let commitPending = false;
  export let interactionLocked = false;
  export let commitError = '';
  export let commitResult: Extract<CommitDraftResult, { ok: true }> | null = null;
  export let onCommit: () => Promise<void>;

  $: canCommit = status === 'ready' && !commitPending && !interactionLocked && !commitResult;
  $: statusLabel = status.replaceAll('_', ' ');
  $: confidenceLabel = typeof confidence === 'number' ? `${Math.round(confidence * 100)}%` : null;
</script>

<section class="draft-review-card" aria-live="polite">
  <div class="card-header">
    <div>
      <p class="eyebrow">Draft review</p>
      <h2>Session draft</h2>
    </div>
    <span class="status status-{status}">{statusLabel}</span>
  </div>

  <div class="meta">
    <span class="meta-chip">ID {draftId}</span>
    {#if confidenceLabel}
      <span class="meta-chip">Confidence {confidenceLabel}</span>
    {/if}
    <span class="meta-chip">{requiresReview ? 'Review required' : 'Auto-validated'}</span>
  </div>

  {#if missingFields.length > 0}
    <div class="detail-block warning">
      <h3>Missing fields</h3>
      <ul>
        {#each missingFields as field}
          <li>{field}</li>
        {/each}
      </ul>
    </div>
  {/if}

  {#if validationErrors.length > 0}
    <div class="detail-block error">
      <h3>Validation issues</h3>
      <ul>
        {#each validationErrors as error}
          <li>{error}</li>
        {/each}
      </ul>
    </div>
  {/if}

  {#if commitResult}
    <div class="detail-block success">
      <h3>Committed</h3>
      <p>Logged as day {commitResult.day_num}.</p>
      {#if commitResult.lifts_updated.length > 0}
        <p>Lifts updated: {commitResult.lifts_updated.join(', ')}.</p>
      {/if}
      {#if commitResult.pr_achieved.length > 0}
        <p>PRs: {commitResult.pr_achieved.join(', ')}.</p>
      {/if}
    </div>
  {/if}

  {#if commitError}
    <p class="inline-error">{commitError}</p>
  {/if}

  <button class="commit-button" on:click={onCommit} disabled={!canCommit}>
    {#if commitPending}
      Committing...
    {:else if interactionLocked}
      Draft updating...
    {:else if commitResult}
      Draft committed
    {:else if status === 'ready'}
      Commit draft
    {:else if status === 'committed'}
      Already committed
    {:else}
      Awaiting clarification
    {/if}
  </button>
</section>

<style>
  .draft-review-card {
    margin: 8px 16px 14px;
    padding: 16px;
    border: 1px solid color-mix(in srgb, var(--color-accent) 28%, var(--color-border));
    border-radius: calc(var(--radius) + 4px);
    background:
      linear-gradient(135deg, color-mix(in srgb, var(--color-accent) 14%, transparent), transparent 44%),
      var(--color-surface);
  }

  .card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  .eyebrow {
    margin: 0 0 4px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-muted);
  }

  h2 {
    margin: 0;
    font-size: 18px;
    line-height: 1.2;
  }

  .status {
    padding: 6px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    white-space: nowrap;
  }

  .status-draft,
  .status-needs_clarification {
    background: rgba(232, 90, 75, 0.12);
    color: var(--color-pain);
  }

  .status-ready {
    background: rgba(76, 175, 80, 0.14);
    color: #66bb6a;
  }

  .status-committed {
    background: rgba(56, 142, 60, 0.16);
    color: #81c784;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
  }

  .meta-chip {
    padding: 5px 9px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--color-bg) 55%, transparent);
    border: 1px solid var(--color-border);
    font-size: 11px;
    color: var(--color-muted);
  }

  .detail-block {
    margin-top: 14px;
    padding: 12px 13px;
    border-radius: calc(var(--radius) - 2px);
    border: 1px solid transparent;
  }

  .detail-block h3 {
    margin: 0 0 8px;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .detail-block p,
  .detail-block li {
    font-size: 13px;
    line-height: 1.5;
  }

  .detail-block ul {
    margin: 0;
    padding-left: 18px;
  }

  .warning {
    background: rgba(255, 193, 7, 0.08);
    border-color: rgba(255, 193, 7, 0.22);
    color: #f5c542;
  }

  .error {
    background: rgba(232, 90, 75, 0.08);
    border-color: rgba(232, 90, 75, 0.25);
    color: var(--color-pain);
  }

  .success {
    background: rgba(76, 175, 80, 0.08);
    border-color: rgba(76, 175, 80, 0.25);
    color: #81c784;
  }

  .inline-error {
    margin: 14px 0 0;
    color: var(--color-pain);
    font-size: 12px;
  }

  .commit-button {
    margin-top: 16px;
    width: 100%;
    height: 44px;
  }

  @media (max-width: 639px) {
    .draft-review-card {
      margin: 8px 12px 12px;
      padding: 14px;
    }

    .card-header {
      flex-direction: column;
    }
  }
</style>
