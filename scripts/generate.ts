import { mkdir, readdir, unlink } from "node:fs/promises";
import { join, resolve } from "node:path";
import * as catalog from "lucide-static";

const dir = resolve(import.meta.dir, "../packages/lucide-svelte/src");
const generated = join(dir, "generated");
const upstream = await Bun.file(new URL(import.meta.resolve("lucide-static/icon-nodes.json"))).json() as
  Record<string, [string, Record<string, string>][]>;
// Lucide ships historical names pointing at the same canonical SVG. Resolve
// those aliases once, at build time, so they never create duplicate drawings.
const byName = new Map<string, string>();
const byIcon = new Map<string, string[]>();
for (const [name, svg] of Object.entries(catalog)) {
  if (name === "default") continue;
  const id = svg.match(/class="lucide lucide-([a-z0-9-]+)"/)?.[1];
  if (!id || !upstream[id]) throw new Error(`Cannot match Lucide export ${name} to its SVG.`);
  byName.set(name, id);
  const aliases = byIcon.get(id) ?? [];
  aliases.push(name);
  byIcon.set(id, aliases);
}
if (byIcon.size !== Object.keys(upstream).length) throw new Error("Incomplete upstream Lucide index.");

const kebab = (name: string) => name.replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
  .replace(/([a-z])([A-Z0-9])/g, "$1-$2").replace(/(\d)([A-Z])/g, "$1-$2").toLowerCase();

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
const ready = new Map<string, string>();
for (const file of (await readdir(join(dir, "drawings"))).sort()) {
  if (!/^[\w-]+\.ts$/.test(file)) continue;
  const family = file.slice(0, -3);
  const parts = await import(join(dir, "drawings", file));
  const names = Object.keys(parts).sort();
  drawings.push(`export { ${names.join(", ")} } from "../drawings/${family}.js";`);
  for (const name of names) {
    if (!/^[A-Z]\w*$/.test(name) || typeof parts[name] !== "function") {
      throw new Error(`Invalid or duplicate drawing ${file}#${name}`);
    }
    const icon = byName.get(name);
    if (!icon || ready.has(icon)) throw new Error(`Unknown or repeated Lucide drawing ${file}#${name}`);
    ready.set(icon, name);
    const aliases = byIcon.get(icon)!;
    const classes = [...new Set([icon, ...aliases.map(kebab)])].map(id => "lucide-" + id).join(" ");
    // Canonical IDs keep LetterS and Letters distinct on case-insensitive filesystems.
    const component = icon + ".svelte";
    entries.set(component, `<script lang="ts">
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
    exports.push(`export { ${bindings.map(n => "default as " + n).join(", ")} } from "./${component}";`);
  }
}

if (process.argv.includes("--inventory")) {
  // The queue holds canonical artwork IDs. Keep the ranking stable as batches
  // ship, and put previously unseen artwork from a Lucide upgrade at the end.
  const order = (await Bun.file(resolve(import.meta.dir, "../catalog/priority.txt")).text()).trim().split(/\s+/);
  const ranked = new Set(order);
  if (ranked.size !== order.length) throw new Error("Duplicate artwork in catalog/priority.txt.");
  for (const id of ranked) {
    if (!byIcon.has(id)) throw new Error(`Unknown artwork in catalog/priority.txt: ${id}`);
  }
  for (const id of Object.keys(upstream).sort()) ranked.add(id);
  const pending = [...ranked].filter(id => !ready.has(id))
    .map(id => ({ id, exports: byIcon.get(id) }));
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify({ ready: Object.fromEntries(ready), pending }, null, 2));
  } else {
    console.log(`${ready.size} reviewed, ${pending.length} pending out of ${byIcon.size} Lucide drawings. Aliases count once.`);
    console.log("Next unprocessed names:", pending.slice(0, 6).map(p => p.id).join(", "));
    console.log("Use bun run inventory --json to inspect the whole queue. No files were changed.");
  }
  process.exit(0);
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
