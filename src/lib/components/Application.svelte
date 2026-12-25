<script lang="ts">
  import type { Snippet } from "svelte";
  import { apps } from "../config/apps.svelte";
  import Window from "./Window.svelte";

  type Props = { id: string; className?: string; children: Snippet };

  const { id, className, children }: Props = $props();
</script>

{#if $apps[id].isOpen}
  <Window app={$apps[id]} {className}>
    {@render children()}
  </Window>
{/if}
