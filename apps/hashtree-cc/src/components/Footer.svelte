<script lang="ts">
  import { resolveIrisToolkitLink } from '../lib/irisToolkitLink';

  const irisLink = resolveIrisToolkitLink(undefined, { openWebInNewTab: true });
</script>

<footer class="flex flex-col sm:flex-row items-center justify-center gap-x-3 text-text-3 text-xs sm:text-[13px] py-5 px-4">
  <div class="flex items-center gap-2 sm:gap-3">
    <a href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree-cc" target="_blank" rel="noopener">
      <span class="i-lucide-git-branch" aria-hidden="true"></span>
      hashtree-cc
    </a>
    <span>&middot;</span>
    <a href="https://haps.hashtree.cc" target="_blank" rel="noopener">Haps package manager</a>
  </div>
  <span class="hidden sm:inline">&middot;</span>
  <div class="flex items-center gap-2 sm:gap-3">
    <span>MIT License</span>
    <span>&middot;</span>
    <a href={irisLink.href} target={irisLink.target} rel={irisLink.rel}>Iris: The Freedom Toolkit</a>
  </div>
</footer>

<style>
  a {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    color: inherit;
    min-height: 2.25rem;
    text-decoration: none;
    text-align: center;
  }

  a:hover {
    color: rgb(var(--accent));
    text-decoration: underline;
  }
</style>
