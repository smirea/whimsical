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
function pop(click: number, at = 0) {
  return pulse(click, at, at + .13, at + .34) - .35 * pulse(click, at + .34, at + .48, at + .7);
}

// Hover weight for whole turns. It stays full while the loop clock runs (over above
// .45), so the nearer rest can only change while the drawing is still. Over decays
// exponentially on exit, so its log is the time since leaving: easing over that
// spreads the unwind across ~250ms and keeps every frame small.
const stay = (over: number) => 1 - ramp(Math.log(Math.max(over, 1e-6)), Math.log(.45), Math.log(.004));

// Repeating turns that leave by the shorter way. As hover fades, the angle eases
// to the nearest identical rest, never travelling more than half a period.
function unwind(deg: number, period: number, over: number) {
  return deg - (1 - stay(over)) * (deg - period * Math.round(deg / period));
}

// Pressure that settles gently at first, so a firm press fades an impulse over
// several frames rather than in the first one.
const soft = (hold: number) => 1 - hold * hold * hold;

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pt = (px: number, py: number) => `${r3(px)} ${r3(py)}`;
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;
const rad = (deg: number) => deg * Math.PI / 180;
type Pt = [number, number];

// Rotate a point about a pivot, in degrees clockwise on screen.
function spin(px: number, py: number, cx: number, cy: number, deg: number): Pt {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)), dx = px - cx, dy = py - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
}

type Seg = { c: "M" | "L" | "C" | "Z"; v: number[] };

// SVG arc to cubic segments, so every point of an outline can be moved freely.
function arc(x1: number, y1: number, rx: number, ry: number, fa: number, fs: number, x2: number, y2: number) {
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const lambda = dx * dx / (rx * rx) + dy * dy / (ry * ry);
  if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda); }
  const num = Math.max(0, rx * rx * ry * ry - rx * rx * dy * dy - ry * ry * dx * dx);
  const k = (fa === fs ? -1 : 1) * Math.sqrt(num / (rx * rx * dy * dy + ry * ry * dx * dx));
  const cxp = k * rx * dy / ry, cyp = -k * ry * dx / rx;
  const cx = cxp + (x1 + x2) / 2, cy = cyp + (y1 + y2) / 2;
  const a1 = Math.atan2((dy - cyp) / ry, (dx - cxp) / rx);
  let da = Math.atan2((-dy - cyp) / ry, (-dx - cxp) / rx) - a1;
  if (!fs && da > 0) da -= 2 * Math.PI;
  if (fs && da < 0) da += 2 * Math.PI;
  const n = Math.ceil(Math.abs(da) / (Math.PI / 2) - 1e-6), step = da / n, h = 4 / 3 * Math.tan(step / 4);
  const out: Seg[] = [];
  for (let i = 0; i < n; i++) {
    const s = a1 + i * step, e = s + step;
    const P = (u: number, v: number) => [cx + rx * u, cy + ry * v];
    out.push({ c: "C", v: [
      ...P(Math.cos(s) - h * Math.sin(s), Math.sin(s) + h * Math.cos(s)),
      ...P(Math.cos(e) + h * Math.sin(e), Math.sin(e) - h * Math.cos(e)),
      ...P(Math.cos(e), Math.sin(e)),
    ] });
  }
  return out;
}

// Parse a Lucide path into absolute M, L, C and Z segments.
function parse(d: string) {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
  const segs: Seg[] = [];
  let i = 0, cmd = "", px = 0, py = 0, sx = 0, sy = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    const ox = rel ? px : 0, oy = rel ? py : 0;
    if (C === "Z") { segs.push({ c: "Z", v: [] }); px = sx; py = sy; continue; }
    if (C === "M") { px = ox + num(); py = oy + num(); sx = px; sy = py; segs.push({ c: "M", v: [px, py] }); cmd = rel ? "l" : "L"; continue; }
    if (C === "L") { px = ox + num(); py = oy + num(); segs.push({ c: "L", v: [px, py] }); continue; }
    if (C === "H") { px = (rel ? px : 0) + num(); segs.push({ c: "L", v: [px, py] }); continue; }
    if (C === "V") { py = (rel ? py : 0) + num(); segs.push({ c: "L", v: [px, py] }); continue; }
    if (C === "C") {
      const v = [ox + num(), oy + num(), ox + num(), oy + num(), ox + num(), oy + num()];
      px = v[4]; py = v[5]; segs.push({ c: "C", v }); continue;
    }
    if (C === "A") {
      const rx = num(), ry = num(); num();
      const fa = num(), fs = num(), x2 = ox + num(), y2 = oy + num();
      segs.push(...arc(px, py, rx, ry, fa, fs, x2, y2));
      px = x2; py = y2; continue;
    }
    throw new Error(`Unsupported path command ${cmd}`);
  }
  return segs;
}

function draw(segs: Seg[], move: (px: number, py: number, i: number) => Pt) {
  let d = "";
  segs.forEach(({ c, v }, i) => {
    if (c === "Z") { d += "Z"; return; }
    const out: string[] = [];
    for (let k = 0; k < v.length; k += 2) out.push(pt(...move(v[k], v[k + 1], i)));
    d += c + out.join(" ");
  });
  return d;
}

// Rays leave from their inner end along a fixed direction.
const RAYS = [[5, 7, -.7071, -.7071, 2.828], [9, 6, 0, -1, 3], [13, 7, .7071, -.7071, 2.828]];

export const Projector: Drawing = root => {
  const rays = RAYS.map(() => path(root, ""));
  const lens = part(root, "ellipse", { cx: 9, cy: 13, rx: 3, ry: 3 });
  const body = path(root, "");
  const dash = path(root, "");
  const P = 2.2;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const flash = free * pop(click);
    const ph = phase(t, P);
    // The body presses low, so everything above it rides its top edge.
    const top = 12 + 1.1 * hold - .45 * flash;
    const lx = .55 * x + .4 * h * wave(t, P, .3), ly = .35 * y + (top - 12);
    // The lens rolls edge on once a loop and spins twice on release.
    const roll = h * pulse(ph, .36, .58, .86) + free * (pulse(click, 0, .1, .24) + .75 * pulse(click, .24, .36, .56));
    const R = 3 + .35 * near - .2 * hold;
    const rx = R * (1 - .6 * roll), cx = 9 + lx, cy = 13 + ly;
    set(lens, { cx: r3(cx), cy: r3(cy), rx: r3(rx), ry: r3(R) });
    // The housing hugs whichever width of lens is showing.
    const gap = .943 * rx;
    set(body, { d: `M${pt(cx + gap, top)}H20a2 2 0 0 1 2 2v${r3(16 - top)}a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v${r3(top - 16)}a2 2 0 0 1 2-2h${r3(cx - gap - 4)}` });
    // Each ray flickers in turn, then all flash together on release.
    RAYS.forEach(([ix, iy, ux, uy, len], i) => {
      const flick = h * (pulse(phase(t - i * .16 * P, P), 0, .09, .26) - .3 * pulse(phase(t - i * .16 * P, P), .26, .34, .44));
      const shimmer = .12 * h * wave(t, P / 3, i / 3);
      const L = len * (1 + .8 * flick + shimmer + .12 * near - .35 * hold + .7 * flash);
      // The beam fans a little as it plays, aiming toward the pointer.
      // Outer rays also splay apart as you come close, from any side. The ray already
      // tipping toward you splays less, so it never lies down on the housing.
      const fan = 9 * x + 13 * near * (i - 1) * (1 - .75 * clamp((i - 1) * x)) + 7 * h * wave(t, P, .1 - i / 6);
      const [ax, ay] = spin(ix + lx, iy + ly, cx, cy, fan);
      const [vx, vy] = spin(ux, uy, 0, 0, fan);
      set(rays[i], { d: `M${pt(ax, ay)}L${pt(ax + L * vx, ay + L * vy)}` });
    });
    // The side dash blinks at the end of each reel and lights up under pressure.
    const blink = h * pulse(ph, .84, .9, .98);
    const dy = 16 + (top - 12) / 2;
    set(dash, { d: `M${pt(16 + .3 * x, dy)}h${r3(2 - 1.9 * blink + .5 * hold)}` });
  };
};

const PUZZLE = parse("M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z");

// Knobs and sockets with their centre, neck and outward diagonal.
const KNOBS = [[19.5, 4.5, 17.5, 6.5, .7071, -.7071], [4.5, 19.5, 6.5, 17.5, -.7071, .7071]];
const SOCKETS = [[8.5, 8.5, -.7071, -.7071], [15.5, 15.5, .7071, .7071]];

export const Puzzle: Drawing = root => {
  const piece = part(root, "g");
  const outline = path(piece, "");
  const P = 2;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const snap = free * pop(click);
    const wob = free * ring(click, 2);
    // The two knobs take turns, each wag overlapping the other's start.
    const env = [h * pulse(phase(t, P), 0, .2, .56), h * pulse(phase(t - P / 2, P), 0, .2, .56)];
    const facing = .7071 * (x - y);
    const reach = [
      .45 * near + .75 * facing + .55 * env[0] - 1.1 * hold + 1.1 * snap,
      .15 * near - .75 * facing + .55 * env[1] - 1.1 * hold + 1.1 * snap,
    ];
    const wag = [24 * env[0] * wave(t, P / 4), -24 * env[1] * wave(t, P / 4)];
    // Sockets deepen to make room for whichever knob is trying.
    const depth = [.55 * (env[1] - .4 * env[0]) + .35 * hold - .4 * snap, .55 * (env[0] - .4 * env[1]) + .35 * hold - .4 * snap];
    set(outline, { d: draw(PUZZLE, (px, py) => {
      let qx = px, qy = py;
      KNOBS.forEach(([kx, ky, nx, ny, ox, oy], i) => {
        const w = 1 - ramp(Math.hypot(px - kx, py - ky), 2.8, 4.7);
        if (w <= 0) return;
        const [rx, ry] = spin(px, py, nx, ny, wag[i] * w);
        qx += rx - px + ox * reach[i] * w;
        qy += ry - py + oy * reach[i] * w;
      });
      SOCKETS.forEach(([sx, sy, ox, oy], i) => {
        const w = 1 - ramp(Math.hypot(px - sx, py - sy), 2.8, 4.7);
        qx -= ox * depth[i] * w;
        qy -= oy * depth[i] * w;
      });
      return [qx, qy];
    }) });
    const shimmy = h * wave(t, P / 2, .1);
    pose(piece, {
      x: .55 * x + .35 * shimmy, y: .55 * y - .2 * near - .5 * snap,
      turn: 5 * x + 4.5 * shimmy + 7 * wob,
      sx: 1 - .04 * hold + .03 * snap,
    });
  };
};

const PYRAMID = parse("M2.5 16.88a1 1 0 0 1-.32-1.43l9-13.02a1 1 0 0 1 1.64 0l9 13.01a1 1 0 0 1-.32 1.44l-8.51 4.86a2 2 0 0 1-1.98 0Z");

export const Pyramid: Drawing = root => {
  const outline = path(root, "");
  const edge = path(root, "");
  const P = 2.4;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const ph = phase(t, P);
    // The front edge swings open like a door, then back past centre.
    const door = h * (3.3 * pulse(ph, 0, .3, .58) - 1.7 * pulse(ph, .5, .72, .98));
    const slam = free * (3.4 * pulse(click, 0, .09, .26) - 1.5 * pulse(click, .26, .4, .6) + .5 * pulse(click, .6, .72, .9));
    const swing = door + slam - 1.5 * x;
    // The apex follows the door a beat late and wobbles after the slam.
    const lean = 1.3 * x + .25 * near + h * .7 * wave(t, P, -.12) + 1.5 * free * ring(click, 2.5);
    const dip = 1.3 * y - .3 * near + 1.6 * hold;
    const shuffle = .4 * h * wave(t, P / 2, .2) + .3 * x;
    const squat = 1 - .08 * hold, spread = 1 + .05 * hold;
    const move = (px: number, py: number): Pt => {
      const top = clamp((17 - py) / 15);
      const front = clamp(1 - Math.abs(px - 12) / 9.5) * clamp((py - 14) / 2);
      const qx = px + lean * top + shuffle * (1 - top) + swing * front;
      // The door's foot steps toward a visitor above or below.
      const qy = py + dip * top - .12 * swing * swing * front + 1.1 * y * front * (1 - top);
      return [12 + (qx - 12) * spread, 22 - (22 - qy) * squat];
    };
    set(outline, { d: draw(PYRAMID, move) });
    set(edge, { d: `M${pt(...move(12, 2))}L${pt(...move(12, 22))}` });
  };
};

const RABBIT = parse("M18 21h-8a4 4 0 0 1-4-4 7 7 0 0 1 7-7h.2L9.6 6.4a1 1 0 1 1 2.8-2.8L15.8 7h.2c3.3 0 6 2.7 6 6v1a2 2 0 0 1-2 2h-1a3 3 0 0 0-3 3");

export const Rabbit: Drawing = root => {
  const bunny = part(root, "g");
  const haunch = path(bunny, "M13 16a3 3 0 0 1 2.24 5");
  const eye = path(bunny, "M18 12h.01");
  const body = path(bunny, "");
  const ear = path(bunny, "M20 8.54V4a2 2 0 1 0-4 0v3");
  const tail = path(bunny, "M7.612 12.524a3 3 0 1 0-1.6 4.3");
  const P = 2.2;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const hop = free * pop(click);
    const spring = free * ring(click, 2);
    // The ears take turns, each fold overlapping the other's return.
    const a = h * pulse(phase(t, P), 0, .2, .52), b = h * pulse(phase(t - P / 2, P), 0, .2, .52);
    const front = 13 * a - 10 * b + 6 * near + 5 * x - 12 * hold + 16 * spring;
    const back = 10 * a - 16 * b + 4 * y - 14 * hold - 12 * spring;
    pose(ear, { turn: front, cx: 18, cy: 7.4 });
    const bob = .7 * h * wave(t, P / 4) + .45 * y + .3 * near * y;
    set(body, { d: draw(RABBIT, (px, py) => {
      const lay = clamp((14.6 - px) / 1.5) * clamp((9 - py) / 2);
      const nose = clamp((px - 19.2) / 1.6) * clamp((py - 8.5) / 2.5) * clamp((17.5 - py) / 1.5);
      const [qx, qy] = lay > 0 ? spin(px, py, 14.3, 8.6, back * lay) : [px, py];
      return [qx + .45 * x * nose, qy + bob * nose];
    }) });
    // The tail gives two quick flicks once the second ear has folded.
    const tp = phase(t - .55 * P, P);
    const flick = h * (pulse(tp, 0, .06, .14) + .8 * pulse(tp, .14, .2, .3));
    pose(tail, { turn: -16 * flick - 6 * x + 12 * spring, cx: 7.2, cy: 14.6 });
    pose(haunch, { turn: 20 * hop - 6 * hold, cx: 13, cy: 16 });
    pose(eye, { x: .2 * x, y: .4 * bob });
    pose(bunny, {
      x: .3 * x - .6 * hop, y: .2 * y - 1.6 * hop,
      sx: 1 + .04 * hold, sy: 1 - .1 * hold + .04 * hop, cx: 12, cy: 21,
    });
  };
};

// Fill a circle except for gaps, each given as [start, length] in degrees clockwise.
function rim(cx: number, cy: number, r: number, [a0, l0]: number[], [a1, l1]: number[]) {
  const s = ((a1 - a0) % 360 + 360) % 360, e = s + l1;
  const spans = s <= l0 ? [[Math.max(l0, e), 360]] : e >= 360 ? [[Math.max(l0, e - 360), s]] : [[l0, s], [e, 360]];
  const at = (deg: number) => pt(cx + r * Math.cos(rad(a0 + deg)), cy + r * Math.sin(rad(a0 + deg)));
  return spans.filter(([p, q]) => q - p > .5).map(([p, q]) => `M${at(p)}A${r3(r)} ${r3(r)} 0 ${q - p > 180 ? 1 : 0} 1 ${at(q)}`).join("");
}

export const Radar: Drawing = root => {
  const outer = path(root, "");
  const gerald = path(root, "M4 6h.01");
  const inner = path(root, "");
  const blip = path(root, "M12 18h.01");
  const hub = part(root, "circle", { cx: 12, cy: 12, r: 2 });
  const arm = path(root, "");
  const P = 2.6, G = .672, K = .72;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    // A clockwise scan that slows fondly as it passes Gerald. The scan keeps going
    // under pressure and unwinds the shorter way when hover leaves.
    const q = phase(t, P);
    const scan = 360 * (q - K * (Math.sin(2 * Math.PI * (q - G)) - Math.sin(-2 * Math.PI * G)) / (2 * Math.PI));
    const linger = stay(over) * pulse(q, G - .2, G, G + .16);
    // Release flings the arm well ahead, then it eases back into the scan.
    const fling = soft(hold) * (115 * pulse(click, 0, .2, .9) - 12 * pulse(click, .62, .8, .98));
    const base = -45 + unwind(scan, 360, over);
    // The arm turns toward the pointer and leans clockwise when it is behind.
    // It looks away from you while it visits Gerald, so he stays uncovered.
    const dx = Math.cos(rad(base)), dy = Math.sin(rad(base));
    const face = clamp(dx * x + dy * y);
    const theta = base + fling + (1 - .75 * linger) * (40 * (dx * y - dy * x) + 24 * clamp(-(dx * x + dy * y))) + 6 * near;
    const echo = h * pulse(q, .02, .16, .4), echo2 = h * pulse(q, .22, .4, .66);
    const spring = free * pop(click, .2);
    // Rings breathe toward a visitor, most of all when the arm already points at them.
    const R1 = 10 - .9 * hold + .4 * echo2 + .5 * spring + .25 * face;
    const R2 = 6 - .6 * hold + .6 * echo + .7 * spring + .35 * near + .75 * face;
    set(outer, { d: rim(12, 12, R1, [theta, 23.6], [-166.2, 46.2]) });
    set(inner, { d: rim(12, 12, R2, [theta, 41.75], [51.1, 77.8]) });
    // Gerald swells while the arm lingers. The other blip rides the inner ring.
    const hello = h * pulse(phase(t - G * P + .2 * P, P), 0, .2, .42);
    pose(gerald, { x: -8 * (R1 - 10) / 10, y: -6 * (R1 - 10) / 10, sx: 1 + 1.1 * hello, cx: 4, cy: 6 });
    pose(blip, { y: R2 - 6, sx: 1 + .5 * echo, cx: 12, cy: 18 });
    const blinkHub = h * pulse(q, .7, .74, .82);
    const hx = 12 + .3 * x, hy = 12 + .3 * y, hr = 2 - .8 * blinkHub + .2 * near - .4 * hold;
    set(hub, { cx: r3(hx), cy: r3(hy), r: r3(hr) });
    const ax = Math.cos(rad(theta)), ay = Math.sin(rad(theta));
    set(arm, { d: `M${pt(hx + hr * ax, hy + hr * ay)}L${pt(12 + R1 * ax, 12 + R1 * ay)}` });
  };
};

export const Radiation: Drawing = root => {
  const hub = path(root, "M12 12h.01");
  const blades = [
    "M14 15.464a4 4 0 0 1-4 0l-2.472 4.282a1 1 0 0 0 .465 1.416 10 10 0 0 0 8.014 0 1 1 0 0 0 .465-1.416z",
    "M16 12a4 4 0 0 0-2-3.464l2.472-4.282a1 1 0 0 1 1.46-.305 10 10 0 0 1 4.006 6.94A1 1 0 0 1 21 12z",
    "M8 12a4 4 0 0 1 2-3.464L7.528 4.254a1 1 0 0 0-1.46-.305 10 10 0 0 0-4.006 6.94A1 1 0 0 0 3 12z",
  ].map(d => path(root, d));
  const AIM = [90, -30, 210], P = 2.1;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const ph = phase(t, P);
    // A shy third of a turn, then a puff outward. A third turn is the same warning sign,
    // so leaving unwinds at most sixty degrees. Pressure never touches the turn.
    // Count whole steps over three loops so each blade really travels round.
    const u = clamp(ph / .36), done = ((Math.floor(t / P) % 3) + 3) % 3;
    const step = unwind(120 * (done + u - .8 * Math.sin(2 * Math.PI * u) / (2 * Math.PI)), 120, over);
    const puff = h * (pulse(ph, .34, .5, .7) + .65 * pulse(ph, .66, .8, .98) + .15 * wave(t, P / 3));
    const flare = free * pop(click);
    blades.forEach((blade, i) => {
      const dir = AIM[i] + step;
      const vx = Math.cos(rad(dir)), vy = Math.sin(rad(dir));
      // The blade nearest the pointer tips outward and twists slightly.
      const facing = clamp(vx * x + vy * y);
      // Pressure squeezes the blades in toward the hub while they keep stepping.
      const out = .9 * facing + .2 * near + .75 * puff - .8 * hold + 1.3 * flare;
      const twist = 10 * facing * Math.max(-1, Math.min(1, 4 * (vx * y - vy * x)));
      pose(blade, { turn: step + twist, x: out * vx, y: out * vy });
    });
    const throb = h * pulse(ph, .5, .62, .86);
    pose(hub, { x: .4 * x, y: .4 * y, sx: 1 + .55 * throb + .3 * hold + 1.1 * free * pulse(click, 0, .08, .3) });
  };
};

export const Radical: Drawing = root => {
  const sign = part(root, "g");
  const stroke = path(sign, "");
  const P = 1.9;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const ph = phase(t, P);
    const shoot = free * (pulse(click, 0, .12, .36) - .3 * pulse(click, .36, .5, .74));
    const kick = free * ring(click, 1.5);
    // The roof stretches out, then recoils short. The tick and slope answer late.
    const stretch = h * (1.8 * pulse(ph, 0, .24, .48) - 1.4 * pulse(ph, .46, .64, .9) + .25 * wave(t, P / 3));
    const hook = h * (pulse(phase(t - .2 * P, P), 0, .18, .42) - .5 * pulse(phase(t - .2 * P, P), .42, .58, .8));
    const bow = 1.1 * h * wave(t, P, -.15) + .8 * hold;
    const end = 21 + .9 * near + .6 * x + stretch - .6 * hold + 1.7 * shoot;
    const roof = 4 + 1.3 * hold + .5 * y - .5 * shoot;
    // The top corner and roof crouch toward the base. The tick dips like a beckoning finger.
    const tx = 3 - .9 * kick + .3 * x, ty = 12 + 1.8 * hook + .3 * hold + .2 * y - 1 * kick;
    const bx = 10.486, by = 20.574;
    const cx = 13.82, cy = 4.771 + (roof - 4);
    // Bow the long slope sideways along its normal.
    const nx = -(cy - by), ny = cx - bx, n = Math.hypot(nx, ny);
    const bx1 = bx + (cx - bx) / 3 + bow * nx / n, by1 = by + (cy - by) / 3 + bow * ny / n;
    const bx2 = bx + 2 * (cx - bx) / 3 + .6 * bow * nx / n, by2 = by + 2 * (cy - by) / 3 + .6 * bow * ny / n;
    set(stroke, { d: `M${pt(tx, ty)}L6.28 12a1 1 0 0 1 .948.684l2.298 7.934a.5.5 0 0 0 .96-.044C${pt(bx1, by1)} ${pt(bx2, by2)} ${pt(cx, cy)}a1 1 0 0 1 .972-.771H${r3(end)}` });
    pose(sign, { x: .4 * x - .5 * shoot, y: .4 * y, turn: -2 * x + 2.5 * h * wave(t, P, .35), cx: 10, cy: 20 });
  };
};

export const Radius: Drawing = root => {
  const arm = part(root, "g");
  const bank = path(arm, "M20.34 17.52a10 10 0 1 0-2.82 2.82");
  const spoke = path(arm, "");
  const end = part(arm, "circle", { cx: 19, cy: 19, r: 2 });
  const hub = part(root, "circle", { cx: 12, cy: 12, r: 2 });
  const P = 2.4;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    // Long patrols out and back along the bank. The patrol follows hover alone, so a
    // click or a firm press never yanks the dot back across the pond in one frame.
    const sweep = stay(over) * (100 * wave(t, P) + 12 * wave(t, P / 2, .1));
    const swing = soft(hold) * 55 * ring(click, 1.5);
    // Steer from the patrol's heading, so the release swing is never amplified by it.
    const base = 45 + sweep;
    const dx = Math.cos(rad(base)), dy = Math.sin(rad(base));
    const phi = sweep + swing + 38 * (dx * y - dy * x) + 22 * clamp(-(dx * x + dy * y));
    pose(arm, { turn: phi });
    // The dot rides the bank, dipping in where the patrol turns. Pressure pulls it in.
    const ride = .35 * h * Math.abs(wave(t, P, .25)) ** 3;
    // Facing the pointer straight on, the dot strains outward over the bank instead.
    // With the pointer behind, it shies in toward the centre.
    const strain = 1.3 * clamp(dx * x + dy * y) * (1 - hold);
    const shy = 1.2 * clamp(-(dx * x + dy * y)) * (1 - hold);
    const pull = 1.6 * hold + ride - strain + shy;
    const k = (9.9 - pull) / 9.9;
    const ex = 12 + 7 * k, er = 2 + .25 * strain / 1.3;
    set(end, { cx: r3(ex), cy: r3(ex), r: r3(er) });
    const ripple = free * (pulse(click, .05, .16, .36) - .45 * pulse(click, .36, .5, .7));
    pose(bank, { sx: 1 + .05 * ripple - .03 * hold });
    // The centre is tugged toward the dot as the patrol turns back.
    const tug = h * .45 * wave(t, P, .25) + .3 * free * ring(click, 1.5);
    const ux = Math.cos(rad(45 + phi)), uy = Math.sin(rad(45 + phi));
    const hx = 12 + .6 * x + tug * ux, hy = 12 + .6 * y + tug * uy, hr = 2 + .25 * near - .2 * hold;
    set(hub, { cx: r3(hx), cy: r3(hy), r: r3(hr) });
    // The spoke runs from the hub's rim to the end dot's rim, wherever both have moved.
    const [sx, sy] = spin(hx, hy, 12, 12, -phi);
    const vx = ex - sx, vy = ex - sy, len = Math.hypot(vx, vy);
    set(spoke, { d: `M${pt(sx + hr * vx / len, sy + hr * vy / len)}L${pt(ex - er * vx / len, ex - er * vy / len)}` });
  };
};

// One arch from foot to foot through a leaning crown.
function arch(rx: number, ry: number, lean: number) {
  const k = .5523, top = 17 - ry, c = 12 + lean;
  return `M${pt(12 - rx, 17)}C${pt(12 - rx, 17 - k * ry)} ${pt(c - k * (c - 12 + rx), top)} ${pt(c, top)}C${pt(c + k * (12 + rx - c), top)} ${pt(12 + rx, 17 - k * ry)} ${pt(12 + rx, 17)}`;
}

export const Rainbow: Drawing = root => {
  const arcs = [path(root, ""), path(root, ""), path(root, "")];
  const P = 2.3, R = [10, 6, 2], LAG = [0, .14, .32];
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    arcs.forEach((a, i) => {
      const ph = phase(t - LAG[i] * P, P);
      // The smallest gets there late and takes an extra breathless hop.
      const rise = h * (pulse(ph, 0, .22, .55) + (i === 2 ? .6 * pulse(ph, .55, .66, .8) : -.55 * pulse(ph, .56, .76, .98)));
      const sway = .7 * h * wave(t, P, -LAG[i]);
      const spring = free * pop(click, .07 * i);
      const flat = [1.8, 1.2, .5][i] * hold;
      // Approaching from any side lifts the arches and spreads their feet a little.
      const ry = R[i] + [1.1, 1.05, 1][i] * rise + [.85, .45, .2][i] * near - [.45, .35, .25][i] * y - flat + 1.2 * spring;
      const rx = R[i] + .45 * rise + [.55, .4, .25][i] * near + .5 * hold + .45 * spring;
      set(a, { d: arch(rx, ry, [1.2, .9, .55][i] * x + sway) });
    });
  };
};

const RAT_HEAD = parse("M16.82 3.94a3 3 0 1 1 3.237 4.868l1.815 2.587a1.5 1.5 0 0 1-1.5 2.1l-2.872-.453a3 3 0 0 0-3.5 3");
const RAT_BODY = parse("M17 4.988a3 3 0 1 0-5.2 2.052A7 7 0 0 0 4 14.015 4 4 0 0 0 8 18");
const EAR_END = RAT_HEAD.findIndex(s => Math.abs(s.v[s.v.length - 2] - 20.057) < .01);

export const Rat: Drawing = root => {
  const tail = path(root, "");
  const haunch = path(root, "M13.236 18a3 3 0 0 0-2.2-5");
  const eye = path(root, "M16 9h.01");
  const head = path(root, "");
  const body = path(root, "");
  const P = 1.8;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const lift = free * pop(click);
    const whip = free * ring(click, 2.5);
    // Quick sniffs in pairs, an ear that swivels slower, a tail that curls in and lets go.
    const sniff = h * wave(t, P / 6) * (.7 + .3 * wave(t, P, .1));
    const swivel = h * 26 * wave(t, P, -.2) + 28 * free * ring(click, 2);
    const curl = h * wave(t, P, .3);
    // The snout follows the visitor: up toward someone above, down toward someone below.
    const nod = -3 * near + 8 * y * (1 - hold) + 6 * hold - 4 * lift + 2 * h * wave(t, P / 2, .4);
    const hx = .8 * x - .5 * hold + .2 * sniff, hy = .45 * y + .9 * hold - .9 * lift - .25 * sniff;
    const nose = -12 * near * (1 - hold) - 15 * sniff + 8 * hold;
    const move = (px: number, py: number, earSeg = false): Pt => {
      const wh = clamp((px - 10.5) / 2.5) * clamp((16.8 - py) / 1.5);
      const wn = clamp((px - 19.3) / .8) * clamp((py - 9.3) / .8);
      const wb = clamp(1 - Math.hypot(px - 7.5, py - 9.5) / 5.5);
      let [qx, qy] = earSeg ? spin(px, py, 18.44, 6.37, swivel) : [px, py];
      if (wn > 0) [qx, qy] = spin(qx, qy, 19, 11.5, nose * wn);
      [qx, qy] = spin(qx, qy, 12.5, 12, nod * wh);
      return [qx + hx * wh, qy + hy * wh - 1.2 * hold * wb];
    };
    set(head, { d: draw(RAT_HEAD, (px, py, i) => move(px, py, i > 0 && i <= EAR_END && !(i === EAR_END && Math.abs(px - 20.057) < .01 && Math.abs(py - 8.808) < .01))) });
    set(body, { d: draw(RAT_BODY, (px, py) => move(px, py)) });
    set(eye, { d: `M${pt(...move(16, 9))}h.01` });
    pose(haunch, { y: .3 * hold });
    // The tip curls up toward the belly and stretches out again, and whips on release.
    const tipX = 13 - 1.3 * Math.max(0, curl) + 2 * Math.max(0, -curl) - .3 * x + 1.2 * whip;
    const tipY = 22 - 1.15 * Math.max(0, curl) + .6 * Math.max(0, -curl) + 1.6 * whip - .5 * hold;
    set(tail, { d: `M${pt(tipX, tipY)}Q8.5 22 4 22a2 2 0 0 1 0-4h12` });
  };
};
