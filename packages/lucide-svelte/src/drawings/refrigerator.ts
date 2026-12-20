import { carryHover, clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Hover weight that survives a click without flashing the loop back in.
function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// A decaying shake that is zero at both ends of the release.
function ring(click: number, cycles: number) {
  return Math.sin(2 * Math.PI * cycles * click) * (1 - click) * ramp(click, 0, .08);
}

// Early payoff with a smaller settling beat, zero at both ends of the release.
function pop(click: number) {
  return pulse(click, 0, .13, .34) - .35 * pulse(click, .34, .48, .7);
}

// The same reply starting a little later, for the part that answers the leader.
const late = (click: number, delay: number) => pop(clamp((click - delay) / (1 - delay)));

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pt = (px: number, py: number) => `${r3(px)} ${r3(py)}`;
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;
const rad = (deg: number) => deg * Math.PI / 180;
const A = Math.SQRT1_2;

function spin(px: number, py: number, cx: number, cy: number, deg: number): [number, number] {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return [cx + (px - cx) * c - (py - cy) * s, cy + (px - cx) * s + (py - cy) * c];
}

type Seg = { c: string; v: number[]; from: [number, number] };
type Move = (px: number, py: number) => [number, number];

// Parse a Lucide path into absolute M, L, C, A and Z segments so its points can be moved.
function absolute(d: string) {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
  const segs: Seg[] = [];
  let i = 0, cmd = "", px = 0, py = 0, sx = 0, sy = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    const ox = rel ? px : 0, oy = rel ? py : 0, from: [number, number] = [px, py];
    if (C === "Z") { segs.push({ c: "Z", v: [], from }); px = sx; py = sy; continue; }
    if (C === "M") { px = ox + num(); py = oy + num(); sx = px; sy = py; segs.push({ c: "M", v: [px, py], from }); cmd = rel ? "l" : "L"; continue; }
    if (C === "L") { px = ox + num(); py = oy + num(); segs.push({ c: "L", v: [px, py], from }); continue; }
    if (C === "H") { px = (rel ? px : 0) + num(); segs.push({ c: "L", v: [px, py], from }); continue; }
    if (C === "V") { py = (rel ? py : 0) + num(); segs.push({ c: "L", v: [px, py], from }); continue; }
    if (C === "C" || C === "S") {
      // S reflects the previous control point, so store it as a full cubic.
      const prev = segs[segs.length - 1];
      const head = C === "S" ? (prev?.c === "C" ? [2 * px - prev.v[2], 2 * py - prev.v[3]] : [px, py]) : [ox + num(), oy + num()];
      const v = [...head, ox + num(), oy + num(), ox + num(), oy + num()];
      px = v[4]; py = v[5]; segs.push({ c: "C", v, from }); continue;
    }
    if (C === "A") {
      const v = [num(), num(), num(), num(), num(), ox + num(), oy + num()];
      px = v[5]; py = v[6]; segs.push({ c: "A", v, from }); continue;
    }
    throw new Error(`Unsupported path command ${cmd}`);
  }
  return segs;
}

// Move every point. Arc radii follow their chord so a bend never balloons a corner.
function warp(segs: Seg[], move: Move) {
  let d = "";
  for (const { c, v, from } of segs) {
    if (c === "Z") d += "Z";
    else if (c === "A") {
      const a = move(...from), b = move(v[5], v[6]);
      const was = Math.hypot(v[5] - from[0], v[6] - from[1]) || 1, f = Math.hypot(b[0] - a[0], b[1] - a[1]) / was;
      d += `A${r3(v[0] * f)} ${r3(v[1] * f)} ${v[2]} ${v[3]} ${v[4]} ${pt(...b)}`;
    } else {
      const out: string[] = [];
      for (let j = 0; j < v.length; j += 2) out.push(pt(...move(v[j], v[j + 1])));
      d += c + out.join(" ");
    }
  }
  return d;
}

// Like warp, but straight edges (including the closing Z edge) bow with a nonlinear
// move: each becomes a quadratic through its moved midpoint, so ticks rooted on an
// edge never poke through it.
function bend(segs: Seg[], move: Move) {
  let d = "", start: [number, number] = [0, 0];
  const curve = (a: [number, number], b: [number, number]) => {
    const [mx, my] = move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), [ax, ay] = move(...a), [bx, by] = move(...b);
    return `Q${pt(2 * mx - (ax + bx) / 2, 2 * my - (ay + by) / 2)} ${pt(bx, by)}`;
  };
  for (const seg of segs) {
    if (seg.c === "M") start = [seg.v[0], seg.v[1]];
    if (seg.c === "L") d += curve(seg.from, [seg.v[0], seg.v[1]]);
    else if (seg.c === "Z") d += (Math.hypot(seg.from[0] - start[0], seg.from[1] - start[1]) > .01 ? curve(seg.from, start) : "") + "Z";
    else d += warp([seg], move);
  }
  return d;
}

const line = (move: Move, ax: number, ay: number, bx: number, by: number) => `M${pt(...move(ax, ay))}L${pt(...move(bx, by))}`;

const FRIDGE = absolute("M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z");

export const Refrigerator: Drawing = root => {
  const body = path(root, "");
  const shelf = path(root, "");
  const handle = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const rattle = free * ring(click, 3.5);
    const jump = free * pop(click);
    const bounce = free * late(click, .1);
    // At night the door cracks open to check the light, then eases shut while the motor hums on.
    const door = (1 - hold) * .3 * near + h * (.62 - .62 * wave(t, 2.4, .25));
    const hum = h * wave(t, .6);
    const slide = .8 * h * wave(t, 2.4, .05) - 1.3 * bounce + .4 * y;
    const jiggle = .5 * h * wave(t, .48, .1) + .9 * rattle;
    const move: Move = (px, py) => {
      const s = clamp((px - 7) / 12) ** 2, up = (22 - py) / 20;
      // The door side swings out and foreshortens while the hinge side stays put.
      let X = px + 2.2 * door * s + (.9 * x) * up + .3 * x;
      let Y = py + .1 * door * (12 - py) * s - (.45 * hum + 1.3 * jump) * clamp((12 - py) / 10) + .5 * y * up;
      X = 12 + (X - 12) * (1 - .1 * hold);
      Y = 22 - (22 - Y) * (1 - .09 * hold);
      return [X, Y];
    };
    set(body, { d: warp(FRIDGE, move) });
    set(shelf, { d: line(move, 5, 10 + slide, 19, 10 + slide) });
    const hx = 15 + .5 * x, lean = rad(9 * rattle);
    set(handle, { d: line(move, hx - 3 * Math.sin(lean), 7 + jiggle, hx + 3 * Math.sin(lean), 13 + jiggle) });
  };
};

const RIBBON = [
  "M12 11.22C11 9.997 10 9 10 8a2 2 0 0 1 4 0c0 1-.998 2.002-2.01 3.22",
  "m12 18 2.57-3.5",
  "M6.243 9.016a7 7 0 0 1 11.507-.009",
  "M9.35 14.53 12 11.22",
  "M9.35 14.53C7.728 12.246 6 10.221 6 7a6 5 0 0 1 12 0c-.005 3.22-1.778 5.235-3.43 7.5l3.557 4.527a1 1 0 0 1-.203 1.43l-1.894 1.36a1 1 0 0 1-1.384-.215L12 18l-2.679 3.593a1 1 0 0 1-1.39.213l-1.865-1.353a1 1 0 0 1-.203-1.422z"
].map(absolute);

export const Ribbon: Drawing = root => {
  const strokes = RIBBON.map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const kick = free * pop(click);
    const bob = free * late(click, .1);
    const flick = free * ring(click, 3);
    // The left tail crosses in first and the right answers a beat later, like shifting feet.
    const left = 1.1 * h * wave(t, 2.2) + .35 * hold - 1.4 * kick;
    const right = 1.1 * h * wave(t, 2.2, -.16) + .35 * hold - 1.4 * kick;
    const tilt = 8 * x + 9 * h * wave(t, 2.2, .2) + 7 * flick;
    const flutter = h * wave(t, 2.2 / 3, .1) + 1.2 * flick;
    const move: Move = (px, py) => {
      const top = ramp(py, 13, 6), low = clamp((py - 11) / 10);
      const side = clamp((12 - px) / 4) * left + clamp((px - 12) / 4) * right;
      let X = px - (px - 12) * low * .22 * side;
      let Y = py + .55 * flutter * clamp((py - 18) / 3) * (px - 12) / 6;
      X = 12 + (X - 12) * (1 - .14 * hold * top);
      Y += (.6 * hold - 1.5 * bob - .5 * near) * top;
      [X, Y] = spin(X, Y, 12, 12, tilt * top);
      return [X + .7 * x, Y + .6 * y];
    };
    RIBBON.forEach((segs, i) => set(strokes[i], { d: warp(segs, move) }));
  };
};

const FIN_A = absolute("M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05");
const FIN_B = absolute("M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5");
const FLAME = absolute("M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09");

export const Rocket: Drawing = root => {
  const ship = part(root, "g");
  path(ship, "M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z");
  const finA = path(ship, "");
  const finB = path(ship, "");
  // The exhaust turns with the ship but trails its travel, so the curl stretches behind.
  const exhaust = part(root, "g");
  const flame = path(exhaust, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const p = phase(t, 2.4);
    const lunge = free * pop(click);
    const wobble = free * ring(click, 2.5);
    const flare = free * pulse(click, 0, .1, .55);
    // Three, two... then it forgets the countdown and glances about the ceiling.
    const count = h * (pulse(p, 0, .06, .16) + .75 * pulse(p, .16, .22, .32) + .45 * pulse(p, .32, .37, .46));
    const look = h * Math.sin(2 * Math.PI * (p - .45) / .55) * pulse(p, .45, .72, 1);
    const along = 1.2 * count - 1.4 * hold + 1.3 * lunge + .3 * near * free;
    const dx = A * along + .5 * x, dy = -A * along + .5 * y;
    const turn = 5 * (x + y) - 5 * near * free + 6 * look + 3 * count * wave(t, .15) + 4 * wobble;
    pose(ship, { x: dx, y: dy, turn, cx: 12, cy: 12 });
    pose(exhaust, { x: .8 * dx, y: .8 * dy, turn, cx: 12, cy: 12 });
    // The fins waggle in turn, hinged on the body, and sweep back while it coils or lunges.
    const wag = h * wave(t, .6) + 2 * wobble;
    const tuck = .22 * hold + .15 * lunge;
    const fin = (segs: Seg[], ax: number, ay: number, ux: number, uy: number, nx: number, ny: number, amount: number) =>
      warp(segs, (px, py) => {
        const dist = (px - ax) * nx + (py - ay) * ny, o = clamp(dist / 4.5);
        return [px + ux * amount * o - nx * tuck * dist, py + uy * amount * o - ny * tuck * dist];
      });
    set(finA, { d: fin(FIN_A, 9, 12, .452, -.892, -.892, -.452, .7 * wag - .4 * hold) });
    set(finB, { d: fin(FIN_B, 12, 15, .894, -.447, .447, .894, -.7 * wag - .4 * hold) });
    // The flame curl stretches away from the tail, flickering, and flares on launch.
    const flicker = h * (.6 * wave(t, .4) + .4 * wave(t, .48, .3));
    const reach = 1 + .25 * flicker + .45 * count + .7 * flare - .35 * hold;
    const width = 1 + .1 * flicker + .1 * flare - .12 * hold;
    const wag2 = .35 * h * wave(t, .3, .2);
    set(flame, {
      d: warp(FLAME, (px, py) => {
        const vx = px - 6.5, vy = py - 17.5;
        const a = (-vx + vy) * A, b = (vx + vy) * A;
        return [6.5 + A * (-a * reach + b * width) + wag2 * A * a / 4, 17.5 + A * (a * reach + b * width) + wag2 * A * a / 4];
      })
    });
  };
};

const RULER = absolute("M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z");
const TICKS = [[8.5, 6.5], [11.5, 9.5], [14.5, 12.5], [17.5, 15.5]];

export const Ruler: Drawing = root => {
  const body = path(root, "");
  const ticks = TICKS.map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const spring = free * pop(click);
    const shiver = free * ring(click, 4);
    const p = phase(t, 2.4);
    // Every birthday: a quick notch up toward the top, then a slow guilty slide back.
    const notch = h * (ramp(p, .04, .18) - ramp(p, .24, .97));
    const along = (x + y) * A;
    const slide = -1.2 * notch + .6 * along - .4 * near * free;
    const side = .5 * (x - y) * A + .35 * h * wave(t, .8, .1);
    const bow = 1.4 * hold - 1.8 * spring;
    const move: Move = (px, py) => {
      const s = ((px - 12) + (py - 12)) * A / 13;
      // The end facing you edges further forward than the far end follows.
      const n = side - bow * (1 - s * s), m = slide + .8 * along * s;
      return [px + A * (m + n), py + A * (m - n)];
    };
    set(body, { d: bend(RULER, move) });
    TICKS.forEach(([ix, iy], i) => {
      // Ticks reach inward from the edge one after another, as if counting off the years.
      const grow = 1.3 * h * (.5 + .5 * wave(t, .8, -.14 * i)) + .7 * shiver * (i % 2 ? -1 : 1) - .2 * hold;
      const k = 1 + grow / 2;
      set(ticks[i], { d: line(move, ix + 2 - 2 * k, iy - 2 + 2 * k, ix + 2, iy - 2) });
    });
  };
};

const HULL = "M7 22a4 4 0 0 1-4-4 1 1 0 0 1 1-1h16a1 1 0 0 1 1 1 4 4 0 0 1-4 4z";

export const Sailboat: Drawing = root => {
  const rig = part(root, "g");
  path(rig, "M10 2v15");
  const sail = path(rig, "");
  const hull = path(root, HULL);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const fill = free * pop(click);
    const snap = free * ring(click, 2);
    const bob = free * late(click, .12);
    // The draught fills the sail, the mast heels over, and the hull rocks a beat behind.
    const belly = .9 * near * free + h * (.8 + .8 * wave(t, 2.4, .1) + .35 * wave(t, .6, .2)) - 1 * hold + 2.4 * fill;
    const heel = 4 * x + 7 * h * wave(t, 2.4) + 5 * snap + 3 * fill;
    const rock = 2 * x + 4 * h * wave(t, 2.4, -.13) - 3 * snap;
    const sink = .9 * hold + .4 * y - .9 * bob + .45 * h * wave(t, 1.2, .3);
    pose(hull, { x: .3 * x, y: sink, turn: rock, cx: 12, cy: 19.5 });
    // Keep the mast stepped in the hull as both move.
    const [bx, by] = spin(10, 17, 12, 19.5, rock);
    pose(rig, { x: bx - 10 + .3 * x, y: by - 17 + sink, turn: heel, cx: 10, cy: 17 });
    const cx = 15.669 + 1.338 * belly, cy = 6.757 - 1.486 * belly;
    set(sail, { d: `M9.159 2.46a1 1 0 0 1 1.521-.193Q${pt(cx, cy)} 20.657 11.247A1 1 0 0 1 20 13H4a1 1 0 0 1-.824-1.567z` });
  };
};

const LEAVES = absolute("M19.496 12a2.5 2.5 0 0 0 .399-2.214A2 2 0 0 0 20.32 6.5 2 2 0 0 0 19 3a2 2 0 0 0-1.5.68 2 2 0 0 0-3.287.424 2.5 2.5 0 0 0-3.189 2.06A3 3 0 0 0 12 12l4-4");
const LEAF = absolute("M9.85 6.907A3.5 3.5 0 0 0 5.05 12");

export const Salad: Drawing = root => {
  const dish = part(root, "g");
  path(dish, "M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z");
  const right = path(dish, "");
  const left = path(dish, "");
  const foot = path(root, "M7 21h10");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const fluff = free * pop(click);
    const toss = free * ring(click, 2.5);
    // Leaves bend from the rim, the big bunch first and the lone leaf after, like a hedge in a gust.
    const leaves = (segs: Seg[], cx: number, turn: number, rise: number) =>
      warp(segs, (px, py) => {
        const up = clamp((12 - py) / 8);
        return spin(px, 12 - (12 - py) * rise, cx, 12, turn * up);
      });
    const p = phase(t, 2.2);
    const tossR = h * (pulse(p, 0, .12, .38) - .4 * pulse(p, .38, .48, .62));
    const tossL = h * (pulse(p, .26, .38, .64) - .4 * pulse(p, .64, .74, .9));
    const rustle = h * wave(t, .55);
    const rise = 1 + .12 * near * free - .3 * hold + .35 * fluff;
    set(right, { d: leaves(LEAVES, 15, 8 * x + 15 * tossR + 4 * rustle + 9 * toss, rise + .18 * tossR) });
    set(left, { d: leaves(LEAF, 6.5, 6 * x - 18 * tossL - 4 * rustle - 9 * toss, rise + .14 * tossL) });
    const rock = h * wave(t, 2.2, .6);
    pose(dish, { x: .3 * x + .4 * rock, y: .35 * y, turn: 4 * rock + 2 * x, cx: 12, cy: 21 });
    pose(foot, { x: .2 * x - .8 * rock, y: .2 * y });
  };
};

const CRUST = absolute("m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777");
const FILLING = absolute("m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2");

export const Sandwich: Drawing = root => {
  const crust = path(root, "");
  path(root, "M3 11h18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z");
  const base = part(root, "g");
  path(base, "M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25");
  path(base, "M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9");
  const filling = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const jiggle = free * ring(click, 3);
    // The lid lifts on its left hinge to air the filling, then the cheese is counted twice over.
    const open = h * (.5 - .5 * wave(t, 2.2, .25));
    const clap = free * pulse(click, .16, .26, .46);
    const turn = -(4 * near * free + 12 * open + 3 * (.35 * h + open) * wave(t, .55)) - 9 * free * pulse(click, 0, .08, .2) + 1.5 * clap;
    const flat = .24 * hold + .18 * clap;
    set(crust, {
      d: warp(CRUST, (px, py) => {
        const [X, Y] = spin(px, 11.22 - (11.22 - py) * (1 - flat), 2.37, 11.22, turn);
        return [X + .4 * x, Y + .35 * y - .5 * near * free];
      })
    });
    const count = 1.2 * h * wave(t, 2.2 / 3, .1);
    set(filling, {
      d: warp(FILLING, (px, py) => [px + .9 * count + .5 * x + .9 * jiggle, 15 + (py - 15) * (1 - .25 * hold + .2 * clap) + .2 * y])
    });
    pose(base, { x: .2 * x, y: .25 * y, turn: 4 * h * wave(t, 2.2, -.12) - 2 * jiggle, cx: 12, cy: 17 });
  };
};

const PANEL_A = absolute("m13.5 6.5-3.148-3.148a1.205 1.205 0 0 0-1.704 0L6.352 5.648a1.205 1.205 0 0 0 0 1.704L9.5 10.5");
const PANEL_B = absolute("m17.5 10.5 3.148 3.148a1.205 1.205 0 0 1 0 1.704l-2.296 2.296a1.205 1.205 0 0 1-1.704 0L13.5 14.5");

export const Satellite: Drawing = root => {
  const craft = part(root, "g");
  const panelA = path(craft, "");
  path(craft, "M16.5 7.5 19 5");
  const panelB = path(craft, "");
  path(craft, "M9.352 10.648a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l4.296-4.296a1.205 1.205 0 0 0 0-1.704l-2.296-2.296a1.205 1.205 0 0 0-1.704 0z");
  const arc = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const fling = free * pop(click);
    const wobble = free * ring(click, 2);
    const p = phase(t, 2.4);
    // Panels flap one after the other, foreshortening on their hinge line like wings.
    const spread = (offset: number) => .12 * near * free + .3 * h * wave(t, 1.2, offset) - .42 * hold + .35 * fling;
    const panel = (segs: Seg[], sum: number, out: number, offset: number) => {
      const k = spread(offset), sweep = .18 * h * wave(t, 1.2, offset + .25);
      return warp(segs, (px, py) => {
        const o = Math.max(0, out * (px + py - sum) * A);
        return [px + out * A * o * k + A * o * sweep, py + out * A * o * k - A * o * sweep];
      });
    };
    set(panelA, { d: panel(PANEL_A, 20, -1, 0) });
    set(panelB, { d: panel(PANEL_B, 28, 1, .5) });
    pose(craft, { x: .45 * x, y: .45 * y, turn: 6 * x - 3 * y + 7 * h * wave(t, 2.4, .1) + 6 * wobble, cx: 13.5, cy: 10.5 });
    // Once a lap the signal arc swells toward the craft, as if a ping had just landed.
    const ping = h * pulse(p, .5, .62, .92);
    const r = 6 + 1.1 * ping - .7 * hold + 1.4 * free * late(click, .08) + .3 * near * free;
    const ox = 3 + .35 * x, oy = 21 + .35 * y;
    set(arc, { d: `M${pt(ox + r, oy)}A${r3(r)} ${r3(r)} 0 0 0 ${pt(ox, oy - r)}` });
  };
};

const FRAME = absolute("M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7");

export const Scaling: Drawing = root => {
  const frame = path(root, "");
  const corner = path(root, "");
  const head = path(root, "");
  const shaft = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const shoot = free * pop(click);
    const bounce = free * late(click, .12);
    // The arrow tugs the far corner outward and the frame leans after it a beat late.
    const tug = h * (.5 - .5 * wave(t, 2.2, .25));
    const follow = h * (.5 - .5 * wave(t, 2.2, .15));
    // Between big tugs the head keeps testing the corner with little nudges.
    const nudge = h * wave(t, 2.2 / 3, .1);
    const gaze = (x - y) * A;
    const d = .5 * near * free + .5 * gaze + .6 * nudge + 1.4 * tug - 1.1 * hold + 1.9 * shoot;
    const tail = .5 * tug + .3 * shoot - .3 * hold;
    const arm = 5 * (1 + .06 * nudge + .16 * tug + .2 * shoot - .1 * hold);
    const ox = .3 * x, oy = .3 * y;
    const k = 1 + .045 * follow + .02 * h * wave(t, 2.2 / 3, -.1) - .08 * hold + .07 * bounce;
    set(frame, {
      d: warp(FRAME, (px, py) => {
        const w = clamp((px - py) / 9), pull = .9 * follow + .35 * h * wave(t, 2.2 / 3, -.05) + .3 * gaze;
        return [12 + (px - 12) * k + A * pull * w + ox, 12 + (py - 12) * k - A * pull * w + oy];
      })
    });
    const hx = 21 + A * d + ox, hy = 3 - A * d + oy;
    const tx = 9 - A * tail + ox, ty = 15 + A * tail + oy;
    set(head, { d: `M${pt(hx - arm, hy)}H${r3(hx)}V${r3(hy + arm)}` });
    set(shaft, { d: `M${pt(hx, hy)}L${pt(tx, ty)}` });
    set(corner, { d: `M${pt(tx + 5, ty)}H${r3(tx)}V${r3(ty - 5)}` });
  };
};

export const Scissors: Drawing = root => {
  const pair = part(root, "g");
  const bladeA = part(pair, "g");
  const ringA = part(bladeA, "circle", { cx: 6, cy: 18, r: 3 });
  path(bladeA, "M20 4 8.12 15.88");
  const bladeB = part(pair, "g");
  const ringB = part(bladeB, "circle", { cx: 6, cy: 6, r: 3 });
  path(bladeB, "M8.12 8.12 12 12");
  path(bladeB, "M14.8 14.8 20 20");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const p = phase(t, 1.8);
    // One-two-three: a big snip on the downbeat and two lighter ones, in waltz time.
    const snip = h * (pulse(p, 0, .1, .3) + .55 * pulse(p, .333, .43, .62) + .55 * pulse(p, .667, .76, .95));
    const open = 4 * near * free + 3 * h - 14 * snip - 12 * hold + 10 * free * pop(click) + 3 * free * ring(click, 2.5);
    pose(bladeA, { turn: -open });
    pose(bladeB, { turn: open });
    // The finger rings roll a little on each beat while the pivot sways with the dance.
    const roll = .4 * h * wave(t, .6, .15);
    set(ringA, { cx: r3(6 + A * roll), cy: r3(18 + A * roll) });
    set(ringB, { cx: r3(6 - A * roll), cy: r3(6 + A * roll) });
    const sway = h * wave(t, 1.8, .1);
    pose(pair, { x: .6 * x + .5 * sway, y: .5 * y, turn: 7 * y + 3 * sway });
  };
};
