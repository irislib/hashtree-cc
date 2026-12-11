<script lang="ts" module>
  let show = $state(false);
  let url = $state<string | null>(null);

  export function open(shareUrl: string) {
    url = shareUrl;
    show = true;
  }

  export function close() {
    show = false;
    url = null;
  }
</script>

<script lang="ts">
  import QRCode from 'qrcode';
  import CopyText from './CopyText.svelte';

  let qrDataUrl = $state<string | null>(null);

  $effect(() => {
    if (!show || !url) {
      qrDataUrl = null;
      return;
    }
    generateQrCode(url).then((u) => (qrDataUrl = u));
  });

  function showDialog(dialog: HTMLDialogElement) {
    const root = document.documentElement;
    const previous = root.style.overflow;
    dialog.showModal();
    root.style.overflow = 'hidden';
    return {
      destroy() {
        dialog.close();
        root.style.overflow = previous;
      },
    };
  }

  async function handleNativeShare() {
    if (navigator.share && url) {
      try {
        await navigator.share({ url });
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          console.error('Share failed:', e);
        }
      }
    }
  }

  async function generateQrCode(text: string): Promise<string> {
    return QRCode.toDataURL(text, {
      width: 512,
      margin: 4,
      color: { dark: '#000000', light: '#ffffff' },
    });
  }
</script>

{#if show && url}
  <dialog
    use:showDialog
    aria-labelledby="share-title"
    class="fixed inset-0 w-full h-full max-w-none max-h-none border-none bg-transparent text-text-1 p-4 flex-center overscroll-contain"
    oncancel={close}
    onclick={(e) => {
      if (e.target === e.currentTarget) close();
    }}
    data-testid="share-modal-backdrop"
  >
    <div
      class="bg-surface-1 rounded-2xl overflow-auto w-full max-w-sm max-h-full p-4"
      data-testid="share-modal"
    >
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-semibold" id="share-title">Share link</h2>
        <button class="flex-center w-11 h-11 -mr-2 text-text-2 hover:text-text-1" aria-label="Close" onclick={close}>
          <span class="i-lucide-x"></span>
        </button>
      </div>
      <button class="block mx-auto w-full max-w-64 aspect-square" onclick={close} aria-label="Close QR code">
        {#if qrDataUrl}
          <img
            src={qrDataUrl}
            alt="QR Code"
            class="block w-full rounded-lg"
            data-testid="share-qr-code"
          />
        {:else}
          <span class="i-lucide-loader-2 animate-spin text-2xl text-text-3"></span>
        {/if}
      </button>

      <div class="bg-surface-2 p-3 mt-4 rounded-lg">
        <CopyText text={url} truncate={60} class="text-sm" testId="share-copy-url" />
      </div>

      {#if typeof navigator !== 'undefined' && 'share' in navigator}
        <button onclick={handleNativeShare} class="btn-primary mt-3 w-full min-h-11 flex-center gap-2">
          <span class="i-lucide-share"></span>
          Share via…
        </button>
      {/if}
    </div>
  </dialog>
{/if}

<style>
  dialog::backdrop {
    background: rgb(10 8 24 / 0.65);
  }
</style>
