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

// The closed Lucide book. The right edge can move or bulge, the spine can bow,
// the page line can rise, sag or thin, and the top can slump.
type Book = { r?: number; top?: number; page?: number; bend?: number; bulge?: number; sag?: number; dx?: number };
function book({ r = 20, top = 2, page = 17, bend = 0, bulge = 0, sag = 0, dx = 0 }: Book) {
  const s = 4 + dx, curl = (22 - page) / 2;
  return `M${f(s)} 19.5Q${f(s + bend)} 12 ${f(s)} ${f(top + 2.5)}A2.5 2.5 0 0 1 ${f(s + 2.5)} ${f(top)}H${f(r - 1)}`
    + `a1 1 0 0 1 1 1Q${f(r + bulge)} ${f((top + 22) / 2)} ${f(r)} 21a1 1 0 0 1-1 1H${f(s + curl)}`
    + `A${f(curl)} ${f(curl)} 0 0 1 ${f(s + curl)} ${f(page)}Q${f((s + curl + r) / 2)} ${f(page + sag)} ${f(r)} ${f(page)}`;
}

// The shared Lucide ribbon. Sides pinch in by w, each tail swings and drops on its own.
type Ribbon = { w?: number; top?: number; l?: number; r?: number; ly?: number; ry?: number; notch?: number; mid?: number };
function ribbon({ w = 0, top = 0, l = 0, r = 0, ly = 0, ry = 0, notch = 0, mid = 0 }: Ribbon) {
  return `M${f(17 - w)} ${f(3 + top)}a2 2 0 0 1 2 2L${f(19 - w + r)} ${f(20 + ry)}a1 1 0 0 1-1.496.868`
    + `L${f(12.992 + mid)} ${f(18.29 + notch)}a2 2 0 0 0-1.984 0L${f(6.496 + w + l)} ${f(20.868 + ly)}a1 1 0 0 1-1.496-.868`
    + `L${f(5 + w)} ${f(5 + top)}a2 2 0 0 1 2-2z`;
}

// Calendar rings stand on the header. Each one can be pulled up, pressed or tipped.
function ring(node: SVGPathElement, cx: number, lift: number, drop: number, lean: number) {
  set(node, { d: `M${f(cx)} ${f(2 - lift + drop)}L${f(cx + lean)} ${f(5 - .4 * lift)}` });
}

// The night manager's diary. Two sharp tugs on the shackle, the body rattles, the cover peeks, then it seats.
export const BookLock: Drawing = root => {
  const pages = path(root, "");
  const cover = path(root, "");
  const shackle = path(root, "");
  const lock = part(root, "rect", { width: 8, height: 5, rx: 1 });
  return state => {
    const { hold, t } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const tug = beat(.05, .2, .45) + .85 * beat(.9, 1.05, 1.3);
    const shake = (beat(.15, .4, .85) + .85 * beat(1, 1.25, 1.7)) * wave(t, 2.2 / 9);
    const peek = beat(.3, .75, 1.35) + .7 * beat(1.15, 1.5, 1.95);
    const seat = beat(1.65, 1.8, 2.15);
    const sway = swing(1);
    const jiggle = tap(0, .08, .22) - .6 * tap(.16, .3, .46) + .45 * tap(.38, .52, .7) - .2 * tap(.62, .76, .92);
    const shut = tap(.04, .18, .45) - .3 * tap(.4, .6, .85);
    const bx = 12 + .4 * gx + .55 * shake + .6 * jiggle;
    const by = 6 + .45 * gy + .45 * hold - .25 * tug + .3 * seat + .2 * tap(0, .1, .3);
    set(lock, { x: bx, y: by, width: 8 + .3 * hold, height: 5 - .35 * hold });
    // The legs always reach the body, so a tug stretches them rather than freeing the hasp.
    const lift = .55 * shy + 1.2 * tug - .55 * seat - 1 * hold + .35 * sway;
    const sx = bx - 12 - .35 * shake + .15 * gx, top = by - 4 - lift;
    set(shackle, { d: `M${f(18 + sx)} ${f(by)}V${f(top + 2)}a2 2 0 1 0-4 0V${f(by)}` });
    pose(shackle, { cx: 16 + sx, cy: by, turn: 6 * shake - 3 * jiggle + 2 * gx });
    const crack = .3 * shy + 1.4 * peek - .4 * hold - 1.1 * shut + .25 * sway;
    set(cover, { d: `M4 19.5V4.5A2.5 2.5 0 0 1 6.5 2H7.5Q9 2 ${f(10 - .15 * crack)} ${f(2 - crack)}` });
    pose(cover, { cx: 4, cy: 19.5, turn: -2.2 * gx - 1.5 * peek, y: .3 * gy });
    const page = 17 - .45 * peek + .3 * hold + .3 * shut;
    set(pages, { d: `M20 15V21a1 1 0 0 1-1 1H6.5A${f((22 - page) / 2)} ${f((22 - page) / 2)} 0 0 1 6.5 ${f(page)}H20` });
    pose(root, { cx: 12, cy: 22, turn: 3.2 * swing(2) + 1.2 * gx, x: .2 * gx + .45 * swing(2, .25), y: .45 * gy });
  };
};

// The vain almanac slides a page out to the right, then slims itself after it.
export const BookMinus: Drawing = root => {
  const cover = path(root, "");
  const dash = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.3);
    const out = beat(.05, .55, 1.75);
    const thin = beat(.3, .85, 1.7);
    const sigh = beat(.7, 1.15, 1.85);
    const short = beat(1.1, 1.55, 2.25);
    const bob = swing(2, .25), sway = swing(1, .1);
    const slip = tap(0, .14, .42) - .35 * tap(.34, .56, .86);
    const straighten = tap(.1, .28, .58) - .4 * tap(.5, .7, .95);
    const half = 3 - .95 * short - .6 * out + .5 * hold;
    const cx = 12 - .5 * shy + .5 * gx + 2 * out - 1 * slip;
    const cy = 10 + .55 * gy + .4 * bob + .7 * hold + .35 * sigh - .3 * slip;
    set(dash, { d: `M${f(cx - half)} ${f(cy)}H${f(cx + half)}` });
    pose(dash, { cx, cy, turn: -6 * out + 7 * short - 4 * slip + 7 * gx - 3 * gy });
    set(cover, { d: book({
      r: 20 - .9 * thin - .4 * hold + .5 * gx + .4 * straighten - .25 * shy, top: 2 + .6 * hold + .35 * sigh + .5 * gy,
      page: 17 + .5 * sigh + .3 * hold - .3 * straighten, bend: 1.4 * thin + .9 * hold - .9 * straighten + .5 * sway,
      sag: .9 * sigh + .3 * hold,
    }) });
    pose(root, { cx: 4, cy: 22, turn: 1.6 * gx + 3 * swing(2, .1) - 1.5 * thin, y: .25 * gy + .45 * swing(2, .35) });
  };
};

// The scrapbook stamps a find down with the heel of the hand. The cover bulges, the pages thicken.
export const BookPlus: Drawing = root => {
  const cover = path(root, "");
  const plus = part(root, "g");
  const up = path(plus, "");
  const across = path(plus, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.1);
    const raise = beat(1.75, 2.05, 2.35);
    const stamp = beat(.25, .36, .75);
    const bulge = beat(.32, .6, 1.3);
    const thick = beat(.5, .95, 1.6);
    const lift = beat(1.2, 1.6, 2.05);
    const bob = swing(2, .2);
    const pop = tap(0, .14, .4) - .3 * tap(.34, .54, .8);
    const fluff = tap(.12, .3, .5) - .6 * tap(.4, .56, .74) + .3 * tap(.66, .82, .98);
    // The upright lands first, the crossbar only spreads after the blow.
    const top = 7 + .7 * shy - 1.6 * raise + 1.3 * stamp + .9 * hold;
    const bottom = 13 + .15 * shy - .5 * raise + .4 * stamp + .1 * hold;
    const half = 3 + .7 * beat(.32, .5, .9) + .3 * hold;
    set(up, { d: `M12 ${f(top)}V${f(bottom)}` });
    set(across, { d: `M${f(12 - half)} 10H${f(12 + half)}` });
    pose(plus, { cx: 12, cy: 10, x: .7 * gx, y: .45 * gy + .35 * bob - 1 * lift + .3 * hold - 1 * pop,
      sx: 1 - .14 * hold + .3 * pop, sy: 1 - .2 * hold + .3 * pop, turn: 5 * gx });
    set(cover, { d: book({
      r: 20 + .35 * gx, top: 2 - .3 * bulge + .2 * hold + .2 * gy,
      page: 17 - .55 * thick - .35 * hold + .5 * fluff, bulge: 2.4 * bulge + 1.6 * hold + .8 * pop + .4 * shy,
      bend: -.9 * bulge - .6 * hold, sag: .4 * thick - .8 * fluff,
    }) });
    pose(root, { cx: 12, cy: 22, turn: 1.4 * gx + 2.8 * swing(2, .3), y: .2 * gy + .5 * swing(2, .55) });
  };
};

// The cipher clerk strikes the manual out again, one stroke and then the other. The book shudders.
export const BookX: Drawing = root => {
  const cover = path(root, "");
  const first = path(root, "");
  const second = path(root, "");
  return state => {
    const { hold, t } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2);
    // Each stroke retracts toward its start, then is drawn through again.
    const draw1 = beat(0, .12, .45), draw2 = beat(.3, .45, .78);
    const shudder = (beat(.45, .6, 1.1) + .5 * beat(.75, .85, 1.25)) * wave(t, 2 / 12);
    const droop = beat(.7, 1.1, 1.75);
    const firm = beat(1.2, 1.5, 1.95);
    const open = tap(0, .15, .42) - .3 * tap(.36, .58, .86);
    const slump = tap(.1, .3, .62) - .35 * tap(.52, .74, .98);
    const spread = 45 - 7 * shy - 15 * hold + 13 * open + 4 * firm + 3 * swing(2);
    const cx = 12 + .65 * gx + .4 * shudder, cy = 10 + .6 * gy + .4 * hold - .3 * firm + .3 * slump;
    const len = 3.536 * (1 - .06 * shy - .08 * hold + .08 * open);
    const stroke = (node: SVGPathElement, side: number, cut: number) => {
      const a = (spread * side + 5 * gx) * Math.PI / 180, dx = len * Math.sin(a), dy = len * Math.cos(a), k = 1 - .3 * cut;
      set(node, { d: `M${f(cx + dx)} ${f(cy - dy)}L${f(cx + dx - 2 * dx * k)} ${f(cy - dy + 2 * dy * k)}` });
    };
    stroke(first, 1, draw1);
    stroke(second, -1, draw2);
    set(cover, { d: book({
      dx: .45 * shudder, r: 20 + .45 * shudder + .25 * gx, top: 2 + .9 * slump + .35 * droop + .25 * gy,
      page: 17 + .4 * droop + .2 * hold, sag: 1.5 * droop - .3 * hold + .6 * slump, bend: .8 * slump + .5 * hold - .5 * firm,
    }) });
    pose(root, { cx: 12, cy: 22, turn: 1.5 * gx + 3 * swing(2, .2) - 2 * slump, x: .4 * swing(2, .45), y: .25 * gy });
  };
};

// The finished-rule-book ribbon draws its tick again for the supervisor, then flutters its tails.
export const BookmarkCheck: Drawing = root => {
  const body = path(root, "");
  const tick = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const shortLeg = beat(0, .15, .5), longLeg = beat(.3, .48, .9);
    const liftOff = beat(.85, 1.25, 1.85);
    const swishL = beat(.95, 1.25, 1.6), swishR = beat(1.35, 1.65, 2);
    const sway = swing(2, .1);
    const kick = tap(0, .14, .4) - .3 * tap(.34, .56, .84);
    const flutter = tap(.08, .2, .34) - tap(.26, .4, .54) + .6 * tap(.46, .6, .74) - .3 * tap(.66, .8, .96);
    const cy = 12 + .6 * gy - .9 * liftOff + .5 * hold - .5 * kick + .25 * swing(2, .35);
    const bx = 11 + .45 * gx;
    // The pivot stays put while each leg is drawn out from it in turn.
    const a = 1 - .5 * shortLeg, b = 1 - .45 * longLeg;
    const flat = 1 - .28 * hold;
    const tipX = 4 * b + .2 * shy + .2 * kick, tipY = (-4 * b - .5 * shy - .8 * kick + .8 * liftOff) * flat;
    set(tick, { d: `M${f(bx - 2 * a)} ${f(cy - 2 * a * flat)}L${f(bx)} ${f(cy)}l${f(tipX)} ${f(tipY)}` });
    set(body, { d: ribbon({
      w: .9 * hold + .2 * shy, top: .35 * gy + .3 * hold - .3 * liftOff,
      l: -1.2 * swishL + .6 * swishR - 1.2 * flutter + .5 * gx + .4 * sway, r: 1.2 * swishR - .6 * swishL + 1.2 * flutter + .5 * gx + .4 * sway,
      ly: -.8 * swishL + .4 * gy - .5 * hold - .6 * flutter, ry: -.8 * swishR + .4 * gy - .5 * hold + .6 * flutter,
      notch: .4 * (swishL + swishR) - .8 * hold + .3 * kick, mid: .6 * (swishR - swishL) + .4 * gx + .4 * flutter,
    }) });
    pose(root, { cx: 12, cy: 21, turn: 3.4 * sway + 1.3 * gx, y: .4 * swing(2, .35) });
  };
};

// The fallen marker slides away along the slash. The upper piece slips, the tail swings loose.
export const BookmarkOff: Drawing = root => {
  const lower = path(root, "");
  const upper = path(root, "M8.656 3H17a2 2 0 0 1 2 2v8.344");
  const slash = path(root, "M2 2L22 22");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.4);
    const slip = beat(.05, .6, 1.6);
    const swingL = beat(.35, .75, 1.2) - .7 * beat(.9, 1.3, 1.75) + .35 * beat(1.5, 1.85, 2.2);
    const wobble = beat(.55, .8, 1.05) - .8 * beat(.85, 1.1, 1.4) + .4 * beat(1.2, 1.4, 1.7);
    const settle = beat(1.6, 1.95, 2.4);
    const drop = tap(0, .14, .4) - .35 * tap(.34, .56, .84);
    const sway = tap(.14, .32, .52) - .7 * tap(.42, .6, .78) + .35 * tap(.68, .84, 1);
    // The upper piece only ever moves along the slash, so the 4-unit gap survives every pose.
    const along = .5 * shy + 1.4 * slip - .4 * settle - .3 * hold + 1.1 * drop + .3 * swing(1);
    pose(upper, { x: along + .15 * gx, y: along + .15 * gx });
    // Pinning pushes the slash a little across toward the lower piece.
    const pin = .45 * hold;
    pose(slash, { cx: 12, cy: 12, turn: 3.5 * shy * (1 + .4 * gx) + 2.4 * gx - 1.2 * gy + 4 * wobble, x: -pin, y: pin });
    const l = 1.6 * swingL + 1.6 * sway + .5 * gx, ly = -.6 * Math.abs(swingL) + .4 * gy - .6 * hold - .3 * slip;
    set(lower, { d: `M19 19L${f(19 + .25 * gx)} ${f(20 + .4 * gy - .5 * hold + .3 * settle)}a1 1 0 0 1-1.496.868`
      + `L${f(12.992 + .5 * l)} ${f(18.29 + .5 * ly - .3 * hold)}a2 2 0 0 0-1.984 0L${f(6.496 + l)} ${f(20.868 + ly)}a1 1 0 0 1-1.496-.868L5 5` });
    pose(lower, { cx: 5, cy: 5, turn: .8 * swing(2, .3) - 1.2 * gx, x: -.3 * pin, y: .3 * pin });
    pose(root, { cx: 12, cy: 3, turn: 3 * swing(2), x: .3 * gx + .4 * swing(2, .25), y: .3 * gy });
  };
};

// The inspector sits on the lid. The strap stretches, the side bulges, and the spare stamp hops out to you.
export const BriefcasePlus: Drawing = root => {
  const caseBody = path(root, "");
  const handle = path(root, "");
  const plus = part(root, "g");
  path(plus, "M16 17h6");
  path(plus, "M19 14v6");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.3);
    const strap = beat(.05, .45, 1);
    const bulge = beat(.3, .75, 1.4);
    const push = beat(1.05, 1.5, 2.1);
    const bob = swing(3, .1);
    const pop = tap(0, .14, .4) - .3 * tap(.34, .56, .84);
    const snap = -tap(.1, .22, .42) + .45 * tap(.34, .5, .7) - .2 * tap(.6, .76, .92);
    const s = 1.2 * strap + .3 * shy - .25 * gy - .5 * hold + .9 * snap;
    const c = .9 * push + .7 * hold + .3 * shy;
    const b = 1.3 * bulge + .8 * hold + .3 * shy;
    set(caseBody, { d: `M${f(13.354 - c)} 20Q8.7 ${f(20 + .6 * b)} 4 20a2 2 0 0 1-2-2Q${f(2 - b)} 13 2 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v${f(3.354 - c)}` });
    set(handle, { d: `M16 ${f(11.354 - c)}V${f(4 - s)}a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2V20` });
    // The stamp hops in toward the case, squeezes against it, then pops back out on release.
    const inward = .35 * shy + .5 * push + .4 * hold - .55 * pop;
    pose(plus, { cx: 19, cy: 17, x: -inward + .25 * gx, y: -inward + .25 * gy + .45 * bob,
      sx: 1 - .16 * hold + .16 * pop, turn: 4 * gx + 6 * pop });
    pose(root, { cx: 12, cy: 20, turn: 1.8 * gx + 3 * swing(2, .2), x: .4 * gx, y: .45 * gy + .4 * swing(2, .45) });
  };
};

// The telegraphist taps her anniversary with a double heartbeat while the rings take turns pulling up.
export const CalendarHeart: Drawing = root => {
  path(root, "M12.127 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5.125");
  const header = path(root, "M3 9h18");
  const left = path(root, "");
  const right = path(root, "");
  const heart = path(root, "M14.62 17.8A2.25 2.25 0 1 1 18 14.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 1.8);
    const lub = beat(.02, .1, .28), dub = beat(.24, .32, .55);
    const ringL = beat(.08, .25, .55), ringR = beat(.3, .48, .8);
    const bounce = beat(.2, .42, .75) - .4 * beat(.6, .78, 1);
    const lean = beat(.75, 1.2, 1.75);
    const thump = tap(0, .12, .36) - .3 * tap(.3, .5, .76);
    const jingle = tap(.06, .18, .32) - tap(.24, .38, .52) + .5 * tap(.44, .58, .72);
    const k = 1 + .08 * shy + .11 * lub + .08 * dub - .2 * hold + .14 * thump + .03 * swing(2);
    pose(heart, { cx: 18.2, cy: 16, sx: k, turn: -10 * lean + 3 * gx, x: .12 * gx });
    set(header, { d: `M3 ${f(9 + .7 * bounce + .3 * hold + .2 * gy)}h18` });
    ring(left, 8, .9 * ringL + .3 * shy + .7 * jingle, .6 * hold, .5 * gx + .4 * jingle);
    ring(right, 16, .9 * ringR + .3 * shy - .7 * jingle, .6 * hold, .5 * gx - .4 * jingle);
    pose(root, { cx: 12, cy: 21, turn: 1.4 * gx + 2.8 * swing(2), y: .3 * gy + .45 * swing(2, .25) });
  };
};

// The steward rubs the lost holiday out so hard the corner curls. The header sinks, the rings droop.
export const CalendarMinus: Drawing = root => {
  const body = path(root, "");
  const header = path(root, "");
  const left = path(root, "");
  const right = path(root, "");
  const dash = path(root, "");
  return state => {
    const { hold, t } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2);
    const scrub = beat(1.4, 1.95, 3);
    const rub = scrub * wave(t, 2 / 5);
    const curl = beat(.15, .7, 1.4);
    const sink = beat(.4, .85, 1.45);
    const droop = beat(.75, 1.2, 1.85);
    const lift = tap(0, .14, .4) - .3 * tap(.34, .56, .84);
    const uncurl = tap(.08, .24, .5) - .45 * tap(.4, .6, .84);
    const cx = 19 + .45 * shy + .4 * gx + .85 * rub - .1 * scrub - .6 * hold + .3 * lift;
    const cy = 18 + .35 * gy + .5 * hold - 1 * lift + .2 * swing(2, .2) - .8 * beat(1.2, 1.5, 1.85);
    set(dash, { d: `M${f(cx - 3)} ${f(cy)}h6` });
    pose(dash, { cx, cy, turn: 5 * rub });
    // The torn corner curls up from a straight stretch of the bottom edge.
    const c = 1.3 * curl - .35 * hold + .9 * uncurl + .2 * shy;
    set(body, { d: `M21 14V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6Q12.6 21 ${f(13.3 - .4 * c)} ${f(21 - 1.3 * c)}` });
    set(header, { d: `M3 ${f(9 + .7 * sink + .25 * gy + .2 * hold)}h18` });
    ring(left, 8, -.7 * droop + .3 * uncurl, .4 * hold, -.5 * droop + .4 * gx);
    ring(right, 16, -.5 * droop + .3 * uncurl, .4 * hold, .4 * droop + .4 * gx);
    pose(root, { cx: 12, cy: 21, turn: 1.4 * gx + 2.6 * swing(2), x: .45 * swing(2, .25), y: .3 * gy });
  };
};

// The ferryman's closed-season tape rocks like a barrier while he dozes. Rings sag, header pieces drift.
export const CalendarOff: Drawing = root => {
  const lower = path(root, "M3.586 3.586A2 2 0 0 0 3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 1.414-.586");
  const upper = path(root, "M8.656 3H19a2 2 0 0 1 2 2v10.344");
  const headL = path(root, "");
  const headR = path(root, "");
  const ringNode = path(root, "");
  const slash = path(root, "M2 2L22 22");
  return state => {
    const { hold } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const sag = beat(.05, .45, 1.75);
    const drift = beat(.25, .7, 1.45);
    const rock = beat(.6, .85, 1.1) - .9 * beat(.95, 1.2, 1.45) + .5 * beat(1.3, 1.52, 1.8);
    const rejoin = beat(1.45, 1.8, 2.3);
    const ease = tap(0, .14, .4) - .3 * tap(.34, .56, .84);
    const stand = tap(.06, .22, .46) - .4 * tap(.38, .58, .84);
    // The barrier stiffens toward you, rocks while he dozes, and bears straight down when pressed.
    const turn = 1.5 * shy + 1.5 * gx - 1 * gy + 3.5 * rock - 2.5 * rejoin - 2 * ease + .8 * swing(1, .1);
    pose(slash, { cx: 12, cy: 12, turn, sx: 1 + .03 * shy - .03 * hold, y: .55 * hold - .3 * ease });
    const apart = 1.2 * drift - .6 * rejoin + .3 * shy;
    set(headL, { d: `M3 ${f(9 + .3 * gy + .2 * hold)}h${f(6 - apart)}` });
    set(headR, { d: `M21 ${f(9 + .3 * gy + .2 * hold)}h${f(-5.5 + apart)}` });
    pose(headR, { cx: 21, cy: 9, turn: -4 * drift + 2 * rejoin });
    const lift = -1.2 * sag + .6 * rejoin - .3 * hold + .9 * stand + .2 * swing(2, .3);
    set(ringNode, { d: `M${f(16 + .6 * sag)} ${f(2 - lift)}L16 5` });
    pose(upper, { cx: 21, cy: 15.344, turn: 1.2 * sag + .8 * stand, x: .2 * gx });
    pose(lower, { cx: 12, cy: 21, x: .25 * gx, y: .25 * gy + .25 * hold });
    pose(root, { cx: 12, cy: 21, turn: 1.1 * gx + 3 * swing(2, .4), y: .4 * gy + .4 * swing(2, .15) });
  };
};
