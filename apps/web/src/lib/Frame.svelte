<script lang="ts">
  import { part, pose, zoom, type Drawing, type Pose } from "@whimsical-icons/lucide-svelte/runtime";

  let { draw, state, stroke, size = 28, zoomed = true }: {
    draw: Drawing; state: Pose; stroke: number; size?: number; zoomed?: boolean;
  } = $props();

  function mount(svg: SVGSVGElement) {
    const lens = part(svg, "g");
    const paint = draw(part(lens, "g"));
    $effect(() => {
      if (zoomed) pose(lens, { sx: zoom(state) });
      paint(state);
    });
    return () => lens.remove();
  }
</script>

<svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor"
  stroke-width={stroke} stroke-linecap="round" stroke-linejoin="round" overflow="visible" {@attach mount}></svg>
