<script lang="ts">
  import "$/app.css";
  import { onMount } from "svelte";
  import Desktop from "$/lib/components/Desktop.svelte";
  import Dock from "$/lib/components/Dock.svelte";
  import Menubar from "$/lib/components/Menubar.svelte";
  import { startAnalytics } from "$/lib/config/analytics";

  let { children } = $props();

  onMount(startAnalytics);
</script>

<Menubar />
<main id="main">
  <Desktop />
  {@render children()}
</main>
<Dock />
