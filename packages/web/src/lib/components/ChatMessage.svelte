<!-- packages/web/src/lib/components/ChatMessage.svelte -->
<script lang="ts">
  export let role: 'user' | 'assistant';
  export let content: string;
</script>

<div class="message {role}">
  <div class="bubble">
    {#if role === 'assistant'}
      <span class="label">Coach</span>
    {/if}
    <div class="content">{content}</div>
  </div>
</div>

<style>
  .message { display: flex; margin: 8px 16px; }
  .message.user { justify-content: flex-end; }
  .message.assistant { justify-content: flex-start; }
  .bubble { max-width: min(78%, 42rem); }
  .content {
    margin: 0;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 15px;
    line-height: 1.6;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    word-break: break-word;
  }
  .message.user .content { background: #1a1a2e; color: #e8e8e8; }
  .message.assistant .content { background: #1e1e1e; color: #e8e8e8; }
  .label { font-size: 10px; color: #666; margin-bottom: 4px; display: block; }

  @media (max-width: 639px) {
    .message { margin: 10px 12px; }
    .bubble { max-width: 92%; }
    .content {
      font-size: 16px;
      line-height: 1.65;
      padding: 12px 14px;
    }
  }
</style>
