<!-- packages/web/src/routes/log/+page.svelte -->
<script lang="ts">
  import { user } from '$lib/stores/auth';
  import { goto } from '$app/navigation';
  import { onMount, tick } from 'svelte';
  import { streamChat, type ChatMessage } from '$lib/api/chat';
  import { commitDraft } from '$lib/api/drafts';
  import ChatMessage from '$lib/components/ChatMessage.svelte';
  import DraftReviewCard from '$lib/components/DraftReviewCard.svelte';
  import ToolCallCard from '$lib/components/ToolCallCard.svelte';
  import AppNav from '$lib/components/AppNav.svelte';
  import type { CommitDraftResult, DraftStatusResult } from '$lib/types/drafts';

  const MCP_BASE = import.meta.env.VITE_MCP_BASE_URL ?? '';

  type ThreadItem =
    | { kind: 'message'; role: 'user' | 'assistant'; content: string }
    | { kind: 'tool'; tool: string; result: unknown }
    | { kind: 'error'; message: string };

  let thread: ThreadItem[] = [];
  let history: ChatMessage[] = [];
  let input = '';
  let loading = false;
  let threadEl: HTMLElement;
  let textareaEl: HTMLTextAreaElement;
  let newSessionConfirm = false;
  let composerFocused = false;
  let currentThreadId: string | null = null;
  let latestDraft: DraftStatusResult | null = null;
  let commitPending = false;
  let commitError = '';
  let commitResult: Extract<CommitDraftResult, { ok: true }> | null = null;
  let sessionVersion = 0;
  const MAX_TEXTAREA_HEIGHT = 220;
  $: sessionCommitted = latestDraft?.status === 'committed';

  async function scrollToBottom() {
    await tick();
    threadEl?.scrollTo({ top: threadEl.scrollHeight, behavior: 'smooth' });
  }

  async function send() {
    if (!input.trim() || loading || commitPending || !$user || sessionCommitted) return;
    const activeSessionVersion = sessionVersion;
    const msg = input.trim();
    newSessionConfirm = false;
    input = '';
    resetTextareaHeight();
    thread = [...thread, { kind: 'message', role: 'user', content: msg }];
    history = [...history, { role: 'user', content: msg }];
    loading = true;
    commitError = '';
    await scrollToBottom();

    const idToken = await $user.getIdToken();
    let assistantText = '';

    try {
      for await (const event of streamChat(msg, history.slice(0, -1), idToken, MCP_BASE, currentThreadId ?? undefined)) {
        if (activeSessionVersion !== sessionVersion) {
          break;
        }
        if (event.type === 'delta') {
          assistantText += event.text;
          const last = thread[thread.length - 1];
          if (last?.kind === 'message' && last.role === 'assistant') {
            thread = [...thread.slice(0, -1), { kind: 'message', role: 'assistant', content: assistantText }];
          } else {
            thread = [...thread, { kind: 'message', role: 'assistant', content: assistantText }];
          }
          await scrollToBottom();
        } else if (event.type === 'tool_call') {
          if (
            event.tool === 'draft_status' &&
            typeof event.result === 'object' &&
            event.result !== null &&
            'draft_id' in event.result &&
            typeof event.result.draft_id === 'string'
          ) {
            latestDraft = event.result as DraftStatusResult;
            currentThreadId = latestDraft.draft_id;
            if (latestDraft.status !== 'committed') {
              commitResult = null;
            }
          }
          if (event.tool !== 'draft_status') {
            thread = [...thread, { kind: 'tool', tool: event.tool, result: event.result }];
          }
          await scrollToBottom();
        } else if (event.type === 'done') {
          if (assistantText) {
            history = [...history, { role: 'assistant', content: assistantText }];
          }
        } else if (event.type === 'error') {
          thread = [...thread, { kind: 'error', message: event.message || 'Connection lost - message not sent.' }];
          await scrollToBottom();
        }
      }
    } catch {
      if (activeSessionVersion === sessionVersion) {
        thread = [...thread, { kind: 'error', message: 'Connection lost - message not sent.' }];
      }
      await scrollToBottom();
    } finally {
      if (activeSessionVersion === sessionVersion) {
        loading = false;
      }
    }
  }

  function handleKey(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  onMount(() => {
    if (!$user) goto('/login');
    adjustTextareaHeight();
    return () => {
      document.body.classList.remove('chat-composer-active');
    };
  });

  function newSession() {
    if (thread.length === 0) return;
    newSessionConfirm = true;
  }

  function confirmNewSession() {
    sessionVersion += 1;
    thread = [];
    history = [];
    input = '';
    currentThreadId = null;
    latestDraft = null;
    commitPending = false;
    commitError = '';
    commitResult = null;
    newSessionConfirm = false;
    resetTextareaHeight();
  }

  async function handleCommitDraft() {
    if (!$user || !latestDraft || latestDraft.status !== 'ready' || commitPending || loading) return;
    const activeSessionVersion = sessionVersion;

    commitPending = true;
    commitError = '';

    try {
      const idToken = await $user.getIdToken();
      const response = await commitDraft(latestDraft.draft_id, idToken, MCP_BASE);
      if (!response.ok) {
        throw new Error(response.message ?? response.reason ?? response.error ?? 'Draft commit failed.');
      }
      if (activeSessionVersion !== sessionVersion) {
        return;
      }

      commitResult = response;
      latestDraft = { ...latestDraft, status: 'committed' };
      thread = [...thread, { kind: 'tool', tool: 'log_session', result: response }];
      await scrollToBottom();
    } catch (error) {
      if (activeSessionVersion === sessionVersion) {
        commitError = error instanceof Error ? error.message : 'Draft commit failed.';
      }
    } finally {
      if (activeSessionVersion === sessionVersion) {
        commitPending = false;
      }
    }
  }

  function adjustTextareaHeight() {
    if (!textareaEl) return;
    textareaEl.style.height = 'auto';
    textareaEl.style.height = `${Math.min(textareaEl.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  }

  function resetTextareaHeight() {
    if (!textareaEl) return;
    textareaEl.style.height = 'auto';
  }

  function setComposerFocused(focused: boolean) {
    composerFocused = focused;
    document.body.classList.toggle('chat-composer-active', focused);
  }
</script>

<div class="layout" class:composer-focused={composerFocused}>
  <div class="nav-wrap">
    <AppNav active="log" />
  </div>

  <div class="thread" bind:this={threadEl}>
    <div class="thread-header">
      {#if newSessionConfirm}
        <div class="confirm-bar">
          Clear conversation and start fresh?
          <button on:click={confirmNewSession}>Yes, clear</button>
          <button on:click={() => newSessionConfirm = false}>Cancel</button>
        </div>
      {:else}
        <button class="new-session-btn" on:click={newSession} disabled={thread.length === 0 || loading || commitPending}>
          New session
        </button>
      {/if}
    </div>

    {#if thread.length === 0}
      <div class="empty">
        <p>Describe your session — Ukrainian or English.</p>
        <p class="hint">e.g. "присідання 100 кг 3×5, станова 130 кг 5-4-4"</p>
      </div>
    {/if}

    {#if latestDraft}
      <DraftReviewCard
        draftId={latestDraft.draft_id}
        status={latestDraft.status}
        requiresReview={latestDraft.requires_review ?? latestDraft.status !== 'ready'}
        confidence={latestDraft.confidence}
        missingFields={latestDraft.missing_fields ?? []}
        validationErrors={latestDraft.validation_errors ?? []}
        commitPending={commitPending}
        interactionLocked={loading}
        commitError={commitError}
        commitResult={commitResult}
        onCommit={handleCommitDraft}
      />
    {/if}

    {#each thread as item}
      {#if item.kind === 'message'}
        <ChatMessage role={item.role} content={item.content} />
      {:else if item.kind === 'tool'}
        <ToolCallCard tool={item.tool} result={item.result} />
      {:else if item.kind === 'error'}
        <div class="error-banner">
          {item.message}
          <button on:click={send}>Retry</button>
        </div>
      {/if}
    {/each}
    {#if loading && thread[thread.length - 1]?.kind !== 'message'}
      <div class="typing">···</div>
    {/if}
  </div>

  <div class="input-bar">
    <textarea
      bind:this={textareaEl}
      bind:value={input}
      on:input={adjustTextareaHeight}
      on:focus={() => setComposerFocused(true)}
      on:blur={() => setComposerFocused(false)}
      on:keydown={handleKey}
      placeholder="Describe your session..."
      rows="2"
      disabled={loading || commitPending || sessionCommitted}
    ></textarea>
    <button on:click={send} disabled={loading || commitPending || sessionCommitted || !input.trim()}>Send</button>
  </div>
</div>

<style>
  .layout {
    display: flex;
    flex-direction: column;
    height: 100dvh;
    background: var(--color-bg);
    color: var(--color-text);
  }
  .nav-wrap { padding: 0 16px; }
  .thread { flex: 1; overflow-y: auto; padding: 12px 0; }
  .thread-header {
    display: flex;
    justify-content: flex-end;
    padding: 6px 12px 0;
    min-height: 32px;
  }
  .new-session-btn {
    background: none;
    border: 1px solid var(--color-border);
    color: var(--color-muted);
    font-size: 11px;
    padding: 3px 10px;
    border-radius: var(--radius);
    cursor: pointer;
    font-family: inherit;
    align-self: flex-end;
    height: auto;
  }
  .new-session-btn:disabled { opacity: 0.3; cursor: default; }
  .confirm-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--color-muted);
  }
  .confirm-bar button {
    padding: 3px 10px;
    font-size: 11px;
    height: auto;
    background: var(--color-surface);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
  }
  .empty { text-align: center; padding: 40px 24px; color: var(--color-muted); }
  .empty p { margin: 4px 0; font-size: 14px; }
  .empty .hint { font-size: 12px; color: var(--color-muted); opacity: 0.6; }
  .typing { padding: 8px 16px; color: var(--color-muted); font-size: 20px; letter-spacing: 2px; }
  .input-bar {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    padding: 12px;
    border-top: 1px solid var(--color-border);
  }
  textarea {
    flex: 1;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    color: var(--color-text);
    font-size: 14px;
    padding: 10px 12px;
    resize: none;
    font-family: inherit;
    line-height: 1.4;
    min-height: 48px;
    max-height: 220px;
    overflow-y: auto;
  }
  textarea::placeholder {
    color: var(--color-muted);
  }
  textarea:disabled { opacity: 0.5; }
  button {
    background: var(--color-accent);
    color: #111;
    border: none;
    border-radius: var(--radius);
    padding: 0 18px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    height: 42px;
    flex-shrink: 0;
  }
  button:disabled { opacity: 0.4; cursor: default; }
  .error-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 4px 16px;
    padding: 8px 14px;
    background: rgba(232, 90, 75, 0.08);
    border: 1px solid rgba(232, 90, 75, 0.3);
    border-radius: var(--radius);
    font-size: 12px;
    color: var(--color-pain);
  }
  .error-banner button {
    background: none;
    border: 1px solid rgba(232, 90, 75, 0.4);
    color: var(--color-pain);
    font-size: 11px;
    padding: 3px 8px;
    height: auto;
    border-radius: 4px;
  }

  @media (max-width: 639px) {
    .layout {
      padding-bottom: 72px;
    }

    .layout.composer-focused {
      padding-bottom: 0;
    }

    .thread {
      padding-top: 8px;
    }

    .empty {
      padding: 32px 20px;
    }

    .input-bar {
      flex-direction: column;
      align-items: stretch;
      gap: 10px;
      padding-bottom: calc(12px + env(safe-area-inset-bottom));
      background: var(--color-bg);
    }

    .layout.composer-focused .input-bar {
      padding-bottom: 12px;
    }

    textarea {
      width: 100%;
      font-size: 16px;
      line-height: 1.5;
      min-height: 48px;
    }

    button {
      width: 100%;
      height: 48px;
      align-self: stretch;
    }

    :global(body.chat-composer-active) .mobile-tabs {
      display: none;
    }
  }
</style>
