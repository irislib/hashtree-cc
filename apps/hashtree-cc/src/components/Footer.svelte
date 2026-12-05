<script lang="ts">
  import { resolveIrisToolkitLink } from '../lib/irisToolkitLink';

  const irisLink = resolveIrisToolkitLink(undefined, { openWebInNewTab: true });
</script>

<footer class="py-6 px-4 text-center text-text-3 text-xs">
  <a href="https://git.iris.to/#/npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm/hashtree-cc" class="text-text-3 hover:text-text-2 no-underline" target="_blank" rel="noopener">
    hashtree-cc
  </a>
  &middot;
  <a href="https://haps.hashtree.cc" class="text-text-3 hover:text-text-2 no-underline" target="_blank" rel="noopener">
    Haps package manager
  </a>
  &middot; MIT License
  &middot;
  <a
    href={irisLink.href}
    class="text-text-3 hover:text-text-2 no-underline whitespace-nowrap"
    target={irisLink.target}
    rel={irisLink.rel}
  >
    Iris: The Freedom Toolkit
  </a>
</footer>
