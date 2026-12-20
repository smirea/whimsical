import { carryHover, clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Hover weight that survives a click without flashing the loop back in.
function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// Early payoff with a smaller settling beat, zero at both ends of the release.
function pop(click: number) {
  return pulse(click, 0, .13, .34) - .35 * pulse(click, .34, .48, .7);
}

// The same reply starting a little later, for the part that answers the leader.
const late = (click: number, delay: number) => pop(clamp((click - delay) / (1 - delay)));

// A decaying shake that is zero at both ends of the release.
function ring(click: number, cycles: number) {
  return Math.sin(2 * Math.PI * cycles * click) * (1 - click) * ramp(click, 0, .08);
}

// A smooth periodic bump that peaks at `at` and is seamless across the loop seam.
function bump(ph: number, at: number, sharp = 2) {
  return ((1 + Math.cos(2 * Math.PI * (ph - at))) / 2) ** sharp;
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pt = (px: number, py: number) => `${r3(px)} ${r3(py)}`;
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;

// --- Rows with a plus -------------------------------------------------------

// The two-row frame with its gap at the bottom (or top when `up`). The open ends sit at 5.535 + e and 18.464 - e.
function rowsFrame(e: number, up: boolean) {
  return up
    ? `M${r3(18.464 - e)} 3H19a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h${r3(.535 + e)}`
    : `M${r3(18.464 - e)} 21H19a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h${r3(.535 + e)}`;
}

// A divider whose ends tip by `tilt` and whose middle bows by `bow` (positive is down).
const divider = (tilt: number, bow: number) => `M21 ${r3(12 + tilt)}Q12 ${r3(12 + 2 * bow)} 3 ${r3(12 - tilt)}`;

export const Rows2PlusBottom: Drawing = root => {
  const all = part(root, "g");
  const frame = path(all, "");
  const shelf = path(all, "");
  const plus = part(all, "g");
  const stem = path(plus, "");
  const bar = path(plus, "M9 19h6");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 1.7, ph = phase(t, P);
    // The tray drops in, bounces up into the shelf, then a smaller rattle.
    const drop = h * (1.1 * bump(ph, .12, 3) - 1.5 * bump(ph, .38, 5) + .7 * bump(ph, .6, 5) - .45 * bump(ph, .8, 6));
    const hop = free * pop(click);
    const dy = drop + .6 * near + .15 * y - 2.2 * hop;
    const dx = .6 * x + .25 * h * wave(t, P / 2, .1);
    pose(plus, { x: dx, y: dy });
    // Pressure stretches the plus downward from a fixed top.
    const s = 1.3 * hold;
    set(stem, { d: `M12 ${r3(22 + s)}V${r3(16 + .3 * s)}` });
    pose(bar, { y: .6 * s });
    // The shelf lifts a beat after each bounce and settles with a wobble on release.
    const lift = -.9 * y + h * (1.2 * bump(ph, .41, 4) + .5 * bump(ph, .83, 6) - .45 * bump(ph, .15, 3)) + 1.5 * free * late(click, .08) + .5 * free * ring(click, 2);
    set(shelf, { d: divider(.5 * x * free + .3 * h * wave(t, P, .3), -lift + .3 * hold) });
    // The tray ends make room as it drops and grip as it bounces.
    const e = Math.max(-.48, -.35 * drop + .15 * h * wave(t, P / 2) - .4 * hold - .35 * free * ring(click, 2));
    set(frame, { d: rowsFrame(e, false) });
    pose(all, { x: .35 * x, y: .3 * y + .3 * hold });
  };
};

export const Rows2PlusTop: Drawing = root => {
  const all = part(root, "g");
  const frame = path(all, "");
  const shelf = path(all, "");
  const plus = part(all, "g");
  path(plus, "M12 2v6");
  path(plus, "M9 5h6");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.6;
    // She floats up like a balloon on a string and sways at the top.
    const ph = phase(t, P);
    // Halfway up the string gives a tug, and she bobs back to the top.
    const tug = h * (pulse(ph, .4, .45, .58) - .5 * pulse(ph, .56, .63, .74));
    const rise = h * (.75 + .55 * wave(t, P, -.25) + .45 * wave(t, P / 2, .1) + .3 * wave(t, P / 3, .3)) - 1.4 * tug;
    const bob = free * pop(click);
    const dy = -.8 * near - rise - .3 * Math.abs(x) + 1.6 * hold - 2 * bob - .4 * free * ring(click, 2.5);
    // Gaze and drift stack, so ease the sum toward a cap that always reads as a plus. The string carries more sideways drift instead.
    const sway = 11 * h * wave(t, P / 2, .05) + 6 * h * wave(t, P / 3, .55) + 10 * tug + 8 * x + 8 * free * ring(click, 2);
    pose(plus, { turn: 13 * Math.tanh(sway / 13), cx: 12, cy: 5, x: .5 * x + .9 * h * wave(t, P / 2, -.05), y: dy, sx: 1 + .08 * hold, sy: 1 - .18 * hold, });
    // The shelf sighs lower a little after she rises, then rebounds on release.
    const sink = h * (.7 + .5 * wave(t, P, -.36) + .3 * wave(t, P / 2, -.08) + .3 * wave(t, P / 3, .4)) - .6 * tug + 1.1 * y + .9 * hold - 1.5 * free * late(click, .1) + .4 * free * ring(click, 2);
    set(shelf, { d: divider(-.5 * x * free + .35 * h * wave(t, P / 2, .3), sink) });
    // The open ends lean in after her as she lifts.
    const e = -.3 * h * (1 + wave(t, P / 2, -.2)) / 2 - .15 * h - .3 * hold + .3 * free * ring(click, 2);
    set(frame, { d: rowsFrame(e, true) });
    pose(all, { x: .35 * x, y: .45 * y });
  };
};

// --- Smoke alarm ------------------------------------------------------------

export const AlarmSmoke: Drawing = root => {
  const all = part(root, "g");
  const mount = path(all, "M21 3a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1z");
  const body = path(all, "");
  const wisps = [6, 11, 16].map(x0 => ({ x0, node: path(all, "") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.1, ph = phase(t, P);
    // He trembles in the late half of the loop, working up to a shriek that never comes.
    const fear = h * (.35 + .65 * bump(ph, .72, 3));
    const shiver = fear * wave(t, P / 14) + .9 * free * ring(click, 5);
    const flat = hold - .8 * free * pop(click);
    set(body, { d: `M19 8L${pt(18.2 + .3 * hold, 11 - flat)}a1.25 1.25 0 0 1-1.2 1H7a1.25 1.25 0 0 1-1.2-1L5 8` });
    pose(body, { x: .55 * shiver, y: -.25 * h * bump(ph, .72, 3) });
    pose(mount, { x: -.25 * shiver, turn: 1.5 * shiver, y: -.5 * free * pop(click) });
    wisps.forEach(({ x0, node }, i) => {
      const side = i - 1;
      // Each wisp draws up in turn and snakes, the nearest one curls toward the visitor.
      const draw = h * bump(ph, .1 + .17 * i, 2);
      const curl = near * clamp(1 - Math.abs(x - side) * .9) + .3 * near;
      const snake = h * (.8 + .8 * draw) * wave(t, P / 2, -.12 * i) + 1.1 * curl - .5 * hold;
      const flare = free * late(click, .05 * i);
      const lift = 1.2 * Math.tanh((1.1 * draw + .5 * curl - .5 * y + .4 * h) / 1.2) - 1.2 * flare;
      const top = 16 + .9 * hold - lift - .6 * flare;
      const base = 21 - .4 * lift + .4 * hold;
      const fan = 1.4 * side * flare + .4 * x;
      set(node, { d: `M${pt(x0 + .3 * x, base)}C${pt(x0 + snake + .3 * x, base - 2.5 * (base - top) / 5)} ${pt(x0 + 2 - snake + .5 * fan, base - 2.5 * (base - top) / 5)} ${pt(x0 + 2 + .5 * snake + fan, top)}` });
    });
    pose(all, { x: .35 * x, y: .3 * y });
  };
};

// --- Align: shared block halves ---------------------------------------------

// Half of a 6-wide block with its open end at `inner` and its rounded end at `outer`.
// Vertical halves start at x = left; side -1 opens downward from the top, +1 upward from the bottom.
function vHalf(left: number, inner: number, outer: number, side: number) {
  const o = side < 0 ? Math.min(outer + 2, inner) : Math.max(outer - 2, inner);
  const sweep = side < 0 ? 0 : 1;
  return `M${r3(left + 6)} ${r3(inner)}V${r3(o)}a2 2 0 0 ${sweep}-2 ${2 * side}H${r3(left + 2)}a2 2 0 0 ${sweep}-2 ${-2 * side}V${r3(inner)}`;
}

// Horizontal halves start at y = top; side -1 is the left half, +1 the right.
function hHalf(top: number, inner: number, outer: number, side: number) {
  const o = side < 0 ? Math.min(outer + 2, inner) : Math.max(outer - 2, inner);
  const sweep = side < 0 ? 1 : 0;
  return `M${r3(inner)} ${r3(top + 6)}H${r3(o)}a2 2 0 0 ${sweep} ${2 * side}-2V${r3(top + 2)}a2 2 0 0 ${sweep} ${-2 * side}-2H${r3(inner)}`;
}

export const AlignCenterHorizontal: Drawing = root => {
  const all = part(root, "g");
  const bar = path(all, "");
  const big = part(all, "g"), small = part(all, "g");
  const bigTop = path(big, ""), bigBottom = path(big, "");
  const smallTop = path(small, ""), smallBottom = path(small, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.2, ph = phase(t, P);
    // He heaves the bar up through the middle, holds it shaking, then lets it down.
    const heave = h * (1.3 * bump(ph, .3, 2) - .45 * bump(ph, .72, 4) + .35 * bump(ph, .88, 5));
    const strain = h * bump(ph, .4, 2);
    const ends = .5 * near + .5 * strain - .4 * hold + .5 * free * ring(click, 2.5);
    const slope = .05 * x * free + .03 * h * wave(t, P, .1) - .03 * strain;
    const base = 12 - heave + .5 * y + .4 * hold;
    const Y0 = base - ends - 10 * slope, Y1 = base - ends + 10 * slope, Yc = base + ends;
    set(bar, { d: `M2 ${r3(Y0)}Q12 ${r3(Yc)} 22 ${r3(Y1)}` });
    const at = (u: number) => (1 - u) ** 2 * Y0 + 2 * u * (1 - u) * Yc + u * u * Y1;
    // The big plate wobbles on the bar, the small one arrives late.
    const wob = 3.5 * (.45 * h + .55 * strain) * wave(t, P / 3, .1) + 1.5 * x + 4 * free * ring(click, 2);
    const slant = (u: number) => Math.atan2(2 * (1 - u) * (Yc - Y0) + 2 * u * (Y1 - Yc), 20) * 180 / Math.PI;
    const lag = h * (1.3 * bump(ph, .3, 2) - 1.3 * bump(ph, .4, 2));
    const squeeze = 1.4 * hold, spring = free * pop(click), spring2 = free * late(click, .12);
    pose(big, { y: at(.25) - 12, turn: wob + .5 * slant(.25), cx: 7, cy: 12 });
    pose(small, { y: at(.75) - 12 + .55 * lag, turn: slant(.75) - .5 * wob + 4 * h * wave(t, P / 2, -.2), cx: 17, cy: 12 });
    const gB = .35 * squeeze - .5 * spring, oB = squeeze - 1.4 * spring;
    set(bigTop, { d: vHalf(4, 8 + gB, 2 + oB, -1) });
    set(bigBottom, { d: vHalf(4, 16 - gB, 22 - oB, 1) });
    const gS = .3 * squeeze - .5 * spring2, oS = .7 * squeeze - 1.2 * spring2;
    set(smallTop, { d: vHalf(14, 8 + gS, 5 + oS, -1) });
    set(smallBottom, { d: vHalf(14, 16 - gS, 19 - oS, 1) });
    pose(all, { x: .4 * x, y: .2 * y });
  };
};

export const AlignCenterVertical: Drawing = root => {
  const all = part(root, "g");
  const skewer = path(all, "M12 2v20");
  const top = part(all, "g"), low = part(all, "g");
  const topL = path(top, ""), topR = path(top, "");
  const lowL = path(low, ""), lowR = path(low, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2;
    // The skewer twirls a quarter turn each way. Foreshortening swaps width between the halves.
    const twirl = h * wave(t, P) + .7 * x + 1.2 * free * ring(click, 1.5);
    const rock = 5 * h * wave(t, P, -.08) + 7 * x;
    pose(all, { turn: rock, cx: 12, cy: 12, x: .3 * x, y: .3 * y });
    pose(skewer, { y: .4 * h * wave(t, P / 2, .2) });
    // The morsels slide opposite ways along it, sizzling a little at the turn.
    const slide = h * (.45 + .8 * wave(t, P, -.22)) + .4 * near;
    const sizzle = .15 * h * wave(t, .14) * bump(phase(t, P), .5, 2);
    pose(top, { y: -slide + sizzle });
    pose(low, { y: slide - sizzle });
    // Pressure pinches the morsels toward the skewer, release shoots them apart.
    const pinch = hold, shoot = 1.2 * free * pop(click), shoot2 = 1.1 * free * late(click, .1);
    const k = .8 * twirl;
    set(topL, { d: hHalf(4, 8 + .9 * pinch - shoot, 2 + k + 1.1 * pinch - shoot, -1) });
    set(topR, { d: hHalf(4, 16 - .9 * pinch + shoot, 22 + k - 1.1 * pinch + shoot, 1) });
    set(lowL, { d: hHalf(14, 8 + .9 * pinch - shoot2, 5 + .9 * k + .8 * pinch - shoot2, -1) });
    set(lowR, { d: hHalf(14, 16 - .9 * pinch + shoot2, 19 + .9 * k - .8 * pinch + shoot2, 1) });
  };
};

// --- Align: end and start -----------------------------------------------------

type Box = { x: number; y: number; w: number; h: number };
const box = (node: SVGElement, b: Box) => set(node, { x: b.x, y: b.y, width: b.w, height: b.h });

export const AlignEndHorizontal: Drawing = root => {
  const all = part(root, "g");
  const shelf = path(all, "");
  const tall = part(all, "rect", { rx: 2 });
  const short = part(all, "rect", { rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4, ph = phase(t, P);
    // Tick, tock, wobble. The tall bottle teeters on alternate corners and the short one props it.
    const teeter = h * (7 * bump(ph, .18, 4) - 5 * bump(ph, .46, 4) + 4 * bump(ph, .68, 6) - 2 * bump(ph, .86, 6))
      + 3 * x + 7 * free * ring(click, 2);
    const prop = h * (2.5 * bump(ph, .24, 4) + 1.2 * bump(ph, .74, 6)) + 2 * free * late(click, .14);
    const sag = h * (.6 + .5 * bump(ph, .2, 3) + .4 * bump(ph, .7, 5)) + 1.2 * hold - 1.3 * free * ring(click, 2);
    set(shelf, { d: `M22 22Q12 ${r3(22 + 2 * sag)} 2 22` });
    const drop = .75 * sag;
    const heavy = 1.3 * hold, hop = free * pop(click), hop2 = free * late(click, .14);
    const reach = -.9 * y + .5 * near;
    box(tall, { x: 4, y: 2 + heavy - reach * (1 - hop) - 1.3 * hop, w: 6, h: 16 - heavy + reach * (1 - hop) + .4 * hop });
    box(short, { x: 14, y: 9 + .7 * heavy - .5 * reach - 1.7 * hop2, w: 6, h: 9 - .7 * heavy + .5 * reach + .3 * hop2 });
    pose(tall, { turn: teeter, cx: teeter > 0 ? 10 : 4, cy: 18, y: drop - .6 * hop });
    pose(short, { turn: -prop, cx: 14, cy: 18, y: drop - .5 * hop2 });
    pose(all, { x: .4 * x, y: .35 * y + .3 * hold });
  };
};

export const AlignEndVertical: Drawing = root => {
  const all = part(root, "g");
  const wall = path(all, "");
  const long = part(all, "rect", { rx: 2, x: 2, y: 4, width: 16, height: 6 });
  const short = part(all, "rect", { rx: 2, x: 9, y: 14, width: 9, height: 6 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 1.8, ph = phase(t, P);
    // The long drawer eases open, then slams home with a bang.
    const slam = h * (-1.2 * ramp(ph, .12, .38) + 1.2 * ramp(ph, .74, .82) + .7 * pulse(ph, .78, .82, .93) + .25 * wave(t, P / 6) * bump(ph, .56, 6)
      - .35 * pulse(ph, .91, .97, 1) + .2 * pulse(ph, 0, .06, .14));
    // The wall shivers from the bang, carrying across the loop seam.
    const shiver = h * (pulse(ph, .82, .86, .94) - .55 * pulse(ph, .9, .97, 1) - .55 * pulse(ph, 0, .02, .08) + .25 * pulse(ph, .05, .1, .16));
    // The short drawer creeps out and back while the long one works.
    // The short drawer slides out early, then creeps back in four timid nudges.
    const nudges = [.3, .42, .54, .66].reduce((sum, at) => sum + .25 * ramp(ph, at, at + .06), 0);
    const creep = h * (-1 * ramp(ph, .02, .13) + nudges + .3 * pulse(ph, .84, .88, .96));
    const kick = free * pop(click);
    const bow = 1.3 * shiver + .9 * hold - 1.5 * kick + .3 * near + .8 * free * ring(click, 2);
    set(wall, { d: `M22 22Q${r3(22 + 2 * bow)} 12 22 2` });
    const press = .8 * hold;
    pose(long, { x: slam + press + .6 * x + .3 * near - 1.4 * free * late(click, .05), y: .2 * y });
    pose(short, { x: creep + press + .5 * x + .3 * near - 1.4 * free * late(click, .14), y: .2 * y, sx: 1 - .03 * hold, cx: 18, cy: 17 });
    pose(all, { x: .3 * x, y: .4 * y });
  };
};

export const AlignStartHorizontal: Drawing = root => {
  const all = part(root, "g");
  const rafter = path(all, "");
  const tall = part(all, "rect", { rx: 2 });
  const short = part(all, "rect", { rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.6, ph = phase(t, P);
    // Two bats on one rafter swing out of step. The little one yawns at the far end of its swing.
    const tilt = 2 * h * wave(t, P, .15) + 2.5 * x;
    pose(rafter, { turn: tilt, cx: 12, cy: 2 });
    set(rafter, { d: "M22 2H2" });
    const lean = (px: number) => (px - 12) * Math.tan(tilt * Math.PI / 180);
    const yawn = h * 1.5 * bump(ph, .62, 4);
    const up = 1.2 * hold, drop = free * pop(click), drop2 = free * late(click, .12);
    const swT = 4 * h * wave(t, P) + 3 * h * wave(t, P / 2, -.05) - 5 * x + 7 * free * ring(click, 1.8);
    const swS = 7.5 * h * wave(t, P, -.2) + 2.5 * h * wave(t, P / 3, .1) - 5 * x - 8 * free * ring(click, 2.2);
    const breath = .5 * h * wave(t, P / 2, .3);
    box(tall, { x: 4, y: 6 - up + lean(7), w: 6, h: 16 - 2.2 * hold + 1.2 * drop + .5 * y + breath });
    box(short, { x: 14, y: 6 - up + lean(17), w: 6, h: 9 + yawn - 1.4 * hold + .5 * near + 1.2 * drop2 + .5 * y });
    pose(tall, { turn: swT, cx: 7, cy: 6 + lean(7), y: 1.4 * drop });
    pose(short, { turn: swS, cx: 17, cy: 6 + lean(17), y: 1.4 * drop2 });
    pose(all, { x: .35 * x, y: .35 * y });
  };
};

// A flag hanging from the pole at x0. The free end lifts by d, the long edges ripple with a1 and a2.
function flag(x0: number, y0: number, w: number, d: number, a1: number, a2: number) {
  const L = w - 4, e = x0 + w - 2;
  return `M${pt(x0 + 2, y0)}C${pt(x0 + 2 + L / 3, y0 + a1 + d / 3)} ${pt(x0 + 2 + 2 * L / 3, y0 + a2 + 2 * d / 3)} ${pt(e, y0 + d)}a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2`
    + `C${pt(x0 + 2 + 2 * L / 3, y0 + 6 + a2 + 2 * d / 3)} ${pt(x0 + 2 + L / 3, y0 + 6 + a1 + d / 3)} ${pt(x0 + 2, y0 + 6)}a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2z`;
}

export const AlignStartVertical: Drawing = root => {
  const all = part(root, "g");
  const long = path(all, "");
  const short = path(all, "");
  const pole = path(all, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4, ph = phase(t, P);
    // The sea wind gusts. The long flag streams and ripples, the short one snaps taut after each gust.
    const gust = h * (.55 + .45 * wave(t, P));
    const lean = 1.2 * x - .4 * near + .5 * h * wave(t, P, .2) - .5 * hold + .8 * free * ring(click, 1.5);
    set(pole, { d: `M2 22L${pt(2 + lean, 2)}` });
    const at = (py: number) => lean * (22 - py) / 20;
    const furl = hold, open = free * pop(click), flutter = free * ring(click, 3);
    // Ripples travel along the cloth while the wind blows. The release flutter keeps its own clock.
    const A = gust * (1.6 - .8 * hold);
    const travel = (lag: number) => A * Math.sin(2 * Math.PI * t / .6 - lag) + 2 * free * (1 - click) * ramp(click, 0, .08) * Math.sin(2 * Math.PI * 3 * click - lag);
    const bend = .9 * near;
    const wl = 16 + .6 * gust - 4.5 * furl + 1.2 * open;
    const dl = .5 * y - .5 * gust + .5 * hold + .7 * flutter;
    set(long, { d: flag(6 + at(7), 4, wl, dl, travel(0) + bend, travel(2) - bend) });
    const snap = h * (pulse(ph, .3, .35, .5) + .8 * pulse(ph, .8, .85, .98));
    const As = .7 * gust * wave(t, .3) - 1.4 * snap * wave(t, .2) + 1.1 * free * ring(click, 2.5);
    const ws = 9 + .9 * snap + .3 * gust - 2.5 * furl + 1.1 * free * late(click, .1);
    const ds = .6 * y + .4 * hold - .8 * snap + .3 * h * wave(t, P / 2, .2);
    set(short, { d: flag(6 + at(17), 14, ws, ds, As, -As) });
    pose(all, { x: .35 * x, y: .3 * y });
  };
};

// --- Arrow -------------------------------------------------------------------

// The big left arrow with its head stepped out by hx. The shaft lengthens to keep the tail in place.
function bigLeft(hx: number) {
  return `M${r3(13 + hx)} 9a1 1 0 0 1-1-1V4.707a.707.707 0 0 0-1.207-.5l-6.94 6.94a1.207 1.207 0 0 0 0 1.707l6.94 6.94a.707.707 0 0 0 1.207-.5V16a1 1 0 0 1 1-1h${r3(2 - hx)}a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1z`;
}

export const ArrowBigLeftDash: Drawing = root => {
  const all = part(root, "g");
  const arrow = path(all, "");
  const dash = path(all, "M20 9v6");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 1.9;
    // Two shuffling steps left, each led by the head, then a slow drift back.
    const walk = (ph: number) => -1.1 * ramp(ph, .04, .15) - 1.1 * ramp(ph, .26, .37) + 2.2 * ramp(ph, .44, .97);
    const ph = phase(t, P);
    const step = h * walk(ph);
    // The first reach spans the loop seam as one smooth pulse, so the head never snaps back between loops.
    const reach = h * (pulse(ph < .5 ? ph + 1 : ph, .95, 1.035, 1.14) + pulse(ph, .2, .26, .36) - .5 * bump(ph, .72, 3));
    const coil = 1.5 * hold, lunge = free * pop(click);
    const hx = -.8 * near + .5 * x - .9 * reach + coil - 1.1 * lunge;
    set(arrow, { d: bigLeft(hx) });
    pose(arrow, { x: step + .7 * hold - 2.2 * lunge, y: .25 * h * bump(ph, .75, 2) * wave(t, P / 4) });
    // The dash scuffs along behind like a heel and catches up.
    const trail = h * walk(phase(t - .24, P));
    const scuff = trail - step;
    pose(dash, { x: trail + .4 * x + .5 * hold - 2.2 * free * pop(click) + 1.1 * free * (pop(click) - late(click, .1)), turn: -14 * scuff + 10 * free * ring(click, 2), cx: 20, cy: 15, sy: 1 - .1 * hold });
    pose(all, { x: .4 * x, y: .45 * y });
  };
};
