import { carryHover, clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// A decaying shake that is zero at both ends of the release.
function ring(click: number, cycles: number) {
  return Math.sin(2 * Math.PI * cycles * click) * (1 - click) * ramp(click, 0, .08);
}

const within = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const fmt = (px: number, py: number) => `${Math.round(px * 1000) / 1000} ${Math.round(py * 1000) / 1000}`;

// Sharp corners of the Lucide hexagon. Its r2 arcs leave 1.15 units of straight edge at every corner.
const CORNERS = [[12, 1.7], [21, 6.84], [21, 17.16], [12, 22.3], [3, 17.16], [3, 6.84]];

export const Hexagon: Drawing = root => {
  const shell = path(root, "");
  const dirs = CORNERS.map(([cx, cy]) => {
    const dx = cx - 12, dy = cy - 12, len = Math.hypot(dx, dy);
    return [dx / len, dy / len];
  });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const spring = free * (pulse(click, 0, .14, .34) - .35 * pulse(click, .34, .48, .66));
    const wobble = free * ring(click, 2.5);
    // One corner after another leans out toward the door, as if each takes its turn to look.
    const pts = CORNERS.map(([cx, cy], i) => {
      const [ux, uy] = dirs[i];
      const look = 1.25 * (ux * x + uy * y) + (i === 0 ? .7 * near : 0);
      const breathe = h * (1.5 * Math.max(0, wave(t, 1.3, -i / 6)) ** 2 + .7 * wave(t, 2.6, -i / 3) - .3);
      const d = look + breathe - 1.3 * hold + 1.25 * spring + .95 * wobble * (i % 2 ? 1 : -1);
      return [cx + ux * d, cy + uy * d];
    });
    let d = "";
    pts.forEach(([vx, vy], i) => {
      const [px, py] = pts[(i + 5) % 6], [nx, ny] = pts[(i + 1) % 6];
      const k = 1.15 + .35 * hold;
      const lp = Math.hypot(px - vx, py - vy), ln = Math.hypot(nx - vx, ny - vy);
      d += `${i ? "L" : "M"}${fmt(vx + (px - vx) * k / lp, vy + (py - vy) * k / lp)}Q${fmt(vx, vy)} ${fmt(vx + (nx - vx) * k / ln, vy + (ny - vy) * k / ln)}`;
    });
    set(shell, { d: d + "Z" });
    // The whole cell turns slowly, never by more than a hopeful glance.
    pose(shell, { turn: 6 * x + 11 * h * wave(t, 2.6, .1) + 5 * wobble });
  };
};

export const Hole: Drawing = root => {
  const inner = path(root, "");
  const rim = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const gulp = free * (pulse(click, 0, .12, .3) - .45 * pulse(click, .3, .44, .62));
    const ripple = free * ring(click, 3);
    const yawn = h * (.5 - .5 * wave(t, 2.2));
    const slide = h * (.5 - .5 * wave(t, 2.2, -.16));
    const cx = 12 + .8 * x, cy = 12 + .35 * y;
    const rx = 10 + .8 * yawn - .6 * hold + .5 * gulp;
    // Front rim dips toward you, the far rim lifts when you look up.
    const top = within(6 + 1.2 * yawn - 2.5 * hold - 1.8 * gulp - .9 * y + .3 * near, 2.6, 8);
    const bottom = within(6 + .9 * near + 1.4 * yawn + 1 * y - 2.5 * hold + 1.5 * gulp + .6 * h * wave(t, 1.1, -.3), 2.6, 8.5);
    // Quarter arcs through each extreme stay on their own side however the endpoints round.
    const q = (r1: number, r2: number, px: number, py: number) => `A${fmt(r1, r2)} 0 0 1 ${fmt(px, py)}`;
    set(rim, { d: `M${fmt(cx - rx, cy)}${q(rx, top, cx, cy - top)}${q(rx, top, cx + rx, cy)}${q(rx, bottom, cx, cy + bottom)}${q(rx, bottom, cx - rx, cy)}Z` });
    // The far wall sits where it meets the front rim and sinks out of sight as the hole yawns.
    const s = within(.33 + .2 * slide - .12 * hold + .14 * ripple, .12, .7);
    // Each end slides along the front rim, so the far wall can drift sideways without leaving it.
    const shift = -.9 * x + 1.1 * h * wave(t, 2.2, -.3) + .6 * ripple;
    const end = (side: number) => {
      const e = within(s - .09 * side * shift, .08, .8);
      return [cx + side * rx * Math.sqrt(1 - e * e), cy + bottom * e];
    };
    const [ax, ay] = end(-1), [bx, by] = end(1);
    const depth = within(top * (.667 - .35 * slide) - .3 * hold + 1.3 * ripple, .3, 6);
    const half = (bx - ax) / 2, ri = Math.max(half, rx);
    const ry = depth / (1 - Math.sqrt(Math.max(0, 1 - (half / ri) ** 2)) || 1);
    set(inner, { d: `M${fmt(ax, ay)}A${fmt(ri, ry)} 0 0 1 ${fmt(bx, by)}` });
  };
};

// Hop scales from the stem outward. Pairs sit either side of the cone's diagonal.
const HOP_LEVELS: { d: string; side: number }[][] = [
  [{ d: "M11.5 6.5c1.64 0 5-.38 6.71-1.07.52-.2.55-.82.12-1.17A10 10 0 0 0 4.26 18.33c.35.43.96.4 1.17-.12.69-1.71 1.07-5.07 1.07-6.71 1.34.45 3.1.9 4.88.62a.88.88 0 0 0 .73-.74c.3-2.14-.15-3.5-.61-4.88", side: 0 }],
  [{ d: "M17.99 5.52a20.8 20.8 0 0 1 3.15 4.5.8.8 0 0 1-.68 1.13c-2.33.2-5.3-.32-8.27-1.57", side: 1 }, { d: "M9.58 12.18c1.24 2.98 1.77 5.95 1.57 8.28a.8.8 0 0 1-1.13.68 20.8 20.8 0 0 1-4.5-3.15", side: -1 }],
  [{ d: "M10.82 16.12c1.69.6 3.91.79 5.18.85.55.03 1-.42.97-.97-.06-1.27-.26-3.5-.85-5.18", side: 0 }],
  [{ d: "M16.94 15.62c.86.2 2.77.62 4.29.5a.77.77 0 0 0 .7-.9 16.6 16.6 0 0 0-1.36-4.08", side: 1 }, { d: "M15.62 16.95c.2.85.62 2.76.5 4.28a.77.77 0 0 1-.9.7 16.6 16.6 0 0 1-4.08-1.36", side: -1 }],
  [{ d: "M16.13 21.05c1.65.63 3.68.84 4.87.91a.9.9 0 0 0 .96-.96 17.7 17.7 0 0 0-.9-4.87", side: 0 }]
];

export const Hop: Drawing = root => {
  const cone = part(root, "g");
  const scales = HOP_LEVELS.map((level, k) => level.map(({ d, side }) => ({ node: path(cone, d), side, k })));
  const stem = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const flare = free * (pulse(click, 0, .14, .36) - .3 * pulse(click, .36, .5, .7));
    const nod = free * ring(click, 2.2);
    const along = .707 * (x + y), across = .707 * (y - x);
    const sway = h * wave(t, 2.4, .05);
    // Rotating about the stem swings the tip across the diagonal.
    pose(cone, { cx: 5, cy: 5, turn: 5.5 * across + 6 * sway + 7 * nod - 1.5 * hold, x: .45 * along * .707, y: .45 * along * .707 });
    scales.flat().forEach(({ node, side, k }) => {
      if (!k) return;
      // A ripple runs down the cone, each ring of scales a beat behind the one above.
      const ruffle = h * Math.max(0, wave(t, 1.2, -.13 * k)) ** 1.5;
      const out = .14 * k * (.9 * near * clamp(along + .6)) + .95 * ruffle - .24 * k * hold + .3 * k * flare;
      const spread = side * (.7 * ruffle - .45 * hold + .7 * flare + .15 * k * flare);
      pose(node, { x: .707 * (out + spread), y: .707 * (out - spread) });
    });
    const tug = h * pulse((t / 2.4) % 1, .6, .7, .86) + .25 * hold;
    const hook = 55 * near - 40 * y + 30 * x + 70 * h * pulse((t / 2.4) % 1, .62, .74, .92) - 40 * hold + 60 * flare;
    const a = hook * Math.PI / 180;
    const tip = [3 - .9 * tug + .4 * x, 3 - .9 * tug + .3 * y - .4 * near];
    set(stem, { d: `M4.93 4.93L${fmt(tip[0], tip[1])}a.5 .5 0 0 1 ${fmt(Math.sin(a), -Math.cos(a))}` });
  };
};

export const Hospital: Drawing = root => {
  const tower = path(root, "");
  const wings = path(root, "");
  const door = path(root, "");
  const upright = path(root, "");
  const bar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const ph = (t / 2.2) % 1;
    // Lub-dub, then the building takes a breath before the next pair.
    const beat = h * (pulse(ph, 0, .05, .16) + .75 * pulse(ph, .17, .22, .34));
    const thump = free * (pulse(click, 0, .1, .26) + .55 * pulse(click, .26, .36, .52));
    const swing = free * ring(click, 2.4);
    const settle = h * (pulse(ph, .2, .36, .6) - .4 * pulse(ph, .6, .74, .96));
    const brace = .9 * hold;
    const lean = .7 * x + 1.1 * h * wave(t, 2.2, -.2) + .4 * h * wave(t, 1.1, .15);
    const roof = 3 + .4 * hold - .5 * near + 1 * y - .3 * thump - .7 * beat;
    // Walls lean inward from the ground under pressure, so wing joins follow the wall line.
    const wall = (side: number, py: number) => (side > 0 ? 18 : 6) - side * brace * (21 - py) / 16 + lean * (21 - py) / 18;
    set(tower, { d: `M18 21L${fmt(wall(1, 5), roof + 2)}a2 2 0 0 0-2-2H${8 + brace + lean * 16 / 18}a2 2 0 0 0-2 2L6 21` });
    // Wings answer the beat late, the right first, the left after it.
    const dr = -.8 * settle - .9 * h * wave(t, 2.2, -.3) - .8 * x + 1.5 * y + .5 * hold + .4 * swing;
    const dl = -.8 * h * (pulse(ph, .3, .46, .7) - .4 * pulse(ph, .7, .84, 1)) - .9 * h * wave(t, 2.2, -.45) + .8 * x + 1.5 * y + .5 * hold - .4 * swing;
    set(wings, { d: `M${fmt(wall(1, 11 + dr), 11 + dr)}H20a2 2 0 0 1 2 2v${6 - dr}a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v${-(9 - dl)}a2 2 0 0 1 2-2H${wall(-1, 8 + dl)}` });
    // The cross swells upward on each beat, keeping clear of the door and walls at its widest.
    const arm = 2 + .3 * near + 1 * beat - .5 * hold + .8 * thump;
    const cx = 12 + .5 * x + lean * 12 / 18, cy = 9 + .5 * y + .5 * hold - .7 * beat - .6 * thump;
    // The door breathes wider on the beat, but its growth eases off against whatever room is left:
    // the arch stays 3.6 below the cross and each jamb 1.2 clear of its wall, even leaning toward S.
    const grow = .85 * h * (.5 - .5 * wave(t, 2.2, -.3)) + .3 * near + .35 * clamp(y) - .45 * hold + .3 * thump;
    const room = within(18 - 3.6 - 2 - (cy + arm), .25, .8);
    const w = 2 + room * Math.tanh(grow / room);
    const sw = .85 * swing + lean * 3 / 18;
    // The springline stays put so a wider door never climbs into the cross.
    set(door, { d: `M${fmt(12 + w, 21)}L${fmt(12 + w + sw, 18)}A${fmt(w, w)} 0 0 0 ${fmt(12 - w + sw, 18)}L${fmt(12 - w, 21)}` });
    set(upright, { d: `M${fmt(cx, cy - arm)}V${cy + arm}` });
    set(bar, { d: `M${fmt(cx + arm, cy)}H${cx - arm}` });
  };
};

export const Houses: Drawing = root => {
  const back = path(root, "m12.681 4.24.834-.715a1.45 1.45 0 0 1 1.88 0l5.09 4.364A1.45 1.45 0 0 1 21 9v6.546a1.45 1.45 0 0 1-1 1.381");
  const front = path(root, "");
  const door = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const pop = free * (pulse(click, 0, .13, .32) - .35 * pulse(click, .32, .46, .66));
    const nod = free * ring(click, 2) * ramp(click, .06, .16);
    const reach = h * (.5 - .5 * wave(t, 2.4));
    // The tall house leans over while the little one comes down off its toes, and straightens as it rises.
    const lean = h * (.5 - .5 * wave(t, 2.4, -.5));
    // Tiptoe: walls stretch from the ground and the roof lifts and sways with them.
    const L = .8 * near - 1.3 * y + 1.6 * reach - 1.1 * hold + 2 * pop;
    const sway = .9 * x + 1 * h * wave(t, 1.2, -.2);
    const P = (px: number, py: number) => fmt(px + sway * (21 - py) / 14, py - L * clamp((21 - py) / 8));
    set(front, { d: `M${P(15.485, 11.889)}A1.45 1.45 0 0 1 ${P(16, 13)}L${P(16, 19.546)}A1.454 1.454 0 0 1 ${P(14.546, 21)}H4.364A1.454 1.454 0 0 1 ${P(2.91, 19.546)}L${P(2.91, 13)}A1.45 1.45 0 0 1 ${P(3.425, 11.889)}L${P(8.515, 7.525)}A1.45 1.45 0 0 1 ${P(10.395, 7.525)}Z` });
    const bob = .9 * h * wave(t, .8, -.1) - .3 * hold;
    set(door, { d: `M${P(7.41, 20.546)}L${P(7.41, 16.546 - bob)}A1 1 0 0 1 ${P(8.41, 15.546 - bob)}L${P(10.41, 15.546 - bob)}A1 1 0 0 1 ${P(11.41, 16.546 - bob)}L${P(11.41, 20.546)}` });
    // The big sister leans over to look, then nods it through.
    // It rises up and over rather than down onto the cottage, and makes room as the cottage grows.
    const rise = Math.max(0, L);
    pose(back, { cx: 13.5, cy: 4, turn: -6 * lean + 3 * x + 2.5 * y + 7 * nod + 2 * hold - 2.5 * h * wave(t, 1.2, -.4), x: .3 * x + .8 * hold - .3 * lean + .55 * sway + .35 * rise, y: .9 * hold - .4 * near + .8 * y - 1.3 * lean - .55 * rise });
  };
};

export const Images: Drawing = root => {
  const backSheet = path(root, "M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2");
  const top = part(root, "g");
  const hill = path(top, "");
  const sun = part(top, "circle", { cx: 13, cy: 7, r: 1, fill: "currentColor" });
  part(top, "rect", { x: 8, y: 2, width: 14, height: 14, rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const pop = free * (pulse(click, 0, .12, .3) - .3 * pulse(click, .3, .44, .62));
    const fan = free * (pulse(click, .04, .2, .44) - .4 * pulse(click, .44, .6, .84));
    // The top print slides off to the upper right and back, the back sheet creeps out a beat later.
    const slide = h * (.5 - .5 * wave(t, 2.4));
    const peek = h * (.5 - .5 * wave(t, 2.4, -.14));
    const rock = h * wave(t, 1.2, .1);
    pose(top, { x: .8 * x + 1.2 * slide - .5 * hold, y: .7 * y - .85 * slide + .45 * hold, turn: 2.5 * slide + 3.5 * rock - 3 * fan });
    // Fanning swings the back sheet out from under the print instead of up into it.
    pose(backSheet, { cx: 2, cy: 22, x: .35 * x - 1 * peek + .3 * hold - .9 * fan, y: .3 * y + .7 * peek - .3 * hold + .9 * fan, turn: -4 * peek - 4 * fan - 1.5 * rock });
    const rip = h * wave(t, 1.2, -.2) + 1.2 * free * ring(click, 3);
    const crest = .5 * h * wave(t, 1.2, .05) - .3 * hold;
    set(hill, { d: `M22 11L20.704 ${9.704 - crest}A2.4 2.4 0 0 0 17.296 ${9.704 - crest}Q${fmt(14.15 - .9 * rip, 12.85 - .9 * rip)} 11 16` });
    // The sun rises when anyone comes near, bobs on the swell and flares on release.
    const rise = .6 * near + .4 * slide + .3 * h * wave(t, 1.2, -.05) - .4 * hold;
    set(sun, { cy: 7 - rise - .35 * pop, cx: 13 - .2 * x + .3 * h * wave(t, 2.4, .2), r: 1 + .45 * pop - .1 * hold });
  };
};

// The gallery name is Lucide's export, which happens to shadow the global.
// oxlint-disable-next-line no-shadow-restricted-names
export const Infinity: Drawing = root => {
  const track = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const snap = free * (pulse(click, 0, .12, .3) - .35 * pulse(click, .3, .44, .64));
    const twist = free * ring(click, 2.5);
    // The left loop drives, the right one dawdles and then overshoots to catch up.
    const lead = h * (.5 - .5 * wave(t, 2, 0));
    const lag = h * (.5 - .5 * wave(t, 2, -.2)) + .25 * h * pulse((t / 2) % 1, .55, .68, .82);
    const flat = .45 * hold - .2 * snap;
    const rl = 4 + 1.15 * lead - .3 * x + .2 * near, rr = 4 + .9 * lag + .3 * x;
    const ryl = rl * (1 - flat) - .5 * y, ryr = rr * (1 - flat) + .5 * y;
    const lx = 2 + rl + .75 * x, rx = 22 - rr + .4 * x;
    const ly = 12 + .45 * y + .4 * h * wave(t, 1, -.1), ry = 12 + .6 * y - .35 * h * wave(t, 1, -.3);
    // Handle length sets how tightly the strokes cross. Approach draws them in, a release twists them.
    const k = 5 + 1.1 * near + .4 * hold + 1.6 * twist, k2 = 5 + 1.1 * near + .4 * hold - 1.6 * twist;
    set(track, { d: `M${fmt(lx, ly + ryl)}C${fmt(lx + k, ly + ryl)} ${fmt(rx - k2, ry - ryr)} ${fmt(rx, ry - ryr)}A${fmt(rr, ryr)} 0 0 1 ${fmt(rx + rr, ry)}A${fmt(rr, ryr)} 0 0 1 ${fmt(rx, ry + ryr)}C${fmt(rx - k, ry + ryr)} ${fmt(lx + k2, ly - ryl)} ${fmt(lx, ly - ryl)}A${fmt(rl, ryl)} 0 0 0 ${fmt(lx - rl, ly)}A${fmt(rl, ryl)} 0 0 0 ${fmt(lx, ly + ryl)}` });
  };
};

export const Jacket: Drawing = root => {
  const coat = path(root, "");
  const body = path(root, "");
  const zip = path(root, "");
  const left = path(root, "");
  const right = path(root, "");
  const pockets = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const flap = free * (pulse(click, 0, .13, .32) - .3 * pulse(click, .32, .46, .64));
    const jiggle = free * ring(click, 3.5) * ramp(click, .08, .2);
    // Lapels are smoothed one at a time, like a hand running down each side.
    const smoothL = h * Math.max(0, wave(t, 2.4)), smoothR = h * Math.max(0, wave(t, 2.4, .5));
    // Squaring up: shoulder corners tighten from a soft r7 toward a tailored edge.
    const square = .9 * near + 1.4 * clamp(-y) + .9 * h * (.5 - .5 * wave(t, 1.2, .1)) + .8 * flap;
    const lift = .8 * near - 1.3 * y + .4 * h * wave(t, 1.2, -.2) - .2 * hold + .6 * flap;
    const ol = -1.1 * smoothL - .5 * x + 1.4 * flap - .3 * hold, or = -1.1 * smoothR + .5 * x + 1.4 * flap - .3 * hold;
    const hem = .8 * x + .9 * h * wave(t, 2.4, -.25) + .5 * jiggle;
    const tuck = 1.1 * clamp(y) + .5 * hold;
    const sl = .9 * x + tuck + 1.5 * h * wave(t, 1.2, -.12) + .5 * jiggle, sr = .9 * x - tuck + 1.5 * h * wave(t, 1.2, -.37) - .5 * jiggle;
    const hunch = 1.1 * hold + .8 * clamp(y);
    const R = 22 - hunch, Lx = 2 + hunch, r = 7 - 1.6 * square + .6 * hunch, top = 2 + .5 * hunch - .3 * square - .7 * lift;
    set(left, { d: `M${fmt(11 - .2 * ol, top)}A3 3 0 0 0 ${fmt(8 - ol, 5 - .3 * lift)}C${fmt(8 - ol, 7.6)} ${fmt(12 - .3 * ol, 9.4)} 12 12` });
    set(right, { d: `M12 12C${fmt(12 + .3 * or, 9.4)} ${fmt(16 + or, 7.6)} ${fmt(16 + or, 5 - .3 * lift)}A3 3 0 0 0 ${fmt(13 + .2 * or, top)}` });
    set(coat, { d: `M${fmt(18 + hem, 20)}L${fmt(21 + sr, 20)}a1 1 0 0 0 1-1L${fmt(R, top + r)}A${r} ${r} 0 0 0 ${fmt(R - r, top)}H${Lx + r}A${r} ${r} 0 0 0 ${fmt(Lx, top + r)}L${fmt(2 + sl, 19)}a1 1 0 0 0 1 1L${fmt(6 + hem, 20)}` });
    set(body, { d: `M18 10L${fmt(18 + hem, 20)}a2 2 0 0 1-2 2L${fmt(8 + hem, 22)}a2 2 0 0 1-2-2L6 10` });
    set(zip, { d: `M12 12L${fmt(12 + hem, 22)}` });
    const pj = (s: number) => .5 * jiggle * s + .25 * h * wave(t, .6, s > 0 ? 0 : .5) * (1 - ramp((t / 2.4) % 1, .3, .4)) - .2 * hold;
    set(pockets[0], { d: `M${fmt(18 + .7 * hem, 17 + pj(1))}h-2` });
    set(pockets[1], { d: `M${fmt(6 + .7 * hem, 17 + pj(-1))}h2` });
  };
};

export const Joystick: Drawing = root => {
  const base = path(root, "");
  const button = path(root, "");
  const stick = path(root, "");
  const ball = part(root, "circle", { cx: 12, cy: 6, r: 3 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const ph = (t / 1.8) % 1;
    const whip = free * ring(click, 1.6);
    const quiver = free * Math.sin(2 * Math.PI * 7 * click) * (1 - click) * ramp(click, .15, .3);
    const plunge = 2 * hold;
    const spread = .7 * hold;
    const T = 15 + .5 * hold;
    // A circling stick seen from the front: side-to-side sway plus foreshortening.
    const swirl = h * wave(t, 1.8), depth = h * wave(t, 1.8, .25);
    const lag = h * wave(t, 1.8, -.12);
    // On release the stick snaps toward upright and whips across it, the ball a beat behind.
    const upright = free * pulse(click, 0, .1, .5);
    const keep = (1 - .7 * hold) * (1 - .85 * upright);
    const lean = keep * (16 * x + 15 * swirl) + 14 * whip;
    const ballLean = keep * (19 * x + 19 * lag) + 21 * free * Math.sin(2 * Math.PI * 1.6 * click - .6) * (1 - click) * ramp(click, 0, .1);
    // The plunge squeezes the ball and shortens the shaft, but a soft floor keeps a visible stub of shaft below it.
    const reach = 6 - .5 * near - 1.9 * y + .7 * depth - plunge + 1 * free * pulse(click, 0, .12, .3);
    const len = reach > 5 ? reach : 5 - 1.5 * Math.tanh((5 - reach) / 1.5);
    const r = 3 - .3 * hold;
    const a = lean * Math.PI / 180, b = ballLean * Math.PI / 180;
    let bx = 12 + (len + r) * Math.sin(b) + .35 * quiver, by = T - (len + r) * Math.cos(b) - .25 * Math.abs(quiver);
    // The side button double-taps as the stick swings past it.
    const tap = h * (pulse(ph, .2, .26, .34) + pulse(ph, .38, .44, .54)) + .4 * hold;
    const knob = [6 - .5 * spread, 13 + .5 * hold + 1.2 * tap - .3 * near];
    // A low swing toward the button rolls the ball around its tip instead of landing on it.
    const dx = bx - knob[0], dy = by - knob[1], gap = Math.hypot(dx, dy), clear = r + 3.4;
    // A C1 soft maximum that is exactly the free position once it is .6 past the limit.
    if (gap < clear + .6) {
      const push = gap < clear - .6 ? clear : clear + (gap - clear + .6) ** 2 / 2.4;
      bx = knob[0] + dx / gap * push;
      by = knob[1] + dy / gap * push;
    }
    // The shaft meets the ball on the side facing its pivot.
    const toward = Math.atan2(12 - bx, T - by);
    const foot = [bx + r * Math.sin(toward), by + r * Math.cos(toward)];
    set(stick, { d: `M12 ${T}Q${fmt(12 + 3 * Math.sin(a), T - 3 * Math.cos(a))} ${fmt(foot[0], foot[1])}` });
    set(ball, { cx: bx, cy: by, r });
    const L = 3 - spread, R = 21 + spread;
    set(base, { d: `M${R} ${T + 2}A2 2 0 0 0 ${R - 2} ${T}H${L + 2}A2 2 0 0 0 ${L} ${T + 2}V19A2 2 0 0 0 ${L + 2} 21H${R - 2}A2 2 0 0 0 ${R} 19Z` });
    set(button, { d: `M${knob[0]} ${T}V${knob[1]}` });
  };
};

export const Kayak: Drawing = root => {
  const hull = path(root, "");
  const paddle = part(root, "g");
  path(paddle, "m6.707 6.707 10.586 10.586");
  const blades = [path(paddle, "M7 5a2 2 0 1 0-2 2h1a1 1 0 0 0 1-1z"), path(paddle, "M18 17a1 1 0 0 0-1 1v1a2 2 0 1 0 2-2z")];
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const sweep = free * (pulse(click, 0, .15, .36) - .4 * pulse(click, .36, .52, .74));
    const surge = free * (pulse(click, .04, .18, .4) - .35 * pulse(click, .4, .56, .8));
    const along = .707 * (x + y), across = .707 * (x - y);
    // The paddle seesaws, the hull rolls the other way a moment later.
    const stroke = h * wave(t, 2);
    const roll = h * wave(t, 2, -.12);
    const dip = .5 * near;
    pose(paddle, { turn: -11 * stroke - 7 * across + 8 * dip - 22 * sweep + 3 * hold, x: .707 * (.9 * along + .4 * stroke), y: .707 * (.9 * along + .4 * stroke) });
    blades.forEach((blade, i) => {
      const at = i ? 17.3 : 6.7;
      const feather = h * wave(t, 2, -.2 + .5 * i) * 18 + (i ? -1 : 1) * 10 * dip;
      pose(blade, { cx: at, cy: at, turn: feather });
    });
    const r = -.9 * roll + .6 * free * ring(click, 2.5), b = -.7 * hold + .3 * near;
    const c1 = [10.2 + .707 * (r - b), 6.6 + .707 * (r - b)], c2 = [6.6 + .707 * (r - b), 10.2 + .707 * (r - b)];
    const c3 = [13.8 + .707 * (r + b), 17.4 + .707 * (r + b)], c4 = [17.4 + .707 * (r + b), 13.8 + .707 * (r + b)];
    set(hull, { d: `M20.97 3.61a.45.45 0 0 0-.58-.58C${fmt(c1[0], c1[1])} ${fmt(c2[0], c2[1])} 3.03 20.39a.45.45 0 0 0 .58.58C${fmt(c3[0], c3[1])} ${fmt(c4[0], c4[1])} 20.97 3.61` });
    const run = .8 * across + 1.2 * surge + .3 * h * wave(t, 1, -.25);
    pose(hull, { turn: 4 * roll + 2 * along, x: .707 * run - .25 * along, y: -.707 * run - .25 * along });
  };
};
