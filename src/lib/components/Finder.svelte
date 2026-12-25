<script lang="ts">
  import { ArrowDown, ArrowUp, ExternalLink } from "@lucide/svelte";
  import clsx from "clsx";
  import { onMount } from "svelte";
  import {
    getPrograms,
    types,
    type DataListElement,
    type Type,
  } from "$/lib/config/api";
  import Application from "./Application.svelte";

  const phases = ["running", "upcoming", "ended"] as const;
  type Phase = (typeof phases)[number];

  const typeLabels: Record<Type, string> = {
    flagship: "Flagship",
    ysws: "YSWS",
  };
  const phaseLabels: Record<Phase, string> = {
    running: "Running",
    upcoming: "Upcoming",
    ended: "Ended",
  };

  // The page is prerendered, so start from Hack Club's own time zone and the
  // build time, then switch to the visitor's clock once the page is live.
  let now = $state(new Date());
  let timeZone = $state<string | undefined>("America/New_York");

  onMount(() => {
    now = new Date();
    timeZone = undefined;
  });

  let selectedPhase = $state<Phase | "all">("all");
  let selectedType = $state<Type | "all">("all");
  let sort = $state<"asc" | "desc">("desc");

  const phaseOf = (program: DataListElement): Phase =>
    program.status === "active"
      ? "running"
      : new Date(program.start) > now
        ? "upcoming"
        : "ended";

  const programs = $derived(getPrograms(now));

  const visible = $derived(
    programs
      .map((p) => ({ ...p, phase: phaseOf(p) }))
      .filter((p) => selectedPhase === "all" || p.phase === selectedPhase)
      .filter((p) => selectedType === "all" || p.type === selectedType)
      .sort((a, b) => {
        const byEnd = new Date(a.end).getTime() - new Date(b.end).getTime();
        return sort === "asc" ? byEnd : -byEnd;
      })
  );

  // Set only when every program on the list is over.
  const lastEnded = $derived(
    programs.length > 0 && programs.every((p) => phaseOf(p) === "ended")
      ? programs.reduce((a, b) => (new Date(b.end) > new Date(a.end) ? b : a))
      : undefined
  );

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone,
    }).format(new Date(value));

  const groups = $derived([
    {
      label: "Status",
      options: (["all", ...phases] as const).map((value) => ({
        value,
        label: value === "all" ? "All" : phaseLabels[value],
        selected: selectedPhase === value,
        select: () => (selectedPhase = value),
      })),
    },
    {
      label: "Type",
      options: (["all", ...types] as const).map((value) => ({
        value,
        label: value === "all" ? "All" : typeLabels[value],
        selected: selectedType === value,
        select: () => (selectedType = value),
      })),
    },
  ]);
</script>

<Application
  id="finder"
  className="border border-zinc-700/50 bg-zinc-900/95 text-zinc-100 backdrop-blur-2xl md:w-3xl md:h-140"
>
  <div class="flex min-h-0 flex-1 flex-col md:flex-row">
    <aside
      class="flex shrink-0 flex-col gap-2 border-b border-zinc-800 p-3 md:w-44 md:gap-5 md:border-r md:border-b-0 md:p-2"
    >
      {#each groups as group (group.label)}
        <div
          role="group"
          aria-label={group.label}
          class="flex items-center gap-1 md:flex-col md:items-stretch"
        >
          <p
            class="w-14 shrink-0 text-xs font-medium text-zinc-400 md:w-auto md:px-2 md:py-1"
          >
            {group.label}
          </p>
          {#each group.options as option (option.value)}
            <button
              type="button"
              aria-pressed={option.selected}
              class={clsx(
                "rounded px-2 py-1.5 text-left text-xs transition-colors md:py-1 md:text-sm",
                option.selected
                  ? "bg-blue-600 text-white"
                  : "text-zinc-300 hover:bg-zinc-700/50"
              )}
              onclick={option.select}
            >
              {option.label}
            </button>
          {/each}
        </div>
      {/each}
    </aside>

    <div class="min-h-0 min-w-0 flex-1 overflow-y-auto bg-zinc-800/60">
      <div class="border-b border-zinc-700/60 p-4">
        <h1 class="text-lg font-semibold">Hack Club YSWS programs</h1>
        <p class="mt-1 max-w-prose text-sm text-zinc-300">
          YSWS means “You Ship, We Ship”: teenagers finish a project, and Hack
          Club sends them something for it.
        </p>
        {#if lastEnded}
          <p
            class="mt-3 max-w-prose rounded-md bg-amber-400/10 px-3 py-2 text-sm text-amber-100"
          >
            Every program on this list is over. The last one, {lastEnded.name},
            ended on {formatDate(lastEnded.end)}. For what is open now, see
            <a
              class="font-medium underline underline-offset-2"
              href="https://hackclub.com/programs"
              target="_blank"
              rel="noopener noreferrer">hackclub.com/programs</a
            >.
          </p>
        {/if}
      </div>

      <div
        class="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-700 bg-zinc-900 px-4 text-xs text-zinc-400"
      >
        <p aria-live="polite">
          {visible.length}
          {visible.length === 1 ? "program" : "programs"}
        </p>
        <button
          type="button"
          class="flex items-center gap-1 py-2 hover:text-zinc-100"
          onclick={() => (sort = sort === "asc" ? "desc" : "asc")}
        >
          Deadline, {sort === "asc" ? "earliest" : "latest"} first
          {#if sort === "asc"}
            <ArrowUp class="size-3" aria-hidden="true" />
          {:else}
            <ArrowDown class="size-3" aria-hidden="true" />
          {/if}
        </button>
      </div>

      <ul class="divide-y divide-zinc-700/50">
        {#each visible as program (program.id)}
          <li class="px-4 py-3">
            <div class="flex items-baseline justify-between gap-4">
              <h2 class="font-semibold text-zinc-50">
                {program.name}
                {#if program.type === "flagship"}
                  <span class="ml-1 text-xs font-medium text-amber-300"
                    >Flagship</span
                  >
                {/if}
              </h2>
              <p class="shrink-0 text-xs text-zinc-400 tabular-nums">
                {#if program.phase === "running"}
                  <span class="font-medium text-green-400">Ends</span>
                {:else if program.phase === "upcoming"}
                  <span class="font-medium text-sky-300">Starts</span>
                {:else}
                  Ended
                {/if}
                {formatDate(
                  program.phase === "upcoming" ? program.start : program.end
                )}
              </p>
            </div>
            <p class="mt-1 max-w-prose text-sm text-zinc-300">
              {program.description}
            </p>
            <dl
              class="mt-2 grid grid-cols-[auto_1fr] gap-x-2 text-xs text-zinc-300"
            >
              <dt class="text-zinc-400">You ship</dt>
              <dd>{program.ys}</dd>
              <dt class="text-zinc-400">We ship</dt>
              <dd>{program.ws}</dd>
            </dl>
            <p class="mt-1 flex flex-wrap gap-x-4 text-xs text-blue-300">
              {#if program.extern.website}
                <a
                  class="inline-flex items-center gap-1 py-1 hover:underline"
                  href={program.extern.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${program.name} website`}
                >
                  Website <ExternalLink class="size-3" aria-hidden="true" />
                </a>
              {/if}
              <a
                class="py-1 hover:underline"
                href={program.extern.slack.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`#${program.extern.slack.name} on Slack`}
                >#{program.extern.slack.name}</a
              >
            </p>
          </li>
        {:else}
          <li class="px-4 py-16 text-center text-sm text-zinc-400">
            No programs match these filters.
          </li>
        {/each}
      </ul>
    </div>
  </div>
</Application>
