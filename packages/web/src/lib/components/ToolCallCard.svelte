<!-- packages/web/src/lib/components/ToolCallCard.svelte -->
<script lang="ts">
  export let tool: string;
  export let result: unknown;

  const TOOL_LABELS: Record<string, string> = {
    log_session: 'Session logged',
    create_program: 'Program created',
    update_program_week: 'Program updated',
    get_programs: 'Programs loaded',
    get_context: 'Context loaded',
    get_lift_history: 'Lift history loaded',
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
  .card.ok  { background: rgba(76, 175, 80, 0.1); color: #4caf50; border: 1px solid rgba(76, 175, 80, 0.3); }
  .card.err { background: rgba(239, 83, 80, 0.1); color: #ef5350; border: 1px solid rgba(239, 83, 80, 0.3); }
  .status-mark { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.7; }
</style>
