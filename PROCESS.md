# Making an icon

[Design contract](SPEC.md) · [Gallery](https://whimsical.stf.lol) · [Package API](packages/lucide-svelte/README.md)

## Choose the cast

Work through the released set separately from expanding the collection. Save the current package as a reference before editing. Run the reference and the revision on the same input clock, at the same stroke and size. Watch the start of the approach, the quiet half of the loop and what actually happens to the control on release.

`bun run inventory` compares the pinned Lucide catalog to the released drawing names. `bun run inventory --json` emits the full list of ready and pending IDs and export names. Both are read-only. Aliases count once. Pick a small group with a shared use case or anatomy. Leave every other pending drawing alone.

## Give each icon a part

The cast works the night shift at a little message office. Someone approaches the counter. Every member of staff wants to help and each has a particular way of getting carried away. Use this setting to find actions in the glyph itself. The room and its props stay offstage.

1. Study one drawing at a time. Find its actual job, smallest use, neighbours and destination. Record whether it stays put, opens, disappears, switches icons, waits or fails. A connection badge must stay visibly offline even at the peak of its effort.
2. Write a paragraph or two of backstory for the gallery. Give the character a specific memory, a want and a habit that slips out under pressure. Pick a moment in that story you can see without reading it. If another icon could play the whole scene unchanged, try again.
3. Pick a lead stroke, an anchor and a part that responds late. Try a brief movement in the opposite direction before a big action. On the return, let the heavier part take its time. A gap of 60–90 ms between parts is a useful first sketch. Vary the rhythm with the character.
4. Stage the same encounter for everyone. Approach gives away the want. Hover plays the private habit, including a quieter beat with a detail still moving. Press stores effort. Release does the job early, then lets the habit slip back in. Persistent states tell the truth about the control.
5. Start with the original ink. Make a second take with roughly 25% more contrast at the most expressive moment of a quiet object. Change the relationship between parts, never the shared player speed or zoom to favour one drawing. Try removing each accent at actual size. Keep at most one or two if the intention really disappears without them.

### Lessons from the five trials

- **Find the indispensable line.** Cover parts of the rest drawing at its smallest size. The outer arc across the diagonal in WifiOff carries most of the fan. Taking it away leaves a comb. Bend or foreshorten that arc and keep the slash intact. Bell, on the other hand, can lose the sound marks and still ring.
- **Give the quiet beat a visible detail.** Hold a pose long enough for the joke to land, then let a part give it away. Check roughly 0.75–1 px of travel in that detail at 1× density. At 11 px even two viewBox units barely clear that threshold. Partial opacity on very short strokes can look like a smudge.
- **Scrub in both directions.** Use the pose and local clock directly. Remembering a time from the previous paint made Mail show two different pictures at the same scrub position. Check the same frame after a seek and after skipped samples. Keep directional input available during hover where the character is still paying attention.
- **Test the way back.** Compare activation and deactivation under the same pressure. Sample the real change in `open`, `sleep` or `swap` during release. Test close without a click on the trigger as well. The user may close a panel with Escape or get a reply on another device.

## Calibrate before expanding

Use five contrasting trials. WifiOff tests a broken signal at 11 px, Bell tests weight and delayed response, Ellipsis has only three dots, Mail has to open and close cleanly, and Smile sets the bar for facial acting. Preserve the beats that already work.

For this pass Fable writes the individual character studies. Astra at medium effort draws the pilots. Neon and Opus independently review the rendered results. Repeat with revised directions and new frames before splitting the remaining drawings by source file. For the rest of the cast, Opus draws and both GPT-6.3 at medium effort and Neon at medium effort review every result.

Give each reviewer the baseline, the new drawing, the smallest real use and the state after activation. Ask which part leads, where the intent reads most clearly and which exact frame loses it. Compare the answers against the rendered motion. Record the decision, revise the instructions where a lesson transfers, and repeat the affected checks.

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
