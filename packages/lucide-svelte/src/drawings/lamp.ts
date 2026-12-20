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

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pt = (px: number, py: number) => `${r3(px)} ${r3(py)}`;
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;
const rad = (deg: number) => deg * Math.PI / 180;
// Smooth max(0, n): exactly 0 below -.6 and exactly n above .6.
const soft = (n: number) => n < -.6 ? 0 : n > .6 ? n : (n + .6) ** 2 / 2.4;

export const Lamp: Drawing = root => {
  const stem = path(root, "");
  const shade = path(root, "M4.077 10.615A1 1 0 0 0 5 12h14a1 1 0 0 0 .923-1.385l-3.077-7.384A2 2 0 0 0 15 2H9a2 2 0 0 0-1.846 1.23Z");
  const base = path(root, "M8 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1z");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const lift = free * pop(click);
    const twang = free * ring(click, 3);
    const ph = phase(t, 2.4);
    // Reading along a line left to right, then a sulky little nod as the page turns.
    const read = h * (wave(t, 2.4, -.25) + .3 * wave(t, 2.4 / 6));
    const sulk = h * pulse(ph, .62, .74, .96);
    const sx = 1.2 * x + .9 * read + .6 * twang;
    const sy = .7 * y - .3 * near + 1.1 * sulk + 1.8 * hold - 1.3 * lift;
    pose(shade, { x: sx, y: sy, turn: 12 * x + 6 * y + 9 * read + 10 * sulk + 14 * hold - 7 * lift + 5 * twang });
    // The base shuffles under the weight, half a beat behind the shade.
    const bx = .35 * x + .55 * h * wave(t, 2.4, -.4) - .3 * twang;
    pose(base, { x: bx, turn: 3 * h * wave(t, 2.4, -.45), cx: 12, cy: 22 });
    const bend = -.7 * x - 1.1 * read + 1.8 * twang + .5 * hold;
    set(stem, { d: `M${pt(12 + bx, 18)}Q${pt(12 + (sx + bx) / 2 + bend, 15 + sy / 2)} ${pt(12 + sx, 12 + sy)}` });
  };
};

// Sparks round the dot at (9, 12), clockwise from the upper left. The beam owns the right.
const SPARKS: [number, number, number][] = [[-135, 5.657, 6.993], [-90, 5, 7], [-45, 5.657, 6.993], [45, 5.657, 6.993], [90, 5, 7], [135, 5.657, 6.993], [180, 5, 7]];

export const Laser: Drawing = root => {
  const beam = path(root, "");
  const dot = path(root, "M9 12h.01");
  const sparks = SPARKS.map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const burst = free * pop(click);
    const whip = free * ring(click, 2.5);
    // A tiny restless tremor, as if the hand on the pointer can't keep still.
    const jx = h * (.35 * wave(t, 2.1 / 7) + .2 * wave(t, 2.1 / 5, .3)) + .5 * x;
    const jy = h * (.3 * wave(t, 2.1 / 6, .2) + .2 * wave(t, 2.1 / 9)) + .5 * y;
    const cx = 9 + jx, cy = 12 + jy;
    set(dot, { d: `M${pt(cx, cy)}h.01` });
    sparks.forEach((node, i) => {
      const [deg, r0, r1] = SPARKS[i];
      const flick = h * pulse(phase(t - 2.1 * i / 7, 2.1), 0, .07, .26);
      const look = .55 * (Math.cos(rad(deg)) * x + Math.sin(rad(deg)) * y);
      const out = 1.1 * flick + look - .7 * hold + 1.6 * burst;
      // Under pressure the sparks shorten toward the dot but keep a clear ring round it.
      const a = Math.max(4.3, r0 + out - .5 * flick), b = Math.max(a + .6, r1 + out + .4 * flick - .9 * hold);
      const ux = Math.cos(rad(deg)), uy = Math.sin(rad(deg));
      set(node, { d: `M${pt(cx + ux * a, cy + uy * a)}L${pt(cx + ux * b, cy + uy * b)}` });
    });
    // The beam stretches out toward the cat and darts its tip about.
    const dart = h * (1.2 * wave(t, 2.1 / 3, .1) + .6 * wave(t, 2.1, .3));
    const start = 13 - .4 * near - .3 * hold + .5 * burst;
    const tip = 22 + 1.1 * near - .8 * hold + .8 * burst;
    set(beam, { d: `M${pt(tip, 12 + 1.6 * y + dart + 2.4 * whip)}L${pt(start + .6 * jx, 12 + .3 * jy)}` });
  };
};

// The loop is a 10 by 8 ellipse round (12, 10) whose ends meet the knot.
const LASSO_A = Math.atan2((14.467 - 10) / 8, (3.704 - 12) / 10);
const LASSO_B = Math.atan2((16.842 - 10) / 8, (6.819 - 12) / 10);

export const Lasso: Drawing = root => {
  const rope = path(root, "");
  const tail = path(root, "");
  const knot = part(root, "circle", { r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const fling = free * pop(click);
    const snap = free * ring(click, 2.5);
    // One lazy swing overhead. The loop narrows edge-on as it comes round and opens again.
    const swing = h * wave(t, 2.2);
    const edge = h * (.5 - .5 * wave(t, 2.2, .25));
    const rx = 10 - 1.6 * edge - 2.2 * hold + 1.1 * fling;
    const ry = 8 + .7 * edge - 1.7 * hold + .7 * fling;
    const tilt = 7 * swing + 4 * x;
    const cx = 12 + .8 * x + .9 * swing - .6 * hold, cy = 10 + .7 * y - .3 * near + .5 * edge - .3 * fling;
    const at = (a: number) => {
      const ex = rx * Math.cos(a), ey = ry * Math.sin(a), c = Math.cos(rad(tilt)), s = Math.sin(rad(tilt));
      return [cx + ex * c - ey * s, cy + ex * s + ey * c];
    };
    const [ax, ay] = at(LASSO_A), [bx, by] = at(LASSO_B);
    set(rope, { d: `M${pt(ax, ay)}A${r3(rx)} ${r3(ry)} ${r3(tilt)} 1 1 ${pt(bx, by)}` });
    // The knot slides to wherever the two ends meet.
    const kx = 5 + (ax - 3.704 + bx - 6.819) / 2, ky = 16 + (ay - 14.467 + by - 16.842) / 2;
    set(knot, { cx: r3(kx), cy: r3(ky) });
    // The tail trails the swing and flicks first on approach.
    const tx = 7 + .8 * near + .9 * x - 1.2 * h * wave(t, 2.2, -.15) + 1.8 * snap;
    const ty = 22 - .5 * near + .4 * y + .6 * hold - .4 * fling;
    set(tail, { d: `M${pt(tx, ty)}A${r3(5 + 2 * edge)} ${r3(5 + 2 * edge)} 0 0 1 ${pt(kx, ky + 2.006)}` });
  };
};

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

const HIDE = absolute("M17.924 4.852a3 3 0 0 1-3.756-1.87C13.987 2.46 13.554 2 13.002 2h-2.004c-.552 0-.985.46-1.166.982a3 3 0 0 1-3.755 1.871c-.642-.21-1.463-.082-1.764.522l-.63 1.26c-.246.494-.038 1.087.396 1.427a5 5 0 0 1 0 7.875c-.434.34-.642.934-.396 1.427l.799 1.598c.309.618 1.152.74 1.774.438a4 4 0 0 1 5.584 2.479.17.17 0 0 0 .319 0 4 4 0 0 1 5.586-2.479c.621.303 1.464.181 1.773-.437l.8-1.598c.246-.493.038-1.087-.397-1.427a5 5 0 0 1 0-7.877c.435-.34.643-.934.396-1.428l-.63-1.259c-.301-.603-1.122-.731-1.763-.522");
// Corner legs in clockwise order from the upper left.
const LEGS: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

export const Leather: Drawing = root => {
  const hide = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const splay = free * pop(click);
    const flap = free * ring(click, 2.5);
    // Diagonal pairs stretch like legs after sleep, the second pair a little after the first.
    const reach = LEGS.map(([lx, ly], k) => {
      const pair = k % 2 ? wave(t, 2.4, .32) : wave(t, 2.4);
      const look = .707 * (lx * x + ly * y);
      const curl = (k === 1 ? .7 : 0) * near * clamp(1 - Math.hypot(x, y) * 1.2);
      return 1.5 * h * pair + 1.8 * Math.max(0, look) - .5 * Math.max(0, -look) + curl - .9 * hold + 1.5 * splay;
    });
    set(hide, {
      d: warp(HIDE, (px, py) => {
        const ux = (px - 12) / 7.5, uy = (py - 12) / 8.5, len = Math.hypot(px - 12, py - 12) || 1;
        let mx = 0, my = 0;
        LEGS.forEach(([lx, ly], k) => {
          const w = clamp(lx * ux) * clamp(ly * uy);
          mx += .707 * lx * w * reach[k];
          my += .707 * ly * w * reach[k];
        });
        // A ripple runs round the edges in two waves, and flaps on release.
        const ang = Math.atan2(py - 12, px - 12) / (2 * Math.PI);
        const ripple = .55 * h * wave(t, 2.4 / 2, -2 * ang) + .6 * flap * wave(2 * ang, 1, .1) - .06 * hold * len;
        return [px + .4 * x + mx + ripple * (px - 12) / len, py + .4 * y + my + ripple * (py - 12) / len];
      })
    });
  };
};

export const Lectern: Drawing = root => {
  const post = path(root, "");
  const foot = path(root, "M18 22H6");
  const top = part(root, "g");
  path(top, "M15 13h4a2 2 0 0 0 1.901-1.38l1.057-4.333A1 1 0 0 0 21 6H3a1 1 0 0 0-.958 1.287L3.1 11.621A2 2 0 0 0 5.001 13h4");
  const arm = path(top, "M18 6V3a1 1 0 0 0-1-1h-3");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const rear = free * pop(click);
    const rattle = free * ring(click, 3);
    const ph = phase(t, 2.6);
    // Leans in to speak, hangs there, then loses its nerve and pulls back.
    const lean = h * (pulse(ph, .05, .38, .62) + .25 * pulse(ph, .7, .78, .9));
    const sway = .8 * x + 1.2 * h * wave(t, 2.6, -.12) - .6 * rattle;
    const turn = -12 * lean - 12 * hold + 8 * rear + 3 * x;
    const dx = .5 * sway + .3 * x, dy = .6 * y + .9 * lean + 1.1 * hold - 1 * rear;
    pose(top, { x: dx, y: dy, turn });
    const c = Math.cos(rad(turn)), s = Math.sin(rad(turn));
    const T = (px: number, py: number) => pt(12 + dx + (px - 12) * c - (py - 12) * s, 12 + dy + (px - 12) * s + (py - 12) * c);
    const side = (bx: number, tx: number, ty: number) => {
      const ex = 12 + dx + (tx - 12) * c - (ty - 12) * s, ey = 12 + dy + (tx - 12) * s + (ty - 12) * c;
      return pt((bx + ex) / 2 + .6 * sway, (22 + ey) / 2);
    };
    set(post, { d: `M15 22Q${side(15, 15, 11)} ${T(15, 11)}A1 1 ${r3(turn)} 0 0 ${T(14, 10)}L${T(10, 10)}A1 1 ${r3(turn)} 0 0 ${T(9, 11)}Q${side(9, 9, 11)} 9 22` });
    // The lamp arm cranes to see who is there and dithers while the desk decides.
    const dither = h * (7 * wave(t, 2.6 / 5, .1) + 6 * pulse(ph, .4, .5, .66));
    pose(arm, { turn: 14 * x - 10 * y + 8 * near + dither - 6 * hold + 9 * rattle, cx: 18, cy: 6 });
    pose(foot, { x: 1.1 * rattle + .25 * x, y: -.3 * Math.abs(rattle) });
  };
};

export const Lens: Drawing = root => {
  const rim = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const arc = path(root, "");
  const glint = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const blink = free * pop(click);
    const skip = free * (pulse(click, 0, .1, .4) - .3 * pulse(click, .4, .55, .8));
    // Hunting for focus: the highlight circles round, overshoots and comes back.
    // The angle is weighted by over alone, so a tap mid-hunt carries it on and the skip lands on top.
    const hunt = over * ((105 * wave(t, 2.3, -.25) + 25 * wave(t, 2.3 / 2, .1) + 105) * .55 + 16 * wave(t, 2.3 / 5));
    const breathe = h * wave(t, 2.3, .05);
    set(rim, { cx: r3(12 + .4 * x), cy: r3(12 + .4 * y), r: r3(10 + .5 * breathe - .9 * hold + .7 * blink) });
    const ra = 6 + .3 * breathe - 1.1 * hold + .5 * blink;
    const span = 90 + 18 * over * wave(t, 2.3, .3) - 12 * hold;
    // The glint swings round toward whichever side you approach from.
    const turn = 45 * (.9 * x - .44 * y) + 8 * near + hunt + 70 * skip;
    const ox = .9 * x, oy = .9 * y;
    const P = (deg: number, r: number) => pt(12 + ox + r * Math.cos(rad(deg)), 12 + oy + r * Math.sin(rad(deg)));
    const a0 = 180 + turn, a1 = 180 + span + turn;
    set(arc, { d: `M${P(a0, ra)}A${r3(ra)} ${r3(ra)} 0 0 1 ${P(a1, ra)}` });
    // Keep the glint a constant distance along the circle from the arc's end.
    set(glint, { d: `M${P(a1 + Math.max(38.4, 4.02 / ra * 57.3), ra)}h.01` });
  };
};

export const Lollipop: Drawing = root => {
  const rim = part(root, "ellipse", { cx: 11, cy: 11, rx: 8, ry: 8 });
  const stick = path(root, "m21 21-4.3-4.3");
  const swirl = path(root, "M11 11a2 2 0 0 0 4 0 4 4 0 0 0-8 0 6 6 0 0 0 12 0");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const whirl = free * ring(click, 1.6);
    const bounce = free * pop(click);
    // A slow hypnotic wind forward with a softer unwind, the rim catching up late.
    // Weighted by over alone: the squash and the release whirl ride on the winding angle instead of resetting it.
    const spin = over * (95 * wave(t, 2.5, -.25) + 26 * wave(t, 2.5 / 3, -.25) + 75);
    const wob = h * (wave(t, 2.5, -.4) + .5 * wave(t, 2.5 / 3, -.1));
    const squash = .16 * hold;
    pose(swirl, { cx: 11, cy: 11, x: .6 * x, y: .6 * y, turn: spin + 22 * x - 14 * y + 55 * whirl, sx: 1 + .05 * hold, sy: 1 - squash });
    const rx = 8 + .35 * wob + .3 * hold - .3 * bounce, ry = 8 - .35 * wob - 1.25 * hold + .4 * bounce;
    set(rim, { cx: r3(11 + .6 * x), cy: r3(11 + .6 * y), rx: r3(rx), ry: r3(ry) });
    const tilt = 14 * (y - x) - 6 * near - over * (9 * wave(t, 2.5, -.3) + 6 * wave(t, 2.5 / 3, -.4)) + 18 * whirl;
    const along = -1.2 * bounce + .4 * hold;
    pose(stick, { cx: 16.7, cy: 16.7, turn: tilt, x: .707 * (rx - 8) + .7 * along + .45 * x, y: .707 * (ry - 8) + .7 * along + .45 * y });
  };
};

export const Luggage: Drawing = root => {
  const caseG = part(root, "g");
  const body = path(caseG, "");
  const handle = path(caseG, "");
  path(caseG, "M10 20h4");
  const wheels = [16, 8].map(cx => part(caseG, "circle", { cx, cy: 20, r: 2 }));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const kick = free * pop(click);
    const rattle = free * ring(click, 3.5);
    // Rocking from one wheel to the other, rehearsing the run for the train.
    const rock = h * wave(t, 1.9) + .45 * x;
    pose(caseG, { turn: 5 * rock, cx: rock > 0 ? 16 : 8, cy: 22, y: .6 * y - 1.1 * kick });
    const squat = 1.4 * hold;
    set(body, { d: `M6 20a2 2 0 0 1-2-2V${r3(8 + squat)}a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2` });
    const pump = h * .8 * (.5 - .5 * wave(t, 1.9 / 2, .25));
    const rise = .9 * near - .5 * y + pump - 1.8 * hold + .6 * kick;
    const sw = -1.1 * h * wave(t, 1.9, -.15) - .5 * x + .9 * rattle;
    const ty = 2 - rise;
    const mid = (18 + ty + 2) / 2;
    set(handle, { d: `M8 18Q${pt(8 + .4 * sw, mid)} ${pt(8 + sw, ty + 2)}a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2Q${pt(16 + .4 * sw, mid)} 16 18` });
    // The wheels lag the hop and kick out on landing.
    wheels.forEach((w, i) => pose(w, { x: (i ? -1 : 1) * .5 * pulse(click, .1, .3, .6) * free, y: 1.1 * kick - .3 * Math.abs(rattle) * (i ? 1 : -1) }));
  };
};

export const Mailbox: Drawing = root => {
  const body = path(root, "");
  const flag = path(root, "M15 9h3v2");
  const door = path(root, "");
  const slot = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const flip = free * (pulse(click, 0, .1, .3) + .4 * ring(click, 2.5));
    const clap = free * ring(click, 2);
    const ph = phase(t, 2.4);
    // Up at the first footstep, then a long slow disappointment.
    const hope = h * (ramp(ph, .04, .18) - ramp(ph, .3, .8) + .35 * pulse(ph, .8, .88, 1));
    const sag = h * (ramp(ph, .34, .74) - ramp(ph, .8, 1));
    const s = .9 * sag + 1.2 * hold - .3 * near * clamp(-y + .5) + .9 * clamp(y);
    const twitch = near * (12 + 3 * x + 4 * y);
    const reach = twitch + 3 * x + 30 * hope + 8 * h * wave(t, 2.4 / 6) * (.5 + hope) - 10 * hold + 34 * flip;
    // The flag tops out softly below the roof, and the roof lifts a little with it.
    const raise = reach > 0 ? 30 * Math.tanh(reach / 30) : reach;
    const lid = s - .028 * Math.max(0, raise);
    pose(flag, { cx: 18, cy: 11, y: .6 * s, turn: raise });
    set(body, { d: `M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V${r3(9.5 + lid)}C2 ${r3(7 + lid)} 4 ${r3(5 + lid)} 6.5 ${r3(5 + lid)}H18c2.2 0 4 1.8 4 4z` });
    // The slot slides toward the door to peek. Past 3.3 units from the seam it nudges the door instead,
    // and its own travel eases off so a stroke-width gap always survives.
    const peek = h * (.7 * (.5 - .5 * wave(t, 2.4, .1)) + .45 * (.5 - .5 * wave(t, 2.4 / 3))) + .9 * x - .3 * clap;
    const gape0 = h * (.9 * pulse(ph, .1, .34, .66) + .5 * pulse(ph, .7, .86, 1)) + .7 * x + .4 * y - .3 * hold + 1 * clap;
    const cap0 = gape0 + 11 - 3.3 - 7;
    const gape = gape0 + .35 * soft(peek - cap0);
    const cap = gape + 11 - 3.3 - 7;
    const slide = cap - soft(cap - peek);
    set(door, { d: `M6.5 ${r3(5 + lid)}C9 ${r3(5 + lid)} ${r3(11 + gape)} ${r3(7 + lid)} ${r3(11 + gape)} ${r3(9.5 + lid)}V17a2 2 0 0 1-2 2` });
    set(slot, { d: `M${pt(6 + slide, 10 + .6 * s + .8 * y)}h1` });
  };
};

export const Mails: Drawing = root => {
  const back = path(root, "M17 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 1-1.732");
  const front = part(root, "g");
  const flap = path(front, "");
  part(front, "rect", { x: 7, y: 3, width: 15, height: 12, rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const flick = free * pop(click);
    const hop = free * (pulse(click, .08, .24, .44) - .3 * pulse(click, .44, .56, .74));
    const ph = phase(t, 2);
    // The back letter edges out to whisper, then tucks itself away again.
    const sidle = h * pulse(ph, .15, .45, .85) + .5 * near;
    const sway = h * wave(t, 2, -.1);
    pose(back, { x: -1.5 * sidle + .5 * x + .8 * hold, y: .9 * sidle + .5 * y - .7 * hold - 1.6 * hop, turn: -5 * sway });
    pose(front, { x: .3 * x - .2 * hold, y: .3 * y + .25 * hold - .7 * flick, turn: 4 * sway + 2 * x, cx: 14.5, cy: 15, sx: 1 - .04 * hold, sy: 1 + .05 * flick });
    // The flap flutters twice per loop and pops on release: its ends ride up the sides with the tip,
    // so the V stays at least 2.5 deep instead of flattening into a stripe.
    const flutter = h * (1.1 * wave(t, 1, .15) + .5 * wave(t, .5, .4));
    const ey = 5.5 - .5 * flick;
    const ay = 9.679 + flutter - .4 * near - 1.7 * flick + .5 * hold;
    set(flap, { d: `M22 ${r3(ey)}L15.581 ${r3(ay)}a2 2 0 0 1-2.162 0L7 ${r3(ey)}` });
  };
};
