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

// The rosette's eight scallops, clockwise from the upper left. A positive puff bulges a petal out, a negative one flattens it.
const EDGES = ["4.78 -4.77", "6.74 0", "4.78 4.78", "0 6.74", "-4.77 4.78", "-6.75 0", "-4.78 -4.77", "0 -6.76"];
function rosette(node: SVGElement, puff: (i: number) => number) {
  let d = "M3.85 8.62";
  for (let i = 0; i < 8; i++) {
    const rise = puff(i);
    const r = f(Math.max(3.4, 4 - (rise > 0 ? .56 : 1.8) * rise));
    d += `a${r} ${r} 0 0 1 ${EDGES[i]}`;
  }
  set(node, { d });
}

// The lower bell. The skirt shifts by s so the rim can sway behind the crown.
const skirt = (s: number) =>
  `C6 12.499 ${f(4.589 + .6 * s)} 13.956 ${f(3.262 + s)} 15.326A1 1 0 0 0 ${f(4 + s)} 17H${f(20 + s)}a1 1 0 0 0 .74-1.673`;

// The registrar's pen signs along the shoulder while the head follows it, then flicks a flourish.
export const UserRoundPen: Drawing = root => {
  const shoulder = path(root, "M2 21a8 8 0 0 1 10.821-7.487");
  const head = part(root, "circle", { cx: 10, cy: 8, r: 5 });
  const pen = path(root, "M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.3, beat = t % P;
    const sketch = live * cyc(beat, P, 0, .85, 1.5);
    const scribble = live * (.35 + pulse(beat, .1, .5, 1.3)) * wave(t, P / 8);
    const flourish = live * (cyc(beat, P, 1.2, 1.5, 1.95) - .35 * cyc(beat, P, 1.85, 2.05, 2.45));
    const watch = live * wave(t, P, -.12);
    const flip = go * (pulse(click, 0, .17, .46) - .3 * pulse(click, .4, .6, .88));
    const proud = go * (pulse(click, .07, .3, .7) - .25 * pulse(click, .62, .8, 1));
    // The nib dips toward the shoulder on approach, slides up the arc while signing and flicks away on the flourish.
    pose(pen, { cx: 20, cy: 14.6, x: .75 * x * look - 1.05 * sketch + .5 * flourish - .3 * hold,
      y: .7 * y * look - .55 * sketch + .35 * scribble - .2 * flourish + .65 * hold,
      turn: 9 * lean + 5 * scribble - 17 * flourish + 4 * hold - 18 * flip });
    pose(head, { cx: 10, cy: 13, x: .65 * x * look + .7 * watch + .2 * sketch,
      y: .55 * y * look - .35 * lean + .45 * hold - .3 * live * wave(t, P / 2, .1) - 1.25 * proud,
      turn: 4 * x * look + 9 * watch, sy: 1 - .06 * hold + .05 * proud });
    pose(shoulder, { cx: 2, cy: 21, turn: -2.5 * watch + 1.5 * hold - 2 * proud, sx: 1, sy: 1 - .04 * hold + .03 * live * wave(t, P / 2, .35) });
  };
};

// The penny rolls on its edge like a coin on the canteen counter. The stem tips after it.
export const BadgeCent: Drawing = root => {
  const face = part(root, "g");
  const seal = path(face, "");
  const coin = path(face, "M15.4 10a4 4 0 1 0 0 4");
  const stem = path(face, "M12 7v10");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2;
    const roll = live * wave(t, P);
    const edge = live * (.5 - .5 * wave(t, P / 2, .25));
    const spin = ramp(click, 0, .5);
    const turnUp = go * (1 - Math.abs(Math.cos(Math.PI * spin)));
    const rise = go * (pulse(click, 0, .2, .5) - .3 * pulse(click, .45, .65, .9));
    const ring = go * pulse(click, .12, .22, 1) * wave(click, .16);
    // The whole token wobbles like a coin settling on the counter, bobbing twice per roll so it never stops dead.
    pose(face, { turn: 6 * roll, sx: 1 - .1 * edge, sy: 1, y: .55 * live * wave(t, P / 2) });
    rosette(seal, i => .85 * live * wave(t, P, i / 8) - .25 * hold + .3 * rise * wave(click, .5, i / 8));
    pose(seal, { x: .4 * x * look, y: .4 * y * look, turn: 3 * roll + 4 * x * look, sx: 1 - .05 * hold, sy: 1 - .05 * hold });
    // Squash and foreshorten around the coin's own centre so the C never mirrors.
    pose(coin, { cx: 11.94, cy: 12, x: .9 * x * look + 1.15 * roll - .4 * lean, y: .8 * y * look - .2 * edge - 1.1 * rise,
      turn: -10 * lean + 7 * roll, sx: 1 - .26 * edge + .1 * hold - .34 * turnUp, sy: 1 - .16 * hold + .04 * edge });
    const tip = live * wave(t, P, -.13);
    pose(stem, { cx: 12, cy: 17, x: .65 * x * look + .5 * tip, y: .55 * y * look - .9 * rise + .5 * hold,
      turn: 10 * tip + 5 * x * look + 6 * ring, sx: 1, sy: 1 - .18 * hold + .05 * edge });
  };
};

// The porter rises on his heels. The dot hops, the stem stretches up after it and the scallops pass a ripple clockwise.
export const BadgeInfo: Drawing = root => {
  const face = part(root, "g");
  const seal = path(face, "");
  const stem = path(face, "");
  const dot = path(face, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.9, beat = t % P;
    const hop = live * (cyc(beat, P, 0, .3, .62) + .5 * cyc(beat, P, 1.02, 1.22, 1.5));
    const stretch = live * (cyc(beat, P, .1, .42, .82) + .35 * cyc(beat, P, 1.1, 1.3, 1.6));
    const land = live * (cyc(beat, P, .52, .64, .86) + .6 * cyc(beat, P, 1.42, 1.56, 1.88));
    const settle = live * wave(t, P / 2, .3);
    const spring = go * (pulse(click, 0, .15, .4) - .4 * pulse(click, .34, .52, .76));
    const float = go * pulse(click, .03, .3, 1);
    // The porter rises on his heels with the hop and sways while he thinks.
    pose(face, { cx: 12, cy: 21, y: -.75 * hop + .45 * land, turn: 4.5 * live * wave(t, P, .08), sx: 1 - .04 * land, sy: 1 + .04 * stretch - .04 * land });
    rosette(seal, i => .9 * live * wave(t, P, -i / 8) - .35 * hold + .5 * spring);
    pose(seal, { x: .35 * x * look, y: .35 * y * look, sx: 1 - .05 * hold, sy: 1 - .05 * hold });
    const sx = 12 + .5 * x * look;
    const top = 12 + .4 * y * look - 1.3 * stretch + .25 * land + .65 * hold - 1.5 * spring;
    const foot = 16 + .3 * y * look + .15 * settle - .35 * hold + .2 * spring;
    set(stem, { d: `M${f(sx)} ${f(foot)}V${f(top)}` });
    // The dot keeps a clear gap above the stem so the i never closes up.
    const dy = Math.min(top - 3.3, 8 + .75 * y * look - .95 * lean - 2.1 * hop + .3 * land + .2 * settle + 1.05 * hold - 2.5 * float);
    const dx = 12 + .85 * x * look + .25 * settle;
    const w = .32 * land;
    set(dot, { d: `M${f(dx - w)} ${f(dy)}h${f(2 * w + .01)}` });
  };
};

// The clerk shrinks his dash to a stub and smooths the scallops flat one by one, then lets the dash slide back out.
export const BadgeMinus: Drawing = root => {
  const face = part(root, "g");
  const seal = path(face, "");
  const dash = path(face, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.4, beat = t % P;
    const shrink = live * cyc(beat, P, 0, .55, 1.45);
    const out = live * (cyc(beat, P, 1.3, 1.7, 2.15) - .3 * cyc(beat, P, 2.05, 2.3, 2.6));
    const smooth = live * wave(t, P / 2, .2);
    const back = go * (pulse(click, 0, .16, .42) - .35 * pulse(click, .38, .58, .84));
    const exhale = go * (pulse(click, .04, .26, .6) - .35 * pulse(click, .52, .72, .96));
    // The thumb rubs in small ovals, so the badge twists and slides a little out of step.
    pose(face, { turn: 6 * smooth, x: .55 * live * wave(t, P / 2, .45), y: .25 * live * wave(t, P / 2, .2) });
    rosette(seal, i => -1.05 * live * cyc(beat, P, .3 + .12 * i, .5 + .12 * i, .95 + .12 * i) - .45 * hold
      + 1.1 * exhale * (1 - .05 * i));
    pose(seal, { x: .35 * x * look, y: .35 * y * look, turn: 2.5 * smooth, sx: 1 - .07 * hold, sy: 1 - .07 * hold });
    const cx = 12 + .85 * x * look;
    const cy = 12 + .9 * y * look + .35 * hold + .2 * smooth;
    const left = cx - 4 + .7 * lean + .4 * shrink - .5 * hold - .8 * back;
    const right = cx + 4 - .7 * lean - 2 * shrink + 1.25 * out + .5 * hold + .8 * back;
    set(dash, { d: `M${f(left)} ${f(cy)}H${f(right)}` });
  };
};

// The vertical stretches first and the horizontal follows. A puff travels round the petals.
export const BadgePlus: Drawing = root => {
  const seal = path(root, "");
  const plus = part(root, "g");
  const upright = path(plus, "");
  const across = path(plus, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.6, beat = t % P;
    const tall = live * (cyc(beat, P, 0, .28, .62) - .3 * cyc(beat, P, 1.3, 1.45, 1.6));
    const wide = live * cyc(beat, P, .14, .44, .82);
    const settle = live * cyc(beat, P, .7, 1.05, 1.75) * wave(t, P / 4, .1);
    const burst = go * (pulse(click, 0, .14, .4) - .35 * pulse(click, .34, .54, .8));
    rosette(seal, i => 1.15 * live * cyc(beat, P, .3 + .17 * i, .5 + .17 * i, .85 + .17 * i) - .3 * hold
      + 1.2 * go * pulse(click, .02 + .025 * i, .2 + .025 * i, .6 + .03 * i));
    pose(seal, { x: .35 * x * look, y: .35 * y * look, turn: 4 * live * wave(t, P, .3), sx: 1 - .05 * hold, sy: 1 - .05 * hold });
    const v = 4 + 1.25 * tall - .3 * wide - 1.35 * hold + 1.35 * burst;
    const h = 4 + 1.2 * wide - .25 * tall - 1.35 * hold + 1.35 * burst;
    set(upright, { d: `M12 ${f(12 - v)}V${f(12 + v)}` });
    set(across, { d: `M${f(12 - h)} 12H${f(12 + h)}` });
    // A tilt of a few degrees only, so the plus never drifts toward a cross.
    pose(plus, { x: .85 * x * look + .45 * settle, y: .85 * y * look - .5 * tall + .6 * settle,
      turn: -11 * lean + 4 * x * look + 4 * settle });
  };
};

// The void stamp slashes, answers across, bristles its scallops and shakes its head.
export const BadgeX: Drawing = root => {
  const face = part(root, "g");
  const seal = path(face, "");
  const cross = part(face, "g");
  const first = path(cross, "");
  const second = path(cross, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.5, beat = t % P;
    const slash = live * cyc(beat, P, 0, .09, .34);
    const answer = live * cyc(beat, P, .18, .27, .52);
    const bristle = live * cyc(beat, P, .22, .38, .78);
    const no = live * cyc(beat, P, .42, .7, 1.62) * wave(t, .3, .05);
    const fling = go * (pulse(click, 0, .13, .38) - .3 * pulse(click, .32, .5, .74));
    const stiff = go * pulse(click, .03, .22, .7);
    pose(face, { turn: 5 * no - 3 * slash + 3 * answer, y: .4 * slash - .3 * answer });
    rosette(seal, i => 1.1 * bristle * (i % 2 ? 1 : -.7) - .3 * hold - .9 * stiff + .2 * live * wave(t, P / 2, i / 8));
    pose(seal, { x: .35 * x * look + .45 * no, y: .35 * y * look, turn: 3 * no, sx: 1 - .06 * hold + .05 * stiff, sy: 1 - .06 * hold + .05 * stiff });
    const k = 1 - .2 * lean - .3 * hold + .32 * fling;
    // Each stroke overshoots along its own diagonal, the head end leading.
    const a = 3 * (k + .3 * slash), b = 3 * (k + .3 * answer);
    set(first, { d: `M${f(12 + a + .5 * slash)} ${f(12 - a + .5 * slash)}L${f(12 - a)} ${f(12 + a)}` });
    set(second, { d: `M${f(12 - b)} ${f(12 - b)}L${f(12 + b + .5 * answer)} ${f(12 + b - .5 * answer)}` });
    pose(cross, { x: .85 * x * look + 1.1 * no, y: .85 * y * look, turn: 3 * x * look + 6 * no });
  };
};

// The note on the shoulder pulses, the bell leans to look, the clapper and the rim swing back the other way.
export const BellDot: Drawing = root => {
  const bell = part(root, "g");
  const body = path(bell, "");
  const clapper = path(root, "M10.268 21a2 2 0 0 0 3.464 0");
  const note = part(root, "circle", { cx: 18, cy: 5 });
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.8, beat = t % P;
    const beatDot = live * (cyc(beat, P, 0, .09, .28) + .7 * cyc(beat, P, .26, .35, .58));
    const glance = live * wave(t, P, -.22);
    const swing = live * wave(t, P, .1);
    const pop = go * (pulse(click, 0, .12, .36) - .3 * pulse(click, .32, .5, .74));
    const knock = go * (pulse(click, .08, .18, .36) - .5 * pulse(click, .3, .45, .62) + .2 * pulse(click, .56, .7, .86));
    set(note, { r: 3 + .3 * lean + .55 * beatDot - .85 * hold + .9 * pop });
    pose(note, { x: .7 * x * look + .3 * lean, y: .7 * y * look - .3 * lean - .3 * beatDot });
    const tilt = 3 * x * look + 3 * lean + 9 * glance + 2 * hold + 3 * knock;
    set(body, { d: `M11.68 2.009A6 6 0 0 0 6 8${skirt(-.9 * swing - .5 * x * look - .6 * knock)}c-.824-.85-1.678-1.731-2.21-3.348` });
    pose(bell, { cx: 12, cy: 2.5, x: .35 * x * look, y: .4 * y * look + .3 * hold, turn: tilt, sx: 1 - .04 * hold, sy: 1 - .04 * hold });
    pose(clapper, { cx: 12, cy: 3, x: .35 * x * look, y: .4 * y * look + .2 * hold - .3 * beatDot, turn: tilt - 11 * swing - 2 * x * look - 13 * knock });
  };
};

// The dash damps a soft swing to stillness, then lets go so the bell can breathe again.
export const BellMinus: Drawing = root => {
  const bell = part(root, "g");
  const body = path(bell, "");
  const clapper = path(root, "M10.268 21a2 2 0 0 0 3.464 0");
  const dash = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.5, beat = t % P;
    const damp = live * pulse(beat, .2, 1.15, 2.4);
    const swing = live * (1 - .62 * pulse(beat, .2, 1.15, 2.4)) * wave(t, P / 3);
    const drift = live * wave(t, P, .15);
    const settle = go * pulse(click, 0, .1, 1) * wave(click, .4);
    const hush = go * pulse(click, .08, .35, .85);
    const tilt = 2.5 * x * look + 7 * swing + 7 * hold + 5 * settle;
    set(body, { d: `M16.243 3.757A6 6 0 0 0 6 8${skirt(-.7 * swing - .4 * x * look)}A9.4 9.4 0 0 1 ${f(18.667 - .4 * swing)} 12` });
    pose(bell, { cx: 12, cy: 2.5, x: .35 * x * look, y: .4 * y * look + .2 * hold, turn: tilt });
    pose(clapper, { cx: 12, cy: 3, x: .35 * x * look + .5 * drift, y: .4 * y * look - .8 * hush,
      turn: tilt - 6 * swing - 9 * drift, sx: 1 - .2 * hush, sy: 1 });
    const left = 15 - 1.1 * lean - 1.05 * damp - 1.2 * hold + .7 * go * pulse(click, .02, .2, .55);
    const dy = 8 + .8 * y * look + .35 * live * wave(t, P / 2, .4);
    set(dash, { d: `M${f(left + .8 * x * look)} ${f(dy)}H${f(21 + .8 * x * look - .45 * lean - .6 * damp - .4 * hold)}` });
  };
};

// The dinner bell swings wide. Each peal makes the plus bob and the crossbar stretch.
export const BellPlus: Drawing = root => {
  const bell = part(root, "g");
  const body = path(bell, "");
  const clapper = path(root, "M10.268 21a2 2 0 0 0 3.464 0");
  const plus = part(root, "g");
  const upright = path(plus, "");
  const across = path(plus, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.7, beat = t % P;
    const swing = live * wave(t, P);
    const lag = live * wave(t, P, -.11);
    const bob = live * (cyc(beat, P, .3, .43, .66) + cyc(beat, P, 1.15, 1.28, 1.51));
    const stretch = live * (cyc(beat, P, .42, .6, .9) + cyc(beat, P, 1.27, 1.45, 1.75));
    const pop = go * (pulse(click, 0, .13, .38) - .3 * pulse(click, .33, .52, .76));
    const high = go * (pulse(click, .04, .2, .5) - .3 * pulse(click, .45, .62, .85));
    const peal = go * pulse(click, .05, .15, .95) * wave(click, .22);
    const tilt = 3 * x * look + 11 * swing + 2 * hold + 6 * peal;
    const s = -1.1 * (lag - swing) - .4 * x * look;
    set(body, { d: `M${f(20.002 + s)} 14.464a9 9 0 0 0 .738.863A1 1 0 0 1 ${f(20 + s)} 17H${f(4 + s)}a1 1 0 0 1-.74-1.673C${f(4.589 + .6 * s)} 13.956 6 12.499 6 8a6 6 0 0 1 8.75-5.332` });
    pose(bell, { cx: 12, cy: 2.5, x: .35 * x * look, y: .4 * y * look + .3 * hold - 1.1 * high, turn: tilt });
    pose(clapper, { cx: 12, cy: 3, x: .35 * x * look, y: .4 * y * look + .3 * hold - 1.1 * high, turn: 3 * x * look + 13 * lag + 2 * hold - 7 * peal });
    const v = 3 + .7 * bob - .5 * hold;
    const h = 3 + .9 * stretch - .3 * bob - .5 * hold;
    const tuck = .95 * Math.max(0, high) + .3 * Math.max(0, pop);
    set(upright, { d: `M18 ${f(8 - v - .8 * bob)}V${f(8 + v - .8 * bob - tuck)}` });
    set(across, { d: `M${f(18 - h)} 8H${f(18 + h)}` });
    pose(plus, { cx: 18, cy: 8, x: .8 * x * look - .6 * hold + .85 * pop, y: .8 * y * look + .6 * hold - .6 * pop,
      turn: -12 * lean + 4 * x * look, sx: 1 - .2 * hold + .32 * pop, sy: 1 - .2 * hold + .32 * pop });
  };
};

// The trainee's ear cups pulse left then right, the band bounces and the page turns over a beat late.
export const BookHeadphones: Drawing = root => {
  const reader = part(root, "g");
  const book = path(reader, "");
  const phones = part(reader, "g");
  const band = path(phones, "");
  const left = part(phones, "circle", { cy: 12 });
  const right = part(phones, "circle", { cy: 12 });
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2, beat = t % P;
    const pulseL = live * (cyc(beat, P, 0, .1, .32) + .5 * cyc(beat, P, 1, 1.1, 1.3));
    const pulseR = live * (cyc(beat, P, .24, .34, .56) + .5 * cyc(beat, P, 1.24, 1.34, 1.54));
    const bounce = live * (cyc(beat, P, .1, .3, .62) + .7 * cyc(beat, P, 1.1, 1.28, 1.6));
    const nod = live * wave(t, P / 2, .05);
    const page = live * (cyc(beat, P, 1.2, 1.6, 2.1) - .25 * cyc(beat, P, 2, 2.2, 2.45));
    const spring = go * (pulse(click, 0, .14, .4) - .35 * pulse(click, .34, .54, .8));
    const rock = go * pulse(click, .06, .14, 1) * wave(click, .32);
    const squeeze = .55 * lean + .9 * hold - .9 * spring;
    const ry = 4 - .65 * bounce - .6 * hold + .5 * spring;
    set(band, { d: `M${f(8 + squeeze)} 12v${f(-2 + .5 * bounce)}a${f(4 - squeeze)} ${f(ry)} 0 0 1 ${f(8 - 2 * squeeze)} 0v${f(2 - .5 * bounce)}` });
    set(left, { cx: 9 + squeeze, r: 1 + .5 * pulseL - .15 * hold + .2 * spring });
    set(right, { cx: 15 - squeeze, r: 1 + .5 * pulseR - .15 * hold + .2 * spring });
    pose(phones, { cx: 12, cy: 12, x: .75 * x * look, y: .7 * y * look + .45 * nod + .3 * hold, turn: 3 * x * look + 3 * nod + 9 * rock });
    const lift = 1.6 * page;
    set(book, { d: `M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5Q${f(13.2 - .2 * x * look)} ${f(17 - .4 * lift)} ${f(20 - 1.3 * page)} ${f(17 - lift)}` });
    pose(book, { x: .3 * x * look, y: .25 * y * look });
    // She nods along from the spine while a slower sway keeps the nod from stopping at its ends.
    pose(reader, { cx: 12, cy: 22, turn: 3.5 * nod + 1.5 * page, x: .45 * live * wave(t, P / 2, .3), y: .3 * live * wave(t, P, .1) });
  };
};
