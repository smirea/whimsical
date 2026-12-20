import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

// Hover beats wrap across the loop seam. A release keeps the pose visible at
// the click, borrows the stage for its reply and hands it back to the loop.
function cue({ t, over, hold, click }: Pose, period: number) {
  const free = 1 - hold;
  const play = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
  const time = t % period;
  const beat = (a: number, b: number, c: number) => play * (pulse(time, a, b, c) + pulse(time + period, a, b, c));
  const tap = (a: number, b: number, c: number) => free * pulse(click, a, b, c);
  return { free, play, beat, tap, time };
}

// Where a point lands under the same transform pose() applies, so a part can
// make room for where its neighbour actually is.
function at(px: number, py: number, { x = 0, y = 0, turn = 0, sx = 1, sy = sx, cx = 12, cy = 12 }: Partial<Record<"x" | "y" | "turn" | "sx" | "sy" | "cx" | "cy", number>>) {
  const r = turn * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  const dx = (px - cx) * sx, dy = (py - cy) * sy;
  return [cx + x + c * dx - s * dy, cy + y + s * dx + c * dy];
}

// The nearest point of a segment to a point, and how far away it is.
function nearest(p: number[], a: number[], b: number[]) {
  const vx = b[0] - a[0], vy = b[1] - a[1];
  const u = Math.min(1, Math.max(0, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy)));
  const q = [a[0] + u * vx, a[1] + u * vy];
  return { q, d: Math.hypot(p[0] - q[0], p[1] - q[1]) };
}

// Move a circle's centre straight away from a segment until its stroke keeps
// the given distance from it.
function clearOf(c: number[], a: number[], b: number[], room: number) {
  const { q, d } = nearest(c, a, b);
  if (d >= room || d < 1e-6) return c;
  return [q[0] + (c[0] - q[0]) * room / d, q[1] + (c[1] - q[1]) * room / d];
}

// The square frame as a path so each wall can bow outward on its own.
// At rest every control point sits on the straight wall.
function frame(left = 0, top = 0, right = 0, bottom = 0) {
  return `M5 3Q12 ${3 - 2 * top} 19 3A2 2 0 0 1 21 5Q${21 + 2 * right} 12 21 19A2 2 0 0 1 19 21`
    + `Q12 ${21 + 2 * bottom} 5 21A2 2 0 0 1 3 19Q${3 - 2 * left} 12 3 5A2 2 0 0 1 5 3`;
}

// A chevron pointing sideways: tip, arm ends and half-height of the arms.
function side(tipX: number, tipY: number, endX: number, span: number, lift = 0) {
  return `M${endX} ${tipY - span + lift}L${tipX} ${tipY}L${endX} ${tipY + span + lift}`;
}

// A chevron pointing up or down: arm ends and tip.
function upright(tipX: number, tipY: number, endY: number, span: number) {
  return `M${tipX - span} ${endY}L${tipX} ${tipY}L${tipX + span} ${endY}`;
}

// She slides out past the edge of her handset for a proper look, shoulders
// catching up late, then ducks back and risks a second, shyer peek.
export const SmartphoneUserRound: Drawing = root => {
  const handset = part(root, "g");
  path(handset, "M9 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4");
  const button = path(handset, "M10 18h.01");
  const shoulders = path(root, "M21 22a4 4 0 0 0-8 0");
  const head = part(root, "circle", { cx: 17, cy: 15, r: 3 });
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = cue(state, 2.2);
    const peek = beat(0, .26, .96) + .85 * beat(1.3, 1.52, 1.86);
    const follow = beat(.1, .44, 1.22) + .8 * beat(1.42, 1.66, 2.02);
    // The second peek ends in a shrug: the head pops first, shoulders lift after.
    const shrug = beat(1.84, 2, 2.3), lift = beat(1.94, 2.12, 2.46);
    // While out, she cranes twice to get a better look.
    const crane = beat(.2, .32, .48) + beat(.5, .62, .8);
    const duck = beat(.92, 1.2, 1.52);
    const blink = beat(.36, .48, .62) + beat(.62, .72, .86) + .8 * beat(1.7, 1.8, 1.94);
    const pop = tap(0, .2, .56) - .32 * tap(.44, .62, .86);
    const wink = tap(.14, .28, .48);
    const gx = free * x, gy = free * y;
    // She leans out past the handset as you approach. Looking down, the
    // shoulders settle so the head can follow the gaze.
    const tilt = { cx: 6, cy: 22, turn: -2.4 * peek + 1.8 * duck - .9 * gx + 1.2 * gy + 1.6 * hold - 1.6 * pop };
    // The head never touches the end of the handset's right edge, however
    // high the shrug or the pop carries it.
    const [hx, hy] = clearOf([
      17 + .85 * near * free + 1.05 * gx + 1.6 * peek + .45 * crane - .7 * duck + .35 * shrug + 1.1 * pop - 1.35 * hold,
      15 - .45 * near * free + 1.05 * gy - .55 * peek - .8 * crane + .45 * duck - 1.9 * shrug + .9 * hold - 1.6 * pop,
    ], at(16, 3, tilt), at(16, 8, tilt), 5.9);
    set(head, { cx: hx, cy: hy });
    pose(shoulders, {
      cx: 17, cy: 22, x: .15 * near * free + .6 * gx + 1.05 * follow - .45 * duck - .75 * hold + .5 * pop, y: -.75 * lift,
      sx: 1 + .08 * follow - .1 * hold, sy: 1 + .12 * follow - .12 * gy + .22 * lift - .16 * hold + .12 * pop,
    });
    pose(handset, tilt);
    const shut = blink + wink;
    set(button, { d: `M${10 - .75 * shut} ${18 + .15 * shut}h${.01 + 1.5 * shut}` });
  };
};

// Three shifts go along one after another, each a touch too far, then walk
// back in the same order so somebody is always on the move.
export const SquareChartGantt: Drawing = root => {
  const box = path(root, frame());
  const top = path(root, ""), middle = path(root, ""), bottom = path(root, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, play, time, beat, tap } = cue(state, 2);
    const shift = (d: number) => play * (ramp(time, d, d + .3) + .34 * pulse(time, d + .16, d + .32, d + .58)
      - ramp(time, d + 1, d + 1.3) - .3 * pulse(time, d + 1.18, d + 1.34, d + 1.6));
    const a = shift(0), b = shift(.2), c = shift(.4);
    // Each bar hops a little as it is shoved, out and back.
    const hop = (d: number) => beat(d, d + .12, d + .3) + beat(d + 1, d + 1.12, d + 1.3);
    const ha = hop(0), hb = hop(.2), hc = hop(.4);
    const land = (d: number) => tap(d, d + .2, d + .46) - .35 * tap(d + .36, d + .52, d + .78);
    const gx = free * x, gy = free * y;
    const n = near * free;
    // A shoved bar runs up against the right wall and is squeezed short there
    // rather than joining it.
    const wall = .55 * c + .3 * (a - b);
    const bar = (node: SVGPathElement, left: number, row: number, length: number) => {
      const u = Math.min(1, Math.max(0, (row - 5) / 14));
      const limit = 21 + 4 * wall * u * (1 - u) - 3.2;
      set(node, { d: `M${left} ${row}h${Math.max(1, Math.min(length, limit - left))}` });
    };
    bar(top, 9 + .5 * n + 1.4 * gx + 1.7 * a - 2 * hold + 1.1 * land(0), 8 + .9 * gy - .3 * n - .9 * ha, 7 + .9 * n);
    bar(middle, 8 + .2 * n + 1.2 * gx + 1.7 * b - 1 * hold + 1.1 * land(.1), 12 + 1.05 * gy - .9 * hb, 6);
    bar(bottom, 11 + gx + 1.7 * c - 4 * hold + 1.1 * land(.2), 16 + 1.2 * gy - .3 * hold - .9 * hc, 5);
    set(box, { d: frame(.4 * hold + .5 * land(.1), .8 * ha + .85 * n, wall, .8 * hc) });
    pose(root, { cx: 12, cy: 21, x: .35 * (a - c), sy: 1 - .03 * hold + .03 * land(.05) + .03 * (ha + hc) });
  };
};

// Elbow first. Two taps on the left wall, the second firmer, the arms
// dragging a beat behind, then a sway back to her post.
export const SquareChevronLeft: Drawing = root => {
  const box = path(root, frame());
  const chevron = path(root, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = cue(state, 1.9);
    const knock = beat(0, .14, .36) + 1.3 * beat(.38, .54, .84);
    const drag = beat(.08, .3, .62) + 1.15 * beat(.46, .7, 1.12);
    const dent = beat(.06, .18, .42) + 1.35 * beat(.46, .6, .92);
    const sway = beat(.96, 1.32, 1.72) - .55 * beat(1.56, 1.78, 2.06);
    const bounce = tap(0, .2, .5) - .4 * tap(.4, .56, .8);
    const spring = tap(.04, .16, .36) - .55 * tap(.3, .46, .66) + .25 * tap(.6, .74, .92);
    const gx = free * x, gy = free * y;
    const tip = 10 - 1.75 * near * free + .35 * gx - 1.55 * knock + 1.6 * sway - 2.4 * hold + 1.6 * bounce;
    const ends = 14 - .3 * near * free + 1.05 * gx - .75 * drag + .9 * sway - 3.2 * hold + 1.1 * bounce;
    set(chevron, { d: side(tip, 12 + .8 * gy - .7 * sway, ends, 4 + .35 * knock - .55 * sway + .8 * hold - .25 * bounce, .5 * gy + .5 * sway) });
    set(box, { d: frame(.6 * dent - .35 * sway + .55 * hold + .9 * spring + .95 * near * free) });
    pose(root, { cx: 21, cy: 12, x: -.4 * knock + .45 * sway + .35 * bounce, sx: 1 - .045 * knock - .05 * hold + .03 * sway, turn: -2.5 * sway });
  };
};

// Feet first. The arm ends rise onto tiptoe and flatten the peak, the lid
// bows up in hope, a little teeter, then he drops back on his heels.
export const SquareChevronUp: Drawing = root => {
  const box = path(root, frame());
  const chevron = path(root, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = cue(state, 2.1);
    const heels = beat(0, .42, 1.22);
    const toes = beat(.14, .6, 1.3);
    const teeter = beat(.5, .7, .94) - beat(.84, 1.02, 1.24);
    const drop = beat(1.22, 1.36, 1.72);
    const again = beat(1.58, 1.84, 2.26);
    const hop = tap(0, .2, .5) - .3 * tap(.44, .6, .82);
    const land = tap(.44, .58, .82);
    const bump = tap(.08, .22, .42) - .5 * tap(.34, .5, .7) + .2 * tap(.62, .76, .92);
    const gx = free * x, gy = free * y;
    const tip = 10 - 1.7 * near * free + .35 * gy - 1.6 * toes - 1.7 * again + .55 * drop + 1.5 * hold - 2.2 * hop + .4 * land;
    const ends = 14 - .2 * near * free + .95 * gy - 2.6 * heels - 2.1 * again + 1 * drop + 1.1 * hold - 2.4 * hop + .7 * land;
    const span = 4 + .8 * heels - .6 * again + .9 * drop + 1.3 * hold - .7 * hop + .5 * land;
    set(chevron, { d: upright(12 + .7 * gx + .5 * teeter, tip, ends, span) });
    pose(chevron, { cx: 12, cy: 12, turn: 7 * teeter + 6 * gx });
    set(box, { d: frame(0, .55 * toes + .6 * again + .98 * near * free + .9 * bump, 0, .25 * drop + .3 * hold) });
    pose(root, { cx: 12, cy: 21, sy: 1 + .06 * heels + .05 * again - .07 * drop - .05 * hold + .05 * hop, sx: 1 - .03 * heels + .05 * drop + .03 * hold, turn: 2 * teeter });
  };
};

// The lower porter goes first and the floor gives under him. The upper one
// bobs his count, follows down the chute, and they climb back out top first.
export const SquareChevronsDown: Drawing = root => {
  const lower = path(root, ""), upper = path(root, "");
  const box = path(root, frame());
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = cue(state, 2.4);
    const dip = beat(0, .24, 1.1);
    const count = beat(.12, .22, .34) + beat(.34, .44, .56) + beat(.56, .66, .78);
    const go = beat(.68, .96, 1.5);
    const sag = beat(.14, .3, .62) + .55 * beat(.86, 1.02, 1.32);
    const climb = beat(1.42, 1.72, 2.08), climb2 = beat(1.6, 1.92, 2.34);
    const kick = tap(0, .12, .32);
    const bounce = tap(.04, .2, .46) - .35 * tap(.38, .54, .8);
    const gx = free * x, gy = free * y;
    const low = 14 + .9 * near * free + .3 * gy + 1.8 * dip - 1.4 * climb2 + 2 * hold + .7 * kick;
    const high = 8 + .2 * near * free + .95 * gy - .45 * count + 2.1 * go - 1.6 * climb + 4.2 * hold - 1.6 * bounce;
    set(lower, { d: upright(12 + .55 * gx, low + 3, low, 3 + .5 * dip - .5 * climb2 + .3 * hold + .3 * kick) });
    set(upper, { d: upright(12 + .8 * gx, high + 3, high, 3 + .35 * go - .3 * count - .5 * climb - .35 * bounce) });
    // The floor gives way under the lower point and never lets it touch.
    set(box, { d: frame(0, 0, 0, Math.max(.75 * sag + .4 * hold + .6 * kick + .65 * near * free, low + 3 + 3.2 - 21)) });
    pose(root, { cx: 12, cy: 3, sy: 1 + .05 * sag - .045 * (climb + climb2) + .03 * hold + .04 * kick, sx: 1 - .03 * sag + .02 * climb, y: .3 * go - .2 * count });
  };
};

// The elder tugs the tape ahead and stretches out, the younger skips twice to
// close the gap, the gap opens again, and they race the last yard together.
export const SquareChevronsLeft: Drawing = root => {
  const front = path(root, ""), back = path(root, "");
  const box = path(root, frame());
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = cue(state, 2.3);
    const tug = beat(0, .3, .78);
    const skip = beat(.22, .52, .9);
    const hops = beat(.22, .34, .48) + .8 * beat(.48, .6, .76);
    const slack = beat(.82, 1.14, 1.56);
    const race = beat(1.4, 1.78, 2.3);
    const nudge = tap(0, .16, .4), jolt = tap(.12, .26, .5) - .4 * tap(.42, .58, .82);
    const gx = free * x, gy = free * y;
    const lead = 7 - 1 * near * free + .3 * gx - 1.1 * tug + .55 * slack - .7 * race - 1 * hold - .7 * jolt;
    const tail = 13 - .2 * near * free + 1.05 * gx - 1.6 * skip + .9 * slack - .95 * race - 3.3 * hold - 1.2 * nudge - .5 * jolt;
    set(front, { d: side(lead, 12 + .7 * gy, lead + 3 + .9 * tug + .3 * hold, 3 - .35 * tug) });
    set(back, { d: side(tail, 12 + .5 * gy - .9 * hops, tail + 3 - .4 * skip + .3 * hold, 3 + .4 * hops) });
    set(box, { d: frame(.55 * tug + .45 * race + .4 * hold + .6 * jolt + .68 * near * free) });
    pose(box, { cx: 12, cy: 21, turn: -3.6 * tug + 2 * slack - 2 * race - .8 * hold });
    pose(root, { cx: 3, cy: 12, x: -.35 * tug + .3 * slack - .4 * race - .3 * jolt, sx: 1 - .03 * race - .03 * hold });
  };
};

// The rear runner shoves, the front one darts off and lengthens his stride,
// the rear one catches up, and both bounce back to the line for another go.
export const SquareChevronsRight: Drawing = root => {
  const front = path(root, ""), rear = path(root, "");
  const box = path(root, frame());
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = cue(state, 1.7);
    const shove = beat(0, .16, .46);
    const dart = beat(.1, .3, .76);
    const catchUp = beat(.44, .72, 1.12);
    const stride = beat(.66, .92, 1.36);
    const reset = beat(1.12, 1.38, 1.8);
    const launch = tap(0, .16, .42) - .3 * tap(.36, .5, .72);
    const sling = tap(.12, .32, .62) - .35 * tap(.52, .68, .9);
    const gx = free * x, gy = free * y;
    const tip = 17 + .9 * near * free + .3 * gx + 1.3 * dart + .5 * stride - .6 * reset - 2.4 * hold + 1.6 * launch;
    const back = 11 + .4 * near * free + 1.05 * gx + 1.9 * shove + 1.2 * catchUp - .5 * reset - 1.4 * hold + 2.4 * sling;
    set(front, { d: side(tip, 12 + .55 * gy, tip - 3 - .4 * hold + .3 * launch, 3 + 1.2 * stride - .3 * dart + .3 * hold) });
    set(rear, { d: side(back, 12 + .75 * gy, back - 3 + .4 * shove - .5 * hold, 3 - .45 * shove + .3 * hold - .3 * sling) });
    set(box, { d: frame(.35 * hold, 0, .5 * dart + .85 * near * free + .8 * launch) });
    pose(root, { cx: 3, cy: 12, x: .45 * shove + .35 * dart - .5 * reset - .3 * hold + .3 * sling, sx: 1 + .04 * stride - .04 * reset - .03 * hold, turn: 2.2 * dart - 1.8 * reset });
  };
};

// Push off from the top, the bump rises under him, the runner slides down
// the slope and the corner flares wide to brake. His scarf never stops.
export const TrendingDown: Drawing = root => {
  const line = path(root, "");
  const head = path(root, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, play, time, beat, tap } = cue(state, 2);
    const kick = beat(0, .16, .48) + .7 * beat(1.28, 1.42, 1.7);
    const bump = beat(.12, .38, .8) - .45 * beat(1.2, 1.4, 1.7);
    const slide = beat(.3, .74, 1.3) + .6 * beat(1.44, 1.7, 2.1);
    const flare = beat(.66, .9, 1.38) + .7 * beat(1.62, 1.82, 2.16);
    const scarf = play * (.75 * wave(time, .5) + .35 * wave(time, 1, .25));
    const skid = tap(0, .2, .54) - .3 * tap(.46, .62, .86);
    const spring = tap(.1, .26, .5) - .5 * tap(.4, .58, .8) + .25 * tap(.68, .82, .98);
    const gx = free * x, gy = free * y;
    const cx = 22 + .25 * gx + .35 * slide + .25 * hold + .35 * skid;
    const cy = 17 + .9 * near * free + .3 * gy + 1.5 * slide + .7 * hold + 1.3 * skid;
    const arm = 6 + 1.2 * flare - 1.3 * hold + 1 * skid;
    const peakX = 13.5 + .3 * slide + .5 * gx, peakY = 8.5 + .5 * gy - .4 * near * free + .6 * slide - .5 * kick + .4 * hold - .6 * spring;
    const dipY = 13.5 - .3 * near * free - .6 * gy - 1.5 * bump + .9 * hold - 1.2 * spring;
    const startX = 2 + .5 * kick - .6 * gx, startY = 7 - .3 * near * free - .9 * gy - 1 * kick + scarf - .3 * hold;
    set(line, { d: `M${cx} ${cy}L${peakX} ${peakY}L8.5 ${dipY}L${startX} ${startY}` });
    set(head, { d: `M${cx - arm} ${cy}H${cx}V${cy - arm}` });
  };
};

// The mark hops clear of its dot and the dot bounces after it like a whistle
// on a cord. The warden's head snaps round to check, shoulders up.
export const UserExclamationPoint: Drawing = root => {
  const body = path(root, "");
  const stem = path(root, "");
  const dot = path(root, "");
  const head = part(root, "circle", { r: 4 });
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = cue(state, 1.8);
    const hop = beat(0, .2, .52) + .8 * beat(.86, 1.04, 1.36) + .5 * beat(1.36, 1.5, 1.74);
    const bob = beat(.16, .32, .5) + .45 * beat(.48, .6, .74) + .7 * beat(1.02, 1.16, 1.34) + .8 * beat(1.5, 1.62, 1.8);
    const snap = beat(.18, .3, .96) + .7 * beat(1.04, 1.16, 1.7);
    const hunch = beat(.26, .46, .9) + .8 * beat(1.1, 1.3, 1.5) - .5 * beat(1.5, 1.64, 1.86);
    const spring = tap(0, .14, .4) - .3 * tap(.34, .5, .72);
    const rebound = tap(.06, .22, .44) + .35 * tap(.44, .56, .72);
    const jolt = tap(.1, .26, .52) - .4 * tap(.42, .58, .82);
    const gx = free * x, gy = free * y;
    const top = 13 - .9 * near * free + .5 * gy - 1.7 * hop + 1.4 * hold - 1.5 * spring;
    const foot = 17 + .2 * gy - 1.7 * hop + 1 * hold - 1.2 * spring;
    set(stem, { d: `M${18.988 + .5 * gx} ${top}V${foot}` });
    const squash = .7 * hold + .3 * free * near;
    set(dot, { d: `M${18.988 + .35 * gx - squash / 2} ${21 - 1.2 * bob + .2 * hold - 1.6 * rebound}h${.01 + squash}` });
    set(head, { cx: 12 + 1.05 * gx + .9 * snap + .3 * near * free - .5 * jolt, cy: 7 + .8 * gy + .23 * hunch + .7 * hold - 1.1 * jolt - .3 * near * free });
    const rise = .8 * hunch + .7 * hold - .4 * jolt;
    set(body, { d: `M${15 + .3 * gx} ${15 - rise}H9a4 4 0 0 0-4 4v${2 + rise}` });
  };
};

// Tick, tick, he winds the spare wheel two half teeth on, the teeth flick
// round in turn under his thumb, then he rolls it back and starts again.
export const UserRoundCog: Drawing = root => {
  const body = path(root, "");
  const head = part(root, "circle", { cx: 10, cy: 8, r: 5 });
  const cog = part(root, "g");
  part(cog, "circle", { cx: 18, cy: 18, r: 3 });
  const teeth = Array.from({ length: 8 }, () => path(cog, ""));
  return state => {
    const { near, x, y, hold } = state;
    const { free, play, time, beat, tap } = cue(state, 2.2);
    // The wheel only ever moves by whole teeth over the loop, so a partial
    // weight leaves a smaller fiddle rather than a skipped tooth.
    const turn = play * (22.5 * ramp(time, 0, .16) + 22.5 * ramp(time, .5, .66) - 45 * ramp(time, 1.48, 1.98))
      - 5 * beat(1.92, 2.06, 2.34) + 6 * beat(.14, .22, .36) + 6 * beat(.64, .72, .86);
    const nod = beat(0, .1, .34) + beat(.5, .6, .84) + .7 * beat(.94, 1.04, 1.2) + .7 * beat(1.2, 1.3, 1.46) + .6 * beat(1.5, 1.7, 2);
    const jig = beat(.86, .96, 1.1) - beat(1.06, 1.16, 1.3) + beat(1.26, 1.36, 1.5);
    const sway = play * wave(time, 2.2, .1) + .5 * play * wave(time, .55);
    const spin = tap(0, .26, .78) - .25 * tap(.62, .78, .96);
    const tilt = tap(.1, .3, .7) - .3 * tap(.6, .76, .96);
    const gx = free * x, gy = free * y;
    const lengths: number[] = [];
    teeth.forEach((tooth, k) => {
      const a = (22.5 + 45 * k) * Math.PI / 180;
      const flick = beat(.86 + .07 * k, .94 + .07 * k, 1.08 + .07 * k);
      const r = 4 + 1 * flick + .35 * near * free - .4 * hold + .4 * tap(0, .12, .36);
      lengths.push(r);
      set(tooth, { d: `M${18 + 3 * Math.cos(a)} ${18 + 3 * Math.sin(a)}L${18 + r * Math.cos(a)} ${18 + r * Math.sin(a)}` });
    });
    const wheel = {
      cx: 18, cy: 18, turn: 18 * near * free + 8 * gx + turn + 9 * jig - 64 * spin, x: .4 * gx, y: .5 * gy,
      sx: 1 - .08 * hold, sy: 1 - .08 * hold,
    };
    pose(cog, wheel);
    const lean = { cx: 2, cy: 21, turn: 3.5 * sway + 2 * tilt - 1.5 * hold + 1.5 * gy };
    pose(body, lean);
    // The shoulder is an arc about (10, 21). It shortens from its tip until it
    // clears every tooth wherever the wheel has turned and swung.
    const spokes = teeth.map((_, k) => {
      const a = (22.5 + 45 * k) * Math.PI / 180, r = lengths[k];
      return [at(18 + 3 * Math.cos(a), 18 + 3 * Math.sin(a), wheel), at(18 + r * Math.cos(a), 18 + r * Math.sin(a), wheel)];
    });
    // The head sidesteps any tooth that swings up toward it.
    let face = [10 + 1.05 * gx + .3 * near * free - .8 * tilt + .3 * sway, 8 + .8 * gy + .6 * nod + .4 * hold + .3 * tilt];
    for (const [a, b] of spokes) face = clearOf(face, a, b, 8);
    set(head, { cx: face[0], cy: face[1] });
    const tip = (cut: number) => {
      const a = (287.7 - cut) * Math.PI / 180;
      return [10 + 8 * Math.cos(a), 21 + 8 * Math.sin(a)];
    };
    const clear = (cut: number) => {
      const p = at(...(tip(cut) as [number, number]), lean);
      return spokes.every(([a, b]) => nearest(p, a, b).d >= 3.3);
    };
    let cut = 0;
    if (!clear(0)) {
      let hi = 40;
      for (let i = 0; i < 16; i++) {
        const mid = (cut + hi) / 2;
        if (clear(mid)) hi = mid;
        else cut = mid;
      }
      cut = hi;
    }
    const [ex, ey] = tip(cut);
    set(body, { d: cut ? `M2 21A8 8 0 0 1 ${ex} ${ey}` : "M2 21a8 8 0 0 1 10.434-7.62" });
  };
};
