import { clamp, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const pt = (x: number, y: number) => `${f(x)} ${f(y)}`;
const rad = Math.PI / 180;

// Sunrise always turns up early and peeks over the counter edge: the arrow
// tugs, the dome creeps higher and the two rays count off on their fingers.
export const Sunrise: Drawing = root => {
  const ground = path(root, "M22 21H2");
  const leftStub = path(root, "M2 17h2");
  const rightStub = path(root, "M20 17h2");
  const dome = path(root, "M16 17a4 4 0 0 0-8 0");
  const rays = [-1, 1].map(side => ({ side, node: path(root, side < 0 ? "m4.93 9.93 1.41 1.41" : "m19.07 9.93-1.41 1.41") }));
  const stem = path(root, "M12 3v6");
  const head = path(root, "m9 6 3-3 3 3");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.3;

    const tug = -1.3 * pulse(beat, 0, .16, .42) + .35 * pulse(beat, .36, .5, .7) - .7 * pulse(beat, .8, .92, 1.12) - 1 * pulse(beat, 1.3, 1.42, 1.66) - .8 * pulse(beat, 1.62, 1.74, 1.96) + 1.15 * pulse(beat, 1.92, 2.2, 2.3);
    const swell = 1.5 * pulse(beat, .11, .52, 1.5) - .78 * pulse((beat + .16) % 2.3, 0, .23, .41) - .5 * pulse(beat, .7, .86, 1.04) + .4 * pulse(beat, .98, 1.1, 1.3) + .6 * pulse(beat, 1.38, 1.56, 1.84) - .9 * pulse(beat, 1.8, 2.05, 2.3);
    // After unfolding, the rays keep ticking off the minutes, alternating sides.
    const fan = (start: number) => 19 * pulse(beat, start, start + .24, start + .92) - 7 * pulse(beat, start + .95, start + 1.2, start + 1.6)
      + 10 * pulse(beat, start + 1.12, start + 1.24, start + 1.42) + 10 * pulse(beat, start + 1.42, start + 1.54, start + 1.68);
    // Release: arrow first, the dome pops a beat later, rays flick wide last.
    const spring = go * (-1.6 * pulse(click, 0, .1, .32) + .5 * pulse(click, .3, .45, .65) - .15 * pulse(click, .62, .76, .92));
    const pop = go * (1.6 * pulse(click, .08, .24, .55) - .5 * pulse(click, .5, .66, .86));
    const flick = go * (18 * pulse(click, .14, .3, .6) - 6 * pulse(click, .55, .7, .9) + 2 * pulse(click, .84, .92, 1));
    const quiver = go * .55 * pulse(click, .24, .42, 1) * wave(click, .16);

    const lift = mix(play * tug + .7 * y * look - .3 * near * look, 0, hold) + spring;
    const squat = 2.4 * hold;
    const top = Math.max(1.2, 3 + lift + squat);
    const foot = 9 + Math.min(0, lift);
    const sway = 1.1 * x * look;
    set(stem, { d: `M${pt(12 + sway, top)}L${pt(12 + .25 * sway, foot)}` });
    set(head, { d: `M${pt(9 + sway - .2 * hold, top + 3 - .4 * hold)}L${pt(12 + sway, top)}L${pt(15 + sway + .2 * hold, top + 3 - .4 * hold)}` });

    const high = Math.min(17 - foot - 2.6, mix(4 + play * swell + 1.05 * near * look, 1.8, hold) + pop);
    const wide = mix(4 + .45 * play * swell, 3.5, hold) + .3 * pop;
    set(dome, { d: `M${pt(12 + wide, 17)}A${f(wide)} ${f(high)} 0 0 0 ${pt(12 - wide, 17)}` });

    for (const { side, node } of rays) {
      const ray = play * fan(side < 0 ? .39 : .55);
      const open = mix(ray, -14, hold) + flick;
      const angle = (side * (45 + open) + 11 * x * look) * rad;
      const outer = 10 + mix(.06 * ray, -.9, hold) + .05 * flick + .5 * near * look;
      const inner = 8 + .3 * hold;
      set(node, { d: `M${pt(12 + outer * Math.sin(angle), 17 - outer * Math.cos(angle))}L${pt(12 + inner * Math.sin(angle), 17 - inner * Math.cos(angle))}` });
    }
    set(leftStub, { d: `M2 ${f(17 + quiver)}h2` });
    set(rightStub, { d: `M20 ${f(17 - quiver)}h2` });
    set(ground, { d: `M22 21Q12 ${f(21 + 1.4 * quiver)} 2 21` });
  };
};

// CloudSun keeps the picnic weather secret. The sun leans out over its
// shoulder to wave a ray at a time, and Cloud shuffles across to hide it.
export const CloudSun: Drawing = root => {
  const sunArc = path(root, "M15.947 12.65a4 4 0 0 0-5.925-4.128");
  // Rays in the order they wave, left to right over the top.
  const rays = [-135, -90, -45, 0].map(angle => ({ angle, node: path(root, "") }));
  const cloud = path(root, "M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6");
  const arcStart = 9.35, arcEnd = -119.6;
  const onSun = (cx: number, cy: number, r: number, deg: number) => [cx + r * Math.cos(deg * rad), cy + r * Math.sin(deg * rad)];

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.4;

    const peek = pulse(beat, 0, .3, 1.05);
    const otherSide = pulse(beat, 1.45, 1.75, 2.15) - .3 * pulse(beat, 2.1, 2.25, 2.4);
    const shuffle = ramp(beat, .75, 1.1) - ramp(beat, 1.75, 2.3) + .43 * pulse(beat, 1.04, 1.2, 1.43);
    const puff = pulse(beat, .95, 1.25, 1.75);
    const burst = go * (pulse(click, 0, .12, .4) - .3 * pulse(click, .36, .5, .7));
    const bob = go * (.9 * pulse(click, .28, .46, .72) - .3 * pulse(click, .64, .8, .96));

    const sunX = mix(play * (.7 * peek - .4 * shuffle - 1.1 * otherSide) + .7 * x * look, -.3, hold) + .2 * burst;
    const sunY = mix(play * (-.9 * peek + .5 * shuffle - .6 * otherSide) + .6 * y * look - .2 * near * look, 1.7, hold) - 1.3 * burst;
    const reveal = mix(play * (18 * peek - 10 * shuffle + 22 * otherSide) + 14 * near * look, -22, hold) + 12 * burst;
    const cx = 12 + sunX, cy = 12 + sunY;
    const [s0, s1] = onSun(cx, cy, 4, arcStart + .45 * reveal), [e0, e1] = onSun(cx, cy, 4, arcEnd - .55 * reveal);
    const [r0, r1] = onSun(12, 12, 4, arcStart), [q0, q1] = onSun(12, 12, 4, arcEnd);
    set(sunArc, { d: `M${pt(15.947 + s0 - r0, 12.65 + s1 - r1)}A4 4 0 0 0 ${pt(10.022 + e0 - q0, 8.522 + e1 - q1)}` });

    rays.forEach(({ angle, node }, turn) => {
      const wave1 = pulse(beat, .18 + .14 * turn, .3 + .14 * turn, .6 + .14 * turn) - .8 * pulse(beat, 1.5 + .1 * (3 - turn), 1.62 + .1 * (3 - turn), 1.9 + .1 * (3 - turn));
      const turnBy = play * 10 * wave1 + 6 * x * look;
      const outer = 10 + mix(play * 1.1 * wave1 + .4 * near * look, 0, hold) + 1.6 * burst;
      const inner = 8 + 1.2 * hold + .3 * burst;
      const deg = angle + turnBy;
      const edge = (r: number) => [Math.min(22.9, Math.max(1.1, cx + r * Math.cos(deg * rad))), Math.min(22.9, Math.max(1.1, cy + r * Math.sin(deg * rad)))];
      const [ox, oy] = edge(outer), [ix, iy] = edge(Math.min(inner, outer - .5));
      set(node, { d: `M${pt(ox, oy)}L${pt(ix, iy)}` });
    });

    const slide = mix(play * (1.8 * shuffle - .6 * otherSide) + .7 * x * look, .2, hold);
    const swellBy = .105 * play * puff;
    pose(cloud, {
      x: slide, y: mix(.3 * y * look, .4, hold) + bob,
      sx: mix(1 + swellBy, 1.1, hold), sy: mix(1 + 1.3 * swellBy, .8, hold) - .05 * bob, cx: 9.5, cy: 22,
    });
  };
};

// CloudRain has aimed at the bucket under the skylight since October:
// gather, left, right, then the long middle one, and lean over to check.
export const CloudRain: Drawing = root => {
  const cloud = path(root, "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242");
  // Lucide order, with the order each streak lets go.
  const streaks = ([[16, 14, 20, 1], [8, 14, 20, 0], [12, 16, 22, 2]] as const).map(([sx, top, bottom, turn]) => ({ sx, top, bottom, turn, node: path(root, "") }));

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.9;

    // The breath is held across the loop seam so the first drop can start at once.
    const gather = beat < 1 ? 1 - ramp(beat, .05, .32) : ramp(beat, 1.42, 1.86);
    const lean = pulse(beat, .85, 1.12, 1.6) - .5 * pulse(beat, 1.5, 1.66, 1.86);
    // The cloud kicks up a little as each streak lets go.
    const recoil = pulse(beat, .22, .3, .46) + pulse(beat, .42, .5, .66) + 1.3 * pulse(beat, .62, .7, .9);
    const letGo = go * (pulse(click, 0, .1, .36) - .3 * pulse(click, .32, .46, .66));

    pose(cloud, {
      x: .8 * x * look + .4 * play * lean, y: .5 * y * look - .3 * near * look + play * (.2 * gather - .7 * recoil),
      turn: play * (9 * lean - 3 * gather) + 3 * x * look - 4 * letGo,
      sx: mix(1 - .08 * play * gather, 1.05, hold) + .03 * letGo, sy: mix(1 + .07 * play * gather, .86, hold) + .06 * letGo,
      cx: 12, cy: 12,
    });
    for (const { sx, top, bottom, turn, node } of streaks) {
      const start = .22 + .2 * turn;
      // Each streak falls away from the cloud and the next one re-forms behind it.
      const drop = pulse(beat, start, start + .2, start + .62) + .35 * pulse(beat, start + .58, start + .7, start + .9);
      const patter = go * (.8 * pulse(click, .38 + .1 * turn, .46 + .1 * turn, .6 + .1 * turn));
      const reach = (turn === 2 ? 1.2 : .9) * play * drop + .7 * clamp(y) * look + .3 * near * look;
      const head = mix(top + 3.4 * play * drop - .6 * play * gather + .4 * y * look, top - .6, hold) + 1.6 * patter + .6 * letGo;
      const tail = Math.min(22.9, mix(bottom + reach, top + 1.6, hold) + 2.6 * letGo + .6 * patter);
      const drift = .8 * x * look + play * (.9 * lean - .4 * gather) * (sx - 12) / 4;
      set(node, { d: `M${pt(sx + drift, Math.min(head, tail - .6))}L${pt(sx + drift - 1.1 * x * look, tail)}` });
    }
  };
};

// Wind turns over every loose form at two in the morning. Each gust unrolls
// its curl to flick a page and snaps it shut; the middle one always leads.
export const Wind: Drawing = root => {
  // Rest geometry: line height, curl centre x, radius, sweep and curl side.
  const gusts = ([[16, 14, 2, 216.87, -1, 2], [12, 19.5, 2.5, 233.13, 1, 0], [8, 11, 2, 216.87, 1, 1]] as const)
    .map(([level, end, r, span, side, order]) => ({ level, end, r, span, side, order, node: path(root, "") }));

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.7;
    const inhale = pulse(beat, 1.13, 1.43, 1.7);
    const flick = pulse(beat, .98, 1.1, 1.32);

    for (const { level, end, r, span, side, order, node } of gusts) {
      // The middle leads, then the top, then the bottom.
      const start = [0, .2, .36][order];
      const open = pulse(beat, start, start + .22, start + .62);
      const snap = pulse(beat, start + .56, start + .68, start + .95);
      const whip = go * (pulse(click, .08 * order, .12 + .08 * order, .4 + .08 * order));
      const wobble = go * (pulse(click, .34 + .08 * order, .46 + .08 * order, .66 + .08 * order) - .4 * pulse(click, .6 + .08 * order, .72 + .08 * order, .9 + .05 * order));
      // Gusts on the pointer's side reach further, the middle one furthest.
      const pull = order === 0 ? 1.3 : 1 - .6 * side * y;
      const late = (beat + 1.7 - 1.15 - .13 * order) % 1.7;
      const recoil = pulse(late, 0, .23, .51);
      const reach = look * pull * (.65 * near + 2.2 * x);
      const radius = Math.max(1.8, mix(r + play * (.25 * inhale - .25 * snap), r - .2, hold) - .2 * whip + .15 * wobble);
      const stretch = mix(play * (2.4 * open - 2.9 * inhale + 1.7 * recoil + (order === 1 ? 1.6 * flick : order === 0 ? -.8 * flick : 0)) + reach, -3.8, hold) + 2.8 * whip;
      const tip = Math.min(22.8 - radius, end + stretch);
      const sweep = Math.min(320, Math.max(70, mix(span + play * (-150 * open + 38 * snap + 55 * inhale - 118 * recoil - (order === 1 ? 90 : 0) * flick) - 45 * near * look, span - 12, hold) - 125 * whip + 45 * wobble));
      const lift = level + .65 * y * look + play * side * (.65 * recoil - .85 * open + .48 * snap);
      const cy = lift - side * radius;
      const angle = (side > 0 ? 90 - sweep : -90 + sweep) * rad;
      set(node, {
        d: `M${pt(tip + radius * Math.cos(angle), cy + radius * Math.sin(angle))}A${f(radius)} ${f(radius)} 0 ${sweep > 180 ? 1 : 0} ${side > 0 ? 1 : 0} ${pt(tip, lift)}H2`,
      });
    }
  };
};

const smallDrop = [[7, 16.3], [9.2, 16.3], [11, 14.47], [11, 12.25], [11, 11.09], [10.43, 9.99], [9.29, 9.06], [8.15, 8.13], [7.29, 6.75], [7, 5.3],
  [6.71, 6.75], [5.86, 8.14], [4.71, 9.06], [3.56, 9.98], [3, 11.1], [3, 12.25], [3, 14.47], [4.8, 16.3], [7, 16.3]] as const;

// Droplets are two blots off the same pen. The little sister hops ahead on
// her point, and the big one rolls after her, belly wobbling, a beat behind.
export const Droplets: Drawing = root => {
  const little = path(root, "");
  const big = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2;

    const hop = pulse(beat, .05, .25, .5);
    const land = pulse(beat, .44, .56, .74);
    const follow = pulse(beat, .35, .62, 1.15);
    const belly = pulse(beat, .6, .8, 1.45) * wave(beat - .6, .3);
    const rock = pulse(beat, 1.05, 1.3, 1.6) - .6 * pulse(beat, 1.55, 1.72, 1.9);
    const nudge = pulse(beat, 1.4, 1.62, 1.9) - .3 * pulse(beat, 1.86, 1.94, 2);
    const spring = go * (pulse(click, 0, .12, .38) - .35 * pulse(click, .34, .46, .62));
    const bounce = go * (pulse(click, .15, .3, .5) - .5 * pulse(click, .45, .6, .8));
    const jiggle = go * pulse(click, .4, .55, 1) * wave(click, .2);

    // The little drop tips its point toward the pointer and leans in after the hop.
    const tipX = look * 1.6 * x + play * (2.2 * rock - .6 * follow);
    const tipY = look * 1.1 * y;
    const sx = mix(1 - .1 * play * hop + .1 * play * land, 1.18, hold) - .12 * spring;
    const sy = mix(1 + .16 * play * hop - .12 * play * land, .72, hold) + .18 * spring;
    let dy = mix(-1.5 * play * hop, 0, hold) - 1.6 * spring;
    const dx = .7 * hold + .2 * x * look - .7 * play * nudge;
    const top = 16.3 - 11 * sy + tipY + dy;
    if (top < 1.3) dy += 1.3 - top;
    set(little, {
      d: "M" + smallDrop.map(([px, py], i) => {
        const weight = clamp((16.3 - py) / 11) ** 2;
        return (i && i % 3 === 1 ? "C" : i ? " " : "") + pt(7 + dx + (px - 7) * sx + tipX * weight, 16.3 + dy - (16.3 - py) * sy + tipY * weight);
      }).join(""),
    });

    const bigX = mix(1 + .05 * near * look + .05 * play * belly + .03 * play * nudge, 1.07, hold) + .04 * jiggle;
    const bigY = mix(1 + .04 * near * look + .03 * play * nudge, .86, hold) + .1 * bounce;
    const lean = play * (-1.4 * follow - 1.3 * nudge) + .7 * x * look;
    const at = (px: number, py: number) => {
      const weight = clamp((22 - py) / 19) ** 2;
      return pt(14 + (px - 14) * bigX + lean * weight, 22 - (22 - py) * bigY + .5 * y * look * weight);
    };
    set(big, {
      d: `M${at(12.56, 6.6)}A${f(11 * bigX)} ${f(11 * bigY)} 0 0 0 ${at(14, 3.02)}C${at(14.5, 5.52)} ${at(16, 7.92)} ${at(18, 9.52)}`
        + `C${at(20, 11.12)} ${at(21, 13.02)} ${at(21, 15.02)}A${f(6.98 * bigX)} ${f(6.98 * bigY)} 0 0 1 ${at(9.09, 19.99)}`,
    });
  };
};

// Coffee was hot at eleven and has been forgotten since. When a hand comes
// near, the steam stands up eager and the cup tips forward on its heel.
export const Coffee: Drawing = root => {
  const wisps = [6, 10, 14].map(at => ({ at, node: path(root, `M${at} 2v2`) }));
  const seat = part(root, "g");
  const tilt = part(seat, "g");
  const cup = path(tilt, "M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.5;

    const tip = pulse(beat, .18, .58, 1.02) - .55 * pulse(beat, .86, 1.06, 1.28) + .65 * pulse(beat, 1.13, 1.36, 1.64) - .35 * pulse(beat, 1.52, 1.72, 1.94) - .6 * pulse(beat, 1.95, 2.25, 2.5);
    const handleLag = -18 * pulse(beat, .55, 1.05, 1.65) + 10 * pulse(beat, 1.55, 1.85, 2.2) - 5 * pulse(beat, 2.1, 2.3, 2.5);
    const rock = go * (-4 * pulse(click, .08, .24, .48) + 2 * pulse(click, .42, .58, .76) - .6 * pulse(click, .72, .86, 1));
    const wag = go * (14 * pulse(click, .18, .34, .58) - 6 * pulse(click, .5, .66, .86));

    wisps.forEach(({ at, node }, turn) => {
      const sway = 2.15 * wave(beat, 2.5 / 3, -.12 * turn) * (.6 + .4 * pulse(beat, .2 + .25 * turn, .7 + .25 * turn, 1.5 + .25 * turn));
      const shoot = go * pulse(click, .04 + .08 * turn, .18 + .08 * turn, .5 + .08 * turn);
      const bend = play * sway + 1.5 * x * look;
      const stand = play * (.5 * pulse(beat, .3 + .1 * turn, .7 + .1 * turn, 1.3 + .1 * turn) + .7 * pulse(beat, 1.9 + .1 * turn, 2.2 + .08 * turn, 2.5)) + .7 * near * look - .35 * y * look;
      const high = Math.max(1.15, mix(2 - stand, 3.1, hold) - 1 * shoot);
      const low = 4 + .9 * shoot;
      set(node, { d: `M${pt(at, low)}Q${pt(at + .3 * bend, (low + high) / 2)} ${pt(at + bend, high)}` });
    });

    const turn = Math.max(-6, Math.min(5, play * 4.8 * tip + look * (1 - .8 * over) * (6 * x + 1.65 * near) + rock));
    // Tip forward on the heel that the cup tips toward.
    pose(tilt, { turn, cx: turn > 0 ? 17 : 3, cy: 21 });
    const sip = play * (pulse(beat, .28, .54, .81) - .56 * pulse(beat, .74, .96, 1.21));
    const settle = play * pulse((beat + .32) % 2.5, 0, .3, .6);
    pose(seat, { sx: 1 + .06 * hold - .05 * sip, sy: 1 - .1 * hold - .09 * sip - .09 * settle, cx: 10, cy: 21 });
    // Both joins stay on the wall. Only the far side of the handle yields.
    const mid = 12 + .11 * (play * handleLag - 6 * x * look + 9 * y * look + wag);
    const edge = 22 - .12 * turn - .55 * hold;
    const shoulder = 18 + .552285 * (edge - 18);
    set(cup, { d: `M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1H17h1C${pt(shoulder, 8)} ${pt(edge, mix(mid, 8, .552285))} ${pt(edge, mid)}C${pt(edge, mix(mid, 16, .552285))} ${pt(shoulder, 16)} 18 16H17` });
  };
};

// Flame was a whole stove once and now melts sealing wax on a candle stub.
// The tip licks at passing sleeves, the inner tongue rears, then it stands up straight.
export const Flame: Drawing = root => {
  const body = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.6;

    const lickHover = 2.3 * pulse(beat, .04, .22, .55) - 1.1 * pulse(beat, .9, 1.05, 1.3) + .5 * pulse(beat, 1.3, 1.42, 1.6);
    const rearHover = pulse(beat, .2, .42, .8) + .35 * pulse(beat, 1.08, 1.25, 1.5);
    const swayHover = -1.2 * pulse(beat, .2, .45, .85) + .5 * pulse(beat, .95, 1.15, 1.4);
    const standHover = .05 * pulse(beat, .7, .9, 1.15) - .03 * pulse(beat, 1.3, 1.45, 1.6);
    const leap = go * (pulse(click, 0, .14, .42) - .3 * pulse(click, .38, .52, .72));
    const flick = go * pulse(click, .08, .3, .74) * wave(click - .08, .24);
    const round = go * pulse(click, .45, .62, .9);

    const lick = mix(play * lickHover + 2 * x * look, 1.5, hold) + 1.6 * flick;
    const drop = mix(1.1 * y * look - .4 * near * look, .7, hold);
    const rear = mix(play * rearHover + .5 * near * look, -.3, hold);
    const sway = mix(play * swayHover - .5 * x * look, .4, hold);
    const sy = Math.min(1.08, mix(1 + play * standHover + .03 * near * look, .77, hold) + .1 * leap - .02 * round);
    const sx = mix(1, 1.14, hold) - .12 * leap + .07 * round;
    const at = (px: number, py: number, inner = 0) => {
      const height = (22 - py) / 19;
      const nx = 12 + (px - 12) * sx + lick * height ** 2.2 + sway * Math.sin(Math.PI * clamp(height)) - .9 * rear * inner;
      const ny = 22 - (22 - py) * sy + drop * height ** 3 - .7 * rear * inner;
      return pt(nx, ny);
    };
    const scoop = 2.5 * sx;
    set(body, {
      d: `M${at(12, 3)}Q${at(13, 7)} ${at(16, 9.5)}Q${at(19, 12)} ${at(19, 15)}A${f(7 * sx)} ${f(7 * sx)} 0 0 1 ${at(5, 15)}`
        + `A${f(5 * sx)} ${f(5 * sx)} 0 0 1 ${at(6, 12)}A${f(scoop)} ${f(scoop * (1 + .35 * clamp(rear)))} 0 0 0 ${at(11, 12, .3)}`
        + `C${at(11, 10, .6)} ${at(9.5, 9, 1)} ${at(9.5, 7, 1)}Q${at(9.5, 5, .7)} ${at(12, 3)}`,
    });
  };
};

const casing = (left: number, top: number, right: number, bottom: number, roof: number, floor: number, back: number) => {
  const mid = (left + right) / 2, middle = (top + bottom) / 2;
  return `M${pt(left + 2, top)}Q${pt(mid, top - roof)} ${pt(right - 2, top)}A2 2 0 0 1 ${pt(right, top + 2)}V${f(bottom - 2)}A2 2 0 0 1 ${pt(right - 2, bottom)}`
    + `Q${pt(mid, bottom + floor)} ${pt(left + 2, bottom)}A2 2 0 0 1 ${pt(left, bottom - 2)}Q${pt(left - back, middle)} ${pt(left, top + 2)}A2 2 0 0 1 ${pt(left + 2, top)}Z`;
};

// Battery belongs to the watchman's dim torch and believes it has plenty
// left. It puffs out its chest, pushes its cap out and taps it twice.
export const Battery: Drawing = root => {
  const cap = path(root, "M22 14v-4");
  const body = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.2;

    const puff = pulse(beat, 0, .35, .85) - .3 * pulse(beat, 1.92, 2.08, 2.2);
    const push = pulse(beat, .2, .45, .95);
    const sag = pulse(beat, .82, 1.18, 1.65);
    const taps = pulse(beat, 1.2, 1.28, 1.4) + pulse(beat, 1.46, 1.54, 1.68);
    const tremble = pulse(beat, 1.49, 1.78, 2.2) * wave(beat, .19);
    const pop = go * (pulse(click, 0, .1, .3) - .3 * pulse(click, .28, .4, .56));
    const bounce = go * (pulse(click, .12, .28, .55) - .3 * pulse(click, .5, .64, .82));
    const shiver = go * pulse(click, .45, .6, 1) * wave(click, .1);

    const rise = mix(play * (1 - .4 * sag) * puff + .6 * near * look, -.8, hold) + bounce;
    const top = 6 - .7 * rise + play * (.95 * sag - .56 * tremble);
    const bottom = 18 + .7 * rise - .1 * play * sag;
    const left = mix(2, 1.5, hold);
    const right = mix(18, 18.4, hold);
    const roof = mix(play * (1.4 * puff - 1.5 * sag + 1.55 * tremble) + 1.1 * clamp(-y) * look, 0, hold) + .6 * shiver + .8 * bounce;
    const floor = mix(play * 1.1 * puff + 1.1 * clamp(y) * look, -.3, hold) + .4 * bounce;
    const back = 1.1 * clamp(-x) * look + .4 * play * puff;
    set(body, { d: casing(left, top, right, bottom, roof, floor, back) });

    const out = Math.min(22.8, Math.max(right + 2.5, mix(22 + play * (.7 * push - 1.1 * taps) + look * (.4 * near + .4 * clamp(x)), 20.9, hold) + .8 * pop));
    const half = mix(2 + play * (.5 * push + .3 * tremble) + .3 * near * look, 1.1, hold) + .5 * pop;
    set(cap, { d: `M${pt(out, 12 + half + .3 * y * look)}V${f(12 - half + .3 * y * look)}` });
  };
};

// BatteryCharging fizzes by the skirting board through its supper. The bolt
// jigs foot to foot, the jacket halves part and clap, and the cap ticks behind.
export const BatteryCharging: Drawing = root => {
  const bolt = path(root, "m11 7-3 5h4l-3 5");
  const right = path(root, "M14.856 6H16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.935");
  const cap = path(root, "M22 14v-4");
  const left = path(root, "M5.14 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2.936");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.5;

    const kink = pulse(beat, 0, .15, .5) + .8 * pulse(beat, .95, 1.08, 1.35);
    const jig = wave(beat, .75) * (.55 + .45 * pulse(beat, .1, .6, 1.4));
    const part1 = pulse(beat, .28, .48, .72) - .45 * pulse(beat, .68, .78, .92) + .55 * pulse(beat, 1.15, 1.31, 1.5) - .62 * pulse((beat + .16) % 1.5, 0, .19, .36);
    const tick = pulse(beat, .84, .9, 1.02) + .6 * pulse(beat, 1.06, 1.12, 1.26);
    const snapTop = go * (pulse(click, 0, .1, .34) - .25 * pulse(click, .3, .42, .6));
    const snapFoot = go * (pulse(click, .08, .18, .42) - .25 * pulse(click, .38, .5, .68));
    const spring = go * (pulse(click, .05, .2, .48) - .3 * pulse(click, .44, .58, .78));
    const kick = go * (pulse(click, .15, .25, .45) - .4 * pulse(click, .42, .52, .66));

    const spread = mix(play * .9 * part1 + .5 * near * look, -.8, hold) + 1.1 * spring;
    pose(left, { x: -Math.min(.9, spread) });
    pose(right, { x: Math.min(1.2, spread) });
    const sharp = mix(play * 1.3 * kink + .3 * near * look, .9, hold);
    const step = play * 1.3 * jig;
    const reach = 1.3 * x * look;
    const crouch = 2 * hold;
    const knee = .8 * y * look;
    set(bolt, {
      d: `M${pt(11 + step + reach, 7 + crouch - 1.6 * snapTop - .4 * near * look)}L${pt(8 - sharp + .3 * reach, 12 + knee)}`
        + `H${f(12 + sharp + .3 * reach)}L${pt(9 - step - .3 * reach, 17 - crouch + 1.5 * snapFoot)}`,
    });
    const out = Math.min(22.8, 22 + mix(play * -.9 * tick + .3 * near * look, -.3, hold) + .7 * kick);
    set(cap, { d: `M${f(out)} 14v-4` });
  };
};

// Power ends every shift and looks along the room before it lets anything go
// dark: the collar opens, the stem leans out for a last look, then drops home.
export const Power: Drawing = root => {
  const stem = path(root, "M12 2v10");
  const ring = path(root, "M18.4 6.6a9 9 0 1 1-12.77.04");
  const onRing = (deg: number) => [12 + 9 * Math.cos(deg * rad), 13 + 9 * Math.sin(deg * rad)];
  const [restStartX, restStartY] = onRing(-45), [restEndX, restEndY] = onRing(225);

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.6;

    const opening = pulse(beat, 0, .3, 1.55) - .7 * pulse(beat, 1.7, 1.86, 2.08) - .5 * pulse(beat, 2.2, 2.34, 2.56);
    const rise = pulse(beat, .15, .42, 1.7) - .8 * pulse(beat, 1.66, 1.8, 2) + .5 * pulse(beat, 1.96, 2.08, 2.26) - .6 * pulse(beat, 2.22, 2.36, 2.6);
    const glance = pulse(beat, .3, .5, .82) - pulse(beat, .78, 1.02, 1.3) + .6 * pulse(beat, 1.26, 1.42, 1.62);
    const settle = pulse(beat, 2.05, 2.25, 2.6) - .4 * pulse(beat, 0, .1, .3);
    const jump = go * (pulse(click, 0, .1, .36) - .25 * pulse(click, .32, .46, .64));
    const notch = go * (14 * pulse(click, .1, .28, .55) - 6 * pulse(click, .48, .62, .8) + 2 * pulse(click, .75, .87, 1));

    const check = pulse(beat, 1.51, 1.78, 2.09) - pulse(beat, 1.99, 2.22, 2.53);
    const gap = mix(45 + play * 25 * opening + 13 * near * look, 22, hold);
    pose(ring, { sy: 1 - .16 * hold + play * .09 * rise, cy: 17 });
    const center = -90 + 14 * x * look + play * (10 * settle - 12 * check) + notch;
    const [sx, sy] = onRing(center + gap), [ex, ey] = onRing(center - gap + 360);
    set(ring, { d: `M${pt(18.4 + sx - restStartX, 6.6 + sy - restStartY)}A9 9 0 1 1 ${pt(5.63 + ex - restEndX, 6.64 + ey - restEndY)}` });

    const lean = play * (2.8 * glance - 2.6 * check) + 1.7 * x * look;
    const lift = play * (1.35 * rise - 1.7 * check * check) + look * (1.05 * near - .45 * y) + jump;
    const top = Math.max(1.15, 2 - lift + 3.5 * hold);
    const foot = 12 - 1.4 * lift - 1.6 * jump + 3 * hold;
    set(stem, { d: `M${pt(12 + lean, top)}L${pt(12 + .2 * lean, foot)}` });
  };
};
