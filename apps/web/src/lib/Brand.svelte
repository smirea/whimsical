<script lang="ts">
  import { pose, pulse, register, wave } from "@whimsical-icons/lucide-svelte/runtime";

  function wake(svg: SVGSVGElement) {
    const bloom = svg.querySelector("path")!;
    const eyes = svg.querySelector("g")!;
    const left = eyes.firstElementChild as SVGElement;
    const right = eyes.lastElementChild as SVGElement;
    const stop = register(svg, ({ x, y, t, hold, over, click }) => {
      const wink = pulse(click, .01, .22, .66);
      const live = over * (1 - hold) * (1 - wink);
      const beat = t % 2.3;
      const hop = live * (pulse(beat, .02, .23, .5) + .65 * pulse(beat, .48, .66, .93));
      const sway = live * wave(t, 2.3);
      const blink = live * pulse(beat, 1.38, 1.5, 1.65);
      pose(bloom, { cx: 20, cy: 20, turn: x * 12 - 7 * over + 6 * sway + 45 * wink, sx: 1 + .05 * hold + .06 * hop, sy: 1 - .11 * hold + .08 * hop });
      pose(eyes, { cx: 20, cy: 20, x: x * 2.8 + 1.1 * sway, y: 2.8 * y + 1.3 * hold - 1.1 * hop, turn: 5 * x - 10 * wink + 5 * sway });
      pose(left, { cx: 15.6, cy: 20, sy: 1 - .77 * Math.max(hold, blink) });
      pose(right, { cx: 24.4, cy: 20, sy: 1 - .77 * Math.max(wink, hold, blink) });
    });
    return () => {
      stop();
      for (const node of [bloom, eyes, left, right]) node.removeAttribute("transform");
    };
  }
</script>

<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" data-icon {@attach wake}>
  <path fill="var(--blue)" d="M20 6C24-3 36 2 32 12C43 10 43 26 34 26C40 36 26 43 20 34C14 43 0 36 6 26C-3 26-3 10 8 12C4 2 16-3 20 6Z"/>
  <g fill="white">
    <ellipse cx="15.6" cy="20" rx="2.04" ry="4.25"/>
    <ellipse cx="24.4" cy="20" rx="2.04" ry="4.25"/>
  </g>
</svg>
<span>whimsical</span>

<style>
  svg { flex: none; overflow: visible; transform: rotate(-10deg); }
  span { font-size: 27px; font-weight: 735; letter-spacing: -.065em; line-height: 1; }
</style>
