import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

const f = (v: number) => Math.round(1000 * v) / 1000;
const rad = (deg: number) => deg * Math.PI / 180;

// A slide limited by clearance on both sides. A window too narrow for both settles midway.
const within = (v: number, lo: number, hi: number) => lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v));
// A smooth floor that is exact above lo + k, so rest and ordinary poses stay untouched.
const floor = (v: number, lo: number, k: number) => v >= lo + k ? v : v <= lo - k ? lo : lo + (v - lo + k) ** 2 / (4 * k);

// The hover weight keeps the visible pose through the first frames of a click,
// then hands over to the reply. Beats wrap the seam so late parts finish their move.
function cue({ t, over, hold, click }: Pose, period: number) {
  const free = 1 - hold;
  const live = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
  const time = t % period;
  const beat = (a: number, b: number, c: number) => live * (pulse(time, a, b, c) + pulse(time + period, a, b, c));
  const swing = (n: number, phase = 0) => live * wave(t, period / n, phase);
  const tap = (a: number, b: number, c: number) => free * pulse(click, a, b, c);
  return { free, live, beat, swing, tap };
}

// The shared Lucide ribbon. Sides pinch in by w, each tail swings and drops on its own.
type Ribbon = { w?: number; top?: number; l?: number; r?: number; ly?: number; ry?: number; notch?: number; mid?: number };
function ribbon({ w = 0, top = 0, l = 0, r = 0, ly = 0, ry = 0, notch = 0, mid = 0 }: Ribbon) {
  return `M${f(17 - w)} ${f(3 + top)}a2 2 0 0 1 2 2L${f(19 - w + r)} ${f(20 + ry)}a1 1 0 0 1-1.496.868`
    + `L${f(12.992 + mid)} ${f(18.29 + notch)}a2 2 0 0 0-1.984 0L${f(6.496 + w + l)} ${f(20.868 + ly)}a1 1 0 0 1-1.496-.868`
    + `L${f(5 + w)} ${f(5 + top)}a2 2 0 0 1 2-2z`;
}

// The page corner lifts along its diagonal and lands flat again.
function fold(d: number) {
  return `M14 2L${f(14 + d)} ${f(7 - d)}a1 1 0 0 0 1 1L20 8`;
}

const PAGE = "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z";

// She sighs first, then slides the dash out to the side. The tails droop and swish after it.
export const BookmarkMinus: Drawing = root => {
  const body = path(root, "");
  const dash = path(root, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, swing, tap } = cue(state, 2.4);
    const sway = swing(2), bob = swing(2, .25);
    const sigh = beat(1.95, 2.3, 2.85);
    const out = beat(.15, .75, 1.6);
    const droop = beat(.35, .8, 1.35) + .5 * sigh;
    const swish = beat(.8, 1.2, 1.75) - .45 * beat(1.5, 1.85, 2.3);
    const home = beat(1.35, 1.7, 2.1);
    const tuck = tap(0, .16, .42) - .3 * tap(.36, .58, .9);
    const flick = tap(.1, .3, .62) - .45 * tap(.5, .72, 1);
    const gx = x * free, gy = y * free, shy = near * free;
    // Shy and trimmed, but always a dash. A dot would stop meaning remove.
    const half = Math.max(2, 3 - .8 * shy * (1 - .5 * state.over) - 1.1 * out - .4 * sigh - 1.15 * hold + .4 * tuck);
    const cx = 12 + .55 * gx + 1.6 * out - .8 * home - .7 * tuck;
    const cy = 10 + .5 * gy + .45 * bob + .55 * sigh + .45 * hold + .5 * tuck;
    set(dash, { d: `M${f(cx + half)} ${f(cy)}H${f(cx - half)}` });
    pose(dash, { cx, cy, turn: -8 * out + 6 * home });
    const tail = 1.5 * swish + 1.7 * flick + .7 * gx + .6 * sway;
    set(body, { d: ribbon({
      w: .35 * sigh + 1.5 * hold - .35 * tuck, top: .75 * sigh + .4 * hold + .45 * gy - .2 * shy,
      l: tail, r: 1.2 * swish + 1.3 * flick + .7 * gx + .3 * out + .6 * swing(2, -.1),
      ly: 1.4 * droop + .6 * gy - .5 * flick, ry: 1.2 * droop + .6 * gy - .7 * flick + .3 * out,
      notch: .5 * droop - .7 * hold + .25 * gy, mid: .8 * swish + .9 * flick + .5 * gx,
    }) });
    pose(root, { cx: 12, cy: 21, turn: 3.2 * sway, y: .4 * bob });
  };
};

// He pumps the upright bar like a chest swelling, then the crossbar, while the tails kick in turn.
export const BookmarkPlus: Drawing = root => {
  const body = path(root, "");
  const medal = part(root, "g");
  const up = path(medal, "");
  const across = path(medal, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, swing, tap } = cue(state, 2);
    const strut = swing(2), bounce = swing(2, .25);
    const pump = beat(1.82, 2.08, 2.5) + .82 * beat(.82, 1.08, 1.5);
    const widen = beat(1.95, 2.24, 2.7) + .82 * beat(.95, 1.24, 1.7);
    const kickL = beat(.12, .36, .74);
    const kickR = .9 * beat(1.12, 1.36, 1.74);
    const pop = tap(0, .16, .42) - .25 * tap(.36, .6, .9);
    const fl = tap(.06, .26, .55), fr = tap(.18, .4, .7) - .4 * tap(.55, .76, 1);
    const gx = x * free, gy = y * free;
    const top = 10 - 3 - .75 * pump + 1.3 * hold;
    const bottom = 10 + 3 + 1.2 * pump - .5 * hold;
    const half = 3 + .8 * widen + .5 * hold;
    set(up, { d: `M12 ${f(top)}V${f(bottom)}` });
    set(across, { d: `M${f(12 + half)} 10H${f(12 - half)}` });
    const turn = 10 * gx + 8 * strut, sx = 1 + .07 * near * free + .28 * pop, sy = 1 + .07 * near * free + .3 * pop;
    const bodyTurn = 2.6 * swing(2, .1), bodyY = -.4 * swing(2, .35);
    const ribbonTop = -.5 * pump - .3 * near * free + .3 * hold + .5 * gy - .5 * pop;
    // The medal recentres as it widens or tilts: the rotated crossbar ends, three units above
    // the pivot, keep a clear gap to both sides, which lean with the ribbon at that height.
    const c = Math.cos(rad(turn)), s = Math.sin(rad(turn)), lean = 11 * Math.sin(rad(bodyTurn));
    const slide = within(.45 * gx + .45 * strut, lean - 4 + sx * (half * c - 3 * s), lean + 4 - sx * (half * c + 3 * s));
    // The pumped upright stretches between the ribbon top and the notch without touching either.
    const notch = .35 * (kickL + kickR) - .4 * hold + .3 * fl;
    const lift = within(.9 * gy + .35 * hold + .45 * bounce, 3 + ribbonTop + bodyY + 3 - (13 + sy * c * (top - 13)),
      18 + notch + bodyY - 3 - (13 + sy * c * (bottom - 13)));
    pose(medal, { cx: 12, cy: 13, x: slide, y: lift, turn, sx, sy });
    set(body, { d: ribbon({
      top: ribbonTop,
      l: -1 * kickL - 1.2 * fl + .5 * gx, r: 1 * kickR + 1.2 * fr + .5 * gx,
      ly: -1.1 * kickL + .35 * kickR - .7 * fl + .5 * gy, ry: -1.1 * kickR + .35 * kickL - .7 * fr + .5 * gy,
      notch, mid: .5 * (kickR - kickL) + .4 * gx,
    }) });
    pose(body, { cx: 12, cy: 21, turn: bodyTurn, y: bodyY });
  };
};

// The arms swing open slowly and shut hard. Each shut stamps the notch to one side.
export const BookmarkX: Drawing = root => {
  const body = path(root, "");
  const right = path(root, "");
  const left = path(root, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, swing, tap } = cue(state, 1.9);
    const rock = swing(2, -.05), stomp = swing(2, .2);
    const open = beat(0, .48, .64) + .82 * beat(.95, 1.43, 1.59);
    const stampL = beat(.58, .7, 1) + .3 * beat(1.85, 1.98, 2.25);
    const stampR = .9 * beat(1.53, 1.65, 1.95);
    const jolt = beat(.6, .67, .85) + .8 * beat(1.55, 1.62, 1.8);
    const snap = tap(0, .15, .4);
    const recross = tap(.3, .5, .78) - .35 * tap(.66, .84, 1);
    const gx = x * free, gy = y * free;
    const k = 1 - .14 * near * free - .24 * hold + .2 * snap - .1 * recross;
    const spread = 24 * open + 30 * snap - 7 * recross - 4 * jolt;
    const cx = 12 + .55 * gx, cy = 10 + .6 * gy + .35 * jolt + .35 * hold - .6 * snap;
    const arm = (node: SVGPathElement, angle: number) => {
      const a = angle * Math.PI / 180, dx = 3.536 * k * Math.cos(a), dy = 3.536 * k * Math.sin(a);
      set(node, { d: `M${f(cx + dx)} ${f(cy + dy)}L${f(cx - dx)} ${f(cy - dy)}` });
    };
    arm(right, -45 + spread / 2 + 6 * gx);
    arm(left, -135 - spread / 2 + 6 * gx);
    pose(root, { cx: 12, cy: 21, turn: 3.2 * rock - 3 * stampL + 3 * stampR, y: .35 * stomp });
    set(body, { d: ribbon({
      w: .45 * hold - .3 * snap, top: .35 * gy + .3 * hold,
      l: -.6 * stampL + .4 * stampR + .5 * gx - .6 * snap, r: .4 * stampL - .6 * stampR + .5 * gx + .6 * snap,
      ly: .5 * stampL + .5 * gy, ry: .5 * stampR + .5 * gy,
      notch: 1.4 * stampL + 1.3 * stampR - .5 * hold + .3 * gy + .6 * recross,
      mid: -1 * stampL + 1 * stampR + .45 * gx,
    }) });
  };
};

// Three couriers report back in turn. Each bar's front end leaves before its tail.
export const ChartGantt: Drawing = root => {
  const axis = path(root, "");
  const bars = [path(root, ""), path(root, ""), path(root, "")];
  const rows = [{ y: 6, a: 10, b: 18, go: 2.2, squeeze: -3.5 }, { y: 11, a: 8, b: 15, go: 2.6, squeeze: -1.5 },
    { y: 16, a: 12, b: 18, go: 2.1, squeeze: -5.5 }];
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, swing, tap } = cue(state, 2.3);
    const flex = beat(1.7, 1.95, 2.45) + .5 * beat(.3, .5, .85) + .45 * beat(.9, 1.1, 1.45) - .35 * beat(2.2, 2.45, 2.8);
    const gx = x * free, gy = y * free;
    rows.forEach((row, i) => {
      const s = .6 * i;
      const lead = beat(s, s + .35, s + 1) - .28 * beat(s + .9, s + 1.1, s + 1.45);
      const trail = beat(s + .09, s + .48, s + 1.1) - .25 * beat(s + 1, s + 1.2, s + 1.55);
      const home = i === 2 ? tap(.14, .34, .64) - .3 * tap(.52, .74, 1) : tap(0, .17, .44) - .3 * tap(.38, .6, .9);
      // The front end reaches out on approach, the tail follows the pointer's side.
      const shift = (.9 - .15 * i) * gx + row.squeeze * hold + 1.5 * home + .8 * swing(2, -i / 3);
      const reach = (1.1 - .3 * i) * near * free;
      const dy = (.55 - .1 * i) * gy - .5 * lead;
      set(bars[i], { d: `M${f(row.a + shift + .25 * reach + row.go * .75 * trail)} ${f(row.y + dy)}H${f(row.b + shift + reach + row.go * lead)}` });
    });
    const k = 1.1 * flex - .6 * hold + .5 * tap(.2, .4, .75) + .4 * gy;
    const lean = .4 * flex;
    pose(axis, { cx: 5, cy: 19, turn: 2.5 * swing(2, .1), x: .45 * swing(2, .1), y: .45 * swing(2, .35) });
    set(axis, { d: `M${f(3 + .6 * gx)} ${f(3 + .5 * hold)}V${f(19 - k)}a${f(2 + k)} ${f(2 + k)} 0 0 0 ${f(2 + k)} ${f(2 + k)}H${f(21 - lean)}` });
  };
};

// Spokes ordered round the web, each with its corner on the spoke.
const HUB = 12;
const SPOKES = [[18, 21, 2 / 3], [22, 9, .7085], [12, 2, .7897], [2, 9, .8527], [6, 21, .8885]];

// She plucks each corner in turn. The spoke it sits on keeps humming after.
export const ChartRadar: Drawing = root => {
  const spokes = SPOKES.map(() => path(root, ""));
  const web = path(root, "");
  return state => {
    const { near, x, y, hold, click } = state;
    const { free, beat, swing, tap } = cue(state, 2.5);
    const gx = x * free, gy = y * free;
    const hx = HUB + .6 * gx + .6 * swing(2), hy = HUB + .6 * gy + .6 * swing(2, .25);
    const spring = tap(0, .18, .45) - .3 * tap(.4, .62, .92);
    const quiver = tap(.06, .2, .95) * wave(click, .13);
    const corners = SPOKES.map(([ex, ey, r], i) => {
      const s = .45 * i;
      const pluck = beat(s + .05, s + .28, s + .7);
      const hum = beat(s + .2, s + .32, s + 1) * wave(state.t, .25, -.1 * i);
      const dx = ex - hx, dy = ey - hy, len = Math.hypot(dx, dy);
      const lean = (dx * gx + dy * gy) / len;
      const reach = Math.min(1.04, r * (1 - .22 * hold + .2 * spring) + .12 * swing(2, -i / 5) + .19 * pluck + .14 * lean + .03 * near * free);
      const amp = 1.25 * hum + .9 * quiver;
      set(spokes[i], { d: `M${f(hx)} ${f(hy)}Q${f((hx + ex) / 2 - amp * dy / len)} ${f((hy + ey) / 2 + amp * dx / len)} ${ex} ${ey}` });
      return `${f(hx + reach * dx)} ${f(hy + reach * dy)}`;
    });
    set(web, { d: `M${corners.join("L")}z` });
  };
};

// The coin rocks on the counter as if rolling. Its face swings a beat behind the rim.
export const CircleEuro: Drawing = root => {
  const ring = part(root, "ellipse", { cx: 12, cy: 12, rx: 10, ry: 10 });
  const face = part(root, "g");
  path(face, "M15 9.4a4 4 0 1 0 0 5.2");
  const bar = path(face, "M7 12h5");
  return state => {
    const { near, x, y, hold, click } = state;
    const { free, swing, tap } = cue(state, 2.2);
    const roll = swing(1);
    const late = swing(1, -.22);
    const bob = swing(2, .25);
    const gx = x * free, gy = y * free;
    // The spin narrows the coin twice. Pressure only scales the width, never the turn.
    const spin = (1 - Math.cos(4 * Math.PI * ramp(click, 0, .66))) / 2 * free;
    const rise = tap(0, .2, .5) - .3 * tap(.45, .68, 1);
    const chime = tap(.3, .45, 1) * wave(click, .11);
    // The coin tips toward the side the pointer is on, foreshortening that axis. The tip eases
    // while it spins, so the edge-on coin keeps room for its face.
    const rx = 10 * (1 - .5 * spin) - (1.3 * Math.abs(gx) + .3 * near * free) * (1 - spin) + .4 * hold;
    const ry = 10 - (1.3 * Math.abs(gy) + .3 * near * free) - 1.6 * hold;
    const cx = 12 + .9 * roll, cy = 12 + .8 * swing(1, .25) + (10 - ry) - 1.6 * rise;
    set(ring, { cx, cy, rx, ry });
    // The face is printed on the coin: it rides the rim's centre and foreshortens with it.
    // Its own lean and gaze stay inside the rim, measured from the bar's tip (5 out) and the arc (4 out).
    const sx = rx / 10, sy = ry / 10, turn = 26 * late + 7 * roll;
    const c = Math.abs(Math.cos(rad(turn))), s = Math.abs(Math.sin(rad(turn)));
    const ox = 1.1 * gx + .4 * late, oy = 1.1 * gy - .3 * bob - .4 * hold;
    const ax = Math.max(.01, rx - 2.6 - (ox < 0 ? 5.3 : 4) * sx * c - 4 * sy * s);
    const ay = Math.max(.01, ry - 2.6 - 4 * sy * c - 4 * sx * s);
    const k = Math.max(1, Math.hypot(ox / ax, oy / ay));
    pose(face, { cx: 12, cy: 12, x: cx - 12 + ox / k, y: cy - 12 + oy / k, turn, sx, sy });
    pose(bar, { cx: 9.5, cy: 12, y: .55 * chime, turn: 9 * swing(2, -.18) - 6 * chime, sx: 1 + .12 * chime });
  };
};

// The two swallows lunge after each other's tails. The cloud puffs and tips as each one passes.
export const CloudSync: Drawing = root => {
  const cloud = path(root, "M20.996 15.251A4.5 4.5 0 0 0 17.495 8h-1.79a7 7 0 1 0-12.709 5.607");
  const low = part(root, "g");
  path(low, "m17 18-1.535 1.605a5 5 0 0 1-8-1.5");
  const lowHead = path(low, "");
  const high = part(root, "g");
  const highHead = path(high, "");
  path(high, "m7 14 1.535-1.605a5 5 0 0 1 8 1.5");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, swing, tap } = cue(state, 2.2);
    const circle = 10 * swing(2), drift = swing(2, .25);
    const chaseA = beat(.05, .4, .95), chaseB = beat(1.15, 1.5, 2.05);
    const puffA = beat(.25, .5, .9), puffB = beat(1.35, 1.6, 2);
    const whipA = tap(0, .2, .5) - .3 * tap(.42, .64, .95);
    const whipB = tap(.06, .27, .58) - .3 * tap(.5, .72, 1);
    const bobUp = tap(.1, .3, .6) - .4 * tap(.5, .72, 1);
    const gx = x * free, gy = y * free, twitch = near * free;
    const arm = 4 - .8 * twitch + .6 * hold;
    set(highHead, { d: `M${f(7 + .3 * twitch)} ${f(14 - arm)}V14H${f(7 + arm)}` });
    set(lowHead, { d: `M${f(17 - .3 * twitch)} ${f(18 + arm)}V18H${f(17 - arm)}` });
    const spin = (chase: number, flee: number, whip: number) =>
      -30 * chase - 9 * flee - 6 * twitch + 22 * hold - 62 * whip - 14 * gx + circle;
    pose(high, { cx: 12, cy: 16, x: .45 * gx, y: .45 * gy, turn: spin(chaseA, chaseB, whipA),
      sx: 1 - .1 * chaseA - .1 * hold - .16 * whipA });
    pose(low, { cx: 12, cy: 16, x: .45 * gx, y: .45 * gy, turn: spin(chaseB, chaseA, whipB),
      sx: 1 - .1 * chaseB - .1 * hold - .16 * whipB });
    pose(cloud, { cx: 12, cy: 14, x: -.3 * gx + .4 * swing(2, -.05), y: -.6 * (puffA + puffB) - .3 * gy + .5 * hold - 1.1 * bobUp + .45 * drift,
      turn: -3 * puffA + 3 * puffB, sx: 1 + .045 * (puffA + puffB), sy: 1 + .05 * (puffA + puffB) - .06 * hold });
  };
};

// He tests the drop with a toe, pulls back, then falls and bounces off the floor.
export const FileDown: Drawing = root => {
  const page = part(root, "g");
  path(page, PAGE);
  const corner = path(page, "");
  const arrow = part(root, "g");
  const shaft = path(arrow, "");
  const head = path(arrow, "");
  return state => {
    const { near, x, y, over, hold } = state;
    const { free, beat, swing, tap } = cue(state, 2.2);
    const toe = beat(2.02, 2.22, 2.5);
    const pull = beat(.2, .38, .6);
    const drop = beat(.45, .8, 1.2);
    const squash = beat(.72, .84, 1.02);
    const rebound = beat(.86, 1.14, 1.6);
    const flap = beat(.8, 1, 1.35) - .5 * beat(1.25, 1.45, 1.75);
    const sink = beat(.86, 1.16, 1.65) - .35 * beat(1.55, 1.8, 2.1);
    const hang = beat(1.4, 1.75, 2.15);
    const plunge = tap(0, .12, .34);
    const hop = tap(.1, .3, .58) - .3 * tap(.5, .72, 1);
    const gx = x * free, gy = y * free;
    // The toe stretches the tip down. Gaze carries the whole arrow, so the toe still reads from above.
    const dip = 1 * near * free * (1 - .6 * over) + .4 * Math.max(0, gy);
    const tip = Math.min(19.9, 18 + dip + .9 * toe - .45 * pull + 1.75 * drop - 1.35 * rebound + 1.5 * hold + 1.6 * plunge);
    const top = Math.min(tip - 1.6, 12 + .3 * dip + .9 * toe - .45 * pull + 1.75 * drop + 1.6 * squash - 1.7 * rebound
      + 3 * hold + 1.2 * plunge - .5 * hang);
    const wing = 3 + .9 * squash + .7 * hold - .5 * plunge + .35 * hang, rise = 3 - .9 * squash - .7 * hold + .5 * plunge;
    set(shaft, { d: `M12 ${f(tip)}V${f(top)}` });
    set(head, { d: `M${f(12 - wing)} ${f(tip - rise)}L12 ${f(tip)}L${f(12 + wing)} ${f(tip - rise)}` });
    pose(arrow, { cx: 12, cy: 12, x: .5 * gx + .5 * swing(2, .25), y: 1.4 * Math.min(0, gy) - 1 * hop, turn: -7 * gx + 5 * hang + 7 * swing(2) });
    set(corner, { d: fold(1.1 * flap + .4 * near * free + Math.max(0, -gy) + .9 * hop) });
    pose(page, { cx: 12, cy: 22, x: .35 * swing(2, .1), y: .45 * gy - 1.3 * hop + .3 * hold + .3 * swing(2, .35), sy: 1 - .05 * sink - .03 * hold, sx: 1 + .03 * sink, turn: 1.5 * gx + 1.6 * swing(2, .1) });
  };
};

// She nods along on the beat and the cups take turns pressing in to catch a word.
export const FileHeadphone: Drawing = root => {
  const page = part(root, "g");
  const edge = path(page, "");
  const corner = path(page, "");
  const phones = path(root, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, swing, tap } = cue(state, 2);
    const nod = beat(1.82, 2, 2.4) + .85 * beat(.82, 1, 1.4);
    const cupL = beat(.06, .26, .62), cupR = beat(1.06, 1.26, 1.62);
    const knock = beat(.42, .56, .76) + .8 * beat(1.42, 1.56, 1.76);
    const spring = tap(0, .17, .44) - .35 * tap(.38, .6, .9);
    const bob = tap(.12, .32, .62) - .4 * tap(.52, .74, 1);
    const gx = x * free, gy = y * free, listen = near * free;
    const c = .7 * hold - 1 * spring;
    const lx = 2 + c - .45 * cupL, rx = 14 - c + .45 * cupR;
    const yl = 19 - .75 * cupL - .35 * hold, yr = 19 - .75 * cupR - .35 * hold;
    const ry = 6 + .6 * listen - .9 * gy - .6 * nod - .8 * hold + 1 * bob;
    set(phones, { d: `M${f(lx)} ${f(yl)}a2 2 0 0 1 4 0v${f(1 + .3 * cupL)}a2 2 0 0 1-4 0V16`
      + `A${f((rx - lx) / 2)} ${f(ry)} 0 0 1 ${f(rx)} 16V${f(yr + 1 + .3 * cupR)}a2 2 0 0 1-4 0V${f(yr)}a2 2 0 0 1 4 0` });
    const px = .45 * gx + .45 * swing(2, .25) - .55 * Math.max(0, spring) - .28 * cupR;
    const py = .5 * gy + .55 * nod, turn = 9 * gx + 4 * nod - 3 * knock + 6 * swing(2);
    pose(phones, { cx: 8, cy: 21, x: px, y: py, turn });
    set(corner, { d: fold(1.15 * knock + .3 * listen + .7 * bob) });
    const lean = -1.5 * nod + 1.2 * gx + 1.5 * swing(2, .1), sway = .35 * swing(2, .35), sx = 1 - .025 * hold;
    // The left stub shortens as the band rises toward it. Map its tip into the band's frame,
    // find the band above that point and keep a full stroke of air along the band's slope.
    const wx = 12 + sx * (4 - 12) * Math.cos(rad(lean)) - (6.835 - 22) * Math.sin(rad(lean));
    const wy = 22 + sway + sx * (4 - 12) * Math.sin(rad(lean)) + (6.835 - 22) * Math.cos(rad(lean));
    const dx = wx - px - 8, dy = wy - py - 21, pc = Math.cos(rad(turn)), ps = Math.sin(rad(turn));
    const bx = 8 + dx * pc + dy * ps, by = 21 - dx * ps + dy * pc;
    const hw = (rx - lx) / 2, u = Math.min(.95, Math.abs(bx - (lx + rx) / 2) / hw), root = Math.sqrt(1 - u * u);
    const slope = ry * u / (hw * root);
    const stub = Math.max(4, 6.835 - Math.max(0, 3 * Math.hypot(1, slope) - (16 - ry * root - by)));
    set(edge, { d: `M4 ${f(stub)}V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-.343` });
    pose(page, { cx: 12, cy: 22, turn: lean, y: sway, sx });
  };
};

// He conducts with his one note. The flag trails the stroke and the page leans away from it.
export const FileMusic: Drawing = root => {
  const page = part(root, "g");
  path(page, "M11.65 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v10.35");
  path(page, "M14 2v5a1 1 0 0 0 1 1h5");
  const note = part(root, "g");
  const stem = path(note, "");
  part(note, "circle", { cx: 6, cy: 20, r: 2 });
  return state => {
    const { near, x, y, hold, click } = state;
    const { free, swing, tap } = cue(state, 2);
    const baton = swing(1), trail = swing(1, -.13), flutter = swing(4, -.05), lift = swing(2, .2);
    const leap = tap(0, .2, .5) - .3 * tap(.44, .66, .96);
    const whip = tap(.05, .2, .5) * wave(click, .34, .25) - .3 * tap(.45, .7, 1);
    const gx = x * free, gy = y * free;
    const top = 13 + gy + 2.1 * hold - .5 * leap;
    const angle = (26.2 + 24 * trail - 9 * flutter - 14 * hold + 42 * whip) * Math.PI / 180;
    set(stem, { d: `M8 20V${f(top)}l${f(3.34 * Math.cos(angle))} ${f(3.34 * Math.sin(angle))}` });
    const lean = -3 * swing(2, .2) - 1.2 * gx + 1.5 * leap, px = -.4 * swing(1, .2), nx = .5 * gx + .4 * leap;
    const ny = .45 * gy + .5 * hold - 1.7 * leap + .5 * lift + .5 * swing(1, .25);
    // Baton and gaze tilt the stem left together. The tilt eases into a floor that keeps the stem's tip
    // a full stroke clear of the page's left edge at that height; the flag keeps its own lag.
    const raw = 13 * baton + 9 * gx + 5 * near * free - 5 * hold + 6 * leap, h = 20 - top;
    const edge = 12 - 8 * Math.cos(rad(lean)) + (22 - (20 - h + ny)) * Math.sin(rad(lean)) + px;
    const least = Math.asin(Math.max(-1, Math.min(1, (edge + 3 - 6 - nx - 2 * Math.cos(rad(raw))) / h))) * 180 / Math.PI;
    pose(note, { cx: 6, cy: 20, x: nx, y: ny, turn: floor(raw, least, 5) });
    pose(page, { cx: 12, cy: 22, turn: lean, x: px, y: .45 * gy + .35 * swing(2, .45) - .75 * leap });
  };
};
