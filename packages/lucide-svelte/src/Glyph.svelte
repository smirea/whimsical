<script lang="ts">
  import type { Snippet } from "svelte";
  import type { LucideProps } from "./types.js";
  import type { Drawing } from "./runtime/art.js";
  import { mountDrawing } from "./runtime/player.js";

  let {
    draw, names, still, size = 24, width = size, height = size,
    color = "currentColor", strokeWidth = 2, absoluteStrokeWidth = false,
    nonScalingStroke = false, class: classes, children,
    active = false, busy = false, animate = true, ...attrs
  }: LucideProps & { draw: Drawing; names: string; still: Snippet } = $props();

  const scaled = $derived(absoluteStrokeWidth && Number(width) > 0
    ? Number(strokeWidth) * 24 / Number(width) : NaN);
  const labeled = $derived(Object.entries(attrs).some(([key, value]) =>
    value != null && (key.startsWith("aria-") || key === "role" || key === "title")));
  let mounted = $state(false);

  // Keep the static paths until the live drawing has painted its first frame.
  function mount(svg: SVGSVGElement) {
    if (!animate) return;
    const stop = mountDrawing(svg, draw, () => { mounted = true; });
    return () => {
      stop();
      mounted = false;
    };
  }
</script>

<svg xmlns="http://www.w3.org/2000/svg" {width} {height} viewBox="0 0 24 24"
  fill="none" {color} stroke={color} stroke-width={Number.isFinite(scaled) ? scaled : strokeWidth}
  stroke-linecap="round" stroke-linejoin="round" aria-hidden={labeled ? undefined : true}
  class={["lucide lucide-icon", names, classes]} overflow="visible"
  {...attrs} data-icon data-icon-active={active || undefined} data-icon-busy={busy || undefined}
  data-fixed-stroke={nonScalingStroke || undefined} {@attach mount}>
  {#if !mounted}{@render still()}{/if}
  {@render children?.()}
</svg>

<style>
  svg[data-fixed-stroke] :global(:is(path, rect, circle, ellipse, line, polyline, polygon)) {
    vector-effect: non-scaling-stroke;
  }
</style>
