import { part, path, pose, pulse, set, wave, type Drawing } from "../runtime/art.js";

/** Position inside one hover loop. Pulses placed inside it meet at the wrap. */
function lap(t: number, period: number) {
  return ((t % period) + period) % period;
}

/** A decaying spring on the release, zero at both ends so pressure can cut in. */
function spring(click: number, hold: number, cycles: number) {
  return (1 - hold) * Math.sin(2 * Math.PI * cycles * click) * (1 - click) * (1 - click);
}

/** The early payoff of a release, weighted out by fresh pressure. */
function payoff(click: number, hold: number, peak = .16, end = .55) {
  return (1 - hold) * pulse(click, 0, peak, end);
}

/** Lets a value grow freely until the knee, then eases it toward a hard limit. */
function cap(value: number, limit: number, knee = 1.5) {
  const start = limit - knee;
  return value <= start ? value : start + knee * Math.tanh((value - start) / knee);
}

/** A smooth lower bound: never below the floor, unchanged a knee above it. */
function floor(value: number, least: number, knee = 1) {
  return value >= least + knee ? value : least + knee * Math.exp((value - least - knee) / knee);
}

/** Keeps a point within a radius of a centre, easing it in past the knee. */
function within(px: number, py: number, cx: number, cy: number, radius: number) {
  const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy);
  if (d < 1e-6) return [px, py];
  const k = cap(d, radius, 2) / d;
  return [cx + dx * k, cy + dy * k];
}

// The wet-floor board that fell over once. The top leans on planted feet and
// the mark swings like a plumb line inside it.
export const TriangleExclamationPoint: Drawing = root => {
  const board = path(root, "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3");
  const bar = path(root, "M12 9v4");
  const dot = path(root, "M12 17h.01");

  return ({ near, x, y, over, hold, t, click }) => {
    const beat = lap(t, 2.2);
    const pop = payoff(click, hold, .14, .5);
    const bounce = (1 - hold) * Math.abs(Math.sin(2 * Math.PI * click)) * (1 - click);

    // Apex offset in viewBox units. The feet stay on the floor line.
    const teeter = over * (2.6 * wave(t, 2.2) + .5 * wave(t, 1.1, .1));
    // Release straightens the lean so gaze and teeter can't stack on the rebound.
    const lean = (2.9 * x + teeter) * (1 - .6 * pop);
    // A pointer below makes it brace low; above, it draws itself up to look.
    const squat = cap(.17 * hold - .12 * pop + .08 * y * (1 - hold) - .03 * near, .2, .06);
    const sy = 1 - squat, sx = 1 + .55 * squat;
    const shear = -lean / 17;
    set(board, { transform: `matrix(${sx} 0 ${shear * sy} ${sy} ${12 - 12 * sx - 21 * shear * sy} ${21 - 21 * sy})` });

    // The mark hangs from a point that rides with the lean, swinging late.
    const top = 21 + (9 - 21) * sy;
    const swing = over * -16 * wave(t, 2.2, -.14) - 9 * x * near + 22 * spring(click, hold, 1.5);
    const length = 4 * (1 - .9 * squat);
    set(bar, { d: `M${12 - shear * sy * 12} ${top}v${length}` });
    pose(bar, { turn: swing, cx: 12 - shear * sy * 12, cy: top });

    // The dot hops at each end of the teeter, then twice on the way up.
    const hop = over * (pulse(beat, .4, .6, .85) + pulse(beat, 1.5, 1.7, 1.95));
    const dotY = 21 + (17 - 21) * sy - 1.3 * hop - 1.6 * bounce;
    set(dot, { d: `M${12 - shear * sy * 4 + .5 * x} ${dotY}h.01` });
  };
};

// The telegraph clerk who sent Monday instead of Tuesday. Taps everything twice.
export const CircleExclamationPoint: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const bar = path(root, "M12 8v4");
  const dot = path(root, "M12 16h.01");

  return ({ near, x, y, over, hold, t, click }) => {
    const beat = lap(t, 1.5);
    // Pressure and the rebound both take the key away from the hover taps.
    const fling = payoff(click, hold, .14, .6);
    const free = over * (1 - hold) * (1 - fling);
    const lift = free * (pulse(beat, 0, .14, .3) + pulse(beat, .36, .5, .64));
    const tap = free * (pulse(beat, .26, .32, .42) + pulse(beat, .6, .66, .78));
    const jump = free * (pulse(beat, .3, .4, .54) + .85 * pulse(beat, .64, .74, .9));
    // The frame keeps humming after the second tap, slower than the sample rate.
    const quiver = over * Math.sin(2 * Math.PI * (beat - .7) / .27) * pulse(beat, .7, .9, 1.5);
    const drop = (1 - hold) * pulse(click, .08, .3, .75);
    const shiver = spring(click, hold, 3.5);

    const flat = .07 * hold + .05 * tap + .05 * quiver + .03 * shiver;
    pose(ring, { x: .45 * x, y: .3 * y, sx: 1 + flat - .015 * near, sy: 1 - flat - .015 * near, cy: 22 });

    // The bar is the finger on the key. Pressure holds it down near the dot.
    // The raise is capped short of the rim, and the dot keeps daylight below the bar.
    const top = 8 - cap(2.4 * lift + 3 * fling + .5 * near, 2.6, 1.2) + tap + 2.2 * hold;
    const length = 4 - .8 * tap - .9 * hold + .6 * fling;
    set(bar, { d: `M12 ${top}v${length}` });
    pose(bar, { turn: 20 * x * (1 - hold) + 7 * quiver, cx: 12, cy: top + length });
    const settle = .35 * quiver;
    set(dot, { d: `M12 ${Math.max(16 - 1.3 * jump + 1.5 * drop - settle, top + length + 2.8)}h.01` });
  };
};

// Enquiries, who knows who writes to whom. Peers both ways, then leans in close.
export const Info: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const stem = path(root, "M12 16v-4");
  const dot = path(root, "M12 8h.01");

  return ({ x, y, over, hold, t, click }) => {
    const beat = lap(t, 2.3);
    const free = over * (1 - hold);
    const peek = free * (-pulse(beat, .05, .35, .75) + pulse(beat, .7, 1.05, 1.45));
    const sway = free * (-pulse(beat, .15, .47, .87) + pulse(beat, .82, 1.17, 1.57));
    const nod = free * pulse(beat, 1.45, 1.75, 2.25);
    const pop = payoff(click, hold, .15, .6);

    const ringX = .5 * x + .5 * peek, ringY = .3 * y + .3 * nod;
    pose(ring, { x: ringX, y: ringY, turn: 5 * peek });

    // The head goes first. The stem bends after it from a fixed foot.
    const headX = 12 + 2.6 * x + 2.8 * peek - .4 * nod;
    const headY = 8 + 1.2 * y - .5 * Math.abs(peek) + 2.1 * nod + 2.2 * hold - 2.4 * pop;
    const neck = 12 + .9 * nod + 1.6 * hold - 1.8 * pop;
    const neckX = 12 + 1.3 * x + 1.4 * sway;
    set(stem, { d: `M12 16Q12 ${(16 + neck) / 2} ${neckX} ${neck}` });
    // The head stays clear of the rim and never sits on its own neck.
    const [px, py] = within(headX, Math.min(headY, neck - 2.8), 12 + ringX, 12 + ringY, 7.2);
    set(dot, { d: `M${px} ${py}h.01` });
  };
};

// The cancelling stamp. Arms go up one at a time and land hard on the ring.
export const CircleX: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const rising = path(root, "m15 9-6 6");
  const falling = path(root, "m9 9 6 6");

  return ({ x, y, over, hold, t, click }) => {
    const beat = lap(t, 1.6);
    const free = over * (1 - hold);
    const first = free * pulse(beat, .05, .28, .52);
    const second = free * pulse(beat, .2, .42, .56);
    const thump = free * pulse(beat, .52, .58, .8);
    // One heavy recoil: the ring squashes on the thump, bounces tall once, then sits.
    const recoil = free * pulse(beat, .66, .82, 1.15);
    const gather = free * pulse(beat, 1, 1.4, 1.6);
    const strike = payoff(click, hold, .12, .5);
    const spread = spring(click, hold, 2.5);

    const flat = .09 * hold + .08 * thump - .06 * recoil - .05 * strike + .04 * spread - .03 * gather;
    pose(ring, { sx: 1 + .7 * flat, sy: 1 - flat, cy: 22, x: .3 * x, y: .3 * y });

    // Each arm reaches by how directly it faces the pointer, less so under pressure.
    const cx = 12 + 1.5 * x, cy = 12 + 1.5 * y + 1.2 * hold + .6 * thump;
    const size = 1 + .25 * thump - .2 * gather + .1 * hold - .36 * strike;
    const wide = 1 + .25 * hold;
    function arm(dx: number, dy: number, lift: number) {
      const reach = (ux: number, uy: number) => 4.243 * size + 1.6 * (1 - hold) * Math.max(0, (ux * x + uy * y) / Math.SQRT2);
      const a = reach(dx, dy), b = reach(-dx, -dy);
      const u = dx / Math.SQRT2 * wide, v = dy / Math.SQRT2 / wide;
      const lx = cx, ly = cy - 1.6 * lift;
      // Arm tips stay inside the squashed ring with daylight to spare.
      const rx = 12 + .3 * x, ry = 22 - 10 * (1 - flat) + .3 * y, room = 10 * Math.min(1 + .7 * flat, 1 - flat) - 2.9;
      const [ax, ay] = within(lx + a * u, ly + a * v, rx, ry, room);
      const [bx, by] = within(lx - b * u, ly - b * v, rx, ry, room);
      return `M${bx} ${by}L${ax} ${ay}`;
    }
    set(rising, { d: arm(1, -1, first) });
    pose(rising, { turn: -8 * first, cx, cy: cy - 1.6 * first });
    set(falling, { d: arm(1, 1, second) });
    pose(falling, { turn: 8 * second, cx, cy: cy - 1.6 * second });
  };
};

// Lost property's keeper. Curls up to think, then sends the dot to look under things.
export const CircleQuestionMark: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const hook = path(root, "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5");
  const dot = path(root, "M12 17h.01");

  return ({ near, x, y, over, hold, t, click }) => {
    const beat = lap(t, 2.4);
    const tight = over * pulse(beat, .05, .35, .7);
    const tall = over * pulse(beat, .62, .92, 1.3);
    const roll = over * (-pulse(beat, 1.15, 1.45, 1.8) + pulse(beat, 1.75, 2.05, 2.38));
    const unfurl = payoff(click, hold, .15, .55);
    const hop = (1 - hold) * pulse(click, .08, .26, .55);

    // Positive opens the hook tall and straight, negative coils it.
    // Release replaces the hover curl instead of stacking on it, and stays bounded.
    const curl = (tall - tight) * (1 - hold) * (1 - unfurl) - 1.1 * hold + 1.2 * unfurl;
    const open = cap(Math.max(0, curl), 1.15, .5), coil = Math.max(0, -curl);
    const rx = 3 - .6 * coil - .3 * open;
    const ry = 2.5 - .3 * coil + .8 * open;
    const base = 9.5 + .8 * coil - .6 * open;
    const endY = 13 - .3 * coil + .5 * open;
    const end = `${12 + .9 * coil - .3 * open} ${endY}`;
    const knee = 2 - .4 * coil + .6 * open, bend = 2 * (1 - .7 * open) + .3 * coil;
    set(hook, { d: `M${12 - rx} ${base}A${rx} ${ry} 0 0 1 ${12 + rx} ${base}C${12 + rx} ${base + knee} ${12 + rx - bend} ${base + knee} ${end}` });
    // The frame stoops as the hook thinks. It tips after the wandering dot,
    // while the hook peers back the other way.
    const search = roll * (1 - hold) * (1 - unfurl);
    const stoop = .095 * coil - .067 * open;
    pose(hook, { turn: 18 * x - 10 * search, cx: 12, cy: 13, y: .8 * hold + .5 * y });
    pose(ring, { x: .35 * x + .87 * search, y: .4 * y + 5 * stoop, sx: 1 + .64 * stoop, sy: 1 - stoop });
    // The hop stops short of the hook's tail so the two never join.
    const dotY = Math.max(17 - .5 * Math.abs(search) - 1.4 * hop - .3 * near, endY + .8 * hold + 2.9) + .5 * y;
    set(dot, { d: `M${12 + 1.1 * x + 3.1 * search} ${dotY}h.01` });
  };
};

// The pigeonhole builder. Measures with its arms and makes the frame swell for room.
export const CirclePlus: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const across = path(root, "M8 12h8");
  const upright = path(root, "M12 8v8");

  return ({ x, y, over, hold, t, click }) => {
    const beat = lap(t, 1.8);
    const shoot = payoff(click, hold, .14, .6);
    // The release burst is even on all four arms, so the measuring fades out under it.
    const free = over * (1 - hold) * (1 - shoot);
    const wide = free * pulse(beat, .05, .32, .75);
    const tall = free * pulse(beat, .25, .52, .95);
    const swell = over * pulse(beat, .42, .7, 1.2);
    const gather = free * pulse(beat, 1.1, 1.45, 1.8);
    const pop = (1 - hold) * pulse(click, .1, .3, .8);

    const size = 1 + .07 * swell * (1 - hold) - .07 * hold + .065 * pop - .065 * gather;
    // The frame yields along whichever arm is doing the measuring.
    pose(ring, { sx: size + .07 * wide, sy: size + .07 * tall, x: .5 * x, y: .5 * y });

    // Pressure pulls every arm in. Release throws them out toward the ring.
    // Each tip is capped short of the ring, which shifts and swells with it.
    const arm = 4 - 1.2 * hold - .7 * gather + 2.4 * shoot;
    const reach = 1 - hold;
    const room = 10 * size - 2.9;
    const left = cap(arm + 2.4 * wide + 2.2 * reach * Math.max(0, -x), room - .5 * x);
    const right = cap(arm + 2.4 * wide + 2.2 * reach * Math.max(0, x), room + .5 * x);
    const up = cap(arm + 2.4 * tall + 2.2 * reach * Math.max(0, -y), room - .5 * y);
    const down = cap(arm + 2.4 * tall + 2.2 * reach * Math.max(0, y), room + .5 * y);
    set(across, { d: `M${12 - left} 12H${12 + right}` });
    set(upright, { d: `M12 ${12 - up}V${12 + down}` });
  };
};

// The clerk who closes the last window at midnight, slowly, in case you change your mind.
export const CircleMinus: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const bar = path(root, "M8 12h8");

  return ({ near, x, y, over, hold, t, click }) => {
    const beat = lap(t, 2.5);
    const snap = payoff(click, hold, .13, .55);
    const free = over * (1 - hold) * (1 - snap);
    const leftIn = free * pulse(beat, 0, .45, 1.7);
    const rightIn = free * pulse(beat, .25, .7, 2.1);
    // The blind swings open past full width just before the next tuck begins.
    const reopen = free * pulse(beat, 1.95, 2.3, 2.5);
    const sag = free * pulse(beat, .2, .98, 1.78);
    const peep = free * pulse(beat, 1.48, 2.1, 2.5);
    const tremble = spring(click, hold, 2);

    const tight = .06 * hold + .02 * near;
    pose(ring, { sx: 1 - tight + .055 * sag + .04 * tremble, sy: 1 - tight - .12 * sag + .06 * peep - .04 * tremble, cy: 22, x: -.35 * x, y: .5 * y - .65 * peep });

    // The end nearer the pointer retreats; the far end keeps its place.
    // Pressure blends to a steady short stub; the span never drops below a readable dash.
    const gaze = (1 - hold) * (1 - snap);
    const left = 8 + 2.6 * gaze * Math.max(0, -x) + 2.6 * leftIn + 1.8 * hold - 1.4 * snap - .8 * reopen;
    const right = 16 - 2.6 * gaze * Math.max(0, x) - 2.6 * rightIn - 1.8 * hold + 1.4 * snap + .8 * reopen;
    const mid = (left + right) / 2, half = floor((right - left) / 2, 2, .8);
    // The blind drops first. It lifts again before the frame catches up.
    const drop = 1.4 * y * gaze + 2.5 * rightIn - 1.55 * peep;
    set(bar, { d: `M${mid - half} ${12 + drop}H${mid + half}` });
  };
};

// The shift inspector with the famous tick that leaves the box.
export const CircleCheckBig: Drawing = root => {
  const ring = path(root, "M21.801 10A10 10 0 1 1 17 3.335");
  const tick = path(root, "m9 11 3 3L22 4");
  const start = Math.atan2(-2, 9.801);

  return ({ near, x, y, over, hold, t, click }) => {
    const beat = lap(t, 1.7);
    const dip = over * pulse(beat, .04, .22, .45);
    const sweep = over * pulse(beat, .28, .5, .9);
    const curl = over * pulse(beat, .45, .75, 1.25);
    const ready = over * pulse(beat, 1.15, 1.45, 1.7);
    const flick = payoff(click, hold, .14, .55);
    const swing = (1 - hold) * pulse(click, .12, .34, .85);

    // The ring's end chases the tail through the gap, or opens wider for it.
    const windup = near * (1 - over) * (1 - hold) * (1 - flick);
    const r = 10 + .4 * ready;
    const drop = 1.3 * windup + 1.3 * dip + 1.1 * hold + .5 * ready;
    const tailX = 22 + 1.4 * x + 1.2 * sweep - 3 * hold + 1.2 * flick;
    const tailY = 4 + 1.2 * y - 1.4 * sweep + 2.8 * hold - 1.6 * flick;

    // Where the long stroke leaves the ring. The ring's end stops just shy of it.
    const dx = tailX - 12, dy = tailY - 14 - drop, oy = 2 + drop;
    const a = dx * dx + dy * dy, b = 2 * dy * oy, c = oy * oy - r * r;
    const s = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
    const cross = Math.atan2(oy + s * dy, s * dx) * 180 / Math.PI + 360;
    // Release takes over the hover curl rather than adding to it.
    const chase = 26 * curl * (1 - swing) + 30 * swing;
    const end = cap(300 - 16 * near + chase - 10 * hold, cross - 15 - 3 * near, 8) * Math.PI / 180;
    const ex = 12 + r * Math.cos(end), ey = 12 + r * Math.sin(end);
    const lip = start + .24 * windup;
    const sx = 12 + r * Math.cos(lip), sy = 12 + r * Math.sin(lip);
    set(ring, { d: `M${sx} ${sy}A${r} ${r} 0 1 1 ${ex} ${ey}` });
    set(tick, { d: `M${9 - 1.3 * windup - .3 * dip} ${11 + .7 * dip + .9 * hold}L${12} ${14 + drop}L${tailX} ${tailY}` });
  };
};

// Off duty after a night clenched over the cash drawer. The loose arm swings free.
export const LockOpen: Drawing = root => {
  const body = part(root, "rect", { width: 18, height: 11, x: 3, y: 11, rx: 2, ry: 2 });
  const shackle = path(root, "M7 11V7a5 5 0 0 1 9.9-1");

  return ({ near, x, y, over, hold, t, click }) => {
    const swingT = wave(t, 1.05), late = wave(t, 1.05, -.16);
    const out = over * (-15 - 13 * swingT + 4 * wave(t, 2.1));
    const fling = payoff(click, hold, .15, .6);
    const hop = (1 - hold) * pulse(click, .14, .32, .62);

    const rock = over * 3.6 * late - 2.5 * x + 6 * spring(click, hold, 1.5);
    const bodyY = -.82 * hop + .4 * hold + .5 * y;
    pose(body, { turn: rock, cx: 12, cy: 22, y: bodyY });

    // Shorten the planted leg so pressure brings the free end down, still open.
    // A pointer above draws the loop up on its leg; one below settles it lower.
    const leg = 7 + 1.1 * hold - .22 * fling + (.9 * y - .5 * near) * (1 - fling);
    set(shackle, { d: `M7 11V${leg}a5 5 0 0 1 9.9-1` });

    // Cap the swing so the free end always keeps daylight above the rocked case.
    // Intersect the upright leg at x=7 with the rocked top of the case.
    const angle = rock * Math.PI / 180;
    const shackleY = 11 + bodyY - (11 + 5 * Math.sin(angle)) / Math.cos(angle);
    const caseTop = 22 + bodyY + 5 * Math.sin(angle) - 11 * Math.cos(angle);
    const lift = leg - 12, reach = Math.hypot(9.9, lift), tilt = Math.atan2(lift, 9.9);
    const most = (Math.asin(Math.min(1, (caseTop - 4 - shackleY - 11) / reach)) - tilt) * 180 / Math.PI;
    const turn = cap(16 * x - 6 * near + out - 16 * fling + 4 * hold, most, 6);
    pose(shackle, { turn, cx: 7, cy: 11, y: shackleY });
  };
};

// The doorman with one medal, earned for stopping a goat at the harvest fair.
export const ShieldCheck: Drawing = root => {
  const shield = path(root, "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z");
  const check = path(root, "m9 12 2 2 4-4");

  return ({ near, x, y, over, hold, t, click }) => {
    const beat = lap(t, 2.3);
    const chest = over * pulse(beat, .05, .45, 1.15);
    const medal = over * pulse(beat, .3, .7, 1.25);
    const tuck = over * pulse(beat, 1.05, 1.45, 2.1);
    const breath = over * .3 * wave(t, 2.3, .1);
    const pop = payoff(click, hold, .13, .6);
    const strike = (1 - hold) * pulse(click, .12, .32, .8);

    // The approaching shoulders stay open until the chest takes their weight.
    const face = (1 - .65 * over * pulse(beat, .05, .45, 2.3)) * (1 - hold) * (1 - pop);
    const half = 8 + .7 * chest - .3 * tuck - 1.1 * hold + 1 * pop + breath - .6 * near * Math.abs(x);
    const shoulder = .55 * y * face - .7 * chest - .5 * hold;
    const bow = near * face * (1 - tuck) + 1.1 * chest + .8 * pop - .6 * hold;
    const tip = -1.3 * tuck + .4 * hold;
    const turnX = 1.2 * x;
    const px = (u: number) => 12 + turnX + (u - 12) * half / 8;
    const L = px(4), R = px(20);
    set(shield, {
      d: `M${R} 13C${R} 18 ${px(16.5)} ${20.5 + tip} ${px(12.34)} ${21.95 + tip}a1 1 0 0 1-.67-.01`
        + `C${px(7.5)} ${20.5 + tip} ${L} 18 ${L} 13Q${L - bow} ${9.5 + shoulder / 2} ${L} ${6 + shoulder}`
        + `a1 1 0 0 1 1-1C${px(7)} ${5 + shoulder} ${px(9.5)} ${3.8 + .5 * shoulder} ${px(11.24)} 2.28`
        + `a1.17 1.17 0 0 1 1.52 0C${px(14.51)} ${3.81 + .5 * shoulder} ${px(17)} ${5 + shoulder} ${R - 1} ${5 + shoulder}`
        + `a1 1 0 0 1 1 1Q${R + bow} ${9.5 + shoulder / 2} ${R} 13z`,
    });

    const size = 1 + .18 * medal - .3 * hold + .4 * strike;
    // Draw the medal in as the sides tuck or the check spreads.
    const slide = x * Math.min(1.8, Math.max(0, half - 4 * size - 2));
    pose(check, { sx: size, x: slide + turnX, y: (.8 + face) * y - 1.4 * medal + .4 * tuck });
  };
};
