# @whimsical-icons/lucide-svelte

1577 hand-animated [Lucide](https://lucide.dev) icons for Svelte 5. [Try every interaction](https://whimsical.stf.lol).

```sh
bun add @whimsical-icons/lucide-svelte
```

```svelte
<script lang="ts">
  import { Smile } from "@whimsical-icons/lucide-svelte";
  let open = $state(false);
</script>

<button aria-label="Insert emoji" aria-expanded={open} onclick={() => open = !open}>
  <Smile size={20} strokeWidth={2} />
</button>
{#if open}<div>👋 🥰 🌱</div>{/if}
```

For a supported icon, switch its named import from `@lucide/svelte` and keep the surrounding control. The package exports the 1577 drawings in the gallery, their Lucide aliases, and the `SmileIcon` and `LucideSmile` naming forms. For example, `Smile` and `FaceSlightlySmiling` point to the same component. Import other icons from Lucide until their animations are ready.

## Styling and input

- Each icon is a single SVG. It defaults to `size={24}`, `color="currentColor"` and `strokeWidth={2}`. Width, height, `absoluteStrokeWidth`, `nonScalingStroke`, CSS classes, SVG attributes, event handlers and children are supported. The static drawing renders on the server.
- Put the accessible name and action on the button. Icons are decorative unless you provide a label, role or title. The animation keeps looping while the pointer rests on the button or the button has visible keyboard focus. Enter and Space use the same press and release as a click. A cancelled gesture unwinds without firing.
- A tap leaves a short afterglow. Nearby icons glance over and a touch scroll sends a gentle reaction along the reading line. System reduced motion preserves meaningful still poses.
- Buttons, links, labels, summaries and common ARIA controls are detected automatically. Use `data-icon-control` for another host, `data-icon-menu` on a custom popover, or `data-icon-drop` around an active file drop target.
- `aria-expanded` and `aria-pressed` keep the icon engaged. Set `active` for a live signal, `active="selected"` for a persistent still, `busy` on a progress indicator, or `animate={false}` for plain Lucide artwork. Keep the host mounted when swapping icons so the release carries across.

```svelte
<button aria-label={paused ? "Resume" : "Pause"} onclick={() => paused = !paused}>
  {#if paused}<Play />{:else}<Pause />{/if}
</button>
```

## Tuning

The defaults work without configuration. Call `configure` on the client to replace the document settings. Call `configure()` to reset. System reduced motion always wins.

```ts
import { configure } from "@whimsical-icons/lucide-svelte";

configure({ reach: 69, curve: "ease-out", tempo: 1, motion: "system" });
```

The reaction starts at a center distance of `reach + max(width, height)` in CSS pixels. It reaches full strength at the icon edge. Nearby icons keep following the same curve when the pointer hovers over another button. The default curve is `3p / (1 + 2p)`. Alternatives are `"linear"`, `"smooth"` or a cubic Bézier tuple `[x1, y1, x2, y2]` with each coordinate between 0 and 1. Tempo ranges from 0.25 to 3. Set `motion: "reduced"` for still poses.

For a send triggered by the keyboard outside the button, import `celebrate` from `@whimsical-icons/lucide-svelte/runtime` and call `celebrate(button)` once. Ordinary clicks already do this. The same entry point exposes the shared player and drawing helpers for custom artwork. Raw drawing functions are available by name from `@whimsical-icons/lucide-svelte/drawings`.

See [LICENSE](./LICENSE) for the animation code and Lucide and Feather artwork notices.
