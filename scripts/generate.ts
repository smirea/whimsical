import { mkdir, readdir, unlink } from "node:fs/promises";
import { join, resolve } from "node:path";

const dir = resolve(import.meta.dir, "../packages/lucide-svelte/src");
const generated = join(dir, "generated");
const upstream = await Bun.file(new URL(import.meta.resolve("lucide-static/icon-nodes.json"))).json() as
  Record<string, [string, Record<string, string>][]>;
const renamed: Record<string, string> = {
  Building2: "BuildingComplex", CheckCircle2: "CircleCheck", History: "RotateCcwClock",
  Smile: "FaceSlightlySmiling", SmilePlus: "FaceSlightlySmilingPlus", Trash2: "Trash",
};

const kebab = (name: string) => name.replace(/([a-z])([A-Z0-9])/g, "$1-$2").toLowerCase();

function markup(icon: string) {
  const nodes = upstream[icon];
  if (!nodes) throw new Error(`Unknown Lucide name "${icon}". Check the pinned icon set and aliases.`);
  return nodes.map(([tag, attrs]) => {
    if (!/^(path|circle|line|polyline|polygon|ellipse|rect)$/.test(tag)) throw new Error(`Unexpected element in ${icon}`);
    const values = Object.entries(attrs).map(([key, value]) => {
      if (!/^[a-z][a-z0-9-]*$/.test(key) || key.startsWith("on") || /[<>"{}&]/.test(value)) {
        throw new Error(`Unexpected SVG attribute ${key} in ${icon}`);
      }
      return `${key}="${value}"`;
    });
    return `    <${tag} ${values.join(" ")} />`;
  }).join("\n");
}

// Only reviewed drawings exported from the library enter the build. The rest of Lucide
// stays in the development dependency, even when a consumer imports the whole package.
const entries = new Map<string, string>();
const exports: string[] = [];
const drawings: string[] = [];
for (const file of (await readdir(join(dir, "drawings"))).sort()) {
  if (!/^[\w-]+\.ts$/.test(file)) continue;
  const family = file.slice(0, -3);
  const parts = await import(join(dir, "drawings", file));
  const names = Object.keys(parts).sort();
  drawings.push(`export { ${names.join(", ")} } from "../drawings/${family}.js";`);
  for (const name of names) {
    if (!/^[A-Z]\w*$/.test(name) || typeof parts[name] !== "function" || entries.has(name + ".svelte")) {
      throw new Error(`Invalid or duplicate drawing ${file}#${name}`);
    }
    const aliases = [name, ...(renamed[name] ? [renamed[name]] : [])];
    const classes = aliases.map(n => "lucide-" + kebab(n)).join(" ");
    const icon = kebab(renamed[name] ?? name);
    entries.set(name + ".svelte", `<script lang="ts">
  import Glyph from "../Glyph.svelte";
  import type { LucideProps } from "../types.js";
  import { ${name} as draw } from "../drawings/${family}.js";
  let props: LucideProps = $props();
</script>

<Glyph {...props} {draw} names="${classes}">
  {#snippet still()}
${markup(icon)}
  {/snippet}
</Glyph>
`);
    const bindings = aliases.flatMap(n => [n, n + "Icon", "Lucide" + n]);
    exports.push(`export { ${bindings.map(n => "default as " + n).join(", ")} } from "./${name}.svelte";`);
  }
}

console.log(`Building ${entries.size} live icons from ${drawings.length} drawing modules.`);
entries.set("index.ts", exports.sort().join("\n") + "\n");
entries.set("drawings.ts", drawings.join("\n") + "\n");
await mkdir(generated, { recursive: true });
for (const file of await readdir(generated)) {
  if (!entries.has(file)) await unlink(join(generated, file));
}
for (const [file, source] of entries) {
  const path = join(generated, file);
  if (await Bun.file(path).exists() && await Bun.file(path).text() === source) continue;
  await Bun.write(path, source);
}
