<script lang="ts">
  import { Github, Slack } from "@lucide/svelte";
  import DockyardIcon from "$/assets/icon.webp";
  import * as Menubar from "$lib/components/ui/menubar/index.js";
  import { apps, open } from "../config/apps.svelte";

  const links = [
    {
      label: "GitHub",
      href: "https://github.com/ikrishg/dockyard",
      Icon: Github,
    },
    {
      label: "Slack: #krishtopia",
      href: "https://hackclub.slack.com/archives/C05S5JTAGF5",
      Icon: Slack,
    },
  ];

  const triggerClass = "h-7 hover:bg-white/10";
  const contentClass =
    "z-[100000] border-zinc-700/60 bg-zinc-900/95 text-zinc-100 backdrop-blur-sm";
</script>

<Menubar.Root
  class="h-8 w-full rounded-none border-0 border-b border-black/30 bg-black/30 px-2 text-white backdrop-blur-lg"
>
  <Menubar.Menu>
    <Menubar.Trigger class={triggerClass} aria-label="Links">
      <img src={DockyardIcon} alt="" class="size-4" />
    </Menubar.Trigger>
    <Menubar.Content class={contentClass}>
      {#each links as { label, href, Icon } (href)}
        <Menubar.Item class="text-xs">
          {#snippet child({ props })}
            <a {...props} {href} target="_blank" rel="noopener noreferrer">
              {label}
              <Icon class="ml-auto" aria-hidden="true" />
            </a>
          {/snippet}
        </Menubar.Item>
      {/each}
    </Menubar.Content>
  </Menubar.Menu>
  <Menubar.Menu>
    <Menubar.Trigger class={`${triggerClass} font-bold`}>
      Dockyard
    </Menubar.Trigger>
    <Menubar.Content class={contentClass}>
      {#each Object.values($apps) as app (app.id)}
        <Menubar.Item class="text-xs" onSelect={() => open(app.id)}>
          {app.name}
        </Menubar.Item>
      {/each}
    </Menubar.Content>
  </Menubar.Menu>
</Menubar.Root>
