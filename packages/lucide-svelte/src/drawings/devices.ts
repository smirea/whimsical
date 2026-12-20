import { carryHover, clamp, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const pt = (x: number, y: number) => `${f(x)} ${f(y)}`;

// The day shift gets six minutes with the night staff. Sun crouches under
// the sill with its rays tucked, peeps one over, counts the rest out round
// the ring and swells with the yawn it hoped to hide.
export const Sun: Drawing = root => {
  const disc = part(root, "circle", { cx: 12, cy: 12, r: 4 });
  const rays = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * (carryHover(hold, click) + go * ramp(click, .35, .86));
    const beat = t % 2.4;

    // Before each dawn every ray tucks in again, so the loop starts crouched.
    const crouch = ramp(beat, 1.95, 2.4);
    // The top ray peeps over the sill twice while the others stand up.
    const peek = play * (pulse(beat, .03, .35, .69) + .8 * pulse(beat, .66, 1.05, 1.45));
    pose(root, { y: 1.2 * (play * crouch + play * (1 - ramp(beat, 0, .25)) - peek) });
    const yawn = play * pulse(beat, 1.2, 1.55, 2);
    const shiver = yawn * wave(t, .12);
    const bounce = go * (.75 * pulse(click, 0, .1, .3) - .35 * pulse(click, .25, .4, .6));
    const r = 4 + .25 * near * look + 1.05 * yawn + bounce;
    const squash = .1 * hold;
    pose(disc, { x: .5 * x * look, y: .5 * y * look, sx: 1 + squash * .8, sy: 1 - squash * 1.6 });
    set(disc, { r });

    let d = "";
    for (let k = 0; k < 8; k++) {
      const angle = k * Math.PI / 4 + .11 * play * wave(t, .8, -.085 * k);
      const ux = Math.sin(angle), uy = -Math.cos(angle);
      // The top ray is the lookout. The others unfold clockwise behind it like counted fingers.
      const start = k ? .26 + .11 * k : .05;
      const tuck = play * (crouch + 1 - ramp(beat, start, start + .24));
      const peep = k ? 1.45 * pulse(beat, start + .14, start + .3, start + .55) : 1.6 * pulse(beat, .12, .4, .85);
      const toward = ux * x + uy * y;
      const ring = Math.min(k, 8 - k);
      const burst = go * pulse(click, .02 + .06 * ring, .14 + .06 * ring, .42 + .06 * ring);
      const settle = go * pulse(click, .5 + .04 * k, .6 + .04 * k, .7 + .04 * k);
      const trem = (k % 2 ? .5 : -.5) * shiver;
      const inner = Math.max(r + 3.16, 8 - 1.3 * tuck + .25 * toward * look + 1.1 * yawn + .6 * burst - hold + trem);
      const outer = Math.max(inner + .3, 10 - 2.3 * tuck + 2 * toward * look + play * peep
        + 1.3 * yawn + 2.4 * burst - .5 * settle - 2 * hold + trem);
      d += `M${pt(12 + ux * inner, 12 + uy * inner)}L${pt(12 + ux * outer, 12 + uy * outer)}`;
    }
    set(rays, { d });
  };
};

// Night watch Moon keeps nodding off. It rocks back on its round side, the
// top horn droops, then a creak jolts it upright with the lower horn late.
export const Moon: Drawing = root => {
  const cradle = part(root, "g");
  const crescent = path(cradle, "");
  const turnVector = (vx: number, vy: number, deg: number) => {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [vx * c - vy * s, vx * s + vy * c];
  };

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.6;

    const recline = play * (ramp(beat, .1, .8) - ramp(beat, 1.5, 1.66));
    const droop = play * pulse(beat, .45, .95, 1.58);
    const jolt = play * pulse(beat, 1.5, 1.62, 1.92);
    const late = play * pulse(beat, 1.62, 1.86, 2.22);
    const wobble = play * (pulse(beat, 1.85, 2.1, 2.86) + pulse(beat + 2.6, 1.85, 2.1, 2.86)) * wave(t, .325);
    const breathe = play * wave(t, 1.3);

    // The hollow faces up and right. It turns toward the pointer like a cupped ear.
    const cup = .707 * (x - y) * look;
    const turnToward = 14 * (x + y) * look;
    const fling = go * pulse(click, 0, .15, .4);
    const forward = go * pulse(click, .15, .32, .55);
    const back = go * pulse(click, .45, .64, .9);

    const turn = turnToward - 17 * recline + 8 * jolt + 3.6 * breathe + 2.1 * wobble + 11 * forward - 5 * back;
    pose(cradle, { turn, x: 9 * turn * Math.PI / 180 + 1.1 * x * look, y: .8 * y * look, cx: 12, cy: 12 });

    // Positive top and low angles bring the horns toward each other.
    const top = -4 * near * look - 6 * cup - 13 * droop + 6 * jolt + 11 * hold - 16 * fling;
    const low = -4 * near * look - 6 * cup - .45 * turnToward - 4 * droop + 12 * late + 5 * wobble + 10 * hold - 15 * fling;
    const slack = 1 + .35 * droop - .12 * hold;
    const [px, py] = turnVector(11.512 - 12, 3.014 - 12, top);
    const [qx, qy] = turnVector(20.985 - 12, 12.486 - 12, -low);
    const tip = (vx: number, vy: number, deg: number) => turnVector(vx, vy, deg).map(f).join(" ");
    const [ex, ey] = turnVector(.402, .803, top);
    const [bx, by] = turnVector(.803, .401, -low);
    const startX = 12 + px + ex, startY = 12 + py + ey;
    const endX = 12 + qx - bx, endY = 12 + qy - by;
    const half = Math.hypot(endX - startX, endY - startY) / 2;
    const bite = Math.max(half, 6 * half / 5.846 * slack);
    set(crescent, {
      d: `M${pt(12 + qx, 12 + qy)}A9 9 0 1 1 ${pt(12 + px, 12 + py)}`
        + `c${tip(.405, -.022, top)} ${tip(.617, .46, top)} ${tip(.402, .803, top)}`
        + `A${f(bite)} ${f(bite)} 0 0 0 ${pt(endX, endY)}`
        + `c${tip(.344, -.215, -low)} ${tip(.825, -.004, -low)} ${tip(.803, .401, -low)}`,
    });
  };
};

// Wifi whistles to the next town. The dot hops, the arcs lift inner to
// outer, the top arc cocks to listen and the answer lands widest first.
export const Wifi: Drawing = root => {
  const fan = path(root, "");
  const dot = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2;

    const crouch = play * (pulse(beat, 1.84, 2.04, 2.2) + pulse(beat + 2, 1.84, 2.04, 2.2));
    // Hover's hop and the click's hop blend rather than stack.
    const hop = 1 - (1 - play * pulse(beat, .12, .28, .48)) * (1 - go * pulse(click, .52, .68, .88));
    const lift = [.24, .34, .44].map(s => play * pulse(beat, s, s + .26, s + .7) + go * pulse(click, .02 + .08 * (s - .24) / .1, .14 + .08 * (s - .24) / .1, .4 + .08 * (s - .24) / .1));
    const cocked = play * pulse(beat, .7, .95, 1.25);
    const answer = [1.38, 1.26, 1.14].map(s => play * pulse(beat, s, s + .17, s + .42));
    const bump = play * pulse(beat, 1.5, 1.62, 1.82) - .5 * play * pulse(beat, 1.72, 1.84, 1.98);
    const ring = go * pulse(click, .3, .5, .95) * wave(click, .18);
    const sway = play * wave(t, 1);

    // The widest arc leans furthest from the planted dot toward the pointer.
    const radii = [5, 10, 15];
    const halves = [Math.asin(.7), Math.asin(.7), Math.asin(2 / 3)];
    let d = "", innerTop = 15;
    for (let i = 0; i < 3; i++) {
      const share = (i + 1) / 3;
      const lean = (.22 * x * look + .06 * sway - .2 * cocked * (i === 2 ? 1 : 0)) * share;
      const pressed = 1 - .16 * hold * (1 + .15 * i);
      const r = radii[i] * pressed + (.5 + 1.1 * share) * clamp(-y) * look + .45 * near * look * share
        + (i === 2 ? 1.3 * ring : 0);
      const cy = 20 - 1.1 * share * clamp(-y) * look + 1.5 * share * clamp(y) * look
        - (1.8 + .4 * i) * lift[i] + 1.1 * answer[i] - .5 * cocked * share + 1.2 * crouch * share;
      const cx = 12 + 1.2 * share * x * look;
      const h = halves[i] + .1 * lift[i] + .2 * share * clamp(y) * look + .12 * cocked * (i === 2 ? 1 : 0);
      if (!i) innerTop = cy - r * Math.cos(Math.min(h, Math.abs(lean)));
      const point = (a: number) => pt(cx + r * Math.sin(a), cy - r * Math.cos(a));
      d += `M${point(lean - h)}A${f(r)} ${f(r)} 0 0 1 ${point(lean + h)}`;
    }
    set(fan, { d });

    // The dot hops first on the way out and takes the bump when the reply lands.
    const flat = .8 * hold + .8 * crouch + .4 * play * bump;
    const dy = Math.max(innerTop + 3, 20 - 2 * hop + .5 * crouch + .45 * hold + .5 * play * bump + .3 * y * look);
    set(dot, { d: `M${pt(12 - flat + .5 * x * look, dy)}h${f(.01 + 2 * flat)}` });
  };
};

// The big star does conjuring at the staff party. The cross is its wand,
// the round one is the coin that ducks small and pops back rather pleased.
export const Sparkles: Drawing = root => {
  const star = path(root, "");
  const wand = path(root, "M20 2v4M22 4h-4");
  const coin = part(root, "circle", { cx: 4, cy: 20, r: 2 });

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.1;

    const windup = play * pulse(beat, 0, .14, .28);
    const tap = play * pulse(beat, .16, .34, .6);
    const flinch = play * pulse(beat, .3, .45, .95);
    const duck = play * (ramp(beat, .42, .72) - ramp(beat, 1.24, 1.4));
    const strain = duck * wave(t, .105);
    const peer = play * pulse(beat, .85, 1.05, 1.32);
    const popped = play * pulse(beat, 1.3, 1.48, 1.95);
    const taDa = play * pulse(beat, 1.36, 1.56, 1.98);
    const flare = go * pulse(click, 0, .14, .42);
    const fly = go * pulse(click, .03, .18, .5);
    const wandHome = go * pulse(click, .42, .58, .78);
    const coinHome = go * pulse(click, .6, .76, .98);

    // A point reaches toward the pointer. The tips near the wand flinch away from the tap.
    const lengths = [0, 1, 2, 3].map(k => {
      const ux = [0, 1, 0, -1][k], uy = [-1, 0, 1, 0][k];
      return 9.186 + 1.7 * (ux * x + uy * y) * look - .4 * near * look
        - (k < 2 ? 1.5 : 0) * flinch + .8 * taDa + 2.3 * flare - 2 * hold;
    });
    const bends = [-1.3 * flinch, 1.1 * flinch, 0, 0];
    const waist = 1 - .15 * hold - .1 * flare;
    const tip = .983 * waist, neck = 2.034 * waist, base = 3.628 * waist;
    const cx = 12 + .5 * x * look - .35 * flinch, cy = 12 + .5 * y * look + .35 * flinch;
    const cap = `a${f(waist)} ${f(waist)} 0 0 1`;
    const joint = `A${f(2 * waist)} ${f(2 * waist)} 0 0 0`;
    const [T, R, B, L] = lengths;
    set(star, {
      d: `M${pt(cx - tip + bends[0], cy - T)}${cap} ${f(2 * tip)} 0L${pt(cx + neck, cy - base)}${joint} ${pt(cx + base, cy - neck)}`
        + `L${pt(cx + R, cy - tip + bends[1])}${cap} 0 ${f(2 * tip)}L${pt(cx + base, cy + neck)}${joint} ${pt(cx + neck, cy + base)}`
        + `L${pt(cx + tip, cy + B)}${cap} ${f(-2 * tip)} 0L${pt(cx - neck, cy + base)}${joint} ${pt(cx - base, cy + neck)}`
        + `L${pt(cx - L, cy + tip)}${cap} 0 ${f(-2 * tip)}L${pt(cx - base, cy - neck)}${joint} ${pt(cx - neck, cy - base)}Z`,
    });

    // The wand leans in to tap, the coin edges away from the pointer and hides.
    const diagonal = Math.SQRT1_2;
    const reach = .7 * windup - 2.2 * tap - 1.7 * hold + 1.5 * fly - .5 * wandHome;
    pose(wand, {
      x: diagonal * reach + 1.1 * x * look, y: -diagonal * reach + 1.1 * y * look,
      turn: 8 * x * look - 8 * windup + 14 * tap + 10 * peer, sx: 1 - .15 * hold + .15 * peer + .2 * fly, cx: 20, cy: 4,
    });
    const away = -1.6 * hold + 1.4 * fly - .5 * coinHome;
    pose(coin, { x: -diagonal * away - .6 * x * look + .25 * strain, y: diagonal * away - .6 * y * look - .5 * popped, cx: 4, cy: 20 });
    set(coin, { r: Math.max(.6, 2 - .3 * near * look - 1.3 * duck + .95 * popped - 1.1 * hold + .4 * fly) });
  };
};

// Zap delivered a telegram before anyone wrote it and keeps trying to do it
// again: it folds at the kink, jabs the bottom point off first and the top
// half hurries after, then two smaller false starts.
export const Zap: Drawing = root => {
  const bolt = path(root, "");
  // The strike runs from the top point down to the bottom point.
  const ax = -.29, ay = .957;

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.45;

    const crouch = play * (pulse(beat, 0, .16, .32) + .55 * pulse(beat, .74, .82, .92) + .3 * pulse(beat, 1.02, 1.09, 1.17));
    const jab = play * (pulse(beat, .2, .32, .58) + .5 * pulse(beat, .8, .9, 1.03) + .28 * pulse(beat, 1.08, 1.16, 1.3));
    const chase = play * pulse(beat, .3, .44, .7);
    const hum = play * wave(t, .725);
    const quiver = over * hold * wave(t, .0725);
    const strike = go * pulse(click, 0, .12, .34);
    const snap = go * pulse(click, .26, .4, .58);
    const tremble = go * pulse(click, .45, .62, .95) * wave(click, .16);

    // The bottom half leans toward the pointer and the top half lags, so the zigzag opens.
    const sx = 1 + .1 * crouch + .14 * hold - .08 * strike + .04 * snap;
    const sy = 1 - .16 * crouch - .22 * hold + .14 * strike - .07 * snap - .06 * near * look;
    const bottomX = 1.8 * x * look + ax * (1.9 * jab + 1.5 * strike) + .25 * hum;
    const bottomY = 1.8 * y * look + ay * (1.9 * jab + 1.5 * strike) - .3 * crouch;
    const topX = .5 * x * look + ax * 1.6 * chase + .35 * quiver + .6 * tremble - .2 * hum;
    const topY = .5 * y * look + ay * 1.6 * chase + 1 * crouch;
    const w = (px: number, py: number) => {
      const low = ramp(py, 8.5, 15.5);
      return pt(12 + (px - 12) * sx + mix(topX, bottomX, low), 12 + (py - 12) * sy + mix(topY, bottomY, low));
    };
    set(bolt, {
      d: `M${w(15.914, 4)}A1.5 1.5 0 0 0 ${w(13.44, 2.439)}L${w(4.44, 11.439)}A1.5 1.5 0 0 0 ${w(5.5, 14)}`
        + `L${w(9.502, 14)}A.5 .5 0 0 1 ${w(9.973, 14.666)}L${w(8.086, 20)}A1.5 1.5 0 0 0 ${w(10.561, 21.56)}`
        + `L${w(19.561, 12.56)}A1.5 1.5 0 0 0 ${w(18.5, 10)}L${w(14.503, 10)}A.5 .5 0 0 1 ${w(14.031, 9.333)}Z`,
    });
  };
};

// Cloud minds lost property and is never sure how much it can carry. The
// big hump takes a breath, hands it to the little one, and the flat base
// dips a beat late to feel the weight.
export const Cloud: Drawing = root => {
  const puff = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.5;

    const swell = play * pulse(beat, 0, .45, .95);
    const swap = play * pulse(beat, .7, 1.1, 1.6);
    const weigh = play * pulse(beat, 1.05, 1.35, 1.75);
    const rebound = play * pulse(beat, 1.55, 1.78, 2.15);
    // The last bulge rolls through the small hump and across the loop seam
    // into the next inhale, so the second term is the same pulse a lap later.
    const bulge = play * (pulse(beat, 1.92, 2.16, 2.62) + pulse(beat + 2.5, 1.92, 2.16, 2.62));
    const drift = play * wave(t, 1.25);
    const tall = go * pulse(click, 0, .14, .4);
    const pop = go * pulse(click, .14, .3, .55);
    const bob = go * (-.8 * pulse(click, .05, .2, .4) + .35 * pulse(click, .4, .6, .85));

    // The small hump drifts toward the pointer first and the big one follows.
    const bigRy = 7 + .3 * near * look + .8 * swell - .6 * swap + .6 * rebound - 1.4 * hold + 1.3 * tall;
    const bigRx = 7 + .8 * swell - .6 * swap + .8 * hold + .3 * tall;
    const smallRy = 4.5 - .7 * swell + .8 * swap + 1 * bulge - .9 * hold + 1 * pop;
    const smallRx = 4.5 - .7 * swell + .8 * swap + .4 * bulge + .5 * hold + .4 * pop;
    const bigX = 9 + .7 * x * look + .25 * drift, bigBase = 19 + .7 * y * look;
    const smallX = 17.5 + 1.3 * x * look - .2 * drift + .4 * bulge, smallBase = 19 + 1.3 * y * look;
    const bigY = bigBase - bigRy, top = smallBase - 2 * smallRy;
    const across = bigX + bigRx * Math.sqrt(Math.max(0, 1 - ((top - bigY) / bigRy) ** 2));
    const dip = 1.2 * weigh - 1.2 * rebound + .3 * bulge + 1.4 * hold + bob;
    const midX = (smallX + bigX) / 2 - .4 * x * look, midY = (smallBase + bigBase) / 2 + 2 * dip - .5 * y * look;
    set(puff, {
      d: `M${pt(smallX, smallBase)}Q${pt(midX, midY)} ${pt(bigX, bigBase)}`
        + `A${f(bigRx)} ${f(bigRy)} 0 1 1 ${pt(across, top)}H${f(smallX)}`
        + `A${f(smallRx)} ${f(smallRy)} 0 1 1 ${pt(smallX, smallBase)}`,
    });
  };
};

const waveArc = (cx: number, cy: number, r: number, from: number, to: number) =>
  `M${pt(cx + r * Math.cos(from), cy + r * Math.sin(from))}A${f(r)} ${f(r)} 0 0 1 ${pt(cx + r * Math.cos(to), cy + r * Math.sin(to))}`;

// Volume once called number forty three so grandly a pigeon fell off the
// sill. Now it coughs, the near wave jumps, the far wave can't help swinging
// out wide, and it sits listening to the echo.
export const Volume2: Drawing = root => {
  const cone = path(root, "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z");
  const waves = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.9;

    const cough = play * pulse(beat, .04, .14, .3);
    const jump = play * pulse(beat, .12, .26, .55);
    const swing = play * pulse(beat, .3, .52, .9);
    const tremble = play * pulse(beat, .55, .85, 1.35) * wave(t, .19);
    const listen = play * pulse(beat, 1.15, 1.45, 1.85);
    const punch = go * pulse(click, 0, .12, .34);
    const nearOut = go * pulse(click, .05, .2, .45);
    const farOut = go * pulse(click, .15, .3, .6);
    const ring = go * pulse(click, .35, .55, .98) * wave(click, .2);

    // The mouth turns toward the pointer.
    pose(cone, {
      x: .8 * x * look + .9 * cough - .8 * hold + 1.2 * punch - .3 * listen,
      turn: 13 * y * look - 5 * listen, sy: 1 + .08 * cough + .1 * hold, sx: 1 - .08 * hold + .05 * punch, cx: 6.5, cy: 12,
    });

    // Waves open further on the pointer's side and pull close under pressure.
    const above = .28 * clamp(-y) * look, below = .28 * clamp(y) * look, fan = .08 * near * look;
    const nearX = 12 + .9 * x * look + 1.5 * jump + .3 * tremble - 1.5 * hold + 1.6 * nearOut;
    const farX = 13 + 1 * x * look + .9 * swing - .4 * tremble - .6 * listen - 2.4 * hold + 1.6 * farOut;
    const nearHalf = .6435 + fan + .12 * jump, farHalf = Math.PI / 4 + fan + .14 * swing;
    set(waves, {
      d: waveArc(nearX, 12, 5 + .4 * jump, -nearHalf - above, nearHalf + below)
        + waveArc(farX, 12, 9 + .8 * swing - .4 * listen + .8 * ring, -farHalf - above, farHalf + below),
    });
  };
};

// Volume has kept quiet for eleven months because nobody said the rush was
// over. A word swells in the cone, the cross scissors tight to hold it in,
// shudders, then the cone sags and the cross eases, still crossed.
export const VolumeX: Drawing = root => {
  const cone = path(root, "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z");
  const cross = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.2;

    const word = play * pulse(beat, 0, .55, 1.25);
    const squeeze = play * pulse(beat, .35, .65, 1.3);
    const shudder = squeeze * wave(t, .11);
    const sag = play * pulse(beat, 1.2, 1.5, 1.95);
    // After the sigh the crossed arms open wide and settle across the seam.
    const open = play * (pulse(beat, 1.45, 1.66, 2.5) + pulse(beat + 2.2, 1.45, 1.66, 2.5)) * (.7 + .5 * wave(t, .34, .25));
    const spring = go * pulse(click, 0, .1, .6) * wave(click, .15);
    const slump = go * pulse(click, .1, .3, .55);
    const sitUp = go * pulse(click, .5, .7, .95);

    // The cone leans out to speak. The cross keeps itself between cone and pointer.
    pose(cone, {
      x: .7 * x * look + .6 * word + 1.4 * hold - .5 * sag,
      y: 1.2 * sag + .5 * slump,
      turn: 11 * y * look - 13 * sag,
      sx: 1 + .04 * near * look + .1 * word + .08 * hold, sy: 1 + .05 * near * look + .12 * word - .14 * sag - .1 * slump + .04 * sitUp,
      cx: 4, cy: 12,
    });
    const angle = (45 + 17 * squeeze - 5 * sag - 20 * open + 9 * spring) * Math.PI / 180;
    const arm = 3.536 * (1 + .08 * squeeze - .06 * sag + .2 * open);
    const cx = 19 + .9 * x * look + .35 * shudder + .3 * word - .6 * open, cy = 12 + 1.5 * y * look + .5 * sag;
    const dx = arm * Math.cos(angle), dy = arm * Math.sin(angle);
    const bow = 1.3 * hold;
    set(cross, {
      d: `M${pt(cx - dx, cy + dy)}Q${pt(cx + bow, cy)} ${pt(cx + dx, cy - dy)}`
        + `M${pt(cx - dx, cy - dy)}Q${pt(cx + bow, cy)} ${pt(cx + dx, cy + dy)}`,
    });
  };
};

// Smartphone spent a winter ringing face down in a coat pocket. Now it
// shivers twice, walks an inch with the button sliding the other way, and
// hops home with the button arriving last.
export const Smartphone: Drawing = root => {
  const body = part(root, "g");
  const caseRect = part(body, "rect", { x: 6, y: 2, width: 12, height: 20, rx: 2, ry: 2 });
  const button = path(body, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.7;

    const buzz = play * (pulse(beat, 0, .07, .26) + pulse(beat, .28, .35, .54)) * wave(t, .085);
    const creep = play * (.8 * ramp(beat, .02, .26) + .8 * ramp(beat, .3, .54) - 1.6 * ramp(beat, .7, 1));
    const slide = play * (ramp(beat, .08, .32) + ramp(beat, .36, .6) - 2 * ramp(beat, .98, 1.3));
    const hop = play * pulse(beat, .68, .85, 1.02);
    const land = play * pulse(beat, .98, 1.08, 1.25);
    // The button lands late, then rebounds well up the case while the case rocks into the next buzz.
    const drop = play * pulse(beat, 1.12, 1.24, 1.38);
    const climb = play * pulse(beat, 1.3, 1.48, 1.7);
    const rock = play * (pulse(beat, 1.1, 1.28, 1.46) - .7 * pulse(beat, 1.38, 1.54, 1.7));
    const tall = go * pulse(click, .02, .16, .4);
    const fling = go * pulse(click, .08, .26, .5);
    const settle = go * (.5 * pulse(click, .5, .6, .72) - .3 * pulse(click, .7, .8, .95));

    // The top edge tips toward the pointer from the bottom corners.
    pose(body, {
      x: 1.2 * creep + .3 * buzz, y: -.7 * near * look - 1.6 * hop - .4 * tall,
      turn: 7 * x * look + 5 * buzz + 5 * rock, cx: 12, cy: 22,
    });
    const height = 20 - 2 * clamp(y) * look + .6 * clamp(-y) * look - .5 * near * look + .6 * hop - .8 * land - 2.4 * hold + .6 * tall;
    const width = 12 + .7 * clamp(y) * look + .6 * land + 1.4 * hold - 1.2 * tall;
    set(caseRect, { x: 12 - width / 2, y: 22 - height, width, height });
    const bx = 12 + 1.9 * x * look - 1 * slide;
    const by = 18 + 1.1 * y * look + 1.6 * hold - 5 * fling + settle + 1.2 * drop - 2.6 * climb - .3 * hop;
    set(button, { d: `M${pt(bx, by)}h.01` });
  };
};

// Monitor faced the wall for years. Turned round at last, it cranes left
// and right on its thin neck, the neck a beat behind, widening at each end
// of the look while the foot stays planted.
export const Monitor: Drawing = root => {
  const screen = part(root, "rect", { width: 20, height: 14, x: 2, y: 3, rx: 2 });
  const neck = path(root, "");
  const foot = path(root, "");
  const look = (beat: number) => -ramp(beat, .05, .45) + 2 * ramp(beat, .85, 1.3) - ramp(beat, 1.75, 2.15);

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const gaze = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.3;

    const crane = play * look(beat);
    // The neck trails by a quarter second, so its last settle crosses the seam.
    const lag = play * look((beat + 2.04) % 2.3);
    const widen = play * (pulse(beat, .3, .55, .85) + pulse(beat, 1.15, 1.4, 1.75));
    // Back at centre the screen sits down with a little bounce, across the seam.
    const sit = play * (pulse(beat, 1.98, 2.14, 2.4) + pulse(beat + 2.3, 1.98, 2.14, 2.4));
    const spring = go * pulse(click, 0, .14, .38);
    const nod = go * pulse(click, .3, .45, .65);
    const narrow = go * (pulse(click, .2, .35, .6) - .4 * pulse(click, .55, .7, .9));

    // The screen swivels toward the pointer and narrows like it is turning.
    const turn = 5 * x * gaze + 4 * crane - 3 * sit;
    const dx = .8 * x * gaze + .7 * crane;
    const dy = 1 * y * gaze - .5 * near * gaze + .75 * hold - 1.5 * spring + .6 * nod;
    const width = 20 - 1.4 * Math.abs(x) * gaze + .8 * widen + .5 * sit;
    const height = 14 - .6 * Math.abs(y) * gaze - 1.2 * widen - .5 * hold - .8 * nod - .9 * sit;
    // The foot steps down a little under pressure. The bezel always keeps a neck above it.
    const footY = 21 + .5 * hold;
    const bottom = Math.min(17 + dy, footY - 3.25);
    set(screen, { x: 12 + dx - width / 2, y: bottom - height, width, height });
    const cy = bottom - height / 2, cx = 12 + dx;
    pose(screen, { turn, cx, cy });

    // The neck runs from the planted foot to the turned screen and bows behind the look.
    const a = turn * Math.PI / 180;
    const endX = cx - Math.sin(a) * height / 2, endY = cy + Math.cos(a) * height / 2;
    const bendX = (12 + endX) / 2 - 1.2 * x * gaze + 1.8 * (lag - crane);
    set(neck, { d: `M12 ${f(footY)}Q${pt(bendX, (footY + endY) / 2)} ${pt(endX, endY)}` });
    const half = 4 + 1.2 * hold - .6 * narrow;
    set(foot, { d: `M${f(12 - half)} ${f(footY)}H${f(12 + half)}` });
  };
};
