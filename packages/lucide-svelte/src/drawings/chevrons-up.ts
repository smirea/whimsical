import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

const f = (v: number) => Math.round(1000 * v) / 1000;
const rad = Math.PI / 180;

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

// Soft limits keep a moving end clear of the frame without a hard stop.
const floor = (v: number, lo: number, k = .8) => v >= lo + k ? v : lo + k * k / (2 * k - v + lo);
const ceil = (v: number, hi: number, k = .8) => -floor(-v, -hi, k);

// Mother swift on top beats slowly. The fledgling below flaps twice as fast to keep up.
export const ChevronsUp: Drawing = root => {
  const top = path(root, "");
  const low = path(root, "");
  const wings = (node: SVGPathElement, x: number, y: number, spread: number, left: number, right: number) =>
    set(node, { d: `M${f(x + spread)} ${f(y + right)}L${f(x)} ${f(y)}L${f(x - spread)} ${f(y + left)}` });
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const climb = beat(0, .75, 1.7), chase = beat(.3, 1.05, 2.05);
    const slow = swing(2), fast = swing(4, .15);
    const swoop = tap(0, .14, .42), follow = tap(.06, .22, .5), glide = tap(.34, .6, .95);
    const tuck = tap(0, .08, .26);
    const spread = 5 - 1.1 * hold + .5 * glide;
    // Wings lift on the side you approach from, and stay up through the glide.
    const lift = 1.5 * shy + 1.5 * slow + 1.8 * glide - 1.6 * hold - 1.3 * tuck;
    const ty = floor(6 + .8 * gy - .4 * shy - 1.3 * climb + .5 * chase + .9 * hold - 2.4 * swoop + .7 * glide, 3);
    wings(top, 12 + .9 * gx, ty, spread, 5 - lift + 1 * gx, 5 - lift - 1 * gx);
    const flap = 1.3 * fast + .9 * shy + 1.4 * glide - 1.4 * hold - 1.1 * tuck;
    const ly = 13 + .45 * gy - .2 * shy + .4 * climb - 1.4 * chase + .2 * hold - 2.6 * follow + .8 * glide;
    wings(low, 12 + .5 * gx + .15 * fast, Math.max(ly, ty + 4.2), spread + .3 * hold, 5 - flap + .6 * gx, 5 - flap - .6 * gx);
  };
};

// Point on a cubic and its unit tangent.
function cubic(p: number[], u: number) {
  const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
  const x = a * p[0] + b * p[2] + c * p[4] + d * p[6], y = a * p[1] + b * p[3] + c * p[5] + d * p[7];
  const tx = 3 * (v * v * (p[2] - p[0]) + 2 * v * u * (p[4] - p[2]) + u * u * (p[6] - p[4]));
  const ty = 3 * (v * v * (p[3] - p[1]) + 2 * v * u * (p[5] - p[3]) + u * u * (p[7] - p[5]));
  const l = Math.hypot(tx, ty) || 1;
  return [x, y, tx / l, ty / l];
}
// Split a cubic at u and keep the first piece.
function head(p: number[], u: number) {
  const lerp = (a: number, b: number) => a + (b - a) * u;
  const ax = lerp(p[0], p[2]), ay = lerp(p[1], p[3]), bx = lerp(p[2], p[4]), by = lerp(p[3], p[5]);
  const cx = lerp(p[4], p[6]), cy = lerp(p[5], p[7]);
  const dx = ax + (bx - ax) * u, dy = ay + (by - ay) * u, ex = bx + (cx - bx) * u, ey = by + (cy - by) * u;
  return [ax, ay, dx, dy, dx + (ex - dx) * u, dy + (ey - dy) * u];
}

// The confiscated ball rides back down its own trail to rehearse the best ricochet.
export const CircleBounce: Drawing = root => {
  const trail = path(root, "");
  const ball = part(root, "ellipse", { cx: 19, cy: 6, rx: 3, ry: 3 });
  const rise = [7, 21, 7, 18.84, 8.813, 13.464, 13, 9.707];
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2);
    // Down the trail, a squash at the floor, then back up.
    // Pressure parks the ride early, so a retap under a firm press cannot drop the ball down the trail.
    const calm = 1 - ramp(hold, 0, .5);
    const ride = calm * (beat(.05, .62, 1.05) + .45 * beat(1.15, 1.42, 1.75));
    const thump = calm * beat(.5, .64, .82);
    const spring = tap(0, .12, .36) - .3 * tap(.3, .44, .64), whip = tap(.06, .2, .4) - .6 * tap(.24, .38, .56) + .3 * tap(.42, .54, .72);
    const u = 1 - .58 * ride - .3 * hold;
    const [ex, ey, tx, ty] = cubic(rise, u);
    const c = head(rise, u);
    // The ball keeps its rest offset from the trail end, rotated with the trail.
    const reach = 7.04 - 1 * ride - .6 * hold;
    const turn = Math.atan2(ty, tx) - Math.atan2(-3.757, 4.187);
    const ox = 6 * Math.cos(turn) + 3.707 * Math.sin(turn), oy = 6 * Math.sin(turn) - 3.707 * Math.cos(turn);
    const bx = ex + ox * reach / 7.04 + 1.1 * gx + .5 * spring, by = ey + oy * reach / 7.04 + .55 * gy - 1.15 * shy - 1.4 * spring;
    const squash = .7 * thump + .55 * hold - .25 * spring;
    const ry = 3 * (1 - .22 * squash), rx = 3 * (1 + .18 * squash);
    set(ball, { cx: f(bx), cy: f(floor(by + 3 - ry, 4)), rx: f(rx), ry: f(ry) });
    // The left arc flexes like the floor under the ball.
    const flex = .9 * thump + .5 * swing(2, .3) + .8 * hold + 1.4 * whip - .4 * shy;
    set(trail, { d: `M${f(2 - .2 * flex + .3 * gx)} ${f(13 + .7 * gy + .5 * flex)}C${f(4.5 + .3 * flex)} ${f(13.5 - .6 * flex)} 7 ${f(17 - .4 * flex)} 7 21`
      + `C${f(c[0])} ${f(c[1])} ${f(c[2])} ${f(c[3])} ${f(c[4])} ${f(c[5])}` });
  };
};

// The projectionist rocks on his heels behind the lens, itching to start.
export const CirclePlay: Drawing = root => {
  const play = path(root, "M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z");
  const ring = path(root, "M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0");
  return state => {
    const { hold, click } = state;
    const { swing, tap, gx, gy, shy } = cue(state, 1.6);
    const rock = swing(1) + .35 * swing(2, .1), toe = Math.max(0, rock) ** 1.4;
    const shoot = tap(0, .12, .38) - .3 * tap(.3, .46, .7);
    // A whole half turn of the ellipse looks like a spin and lands exactly at rest.
    const spin = 180 * ramp(click, .04, .6), wobble = tap(.04, .2, .6);
    // A gentler rock keeps the triangle clear of the rim and still pointing right on a diagonal approach.
    pose(play, { cx: 9, cy: 15, x: .5 * gx + 1.1 * shy + 1.1 * rock - 1.4 * hold + 1.8 * shoot, y: 1 * gy,
      turn: 7 * rock - 6 * gx + 3.5 * gy - 4 * hold, sx: 1 + .08 * toe - .22 * hold + .12 * shoot, sy: 1 - .04 * toe + .1 * hold });
    const bulge = .55 * toe + .25 * shy;
    // The held squeeze and the hover bulge stay upright. Only the release bulge spins, so a
    // retap or a firm press never turns the squeezed oval.
    const cx = 12 + bulge + .7 * shoot + .45 * gx, cy = 12 + .4 * gy;
    const fixed = .2 * bulge - .225 * hold, spun = .28 * shoot + .45 * wobble, mean = -.2 * bulge - .025 * hold - .28 * shoot - .1 * wobble;
    set(ring, { d: Math.abs(fixed) + Math.abs(spun) + Math.abs(mean) < 1e-4 ? `M${f(cx - 10)} ${f(cy)}a10 10 0 1 0 20 0a10 10 0 1 0-20 0`
      : loop(cx, cy, a => 10 + mean + fixed * Math.cos(2 * a) + spun * Math.cos(2 * (a - spin * rad))) });
  };
};

// A smooth closed curve through a polar radius, as Catmull-Rom cubics.
function loop(cx: number, cy: number, radius: (a: number) => number, n = 24) {
  const pt = (k: number) => { const a = 2 * Math.PI * k / n, r = radius(a); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  let d = "";
  for (let k = 0; k < n; k++) {
    const [p0, p1, p2, p3] = [pt(k - 1), pt(k), pt(k + 1), pt(k + 2)];
    if (!k) d = `M${f(p1[0])} ${f(p1[1])}`;
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + "Z";
}

// The five tips of the rounded Lucide star. Each tip is a small arc whose two ends
// travel together, so a tip can poke out while its inner corners stay put.
const starTips = [[11.051, 7.616, 12.96, 7.64], [16.068, 9.883, 16.656, 11.689], [15.461, 15.336, 13.92, 16.47],
  [10.078, 16.47, 8.539, 15.337], [7.359, 11.705, 7.931, 9.883]];
const starInner = [[13.697, 9.092, 14.434, 9.627], [15.484, 12.857, 15.202, 13.723], [12.455, 15.72, 11.543, 15.72],
  [8.797, 13.724, 8.515, 12.857], [9.564, 9.627, 10.301, 9.092]];
const SX = 12.002, SY = 12.203;

// Employee of the month polishes each point in turn, in case someone finally checks.
export const CircleStar: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const star = path(root, "");
  return state => {
    const { hold, click } = state;
    const { live, time, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const flare = tap(0, .14, .4) - .25 * tap(.34, .5, .74);
    // Flare all five points for the turn. A fresh press catches the star
    // without handing its longest point to a different spoke.
    const even = ramp(click, 0, .1) - ramp(click, .62, .92);
    const spin = 72 * tap(.02, .26, .77) - 6 * tap(.7, .81, .96);
    let flinchX = 0, flinchY = 0, flinch = 0;
    const out = starTips.map((tip, i) => {
      const mx = (tip[0] + tip[2]) / 2 - SX, my = (tip[1] + tip[3]) / 2 - SY, l = Math.hypot(mx, my);
      const nx = mx / l, ny = my / l;
      // Clockwise from the top, one poke every 0.36 s, each overlapping the next.
      const s = .1 + .36 * i;
      const poke = live * (pulse(time, s, s + .16, s + .52) + pulse(time + 2.2, s, s + .16, s + .52));
      const toward = Math.max(0, nx * gx + ny * gy);
      const push = (1 - even) * (1.48 * poke + (i === 0 ? .7 : .2) * shy + .35 * toward) + flare - .35 * hold;
      flinchX += nx * poke; flinchY += ny * poke; flinch += poke;
      return [nx * push, ny * push];
    });
    // Pressure pulls the valleys in along with the tips, so the shrunken star keeps its notches.
    const k = 1 - .1 * hold, kin = 1 - .29 * hold;
    const p = (x: number, y: number, dx = 0, dy = 0, s = k) => `${f(SX + (x - SX) * s + dx)} ${f(SY + (y - SY) * s + dy)}`;
    let d = "";
    starTips.forEach((tip, i) => {
      const [dx, dy] = out[i], inner = starInner[i];
      d += `${i ? "L" : "M"}${p(tip[0], tip[1], dx, dy)}A1 1 0 0 1 ${p(tip[2], tip[3], dx, dy)}`;
      d += `L${p(inner[0], inner[1], 0, 0, kin)}A1 1 0 0 0 ${p(inner[2], inner[3], 0, 0, kin)}`;
    });
    set(star, { d: d + "Z" });
    pose(star, { cx: SX, cy: SY, x: .45 * gx, y: .5 * gy + .5 * hold, turn: spin + 7 * swing(1, .3) - 10 * hold });
    set(ring, { cx: f(12 + .48 * flinchX + .25 * gx), cy: f(12 + .48 * flinchY + .2 * gy), r: f(10 + .32 * flinch + .15 * hold + .3 * flare) });
  };
};

// Clipboard outline shared by the three office boards.
const boardD = "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2";
function clip(root: SVGGElement) {
  return part(root, "rect", { width: 8, height: 4, x: 8, y: 2, rx: 1, ry: 1 });
}

// The foreman's stopwatch runs fast on purpose and the clip flinches at every tick.
export const ClipboardClock: Drawing = root => {
  const board = part(root, "g");
  path(board, "M16 4h2a2 2 0 0 1 2 2v2.512");
  path(board, "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.516");
  const top = clip(root);
  const watch = part(root, "g");
  part(watch, "circle", { cx: 17, cy: 17, r: 5 });
  const hand = path(watch, "");
  return state => {
    const { hold, click } = state;
    const { live, time, beat, tap, gx, gy, shy } = cue(state, 2);
    // Four quick ticks race the minute hand ahead, then it whips back to twelve.
    // A live-weighted full turn could not close the loop, so the full turn waits for the release.
    let sweep = 0, tick = 0;
    for (let i = 0; i < 4; i++) {
      sweep += ramp(time, .08 + .34 * i, .22 + .34 * i);
      tick += pulse(time, .16 + .34 * i, .22 + .34 * i, .42 + .34 * i);
    }
    sweep -= 4.25 * ramp(time, 1.48, 1.78) - .25 * ramp(time, 1.72, 1.98);
    tick = live * (tick + 1.3 * pulse(time, 1.6, 1.74, 1.96));
    const spin = 360 * ramp(click, 0, .45);
    const minute = 38 * sweep * live * (1 - hold) + (26 * gx - 24 * gy) * (1 - .6 * hold) + 12 * shy + spin;
    const hour = 4 * gx + 6 * beat(.6, 1, 1.6) - 30 * hold;
    // Pressure retracts the spinning hand into the hub while a pinned hand grows at twelve,
    // so a retap mid-spin under a firm press cannot flip the visible hand.
    const pin = ramp(hold, 0, .5), len = 1.7 + .3 * hold;
    const m = (minute - 90) * rad, p = (minute - spin - 90) * rad, h = (32 + hour) * rad;
    const ms = len * (1 - pin), mp = len * pin;
    set(hand, { d: `M${f(17 + ms * Math.cos(m))} ${f(17.2 + ms * Math.sin(m))}L17 17.2L${f(17 + 1.18 * Math.cos(h))} ${f(17.2 + 1.18 * Math.sin(h))}`
      + (mp > .01 ? `M${f(17 + mp * Math.cos(p))} ${f(17.2 + mp * Math.sin(p))}L17 17.2` : "") });
    const snap = tap(.02, .1, .26) - .5 * tap(.2, .32, .5);
    pose(watch, { cx: 17, cy: 17, x: .45 * gx - .25 * tick, y: .4 * gy - .2 * tick, sx: 1 + .05 * tick - .06 * hold });
    pose(board, { cx: 4, cy: 22, x: -.3 * tick + .2 * gx, y: .25 * gy, turn: -1.2 * tick - .5 * hold });
    pose(top, { cx: 12, cy: 6, y: -.7 * tick + .2 * gy - .3 * shy + .7 * hold + .9 * snap, sx: 1 - .1 * tick - .05 * hold, turn: 3 * gx * (1 - hold) });
  };
};

// The heading board clears its throat, then stamps a capital into the middle.
export const ClipboardType: Drawing = root => {
  const board = path(root, boardD);
  const top = clip(root);
  const bar = path(root, "");
  const foot = path(root, "");
  const stem = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const lift = beat(.05, .4, .66), stamp = beat(.6, .72, 1.02), skid = beat(.7, .86, 1.3) - .5 * beat(1.2, 1.36, 1.7);
    const droop = beat(.66, .9, 1.5) - .3 * beat(1.4, 1.6, 1.95);
    const rebound = tap(0, .14, .4) - .3 * tap(.34, .5, .72), clap = tap(.08, .16, .3) - .5 * tap(.24, .34, .52);
    // Clearing its throat, the capital shuffles aside and back before the next stamp.
    const shuffle = beat(1.4, 1.62, 1.86) - beat(1.78, 2, 2.26), hem = beat(1.5, 1.72, 2.05);
    // The clip recoils late from the stamp and nudges the capital into its shuffle.
    const recoil = beat(.95, 1.12, 1.42) - .4 * beat(1.32, 1.48, 1.7), south = Math.max(0, gy);
    const x = 12 + 1.4 * gx + .4 * swing(1, .2) - .4 * rebound * gx + 1.5 * shuffle + .7 * skid - .5 * recoil;
    const y = 1 * gy + .5 * south - 2.1 * lift - .8 * hem + .9 * stamp + 1.1 * hold - 1.3 * rebound;
    const top0 = 11 + y, foot0 = ceil(17 + .45 * y - .35 * stamp + .4 * hold - .3 * rebound, 19.5);
    // The bar is a shallow sag whose serif ends droop and level.
    const sag = 1.6 * droop + .8 * south + .4 * stamp + .5 * hold - .5 * rebound, half = 3 + .3 * stamp + .2 * hold - .3 * shy;
    set(bar, { d: `M${f(x - half)} ${f(top0 + 1 + .6 * sag)}V${f(top0 + .5 * sag)}Q${x} ${f(top0 - .2 * sag)} ${f(x + half)} ${f(top0 + .5 * sag)}V${f(top0 + 1 + .6 * sag)}` });
    set(stem, { d: `M${f(x)} ${f(top0 - .1 * sag)}V${f(foot0)}` });
    const fx = x + .2 * gx + 1.2 * skid - .4 * swing(2, .4) * (1 - hold);
    const fw = 1 + .25 * stamp + .35 * hold + .3 * south + .25 * skid;
    set(foot, { d: `M${f(fx - fw)} ${f(foot0)}H${f(fx + fw)}` });
    pose(top, { cx: 12, cy: 6, y: .45 * stamp - .7 * recoil - .35 * hem + .2 * gy + .5 * hold - .9 * clap - .3 * shy, sx: 1 - .1 * stamp - .06 * hold + .08 * clap, turn: 5 * recoil - 4 * stamp * Math.sign(gx || 1) * Math.min(1, .3 + Math.abs(gx)) });
    pose(board, { cx: 12, cy: 22, sy: 1 - .02 * stamp - .015 * hold + .03 * gy, turn: .6 * gx - .8 * recoil });
  };
};

// The rejections board crosses things out with real feeling and a small shudder.
export const ClipboardX: Drawing = root => {
  const board = path(root, boardD);
  const top = clip(root);
  const cross = part(root, "g");
  const one = path(cross, ""), two = path(cross, "");
  return state => {
    const { hold, t } = state;
    const { live, beat, swing, tap, gx, gy, shy } = cue(state, 2);
    // Each slash draws back to a short tilted stub through the middle, then cuts
    // full length again with an overshoot. Both strokes always cross, so it stays an X.
    const draw = (a: number) => 1 - .5 * beat(a, a + .18, a + .3) + .18 * beat(a + .3, a + .38, a + .54);
    const a1 = draw(.1) + draw(1.2) - 1, a2 = draw(.48) + draw(1.46) - 1;
    const fling = tap(0, .12, .36) - .35 * tap(.3, .46, .7);
    const shudder = live * (beat(.36, .4, .6) + beat(.74, .78, .98) + .8 * beat(1.46, 1.5, 1.7) + beat(1.72, 1.76, 2.02)) * wave(t, .09) + .6 * tap(0, .04, .3) * wave(t, .08);
    const k = 1 + .14 * shy - .38 * hold + .42 * fling;
    // The clip recoils from the first pair of cuts and carries the board into the second windup.
    const recoil = beat(.86, 1, 1.24) - .45 * beat(1.14, 1.28, 1.5);
    const line = (node: SVGPathElement, angle: number, u: number) => {
      const a = (angle + 22 * (1 - u)) * rad, h = 3.536 * u * k, dx = h * Math.cos(a), dy = h * Math.sin(a);
      set(node, { d: `M${f(12 + dx)} ${f(14 + dy)}L${f(12 - dx)} ${f(14 - dy)}` });
    };
    line(one, -45, a1);
    line(two, -135, a2);
    pose(cross, { cx: 12, cy: 14, x: .7 * gx + .35 * shudder, y: .6 * gy, turn: (9 * gx - 6 * gy) * (1 - .5 * hold) + 4 * swing(1, .2) - 6 * fling + 4 * recoil });
    pose(board, { cx: 12, cy: 22, x: .4 * shudder, turn: 1.2 * shudder + 1.8 * gx - 1.2 * recoil, sy: 1 - .015 * hold - .038 * gy });
    pose(top, { cx: 12, cy: 4, x: .55 * gx + .2 * shudder, y: .7 * gy + .5 * hold - .8 * recoil, turn: 9 * shudder - 8 * recoil + 3 * gx - 5 * tap(.1, .2, .34) + 3 * tap(.24, .34, .5) });
  };
};

// Arc of a radius-10 dial between two angles in degrees, drawn clockwise.
const dial = (a: number, b: number, r = 10, large = 0) =>
  `M${f(12 + r * Math.cos(a * rad))} ${f(12 + r * Math.sin(a * rad))}A${r} ${r} 0 ${large} 1 ${f(12 + r * Math.cos(b * rad))} ${f(12 + r * Math.sin(b * rad))}`;
const hands = (node: SVGPathElement, minute: number, hour: number, ml = 6, hl = 4.472) =>
  set(node, { d: `M${f(12 + ml * Math.cos(minute * rad))} ${f(12 + ml * Math.sin(minute * rad))}L12 12L${f(12 + hl * Math.cos(hour * rad))} ${f(12 + hl * Math.sin(hour * rad))}` });

// The station clock keeps its inspection tick like a medal and glances down at it.
export const ClockCheck: Drawing = root => {
  const ring = path(root, "");
  const hand = path(root, "");
  const tick = path(root, "m16 19 2 2 4-4");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.4);
    // The minute hand swings round to the tick, lingers, then climbs back.
    const glance = beat(.05, .5, 1.12) + .55 * beat(1.4, 1.75, 2.3);
    const puff = beat(.35, .6, 1.05) + .6 * beat(1.62, 1.85, 2.35);
    const salute = tap(.04, .16, .36) - .3 * tap(.32, .46, .66), flick = tap(0, .1, .3) - .4 * tap(.22, .36, .58);
    const minute = -90 + 30 * gx + 16 * gy + 46 * shy + 92 * glance * (1 - hold) + 120 * salute - 8 * hold;
    const hour = 26.57 + 9 * shy - 12 * gx + 8 * gy + 10 * glance + 9 * swing(2, .1) - 6 * hold + 12 * salute;
    // The saluting hand shortens as it points at the tick, so it never touches the check.
    hands(hand, minute, hour, 6 - .9 * hold - 1.5 * glance - 2.4 * Math.max(0, salute), 4.472 - .5 * hold);
    // The gap in the ring opens wider while the tick is admired.
    const gap = 3 * shy + 9 * puff + 6 * salute - 2 * hold;
    set(ring, { d: dial(82.73 + gap, 365.74 - gap, 10, 1) });
    pose(tick, { cx: 19, cy: 19, x: .25 * gx, y: .25 * gy, sx: 1 + .16 * puff + .08 * shy - .18 * hold + .2 * flick, turn: -14 * flick + 7 * swing(1, .4) });
  };
};

// Morning dashes on the forgotten side, as [centre angle, half sweep] around the dial.
const crumbs = [[87.15, 22.45], [144.35, 12.05], [189.45, 8.75], [226.15, 3.55]];

// Half this clock is forgotten. The morning drifts off in crumbs and comes back.
export const ClockFading: Drawing = root => {
  const solid = path(root, "M12 2a10 10 0 0 1 7.38 16.75");
  const hand = path(root, "");
  const dash = crumbs.map(() => path(root, ""));
  return state => {
    const { hold, t } = state;
    const { live, time, swing, tap, gx, gy, shy } = cue(state, 2.4);
    // The upper crumbs keep drifting through the quiet end of the loop.
    const late = live * (pulse(time, 1.75, 2.15, 2.65) + pulse(time + 2.4, 1.75, 2.15, 2.65));
    crumbs.forEach(([mid, half], i) => {
      const nx = Math.cos(mid * rad), ny = Math.sin(mid * rad);
      // Fade in sequence from the bottom toward the top of the solid arc.
      const s = .15 + .38 * i;
      const fade = live * (pulse(time, s, s + .3, s + .85) + pulse(time + 2.4, s, s + .3, s + .85));
      const back = tap(.04 + .06 * i, .14 + .06 * i, .3 + .06 * i), up = late * Math.max(0, i - 1) / 2;
      const toward = Math.max(0, nx * gx + ny * gy);
      // Releasing pressure regrows the dashes one at a time from the top, never all together.
      const gone = Math.min(1, .82 * fade + .92 * ramp(hold, .05 + .16 * i, .4 + .16 * i));
      // Crumbs slide round toward the solid arc as they shrink, and sink inward a touch.
      const drift = .6 * toward + .25 * shy - .9 * fade - .5 * hold - .4 * back - .7 * up;
      const slide = 11 * fade + 8 * toward - 6 * back + 9 * up;
      const span = Math.max(half * (1 - gone), .3);
      set(dash[i], { d: dial(mid + slide - span, mid + slide + span, 10 + drift + .3 * Math.sin(t * 9 + i) * fade) });
      pose(dash[i], { x: .35 * gx, y: .35 * gy });
    });
    // Hands droop like a clerk nodding off, and jerk awake on the reply.
    const nod = swing(1, .25), wake = tap(0, .12, .34) - .35 * tap(.3, .46, .68);
    hands(hand, -90 + 20 * gx - 10 * gy + 12 * shy + 30 * Math.max(0, nod) + 8 * live - 6 * hold - 14 * wake, 26.57 + 16 * gy - 8 * gx + 26 * nod + 22 * live + 24 * hold - 18 * wake);
    pose(solid, { x: .3 * gx, y: .3 * gy, cx: 12, cy: 12, turn: 4 * swing(1, .5) });
  };
};

// The rain cloud that kept its word wears the tick beneath it like a pendant.
export const CloudCheck: Drawing = root => {
  const tick = path(root, "m17 15-5.5 5.5L9 18");
  const cloud = path(root, "M5.516 16.07A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 3.501 7.327");
  return state => {
    const { hold } = state;
    const { live, swing, beat, tap, gx, gy, shy } = cue(state, 2.2);
    const puff = .5 * live + .5 * swing(1, -.25), float = swing(1, -.1) + .3 * swing(2, .2);
    const proud = beat(1.2, 1.4, 1.8);
    const kick = tap(0, .12, .36) - .35 * tap(.3, .46, .7), bob = tap(.1, .26, .5) - .4 * tap(.42, .58, .82);
    const swell = .06 * shy + .07 * puff + .04 * proud - .08 * hold + .05 * bob;
    pose(cloud, { cx: 13, cy: 16, x: .5 * gx, y: .5 * gy - .9 * float * (1 - hold) + .9 * hold - .8 * bob, sx: 1 + .6 * swell, sy: 1 + swell - .08 * hold });
    // The pendant hangs from the cloud's belly and swings a beat behind.
    const sway = swing(1, -.32);
    // At the leftward peak of the swing the pendant shifts right to keep its short arm off the cloud edge.
    const lean = Math.max(0, 11 * sway - 5 * gx * (1 - hold) + 4 * proud) / 11;
    pose(tick, { cx: 13.5, cy: 12.5, x: .7 * gx + .9 * lean ** 1.5, y: .35 * gy + .45 * live - .45 * float * (1 - hold) + .5 * hold - 1.6 * kick, turn: 11 * sway - 5 * gx * (1 - hold) - 10 * kick + 4 * proud, sx: 1 + .12 * proud - .06 * hold });
  };
};
