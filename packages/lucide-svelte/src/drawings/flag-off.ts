import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;

// Hover play hands over to the reply and returns late, so click 0 paints the same pose as click 1.
function cue({ near, over, hold, click }: Pose) {
  const go = 1 - hold;
  const live = over * (carryHover(hold, click) + go * ramp(click, .4, 1));
  const look = go * (1 - .5 * over);
  return { go, live, look, lean: near * look };
}

// A beat that may run past the loop seam and finish at the start of the next lap.
const cyc = (beat: number, P: number, a: number, b: number, c: number) => pulse(beat, a, b, c) + pulse(beat + P, a, b, c);

// A release impulse, weighted by how much pressure has already let go.
const tap = (go: number, click: number, a: number, b: number, c: number) => go * pulse(click, a, b, c);

// The pennant was lowered when the wire went quiet. It still rehearses a flutter that the slash will not let through.
export const FlagOff: Drawing = root => {
  const mast = part(root, "g");
  path(mast, "M4 22V4");
  const cloth = part(mast, "g");
  const top = path(cloth, "");
  const hem = path(cloth, "");
  const slash = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    // A ripple runs out from the pole twice per lap. Late in the lap a gust throws the cloth at the slash.
    const gust = live * cyc(beat, P, 1.05, 1.42, 1.85);
    const recoil = live * cyc(beat, P, 1.45, 1.68, 2.2);
    const unfurl = tap(go, click, .04, .24, .55) - .4 * tap(go, click, .45, .66, .92);
    const shake = tap(go, click, .02, .12, .85) * wave(click, .28);
    const r = (phase: number) => live * wave(t, P / 2, -phase) + .9 * shake;
    const r1 = 1.25 * r(0) + .5 * lean + 1.2 * gust - .7 * recoil, r2 = 1.05 * r(.16) - .4 * lean, r3 = .7 * r(.32) + .9 * gust;
    set(top, { d: `M7.656 2H8C11 ${f(2 - r1)} 13 ${f(4 + .6 * r1)} 15.333 ${f(4 + r2)}Q17.333 ${f(4 + r2)} 18.4 ${f(3.2 + .6 * r2)}A1 1 0 0 1 20 4Q${f(20 + 1.1 * r3)} 9.2 20 14.347` });
    set(hem, { d: `M16 ${f(16 + .35 * r3)}C13 ${f(16 + r2)} 11 ${f(14 - .8 * r2)} 8 ${f(14 + .5 * r1)}A6 6 0 0 0 4 15.528` });
    // The cloth billows toward the visitor, furls against the pole under pressure and springs open on release.
    pose(cloth, { cx: 4, cy: 9, sx: 1 + .08 * lean + .08 * live * wave(t, P / 2, -.3) + .07 * gust - .05 * recoil - .44 * hold + .14 * unfurl,
      sy: 1 + .05 * lean - .1 * hold + .05 * unfurl, turn: 3 * x * look + 2.5 * y * look - 3 * recoil, y: .3 * gust + .35 * live * wave(t, P / 2, -.05) });
    pose(mast, { cx: 4, cy: 22, turn: live * (3.4 * wave(t, P, .12) + 1.5 * wave(t, P / 2, .4)) + 2 * gust + 2.2 * x * look - 1.5 * hold + 3 * unfurl, x: .25 * y * look });
    // The slash barely gives to the gust and twangs on the reply.
    const k = .35 * gust + 1.5 * shake;
    set(slash, { d: `M2 2Q${f(12 + k)} ${f(12 - k)} 22 22` });
  };
};

// Three tickets of different lengths move one peg along in turn, and the tab counts each step.
export const FolderKanban: Drawing = root => {
  const satchel = part(root, "g");
  const folder = path(satchel, "");
  const bars = [8, 12, 16].map(() => path(satchel, ""));
  const steps = [[4, 2, 6], [2, 6, 4], [6, 4, 2]];
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.4, beat = t % P;
    let nod = 0;
    for (let k = 0; k < 3; k++) nod += cyc(beat, P, .8 * k, .8 * k + .14, .8 * k + .42) - .45 * cyc(beat, P, .8 * k + .36, .8 * k + .5, .8 * k + .72);
    nod = live * nod - .9 * lean + .5 * hold - 1.1 * tap(go, click, .1, .26, .52) + .4 * tap(go, click, .46, .62, .86);
    set(folder, { d: `M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9L9.59 ${f(3.9 + .7 * nod)}A2 2 0 0 0 7.93 ${f(3 + nod)}H4a2 2 0 0 0-2 2V18c0 1.1.9 2 2 2` });
    pose(folder, { cx: 12, cy: 20, sy: 1 - .05 * hold, x: .25 * x * look });
    // The satchel jostles on its strap with every step the tickets take.
    pose(satchel, { cx: 12, cy: 20, turn: live * (2.6 * wave(t, P / 3, .05) + .9 * wave(t, P, .3)) + 1.2 * x * look - 3.5 * lean, y: .35 * live * wave(t, P / 3, .3) });
    bars.forEach((bar, i) => {
      const base = steps[0][i];
      // Each bar passes its height to the next column, lands a little long, then settles.
      let peg = base, bounce = 0;
      for (let k = 0; k < 3; k++) {
        const s = .8 * k + .08 * i + .05, change = steps[(k + 1) % 3][i] - steps[k][i];
        peg += change * ramp(beat, s, s + .38);
        bounce += change * (cyc(beat, P, s + .25, s + .4, s + .7) - .4 * cyc(beat, P, s + .55, s + .68, s + .85));
      }
      const hope = i === 1 ? 2 : .5;
      const spring = tap(go, click, .02 + .07 * i, .16 + .07 * i, .5 + .07 * i);
      const length = (base + live * (peg - base + .17 * bounce) + hope * lean + .3 * y * look) * (1 - .45 * hold) + 1.3 * spring
        - .4 * tap(go, click, .45 + .06 * i, .62 + .06 * i, .9);
      const top = 10 + 1.4 * hold - 1.1 * spring + .2 * live * bounce;
      const bx = [8, 12, 16][i] + .45 * x * look;
      set(bar, { d: `M${f(bx)} ${f(top)}L${f(bx + .5 * x * look)} ${f(top + length)}` });
    });
  };
};

// The relabelling clerk rehearses each letter above the cover, then commits with a dot.
export const FolderPen: Drawing = root => {
  const folder = path(root, "M2 11.5V5a2 2 0 0 1 2-2h3.9c.7 0 1.3.3 1.7.9l.8 1.2c.4.6 1 .9 1.7.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9.5");
  const pen = path(root, "M11.378 13.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    // Cursive scribble along the lower edge, drifting right, then a lift and a firm dot.
    const env = live * ramp(beat, .02, .18) * (1 - ramp(beat, 1.18, 1.36));
    const sx = env * (.75 * Math.sin(2 * Math.PI * beat / .27) + .9 * ramp(beat, .1, 1.25));
    const sy = env * .38 * Math.sin(4 * Math.PI * beat / .27);
    const lift = live * (cyc(beat, P, 1.2, 1.5, 1.72) + .65 * cyc(beat, P, 1.9, 2.06, 2.3));
    const dot = live * cyc(beat, P, 1.66, 1.76, 1.92);
    const thunk = live * cyc(beat, P, 1.74, 1.84, 2.1);
    const drift = live * .9 * ramp(beat, .1, 1.25) * (1 - ramp(beat, 1.82, 2.2));
    const flick = tap(go, click, 0, .13, .45) - .3 * tap(go, click, .38, .56, .82);
    const settle = tap(go, click, .12, .3, .9) * wave(click, .3);
    // Folder shuffles a beat behind the nib and straightens on release.
    const shuffle = live * .3 * Math.sin(2 * Math.PI * (beat - .07) / .27) * ramp(beat, .1, .3) * (1 - ramp(beat, 1.1, 1.4));
    pose(folder, { cx: 12, cy: 20, x: -shuffle - .35 * drift + .2 * x * look + .2 * dot, turn: -2.4 * shuffle + 1.5 * settle - .6 * x * look - 2 * lean,
      sy: 1 - .04 * hold - .05 * thunk, y: .2 * hold });
    const up = 1.25 * lean + .8 * lift + 1.1 * flick - .5 * dot;
    pose(pen, { cx: 3, cy: 21, turn: 3.5 * sy - 4 * lift - 10 * flick + 7 * hold - 4 * x * look,
      x: sx - .55 * drift + up + .4 * x * look - .45 * hold, y: sy - up + .4 * y * look + .45 * hold });
  };
};

// The keeper of spare kindness swells with each heartbeat while the plus twirls in to be tucked inside.
export const HeartPlus: Drawing = root => {
  const heart = path(root, "m14.479 19.374-.971.939a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5a5.2 5.2 0 0 1-.219 1.49");
  const plus = part(root, "g");
  path(plus, "M15 15h6");
  path(plus, "M18 12v6");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2, beat = t % P;
    const thump = (s: number) => cyc(beat, P, s, s + .1, s + .27) + .55 * cyc(beat, P, s + .27, s + .35, s + .55);
    const swell = live * (thump(0) + thump(1));
    // Each spin is a coin flip about the upright, so the plus never tilts into a cross and a fading
    // hover only shallows the flip. A mirrored plus is the same plus. The flip stays shallow enough that
    // the crossbar keeps over half its width at 16px, and the upright stretches as it turns to sell the toss.
    const flips = ramp(beat, .18, .5) + ramp(beat, 1.18, 1.5);
    const side = live * (1 - Math.abs(Math.cos(Math.PI * flips)));
    const edge = 1 - .36 * side;
    const wobble = live * (cyc(beat, P, .42, .55, .8) + cyc(beat, P, 1.42, 1.55, 1.8) - .6 * cyc(beat, P, .66, .8, 1.02) - .6 * cyc(beat, P, 1.66, 1.8, 2.02));
    const bob = live * wave(t, P / 2, .15);
    const drift = live * (.5 - .5 * Math.cos(2 * Math.PI * beat / P));
    const bloom = tap(go, click, 0, .16, .45) - .35 * tap(go, click, .4, .6, .85);
    const pop = tap(go, click, .04, .2, .55) - .3 * tap(go, click, .48, .66, .9);
    pose(heart, { cx: 12, cy: 13, sx: 1 + .03 * lean + .07 * swell - .1 * hold + .11 * bloom, x: .3 * x * look, y: .3 * y * look - .3 * bob,
      turn: 2.5 * live * wave(t, P, .2) - 3 * wobble });
    const inward = .8 * lean + .95 * drift + 1.1 * hold;
    const size = 1 + .06 * lean - .13 * hold + .16 * pop + .05 * swell;
    pose(plus, { cx: 18, cy: 15, turn: 7 * wobble + 9 * pop + 6 * x * look,
      x: -.7 * inward + .55 * x * look + .85 * pop, y: -.6 * inward + .55 * y * look + .75 * pop - .35 * swell + .5 * bob,
      sx: size * edge, sy: size * (1 + .1 * side) });
  };
};

// The postcard lowers each copy to the basement knot by knot. The sun sets as the rope pays out.
export const ImageDown: Drawing = root => {
  const frame = part(root, "g");
  const picture = path(frame, "");
  const sun = part(frame, "circle", { cx: 9, cy: 9, r: 2 });
  const shaft = path(root, "");
  const wing = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    // Three knots down, a pause at the bottom, then the rope hauls back up with a little overrun.
    const knots = ramp(beat, .05, .2) + ramp(beat, .33, .48) + ramp(beat, .61, .76);
    const haul = ramp(beat, 1.05, 1.45);
    const catchUp = cyc(beat, P, 1.35, 1.5, 1.8);
    const jolt = cyc(beat, P, .12, .2, .34) + cyc(beat, P, .4, .48, .62) + cyc(beat, P, .68, .76, .92);
    // Back at the top it tests the rope with two short tugs while the sun climbs past its perch.
    const test = cyc(beat, P, 1.72, 1.82, 1.97) + .8 * cyc(beat, P, 1.97, 2.07, 2.24);
    const dawn = live * cyc(beat, P, 1.55, 1.88, 2.25);
    const lower = live * (.3 * knots * (1 - haul) - .45 * catchUp + .75 * test);
    const dusk = live * (ramp(beat, .1, .95) * (1 - ramp(beat, 1.15, 1.75)));
    const shrug = live * (cyc(beat, P, .78, .92, 1.12) - .45 * cyc(beat, P, 1.05, 1.17, 1.32) + .9 * cyc(beat, P, 1.78, 1.95, 2.2));
    const bounce = tap(go, click, 0, .14, .42) - .35 * tap(go, click, .36, .54, .8);
    const rise = tap(go, click, .08, .3, .8);
    const d = lower + .7 * lean + .15 * y * look + .55 * hold - 1.5 * bounce;
    const ax = .35 * x * look + .45 * live * wave(t, P / 2, .05);
    const head = 16.5 + 1.7 * hold - .5 * bounce - .5 * live * knots * (1 - haul) + .35 * live * jolt + 1.1 * live * test;
    set(shaft, { d: `M${f(14 + ax)} ${f(19 + d)}L${f(17 + ax)} ${f(22 + d)}V${f(head)}` });
    set(wing, { d: `M${f(17 + ax)} ${f(22 + d)}l3-3` });
    const s = .9 * shrug + .8 * lean - .5 * hold + .6 * rise;
    set(picture, { d: `M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10L17.9 ${f(11.9 - s)}a2 2 0 0 0-2.814.014L6 21` });
    pose(sun, { cx: 9, cy: 9, x: .45 * x * look + .5 * dusk, y: .45 * y * look + 1.7 * dusk - 1.15 * rise - 1.1 * dawn, sy: 1 - .18 * dusk + .1 * rise, sx: 1 + .05 * dusk });
    // The frame swings on its nail as the rope pays out and jolts at each knot.
    const tension = live * (1 - ramp(t, .07, .26));
    pose(frame, { cx: 12, cy: 21, sy: 1 - .1 * hold + .04 * bounce - .03 * live * jolt, sx: 1 + .03 * hold,
      turn: live * (2.4 * wave(t, P, .2) + 1.2 * wave(t, P / 2, .55)) + 1.5 * live * jolt - 2 * lean - 4.2 * tension });
  };
};

// The upper pigeonhole fills first and brags. The lower one answers faster every night.
export const LayoutList: Drawing = root => {
  const boxes = [3, 14].map(y => part(root, "rect", { width: 7, height: 7, x: 3, y, rx: 1 }));
  const rows = [4, 9, 15, 20].map(() => path(root, ""));
  // Typed lines grow in letter-sized steps.
  const typed = (beat: number, s: number) => {
    const u = 5 * ramp(beat, s + .1, s + .52), k = Math.floor(u);
    return ramp(beat, s, s + .09) - (k + ramp(u - k, 0, .7)) / 5;
  };
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.4, beat = t % P;
    // Top then bottom, then the bottom answers first and hands the pulse back up.
    const starts = [[.02, 1.72], [.14, 1.84], [.6, 1.2], [.72, 1.32]];
    const pulses = [[0, 1.68], [.56, 1.16]];
    boxes.forEach((box, i) => {
      const beatOf = (s: number) => cyc(beat, P, s, s + .1, s + .32);
      const throb = live * (beatOf(pulses[i][0]) + beatOf(pulses[i][1]));
      const nudge = i === 0 ? lean : .25 * lean;
      // Whoever has just finished its lines gives a little swagger.
      const brag = live * pulse(beat, [1.86, 1.3][i], [1.98, 1.42][i], [2.36, 1.8][i]) * wave(beat, .24);
      pose(box, { cx: 6.5, cy: i ? 17.5 : 6.5, turn: 9 * brag, sx: 1 + .2 * throb + .1 * nudge - .05 * hold + .08 * tap(go, click, .05 + .1 * i, .18 + .1 * i, .45 + .1 * i),
        x: .8 * nudge + .2 * x * look + .45 * throb, y: .3 * y * look - .4 * throb });
    });
    rows.forEach((row, i) => {
      const [a, b] = starts[i];
      const gap = live * (typed(beat, a) + typed(beat + P, a) + typed(beat, b) + typed(beat + P, b));
      const shoot = tap(go, click, .03 + .06 * i, .17 + .06 * i, .5 + .06 * i) - .3 * tap(go, click, .42 + .05 * i, .6 + .05 * i, .85 + .05 * i);
      const nudge = i < 2 ? 1.1 * lean : .25 * lean;
      const left = 14 + nudge + .2 * x * look - 1 * hold;
      const right = 21 + nudge + .2 * x * look - 5.2 * gap - 4.6 * hold + 1.1 * shoot;
      const yy = [4, 9, 15, 20][i] + .3 * y * look - .55 * gap;
      set(row, { d: `M${f(left)} ${f(yy)}H${f(right)}` });
    });
  };
};

// The proud finisher retraces his tick to be sure it stayed, and the roster nods along.
export const ListCheck: Drawing = root => {
  const lines = [5, 12].map(() => path(root, ""));
  const last = path(root, "");
  const mark = part(root, "g");
  const tick = path(mark, "");
  const run = 2 * Math.SQRT2, total = 6 * Math.SQRT2;
  // Draw the tick from its left end, extrapolating the long arm for an overshoot.
  const draw = (s: number) => {
    const d = s * total;
    if (d <= run) return `M15 18l${f(d / Math.SQRT2)} ${f(d / Math.SQRT2)}`;
    const e = (d - run) / Math.SQRT2;
    return `M15 18l2 2l${f(e)} ${f(-e)}`;
  };
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    // The pen pulls back only to mid arm, so the tick keeps a clear rising stroke while it is retraced.
    const redraw = live * (.4 * ramp(beat, .14, .5) - .4 * ramp(beat, 0, .14) + .08 * cyc(beat, P, .42, .55, .78));
    // They nod down the list, then glance back up it once the short line has reached across.
    const nods = [[.44, 1.86, 2.18], [.62, 1.7, 2.04]].map(([s, b, c]) => live * (cyc(beat, P, s, s + .15, s + .42) - .4 * cyc(beat, P, s + .35, s + .48, s + .7) - .75 * cyc(beat, P, b, b + .13, b + .38) + .7 * cyc(beat, P, c, c + .12, c + .34)));
    const stretch = live * (cyc(beat, P, .95, 1.25, 1.75) + .7 * cyc(beat, P, 1.8, 1.98, 2.25));
    // When the short line reaches it, the tick gives two proud wiggles.
    const proud = live * pulse(beat, 1.15, 1.35, 2.15) * wave(beat, .4, -.1);
    const snap = tap(go, click, .02, .14, .4) - .3 * tap(go, click, .34, .5, .75);
    set(tick, { d: draw(1 + redraw) });
    pose(mark, { cx: 17, cy: 20, turn: live * (13 * cyc(beat, P, 1.98, 2.16, 2.36) - 10 * cyc(beat, P, .9, 1.06, 1.28)) - 12 * lean + 3 * x * look + 12 * proud - 4 * snap, y: -.9 * lean + .3 * y * look - .7 * snap - .25 * stretch - .8 * live * (cyc(beat, P, .04, .3, .58) - .4 * cyc(beat, P, .5, .62, .8)),
      sx: 1 + .1 * lean + .14 * hold - .06 * snap, sy: 1 + .06 * lean - .3 * hold + .28 * snap });
    lines.forEach((line, i) => {
      const ripple = tap(go, click, .1 + .08 * i, .22 + .08 * i, .45 + .08 * i) - .45 * tap(go, click, .32 + .08 * i, .46 + .08 * i, .7 + .08 * i);
      const ly = [5, 12][i];
      set(line, { d: `M16 ${f(ly + 1.1 * nods[i] - .9 * ripple + .25 * y * look + .2 * hold)}L3 ${f(ly + .15 * y * look)}` });
    });
    const ripple3 = tap(go, click, .26, .38, .6) - .45 * tap(go, click, .48, .62, .86);
    set(last, { d: `M${f(11 + 1.35 * stretch + .3 * lean - .5 * hold)} ${f(19 - .9 * ripple3 + .2 * y * look)}H3` });
  };
};

// The drawer pulls open slowly with a flourish, one shelf at a time.
export const ListCollapse: Drawing = root => {
  const shelves = [5, 12, 19].map(() => path(root, ""));
  const pulls = [7, 17].map(c => path(root, `M3 ${c + 3}l3-3-3-3`));
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.4, beat = t % P;
    // Each pull tips in anticipation, swings open past its stop, holds while its shelves slide, then closes.
    const swing = (s: number) => ramp(beat, s, s + .26) * (1 - ramp(beat, s + .58, s + .88));
    const flourish = (s: number) => cyc(beat, P, s + .18, s + .28, s + .48);
    const tip = (s: number) => { const a = (s - .35 + P) % P; return cyc(beat, P, a, a + .25, a + .4) - .4 * cyc(beat, P, a + .3, a + .4, a + .55); };
    const opens = [.05, 1.25].map(s => 80 * p.over * swing(s) * (1 - .22 * hold)
      + live * (14 * flourish(s) + 22 * tip(s) - 16 * cyc(beat, P, s + .82, s + .92, s + 1.12)));
    const slides = [.2, 1.4].map(s => live * (ramp(beat, s, s + .25) * (1 - ramp(beat, s + .4, s + .7)) - .5 * cyc(beat, P, s + .62, s + .76, s + .98)));
    const flick = tap(go, click, 0, .14, .4) - .35 * tap(go, click, .32, .5, .76);
    pulls.forEach((pull, i) => {
      pose(pull, { cx: 4.5, cy: [7, 17][i], turn: opens[i] + (i ? 7 : 22) * lean + 18 * flick, x: .35 * x * look, y: .3 * y * look,
        sy: 1 - .5 * hold, sx: 1 + .12 * hold });
    });
    shelves.forEach((shelf, i) => {
      const out = 1.1 * (i < 2 ? slides[0] : 0) + 1.1 * (i > 0 ? slides[1] : 0) * (i === 1 ? .8 : 1);
      const extend = tap(go, click, .06 + .06 * i, .2 + .06 * i, .5 + .06 * i) - .3 * tap(go, click, .45 + .05 * i, .62 + .05 * i, .88);
      const dx = out + .3 * x * look + .25 * lean + .45 * Math.abs(flick);
      const yy = [5, 12, 19][i] + .25 * y * look;
      set(shelf, { d: `M${f(10 + dx + .5 * hold)} ${f(yy)}H${f(21 + dx - 3 * hold + 1.1 * extend)}` });
    });
  };
};

// The tidy porter pulls the middle crate and the others close ranks before anyone notices.
export const ListMinus: Drawing = root => {
  const outer = [5, 19].map(() => path(root, ""));
  const middle = path(root, "");
  const minus = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    const wind = cyc(beat, P, 1.9, 2.06, 2.2);
    // A bow to the supervisor in the middle of the job, then a second smaller tug.
    const tug = live * (cyc(beat, P, .02, .16, .62) - .55 * cyc(beat, P, .56, .72, .92) + .6 * cyc(beat, P, .86, 1, 1.4) - .35 * wind);
    // The crate follows a beat late, shrinking, and returns with a small overrun.
    const shrink = live * ((.7 * ramp(beat, .12, .38) + .3 * ramp(beat, .9, 1.06)) * (1 - ramp(beat, 1.1, 1.45)) - .18 * cyc(beat, P, 1.3, 1.5, 1.75) + .3 * cyc(beat, P, 1.15, 1.28, 1.45));
    // Once the gap is shut, the neighbours shuffle their feet one after the other.
    const sweep = [.78, .92].map(s => live * cyc(beat, P, s, s + .12, s + .3));
    const close = [.28, .58].map(s => live * (ramp(beat, s, s + .3) * (1 - ramp(beat, 1.15, 1.55)) - .45 * cyc(beat, P, 1.45, 1.66, 1.9) + .5 * cyc(beat, P, 1.86, 2.04, 2.3)));
    const spring = tap(go, click, 0, .13, .45) - .3 * tap(go, click, .38, .55, .8);
    const breathe = tap(go, click, .08, .25, .6) - .3 * tap(go, click, .5, .68, .92);
    const dx = .15 * x * look, dy = .5 * y * look;
    const m = .85 * tug + 1.5 * lean - 1.3 * hold + 1.4 * spring;
    set(minus, { d: `M${f(21 + m + dx + .2 * x * look)} ${f(12 + dy - .4 * tug - .5 * lean)}h-6` });
    set(middle, { d: `M${f(11 - 2.6 * shrink + .75 * lean - .8 * hold + .3 * spring + dx)} ${f(12 + dy)}H${f(3 + dx)}` });
    outer.forEach((line, i) => {
      const s = i ? -1 : 1;
      const yy = [5, 19][i] + s * (1.1 * close[i] - .55 * sweep[i] + .35 * hold - .7 * breathe + .75 * lean) + dy;
      set(line, { d: `M${f(16 + dx + .3 * x * look + .6 * lean)} ${f(yy)}H${f(3 + dx)}` });
    });
  };
};

// The cue sheet taps its wedge at the next title. The queue shuffles forward on every beat.
export const ListVideo: Drawing = root => {
  const top = path(root, "");
  const rows = [12, 19].map(() => path(root, ""));
  const wedge = path(root, "M15 12.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997a1 1 0 0 1-1.517-.86z");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2, beat = t % P;
    const throb = live * (cyc(beat, P, 0, .11, .34) + .75 * cyc(beat, P, 1, 1.11, 1.34));
    // On each throb the queue steps forward, then shuffles back while the top line scrolls.
    const step = (s: number) => cyc(beat, P, s, s + .14, s + .8);
    const advance = [0, 1].map(i => live * (step(.12 + .08 * i) + .8 * step(1.12 + .08 * i)));
    const scroll = live * wave(t, P, .3);
    const roll = live * wave(t, P, .05);
    // Between throbs the wedge taps its point impatiently.
    const recoil = live * (cyc(beat, P, .2, .36, .62) + .75 * cyc(beat, P, 1.2, 1.36, 1.62));
    const fidget = live * (cyc(beat, P, 1.5, 1.6, 1.74) + cyc(beat, P, 1.74, 1.84, 2));
    const pop = tap(go, click, 0, .13, .4) - .3 * tap(go, click, .35, .55, .8);
    const jump = (i: number) => tap(go, click, .05 + .07 * (2 - i), .18 + .07 * (2 - i), .45 + .07 * (2 - i));
    const dx = .3 * x * look, dy = .3 * y * look;
    set(top, { d: `M${f(21 - .9 * scroll + dx)} ${f(5 - 1.6 * jump(0) + .75 * roll + dy)}H${f(3 - .9 * scroll + dx)}` });
    rows.forEach((row, i) => {
      const a = 1.3 * advance[i] + .7 * lean;
      set(row, { d: `M${f(10 + a + dx - .4 * hold)} ${f([12, 19][i] - 1.6 * jump(i + 1) - .45 * advance[i] + .35 * fidget + dy)}H${f(3 + .5 * a + dx)}` });
    });
    pose(wedge, { cx: 15, cy: 15.5, turn: 11 * lean + 2 * x * look + 9 * fidget - 7 * recoil, x: .7 * lean + .2 * x * look + .3 * throb - .5 * recoil, y: .4 * y * look,
      sx: 1 + .12 * throb + 1.2 * .18 * pop + .12 * hold, sy: 1 + .14 * throb + .2 * pop - .42 * hold });
  };
};
