import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const rad = Math.PI / 180;

// Hover play hands over to the release and returns late, so click 0 paints the same pose as click 1.
function cue(p: Pose, P: number) {
  const { near, x, y, over, hold, click, t } = p;
  const go = 1 - hold;
  const live = over * (carryHover(hold, click) + go * ramp(click, .4, 1));
  const look = go * (1 - .45 * over);
  const time = t % P;
  // A beat may start before the seam or run past it into the next lap.
  const beat = (a: number, b: number, c: number) => live * (pulse(time - P, a, b, c) + pulse(time, a, b, c) + pulse(time + P, a, b, c));
  const swing = (n: number, phase = 0) => live * wave(t, P / n, phase);
  const tap = (a: number, b: number, c: number) => go * pulse(click, a, b, c);
  return { go, live, time, lean: near * look, gx: x * look, gy: y * look, beat, swing, tap };
}

// Lucide's dog-eared sheet. The sides can draw in and the right edge can bow out in two places, top bump first.
function sheet(l = 4, r = 20, top = 0, low = 0) {
  return `M${f(l + 2)} 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2H${f(r - 6)}a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 ${f(r)} 8`
    + `C${f(r + top)} 12 ${f(r + low)} 16 ${f(r)} 20a2 2 0 0 1-2 2z`;
}

// The dog-ear. Positive k slides its inner corner up the crease until it lies flat, negative k curls it deeper.
function fold(k: number, r = 20) {
  return `M${f(r - 6)} 2L${f(r - 6 + k)} ${f(7 - k)}a1 1 0 0 0 1 1L${f(r)} 8`;
}

// Two hands from one hub. Angles run clockwise from twelve.
function hands(cx: number, cy: number, a: number, la: number, b: number, lb: number) {
  return `M${f(cx + la * Math.sin(a * rad))} ${f(cy - la * Math.cos(a * rad))}L${f(cx)} ${f(cy)}`
    + `L${f(cx + lb * Math.sin(b * rad))} ${f(cy - lb * Math.cos(b * rad))}`;
}

// The storm cloud rewinds its notes. The arrow reels back counterclockwise with its tip ahead, the lobes puff after it one by one.
export const CloudBackup: Drawing = root => {
  // The outline is split on its flat seam so each lobe can puff about its own centre.
  const right = path(root, "M21 15.251A4.5 4.5 0 0 0 17.5 8h-.9");
  const left = path(root, "M16.6 8h-.89A7 7 0 1 0 3 13.607");
  const arrow = part(root, "g");
  path(arrow, "M8 19a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5 4.82 4.82 0 0 0-3.41 1.41L7 15");
  const corner = path(arrow, "M7 11v4h4");
  return p => {
    const { hold } = p;
    const { live, time, lean, gx, gy, beat, swing, tap } = cue(p, 2.4);
    // Three quick notches back to the first page, then one long spring forward past home and a settle.
    const notches = [0, .3, .6];
    const reel = notches.reduce((n, s) => n + ramp(time, s, s + .13), 0) / 3 - ramp(time, .95, 1.4) - .15 * pulse(time, 1.3, 1.5, 1.85);
    const wind = live * reel;
    const lead = notches.reduce((n, s) => n + beat(s - .06, s + .04, s + .2), 0) - .7 * beat(.9, 1.05, 1.3);
    const puffR = beat(.1, .22, .45) + beat(.4, .52, .75) + beat(1.35, 1.55, 1.85) + .6 * beat(1.85, 2.05, 2.35);
    const puffL = beat(.22, .36, .6) + beat(.52, .66, .9) + beat(1.55, 1.78, 2.1) + beat(2, 2.2, 2.5);
    const unwind = tap(0, .2, .55) - .25 * tap(.5, .7, .92);
    const billowR = tap(.06, .24, .55), billowL = tap(.16, .36, .7);
    pose(arrow, { cx: 12.5, cy: 16, x: .6 * gx, y: .35 * Math.min(0, gy) + .6 * Math.max(0, gy) + .3 * lean,
      turn: -80 * p.over * reel * (1 - .55 * hold - .7 * unwind) - 5 * lean - 28 * hold + 26 * unwind,
      sx: 1 - .16 * Math.min(1, 3 * wind) - .2 * hold + .04 * unwind });
    // The arrowhead tugs back about its hinge on the arc end and stretches ahead before each notch, so it never leaves the curve.
    pose(corner, { cx: 7, cy: 15, turn: 12 * lean + 10 * lead + 14 * hold + 10 * unwind, sx: 1 + .22 * lead - .1 * lean });
    pose(right, { cx: 17.5, cy: 12.5, x: .35 * gx, y: .3 * gy, sx: 1 + .1 * puffR + .1 * billowR - .04 * hold });
    pose(left, { cx: 9, cy: 10, x: .35 * gx, y: .3 * gy, sx: 1 + .07 * puffL + .08 * billowL - .03 * hold });
    // The cloud drifts against each notch and rides back on the spring.
    pose(root, { cx: 12, cy: 14, turn: 3 * wind + 1.5 * swing(1, .3), x: -.6 * wind + .3 * swing(2, .1), y: .4 * swing(2, .35) });
  };
};

// The late clerk checks his dial. The minute hand ticks four times and sweeps home, the rim swells and the dog-ear flicks on every tick.
export const FileClock: Drawing = root => {
  const page = path(root, "");
  const ear = path(root, "");
  const face = part(root, "circle", { cx: 7, cy: 17, r: 5 });
  const hand = path(root, "");
  return p => {
    const { hold } = p;
    const { live, time, lean, gx, gy, beat, tap } = cue(p, 2);
    const ticks = [.08, .42, .76, 1.1];
    const step = ticks.reduce((n, s) => n + ramp(time, s, s + .07), 0) - 4 * ramp(time, 1.4, 1.9);
    const kick = ticks.reduce((n, s) => n + beat(s + .02, s + .1, s + .3), 0);
    const sweep = beat(1.38, 1.65, 1.98);
    // After the sweep the dial jolts up and settles, the clerk glancing at it once more.
    const jolt = beat(1.5, 1.68, 1.9) - .5 * beat(1.82, 1.94, 2.1);
    const leap = tap(0, .18, .6) - .2 * tap(.55, .72, .9);
    const flap = tap(.04, .16, .36) - .6 * tap(.3, .48, .7);
    const r = 5 + .35 * kick + .3 * sweep - .45 * hold + .3 * leap;
    const cx = 7 + .8 * gx - .4 * lean + .4 * sweep, cy = 17 + .6 * Math.min(0, gy) + .25 * Math.max(0, gy) - .4 * lean - .9 * jolt;
    set(face, { cx: f(cx), cy: f(cy), r: f(r) });
    // The minute hand jumps toward you. Under pressure both hands close on one shared angle from the side
    // they already sit on, so they pin together without crossing, and the longer minute tip still shows.
    const m0 = 30 * live * step + 28 * lean + 35 * gx + 150 * leap;
    const h0 = 122 + 10 * live * step + 8 * lean + 40 * leap;
    const pin = (m0 + h0) / 2, side = 4 * Math.tanh((h0 - m0) / 20);
    const m = m0 + (pin - side - m0) * hold, h = h0 + (pin + side - h0) * hold;
    set(hand, { d: hands(cx, cy + .2, m, 1.7 * (1 + .15 * hold) + .3 * leap, h, 1.18 * (1 - .2 * hold)) });
    set(ear, { d: fold(1.5 * kick + 1.3 * sweep - .8 * jolt + .5 * lean - .7 * hold + 2 * flap) });
    // The open ends of the page give way while the dial swells.
    const e = .5 * kick + .6 * sweep + .4 * hold + .3 * lean;
    set(page, { d: `M${f(14.5 + e)} 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v${f(4.512 - e)}` });
  };
};

// The misfiled love note. The heart beats lub-dub with one lobe swelling after the other, the page leans in and the dog-ear curls shyly.
export const FileHeart: Drawing = root => {
  const page = path(root, "");
  const ear = path(root, "");
  const heart = path(root, "");
  return p => {
    const { hold } = p;
    const { lean, gx, gy, beat, swing, tap } = cue(p, 1.6);
    const lub = beat(0, .1, .28) + .7 * beat(.78, .88, 1.06);
    const dub = beat(.16, .26, .44) + .7 * beat(.94, 1.04, 1.22);
    const shy = beat(.3, .7, 1.2) + .5 * beat(1.15, 1.4, 1.7);
    const lean2 = beat(.4, .85, 1.5);
    const bloom = tap(0, .18, .48) - .3 * tap(.42, .6, .85);
    const wave2 = tap(.08, .2, 1) * wave(p.click, .3);
    // Arc radii only grow past half the chord, so each lobe swells and never folds.
    const rl = 2.25 + .45 * lub + .15 * lean, rr = 2.25 + .45 * dub + .15 * lean;
    set(heart, { d: `M3.62 18.8A${f(rl)} ${f(rl)} 0 1 1 7 15.836a${f(rr)} ${f(rr)} 0 1 1 3.38 2.966l-2.626 2.856a1 1 0 0 1-1.507 0z` });
    pose(heart, { cx: 7, cy: 21, x: .6 * gx, y: .5 * Math.min(0, gy) + .2 * Math.max(0, gy) - .3 * lean,
      turn: 6 * gx + 5 * swing(1, .1) - 6 * bloom, sx: 1 + .05 * (lub + dub) - .2 * hold + .2 * bloom });
    // Both open ends of the page reach toward the heart and draw back when it is squeezed.
    const reach = .55 * lean2 + .3 * lean - .4 * hold + .5 * bloom;
    const give = 13 - .8 * reach + 1.1 * Math.max(0, gx);
    const top = 7 - .5 * (lub + dub) - .8 * Math.max(0, gx) - .6 * Math.abs(gy) - .4 * lean - 1.2 * bloom;
    set(page, { d: `M${f(give)} 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v${f(top)}` });
    set(ear, { d: fold(-1.1 * shy + .4 * lean + 1.8 * wave2 + .8 * bloom) });
    const swoon = beat(1.1, 1.35, 1.75);
    pose(root, { cx: 12, cy: 22, turn: -3 * lean2 - 3.5 * swoon + 1.5 * swing(1, .4), y: -.5 * (lub + dub) + .3 * swing(2, .2) });
  };
};

// The notary tests the padlock. The shackle tugs up and thuds down, the body shakes its head, the page pulls tight and the dog-ear peeks.
export const FileLock: Drawing = root => {
  const page = path(root, "");
  const ear = path(root, "");
  const lock = part(root, "g");
  const shackle = path(lock, "");
  const body = part(lock, "rect", { width: 8, height: 5, x: 3, y: 17, rx: 1 });
  return p => {
    const { hold, click } = p;
    const { lean, gx, gy, beat, tap } = cue(p, 2.2);
    const tug = beat(0, .22, .38) + .85 * beat(1.2, 1.4, 1.56);
    const thud = beat(.34, .42, .62) + .8 * beat(1.52, 1.6, 1.8);
    const no = beat(.42, .6, 1.15) * wave(p.t, 2.2 / 9) + .8 * beat(1.58, 1.8, 2.3) * wave(p.t, 2.2 / 8);
    const peek = beat(.2, .55, 1) + .8 * beat(1.35, 1.65, 2.1);
    const tight = beat(.4, .8, 1.35) + .8 * beat(1.55, 1.85, 2.3);
    // Between the two tests he bites the body, squashing it and seating the shackle.
    const bite = beat(.9, 1.06, 1.26);
    const drop = tap(0, .1, .3) - .35 * tap(.26, .42, .62);
    const snap = tap(.04, .14, .4);
    // The right leg lifts out of the body while the left stays seated.
    const lift = 1.3 * tug + .35 * lean - .7 * hold - .4 * drop - .6 * bite;
    set(shackle, { d: `M9 ${f(17 - Math.max(0, lift))}V${f(15 - lift)}a2 2 0 0 0-4 0V17` });
    pose(shackle, { cx: 7, cy: 17, turn: 10 * gx * (1 - hold) });
    pose(body, { cx: 7, cy: 19.5, sy: 1 - .1 * hold - .08 * thud - .1 * drop - .16 * bite, sx: 1 + .04 * hold + .1 * bite });
    pose(lock, { cx: 7, cy: 22, x: .8 * gx + .35 * no, y: .6 * Math.min(0, gy) + .2 * Math.max(0, gy) + .3 * thud + .6 * drop + .3 * bite,
      turn: 9 * no - 6 * bite + 4 * tap(.1, .2, 1) * wave(click, .28) });
    const e = .7 * tight + .3 * lean + .5 * hold + .4 * drop + .8 * Math.max(0, gy);
    set(page, { d: `M4 ${f(9.8 + .3 * e - .9 * Math.max(0, lift))}V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h${f(-3 - e)}` });
    pose(root, { cx: 12, cy: 22, turn: 2.5 * no - 2 * tug + 1.5 * bite + 2 * gx, x: .3 * gx, y: .35 * thud + .3 * tug + .4 * gy });
    set(ear, { d: fold(-1.2 * peek - .3 * lean - .9 * Math.max(0, gy) - .5 * hold + 1.6 * snap) });
  };
};

// The stationmaster trims one sentence. The dash wipes away from its right end, the sheet slims and droops, then a shorter dash springs back.
export const FileMinus: Drawing = root => {
  const page = path(root, "");
  const ear = path(root, "");
  const dash = path(root, "");
  return p => {
    const { hold, t } = p;
    const { live, time, lean, gx, gy, beat, swing, tap } = cue(p, 2.6);
    // A slow wipe, a quick regrowth that stops short, then the last of the line eases back in.
    const wipe = ramp(time, .05, .9) - .75 * ramp(time, 1, 1.2) - .25 * ramp(time, 1.75, 2.5);
    const rub = beat(-.05, .25, 1) * wave(t, .2);
    const slim = beat(.05, .5, 1.4);
    const droop = beat(.6, 1.15, 1.75) - .4 * beat(1.32, 1.5, 1.8);
    // He rereads the shorter line in three glances, the dash hopping along under his eye, then the sheet tips back.
    const reread = live * ([1.5, 1.72, 1.94].reduce((n, s) => n + ramp(time, s, s + .1), 0) / 3 - ramp(time, 2.18, 2.36));
    const glance = [1.5, 1.72, 1.94].reduce((n, s) => n + beat(s, s + .06, s + .2), 0);
    // Satisfied, he nods the sheet once before reading it again.
    const nod = beat(2.2, 2.36, 2.62) - .5 * beat(2.45, 2.6, 2.8);
    const stretch = tap(0, .16, .45) - .3 * tap(.4, .6, .85);
    const perk = tap(.06, .2, .5);
    const a = 9 + .25 * lean - .4 * stretch + .2 * live * ramp(time, 1, 1.2) * (1 - ramp(time, 1.75, 2.5));
    const b = 15 - 1.1 * lean - 3.3 * live * wipe + .6 * rub + .6 * stretch;
    // Pressure squeezes the dash to a dot on the way in, then lets it hold as a short, tight minus.
    const mid = (a + b) / 2 + (12 - (a + b) / 2) * hold;
    const half = (b - a) / 2 + (.04 - (b - a) / 2) * ramp(hold, 0, .62) + 1.35 * ramp(hold, .62, 1);
    set(dash, { d: `M${f(mid - half)} 15H${f(mid + half)}` });
    pose(dash, { x: .9 * gx + 1.4 * reread, y: .9 * gy + .3 * hold - .3 * reread });
    const s = .65 * slim + .3 * hold;
    set(page, { d: sheet(4 + s, 20 - s) });
    set(ear, { d: fold(-1.1 * droop + 1.1 * reread + .5 * rub - .3 * lean - .4 * hold + 1.6 * perk, 20 - s) });
    const tip = { cx: 12, cy: 22, x: .2 * gx, y: .2 * gy, turn: 3 * reread };
    // The sheet sits up with a start when the shorter dash springs back.
    const start = beat(.85, .98, 1.3);
    pose(root, { cx: 12, cy: 22, turn: 2.6 * swing(1, .1) - 2 * slim + 3 * start - 3 * nod + 2 * glance + 2.5 * gx, x: .4 * swing(2, .3) + .4 * gx, y: .5 * droop - .6 * start + .5 * nod - .3 * glance + .35 * gy });
    pose(page, tip);
    pose(ear, tip);
  };
};

// The sailor's reel. The triangle pushes forward twice, the right edge ripples outward after each push, the dog-ear taps time and the reel rewinds.
export const FilePlay: Drawing = root => {
  const page = path(root, "");
  const ear = path(root, "");
  const play = path(root, "M15.033 13.44a.647.647 0 0 1 0 1.12l-4.065 2.352a.645.645 0 0 1-.968-.56v-4.704a.645.645 0 0 1 .967-.56z");
  return p => {
    const { hold } = p;
    const { lean, gx, gy, beat, swing, tap } = cue(p, 1.8);
    const push = beat(0, .12, .34) + beat(.44, .56, .8);
    const rewind = beat(.92, 1.14, 1.6);
    const spin = beat(.95, 1.12, 1.4);
    const tapTime = beat(.06, .14, .3) + beat(.5, .58, .74) + .6 * beat(1.3, 1.38, 1.52) + .6 * beat(1.56, 1.64, 1.8);
    const rippleTop = beat(.06, .2, .46) + beat(.5, .64, .9), rippleLow = beat(.14, .3, .58) + beat(.58, .74, 1.02);
    const shoot = tap(0, .14, .4) - .3 * tap(.36, .54, .8);
    const bounce = tap(.08, .2, .42) - .5 * tap(.36, .5, .7);
    pose(play, { cx: 12.5, cy: 14, x: .6 * lean + .4 * gx + 1 * push - 1.5 * rewind - 1 * hold + 1.5 * shoot, y: .9 * gy,
      turn: -14 * spin + 10 * gy, sx: 1 + .08 * push - .16 * hold + .1 * shoot, sy: 1 + .08 * push - .16 * hold - .05 * shoot });
    set(page, { d: sheet(4, 20, .9 * rippleTop + .2 * lean + .9 * shoot - .3 * hold, .9 * rippleLow + .6 * shoot - .3 * hold) });
    pose(root, { cx: 12, cy: 22, turn: 2.5 * swing(2, .15) + 2 * push - 3 * rewind + 2.5 * gx, x: .4 * gx, y: .4 * tapTime + .35 * gy });
    set(ear, { d: fold(1.2 * tapTime + .3 * lean - .9 * gx - .4 * hold + 1.8 * bounce) });
  };
};

const BRACKETS = [
  ["M16 14a2 2 0 0 0-2 2", -1, -1], ["M20 14a2 2 0 0 1 2 2", 1, -1],
  ["M20 22a2 2 0 0 0 2-2", 1, 1], ["M16 22a2 2 0 0 1-2-2", -1, 1],
] as const;

// The customs officer squints through her lens. The four corners close in one at a time clockwise, the page shrinks back from the frame, then all widen together.
export const FileScan: Drawing = root => {
  const page = path(root, "");
  const ear = path(root, "");
  const lens = part(root, "g");
  const corners = BRACKETS.map(([d]) => path(lens, d));
  return p => {
    const { hold } = p;
    const { live, time, lean, gx, gy, beat, swing, tap } = cue(p, 2.4);
    const close = [0, .3, .6, .9].map(s => ramp(time, s, s + .24) - ramp(time, 1.45, 1.8) - .3 * pulse(time, 1.7, 1.95, 2.3));
    const squint = beat(1.12, 1.24, 1.42);
    const sweep = beat(1.75, 1.98, 2.2) - beat(2.05, 2.28, 2.5);
    const spring = tap(0, .14, .42) - .3 * tap(.38, .56, .8);
    const peek = tap(.08, .22, .5);
    corners.forEach((node, i) => {
      const [, sx, sy] = BRACKETS[i];
      const bite = beat(.3 * i + .16, .3 * i + .26, .3 * i + .42);
      const d = .45 * live * close[i] + .3 * bite + .1 * squint + .15 * lean + 1 * hold - .9 * spring;
      pose(node, { x: -sx * d, y: -sy * d });
    });
    const sum = live * close.reduce((n, c) => n + c, 0) / 4;
    const into = [0, .3, .6, .9].reduce((n, s, i) => n + (i < 2 ? 1 : -1) * beat(s, s + .14, s + .36), 0);
    pose(root, { cx: 12, cy: 22, turn: 2.5 * into + 1.5 * swing(1, .2) + 2 * gx, x: .3 * gx, y: .4 * gy + .5 * squint - .4 * beat(1.45, 1.65, 1.95) + .3 * swing(2, .4) });
    pose(lens, { x: .8 * gx - 1.1 * sweep, y: .6 * Math.min(0, gy) + .3 * Math.max(0, gy) });
    // The page's open ends shy away from the frame as it widens or drifts toward them.
    const back = .6 * Math.max(0, -sum) + .5 * spring + .25 * Math.max(0, -gx) + .3 * Math.max(0, -gy);
    set(page, { d: `M20 ${f(10 - back)}V8a2.4 2.4 0 0 0-.706-1.704l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h${f(4.35 - back)}` });
    set(ear, { d: fold(1.5 * sum + .4 * lean + .6 * hold + 1.8 * peek - .5 * squint) });
  };
};

// The postman follows the forwarding slip. The tail draws out of the page, the chevron slides along it and points, the dog-ear leans after.
export const FileSymlink: Drawing = root => {
  const page = path(root, "");
  const ear = path(root, "");
  const chevron = path(root, "");
  return p => {
    const { hold, click, t } = p;
    const { lean, gx, gy, beat, swing, tap } = cue(p, 2);
    const wind = beat(-.05, .1, .2);
    const out = beat(.12, .5, 1.35);
    // Back at the page he checks the slip and sets off a second time, shorter.
    const again = beat(1.45, 1.7, 2.05);
    const point = beat(.5, .72, 1.05) * wave(t, .3, .1);
    const follow = beat(.3, .8, 1.5);
    const whip = beat(1.25, 1.5, 2) * wave(t, .4);
    const dart = tap(0, .14, .42) - .2 * tap(.38, .55, .8);
    const crack = tap(.08, .2, 1) * wave(click, .26);
    const d = -.6 * wind + 3.1 * out + 1.4 * again + .5 * lean - 1.4 * hold + 2.7 * dart + .8 * gx;
    const tipX = 13 + d, tipY = 15 + .8 * gy;
    const sag = 1.1 * whip + 1.2 * crack - .3 * hold;
    set(page, { d: `M4 11V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2`
      + `Q${f((6 + tipX) / 2)} ${f(15 + sag)} ${f(tipX)} ${f(tipY)}` });
    // Pointing harder narrows the chevron. Pressure folds its arms in.
    const reach = 3 + .5 * lean + .4 * out - .4 * hold + .5 * dart, spread = 3 - .45 * lean - .35 * out - .6 * hold;
    set(chevron, { d: `M${f(tipX - reach)} ${f(tipY + spread)}L${f(tipX)} ${f(tipY)}L${f(tipX - reach)} ${f(tipY - spread)}` });
    pose(chevron, { cx: tipX, cy: tipY, turn: 9 * point + 5 * gy * (1 - hold) });
    pose(root, { cx: 12, cy: 22, turn: 3 * out + 2 * again - 1.5 * wind + 1.2 * swing(2, .3) + 2.5 * gx, x: .4 * follow + .4 * gx, y: .4 * swing(1, .6) + .5 * gy });
    set(ear, { d: fold(1.4 * follow + .8 * again + .4 * lean - .3 * hold + 1.5 * dart) });
  };
};

// The sign painter balances his capital. The top bar seesaws with the serifs dipping in turn, the stem stretches tall and the foot slides to keep it upright.
export const FileType: Drawing = root => {
  const page = path(root, "");
  const ear = path(root, "");
  const letter = part(root, "g");
  const foot = path(letter, "");
  const stem = path(letter, "");
  const bar = path(letter, "");
  return p => {
    const { hold, click } = p;
    const { live, lean, gx, gy, swing, tap } = cue(p, 2.2);
    const tilt = 12 * swing(2) + 9 * gx * (1 - .5 * hold);
    const dipR = live * Math.max(0, wave(p.t, 1.1, -.08)), dipL = live * Math.max(0, -wave(p.t, 1.1, -.08));
    const tall = live * (.5 + .5 * wave(p.t, .55, .25));
    const stand = tap(0, .18, .5) - .3 * tap(.45, .65, .9);
    const flick = tap(.1, .2, 1) * wave(click, .25);
    const s = 1.3 * tall + .3 * lean - .7 * gy - 1.2 * hold + 1.3 * stand;
    const w = .8 * hold - .2 * tall;
    const sl = .5 + .75 * dipL + .6 * Math.max(0, flick), sr = .5 + .75 * dipR + .6 * Math.max(0, -flick);
    set(bar, { d: `M${f(9 - w)} ${f(12.5 + sl)}V12.5a.5.5 0 0 1 .5-.5H${f(14.5 + w)}a.5.5 0 0 1 .5.5V${f(12.5 + sr)}` });
    pose(bar, { cx: 12, cy: 12, y: -s, turn: tilt });
    set(stem, { d: `M12 ${f(12 - s)}V18` });
    const slide = -1.1 * swing(2, -.12) - .4 * gx;
    set(foot, { d: `M${f(11 - .5 * hold + slide)} 18H${f(13 + .5 * hold + slide)}` });
    pose(letter, { x: .8 * gx, y: .4 * gy });
    // The sheet sways with the bar and the dog-ear rises as the letter stretches.
    set(page, { d: sheet(4, 20, .35 * tilt / 10, .2 * tilt / 10) });
    pose(root, { cx: 12, cy: 22, turn: -2.6 * swing(2, .1) + 2.5 * gx, x: .4 * gx, y: -.6 * (tall - .5 * live) + .4 * gy });
    set(ear, { d: fold(.9 * tall + .3 * lean - .4 * hold + 1.4 * stand) });
  };
};

// The dispatch rides the pneumatic tube. The arrow crouches, its stem stretches up, the head spreads then narrows, and the sheet and dog-ear flutter in the draught.
export const FileUp: Drawing = root => {
  const page = path(root, "");
  const ear = path(root, "");
  const arrow = part(root, "g");
  const stem = path(arrow, "");
  const head = path(arrow, "");
  return p => {
    const { hold, t, click } = p;
    const { lean, gx, gy, beat, tap } = cue(p, 1.7);
    const crouch = beat(-.1, .06, .18);
    const stretch = beat(.12, .42, 1);
    // A second, smaller gulp of air lifts the whole arrow before the tube opens again.
    const gulp = beat(1.05, 1.35, 1.72);
    const spread = beat(.22, .38, .56), narrow = beat(.5, .7, 1);
    const tail = beat(.36, .72, 1.2);
    const draught = beat(.3, .8, 1.85) * wave(t, 1.7 / 6);
    const flutter = beat(.3, .8, 1.85) * (.5 + .5 * wave(t, 1.7 / 6, .1));
    const suck = beat(.3, .6, 1.2);
    const whoosh = tap(0, .14, .42) - .25 * tap(.38, .56, .8);
    const flap = tap(.06, .18, 1) * (.5 + .5 * wave(click, .24));
    const tip = 12 + .6 * crouch - 2.1 * stretch - .7 * lean + 1.8 * hold;
    const end = 18 - 1.2 * tail + .2 * hold;
    const w = 3 + .5 * gulp + .8 * spread - .7 * narrow + .8 * Math.max(0, gy) + .4 * hold - .5 * whoosh;
    const h = 3 - .6 * spread + .6 * narrow - .6 * Math.max(0, gy) - .8 * hold + .4 * whoosh;
    set(stem, { d: `M12 ${f(tip)}V${f(end)}` });
    set(head, { d: `M${f(12 - w)} ${f(tip + h)}L12 ${f(tip)}L${f(12 + w)} ${f(tip + h)}` });
    pose(arrow, { x: .8 * gx, y: .5 * Math.min(0, gy) + .5 * Math.max(0, gy) - 1.2 * gulp - 2.6 * whoosh });
    const s = .35 * suck;
    pose(root, { cx: 12, cy: 2, x: .4 * gx, y: -.6 * stretch + .5 * crouch - .5 * gulp + .4 * gy, sy: 1 + .03 * stretch, turn: 1.5 * draught - 2.5 * gx });
    set(page, { d: sheet(4 + s, 20 - s, .4 * draught, -.3 * draught) });
    set(ear, { d: fold(1.4 * flutter + .5 * suck + .3 * lean - .4 * hold + 1.6 * flap + .8 * whoosh, 20 - s) });
  };
};
