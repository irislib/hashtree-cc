<script lang="ts">
  import { onMount } from 'svelte';
  import UseCaseCarousel from './UseCaseCarousel.svelte';
  import SectionHeading from './SectionHeading.svelte';
  import { buildImmutableMediaUrl } from '../lib/htreeRuntime';
  import { ensureHashtreeStreamingReady } from '../lib/workerStreaming';

  const baseUrl = import.meta.env.BASE_URL;
  let copiedCmd = $state<string | null>(null);

  function copy(text: string) {
    navigator.clipboard.writeText(text);
    copiedCmd = text;
    setTimeout(() => { copiedCmd = null; }, 2000);
  }

  function scrollToSection() {
    const hash = window.location.hash; // e.g. #/dev/web-apps
    const parts = hash.replace(/^#\/?/, '').split('/');
    if (parts[0] === 'dev' && parts[1]) {
      const el = document.getElementById(parts[1]);
      el?.scrollIntoView({});
    }
  }

  const installCmd = 'curl -fsSL https://upload.iris.to/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/releases%2Fhashtree/latest/install.sh | sh';
  const cargoCmd = 'cargo install hashtree-cli';
  const cloneCmd = 'git clone htree://npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree';
  const pushCmd = 'git push htree://self/myrepo master';
  const publicCmd = 'htree://self/myrepo';
  const linkVisibleCmd = 'htree://self/myrepo#link-visible';
  const privateCmd = 'htree://self/myrepo#private';
  const fipsUrl = 'https://github.com/jmcorgan/fips';
  const irisAppsUrl = 'https://apps.iris.to/';
  const gitDemoNhash = 'nhash1qqsqmafutt4u7g4x7cyx0w0k84gs7txg54v7sygkm3aspld3h7ehhyg9ypzx8wcsnd63spv9d3scr4zst2s48mv0yl36lj2c02a6vlms607nkqysxg5';
  const gitDemoViewerLink = '/#/nhash1qqsqmafutt4u7g4x7cyx0w0k84gs7txg54v7sygkm3aspld3h7ehhyg9ypzx8wcsnd63spv9d3scr4zst2s48mv0yl36lj2c02a6vlms607nkqysxg5/htree.mp4';
  let gitDemoVideoSrc = $state('');

  async function initGitDemoVideo(): Promise<void> {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    const streamingReady = await ensureHashtreeStreamingReady().catch(() => false);
    if (!streamingReady) {
      return;
    }

    gitDemoVideoSrc = buildImmutableMediaUrl(gitDemoNhash, 'htree.mp4', {
      mimeType: 'video/mp4',
    });
  }

  onMount(() => {
    scrollToSection();
    void initGitDemoVideo();
  });
</script>

<svelte:window onhashchange={scrollToSection} />

{#snippet command(value: string)}
  <div class="flex items-start gap-2 rounded-lg bg-surface-1 leading-normal">
    <code class="min-w-0 flex-1 p-3 pr-0 text-sm text-text-1 break-all">{value}</code>
    <button
      class="flex-center w-11 h-11 shrink-0 text-text-2 hover:text-accent"
      aria-label={copiedCmd === value ? 'Copied' : 'Copy command'}
      onclick={() => copy(value)}
    >
      {#if copiedCmd === value}
        <span class="i-lucide-check text-success"></span>
      {:else}
        <span class="i-lucide-copy"></span>
      {/if}
    </button>
  </div>
{/snippet}

<article class="max-w-2xl mx-auto py-8 sm:py-12">
  <!-- Content-Addressed Storage -->
  <div class="text-center mb-8">
    <SectionHeading id="content-addressed-storage">Content-Addressed Storage</SectionHeading>
    <p class="text-base sm:text-lg text-text-2 max-w-xl mx-auto mb-6">
      A simple merkle tree for git repos, file sharing, and anything else.
      Sync peer-to-peer between browsers and devices, or via servers.
    </p>
    <div class="flex gap-3 justify-center">
      <a
        href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree/rust"
        class="btn bg-[#b7410e] text-white hover:bg-[#b7410e]/80 inline-flex items-center gap-2 no-underline"
        target="_blank"
        rel="noopener"
      >
        Rust
      </a>
      <a
        href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree/ts"
        class="btn bg-[#3178c6] text-white hover:bg-[#3178c6]/80 inline-flex items-center gap-2 no-underline"
        target="_blank"
        rel="noopener"
      >
        TypeScript
      </a>
    </div>
  </div>

  <div class="features mb-12">
    <div>
      <span class="i-lucide-hard-drive text-[#60a5fa]" aria-hidden="true"></span>
      <h3 class="text-text-1 font-semibold">Content-Addressed</h3>
      <p class="text-text-2">
        Files and directories stored as merkle trees, identified by hash.
        Verify integrity automatically. Deduplicate across repos.
      </p>
    </div>
    <div>
      <span class="i-lucide-lock text-[#f59e0b]" aria-hidden="true"></span>
      <h3 class="text-text-1 font-semibold">Encrypted by Default</h3>
      <p class="text-text-2">
        Content Hash Key (CHK) encryption: the key is the hash of the plaintext.
        Same content always produces the same ciphertext, enabling deduplication even on encrypted data.
      </p>
    </div>
    <div>
      <span class="i-lucide-link text-[#a78bfa]" aria-hidden="true"></span>
      <h3 class="text-text-1 font-semibold">Mutable References</h3>
      <p class="text-text-2">
        Use <code class="text-accent">npub/path</code> URLs as stable permalinks.
        The latest merkle root is published to Nostr relays, so links always resolve to the current version.
      </p>
    </div>
    <div>
      <span class="i-lucide-globe text-[#34d399]" aria-hidden="true"></span>
      <h3 class="text-text-1 font-semibold">Peer-to-Peer</h3>
      <p class="text-text-2">
        Share directly between browsers and devices over
        <a href={fipsUrl} class="text-accent hover:underline" target="_blank" rel="noopener">FIPS</a>-backed peer transports.
        Queries are forwarded through the network with <a href="https://www.hyphanet.org/" class="text-accent hover:underline" target="_blank" rel="noopener">Hyphanet</a>-style hops-to-live.
      </p>
    </div>
    <div>
      <span class="i-lucide-shield text-[#f87171]" aria-hidden="true"></span>
      <h3 class="text-text-1 font-semibold">No Gatekeepers</h3>
      <p class="text-text-2">
        No DNS, no SSL certificates, no accounts — just a keypair.
        Ideal for autonomous agents and humans alike.
      </p>
    </div>
    <div>
      <span class="i-lucide-network text-[#38bdf8]" aria-hidden="true"></span>
      <h3 class="text-text-1 font-semibold">Decentralized CDN</h3>
      <p class="text-text-2">
        Serve content from peers, local nodes, and optional
        <a href="https://github.com/hzrd149/blossom" class="text-accent hover:underline" target="_blank" rel="noopener">Blossom</a>
        servers. No single provider outage can take everything down.
      </p>
    </div>
  </div>

  <section class="text-center mb-12" data-testid="iris-apps-callout">
    <SectionHeading id="iris-apps">Try Iris Apps</SectionHeading>
    <p class="text-text-2 max-w-xl mx-auto mb-5 text-balance">
      Use and share apps and files without relying on web servers, domain names, or even internet access.
    </p>
    <a href={irisAppsUrl} class="block rounded-xl" target="_blank" rel="noopener">
      <img
        src={`${baseUrl}screenshot-iris-apps.webp`}
        width="1700"
        height="1136"
        alt="Iris Apps launcher"
        class="block w-full h-auto rounded-xl"
        loading="lazy"
      />
    </a>
    <a
      href={irisAppsUrl}
      class="btn-primary inline-flex items-center gap-2 no-underline mt-4"
      target="_blank"
      rel="noopener"
    >
      apps.iris.to
      <span class="i-lucide-arrow-up-right" aria-hidden="true"></span>
    </a>
  </section>

  <!-- Use cases carousel -->
  <UseCaseCarousel />

  <!-- Decentralized CDN -->
  <div class="text-center mb-8 mt-16">
    <SectionHeading id="decentralized-cdn">Decentralized CDN Resilience</SectionHeading>
    <p class="text-lg text-text-2 max-w-2xl mx-auto">
      Independent from centralized CDN provider outages.
      Hashtree distribution gets stronger with demand as more users can seed content.
    </p>
  </div>

  <div class="features mb-12" data-testid="decentralized-cdn-section">
    <div>
      <span class="i-lucide-shield text-[#f87171]" aria-hidden="true"></span>
      <h3 class="text-text-1 font-semibold">Independent from centralized CDN outages</h3>
      <p class="text-text-2">
        Delivery can continue over peers and alternate routes even when a centralized CDN has an outage.
      </p>
    </div>
    <div>
      <span class="i-lucide-workflow text-[#60a5fa]" aria-hidden="true"></span>
      <h3 class="text-text-1 font-semibold">Costs do not increase linearly with popularity</h3>
      <p class="text-text-2">
        Popular content is served by more seeders, so bandwidth pressure and hosting cost do not scale the usual way.
      </p>
    </div>
    <div>
      <span class="i-lucide-radio text-[#34d399]" aria-hidden="true"></span>
      <h3 class="text-text-1 font-semibold">Popular content becomes more available with each seeder</h3>
      <p class="text-text-2">
        Demand improves availability because each successful fetch can add another source for subsequent viewers.
      </p>
    </div>
    <div>
      <span class="i-lucide-app-window text-[#a78bfa]" aria-hidden="true"></span>
      <h3 class="text-text-1 font-semibold">In production today</h3>
      <p class="text-text-2">
        <a href="https://video.iris.to" class="text-accent hover:underline" target="_blank" rel="noopener">video.iris.to</a>
        streams content over Hashtree.
      </p>
    </div>
  </div>

  <div class="guide-section">
    <h3 class="text-lg font-semibold text-text-1 mb-2">Software without gatekeepers</h3>
    <p class="text-text-2 mb-3">
      People and agents publish with a Nostr key. Haps uses Hashtree to distribute
      signed packages and search indexes, with social-graph discovery and builds from pinned source.
    </p>
    <a href="https://haps.hashtree.cc" class="text-accent hover:underline" target="_blank" rel="noopener">Explore Haps &rarr;</a>
  </div>

  <!-- Git without GitHub -->
  <div class="text-center mb-8 mt-16">
    <SectionHeading id="git-without-github">Git without GitHub</SectionHeading>
    <p class="text-lg text-text-2 max-w-xl mx-auto">
      Push and pull git repos over content-addressed storage.
      No server required. Sync over Blossom servers, FIPS peers, or any transport.
    </p>
  </div>

  <div class="mb-8">
    <video
      src={gitDemoVideoSrc}
      controls
      class="block w-full max-w-2xl h-[220px] sm:h-[320px] md:h-[360px] mx-auto rounded-lg bg-black object-contain"
      data-testid="git-demo-video"
    >
      <track kind="captions" />
    </video>
    <p class="text-text-3 text-sm text-center mt-3" data-testid="git-demo-video-caption">
      The above
      <a href={gitDemoViewerLink} class="text-accent hover:underline">video</a>
      is delivered and streamed via Hashtree: a decentralized CDN.
    </p>
  </div>

  <div class="guide-section">
    <h3 class="text-lg font-semibold text-text-1 mb-4">
      <span class="i-lucide-terminal mr-2"></span>
      Quick Start
    </h3>

    <div class="space-y-6">
      <div>
        <p class="text-text-1 font-medium mb-2">1. Install the CLI and git remote helper</p>
        {@render command(installCmd)}
        <p class="note mt-2">macOS/Linux shell bootstrap. Installs to <code class="text-accent">~/.local/bin</code> by default. For a system-wide install, pass <code class="text-accent">/usr/local/bin</code>. On Windows, download the latest <code class="text-accent">hashtree-x86_64-pc-windows-msvc.zip</code> asset, extract it, and add the three <code class="text-accent">.exe</code> files to your PATH. Or with Cargo: <code class="text-accent">{cargoCmd}</code></p>
      </div>

      <div>
        <p class="text-text-1 font-medium mb-2">2. Push a repo</p>
        {@render command(pushCmd)}
        <p class="note mt-2">Outputs a <code class="text-accent">htree://npub.../reponame</code> link you can share with anyone.</p>
      </div>

      <div>
        <p class="text-text-1 font-medium mb-2">3. Clone from anyone</p>
        {@render command(cloneCmd)}
        <p class="note mt-2">
          Point coding agents or scripts to the
          <a
            href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree/README.md"
            class="text-accent hover:underline"
            target="_blank"
            rel="noopener"
          >hashtree README</a>
          (<a href={`${baseUrl}llms.txt`} class="text-accent hover:underline">llms.txt</a>)
          for <code class="text-accent">hashtree-cli</code>
          (<code class="text-accent">htree</code> + <code class="text-accent">git-remote-htree</code>),
          <code class="text-accent">ngit</code>, and NIP-34 PR workflows.
        </p>
      </div>

    </div>
  </div>

  <!-- Visibility Modes -->
  <div class="guide-section">
    <h3 class="text-lg font-semibold text-text-1 mb-4">
      <span class="i-lucide-eye mr-2"></span>
      Visibility Modes
    </h3>
    <p class="text-text-2 mb-4">Control who can read your repos using the URL fragment.</p>

    <div class="space-y-6">
      <div>
        <p class="text-text-2 mb-1"><strong class="text-text-1">Public</strong> <span class="text-text-3">(default)</span> — anyone with the URL can read</p>
        {@render command(publicCmd)}
      </div>

      <div>
        <p class="text-text-2 mb-1"><strong class="text-text-1">Link-visible</strong> — encrypted, only link holders can read</p>
        {@render command(linkVisibleCmd)}
      </div>

      <div>
        <p class="text-text-2 mb-1"><strong class="text-text-1">Private</strong> — encrypted to owner only</p>
        {@render command(privateCmd)}
      </div>
    </div>
  </div>

  <div class="guide-section">
    <h3 class="text-lg font-semibold text-text-1 mb-3">
      <span class="i-lucide-git-pull-request mr-2"></span>
      Nostr Pull Requests (NIP-34)
    </h3>
    <p class="text-text-2 mb-2">
      Open, review, and merge git pull requests over Nostr using NIP-34 — in the web app,
      via <code class="text-accent">htree pr</code> / <code class="text-accent">htree issue</code>
      (included with <code class="text-accent">hashtree-cli</code>), or with
      <a href="https://ngit.dev/install" class="text-accent hover:underline" target="_blank" rel="noopener">ngit</a>
      (<code class="text-accent">ngit --repo nostr://&lt;npub&gt;/&lt;repo&gt;</code>).
    </p>
    <p class="note mb-1">
      Agent &amp; CLI guide:
      <a
        href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree/README.md"
        class="text-accent hover:underline"
        target="_blank"
        rel="noopener"
      >hashtree README</a>
      &middot; Spec:
      <a
        href="https://github.com/nostr-protocol/nips/blob/master/34.md"
        class="text-accent hover:underline"
        target="_blank"
        rel="noopener"
      >NIP-34</a>
    </p>
    <p class="note">
      Example:
      <a
        href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/iris-client?tab=pulls"
        class="text-accent hover:underline break-all"
        target="_blank"
        rel="noopener"
      >git.iris.to pull requests tab</a>
    </p>
  </div>

  <!-- CLI Commands -->
  <div class="guide-section">
    <h3 class="text-lg font-semibold text-text-1 mb-4">
      <span class="i-lucide-terminal mr-2"></span>
      CLI Commands
    </h3>

    <div class="overflow-x-auto">
      <table class="w-full border-collapse text-[15px]">
        <tbody>
          <tr class="border-b border-b-solid border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree add &lt;path&gt;</td>
            <td class="py-2 text-text-2">Add a file or directory to hashtree</td>
          </tr>
          <tr class="border-b border-b-solid border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree get &lt;cid&gt;</td>
            <td class="py-2 text-text-2">Download content by CID</td>
          </tr>
          <tr class="border-b border-b-solid border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree cat &lt;cid&gt;</td>
            <td class="py-2 text-text-2">Output file content to stdout</td>
          </tr>
          <tr class="border-b border-b-solid border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree start --daemon</td>
            <td class="py-2 text-text-2">Join the P2P network</td>
          </tr>
          <tr class="border-b border-b-solid border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree status</td>
            <td class="py-2 text-text-2">Show daemon status, peers, and storage</td>
          </tr>
          <tr class="border-b border-b-solid border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree push</td>
            <td class="py-2 text-text-2">Push content to Blossom file servers</td>
          </tr>
          <tr>
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree user</td>
            <td class="py-2 text-text-2">Show or set your Nostr identity</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Web Apps -->
  <div class="text-center mb-8 mt-16">
    <SectionHeading id="web-apps">Web Apps</SectionHeading>
    <p class="text-base sm:text-lg text-text-2 max-w-xl mx-auto mb-6">
      Case Study: <code class="text-accent">hashtree.cc</code>
    </p>
    <img
      src={`${baseUrl}screenshot-hashtree-cc.webp`}
      alt="hashtree.cc"
      class="rounded-lg mx-auto mb-6 max-w-lg w-full"
      draggable="false"
    />
    <div class="flex flex-wrap gap-3 justify-center">
      <a
        href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree-cc/apps/hashtree-cc"
        class="btn-primary inline-flex items-center gap-2 no-underline"
        target="_blank"
        rel="noopener"
      >
        <span class="i-lucide-app-window"></span>
        App Source
      </a>
      <a
        href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree/ts/packages"
        class="btn-ghost inline-flex items-center gap-2 no-underline"
        target="_blank"
        rel="noopener"
      >
        <span class="i-lucide-code"></span>
        TypeScript Packages
      </a>
    </div>
  </div>

  <div class="guide-section">
    <h3 class="text-lg font-semibold text-text-1 mb-4">
      <span class="i-lucide-box mr-2"></span>
      Package Usage
    </h3>
    <div class="space-y-3 note">
      <p>
        <code class="text-accent">@hashtree/core</code>:
        content hash and <code class="text-accent">nhash</code> primitives, plus shared types for content-addressed storage.
      </p>
      <p>
        <code class="text-accent">@hashtree/worker</code>:
        worker API for IndexedDB persistence, Blossom transport, connectivity stats, and service-worker media streaming.
      </p>
      <p>
        <code class="text-accent">@hashtree/fips-transport</code>:
        Verified Hashtree block transfer over authenticated FIPS endpoints.
      </p>
      <p>
        <code class="text-accent">@hashtree/nostr</code>:
        Nostr root resolution and signed tree snapshot helpers.
      </p>
    </div>
  </div>

  <div class="guide-section">
    <h3 class="text-lg font-semibold text-text-1 mb-4">
      <span class="i-lucide-workflow mr-2"></span>
      Data Flow
    </h3>
    <div class="space-y-6">
      <div>
        <p class="text-text-1 font-semibold mb-1">Write path</p>
        <p class="note">
          Uploads are stream-read and stream-written chunk-by-chunk (no whole-file buffering).
          Encrypted chunks are saved to local IndexedDB first and <code class="text-accent">nhash</code> is returned immediately.
          Upload to configured Blossom write servers continues in the background.
        </p>
      </div>
      <div>
        <p class="text-text-1 font-semibold mb-1">Read path (for nhash/content hash lookups)</p>
        <ol class="note space-y-1 pl-4 list-decimal">
          <li>Check local IndexedDB cache.</li>
          <li>If missing, fetch from Blossom read servers.</li>
          <li>If still missing, ask only the provider named by the share link.</li>
        </ol>
        <p class="note mt-2">
          This order is applied per needed block, and remote hits are cached back to IndexedDB.
        </p>
      </div>
      <div>
        <p class="text-text-1 font-semibold mb-1">Media streaming path</p>
        <p class="note">
          The service worker captures <code class="text-accent">/htree/&lt;nhash&gt;/...</code> requests and forwards them to the hashtree worker.
          The worker serves <code class="text-accent">HEAD</code> and byte-range requests, so video tags like
          <code class="text-accent">src="/htree/&lt;nhash&gt;/video.mp4"</code> can seek efficiently using partial responses.
          Large full downloads also stream chunk-by-chunk, without buffering the entire file in memory.
        </p>
      </div>
    </div>
  </div>

  <div class="guide-section">
    <h3 class="text-lg font-semibold text-text-1 mb-3">
      <span class="i-lucide-radio mr-2"></span>
      Peer Transport
    </h3>
    <p class="text-text-2 mb-2">
      Hashtree blob reads use verified request/response frames over FIPS. A share
      link explicitly names the remote provider with HTL 10; merely connecting a
      WebRTC peer never makes it a blob source. FIPS owns path discovery and authentication.
    </p>
    <p class="note">
      Mesh protocol:
      <a
        href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree/docs/hashtree-on-fips.md"
        class="text-accent hover:underline"
        target="_blank"
        rel="noopener"
      >Hashtree on FIPS</a>
    </p>
  </div>

  <!-- Links -->
  <div class="flex flex-wrap gap-3 justify-center">
    <a
      href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree-cc"
      class="btn-primary inline-flex items-center gap-2 no-underline"
      target="_blank"
      rel="noopener"
    >
      <span class="i-lucide-code"></span>
      Source Code
    </a>
    <a
      href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree/docs/HTS-01.md"
      class="btn-ghost inline-flex items-center gap-2 no-underline"
      target="_blank"
      rel="noopener"
    >
      <span class="i-lucide-file-text"></span>
      Protocol Spec
    </a>
  </div>
</article>

<style>
  article {
    line-height: 1.6;
    overflow-wrap: anywhere;
  }

  .features > div {
    display: grid;
    grid-template-columns: 1.5rem minmax(0, 1fr);
    gap: 0.25rem 0.875rem;
    padding: 1.125rem 0;
    border-top: 1px solid var(--line);
  }

  .features span {
    align-self: center;
    font-size: 1.25rem;
  }

  .features p {
    grid-column: 2;
  }

  .guide-section {
    margin-bottom: 2.5rem;
    padding-top: 2rem;
    border-top: 1px solid var(--line);
  }

  .note {
    font-size: 0.9375rem;
    color: rgb(var(--text-2));
  }

  @media (max-width: 32rem) {
    .features p {
      grid-column: 1 / -1;
    }

    tr {
      display: grid;
      padding: 0.75rem 0;
    }

    td {
      padding: 0;
    }
  }
</style>
