<script lang="ts">
  import { connectivityStore } from '../lib/workerClient';
  import { p2pStore } from '../lib/p2p';

  let connectivity = $derived($connectivityStore);
  let p2p = $derived($p2pStore);
  let peerCount = $derived(p2p.peerCount);
  let configuredRelays = $derived(p2p.relayCount);
  let connectedRelays = $derived(p2p.connectedRelayCount);
  let displayRelays = $derived.by(() => connectedRelays > 0 ? connectedRelays : configuredRelays);
  let totalConnections = $derived(displayRelays + peerCount);

  let color = $derived.by(() => {
    if (!connectivity.online) return '#ff5f56';
    if (peerCount > 0) return '#58a6ff';
    if (connectedRelays > 0) return '#2ba640';
    if (configuredRelays > 0) return '#f4bf4f';
    return '#ff5f56';
  });

  let title = $derived.by(() => {
    if (!connectivity.online) return 'Offline';
    if (peerCount > 0) return `${peerCount} peer${peerCount !== 1 ? 's' : ''}, ${connectedRelays} relay${connectedRelays !== 1 ? 's' : ''}`;
    if (connectedRelays === 0) {
      return configuredRelays > 0
        ? `Connecting to ${configuredRelays} relay${configuredRelays !== 1 ? 's' : ''}`
        : 'No relays configured';
    }
    return `${connectedRelays} relay${connectedRelays !== 1 ? 's' : ''}, no peers`;
  });
</script>

<a
  href="/#/settings"
  class="inline-flex items-center h-11 gap-1.5 no-underline text-text-2 hover:text-accent"
  {title}
  aria-label={`Network settings, ${title}`}
  data-testid="connectivity-indicator"
>
  <span class="i-lucide-wifi" style="color: {color}"></span>
  <span class="text-sm font-medium tabular-nums">{totalConnections}</span>
  <span class="h-4 w-px bg-surface-3 mx-1 sm:mx-2"></span>
  <span class="i-lucide-settings"></span>
</a>
