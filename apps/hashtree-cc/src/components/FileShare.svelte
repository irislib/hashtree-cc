<script lang="ts">
  import { uploadBuffer, uploadFileStream } from '../lib/blossomStore';
  import folder from './upload-folder.svg';
  import UploadHistory from './UploadHistory.svelte';

  let dragOver = $state(false);
  let textValue = $state('');

  async function uploadFile(file: File) {
    await uploadFileStream(file);
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    uploadFile(files[0]);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    dragOver = false;
    handleFiles(e.dataTransfer?.files ?? null);
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    dragOver = true;
  }

  function handleDragLeave() {
    dragOver = false;
  }

  async function saveText() {
    if (!textValue.trim()) return;
    const data = new TextEncoder().encode(textValue);
    await uploadBuffer(data, 'text.txt', 'text/plain');
  }

  function handleTextKeydown(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && textValue.trim()) {
      event.preventDefault();
      void saveText();
    }
  }
</script>

<section class="pb-8">
  <label
    class="drop-zone"
    class:dragging={dragOver}
    ondrop={handleDrop}
    ondragover={handleDragOver}
    ondragleave={handleDragLeave}
    data-testid="drop-zone"
  >
    <input
      type="file"
      class="sr-only"
      data-testid="file-input"
      onchange={(e) => handleFiles(e.currentTarget.files)}
    />
    <img src={folder} width="176" height="112" alt="" draggable="false" />
    <span class="text-lg font-semibold">Drop a file or <span class="text-accent">browse</span></span>
  </label>

  <div class="divider text-text-3 text-sm">or</div>

  <div class="editor">
    <textarea
      class="block w-full text-text-1"
      aria-label="Text to share"
      placeholder="Paste or type text here…"
      bind:value={textValue}
      onkeydown={handleTextKeydown}
      data-testid="text-input"
    ></textarea>
    <div class="flex justify-end p-3">
      <button
        class="btn-primary flex items-center gap-2 min-h-11"
        aria-keyshortcuts="Control+Enter Meta+Enter"
        onclick={saveText}
        disabled={!textValue.trim()}
        data-testid="text-save"
      >
        <span class="i-lucide-link" aria-hidden="true"></span>
        Create link
      </button>
    </div>
  </div>

  <UploadHistory />
</section>

<style>
  .drop-zone {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    min-height: clamp(13rem, 27vh, 16rem);
    border-radius: 1.125rem;
    border: 2px dashed rgb(var(--accent) / 0.45);
    background-color: rgb(var(--accent) / 0.04);
    background-image: radial-gradient(rgb(var(--accent) / 0.12) 0.8px, transparent 1px);
    background-size: 16px 16px;
    background-position: center;
    cursor: pointer;
    transition: background-color 150ms, border-color 150ms;
  }

  .drop-zone > :is(img, span) {
    pointer-events: none;
  }

  .drop-zone img {
    filter: drop-shadow(0 6px 6px rgb(75 30 180 / 0.16));
  }

  .drop-zone:hover, .dragging, .drop-zone:focus-within {
    border-color: rgb(var(--accent));
    background-color: rgb(var(--accent) / 0.09);
  }

  .drop-zone:focus-within, .editor:has(textarea:focus) {
    outline: 2px solid rgb(var(--accent));
    outline-offset: 3px;
  }

  .divider {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin: 1.375rem 0;
  }

  .divider::before, .divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--line);
  }

  .editor {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    min-height: 10rem;
    background: var(--sheet);
    border: 1px solid rgb(var(--surface-3));
    border-radius: 1rem;
    box-shadow: 0 2px 6px rgb(22 16 66 / 0.04);
  }

  @media (pointer: fine) {
    .editor { resize: vertical; }
  }

  textarea {
    resize: none;
    flex: 1 1 auto;
    padding: 1rem 1.125rem 0;
    border: 0;
    outline: none;
    background: transparent;
    font: inherit;
    line-height: 1.5;
  }

  .editor button:disabled {
    background: rgb(var(--accent) / 0.14);
    color: rgb(var(--accent));
    opacity: 1;
  }

  textarea::placeholder {
    color: rgb(var(--text-3));
  }

  @media (max-width: 40rem), (max-height: 44rem) {
    .drop-zone {
      min-height: clamp(9rem, 24vh, 12.5rem);
      gap: 0.25rem;
    }

    .drop-zone img {
      width: auto;
      height: clamp(4.5rem, 12vh, 6rem);
    }

    .divider {
      margin: 0.875rem 0;
    }

    .editor {
      min-height: 8.5rem;
    }
  }
</style>
