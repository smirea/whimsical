<script lang="ts">
  import { onDestroy, untrack } from "svelte";
  import { fade } from "svelte/transition";
  import * as icons from "@whimsical-icons/lucide-svelte";
  import * as drawings from "@whimsical-icons/lucide-svelte/drawings";
  import { ArrowLeft, ArrowRight, ChevronDown, Pause, Play, X, type Curve } from "@whimsical-icons/lucide-svelte";
  import { clamp, rest } from "@whimsical-icons/lucide-svelte/runtime";
  import { stories, names, type Name } from "./guide.ts";
  import { cast } from "./cast.ts";
  import { chapterAt, sample, sequence, type Chapter } from "./timeline.ts";
  import { componentCode } from "./options.ts";
  import Frame from "./Frame.svelte";
  import CopyButton from "./CopyButton.svelte";

  let { name, id, stroke, size, curve, tempo, reduced, choose, close }: {
    name: Name; id: number; stroke: number; size: number; curve: Curve; tempo: number;
    reduced: boolean; choose: (name: Name) => void; close?: () => void;
  } = $props();
  const story = $derived(stories[name]);
  const Current = $derived(icons[name]);
  const draw = $derived(drawings[name]);
  const tour = $derived(sequence(story));
  const index = $derived(names.indexOf(name));
  const frames = $derived(tour.steps.map(s => sample(s, s.pose, curve)));
  const code = $derived(componentCode(name, size, stroke));

  let playing = $state(false);
  let position = $state<number | null>(null);
  let pinned = $state(false);
  let discovered = $state(false);
  let single = $state.raw<Chapter>();
  let drag: { id: number; x: number; left: number; width: number } | null = null;
  let dragged = false;
  let raf = 0;

  const step = $derived(position === null ? null : single ?? chapterAt(tour.steps, position));
  // Only the progress line wraps. Individual parts can have different
  // periods, and the drawing should enter its hover pose just once.
  const cursor = $derived(single?.id === "hover" && position !== null
    ? single.start + (position - single.start) % single.duration : position);
  const pose = $derived.by(() => {
    if (position === null || !step) return rest;
    return sample(step, (position - step.start) / step.duration, curve);
  });

  function pause() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    playing = false;
  }
  function live() {
    pause();
    single = undefined;
    position = null;
  }
  function interact() {
    discovered = true;
    live();
  }
  function run(start = 0, part?: Chapter) {
    pause();
    if (reduced) return;
    discovered = true;
    single = part;
    pinned = false;
    playing = true;
    position = start;
    let previous = performance.now();
    function advance(now: number) {
      const time = (position ?? start) + Math.max(0, Math.min(now - previous, 64)) / 1000 * tempo;
      previous = now;
      if (part && part.id !== "hover" && time >= part.start + part.duration) {
        pause();
        position = part.start + part.pose * part.duration;
      } else if (!part && time >= tour.duration) {
        live();
      } else {
        position = time;
        raf = requestAnimationFrame(advance);
      }
    }
    raf = requestAnimationFrame(advance);
  }
  function inspect(part: Chapter) {
    pinned = false;
    pause();
    single = part;
    discovered = true;
    if (reduced || part.id === "rest") position = part.start + part.pose * part.duration;
    else run(part.start, part);
  }
  function grab(e: PointerEvent & {currentTarget: HTMLButtonElement}) {
    if (!e.isPrimary || e.button !== 0) return;
    const { left, width } = e.currentTarget.parentElement!.getBoundingClientRect();
    drag = { id: e.pointerId, x: e.clientX, left, width };
    dragged = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function scrub(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id || (!dragged && Math.abs(e.clientX - drag.x) < 4)) return;
    dragged = true;
    pause();
    discovered = true;
    pinned = false;
    single = undefined;
    // Give a short press the same room to scrub as a long hover.
    const offset = clamp((e.clientX - drag.left) / drag.width) * tour.steps.length;
    const i = Math.min(tour.steps.length - 1, Math.floor(offset));
    const part = tour.steps[i];
    position = part.start + (offset - i) * part.duration;
  }
  function nudge(e: KeyboardEvent, part: Chapter) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    pause();
    discovered = true;
    const at = cursor ?? part.start + part.pose * part.duration;
    const delta = (step ?? part).duration / 20;
    pinned = false;
    single = undefined;
    position = Math.min(tour.duration, Math.max(0, at + (e.key === "ArrowLeft" ? -delta : delta)));
  }
  function move(by: number) {
    choose(names[(index + by + names.length) % names.length]);
  }
  function activate() {
    live();
    if (story.active || story.selected) pinned = !pinned;
  }
  $effect(() => {
    const selection = id;
    untrack(() => {
      live();
      pinned = false;
      if (selection && !reduced) run();
    });
  });
  $effect(() => { if (reduced) pause(); });
  onDestroy(pause);
</script>

<section class="inspector" aria-label="Icon inspector">
  <div class="plate">
    <header>
      {#if position === null}
        <span class="live engaged"><i></i>Live</span>
      {:else}
        <button type="button" class="live" aria-label="Return to live interaction"
          onclick={() => { interact(); pinned = false; }}><i></i>Go live</button>
      {/if}
      <div class="nav">
        <button class="tool" type="button" aria-label="Previous icon" onclick={() => move(-1)}><ArrowLeft size={17}/></button>
        <span>{String(index + 1).padStart(2, "0")} / {names.length}</span>
        <button class="tool" type="button" aria-label="Next icon" onclick={() => move(1)}><ArrowRight size={17}/></button>
        {#if close}<button class="tool close" type="button" aria-label="Close details" onclick={close}><X size={18}/></button>{/if}
      </div>
    </header>
    <div class="stage">
      <button type="button" class="specimen" aria-label={`Interact with ${name}`}
        aria-pressed={story.active || story.selected ? pinned : undefined}
        onpointerenter={interact} onpointerdown={interact} onfocus={interact} onclick={activate}>
        <span class:covered={position !== null}>
          <Current size={144} strokeWidth={stroke} active={pinned && story.selected ? "selected" : false}/>
        </span>
        {#if position !== null}
          <span aria-hidden="true" out:fade={{duration: reduced ? 0 : 110}}><Frame {draw} state={pose} {stroke} size={144}/></span>
        {/if}
      </button>
      {#if id === 0 && !discovered && position === null}
        <div class="hint" aria-hidden="true">
          <svg width="94" height="66" viewBox="0 0 94 66" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
            <path stroke-width="2.1" d="M19 9Q30 5 40 4M31 6Q27 12 25 24
              M35 14L32 23Q38 11 42 13
              M45 12Q40 31 52 12Q46 38 40 31Q37 27 51 21
              M60 12L58 21C62 11 67 8 64 20C70 10 73 9 71 16Q69 22 72 21
              M75 17C87 15 81 6 76 15Q71 28 85 17
              M91 4L88 15M87 20v.3"/>
            <path d="M56 36Q44 60 5 54M16 46L4 54L15 62" stroke-width="2.7"/>
          </svg>
        </div>
      {/if}
    </div>
  </div>
  <div class="info">
    <div class="title">
      <h2>{name}</h2>
      <CopyButton text={code} label={`Copy ${name} component`}/>
      {#if !reduced}
        {@const resume = !single && position !== null && position < tour.duration}
        <button type="button" class="play" aria-label={playing ? "Pause animation" : resume ? "Resume animation" : "Play all states"}
          onclick={() => playing ? pause() : run(resume ? position! : 0)}>
          {#if playing}<Pause size={15} fill="currentColor"/>{:else}<Play size={15} fill="currentColor"/>{/if}
          {playing ? "Pause" : resume ? "Resume" : "Play all"}
        </button>
      {:else}<span class="reduced">Still poses</span>{/if}
    </div>
    <p class="story">{story.character}</p>
    <div class="states" role="group" aria-label="Choose a state, drag across states or use left and right arrows to scrub" style:--count={tour.steps.length}>
      {#each tour.steps as part, i (part.id)}
        {@const selected = step?.id === part.id}
        <button type="button" class:chosen={selected} aria-current={selected ? "step" : undefined}
          aria-label={`${part.label}. ${part.note}`}
          style:--fill={clamp(((cursor ?? 0) - part.start) / part.duration) * 100 + "%"}
          onpointerdown={grab} onpointermove={scrub} onlostpointercapture={() => drag = null}
          onkeydown={e => nudge(e, part)} onclick={e => { if (!e.detail || !dragged) inspect(part); }}>
          <span><Frame {draw} state={selected ? pose : frames[i]} {stroke} size={25} zoomed={false}/></span>
          {part.label}
        </button>
      {/each}
    </div>
    <div class="details">
      <p>{#if step && (single || !playing)}<b>{step.label}.</b> {step.note}{:else if pinned}{story.active ?? story.selected}{:else}<b>{story.use}.</b> {story.release}{/if}</p>
    </div>
    {#key name}
      {#if cast[name]}
        <details>
          <summary>Meet {name} <ChevronDown size={14}/></summary>
          {#each cast[name] as paragraph}<p>{paragraph}</p>{/each}
        </details>
      {/if}
    {/key}
  </div>
</section>

<style>
  .inspector { min-width: 0; }
  .plate { position: relative; isolation: isolate; border-radius: 26px; color: var(--stage-ink); background: var(--plate);
    overflow: hidden; border: 1px solid var(--plate-line); }
  .plate::before { content: ""; position: absolute; inset: 0; z-index: -1;
    background-image: radial-gradient(var(--dot) .9px,transparent 1px); background-size: 17px 17px;
    background-position: center; mask-image: linear-gradient(transparent, #000 23%, #000 77%, transparent); }
  header,.nav,.title,.play,.live { display:flex; align-items:center; }
  header { justify-content: space-between; margin: 14px 14px 0 21px; }
  .live { color: var(--blue); font-weight: 620; gap: 7px; font-size: 13px; padding: 6px; }
  .live i { width: 7px; height: 7px; border-radius: 100%; background: transparent; border: 1.5px solid; }
  .live.engaged i { background: currentColor; box-shadow: 0 0 0 4px var(--halo); }
  .nav { gap: 2px; font: 12px var(--mono); letter-spacing: -.035em; color: var(--stage-detail); }
  .close { margin-left: 8px; }
  .stage { height: clamp(236px, 24vw, 304px); padding-bottom: 44px; position: relative; display: grid; place-items: center; }
  .specimen { display: grid; place-items:center; width: 166px; height: 166px; border-radius: 40px; color: var(--specimen, var(--stage-ink)); touch-action: manipulation; }
  .specimen span { grid-area: 1/1; line-height: 0; pointer-events: none; }
  .specimen span:first-child { transition: opacity .11s; }
  .specimen span.covered { opacity: 0; transition: none; }
  .hint { position: absolute; pointer-events: none; top: 7%; left: calc(50% + 76px);
    color: var(--blue); transform: rotate(9deg); transition: opacity .2s; }
  .specimen:is(:hover,:focus-visible) + .hint { opacity: 0; }
  .hint svg { display: block; }
  .play, .reduced { margin-left:auto; font-size:13px; flex:none; }
  .play { gap: 7px; min-height: 34px; font-weight: 600; color: var(--blue); justify-content:center; padding:0 11px; background:var(--tint); border-radius:12px; }
  .play:hover { background:var(--halo); }
  .info { padding: 22px 4px 0; }
  .title { gap: 6px; color: var(--faint); }
  h2 { font-size: clamp(22px,2.35vw,30px); overflow-wrap:anywhere; font-weight: 610; color: var(--ink); line-height: 1.16; letter-spacing: -.055em; margin: 0; }
  .story { font-size: 16px; line-height: 1.48; letter-spacing: -.018em; margin: 6px 0 19px; color: var(--muted); min-height: 2.96em; }
  .states { display: grid; grid-template-columns: repeat(var(--count),minmax(0,1fr)); margin: 0 -4px; gap: 4px; }
  .states button { display:grid; justify-items:center; flex: 1; font-size: 12px; font-weight: 520; gap: 7px; color: var(--muted);
    padding: 11px 0 0; border-radius: 12px 12px 0 0; transition: background .14s, color .14s;
    touch-action:pan-y; user-select:none; -webkit-user-select:none; }
  .states button::after { content:""; width:100%; height:2px; margin-top:4px; border-radius:2px;
    background:linear-gradient(to right, var(--blue) var(--fill),var(--line) var(--fill)); }
  .states button:active { cursor: ew-resize; }
  .states span { display:grid; height: 29px; align-items:center; color:var(--ink); }
  .states button:hover, .states button.chosen { color: var(--blue); background: var(--tint); }
  .states button:is(:hover,.chosen) span { color: currentColor; }
  .details { padding-top: 16px; min-height: 64px; }
  .details p { color: var(--muted); margin: 0; font-size: 14px; letter-spacing: -.01em; line-height: 1.55; }
  .details b { font-weight: 600; color: var(--ink); }
  details { border-top: 1px solid var(--line); margin-top: 8px; }
  summary { display: flex; align-items: center; gap: 6px; width: fit-content; min-height: 44px;
    list-style: none; cursor: pointer; color: var(--blue); font-size: 14px; font-weight: 580; }
  summary::-webkit-details-marker { display: none; }
  details p { margin: 0 0 .8em; color: var(--ink); font-size: 15px; line-height: 1.6; text-wrap: pretty; }
  @media(max-width: 1100px) { .hint { top:1%; left: calc(50% + 69px); } .hint svg { width: 81px; } }
  @media(max-width: 860px) {
    .plate { border-radius: 21px; }
    .stage { height: 228px; padding-bottom:30px; }
    header { margin:8px 7px 0 14px; }
    .nav .tool { width:44px; height:44px; }
    .close { margin-left:18px; }
    .info { padding: 16px 4px 0; }
    .story { margin-bottom: 12px; }
    .states { gap: 1px; }
    .states button { font-size: 11px; }
    .play { min-height:40px; }
    .details { padding-top:12px; }
  }
  @media(max-width: 380px) { .hint { display:none; } .states button { font-size: 10px; } }
</style>
