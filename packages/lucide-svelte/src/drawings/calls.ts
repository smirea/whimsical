import { clamp, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const pt = (x: number, y: number) => `${f(x)} ${f(y)}`;
const cap = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const rad = Math.PI / 180;

// The shared opening: pressure silences the loop, and the first beat of a
// release takes over from gaze so the reply never stacks on the lean.
function weights(over: number, hold: number, click: number) {
  const go = 1 - hold;
  const free = go * (1 - .8 * pulse(click, 0, .22, .7));
  return { go, free, look: free * (1 - .3 * over), play: over * free };
}

// Two clock hands from one pivot. Angles run clockwise from twelve o'clock.
function hands(px: number, py: number, a: number, la: number, b: number, lb: number) {
  return `M${pt(px + la * Math.sin(a * rad), py - la * Math.cos(a * rad))}L${pt(px, py)}`
    + `L${pt(px + lb * Math.sin(b * rad), py - lb * Math.cos(b * rad))}`;
}

// A smooth hump that repeats every period, for live signals that never wrap visibly.
function swell(t: number, period: number, phase = 0) {
  const u = .5 - .5 * Math.cos(2 * Math.PI * (t / period + phase));
  return u * u;
}

// CalendarClock has never trusted a date without a time. It pats its corner
// clock like a pocket: the hand jumps two notches, the rings hop in answer and
// the header line dips late before the hand sweeps home.
export const CalendarClock: Drawing = root => {
  const ringRight = path(root, "");
  const ringLeft = path(root, "");
  path(root, "M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935");
  const header = path(root, "");
  const face = part(root, "circle", { cx: 17, cy: 17, r: 5 });
  const hand = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2;

    const notches = ramp(beat, .06, .18) + ramp(beat, .6, .72) - 2 * ramp(beat, 1.08, 1.62);
    const kick = pulse(beat, .14, .22, .4) + pulse(beat, .68, .76, .94) - 1.2 * pulse(beat, 1.5, 1.64, 1.86);
    const hopLeft = play * (pulse(beat, .2, .36, .58) + .5 * pulse(beat, .36, .5, .7)), hopRight = play * (pulse(beat, .74, .9, 1.12) + .5 * pulse(beat, .2, .34, .5));
    const dip = play * pulse(beat, .92, 1.18, 1.5);
    const pat = play * (pulse(beat, .04, .12, .3) + pulse(beat, .58, .66, .84) + .8 * pulse(beat, 1.62, 1.78, 1.98));
    const sigh = play * pulse(beat, 1.08, 1.34, 1.68);
    const answer = play * pulse(beat, 1.56, 1.8, 2);
    // After the second ring hops, the header bows under the returning hand and springs back.
    const bow = play * (pulse(beat, .9, 1.14, 1.42) - .45 * pulse(beat, 1.34, 1.52, 1.76));
    const whip = go * (46 * pulse(click, 0, .13, .6) - 9 * pulse(click, .52, .7, .92));
    const pop = go * pulse(click, .08, .24, .5);
    const out = go * pulse(click, .18, .36, .7);

    // As the left ring hops, the clock shoulders the other way.
    const nudge = play * (pulse(beat, .24, .4, .6) - .5 * pulse(beat, .5, .64, .8));
    const cx = 17 + .7 * x * look - .7 * hold + .3 * out - .5 * pat + .3 * sigh + .6 * nudge;
    const cy = 17 + .7 * y * look - .7 * hold + .3 * out - .5 * pat + .3 * sigh + .5 * bow;
    set(face, { cx, cy, r: 5 - .5 * hold + .3 * out + .15 * near * look - .3 * pat - .3 * sigh });
    // A continuous side weight, so crossing the vertical never flips the hand.
    const side = x / (Math.abs(x) + .2);
    const a = 60 * x * look - 20 * y * look * side + play * (30 * notches + 9 * kick) + whip;
    const b = 122 + 25 * x * look + play * 12 * ramp(notches, .2, 2) + go * 14 * pulse(click, .06, .26, .7);
    set(hand, { d: hands(cx, cy + .2, a, 1.7 * (1 - .4 * hold), b, 1.179 * (1 - .3 * hold)) });

    const tilt = 14 * x * look + 6 * near * look * (y < 0 ? -y : 0);
    const ring = (node: SVGElement, cxr: number, hop: number, side: number) => {
      const lift = Math.min(1.1, 1.05 * hop + 1 * pop + .7 * answer);
      const top = 2 - lift + 1.1 * hold;
      set(node, { d: `M${pt(cxr, top)}V${f(5 - lift)}` });
      pose(node, { turn: tilt + side * 10 * hop - side * 12 * dip - side * 14 * bow, cx: cxr, cy: 5 });
    };
    ring(ringLeft, 8, hopLeft, -1);
    ring(ringRight, 16, hopRight, 1);
    const hy = 9 + .8 * dip + .3 * hold - .2 * pop - .4 * answer;
    const end = 12.873 - .5 * dip;
    set(header, { d: `M3 ${f(hy)}Q${pt((3 + end) / 2, hy + 2.6 * bow)} ${pt(end, hy - .3 * bow)}` });
  };
};

// AlarmClock overslept once and has slept on its feet since. A bell twitches,
// then the other, and it is up on its toes with hands out before it remembers
// the hour, sitting back down one foot after the other.
export const AlarmClock: Drawing = root => {
  const face = part(root, "circle", { cx: 12, cy: 13, r: 8 });
  const hand = path(root, "");
  const bellLeft = path(root, "M5 3 2 6");
  const bellRight = path(root, "M22 6 19 3");
  const footLeft = path(root, "");
  const footRight = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 1.5;

    const twitchLeft = play * pulse(beat, 0, .06, .16), twitchRight = play * pulse(beat, .12, .18, .3);
    const hop = play * pulse(beat, .26, .46, .7);
    const liftLeft = play * pulse(beat, .3, .48, .7), liftRight = play * pulse(beat, .34, .56, .86);
    const jolt = play * pulse(beat, .3, .38, .56);
    const settle = play * pulse(beat, .7, .98, 1.5);
    // Planting the left foot, it tips onto it and picks up the right, then trades.
    const tip = play * (pulse(beat, .78, .98, 1.2) - .75 * pulse(beat, 1.12, 1.3, 1.5));
    const shuffleRight = play * pulse(beat, .86, 1.04, 1.24), shuffleLeft = play * pulse(beat, 1.16, 1.32, 1.5);
    const flickLeft = go * pulse(click, 0, .07, .2), flickRight = go * pulse(click, .08, .15, .3);
    const jump = go * pulse(click, .14, .3, .52);
    const quiver = go * pulse(click, .42, .52, .85) * wave(click, .1);

    const bx = .7 * x * look - 1.1 * tip;
    const by = -1.6 * hop - 1.3 * jump + .5 * settle + 1.1 * hold + .25 * y * look + .5 * clamp(y) * look - .3 * near * look
      - .3 * (shuffleLeft + shuffleRight);
    set(face, { cx: 12 + bx, cy: 13 + by, r: 8 - .4 * hold });
    const a = 22 * jolt + 9 * quiver - 30 * hold - 16 * tip;
    const b = 135 - 26 * jolt - 7 * quiver + 30 * hold;
    set(hand, { d: hands(12 + bx, 13 + by, a, 4 * (1 - .1 * hold), b, 2.828) });

    // Bells move out along their own diagonal: a perk, a twitch, or clamped in.
    const bell = (node: SVGElement, side: number, twitch: number, flick: number) => {
      const perk = .9 * clamp(side * x) * look + .3 * near * look;
      const push = perk + 1.1 * twitch + 1.2 * flick - .9 * hold;
      pose(node, {
        x: bx + side * push * Math.SQRT1_2,
        y: by - push * Math.SQRT1_2,
        turn: side * (14 * twitch + 12 * flick - 6 * clamp(side * x) * look),
        cx: 12 + side * 8.5, cy: 4.5,
      });
    };
    bell(bellLeft, -1, twitchLeft, flickLeft);
    bell(bellRight, 1, twitchRight, flickRight);

    // Feet keep their ground ends, splay on the hop and land one at a time.
    const lean = .5 * x * look - .7 * tip;
    const foot = (node: SVGElement, side: number, topX: number, topY: number, lift: number, shuffle: number) => {
      const splay = .9 * lift + .6 * hold + .3 * shuffle + .4 * jump - side * lean + .5 * clamp(y) * look;
      const rise = 1.1 * lift + .9 * jump + 1.6 * shuffle;
      set(node, { d: `M${pt(topX + bx, topY + by)}L${pt(12 + side * 8 + side * splay, 21 - rise)}` });
    };
    foot(footLeft, -1, 6.38, 18.7, liftLeft, shuffleLeft);
    foot(footRight, 1, 17.64, 18.67, liftRight, shuffleRight);
  };
};

// Timer clocks the kettle every night and keeps the record in its head. The
// crown ducks, the hand creeps round a quarter and snaps back, and the case
// leans forward on the line, holding its breath for the off.
export const Timer: Drawing = root => {
  const body = part(root, "g");
  const crown = path(body, "");
  const hand = path(body, "");
  const face = part(body, "circle", { cx: 12, cy: 14, r: 8 });

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 1.6;

    const duck = play * (pulse(beat, 0, .1, .3) - .35 * pulse(beat, 1.32, 1.48, 1.6));
    const ticks = ramp(beat, .1, .17) + ramp(beat, .22, .29) + ramp(beat, .34, .41) - 3 * ramp(beat, .56, .68);
    const recoil = pulse(beat, .64, .72, .9);
    const creep = pulse(beat, 1.05, 1.38, 1.6);
    const rock = play * (pulse(beat, .6, .84, 1.12) - .45 * pulse(beat, 1.02, 1.2, 1.42) + .3 * pulse(beat, 1.3, 1.48, 1.6));
    // Each tick knocks the crown up a hair, so the count reads at a glance.
    const knock = play * (pulse(beat, .1, .14, .22) + pulse(beat, .22, .26, .34) + pulse(beat, .34, .38, .5));
    const popUp = go * pulse(click, 0, .08, .26);
    const room = remainingTurn(hold);
    const lap = room * (150 * pulse(click, .04, .26, .62) - 20 * pulse(click, .56, .68, .84) + 6 * pulse(click, .8, .88, 1));
    const bounce = go * pulse(click, .16, .32, .56);

    const toward = 48 * x * look + 30 * y * look;
    const a = 45 * room + toward + play * (30 * ticks - 14 * recoil + 12 * creep) + lap;
    const cy = 14 + .5 * hold - .4 * bounce;
    const r = 8 - .5 * hold + .35 * bounce + .15 * near * look;
    set(face, { cy, r });
    const len = 4.243 * (1 - .12 * hold);
    set(hand, { d: `M${pt(12, cy)}L${pt(12 + len * Math.sin(a * rad), cy - len * Math.cos(a * rad))}` });
    const cy0 = 2 + 1.1 * duck + 1.4 * hold - .9 * popUp - .45 * knock, inset = .4 * hold;
    set(crown, { d: `M${pt(10 + inset, cy0)}H${f(14 - inset)}` });
    // The duck tips away from a pointer on the left, blended through centre instead of flipping.
    pose(crown, { turn: 14 * x * look + 10 * duck * (1 - 2 * clamp(-4 * x)) + 8 * knock, cx: 12, cy: cy0 });
    // The case winds back on its heels while the hand counts the ticks.
    const wind = play * pulse(beat, .16, .38, .62);
    pose(body, { turn: 6 * rock - 4 * wind + 3 * x * look - 2.5 * bounce, cx: 12, cy: 22 });

  };
};

// Watch was wound at every station for thirty years. When it feels a glance
// coming the face turns up, the straps stretch like a wrist out of a cuff and
// the hands scurry to the right time before anyone sees.
export const Watch: Drawing = root => {
  const hand = path(root, "");
  const top = path(root, "");
  const bottom = path(root, "");
  const face = part(root, "circle", { cx: 12, cy: 12, r: 6 });

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.4;

    const flexTop = play * (pulse(beat, 0, .2, .5) + .5 * pulse(beat, 1.35, 1.6, 1.92));
    const roll = play * pulse(beat, .15, .45, .92);
    const scurry = ramp(beat, .36, .45) + ramp(beat, .54, .63) - 2 * ramp(beat, .98, 1.34) + .35 * pulse(beat, 1.6, 1.74, 2.1);
    const trail = ramp(beat, .44, .56) + ramp(beat, .64, .76) - 2 * ramp(beat, 1.06, 1.44);
    const flexBottom = play * (pulse(beat, .56, .86, 1.26) + .5 * pulse(beat, 1.76, 2.06, 2.4));
    const sway = play * pulse(beat, 1.44, 1.8, 2.24);
    // The face rolls back against a bowed lower strap, then the top end catches up.
    const rollBack = play * (pulse(beat, .74, 1.08, 1.5) - .35 * pulse(beat, 1.42, 1.66, 1.92));
    const bow = play * pulse(beat, .8, 1.14, 1.62);
    const catchUp = play * (pulse(beat, 1.3, 1.64, 2) - .4 * pulse(beat, 1.92, 2.14, 2.4));
    const tock = play * pulse(beat, 1.88, 2.12, 2.4);
    const apart = go * pulse(click, 0, .12, .46);
    const flare = go * (pulse(click, .14, .32, .64) - .25 * pulse(click, .6, .76, .96));

    const windUp = play * (pulse(beat, 2.18, 2.39, 2.64) + pulse(beat + 2.4, 2.18, 2.39, 2.64));
    const ready = look * (1 - over);
    const fx = x * (.6 * look + .35 * ready) + .35 * sway - .25 * rollBack + .4 * tock - .65 * windUp;
    const fy = (y * (1 - .5 * over) - .2 * near * over) * look - .8 * roll + .9 * rollBack - .3 * catchUp - .4 * tock;
    set(face, { cx: 12 + fx, cy: 12 + fy });
    const a = -24 * near * ready + play * (44 * scurry) + 26 * tock - 18 * windUp + 50 * hold - 42 * apart;
    const b = 122 + play * 24 * trail - 40 * hold + 36 * apart;
    set(hand, { d: hands(12 + fx, 12.2 + fy, a, 2.2 * (1 - .15 * hold), b, 1.887 * (1 - .1 * hold)) });

    // Strap ends bend away from the gaze; pressure draws them in tight.
    const bend = -x * (.9 * look + .45 * ready);
    const spread = .7 * flare - .35 * hold;
    const ax = fx * .8, ay = fy * .8;
    const tx = bend + .2 * sway + .4 * catchUp + .85 * windUp, ty = cap(-.8 * flexTop + 1 * hold - .6 * flare + .3 * fy - 1 * catchUp + .3 * rollBack, -.8, 1.2);
    set(top, {
      d: `M${pt(16.13 + ax, 7.66 + ay)}L${pt(15.32 + tx + spread, 3.61 + ty)}A2 2 0 0 0 ${pt(13.32 + tx + spread, 2 + ty)}`
        + `H${f(10.64 + tx - spread)}A2 2 0 0 0 ${pt(8.64 + tx - spread, 3.61 + ty)}L${pt(7.86 + ax, 7.66 + ay)}`,
    });
    const bx = bend - .2 * sway, by = cap(.75 * flexBottom - 1 * hold + .6 * flare + .3 * fy + .6 * bow, -1.2, .8);
    // Bowing pushes the strap's sides out; the end curls flat against the wrist.
    const belly = .8 * bow;
    set(bottom, {
      d: `M${pt(7.88 + ax, 16.36 + ay)}Q${pt(8.28 + (ax + bx - spread) / 2 - belly, 18.36 + (ay + by) / 2)} ${pt(8.68 + bx - spread, 20.36 + by)}`
        + `A2 2 0 0 0 ${pt(10.68 + bx - spread, 21.97 + by)}`
        + `H${f(13.4 + bx + spread)}A2 2 0 0 0 ${pt(15.4 + bx + spread, 20.36 + by)}`
        + `Q${pt(15.8 + (ax + bx + spread) / 2 + belly, 18.34 + (ay + by) / 2)} ${pt(16.21 + ax, 16.31 + ay)}`,
    });
  };
};

// Radio read the shipping news to a switched-off set all winter. Now it
// coughs, sends the near rings out first and waits for the far ones to hear
// something back. Live, the rings keep rippling out from the middle.
export const Radio: Drawing = root => {
  const innerRight = path(root, "");
  const outerRight = path(root, "");
  const outerLeft = path(root, "");
  const innerLeft = path(root, "");
  const dot = part(root, "circle", { cx: 12, cy: 12, r: 2 });
  const arc = (node: SVGElement, cx: number, cy: number, r: number, middle: number, half: number) => {
    const p = (deg: number) => pt(cx + r * Math.cos(deg * rad), cy + r * Math.sin(deg * rad));
    set(node, { d: `M${p(middle - half)}A${f(r)} ${f(r)} 0 0 1 ${p(middle + half)}` });
  };

  return ({ near, x, y, over, open, hold, t, click }) => {
    const { go, free, look, play } = weights(over, hold, click);
    const beat = t % 2.2;
    const loop = play * (1 - .6 * open), live = free * open;

    const cough = loop * (pulse(beat, .02, .1, .26) + .45 * pulse(beat, .28, .35, .48));
    const innerOut = loop * pulse(beat, .12, .38, .78), outerOut = loop * pulse(beat, .32, .62, 1.02);
    const outerIn = loop * pulse(beat, .96, 1.3, 1.92), innerIn = loop * pulse(beat, 1.1, 1.46, 2.06);
    const dotIn = loop * pulse(beat, 1.2, 1.56, 2.16);
    const listen = loop * pulse(beat, 1.4, 1.78, 2.2);
    const pop = go * pulse(click, 0, .1, .3);
    const flareIn = go * (pulse(click, .04, .18, .42) - .25 * pulse(click, .4, .56, .82));
    const flareOut = go * (pulse(click, .14, .3, .56) - .25 * pulse(click, .5, .68, .96));
    const rippleIn = live * swell(t, 2.2), rippleOut = live * swell(t, 2.2, -.16), beacon = live * swell(t, 2.2, .1);

    const ox = .7 * x * look, oy = .7 * y * look;
    const right = clamp(x) * look, left = clamp(-x) * look;
    const lean = 10 * y * look + 12 * listen;
    const outerBase = 10 + .7 * outerOut - 1.25 * outerIn - 2.2 * hold + .7 * flareOut + .55 * rippleOut;
    const innerBase = 6 + 1.1 * innerOut - 1 * innerIn - 1.4 * hold + 1.3 * flareIn + .7 * rippleIn - .6 * live * swell(t, 2.2, .5)
      + .2 * near * look;
    const ring = (side: number, toward: number) => {
      const cx = 12 + .45 * ox, cy = 12 + .45 * oy;
      const outer = Math.min(outerBase + .8 * toward, 10.85 - side * .45 * ox);
      const inner = Math.min(innerBase + .6 * toward, outer - 2.7);
      const middle = side > 0 ? lean : 180 - lean;
      arc(side > 0 ? outerRight : outerLeft, cx, cy, outer, middle + 6 * listen, 45 + 5 * toward);
      arc(side > 0 ? innerRight : innerLeft, cx, cy, inner, middle, 45 + 4 * toward);
      return inner;
    };
    const inner = Math.min(ring(1, right), ring(-1, left));
    const r = 2 + .7 * cough - .5 * dotIn - .8 * hold + .9 * pop + .3 * beacon;
    set(dot, { cx: 12 + ox, cy: 12 + oy, r: cap(r, .9, inner - 2.75) });
  };
};

// Video filmed the office outing and every frame is the chief clerk's hat.
// The lens cone opens to find you, narrows when it loses its nerve, and the
// body tips to keep you in the middle.
export const Video: Drawing = root => {
  const body = part(root, "g");
  const cone = path(body, "");
  const box = part(body, "rect", { x: 2, y: 6, width: 14, height: 12, rx: 2 });

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.1;

    const pinch = play * (pulse(beat, 1.96, 2.28, 2.5) + pulse(beat + 2.1, 1.96, 2.28, 2.5));
    const flare = play * pulse(beat, .3, .56, 1.06);
    const lean = play * pulse(beat, .46, .76, 1.26);
    const search = play * (pulse(beat, .55, .8, 1.1) - pulse(beat, 1.01, 1.33, 1.64)
      + .8 * pulse(beat, 1.52, 1.77, 2.1));
    const doubt = play * pulse(beat, 1.3, 1.56, 1.9);
    const rockBack = play * pulse(beat, 1.12, 1.5, 2.04);
    const snap = go * pulse(click, 0, .1, .36);
    const recoil = go * pulse(click, .08, .25, .56);
    const tremble = go * pulse(click, .3, .46, .96) * wave(click, .09);

    const open = cap(1 - .35 * pinch + .35 * flare - .15 * doubt - .5 * hold + .45 * snap + .12 * tremble + .08 * near * look, .4, 1.4);
    const dy = 1.8 * y * look + 1.55 * search;
    const dx = .5 * x * look - .5 * hold + .3 * flare;
    const top = 11.968 - 4.098 * open + dy, bottom = 11.968 + 4.098 * open + dy;
    set(cone, {
      d: `M16 13L${pt(21.223 + dx, bottom + .416)}A.5 .5 0 0 0 ${pt(22 + dx, bottom)}V${f(top)}`
        + `A.5 .5 0 0 0 ${pt(21.248 + dx, top - .432)}L16 10.5`,
    });
    // The case draws in around the pinched lens before leaning out again.
    set(box, { x: 2 + 1.25 * pinch, width: 14 - 1.25 * pinch, y: 6 + .5 * hold + .9 * pinch, height: 12 - hold - 1.8 * pinch });
    pose(body, {
      x: .45 * x * look + .6 * lean - .45 * rockBack - .9 * recoil,
      turn: 4 * y * look + 3 * lean - 2 * rockBack + 3.5 * search,
      cx: 9, cy: 12,
    });
  };
};

type Grip = { x: number; y: number; turn: number };

// The shared handset outline. The earpiece and mouthpiece move as rigid ends
// around their own centres and the two long curves of the handle stretch to follow.
function handset(root: SVGGElement) {
  const node = path(root, "");
  const mover = ({ x, y, turn }: Grip, px: number, py: number) => {
    const c = Math.cos(turn * rad), s = Math.sin(turn * rad);
    return (ux: number, uy: number) => pt(px + x + c * (ux - px) - s * (uy - py), py + y + s * (ux - px) + c * (uy - py));
  };
  return (ear: Grip, mouth: Grip, arch: number) => {
    const e = mover(ear, 5.5, 5.5), m = mover(mouth, 18.5, 18.5);
    set(node, {
      d: `M${m(13.832, 16.568)}A1 1 0 0 0 ${m(15.045, 16.265)}L${m(15.4, 15.8)}A2 2 0 0 1 ${m(17, 15)}L${m(20, 15)}`
        + `A2 2 0 0 1 ${m(22, 17)}L${m(22, 20)}A2 2 0 0 1 ${m(20, 22)}A${f(18 * arch)} ${f(18 * arch)} 0 0 1 ${e(2, 4)}`
        + `A2 2 0 0 1 ${e(4, 2)}L${e(7, 2)}A2 2 0 0 1 ${e(9, 4)}L${e(9, 7)}A2 2 0 0 1 ${e(8.2, 8.6)}L${e(7.732, 8.951)}`
        + `A1 1 0 0 0 ${e(7.44, 10.184)}A${f(14 * arch)} ${f(14 * arch)} 0 0 0 ${m(13.832, 16.568)}`,
    });
  };
}

// Phone hung by the door for forty years and answered on the first ring every
// time. The earpiece jolts up before the bell has finished, the mouthpiece
// swings round after, and it hangs half off the hook, listening.
export const Phone: Drawing = root => {
  const draw = handset(root);

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 1.6;

    const ring = play * (pulse(beat, 0, .06, .17) + pulse(beat, .2, .26, .38));
    const arch = play * pulse(beat, .1, .36, .78);
    const swing = play * (pulse(beat, .3, .5, .8) - .5 * pulse(beat, .7, .9, 1.16) + .25 * pulse(beat, 1.06, 1.22, 1.42));
    const listen = play * pulse(beat, .98, 1.3, 1.6);
    // The mouthpiece swings in on a long arc, then the earpiece cocks to hear the answer.
    const tuckIn = play * (pulse(beat, .6, .96, 1.32) - .3 * pulse(beat, 1.24, 1.42, 1.6));
    const cock = play * pulse(beat, 1.06, 1.32, 1.6);
    const kick = go * pulse(click, 0, .12, .4);
    const trail = go * pulse(click, .12, .28, .56);
    const drop = go * pulse(click, .44, .6, .86);

    const lift = .35 * near * look + .9 * ring + .9 * kick;
    const ear = {
      x: cap(.9 * x * look + .25 * ring + .4 * listen + .4 * cock + .8 * hold - .2 * kick, -.8, 1.2),
      y: cap(.9 * y * look - lift + .25 * listen + .4 * cock + 1.1 * hold + .3 * drop, -.85, 1.4),
      turn: -8 * ring - 6 * x * look + 7 * listen + 14 * cock + 8 * hold - 10 * kick + 4 * drop,
    };
    const mouth = {
      x: cap(.2 * x * look - .5 * hold - .25 * trail - .9 * tuckIn, -1, .6),
      y: cap(.2 * y * look - .2 * hold - .6 * trail + .3 * drop - .8 * tuckIn, -1, .6),
      turn: 10 * swing + 16 * tuckIn + 6 * hold - 6 * trail,
    };
    draw(ear, mouth, 1 - .2 * arch - .1 * tuckIn - .08 * hold + .05 * kick);
  };
};

// PhoneCall has been on the line to its sister since supper and talks with its
// whole body. Chatter rolls off the earpiece, small ring first, the handset
// nods along, and when she gets a word in the rings pull back to listen.
export const PhoneCall: Drawing = root => {
  const large = path(root, "");
  const small = path(root, "");
  const draw = handset(root);
  const arc = (node: SVGElement, cx: number, cy: number, r: number, turn: number, earX: number) => {
    const p = (deg: number) => pt(cx + r * Math.cos(deg * rad), cy + r * Math.sin(deg * rad));
    // The leading end can sweep around, but the trailing end must clear the receiver.
    const start = Math.max(turn, Math.asin((12.4 + earX - cx) / r) / rad);
    const end = Math.min(turn, Math.asin((11.85 - cy) / r) / rad);
    set(node, { d: `M${p(start - 90)}A${f(r)} ${f(r)} 0 0 1 ${p(end)}` });
  };

  return ({ near, x, y, over, open, hold, t, click }) => {
    const { go, free, look, play } = weights(over, hold, click);
    const beat = t % 1.8;
    // Live, only the staggered ripple plays, so in and out beats never cancel.
    const loop = play * (1 - open), live = free * open;

    const smallOut = loop * pulse(beat, 0, .2, .46), largeOut = loop * pulse(beat, .14, .38, .72);
    // The reply: the small ring tucks deep, the big one sweeps after and the earpiece nods into the gap.
    const tuck = loop * pulse(beat, .56, .86, 1.2);
    const sweep = loop * (pulse(beat, .78, 1.08, 1.44) - .3 * pulse(beat, 1.38, 1.58, 1.8));
    const nodIn = loop * pulse(beat, 1.02, 1.34, 1.7);
    // A quick breath in before the next line of chatter.
    const breath = loop * pulse(beat, 1.5, 1.68, 1.8);
    const nod = loop * (pulse(beat, .3, .5, .76) - .6 * pulse(beat, .7, .86, 1.06) + .45 * pulse(beat, 1.04, 1.22, 1.44));
    const largeIn = loop * pulse(beat, .8, 1.1, 1.52), smallIn = loop * pulse(beat, .96, 1.26, 1.72);
    const lean = loop * pulse(beat, 1.3, 1.56, 1.8);
    const flickSmall = go * pulse(click, 0, .12, .36), flickLarge = go * pulse(click, .08, .22, .46);
    const rock = go * pulse(click, .12, .3, .6);
    const late = go * (pulse(click, .46, .64, .9) + pulse(click, .56, .74, 1));
    const rollSmall = live * swell(t, 1.8), rollLarge = live * swell(t, 1.8, -.16);

    const ox = .5 * x * look - .45 * hold, oy = .5 * y * look + .25 * hold;
    const turn = 7 * (x - y) * look + 4 * lean;
    const largeR = Math.min(9 + .75 * largeOut - .7 * largeIn - 1.2 * hold + .8 * flickLarge - .3 * late + .55 * rollLarge,
      9.9 - ox, 9.9 + oy);
    const smallR = Math.min(5 + .25 * near * look + .9 * smallOut - .6 * smallIn - 1.5 * tuck - 1.1 * breath - .8 * hold + 1 * flickSmall - .25 * late + .7 * rollSmall, largeR - 2.9);
    const ear = {
      x: cap(.6 * x * look + .5 * hold + .2 * nod + .7 * nodIn - .6 * breath + .35 * smallOut, -.8, 1),
      y: cap(.6 * y * look + .55 * nod + .3 * nodIn - .6 * smallOut + .5 * hold - .5 * rock - .25 * open, -.85, 1),
      turn: 4 * (x - y) * look + 5 * nod + 10 * nodIn - 6 * breath + 6 * hold - 7 * rock - 4 * open,
    };
    arc(large, 13 + ox, 11 + oy, largeR, turn - 16 * sweep, ear.x);
    arc(small, 13 + ox, 11 + oy, smallR, turn + 6 * tuck, ear.x);
    const mouth = { x: cap(-.4 * hold, -1, .6), y: cap(-.3 * hold + .2 * rock, -1, .6), turn: -3 * nod + 5 * hold - 3 * rock };
    draw(ear, mouth, 1 - .06 * hold - .06 * nod);
  };
};

// MicVocal sang one verse at the Christmas social and has chased that silence
// since. The head tips back for the high note, the handle swings under it and
// the cord snakes behind like the train of a very small gown.
export const MicVocal: Drawing = root => {
  const handle = path(root, "");
  const cord = path(root, "");
  const head = part(root, "circle", { cx: 16, cy: 7, r: 5 });

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.3;

    const tip = play * pulse(beat, 0, .26, .68);
    const swing = play * pulse(beat, .14, .4, .86);
    const waveNear = play * (pulse(beat, .38, .6, .9) + .5 * pulse(beat, 1.6, 1.86, 2.2));
    const waveFar = play * (pulse(beat, .6, .84, 1.16) + .4 * pulse(beat, 1.82, 2.06, 2.3));
    // The grip swings back under the held note and sends a bigger bend down the cord to a late flick.
    const swingBack = play * (pulse(beat, .56, .92, 1.34) - .35 * pulse(beat, 1.26, 1.5, 1.8));
    const bendNear = play * pulse(beat, .84, 1.1, 1.42), bendFar = play * pulse(beat, 1.1, 1.38, 1.72);
    const flick = play * pulse(beat, 1.46, 1.76, 2.14);
    const breathe = play * pulse(beat, 1.28, 1.74, 2.22);
    const reach = play * pulse(beat, 1.66, 1.98, 2.3);
    const throwBack = go * pulse(click, 0, .12, .4);
    const follow = go * pulse(click, .1, .25, .5);
    const crack = go * pulse(click, .2, .34, .6);
    const ripple = go * pulse(click, .44, .64, .96) * wave(click, .28);

    const hx = .8 * x * look + .25 * near * look + .5 * tip + .25 * swingBack - .6 * breathe + .45 * reach - .9 * hold + .7 * throwBack;
    const hy = Math.max(-.85, .8 * y * look - .7 * tip - .3 * swingBack + .6 * breathe - .7 * reach + .9 * hold - .8 * throwBack);
    set(head, { cx: 16 + hx, cy: 7 + hy, r: 5 - .4 * hold });
    const uncurl = play * (pulse(beat, 1.92, 2.17, 2.48) + pulse(beat + 2.3, 1.92, 2.17, 2.48));
    const sx = .75 * swing - 1.1 * swingBack - .9 * uncurl - .3 * x * look + .2 * hold + .7 * follow, sy = -.25 * swing + .45 * swingBack + .2 * y * look - .3 * follow;
    set(handle, {
      d: `M${pt(11 + hx, 7.601 + hy)}L${pt(5.006 + sx, 15.791 + sy)}A1 1 0 0 0 ${pt(5.106 + sx, 17.089 + sy)}`
        + `L${pt(5.923 + sx, 17.907 + sy)}A1 1 0 0 0 ${pt(7.237 + sx, 17.994 + sy)}L${pt(15.09 + hx, 12 + hy)}`,
    });

    // The loose end curls away from the gaze; a wave travels from the grip to the tail.
    const tx = -.8 * x * look + 2.75 * uncurl + .6 * flick - 1.9 * hold + 1 * crack;
    const ty = cap(-.6 * y * look - 1.3 * flick + .6 * uncurl + .2 * hold - .2 * crack, -1.2, .6);
    const near1 = -.9 * waveNear - 1.3 * bendNear - .3 * hold - .5 * crack + .3 * ripple;
    const far1 = -.8 * waveFar + .95 * uncurl - 1.2 * bendFar - .9 * hold + .5 * ripple;
    const squeeze = 1 - .14 * hold + .04 * crack;
    const cx = (n: number) => f(5.5 + sx + (n - 5.5) * squeeze);
    set(cord, {
      d: `M${cx(16.5 + tx)} ${f(21.174 + ty)}C${cx(15.5 + .6 * tx)} ${f(20.5 + .6 * ty + .3 * far1)} ${cx(14.372)} ${f(20 + far1)} ${cx(13)} ${f(20 + far1)}`
        + `C${cx(10.942)} ${f(20 + far1)} ${cx(9.072)} ${f(22.356 + near1)} ${cx(7)} ${f(22 + near1)}`
        + `S${cx(4.225 + .8 * sx)} ${f(18.631 + .8 * sy)} ${pt(5.5 + sx, 17.5 + sy)}`,
    });
  };
};

// Headset worked the complaints line and learned most people only want to be
// heard to the end. The boom curls in when you start, the cups press a little
// tighter and it nods along until it is sure you have finished.
export const Headset: Drawing = root => {
  const set1 = part(root, "g");
  const leftCup = path(set1, "");
  const band = path(set1, "");
  const rightCup = path(set1, "");
  const boom = path(set1, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.5;

    const curl = play * (ramp(beat, 0, .31) - ramp(beat, 1, 1.55));
    const squeeze = play * (ramp(beat, .14, .55) - ramp(beat, 1.2, 1.76) + .3 * pulse(beat, 1.86, 2.02, 2.2) + .25 * pulse(beat, 2.18, 2.32, 2.5));
    // Three nods: the cups take turns rising under a deeper band dip and the boom swings after each.
    const nodA = play * pulse(beat, .94, 1.2, 1.54), nodB = play * pulse(beat, 1.48, 1.74, 2.08), nodC = play * pulse(beat, 2.02, 2.26, 2.5);
    const dip = play * pulse(beat, .4, .72, 1.14) + nodA + nodB + .8 * nodC;
    const swingBoom = play * (.8 * pulse(beat, .52, .76, 1.02) + pulse(beat, 1.12, 1.36, 1.66) + pulse(beat, 1.66, 1.9, 2.22) + .7 * pulse(beat, 2.18, 2.36, 2.5));
    const flick = go * (pulse(click, 0, .1, .26) - .8 * pulse(click, .18, .3, .5));
    const spring = go * (pulse(click, .12, .28, .56) - .3 * pulse(click, .52, .68, .9));
    const lift = go * (pulse(click, .22, .4, .7) - .3 * pulse(click, .62, .78, .98));

    const lx = .35 * x * look + .7 * squeeze + .75 * hold - .7 * spring;
    const rx = .35 * x * look - .7 * squeeze - .75 * hold + .7 * spring;
    const cy = .4 * hold + .15 * y * look;
    const listen = play * pulse(beat, .56, .81, 1.06);
    const ly = cy + .45 * listen - .9 * nodA + .3 * nodB - .6 * nodC, ry = cy - 1.1 * listen + .3 * nodA - .9 * nodB + .2 * nodC;
    set(leftCup, {
      d: `M${pt(3 + lx, 11 + ly)}H${f(6 + lx)}A2 2 0 0 1 ${pt(8 + lx, 13 + ly)}V${f(16 + ly)}`
        + `A2 2 0 0 1 ${pt(6 + lx, 18 + ly)}H${f(5 + lx)}A2 2 0 0 1 ${pt(3 + lx, 16 + ly)}Z`,
    });
    set(rightCup, {
      d: `M${pt(21 + rx, 11 + ry)}V${f(16 + ry)}A2 2 0 0 1 ${pt(19 + rx, 18 + ry)}H${f(18 + rx)}`
        + `A2 2 0 0 1 ${pt(16 + rx, 16 + ry)}V${f(13 + ry)}A2 2 0 0 1 ${pt(18 + rx, 11 + ry)}Z`,
    });
    const halfSpan = (18 + rx - lx) / 2;
    const height = Math.min(9.8, 9 - 1.1 * dip - .9 * hold + .7 * lift - .3 * cy + .2 * near * look);
    set(band, { d: `M${pt(3 + lx, 11 + ly)}A${f(halfSpan)} ${f(height)} 0 1 1 ${pt(21 + rx, 11 + ry)}` });

    // The boom pivots where it leaves the right cup and curls its tip inward.
    const turn = cap(16 * curl + 11 * swingBoom + 9 * clamp(-x) * look - 9 * y * look + 10 * hold - 6 * flick, -5, 24);
    const reach = 1 - .25 * curl - .28 * listen - .2 * clamp(x) * look - .15 * hold;
    const c = Math.cos(turn * rad), s = Math.sin(turn * rad);
    const ax = 21 + rx, ay = 16 + ry;
    // Keep the tip clear of the opposite cup at the top of a nod.
    const span = Math.min(4 + 5 * reach, (ax - 6 * s - (8 + lx + 3.1)) / c);

    const at = (ux: number, uy: number) => pt(ax + c * ux - s * uy, ay + s * ux + c * uy);
    set(boom, { d: `M${pt(ax, ay)}L${at(0, 2)}A4 4 0 0 1 ${at(-4, 6)}L${at(-span, 6)}` });
    pose(set1, { turn: 4 * x * look, cx: 12, cy: 14 });
  };
};
