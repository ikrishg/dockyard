<script lang="ts">
  import clsx from "clsx";
  import gsap from "gsap";
  import { Draggable } from "gsap/Draggable";
  import { InertiaPlugin } from "gsap/InertiaPlugin";
  import { onMount, tick, type Snippet } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import { scale } from "svelte/transition";
  import { close, focus, minimize, type App } from "../config/apps.svelte";

  type Props = {
    app: App;
    className?: string;
    children: Snippet;
  };

  const { app, className, children }: Props = $props();

  let windowElement: HTMLElement;
  let headerElement: HTMLElement;
  let isMaximized = $state(false);

  const duration = (ms: number) => (prefersReducedMotion.current ? 0 : ms);

  onMount(() => {
    gsap.registerPlugin(Draggable, InertiaPlugin);

    const media = gsap.matchMedia();
    // Phones get a full-width sheet, so there is nothing to drag there.
    media.add("(min-width: 48rem)", () => {
      const [draggable] = Draggable.create(windowElement, {
        inertia: !prefersReducedMotion.current,
        trigger: headerElement,
        bounds: document.getElementById("main"),
        allowEventDefault: true,
        zIndexBoost: false,
      });
      return () => draggable.kill();
    });

    return () => media.revert();
  });

  // Follow the user into a window they opened. The Finder that is open on
  // page load has order 0 and must not take focus.
  let lastOrder = 0;
  $effect(() => {
    const isNew = app.order > lastOrder && !app.isMinimized;
    lastOrder = app.order;
    if (isNew && !windowElement.contains(document.activeElement)) {
      windowElement.focus({ preventScroll: true });
    }
  });

  async function dismiss(action: (id: string) => void) {
    action(app.id);
    await tick();
    // Draggable clears focus when the press ends, so wait for it to finish.
    await new Promise(requestAnimationFrame);
    document
      .querySelector<HTMLElement>(`[data-launch="${app.id}"]`)
      ?.focus({ preventScroll: true });
  }
</script>

<section
  bind:this={windowElement}
  class={clsx("window", isMaximized && "maximized", className)}
  style:z-index={1000 + app.order}
  aria-label={app.name}
  tabindex="-1"
  hidden={app.isMinimized}
  onpointerdown={() => focus(app.id)}
  in:scale={{ start: 0.96, duration: duration(180) }}
  out:scale={{ start: 0.96, duration: duration(120) }}
>
  <header
    bind:this={headerElement}
    class="relative flex shrink-0 items-center bg-zinc-900 px-3 py-2 text-zinc-100"
  >
    <div class="z-10 flex gap-2">
      <button
        type="button"
        aria-label={`Close ${app.name}`}
        class="light bg-red-500 hover:bg-red-600"
        onclick={() => dismiss(close)}
      ></button>
      <button
        type="button"
        aria-label={`Minimize ${app.name}`}
        class="light bg-yellow-500 hover:bg-yellow-600"
        onclick={() => dismiss(minimize)}
      ></button>
      <button
        type="button"
        aria-label={isMaximized ? `Restore ${app.name}` : `Maximize ${app.name}`}
        class="light hidden bg-green-500 hover:bg-green-600 md:block"
        onclick={() => (isMaximized = !isMaximized)}
      ></button>
    </div>
    <p
      class="pointer-events-none absolute inset-x-0 text-center text-xs font-medium text-zinc-300"
      aria-hidden="true"
    >
      {app.name}
    </p>
  </header>

  <div class="cursor-normal flex min-h-0 flex-1 flex-col overflow-y-auto">
    {@render children()}
  </div>
</section>

<style>
  /* In a layer, so an app can set its own size with utility classes. */
  @layer components {
    .window {
      position: fixed;
      /* Centre with margins: GSAP owns transform and translate while dragging. */
      inset: 2.5rem 0 5.5rem;
      margin: auto;
      display: flex;
      flex-direction: column;
      width: fit-content;
      height: fit-content;
      min-width: 20rem;
      max-width: 90vw;
      max-height: calc(100dvh - 8.5rem);
      overflow: hidden;
      border-radius: 0.65rem;
      box-shadow:
        0 36px 100px rgb(0 0 0 / 0.4),
        0 0 3px rgb(0 0 0 / 0.55);
      outline: none;
    }
  }

  .window[hidden] {
    display: none;
  }

  .window.maximized {
    inset: 2.5rem 0.5rem 5.5rem;
    width: auto;
    height: auto;
    max-width: none;
    max-height: none;
    /* Wins over the position GSAP writes inline while dragging. */
    transform: none !important;
  }

  @media (max-width: 47.99rem) {
    .window {
      top: auto;
      right: 0.5rem;
      bottom: 5.5rem;
      left: 0.5rem;
      width: auto;
      min-width: 0;
      max-width: none;
      margin: 0;
    }
  }

  .light {
    position: relative;
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 999px;
  }

  /* A 12px dot is hard to hit; widen the target without moving anything. */
  .light::after {
    position: absolute;
    inset: -0.5rem -0.25rem;
    content: "";
  }
</style>
