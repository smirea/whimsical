import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const pt = (x: number, y: number) => `${f(x)} ${f(y)}`;

// Hover may run straight into a release. Keep the visible pose at click 0 and hand the loop back late.
function weights(hold: number, click: number) {
  const go = 1 - hold;
  return { go, free: carryHover(hold, click) + go * ramp(click, .4, 1) };
}

// A rounded square whose four walls can bow outward. Quadratic sides keep the corners tangent enough at button size.
function walls(node: SVGElement, top: number, right: number, bottom: number, left: number) {
  set(node, { d: `M5 3Q12 ${f(3 - 2 * top)} 19 3a2 2 0 0 1 2 2Q${f(21 + 2 * right)} 12 21 19a2 2 0 0 1-2 2`
    + `Q12 ${f(21 + 2 * bottom)} 5 21a2 2 0 0 1-2-2Q${f(3 - 2 * left)} 12 3 5a2 2 0 0 1 2-2z` });
}

// Addressed by hand. The nib writes along the open edge while the lid seam flexes and the tape slides under it.
export const PackagePen: Drawing = root => {
  const box = part(root, "g");
  const crate = path(box, "");
  path(box, "M3.29 7 12 12");
  const seam = path(box, "");
  const tape = path(box, "m7.5 4.27 9 5.15");
  const pen = path(root, "M16.511 21.141a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 1 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .599.626z");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    // The stroke runs up the pen's own axis and back, looping six times, so the body keeps clear of the seam.
    const along = play * wave(t, 2, -.25);
    const loop = 2 * Math.PI * t / (2 / 6);
    const flex = play * wave(t, 2, -.37);
    const slide = play * (wave(t, 2, -.5) + .35 * wave(t, 1, -.1));
    const lift = go * (pulse(click, 0, .14, .44) - .3 * pulse(click, .4, .6, .86));
    const hop = go * (pulse(click, .06, .24, .52) - .35 * pulse(click, .5, .68, .92));
    const lean = free * near;
    // a runs up the axis (.707, -.707), b across it away from the seam (.707, .707).
    const toward = Math.max(0, -.64 * (x + y));
    const a = play * (.25 + .65 * along + .55 * Math.cos(loop)) - .9 * lean - .6 * hold + 1.1 * lift;
    const b = play * (.25 + .25 * Math.sin(loop)) + .4 * lift + 1 * free * toward;
    const px = .707 * (a + b) + .75 * free * x, py = .707 * (b - a) + .55 * free * y - .4 * lift;
    // The crate draws its right wall up out of the way when the pen climbs toward it.
    const room = Math.min(1.1, 1.1 * Math.max(0, -py - .2) + .5 * Math.max(0, px));
    set(crate, { d: `M21 ${f(9.114 - room)}V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l5.087 2.907` });
    pose(pen, { cx: 13.3, cy: 21.7, x: px, y: py, turn: 5 * play * wave(t, 2 / 6, .15) + 8 * hold - 4 * lean + 9 * lift });
    // The bend bows the right lid edge about its middle, along the edge normal (.5, .87).
    const bend = .55 * flex + .4 * hold + .3 * lean - .5 * hop;
    set(seam, { d: `M12 ${f(14.34 - .3 * flex - .3 * hold)}V12Q${pt(16.355 + bend, 9.5 + 1.74 * bend)} 20.71 7` });
    const s = .85 * slide + .5 * free * x - .5 * hold;
    pose(tape, { x: .867 * s, y: -.498 * s });
    pose(box, { cx: 12, cy: 22, x: .35 * free * x + .3 * play * wave(t, 2, -.45), y: .35 * free * y - 1.6 * hop,
      sy: 1 - .05 * hold + .04 * hop, turn: 1.2 * flex + .4 * free * x });
  };
};

// The retired quill. Its halves strain back toward each other and the ribbon shoves them apart.
export const PenOff: Drawing = root => {
  const all = part(root, "g");
  const nib = path(all, "m10 10-6.157 6.162a2 2 0 0 0-.5.833l-1.322 4.36a.5.5 0 0 0 .622.624l4.358-1.323a2 2 0 0 0 .83-.5L14 13.982");
  const tail = path(all, "m12.829 7.172 4.359-4.346a1 1 0 1 1 3.986 3.986l-4.353 4.353");
  const slash = path(all, "");
  // Unit vector across the slash toward the tail half.
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const strain = play * (.5 + .5 * wave(t, 1.8, -.25));
    // The slash bows into the tail only once the tail has eased off, and into the nib while the tail strains.
    const shove = play * wave(t, 1.8, -.58);
    const wag = play * (wave(t, .9, -.1) + .3 * wave(t, 1.8, .2));
    const twitch = play * wave(t, .45, .05) + free * near * (1 - over) * .5;
    const thrum = .75 * go * pulse(click, 0, .05, 1) * wave(click, .15, .25);
    const settle = go * (pulse(click, .08, .26, .6) - .35 * pulse(click, .56, .76, 1));
    // Positive moves along u, so the tail must stay at or above zero minus a small reach.
    const nibShift = .2 * strain + .3 * Math.min(0, shove) - .75 * hold + .4 * settle + .3 * free * near;
    const tailShift = -.42 * strain + 1.05 * hold - .4 * settle;
    pose(nib, { cx: 2.2, cy: 21.8, x: ux * nibShift, y: uy * nibShift, turn: 2.6 * twitch + 2 * free * (x + y) });
    pose(tail, { cx: 14.8, cy: 9.2, x: ux * tailShift, y: uy * tailShift, turn: 5 * wag - 2 * free * (x + y) });
    // The slash bows toward the tail when it pushes back and thrums after a release.
    const bow = .55 * shove + .9 * thrum;
    const reach = .35 * hold;
    set(slash, { d: `M${pt(2 - reach, 2 - reach)}Q${pt(12 + 2 * ux * bow, 12 + 2 * uy * bow)} ${pt(22 + reach, 22 + reach)}` });
    pose(all, { x: .85 * free * x, y: .85 * free * y });
  };
};

// Jammed on the night of the bulletin. The sheet heaves out of the slot and the cross bats it back.
export const PrinterX: Drawing = root => {
  const top = path(root, "");
  const body = path(root, "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.5");
  const sheet = path(root, "");
  const cross = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % 2;
    // A hard bat early, a softer one late, both while the slot keeps heaving.
    const bat = play * (pulse(beat, .1, .24, .56) + .7 * pulse(beat, 1.1, 1.24, 1.56));
    const shove = play * (pulse(beat, .18, .32, .7) + .7 * pulse(beat, 1.18, 1.32, 1.7));
    // Heave and droop move fastest in the gaps between bats, and the cross hums the old feed rhythm.
    const heave = play * wave(t, 1, .1);
    const droop = play * (.55 + .45 * wave(t, 2, .05));
    const hum = play * wave(t, .5, -.1);
    const rattle = play * (.25 + .75 * (pulse(beat, .2, .3, .7) + pulse(beat, 1.2, 1.3, 1.7))) * wave(t, .1);
    const hop = go * (pulse(click, 0, .15, .44) - .3 * pulse(click, .42, .6, .86));
    const exhale = go * pulse(click, .12, .34, .8);
    const jitter = free * near * (1 - over);
    const cx = 19 - 1.1 * bat - .45 * jitter + .6 * free * x + .3 * hop;
    const cy = 19 + .5 * hold - 1.15 * hop + .6 * free * y + .35 * hum;
    const size = 1 - .18 * hold + .08 * hop;
    const a = (-16 * bat + 7 * jitter + 4 * free * x) * Math.PI / 180;
    const c = 2.5 * size * Math.cos(a), s = 2.5 * size * Math.sin(a);
    set(cross, { d: `M${pt(cx - c + s, cy - s - c)}L${pt(cx + c - s, cy + s + c)}M${pt(cx + c + s, cy + s - c)}L${pt(cx - c - s, cy - s + c)}` });
    // The open edge of the sheet retracts when the cross bats it.
    const back = 1.2 * shove + .35 * hold;
    const dy = .7 * heave + .4 * hold - .3 * hop + .25 * free * y;
    pose(sheet, { y: dy });
    set(sheet, { d: `M${f(12.531 - back)} 22H7a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h${f(6.377 - back - .6 * heave)}` });
    const chunk = .45 * play * wave(t, .5, -.35);
    pose(body, { cx: 12, cy: 18, x: .35 * rattle + .4 * free * x, y: chunk + .2 * free * y + .3 * hold - .3 * hop, sx: 1 + .03 * exhale, sy: 1 - .05 * hold - .06 * exhale });
    // The top sheet flops forward from its right corner.
    const dl = .6 * droop + .3 * hold - .5 * hop, dr = 1.9 * droop + .5 * hold - .8 * hop;
    set(top, { d: `M6 9V${f(3 + dl)}a1 1 0 0 1 1-1L17 ${f(2 + dr)}a1 1 0 0 1 1 1V9` });
    pose(top, { x: .35 * rattle + .4 * free * x, y: chunk + .2 * free * y + .3 * hold - .3 * hop });
  };
};

// The parcel detective paces her chalk square. Each corner flinches as the lens comes by.
export const ScanSearch: Drawing = root => {
  const corners = ([["M3 7V5a2 2 0 0 1 2-2h2", -1, -1], ["M17 3h2a2 2 0 0 1 2 2v2", 1, -1],
    ["M21 17v2a2 2 0 0 1-2 2h-2", 1, 1], ["M7 21H5a2 2 0 0 1-2-2v-2", -1, 1]] as const)
    .map(([d, sx, sy]) => ({ node: path(root, d), sx, sy }));
  const lens = part(root, "circle", { cx: 12, cy: 12, r: 3 });
  const handle = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const center = (time: number) => {
      const a = 2 * Math.PI * (time / 2.2 - .125);
      return [2 * play * Math.cos(a) + 1.4 * free * x + .3 * free * near, 2 * play * Math.sin(a) + 1.4 * free * y + .3 * free * near];
    };
    const [ox, oy] = center(t);
    const wobble = go * pulse(click, .04, .12, 1) * wave(click, .24, .1);
    const spring = go * (pulse(click, 0, .14, .42) - .35 * pulse(click, .4, .6, .9));
    const r = 3 - .3 * hold + .25 * go * pulse(click, .05, .18, .5);
    set(lens, { cx: 12 + ox + .5 * wobble, cy: 12 + oy, r });
    pose(lens, { cx: 12 + ox, cy: 12 + oy, sx: 1 + .1 * wobble, sy: 1 - .1 * wobble });
    // The handle lags where the lens was a moment ago, so it trails through every turn.
    const [lx, ly] = center(t - .22);
    let hx = lx + 4 - ox, hy = ly + 4 - oy;
    const len = Math.hypot(hx, hy);
    hx /= len; hy /= len;
    const tip = 5.66 - .4 * hold;
    set(handle, { d: `M${pt(12 + ox + tip * hx, 12 + oy + tip * hy)}L${pt(12 + ox + (r - .1) * hx, 12 + oy + (r - .1) * hy)}` });
    for (const { node, sx, sy } of corners) {
      const k = Math.max(0, (ox * sx + oy * sy) * Math.SQRT1_2) / 2;
      const out = 1.1 * Math.min(1.2, k * k * k) - 1 * hold + 1 * spring;
      pose(node, { x: sx * out, y: sy * out });
    }
  };
};

// Nothing in the drawers. The glass shakes its head and the cross swivels the verdict softly.
export const SearchX: Drawing = root => {
  const glass = part(root, "circle", { cx: 11, cy: 11, r: 8 });
  const cross = path(root, "m13.5 8.5-5 5m0-5 5 5");
  const handle = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const shake = play * (wave(t, .8) + .35 * wave(t, 1.6, .1));
    const lag = play * (wave(t, .8, -.14) + .35 * wave(t, 1.6, -.04));
    const swivel = play * wave(t, .8, -.2);
    const lift = go * (pulse(click, 0, .15, .44) - .35 * pulse(click, .4, .6, .88));
    // A quick no instead of a full spin, so the cross never passes through a plus.
    const flick = go * (pulse(click, .04, .16, .42) - .55 * pulse(click, .36, .54, .8) + .2 * pulse(click, .7, .82, .98));
    const gx = 11 + .95 * shake + .7 * free * x;
    const gy = 11 + .8 * hold - 1.1 * lift + .7 * free * y;
    set(glass, { cx: gx, cy: gy, r: 8 - .3 * hold });
    const size = 1 - .34 * hold + .08 * lift;
    pose(cross, { cx: 11, cy: 11, x: gx - 11 + .6 * free * x - .4 * swivel, y: gy - 11 + .6 * free * y, sx: size,
      // Kept well short of 45 degrees in every blend so the verdict never reads as a plus.
      turn: -8 * free * near + 13 * swivel + 16 * flick });
    const ex = 21 + .7 * lag + .3 * free * x, ey = 21 + .3 * hold + .3 * free * y;
    const dx = ex - gx, dy = ey - gy, d = Math.hypot(dx, dy);
    const r = 8 - .3 * hold;
    set(handle, { d: `M${pt(ex, ey)}L${pt(gx + r * dx / d, gy + r * dy / d)}` });
  };
};

// The doorman drums three fingers on his chest plate while he weighs your papers.
export const ShieldEllipsis: Drawing = root => {
  const shield = part(root, "g");
  path(shield, "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z");
  const dots = [8, 12, 16].map(() => path(shield, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % .9;
    const weigh = play * wave(t, 1.8, .125);
    const nod = go * (pulse(click, .08, .26, .56) - .4 * pulse(click, .52, .72, .96));
    const spread = go * (pulse(click, 0, .14, .42) - .35 * pulse(click, .38, .58, .86));
    let thump = 0;
    dots.forEach((dot, i) => {
      const lag = .11 * i;
      // Each finger lifts and taps down, rolling left to right.
      const tap = play * (pulse(beat, lag, lag + .12, lag + .26) - .35 * pulse(beat, lag + .24, lag + .3, lag + .42));
      thump += play * pulse(beat, lag + .1, lag + .16, lag + .32);
      const first = i === 0 ? free * near * (1 - .5 * over) : 0;
      const dx = (i - 1) * (-1.2 * hold + 1.1 * spread) + .9 * free * x;
      const dy = -1.5 * tap - 1.3 * first + .7 * free * y + .3 * hold;
      set(dot, { d: `M${pt(4 + 4 * (i + 1) + dx, 12 + dy)}h.01` });
    });
    pose(shield, { cx: 12, cy: 22, turn: 5 * weigh + 3 * free * x, x: .4 * free * x, y: .3 * free * y + .9 * nod + .4 * hold + .35 * thump,
      sy: 1 - .08 * nod - .04 * hold - .02 * thump });
  };
};

// The office arithmetician bends like a reed and runs the crossbar up and down her waist.
export const SquareFunction: Drawing = root => {
  const box = part(root, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2, ry: 2 });
  const curve = path(root, "");
  const bar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const sway = 1.5 * play * wave(t, 2) + .9 * free * x;
    const flick = play * wave(t, 1, -.15);
    const whip = go * (pulse(click, 0, .14, .42) - .3 * pulse(click, .4, .6, .86));
    const shiver = go * pulse(click, .06, .16, .9) * wave(click, .14);
    const k = .55 * free * near + hold + .35 * flick;
    // A reed bends more toward the top. The tail end at y 17 stays rooted.
    const off = (py: number) => sway * Math.pow(Math.max(0, 17 - py) / 10, 1.4);
    const p = (px: number, py: number) => pt(px + off(py), py);
    const stem = 14.2 - .4 * k, neck = 10 + .5 * k;
    set(curve, { d: `M${p(9 + .5 * k - .4 * whip, 17 - 1.2 * k + .2 * whip)}C${p(11, 17)} ${p(11.8, 16)} ${p(11.8, stem)}`
      + `L${p(11.8, neck)}C${p(11.8, neck - 2)} ${p(12.8 + .6 * k + .3 * whip, 6.7 + .4 * k - .6 * whip)} ${p(15 - .2 * k + .5 * whip, 7 + 1.7 * k - 1.2 * whip)}` });
    const by = 11.2 + play * (1.1 * wave(t, 2, -.22) + .25 * wave(t, 1, .1)) + .5 * free * y + .4 * hold;
    const bx = 11.85 + off(by) + .7 * shiver;
    set(bar, { d: `M${pt(bx - 2.85, by)}h5.7` });
    const rock = play * wave(t, 1, -.04);
    pose(box, { cx: 12, cy: 21, turn: 3.5 * rock + 1.6 * free * x, x: .4 * rock, y: .3 * free * y + .3 * hold, sy: 1 - .03 * hold });
  };
};

// The boarded window frame keeps testing whether the plank has loosened.
export const SquareOff: Drawing = root => {
  const lower = path(root, "M20.4 20.4a2 2 0 0 1-1.4.6H5a2 2 0 0 1-2-2V5a2 2 0 0 1 .59-1.41");
  const upper = path(root, "");
  const slash = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    // Each half loop one piece yanks away from the plank (never toward it), the plank twangs,
    // then the gaps at the broken ends wink while the other piece gets ready.
    const half = t % 1.1, second = t % 2.2 >= 1.1 ? 1 : 0;
    const yank = play * (pulse(half, 0, .13, .55) + .4 * pulse(half, .58, .73, .98));
    const twang = play * pulse(half, .08, .18, 1.1) * wave(half, .275, .1);
    const wink = play * pulse(half, .42, .66, 1.02);
    // Meanwhile the other piece tests its corner by sliding along the plank, which keeps the gap.
    const test = .9 * play * pulse(half, .25, .55, 1.05);
    const slideL = second * test, slideU = (1 - second) * test;
    const rebound = go * pulse(click, 0, .05, 1) * wave(click, .2, .25);
    const tugL = (1 - second) * yank + .9 * hold + go * pulse(click, .08, .22, .56);
    const tugU = second * yank + .9 * hold + go * pulse(click, .2, .36, .72) + .5 * free * near;
    const g = .8, gx = .8 * free * x, gy = .8 * free * y;
    pose(lower, { cx: 3, cy: 21, x: gx - g * tugL + slideL, y: gy + g * tugL + slideL, sx: 1 - .05 * hold });
    pose(upper, { cx: 21, cy: 3, x: gx + g * tugU - slideU, y: gy - g * tugU - slideU, sx: 1 - .05 * hold });
    set(upper, { d: `M21 ${f(15.3 - 1.6 * (1 - second) * wink)}V5a2 2 0 0 0-2-2H${f(8.7 + 1.6 * second * wink)}` });
    const bow = 1 * twang + .9 * rebound;
    const e = .35 * yank + .3 * wink - .4 * hold + .6 * go * pulse(click, 0, .1, .4);
    set(slash, { d: `M${pt(22 + e, 22 + e)}Q${pt(12 - 1.41 * bow, 12 + 1.41 * bow)} ${pt(2 - e, 2 - e)}` });
    pose(slash, { x: gx, y: gy });
  };
};

// Four cushions in a shipping case. The packer pats each side in turn and the walls swell back.
export const SquarePadding: Drawing = root => {
  const case_ = part(root, "g");
  const box = path(case_, "");
  // Top, right, bottom and left, clockwise. Each dash knows its own axis and inward direction.
  const dashes = ([[12, 7, 1, 0, 0, 1], [17, 12, 0, 1, -1, 0], [12, 17, 1, 0, 0, -1], [7, 12, 0, 1, 1, 0]] as const)
    .map(([cx, cy, ax, ay, ix, iy]) => ({ node: path(root, ""), cx, cy, ax, ay, ix, iy }));
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const bounce = go * (pulse(click, 0, .16, .45) - .35 * pulse(click, .42, .62, .9));
    const settle = go * pulse(click, .1, .25, 1) * wave(click, .3, .25);
    let kx = 0, ky = 0;
    const bulges = dashes.map(({ node, cx, cy, ax, ay, ix, iy }, i) => {
      const beat = ((t - .5 * i) % 2 + 2) % 2;
      const pat = play * (pulse(beat, 0, .14, .45) - .3 * pulse(beat, .4, .58, .82));
      const swell = play * pulse(beat, .06, .22, .62);
      // The wall behind a patted cushion gives, so the whole case nudges that way.
      kx -= .6 * swell * ix; ky -= .6 * swell * iy;
      const first = i === 0 ? free * near * (1 - .4 * over) : 0;
      const step = 1.6 * pat + .9 * first - 1.55 * hold + .8 * bounce;
      // Shorter while they all crowd the middle, so the corners stay open.
      const half = 2 + .35 * hold - .4 * Math.max(0, bounce);
      const mx = cx + step * ix + .6 * free * x, my = cy + step * iy + .6 * free * y;
      set(node, { d: `M${pt(mx + half * ax, my + half * ay)}L${pt(mx - half * ax, my - half * ay)}` });
      return .9 * swell + .5 * hold + .4 * settle;
    });
    walls(box, bulges[0], bulges[1], bulges[2], bulges[3]);
    pose(case_, { x: kx + .25 * free * x, y: ky + .25 * free * y });
  };
};

// The tea-break doorkeeper marches on the spot, arms straight, while the booth leans the other way.
export const SquarePause: Drawing = root => {
  const box = part(root, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2 });
  const lines = [10, 14].map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    // One step per arm every 1.2 s. The lean swings toward whichever arm is planted.
    const march = play * wave(t, 1.2, .25);
    const shoot = go * (pulse(click, 0, .14, .42) - .35 * pulse(click, .4, .6, .88));
    const bump = go * (pulse(click, .08, .24, .52) - .3 * pulse(click, .5, .68, .9));
    const tall = .9 * free * near;
    const lean = (9 * march + 7 * free * x) * Math.PI / 180;
    lines.forEach((line, i) => {
      const step = play * 1.3 * Math.pow(.5 + .5 * wave(t, 1.2, .5 * i), 3);
      const bottom = 15 + .3 * tall - .1 * hold + .4 * shoot - step + 1.1 * free * y;
      const height = 6 + .9 * tall + .4 * play - 2 * hold + 2 * shoot;
      const x0 = 10 + 4 * i + .5 * free * x;
      set(line, { d: `M${pt(x0, bottom)}L${pt(x0 + height * Math.sin(lean), bottom - height * Math.cos(lean))}` });
    });
    const counter = play * wave(t, 1.2);
    pose(box, { cx: 12, cy: 21, turn: -3.5 * counter - 1.5 * free * x, x: -.35 * counter, y: -.9 * bump + .5 * free * y + .25 * hold, sy: 1 - .04 * hold + .03 * bump });
  };
};
