import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

// Hover beats wrap across the loop seam. A release keeps the pose visible at
// the click, borrows the stage for its reply and hands it back to the loop.
function cue({ t, over, hold, click }: Pose, period: number) {
  const free = 1 - hold;
  const play = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
  const time = t % period;
  const beat = (a: number, b: number, c: number) => play * (pulse(time, a, b, c) + pulse(time + period, a, b, c));
  const tap = (a: number, b: number, c: number) => free * pulse(click, a, b, c);
  return { free, play, beat, tap, time };
}

const line = (ax: number, ay: number, bx: number, by: number) => `M${ax} ${ay}L${bx} ${by}`;

// The upper apprentice passes first, the lower one answers, and the ledger
// goes round the table clockwise. Heads bob in turn, never in unison.
export const UsersRoundCollaboration: Drawing = root => {
  const upperArc = path(root, "M20.453 8.911a9 9 0 0 0-6.696-5.738");
  const lowerArc = path(root, "M3.889 15.9a9 9 0 0 0 5.247 4.632");
  const upper = part(root, "g"), lower = part(root, "g");
  path(upper, "M3 12a4 4 0 0 1 7.963-.543");
  const upperHead = part(upper, "circle", { cx: 7, cy: 5, r: 3 });
  path(lower, "M21 22a4 4 0 0 0-8 0");
  const lowerHead = part(lower, "circle", { cx: 17, cy: 15, r: 3 });
  return state => {
    const { near, x, y, hold } = state;
    const { free, play, beat, tap } = cue(state, 2.2);
    const passA = beat(0, .34, .86) - .4 * beat(.78, .98, 1.3) + .55 * beat(1.4, 1.66, 2.1);
    const passB = beat(.5, .84, 1.36) - .4 * beat(1.28, 1.48, 1.8) + .8 * beat(1.86, 2.12, 2.56);
    const bobA = beat(.12, .26, .5) + .75 * beat(1.2, 1.34, 1.58);
    const bobB = beat(.66, .8, 1.04) + .75 * beat(1.74, 1.88, 2.12);
    const lean = beat(1.3, 1.6, 2.05);
    const sway = play * wave(state.t, 1.1);
    const swing = tap(0, .16, .46) - .3 * tap(.4, .56, .82);
    const rebound = tap(.08, .26, .56) - .35 * tap(.48, .66, .9);
    const gx = free * x, gy = free * y, n = near * free;
    // Both arcs ride the same round table, so they turn about its centre.
    pose(upperArc, { x: .45 * gx, y: .45 * gy, turn: 3 * n + 11 * passA + 3 * sway + 4 * hold + 6 * swing, sx: 1 - .04 * hold + .1 * swing + .05 * passA });
    // The upper shoulders sit just past the lower arc's end, so it hands the
    // ledger up by lifting toward them rather than sliding round into them.
    pose(lowerArc, { x: .45 * gx - .8 * passB, y: .45 * gy - .25 * passB, turn: 2 * n - 3 * sway - 4 * hold, sx: 1 - .04 * hold + .1 * swing + .05 * passB });
    // Each apprentice leans in from the shoulders, the head a beat ahead.
    pose(upper, { cx: 7, cy: 12, turn: 6 * lean + 3 * sway + 2 * hold, x: .5 * gx + .45 * hold - .7 * rebound, y: .5 * gy + .35 * hold - .5 * rebound });
    pose(lower, { cx: 17, cy: 22, turn: 6 * lean - 3 * sway + 2 * hold, x: .5 * gx - .45 * hold + .7 * rebound, y: .4 * gy - .35 * hold + .4 * rebound });
    // Heads pull toward the middle under pressure, nodding along with the bob.
    set(upperHead, { cx: 7 + .7 * gx + .3 * n + .5 * bobA + .5 * hold, cy: 5 + .6 * gy - 1.5 * bobA + .3 * n + .4 * hold });
    set(lowerHead, { cx: 17 + .5 * gx - .5 * n - .4 * bobB - .5 * hold, cy: 15 + .35 * gy - 1.4 * bobB - .2 * n - .4 * rebound - .4 * hold });
  };
};

// Three crossed legs, each yawning longer in turn while the star rocks a
// notch, as if the footnote can barely keep from explaining.
export const Asterisk: Drawing = root => {
  const star = part(root, "g");
  const legs = [path(star, ""), path(star, ""), path(star, "")];
  const angles = [-90, -30, -150].map(a => a * Math.PI / 180);
  return state => {
    const { near, x, y, hold, t } = state;
    const { free, play, beat, tap } = cue(state, 2.1);
    const yawn = [beat(0, .26, .62), beat(.44, .7, 1.06), beat(.88, 1.14, 1.5)];
    const stretch = [beat(1.3, 1.5, 1.8), beat(1.54, 1.74, 2.04), beat(1.78, 1.98, 2.28)];
    const notch = beat(.08, .46, 1.02) - beat(1.02, 1.5, 2.06) + .35 * beat(1.8, 1.96, 2.2);
    const burst = tap(0, .14, .42) - .25 * tap(.36, .52, .76);
    const wobble = tap(.06, .2, .4) - .7 * tap(.3, .48, .68) + .35 * tap(.58, .74, .94);
    const gx = free * x, gy = free * y, n = near * free;
    const knot = 1 - .5 * hold;
    angles.forEach((a, i) => {
      const ux = Math.cos(a), uy = Math.sin(a);
      // The upright stands tall on approach. A yawning leg reaches its far
      // end out and bows a little, like an arm stretched overhead.
      const reach = 2 * yawn[i] + 1.4 * stretch[i] + 2.1 * burst + (i === 0 ? 1.4 * n : .3 * n);
      const head = 7 * knot + reach, tail = 7 * knot + .55 * reach - (i === 0 ? .2 * n : 0);
      const bow = 1.3 * yawn[i] - .9 * hold + .5 * stretch[i];
      set(legs[i], {
        d: `M${12 + head * ux} ${12 + head * uy}Q${12 - bow * uy} ${12 + bow * ux} ${12 - tail * ux} ${12 - tail * uy}`,
      });
    });
    pose(star, {
      x: .9 * gx, y: .9 * gy - .3 * n,
      turn: 4 * gx + 13 * notch + 3 * play * wave(t, .7) + 22 * hold + 16 * wobble,
    });
  };
};

// Directions along the coin's slanted face: toward the spine, and upward.
const LEFT = [-.9848, -.1737], UP = [.1737, -.9848];
const shift = (p: number[], d: number) => [p[0] + LEFT[0] * d, p[1] + LEFT[1] * d];

// A loop between two ends, its controls kept as offsets along and across the
// chord so it follows its ends and can puff out or flatten.
function loop(a: number[], b: number[], controls: number[][], puff: number) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const pts = controls.map(([along, across]) => `${a[0] + along * dx - across * puff * dy} ${a[1] + along * dy + across * puff * dx}`);
  return `M${a[0]} ${a[1]}C${pts.join(" ")} ${b[0]} ${b[1]}`;
}

function controlsOf(a: number[], b: number[], cs: number[][]) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  return cs.map(([cx, cy]) => [((cx - a[0]) * dx + (cy - a[1]) * dy) / l, ((cy - a[1]) * dx - (cx - a[0]) * dy) / l]);
}

// A prong from its base, swung by an angle in degrees.
function prong(base: number[], dir: number[], length: number, swing: number) {
  const r = swing * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return line(base[0], base[1], base[0] + length * (c * dir[0] - s * dir[1]), base[1] + length * (s * dir[0] + c * dir[1]));
}

// He checks himself constantly. The belly loops puff one after the other,
// the spine tilts like a knob half turned and the prongs waggle out of step.
export const Bitcoin: Drawing = root => {
  const coin = part(root, "g");
  path(coin, line(7.827, 18.394, 10.259, 4.608));
  const upper = path(coin, ""), lowerLoop = path(coin, ""), bars = path(coin, "");
  const prongs = [path(coin, ""), path(coin, ""), path(coin, ""), path(coin, "")];
  const top = [14.199, 5.302], mid = [12.984, 12.195], bot = [11.767, 19.089];
  const upperC = controlsOf(mid, top, [[17.908, 13.064], [19.124, 6.17]]);
  const lowerC = controlsOf(bot, mid, [[16.691, 19.957], [17.907, 13.064]]);
  const down = [-UP[0], -UP[1]];
  return state => {
    const { near, x, y, hold, t } = state;
    const { free, play, beat, tap } = cue(state, 2.2);
    const puffU = beat(0, .28, .72) + .6 * beat(1.1, 1.34, 1.74);
    const puffL = beat(.36, .64, 1.08) + .6 * beat(1.46, 1.7, 2.1);
    const tilt = beat(.16, .6, 1.2) - .9 * beat(1.14, 1.6, 2.24);
    const waggleTop = play * wave(t, .55), waggleBottom = play * wave(t, .7333, .5);
    const pop = tap(0, .14, .42) - .3 * tap(.36, .52, .78);
    const spring = tap(.04, .16, .34) - .7 * tap(.26, .42, .6) + .35 * tap(.52, .68, .88);
    const gx = free * x, gy = free * y, n = near * free;
    // Pressed, both loops flatten back along the bars toward the spine.
    const flat = .9 * hold - .35 * pop;
    const t1 = shift(top, flat - .45 * puffU), m1 = shift(mid, flat - .2 * (puffU + puffL)), b1 = shift(bot, flat - .45 * puffL);
    set(upper, { d: loop(m1, t1, upperC, 1 + .42 * puffU - .6 * hold + .3 * pop) });
    set(lowerLoop, { d: loop(b1, m1, lowerC, 1 + .42 * puffL - .6 * hold + .3 * pop) });
    set(bars, { d: line(t1[0], t1[1], 8.29, 4.26) + line(m1[0], m1[1], 9.044, 11.501) + line(b1[0], b1[1], 5.86, 18.047) });
    const perk = 2 + .9 * n + .5 * puffU - .5 * hold + 1 * pop;
    const sink = 2 + .2 * n + .5 * puffL - .5 * hold + .8 * pop;
    const wt = 16 * waggleTop + 26 * spring + 8 * gx, wb = 16 * waggleBottom - 22 * spring + 6 * gx;
    set(prongs[0], { d: prong([10.259, 4.608], UP, perk, -wt) });
    set(prongs[1], { d: prong(t1, UP, perk, wt) });
    set(prongs[2], { d: prong([7.827, 18.394], down, sink, wb) });
    set(prongs[3], { d: prong(b1, down, sink, -wb) });
    pose(coin, { x: .8 * gx, y: .8 * gy - .3 * n, turn: 4 * gx + 9 * tilt - 4 * hold + 6 * pop, sy: 1 - .04 * hold });
  };
};

// She takes a sixth of a turn and holds it for the grip, the ring inside
// slipping back against the thread, then one more notch and a slow unwind.
export const Bolt: Drawing = root => {
  const nut = path(root, "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16");
  const ring = part(root, "ellipse", { cx: 12, cy: 12, rx: 4, ry: 4 });
  return state => {
    const { near, x, y, hold } = state;
    const { free, play, beat, tap, time } = cue(state, 2.4);
    const twist = play * (60 * ramp(time, .04, .3) + 30 * ramp(time, 1.02, 1.24) - 90 * ramp(time, 1.6, 2.36))
      + 7 * beat(.24, .32, .5) + 5 * beat(1.18, 1.26, 1.42);
    const grip = beat(.28, .4, .9) + beat(1.22, 1.34, 1.66);
    // While she holds a notch she tests the grip twice, a squeeze and a rock.
    const test = beat(.4, .5, .66) + beat(.66, .76, .94) + .8 * beat(1.3, 1.4, 1.58);
    const unwind = tap(0, .2, .56) - .35 * tap(.46, .64, .9);
    const bounce = tap(.08, .24, .48) - .45 * tap(.4, .56, .78) + .2 * tap(.7, .82, .96);
    const gx = free * x, gy = free * y, n = near * free;
    pose(nut, { x: .5 * gx, y: .5 * gy, turn: 5 * gx + twist + 5 * test + 12 * hold - 22 * unwind, sx: 1 - .06 * test - .15 * hold + .04 * unwind });
    // The ring is round, so an oval that turns the other way shows it
    // working against the thread. It is a circle again whenever idle.
    const squash = .4 * play + .35 * grip + .35 * hold * state.over;
    const r = 4 + .7 * n + .3 * grip - .3 * test - .2 * hold + .4 * bounce;
    const cx = 12 + .9 * gx, cy = 12 + .9 * gy - .8 * bounce;
    set(ring, { cx, cy, rx: r + squash, ry: r - squash });
    pose(ring, { cx, cy, turn: squash ? -360 * time / 2.4 - 60 * grip : 0 });
  };
};

// Twelve teeth on one wheel, three spokes inside. Positions repeat every
// thirty degrees for the teeth and every hundred and twenty for the spokes.
const TEETH = Array.from({ length: 12 }, (_, i) => {
  const a = i * Math.PI / 6;
  return line(12 + 8 * Math.cos(a), 12 + 8 * Math.sin(a), 12 + 10 * Math.cos(a), 12 + 10 * Math.sin(a));
}).join("");

// She counts three teeth past the top, the hub ticking each one, the spokes
// dragging behind. Then she rewinds to count them again.
export const Cog: Drawing = root => {
  const rim = part(root, "g");
  path(rim, TEETH);
  part(rim, "circle", { cx: 12, cy: 12, r: 8 });
  const spokes = path(root, "");
  const hub = part(root, "circle", { cx: 12, cy: 12, r: 2 });
  const period = 2;
  const count = (u: number) => 30 * (ramp(u, 0, .16) + ramp(u, .46, .62) + ramp(u, .92, 1.08)) - 90 * ramp(u, 1.36, 1.8);
  return state => {
    const { near, x, y, hold, click } = state;
    const { free, play, beat, tap, time } = cue(state, period);
    const tick = beat(.04, .12, .3) + beat(.5, .58, .76) + beat(.96, 1.04, 1.22);
    const catchUp = beat(.14, .24, .42) + beat(.6, .7, .88) + beat(1.06, 1.16, 1.34) - 1.6 * beat(1.62, 1.84, 2.04);
    // A released press lurches the rim forward and back. It is zero at both
    // ends of the release and scaled by 1-hold, so a quick retap under
    // pressure has no turn to snap back from.
    const crank = free * (18 * pulse(click, 0, .2, .46) - 6 * pulse(click, .4, .56, .78) + 2 * pulse(click, .7, .82, .96));
    const whip = tap(.12, .3, .6) - .45 * tap(.5, .66, .9);
    const gx = free * x, gy = free * y, n = near * free;
    // Brake the ratchet before the thumb bottoms out. Otherwise a second
    // tap can expose the previous tooth for one frame during the wind-up.
    const roll = play * (1 - hold * hold);
    const rimTurn = 9 * n + 5 * gx + roll * count(time) - 4 * hold + crank;
    pose(rim, { turn: rimTurn, sx: 1 - .05 * hold + .03 * tick });
    const lag = roll * count((time - .13 + period) % period) + 6 * catchUp + 3 * gx + 34 * whip;
    const hx = 12 + .9 * gx, hy = 12 + .9 * gy;
    const hr = 2 + .55 * tick + .2 * n + .9 * hold;
    set(hub, { cx: hx, cy: hy, r: hr });
    // Pressed, the spokes coil like springs round the hub. Each one stays
    // attached at both ends.
    const coil = 2.2 * hold - 1.4 * whip;
    let d = "";
    for (let k = 0; k < 3; k++) {
      const a = (k * 120 + 9 * n + 5 * gx + lag) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      const sx = hx + hr * c, sy = hy + hr * s, ex = 12 + 8 * c, ey = 12 + 8 * s;
      d += `M${sx} ${sy}Q${(sx + ex) / 2 - coil * s} ${(sy + ey) / 2 + coil * c} ${ex} ${ey}`;
    }
    set(spokes, { d });
  };
};

// A bud that keeps its outline joined while the stem swings under it.
const rightBud = (dx: number, dy: number) => `M18 3a4 4 0 0 0-4 4L${14 + dx} ${19 + dy}a2 2 0 0 0 4 0L18 11a5 5 0 0 0 3.75-1.693a1 1 0 0 0 .25-.661V5.354a1 1 0 0 0-.25-.661A5 5 0 0 0 18 3`;
const leftBud = (dx: number, dy: number) => `M6 3a4 4 0 0 1 4 4L${10 + dx} ${19 + dy}a2 2 0 0 1-4 0L6 11a5 5 0 0 1-3.75-1.693A1 1 0 0 1 2 8.646V5.354a1 1 0 0 1 .25-.661A5 5 0 0 1 6 3`;

// Two songs, two tempos. Left nods four to the bar, right three, their
// stems swinging like dangling legs, and twice a loop they lean in to compare.
export const Earbuds: Drawing = root => {
  const right = path(root, rightBud(0, 0)), left = path(root, leftBud(0, 0));
  return state => {
    const { near, x, y, hold, t } = state;
    const { free, play, beat, tap } = cue(state, 2.3);
    const lean = beat(1.2, 1.48, 1.92) + .6 * beat(.2, .36, .62);
    const keep = 1 - .8 * lean;
    // Each bud rocks about its middle, so a nod moves head and stem in
    // opposite directions. Keep it small enough that neither end knocks.
    const nodL = play * keep * (wave(t, .575) - .1), nodR = play * keep * (wave(t, .7667, .25) + .1);
    const legL = play * wave(t, .575, -.2), legR = play * wave(t, .7667, .05);
    const apart = tap(0, .14, .4) - .12 * tap(.34, .5, .74);
    const kick = tap(.06, .2, .44) - .45 * tap(.36, .52, .76) + .2 * tap(.66, .8, .96);
    const gx = free * x, gy = free * y, n = near * free;
    // Pressed, the heads meet in the middle while the stems stay apart.
    const inward = .55 * lean + .45 * hold - 1.4 * apart;
    pose(left, { cx: 8, cy: 12, x: .7 * gx + inward, y: .7 * gy - .3 * n, turn: -5 * n + 3 * gx + 6 * nodL + 2 * lean + 5 * hold - 6 * apart });
    pose(right, { cx: 16, cy: 12, x: .7 * gx - inward, y: .7 * gy, turn: -2 * n + 3 * gx + 6 * nodR - 2 * lean - 5 * hold + 6 * apart });
    set(left, { d: leftBud(-1 * legL - .35 * play - .8 * n * free - 1.6 * kick, -.6 * Math.abs(kick) * kick) });
    set(right, { d: rightBud(1 * legR + .35 * play + .3 * n + 1.6 * kick, -.6 * Math.abs(kick) * kick) });
  };
};

// The euro sign as points of two cubics each side of the hinge at (6,12).
const EURO = [[19, 6], [17.6, 4.75], [15.75, 4], [13.8, 4], [9.44, 4], [6, 7.64], [6, 12], [6, 16.4], [9.5, 20], [13.8, 20], [15.8, 20], [17.6, 19.2], [19, 18]];

// The purse opens from its hinge on the left. The further a point is from
// the hinge, the wider it swings, so the curve stays smooth.
function purse(open: number) {
  const p = EURO.map(([px, py]) => {
    const w = ((px - 6) / 13) ** 2;
    return `${px + .8 * open * w} ${12 + (py - 12) * (1 + open * w)}`;
  });
  return `M${p[0]}C${p[1]} ${p[2]} ${p[3]}C${p[4]} ${p[5]} ${p[6]}C${p[7]} ${p[8]} ${p[9]}C${p[10]} ${p[11]} ${p[12]}`;
}

// She snaps her purse open and shut while her two bars count change across
// the counter in opposite directions.
export const Euro: Drawing = root => {
  const curve = path(root, purse(0));
  const upper = path(root, ""), lower = path(root, "");
  return state => {
    const { near, x, y, hold, t } = state;
    const { free, play, beat, tap } = cue(state, 2);
    const snap = .36 * beat(0, .22, .58) - .2 * beat(.5, .66, .9) + .3 * beat(1, 1.22, 1.58) - .18 * beat(1.5, 1.66, 1.92);
    const shuttle = play * wave(t, 1, -.08);
    const jig = play * wave(t, .5, .2);
    const spring = tap(0, .14, .42) - .3 * tap(.36, .52, .78);
    const rattle = tap(.04, .12, .24) - tap(.18, .28, .4) + .6 * tap(.34, .44, .56) - .3 * tap(.5, .6, .74);
    const gx = free * x, gy = free * y, n = near * free;
    set(curve, { d: purse(.12 * n + snap - .3 * hold + .55 * spring) });
    pose(curve, { x: .6 * gx, y: .6 * gy });
    const s = 1.5 * shuttle + .3 * jig + 1.3 * rattle;
    const ux = 4 - 1.3 * n + .9 * gx + s + .9 * hold, uy = 10 + .8 * gy + .45 * hold - .3 * spring;
    const lx = 4 + .2 * n + .9 * gx - s + .6 * hold, ly = 14 + .8 * gy - .45 * hold + .3 * spring;
    set(upper, { d: `M${ux} ${uy}h${12 + .6 * n - 1.4 * hold}` });
    set(lower, { d: `M${lx} ${ly}h${9 - 1 * hold}` });
  };
};

// A rounded box that can widen to both sides and squash about its middle.
function field(node: SVGRectElement, top: number, widen: number, height: number, dx = 0) {
  set(node, { x: 4 - widen + dx, y: top + (4 - height) / 2, width: 16 + 2 * widen, height, rx: Math.min(1, height / 2) });
}

// She fills herself in. Each short line writes out from the left, the box
// below widens to receive it, and the last box blinks, ready.
export const Form: Drawing = root => {
  const title = path(root, ""), note = path(root, "");
  const first = part(root, "rect"), last = part(root, "rect");
  return state => {
    const { near, x, y, hold, t } = state;
    const { free, play, beat, tap } = cue(state, 2.2);
    // A line erases quickly and writes back slower, left end fixed.
    const writeTop = beat(2.02, 2.12, 2.62) + .7 * beat(1.08, 1.16, 1.5);
    const writeNote = beat(.6, .7, 1.16) + .6 * beat(1.62, 1.7, 2.02);
    const widenFirst = beat(.24, .5, .92) + .6 * beat(1.36, 1.54, 1.86);
    const widenLast = beat(.92, 1.18, 1.6) + .5 * beat(2.04, 2.2, 2.5);
    const blink = beat(1.56, 1.64, 1.76) + beat(1.82, 1.9, 2.02);
    // Each field squares itself up to the pencil, the two boxes out of step.
    const align = play * wave(t, 1.1), jot = play * wave(t, .55);
    const puff = tap(0, .16, .44) - .35 * tap(.38, .54, .8);
    const dash = tap(.06, .2, .5);
    const gx = free * x, gy = free * y, n = near * free;
    const tx = 4 + 1.1 * gx + 1.8 * dash, ty = 2 + .6 * gy + .25 * n + .4 * hold;
    set(title, { d: `M${tx} ${ty}h${10 * (1 - .85 * writeTop) + 2.2 * n + .5 * jot + 1.6 * dash - 1 * hold}` });
    set(note, { d: `M${4 + 1.1 * gx + 1.4 * tap(.14, .28, .56)} ${14 + .9 * gy}h${6 * (1 - .85 * writeNote) - .5 * jot + 1.5 * dash - .8 * hold}` });
    field(first, 6 + .7 * gy - .25 * n, 1.3 * widenFirst + .25 * n, 4 - 1.2 * hold + 1.3 * puff - .3 * jot, .8 * gx + .45 * align);
    field(last, 18 + .6 * gy, 1.3 * widenLast, 4 - 1.2 * hold + 1.3 * tap(.08, .24, .52) - 2.4 * blink + .3 * jot, .8 * gx - .45 * align);
  };
};

// The tail as a vertical stroke, a bend of radius r and a run to the tip.
const tail = (ex: number, ey: number, r: number, tip: number) => `M${ex} ${ey}L4 ${12 + r}A${r} ${r} 0 0 1 ${4 + r} 12H${tip}`;

// He takes the corner at a lean. The head surges ahead, the tail whips round
// the bend behind it, then winds up for the next lap.
export const Forward: Drawing = root => {
  const body = path(root, tail(4, 18, 4, 20));
  const head = path(root, "m15 17 5-5-5-5");
  return state => {
    const { near, x, y, hold, t } = state;
    const { free, play, beat, tap } = cue(state, 1.9);
    const surge = beat(0, .16, .58) + .65 * beat(1.2, 1.34, 1.72);
    const whip = beat(.1, .3, .72) + .65 * beat(1.3, 1.48, 1.86);
    const wind = beat(.66, .96, 1.36);
    const trot = play * wave(t, .475);
    const fire = tap(0, .12, .4) - .3 * tap(.34, .5, .74);
    const snap = tap(.08, .22, .5) - .4 * tap(.42, .58, .82);
    const gx = free * x, gy = free * y, n = near * free;
    const tip = 20 + 1.3 * n + .8 * gx + 2 * surge - .9 * wind - 1.8 * hold + 2.2 * fire + .25 * trot;
    const span = 5 - .7 * surge + .5 * wind - .6 * hold - .6 * fire;
    const back = 5 + .4 * surge + .3 * hold;
    set(head, { d: `M${tip - back} ${12 + span + .6 * gy}L${tip} ${12 + .6 * gy}L${tip - back} ${12 - span + .6 * gy}` });
    const r = 4 - 1.2 * whip + 1.8 * wind + 2 * hold - 1.4 * snap;
    // The tail end swings forward on the whip and lifts as it coils.
    const ex = 4 + .3 * n + 2.2 * whip - .7 * wind + 1.6 * hold + 2 * snap + .3 * trot;
    const ey = 18 + .5 * gy - .3 * whip - .8 * wind - 1.2 * hold + .4 * snap;
    set(body, { d: tail(ex, ey, r, tip) });
    pose(body, { y: .6 * gy, x: .7 * gx });
  };
};

// The watchman's book. Ticks tap the hour down the margin while each round
// is written out in order, the page creeping up as it fills.
export const Logs: Drawing = root => {
  const rows = [5, 12, 19].map(() => ({ hour: path(root, ""), door: path(root, ""), round: path(root, "") }));
  return state => {
    const { near, x, y, hold, t } = state;
    const { free, play, beat, tap } = cue(state, 2.1);
    const scroll = beat(1.14, 1.5, 2.04);
    const metre = play * wave(t, .35);
    const gx = free * x, gy = free * y, n = near * free;
    rows.forEach(({ hour, door, round }, i) => {
      const row = 5 + 7 * i, d = .3 * i;
      const tickA = beat(d, d + .06, d + .2) + .7 * beat(d + 1.2, d + 1.26, d + 1.4);
      const tickB = beat(d + .1, d + .16, d + .3) + .7 * beat(d + 1.3, d + 1.36, d + 1.5);
      const print = beat(d + .16, d + .24, d + .72);
      const shoot = tap(.1 * i, .1 * i + .14, .1 * i + .42) - .3 * tap(.1 * i + .34, .1 * i + .48, .1 * i + .7);
      const lead = i === 0 ? n : .25 * n;
      const yy = row + .7 * gy - .9 * scroll;
      set(hour, { d: `M${3 + .9 * gx - .3 * tickA} ${yy - .7 * tickA - .25 * metre - .5 * lead}h${1 + .9 * tickA + .8 * lead}` });
      set(door, { d: `M${8 + .9 * gx - .3 * tickB} ${yy - .7 * tickB + .25 * metre - .5 * lead}h${1 + .9 * tickB + .8 * lead}` });
      // Pressed, each round draws back to a dot beside its ticks.
      const length = 8 * (1 - .82 * print) * (1 - .8 * hold) + .3 * metre * (i - 1) + 1.4 * shoot;
      set(round, { d: `M${13 + .6 * gx - .4 * hold} ${yy - .6 * print}h${Math.max(.01, length)}` });
    });
  };
};
