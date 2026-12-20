import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

const f = (v: number) => Math.round(1000 * v) / 1000;

// The hover weight keeps the visible pose through the first frames of a click,
// then hands over to the reply. Beats wrap the seam so late parts finish their move.
function cue({ near, x, y, t, over, hold, click }: Pose, period: number) {
  const free = 1 - hold;
  const live = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
  const time = t % period;
  const beat = (a: number, b: number, c: number) => live * (pulse(time, a, b, c) + pulse(time + period, a, b, c));
  const swing = (n: number, phase = 0) => live * wave(t, period / n, phase);
  const tap = (a: number, b: number, c: number) => free * pulse(click, a, b, c);
  return { free, live, beat, swing, tap, gx: x * free, gy: y * free, shy: near * free };
}

// The closed Lucide book. The right edge can bulge, the spine can bow,
// the page line can rise or sag, and the top can slump.
type Book = { top?: number; page?: number; bend?: number; bulge?: number; sag?: number };
function book({ top = 2, page = 17, bend = 0, bulge = 0, sag = 0 }: Book) {
  const curl = (22 - page) / 2;
  return `M4 19.5Q${f(4 + bend)} 12 4 ${f(top + 2.5)}A2.5 2.5 0 0 1 6.5 ${f(top)}H19`
    + `a1 1 0 0 1 1 1Q${f(20 + bulge)} ${f((top + 22) / 2)} 20 21a1 1 0 0 1-1 1H${f(4 + curl)}`
    + `A${f(curl)} ${f(curl)} 0 0 1 ${f(4 + curl)} ${f(page)}Q${f(12.25 + curl / 2)} ${f(page + sag)} 20 ${f(page)}`;
}

// Damped ringing after a release, for parts that ping or wag.
function ring(tap: (a: number, b: number, c: number) => number, start: number) {
  const s = start;
  return tap(s, s + .08, s + .2) - .65 * tap(s + .14, s + .24, s + .36) + .38 * tap(s + .3, s + .4, s + .54) - .18 * tap(s + .48, s + .58, s + .74);
}

// Soft limits keep a moving end clear of the cover without a hard stop.
const floor = (v: number, lo: number, k = .8) => v >= lo + k ? v : lo + k * k / (2 * k - v + lo);
const ceil = (v: number, hi: number, k = .8) => -floor(-v, -hi, k);

// The primer's capital walks in place on tiptoe, hoping to be read first.
export const BookA: Drawing = root => {
  const cover = path(root, "");
  const legs = path(root, "");
  const bar = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2);
    const stride = swing(1);
    const left = Math.max(0, stride) ** 1.3, right = Math.max(0, -stride) ** 1.3;
    const bob = swing(2, .3);
    const tiptoe = beat(1.45, 1.65, 1.95);
    const snap = tap(0, .12, .36) - .35 * tap(.28, .44, .66);
    const splay = 1.4 * hold - .55 * snap;
    // Apex leans toward the reader and rises on tiptoe.
    const ax = 12 + 1.3 * gx + .75 * stride;
    const ay = floor(6 - .7 * shy + .45 * gy - .5 * Math.abs(bob) - .8 * tiptoe + 1.8 * hold - 1.1 * snap, 4.3);
    const lx = 8 + .35 * gx - splay - .35 * stride, ly = 13 + .3 * gy - 1.7 * left + .4 * hold - .5 * tiptoe;
    const rx = 16 + .35 * gx + splay - .35 * stride, ry = 13 + .3 * gy - 1.7 * right + .4 * hold - .5 * tiptoe;
    set(legs, { d: `M${f(lx)} ${f(ly)}L${f(ax)} ${f(ay)}L${f(rx)} ${f(ry)}` });
    // The crossbar slides along both legs, so it seesaws without leaving them.
    const see = .13 * swing(1, .15) + .1 * ring(tap, .14) - .05 * gx;
    const ul = 5 / 7 + see, ur = 5 / 7 - see;
    set(bar, { d: `M${f(ax + (lx - ax) * ul - .043)} ${f(ay + (ly - ay) * ul)}L${f(ax + (rx - ax) * ur - .057)} ${f(ay + (ry - ay) * ur)}` });
    set(cover, { d: book({
      top: 2 + .35 * bob + .5 * hold + .25 * gy, page: 17 + .3 * hold - .3 * tap(.1, .25, .5),
      bend: 1.1 * swing(2, .45) + .7 * hold + .5 * shy, sag: .5 * bob + .4 * hold,
    }) });
    pose(root, { cx: 12, cy: 22, turn: 1.2 * gx + 2.2 * swing(2, .2), y: .25 * gy });
  };
};

// Mr Pell's reader hums under its breath, tall bar first, the sides answering.
export const BookAudio: Drawing = root => {
  const mid = path(root, "");
  const right = path(root, "");
  const cover = path(root, "");
  const left = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 1.8);
    const hum = .35 * swing(4);
    const tall = beat(0, .22, .58) + .6 * beat(.95, 1.12, 1.42);
    const l = beat(.28, .46, .82) + .55 * beat(1.18, 1.32, 1.6);
    const r = beat(.5, .68, 1.04) + .55 * beat(1.34, 1.48, 1.76);
    const shout = tap(0, .12, .38) - .25 * tap(.3, .46, .7);
    const echoL = tap(.14, .28, .52) + .35 * tap(.46, .58, .78), echoR = tap(.24, .38, .62) + .35 * tap(.56, .68, .88);
    const cx = .65 * gx, cy = 9.5 + .9 * gy + .45 * hold;
    // Side bars lean in first on approach, the near side a little more.
    const bar = (node: SVGPathElement, x: number, half: number, lift: number) =>
      set(node, { d: `M${f(x + cx)} ${f(floor(cy - lift - half, 4.5, .7))}V${f(ceil(cy - lift + half, 14.5, .7))}` });
    bar(left, 8, (1.5 + .35 * shy - .3 * gx + 1.7 * l + 1.2 * echoL) * (1 - .72 * hold), .8 * shy + .7 * l - .3 * tall);
    bar(mid, 12, (3.5 + .15 * shy + 1.8 * tall + hum + 1.7 * shout - .5 * (l + r)) * (1 - .72 * hold), .1 * shy);
    bar(right, 16, (1.5 + .35 * shy + .3 * gx + 1.7 * r + 1.2 * echoR) * (1 - .72 * hold), .8 * shy + .7 * r - .3 * tall);
    const ruffle = swing(3, .1);
    set(cover, { d: book({
      top: 2 + .3 * gy + .3 * hold - .3 * shout, page: 17 + .3 * ruffle + .35 * hold - .3 * echoL,
      sag: .9 * swing(2, .3) - .6 * ruffle + .5 * hold, bend: .5 * swing(1, .2) + .5 * hold, bulge: .9 * tall + .8 * shout,
    }) });
    pose(root, { cx: 12, cy: 22, turn: 1.3 * gx + 1.2 * swing(1, .4), y: .3 * gy + .35 * swing(2, .1) });
  };
};

// The twin ledgers. The back one copies every move half a beat late.
export const BookCopy: Drawing = root => {
  const shadow = part(root, "g");
  path(shadow, "M5 7a2 2 0 0 0-2 2v11");
  path(shadow, "M5.803 18H5a2 2 0 0 0 0 4h9.5a.5.5 0 0 0 .5-.5V21");
  const front = path(root, "M9 15V4a2 2 0 0 1 2-2h9.5a.5.5 0 0 1 .5.5v14a.5.5 0 0 1-.5.5H11a2 2 0 0 1 0-4h10");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const hop = beat(.05, .28, .7), mimic = beat(.4, .63, 1.05);
    const back = beat(1, 1.28, 1.72), copyBack = beat(1.34, 1.62, 2.06);
    const pop = tap(0, .12, .36) - .3 * tap(.3, .46, .68), echo = tap(.18, .32, .56) - .3 * tap(.46, .62, .84);
    const bob = swing(2, .15);
    pose(front, { cx: 9, cy: 17, turn: 2.5 * shy + 3 * gx + 5 * hop - 3.5 * back + 4 * pop,
      x: .5 * gx + 1.1 * hop - 1 * back + .4 * pop, y: .45 * gy - .5 * hop + .35 * bob + .35 * hold - .45 * pop });
    pose(shadow, { cx: 3, cy: 20, turn: 1.5 * shy + 2 * gx + 3 * mimic - 3.5 * copyBack + 3 * echo,
      x: .3 * gx + .75 * mimic - .9 * copyBack + 1 * hold + .5 * echo,
      y: .3 * gy - .6 * mimic + .35 * swing(2, -.05) - .85 * hold - .5 * echo });
  };
};

// Every dash lives on one clockwise track around the outline, so a march
// carries them around corners and rest reproduces the Lucide pieces exactly.
type Seg = { len: number; at: (u: number) => [number, number]; arc?: string };
const line = (x0: number, y0: number, x1: number, y1: number): Seg =>
  ({ len: Math.hypot(x1 - x0, y1 - y0), at: u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u] });
const arc = (cx: number, cy: number, r: number, a0: number, da: number): Seg =>
  ({ len: Math.abs(da) * r, at: u => [cx + r * Math.cos(a0 + da * u), cy + r * Math.sin(a0 + da * u)], arc: `A${r} ${r} 0 0 ${da > 0 ? 1 : 0} ` });
const PI = Math.PI;
const track = [line(4, 19.5, 4, 4.5), arc(6.5, 4.5, 2.5, PI, PI / 2), line(6.5, 2, 19, 2), arc(19, 3, 1, -PI / 2, PI / 2),
  line(20, 3, 20, 17), line(20, 17, 6.5, 17), arc(6.5, 19.5, 2.5, -PI / 2, -PI), line(6.5, 22, 19, 22),
  arc(19, 21, 1, PI / 2, -PI / 2), line(20, 21, 20, 19)];
const trackEnd = track.reduce((sum, seg) => sum + seg.len, 0);
function trace(a: number, b: number) {
  let s0 = 0, d = "";
  for (const seg of track) {
    const s1 = s0 + seg.len;
    if (s1 > a && s0 < b) {
      const u0 = Math.max(0, (a - s0) / seg.len), u1 = Math.min(1, (b - s0) / seg.len);
      if (!d) { const [x, y] = seg.at(u0); d = `M${f(x)} ${f(y)}`; }
      const [x, y] = seg.at(u1);
      d += `${seg.arc ?? "L"}${f(x)} ${f(y)}`;
    }
    s0 = s1;
  }
  return d;
}
// Start, end and whether the dash turns a corner.
const dashes: [number, number, number][] = [[0, 5.5, 0], [9.5, 11, 0], [15, 20.427, 1], [24.427, 25.927, 0], [29.927, 34.498, 1],
  [38.498, 40, 0], [43.998, 49.498, 1], [53.498, 55, 0], [58.998, 69.852, 1], [73.852, 75.352, 0], [79.352, 82.423, 1]];

// The unwritten volume counts its stitches by marching them round the chalk outline.
export const BookDashed: Drawing = root => {
  const nodes = dashes.map(([a, b, corner]) => {
    const [mx, my] = (() => { let s0 = 0; const m = (a + b) / 2; for (const seg of track) { if (m <= s0 + seg.len) return seg.at((m - s0) / seg.len); s0 += seg.len; } return [12, 12]; })();
    const len = Math.hypot(mx - 12, my - 12);
    return { a, b, corner, nx: (mx - 12) / len, ny: (my - 12) / len, node: path(root, "") };
  });
  return state => {
    const { hold, t } = state;
    const { live, swing, tap, gx, gy, shy } = cue(state, 2.4);
    const open = .7 * tap(0, .12, .38) - .3 * tap(.3, .5, .78);
    nodes.forEach(({ a, b, corner, nx, ny, node }, i) => {
      // Two steps travel clockwise around the outline per loop. Corners step later and shorter.
      const phase = 2 * PI * (2 * t / 2.4 - 2 * (a + b) / 2 / trackEnd - .14 * corner);
      const reach = 1 - .35 * corner;
      const march = live * reach * (1.7 * (.5 - .5 * Math.cos(phase)));
      const stretch = -.3 * live * reach * Math.sin(phase);
      const hiccup = i === 5 ? 1.6 * tap(.1, .18, .3) + .9 * tap(.3, .38, .5) : 0;
      const trim = .35 * shy - .4 * hold + open + stretch;
      const start = Math.max(0, a + march + hiccup + trim), end = Math.min(trackEnd, b + march + hiccup - trim);
      set(node, { d: trace(start, Math.max(start + .2, end)) });
      const facing = nx * gx + ny * gy;
      const push = .45 * shy * (1 + .5 * facing) - .25 * hold + .3 * open;
      pose(node, { x: nx * push + .5 * gx + (i === 5 ? .7 * tap(.1, .2, .45) : 0), y: ny * push + .45 * gy - (i === 5 ? .6 * tap(.1, .2, .45) : 0) });
    });
    pose(root, { cx: 12, cy: 22, turn: 1.2 * gx + 1.6 * swing(1, .1) });
  };
};

// The cellar drop. The arrow plunges through the page edge on its rope and the cover sinks after.
export const BookDown: Drawing = root => {
  const cover = path(root, "");
  const shaft = path(root, "");
  const head = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2);
    const plunge = beat(.08, .34, .66), reel = beat(.66, .9, 1.3), test = beat(1.36, 1.58, 1.94);
    const sink = beat(.3, .62, 1.25);
    const thud = tap(0, .1, .3), spring = tap(.24, .42, .7), bounce = tap(.08, .26, .52) - .4 * tap(.42, .6, .85);
    const x = 12 + .7 * gx + .2 * swing(1, .3);
    const aim = 13 + .8 * shy + .55 * gy + 4.3 * plunge - 1.3 * reel + 2.4 * test + 1.8 * hold - .9 * spring;
    const page = 17 + .5 * sink + .4 * hold + .4 * thud, sag = 3 * plunge + .8 * hold + 1.6 * thud - .5 * reel + .8 * test;
    // On release the arrow lands on the page line wherever it is bowing, so the line gives way under the tip
    // instead of before it. u approximates the Bezier parameter at the shaft.
    const u = Math.min(1, Math.max(0, (x - 6.5) / 13.5)), surface = page + 2 * u * (1 - u) * sag;
    const tip = aim + tap(0, .07, .3) * Math.max(0, surface - 1.7 - aim);
    // The shaft top follows like a paid-out rope, so a plunge stretches it.
    const top = 7 + .3 * shy + .5 * gy + 2.1 * plunge - .8 * reel + 1 * test + 3.3 * hold + .5 * thud - .4 * spring;
    const wide = 3 - .7 * plunge + .45 * reel + .35 * hold + .35 * thud, drop = 3 - .4 * plunge + .25 * hold;
    set(shaft, { d: `M${f(x)} ${f(tip)}V${f(top)}` });
    set(head, { d: `M${f(x - wide)} ${f(tip - drop)}L${f(x)} ${f(tip)}L${f(x + wide)} ${f(tip - drop)}` });
    pose(head, { cx: x, cy: tip, turn: 4 * gx });
    set(cover, { d: book({
      top: 2 + .9 * sink + .3 * gy + .4 * hold + .6 * bounce + .35 * (plunge + test) * wave(state.t, .25), page, sag, bend: .6 * sink + .4 * hold,
    }) });
    pose(root, { cx: 12, cy: 22, turn: 1.1 * gx + 1.2 * swing(2, .4), y: .3 * gy + .6 * sink + .7 * bounce });
  };
};

// The pressed heart, rebuilt at each scale so its stroke keeps the same weight.
function heart(sx: number, sy: number, dx: number, dy: number) {
  const cx = 12, cy = 9.6;
  const p = (x: number, y: number) => `${f(cx + (x - cx) * sx + dx)} ${f(cy + (y - cy) * sy + dy)}`;
  const r = `${f(2.25 * sx)} ${f(2.25 * sy)}`, tip = `${f(.998 * sx)} ${f(.998 * sy)}`;
  return `M${p(8.62, 9.8)}A${r} 0 1 1 ${p(12, 6.836)}A${r} 0 1 1 ${p(15.38, 9.802)}L${p(12.754, 12.658)}A${tip} 0 0 1 ${p(11.247, 12.658)}Z`;
}

// The keeper of the flood-year letter. Its heart thumps lub-dub and the cover bulges with it.
export const BookHeart: Drawing = root => {
  const cover = path(root, "");
  const love = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 1.9);
    const thump = beat(0, .09, .3) + .75 * beat(.22, .3, .52) + .8 * beat(.95, 1.04, 1.25) + .6 * beat(1.17, 1.25, 1.48);
    const echo = beat(.05, .15, .42) + .75 * beat(.27, .36, .62) + .8 * beat(1, 1.1, 1.36) + .6 * beat(1.22, 1.31, 1.58);
    const burst = tap(0, .12, .36) - .3 * tap(.3, .46, .68), sigh = tap(.22, .5, .92);
    const s = 1 + .08 * shy + .17 * thump + .14 * burst;
    const listen = beat(1.45, 1.66, 1.92);
    set(love, { d: heart(s * (1 - .2 * hold) + .14 * burst, s * (1 - .3 * hold), .45 * gx, .5 * gy + .45 * hold + .4 * sigh + .3 * burst) });
    pose(love, { cx: 12, cy: 9.6, turn: 6 * gx + 4 * swing(1, .2) + 8 * listen, x: .6 * listen });
    const flutter = .6 * swing(5) * (1 - .5 * thump);
    set(cover, { d: book({
      top: 2 - .35 * echo + .3 * gy + .4 * hold + .7 * sigh, bulge: 1.8 * echo + .9 * burst - .4 * hold,
      page: 17 + .3 * flutter + .3 * hold + .3 * sigh, sag: flutter + .5 * hold + 1.2 * sigh, bend: .5 * echo - .5 * hold,
    }) });
    pose(root, { cx: 12, cy: 22, turn: 1.2 * gx - 1.8 * sigh, y: .3 * gy + .3 * sigh });
  };
};

// The postmistress's diary. Its badly cut key jiggles in the lock to stay in practice.
export const BookKey: Drawing = root => {
  const cover = path(root, "M13 2H6.5A2.5 2.5 0 0 0 4 4.5v15");
  const pages = path(root, "");
  const key = part(root, "g");
  const stem = path(key, "M17 2v6");
  const tooth = path(key, "");
  const bow = part(key, "ellipse", { cx: 17, cy: 10, rx: 2, ry: 2 });
  return state => {
    const { hold, t } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.1);
    // The key turns about its own stem, so the tooth swings round to the far side and back.
    // A hitch on each pass is the badly cut tooth catching.
    const catchA = beat(.4, .48, .62), catchB = beat(1.36, 1.44, 1.58);
    const spin = beat(.02, .42, 1.02) + .75 * beat(1, 1.36, 1.9) - .1 * (catchA + catchB);
    const turnBack = tap(0, .12, .36) - .4 * tap(.3, .46, .7);
    const rattle = (beat(.4, .5, .85) + beat(1.36, 1.46, 1.85)) * wave(t, .1);
    const ajar = tap(.06, .22, .56);
    const a = PI * .9 * spin + 1 * hold;
    const face = .6 + .4 * Math.hypot(Math.cos(a), .1) / Math.hypot(1, .1);
    set(tooth, { d: `M17 ${f(4 + .4 * (catchA + catchB))}h${f(2 * Math.cos(a))}` });
    set(bow, { rx: f(2 * face), ry: f(2 - .3 * hold) });
    set(stem, { d: `M17 2V${f(8 + .2 * hold)}` });
    const keyTurn = -6 * shy - 7 * gx + 6 * swing(2, .25) - 9 * turnBack + 4 * (catchA - catchB);
    const kx = .5 * gx, ky = .3 * gy + .9 * hold + .35 * (catchA + catchB) - .4 * turnBack;
    pose(key, { cx: 17, cy: 2, turn: keyTurn, x: kx, y: ky });
    // The page block top rattles in sympathy and jumps ajar on release, but its corner ducks
    // under the bow whenever the swing brings them close, keeping a gap at 16px.
    const bx = 17 + kx - 8 * Math.sin(keyTurn * PI / 180), by = 2 + ky + 8 * Math.cos(keyTurn * PI / 180);
    const clear = by + Math.sqrt(Math.max(0, 4.9 ** 2 - (20 - bx) ** 2));
    const corner = floor(15.2 - .5 * shy - .7 * rattle - .8 * ajar + .3 * hold, clear, .5);
    set(pages, { d: `M20 ${f(corner)}V21a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20` });
    pose(cover, { cx: 4, cy: 19.5, turn: -1.5 * gx - 1.5 * rattle - 3 * ajar + .8 * hold, y: .3 * gy });
    pose(root, { cx: 12, cy: 22, turn: .8 * gx + 1.2 * swing(2, .3), y: .2 * gy });
  };
};

// The footnote hunter. The glass sweeps the page foot, the handle trailing behind.
export const BookSearch: Drawing = root => {
  const leaf = path(root, "");
  const cover = path(root, "M3 19.5v-15A2.5 2.5 0 0 1 5.5 2H18a1 1 0 0 1 1 1v8");
  const lens = part(root, "circle", { cx: 17, cy: 18, r: 3 });
  const handle = path(root, "");
  return state => {
    const { hold, t } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.3);
    const sweep = beat(.05, .5, 1.05), late = beat(.2, .65, 1.22);
    const peek = beat(.9, 1.25, 1.72), lost = beat(1.5, 1.8, 2.2) * wave(t, .16);
    const dart = tap(0, .12, .38) - .25 * tap(.32, .5, .76);
    const cx = 17 + .6 * gx - 2.1 * sweep - 1 * peek - .5 * hold - 1.2 * dart + .5 * lost;
    const cy = 18 + .45 * gy - .6 * shy - 1 * sweep + .35 * swing(6, .1) - 1.1 * peek + .4 * hold - .9 * dart;
    const r = 3 + .3 * shy - .4 * hold;
    // The handle swings opposite the travel, then wags after the dart.
    const angle = (45 + 30 * (sweep - late) + 12 * peek + 10 * hold + 28 * ring(tap, .1) - 8 * gx + 8 * gy + 6 * swing(3, .3)) * PI / 180;
    const reach = 2.657 - .6 * hold - .3 * Math.max(0, gx + gy);
    const hx = cx + r * Math.cos(angle), hy = cy + r * Math.sin(angle);
    set(lens, { cx: f(cx), cy: f(cy), r: f(r) });
    set(handle, { d: `M${f(hx + reach * Math.cos(angle))} ${f(hy + reach * Math.sin(angle))}L${f(hx)} ${f(hy)}` });
    // The bottom leaf lifts its corner as the glass comes near.
    const lift = 2.2 * sweep + .8 * peek + .7 * shy + 1 * tap(.05, .2, .5);
    set(leaf, { d: `M11 22H5.5a1 1 0 0 1 0-5Q8 17 ${f(10.001 - .4 * lift)} ${f(17 - lift)}` });
    pose(cover, { cx: 3, cy: 19.5, turn: -1.4 * gx + .8 * swing(1, .4), x: .3 * gx, y: .5 * gy });
  };
};

// The meeting minutes. The short line keeps interrupting the long one.
export const BookText: Drawing = root => {
  const cover = path(root, "");
  const long = path(root, "");
  const short = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.2);
    // Each line retracts fast and writes itself out slowly.
    const wipeS = beat(0, .12, .55) + .5 * beat(1.72, 1.82, 2.12), wipeL = beat(.32, .44, .92), butt = beat(.6, .72, .9) + beat(1.42, 1.54, 1.74);
    const scroll = beat(.85, 1.12, 1.62);
    const unspool = tap(0, .12, .38), chase = tap(.15, .3, .55);
    const dx = .8 * gx + .5 * shy, dy = .5 * gy - 2.1 * scroll + .2 * swing(2, .1);
    const sy = 7 + dy + .5 * hold, ly = 11 + dy - .5 * hold + .15 * scroll;
    const sEnd = 8 + (6 + .8 * shy + .5 * gx + 1.1 * butt - .4 * hold + 1.5 * chase) * (1 - .9 * wipeS);
    const lEnd = 8 + (8 + .3 * shy - .4 * hold + 1.9 * unspool) * (1 - .9 * wipeL);
    set(short, { d: `M${f(8 + dx + .4 * butt)} ${f(sy)}H${f(ceil(sEnd + dx + .4 * shy, 17.6, .6))}` });
    set(long, { d: `M${f(floor(8 + dx - .6 * unspool, 7, .6))} ${f(ly)}H${f(ceil(lEnd + dx, 17.6, .6))}` });
    set(cover, { d: book({
      top: 2 + .3 * gy + .4 * hold - .25 * scroll, page: 17 - .4 * scroll + .3 * hold + .3 * unspool,
      sag: .6 * swing(2, .35) + .4 * hold, bend: .6 * swing(1, .25) + .5 * hold,
    }) });
    pose(root, { cx: 12, cy: 22, turn: 1.8 * gx + 1.2 * swing(2, .2), y: .35 * gy });
  };
};

// The style guide's capital stands at attention, hat brim level, heels clicking.
export const BookType: Drawing = root => {
  const cover = path(root, "");
  const foot = path(root, "");
  const stem = path(root, "");
  const hat = path(root, "");
  return state => {
    const { hold } = state;
    const { live, beat, swing, tap, gx, gy, shy } = cue(state, 2);
    // Let the stem lead before the brim and cover rock back.
    const sway = swing(2), rock = swing(2, .1) * ramp(state.t, .09, .29);
    const heels = beat(.2, .3, .5) + beat(1.2, 1.3, 1.5);
    const snap = tap(0, .1, .3) - .35 * tap(.24, .38, .6), stamp = tap(.12, .24, .46) - .3 * tap(.38, .52, .74);
    const fx = 12 + .3 * gx, fy = 13 + .2 * gy + .5 * stamp - 1.25 * live * pulse(state.t, 0, .14, .33);
    const tx = 12 + .5 * gx + .9 * sway, ty = floor(6 - .4 * shy + .45 * gy + .35 * Math.abs(sway) + 2.8 * hold - 1.3 * snap, 4.7, .6);
    set(stem, { d: `M${f(fx)} ${f(fy)}L${f(tx)} ${f(ty)}` });
    const foothalf = 2 + .7 * stamp + .25 * hold;
    set(foot, { d: `M${f(fx - foothalf)} ${f(fy)}h${f(2 * foothalf)}` });
    // The brim rocks against the sway and tips toward the reader. Serifs kick up together to click heels.
    const angle = 14 * Math.tanh((-12 * rock - 6 * gx + 5 * shy + 8 * ring(tap, .06)) / 14) * PI / 180;
    const c = Math.cos(angle), s = Math.sin(angle), half = 4 + .3 * hold;
    const drop = 2 - .9 * heels - .4 * hold, pinch = .3 * heels - .4 * hold;
    // At a wide sway the brim's outer serif would graze the spine or the fore-edge at 16px, so that end
    // eases inward. The tilt is unchanged.
    const serif = (side: number) => tx + side * half * c + side * pinch * -c - drop * s;
    const reach = (side: number) => half - side * (serif(side) - (side < 0 ? floor(serif(side), 6.9, .6) : ceil(serif(side), 17.1, .6))) / c;
    const end = (side: number) => [tx + side * reach(side) * c, ty + side * reach(side) * s];
    const [rx, ry] = end(1), [lx, ly] = end(-1);
    set(hat, { d: `M${f(rx - pinch * c - drop * s)} ${f(ry - pinch * s + drop * c)}L${f(rx)} ${f(ry)}L${f(lx)} ${f(ly)}`
      + `L${f(lx + pinch * c - drop * s)} ${f(ly + pinch * s + drop * c)}` });
    set(cover, { d: book({
      top: 2 + .3 * gy + .4 * hold - .3 * snap, page: 17 + .3 * hold + .35 * stamp,
      sag: .4 * swing(2, .2) + .4 * hold + .6 * stamp, bend: .5 * swing(1, .4) + .4 * hold,
    }) });
    pose(root, { cx: 12, cy: 22, turn: 1.1 * gx + 1.4 * swing(1, .3) * ramp(state.t, .16, .34), y: .25 * gy + .3 * stamp + .3 * heels });
  };
};
