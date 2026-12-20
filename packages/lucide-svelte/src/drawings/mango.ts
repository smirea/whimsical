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

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pt = (px: number, py: number) => `${r3(px)} ${r3(py)}`;
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;
const rad = (deg: number) => deg * Math.PI / 180;

// Rotate a point about a pivot, in degrees clockwise on screen.
function spin(px: number, py: number, cx: number, cy: number, deg: number): [number, number] {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)), dx = px - cx, dy = py - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
}

type Seg = { c: string; v: number[] };

// Parse a Lucide path into absolute M, L, C, A and Z segments so its points can be moved.
function absolute(d: string) {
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
      const v = [num(), num(), num(), num(), num(), ox + num(), oy + num()];
      px = v[5]; py = v[6]; segs.push({ c: "A", v }); continue;
    }
    throw new Error(`Unsupported path command ${cmd}`);
  }
  return segs;
}

function warp(segs: Seg[], move: (px: number, py: number) => [number, number]) {
  let d = "";
  for (const { c, v } of segs) {
    if (c === "Z") d += "Z";
    else if (c === "A") d += `A${v[0]} ${v[1]} ${v[2]} ${v[3]} ${v[4]} ${pt(...move(v[5], v[6]))}`;
    else {
      const out: string[] = [];
      for (let k = 0; k < v.length; k += 2) out.push(pt(...move(v[k], v[k + 1])));
      d += c + out.join(" ");
    }
  }
  return d;
}

export const Mango: Drawing = root => {
  const fruit = part(root, "g");
  path(fruit, "M7 22a4 4 0 0 1-2.62-7.023A2 2 0 0 0 5 13.383V10a8 8 0 1 1 16 0A12 12 0 0 1 9 22z");
  const sprig = part(fruit, "g");
  path(sprig, "m17 6 3-3");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const hop = free * pop(click);
    const boing = free * ring(click, 2.5);
    // Rolls onto its plump right side to show the sunny cheek, then rocks back. The belly swells as it lands.
    const roll = h * wave(t, 2.3);
    const swell = h * (.5 + .5 * wave(t, 2.3, -.08));
    const jiggle = h * wave(t, 2.3 / 2, .1);
    pose(fruit, {
      x: .6 * x + .3 * roll - .4 * jiggle,
      y: .5 * y - .3 * near - 1.5 * hop + .5 * hold,
      turn: 5 * x + 9 * roll + 4 * boing,
      sx: 1 + .07 * swell + .03 * jiggle + .1 * hold - .03 * near * y + .05 * boing,
      sy: 1 - .03 * swell - .04 * jiggle - .14 * hold + .04 * near * -y - .06 * boing,
      cx: 12, cy: 22,
    });
    // The stem nods toward the pointer, flicks a beat after the roll and springs on release.
    const nod = 18 * .707 * (x + y) - 8 * near;
    const flick = -26 * h * wave(t, 2.3, -.16) + 10 * h * pulse(phase(t, 2.3), .2, .3, .45);
    pose(sprig, { turn: nod + flick + 20 * hold + 34 * boing, cx: 18.3, cy: 4.7 });
  };
};

export const Mars: Drawing = root => {
  const shaft = path(root, "");
  const head = path(root, "");
  const shield = part(root, "circle", { r: 6 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const jab = free * pop(click);
    const bob = free * ring(click, 2.5);
    const ph = phase(t, 2);
    // A parade thrust to the northeast, held for a beat, then a smart recoil past rest.
    const thrust = h * (pulse(ph, 0, .14, .5) - .4 * pulse(ph, .5, .62, .88));
    const lag = phase(t - .18, 2);
    const behind = h * (pulse(lag, 0, .18, .55) - .35 * pulse(lag, .55, .7, .95));
    const sway = h * wave(t, 2, .15);
    const march = h * wave(t, 1, .3);
    const r = 6 - .45 * hold;
    // The shield recoils down and left as the spear jabs, keeping the whole sign in the button.
    const cx = 10 + .7 * x + .75 * behind - .3 * march - .6 * hold - .9 * jab;
    const cy = 14 + .5 * y - .75 * behind + .45 * march + .6 * hold + .9 * jab + 1.1 * bob;
    set(shield, { cx: r3(cx), cy: r3(cy), r: r3(r) });
    // The spear salutes toward the pointer and reaches along its own line.
    const a = rad(-45 + 10 * .707 * (x + y) + 7 * sway - 4 * near + 9 * bob);
    const ux = Math.cos(a), uy = Math.sin(a);
    const ax = cx + r * ux, ay = cy + r * uy;
    const len = 9.546 + .5 * .707 * (x - y) + .3 * near + 2.2 * thrust - 2.4 * hold + 1.6 * jab;
    const tx = ax + len * ux, ty = ay + len * uy;
    set(shaft, { d: `M${pt(tx, ty)}L${pt(ax, ay)}` });
    // Arrowhead arms, rotated with the spear from their rest directions.
    const turn = a + Math.PI / 4, c = Math.cos(turn), s = Math.sin(turn);
    set(head, { d: `M${pt(tx - 5 * c, ty - 5 * s)}L${pt(tx, ty)}L${pt(tx - 5 * s, ty + 5 * c)}` });
  };
};

export const Martini: Drawing = root => {
  const bowl = path(root, "M12 12 4.207 4.207A.707.707 0 0 1 4.707 3h14.586a.707.707 0 0 1 .5 1.207z");
  const stem = path(root, "");
  const foot = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const whirl = free * ring(click, 2);
    const flick = free * pop(click);
    // Swirls side to side, and twice a loop the bowl narrows as if turning on its toe.
    const swirl = h * wave(t, 2.4);
    const toe = h * (.5 - .5 * wave(t, 1.2));
    const bx = .9 * x + 1 * swirl - .6 * whirl;
    const by = .8 * y - .3 * near - .5 * toe + 2.2 * hold - 1.1 * flick;
    // Lean saturates so the bowl never tips far enough to read as a flag.
    const lean = 10 * x + 10 * swirl + 22 * whirl - 3 * hold;
    pose(bowl, {
      x: bx, y: by,
      turn: 15 * Math.tanh(lean / 15),
      sx: 1 - .22 * toe - .3 * pulse(click, 0, .1, .26) * free + .08 * hold, sy: 1 - .1 * hold,
      cx: 12, cy: 12,
    });
    // The stem twists behind the bowl and springs on release. The foot slides the other way.
    const fx = -.45 * swirl - .3 * x + .4 * whirl;
    const bend = -1.1 * h * wave(t, 2.4, -.14) + .6 * h * wave(t, 1.2, -.2) + .6 * x + 1.6 * whirl;
    set(stem, { d: `M${pt(12 + bx, 12 + by)}Q${pt(12 + (bx + fx) / 2 + bend, 17 + by / 2)} ${pt(12 + fx, 22)}` });
    const half = 5 * (1 - .22 * h * (.5 - .5 * wave(t, 1.2, -.08))) + .5 * hold;
    set(foot, { d: `M${pt(12 + fx - half, 22)}h${r3(2 * half)}` });
  };
};

const RIBBON = absolute("M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15");

export const Medal: Drawing = root => {
  const ribbon = path(root, "");
  const left = path(root, "");
  const right = path(root, "");
  const bar = path(root, "");
  const disc = part(root, "g");
  const face = part(disc, "ellipse", { cx: 12, cy: 17, ry: 5 });
  const numeral = path(disc, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const bob = free * pop(click);
    const flutter = free * ring(click, 3);
    // A pendulum swing from the top of the ribbons, hoping someone asks.
    const swing = h * wave(t, 2.2);
    const cross = h * (.5 - .5 * wave(t, 1.1, -.1));
    // Like any pendulum it rises a little at each end of the swing.
    const rise = h * (.5 - .5 * wave(t, 1.1, .25));
    const theta = -9 * x + 12 * swing;
    const dx = .2 * x + .8 * flutter;
    const dy = 1 * y - .2 * near - .8 * rise + 1.3 * hold - .8 * bob;
    pose(disc, { x: dx, y: dy, turn: theta, cx: 12, cy: 2 });
    // The disc flips over on release, keeping room for the numeral so it never vanishes.
    const flip = 1 - free * (.34 * pulse(click, 0, .13, .3) + .2 * pulse(click, .3, .44, .62));
    const wide = flip * (1 - .05 * hold);
    set(face, { rx: r3(5 * wide) });
    // The centre glints at the end of each swing.
    const glint = h * Math.abs(wave(t, 2.2)) ** 2;
    set(numeral, { d: `M12 18v${r3(-2 - .6 * glint)}h${r3((-.5 - 1 * glint) * wide)}` });
    // Ribbons follow the disc more as they get closer to it.
    const follow = (px: number, py: number, tail = 0): [number, number] => {
      const w = clamp((py - 2.2) / 9.8);
      // Lower ribbon tips pinch in with the turning rim so they stay on its edge.
      px = 12 + (px - 12) * mix(1, wide, clamp((py - 7.2) / 7.8));
      const [qx, qy] = spin(px, py, 12, 2, theta);
      return [mix(px, qx + dx, w) + tail * w, mix(py, qy + dy, w)];
    };
    set(ribbon, { d: warp(RIBBON, (px, py) => follow(px, py, (px < 12 ? 1 : -1) * .5 * flutter)) });
    const c = 1.4 * cross + .5 * hold;
    set(left, { d: `M${pt(...follow(11 + c, 12))}L${pt(...follow(5.12, 2.2))}` });
    set(right, { d: `M${pt(...follow(13 - c, 12))}L${pt(...follow(18.88, 2.2))}` });
    set(bar, { d: `M${pt(...follow(8, 7))}L${pt(...follow(16, 7))}` });
  };
};

export const Merge: Drawing = root => {
  const head = path(root, "");
  const lane = path(root, "");
  const right = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const shoot = free * pop(click);
    const wob = free * ring(click, 2.5);
    // The lanes zip in one after the other, a quarter loop apart, and the stem climbs in step
    // each time one lands while the head nods along a beat late.
    const zl = h * (.5 - .5 * wave(t, 2.2, .25));
    const zr = h * (.5 - .5 * wave(t, 2.2));
    const climb = h * (.5 - .5 * wave(t, 1.1, .3));
    const nod = h * wave(t, 1.1, .1);
    const sway = h * wave(t, 2.2, .45);
    const hx = .9 * x + .9 * sway + .5 * wob;
    const hy = .5 * y - .8 * near - 1.8 * climb + .7 * hold - 2.6 * shoot;
    const tilt = rad(10 * x + 12 * nod + 14 * wob);
    const tx = 12 + hx, ty = 2 + hy, c = Math.cos(tilt), s = Math.sin(tilt);
    set(head, { d: `M${pt(tx - 4 * c - 4 * s, ty - 4 * s + 4 * c)}L${pt(tx, ty)}L${pt(tx + 4 * c - 4 * s, ty + 4 * s + 4 * c)}` });
    // The left leg leaves the stem along its rest tangent so the joint stays smooth.
    const lx = 4 + 2.6 * zl + 2.2 * hold + .5 * x - .9 * y - .8 * wob, ly = 22 - 1.3 * zl - 1.3 * hold + .3 * y + .4 * shoot;
    // The junction itself lifts a little each time the stem climbs.
    const jy = -.6 * climb + .3 * hold;
    set(lane, { d: `M${pt(tx, ty)}L${pt(12, 12.3 + jy)}A4 4 0 0 1 ${pt(10.828, 15.172 + jy)}Q${pt(8.2 + .3 * (lx - 4), 17.8 + jy + .3 * (ly - 22))} ${pt(lx, ly)}` });
    const rx = 20 - 2.6 * zr - 2.2 * hold + .5 * x + .9 * y + .8 * wob, ry = 22 - 1.3 * zr - 1.3 * hold + .3 * y + .4 * shoot;
    const ex = 15 - .6 * zr - .8 * hold + .3 * x, ey = 17 - .3 * zr - .4 * hold + .2 * y + .5 * jy;
    set(right, { d: `M${pt(rx, ry)}L${pt(ex, ey)}` });
  };
};

export const Microscope: Drawing = root => {
  const stage = path(root, "M6 18h8");
  const base = path(root, "M3 22h18");
  const arm = path(root, "");
  const tube = part(root, "g");
  path(tube, "M9 14h2");
  path(tube, "M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z");
  const eye = part(tube, "g");
  path(eye, "M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const jolt = free * pop(click);
    const rock = free * ring(click, 2);
    const ph = phase(t, 2.4);
    // Bows to peer at the slide, then twists the eyepiece to wave at the tiny city.
    const bow = h * (.5 - .5 * wave(t, 2.4, .05));
    const hello = h * (.35 + .65 * pulse(ph, .3, .45, .95)) * wave(t, .4);
    // The tube tips from its lens so the lens never lands on the slide.
    const turn = 8 * x - 7 * y - 14 * bow - 4 * h * wave(t, 1.2, .6) - 6 * hold + 6 * rock;
    const ty = .4 * y + .3 * near + .4 * bow + .7 * hold - 1.6 * jolt;
    const tx = .5 * x - .3 * bow;
    pose(tube, { x: tx, y: ty, turn, cx: 10, cy: 12 });
    pose(eye, { turn: 12 * x - 10 * near + 7 * h * wave(t, 1.2, .3) + 18 * hello - 10 * jolt, cx: 10, cy: 6 });
    // The arm stays hooked to the tube and its curve swells as the tube bows.
    const [ax, ay] = spin(13, 8, 10, 12, turn);
    const r = 7 + .6 * bow + .9 * h * wave(t, 2.4, -.2) + .6 * hold;
    const foot = spin(14, 22, 12, 22, 2.5 * rock);
    set(arm, { d: `M${pt(...foot)}A${r3(r)} ${r3(r)} 0 1 0 ${pt(ax + tx + 1, ay + ty)}h-1` });
    pose(stage, { x: -.6 * x + 1.6 * h * wave(t, 2.4, -.3) + .6 * rock, y: .3 * y });
    pose(base, { turn: 2.5 * rock, cx: 12, cy: 22 });
  };
};

export const Microwave: Drawing = root => {
  const body = part(root, "g");
  const frame = part(body, "rect", { rx: 2 });
  const pane = part(body, "rect", { rx: 1 });
  const bar = path(body, "");
  const left = path(root, "");
  const right = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const hop = free * pop(click);
    const flash = free * pulse(click, 0, .1, .3);
    // Feet tap alternately, the box tipping a little onto the planted one.
    const step = wave(t, 1);
    const lf = h * clamp(step) ** 1.5, rf = h * clamp(-step) ** 1.5;
    const tip = 3 * (rf - lf) + 1.5 * x;
    const bx = .3 * x, by = .25 * y - 1.5 * hop;
    pose(body, { x: bx, y: by, turn: tip, cx: 12, cy: 19 });
    // Squeeze keeps the bottom planted and widens the walls.
    const sq = hold;
    set(frame, { x: r3(2 - .5 * sq), y: r3(4 + 1.4 * sq), width: r3(20 + sq), height: r3(15 - 1.4 * sq) });
    // The window warms in pulses and widens toward whoever comes near.
    // The flash grows mostly upward and downward, where the box has more room.
    const warm = h * wave(t, 1, .4);
    const gx = .4 * near + .4 * warm + .4 * flash - .5 * sq, gy = .2 * near + .45 * warm + .7 * flash - .3 * sq;
    const wx = 6 + .35 * x - gx, wy = 8 + .25 * y - gy + .9 * sq;
    set(pane, { x: r3(wx), y: r3(wy), width: r3(8 + 2 * gx), height: r3(7 + 2 * gy - .6 * sq) });
    // The side bar drums four times a loop, between the feet.
    const drum = h * pulse(phase(t - .12, .5), 0, .2, .75);
    set(bar, { d: `M${pt(18 + .2 * x, 8 + 1 * sq - .9 * drum)}L${pt(18 + .2 * x, 15 - .2 * drum)}` });
    const foot = (fx: number, lift: number) => {
      const [px, py] = spin(fx, 19, 12, 19, tip);
      return `M${pt(px + bx, py + by)}L${pt(px + bx - .4 * x, py + by + 2 - 1.1 * lift + .6 * hop - .3 * sq)}`;
    };
    set(left, { d: foot(6, lf) });
    set(right, { d: foot(18, rf) });
  };
};

const BOARD = absolute("M18.172 6a2 2 0 0 1 1.414.586l2.06 2.06a1.207 1.207 0 0 1 0 1.708l-2.06 2.06a2 2 0 0 1-1.414.586H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z");

export const Milestone: Drawing = root => {
  const low = path(root, "");
  const high = path(root, "");
  const board = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const snap = free * ring(click, 2.5);
    const twang = free * ring(click, 4);
    const lift = free * pop(click);
    // Swings round on the post to point at moths, foreshortening as it swivels.
    const swing = h * wave(t, 2.4);
    const swivel = h * (.5 - .5 * wave(t, 2.4, .25));
    const wag = h * wave(t, .8, .1) * (.8 + .2 * swivel);
    const turn = 9 * y + 3 * x + 11 * swing + 6 * hold - 12 * snap;
    const sx = 1 - .2 * clamp(-x) + .05 * clamp(x) - .26 * swivel;
    const ox = .8 * x - .8 * swing, oy = -.3 * near + .3 * y + 1.2 * hold - .8 * lift;
    const move = (px: number, py: number): [number, number] => {
      const [qx, qy] = spin(12 + (px - 12) * sx, py, 12, 9.5, turn);
      return [qx + ox, qy + oy];
    };
    // The point wags on its own, the tip moving most.
    set(board, { d: warp(BOARD, (px, py) => move(px, py + 1.5 * wag * clamp((px - 18) / 3.6))) });
    // The lower post leans back against the swing and twangs on release.
    const [lx, ly] = move(12, 13), [hx, hy] = move(12, 6);
    const lean = -1.2 * swing - .3 * x;
    set(low, { d: `M${pt(lx, ly)}Q${pt((lx + 12) / 2 + lean + 1.6 * twang, (ly + 21) / 2)} 12 21` });
    set(high, { d: `M${pt(hx, hy)}L${pt(12 + .7 * (hx - 12), 3 + .6 * (hy - 6))}` });
  };
};

export const Milk: Drawing = root => {
  const bottle = part(root, "g");
  const body = path(bottle, "");
  const line = path(bottle, "");
  const cap = part(bottle, "g");
  const lid = path(cap, "");
  const BODY = absolute("M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const leap = free * pop(click);
    const spinCap = free * ring(click, 2.5);
    // The milk sloshes ahead and the bottle sways the other way to keep it level.
    const slosh = h * wave(t, 2);
    const sway = -h * wave(t, 2, -.1);
    pose(bottle, { x: .4 * x, y: .35 * y, turn: 4 * x + 7 * sway, cx: 12, cy: 22 });
    // Neck straightens up toward praise and squashes into the shoulders under pressure.
    const rise = -.6 * near + .5 * y + .5 * clamp(y) + 1.5 * hold - .3 * leap;
    const neck = (py: number) => clamp((10.2 - py) / 8.2);
    set(body, {
      d: warp(BODY, (px, py) => {
        const w = neck(py);
        return [px + w * (.5 * x) + (px - 12) * .14 * hold * Math.sin(Math.PI * w), py + w * rise];
      }),
    });
    const capY = rise - 1.1 * leap;
    pose(cap, { x: .5 * x, y: capY, turn: -16 * h * wave(t, 2, -.25) + 6 * x + 28 * spinCap, cx: 12, cy: 2 });
    set(lid, { d: `M${pt(8 - .3 * hold, 2)}h${r3(8 + .6 * hold)}` });
    // The cream line keeps its two waves between the walls.
    const ly = 15 + .3 * y - 1.4 * leap + .4 * hold;
    const slope = .17 * slosh - rad(5 * sway) * .9 + .06 * x;
    const a = Math.max(.05, .5023 + .4 * h * wave(t, 1, .2) + .6 * leap - .2 * hold);
    const half = Math.hypot(2.5, 2.5 * slope);
    const r = (half * half + a * a) / (2 * a);
    set(line, { d: `M${pt(7, ly - 5 * slope)}A${r3(r)} ${r3(r)} 0 0 1 ${pt(12, ly)}A${r3(r)} ${r3(r)} 0 0 0 ${pt(17, ly + 5 * slope)}` });
  };
};

const HEAD = absolute("M10 22c2.761 0 5-1.79 5-4-4.42 0-4.08-5-8.5-5a1 1 0 1 0 0 9za3 3 0 0 1-3-3");
const COLLAR = absolute("m6.98 13.02 2.665-2.664a1.21 1.21 0 0 1 1.71 0l2.29 2.288a1.21 1.21 0 0 1 0 1.712l-2.088 2.087");

export const Mop: Drawing = root => {
  const head = path(root, "");
  const handle = path(root, "");
  const collar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const flick = free * pop(click);
    const swing = free * ring(click, 2);
    // The handle leads a little waltz circle, the head dragging a beat behind.
    const lead = h * wave(t, 2.4), leadY = h * wave(t, 2.4, .25);
    const drag = h * wave(t, 2.4, -.14), dragY = h * wave(t, 2.4, .11);
    const swish = h * wave(t, 1.2, -.3);
    const count = h * wave(t, .8, .1);
    const hx = .4 * x + 1.2 * drag - .6 * swing, hy = .2 * y + .5 * dragY;
    const ht = 4 * x + 8 * drag - 9 * flick;
    const flat = hold;
    const move = (px: number, py: number): [number, number] => {
      // Strands nearer the floor trail further and swish on their own.
      const w = clamp((py - 13) / 9);
      let [qx, qy] = spin(px, py, 11, 13, ht + 10 * w * swish);
      qx += hx + w * (.9 * swish - .8 * swing) + (qx - 10) * .14 * flat;
      qy += hy - w * (1.6 * flick + .5 * count);
      qy = 22 - (22 - qy) * (1 - .22 * flat);
      return [qx, qy];
    };
    set(head, { d: warp(HEAD, move) });
    set(collar, { d: warp(COLLAR, move) });
    const [bx, by] = move(12.5, 11.5);
    const tx = 22 + 1.1 * x + 1.4 * lead + 2.2 * swing - 1.1 * flat;
    const ty = 2 + 1.1 * y - .4 * near + .9 * leadY + .9 * flat - 1 * flick;
    set(handle, { d: `M${pt(bx, by)}L${pt(tx, ty)}` });
  };
};
