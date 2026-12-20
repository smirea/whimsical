# How a Whimsical icon behaves

A good icon helps someone finish an action. A great one also rewards a second look. The icon should still work perfectly if the person misses every frame of motion.

## What stays consistent

- **Recognisable at rest.** Start with the Lucide silhouette at its real size. Preserve the viewBox, round joins, stroke weight, colour inheritance and accessible host. Keep the same layout and hit area throughout the gesture.
- **One character per drawing.** Write a short backstory that explains why this particular tool reacts this way. Its work, its private wish and the habit that gives it away should all be legible in the motion. Give each character one gesture you could recognise in silhouette.
- **Use the lines you have.** Let an existing stroke take the lead. A second part follows a little late, or resists it. Try the gesture without any extra ink. Spend one or two short strokes only when removing them loses an essential part of the action. Preserve the negative space at button size.
- **Push the telling pose.** On a quiet object, try about a quarter more contrast in the characteristic bend, reach, hesitation or recoil. Compare at the smallest size and keep the strongest readable version. Faces can carry the same emotion with a change of gaze. Keep the shared zoom, timing and hit area consistent.
- **Meaning survives motion.** Resolve the gesture in the direction of the action. A plus must still read as add when pressed. A quiet microphone must never pretend to measure speech. Persistent state comes from the control.
- **Let the next input win.** Approach, hover, pressure, release and application state can overlap. Blend from the current pose. A quick reversal, a cancelled tap or a slow network response must leave the right drawing behind.
- **People own the pace.** Quiet at rest, curious nearby, most expressive on direct contact. Keep the gesture alive while the pointer rests on the control. Let a selected item hold still. Use sustained motion for live controls and progress.
- **Make the small size work first.** Test at 16–20 CSS pixels, at the smallest size in the product, and at 1× density. Enlargement is useful for seeing how a drawing works. It can also make a gesture look much more legible than it is.

## Interaction contract

| Input | Response |
| --- | --- |
| Rest | Static SVG before JavaScript, then the live drawing in the same pose. No ambient loop. |
| Approach | Measure from the centre. The outer radius is 69 CSS pixels plus the longer rendered dimension. At the icon edge the response reaches full strength. Follow direction as well as distance. |
| Hover | The owning control is the target. Keep looping at full strength without requiring pointer movement. Give the quieter beats a visible follow-through at button size. Nearby icons keep tracking the pointer on the same proximity curve across button edges and gaps. |
| Press | A distinct, sustainable pose. Pressure has a faster follower than hover and adds its own small zoom. |
| Release | A 560 ms reply with an early payoff and a smaller settling beat. Keep the release on the owner through a glyph swap. A cancellation gets no reply. |
| Active | An open picker or live signal remains engaged. A long-lived selection can use `active="selected"` to hold a still pose. Disabled controls ignore the pointer. |
| Keyboard | Visible focus acts like hover. Enter and Space hold while down and release once. Semantic actions originating elsewhere can call `celebrate`. |
| Touch | Contact engages press immediately. A completed tap keeps a short hint of hover for 230 ms. Neighbours glance toward contact. After a scroll takes over, a narrow band around the reading position produces a softer, directional reaction. |
| Reduced motion | Honour the system even when an app has configured another preference. Keep meaningful state changes. Skip proximity, loops, zoom and automatic playback. The gallery offers inspectable still poses. |

With a 28 px icon the default radius is 97 px. Normalise progress `p` between that radius and the 14 px edge. The default curve `3p / (1 + 2p)` gives about 43% response after the first fifth of the approach. This is independent of the time the drawing takes to catch up. The gallery and library share the same curve evaluator.

## How it fits together

The first release is web-only. Native iOS and Android support is planned for a later phase.

- [Drawings](packages/lucide-svelte/src/drawings) create their SVG parts once. A paint function updates those parts from a [pose](packages/lucide-svelte/src/runtime/art.ts). Give each gesture a physical cause. Keep input listeners, layout reads and framework state out of the paint function.
- [The player](packages/lucide-svelte/src/runtime/player.ts) owns one set of input listeners and at most one scheduled frame for all mounted drawings in the document. It caches rectangles, observes visibility and size, samples the visible set after input, then paints only moving drawings. A steady near pose costs no frames. When the final actor leaves, release observers and listeners.
- [The Svelte adapter](packages/lucide-svelte/src/Glyph.svelte) owns props, prerendered markup and lifecycle. Offscreen icons keep their static SVG until the shared visibility observer first sees them. A control swapping icons mid-gesture takes over the outgoing pose immediately. Keep interaction logic in the web runtime and artwork independent of Svelte. A future web adapter should be able to reuse both without a second implementation of any icon.
- [The gallery](apps/web/src/lib/Gallery.svelte) uses the public components, once each, with the inspector sampling the same drawing functions. Keep its stories, fonts, development tools and full catalog out of the library's runtime dependency graph.

## Performance checks

Use `bun run benchmark` to compare the cost of the same pointer sweep over all released icons plus 1,000 offscreen instances. It verifies one pending frame at most, no offscreen repaints, no new layout reads during cached movement, one painter on a parked hover, and no idle frames after settling. It also checks cancellation and reduced motion. Timings include linkedom SVG writes and exclude browser layout, rasterisation and compositing.

For a release, profile a real dense view on desktop and touch hardware. Compare a stationary page, fast movement, a sustained hover, a scroll and a rapid series of selections. Inspect slow frames and forced layout. Aim for under 1 ms of steady-state player work per frame, with the rest of the frame budget available to the application. Report hardware, refresh rate and measurements alongside any claim about frame rate.
