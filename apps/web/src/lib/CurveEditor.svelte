<script lang="ts">
  import { response, clamp, type Bezier, type Curve } from "@whimsical-icons/lucide-svelte/runtime";
  import * as drawings from "@whimsical-icons/lucide-svelte/drawings";
  import { stories, type Name } from "./guide.ts";
  import { sample, sequence } from "./timeline.ts";
  import Frame from "./Frame.svelte";

  let { curve = $bindable(), name, stroke }: { curve: Curve; name: Name; stroke: number } = $props();
  const presets = [
    { name: "Ease out", value: "ease-out", handles: [.179, .536, .464, .821] },
    { name: "Linear", value: "linear", handles: [.3, .3, .7, .7] },
    { name: "Soft", value: "smooth", handles: [1/3, 0, 2/3, 1] },
  ] as const;
  const handles = $derived<Bezier>(typeof curve === "string"
    ? presets.find(p => p.value === curve)!.handles : curve);
  const line = $derived(Array.from({ length: 81 }, (_, i) =>
    `${i ? "L" : "M"}${i * 3} ${128 * (1 - response(i / 80, curve))}`).join(" "));
  let point = $state(.2);
  const approach = $derived(sequence(stories[name]).steps.find(step => step.id === "near")!);
  const preview = $derived(sample(approach, point, curve));
  let plot: HTMLDivElement;
  let drag = $state<number | null>(null);

  function change(i: number, x: number, y: number) {
    const value = (n: number) => Math.round(clamp(n) * 1000) / 1000;
    const p = handles;
    curve = i === 0 ? [value(x), value(y), p[2], p[3]] : [p[0], p[1], value(x), value(y)];
  }
  function move(e: PointerEvent, i: number) {
    if (drag !== i) return;
    const r = plot.getBoundingClientRect();
    change(i, (e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
  }
  function nudge(e: KeyboardEvent, i: number) {
    const dx = +(e.key === "ArrowRight") - +(e.key === "ArrowLeft");
    const dy = +(e.key === "ArrowUp") - +(e.key === "ArrowDown");
    if (!dx && !dy) return;
    e.preventDefault();
    const step = e.shiftKey ? .1 : .01;
    change(i, handles[i] + dx * step, handles[i + 1] + dy * step);
  }
</script>

<section class="curve" aria-label="Proximity curve">
  <div class="presets">
    {#each presets as p}
      <button type="button" aria-pressed={p.value === curve} onclick={() => curve = p.value}>{p.name}</button>
    {/each}
  </div>
  <div class="plot" bind:this={plot}>
    <svg viewBox="0 0 240 128" preserveAspectRatio="none" aria-hidden="true">
      <path class="handle-line" d={`M0 128L${handles[0]*240} ${128-handles[1]*128}M240 0L${handles[2]*240} ${128-handles[3]*128}`}/>
      <path class="response" d={line}/>
    </svg>
    {#each [0, 2] as i}
      <button type="button" class="handle"
        aria-label={`Curve handle ${i/2+1}, x ${handles[i].toFixed(2)}, y ${handles[i+1].toFixed(2)}. Move with arrow keys.`}
        style:left={handles[i]*100+"%"} style:bottom={handles[i+1]*100+"%"}
        onkeydown={e => nudge(e, i)}
        onpointerdown={e => { drag=i; e.currentTarget.setPointerCapture(e.pointerId); }}
        onpointermove={e => move(e, i)} onlostpointercapture={() => drag=null}></button>
    {/each}
    <i style:left={point*100+"%"} style:bottom={response(point,curve)*100+"%"}></i>
  </div>
  <label>
    <span>Approach <b>{Math.round(point*100)}%</b></span>
    <Frame draw={drawings[name]} state={preview} {stroke} size={23}/>
    <span>Response <b>{Math.round(response(point,curve)*100)}%</b></span>
    <input type="range" aria-label="Sample approach curve" min="0" max="1" step=".01" bind:value={point} style:--pc={point * 100 + "%"}/>
  </label>
  <small>{typeof curve === "string" ? "Drag the handles to shape your curve." : handles.map(v=>v.toFixed(3)).join("  ")}</small>
</section>

<style>
  .curve { min-width: 0; container-type:inline-size; }
  .presets { display: flex; gap: 5px; margin-bottom: 21px; }
  .presets button { flex:1; font-size: 12px; font-weight: 550; padding: 6px 1px; border-radius: 7px; color: var(--muted); }
  .presets button:is(:hover,[aria-pressed=true]) { color: var(--blue); background:var(--tint); }
  .plot { height: 128px; position: relative; margin: 0 8px 14px;
    background-image:linear-gradient(to right,var(--line) 1px,transparent 1px), linear-gradient(var(--line) 1px, transparent 1px);
    background-size: 25% 25%; outline: 1px solid var(--line); }
  .plot svg { width: 100%; height:100%; overflow: visible; fill: none; }
  path { vector-effect: non-scaling-stroke; }
  .handle-line { stroke: var(--muted); stroke-dasharray: 3 3; }
  .response { stroke: var(--blue); stroke-width: 2.3; }
  .handle { width: 34px; height:34px; border-radius:50%; position:absolute; transform:translate(-50%,50%); cursor: grab; display:grid; place-items:center; touch-action:none; }
  .handle::after { content:""; width:12px; height:12px; border-radius:50%; border:2px solid var(--blue); background:var(--bg); }
  .handle:active { cursor:grabbing; }
  .handle:hover::after { box-shadow: 0 0 0 5px var(--halo); }
  .plot i { pointer-events:none; position:absolute; width:7px; height:7px; border-radius:50%; background:var(--blue); transform:translate(-50%,50%); }
  label { display:flex; align-items:center; flex-wrap:wrap; justify-content:space-between; line-height:1.6; font-size:12px; color:var(--muted); }
  label :global(svg) { color:var(--ink); }
  b { font-variant-numeric:tabular-nums; color:var(--ink); font-weight:600; }
  small { color:var(--faint); font-size:12px; white-space:pre; font-variant-numeric: tabular-nums; }
  @container (max-width:220px) {
    label { font-size:11px; }
    label :global(svg) { width:18px; }
    small { font-size:11px; white-space:normal; }
  }
</style>
