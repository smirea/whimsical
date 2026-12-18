<script lang="ts">
  import { ChevronDown, RefreshCw } from "@whimsical-icons/lucide-svelte";
  import { response } from "@whimsical-icons/lucide-svelte/runtime";
  import { base, configCode, type Options } from "./options.ts";
  import type { Name } from "./guide.ts";
  import CopyButton from "./CopyButton.svelte";
  import CurveEditor from "./CurveEditor.svelte";

  let { options = $bindable(), systemReduced, measure, name }: {
    options: Options; systemReduced: boolean; measure: (held: boolean) => void; name: Name;
  } = $props();
  let expanded = $state(false);
  const controls = [
    { key: "size", label: "Size", unit: "px", min: 12, max: 64, step: 1 },
    { key: "stroke", label: "Stroke", unit: "", min: 1, max: 3.5, step: .1 },
    { key: "reach", label: "Reach", unit: "px", min: 0, max: 180, step: 1 },
  ] as const;
  const curveName = $derived(options.curve === "ease-out" ? "Ease out" : options.curve === "linear" ? "Linear" : options.curve === "smooth" ? "Soft" : "Custom");
  const mini = $derived(Array.from({length: 26}, (_,i)=>`${i ? "L" : "M"}${i} ${17-15*response(i/25,options.curve)}`).join(" "));
</script>

<section aria-label="Icon controls" class="controls">
  <div class="ranges">
    {#each controls as slider}
      {@const value = options[slider.key]}
      <label>
        <span class="param">{slider.label} <output>{slider.key === "stroke" ? value.toFixed(1) : value}{slider.unit}</output></span>
        <input type="range" aria-label={slider.label} min={slider.min} max={slider.max} step={slider.step} bind:value={options[slider.key]}
          onpointerdown={e => {
            if (slider.key === "reach") {
              e.currentTarget.setPointerCapture(e.pointerId);
              measure(true);
            }
          }}
          onlostpointercapture={() => { if (slider.key === "reach") measure(false); }}
          onkeydown={() => { if (slider.key === "reach") measure(false); }}
          style:--pc={(value - slider.min)/(slider.max - slider.min) * 100 + "%"}/>
      </label>
    {/each}
  </div>
  <div class="bar">
    <button type="button" class="advanced" aria-expanded={expanded} aria-controls="tune-motion" onclick={() => expanded = !expanded}>
      <svg viewBox="0 0 26 20" width="23" height="20" aria-hidden="true" fill="none">
        <path d="M0 17L25 2" stroke="var(--rail)" stroke-width="1.3" stroke-dasharray="2 3"/>
        <path d={mini} stroke="var(--blue)" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
      Motion <span>{curveName} · {options.tempo}×</span><ChevronDown size={15}/>
    </button>
    <div class="actions">
      <button type="button" class="reset tool" onclick={() => options = { ...base }} aria-label="Reset settings" title="Reset settings"><RefreshCw size={16}/></button>
      <CopyButton label="Copy motion configuration" text={configCode(options)} size={16}>Copy config</CopyButton>
    </div>
  </div>
  <div id="tune-motion" hidden={!expanded}>
    {#if expanded}
      <CurveEditor bind:curve={options.curve} {name} stroke={options.stroke}/>
      <div class="more">
        <label>
          <span class="param">Tempo <output>{options.tempo}×</output></span>
          <input type="range" aria-label="Tempo" min=".25" max="3" step=".05" bind:value={options.tempo}
            style:--pc={(options.tempo-.25)/2.75 * 100 + "%"}/>
        </label>
        <label class="check"><input type="checkbox" bind:checked={options.ring}/> Show reach</label>
        <label class="check"><input type="checkbox" checked={systemReduced || options.motion === "reduced"}
          disabled={systemReduced} onchange={e => options.motion = e.currentTarget.checked ? "reduced" : "system"}/>
          Reduce motion{systemReduced ? " (system)" : ""}</label>
        <p>Reach + icon size = <strong>{options.reach + options.size}px</strong> from the centre.</p>
      </div>
    {/if}
  </div>
</section>

<style>
  .controls { margin-top:28px; border-bottom:1px solid var(--line); padding:0 0 13px; container-type:inline-size; }
  .ranges { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:clamp(22px,3vw,44px); }
  .param { display:flex; justify-content:space-between; align-items:baseline; font-size:14px; font-weight:570; letter-spacing:-.02em; margin-bottom: 5px; }
  output { color:var(--muted); font: 12px var(--mono); letter-spacing:-.04em; }
  .bar,.advanced,.actions,.check { display:flex; align-items:center; }
  .bar { justify-content:space-between; margin-top:3px; font-size:13px; font-weight:520; color:var(--muted); }
  .advanced { gap:9px; min-height:40px; margin-left:-5px; padding:0 5px; border-radius:8px; color:var(--ink); font-weight:570; }
  .advanced span { color:var(--muted); font-weight:450; }
  .advanced:hover { color:var(--blue); }
  .advanced svg { overflow:visible; }
  .actions { gap:7px; }
  #tune-motion:not([hidden]) { display:grid; grid-template-columns: 1.1fr 1fr; gap:42px; border:1px solid var(--line); border-radius:20px; padding:22px; margin-top:14px; }
  .more {display:flex; flex-direction:column; gap:14px; padding-top:6px;}
  .check { font-size:14px; gap:10px; cursor:pointer; }
  .check input { accent-color: var(--blue); margin:0; width:17px; height:17px; }
  p { margin: 3px 0 0; font-size:13px; line-height:1.6; color:var(--muted); }
  strong { color:var(--ink); }
  @container (max-width:510px) {
    #tune-motion:not([hidden]) { grid-template-columns: 1fr; gap:16px; padding:20px; }
  }
  @media(max-width: 610px) {
    .controls { margin-top:20px; padding-bottom:7px; }
    .ranges { gap:18px; }
    .param { font-size:13px; }
    output { font-size: 11px; }
    .bar { font-size:12px; }
    .advanced { gap:6px; }
    .actions { gap:1px; }
  }
  @media(max-width: 400px) {
    .advanced span { display:none; }
    .param { align-items:flex-start; flex-direction:column; gap:3px; }
  }
</style>
