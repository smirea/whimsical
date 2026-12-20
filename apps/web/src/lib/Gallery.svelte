<script lang="ts">
  import { onMount, tick } from "svelte";
  import { fade } from "svelte/transition";
  import * as icons from "@whimsical-icons/lucide-svelte";
  import { ExternalLink, X, configure } from "@whimsical-icons/lucide-svelte";
  import { attend } from "@whimsical-icons/lucide-svelte/runtime";
  import { names, stories, slug, type Name } from "./guide.ts";
  import { base, fromUrl, linkTo, type Options } from "./options.ts";
  import Brand from "./Brand.svelte";
  import CopyButton from "./CopyButton.svelte";
  import Controls from "./Controls.svelte";
  import Inspector from "./Inspector.svelte";
  import "./site.css";

  let { navigate }: { navigate?: (url: URL) => void } = $props();

  const install = "bun add @whimsical-icons/lucide-svelte";
  const github = "https://github.com/smirea/whimsical";
  const byComponent = new Map<unknown, Name>(names.map(name => [icons[name], name]));
  const bySlug = new Map<string, Name>();
  const normalize = (value: string) => value.toLowerCase().replace(/[^0-9a-z]/g, "");
  const terms = new Map(names.map(name => [name, normalize(stories[name].use)]));
  for (const [alias, icon] of Object.entries(icons)) {
    const name = byComponent.get(icon);
    if (!name || alias.endsWith("Icon") || alias.startsWith("Lucide")) continue;
    // Lucide spells Grid3X2 as grid-3x2. Keep exact spellings ahead of
    // compact aliases so LetterS and Letters still open different drawings.
    const compactName = normalize(alias);
    if (!bySlug.has(compactName)) bySlug.set(compactName, name);
    bySlug.set(slug(alias), name);
    // Keep matches inside one label. "Latest" plus "ArrowDown" otherwise matches "star".
    terms.set(name, terms.get(name)! + " " + compactName);
  }
  let options = $state<Options>({ ...base });
  let current = $state<Name>("Smile");
  let id = $state(0);
  let compact = $state(false);
  let night = $state(false);
  let systemReduced = $state(false);
  let ready = $state(false);
  let modal = $state(false);
  let sheet = $state<HTMLDialogElement>();
  let filter = $state("");
  let catalog: HTMLDivElement;
  let field: HTMLDivElement;
  let input: HTMLInputElement;
  let focused = $state<Name>("Smile");
  let pointing = $state<Name>();
  let measuring = $state<Name>();
  let hideMeasure: ReturnType<typeof setTimeout>;
  let ring = $state<HTMLDivElement>();
  let share = $state("");
  const reduced = $derived(systemReduced || options.motion === "reduced");
  const filtered = $derived.by(() => {
    const term = normalize(filter);
    return !term ? names : names.filter(name => terms.get(name)!.includes(term));
  });
  // Keep the drawings mounted. Clearing a search should only reveal the hidden
  // buttons, without rebuilding the whole catalog and registering every SVG.
  const matches = $derived(new Set(filtered));
  const tabStop = $derived(matches.has(focused) ? focused : filtered[0]);

  onMount(() => {
    const screen = matchMedia("(max-width: 860px)");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const theme = matchMedia("(prefers-color-scheme: dark)");
    const resize = () => {
      compact = screen.matches;
      if (!compact) dismiss();
    };
    const updateMotion = () => systemReduced = motion.matches;
    const updateTheme = () => {
      night = theme.matches;
      document.documentElement.dataset.theme = night ? "dark" : "light";
    };
    resize();
    updateMotion();
    night = document.documentElement.dataset.theme === "dark";
    if (!document.documentElement.dataset.theme) updateTheme();
    screen.addEventListener("change", resize);
    motion.addEventListener("change", updateMotion);
    theme.addEventListener("change", updateTheme);
    const url = new URL(location.href);
    options = fromUrl(url);
    const query = url.searchParams.get("icon") ?? "";
    const requested = bySlug.get(slug(query)) ?? bySlug.get(normalize(query));
    if (requested) {
      current = focused = requested;
      if (compact) openSheet();
    }
    ready = true;
    return () => {
      clearTimeout(hideMeasure);
      screen.removeEventListener("change", resize);
      motion.removeEventListener("change", updateMotion);
      theme.removeEventListener("change", updateTheme);
      configure();
    };
  });

  $effect(() => {
    const { reach, curve, tempo, motion } = options;
    configure({ reach, curve, tempo, motion });
  });
  $effect(() => {
    if (!ready) return;
    const target = linkTo(new URL(location.href), slug(current), options);
    share = target.href;
    if (!navigate || (!id && !location.search && share.endsWith("?icon=smile"))) return;
    // Coalesce history updates during a slider drag. Some browsers rate-limit replaceState.
    const timer = setTimeout(() => navigate(target), 160);
    return () => clearTimeout(timer);
  });

  function toggleTheme() {
    night = !night;
    const theme = night ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("whimsical-theme", theme); } catch {}
  }
  async function openSheet() {
    modal = true;
    await tick();
    if (sheet && !sheet.open) {
      sheet.showModal();
      sheet.focus({ preventScroll: true });
    }
  }
  function dismiss() {
    sheet?.close();
    modal = false;
  }
  function choose(name: Name, button?: HTMLButtonElement) {
    if (button && !compact) attend(field, button);
    current = focused = name;
    id++;
    if (compact && !modal) openSheet();
  }
  function shortcuts(e: KeyboardEvent) {
    if (modal || e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.key === "/") {
      e.preventDefault();
      input.focus();
    }
  }
  function focusCell(name: Name) {
    (field.children[names.indexOf(name)] as HTMLButtonElement)?.focus();
  }
  function filterIcons(value: string) {
    // The filter follows the grid down the page. Start a new search at the first match.
    if (ready && catalog.getBoundingClientRect().top < 0) catalog.scrollIntoView({ block: "start" });
    filter = value;
  }
  function move(e: KeyboardEvent, name: Name) {
    if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(e.key)) return;
    e.preventDefault();
    const columns = getComputedStyle(field).gridTemplateColumns.split(" ").length;
    const jump = e.key === "ArrowUp" ? -columns : e.key === "ArrowDown" ? columns : e.key === "ArrowRight" ? 1 : -1;
    const next = e.key === "Home" ? 0 : e.key === "End" ? filtered.length - 1 :
      Math.max(0, Math.min(filtered.length - 1, filtered.indexOf(name) + jump));
    focusCell(filtered[next]);
  }
  function showRing(e: PointerEvent) {
    if (!ring || e.pointerType === "touch") return;
    ring.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0) translate(-50%,-50%)`;
    ring.style.visibility = "visible";
  }
  function measure(held: boolean) {
    clearTimeout(hideMeasure);
    if (!measuring && filtered.length) {
      const columns = getComputedStyle(field).gridTemplateColumns.split(" ").length;
      const row = Math.min(2, Math.floor((filtered.length - 1) / columns));
      measuring = filtered[Math.min(filtered.length - 1, row * columns + Math.floor(columns / 2))];
    }
    if (!held) hideMeasure = setTimeout(() => measuring = undefined, 570);
  }
</script>

<svelte:window onkeydown={shortcuts} />

<div class="page" class:motionless={reduced}>
  <header class="mast">
    <a class="brand" href="/" aria-label="Whimsical home"><Brand/></a>
    <nav aria-label="Project">
      <div class="install">
        <CopyButton text={install} label="Copy install command">
          <span class="full"><span class="prompt">$</span> {install}</span><span class="short">Install</span>
        </CopyButton>
      </div>
      <a href={github} class="github" target="_blank" rel="noreferrer">GitHub <ExternalLink size={16}/></a>
      <button type="button" class="theme tool" title="Switch theme" aria-label={night ? "Use light theme" : "Use dark theme"} onclick={toggleTheme}>
        <span class:night></span>
      </button>
    </nav>
  </header>

  <main>
    <div class="collection">
      <div class="intro">
        <h1>Icons that notice <span>you<svg viewBox="0 0 126 15" aria-hidden="true" fill="none">
          <path d="M3 11Q49 -1 123 6Q84 5 65 12" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg></span>.</h1>
        <p>{names.length} hand-animated Lucide icons for Svelte. Pick one to explore.</p>
      </div>
      <Controls bind:options {systemReduced} {measure} name={current}/>
      <div class="catalog" bind:this={catalog}>
        <div class="catalog-header">
          <!-- Changing a text node on each pointer crossing invalidates every cached icon position. -->
          <b data-pointing={pointing && matches.has(pointing) ? pointing : undefined}>
            <span>{filter ? filtered.length + " of " + names.length : "All " + names.length} icons</span>
          </b>
          <div class="search">
            <input type="text" aria-label="Filter icons" placeholder="Filter icons" bind:value={() => filter, filterIcons} bind:this={input}
              onkeydown={e => {
                if (e.key === "Escape") { filterIcons(""); input.blur(); }
                if (e.key === "Enter" && filtered.length) choose(filtered[0]);
                if (e.key === "ArrowDown" && filtered.length) { e.preventDefault(); focusCell(filtered[0]); }
              }}/>
            {#if filter}
              <button type="button" aria-label="Clear filter" class="tool" onclick={() => { filterIcons(""); input.focus(); }}><X size={15}/></button>
            {:else}<kbd aria-hidden="true">/</kbd>{/if}
          </div>
        </div>
        <div class="field" bind:this={field} role="toolbar" tabindex="-1" aria-label="Lucide icons. Use arrow keys to move and Enter to inspect."
          style:--tile={Math.max(51, options.size * 1.42 + 10) + "px"}
          style:--glyph-size={options.size + "px"} style:--glyph-stroke={options.stroke}
          onpointermove={showRing} onpointerleave={() => { if (ring) ring.style.visibility = "hidden"; }}>
          {#each names as name (name)}
            {@const Glyph = icons[name]}
            <button type="button" class="cell" hidden={!matches.has(name)} class:chosen={!compact && name === current}
              tabindex={name === tabStop ? 0 : -1}
              aria-label={name} aria-current={!compact && name === current ? "true" : undefined}
              onpointerenter={e => { if (e.pointerType !== "touch") pointing = name; }}
              onpointerleave={() => pointing = undefined}
              onfocus={e => {
                focused = name;
                if (e.currentTarget.matches(":focus-visible")) {
                  pointing = name;
                  e.currentTarget.scrollIntoView({ block: "nearest" });
                }
              }}
              onblur={() => pointing = undefined}
              onkeydown={e => move(e, name)} onclick={e => choose(name, e.currentTarget)}>
              <Glyph/>
              {#if measuring === name}
                <span class="radius sample" aria-hidden="true" style:width={(options.size + options.reach) * 2 + "px"}
                  out:fade={{duration: reduced ? 0 : 180}}></span>
              {/if}
            </button>
          {/each}
        </div>
        {#if !filtered.length}<p class="empty">No matches. <button type="button" onclick={() => filter = ""}>Show all icons</button></p>{/if}
      </div>
    </div>
    {#snippet details(close?: () => void)}
      <Inspector name={current} {id} stroke={options.stroke} size={options.size} curve={options.curve}
        tempo={options.tempo} {reduced} {choose} {close}/>
    {/snippet}
    {#if compact}
      {#if modal}
        <dialog bind:this={sheet} aria-label={current + " details"} onclose={dismiss}
          onclick={e => { if (e.target === sheet) dismiss(); }}>
          <div class="sheet">{@render details(dismiss)}</div>
        </dialog>
      {/if}
    {:else}
      <div class="desktop">{@render details()}</div>
    {/if}
  </main>
  <footer>
    <span>Drawings from <a href="https://lucide.dev" target="_blank" rel="noreferrer">Lucide</a>. Motion by <a href={github}>Whimsical</a>.</span>
    <CopyButton text={share} label="Copy link with current settings" size={15}>Share this view</CopyButton>
  </footer>
</div>
{#if options.ring && !reduced}
  <div class="radius" aria-hidden="true" bind:this={ring} style:width={(options.size + options.reach) * 2 + "px"}></div>
{/if}
