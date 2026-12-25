<script lang="ts">
  import { GitBranch, Plus } from "@lucide/svelte";
  import DockyardIcon from "$/assets/icon.webp";
  import {
    buildGitHubIssuePrefillUrl,
    formatIssueTimeline,
    issueSchema,
    offsetOf,
    slugify,
    toLocalInput,
    type IssueData,
  } from "$/lib/config/gh-automator";
  import { getProgram, getPrograms, types } from "../config/api";
  import Application from "./Application.svelte";

  type Mode = "choose" | "new" | "edit";
  type Run = { key: number; start: string; end: string };
  type FormState = Omit<IssueData, "timeline">;
  type TextField = Exclude<keyof FormState, "id" | "type" | "draft">;

  const programs = getPrograms(new Date()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  const fields: {
    id: TextField;
    label: string;
    type: "text" | "url" | "textarea";
    placeholder: string;
    optional?: boolean;
  }[] = [
    { id: "name", label: "Name", type: "text", placeholder: "Summer of Baking" },
    {
      id: "description",
      label: "Description",
      type: "textarea",
      placeholder: "One or two sentences about the program",
    },
    {
      id: "ys",
      label: "You ship",
      type: "text",
      placeholder: "Bake a new item every weekend",
    },
    { id: "ws", label: "We ship", type: "text", placeholder: "A cookbook" },
    {
      id: "slack-link",
      label: "Slack channel link",
      type: "url",
      placeholder: "https://hackclub.slack.com/archives/…",
    },
    {
      id: "slack-name",
      label: "Slack channel name, without #",
      type: "text",
      placeholder: "summer-of-baking",
    },
    {
      id: "website",
      label: "Website",
      type: "url",
      placeholder: "https://…",
      optional: true,
    },
  ];

  // Every UTC offset in use, most of them on the hour.
  const offsets = [
    ...Array.from({ length: 27 }, (_, i) => (i - 12) * 60),
    -570,
    -210,
    -150,
    210,
    270,
    330,
    345,
    390,
    525,
    570,
    630,
    765,
  ]
    .sort((a, b) => a - b)
    .map((minutes) => {
      const abs = Math.abs(minutes);
      const pad = (n: number) => String(n).padStart(2, "0");
      return `${minutes < 0 ? "-" : "+"}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
    });

  const blankForm = (): FormState => ({
    id: "",
    name: "",
    type: "ysws",
    draft: false,
    description: "",
    ys: "",
    ws: "",
    website: "",
    "slack-link": "",
    "slack-name": "",
  });

  let runKey = 0;
  const newRun = (start = "", end = ""): Run => ({ key: runKey++, start, end });

  let mode = $state<Mode>("choose");
  let selectedId = $state("");
  let form = $state(blankForm());
  let runs = $state([newRun()]);
  let offset = $state("-04:00");
  let errors = $state<string[]>([]);
  let issueUrl = $state("");

  function reset(next: Mode) {
    mode = next;
    selectedId = "";
    form = blankForm();
    runs = [newRun()];
    offset = "-04:00";
    errors = [];
    issueUrl = "";
  }

  function loadProgram() {
    const id = selectedId;
    reset("edit");

    const program = getProgram(id);
    if (!program) return;

    selectedId = id;
    form = {
      id,
      name: program.name,
      type: program.type,
      draft: program.draft,
      description: program.description,
      ys: program.ys,
      ws: program.ws,
      website: program.extern.website ?? "",
      "slack-link": program.extern.slack.link,
      "slack-name": program.extern.slack.name,
    };
    offset = offsetOf(program.timeline[0].start);
    runs = program.timeline.map((run) =>
      newRun(toLocalInput(run.start, offset), toLocalInput(run.end, offset))
    );
  }

  function save(event: SubmitEvent) {
    event.preventDefault();
    errors = [];
    issueUrl = "";

    const id = mode === "edit" ? form.id : slugify(form.name);

    if (mode === "new" && getProgram(id)) {
      errors = [
        `“${form.name}” is already on file. Go back and choose Edit a program.`,
      ];
      return;
    }

    const result = issueSchema.safeParse({
      ...form,
      id,
      timeline: formatIssueTimeline(runs, offset),
    });

    if (!result.success) {
      errors = [...new Set(result.error.issues.map((issue) => issue.message))];
      return;
    }

    issueUrl = buildGitHubIssuePrefillUrl(result.data);
    window.open(issueUrl, "_blank", "noopener");
  }

  const inputClass =
    "w-full rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-base text-zinc-100 placeholder:text-zinc-400 md:text-sm";
  const labelClass = "mb-1 block text-sm font-medium text-zinc-300";
  const choiceClass =
    "flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-800 px-4 py-3 font-medium transition-colors hover:bg-zinc-700";
</script>

<Application
  id="xcode"
  className="border border-zinc-700/50 bg-zinc-900 text-zinc-100 md:w-md"
>
  <div class="p-6">
    {#if mode === "choose"}
      <div class="flex flex-col items-center text-center">
        <img src={DockyardIcon} alt="" class="size-20" />
        <h1 class="mt-4 text-xl font-semibold">Add or edit a program</h1>
        <p class="mt-1 max-w-xs text-sm text-zinc-300">
          Fill in a form here, then submit it as a GitHub issue for review.
        </p>
        <div class="mt-6 w-full max-w-xs space-y-3">
          <button type="button" class={choiceClass} onclick={() => reset("new")}>
            <Plus class="size-5" aria-hidden="true" />
            Add a program
          </button>
          <button
            type="button"
            class={choiceClass}
            onclick={() => reset("edit")}
          >
            <GitBranch class="size-5" aria-hidden="true" />
            Edit a program
          </button>
        </div>
      </div>
    {:else}
      <button
        type="button"
        class="mb-4 text-sm text-blue-300 hover:underline"
        onclick={() => reset("choose")}
      >
        ← Back
      </button>
      <h1 class="mb-4 text-xl font-semibold">
        {mode === "new" ? "Add a program" : "Edit a program"}
      </h1>

      {#if mode === "edit"}
        <div class="mb-4">
          <label for="select-program" class={labelClass}>Program</label>
          <select
            id="select-program"
            bind:value={selectedId}
            onchange={loadProgram}
            class={inputClass}
          >
            <option value="">Choose a program</option>
            {#each programs as program (program.id)}
              <option value={program.id}>{program.name}</option>
            {/each}
          </select>
        </div>
      {/if}

      {#if mode === "new" || form.id}
        <form class="space-y-4" onsubmit={save}>
          {#each fields as field (field.id)}
            <div>
              <label for={field.id} class={labelClass}>
                {field.label}
                {#if field.optional}
                  <span class="font-normal text-zinc-400">(optional)</span>
                {/if}
              </label>
              {#if field.type === "textarea"}
                <textarea
                  id={field.id}
                  rows="3"
                  required={!field.optional}
                  placeholder={field.placeholder}
                  bind:value={form[field.id]}
                  class={inputClass}
                ></textarea>
              {:else}
                <input
                  id={field.id}
                  type={field.type}
                  required={!field.optional}
                  placeholder={field.placeholder}
                  bind:value={form[field.id]}
                  class={inputClass}
                />
              {/if}
            </div>
          {/each}

          <div>
            <label for="type" class={labelClass}>Type</label>
            <select id="type" bind:value={form.type} class={inputClass}>
              {#each types as type (type)}
                <option value={type}>
                  {type === "ysws" ? "YSWS" : "Flagship"}
                </option>
              {/each}
            </select>
          </div>

          <label class="flex items-center gap-3 text-sm text-zinc-300">
            <input type="checkbox" bind:checked={form.draft} class="size-5" />
            Draft: keep it off the public list for now
          </label>

          <fieldset class="space-y-3">
            <legend class={labelClass}>Dates</legend>
            <div>
              <label for="offset" class="mb-1 block text-xs text-zinc-400"
                >UTC offset</label
              >
              <select id="offset" bind:value={offset} class={inputClass}>
                {#each offsets as value (value)}
                  <option {value}>{value}</option>
                {/each}
              </select>
            </div>
            {#each runs as run, index (run.key)}
              <div class="grid gap-2 sm:grid-cols-2">
                <div>
                  <label
                    for="start-{run.key}"
                    class="mb-1 block text-xs text-zinc-400">Start</label
                  >
                  <input
                    id="start-{run.key}"
                    type="datetime-local"
                    required
                    bind:value={run.start}
                    class={inputClass}
                  />
                </div>
                <div>
                  <label
                    for="end-{run.key}"
                    class="mb-1 block text-xs text-zinc-400">End</label
                  >
                  <input
                    id="end-{run.key}"
                    type="datetime-local"
                    required
                    min={run.start}
                    bind:value={run.end}
                    class={inputClass}
                  />
                </div>
                {#if runs.length > 1}
                  <button
                    type="button"
                    class="justify-self-start text-xs font-medium text-red-300 hover:underline"
                    onclick={() => (runs = runs.filter((r) => r !== run))}
                  >
                    Remove dates {index + 1}
                  </button>
                {/if}
              </div>
            {/each}
            <button
              type="button"
              class="rounded-md bg-zinc-800 px-3 py-2 text-sm font-medium transition-colors hover:bg-zinc-700"
              onclick={() => (runs = [...runs, newRun()])}
            >
              Add another run
            </button>
          </fieldset>

          <div role="alert">
            {#if errors.length > 0}
              <ul
                class="space-y-1 rounded-md bg-red-500/15 px-3 py-2 text-sm text-red-200"
              >
                {#each errors as error (error)}
                  <li>{error}</li>
                {/each}
              </ul>
            {/if}
          </div>

          <button
            type="submit"
            class="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
          >
            Continue on GitHub
          </button>

          <p role="status" class="text-sm text-zinc-300">
            {#if issueUrl}
              Submit the issue in the new tab. A maintainer reviews it before
              the list changes.
              <a
                class="text-blue-300 underline underline-offset-2"
                href={issueUrl}
                target="_blank"
                rel="noopener noreferrer">Open the issue again</a
              >
            {/if}
          </p>
        </form>
      {/if}
    {/if}
  </div>
</Application>
