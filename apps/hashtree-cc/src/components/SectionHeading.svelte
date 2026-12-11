<script lang="ts">
  let { id, children }: { id: string; children: any } = $props();

  function onclick(e: MouseEvent) {
    e.preventDefault();
    history.pushState(null, '', `/#/dev/${id}`);
    document.getElementById(id)?.scrollIntoView({});
  }
</script>

<h2 {id} class="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-text-1 mb-4 text-center scroll-mt-4">
  <a href="/#/dev/{id}" {onclick} class="group relative no-underline text-text-1">
    <span class="hidden md:inline absolute right-full pr-2 opacity-0 group-hover:opacity-40 transition-opacity" aria-hidden="true">#</span>{@render children()}
  </a>
</h2>
