<script lang="ts">
  import Application from "./Application.svelte";
</script>

<Application id="music" className="bg-zinc-950 md:w-lg">
  <iframe
    title="Dockyard's House Playlist on SoundCloud"
    class="block h-[450px] w-full"
    allow="autoplay"
    src="https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/2052985575&color=%23ff5500&auto_play=true&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true"
  ></iframe>
  <p class="px-3 py-2 text-xs text-zinc-300">
    <a
      class="hover:underline"
      href="https://soundcloud.com/ganesh-g-159259464/sets/dockyards-house-playlist"
      target="_blank"
      rel="noopener noreferrer">Dockyard's House Playlist</a
    >
    by
    <a
      class="hover:underline"
      href="https://soundcloud.com/ganesh-g-159259464"
      target="_blank"
      rel="noopener noreferrer">Ganesh G</a
    >
  </p>
</Application>
