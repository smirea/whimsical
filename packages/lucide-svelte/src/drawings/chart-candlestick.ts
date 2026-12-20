import { carryHover, clamp, mix, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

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
  return { free, live, time, beat, swing, tap, gx: x * free, gy: y * free, shy: near * free };
}

// Damped ringing after a release, for parts that ping or wag.
function ring(tap: (a: number, b: number, c: number) => number, start: number) {
  const s = start;
  return tap(s, s + .08, s + .2) - .65 * tap(s + .14, s + .24, s + .36) + .38 * tap(s + .3, s + .4, s + .54) - .18 * tap(s + .48, s + .58, s + .74);
}

// Soft limits keep a moving part clear of its neighbour without a hard stop.
const floor = (v: number, lo: number, k = .8) => v >= lo + k ? v : lo + k * k / (2 * k - v + lo);
const ceil = (v: number, hi: number, k = .8) => -floor(-v, -hi, k);

// The shared chart frame. The corner can shift, the top can lean and the floor can tip.
type Frame = { top?: number; right?: number; lean?: number; dx?: number; dy?: number; tip?: number };
function axis({ top = 3, right = 21, lean = 0, dx = 0, dy = 0, tip = 0 }: Frame = {}) {
  return `M${f(3 + dx + lean)} ${f(top + dy)}L${f(3 + dx)} ${f(19 + dy)}a2 2 0 0 0 2 2L${f(right + dx)} ${f(21 + dy + tip)}`;
}

// A candle is its two wick ends and a body that slides between them.
type Candle = { x: number; top: number; a: number; b: number; bottom: number; lean: number };
function candle(wick: SVGPathElement, body: SVGRectElement, { x, top, a, b, bottom, lean }: Candle) {
  set(wick, { d: `M${f(x + lean)} ${f(top)}L${f(x)} ${f(a)}M${f(x)} ${f(b)}L${f(x - .3 * lean)} ${f(bottom)}` });
  set(body, { x: f(x - 2), y: f(a), height: f(b - a) });
}

// Two candles from the exchange desk. The left wick flinches up at the news,
// the right body ducks, and their bodies slide past each other along the wicks.
export const ChartCandlestick: Drawing = root => {
  const leftWick = path(root, ""), leftBody = part(root, "rect", { width: 4, rx: 1 });
  const rightWick = path(root, ""), rightBody = part(root, "rect", { width: 4, rx: 1 });
  path(root, axis());
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const slide = swing(1);
    // A whisper of news: the left wick jerks up, then the right one answers.
    const jerk = beat(.42, .52, .8), answer = beat(1.5, 1.6, 1.9);
    const flicker = .5 * swing(5, .2);
    const leap = tap(0, .13, .38) - .3 * tap(.3, .44, .66) + .12 * tap(.58, .7, .86);
    const drop = tap(.05, .2, .44) - .35 * tap(.36, .5, .72);

    const dl = -1.6 * slide + 1.4 * gy + .6 * jerk, ld = 1.3 * drop;
    const lc = 12 + dl - 1.2 * hold + ld, lh = 3 * (1 - .36 * hold);
    const squeezeL = 1 - .32 * hold;
    candle(leftWick, leftBody, {
      x: 9 + 1.2 * gx, lean: 1.2 * gx + flicker - .4 * jerk, a: lc - lh, b: lc + lh,
      top: lc - lh - (4 + .55 * dl + 1.5 * shy + 1.4 * jerk) * squeezeL,
      bottom: ceil(lc + lh + (2 - .55 * dl - .4 * jerk) * squeezeL, 18.4, .7),
    });

    const dr = 1.6 * slide + .8 * shy + 1.2 * gy - .7 * answer, rd = -1.9 * leap;
    const rc = 9 + dr + 1.2 * hold + rd, rh = 4 * (1 - .3 * hold - .1 * shy);
    const squeezeR = 1 - .3 * hold;
    candle(rightWick, rightBody, {
      x: 17 + 1.4 * gx, lean: 1.1 * gx - .3 * flicker, a: rc - rh, b: rc + rh,
      top: rc - rh - (2 + .55 * dr + 1.3 * answer + .8 * leap) * squeezeR,
      bottom: rc + rh + (3 - .55 * dr) * squeezeR,
    });
  };
};

// Three choirboys on the back bench. The small one rises on his toes, the tall
// one slouches toward him to be kind, the right one sways, and then they swap.
export const ChartColumn: Drawing = root => {
  path(root, axis());
  const bars = [path(root, ""), path(root, ""), path(root, "")];
  const columns = [8, 13, 18];
  return state => {
    const { hold } = state;
    const { swing, beat, tap, gx, gy, shy } = cue(state, 2.4);
    const turn = swing(1, .05);
    const up = Math.max(0, turn), down = Math.max(0, -turn);
    // A wobble on his toes, and a heel drop when the hymn ends.
    const teeter = .5 * swing(8) * up;
    const bob = .7 * swing(4, .1) * up;
    const heels = beat(1.15, 1.3, 1.55);
    const sway = swing(3, .15);
    const lift = [1 * up - .4 * heels, 0, 0];
    const topY = [
      14 - 2.4 * up + 1.2 * down + 1 * heels - 2.4 * shy + 1.1 * gy,
      5 + 2.2 * up + bob - 1.3 * down + .5 * shy + .9 * gy,
      9 + .5 * sway * sway - .7 * down + .9 * gy,
    ];
    const topX = [
      // Pointer above or below, the outer two fan out to see.
      8 + 1.5 * gx + teeter - 1.6 * Math.abs(gy),
      13 - 1.4 * up + .4 * down + 1.6 * gx - .4 * shy,
      18 + 1.2 * sway + 1.6 * gx + 1.6 * Math.abs(gy),
    ];
    // The tall one bends toward the small one but never onto him.
    topX[1] = floor(topX[1], topX[0] + 3.2, .8);
    for (let i = 0; i < 3; i++) {
      const pop = tap(.07 * i, .12 + .07 * i, .32 + .07 * i) - .35 * tap(.28 + .07 * i, .4 + .07 * i, .58 + .07 * i);
      const base = 17 - lift[i];
      // Squatting keeps each column's order of height.
      const top = base - (base - topY[i]) * (1 - .3 * hold) - 2.3 * pop;
      const x = columns[i];
      set(bars[i], { d: `M${f(x)} ${f(base)}Q${f(x + .4 * hold)} ${f(.5 * (base + top))} ${f(topX[i])} ${f(top)}` });
    }
  };
};

// The tightrope across the accounts room, left to right the way the mouse walks.
const ROPE = [[7, 13], [10, 10], [14, 14], [19, 9]];

// An invisible mouse walks the rope nightly. A little sag travels along it,
// each elbow flexing as she passes, and the end flicks up when she leaps off.
export const ChartLine: Drawing = root => {
  path(root, axis());
  const rope = path(root, "");
  // Sample each span so a kink can travel between the elbows.
  const points: { x: number; y: number; s: number; elbow: number }[] = [];
  let length = 0;
  for (let i = 0; i < 3; i++) {
    const [ax, ay] = ROPE[i], [bx, by] = ROPE[i + 1], span = Math.hypot(bx - ax, by - ay);
    for (let k = 0; k < 4; k++) points.push({ x: ax + (bx - ax) * k / 4, y: ay + (by - ay) * k / 4, s: length + span * k / 4, elbow: k ? -1 : i });
    length += span;
  }
  points.push({ x: 19, y: 9, s: length, elbow: 3 });
  return state => {
    const { hold } = state;
    const { live, time, beat, tap, gx, gy, shy } = cue(state, 2.2);
    // She steps on from beyond the left end and off past the right, so the
    // sag fades in and out at the ends rather than appearing mid-rope.
    const walk = -2.8 + (length + 5.6) * clamp(((time + .3) % 2.2) / 1.5);
    const leap = beat(.95, 1.15, 1.55);
    const wobble = beat(1.05, 1.4, 2.15) * wave(time, .36);
    const flick = tap(0, .12, .34) - .4 * tap(.26, .4, .62);
    const shake = ring(tap, .1);
    // Pulled taut toward a chord that stretches past both ends.
    const lx = 7 - .7 * hold, ly = 13 + .2 * hold, rx = 19 + .6 * hold, ry = 9 - .3 * hold;
    const d = points.map(({ x, y, s, elbow }, i) => {
      const along = s / length, tail = along ** 3;
      const sag = 2 * live * Math.exp(-(((s - walk) / 1.4) ** 2));
      const flex = elbow === 1 ? -1 : elbow === 2 ? 1 : 0;
      let px = x + (.9 + .6 * along) * gx;
      let py = y + 1.2 * gy + sag - tail * (1.9 * shy + 2.2 * leap + 2.6 * flick) + flex * (1 * wobble + 1.1 * shake) + 1.8 * wobble * Math.sin(Math.PI * along);
      px = mix(px, mix(lx, rx, along), .85 * hold);
      py = mix(py, mix(ly, ry, along), .85 * hold);
      return `${i ? "L" : "M"}${f(px)} ${f(py)}`;
    });
    set(rope, { d: d.join("") });
  };
};

// The pie keeps the night watchman's slice. The wedge slides out to check the
// door, the big arc turns to peek after it, and the wedge tucks back in.
export const ChartPie: Drawing = root => {
  const slice = path(root, "M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z");
  const pie = path(root, "M21.21 15.89A10 10 0 1 1 8 2.83");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.3);
    const check = beat(0, .3, .8) + .75 * beat(1, 1.16, 1.48);
    const peek = beat(.15, .45, 1) + .6 * beat(1.12, 1.38, 1.85);
    // Nobody came. The wedge fidgets in its gap while the arc settles.
    const fidget = beat(1.45, 1.9, 2.35) * wave(state.t, .3);
    const tuck = beat(1.98, 2.16, 2.4);
    const pop = tap(0, .14, .4) - .3 * tap(.32, .48, .72);
    const recoil = ring(tap, .06);
    const out = .9 * shy + 1.2 * check - .4 * tuck - .75 * hold + 1.6 * pop;
    pose(slice, {
      cx: 13, cy: 11, x: .707 * out + .6 * gx, y: -.707 * out + .6 * gy,
      turn: 10 * check + 3 * swing(2, .1) + 7 * fidget + 5 * gx - 6 * recoil, sx: 1 - .07 * hold,
    });
    pose(pie, {
      cx: 12, cy: 12, x: .3 * gx, y: .3 * gy,
      turn: 9 * peek + 2.5 * swing(1, .3) + 5 * hold - 5 * pop + 3 * gy, sx: 1 - .035 * hold,
    });
  };
};

// Five fleas on the wall chart and where each would stand for the census,
// and the turn each takes so no two cross paths.
const FLEAS = [[7.5, 7.5], [18.5, 5.5], [11.5, 11.5], [7.5, 16.5], [17.5, 14.5]];
// RANK orders the release leap strictly left to right across the chart.
const SLOT = [1, 4, 2, 0, 3], TURN = [3, 2, 1, 0, 4], RANK = [0, 4, 2, 1, 3];

// The fleas hop into a rising line one at a time, get counted, then scatter
// back to their own spots while the axis shrugs.
export const ChartScatter: Drawing = root => {
  const fleas = FLEAS.map(([cx, cy]) => part(root, "circle", { cx, cy, r: .5, fill: "currentColor" }));
  const frame = path(root, axis());
  return state => {
    const { hold } = state;
    const { live, time, beat, tap, gx, gy, shy } = cue(state, 2.3);
    const scatter = beat(1.42, 1.58, 1.78);
    const shrug = beat(1.45, 1.66, 1.95) - .6 * beat(1.85, 2.05, 2.3);
    const land = tap(.3, .42, .6);
    // The clerk's pencil ticks the axis once per flea counted.
    let tally = 0;
    for (let k = 0; k < 5; k++) tally += (k % 2 ? -1 : 1) * beat(.92 + .1 * k, .98 + .1 * k, 1.08 + .1 * k);
    for (let i = 0; i < 5; i++) {
      const [x0, y0] = FLEAS[i], k = SLOT[i], start = .05 + .16 * TURN[i];
      const lined = live * (ramp(time, start, start + .28) - ramp(time, 1.42, 1.75)) + .3 * hold;
      const hop = beat(start, start + .13, start + .28);
      // Home again, each lands with a little bounce in the order it left.
      const settle = beat(1.82 + .08 * TURN[i], 1.93 + .08 * TURN[i], 2.1 + .08 * TURN[i]);
      const count = beat(.92 + .1 * k, .98 + .1 * k, 1.1 + .1 * k);
      // The one on the side you are on jumps first.
      const dx = x0 - 12.5, dy = y0 - 11, len = Math.hypot(dx, dy);
      const toward = clamp(1.4 * (dx * gx + dy * gy) / len) ** 2 * (1 - clamp(lined));
      const leap = tap(.03 * RANK[i], .14 + .03 * RANK[i], .36 + .03 * RANK[i]);
      const sx = 7.6 + 3.1 * k, sy = 16.9 - 3.1 * k;
      // Counting nods go across the line, never toward a neighbour.
      // Scattering, each flea arcs out away from the middle of the chart.
      const flee = 1.3 * scatter / 6;
      const cx = mix(x0, sx, lined) + .8 * gx + .6 * toward * dx / len - .8 * count + flee * dx;
      const cy = mix(y0, sy, lined) + .8 * gy + flee * dy - 2 * toward - 2 * hop - 1.1 * settle - .8 * count - 1.4 * scatter - 1.5 * hold - 2.4 * leap;
      // Fleas never land on the axis.
      set(fleas[i], { cx: f(floor(cx, 6, .8)), cy: f(ceil(cy, 17.6, .8)) });
    }
    set(frame, { d: axis({ top: 3 + .9 * hold - .4 * shy, right: 21 - .9 * hold, lean: .4 * shrug + .6 * gx + .7 * tally, dx: .3 * gx, dy: .3 * gy - .8 * shrug + .5 * land }) });
  };
};

// Arc length of a chain of cubic segments, sampled finely enough for a dash.
function length(p: number[][]) {
  let sum = 0;
  for (let i = 0; i + 3 < p.length; i += 3) {
    let [px, py] = p[i];
    for (let k = 1; k <= 16; k++) {
      const u = k / 16, v = 1 - u;
      const w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
      const qx = w[0] * p[i][0] + w[1] * p[i + 1][0] + w[2] * p[i + 2][0] + w[3] * p[i + 3][0];
      const qy = w[0] * p[i][1] + w[1] * p[i + 1][1] + w[2] * p[i + 2][1] + w[3] * p[i + 3][1];
      sum += Math.hypot(qx - px, qy - py);
      px = qx; py = qy;
    }
  }
  return sum;
}

// The postmaster's signature. It wipes back and rewrites itself like a pen
// stroke, the hump sways, and the tail ends in a vain little flourish.
export const ChartSpline: Drawing = root => {
  path(root, axis());
  const pen = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.5);
    const wipe = beat(0, .16, .66);
    const flourish = beat(.45, .74, 1.25) + .6 * beat(1.72, 1.95, 2.4);
    const hump = 1.5 * swing(2, .09);
    // Between signings the hump lifts like a wrist warming up.
    const rise = beat(1.15, 1.45, 1.9) + beat(.04, .2, .5) - .5 * beat(.42, .58, .8);
    const snap = tap(0, .12, .34) - .45 * tap(.26, .4, .6);
    const whip = ring(tap, .08);
    // Flatten toward the midline under pressure and overshoot on release.
    const tall = 1 - .55 * hold + .3 * snap;
    const curl = flourish + .8 * shy;
    const y = (v: number) => 12.5 + (v - 12.5) * tall + 1.1 * gy;
    const x = (v: number) => v + .9 * gx;
    const pts = [
      [x(7), y(16)], [x(7.5), y(14)], [x(8.5 + .6 * hump), y(9 - 1.4 * rise)], [x(11 + 1.1 * hump + .5 * gx), y(9 - .3 * hump - 2 * rise)],
      [x(13 + 1.1 * hump), y(9 - 1.4 * rise)], [x(13), y(12)], [x(15 - .4 * hump), y(12 + .3 * hump)],
      [x(17.5 - .4 * hump), y(12)], [x(19.5 + 1.5 * curl - 1 * whip), y(7 - .8 * curl)],
      [x(20 - 1.5 * curl + 1.4 * whip), y(5 - .9 * curl - 1.2 * whip)],
    ];
    const at = (i: number) => `${f(pts[i][0])} ${f(pts[i][1])}`;
    // Dashes in user units, since pathLength is not honoured everywhere.
    const total = wipe > 1e-4 ? length(pts) : 0;
    set(pen, {
      d: `M${at(0)}C${at(1)} ${at(2)} ${at(3)}C${at(4)} ${at(5)} ${at(6)}C${at(7)} ${at(8)} ${at(9)}`,
      "stroke-dasharray": wipe > 1e-4 ? `${f(total * (1 - .5 * wipe))} ${f(total + 4)}` : "none",
    });
  };
};

// A chevron by its tip, how far back its arms reach (negative points right) and their spread.
const chevron = (x: number, y: number, depth: number, span: number, lean = 0) =>
  `M${f(x + depth)} ${f(y + span + lean)}L${f(x)} ${f(y)}L${f(x + depth)} ${f(y - span + lean)}`;
const bar = (x: number, lean: number, top = 6, bottom = 18) => `M${f(x + lean)} ${f(top)}L${f(x)} ${f(bottom)}`;

// The usher walks latecomers back to row one and taps the wall twice,
// proud nobody has slipped past him. The wall rocks at each knock.
export const ChevronFirst: Drawing = root => {
  const arrow = path(root, ""), wall = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 1.9);
    const knock = beat(.08, .24, .44) + beat(.44, .6, .82);
    const rock = beat(.16, .3, .5) + beat(.52, .66, .88) - .5 * beat(.85, 1.02, 1.3) + .25 * beat(1.25, 1.4, 1.6);
    const proud = beat(.95, 1.3, 1.75);
    const windup = beat(1.6, 1.8, 2.0);
    const rebound = tap(.02, .16, .42) - .3 * tap(.36, .5, .72);
    const ringing = ring(tap, 0);
    const tip = floor(11 - 1.4 * shy + 1.1 * gx - 2 * knock + .7 * windup + .6 * proud - .8 * hold + 2.4 * rebound, 9.3, .6);
    set(arrow, { d: chevron(tip, 12 + 1.2 * gy - .3 * proud, 6 - 3.1 * hold + .5 * knock + .4 * windup - 1 * rebound, 6 + .8 * hold + .7 * proud - .4 * knock + .5 * swing(2) * proud, .7 * gy) });
    set(wall, { d: bar(7 + .4 * gx, -1.1 * rock - .4 * shy - .6 * hold - 1.3 * ringing, 6 - .5 * proud, 18) });
  };
};

// She runs for the last tram and skids short of the buffer every night.
// A wind-up, a dash, a skid, and the buffer leaning away to brace.
export const ChevronLast: Drawing = root => {
  const arrow = path(root, ""), buffer = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, tap, gx, gy, shy } = cue(state, 2.2);
    const windup = beat(1.75, 2.05, 2.35);
    const dash = beat(.05, .3, 1.15);
    const skid = beat(.22, .38, .62) * wave(state.t, .16);
    const brace = beat(.1, .32, .95);
    const trail = beat(.15, .4, .85);
    const breath = beat(1.05, 1.35, 1.8);
    // Two trudging steps back from the buffer.
    const steps = beat(1.2, 1.32, 1.46) + beat(1.46, 1.58, 1.72);
    // Panting after the skid while the buffer wobbles back upright.
    const pant = beat(.8, 1.05, 1.6) * wave(state.t, .22);
    const wobble = beat(.9, 1.1, 1.5) * wave(state.t, .3);
    const shove = tap(0, .12, .34) - .4 * tap(.26, .4, .62);
    const slide = tap(.06, .24, .6);
    const tip = ceil(13 - 1.3 * shy - 1.4 * windup + 1.1 * gx + 2.2 * dash - .5 * steps + 1.6 * hold - 2.6 * slide, 14.7, .6);
    const depth = -(6 + .8 * windup + 1.6 * trail - .6 * breath + 2 * hold - .8 * slide);
    set(arrow, { d: chevron(tip, 12 + 1.2 * gy + .4 * skid - .3 * breath + .3 * pant - .5 * steps, depth, 6 + .7 * pant + .7 * shy + .9 * windup - 1.1 * trail + .4 * breath - 1.8 * hold + .6 * slide, .7 * gy) });
    set(buffer, { d: bar(17 + .5 * gx, 1.4 * brace + .7 * wobble + .5 * shy + .7 * hold - 1.6 * shove + .4 * windup) });
  };
};

// A downward chevron by its tip, half width and depth.
const down = (x: number, y: number, half: number, depth: number) =>
  `M${f(x - half)} ${f(y - depth)}L${f(x)} ${f(y)}L${f(x + half)} ${f(y - depth)}`;

// Two parcels down the chute. The heavy one drops and lands, the light one
// dawdles at the lip, then falls onto it, and both bounce.
export const ChevronsDown: Drawing = root => {
  const upper = path(root, ""), lower = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.4);
    const drop = beat(0, .2, .5) - .4 * beat(.36, .5, .7);
    const squash = beat(.15, .24, .42) + .8 * beat(1.02, 1.12, 1.3);
    const dawdle = beat(.15, .45, .95);
    const peer = swing(3, .1) * dawdle;
    const fall = beat(.8, 1.05, 1.55);
    const rebound = beat(1.4, 1.62, 2.0) + .5 * beat(1.95, 2.12, 2.4);
    const thump = tap(0, .12, .36) - .3 * tap(.3, .44, .64);
    const follow = tap(.1, .24, .5);
    const lowY = 18 + 1.4 * shy + 1.1 * gy + 1.8 * drop + .9 * fall - .7 * rebound + .2 * hold + 1.5 * thump;
    const lowHalf = 5 + .3 * shy + .9 * squash + .5 * hold + .6 * thump;
    const lowDepth = 5 + .4 * shy - .9 * squash - .9 * hold - .4 * thump;
    // Flatter chevrons may stack closer and still keep their gap.
    const gap = 4.2 + .6 * (lowDepth / lowHalf);
    const highY = ceil(11 + .8 * gy - .6 * dawdle + 3.2 * fall - 1.1 * rebound + 2 * hold + 2.6 * follow, lowY - gap, .7);
    set(lower, { d: down(12 + 1.1 * gx, lowY, lowHalf, lowDepth) });
    set(upper, { d: down(12 + .8 * gx + .8 * peer, highY, 5 + .4 * hold - .3 * dawdle, 5 - .9 * hold + .5 * dawdle) });
  };
};

// Retired mail-skiff oars that still row at night. Each chevron pulls in
// turn, opening wide then feathering, and the pair glides left between pulls.
export const ChevronsLeft: Drawing = root => {
  const front = path(root, ""), back = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const pullFront = beat(0, .25, .75), pullBack = beat(1.1, 1.35, 1.85);
    const glide = beat(.2, .55, 1.15) + beat(1.3, 1.65, 2.25);
    const reach = swing(1, .4);
    const stroke = tap(0, .14, .4);
    const coast = tap(.12, .34, .8);
    const frontTip = 6 - 1.5 * shy + 1 * gx - .9 * pullFront - .4 * pullBack - 1.3 * stroke;
    const backTip = 13 - .6 * shy + .6 * gx - .9 * pullBack - .4 * pullFront + .5 * hold - 1.3 * stroke;
    set(front, { d: chevron(frontTip, 12 + 1 * gy, 5 - .7 * pullFront + .3 * reach + .2 * hold, 5 + 1.9 * pullFront - 1.1 * pullBack + .4 * shy - 2.2 * hold + 1.8 * stroke) });
    set(back, { d: chevron(backTip, 12 + .8 * gy, 5 - .7 * pullBack - .3 * reach, 5 + 1.9 * pullBack - 1.1 * pullFront - 2.2 * hold + 1.8 * stroke) });
    pose(root, { x: -.9 * glide - 1.1 * coast + .3 * reach, cx: 12, cy: 12 });
  };
};
