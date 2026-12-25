<script lang="ts">
  import { getPrograms } from "$/lib/config/api";
  import { apps } from "$/lib/config/apps.svelte";
  import Application from "./Application.svelte";

  let now = $state(new Date());

  const isVisible = $derived($apps.clock.isOpen && !$apps.clock.isMinimized);

  $effect(() => {
    if (!isVisible) return;

    now = new Date();
    const interval = setInterval(() => (now = new Date()), 1000);
    return () => clearInterval(interval);
  });

  const countdowns = $derived(
    getPrograms(now)
      .map((program) => {
        const start = new Date(program.start);
        const isUpcoming = start > now;
        const target = isUpcoming ? start : new Date(program.end);
        return {
          id: program.id,
          name: program.name,
          label: isUpcoming ? "Starts in" : "Ends in",
          left: target.getTime() - now.getTime(),
        };
      })
      .filter(({ left }) => left > 0)
      .sort((a, b) => a.left - b.left)
  );

  function formatLeft(ms: number) {
    const seconds = Math.floor(ms / 1000);
    const days = Math.floor(seconds / 86_400);
    const hours = Math.floor(seconds / 3600) % 24;
    const minutes = Math.floor(seconds / 60) % 60;

    return `${days}d ${hours}h ${minutes}m ${seconds % 60}s`;
  }
</script>

<Application
  id="clock"
  className="border border-zinc-700/50 bg-black/85 text-white backdrop-blur-2xl"
>
  <h1
    class="border-b border-zinc-800 p-4 text-xl font-semibold text-orange-400"
  >
    YSWS Timer
  </h1>
  <ul class="divide-y divide-zinc-800">
    {#each countdowns as countdown (countdown.id)}
      <li class="flex items-baseline justify-between gap-8 p-4">
        <p>{countdown.name}</p>
        <p class="text-right">
          <span class="text-xs text-zinc-400">{countdown.label}</span>
          <span class="ml-1 text-lg font-light tabular-nums"
            >{formatLeft(countdown.left)}</span
          >
        </p>
      </li>
    {:else}
      <li class="max-w-xs p-4 text-sm text-zinc-300">
        Nothing to count down to. No program on the list is running or about to
        start.
      </li>
    {/each}
  </ul>
</Application>
