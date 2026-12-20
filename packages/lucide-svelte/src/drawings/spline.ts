import { carryHover, clamp, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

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
const lateRing = (click: number, delay: number, cycles: number) => ring(clamp((click - delay) / (1 - delay)), cycles);

// A periodic phase in [0,1). Every profile built on it returns to its start value.
const frac = (u: number) => (u % 1 + 1) % 1;

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pt = (px: number, py: number) => `${r3(px)} ${r3(py)}`;
const rad = (deg: number) => deg * Math.PI / 180;
const S = Math.SQRT1_2;

function spin(px: number, py: number, cx: number, cy: number, deg: number): [number, number] {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return [cx + (px - cx) * c - (py - cy) * s, cy + (px - cx) * s + (py - cy) * c];
}

type Seg = { c: string; v: number[]; from: [number, number] };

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
      // A smooth curve reflects the previous control point, so store it as a plain cubic.
      const last = segs[segs.length - 1];
      const lead = C === "S" ? (last?.c === "C" ? [2 * px - last.v[2], 2 * py - last.v[3]] : [px, py]) : [ox + num(), oy + num()];
      const v = [...lead, ox + num(), oy + num(), ox + num(), oy + num()];
      px = v[4]; py = v[5]; segs.push({ c: "C", v, from }); continue;
    }
    if (C === "A") {
      // Arc flags may be packed together, as in "0 1 1-4 0".
      const v = [num(), num(), num()];
      for (let f = 0; f < 2; f++) {
        const tok = tokens[i];
        if (tok.length > 1 && /^[01]/.test(tok) && !tok.includes(".")) { v.push(Number(tok[0])); tokens[i] = tok.slice(1); }
        else v.push(num());
      }
      v.push(ox + num(), oy + num());
      px = v[5]; py = v[6]; segs.push({ c: "A", v, from }); continue;
    }
    throw new Error(`Unsupported path command ${cmd}`);
  }
  return segs;
}

// Move every point. Arc radii follow their chord so a bend never balloons a corner.
function warp(segs: Seg[], move: (px: number, py: number) => [number, number]) {
  let d = "";
  for (const { c, v, from } of segs) {
    if (c === "Z") d += "Z";
    else if (c === "A") {
      const a = move(...from), b = move(v[5], v[6]);
      const was = Math.hypot(v[5] - from[0], v[6] - from[1]) || 1, now = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // A half-turn stays a half-turn, with its radius just under half the chord.
      const r = was >= 1.998 * v[0] ? now / 2 - .01 : v[0] * now / was;
      d += `A${r3(r)} ${r3(r)} ${v[2]} ${v[3]} ${v[4]} ${pt(...b)}`;
    } else {
      const out: string[] = [];
      for (let j = 0; j < v.length; j += 2) out.push(pt(...move(v[j], v[j + 1])));
      d += c + out.join(" ");
    }
  }
  return d;
}

// The tightrope walker's rope. She bows it, bounces it and pulls it taut between her pegs.
export const Spline: Drawing = root => {
  const rope = path(root, "M5 17A12 12 0 0 1 17 5");
  const top = part(root, "circle", { cx: 19, cy: 5, r: 2 });
  const low = part(root, "circle", { cx: 5, cy: 19, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold, P = 2.2;
    const twang = free * ring(click, 3.5), jiggle = free * lateRing(click, .08, 4), jolt = free * pop(click);
    // Along the rope, positive toward the top peg. The peg farther from the pointer perks up.
    const along = (x - y) * S;
    const perkT = near * (.3 + .9 * clamp(-along)), perkL = near * (.3 + .9 * clamp(along));
    // Her steps travel along the rope while it sags under them, with a small bounce per footfall.
    const swing = h * 1.3 * wave(t, P, .25);
    const sag = h * (.3 + .32 * wave(t, P) + .16 * wave(t, P / 3, .1));
    const bow = (1 + sag) * (1 - .88 * hold) + 1.1 * twang + .3 * jolt;
    const out = .5 * hold - .2 * jolt;
    const tx = 19 + .6 * perkT + out + .45 * jiggle, ty = 5 - .6 * perkT - out + .8 * h * wave(t, P, .1) + .45 * jiggle;
    const lx = 5 - .6 * perkL - out - .35 * jiggle, ly = 19 + .6 * perkL + out + .4 * h * wave(t, P, .45) - .35 * jiggle;
    set(top, { cx: r3(tx), cy: r3(ty) });
    set(low, { cx: r3(lx), cy: r3(ly) });
    // Rope ends stay on the pegs. Its belly leans toward the pointer and swings along the chord.
    const ax = lx, ay = ly - 2, ex = tx - 2, ey = ty;
    const gx = 1.1 * x + swing, gy = 1.1 * y - swing;
    const c1x = ax + (ex - ax) / 3 - 4 * bow + gx, c1y = ay + (ey - ay) / 3 - 2.63 * bow + gy;
    const c2x = ax + 2 * (ex - ax) / 3 - 2.63 * bow + gx * .8, c2y = ay + 2 * (ey - ay) / 3 - 4 * bow + gy * .8;
    set(rope, { d: `M${pt(ax, ay)}C${pt(c1x, c1y)} ${pt(c2x, c2y)} ${pt(ex, ey)}` });
  };
};

const TRUNK = absolute("M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3");

// Twin brothers at the fork. Each branch argues for its road with little pecks of the arrowhead.
export const Split: Drawing = root => {
  const all = part(root, "g");
  const trunk = path(all, "");
  const leftHead = path(all, "M8 3H3v5");
  const right = part(all, "g");
  const rightLine = path(right, "");
  const rightHead = path(right, "M16 3h5v5");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold, P = 2;
    const u = frac(t / P);
    const fling = free * pop(click), flap = free * ring(click, 2.5), hop = free * late(click, .06);
    // Mirrored argument: both lean apart, then back, the right brother a beat behind.
    const argue = (lag: number) => 3 + 6 * wave(t, P, lag);
    // Alternating pecks, two each, as if insisting.
    const peckL = h * (pulse(u, .08, .13, .2) + pulse(u, .2, .25, .32));
    const peckR = h * (pulse(u, .58, .63, .7) + pulse(u, .7, .75, .82));
    // Toward the pointer both turn, and a pointer above draws them up together.
    const aL = -h * argue(0) - 5 * peckR + 8 * x - 7 * y + 10 * hold - 12 * fling - 5 * flap;
    const aR = h * argue(.1) + 5 * peckL + 8 * x + 7 * y - 10 * hold + 12 * fling + 5 * flap;
    const brace = h * (.35 + .35 * wave(t, P)) + .5 * near * clamp(y) + .5 * hold;
    pose(all, { y: -1.4 * hop });
    const pL = .9 * peckL + .5 * fling, pR = .9 * peckR + .5 * fling;
    set(trunk, {
      d: warp(TRUNK, (px, py) => {
        if (py > 13.71) return [px, py];
        const [qx, qy] = spin(px - (py < 3.01 ? pL * S : 0), py - (py < 3.01 ? pL * S : 0), 12, 13.7, aL);
        return [qx, qy + brace];
      })
    });
    const [dx, dy] = spin(12 - pL * S, 13.7 - pL * S, 12, 13.7, aL);
    pose(leftHead, { turn: aL, cx: 12, cy: 13.7, x: dx - 12, y: dy - 13.7 + brace });
    pose(right, { turn: aR, cx: 15, cy: 9, y: brace });
    set(rightLine, { d: `M15 9L${pt(21 + pR * S, 3 - pR * S)}` });
    pose(rightHead, { x: pR * S, y: -pR * S });
  };
};

// She winds red string and hums. The loose end is her tail, the flanges her shoulders.
export const Spool: Drawing = root => {
  const top = part(root, "g"), bot = part(root, "g");
  // Each upright stays one stroke with its own flange but always lands on the
  // opposite wrap, so the core seams stay joined however far the flanges rock apart.
  const flangeT = path(top, ""), flangeB = path(bot, "");
  const upper = path(root, ""), lower = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold, P = 1.8;
    const u = frac(t / P);
    const fling = free * pop(click), whipR = free * ring(click, 3), bounce = free * late(click, .1);
    // Each wrap slides down the core while she turns, then snaps back for the next turn.
    const slide = (lag: number) => { const v = frac(u - lag); return ramp(v, 0, .72) - ramp(v, .72, 1); };
    const slA = h * 1.1 * slide(0), slB = h * .8 * slide(.18);
    const rock = h * 4 * wave(t, P, .3) + 3 * x;
    const rt = rock, rb = -h * 4 * wave(t, P, .3) + 3 * x;
    const ty = .7 * hold + .45 * y - .6 * bounce, by = -.7 * hold + .2 * y + .6 * bounce;
    pose(top, { turn: rt, cx: 12, cy: 5, y: ty });
    pose(bot, { turn: rb, cx: 12, cy: 19, y: by });
    const Tn = (px: number, py: number): [number, number] => { const [a, b] = spin(px, py, 12, 5, rt); return [a, b + ty]; };
    const Bn = (px: number, py: number): [number, number] => { const [a, b] = spin(px, py, 12, 19, rb); return [a, b + by]; };
    const T = (px: number, py: number) => pt(...Tn(px, py));
    const B = (px: number, py: number) => pt(...Bn(px, py));
    // The loose thread lifts toward the pointer and whips while she hums.
    const tail = .45 * near + h * (.75 + .3 * wave(t, P / 2)) + 2 * fling;
    const whip = h * 1.1 * wave(t, P / 2, .1) + 1.4 * whipR;
    const fx = 7, fy = 10.56 + slA;
    const tx = fx - 2.2 * tail + .5 * x, tyy = fy - .4 * tail + whip + .6 * y - .3 * near;
    set(upper, { d: `M${T(tx, tyy)}Q${T(fx, fy)} ${T(19.558, 6.918)}` });
    set(lower, { d: `M${B(17, 13.44 + slB)}L${B(4.442, 17.082)}` });
    // Rest seams sit 0.7963 along each wrap. The upper wrap is a quadratic whose start
    // coincides with its control at rest, so that point is at parameter sqrt(0.7963).
    const s = .7963, q = Math.sqrt(s);
    const lo = [Bn(17, 13.44 + slB), Bn(4.442, 17.082)];
    // Map the landing point back into the flange's own frame.
    const footL = spin(lo[0][0] + s * (lo[1][0] - lo[0][0]), lo[0][1] + s * (lo[1][1] - lo[0][1]) - ty, 12, 5, -rt);
    set(flangeT, { d: `M19.558 6.918A2 2 0 0 0 19.018 3H5a2 2 0 0 0-.558 3.921l1.115.32A2 2 0 0 1 7 9.163L${pt(...footL)}` });
    const q0 = Tn(tx, tyy), q1 = Tn(fx, fy), q2 = Tn(19.558, 6.918);
    const bz = (i: 0 | 1) => (1 - q) ** 2 * q0[i] + 2 * q * (1 - q) * q1[i] + q * q * q2[i];
    const headR = spin(bz(0), bz(1) - by, 12, 19, -rb);
    set(flangeB, { d: `M4.442 17.082A2 2 0 0 0 4.982 21H19a2 2 0 0 0 .558-3.921l-1.115-.32A2 2 0 0 1 17 14.837L${pt(...headR)}` });
  };
};

const RAYS = [[15.295, 19.562, 16, 22], [17, 16, 20.758, 18.098], [19, 12.5, 22.026, 11.902]];

// A retired theatre lamp hunting a lost letter. He sweeps, stops dead and narrows his beam.
export const Spotlight: Drawing = root => {
  path(root, "M8 9V2");
  const lamp = part(root, "g");
  const rays = RAYS.map(() => path(lamp, ""));
  path(lamp, "M7.61 6.3a3 3 0 0 0-3.92 1.3l-1.38 2.79a3 3 0 0 0 1.3 3.91l6.89 3.597a1 1 0 0 0 1.342-.447l3.106-6.211a1 1 0 0 0-.447-1.341z");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold, P = 2.6;
    const u = frac(t / P);
    const flare = free * pop(click), shimmer = free * ring(click, 3), nod = free * late(click, .12);
    // Sweep across, stop dead with a jolt, hold while the rays probe, then sweep back.
    const go = (a: number, b: number) => { const v = clamp((u - a) / (b - a)); return v * v * (3 - 2 * v) * .4 + v * v * .6; };
    const sweep = -1 + 2 * go(.02, .3) - 2 * go(.52, .8)
      + .18 * (pulse(u, .3, .33, .42) - pulse(u, .8, .83, .92));
    const stareAll = pulse(u, .3, .4, .52) + pulse(u, .8, .9, 1.02) + pulse(u, -.2, -.1, .02);
    const turn = 9 * h * sweep + 2.2 * h * stareAll * Math.sin(2 * Math.PI * 6 * u) + 7 * (y - x) * S + 7 * nod - 3 * hold;
    pose(lamp, { turn, cx: 8, cy: 8, x: .45 * x, y: .45 * y });
    // Rays stretch one after another while he stares, brightest toward the pointer.
    const toward = clamp((x + y) * S);
    rays.forEach((ray, i) => {
      const [ix, iy, ox, oy] = RAYS[i];
      const len = Math.hypot(ox - ix, oy - iy), dx = (ox - ix) / len, dy = (oy - iy) / len;
      const stare = pulse(u, .3 + .055 * i, .36 + .055 * i, .48 + .055 * i) + pulse(u, .8 + .055 * i, .86 + .055 * i, .98 + .055 * i)
        + pulse(u, -.2 + .055 * i, -.14 + .055 * i, -.02 + .055 * i);
      const e = h * (.25 + 1.4 * stare) + near * .25 + .7 * toward + 1.5 * flare + .5 * shimmer * (i % 2 ? -1 : 1);
      const inner = -.45 * e + .7 * hold, outer = .85 * e - len * .55 * hold;
      set(ray, { d: `M${pt(ix - dx * inner, iy - dy * inner)}L${pt(ox + dx * outer, oy + dy * outer)}` });
    });
  };
};

const STEM = absolute("M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3");
const LEAF = absolute("M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4");

// A seedling stretching toward the desk lamp like a sleepy clerk, big leaf first.
export const Sprout: Drawing = root => {
  const stem = path(root, ""), leaf = path(root, ""), soil = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold, P = 2.4;
    const unfurl = free * pop(click), spring = free * ring(click, 2.5), follow = free * late(click, .1);
    // The stem stretches first, the big leaf reaches after it, the small leaf trails behind.
    const stretch = h * (.55 + .65 * wave(t, P)) - .3 * y + .25 * near - 1 * hold + .8 * unfurl;
    const lean = 1.6 * x + h * .5 * wave(t, P, .3) - .4 * spring;
    // Toward the lower left the gaze terms used to cancel the approach lift, so that
    // quadrant gets its own reach down, and the small leaf no longer swings back there.
    const lowLeft = clamp(-x) * clamp(y);
    const big = h * (5 + 10 * wave(t, P, -.1)) - 13 * y - 2 * x + 4 * near - 16 * lowLeft - 22 * hold + 20 * unfurl + 8 * spring;
    const small = -h * (4 + 9 * wave(t, P, -.22)) - 9 * x + 5 * y - 12 * lowLeft + 22 * hold - 20 * follow;
    const dip = h * .55 * (.5 + .5 * wave(t, P, .05)) + .5 * hold - .4 * unfurl;
    const grow = (px: number, py: number): [number, number] => {
      const k = clamp((21 - py) / 18);
      return [px + lean * k * k, py - stretch * k + dip * clamp((py - 17) / 4)];
    };
    set(stem, {
      d: warp(STEM, (px, py) => {
        const [qx, qy] = px >= 13.5 && py <= 9.6 ? spin(px, py, 15, 9.27, small) : [px, py];
        return grow(qx, qy);
      })
    });
    const [bx, by] = grow(12, 13);
    set(leaf, { d: warp(LEAF, (px, py) => { const [qx, qy] = spin(px, py, 12, 13, big); return [qx + bx - 12, qy + by - 13]; }) });
    set(soil, { d: `M5 21Q12 ${r3(21 + 2 * dip)} 19 21` });
  };
};

const CORNERS: [number, number][] = [[1, -1], [1, 1], [-1, 1], [-1, -1]];

// A river pebble practising stamp corners, tensing each shoulder in turn and sighing round again.
export const Squircle: Drawing = root => {
  const shape = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold, P = 2.4;
    const u = frac(t / P);
    const crisp = free * pop(click), settle = free * lateRing(click, .1, 2.5);
    // Clockwise from the top right, each corner squares up and holds. Then all melt in a sigh.
    const melt = 1 - ramp(u, .64, .78);
    const sigh = pulse(u, .64, .8, 1);
    const s = CORNERS.map(([cx, cy], i) => {
      const tense = ramp(u, .04 + .14 * i, .12 + .14 * i) * melt;
      const shiver = .12 * Math.sin(2 * Math.PI * 9 * u) * pulse(u, .04 + .14 * i, .12 + .14 * i, .3 + .14 * i) * melt;
      const look = Math.max(0, (x * cx + y * cy) * S);
      return h * (1.15 * tense + shiver - .9 * sigh) + .25 * near + 1.3 * look - 1.6 * hold + 1.5 * crisp + .5 * settle;
    });
    const bulge = h * .45 * sigh + .55 * hold - .3 * crisp;
    // The shape leans toward whichever shoulder is working.
    let ox = .35 * x, oy = .35 * y;
    CORNERS.forEach(([cx, cy], i) => { ox += .18 * h * s[i] * cx; oy += .18 * h * s[i] * cy; });
    const mid = (i: number): [number, number] => {
      const a = i * Math.PI / 2 - Math.PI / 2;
      return [12 + ox + (9 + bulge) * Math.cos(a), 12 + oy + (9 + bulge) * Math.sin(a)];
    };
    let d = "";
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = mid(i), [bx, by] = mid(i + 1);
      const [cx, cy] = CORNERS[i];
      const kx = 12 + ox + cx * (9 + .25 * s[i]), ky = 12 + oy + cy * (9 + .25 * s[i]);
      const f = Math.min(1.08, .8 + .2 * s[i]);
      if (!i) d += `M${pt(ax, ay)}`;
      d += `C${pt(ax + (kx - ax) * f, ay + (ky - ay) * f)} ${pt(bx + (kx - bx) * f, by + (ky - by) * f)} ${pt(bx, by)}`;
    }
    set(shape, { d });
  };
};

const BODY = absolute("M18 6a4 4 0 0 0-4 4 7 7 0 0 0-7 7c0-5 4-5 4-10.5a4.5 4.5 0 1 0-9 0 2.5 2.5 0 0 0 5 0C7 10 3 11 3 17c0 2.8 2.2 5 5 5h10");
const HEAD = absolute("M16 20a3 3 0 0 1 3-3h1a2 2 0 0 0 2-2v-2a4 4 0 0 0-4-4V4");

// A nervous hoarder. Her tail twitches first, then her head darts over her shoulder.
export const Squirrel: Drawing = root => {
  const paw = path(root, "M15.236 22a3 3 0 0 0-2.2-5");
  const head = path(root, ""), body = path(root, ""), eye = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold, P = 2;
    const u = frac(t / P);
    const whip = free * pop(click), lash = free * ring(click, 3), glance = free * late(click, .15);
    const dart = (a: number, b: number) => ramp(u, a, a + .05) - ramp(u, b, b + .06);
    // Two quick flicks of the tail give her away before the head checks behind.
    const flick = pulse(u, 0, .04, .1) + pulse(u, .1, .14, .21);
    const ta = h * (11 * flick + 3 * wave(t, P, .6)) - 6 * x + 6 * y + 4 * hold - 10 * whip + 8 * lash;
    const curl = 8 * hold;
    const up = 1.6 * whip;
    const ha = h * (-11 * dart(.2, .44) + 6 * dart(.5, .7)) + 7 * x + 6 * y - 4 * glance;
    const chew = h * .35 * Math.abs(Math.sin(2 * Math.PI * 5 * u)) * pulse(u, .62, .7, 1);
    const hx = .3 * x, hy = .45 * y - .2 * near + chew;
    const prick = .9 * near + h * .5 * dart(.2, .44) + .6 * glance, tilt = .5 * x;
    const crouch = hold;
    const nib = h * 6 * Math.sin(2 * Math.PI * 10 * u) * pulse(u, .66, .72, .96);
    const ear = (px: number, py: number): [number, number] =>
      Math.abs(px - 18) < .01 && py < 9.01 ? [px + tilt * (9 - py) / 5, py - prick * (9 - py) / 5] : [px, py];
    const headT = (px: number, py: number): [number, number] => {
      const [qx, qy] = spin(px, py, 17.5, 17, ha);
      return [qx + hx, qy + hy];
    };
    const sink = (px: number, py: number): [number, number] => [px, 22 - (22 - py) * (1 - .1 * crouch)];
    set(head, { d: warp(HEAD, (px, py) => sink(...headT(...ear(px, py)))) });
    const [ex, ey] = sink(...headT(18, 13));
    set(eye, { d: `M${pt(ex, ey)}h.01` });
    set(body, {
      d: warp(BODY, (px, py) => {
        if (px >= 13.5 && py <= 10.01) {
          const [qx, qy] = headT(...ear(px, py));
          const w = py < 7 ? 1 : .5;
          return sink(px + (qx - px) * w, py + (qy - py) * w);
        }
        if (px < 12 && py < 17.01) {
          const w = clamp((17 - py) / 10.5);
          const [qx, qy] = spin(px, py, 6, 17, ta * w + curl * w * w);
          return sink(qx, qy - up * w);
        }
        return sink(px, py);
      })
    });
    pose(paw, { turn: nib - 5 * crouch, cx: 15.236, cy: 22, y: -.15 * crouch });
  };
};

const BLOCK = absolute("M20 15.5a2.5 2.5 0 0 0-2.5-2.5h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1z");

// The chief validator. A wheezing lift, a suspenseful hover, a thump and a satisfied wiggle.
export const Stamp: Drawing = root => {
  const head = part(root, "g");
  const handle = path(head, "M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-6 0c0 2 1 2 1 3.5V13");
  const block = path(head, "");
  const line = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold, P = 1.9;
    const u = frac(t / P);
    const bounce = free * pop(click), ripple = free * lateRing(click, .12, 2.5), rock = free * ring(click, 2);
    // Rise with a wheeze, hover, drop, thump below rest and wiggle back to rest by the seam.
    const fall = clamp((u - .5) / .11) ** 2;
    const impact = pulse(u, .6, .64, .8);
    const wheeze = .12 * Math.sin(2 * Math.PI * 14 * u) * pulse(u, .02, .14, .28);
    const height = ramp(u, .02, .3) * (1 - fall) + wheeze + .14 * Math.sin(2 * Math.PI * 4 * u) * pulse(u, .28, .4, .52) - .25 * impact;
    const tail = clamp((u - .61) / .39);
    const wiggle = u > .61 ? Math.sin(2 * Math.PI * 3 * tail) * (1 - tail) : 0;
    const squash = h * .55 * impact + hold + .3 * clamp(y);
    const lift = -2.1 * h * height + 1.7 * hold - 2.4 * bounce + .6 * y - .3 * near;
    pose(head, { y: lift, turn: h * 6 * wiggle + 4 * rock, cx: 12, cy: 18 });
    // The handle tips over toward the pointer like a heavy head nodding.
    // While hovering he peers left and right for suspense.
    const peer = 7 * h * Math.sin(2 * Math.PI * 2 * u) * pulse(u, .24, .38, .54);
    pose(handle, { turn: 12 * x - 4 * h * wiggle + peer, cx: 12, cy: 13, y: 1.1 * squash });
    set(block, { d: warp(BLOCK, (px, py) => [12 + (px - 12) * (1 + .07 * squash), 18 - (18 - py) * (1 - .22 * squash)]) });
    // The paper line rises to meet a pointer below.
    const jump = -h * .8 * pulse(u, .61, .66, .8) - .5 * bounce - .5 * clamp(y);
    const a = 1.3 * ripple + h * .25 * pulse(u, .64, .7, .9), m = .35 * hold;
    const Y = 22 + jump;
    set(line, { d: `M5 ${r3(Y)}C8.5 ${r3(Y - a)} 9 ${r3(Y + m)} 12 ${r3(Y + m)}C15 ${r3(Y + m)} 15.5 ${r3(Y + a)} 19 ${r3(Y)}` });
  };
};

const YOKE = absolute("M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1");

// The office nurse listening for ticking parcels. Her chest piece pats along like a careful hand.
export const Stethoscope: Drawing = root => {
  const earL = path(root, "M5 2v2"), earR = path(root, "M11 2v2");
  const yoke = path(root, ""), tube = path(root, "");
  const piece = part(root, "circle", { cx: 20, cy: 10, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold, P = 2.2;
    const u = frac(t / P);
    const sprung = free * pop(click), boing = free * ring(click, 3), settle = free * late(click, .1);
    // Four pats per loop. The piece lifts between them while drifting along the parcel.
    const pat = h * .9 * Math.sin(Math.PI * 4 * u) ** 2;
    const drift = h * wave(t, P);
    const dx = 1.2 * x - .45 * drift - .4 * hold, dy = 1.2 * y - .35 * near - pat + .8 * drift + .6 * hold - .5 * settle;
    set(piece, { cx: r3(20 + dx), cy: r3(10 + dy) });
    const sway = h * .9 * wave(t, P, .2) + .5 * x;
    const tight = 1.4 * hold - .5 * settle;
    const ex = 20 + dx, ey = 12 + dy, bx = 14 + sway, by = 21 - tight + .6 * y;
    set(tube, {
      d: `M8 15C8 ${r3(18.314 - .5 * tight)} ${pt(bx - 3.314, by)} ${pt(bx, by)}C${pt(bx + 3.314, by)} ${pt(ex, 18.314 + .5 * dy - .5 * tight)} ${pt(ex, 15 + .6 * dy)}L${pt(ex, ey)}`
    });
    // Earpieces tilt thoughtfully together and spring apart on release.
    const tilt = h * 13 * wave(t, P, .35) + 10 * x;
    const lean = h * .45 * wave(t, P, .35) + .35 * x;
    const spread = 1.4 * sprung + .5 * boing - .5 * hold;
    const out = 24 * sprung + 10 * boing - 8 * hold;
    set(yoke, {
      d: warp(YOKE, (px, py) => {
        const w = clamp((9 - py) / 6);
        return [px + ((px < 8 ? -1 : 1) * spread + lean) * w, py];
      })
    });
    pose(earL, { x: lean - spread, turn: tilt - out, cx: 5, cy: 3 });
    pose(earR, { x: lean + spread, turn: tilt + out, cx: 11, cy: 3 });
  };
};

const SMILE = absolute("M10 16s.8 1 2 1c1.3 0 2-1 2-1");

// A gold star reward who peels his own corner to peek underneath, then grins when stuck down.
export const Sticker: Drawing = root => {
  const sheet = path(root, ""), flap = path(root, "");
  const eyeL = path(root, "M8 13h.01"), eyeR = path(root, "M16 13h.01");
  const smile = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold, P = 2.4;
    const u = frac(t / P);
    const flip = free * pop(click), grin = free * late(click, .12), wobble = free * ring(click, 2.5);
    // Peel slowly, reseal quickly and pat flat, then a second cheeky lift while he winks.
    const peel = h * (1.5 * pulse(u, .04, .36, .5) - .5 * pulse(u, .48, .54, .64) + .9 * pulse(u, .68, .8, .9) - .35 * pulse(u, .9, .95, 1));
    let p = 1.2 * peel + near * (.85 + .45 * clamp((x - y) * S)) * (1 - .7 * h) - 1.7 * hold + 2.2 * flip;
    // The flap may never reach the right eye.
    if (p > 1) p = 1 + .6 * Math.tanh((p - 1) / .6);
    // While the corner is up he presses it twice to test the glue, so the slow peel never
    // parks. Both dips stay below the cap, clear of the right eye.
    p -= h * .45 * (pulse(u, .15, .21, .27) + pulse(u, .27, .33, .41));
    const a = 15 - p;
    set(sheet, { d: `M21 ${r3(9 + p)}a2.4 2.4 0 0 0-.706-1.706L${pt(16.706 - p, 3.706)}A2.4 2.4 0 0 0 ${r3(a)} 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z` });
    set(flap, { d: `M${r3(a)} 3v${r3(5 + p)}a1 1 0 0 0 1 1h${r3(5 + p)}` });
    // He peeks toward the corner while it lifts, and blinks one eye then the other.
    const peek = Math.max(0, peel) * .25;
    // Between peeks his eyes wander across the envelope and back.
    const roam = h * .55 * wave(t, P / 2, .15);
    const lx = .9 * x + peek + roam - .35 * near * clamp(x - y), ly = .6 * clamp(y) - .2 * peek + .4 * roam * roam;
    const blinkL = 1 - .85 * h * pulse(u, .58, .64, .7), blinkR = 1 - .85 * h * pulse(u, .84, .9, .96);
    pose(eyeL, { x: lx, y: ly, sy: blinkL, cx: 8, cy: 13 });
    pose(eyeR, { x: lx, y: ly, sy: blinkR, cx: 16, cy: 13 });
    const smug = .9 * grin + .4 * wobble + h * .35 * pulse(u, .5, .62, .9) + h * .5 * pulse(u, .84, .92, 1) + .3 * hold - .3 * clamp(peel);
    const bob = -.7 * grin + .3 * wobble;
    set(smile, {
      d: warp(SMILE, (px, py) => {
        const k = (px - 12) / 2;
        // The middle rises freely, but the corners stop short of the eyes.
        const v = smug * .4 * (1 - k * k) - .3 * smug * k * k + .5 * clamp(y) - .2 * clamp(-y) + bob;
        const capped = v >= 0 ? v : -.5 * Math.tanh(-v / .5);
        return [12 + (px - 12) * (1 + .2 * smug) + .6 * x, py + mix(v, capped, k * k)];
      })
    });
  };
};
