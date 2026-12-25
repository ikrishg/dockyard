<script lang="ts">
  import { apps, open } from "$/lib/config/apps.svelte";
</script>

<nav
  aria-label="Dock"
  class="fixed inset-x-0 bottom-2 z-[99999] mx-auto w-max rounded-3xl bg-white/10 px-4 backdrop-blur-[67px]"
>
  <ul class="flex items-center gap-3">
    {#each Object.values($apps).filter((app) => app.inDock || app.isOpen) as app (app.id)}
      <li>
        <button
          type="button"
          class="dock-item"
          data-launch={app.inDock ? app.id : undefined}
          onclick={() => open(app.id)}
        >
          <img src={app.icon} alt="" width="50" height="50" />
          <span class="tooltip">{app.name}</span>
          {#if app.isOpen}
            <span class="sr-only">(open)</span>
            <span
              class="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-white/80"
            ></span>
          {/if}
        </button>
      </li>
    {/each}
  </ul>
</nav>

<style>
  .dock-item {
    position: relative;
    display: block;
    padding-block: 0.5rem 0.65rem;
    border-radius: 0.75rem;
  }

  img {
    transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
    transform-origin: bottom;
  }

  .tooltip {
    position: absolute;
    bottom: calc(100% + 0.75rem);
    left: 50%;
    translate: -50% 0;
    padding: 0.2rem 0.6rem;
    border-radius: 0.4rem;
    background: rgb(24 24 27 / 0.95);
    color: white;
    font-size: 0.75rem;
    opacity: 0;
    pointer-events: none;
    transition: opacity 120ms ease;
  }

  .dock-item:focus-visible .tooltip {
    opacity: 1;
  }

  .dock-item:active img {
    transform: scale(0.95);
  }

  @media (hover: hover) and (pointer: fine) {
    .dock-item:hover .tooltip {
      opacity: 1;
    }

    .dock-item:hover:not(:active) img {
      transform: scale(1.18);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .dock-item img {
      transform: none !important;
    }
  }
</style>
