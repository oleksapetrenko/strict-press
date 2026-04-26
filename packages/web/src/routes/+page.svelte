<script lang="ts">
  import { goto } from '$app/navigation';
  import { user, authReady } from '$lib/stores/auth';

  $: if ($authReady) {
    goto($user ? '/today' : '/login', { replaceState: true });
  }
</script>
