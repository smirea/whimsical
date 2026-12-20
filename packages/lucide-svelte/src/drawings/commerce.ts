import { clamp, mix, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const pt = (x: number, y: number) => `${f(x)} ${f(y)}`;
const rad = Math.PI / 180;

// Folded from a misprinted timetable, Navigation hunts for its heading in
// shrinking swings with the tail wings fluttering after, then locks on and
// gives one certain nudge forward.
export const Navigation: Drawing = root => {
  const dart = path(root, "");
  // Heading runs from the tail notch to the nose. Span runs toward the right wing.
  const hx = Math.SQRT1_2, hy = -Math.SQRT1_2, vx = Math.SQRT1_2, vy = Math.SQRT1_2;

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.8;

    const hunt = play * (1 - ramp(beat, .05, 1.2)) * Math.sin(2 * Math.PI * beat / .5);
    const flutter = play * ramp(beat, 0, .15) * (1 - ramp(beat, .25, 1.35)) * Math.sin(2 * Math.PI * (beat - .08) / .5);
    const nudge = play * pulse(beat, 1.05, 1.3, 1.72);
    const brace = play * pulse(beat, 1.15, 1.45, 1.8);
    const shoot = go * pulse(click, 0, .14, .45);
    const narrow = go * pulse(click, 0, .12, .42);
    const glide = go * pulse(click, .35, .6, 1);

    // Turning by the cross product keeps the nose continuous when the pointer passes behind it.
    const toward = hx * y - hy * x;
    const turn = 30 * toward * look + 17 * hunt;
    const advance = 1.4 * nudge - 1.7 * hold + 2.1 * shoot - .5 * glide + .4 * near * look;
    const spread = .9 * near * look + 1.4 * hold - 1.3 * narrow + .7 * glide + .5 * brace;
    const left = spread + .8 * flutter, right = spread - .8 * flutter;
    const sweep = .9 * narrow + .3 * hold;
    const lx = -vx * left - hx * sweep, ly = -vy * left - hy * sweep;
    const rx = vx * right - hx * sweep, ry = vy * right - hy * sweep;
    const nx = .4 * hx * hold, ny = .4 * hy * hold;
    set(dart, {
      d: `M${pt(10.03 + nx, 15.76 + ny)}A3 3 0 0 0 ${pt(8.23 + nx, 13.96 + ny)}L${pt(2.52 + lx, 11.88 + ly)}`
        + `A1 1 0 0 1 ${pt(2.62 + lx, 10.08 + ly)}L19.62 3.08A1 1 0 0 1 20.92 4.38L${pt(13.92 + rx, 21.38 + ry)}`
        + `A1 1 0 0 1 ${pt(12.06 + rx, 21.34 + ry)}Z`,
    });
    pose(dart, { turn, x: hx * advance + .9 * x * look, y: hy * advance + .9 * y * look, cx: 13, cy: 11 });
  };
};

// Compass has private doubts about north. The needle swings off for a look,
// quivers back past true while the ring leans after it, then sneaks one more.
export const Compass: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const needle = path(root, "");
  // The needle outline measured along its axis (toward the first tip) and across it.
  const outline = (turn: number, along: number, across: number, sx: number, sy: number) => {
    const a = (turn - 45) * rad, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    const at = (u: number, v: number) => pt(12 + sx + ux * u * along + vx * v * across, 12 + sy + uy * u * along + vy * v * across);
    const r = 2 * Math.sqrt(along * across);
    return `M${at(6, 0)}L${at(.8945, 2.5505)}A${f(r)} ${f(r)} 0 0 1 ${at(-.8945, 2.5505)}L${at(-6, 0)}`
      + `L${at(-.8945, -2.5505)}A${f(r)} ${f(r)} 0 0 1 ${at(.8945, -2.5505)}Z`;
  };

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.4;

    const wide = play * pulse(beat, 0, .38, .78);
    const past = play * pulse(beat, .55, .85, 1.3);
    const quiver = play * pulse(beat, .7, 1.05, 1.6) * wave(t, .16);
    const peek = play * pulse(beat, 1.5, 1.85, 2.4);
    const lean = play * (pulse(beat, .12, .55, 1.05) - .6 * pulse(beat, .85, 1.2, 1.6) + .6 * pulse(beat, 1.65, 2.02, 2.4));
    // The whip is a bounded sweep, weighted by pressure like every other beat:
    // a long swing round, a hard overshoot back past north and two rebounds.
    // A re-press mid-sweep only scales it down, never resets a half-done turn.
    const whip = go * (115 * pulse(click, 0, .2, .46) - 42 * pulse(click, .36, .52, .7));
    const wobble = go * (14 * pulse(click, .6, .74, .88) - 5 * pulse(click, .8, .9, 1));
    const rock = go * (.9 * pulse(click, .08, .26, .48) - .7 * pulse(click, .4, .58, .8));
    const pop = go * pulse(click, .04, .18, .42);

    const toward = Math.SQRT1_2 * (x + y);
    const turn = 40 * toward * look + 55 * wide - 20 * past + 10 * quiver + 28 * peek + whip + wobble;
    const along = 1 + .07 * near * look - .18 * hold + .08 * pop;
    const across = 1 + .22 * hold;
    set(needle, { d: outline(turn, along, across, .7 * x * look, .7 * y * look) });
    set(ring, {
      cx: 12 + .5 * x * look + 1 * lean + rock,
      cy: 12 + .5 * y * look - .3 * lean,
      r: 10 - 1.2 * hold + .5 * pop,
    });
  };
};

// Flag dried on the radiator after the royal visit was rained off. It still
// practises: a ripple runs pole to edge, the edge cracks up like a clap and
// the pole leans back to bear it. Selected, it holds out taut and still.
export const Flag: Drawing = root => {
  const flag = path(root, "");
  const ripple = (d: number) => {
    const u = d / 2.2;
    return 2.33 * u * Math.exp(-u * u);
  };

  return ({ near, x, y, over, open, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const calm = 1 - open;
    const look = free * (1 - .3 * over) * calm;
    const play = over * free * calm;
    const beat = t % 2;

    // A deeper first crest carries visibly through the cloth before the edge pulls.
    const crest1 = 4 + 19 * beat / .95, wave1 = 2.9 * play * pulse(beat, 0, .15, .95);
    const snap = play * pulse(beat, .48, .74, 1.1);
    const brace = play * pulse(beat, .72, 1, 1.5);
    const crest2 = 2 + 21 * (beat - 1.02) / .9, wave2 = 1.6 * play * pulse(beat, 1.02, 1.3, 2);
    const flick = play * pulse(beat, 1.55, 1.78, 2);
    const crack = go * pulse(click, 0, .12, .38);
    const rockBack = go * pulse(click, .1, .3, .58);
    const crest3 = 4 + 19 * click / .95, wave3 = 1.1 * go * pulse(click, .22, .4, .95);
    const gather = .32 * hold;

    // The cloth streams toward the pointer. Pulling right stretches it, pulling left bunches it.
    const stretch = (1 + .1 * clamp(x) * look - .1 * clamp(-x) * look + .1 * crack + .03 * open) * (1 - gather);
    const lift = 1.8 * snap + 1.3 * flick + .9 * crack + .8 * open + 1.3 * y * look * -1 + .4 * near * look;
    const turn = -4 * x * look - 5 * brace - 2.5 * flick + 7 * hold - 4 * rockBack;
    const at = (px: number, py: number) => {
      const u = (px - 4) / 16;
      const dy = -Math.sqrt(u) * (wave1 * ripple(px - crest1) + wave2 * ripple(px - crest2) + wave3 * ripple(px - crest3))
        - lift * u * u + .9 * hold * u * Math.sin(u * 9);
      return pt(4 + (px - 4) * stretch + .4 * snap * u, py + dy);
    };
    set(flag, {
      d: `M4 22L4 4A1 1 0 0 1 ${at(4.4, 3.2)}A6 6 0 0 1 ${at(8, 2)}C${at(11, 2)} ${at(13, 4)} ${at(15.333, 4)}`
        + `Q${at(17.333, 4)} ${at(18.4, 3.2)}A1 1 0 0 1 ${at(20, 4)}L${at(20, 14)}A1 1 0 0 1 ${at(19.6, 14.8)}`
        + `A6 6 0 0 1 ${at(16, 16)}C${at(13, 16)} ${at(11, 14)} ${at(8, 14)}A6 6 0 0 0 4 15.528`,
    });
    pose(flag, { turn, cx: 4, cy: 22 });
  };
};

// Award won the neatest counter in 1931 and tries to be modest about it. The
// medal swings away, oh this old thing, and the ribbon tails shuffle below.
export const Award: Drawing = root => {
  const ribbon = path(root, "");
  const medal = part(root, "circle", { cx: 12, cy: 8, r: 6 });

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.2;

    const swing = play * (-1.7 * pulse(beat, 0, .34, .74) + 1.3 * pulse(beat, .58, .92, 1.34) - .3 * pulse(beat, 1.2, 1.4, 1.65));
    const kick = play * (1.5 * pulse(beat, .14, .48, .88) - 1.2 * pulse(beat, .72, 1.08, 1.48));
    const one = play * pulse(beat, 1.28, 1.45, 1.7), two = play * pulse(beat, 1.55, 1.74, 2), three = play * pulse(beat, 1.85, 2.02, 2.2);
    const proud = play * pulse(beat, 1.25, 1.7, 2.2);
    const bounce = go * (2.2 * pulse(click, 0, .15, .42) - .6 * pulse(click, .38, .55, .75));
    const together = go * pulse(click, .04, .17, .38);
    const flapLeft = go * pulse(click, .3, .45, .66), flapRight = go * pulse(click, .42, .58, .82);

    const mx = 1.5 * x * look + swing + .6 * one - .6 * two, my = 1.1 * y * look - .3 * near * look + 1.6 * hold - bounce - .9 * proud + .5 * three;
    set(medal, { cx: 12 + mx, cy: 8 + my, r: 6 + .25 * hold });
    // The tails counter-swing against the medal and splay under its weight.
    const splay = 1.6 * hold + .5 * near * look;
    const lx = kick - 1.2 * x * look - splay + 1.2 * together - .9 * flapLeft + .9 * one - .5 * three;
    const rx = kick - 1.2 * x * look + splay - 1.2 * together + .9 * flapRight - .9 * two + .5 * three;
    const ly = -.5 * y * look - .6 * hold - 2 * one - .5 * flapLeft;
    const ry = -.5 * y * look - .6 * hold - 2 * two - .5 * flapRight;
    const tx = .8 * mx, ty = .8 * my;
    const nx = .5 * (lx + rx) + .2 * mx, ny = .5 * (ly + ry) + .3 * my;
    set(ribbon, {
      d: `M${pt(15.477 + tx, 12.89 + ty)}L${pt(16.992 + rx, 21.416 + ry)}A.5 .5 0 0 1 ${pt(16.182 + rx, 21.886 + ry)}`
        + `L${pt(12.602 + nx, 19.199 + ny)}A1 1 0 0 0 ${pt(11.405 + nx, 19.199 + ny)}L${pt(7.819 + lx, 21.885 + ly)}`
        + `A.5 .5 0 0 1 ${pt(7.009 + lx, 21.416 + ly)}L${pt(8.523 + tx, 12.89 + ty)}`,
    });
  };
};

// Cart fetched forty sacks to the wrong door. It sets off well, rolling right
// off the shove, until the front wheel swings wide on its own business and
// the whole cart has to be coaxed round with the basket rocking.
export const ShoppingCart: Drawing = root => {
  const body = part(root, "g");
  const frame = path(body, "");
  const basket = path(body, "M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25");
  const front = part(root, "circle", { cx: 18, cy: 20, r: 2 });
  const rear = part(root, "circle", { cx: 8, cy: 20, r: 2 });

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.1;

    const shove = play * pulse(beat, 0, .14, .4);
    const roll = play * (ramp(beat, .08, .55) - ramp(beat, .95, 1.6)) - .6 * play * pulse(beat, 1.45, 1.78, 2.1);
    const wide = play * pulse(beat, .42, .74, 1.15);
    const coax = play * pulse(beat, .9, 1.2, 1.55);
    const rock = play * pulse(beat, 1.05, 1.4, 2.1) * wave(t, .35);
    const hop = go * pulse(click, 0, .16, .42);
    const rearUp = go * pulse(click, .04, .2, .44), frontUp = go * pulse(click, .13, .29, .54);
    const land = go * pulse(click, .4, .52, .68);
    const wobble = go * pulse(click, .45, .7, 1) * wave(click, .18);

    // Pushing down on the handle lifts the front; the cart rolls toward the pointer.
    const tilt = 3 * y * look - 4 * shove + 3 * wide - 2.5 * coax + 3 * wobble + 1.5 * hold;
    const bx = .9 * x * look + 1.3 * roll, by = .5 * y * look + 1.1 * hold - 2.2 * hop + .5 * land;
    const hx = -.8 * x * look - .5 * roll, hy = 1.3 * shove + 1.2 * hold - .5 * near * look;
    set(frame, {
      d: `M${pt(2.05 + hx, 2.05 + hy)}L${pt(3.149 + hx, 2.022 + hy)}A1 1 0 0 1 ${pt(4.157 + .5 * hx, 2.837 + .5 * hy)}`
        + "L6.847 17.184A1 1 0 0 0 7.83 18H18",
    });
    pose(body, { x: bx, y: by, turn: tilt, cx: 8, cy: 20 });
    pose(basket, { turn: 7 * rock + 2 * near * look - 2 * coax, cx: 6.5, cy: 14 });
    const a = tilt * rad;
    const spread = .8 * hold;
    set(rear, { cx: 8 + bx - spread, cy: 20 + .4 * y * look - 1.7 * rearUp - .4 * hop });
    set(front, {
      cx: 8 + 10 * Math.cos(a) + bx + spread + 1.3 * wide,
      cy: 20 + 10 * Math.sin(a) + .4 * y * look - .3 * wide - 1.7 * frontUp - .4 * hop,
    });
  };
};

// Card signs for every parcel with one short dash, and the first one came out
// crooked. So it practises: the card tilts, the stripe slides late behind it
// and the dash goes out long and back, twice, like a signature.
export const CreditCard: Drawing = root => {
  const card = part(root, "g");
  const edge = path(card, "");
  const stripe = path(card, "");
  const dash = path(card, "");
  const tiltAt = (b: number) => 6 * pulse(b, 0, .32, .9) - 4 * pulse(b, .85, 1.22, 1.7) + 1.5 * pulse(b, 1.55, 1.72, 1.9);

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.9;

    const tilt = 1.3 * play * tiltAt(beat);
    const lag = 1.3 * play * tiltAt((beat + 1.9 - .14) % 1.9) - tilt;
    const sign = play * (3.4 * pulse(beat, .25, .42, .6) - .9 * pulse(beat, .5, .6, .7) + 3 * pulse(beat, .62, .8, 1) - .9 * pulse(beat, .92, 1.02, 1.12)
      + .9 * pulse(beat, 1.35, 1.48, 1.62));
    const flat = go * pulse(click, 0, .1, .3);
    const swipe = go * (2.1 * pulse(click, .02, .2, .45) - .8 * pulse(click, .4, .58, .8));
    const trail = go * (pulse(click, .08, .26, .5) - .6 * pulse(click, .45, .62, .85));
    const flick = go * pulse(click, .08, .25, .6);

    // The near edge grows a little, as if the card turned to face the pointer.
    const gx = x * look, gy = y * look;
    // The pen bears down on the second try. The plastic springs back
    // through level while the signature makes its last, smaller stroke.
    const flex = play * (pulse(beat, .59, .85, 1.16) - .76 * pulse(beat, 1.06, 1.31, 1.63));
    const bow = 1.4 * hold - .5 * flat + 1.1 * flex;
    const hL = 7 - .6 * gx, hR = 7 + .6 * gx, wT = 10 - .5 * gy, wB = 10 + .5 * gy;
    const T = 12 - hL, T2 = 12 - hR, B = 12 + hR, B2 = 12 + hL;
    const L = 12 - wT, R = 12 + wT, L2 = 12 - wB, R2 = 12 + wB;
    set(edge, {
      d: `M${pt(L + 2, T)}Q${pt(12, .5 * (T + T2) + 2 * bow)} ${pt(R - 2, T2)}A2 2 0 0 1 ${pt(R, T2 + 2)}L${pt(R2, B - 2)}`
        + `A2 2 0 0 1 ${pt(R2 - 2, B)}Q${pt(12, .5 * (B + B2) + 2 * bow)} ${pt(L2 + 2, B2)}A2 2 0 0 1 ${pt(L2, B2 - 2)}L${pt(L, T + 2)}A2 2 0 0 1 ${pt(L + 2, T)}Z`,
    });
    // The stripe rides 5 of the card's 14 units down each side, sliding toward the pointer.
    // The lag is reversed and small so the stripe trails inside the tilt, and
    // the offset is softly bounded to keep clear of the top edge and the dash.
    const keep = (v: number) => -.4 + 1.6 * Math.tanh((v + .4) / 1.6);
    const dl = keep(.6 * gy - .5 * gx - .35 * lag - .7 * trail), dr = keep(.6 * gy + .5 * gx + .35 * lag + .5 * trail);
    const yl = mix(T, B2, (5 + dl) / 14), yr = mix(T2, B, (5 + dr) / 14);
    const xl = mix(L, L2, (5 + dl) / 14), xr = mix(R, R2, (5 + dr) / 14);
    set(stripe, { d: `M${pt(xl, yl)}Q${pt(12, .5 * (yl + yr) + 2 * bow)} ${pt(xr, yr)}` });
    const length = 2 - 1.99 * hold + sign + 4 * flick + .6 * near * look;
    set(dash, { d: `M${pt(6 + .995 * hold - .4 * gx, 14 + .6 * bow + .3 * gy)}h${f(length)}` });
    pose(card, { turn: 4 * gx * gy + tilt, x: .5 * gx + swipe, y: .4 * gy, cx: 12, cy: 12 });
  };
};

// Gift was wrapped in October and has forgotten what is inside. It gives
// itself a shake with the bow flopping after, then holds still with one
// corner of the lid lifted, listening for the rattle.
export const Gift: Drawing = root => {
  const box = part(root, "g");
  const ribbon = path(box, "");
  const body = path(box, "");
  const top = part(box, "g");
  const bow = path(top, "");
  part(top, "rect", { x: 3, y: 7, width: 18, height: 4, rx: 1 });

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.5;

    const shake = play * ramp(beat, 0, .08) * (1 - ramp(beat, .85, 1.2)) * Math.sin(2 * Math.PI * beat / .45);
    const flop = play * ramp(beat, .05, .18) * (1 - ramp(beat, .95, 1.4)) * Math.sin(2 * Math.PI * (beat - .1) / .45);
    const cock = play * (ramp(beat, 1.1, 1.4) - ramp(beat, 2.05, 2.45));
    const creak = play * ramp(beat, 1.35, 1.95) * (1 - ramp(beat, 1.95, 2.2));
    const rattle = play * pulse(beat, 1.62, 1.72, 1.9);
    const listen = cock * wave(t, .25);
    const pop = go * pulse(click, 0, .16, .42);
    const tall = go * pulse(click, .08, .3, .58);
    const crooked = go * (pulse(click, .3, .5, .8) - .35 * pulse(click, .72, .86, 1));
    const thud = go * pulse(click, .38, .5, .66);

    // When the lid cocks open the bow follows its hinge. Reaching
    // for the pointer too would push it past the top of a small button.
    const glance = look * (1 - .85 * cock);
    const gx = x * glance, gy = y * glance;
    // The lid hinges on whichever corner the combined tilt rolls toward, so
    // exactly one corner lifts on either side and the other never sinks in.
    const lidTurn = -8 * gx - 9 * cock - 4 * creak + 8 * crooked;
    const px = 12 + 9 * Math.tanh(lidTurn / 1.5), py = 11;
    const squat = 1.5 * hold + .4 * thud;
    const lift = -.8 * clamp(-gy) - 1.7 * pop - .4 * cock - .7 * rattle + squat;
    const a = lidTurn * rad;
    // Where the ribbon meets the lid, carried along by the lid's turn and lift.
    const kx = px + (12 - px) * Math.cos(a) - (7 - py) * Math.sin(a);
    const ky = py + (12 - px) * Math.sin(a) + (7 - py) * Math.cos(a) + lift;
    pose(top, { turn: lidTurn, cx: px, cy: py, y: lift });

    const w = .7 * hold;
    set(body, { d: `M${pt(20 + w, 11 + squat)}V19A2 2 0 0 1 ${pt(18 + w, 21)}H${f(6 - w)}A2 2 0 0 1 ${pt(4 - w, 19)}V${f(11 + squat)}` });
    set(ribbon, { d: `M${pt(kx, ky)}L12 21` });

    const height = 5 + 1.1 * clamp(-gy) - .9 * clamp(gy) + .5 * near * glance + cock - 2.4 * hold + 1.1 * tall + .3 * listen + .9 * rattle;
    const spread = 1.2 * hold - .4 * tall;
    const lean = 1.4 * gx - 1.6 * flop + .4 * listen;
    const tipL = 7 - Math.max(1.2, height + .4 * lean), tipR = 7 - Math.max(1.2, height - .4 * lean);
    set(bow, {
      d: `M${pt(7.5 - spread, 7)}A1 1 0 0 1 ${pt(7.5 - spread + lean, tipL)}A4.8 8 0 0 1 12 7`
        + `A4.8 8 0 0 1 ${pt(16.5 + spread + lean, tipR)}A1 1 0 0 1 ${pt(16.5 + spread, 7)}`,
    });
    pose(box, { x: 1 * shake + .4 * gx + .4 * rattle, y: .4 * gy, turn: 4 * shake, cx: 12, cy: 21 });
  };
};

// Trending Up hurries past the bad week in February. The tail lifts, the dip
// gets pushed along and smoothed over, the arrow reaches higher than the
// figures allow, and then February drops back exactly where it was.
export const TrendingUp: Drawing = root => {
  const head = path(root, "");
  const line = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2;

    const tailLift = play * pulse(beat, 0, .25, .62);
    const hurry = play * pulse(beat, .14, .5, 1);
    const reach = play * pulse(beat, .34, .7, 1.15);
    const drop = play * pulse(beat, .95, 1.18, 1.48);
    const bounce = play * pulse(beat, 1.35, 1.55, 1.78);
    const nod = play * pulse(beat, 1.6, 1.8, 2);
    const shoot = go * pulse(click, 0, .14, .42);
    const straight = go * pulse(click, 0, .12, .46);
    const popBack = go * pulse(click, .38, .54, .8);

    const gx = x * look, gy = y * look;
    let hx = 22 + .8 * gx + .3 * reach + .6 * shoot + .3 * near * look;
    let hy = 7 + 1.4 * gy - 1.7 * reach + .9 * bounce - .7 * nod + 5.5 * hold - 2.3 * shoot - .5 * near * look;
    const tx = 2, ty = 17 - 2.3 * tailLift - 1 * nod + .4 * gy;
    let dx = 13.5 + .9 * gx + 2.2 * hurry - .4 * drop;
    let dy = 15.5 + .9 * gy - 2.6 * hurry + 1.4 * drop - 1.6 * bounce + .6 * nod + 1.6 * hold + 1 * popBack;
    let kx = 8.5 + .4 * gx + .5 * hurry, ky = 10.5 + .4 * gy + 1.1 * hurry - .3 * drop + .3 * bounce + .4 * hold - .5 * popBack;
    // Released, the line pulls nearly straight from the tail to the arrow.
    dx = mix(dx, mix(tx, hx, .58), .85 * straight);
    dy = mix(dy, mix(ty, hy, .58), .85 * straight);
    kx = mix(kx, mix(tx, hx, .33), .85 * straight);
    ky = mix(ky, mix(ty, hy, .33), .85 * straight);
    set(line, { d: `M${pt(hx, hy)}L${pt(dx, dy)}L${pt(kx, ky)}L${pt(tx, ty)}` });
    const turn = Math.atan2(hy - dy, hx - dx) / rad + 45;
    set(head, { d: `M${pt(hx - 6, hy)}h6v6` });
    pose(head, { turn, cx: hx, cy: hy });
  };
};

// The short bar has not grown since the second pencil mark. It rises on
// tiptoe and wobbles, the tall one stoops to be kind, the right one leans in
// to see, and then the heels come down and everyone looks straight ahead.
export const ChartNoAxesColumn: Drawing = root => {
  const bars = [path(root, ""), path(root, ""), path(root, "")];
  const columns = [5, 12, 19], tops = [15, 3, 9];

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.6;

    const tiptoe = play * (ramp(beat, .05, .38) - ramp(beat, 1.3, 1.5));
    const teeter = tiptoe * wave(t, .325);
    const stoop = play * (ramp(beat, .25, .65) - ramp(beat, 1.4, 1.8));
    const peer = play * (ramp(beat, .45, .85) - ramp(beat, 1.5, 1.9));
    const heels = play * pulse(beat, 1.42, 1.56, 1.8);
    const bob = play * (pulse(beat, 1.85, 2, 2.15) + pulse(beat, 2.15, 2.3, 2.45) + pulse(beat, 2.4, 2.5, 2.6));
    const settle = play * pulse(beat, 1.7, 2.05, 2.5);
    // On a shifted clock: the tall bar leans in again and the short one
    // crouches across the wrap, winding into the next tiptoe. Skips lap one.
    const carry = play * ramp(t, 1, 1.4) * pulse((t + .5) % 2.6, .02, .4, .8);
    const spring = [0, 1, 2].map(i => go * pulse(click, .08 * i, .12 + .08 * i, .36 + .08 * i));
    const after = [0, 1, 2].map(i => go * pulse(click, .34 + .08 * i, .46 + .08 * i, .64 + .08 * i));
    const wag = go * pulse(click, .2, .45, .9) * wave(click, .3);

    const gx = x * look, gy = y * look;
    const reachFor = [2.2, 1.4, 1.5];
    const squash = [1.4, 4.5, 2.6];
    const stretch = [1.6, 2, 1.6];
    const lift = [1 * tiptoe - .6 * heels + .9 * bob + .5 * tiptoe * wave(t, .325, .25), 0, 0];
    const lean = [
      1.3 * teeter,
      -2.2 * stoop + 1.1 * settle - 1.5 * carry + 1.4 * wag,
      -2 * peer - .7 * settle,
    ];
    const sag = [-1.6 * tiptoe + .9 * heels - .4 * bob + 1.1 * carry - 1 * near * look + 1.4 * clamp(gy), 1.3 * stoop + .5 * carry, .3 * peer];
    for (let i = 0; i < 3; i++) {
      const base = columns[i], bottom = 21 - lift[i];
      const topX = base + reachFor[i] * gx + lean[i];
      const topY = tops[i] - lift[i] + sag[i] + squash[i] * hold - stretch[i] * spring[i] + .4 * after[i]
        + [1.6, 2.2, 1.8][i] * gy - .4 * Math.abs(gx) * (i === 1 ? 1 : 0);
      set(bars[i], { d: `M${pt(base, bottom)}Q${pt(base, .5 * (bottom + topY))} ${pt(topX, topY)}` });
    }
  };
};

// Gauge spent thirty winters just under the red on the cellar boiler. For
// each visitor the needle creeps round, trembling near the top while the
// dial ends flare, then drops back past rest and bounces.
export const Gauge: Drawing = root => {
  const needle = path(root, "");
  const dial = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.3;

    const rise = clamp(beat / 1.02);
    const creep = play * (rise * (2 - rise) - ramp(beat, 1.08, 1.36));
    const tremble = play * ramp(beat, .25, .8) * (1 - ramp(beat, 1.05, 1.2)) * wave(t, 2.3 / 20);
    const flare = play * pulse(beat, .72, 1.05, 1.4);
    const fallBack = play * (-28 * pulse(beat, 1.12, 1.4, 1.68) + 14 * pulse(beat, 1.5, 1.72, 1.95) - 7 * pulse(beat, 1.82, 2.04, 2.3));
    const quiver = hold * wave(t, 2.3 / 32);
    const stir = play * pulse(beat, 0, .14, .42) * wave(t, 2.3 / 20);
    const echo = play * pulse(beat, 1.5, 1.75, 2.1);
    const room = remainingTurn(hold);
    const swing = room * (-125 * pulse(click, 0, .18, .42) + 45 * pulse(click, .3, .47, .65) - 18 * pulse(click, .55, .7, .85) + 6 * pulse(click, .75, .87, 1));

    // The needle turns by the cross product so it never flips as the pointer passes behind.
    const toward = Math.SQRT1_2 * (x + y);
    const turn = 38 * toward * look + 62 * creep + 6 * tremble + 4 * stir + fallBack + 68 * (1 - room) + 3 * quiver + swing;
    const a = (turn - 45) * rad;
    const length = 5.657 + .8 * near * look - .5 * hold;
    set(needle, { d: `M12 14L${pt(12 + length * Math.cos(a), 14 + length * Math.sin(a))}` });

    const rock = 10 * x * look + .08 * swing + .12 * fallBack;
    const r = 10 + .7 * flare + .3 * echo + .5 * creep - 1.4 * hold;
    const start = (150 + 12 * flare + 5 * echo + 6 * creep - 10 * hold + rock) * rad, end = (30 - 12 * flare - 5 * echo - 6 * creep + 10 * hold + rock) * rad;
    const cx = 12 + .3 * x * look, cy = 14 + .5 * y * look;
    set(dial, {
      d: `M${pt(cx + r * Math.cos(start), cy + r * Math.sin(start))}A${f(r)} ${f(r)} 0 1 1 ${pt(cx + r * Math.cos(end), cy + r * Math.sin(end))}`,
    });
  };
};
