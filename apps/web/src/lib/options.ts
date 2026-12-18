import { defaults, type Curve, type MotionOptions } from "@whimsical-icons/lucide-svelte";
import type { Name } from "./guide.ts";

export type Options = Required<MotionOptions> & {
  size: number;
  stroke: number;
  ring: boolean;
};

export const base: Options = { ...defaults, size: 28, stroke: 2, ring: false };

export function fromUrl(url: URL): Options {
  const args = url.searchParams;
  const number = (key: string, fallback: number, a: number, b: number) => {
    const text = args.get(key);
    const value = Number(text);
    return text && Number.isFinite(value) && value >= a && value <= b ? value : fallback;
  };
  let curve: Curve = base.curve;
  const shape = args.get("curve");
  if (shape === "linear" || shape === "smooth") curve = shape;
  else if (shape) {
    const points = shape.split(",").map(Number);
    if (points.length === 4 && points.every(n => n >= 0 && n <= 1)) {
      curve = [points[0], points[1], points[2], points[3]];
    }
  }
  return {
    size: number("size", base.size, 12, 64),
    stroke: number("stroke", base.stroke, 1, 3.5),
    reach: number("reach", base.reach, 0, 180),
    tempo: number("tempo", base.tempo, .25, 3),
    curve, motion: args.get("motion") === "reduced" ? "reduced" : "system",
    ring: args.get("ring") === "true",
  };
}

export function linkTo(source: URL, icon: string, options: Options) {
  const url = new URL(source);
  url.search = "";
  url.searchParams.set("icon", icon);
  for (const [key, value] of Object.entries(options)) {
    if (base[key as keyof Options] !== value) url.searchParams.set(key, String(value));
  }
  return url;
}

export function componentCode(name: Name, size: number, stroke: number) {
  return `<script lang="ts">
  import { ${name} } from "@whimsical-icons/lucide-svelte";
</script>

<${name} size={${size}}${stroke === 2 ? "" : " strokeWidth={" + stroke + "}"} />`;
}

export function configCode(options: Options) {
  return `import { configure } from "@whimsical-icons/lucide-svelte";

configure({
  reach: ${options.reach},
  curve: ${JSON.stringify(options.curve)},
  tempo: ${options.tempo},
  motion: "${options.motion}"
});`;
}
