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

// Calendar rings hang through the top edge. Their feet stay on the page while the tops lift and tip.
function ring(node: SVGPathElement, cx: number, lift: number, lean: number) {
  set(node, { d: `M${f(cx + lean)} ${f(2 - lift)}L${cx} 5` });
}

// The pamphlet raises its arrow like a schoolchild who knows the answer. Twice a loop, the second time higher.
export const BookUp: Drawing = root => {
  const book = path(root, "");
  const shaft = path(root, "");
  const head = path(root, "");
  return s => {
    const { hold } = s;
    const { beat, swing, tap, gx, gy, shy } = cue(s, 1.7);
    const reach = .7 * beat(0, .26, .8) + beat(.62, .98, 1.72);
    const wag = swing(2, .1) * (.6 + .6 * reach);
    const flap = .8 * swing(4, .3) * (.5 + .5 * reach) + .5 * beat(.95, 1.1, 1.4);
    const rocket = tap(0, .12, .36) - .3 * tap(.3, .48, .72);
    const hop = tap(.12, .26, .5) - .3 * tap(.42, .58, .82);
    set(book, { d: `M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5Q13.25 ${f(17 - 1.6 * flap - 1.2 * hop)} 20 17` });
    pose(book, { x: .45 * gx, y: .5 * gy - .8 * hop + .25 * hold });
    // The tip carries the head. A crouch shortens the shaft and spreads the head flat.
    const tx = 12 + .9 * gx + .75 * wag;
    const ty = 7 - .6 * shy + .15 * gy - 1.3 * reach - 1.4 * rocket + 2.3 * hold;
    set(shaft, { d: `M12 13L${f(tx)} ${f(ty)}` });
    const turn = (14 * wag + 6 * gx) * rad;
    const w = 3 * (1 + .18 * hold - .1 * shy), h = 3 * (1 - .4 * hold + .12 * shy + .15 * rocket);
    const arm = (sx: number) => `${f(tx + sx * w * Math.cos(turn) - h * Math.sin(turn))} ${f(ty + sx * w * Math.sin(turn) + h * Math.cos(turn))}`;
    set(head, { d: `M${arm(-1)}L${f(tx)} ${f(ty)}L${arm(1)}` });
  };
};

// The old sweeper waltzes in three. The skirt swings on each downbeat, the stick answers the other way and the bristles flick on two and three.
export const BrushCleaning: Drawing = root => {
  const stick = path(root, "");
  const skirt = path(root, "");
  const right = path(root, "");
  const left = path(root, "");
  return s => {
    const { hold, click } = s;
    const { free, beat, swing, tap, gx, gy, shy } = cue(s, 1.8);
    const step = (a: number) => beat(a, a + .06, a + .24);
    const flick = step(.3) - step(.6) - step(1.2) + step(1.5);
    const plie = beat(0, .08, .3) + beat(.9, .98, 1.2);
    const whip = tap(0, .12, .34) - .35 * tap(.28, .46, .7);
    const wobble = free * pulse(click, .1, .2, 1) * wave(click, .3);
    const sw = 1.25 * swing(1, .25) + 1.4 * whip;
    const splay = 1.3 * hold;
    // The stick shears at its foot so the ferrule stays seated on the skirt.
    const d = 1.1 * gx + .25 * shy - .9 * swing(1, .2) - 1.3 * wobble;
    const e = .6 * gy + .5 * plie + 1.4 * hold;
    set(stick, { d: `M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1L${f(14 + d)} ${f(4 + e)}a2 2 0 0 0-4 0L10 9a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1` });
    set(skirt, { d: `M19 14H5L${f(3.027 + sw - splay)} 20.767A1 1 0 0 0 ${f(4 + sw - splay)} 22H${f(20 + sw + splay)}a1 1 0 0 0 .973-1.233z` });
    // Ticks sit on the floor edge and follow it, their tops lag halfway and flick outward on the off beats.
    const tick = (node: SVGPathElement, x0: number, x1: number, side: number) => {
      const base = x0 + sw + side * splay * .5;
      const top = x1 + .5 * sw + side * (.9 * hold + .7 * flick * side + .3 * plie);
      set(node, { d: `M${f(base)} 22L${f(top)} ${f(18 + .3 * hold)}` });
    };
    tick(right, 16, 15, 1);
    tick(left, 8, 9, -1);
    pose(root, { cx: 12, cy: 22, turn: 1.4 * gx, x: .35 * gx, y: .3 * gy });
  };
};

// The picnic clerk retraces the tick slowly, savouring it, flicks a flourish and peeks to check the ink.
export const CalendarCheck: Drawing = root => {
  const page = part(root, "g");
  const ringL = path(page, "");
  const ringR = path(page, "");
  part(page, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const header = path(page, "");
  const check = path(page, "");
  return s => {
    const { hold } = s;
    const { beat, tap, gx, gy, shy, live, time } = cue(s, 2.3);
    const lift = beat(0, .2, 1.25);
    const flourish = beat(1.12, 1.32, 1.66);
    const nod = beat(1.55, 1.76, 2.05) - .4 * beat(1.9, 2.06, 2.28);
    const jingle = beat(1.6, 1.72, 2.5) * wave(time, .22);
    const press = live * .3 * pulse(time, .3, .6, 1.2);
    // The pen drags the sheet a little as the long leg is drawn out.
    const drag = beat(.2, .78, 1.4);
    const whip = tap(0, .12, .34) - .3 * tap(.3, .48, .72);
    const hop = tap(.06, .18, .42) - .3 * tap(.36, .52, .76);
    // The long leg shrinks back to the pen and is drawn out again from the elbow.
    const len = 5.657 * (1 - .55 * lift) + .6 * flourish + .3 * shy + .5 * whip - .4 * hold;
    const ang = (-45 - 6 * flourish - 7 * shy - 9 * whip + 13 * hold) * rad;
    const ex = 11 + .2 * hold, ey = 17 + press - .3 * hold;
    const sx = 9 - .6 * hold, sy = 15 + .45 * hold + .2 * press;
    set(check, { d: `M${f(sx)} ${f(sy)}L${ex} ${f(ey)}L${f(ex + len * Math.cos(ang))} ${f(ey + len * Math.sin(ang))}` });
    set(header, { d: `M3 ${f(9 + .7 * nod - .3 * hop + .15 * hold)}L21 ${f(9 + .3 * nod - .3 * hop + .15 * hold)}` });
    ring(ringL, 8, .9 * hop + .2 * shy - .4 * hold - .4 * drag, .6 * jingle + .2 * gx + .5 * drag);
    ring(ringR, 16, 1.1 * hop + .2 * shy - .4 * hold - .4 * drag, -.6 * jingle + .2 * gx + .5 * drag);
    pose(page, { cx: 12, cy: 21, turn: 1.2 * gx + 1.6 * nod + 2.4 * drag, x: .4 * gx + .3 * drag, y: .4 * gy });
  };
};

// The roster clerk's six night shifts count themselves, left to right on each row, then clock in together.
export const CalendarDays: Drawing = root => {
  const ringL = path(root, "");
  const ringR = path(root, "");
  part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const header = path(root, "");
  const spots = [[8, 13], [12, 13], [16, 13], [8, 17], [12, 17], [16, 17]].map(([x, y]) => ({ x, y, node: path(root, "") }));
  return s => {
    const { hold } = s;
    const { beat, swing, tap, gx, gy, shy } = cue(s, 2);
    // The dot that faces the pointer hops most. Equal scores share the hop, so there is no jump between neighbours.
    const score = spots.map(({ x, y }) => gx * (x - 12) / 4 + gy * (y - 15) / 2);
    const best = Math.max(...score);
    const clockIn = beat(1.42, 1.62, 1.98);
    // Each count taps the sheet, tipping it alternately as the pencil moves along.
    let tick = 0, tip = 0;
    spots.forEach(({ x, y, node }, i) => {
      const c = .1 + .2 * i;
      const pop = beat(c, c + .1, c + .4);
      const knock = beat(c - .02, c + .05, c + .26);
      tick += knock;
      tip += (i % 2 ? -1 : 1) * knock;
      const look = shy * Math.exp(3 * (score[i] - best));
      const out = tap(.03 * i, .03 * i + .14, .03 * i + .42);
      const k = .25 * hold - .14 * out;
      const hop = (y < 15 ? .75 : .7) * pop;
      const px = x + (12 - x) * k + .7 * look * gx, py = y + (15 - y) * k + .35 * look * gy - .2 * look - hop + .5 * clockIn;
      set(node, { d: `M${f(px)} ${f(py)}h.01` });
      pose(node, { cx: px, cy: py, sx: 1 + .35 * pop + .1 * look - .1 * hold });
    });
    set(header, { d: `M3 ${f(9 + .35 * clockIn + .2 * hold)}h18` });
    const sway = 1.4 * swing(5, .05);
    ring(ringL, 8, .3 * shy + .4 * clockIn - .4 * hold + .6 * tap(.04, .16, .4), .7 * sway + .3 * gx);
    ring(ringR, 16, .3 * shy + .4 * clockIn - .4 * hold + .6 * tap(.12, .24, .48), .7 * sway + .3 * gx);
    pose(root, { cx: 12, cy: 21, turn: 1.2 * gx + 1.6 * tip, x: .3 * gx, y: .3 * gy + .35 * tick + .3 * clockIn });
  };
};

// The page lifts its worn corner for a peek at tomorrow, drops it, then peeks again higher with the rings trembling.
export const CalendarFold: Drawing = root => {
  const ringR = path(root, "");
  const body = path(root, "");
  const header = path(root, "");
  const ringL = path(root, "");
  return s => {
    const { hold } = s;
    const { beat, tap, gx, gy, shy, time } = cue(s, 1.9);
    const peek = beat(0, .24, .52), stare = beat(.58, .98, 1.58);
    const slap = beat(.44, .56, .74) + beat(1.5, 1.64, 1.86);
    const tremble = beat(.82, 1, 1.5) * wave(time, .1);
    const spring = tap(0, .14, .4) - .35 * tap(.34, .52, .78);
    const ripple = tap(.1, .22, .44) - .6 * tap(.32, .46, .68);
    const c = 6 + .7 * shy + 1.5 * peek + 2.2 * stare - .6 * slap - 1.3 * hold + 2.3 * spring;
    const b = .5 * shy + .9 * peek + 1.2 * stare + .2 * tremble - .3 * hold + .9 * spring;
    const k = 21 - c, m = (22 + k) / 2 + .707 * b;
    set(body, { d: `M21 ${f(k)}V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2H${f(k)}V${f(k + 1)}a1 1 0 0 1 1-1z`
      + `a2.4 2.4 0 0 1-.706 1.706Q${f(m)} ${f(m)} ${f(k + 1.706)} 20.294A2.4 2.4 0 0 1 ${f(k)} 21` });
    set(header, { d: `M3 ${f(9 + .2 * hold)}Q${f(15 - 6 * ramp(s.click, .1, .6))} ${f(9 + 1.4 * ripple + .5 * slap)} 21 ${f(9 + .2 * hold)}` });
    ring(ringL, 8, .3 * peek - .3 * hold + .5 * tap(.1, .22, .46), .45 * tremble + .3 * gx);
    ring(ringR, 16, .5 * stare - .3 * hold + .5 * tap(.18, .3, .54), -.45 * tremble + .3 * gx);
    pose(root, { cx: 12, cy: 21, turn: 1.2 * gx - .8 * slap, x: .35 * gx, y: .35 * gy });
  };
};

// The leave bars stretch toward the weekend in turn, each shrinking while the other pulls, and knock their end dots aside.
export const CalendarRange: Drawing = root => {
  part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const ringR = path(root, "");
  const header = path(root, "");
  const ringL = path(root, "");
  const top = path(root, "");
  const bottom = path(root, "");
  const dotL = path(root, "");
  const dotR = path(root, "");
  return s => {
    const { hold } = s;
    const { beat, tap, gx, gy, shy } = cue(s, 2.4);
    const pullT = beat(0, .52, 1.12), pullB = beat(1.12, 1.64, 2.3);
    const bumpL = beat(.3, .48, .86), bumpB = beat(1.42, 1.6, 1.98);
    const shoot = tap(0, .12, .36) - .3 * tap(.3, .5, .74);
    const bounceL = tap(0, .12, .42), bounceR = tap(.02, .14, .44);
    const a = 11 - .6 * shy - 1.6 * pullT + .6 * pullB + 1.4 * hold - 1.3 * shoot;
    const b = 13 + .3 * shy + 1.6 * pullB - .6 * pullT - 1.4 * hold + 1.3 * shoot;
    set(top, { d: `M${f(17 - hold)} 13H${f(a)}` });
    set(bottom, { d: `M${f(b)} 17H${f(7 + hold)}` });
    set(dotL, { d: `M${f(7 - .8 * bumpL - .9 * bounceL)} ${f(13 - .4 * bumpL - .5 * bounceL)}h.01` });
    set(dotR, { d: `M${f(17 + .8 * bumpB + .9 * bounceR)} ${f(17 - .4 * bumpB - .5 * bounceR)}h.01` });
    set(header, { d: `M3 ${f(9 + .2 * hold)}h18` });
    ring(ringL, 8, .3 * shy - .3 * hold + .5 * bounceL + .4 * pullB, -.9 * pullT + .3 * gx);
    ring(ringR, 16, .2 * shy - .3 * hold + .5 * bounceR + .4 * pullT, .9 * pullB + .3 * gx);
    // The sheet gets tugged toward whichever bar is pulling, like a slow tug of war.
    const tug = pullB - pullT;
    pose(root, { cx: 12, cy: 21, turn: 1.2 * gx + 2.2 * tug, x: .35 * gx + .45 * tug, y: .35 * gy });
  };
};

// The calendar that inherited the crier's bell rings twice, the second ring bigger, hoping for better news.
export const CalendarRss: Drawing = root => {
  const page = part(root, "g");
  path(page, "M21 12.05V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4");
  const header = path(page, "");
  const ringL = path(page, "");
  const ringR = path(page, "");
  const big = path(root, "");
  const small = path(root, "");
  const dot = path(root, "M13 21h.01");
  return s => {
    const { hold } = s;
    const { beat, swing, tap, gx, gy, shy } = cue(s, 2.1);
    const ding = beat(0, .07, .3) + 1.25 * beat(.8, .87, 1.15);
    const hum = .25 * swing(3, .2);
    const rs = 4 + hum + .9 * beat(.06, .24, .56) + 1.2 * beat(.86, 1.05, 1.42) - 1.3 * hold + 1.4 * tap(0, .12, .36);
    const rb = 8 + hum + .6 * beat(.18, .38, .72) + 1 * beat(.98, 1.2, 1.62) - 2.2 * hold + .8 * tap(.06, .2, .46) + .2 * shy;
    const twitch = beat(.34, .42, .62) + 1.3 * beat(1.16, 1.24, 1.5);
    const hope = beat(1.3, 1.72, 2.25) - .35 * beat(.3, .5, .8);
    const arc = (r: number) => `M13 ${f(21 - r)}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(r)}`;
    set(small, { d: arc(rs) });
    set(big, { d: arc(rb) });
    pose(dot, { cx: 13, cy: 21, sx: 1 + .35 * shy + .45 * ding + .12 * swing(3) - .12 * hold + .5 * tap(0, .08, .28) });
    set(header, { d: `M3 ${f(9 + .2 * hold)}h18` });
    ring(ringL, 8, .5 * twitch + .2 * shy - .3 * hold, .3 * gx - .4 * twitch);
    ring(ringR, 16, .6 * twitch + .2 * shy - .3 * hold + .5 * tap(.1, .22, .46), .3 * gx + .4 * twitch);
    // After the big ring the page leans toward its corner, listening for an answer.
    pose(page, { cx: 3, cy: 21, turn: 1.8 * hope - .6 * hold });
    pose(root, { cx: 12, cy: 21, turn: 1.1 * gx, x: .35 * gx, y: .35 * gy });
  };
};

// Two arrows carry notes round the stairwell, a half-turn each loop, nodding as they pass.
export const CalendarSync: Drawing = root => {
  const page = part(root, "g");
  const ringR = path(page, "");
  path(page, "M21 8.517V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.517");
  const header = path(page, "M3 9h4");
  const ringL = path(page, "");
  const sync = part(root, "g");
  const arcTop = path(sync, "m11 14 1.535-1.605a5 5 0 0 1 8 1.5");
  const headTop = path(sync, "M11 10v4h4");
  const arcBottom = path(sync, "m21 18-1.535 1.605a5 5 0 0 1-8-1.5");
  const headBottom = path(sync, "M21 22v-4h-4");
  return s => {
    const { hold, over } = s;
    const { beat, tap, gx, gy, shy, time } = cue(s, 2.4);
    // Half-turns swap identical arrows. The step wraps to the nearer copy and is never scaled by pressure,
    // so a held click cannot unwind it.
    const u = ramp(time, .2, 1) + ramp(time, 1.4, 2.2);
    const step = -180 * (u - Math.round(u)) * ramp(over, 0, .3);
    // The release flicks a bounded quarter turn ahead and springs back, so pressure can scale it safely.
    const whirl = tap(0, .2, .62) - .25 * tap(.5, .7, .95);
    const windup = beat(0, .14, .3) + beat(1.2, 1.34, 1.5), settle = beat(.9, 1.08, 1.36) + beat(2.1, 2.28, 2.56);
    const nod = beat(.96, 1.12, 1.34) - .7 * beat(1.2, 1.32, 1.5) + beat(2.16, 2.32, 2.54) - .7 * beat(2.4, 2.52, 2.7);
    const turn = step + 14 * windup - 8 * settle + 26 * hold - 80 * whirl;
    // The pair shrinks as it turns so the passing heads clear the open page corners.
    const spin = Math.abs(Math.sin(turn * rad)), k = 1 - .26 * spin - .08 * hold;
    pose(sync, { cx: 16, cy: 16, turn, sx: k, x: .4 * gx + .3 * spin, y: .4 * gy + .3 * spin });
    const flex = 1 + .14 * shy + .1 * hold;
    pose(headTop, { cx: 11, cy: 14, sx: flex, turn: -10 * nod - 8 * hold });
    pose(headBottom, { cx: 21, cy: 18, sx: flex, turn: -10 * nod - 8 * hold });
    pose(arcTop, { cx: 16, cy: 16, sx: 1 - .04 * hold });
    pose(arcBottom, { cx: 16, cy: 16, sx: 1 - .04 * hold });
    const lean = beat(.25, .7, 1.2) - beat(1.45, 1.9, 2.4);
    pose(page, { cx: 3, cy: 21, turn: -1.6 * lean + .8 * windup, x: .25 * gx, y: .25 * gy });
    pose(header, { cx: 3, cy: 9, turn: 5 * nod });
    ring(ringL, 8, .3 * shy + .5 * nod - .3 * hold + .5 * tap(.5, .62, .86), .3 * gx - .5 * lean);
    ring(ringR, 16, .3 * shy + .5 * nod - .3 * hold + .5 * tap(.56, .68, .92), .3 * gx - .5 * lean);
  };
};

// The homesick surveyor's ridge heaves like the tide, the valley rising as the peaks sink, and the axis corner rocks.
export const ChartArea: Drawing = root => {
  const axis = path(root, "M3 3v16a2 2 0 0 0 2 2h16");
  const area = path(root, "");
  return s => {
    const { hold } = s;
    const { live, tap, gx, gy, shy, time } = cue(s, 2.6);
    // A tide surges in fast and drains slowly. Each part lags a little behind the one to its left.
    const tide = (lag: number) => {
      const p = ((time / 2.6 - lag) % 1 + 1) % 1;
      return live * (p < .4 ? ramp(p, 0, .4) : 1 - ramp(p, .4, 1));
    };
    const roll = (a: number) => tap(a, a + .13, a + .34) - .3 * tap(a + .26, a + .42, a + .64);
    // Small chop rides the ebb so the water never lies flat.
    const chop = (lag: number) => .6 * live * wave(time, .65, lag) * (1 - .6 * tide(lag));
    const dl = 1.7 * tide(0) + chop(0) + .2 * shy + 1.6 * hold - 1.3 * roll(0) - .2 * gy;
    const v = 3.9 * tide(.07) - chop(.2) - .2 * shy - .5 * hold + 1.3 * roll(.08) - .2 * gy;
    // The right peak stays sunk under the crest, then bobs back up late with a small overshoot,
    // so the drain is not one straight ramp.
    const p = time / 2.6, bob = live * (ramp(p, .14, .44) - ramp(p, .52, .7) - .35 * pulse(p, .62, .72, .86));
    const dr = 1.9 * bob + chop(.4) - .9 * shy + 1.8 * hold - 1.4 * roll(.16) - .2 * gy;
    set(area, { d: `M7 11.207a.5.5 0 0 1 .146-.353L9.146 ${f(8.854 + dl)}a.5.5 0 0 1 .708 0L13.146 ${f(12.146 - v)}a.5.5 0 0 0 .708 0L18.146 ${f(7.854 + dr)}a.5.5 0 0 1 .854.353V16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z` });
    pose(area, { x: .45 * gx, y: .3 * gy });
    const rock = 3 * live * wave(time, 2.6, .1) + 2.4 * tap(.3, .5, .8);
    pose(axis, { cx: 5, cy: 19, turn: rock + 1.2 * gx - 1.5 * hold, x: .2 * gx, y: .2 * gy });
  };
};

// Three couriers sprint at the bell in turn. The short one lunges hardest, wobbles at the line and they all crouch back to the blocks.
export const ChartBar: Drawing = root => {
  const axis = path(root, "M3 3v16a2 2 0 0 0 2 2h16");
  const low = path(root, "");
  const mid = path(root, "");
  const top = path(root, "");
  return s => {
    const { hold } = s;
    const { beat, tap, gx, gy, shy, time } = cue(s, 1.9);
    const lunge = beat(.2, .46, .84);
    // In the blocks the short one jumps the gun, twice.
    const twitch = beat(1.3, 1.38, 1.5) + .8 * beat(1.52, 1.6, 1.72);
    const wobble = beat(.38, .5, .84) * wave(time, .16);
    const crouch = (a: number) => beat(a, a + .32, a + .7);
    const fire = (a: number) => tap(a, a + .12, a + .34) - .3 * tap(a + .28, a + .44, a + .68);
    const bar = (node: SVGPathElement, y: number, len: number, run: number) => {
      const back = crouch(.76 + (y - 6) * .02) + hold;
      const x0 = 7 - .6 * back + .5 * gx;
      set(node, { d: `M${f(x0)} ${f(y + .5 * gy)}H${f(x0 + len * (1 - .4 * back) + run)}` });
    };
    bar(low, 16, 8, 2.3 * beat(1.76, 1.98, 2.36) + 2 * fire(.12));
    bar(mid, 11, 12, 1.6 * beat(.02, .24, .64) + 1.6 * fire(.06));
    bar(top, 6, 3, 1.3 * shy + 4.8 * lunge + .5 * wobble + 1.4 * twitch + 3.4 * fire(0));
    pose(axis, { cx: 5, cy: 19, turn: 1.4 * gx - 1.2 * lunge, x: .3 * gx, y: .3 * gy });
    // The whole field rocks back on its heels in the blocks and pitches forward at the gun.
    const poise = beat(1.1, 1.5, 1.8), gun = beat(1.68, 1.84, 2.2);
    pose(root, { cx: 5, cy: 19, turn: 2.4 * poise - 2.8 * gun, x: -.3 * poise + .4 * gun });
  };
};
