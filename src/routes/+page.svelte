<script lang="ts">
  import Clock from "$/lib/components/Clock.svelte";
  import Finder from "$/lib/components/Finder.svelte";
  import Music from "$/lib/components/Music.svelte";
  import XCode from "$/lib/components/XCode.svelte";

  const url = "https://dockyard.krishg.com/";
  const title = "Dockyard: Hack Club YSWS programs";
  const description =
    "A macOS-style desktop for browsing Hack Club's You Ship, We Ship programs: what to build, what you get for it, and when each one ends.";
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta property="og:type" content="website" />
  <meta property="og:url" content={url} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={`${url}og.jpg`} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta
    property="og:image:alt"
    content="Dockyard's desktop with the Finder window listing Hack Club programs"
  />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<Finder />
<Clock />
<XCode />
<Music />
