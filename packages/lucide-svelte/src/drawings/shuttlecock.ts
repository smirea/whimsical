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
const rad = (deg: number) => deg * Math.PI / 180;
const S = Math.SQRT1_2;
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;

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
      // A half-turn stays a half-turn. Its radius sits just under half the chord, because a
      // radius rounded a hair above it would swing the arc's center by a visible amount.
      const r = Math.abs(was - 2 * v[0]) < .004 ? now / 2 - .01 : v[0] * now / was;
      d += `A${r3(r)} ${r3(r)} ${v[2]} ${v[3]} ${v[4]} ${pt(...b)}`;
    } else {
      const out: string[] = [];
      for (let j = 0; j < v.length; j += 2) out.push(pt(...move(v[j], v[j + 1])));
      d += c + out.join(" ");
    }
  }
  return d;
}

const CORK = ["m12 18-6-6-2.796 2.796a1 1 0 0 0 6 6z", "m3.204 14.796 6 6"].map(absolute);
const FEATHERS = [
  "m6 12 2.786-9.287A1 1 0 0 1 9.744 2h2.535a1 1 0 0 1 .949.684L14 5",
  "m8 14 6-9h4a1 1 0 0 1 1 1v4l-9 6",
  "m19 10 2.316.772a1 1 0 0 1 .684.949v2.535a1 1 0 0 1-.713.958L12 18"
].map(absolute);

export const Shuttlecock: Drawing = root => {
  const all = part(root, "g");
  const cork = CORK.map(() => path(all, ""));
  const feathers = FEATHERS.map(() => path(all, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 1.9;
    // The skirt breathes open and pinches shut. The angle around the cork is
    // scaled, so the three feathers keep their order and shared corners.
    const flare = .14 * h * (1 + wave(t, P, .1)) - .34 * hold + .42 * free * late(click, .12);
    const wag = 7 * h * wave(t, P / 2, .2) + 4 * x - 3 * y;
    // The cork pops out along the axis, then the skirt follows.
    const out = 1.1 * free * pop(click) + .35 * hold;
    const nx = -S * out + .5 * x, ny = S * out + .5 * y;
    // A ripple runs across the skirt from one edge to the other.
    const flutter = (a: number) => .11 * h * wave(t, P, -.55 * a);
    const move = (px: number, py: number, base: boolean): [number, number] => {
      const dx = px - 9, dy = py - 15;
      const u = (dx - dy) * S, v = (dx + dy) * S;
      const w = base ? 0 : clamp(u / 11);
      const a = Math.atan2(v, Math.max(u, .01));
      const turn = rad(wag) * (1 - .4 * w) + w * (flare * a + flutter(a));
      const [qx, qy] = spin(px, py, 9, 15, turn * 180 / Math.PI);
      return [qx + nx * (1 - w), qy + ny * (1 - w)];
    };
    CORK.forEach((seg, i) => set(cork[i], { d: warp(seg, (px, py) => move(px, py, true)) }));
    FEATHERS.forEach((seg, i) => set(feathers[i], { d: warp(seg, (px, py) => move(px, py, false)) }));
    // The nose dips toward the pointer, tipping the whole bird.
    pose(all, { x: .6 * x, y: .6 * y + .5 * near, turn: -7 * near - 3 * h * wave(t, P, .35), cx: 12, cy: 12 });
  };
};

const SKULL = absolute("M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z");

export const Skull: Drawing = root => {
  const head = part(root, "g");
  const nose = path(head, "m12.5 17-.5-1-.5 1z");
  const skull = path(head, "");
  const right = part(head, "circle", { cx: 15, cy: 12, r: 1 });
  const left = part(head, "circle", { cx: 9, cy: 12, r: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 1.6;
    // Teeth click in bursts, four quick clacks then a breath.
    const burst = .72 + .28 * wave(t, P, .1);
    const chatter = h * 1.05 * burst * (.5 - .5 * Math.cos(2 * Math.PI * 4 * t / P));
    const jaw = chatter - .55 * hold + 1.7 * free * pop(click) - .2 * near * y;
    set(skull, { d: warp(SKULL, (px, py) => [px, py + jaw * clamp(py - 20)]) });
    // One socket widens while the other narrows, trading places.
    const eye = h * wave(t, P, -.15);
    const squint = 1 - .38 * hold;
    set(left, { cx: 9 + .8 * x, cy: 12 + .7 * y, r: squint * (1 + .55 * Math.max(0, eye)) + .25 * free * pop(click) });
    set(right, { cx: 15 + .8 * x, cy: 12 + .7 * y, r: squint * (1 + .55 * Math.max(0, -eye)) + .25 * free * pop(click) });
    // The nose twitches with the chatter and hops when the jaw drops.
    const hop = 1.3 * free * late(click, .1);
    pose(nose, { x: .5 * x, y: .4 * y - hop - .3 * h * wave(t, P / 4, .3), turn: 12 * h * wave(t, P / 2), cx: 12, cy: 16.5 });
    pose(head, { x: .45 * x, y: .35 * y + .3 * hold - .3 * chatter, turn: 3 * x + 2.5 * h * wave(t, P, .35), cx: 12, cy: 20 });
  };
};

export const Slash: Drawing = root => {
  const blade = path(root, "M22 2 2 22");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.2, s = phase(t, P);
    // Salute, lunge, a quivering hold that goes on too long, then a slow step back.
    const salute = h * pulse(s, 0, .09, .2);
    const lunge = h * (ramp(s, .2, .28) - 1.3 * ramp(s, .64, .84) + .3 * ramp(s, .84, 1));
    const shake = h * pulse(s, .27, .32, .64);
    const quiver = shake * Math.sin(2 * Math.PI * 7.3 * t);
    // The held lunge sags slightly as it lasts, quivering along its length.
    const droop = h * pulse(s, .3, .55, .7);
    // Stepping back the tip swings low, then rises into the next salute.
    const stepBack = h * pulse(s, .6, .8, 1);
    const along = 1.7 * lunge + .55 * quiver;
    const half = 14.14 - 1.3 * near - .6 * h - 1 * hold;
    // The tail stays near the hilt while the tip leans into the gaze.
    const cx = 12 + S * along, cy = 12 - S * along;
    // Approach alone tips a small crosswise salute. Along the blade's own axis the
    // gaze reach and the shortening cancel, so this keeps northeast and southwest alive.
    const [tx, ty] = spin(cx + S * half + 1.3 * x, cy - S * half + 1.3 * y, cx - S * half, cy + S * half, -5 * near - 16 * salute + 13 * stepBack);
    const ax = cx - S * half + .3 * x, ay = cy + S * half + .3 * y;
    // Pressure bows the blade, a release snaps it past straight and the tip twangs.
    const bow = 3.4 * hold - 2.2 * free * ring(click, 2.5) + 1.1 * droop + .35 * quiver;
    const twang = 2 * free * ring(click, 4.5) * ramp(click, .05, .15);
    const nx = S, ny = S;
    const c1 = [ax + (tx - ax) / 3 + nx * (bow - .4 * twang), ay + (ty - ay) / 3 + ny * (bow - .4 * twang)];
    const c2 = [ax + 2 * (tx - ax) / 3 + nx * (bow + twang), ay + 2 * (ty - ay) / 3 + ny * (bow + twang)];
    set(blade, { d: `M${pt(tx, ty)}C${pt(c2[0], c2[1])} ${pt(c1[0], c1[1])} ${pt(ax, ay)}` });
  };
};

export const Slice: Drawing = root => {
  const knife = part(root, "g");
  const blade = path(knife, "");
  const KNIFE = absolute("M11 16.586V19a1 1 0 0 1-1 1H2L18.37 3.63a1 1 0 1 1 3 3l-9.663 9.663a1 1 0 0 1-1.414 0L8 14");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.1;
    // Three strokes like a waltz, the first one strongest, then a look at the edge.
    const saw = (time: number) => {
      const s = phase(time, P);
      return h * (1.5 - .45 * ramp(s, .12, .22)) * Math.sin(2 * Math.PI * 3 * Math.min(s, .66) / .66);
    };
    const s = phase(t, P);
    const stroke = saw(t);
    const trail = saw(t - .09) - stroke;
    const admire = h * pulse(s, .66, .78, .98);
    const along = stroke + .9 * (x - y) * S;
    // Leaning down toward the pointer is generous, lifting off the board is kept small.
    const lean = (x + y) * S;
    const tilt = (lean > 0 ? 7 : 2.5) * lean - 1.5 * near - 8 * admire + 7 * hold - 10 * free * pop(click);
    const spring = 26 * free * ring(click, 3) + 30 * trail;
    set(blade, {
      d: warp(KNIFE, (px, py) => {
        // The board stays put, only its top corner gives under pressure.
        if (px <= 11 && py >= 16.5) return [px, py === 16.586 ? py + .5 * hold : py];
        // The point stays on the board, the rest of the blade slides along its own edge.
        const w = clamp(Math.hypot(px - 2, py - 20) / 9);
        let qx = px + S * along * w, qy = py - S * along * w;
        if (px === 8 && py === 14) [qx, qy] = spin(qx, qy, 10.293 + S * along, 16.293 - S * along, spring);
        return spin(qx, qy, 2, 20, tilt);
      })
    });
    pose(knife, { x: .35 * x, y: .35 * y + .3 * hold, cx: 2, cy: 20 });
  };
};

// A smooth line through points, using midpoints as on-curve joins.
function smooth(points: [number, number][]) {
  let d = `M${pt(...points[0])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [ax, ay] = points[i], [bx, by] = points[i + 1];
    d += `Q${pt(ax, ay)} ${pt((ax + bx) / 2, (ay + by) / 2)}`;
  }
  return d + `L${pt(...points[points.length - 1])}`;
}

export const Snail: Drawing = root => {
  const snail = part(root, "g");
  const shell = part(snail, "g");
  const coil = path(shell, "M2 13a6 6 0 1 0 12 0 4 4 0 1 0-8 0 2 2 0 0 0 4 0");
  part(shell, "circle", { cx: 10, cy: 13, r: 8 });
  const body = path(snail, "");
  const feelers = [path(snail, ""), path(snail, "")];
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.6;
    // A slow muscle wave rolls forward along the foot, pressing it down.
    const foot: [number, number][] = [];
    for (let i = 0; i <= 8; i++) {
      const fx = 2 + 1.5 * i;
      const crest = Math.max(0, Math.sin(2 * Math.PI * (t / P * 2) - fx * .55));
      foot.push([fx, 21 + .95 * h * crest * crest * Math.sin(Math.PI * i / 8)]);
    }
    const tuck = 2.6 * hold - 1 * free * pop(click);
    // The neck stretches up and settles with each slow stride.
    const hy = 7 + tuck + .4 * y - 1.1 * h * (.5 + .5 * wave(t, P / 2, .1));
    set(body, { d: `${smooth(foot)}C18.4 21 22 17.4 22 13V${r3(hy)}A2 2 0 1 0 18 ${r3(hy)}V13` });
    // The coil turns in and back, tightening on pressure and unwinding on release.
    const turn = 36 * h * wave(t, P, -.1) + 20 * hold - 40 * free * late(click, .08);
    pose(coil, { turn, sx: 1 - .07 * hold, cx: 10, cy: 13 });
    const lift = .35 * h * Math.max(0, wave(t, P / 2, -.3));
    pose(shell, { x: -.2 * hold, y: -lift, cx: 10, cy: 13 });
    // Feelers take turns testing the air, both reaching toward the pointer.
    const test = h * wave(t, P, .2);
    [[19.1, -1.1], [20.9, 1.1]].forEach(([bx, dx], i) => {
      const side = i ? 1 : -1;
      const mine = side * test;
      const len = 1 + .45 * near + .3 * Math.max(0, mine) - .45 * hold + .5 * free * pop(click);
      const angle = 10 * x - 10 * side * y + 18 * mine - side * 40 * hold + 22 * free * ring(click, 3);
      const by = hy - 1.8;
      const [ex, ey] = spin(bx + dx * len, by - 2.2 * len, bx, by, angle);
      set(feelers[i], { d: `M${pt(ex, ey)}L${pt(bx, by)}` });
    });
    pose(snail, { x: .4 * x + .3 * h * wave(t, P, .3), y: .3 * y, cx: 12, cy: 21 });
  };
};

type Arm = { vx: number; vy: number; ux: number; uy: number; len: number; twig: [number, number][] };

// Arms in order around the hub, so a shiver can travel from one to the next.
const ARMS: Arm[] = [
  [15.5, 12, 22, 12, [20, 10], [18.5, 12], [20, 14]],
  [14, 15, 17, 21, [18, 18], [15.25, 17.5], [14, 20]],
  [10, 15, 7, 21, [10, 20], [8.75, 17.5], [6, 18]],
  [8.5, 12, 2, 12, [4, 14], [5.5, 12], [4, 10]],
  [10, 9, 7, 3, [6, 6], [8.75, 6.5], [10, 4]],
  [14, 9, 17, 3, [14, 4], [15.25, 6.5], [18, 6]]
].map(([vx, vy, tx, ty, ...twig]) => {
  const len = Math.hypot(+tx - +vx, +ty - +vy), ux = (+tx - +vx) / len, uy = (+ty - +vy) / len;
  // Twig points in the arm's own frame, distance along and offset across.
  const local = (twig as number[][]).map(([px, py]) => [(px - +vx) * ux + (py - +vy) * uy, (px - +vx) * -uy + (py - +vy) * ux] as [number, number]);
  return { vx: +vx, vy: +vy, ux, uy, len, twig: local };
});

export const Snowflake: Drawing = root => {
  const flake = part(root, "g");
  path(flake, "M8.5 12 10 9h4l1.5 3-1.5 3h-4z");
  const arms = ARMS.map(() => path(flake, ""));
  const twigs = ARMS.map(() => path(flake, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.4;
    const burst = free * pop(click);
    ARMS.forEach((arm, i) => {
      const facing = Math.max(0, x * arm.ux + y * arm.uy);
      // One arm at a time, the shiver handed around the hub.
      const turnOf = (lag: number) => h * Math.max(0, Math.cos(2 * Math.PI * (t / P - i / 6 - lag))) ** 6;
      const shiver = turnOf(0) * Math.sin(2 * Math.PI * 7 * t);
      const twitch = turnOf(.05) * Math.sin(2 * Math.PI * 7 * t - 1.4);
      const angle = 11 * shiver + 6 * free * ring(click, 3) * (i % 2 ? 1 : -1);
      const stretch = 1 + .14 * facing - .1 * hold + .1 * burst;
      const open = 1 + .1 * near + .35 * facing + .45 * twitch - .5 * hold + .5 * free * late(click, .06);
      const c = Math.cos(rad(angle)), s = Math.sin(rad(angle));
      const ux = arm.ux * c - arm.uy * s, uy = arm.ux * s + arm.uy * c;
      const at = (d: number, n: number) => pt(arm.vx + ux * d - uy * n, arm.vy + uy * d + ux * n);
      set(arms[i], { d: `M${at(0, 0)}L${at(arm.len * stretch, 0)}` });
      const [mid] = [arm.twig[1]];
      set(twigs[i], {
        d: "M" + arm.twig.map(([d, n], k) => k === 1 ? at(d * stretch, n) : at(mid[0] * stretch + (d - mid[0]) * (.8 + .2 * open), n * open)).join("L")
      });
    });
    pose(flake, { x: .45 * x, y: .45 * y, cx: 12, cy: 12 });
  };
};

export const Sofa: Drawing = root => {
  const sofa = part(root, "g");
  const back = path(sofa, "");
  const seat = path(sofa, "");
  path(sofa, "M4 18v2");
  path(sofa, "M20 18v2");
  const seam = path(sofa, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.2;
    const rebound = free * pop(click);
    // The back cushions plump one after the other, both springing on release.
    const plump = h * wave(t, P);
    const left = 1.25 * h * (.5 + .5 * plump) + .35 * Math.max(0, -y) + 1.1 * rebound;
    const right = 1.25 * h * (.5 - .5 * plump) + .35 * Math.max(0, -y) + 1.1 * free * late(click, .08);
    // Arms close in for a hug late in each loop, lean toward the pointer, and spread wide on release.
    const hug = .35 * near + 1.1 * h * (.5 + .5 * wave(t, P, -.3)) + .55 * h * wave(t, P / 2) - 1.1 * free * late(click, .14);
    const hl = hug + .9 * x, hr = hug - .9 * x;
    const sink = 1.9 * hold + .4 * Math.max(0, y) - .7 * rebound + .5 * h * wave(t, P / 2, .15);
    const drop = .35 * hold;
    set(back, {
      d: `M${pt(20 - hr, 9)}L20 6A2 2 0 0 0 18 4Q15 ${r3(4 - 2 * right)} 12 4Q9 ${r3(4 - 2 * left)} 6 4A2 2 0 0 0 4 6L${pt(4 + hl, 9)}`
    });
    set(seat, {
      d: `M2 16A2 2 0 0 0 4 18H20A2 2 0 0 0 22 16L${pt(22 - hr, 11)}A2 2 0 0 0 ${pt(18 - hr, 11)}L18 ${r3(12.5 + drop)}A.5 .5 0 0 1 17.5 ${r3(13 + drop)}Q12 ${r3(13 + drop + 2 * sink)} 6.5 ${r3(13 + drop)}A.5 .5 0 0 1 6 ${r3(12.5 + drop)}L${pt(6 + hl, 11)}A2 2 0 0 0 ${pt(2 + hl, 11)}Z`
    });
    // The seam between the cushions sways away from whichever one is plumping.
    // A quarter beat late, so it sweeps fastest exactly where the cushions turn over.
    const sway = 1.25 * h * wave(t, P, -.25) + .5 * x;
    set(seam, { d: `M12 4Q${pt(12 + 2 * sway, 8.5)} 12 ${r3(13 + drop + sink)}` });
    pose(sofa, { x: .3 * x, y: .3 * y, cx: 12, cy: 20 });
  };
};

const WISPS = [
  "M6.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.735 1.62",
  "M11.248 3c.273.1.808.53.747 1.36-.05.83-.938 1.2-.989 2.02-.06.78.333 1.24.727 1.62",
  "M16.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.725 1.62"
].map(absolute);
const BOWL = absolute("M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z");

export const Soup: Drawing = root => {
  const pot = part(root, "g");
  const bowl = path(pot, "");
  const spoon = path(pot, "M19.5 12 22 6");
  path(pot, "M7 21h10");
  const wisps = WISPS.map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.1;
    // The bowl squats on its base, lowering the rim and the steam with it.
    const squat = .13 * hold - .06 * free * late(click, .2);
    set(bowl, { d: warp(BOWL, (px, py) => [12 + (px - 12) * (1 + .4 * squat), 21 - (21 - py) * (1 - squat)]) });
    const rim = 9 * squat;
    pose(spoon, { y: rim, turn: 10 * h * wave(t, P / 2, .1) + 3 * x - 6 * hold, cx: 19.5, cy: 12 });
    pose(pot, { x: .3 * x, y: .45 * y, turn: 3.5 * h * wave(t, P, .3) + 1.5 * x, cx: 12, cy: 21 });
    WISPS.forEach((seg, i) => {
      // Each voice comes in a third of a bar after the one before.
      const beat = (t / P) - i / 3;
      const rise = .7 * h * (.5 - .5 * Math.cos(2 * Math.PI * beat));
      const whoosh = free * late(click, .07 * i);
      const tall = 1 - .5 * hold - .22 * y + .14 * whoosh;
      const lift = rise + .8 * whoosh;
      set(wisps[i], {
        d: warp(seg, (px, py) => {
          const up = (8 - py) / 5;
          const sway = .95 * h * Math.sin(2 * Math.PI * (beat - .35 * up)) + 1 * x + .6 * near * (i - 1) * .3;
          return [px + up * sway + .3 * x, 8 + rim + .45 * y - (8 - py) * tall - lift * (.4 + .6 * up)];
        })
      });
    });
  };
};

const SPADE = absolute("M2 14.499a5.5 5.5 0 0 0 9.591 3.675.6.6 0 0 1 .818.001A5.5 5.5 0 0 0 22 14.5c0-2.29-1.5-4-3-5.5l-5.492-5.312a2 2 0 0 0-3-.02L5 8.999c-1.5 1.5-3 3.2-3 5.5");

export const Spade: Drawing = root => {
  const card = part(root, "g");
  const body = path(card, "");
  const stem = path(card, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 1.8;
    // Shoulders shrug in turn, one always on its way up as the other drops.
    const shrug = h * wave(t, P);
    const shL = .7 * h + 1.1 * shrug, shR = .7 * h - 1.1 * shrug;
    // The point tips like a hat toward the pointer, nods on the beat and flicks on release.
    const tipX = 1.5 * x + .5 * h * wave(t, P / 2, .25) + 2.2 * free * ring(click, 3);
    const tipY = .9 * y - .45 * near + .4 * h * wave(t, P / 2);
    const swell = .12 * hold + .06 * free * pop(click);
    const sink = 1.2 * hold;
    set(body, {
      d: warp(SPADE, (px, py) => {
        const low = clamp((py - 8) / 7), top = clamp((10 - py) / 7);
        const dy = -shL * clamp((12 - px) / 7) * low - shR * clamp((px - 12) / 7) * low;
        // The lower edges lift out of the sink so the stem keeps its length under a full hold.
        const lift = 1 - 1.6 * clamp((py - 13) / 6);
        return [12 + (px - 12) * (1 + swell * low) + tipX * top, py + dy + tipY * top + sink * lift];
      })
    });
    // The stem taps twice a bar, and kicks out sideways after the flick.
    const tap = h * Math.max(0, wave(t, P / 2, .1)) ** 3;
    const kick = 34 * free * late(click, .12);
    const foot = 18 - .38 * sink;
    const [ex, ey] = spin(12, 22 + .4 * hold - .9 * tap, 12, foot, kick);
    set(stem, { d: `M${pt(12, foot)}L${pt(ex, ey)}` });
    pose(card, { x: .4 * x, y: .3 * y - .5 * tap, cx: 12, cy: 22 });
  };
};

const HEAD = absolute("M8.8 20v-4.1l1.9.2a2.3 2.3 0 0 0 2.164-2.1V8.3A5.37 5.37 0 0 0 2 8.25c0 2.8.656 3.054 1 4.55a5.8 5.8 0 0 1 .029 2.758L2 20");

// A sound wave as an arc around the mouth, found from its Lucide chord so rest is exact.
function wave3(x1: number, y1: number, x2: number, y2: number, r0: number) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, half = Math.hypot(x2 - x1, y2 - y1) / 2;
  const back = Math.sqrt(r0 * r0 - half * half);
  const cx = mx - back * (y1 - y2) / (2 * half), cy = my - back * (x2 - x1) / (2 * half);
  const a1 = Math.atan2(y1 - cy, x1 - cx), a2 = Math.atan2(y2 - cy, x2 - cx);
  return (r: number, spread: number, lean: number) => {
    const at = (a: number) => pt(cx + r * Math.cos(a * spread + rad(lean)), cy + r * Math.sin(a * spread + rad(lean)));
    return `M${at(a1)}A${r3(r)} ${r3(r)} 0 0 0 ${at(a2)}`;
  };
}
const NEAR_WAVE = wave3(17, 15, 16.975, 10.025, 3.5);
const FAR_WAVE = wave3(19.8, 17.8, 19.803, 7.197, 7.5);

export const Speech: Drawing = root => {
  const head = path(root, "");
  const far = path(root, "");
  const close = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2;
    // Four syllables a bar with the stress on the first.
    const talk = (time: number) => h * (.5 - .5 * Math.cos(2 * Math.PI * 4 * time / P)) * (.8 + .2 * wave(time, P, .2));
    const jaw = 1.7 * talk(t) - .35 * hold + .6 * free * pop(click);
    const lift = 5 * near - 4 * y + 3 * talk(t - .05);
    set(head, {
      d: warp(HEAD, (px, py) => {
        const w = clamp((px - 8.5) / 3) * clamp((py - 12.5) / 2.5);
        return spin(px - .3 * jaw * w + .4 * x, py + jaw * w + .3 * y, 6, 19, -lift);
      })
    });
    // The near wave echoes a little late, the far one later still.
    const lean = 10 * y - .3 * lift;
    const r1 = 3.5 + .9 * talk(t - .1) - .45 * hold + 1.1 * free * pop(click);
    const r2 = 7.5 + 1 * talk(t - .26) - 1.5 * hold + 1.1 * free * late(click, .2);
    set(close, { d: NEAR_WAVE(r1, 1 - .2 * hold, lean) });
    set(far, { d: FAR_WAVE(r2, 1 - .25 * hold, lean * .7) });
    pose(close, { x: .5 * x, y: .2 * y });
    pose(far, { x: .7 * x, y: .2 * y });
  };
};
