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

<section class="py-12">
  <!-- Content-Addressed Storage -->
  <div class="text-center mb-8">
    <SectionHeading id="content-addressed-storage">Content-Addressed Storage</SectionHeading>
    <p class="text-lg text-text-2 max-w-xl mx-auto mb-6">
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

  <div class="grid md:grid-cols-3 gap-4 mb-8">
    <div class="bg-surface-1 rounded-xl p-5">
      <div class="i-lucide-hard-drive text-2xl text-[#60a5fa] mb-3"></div>
      <h3 class="text-text-1 font-semibold mb-2">Content-Addressed</h3>
      <p class="text-text-2 text-sm">
        Files and directories stored as merkle trees, identified by hash.
        Verify integrity automatically. Deduplicate across repos.
      </p>
    </div>
    <div class="bg-surface-1 rounded-xl p-5">
      <div class="i-lucide-lock text-2xl text-[#f59e0b] mb-3"></div>
      <h3 class="text-text-1 font-semibold mb-2">Encrypted by Default</h3>
      <p class="text-text-2 text-sm">
        Content Hash Key (CHK) encryption: the key is the hash of the plaintext.
        Same content always produces the same ciphertext, enabling deduplication even on encrypted data.
      </p>
    </div>
    <div class="bg-surface-1 rounded-xl p-5">
      <div class="i-lucide-link text-2xl text-[#a78bfa] mb-3"></div>
      <h3 class="text-text-1 font-semibold mb-2">Mutable References</h3>
      <p class="text-text-2 text-sm">
        Use <code class="text-accent">npub/path</code> URLs as stable permalinks.
        The latest merkle root is published to Nostr relays, so links always resolve to the current version.
      </p>
    </div>
    <div class="bg-surface-1 rounded-xl p-5">
      <div class="i-lucide-globe text-2xl text-[#34d399] mb-3"></div>
      <h3 class="text-text-1 font-semibold mb-2">Peer-to-Peer</h3>
      <p class="text-text-2 text-sm">
        Share directly between browsers and devices over
        <a href={fipsUrl} class="text-accent hover:underline" target="_blank" rel="noopener">FIPS</a>-backed peer transports.
        Queries are forwarded through the network with <a href="https://www.hyphanet.org/" class="text-accent hover:underline" target="_blank" rel="noopener">Hyphanet</a>-style hops-to-live.
      </p>
    </div>
    <div class="bg-surface-1 rounded-xl p-5">
      <div class="i-lucide-shield text-2xl text-[#f87171] mb-3"></div>
      <h3 class="text-text-1 font-semibold mb-2">No Gatekeepers</h3>
      <p class="text-text-2 text-sm">
        No DNS, no SSL certificates, no accounts — just a keypair.
        Ideal for autonomous agents and humans alike.
      </p>
    </div>
    <div class="bg-surface-1 rounded-xl p-5">
      <div class="i-lucide-network text-2xl text-[#38bdf8] mb-3"></div>
      <h3 class="text-text-1 font-semibold mb-2">Decentralized CDN</h3>
      <p class="text-text-2 text-sm">
        Serve content from peers, local nodes, and optional
        <a href="https://github.com/hzrd149/blossom" class="text-accent hover:underline" target="_blank" rel="noopener">Blossom</a>
        servers. No single provider outage can take everything down.
      </p>
    </div>
  </div>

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

  <div class="grid md:grid-cols-2 gap-4 mb-8" data-testid="decentralized-cdn-section">
    <div class="bg-surface-1 rounded-xl p-5">
      <div class="i-lucide-shield text-2xl text-[#f87171] mb-3"></div>
      <h3 class="text-text-1 font-semibold mb-2">Independent from centralized CDN outages</h3>
      <p class="text-text-2 text-sm">
        Delivery can continue over peers and alternate routes even when a centralized CDN has an outage.
      </p>
    </div>
    <div class="bg-surface-1 rounded-xl p-5">
      <div class="i-lucide-workflow text-2xl text-[#60a5fa] mb-3"></div>
      <h3 class="text-text-1 font-semibold mb-2">Costs do not increase linearly with popularity</h3>
      <p class="text-text-2 text-sm">
        Popular content is served by more seeders, so bandwidth pressure and hosting cost do not scale the usual way.
      </p>
    </div>
    <div class="bg-surface-1 rounded-xl p-5">
      <div class="i-lucide-radio text-2xl text-[#34d399] mb-3"></div>
      <h3 class="text-text-1 font-semibold mb-2">Popular content becomes more available with each seeder</h3>
      <p class="text-text-2 text-sm">
        Demand improves availability because each successful fetch can add another source for subsequent viewers.
      </p>
    </div>
    <div class="bg-surface-1 rounded-xl p-5">
      <div class="i-lucide-app-window text-2xl text-[#a78bfa] mb-3"></div>
      <h3 class="text-text-1 font-semibold mb-2">In production today</h3>
      <p class="text-text-2 text-sm">
        <a href="https://video.iris.to" class="text-accent hover:underline" target="_blank" rel="noopener">video.iris.to</a>
        streams content over Hashtree.
      </p>
    </div>
  </div>

  <div class="bg-surface-1 rounded-xl p-6 mb-8" data-testid="iris-apps-callout">
    <div class="flex items-start gap-4">
      <div class="i-lucide-app-window text-2xl text-[#60a5fa] mt-0.5"></div>
      <div class="space-y-3">
        <div>
          <h3 class="text-lg font-semibold text-text-1 mb-2">Try Iris Apps</h3>
          <p class="text-text-2 text-sm">
            Use and share apps and files without relying on web servers, domain names, or even internet access.
          </p>
        </div>
        <div class="flex flex-wrap gap-3">
          <a
            href={irisAppsUrl}
            class="btn bg-accent text-white hover:bg-accent/80 inline-flex items-center gap-2 no-underline"
            target="_blank"
            rel="noopener"
          >
            apps.iris.to
          </a>
        </div>
      </div>
    </div>
  </div>

  <!-- Git without GitHub -->
  <div class="bg-surface-1 rounded-xl p-6 mb-8">
    <h3 class="text-lg font-semibold text-text-1 mb-2">Software without gatekeepers</h3>
    <p class="text-text-2 text-sm mb-3">
      People and agents publish with a Nostr key. Haps uses Hashtree to distribute
      signed packages and search indexes, with social-graph discovery and builds from pinned source.
    </p>
    <a href="https://haps.hashtree.cc" class="text-accent hover:underline" target="_blank" rel="noopener">Explore Haps &rarr;</a>
  </div>

  <div class="text-center mb-8 mt-16">
    <SectionHeading id="git-without-github">Git without GitHub</SectionHeading>
    <p class="text-lg text-text-2 max-w-xl mx-auto">
      Push and pull git repos over content-addressed storage.
      No server required. Sync over Blossom servers, FIPS peers, or any transport.
    </p>
  </div>

  <div class="bg-surface-1 rounded-xl p-4 mb-8">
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

  <div class="bg-surface-1 rounded-xl p-6 mb-8">
    <h3 class="text-lg font-semibold text-text-1 mb-4">
      <span class="i-lucide-terminal mr-2"></span>
      Quick Start
    </h3>

    <div class="space-y-4">
      <div>
        <p class="text-text-2 text-sm mb-2">1. Install the CLI and git remote helper</p>
        <div class="bg-surface-0 rounded-lg p-3 flex items-start justify-between gap-2 font-mono text-sm">
          <code class="text-accent text-xs break-all whitespace-pre-wrap">{installCmd}</code>
          <button class="shrink-0 text-text-3 hover:text-text-1 transition-colors mt-0.5" onclick={() => copy(installCmd)}>
            {#if copiedCmd === installCmd}
              <span class="i-lucide-check text-success"></span>
            {:else}
              <span class="i-lucide-copy"></span>
            {/if}
          </button>
        </div>
        <p class="text-text-3 text-xs mt-2">
          macOS/Linux shell bootstrap. Installs <code class="text-accent">htree</code>, <code class="text-accent">htree-cashu</code>, and <code class="text-accent">git-remote-htree</code> into <code class="text-accent">~/.local/bin</code> by default (for a system-wide install, use <code class="text-accent">| sh -s -- /usr/local/bin</code>). On Windows, download the latest <code class="text-accent">hashtree-x86_64-pc-windows-msvc.zip</code> asset, extract it, and add the three <code class="text-accent">.exe</code> files to your PATH. Or install with Cargo (<code class="text-accent">{cargoCmd}</code>) or
          <a
            href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree/rust/README.md"
            class="text-accent hover:underline"
            target="_blank"
            rel="noopener"
          >Homebrew</a>.
        </p>
      </div>

      <div>
        <p class="text-text-2 text-sm mb-2">2. Push a repo</p>
        <div class="bg-surface-0 rounded-lg p-3 flex items-center justify-between gap-2 font-mono text-sm">
          <code class="text-accent truncate">{pushCmd}</code>
          <button class="shrink-0 text-text-3 hover:text-text-1 transition-colors" onclick={() => copy(pushCmd)}>
            {#if copiedCmd === pushCmd}
              <span class="i-lucide-check text-success"></span>
            {:else}
              <span class="i-lucide-copy"></span>
            {/if}
          </button>
        </div>
        <p class="text-text-3 text-xs mt-2">
          <code class="text-accent">self</code> uses your auto-generated key in <code class="text-accent">~/.hashtree/keys</code> (<code class="text-accent">htree user</code> prints your <code class="text-accent">npub</code>) and outputs a shareable <code class="text-accent">htree://npub.../myrepo</code> link.
        </p>
      </div>

      <div>
        <p class="text-text-2 text-sm mb-2">3. Clone from anyone</p>
        <div class="bg-surface-0 rounded-lg p-3 flex items-center justify-between gap-2 font-mono text-sm">
          <code class="text-accent truncate">{cloneCmd}</code>
          <button class="shrink-0 text-text-3 hover:text-text-1 transition-colors" onclick={() => copy(cloneCmd)}>
            {#if copiedCmd === cloneCmd}
              <span class="i-lucide-check text-success"></span>
            {:else}
              <span class="i-lucide-copy"></span>
            {/if}
          </button>
        </div>
        <p class="text-text-3 text-xs mt-2">
          Point coding agents or scripts to the
          <a
            href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree/README.md"
            class="text-accent hover:underline"
            target="_blank"
            rel="noopener"
          >hashtree README</a>
          (<a href={`${baseUrl}llms.txt`} class="text-accent hover:underline">llms.txt</a>)
          or install the
          <a
            href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree/plugins/hashtree-git/README.md"
            class="text-accent hover:underline"
            target="_blank"
            rel="noopener"
          >agent plugin</a>
          for <code class="text-accent">hashtree-cli</code>
          (<code class="text-accent">htree</code> + <code class="text-accent">git-remote-htree</code>),
          <code class="text-accent">ngit</code>, and NIP-34 PR workflows.
        </p>
      </div>

    </div>
  </div>

  <!-- Visibility Modes -->
  <div class="bg-surface-1 rounded-xl p-6 mb-8">
    <h3 class="text-lg font-semibold text-text-1 mb-4">
      <span class="i-lucide-eye mr-2"></span>
      Visibility Modes
    </h3>
    <p class="text-text-2 text-sm mb-4">Control who can read your repos using the URL fragment.</p>

    <div class="space-y-4">
      <div>
        <p class="text-text-2 text-sm mb-1"><strong class="text-text-1">Public</strong> <span class="text-text-3">(default)</span> — anyone with the URL can read</p>
        <div class="bg-surface-0 rounded-lg p-3 flex items-center justify-between gap-2 font-mono text-sm">
          <code class="text-accent truncate">{publicCmd}</code>
          <button class="shrink-0 text-text-3 hover:text-text-1 transition-colors" onclick={() => copy(publicCmd)}>
            {#if copiedCmd === publicCmd}
              <span class="i-lucide-check text-success"></span>
            {:else}
              <span class="i-lucide-copy"></span>
            {/if}
          </button>
        </div>
      </div>

      <div>
        <p class="text-text-2 text-sm mb-1"><strong class="text-text-1">Link-visible</strong> — encrypted, only link holders can read</p>
        <div class="bg-surface-0 rounded-lg p-3 flex items-center justify-between gap-2 font-mono text-sm">
          <code class="text-accent truncate">{linkVisibleCmd}</code>
          <button class="shrink-0 text-text-3 hover:text-text-1 transition-colors" onclick={() => copy(linkVisibleCmd)}>
            {#if copiedCmd === linkVisibleCmd}
              <span class="i-lucide-check text-success"></span>
            {:else}
              <span class="i-lucide-copy"></span>
            {/if}
          </button>
        </div>
        <p class="text-text-3 text-xs mt-2">
          First push prints a secret <code class="text-accent">#k=...</code> URL — set your remote to it, push again, and keep <code class="text-accent">#k=...</code> private.
        </p>
      </div>

      <div>
        <p class="text-text-2 text-sm mb-1"><strong class="text-text-1">Private</strong> — encrypted to owner only</p>
        <div class="bg-surface-0 rounded-lg p-3 flex items-center justify-between gap-2 font-mono text-sm">
          <code class="text-accent truncate">{privateCmd}</code>
          <button class="shrink-0 text-text-3 hover:text-text-1 transition-colors" onclick={() => copy(privateCmd)}>
            {#if copiedCmd === privateCmd}
              <span class="i-lucide-check text-success"></span>
            {:else}
              <span class="i-lucide-copy"></span>
            {/if}
          </button>
        </div>
      </div>
    </div>
  </div>

  <div class="bg-surface-1 rounded-xl p-6 mb-8">
    <h3 class="text-lg font-semibold text-text-1 mb-3">
      <span class="i-lucide-git-pull-request mr-2"></span>
      Nostr Pull Requests (NIP-34)
    </h3>
    <p class="text-text-2 text-sm mb-2">
      Open, review, comment, merge, close, and reopen git pull requests and issues over Nostr using NIP-34 — in the web app,
      via <code class="text-accent">htree pr</code> / <code class="text-accent">htree issue</code>
      (included with <code class="text-accent">hashtree-cli</code>), or with
      <a href="https://ngit.dev/install" class="text-accent hover:underline" target="_blank" rel="noopener">ngit</a>
      (<code class="text-accent">ngit --repo nostr://&lt;npub&gt;/&lt;repo&gt;</code>) for labels, kind <code class="text-accent">1617</code> patches, CI, or <code class="text-accent">nostr://</code> repos.
    </p>
    <p class="text-text-3 text-xs mb-1">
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
    <p class="text-text-3 text-xs">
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
  <div class="bg-surface-1 rounded-xl p-6 mb-8">
    <h3 class="text-lg font-semibold text-text-1 mb-4">
      <span class="i-lucide-terminal mr-2"></span>
      CLI Commands
    </h3>

    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <tbody>
          <tr class="border-b border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree add &lt;path&gt; [--publish &lt;name&gt;]</td>
            <td class="py-2 text-text-2">Store a file or directory (CHK-encrypted by default) and optionally publish a mutable ref</td>
          </tr>
          <tr class="border-b border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree get &lt;cid|nhash|htree-url&gt;</td>
            <td class="py-2 text-text-2">Download content by CID, nhash, htree:// URL, or social-graph name</td>
          </tr>
          <tr class="border-b border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree cat &lt;cid|nhash|htree-url&gt;</td>
            <td class="py-2 text-text-2">Output file content to stdout</td>
          </tr>
          <tr class="border-b border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree push &lt;cid|nhash&gt;</td>
            <td class="py-2 text-text-2">Push blobs to configured Blossom file servers</td>
          </tr>
          <tr class="border-b border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree publish &lt;name&gt; &lt;hash&gt;</td>
            <td class="py-2 text-text-2">Publish a hash to Nostr under npub/&lt;name&gt;</td>
          </tr>
          <tr class="border-b border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree clone &lt;url|name&gt;</td>
            <td class="py-2 text-text-2">Find and clone a Git repository via htree:// or your social graph</td>
          </tr>
          <tr class="border-b border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree pr &lt;cmd&gt;</td>
            <td class="py-2 text-text-2">NIP-34 pull requests: create, list, view, comment, merge, close, reopen, draft</td>
          </tr>
          <tr class="border-b border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree issue &lt;cmd&gt;</td>
            <td class="py-2 text-text-2">NIP-34 issues: list, view, create, comment, resolve, close, reopen</td>
          </tr>
          <tr class="border-b border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree start [--daemon]</td>
            <td class="py-2 text-text-2">Start the local daemon (Blossom cache &amp; FIPS P2P)</td>
          </tr>
          <tr class="border-b border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree status</td>
            <td class="py-2 text-text-2">Show daemon status, peers, and storage</td>
          </tr>
          <tr class="border-b border-surface-2">
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree user</td>
            <td class="py-2 text-text-2">Show or set your Nostr identity (auto-generates a key if absent)</td>
          </tr>
          <tr>
            <td class="py-2 pr-4 font-mono text-accent whitespace-nowrap">htree update</td>
            <td class="py-2 text-text-2">Self-update the htree binary</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Web Apps -->
  <div class="text-center mb-8 mt-16">
    <SectionHeading id="web-apps">Web Apps</SectionHeading>
    <p class="text-lg text-text-2 max-w-xl mx-auto mb-6">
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

  <div class="bg-surface-1 rounded-xl p-6 mb-8">
    <h3 class="text-lg font-semibold text-text-1 mb-4">
      <span class="i-lucide-box mr-2"></span>
      Package Usage
    </h3>
    <div class="space-y-3 text-xs text-text-3">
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

  <div class="bg-surface-1 rounded-xl p-6 mb-8">
    <h3 class="text-lg font-semibold text-text-1 mb-4">
      <span class="i-lucide-workflow mr-2"></span>
      Data Flow
    </h3>
    <div class="space-y-4">
      <div>
        <p class="text-text-1 text-sm font-medium mb-1">Write path</p>
        <p class="text-text-3 text-xs">
          Uploads are stream-read and stream-written chunk-by-chunk (no whole-file buffering).
          Encrypted chunks are saved to local IndexedDB first and <code class="text-accent">nhash</code> is returned immediately.
          Upload to configured Blossom write servers continues in the background.
        </p>
      </div>
      <div>
        <p class="text-text-1 text-sm font-medium mb-1">Read path (for nhash/content hash lookups)</p>
        <ol class="text-text-3 text-xs space-y-1 pl-4 list-decimal">
          <li>Check local IndexedDB cache.</li>
          <li>If missing, fetch from Blossom read servers.</li>
          <li>If still missing, ask only the provider named by the share link.</li>
        </ol>
        <p class="text-text-3 text-xs mt-2">
          This order is applied per needed block, and remote hits are cached back to IndexedDB.
        </p>
      </div>
      <div>
        <p class="text-text-1 text-sm font-medium mb-1">Media streaming path</p>
        <p class="text-text-3 text-xs">
          The service worker captures <code class="text-accent">/htree/&lt;nhash&gt;/...</code> requests and forwards them to the hashtree worker.
          The worker serves <code class="text-accent">HEAD</code> and byte-range requests, so video tags like
          <code class="text-accent">src="/htree/&lt;nhash&gt;/video.mp4"</code> can seek efficiently using partial responses.
          Large full downloads also stream chunk-by-chunk, without buffering the entire file in memory.
        </p>
      </div>
    </div>
  </div>

  <div class="bg-surface-1 rounded-xl p-6 mb-8">
    <h3 class="text-lg font-semibold text-text-1 mb-3">
      <span class="i-lucide-radio mr-2"></span>
      Peer Transport
    </h3>
    <p class="text-text-2 text-sm mb-2">
      Hashtree blob reads use verified request/response frames over FIPS. A share
      link explicitly names the remote provider with HTL 10; merely connecting a
      WebRTC peer never makes it a blob source. FIPS owns path discovery and authentication.
    </p>
    <p class="text-text-3 text-xs">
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
</section>
