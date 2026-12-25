<script lang="ts">
  import { apps, open } from "$/lib/config/apps.svelte";
</script>

<div class="my-4 flex flex-row flex-wrap gap-6">
  {#each Object.values($apps).filter((app) => app.onDesktop) as app (app.id)}
    <button
      type="button"
      class="flex w-20 flex-col items-center rounded-lg py-1"
      data-launch={app.id}
      onclick={() => open(app.id)}
    >
      <img src={app.icon} alt="" width="56" height="56" class="mb-2" />
      <span class="truncate text-xs text-white">{app.name}</span>
    </button>
  {/each}
</div>
