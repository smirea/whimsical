<script lang="ts">
  import { replaceState } from "$app/navigation";
  import Gallery from "../lib/Gallery.svelte";
  import { names } from "../lib/guide.ts";
</script>

<svelte:head>
  <title>Whimsical · Lucide icons that notice you</title>
  <meta name="description" content="Explore {names.length} hand-animated Lucide icons for Svelte. Get close, hold, click and tune every reaction."/>
  <meta property="og:title" content="Whimsical · Icons that notice you"/>
  <meta property="og:description" content="A little more life in {names.length} Lucide icons. Try them all, then tune the motion for your app."/>
  <meta property="og:type" content="website"/>
  <meta property="og:url" content="https://whimsical.stf.lol/"/>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml"/>
</svelte:head>

<Gallery navigate={url => replaceState(url, {})}/>
