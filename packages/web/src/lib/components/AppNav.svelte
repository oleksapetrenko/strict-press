<script lang="ts">
  import { goto } from '$app/navigation';
  import { user, signOut } from '$lib/stores/auth';

  export let active: string = '';

  async function handleSignOut() {
    await signOut();
    goto('/login');
  }

  $: displayName = $user?.displayName ?? $user?.email ?? '';
  $: initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
</script>

<nav class="desktop-nav">
  <div class="links">
    <a href="/" class:active={active === 'home'}>Home</a>
    <a href="/today" class:active={active === 'today'}>Today</a>
    <a href="/sessions" class:active={active === 'sessions'}>Sessions</a>
    <a href="/lifts" class:active={active === 'lifts'}>Lifts</a>
    <a href="/log" class:active={active === 'log'} class="log-link">+ Log</a>
  </div>
  {#if $user}
    <div class="user-area">
      {#if $user.photoURL}
        <img src={$user.photoURL} alt={displayName} class="avatar" referrerpolicy="no-referrer" />
      {:else}
        <span class="avatar initials">{initials || '?'}</span>
      {/if}
      <span class="user-name">{displayName}</span>
      <button class="sign-out" on:click={handleSignOut}>Sign out</button>
    </div>
  {/if}
</nav>

<div class="mobile-strip">
  <span class="brand">STRICT PRESS</span>
  {#if $user}
    <div class="user-area">
      {#if $user.photoURL}
        <img src={$user.photoURL} alt={displayName} class="avatar" referrerpolicy="no-referrer" />
      {:else}
        <span class="avatar initials">{initials || '?'}</span>
      {/if}
      <button class="sign-out" on:click={handleSignOut}>Sign out</button>
    </div>
  {/if}
</div>

<nav class="mobile-tabs">
  <a href="/" class:active={active === 'home'}>Home</a>
  <a href="/today" class:active={active === 'today'}>Today</a>
  <a href="/log" class="tab-log" class:active={active === 'log'} aria-label="Log session"></a>
  <a href="/sessions" class:active={active === 'sessions'}>Sessions</a>
  <a href="/lifts" class:active={active === 'lifts'}>Lifts</a>
</nav>

<style>
  .desktop-nav {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    margin-bottom: 2rem;
    border-bottom: 1px solid var(--color-border);
    padding-bottom: 0.75rem;
  }

  .links {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    flex: 1;
  }

  .links a {
    color: var(--color-muted);
    font-size: 0.9375rem;
    text-decoration: none;
  }

  .links a.active {
    color: var(--color-text);
    font-weight: 600;
  }

  .links a.log-link {
    margin-left: auto;
    color: var(--color-accent);
    font-weight: 600;
  }

  .user-area {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    flex-shrink: 0;
  }

  .avatar {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    object-fit: cover;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
  }

  .avatar.initials {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--color-accent);
    background: var(--color-surface);
  }

  .user-name {
    font-size: 0.875rem;
    color: var(--color-muted);
    max-width: 140px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .sign-out {
    background: none;
    border: 1px solid var(--color-border);
    color: var(--color-muted);
    font-size: 0.8125rem;
    padding: 0.25rem 0.625rem;
    border-radius: var(--radius);
    cursor: pointer;
    font-family: inherit;
  }

  .sign-out:hover {
    color: var(--color-text);
    border-color: var(--color-muted);
  }

  .mobile-strip {
    display: none;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    border-bottom: 1px solid var(--color-border);
    background: var(--color-surface);
    margin-bottom: 0;
  }

  .brand {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 3px;
    color: var(--color-brand);
    text-transform: uppercase;
  }

  .mobile-tabs {
    display: none;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 100;
    background: var(--color-surface);
    border-top: 1px solid var(--color-border);
    padding: 6px 0 max(10px, env(safe-area-inset-bottom));
    align-items: center;
    justify-content: space-around;
  }

  .mobile-tabs a {
    flex: 1;
    text-align: center;
    font-size: 11px;
    color: var(--color-muted);
    text-decoration: none;
    padding: 4px 0;
    line-height: 1.3;
  }

  .mobile-tabs a.active {
    color: var(--color-accent);
    font-weight: 600;
  }

  .mobile-tabs .tab-log {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .mobile-tabs .tab-log::before {
    content: '+';
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: var(--color-accent);
    color: #111;
    font-size: 22px;
    font-weight: 700;
    line-height: 1;
    margin-top: -12px;
  }

  @media (max-width: 639px) {
    .desktop-nav { display: none; }
    .mobile-strip { display: flex; }
    .mobile-tabs { display: flex; }
  }
</style>
