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
  // A stepped climb that reaches 1 at `end`, for ticks and stairs.
  const rise = (a: number, b: number) => live * ramp(time, a, b);
  return { free, live, time, beat, swing, tap, rise, gx: x * free, gy: y * free, shy: near * free };
}

// Soft limits keep a moving end clear of the frame without a hard stop.
const floor = (v: number, lo: number, k = .8) => v >= lo + k ? v : lo + k * k / (2 * k - v + lo);
const ceil = (v: number, hi: number, k = .8) => -floor(-v, -hi, k);

// The page corner lifts along its diagonal and lands flat again.
const fold = (d: number) => `M14 2L${f(14 + d)} ${f(7 - d)}a1 1 0 0 0 1 1L20 8`;

// He pats the keg and listens. The band sloshes, the lid rocks after it, the page leans in.
export const FileDatabase: Drawing = root => {
  const page = part(root, "g");
  const sheet = path(page, "");
  const corner = path(page, fold(0));
  const keg = part(root, "g");
  const sides = path(keg, "");
  const band = path(keg, "");
  const lid = part(keg, "ellipse", { cx: 7, cy: 12, rx: 5, ry: 2 });
  return state => {
    const { hold, over } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const slosh = swing(1) + .47 * swing(2, .2);
    const pop = tap(0, .14, .4) - .35 * tap(.34, .52, .78), settle = tap(.12, .3, .52) - .55 * tap(.42, .6, .82) + .25 * tap(.7, .84, .98);
    // Lid rises on the side you come from and rocks a beat behind the liquid.
    const rock = -11 * gx * (1 - .72 * over) + 9 * swing(1, .32) + 4 * beat(.9, 1.05, 1.3) + 9 * settle;
    const lidY = 12 + .35 * gy - .5 * pop - 1.33 * (shy - Math.abs(gx)) * (1 - over);
    const lift = 10 * Math.sin(rock * Math.PI / 180);
    const leftY = lidY - Math.max(0, lift), rightY = lidY + Math.min(0, lift);
    set(sides, { d: `M12 ${f(rightY)}V20a5 2 0 0 1-10 0V${f(leftY)}` });
    set(sheet, { d: `M4 ${f(6.3 - .8 * Math.max(0, 12 - leftY))}V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-2.43` });
    set(lid, { cy: f(lidY) });
    pose(lid, { cx: rock > 0 ? 12 : 2, cy: lidY, turn: rock });
    const by = ceil(floor(16 + .5 * gy + 1.1 * slosh - 1.7 * pop, lidY + 3.3, .5), 16.9, .4);
    const lean = .89 * swing(1, .12) + .2 * gx;
    set(band, { d: `M12 ${f(by - lean)}A5 2 0 0 1 2 ${f(by + lean)}` });
    // The bottom rocks under the slosh before the page bends down to listen.
    pose(keg, { cx: 7, cy: 22, turn: 4.2 * swing(2, -.1), x: .4 * gx, sy: 1 - .13 * hold + .03 * pop, sx: 1 + .05 * hold });
    set(corner, { d: fold(.5 * beat(1.05, 1.2, 1.45) + .4 * shy * (1 - over) + .5 * tap(.2, .36, .6)) });
    pose(page, { cx: 18, cy: 22, turn: -3 * swing(1, .45) - 1.2 * beat(.95, 1.15, 1.5) - 1.2 * hold + 1.5 * pop, x: .2 * gx });
  };
};

// The zero rolls onto its side, the one hops in reply, and they trade bounces down the count.
export const FileDigit: Drawing = root => {
  const page = part(root, "g");
  path(page, "M4 12V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2");
  const corner = path(page, fold(0));
  const one = part(root, "g");
  const flag = path(one, "");
  path(one, "M10 22h4");
  const zero = part(root, "rect", { x: 2, y: 16, width: 4, height: 6, rx: 2 });
  return state => {
    const { hold } = state;
    const { time, beat, swing, tap, gx, gy, shy } = cue(state, 2.4);
    const roll = state.over * (1 - .26 * hold) * (ramp(time, 0, .42) - ramp(time, 1.05, 1.5));
    const land = beat(.34, .48, .68) + beat(1.4, 1.55, 1.75);
    const reply = beat(.45, .68, .95) + .75 * beat(1.55, 1.78, 2.05);
    const bounce = beat(1.9, 2.1, 2.42);
    const jump = tap(0, .14, .42) - .2 * tap(.38, .55, .8);
    const wobble = tap(.04, .18, .36) - .65 * tap(.3, .46, .64) + .3 * tap(.56, .72, .9);
    // Rolling about the near corner lifts the centre mid-turn, then it rests on its side.
    const lift = .55 * Math.sin(Math.PI * roll);
    pose(zero, { cx: 4, cy: 19, turn: 90 * roll + 14 * wobble + 5 * swing(1, .1), x: .15 * roll + .35 * gx + .7 * hold,
      y: roll - lift - .5 * land - .9 * bounce + .3 * gy, sx: 1 - .06 * hold, sy: 1 - .12 * hold });
    const count = shy * (1 - state.over);
    const tall = 1.2 * shy + 1.7 * count + .5 * reply;
    set(flag, { d: `M10 ${f(16 - tall)}h2v${f(6 + tall)}` });
    pose(one, { cx: 12, cy: 22, x: .45 * gx + .5 * roll - .6 * hold, y: ceil(.4 * gy, .4, .3) - 1.3 * reply - 2.2 * jump,
      turn: -8 * count + 4 * swing(1, .35) - 6 * land, sy: 1 - .12 * hold + .06 * reply, sx: 1 + .05 * hold });
    const knock = beat(.6, .7, .86) + beat(1.68, 1.78, 1.94);
    set(corner, { d: fold(.95 * count + .45 * knock + .3 * tap(.1, .26, .5)) });
    pose(page, { cx: 4, cy: 12, y: .3 * knock + .4 * hold - .5 * jump, turn: .6 * knock });
  };
};

// The suggestion box swallows each slip. The lips gape, the arrow slides in, the side gulps shut.
export const FileInput: Drawing = root => {
  const page = part(root, "g");
  path(page, "M14 2v5a1 1 0 0 0 1 1h5");
  const wall = path(page, "");
  const shaft = path(root, "");
  const head = path(root, "");
  return state => {
    const { hold, over } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2);
    const slide = beat(0, .5, 1.15), back = beat(.85, 1.45, 2.05), smack = beat(1.1, 1.4, 1.8);
    const open = beat(-.05, .28, .62), swallow = beat(.5, .74, 1.05);
    const dart = tap(0, .12, .36), burp = tap(.18, .34, .6) - .3 * tap(.52, .68, .9);
    // Carry the lodged depth as pressure falls so the first release frames also move inward.
    const lodged = (1 - hold - carryHover(hold, state.click)) * (1 - ramp(state.click, .12, .36));
    const offer = shy * (1 - over);
    const gaze = (.54 * shy + 1.05 * offer + .5 * gx) * (1 - lodged);
    const s = gaze + 2.6 * slide - 1.8 * back + 2.7 * (hold + lodged) + 2.1 * dart;
    const tip = 12 + s, tail = floor(4 + .7 * s - .2 * swing(1, .2), 2.2, .5), y = 15 + .5 * gy + .25 * swing(1, .4) - .8 * back + .4 * smack;
    set(shaft, { d: `M${f(tail)} ${f(y)}H${f(tip)}` });
    const reach = 3 - .5 * hold + .4 * slide - .5 * back;
    set(head, { d: `M${f(tip - reach)} ${f(y + 3)}L${f(tip)} ${f(y)}L${f(tip - reach)} ${f(y - 3)}` });
    // The gap's lips flare outward when it gapes and press together when it swallows.
    const gape = .55 * open - .45 * swallow + .5 * smack - .4 * hold + .55 * burp + .2 * shy + .45 * offer, lip = .8 * Math.max(0, gape) + .5 * burp + .4 * offer;
    set(wall, { d: `M${f(4 - lip)} ${f(11 - gape)}L${f(4 - .65 * offer)} 9V4a2 2 0 0 1 2-2H14a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2L${f(4 - lip)} ${f(19 + gape)}` });
    pose(page, { cx: 20, cy: 15, sx: 1 + .03 * swallow + .04 * burp - .03 * smack, sy: 1 - .02 * swallow + .03 * burp + .03 * smack, x: .2 * gx });
  };
};

// The key practises its turn on a string. The bow swings, the tooth flicks late, the page sways away.
export const FileKey: Drawing = root => {
  const page = part(root, "g");
  path(page, "M14 2v5a1 1 0 0 0 1 1h5");
  const sheet = path(page, "");
  const key = part(root, "g");
  const stem = path(key, "");
  const tooth = path(key, "M4 14h2");
  part(key, "circle", { cx: 4, cy: 20, r: 2 });
  return state => {
    const { hold, over } = state;
    const { live, beat, swing, tap, gx, gy, shy } = cue(state, 2);
    const bounce = tap(0, .14, .4) - .25 * tap(.36, .55, .8);
    const click = tap(.1, .2, .32) - .55 * tap(.28, .4, .56) + .2 * tap(.5, .62, .76);
    // Bow travel, rightward into the page. The outward side has less room before the frame.
    const dangle = shy * (1 - over);
    const out = ceil(floor(.6 * live + 1.5 * swing(1) - .3 * shy - 1.15 * dangle + .5 * gx, -1.1, .5), 1.6, .5) * (1 - hold);
    const turn = -out / 8.5 * 57.3;
    const taut = 1.2 * hold;
    set(stem, { d: `M4 ${f(12 - taut)}v${f(6 + taut)}` });
    pose(tooth, { cx: 4, cy: 14, turn: -34 * swing(1, -.19) - 32 * click + 12 * (beat(1.35, 1.52, 1.72) - beat(.35, .52, .72)) - 25 * dangle - (14 - 8 * over) * gx });
    const lift = beat(.24, .5, .72) + beat(1.24, 1.5, 1.72);
    pose(key, { cx: 4, cy: 11.5, turn, y: -.8 * lift + .45 * gy + .35 * hold - 1.5 * bounce, sy: 1 + .02 * hold });
    // The page pivots about its foot. Its top keeps travelling as the bow turns.
    const counter = -4 * swing(1, -.16) + 1.35 * swing(3, -.1);
    set(sheet, { d: `M${f(9.65 + .55 * Math.max(0, out))} 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2V${f(8 - 1.1 * bounce - .7 * lift)}` });
    pose(page, { cx: 10, cy: 22, turn: counter + 2.55 * dangle - .8 * hold + 1.2 * bounce - 1.4 * gx, x: .1 * gx });
  };
};

// The carbon copy slips out under the door, peeks back once, and the page leans after it.
export const FileOutput: Drawing = root => {
  const page = part(root, "g");
  path(page, "M14 2v5a1 1 0 0 0 1 1h5");
  path(page, "M4 9.344V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2H6a2 2 0 0 1-1.821-1.172");
  const upper = path(root, "");
  const lower = path(root, "");
  return state => {
    const { hold, near, over, t } = state;
    const { live, beat, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const slip = beat(0, .55, 1.25), peek = beat(.85, 1.2, 1.7), drift = beat(1.5, 1.85, 2.3);
    const shoot = tap(0, .12, .36) - .2 * tap(.32, .5, .74), recoil = tap(.04, .18, .45) - .35 * tap(.38, .56, .82);
    const approach = shy * (1 - over);
    const sneak = approach + near * live * (1 - ramp(t, 0, .55));
    // Let the page lean after the arrow before picking up the return swing.
    const lean = approach + near * live * (1 - ramp(t, .32, .75));
    const sway = (1.6 * swing(1, .3) + 2 * beat(1.55, 1.95, 2.4)) * ramp(t, .3, .65);
    const tip = floor(4 - .56 * shy - 1.1 * sneak - .6 * gx - 2.4 * slip + .7 * peek - .4 * drift + 2.6 * hold - 2.4 * shoot, 1.7, .6);
    const tail = 12 - .4 * shy - .4 * gx - 1.7 * slip + .4 * peek + 2.2 * hold - 1.4 * tap(.06, .2, .46);
    // Peeking back turns the head on its tip: one wing swings forward, the other back.
    const look = .8 * peek - .3 * drift, wing = 3 + .45 * sneak - .5 * hold + .4 * shoot;
    // It hops a little on the walk home.
    const y = 15 + .3 * gy - .5 * drift;
    set(upper, { d: `M${f(tip + wing - look)} ${f(y - 3 + look)}L${f(tip)} ${f(y)}` });
    set(lower, { d: `M${f(tip + wing + look)} ${f(y + 3 + look)}L${f(tip)} ${f(y)}H${f(tail)}` });
    pose(page, { cx: 12, cy: 22, turn: -1.8 * lean - 2.4 * beat(.25, .75, 1.45) + sway + 2 * recoil - .8 * hold,
      x: .2 * gx + .7 * recoil, sx: 1 - .02 * hold });
  };
};

// The bottom form scoots out first, the middle fans after, and the front taps them square.
export const FileStack: Drawing = root => {
  const back = path(root, "M11 21a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1");
  const mid = path(root, "M16 16a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1");
  const front = path(root, "M21 6a2 2 0 0 0-.586-1.414l-2-2A2 2 0 0 0 17 2h-3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1z");
  return state => {
    const { hold, over } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const scoot = beat(0, .33, 1.24), fan = beat(.28, .79, 1.42);
    const reset = beat(1.55, 1.95, 2.5);
    const tuck = beat(1.74, 2.12, 2.53);
    const tip = beat(.02, .56, 1.42) - .8 * reset;
    const square = beat(1.15, 1.3, 1.5) + .6 * beat(1.45, 1.58, 1.78);
    const spring = tap(0, .14, .42) - .35 * tap(.36, .55, .8), restack = tap(.3, .5, .75);
    const peek = .8 * shy * (1 - .3 * over);
    pose(back, { cx: 7, cy: 17, x: floor(-peek - 1.5 * scoot + .3 * gx + .9 * hold - 1.4 * spring + .55 * reset, -1.25, .4),
      y: ceil(.5 * scoot + .25 * gy - .9 * hold + .3 * spring - .6 * reset, .5, .3), turn: -8 * tip - 3 * spring + 2 * square });
    pose(mid, { cx: 8, cy: 17, x: -.9 * fan + .4 * tuck + .45 * gx - .4 * spring + .4 * restack - .3 * square, y: 1.15 * fan - .35 * tuck + .45 * gy + .3 * square,
      turn: -8 * fan + 3.5 * tuck + 3 * swing(1, .14) });
    // The front sheet leads the gaze and knocks down-left twice to square the pile.
    const tapX = -.5 * square - .3 * restack;
    pose(front, { cx: 17, cy: 7, x: .85 * scoot + .95 * tuck + .6 * gx - .9 * hold + .7 * spring + tapX, y: floor(-.4 * fan - .65 * tuck + .6 * gy + .9 * hold - .7 * spring - tapX, -.7, .3),
      turn: 6 * scoot - 4 * square - 5 * beat(.38, .88, 1.4) + 3 * reset });
  };
};

// The telegraph wedge cannot sit still. The line blinks and stretches, the wedge taps at it for more.
export const FileTerminal: Drawing = root => {
  const page = part(root, "g");
  path(page, "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z");
  const corner = path(page, fold(0));
  const wedge = path(root, "");
  const line = path(root, "");
  return state => {
    const { hold, over } = state;
    const { beat, swing, tap, gx, gy, shy } = cue(state, 1.8);
    const stretch = beat(-.05, .28, .6), blink = beat(.55, .68, .86) + beat(1.42, 1.54, 1.72);
    const taps = beat(.88, .97, 1.1) + beat(1.1, 1.19, 1.34) + .5 * beat(1.62, 1.72, 1.86);
    const shot = tap(0, .12, .4) - .2 * tap(.35, .5, .75), nod = tap(.08, .22, .42) - .4 * tap(.36, .52, .75);
    // Give the nod room above the wire even if the pointer leaves during release.
    const ready = shy * (1 - over) * (1 - Math.max(0, nod, shot));
    const lean = .63 * shy + 1.35 * ready + .8 * taps + .5 * swing(1, .2);
    const wx = .55 * gx + .2 * shy + 1 * taps, wy = .6 * gy;
    // Squash and nod act on the wedge's back so the tip keeps pointing at the line.
    pose(wedge, { cx: 8, cy: 14 + wy, x: wx, turn: 7 * ready + 18 * nod - 3 * taps - 14 * stretch + 8 * blink, sy: 1 - .45 * hold + .1 * stretch });
    set(wedge, { d: `M8 ${f(16 + wy)}L${f(10 + lean)} ${f(14 + wy)}L8 ${f(12 + wy)}` });
    const len = Math.max(0, Math.min(6.4, 4 + 1.5 * stretch - 3.8 * blink - 1.4 * hold + 2.6 * shot + .3 * swing(1, .7)));
    const lx = 12 + 1.45 * ready + .6 * gx + .3 * taps;
    set(line, { d: `M${f(lx)} ${f(18 + .6 * gy - .25 * shy - .65 * ready + .25 * hold - .5 * stretch)}h${f(Math.min(len, 17 - lx))}` });
    set(corner, { d: fold(1.1 * ready + .9 * beat(.95, 1.03, 1.2) + .9 * beat(1.17, 1.25, 1.42) + .5 * beat(1.7, 1.78, 1.95) + .4 * tap(.15, .3, .55)) });
    // Each rap jolts the pad on its bottom edge. The stretch lets it rock back.
    pose(page, { cx: 12, cy: 22, turn: 1.8 * gx + 1.6 * swing(1, .1) - 1.4 * taps, x: .25 * gx, sy: 1 - .025 * taps });
  };
};

// The clock ticks loudly and rattles. The folder pretends not to hear and its tab edges away.
export const FolderClock: Drawing = root => {
  const cover = path(root, "");
  const clock = part(root, "g");
  part(clock, "circle", { cx: 17, cy: 17, r: 5 });
  const minute = path(clock, "M17 15.5v1.7");
  const hour = path(clock, "M17 17.2l1 .625");
  return state => {
    const { hold, over, click } = state;
    const { live, time, beat, rise, tap, gx, gy, shy, free } = cue(state, 2.4);
    // Four hard ticks, a rattle, then the hand springs back for the next round.
    // The hand keeps time while the alarm rings. Cutting it back with the
    // tab's motion would rewind all four ticks on the first frame of a tap.
    const ticks = over * (ramp(time, 0, .06) + ramp(time, .3, .36) + ramp(time, .6, .66)
      + ramp(time, .9, .96) - 4 * ramp(time, 1.55, 2.2));
    const jerk = free * ((1 - over) * ramp(state.near, .12, .56) + .4 * over * ramp(state.near, .35, .7));
    pose(minute, { cx: 17, cy: 17.2, turn: 30 * ticks + 30 * jerk + 6 * gx });
    pose(hour, { cx: 17, cy: 17.2, turn: 8 * beat(1, 1.2, 1.6) - 4 * gy });
    const knock = beat(0, .03, .14) + beat(.3, .33, .44) + beat(.6, .63, .74) + beat(.9, .93, 1.04);
    const alarm = beat(.98, 1.12, 1.65) * wave(time, .1) + tap(0, .08, .75) * Math.sin(2 * Math.PI * click * 9);
    const ring = tap(0, .12, .4) - .3 * tap(.34, .5, .74);
    pose(clock, { cx: 17, cy: 17, turn: 8 * alarm - 5 * knock, x: .35 * alarm + .4 * gx, y: .35 * gy,
      sx: 1 + .03 * knock - .2 * hold + .08 * ring, sy: 1 + .03 * knock - .2 * hold + .08 * ring });
    // The tab shies left as the alarm goes off. The folder jumps when it finally rings.
    const shyAway = shy * (1 - over);
    const shrink = 1.3 * beat(1, 1.35, 2.05) + .3 * shy + 1.2 * shyAway + .5 * hold;
    set(cover, { d: `M8.512 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h${f(3.9 - shrink)}a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v1.516` });
    const jump = tap(.04, .18, .42) - .3 * tap(.38, .55, .8);
    // Every tick nudges the folder one small step further away. It drifts back once the hand resets.
    const edge = rise(.04, .2) + rise(.34, .5) + rise(.64, .8) + rise(.94, 1.1) - 4 * rise(1.75, 2.45);
    pose(cover, { cx: 2, cy: 20, x: -.22 * edge - .2 * gx * live, y: -1.3 * jump + .2 * hold - .25 * knock,
      turn: -1.45 * shyAway - 1.5 * beat(1.1, 1.4, 1.9) + 1.2 * knock });
  };
};

// The dumbwaiter rides down in stages. The floor bends its knees to catch it and the tab lifts.
export const FolderDown: Drawing = root => {
  const cover = path(root, "");
  const shaft = path(root, "");
  const head = path(root, "");
  return state => {
    const { hold, near, over, t } = state;
    const { live, beat, rise, swing, tap, gx, gy, shy } = cue(state, 2.3);
    const stages = .5 * (rise(0, .18) + rise(.32, .5) + rise(.64, .82)) - 1.5 * rise(1.25, 2.15);
    const catchIt = beat(.72, .95, 1.45), lift = beat(.85, 1.12, 1.65) + .4 * beat(1.6, 1.85, 2.2);
    const drop = tap(0, .12, .34), cushion = tap(.06, .22, .5) - .4 * tap(.42, .6, .85);
    const rising = beat(1.45, 1.95, 2.45), spring = beat(1.75, 2.05, 2.45);
    // Spend the initial descent across the three stops, keeping the floor bowed until the catch.
    const approach = shy * (1 - over);
    const step = approach + near * (live - stages / 1.5) * (1 - ramp(t, .82, 1.25));
    const bend = approach + near * live * (1 - ramp(t, .1, .2));
    const sink = approach + near * live * (1 - ramp(t, .72, .95));
    const tab = approach + near * live * (1 - .45 * ramp(t, .1, .34) - .55 * ramp(t, .85, 1.12));
    const sag = .6 * sink * near + .8 * catchIt - .45 * spring + .5 * hold + 1.1 * cushion;
    const d = ceil(.8 * step + .4 * shy + .3 * gy + stages + 1.3 * hold + 1 * drop, 17.4 + sag - 16, .5);
    const ax = 12 + .5 * gx + .15 * swing(1, .3) * live;
    // The arrow bends its knees too: the head widens and flattens on landing.
    // Each floor stop jolts the head like a lift settling.
    const stops = beat(.1, .2, .34) + beat(.42, .52, .66);
    const knees = .55 * bend + .5 * catchIt + .7 * stops - .6 * rising + .5 * hold + .4 * drop;
    set(shaft, { d: `M${f(ax)} ${f(10 + d + .6 * hold)}V${f(16 + d)}` });
    set(head, { d: `M${f(ax + 3 + knees)} ${f(13 + d + .7 * knees)}L${f(ax)} ${f(16 + d)}L${f(ax - 3 - knees)} ${f(13 + d + .7 * knees)}` });
    const l = .8 * lift + .35 * stops + .9 * tab - .6 * gy + .9 * tap(.18, .36, .62);
    set(cover, { d: `M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 ${f(3.9 - l)}A2 2 0 0 0 7.93 ${f(3 - l)}H4a2 2 0 0 0-2 2v${f(13 + l)}a2 2 0 0 0 2 2Q12 ${f(20 + 2 * sag)} 20 20Z` });
  };
};

// The smallest clerk's heart skips left and right as she passes. The tab flutters after each hop.
export const FolderHeart: Drawing = root => {
  const cover = path(root, "");
  const heart = path(root, "M14.62 18.8A2.25 2.25 0 1 1 18 15.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z");
  return state => {
    const { hold, over } = state;
    const { live, time, beat, swing, tap, gx, gy, shy } = cue(state, 2);
    const hopL = beat(0, .22, .5), hopR = beat(1, 1.22, 1.5);
    // The first skip goes right, the second comes home, so the left lobe never crowds the folder's foot.
    const side = live * (ramp(time, 0, .45) - ramp(time, 1, 1.45));
    const thud = beat(.42, .52, .68) + beat(1.42, 1.52, 1.68);
    const flutter = beat(.42, .58, .8) - .5 * beat(.72, .84, 1) + beat(1.42, 1.58, 1.8) - .5 * beat(1.72, 1.84, 2);
    const out = tap(0, .14, .4) - .2 * tap(.36, .52, .75);
    const sway = tap(.1, .28, .5) - .65 * tap(.4, .58, .78) + .25 * tap(.66, .8, .95);
    const skip = shy * (1 - over);
    pose(heart, { cx: 18, cy: 17.5, x: .5 * side + .3 * Math.max(0, gx) - .2 * hold - .3 * out, // The right wall's end sits just above the heart, so its lift is softly capped.
      y: floor(-.12 * shy - .92 * skip - .9 * hopL - .6 * hopR + .5 * gy - 1 * out, -1.1, .4) - 1.2 * hold,
      turn: -12 * skip + 5 * gx + 13 * hopL - 8 * hopR + 4 * swing(1, .1) - 8 * hold + 12 * sway,
      sx: 1 + .07 * shy + .08 * thud - .2 * hold + .06 * out, sy: 1 + .07 * shy - .1 * thud - .2 * hold + .06 * out });
    const l = .8 * flutter + 1.05 * skip + .6 * tap(.2, .36, .6) - .3 * hold;
    set(cover, { d: `M10.638 20H4a2 2 0 0 1-2-2V${f(5 - l)}a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 ${f(1.2 + l)}a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v${f(3.417 - 1.15 * skip)}` });
  };
};
