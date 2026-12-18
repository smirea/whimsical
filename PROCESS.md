# Making an icon

[Design contract](SPEC.md) · [Gallery](https://whimsical.stf.lol) · [Package API](packages/lucide-svelte/README.md)

## Before the next collection

Revisit the original 57 animations with fresh eyes. Watch them at their real sizes, note where the first reaction, loop or payoff feels weak, and redraw the ones that need it. Keep that review separate from expanding the collection. The current checkpoint preserves the original artwork.

`bun run inventory` compares the pinned Lucide catalog to the released drawing names. `bun run inventory --json` emits the full list of ready and pending IDs and export names. Both are read-only. Aliases count once. Pick a small group with a shared use case or anatomy. Leave every other pending drawing alone.

## Establish the standard

Start a new family with three contrasting trials. The original pilots were [Smile](packages/lucide-svelte/src/drawings/smile.ts), [Paperclip](packages/lucide-svelte/src/drawings/paperclip.ts) and [ArrowUp](packages/lucide-svelte/src/drawings/send.ts). A face, a continuous wire and a launching arrow exposed different problems with expression, silhouette and timing.

1. Write the real action, one sentence of personality and a short description of what visibly changes in each state. Sketch the approach from several directions. Decide what happens after the click if the control opens, disappears, swaps, waits or fails.
2. Ask for a second design perspective before drawing. For the pilots we brainstormed with Fable, built them independently, then compared the actual-size sheets with Fable and Opus. Use criticism of specific frames to adjust the gesture and the shared player separately.
3. Refine the three until they read clearly on their own, stay recognisable at small sizes, and transition smoothly under repeated input. Only then split the remaining work into small groups. Give each group ownership of its own drawing file.
4. Get an independent verdict on **every** drawing. The initial review used Opus. Include the source, rendered frames, real controls and actual post-click state. Fix problems, regenerate the evidence and check affected neighbours and swaps.

## Build one drawing

1. Choose a reviewed Lucide export name from the inventory. Add a named `Drawing` in [src/drawings](packages/lucide-svelte/src/drawings). Keep private helpers unexported. Use the 24-unit coordinate system, round caps and joins. Set up parts once with `part` and `path`.
2. Paint from the shared [Pose](packages/lucide-svelte/src/runtime/art.ts). Use `near` and the weighted `x/y` gaze for approach, `over` and local seconds `t` for loops, `hold` for pressure and `click` for release. The idle value of `click` is 1. Let pressure interrupt the release. The player already supplies zoom. Use `open`, `sleep` and `swap` when the control needs them.
3. Add its [profile](apps/web/src/lib/guide.ts). Describe the visible approach, hover, press and click. Set the loop period in seconds. Include active, selected, disabled, busy and swap chapters only where the drawing supports them. Each note should tell someone where to look.
4. Run `bun run lib:build`. The [generator](scripts/generate.ts) resolves canonical Lucide artwork and aliases, checks for collisions, emits static Svelte snippets and exposes the drawing through the named exports. Generated wrappers and build output stay out of Git. A new drawing automatically appears in the gallery once its profile is present.
5. Run `bun run audit Smile Paperclip ArrowUp` with the names in your batch. Read the sheets under `out/review/` at native scale. Use `bun run dev` to inspect and scrub the motion. Copy a gallery link with the settings that reveal a problem.

## Review each result

- Compare rest directly with the pinned Lucide SVG. Look at 12, 16, 18, 24, 32 and 64 px, thin and thick strokes, and both themes. Check the negative space between strokes.
- Move in slowly from four directions. Look for a readable early reaction, a stronger close pose, smooth exits and no jump when hover takes over. Cross a button edge slowly and watch the surrounding icons for a sudden change in gaze or expression. Fly across a crowded row and park for twelve seconds. Watch the whole cycle at button size. The final beats should be as legible as the first. Select Hover in the inspector to study the loop in isolation.
- Compare press with release. Try a brief tap, a long hold, five quick clicks, drag away, cancel, switch tabs and return. Confirm that a glyph never becomes another command.
- Test a real button with its actual accessible name, focus, Enter, Space and reduced motion. Try touch contact, a nearby tap and a scroll that cancels the press. Check the control after it has been disabled, replaced or removed. For asynchronous changes test both immediate and delayed replies.
- Record the verdict, specific frames to change, fixes and anything still unverified. Automated checks can catch invalid geometry and indistinguishable silhouettes. They cannot tell whether the motion feels right.

## Ship

Run `bun run lint:ci`, `bun run typecheck`, `bun run test`, `bun run audit`, `bun run benchmark`, `bun run build` and `bun run package`. The audit compares rest with upstream at 18 px, checks approach and press versus click, samples 1,500 interrupted poses per icon, and writes light and dark review strips. It also checks 600 ms windows across a full hover cycle after eight seconds without movement. Check a consuming application with a packed archive as well.

Include a changeset for published changes. Additions normally get a minor release and corrections a patch. Confirm any major bump with the maintainer first. Update the supported count in the two READMEs when the inventory grows. [CI](.github/CI.md) publishes only reviewed exports after the checks pass.
