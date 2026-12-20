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

const DECK = absolute("M6.95 17h5.142c.523 0 .95-.406 1.063-.916a6.5 6.5 0 0 1 5.345-5.009");

export const Scooter: Drawing = root => {
  const ride = part(root, "g");
  const stem = path(ride, "M21 4h-3.5l2 11.05");
  const deck = path(ride, "");
  part(ride, "circle", { cx: 19.5, cy: 17.5, r: 2.5 });
  const back = part(ride, "circle", { cx: 4.5, cy: 17.5, r: 2.5 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const hop = free * pop(click);
    const twang = free * ring(click, 3);
    const thud = free * late(click, .22);
    // A kick then a long coast. The push is quick, the glide drifts back slowly.
    const P = 1.8;
    const kick = h * (wave(t, P) + .35 * wave(t, P / 2, .25));
    const coast = h * wave(t, P, -.12);
    // Wheels take the skirting-board seams one after the other.
    const bumpF = h * Math.max(0, wave(t, P / 2, .1)) ** 2;
    const bumpB = h * Math.max(0, wave(t, P / 2, -.15)) ** 2;
    // The front wheel hops on release, tipping the whole scooter back on its rear wheel.
    pose(ride, {
      x: .55 * x + 1.1 * kick, y: .3 * y + .5 * hold - .5 * thud,
      turn: -2.2 * bumpF + 1.6 * bumpB - 12 * hop - .8 * kick + 1.2 * y, cx: 4.5, cy: 20
    });
    // The bar leans into the ride and twangs back and forth after the hop.
    const lean = 7 * near + 4.5 * x - 2 * y + 6 * coast + 3 * h * wave(t, P / 4, .3) - 5 * hold + 15 * twang;
    pose(stem, { turn: lean, cx: 19.5, cy: 15 });
    // The deck sags in the middle under weight while its tip stays on the stem.
    const sag = 1.5 * hold + .45 * bumpB - .3 * hop;
    set(deck, {
      d: warp(DECK, (px, py) => {
        const tip = clamp((px - 13) / 5.6);
        const [sx, sy] = spin(px, py, 19.5, 15, lean * tip);
        return [sx, sy + sag * Math.sin(Math.PI * clamp((px - 6.95) / 11.6)) * (1 - tip * .6)];
      })
    });
    set(back, { cy: r3(17.5 - .35 * bumpB + .25 * hold) });
  };
};

// A periodic phase in [0,1). Every profile built on it returns to its start value.
const frac = (u: number) => (u % 1 + 1) % 1;

// Thread positions: the short one hangs from the lower edge, the others cross both.
const THREAD_X = [14, 10, 6];

export const Screw: Drawing = root => {
  const body = part(root, "g");
  const threads = [path(body, "M14 13v2"), path(body, "M10 9v10"), path(body, "M6 13v8")];
  const shank = path(body, "");
  const head = path(body, "M20.819 11.575a6 6 0 0 0 .969-5.162.6.6 0 0 0-.981-.219l-.455.454a1.2 1.2 0 0 1-1.704 0l-1.296-1.296a1.2 1.2 0 0 1 0-1.704l.454-.453a.595.595 0 0 0-.219-.98 6 6 0 0 0-5.162.967 2 2 0 0 0-.222 3.019l5.596 5.597a2 2 0 0 0 3.02-.222");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const popped = free * pop(click);
    const settle = free * ring(click, 2);
    // Two firm quarter-thread ticks, then a slow wind back. No hurry, no slack.
    const P = 2.4;
    const ph = frac(t / P);
    const tick = (u: number) => ramp(u, 0, .14) + ramp(u, .24, .38) - 2.4 * ramp(u, .48, .76) + .4 * ramp(u, .8, .96);
    const turn = h * tick(ph);
    // The shank drives toward its tip along the diagonal.
    // Each tick ends in a small bite, the tip shoving in and the shank shuddering back.
    const bite = h * (pulse(ph, .08, .16, .3) + pulse(ph, .32, .4, .52) - .6 * pulse(ph, .5, .64, .8) + .5 * pulse(ph, .84, .93, 1));
    const drive = .32 * turn + .45 * bite + 1.2 * hold - .5 * popped;
    pose(body, { x: .45 * x - drive * S, y: .45 * y + drive * S });
    const twist = 9 * near + 7 * x - 6 * y + 16 * turn - 6 * hold * hold + 14 * settle;
    const lift = 1.7 * popped - .5 * hold * hold;
    pose(head, { x: lift * S, y: -lift * S, turn: twist, cx: 17.6, cy: 6.4 });
    // Both shank edges start on the head's underside wherever it has turned to.
    const [ax, ay] = spin(16.5, 10.5, 17.6, 6.4, twist), [bx, by] = spin(13.5, 7.5, 17.6, 6.4, twist);
    const lo = [ax + lift * S - 16.5, ay - lift * S - 10.5], up = [bx + lift * S - 13.5, by - lift * S - 7.5];
    set(shank, { d: `M${pt(16.5 + lo[0], 10.5 + lo[1])}L5.706 21.294A2.4 2.4 0 0 1 4.002 22H2.5a.5.5 0 0 1-.5-.5v-1.502a2.4 2.4 0 0 1 .706-1.704L${pt(13.5 + up[0], 7.5 + up[1])}` });
    // Threads wind toward the tip one after another and unwind up the shank on release.
    // Each rides the edges it crosses, which lean further the nearer they are to the head.
    threads.forEach((line, i) => {
      const slide = (.55 - .12 * i) * h * tick(frac(ph - .05 - .05 * i)) - 1.5 * free * late(click, .06 * i) + .25 * hold * (1 - i);
      const at = THREAD_X[i] - slide * S;
      const u = clamp((at - 5.706) / 10.794), v = clamp((at - 2.706) / 10.794), w = i ? .5 : 1;
      const ox = w * u * lo[0] + (1 - w) * v * up[0], oy = w * u * lo[1] + (1 - w) * v * up[1];
      pose(line, { x: -slide * S + ox, y: slide * S + oy });
    });
  };
};

const TIP = "M17 7h2.75a1 1 0 0 0 .874-.515l1.25-2.253a1 1 0 0 0-.168-1.194l-.75-.747a1 1 0 0 0-1.041-.233l-2.4 1.318A1 1 0 0 0 17 4.25z";
const GRIP = absolute("M9.648 11.351a1.2 1.2 0 0 1 1.703 0l1.295 1.297a1.2 1.2 0 0 1 0 1.704l-.312.312c-.264.264-.605.43-.94.595a2.5 2.5 0 0 0-1.135 1.136c-.166.335-.332.677-.597.94L5.623 21.38a2.1 2.1 0 0 1-3.462-2.312 2.1 2.1 0 0 1 .46-.688l4.04-4.042c.264-.265.607-.432.943-.597a2.5 2.5 0 0 0 1.136-1.137c.166-.337.333-.68.598-.945z");

export const Screwdriver: Drawing = root => {
  const tool = part(root, "g");
  const tip = path(tool, TIP);
  const shaft = path(tool, "");
  const grip = path(tool, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const jab = free * pop(click);
    const spinBack = free * ring(click, 2.5);
    // Nervous: a quick double roll of the handle, never the same length twice in a row.
    const P = 1.5;
    const roll = h * (wave(t, P / 3) + .45 * wave(t, P / 2, .3));
    const test = h * wave(t, P, .1);
    // Rolling about its own axis flattens the handle across that axis, never to nothing.
    const flat = .2 * h * (.5 + .5 * wave(t, P / 3, .25)) + .3 * Math.abs(spinBack) + .12 * hold;
    set(grip, {
      d: warp(GRIP, (px, py) => {
        const along = (px - py) * S, across = (px + py - 24) * S * (1 - flat);
        return [12 + (along + across) * S, 12 + (across - along) * S];
      })
    });
    pose(grip, { turn: 4 * roll + 12 * spinBack, cx: 12, cy: 12 });
    // The tip leans toward the pointer, tests one spot then another, and sinks into the handle under pressure.
    const out = .8 * near + 1.4 * jab - 1.6 * hold;
    const lean = 9 * test + 6 * x - 6 * y + 2 * roll;
    pose(tip, { x: out * S, y: -out * S, turn: lean, cx: 12, cy: 12 });
    // The shaft runs from the grip's pivot to the tip's base wherever the tip has gone.
    const [sx, sy] = spin(17, 7, 12, 12, lean);
    set(shaft, { d: `M${pt(sx + out * S, sy - out * S)}L12 12` });
    pose(tool, { x: .4 * x - .3 * jab * S, y: .4 * y + .3 * jab * S, turn: -3 * near * x + 2 * h * wave(t, P / 2, -.15), cx: 12, cy: 12 });
  };
};

export const Sheet: Drawing = root => {
  const frame = part(root, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2, ry: 2 });
  const head = part(root, "line", { x1: 3, x2: 21, y1: 9, y2: 9 });
  const row = part(root, "line", { x1: 3, x2: 21, y1: 15, y2: 15 });
  const left = part(root, "line", { x1: 9, x2: 9, y1: 9, y2: 21 });
  const right = part(root, "line", { x1: 15, x2: 15, y1: 9, y2: 21 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const burst = free * pop(click);
    const after = free * late(click, .14);
    // A polite shuffle. Rows make room first, the columns step aside a beat later.
    const P = 2.2;
    const flex = h * wave(t, P, -.4);
    // The grid squeezes toward its middle and springs back out past its edges.
    const k = 1 - .08 * hold + .05 * burst;
    const kc = 1 - .08 * hold + .05 * after;
    const fx = .25 * x + .3 * flex, fy = .2 * y - .3 * flex, gx = .4 * x, gy = .5 * y;
    const L = 12 - 9 * k - fx + gx, R = 12 + 9 * k + fx + gx, T = 12 - 9 * k - fy + gy, B = 12 + 9 * k + fy + gy;
    set(frame, { x: r3(L), y: r3(T), width: r3(R - L), height: r3(B - T) });
    const sy = (v: number) => 12 + (v - 12) * k;
    const sx = (v: number) => 12 + (v - 12) * kc;
    const hy = sy(9) + gy + .9 * near + .4 * y + 1 * h * wave(t, P) - .4 * burst;
    const ry = sy(15) + gy + .3 * y + 1 * h * wave(t, P, -.13);
    const lx = sx(9) + gx + .5 * x + 1 * h * wave(t, P, -.27);
    const rx = sx(15) + gx + .35 * x + 1 * h * wave(t, P, -.4);
    set(head, { x1: r3(L), x2: r3(R), y1: r3(hy), y2: r3(hy) });
    set(row, { x1: r3(L), x2: r3(R), y1: r3(ry), y2: r3(ry) });
    set(left, { x1: r3(lx), x2: r3(lx), y1: r3(hy), y2: r3(B) });
    set(right, { x1: r3(rx), x2: r3(rx), y1: r3(hy), y2: r3(B) });
  };
};

const SHELL = absolute("M14 11a2 2 0 1 1-4 0 4 4 0 0 1 8 0 6 6 0 0 1-12 0 8 8 0 0 1 16 0 10 10 0 1 1-20 0 11.93 11.93 0 0 1 2.42-7.22 2 2 0 1 1 3.16 2.44");

export const Shell: Drawing = root => {
  const shell = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const unspool = free * pop(click);
    const ripple = free * ring(click, 2.5);
    // A slow tide. The outer coil breathes first and the inner turns follow late.
    const P = 2.4;
    set(shell, {
      d: warp(SHELL, (px, py) => {
        const dx = px - 12, dy = py - 11, r = Math.hypot(dx, dy) || 1, rn = Math.min(1, r / 10);
        const ux = dx / r, uy = dy / r;
        const breath = h * (.11 * wave(t, P, -.3 * (1 - rn)) + .03 * wave(t, P / 3, -.5 * rn)) * rn;
        const toward = .1 * near * rn + .09 * (x * ux + y * uy) * rn;
        const k = 1 + breath + toward - .12 * hold * (.4 + .6 * rn) + .1 * unspool * rn * rn;
        // The lip of the mouth flares to listen and ripples when the wave breaks.
        const lip = clamp((8.5 - py) / 4) * clamp((9 - px) / 5);
        const flare = lip * (.9 * h * (.5 + .5 * wave(t, P, -.1)) + .5 * near + 1.2 * ripple - .6 * hold);
        return [12 + dx * k - flare * S + .35 * x, 11 + dy * k - flare * S + .35 * y];
      })
    });
  };
};

const WAVE = absolute("M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1");

export const Ship: Drawing = root => {
  const boat = part(root, "g");
  const cabin = part(boat, "g");
  const mast = path(cabin, "M12 2v2");
  path(cabin, "M19 12V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6");
  path(boat, "M12 9.189V13");
  path(boat, "M19.38 19A11.6 11.6 0 0 0 21 13l-8.188-3.639a2 2 0 0 0-1.624 0L3 13.001a11.6 11.6 0 0 0 2.81 7.76");
  const sea = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const rear = free * pop(click);
    const splash = free * late(click, .1);
    const rock = free * ring(click, 1.5);
    // A patient swell. The hull pitches and the cabin nods a moment after, like a bow to the gulls.
    const P = 2.6;
    const pitch = h * (wave(t, P) + .25 * wave(t, P / 2, .1));
    const heave = h * wave(t, P, .25);
    pose(boat, {
      x: .4 * x + .3 * pitch, y: .35 * y + .7 * heave + .9 * hold - .4 * rear,
      turn: 8 * pitch - 11 * rear + 4 * rock + 2 * x, cx: 12, cy: 17
    });
    pose(cabin, { turn: 7 * h * wave(t, P, -.14) + 3 * x - 3 * rock, cx: 12, cy: 12 });
    pose(mast, { turn: 16 * near * (.4 + .6 * x) + 10 * h * wave(t, P, -.24) - 8 * y * x, cx: 12, cy: 4 });
    // The wave rolls along under the hull, flattens under weight and splashes up at the ends.
    const roll = h * wave(t, P / 2, -.1);
    set(sea, {
      d: warp(WAVE, (px, py) => {
        const end = Math.abs(px - 12) / 10;
        const amp = 1 - .45 * hold + .3 * splash;
        return [px + 1 * roll + .2 * x, 20 + (py - 20) * amp + .3 * hold - 1.6 * splash * end * end + .6 * h * wave(t, P / 2, px / 10) * end + .25 * y];
      })
    });
  };
};

export const Shovel: Drawing = root => {
  const spade = part(root, "g");
  const grip = path(spade, "M21.56 4.56a1.5 1.5 0 0 1 0 2.122l-.47.47a3 3 0 0 1-4.212-.03 3 3 0 0 1 0-4.243l.44-.44a1.5 1.5 0 0 1 2.121 0z");
  const blade = part(spade, "g");
  path(blade, "M3 22a1 1 0 0 1-1-1v-3.586a1 1 0 0 1 .293-.707l3.355-3.355a1.205 1.205 0 0 1 1.704 0l3.296 3.296a1.205 1.205 0 0 1 0 1.704l-3.355 3.355a1 1 0 0 1-.707.293z");
  path(blade, "m9 15 7.879-7.878");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const heave = free * pop(click);
    const swing = free * ring(click, 2);
    // Dig, scoop, toss over the shoulder, and back for the next test hole.
    const P = 2.1;
    const ph = frac(t / P);
    const dip = pulse(ph, 0, .22, .5) - .3 * pulse(ph, .85, .95, 1);
    const toss = pulse(ph, .38, .6, .98);
    const pump = h * (pulse(ph, .15, .3, .45) - .6 * pulse(ph, .5, .62, .8));
    const turn = h * (-11 * dip + 13 * toss) - 8 * near * (.5 + .5 * (x - y) * S) + 3 * (x + y) * S + 11 * heave - 3 * hold;
    // The shaft pumps along its length. Pressure drives the blade into the ground.
    const along = 1.1 * pump - 1.3 * hold + .5 * h * toss;
    pose(spade, { x: .4 * x + along * S + .6 * h * toss, y: .4 * y - along * S - .4 * h * toss, turn, cx: 13, cy: 11 });
    pose(blade, { turn: 5 * h * wave(t, P, -.2) - 4 * hold + 6 * swing, cx: 12.6, cy: 11.4 });
    pose(grip, { turn: 22 * h * wave(t, P, -.3) + 30 * swing + 8 * x, cx: 19.2, cy: 4.8 });
  };
};

const SHRIMP = [
  "M10 2a3.28 3.28 0 0 0 3.227 1.798l6.17-.561A1 1 0 1 1 19.614 8H8.5a6.44 6.44 0 0 0-5.63 9.75A6.5 6.5 0 0 0 8.5 21c1.38 0 2-.5 2.5-1",
  "M10 8a8.5 8.5 0 0 0 0 8",
  "M11 22c-.5-.5-1.12-1-2.5-1a1 1 0 0 1 0-5H12a7 7 0 0 0 7-7V8",
  "M8 16c-2 0-4.5-4-4-6"
].map(absolute);

export const Shrimp: Drawing = root => {
  const shrimp = part(root, "g");
  const [body, back, tail, legs] = SHRIMP.map(() => path(shrimp, ""));
  const eye = path(shrimp, "M13 12h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const flick = free * pop(click);
    const whip = free * ring(click, 2.5);
    const wide = free * late(click, .05);
    // A slow curl under, a sharp snap out, a little overshoot. Scoot, scoot.
    const P = 1.6;
    const ph = frac(t / P);
    const snap = -ramp(ph, 0, .45) + ramp(ph, .45, .56) + .45 * pulse(ph, .5, .62, .8) - .25 * pulse(ph, .75, .88, 1);
    const curl = 16 * h * snap - 18 * hold + 22 * flick + 10 * whip + 7 * x - 5 * y - 4 * near;
    // The tail rotates about the belly, more the further down it hangs.
    const bend = (px: number, py: number): [number, number] => spin(px, py, 11, 13, curl * clamp((py - 12) / 9) ** 1.3);
    set(body, { d: warp(SHRIMP[0], bend) });
    set(tail, { d: warp(SHRIMP[2], bend) });
    const flex = .55 * h * wave(t, P, -.1) - .25 * h - .3 * hold;
    set(back, { d: warp(SHRIMP[1], (px, py) => bend(px + flex * Math.sin(Math.PI * clamp((py - 8) / 8)), py)) });
    const paddle = 22 * h * wave(t, P / 2, -.2) - 10 * hold;
    set(legs, { d: warp(SHRIMP[3], (px, py) => bend(...spin(px, py, 8, 16, paddle))) });
    // The eye darts toward the pointer and pops wide on release.
    pose(shrimp, { x: .4 * x, y: .4 * y });
    pose(eye, { x: .85 * x + .3 * h * wave(t, P / 2, .3) + .3 * near, y: .6 * y + .15 * near, sx: 1 + .45 * wide, cx: 13, cy: 12 });
  };
};

export const Shrink: Drawing = root => {
  const corners: [number, number][] = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
  const arrows = corners.map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2;
    corners.forEach(([dx, dy], i) => {
      // The secret travels clockwise. Each arrow darts in, nods, and eases out as the next one arrives.
      const u = frac(t / P - i / 4);
      const dart = h * (ramp(u, 0, .12) - ramp(u, .22, .62));
      const nod = h * (pulse(u, .06, .16, .4) - .4 * pulse(u, .4, .5, .7));
      const facing = (x * dx + y * dy) * S;
      const lean = .35 * near + .55 * (facing + Math.sqrt(facing * facing + .02 * near * near)) / 2;
      const back = free * (pop(clamp(click / .7)) - .6 * late(click, .12 + .08 * i));
      const s = 1.2 * dart + lean * (1 - .45 * hold) + 1 * hold - 1.3 * back;
      const vx = 12 + 3 * dx - s * S * dx + .35 * x, vy = 12 + 3 * dy - s * S * dy + .35 * y;
      const a = 14 * nod * dx * dy;
      const [ax, ay] = spin(vx, vy + 4.8 * dy, vx, vy, a);
      const [bx, by] = spin(vx + 4.8 * dx, vy, vx, vy, a);
      set(arrows[i], { d: `M${pt(vx + 6 * dx, vy + 6 * dy)}L${pt(vx, vy)}M${pt(ax, ay)}L${pt(vx, vy)}L${pt(bx, by)}` });
    });
  };
};

const CROWN = absolute("M17 8.8A6 6 0 0 1 13.8 20H10A6.5 6.5 0 0 1 7 8a5 5 0 0 1 10 0z");

export const Shrub: Drawing = root => {
  const plant = part(root, "g");
  path(plant, "M12 22v-5.172a2 2 0 0 0-.586-1.414L9.5 13.5");
  const fork = path(plant, "M14.5 14.5 12 17");
  const crown = path(plant, "");
  // Right, top and left lobes, swelling in that order.
  const lobes: [number, number][] = [[1, .15], [0, -1], [-1, .1]];
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const burst = free * pop(click);
    const fluff = free * ring(click, 2.5);
    const bob = free * late(click, .12);
    const P = 2.4;
    const swell = lobes.map((_, i) => h * (.5 + .5 * wave(t, P, -i / 3)));
    set(crown, {
      d: warp(CROWN, (px, py) => {
        const dx = px - 12, dy = py - 13, r = Math.hypot(dx, dy) || 1, ux = dx / r, uy = dy / r;
        let grow = .9 * near * (.3 + .7 * clamp(-uy + .3)) + .9 * (x * ux + y * uy) - 1.8 * hold + 1.6 * burst + .5 * fluff * (ux + uy);
        lobes.forEach(([lx, ly], i) => { grow += 1.6 * swell[i] * Math.max(0, ux * lx + uy * ly) ** 2; });
        return [px + ux * grow, py + uy * grow + .8 * hold];
      })
    });
    pose(fork, { turn: 16 * h * wave(t, P / 2, -.15) + 20 * fluff - 8 * hold, cx: 12, cy: 17 });
    pose(plant, { turn: 5 * h * wave(t, P, -.4) + 1.5 * h * wave(t, P / 3, .2) + 2.5 * x, y: .3 * y + .9 * bob, cx: 12, cy: 22 });
  };
};
