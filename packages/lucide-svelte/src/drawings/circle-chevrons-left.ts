import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const TAU = 2 * Math.PI;

// Hover may run straight into a release. Keep the visible pose at click 0 and hand the loop back late.
function weights(hold: number, click: number) {
  const go = 1 - hold;
  return { go, free: carryHover(hold, click) + go * ramp(click, .4, 1) };
}

/** A left-pointing chevron with its tip at (tx, ty), arms reaching back by depth. */
function chevron(tx: number, ty: number, depth: number, half: number) {
  return `M${f(tx + depth)} ${f(ty - half)}L${f(tx)} ${f(ty)}L${f(tx + depth)} ${f(ty + half)}`;
}

// The clock rewinder. Both chevrons dash left in a pair, and a notch on the rim rolls back one step per pass.
export const CircleChevronsLeft: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const front = path(root, "");
  const back = path(root, "");
  const C = TAU * 10;
  const P = 1.45;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    // Front sets off, back chases a beat late, both spring home while the next pass winds up.
    // The back one turns home first so it never runs into the front's V.
    const lead = play * (ramp(beat, 0, .3) - ramp(beat, .5, .95) + .35 * pulse(beat, .95, 1.15, P));
    const chase = play * (ramp(beat, .08, .38) - ramp(beat, .38, .85) + .45 * pulse(beat, 1, 1.2, P));
    const flutter = play * wave(t, P / 2, .2);
    const recoil = go * (pulse(click, 0, .14, .46) - .35 * pulse(click, .42, .64, .96));
    const recoilLate = go * (pulse(click, .06, .22, .56) - .3 * pulse(click, .5, .72, 1));
    const lean = free * near * (1 - over);
    const gx = .65 * free * x, gy = 1.05 * free * y;
    const ft = 7 - 1.1 * lean - 1.45 * lead - 1.7 * hold + 1.7 * recoil + gx;
    const bt = 13 - .4 * lean - 2.6 * chase - 3 * hold + 1.3 * recoilLate + gx;
    set(front, { d: chevron(ft, 12 + gy, 3 + .7 * lean + .35 * lead - .7 * hold, 3 - .25 * lead + .3 * flutter + .2 * hold) });
    set(back, { d: chevron(bt, 12 + gy, 3 + .35 * chase - .7 * hold, 3 - .25 * chase - .3 * flutter + .2 * hold) });
    // The rim rocks against the recoil and squeezes toward its left wall under pressure.
    const rock = go * (pulse(click, .05, .22, .5) - .55 * pulse(click, .44, .66, .94));
    pose(ring, { cx: 2, cy: 12, x: .6 * gx + .7 * lead - .35 * chase + .3 * flutter + .6 * rock, y: .45 * gy, sx: 1 - .04 * hold });
    // A small notch shows the rim rolling back a whole step each pass.
    const gap = 1.9 * Math.min(1, play + Math.abs(rock) * 1.6);
    if (gap < .02) set(ring, { "stroke-dasharray": "none", "stroke-dashoffset": 0 });
    else {
      const angle = -1.75 - .7 * (Math.floor(t / P) + ramp(beat, .1, .5) + .25 * pulse(beat, .95, 1.15, P)) + .5 * rock;
      const offset = ((C - gap / 2 - angle * 10) % C + C) % C;
      set(ring, { "stroke-dasharray": `${f(C - gap)} ${f(gap)}`, "stroke-dashoffset": f(offset) });
    }
  };
};

// The proud card. Its check re-signs with a flourish, the stripe catches a glint and the card lifts its chin.
export const CreditCardCheck: Drawing = root => {
  const card = part(root, "g");
  path(card, "M12.5 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4");
  const stripe = path(card, "M2 10h20");
  const dash = path(card, "M6 14h2");
  const mark = part(root, "g");
  const check = path(mark, "m16 17 2 2 4-4");
  const P = 2;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    // The long stroke lifts away and is written out again with an overshoot.
    const pen = play * (-.55 * pulse(beat, 0, .1, .3) + .3 * pulse(beat, .26, .4, .66) - .3 * pulse(beat, 1, 1.1, 1.3) + .15 * pulse(beat, 1.26, 1.4, 1.66));
    const hop = play * (pulse(beat, .2, .38, .7) + .8 * pulse(beat, 1.2, 1.38, 1.7));
    const proud = play * (.5 + .5 * wave(t, P / 2, -.05));
    const leap = go * (pulse(click, 0, .15, .44) + .25 * pulse(click, .46, .62, .86));
    const tilt = -4.4 * proud - 3 * leap + 1.2 * hold + free * (1.5 * x - 1 * near * (1 - over));
    pose(card, { cx: 2, cy: 19, turn: tilt, sy: 1 - .09 * hold, x: .35 * free * x, y: .35 * free * y });
    const lx = 22 + 1.2 * pen, ly = 15 - 1.2 * pen;
    set(check, { d: `M16 ${f(17 + .3 * hop)}L18 ${f(19 + .35 * hop)}L${f(lx)} ${f(ly)}` });
    const lift = free * 1.1 * near * (1 - .6 * over) + 1.25 * hop + 2.3 * leap - .9 * hold;
    pose(mark, { cx: 18, cy: 19, x: 1 * free * x - .5 * hop, y: -lift + .6 * free * y, sx: 1 - .14 * hold, turn: 5 * leap - 4 * play * (pulse(beat, .3, .45, .7) + .7 * pulse(beat, 1.3, 1.45, 1.75)) });
    // A glint gap travels along the stripe like a swipe through the reader.
    // Round caps eat a unit from each side, so the cut stays 4 wide (2 visible)
    // across the stripe, opens as it sets off and only tapers shut near the far edge.
    const hw = play * ramp(beat, .5, .6) * (1 - ramp(beat, 1.38, 1.46)), rw = go * ramp(click, .01, .07) * (1 - ramp(click, .5, .56));
    const amp = Math.min(1, hw + rw);
    const s = hw + rw < .001 ? 0 : (hw * ramp(beat, .55, 1.4) + rw * ramp(click, .02, .5)) / (hw + rw);
    const w = 4 * amp * ramp(s, 0, .1) * (1 - ramp(s, .82, 1));
    if (w < .02) set(stripe, { d: "M2 10h20" });
    else {
      const c = 4 + 17 * s;
      set(stripe, { d: `M2 10H${f(c - w / 2)}M${f(c + w / 2)} 10H22` });
    }
    const blink = play * (pulse(beat, 1.5, 1.6, 1.78) + .7 * pulse(beat, .02, .1, .22));
    set(dash, { d: `M6 14h${f(2 - 1.99 * Math.min(1, blink))}` });
  };
};

// The toll keeper tastes each card. It slides down the slant, the body rocks forward to chew and the button winks.
export const CreditCardReader: Drawing = root => {
  const body = part(root, "g");
  const button = path(body, "M15 16v1");
  path(body, "M16.963 7.734A1 1 0 0 0 15.999 7H8.003a1 1 0 0 0-.964.734L4.073 18.467A2 2 0 0 0 6 21h12a2 2 0 0 0 1.927-2.532z");
  path(body, "m9 21 2-14");
  const card = path(root, "M2.678 8.5A2 2 0 0 1 2 7V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2a2 2 0 0 1-.676 1.499");
  const P = 1.8;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    // Down the slant, a chewing wobble at the bottom, then back up while the body leans in after it.
    const slide = play * (ramp(beat, 0, .4) - ramp(beat, .66, 1.3) + .22 * pulse(beat, .4, .5, .64) - .4 * pulse(beat, 1.25, 1.5, P));
    const chew = play * (pulse(beat, .3, .55, .95) - .55 * pulse(beat, .9, 1.15, 1.6));
    const sway = play * (wave(t, P, .1) + .5 * wave(t, P / 3, .2));
    const eject = go * (pulse(click, 0, .14, .44) - .3 * pulse(click, .42, .6, .86));
    const wobble = go * (pulse(click, .04, .18, .4) - .7 * pulse(click, .34, .5, .7) + .3 * pulse(click, .64, .78, .95));
    const dip = .9 * free * near * (1 - .7 * over) + 1.6 * slide + 2 * hold - 1.7 * eject;
    // The card follows the slant line, a little left for every step down.
    pose(card, { x: -dip / 7 + .5 * sway + .8 * free * x, y: dip + .5 * free * y });
    const sink = .55 * hold + .25 * chew + .3 * slide;
    pose(body, { cx: 12, cy: 21, turn: 5 * chew + 4 * wobble - .8 * free * x, y: sink + .4 * free * y, x: .6 * free * x, sy: 1 - .05 * slide - .04 * hold });
    const wink = play * (pulse(beat, .5, .58, .72) + pulse(beat, 1.3, 1.38, 1.52)) + go * pulse(click, .1, .2, .36);
    const tall = 1 - .99 * Math.min(1, wink) + .4 * hold;
    set(button, { d: `M15 ${f(16.5 - tall / 2)}v${f(tall)}` });
  };
};

// The office seal. Her centre whorl winds first, the ridges answer outward one ring at a time and she turns to catch the lamp.
export const FingerprintPattern: Drawing = root => {
  const outer = part(root, "g");
  path(outer, "M2 12a10 10 0 0 1 18-6");
  path(outer, "M21.8 16c.2-2 .131-5.354 0-6");
  const lower = part(root, "g");
  path(lower, "M17.29 21.02c.12-.6.43-2.3.5-3.02");
  path(lower, "M8.65 22c.21-.66.45-1.32.57-2");
  const middle = part(root, "g");
  path(middle, "M9 6.8a6 6 0 0 1 9 5.2v2");
  path(middle, "M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2");
  const inner = path(root, "M14 13.12c0 2.38 0 6.38-1 8.88");
  const hook = path(root, "M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4");
  const dot = path(root, "M2 16h.01");
  const rings = [inner, middle, lower, outer];
  const P = 2;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    // The whorl winds tighter, then lets the ripple go.
    const wind = play * (ramp(beat, 0, .3) - ramp(beat, .42, 1.1) - .45 * pulse(beat, 1.35, 1.72, 2)) + .55 * free * near + .8 * hold;
    const a = (-90 + 30 * Math.min(1.2, Math.max(-.5, wind))) * Math.PI / 180;
    set(hook, { d: `M${f(12 + 2 * Math.cos(a))} ${f(12 + 2 * Math.sin(a))}A2 2 0 0 0 10 12c0 1.02-.1 2.51-.26 4` });
    const turn = play * (1.6 * wave(t, P, .1) + .6 * wave(t, P / 2, .3));
    rings.forEach((ring, k) => {
      const wave1 = play * pulse(beat, .15 + .24 * k, .35 + .24 * k, .75 + .24 * k);
      const fan = go * (pulse(click, .03 * k, .14 + .04 * k, .5 + .04 * k) - .3 * pulse(click, .5 + .04 * k, .7, .95));
      const grow = [.08, .1, .08, .055][k];
      const s = 1 + grow * (wave1 + 1.1 * fan) - [.12, .08, .06, .045][k] * hold;
      const spin = [1, -1, -1, 1][k] * (1 * turn + 3 * fan);
      // Turning to the lamp: nearer ridges swing further, like a disc seen edge on.
      const look = [.85, .7, .55, .45][k];
      pose(ring, { cx: 12, cy: 12, sx: s, turn: spin, x: look * (free * x + .5 * turn), y: look * free * y });
    });
    pose(hook, { cx: 12, cy: 12, x: .85 * (free * x + .5 * turn), y: .85 * free * y, sx: 1 - .06 * hold });
    const blink = play * (pulse(beat, 1.2, 1.3, 1.5) + .7 * pulse(beat, 1.58, 1.68, 1.9));
    const hopDot = go * (pulse(click, .08, .24, .5) + .3 * pulse(click, .56, .7, .88));
    pose(dot, { cx: 2, cy: 16, sx: 1 + .6 * blink, x: .45 * (free * x + .5 * turn) - .3 * blink, y: .45 * free * y - 1.1 * hopDot + .4 * hold });
  };
};

// Three drawers and a promise. They take turns leaning toward the empty corner while the plus grows hopeful there.
export const LayoutGridPlus: Drawing = root => {
  const plusTurn = part(root, "g");
  const plus = path(plusTurn, "M15 18h6M18 15v6");
  const topRight = part(root, "rect", { x: 14, y: 3, width: 7, height: 7, rx: 1 });
  const bottomLeft = part(root, "rect", { x: 3, y: 14, width: 7, height: 7, rx: 1 });
  const topLeft = part(root, "rect", { x: 3, y: 3, width: 7, height: 7, rx: 1 });
  const P = 2.1;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    // Each drawer leans in turn toward (18, 18); the corner answers each one.
    const lean = [0, .7, 1.4].map(d => play * pulse(beat, d, d + .18, d + .62));
    const shuffle = [0, 1, 2].map(k => .3 * play * wave(t, P / 3, -k / 3));
    const hope = play * (pulse(beat, .15, .35, .8) + pulse(beat, .85, 1.05, 1.5) + pulse(beat, 1.55, 1.75, P));
    const hops = [.08, 0, .16].map(d => go * (pulse(click, d, d + .14, d + .42) - .25 * pulse(click, d + .42, d + .56, d + .74)));
    const gx = free * x, gy = free * y;
    const press = .5 * hold;
    pose(topRight, { cx: 17.5, cy: 10, y: 1.1 * lean[0] + press - 1.2 * hops[0] + .5 * gy, x: .5 * gx + shuffle[0], turn: 5 * lean[0] });
    pose(topLeft, { cx: 10, cy: 10, x: 1.1 * lean[1] + .35 * press + .5 * gx, y: 1.1 * lean[1] + shuffle[1] + .35 * press - 1.2 * hops[1] + .5 * gy, sx: 1 - .03 * lean[1] });
    pose(bottomLeft, { cx: 10, cy: 17.5, x: 1.15 * lean[2] + press + .5 * gx, y: -1 * hops[2] + .5 * gy - shuffle[2], turn: -5 * lean[2] });
    const spring = go * (pulse(click, 0, .12, .38) - .35 * pulse(click, .36, .54, .78));
    const arm = 3 + .6 * hope - .95 * hold + 1 * spring;
    set(plus, { d: `M${f(18 - arm)} 18h${f(2 * arm)}M18 ${f(18 - arm)}v${f(2 * arm)}` });
    // A twirl that rocks and never settles near a diagonal, so it never reads as a cross.
    const twirl = 10 * free * near * (1 - over) + play * 11 * wave(t, P / 3, .1) + 12 * spring * wave(click, .5, .1) + 5 * gx;
    pose(plusTurn, { cx: 18, cy: 18, turn: 18 * Math.tanh(twirl / 18), x: .9 * gx, y: .9 * gy });
  };
};

/** A list line from x0 to x1 at height y, bowed down by sag at its middle. */
function line(x0: number, x1: number, y: number, sag = 0) {
  return Math.abs(sag) < .005 ? `M${f(x0)} ${f(y)}H${f(x1)}` : `M${f(x0)} ${f(y)}Q${f((x0 + x1) / 2)} ${f(y + 2 * sag)} ${f(x1)} ${f(y)}`;
}

// The stair builder. Shortest plank first: each line reaches right and its push carries down to the next, longer step.
export const ListSortAscending: Drawing = root => {
  const top = path(root, "M9 5H3");
  const middle = path(root, "M15 12H3");
  const bottom = path(root, "M3 19h18");
  const P = 1.5;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    const reach = [0, .15, .3].map(d => play * (pulse(beat, d, d + .28, d + .8) - .5 * pulse(beat, d + .76, d + .96, d + 1.2)));
    // A climber's bob runs down the steps underneath, so the stair never stands still.
    const bob = [0, 1, 2].map(k => .4 * play * wave(t, P, -.12 * k));
    const nudge = [0, .2, .35].map(d => play * pulse(beat, d, d + .08, d + .3));
    const shoot = [0, .09, .18].map(d => go * (pulse(click, d, d + .15, d + .46) - .25 * pulse(click, d + .46, d + .62, d + .82)));
    const gx = free * x, gy = free * y;
    const wide = free * near;
    // Pressure shrinks every plank toward a stub but the stair still climbs.
    set(top, { d: line(3 + .7 * gx, 9 - 2.2 * hold + 2.4 * reach[0] + 2.2 * shoot[0] + 2 * gx, 5 + .9 * hold + .6 * nudge[0] + bob[0] + .8 * gy) });
    set(middle, { d: line(3 + .7 * gx, 15 - 5.5 * hold + 2.4 * reach[1] + 2.8 * shoot[1] + 1.6 * gx, 12 + .7 * nudge[1] + bob[1] + .8 * gy) });
    set(bottom, { d: line(3 - .5 * wide - .5 * reach[2] - .6 * shoot[2] + .7 * gx, 21 + .7 * wide * (1 - .5 * over) - 8.5 * hold + .7 * reach[2] + .8 * shoot[2] + 1.1 * gx - .6 * Math.max(0, gx), 19 - .9 * hold + .8 * nudge[2] + bob[2] + .6 * gy) });
  };
};

// The avalanche forecaster. The heavy top line sags, and the load rolls down to shorten each row below it.
export const ListSortDescending: Drawing = root => {
  const top = path(root, "M3 5h18");
  const middle = path(root, "M15 12H3");
  const bottom = path(root, "M9 19H3");
  const P = 1.7;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    const load = [0, .16, .32].map(d => play * (pulse(beat, d, d + .22, d + .66) - .5 * pulse(beat, d + .62, d + .9, d + 1.3)));
    const breathe = play * .35 * wave(t, P, -.3);
    // A quick shudder rides the top line while it carries the weight.
    const shudder = play * pulse(beat, 0, .1, .5) * .3 * wave(t, P / 14);
    const flick = [0, .1, .2].map(d => go * (pulse(click, d, d + .14, d + .44) - .3 * pulse(click, d + .44, d + .6, d + .8)));
    const gx = free * x, gy = free * y;
    // The bottom row's rebound travels back up: the top line kicks up, then shudders into the next sag.
    const kick = play * pulse(beat, 1.22, 1.38, 1.56);
    const aftershock = play * pulse(beat, 1.3, 1.46, P) * wave(t, P / 8, .1);
    const sagTop = .45 * free * near + 1.5 * load[0] + breathe + shudder + 1.8 * hold - .7 * flick[0] - .8 * kick + .6 * aftershock;
    set(top, { d: line(3 + .7 * gx, 21 + .8 * gx - .5 * Math.max(0, gx) + .8 * flick[0] - .5 * kick, 5 + .5 * hold + .8 * gy - .35 * kick, sagTop) });
    set(middle, { d: line(3 + .7 * gx, 15 - 3 * load[1] - 1.5 * hold + 2.4 * flick[1] + 1.5 * gx, 12 + .8 * load[1] + .3 * breathe + .8 * hold + .8 * gy, .45 * load[1] + .4 * hold) });
    set(bottom, { d: line(3 + .7 * gx, 9 - 2.5 * load[2] - 1.3 * hold + 2.2 * flick[2] + 2 * gx, 19 + .9 * load[2] + .3 * breathe + .4 * hold + .6 * gy, .2 * load[2]) });
  };
};

// The urgent letter. The mark keeps hopping over its dot, the flap flutters and the envelope jolts at each landing.
export const MailExclamationPoint: Drawing = root => {
  const envelope = part(root, "g");
  path(envelope, "M22 10.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h12.5");
  const flap = path(envelope, "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7");
  const stem = path(root, "M20 14v4");
  const dot = path(root, "M20 22v.01");
  const P = 1.8;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % (P / 2);
    const hop = play * pulse(beat, .06, .3, .56);
    const land = play * (pulse(beat, .54, .62, .82) + .6 * pulse(beat, 0, .03, .08));
    const rocket = go * (pulse(click, 0, .16, .5) + .2 * pulse(click, .62, .74, .88));
    const thud = go * pulse(click, .46, .56, .74);
    const gx = free * x, gy = free * y;
    const lift = .9 * free * near * (1 - .5 * over) + 1.25 * hop + 2.1 * rocket;
    // Stretch in flight, squash on landing, and never close the gap above the dot.
    const top = 14 - lift - .3 * hop + .8 * land + 2.2 * hold + .6 * thud;
    const bottom = Math.min(19, 18 - lift + .3 * land + .9 * hold + .3 * thud);
    const sx = 20 + .5 * gx - .45 * hop - .6 * rocket;
    set(stem, { d: `M${f(sx)} ${f(top + .45 * gy)}V${f(bottom + .45 * gy)}` });
    const bounce = go * (-1 * pulse(click, .06, .18, .4) + .45 * pulse(click, .5, .6, .76)) + .35 * land;
    set(dot, { d: `M${f(20 + .5 * gx)} ${f(22 + .3 * gy + bounce)}v.01` });
    const shake = .45 * land * wave(t, P / 16) + .3 * thud * wave(click, .1);
    const flutter = play * .5 * wave(t, P / 4, .1) + .7 * hold - .6 * go * pulse(click, .04, .18, .5);
    set(flap, { d: `M22 7L13.03 ${f(12.7 + flutter)}a1.94 1.94 0 0 1-2.06 0L2 7` });
    pose(envelope, { cx: 12, cy: 20, x: shake + .3 * gx, y: .3 * gy + .25 * land, sy: 1 - .04 * hold - .02 * land });
  };
};

// The night operator's tin. The heart beats twice, the bubble breathes after it and the tail tucks in to listen.
export const MessageCircleHeart: Drawing = root => {
  const bubble = path(root, "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719");
  const heart = path(root, "M7.828 13.07A3 3 0 0 1 12 8.764a3 3 0 0 1 5.004 2.224 3 3 0 0 1-.832 2.083l-3.447 3.62a1 1 0 0 1-1.45-.001z");
  const P = 1.6;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    const lub = play * pulse(beat, 0, .09, .26);
    const dub = play * pulse(beat, .2, .29, .48);
    const breath = play * pulse(beat, .28, .62, 1.25);
    const sway = play * wave(t, P, .35);
    // After the ring settles the tail winds up away from the bubble and curls in again, fully.
    const windup = play * pulse(beat, 1.02, 1.16, 1.3), curl = play * pulse(beat, 1.2, 1.4, P);
    const tuck = play * pulse(beat, .45, .8, 1.2) - .6 * windup + 1.2 * curl;
    const thump = go * (pulse(click, 0, .12, .38) + .35 * pulse(click, .42, .52, .7));
    const flick = go * (pulse(click, .05, .18, .44) - .45 * pulse(click, .4, .6, .86));
    const gx = free * x, gy = free * y;
    const s = 1 + .08 * free * near + .14 * lub + .11 * dub - .24 * hold + .3 * thump;
    pose(heart, { cx: 12.4, cy: 12.6, sx: s, x: .75 * gx + .45 * sway, y: .75 * gy - .3 * breath, turn: 9 * sway + 4 * gx });
    // The tail tip curls toward the bubble or flicks away from it.
    const dx = .9 * tuck - .9 * flick + .3 * hold, dy = -.9 * tuck + .7 * flick - .3 * hold;
    set(bubble, { d: `M2.992 16.342a2 2 0 0 1 .094 1.167L${f(2.021 + dx)} ${f(20.799 + dy)}a1 1 0 0 0 1.236 1.168L6.67 20.969a2 2 0 0 1 1.099.092A10 10 0 1 0 2.992 16.342` });
    // The ring swings with the tail's wind-up and curl so the late beat reads at 16px.
    pose(bubble, { cx: 12, cy: 12, sx: 1 + .06 * breath - .03 * hold + .02 * thump, x: .35 * gx, y: .35 * gy, turn: 4 * windup - 5 * curl });
  };
};

// The lamp that will not let you forget. The dot pulses round its notch, the corner reaches for it and the tail taps.
export const MessageSquareDot: Drawing = root => {
  const bubble = path(root, "M12.7 3H4a2 2 0 0 0-2 2v16.286a.71.71 0 0 0 1.212.502l2.202-2.202A2 2 0 0 1 6.828 19H20a2 2 0 0 0 2-2v-4.7");
  const dot = part(root, "circle", { cx: 19, cy: 6, r: 3 });
  const P = 1.6;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    const orbit = play * .7;
    const angle = 2 * TAU * beat / P;
    const throb = play * (pulse(beat, 0, .1, .3) + .6 * pulse(beat, .4, .5, .7) + pulse(beat, .8, .9, 1.1) + .6 * pulse(beat, 1.2, 1.3, 1.5));
    const reach = play * (.5 + .5 * wave(t, P / 2, -.1));
    const tap = play * (pulse(beat, .3, .38, .52) + pulse(beat, .52, .6, .76) + .6 * pulse(beat, 1.1, 1.2, 1.4));
    const pop = go * (pulse(click, 0, .14, .42) - .3 * pulse(click, .42, .58, .8));
    const jolt = go * (pulse(click, .04, .16, .4) - .5 * pulse(click, .36, .54, .78));
    const gx = free * x, gy = free * y;
    // Gaze moves the dot inside its notch only as far as the frame allows.
    const cx = 19 - .3 * orbit + orbit * Math.cos(angle) + .55 * gx - .2 * Math.max(0, gx) - .9 * hold + .35 * pop;
    const cy = 6 + .5 * orbit * Math.sin(angle) + .55 * gy + .9 * hold - .45 * pop;
    set(dot, { cx: cx.toFixed(4), cy: cy.toFixed(4), r: (3 + .3 * free * near * (1 - over) + .25 * throb - .6 * hold + .3 * pop) });
    const lean = .5 * reach + .8 * hold + .3 * free * near;
    set(bubble, { d: `M${f(12.7 + lean)} 3H4a2 2 0 0 0-2 2V${f(21.286 + .5 * tap)}a.71.71 0 0 0 1.212.502L5.414 19.586A2 2 0 0 1 6.828 19H20a2 2 0 0 0 2-2V${f(12.3 - .2 * lean)}` });
    // The body sways after the dot a little behind its orbit.
    pose(bubble, { cx: 2, cy: 21, x: -.7 * jolt + .3 * gx + .35 * orbit * Math.cos(angle - 1), y: .6 * jolt + .3 * gy, sx: 1 - .02 * hold, turn: -1.5 * reach });
  };
};
