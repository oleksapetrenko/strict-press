<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import { user, authReady } from '$lib/stores/auth';

  const PUBLIC_ROUTES = ['/login'];

  $: if ($authReady) {
    const isPublic = PUBLIC_ROUTES.some((r) => $page.url.pathname.startsWith(r));
    if ($user === null && !isPublic) {
      goto('/login');
    } else if ($user !== null && $page.url.pathname === '/login') {
      goto('/today');
    }
  }
</script>

{#if !$authReady}
  <div class="splash">Loading…</div>
{:else}
  <slot />
{/if}

<style>
  :global(*, *::before, *::after) {
    box-sizing: border-box;
  }

  :global(:root) {
    --color-bg: #2a2a2a;
    --color-surface: #252525;
    --color-border: #3d3d3d;
    --color-text: #f0f0f0;
    --color-muted: #888;
    --color-accent: #e8b84b;
    --color-brand: #e8b84b;
    --color-pain: #e85a4b;
    --color-spine: #8b5cf6;
    --radius: 8px;
    --font: 'Inter', system-ui, sans-serif;
  }

  :global(body) {
    background: var(--color-bg);
    color: var(--color-text);
    font-family: var(--font);
    margin: 0;
    min-height: 100vh;
    font-size: 15px;
    line-height: 1.5;
  }

  :global(a) {
    color: var(--color-accent);
    text-decoration: none;
  }

  :global(a:hover) {
    text-decoration: underline;
  }

  @media (max-width: 639px) {
    :global(main) {
      padding-bottom: 72px;
    }
  }

  .splash {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100vh;
    color: var(--color-muted);
    font-size: 14px;
  }
</style>
