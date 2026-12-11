<script lang="ts">
  import { isNHash } from '@hashtree/core';
  import Hero from './components/Hero.svelte';
  import FileShare from './components/FileShare.svelte';
  import Developers from './components/Developers.svelte';
  import FileViewer from './components/FileViewer.svelte';
  import SettingsPage from './components/SettingsPage.svelte';
  import ConnectivityIndicator from './components/ConnectivityIndicator.svelte';
  import BandwidthIndicator from './components/BandwidthIndicator.svelte';
  import UploadProgressToast from './components/UploadProgressToast.svelte';
  import ShareModal from './components/ShareModal.svelte';
  import Footer from './components/Footer.svelte';
  import { settingsStore } from './lib/settings';

  const baseUrl = import.meta.env.BASE_URL;

  let route = $state<
    { type: 'share' }
    | { type: 'dev'; section?: string }
    | { type: 'settings' }
    | { type: 'viewer'; nhash: string; fileName: string }
  >({ type: 'share' });
  let showBandwidthIndicator = $derived($settingsStore.ui.showBandwidthIndicator);
  function parseHash() {
    const hash = window.location.hash;
    if (!hash || hash.length < 3) {
      route = { type: 'share' };
      return;
    }
    const parts = hash.slice(2).split('/'); // remove #/
    if (parts[0] === 'dev') {
      route = { type: 'dev', section: parts[1] || '' };
    } else if (parts[0] === 'settings') {
      route = { type: 'settings' };
    } else if (parts.length >= 1 && isNHash(parts[0])) {
      route = { type: 'viewer', nhash: parts[0], fileName: parts.length >= 2 ? parts[1] : '' };
    } else {
      route = { type: 'share' };
    }
  }

  parseHash();

  function navigate(e: MouseEvent) {
    e.preventDefault();
    history.pushState(null, '', '/');
    parseHash();
  }

  $effect(() => {
    const handler = () => parseHash();
    window.addEventListener('hashchange', handler);
    window.addEventListener('popstate', handler);
    return () => {
      window.removeEventListener('hashchange', handler);
      window.removeEventListener('popstate', handler);
    };
  });
</script>

<div class="min-h-full flex flex-col">
  <header>
    <div class="topbar mx-auto px-4">
      <a href="/" class="inline-flex items-center gap-2.5 no-underline justify-self-start" onclick={navigate}>
        <img src={`${baseUrl}favicon.svg`} alt="" class="w-8 h-8" draggable="false" />
        <span class="text-lg sm:text-xl font-bold tracking-tight text-text-1">Quick Share</span>
      </a>

      {#if route.type === 'share' || route.type === 'dev'}
        <nav aria-label="Main">
          <a href="/" aria-current={route.type === 'share' ? 'page' : undefined} onclick={navigate}>
            <span class="i-lucide-upload" aria-hidden="true"></span>
            Share Privately
          </a>
          <a href="/#/dev" aria-current={route.type === 'dev' ? 'page' : undefined}>
            <span class="i-lucide-code-xml" aria-hidden="true"></span>
            For Developers
          </a>
        </nav>
      {/if}

      <div class="network flex items-center justify-self-end gap-2">
        {#if showBandwidthIndicator}
          <BandwidthIndicator />
        {/if}
        <ConnectivityIndicator />
      </div>
    </div>
  </header>

  <main class="flex-1 max-w-5xl mx-auto w-full px-4" class:sharing={route.type === 'share'}>
    {#if route.type === 'viewer'}
      <FileViewer nhash={route.nhash} fileName={route.fileName} />
    {:else if route.type === 'dev'}
      <Developers />
    {:else if route.type === 'settings'}
      <SettingsPage />
    {:else}
      <Hero />
      <FileShare />
    {/if}
  </main>

  <Footer />
</div>

<UploadProgressToast />
<ShareModal />

<style>
  header {
    background: var(--sheet);
    border-bottom: 1px solid var(--line);
  }

  .topbar {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    max-width: 70rem;
    grid-template-rows: 4.5rem;
  }

  .network {
    grid-area: 1 / -2;
  }

  nav {
    display: flex;
    align-self: stretch;
    gap: 1.75rem;
  }

  nav a {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0 0.25rem;
    margin-bottom: -1px;
    border-bottom: 2px solid transparent;
    color: rgb(var(--text-2));
    font-size: 0.875rem;
    font-weight: 550;
    text-decoration: none;
  }

  nav a:hover, nav a[aria-current] {
    color: rgb(var(--accent));
  }

  nav a[aria-current] {
    border-color: currentColor;
  }

  .sharing {
    max-width: 44rem;
  }

  @media (max-width: 46rem) {
    .topbar {
      grid-template-columns: auto 1fr;
      grid-template-rows: 3.75rem;
    }

    nav {
      grid-area: 2 / 1 / auto / -1;
      justify-content: center;
      gap: 0;
    }

    nav a {
      flex: 1;
      max-width: 12rem;
      min-height: 2.75rem;
      font-size: clamp(0.8125rem, 3.75vw, 0.875rem);
      gap: 0.375rem;
    }
  }
</style>
