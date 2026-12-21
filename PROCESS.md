# Making an icon

[Design contract](SPEC.md) · [Gallery](https://whimsical.stf.lol) · [Package API](packages/lucide-svelte/README.md)

## Choose the cast

Work through the released set separately from expanding the collection. Save the current package as a reference before editing. Run the reference and the revision on the same input clock, at the same stroke and size. Watch the start of the approach, the quiet half of the loop and what actually happens to the control on release.

`bun run inventory` compares the pinned Lucide catalog to the drawings in the checkout. `bun run inventory --json` emits ready and pending IDs and export names. Both are read-only. Aliases count once.

[The queue](catalog/priority.txt) puts everyday interface actions first. The first groups balance common tasks with how often icons appeared in application imports. Further down, familiar families and general-purpose tools precede specialist variants. Each line groups up to ten canonical IDs. Keep entries in place as they ship. Inventory skips finished drawings, so the next run resumes without a second list of completed work. A new upstream ID starts at the end unless explicitly ranked. Draft backstories and gesture notes for pending icons are saved in [the description catalog](catalog/descriptions.json) for future reference.

## Give each icon a part

The cast works the night shift at a little message office. Someone approaches the counter. Every member of staff wants to help and each has a particular way of getting carried away. Use this setting to find actions in the glyph itself. The room and its props stay offstage.

1. Study one drawing at a time. Find its actual job, smallest use, neighbours and destination. Record whether it stays put, opens, disappears, switches icons, waits or fails. A connection badge must stay visibly offline even at the peak of its effort.
2. Write a paragraph or two of backstory for the gallery. Give the character a specific memory, a want and a habit that slips out under pressure. Pick a moment in that story you can see without reading it. If another icon could play the whole scene unchanged, try again.
3. Pick a lead stroke, an anchor and a part that responds late. Try a brief movement in the opposite direction before a big action. On the return, let the heavier part take its time. A gap of 60–90 ms between parts is a useful first sketch. Vary the rhythm with the character.
4. Stage the same encounter for everyone. Approach gives away the want. Hover plays the private habit. Have the next action begin while the last one is still settling. Press stores effort. Release does the job early, then lets the habit slip back in. Persistent states tell the truth about the control.
5. Start with the original ink. Make a second take with roughly 25% more contrast at the most expressive moment of a quiet object. Change the relationship between parts, never the shared player speed or zoom to favour one drawing. Try removing each accent at actual size. Keep at most one or two if the intention really disappears without them.

### Lessons from the five trials

- **Keep the actions people enjoyed.** List what happens in the original before designing a replacement. The first revision of Bell could be recognised without its sound marks, yet each strike lost a little of its impact. Keep an accent that makes a contact, a snap or a reply unmistakable. A stroke budget helps choose where the effort goes.
- **Find the indispensable line.** Cover parts of the rest drawing at its smallest size. The outer arc across the diagonal in WifiOff carries most of the fan. Taking it away leaves a comb. Bend or foreshorten that arc and keep the slash intact.
- **Overlap the action.** A character can hesitate while the rest of the drawing carries the momentum. Let the letter flutter as the envelope tries to hold it still. A landing can set off the next jump. At 11 px even two viewBox units barely clear a pixel, so judge the movement at 1×. Partial opacity on short strokes can look like a smudge.
- **Watch a complete performance.** Compare several loops at normal speed, then step through the weaker passages. A single beautiful frame can hide a long lull. Check what moves during the quietest third of each loop, how the ending feeds the start, and whether an accent or a response went missing. A faster clock or a higher pixel difference alone cannot answer those questions.
- **Scrub in both directions.** Use the pose and local clock directly. Remembering a time from the previous paint made Mail show two different pictures at the same scrub position. Check the same frame after a seek and after skipped samples. Keep directional input available during hover where the character is still paying attention.
- **Test the way back.** Compare activation and deactivation under the same pressure. Sample the real change in `open`, `sleep` or `swap` during release. Test close without a click on the trigger as well. The user may close a panel with Escape or get a reply on another device.
- **Keep a status legible through interruptions.** Sample several points in the loop when closing with Escape, both over the control and away from it. History once reversed course by half a turn as the pointer left. Try rapid presses and watch the strokes that carry meaning. A mute bar can flex on impact and still span the whole mic.
- **Interrupt the biggest move.** Try a short tap, a long hold and five taps a second halfway through a turn. Pencil used to spin back through half a revolution in a frame when pressed eraser down. Now either end takes the pressure and the turn keeps its own time. Check delayed parts at their own loop boundaries too. The last strip of Menu finishes folding after the first one starts again.
- **Turn a whole step.** A half-turn of RefreshCw swaps two identical arrows. Scaling that angle by pressure broke the illusion when a click landed on the last frame. Let the wheel complete the step and use pressure to change the curl of the arrows. Check both sides of a handoff with the same input and the remaining swap weight reversed.

## Calibrate before expanding

Use five contrasting trials. WifiOff tests a broken signal at 11 px, Bell tests weight and delayed response, Ellipsis has only three dots, Mail has to open and close cleanly, and Smile sets the bar for facial acting. Preserve the beats that already work.

The original 57 used five trials drawn by Astra and reviewed by Neon and Opus. Restoring the secondary beats after the second pass made the quieter half of each gesture as important as its opening.

For catalog expansion, Fable writes each backstory and directs the gestures. Opus at high effort draws the icons against the pinned artwork, then checks them at button size. Astra at high effort reviews every icon against the source, story and rendered sequence. Record a verdict per icon. Correct flagged poses and check the new frames before counting a drawing. The coordinator inspects at least one in every twenty independently, rotating through sizes and types of movement.

When the five-hour allowance runs low, let Opus finish its current drawings and give new briefs to Astra at high effort. Neon reviews those drawings independently. Keep each drawing with its original reviewer through the handoff. Switch new work back to Opus and Astra once the allowance has reset.

Keep at most five concurrent streams across all stages. Give each group its own draft and sheets. Only the coordinator adds reviewed drawings to the published source and gallery. Check remaining allowances at handoffs and at least every fifteen minutes. Shorten batches as the reserves approach and leave enough for work in flight. Report progress after every hundred accepted drawings, counting each canonical ID once.

Give each reviewer the baseline, the new drawing, the smallest real use and the state after activation. Ask which part leads, where the intent reads most clearly and which exact frame loses it. Compare the answers against the rendered motion. Record the decision, revise the instructions where a lesson transfers, and repeat the affected checks.

In live demos and inline comparisons, disable text selection on the interactive surfaces and their labels with `-webkit-user-select: none` and `user-select: none`. Leave stories, code and text fields selectable. Try dragging off an icon and scrubbing across the gaps between controls.

## Build one drawing

1. Choose a reviewed Lucide export name from the inventory. Add a named `Drawing` in [src/drawings](packages/lucide-svelte/src/drawings). Keep private helpers unexported. Use the 24-unit coordinate system, round caps and joins. Set up parts once with `part` and `path`.
2. Paint from the shared [Pose](packages/lucide-svelte/src/runtime/art.ts). Use `near` and the weighted `x/y` gaze for approach, `over` and local seconds `t` for loops, `hold` for pressure and `click` for release. The idle value of `click` is 1. Let pressure interrupt the release. The player already supplies zoom. Use `open`, `sleep` and `swap` when the control needs them.
3. Add the [backstory](apps/web/src/lib/cast.ts) and [profile](apps/web/src/lib/guide.ts) to the gallery. Describe the visible approach, hover, press and click. Set the loop period in seconds. Include active, selected, disabled, busy and swap chapters only where the drawing supports them. Each note should tell someone where to look.
4. Run `bun run lib:build`. The [generator](scripts/generate.ts) resolves canonical Lucide artwork and aliases, checks for collisions, emits static Svelte snippets and exposes the drawing through the named exports. Generated wrappers and build output stay out of Git. A new drawing automatically appears in the gallery once its profile is present.
5. Run `bun run audit Smile Paperclip ArrowUp` with the names in your batch. The audit compares the ink just before and after a loop wraps, including partial pressure and release. For paired controls it checks that the incoming drawing starts where its partner left off. Read the sheets under `out/review/` at native scale. Use `bun run dev` to inspect and scrub the motion. Copy a gallery link with the settings that reveal a problem.

## Review each result

- Compare rest directly with the pinned Lucide SVG. Look at 12, 16, 18, 24, 32 and 64 px, thin and thick strokes, and both themes. Check the negative space between strokes.
- Check both sides of a gap. When ImageUp climbs, the frame needs to lift with its right wing. When a grid leans, the uprights still need room for every cell. Count distinct strokes and enclosed spaces in small renders to find suspect frames. Inspect them enlarged and again at button size. A deliberate impact can close a gap for a beat.
- Follow each joint with the stroke width at 1. Look for a lid coming off both hinges, or a seam ending in air as the part in front moves away. In Drama the rear mask reaches up to meet the smiling one as it leaps. In FolderGit2 the lower corner stays hinged even when both sides rise.
- Move in slowly from four directions. Look for a readable early reaction, a stronger close pose, smooth exits and no jump when hover takes over. Cross a button edge slowly and watch the surrounding icons for a sudden change in gaze or expression. Fly across a crowded row and park for twelve seconds. Watch the whole cycle at button size. The final beats should be as legible as the first. Select Hover in the inspector to study the loop in isolation.
- Compare press with release. Try a brief tap, a long hold, five quick clicks, drag away, cancel, switch tabs and return. Confirm that a glyph never becomes another command.
- Trigger a release directly with `celebrate` while the loop is moving. At the same pressure, gaze and loop phase, `click: 0` must paint the same pose as `click: 1`. Ease the current gesture out as the reply takes over.
- Test a real button with its actual accessible name, focus, Enter, Space and reduced motion. Try touch contact, a nearby tap and a scroll that cancels the press. Check the control after it has been disabled, replaced or removed. For asynchronous changes test both immediate and delayed replies.
- Record the verdict, specific frames to change, fixes and anything still unverified. Automated checks can catch invalid geometry and indistinguishable silhouettes. They cannot tell whether the motion feels right.

## Ship

Run `bun run lint:ci`, `bun run typecheck`, `bun run test`, `bun run audit`, `bun run benchmark`, `bun run build` and `bun run package`. The audit compares rest with upstream at 18 px, checks approach, press versus click and seeking back from a release, then samples 1,500 interrupted poses per icon.

Look at the full hover cycle after eight seconds and the quietest 600 ms at 100 ms intervals. Check that something still carries the action there. Direction strips start on the right and go clockwise through eight directions. Early and Approach leave out the shared zoom so a blind spot stands out. Pressure and release combine those directions with different parts of the hover loop. Inspect small gaps here, where several gestures can add up.

Follow the first 400 ms of Hover entry at 30 frames per second. The sheet picks the direction that came closest to rest as hover began. Look for a stroke that abandons its approach before its next move begins. FolderDown once lifted its arrow on contact, only to lower it again a moment later. Now the arrow keeps its weight through the first step and the folder floor waits for the catch. Keep intentional changes of direction when they read as anticipation.

The last strip shows the first 67 ms of release after a tap, a short press and a full hold. Look for a hidden hover gesture briefly resurfacing between pressure and release. A held Bell once flashed an extra sound arc before its clapper struck. Tap during the widest turn as well. FolderClock once rewound four ticks in one frame. Let a turning part keep its place in the loop while the other parts react to the tap. Also check a consuming application with a packed archive.

Check the handoff from static to live at both ends of the stroke slider. A hard-coded two-unit pen made Grip's dots swell the instant the drawing came into view. Scale a dot about its center or use `weightedLine` to change the weight of a segment while keeping its ends in place. The audit compares both the thin and heavy resting poses with Lucide at 64 px.

At peak click zoom, check a 16 px drawing inside a 24 px button. The audit measures how much ink escapes in eight directions. MapPin once stretched up to look at the pointer and then stretched again as it jumped. Let the jump take over from the reach, or let another part recoil, so the defining gesture stays in view.

Include a changeset for published changes. Additions normally get a minor release and corrections a patch. Confirm any major bump with the maintainer first. Update the supported count in the two READMEs when the inventory grows. [CI](.github/CI.md) publishes only reviewed exports after the checks pass.
