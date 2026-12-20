import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const loopWeight = (over: number, hold: number, click: number) => over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));

export const Dices: Drawing = root => {
  const square = part(root, "g");
  part(square, "rect", { width: 12, height: 12, x: 2, y: 10, rx: 2, ry: 2 });
  const squarePips = [[6, 18], [10, 14]].map(([px, py]) => ({ px, py, pip: path(square, "") }));
  const tilted = part(root, "g");
  path(tilted, "m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6");
  const tiltPips = [[15, 6], [18, 9]].map(([px, py]) => ({ px, py, pip: path(tilted, "") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const dare = loopWeight(over, hold, click);
    const tumble = free * (pulse(click, 0, .19, .48) - .4 * pulse(click, .42, .64, .94));
    const bounce = free * (pulse(click, .1, .3, .58) - .3 * pulse(click, .55, .72, .92));
    // A sharp shoulder-barge, then the brother rocks on his corner a beat later.
    const nudge = dare * ((1 + wave(t, 1.9)) / 2) ** 2 + .3 * dare * wave(t, .95, .1);
    const rock = dare * wave(t, 1.9, -.2);
    pose(tilted, { cx: 16.4, cy: 8.3, turn: -5 * near + 6 * x - 4 * y - 9 * nudge - 8 * hold + 17 * tumble,
      x: .55 * x + .3 * near - 1.4 * nudge - 1 * hold + .5 * tumble, y: .25 * y - .3 * near + .1 * nudge + .15 * hold - .7 * tumble });
    pose(square, { cx: 8, cy: 22, turn: 2.5 * x + 8 * rock + 3 * hold - 3 * bounce, x: .35 * x + .5 * hold, y: .3 * y - .25 * hold - 1.1 * bounce - .5 * dare * ((1 + wave(t, .95, -.3)) / 2) ** 2 });
    const blink = (px: number, py: number, phase: number) => {
      const b = dare * ((1 + wave(t, 1.9, phase)) / 2) ** 6 + .9 * free * pulse(click, .05, .2, .4);
      return `M${px - .65 * b} ${py}h${.01 + 1.3 * b}`;
    };
    squarePips.forEach(({ px, py, pip }, i) => set(pip, { d: blink(px, py, -.35 - .12 * i) }));
    tiltPips.forEach(({ px, py, pip }, i) => set(pip, { d: blink(px, py, -.6 - .12 * i) }));
  };
};

export const Diff: Drawing = root => {
  const plus = part(root, "g");
  const stem = path(plus, "");
  const bar = path(plus, "");
  const minus = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const tally = loopWeight(over, hold, click);
    const hop = free * (pulse(click, 0, .2, .46) - .3 * pulse(click, .42, .6, .86));
    const spin = free * (pulse(click, .04, .18, .4) - .5 * pulse(click, .36, .52, .76));
    const flick = free * (pulse(click, .14, .32, .6) - .4 * pulse(click, .55, .74, .97));
    const saw = tally * wave(t, 1.8);
    const bob = tally * wave(t, .9, -.15);
    const slide = tally * wave(t, 1.8, -.27);
    pose(plus, { cx: 12, cy: 10, turn: 5 * near + 5 * x + 2 * y - 4 * hold,
      x: 1.05 * x, y: .85 * y + 1.2 * hold - 1.5 * hop + .9 * bob });
    // The stem shortens from the top as it squashes, and its foot draws up by most of
    // the sink so a gap always shows above the minus.
    const sink = .65 * y + 1.2 * hold + .9 * bob;
    set(stem, { d: `M12 ${3 + 2.4 * hold - .4 * bob}V${17 - .6 * sink}` });
    const tilt = 1.9 * saw + 2.4 * spin;
    const span = 7 + .9 * hold;
    set(bar, { d: `M${12 - span} ${10 + tilt + .8 * hold}L${12 + span} ${10 - tilt + .8 * hold}` });
    const shift = .6 * x + 1.9 * slide + 1.7 * flick;
    set(minus, { d: `M${5 + shift} ${21 + .2 * y}h14` });
  };
};

export const Dna: Drawing = root => {
  const strand = path(root, "");
  const twist = part(root, "g");
  path(twist, "M15 2c-1.798 1.998-2.518 3.995-2.807 5.993");
  path(twist, "M9 22c1.798-1.998 2.518-3.995 2.807-5.993");
  // Rungs listed along the climb, lower left to upper right. Each swings from the end
  // that meets its strand, so it never floats across the gap between strands.
  const rung = (parent: SVGGElement, x1: number, y1: number, x2: number, y2: number, firstAttached = false) => ({
    node: path(parent, `M${x1} ${y1}L${x2} ${y2}`), u: ((x1 + x2) / 2 - 2) / 20,
    cx: firstAttached ? x1 : x2, cy: firstAttached ? y1 : y2, long: Math.hypot(x2 - x1, y2 - y1) > 3,
    // Clockwise lays a twist rung along its strand but stands a cross rung upright.
    away: parent === twist ? -1 : 1,
  });
  const rungs = [
    rung(root, 3.109, 14.109, 4, 15, true), rung(root, 6.5, 12.5, 7.5, 13.5, true), rung(twist, 7, 18, 9.891, 20.891), rung(twist, 10, 16, 11.5, 17.5),
    rung(twist, 14, 8, 12.5, 6.5), rung(twist, 17, 6, 14.109, 3.109), rung(root, 16.5, 10.5, 17.5, 11.5), rung(root, 20, 9, 20.891, 9.891),
  ];
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const climb = loopWeight(over, hold, click);
    const unwind = free * (pulse(click, 0, .2, .5) - .35 * pulse(click, .44, .66, .95));
    const tw = climb * wave(t, 2.2);
    const ripple = climb * wave(t, 1.1, .2);
    // The long strand's swing: 1 is the drawn curve, more coils tighter.
    const k = 1 - .4 * tw + .32 * ripple + .4 * hold - .45 * unwind;
    set(strand, { d: `M2 15C8.667 ${13 - 4 * k} 15.333 ${11 + 4 * k} 22 9` });
    // The short strand turns against the flattening so its rungs pass clear of the cross rungs.
    pose(twist, { turn: -11 * tw - 6 * hold - 16 * unwind });
    pose(root, { x: .55 * x, y: .5 * y, turn: -10 * hold + 14 * unwind, sx: 1 - .1 * hold });
    rungs.forEach(({ node, u, cx, cy, long, away }, i) => {
      const ride = node.parentNode === root ? 12 * (k - 1) * u * (1 - u) * (2 * u - 1) : 0;
      const flick = climb * ((1 + wave(t, 2.2, -i / 8)) / 2) ** 3;
      const fan = free * pulse(click, .06 + .035 * i, .24 + .035 * i, .55 + .035 * i);
      // Gaze, flick and fan swing each rung away from its strand and add up softly; only
      // the press tucks them back toward it, short of folding the long ones flat.
      const limit = long ? 26 : 36;
      const tilt = away * limit * Math.tanh((16 * near + 14 * x - 10 * y + 42 * flick + 50 * fan - 20 * hold) / limit);
      pose(node, { cx, cy, y: ride, turn: tilt });
    });
  };
};

export const Dock: Drawing = root => {
  const hull = part(root, "g");
  part(hull, "rect", { width: 20, height: 16, x: 2, y: 4, rx: 2 });
  const bar = path(hull, "");
  const shelf = path(hull, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const berth = loopWeight(over, hold, click);
    const bounce = free * (pulse(click, 0, .18, .44) - .35 * pulse(click, .4, .58, .82));
    const lift = free * (pulse(click, .12, .32, .6) - .3 * pulse(click, .56, .74, .96));
    const glide = berth * (wave(t, 2.1) + .15 * wave(t, .7));
    // The bar dips each time the shelf passes the middle.
    const dip = berth * (1 - Math.abs(wave(t, 2.1, -.06))) ** 2;
    pose(hull, { cy: 20, turn: 1.8 * x + 4 * berth * wave(t, 2.1, -.14), x: .35 * x, y: .3 * y });
    set(bar, { d: `M2 ${8 + 1.5 * dip + .7 * hold - 1.1 * lift}h20` });
    const s = .6 * x + 1.1 * glide * (1 - .3 * x * glide);
    const w = .6 * hold - .5 * bounce;
    // Pressure takes over from the downward gaze, so the squashed shelf keeps clear of the floor.
    set(shelf, { d: `M${6 + s - w} ${16 + .9 * y * (1 - hold) - .5 * near - .7 * dip + 1.1 * hold - 2 * bounce}h${12 + 2 * w}` });
  };
};

export const Dog: Drawing = root => {
  const head = part(root, "g");
  const face = path(head, "");
  // Where each cheek meets its ear, carried round the ear's root as it flaps.
  const r3 = (n: number) => Math.round(n * 1000) / 1000;
  const carry = (px: number, py: number, rx: number, ry: number, deg: number) => {
    const a = deg * Math.PI / 180, dx = px - rx, dy = py - ry;
    return [r3(rx + dx * Math.cos(a) - dy * Math.sin(a)), r3(ry + dx * Math.sin(a) + dy * Math.cos(a))];
  };
  const leftEar = path(head, "M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235");
  path(head, "M10.151 5.235A7.5 7.5 0 0 1 14 5.277");
  const rightEar = path(head, "M14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5");
  const nose = path(head, "M11.25 16.25h1.5L12 17z");
  const eyes = [8, 16].map(ex => ({ ex, eye: path(head, "") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const sniff = loopWeight(over, hold, click);
    const fling = free * (pulse(click, 0, .17, .42) - .45 * pulse(click, .38, .56, .8));
    const bob = free * (pulse(click, .12, .3, .56) - .35 * pulse(click, .52, .7, .92));
    // Ears lift and drop one after the other, never below their resting tuck.
    const flap = (phase: number) => sniff * (((1 + wave(t, 1.7, phase)) / 2) ** 2 - .2);
    const prick = 9 * near - 5 * hold;
    const leftTurn = prick + 3 * x + 22 * flap(0) + 18 * fling;
    const rightTurn = -prick + 3 * x - 22 * flap(-.5) - 18 * fling;
    pose(leftEar, { cx: 10.151, cy: 5.235, turn: leftTurn });
    pose(rightEar, { cx: 14, cy: 5.277, turn: rightTurn });
    const [lx, ly] = carry(4.42, 11.247, 10.151, 5.235, leftTurn);
    const [rx, ry] = carry(19.507, 11.247, 14, 5.277, rightTurn);
    set(face, { d: `M${lx} ${ly}A13.2 13.2 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444A11.7 11.7 0 0 0 ${rx} ${ry}` });
    pose(head, { cy: 21, x: .5 * x, y: .45 * y, turn: 3 * sniff * wave(t, 1.7, -.2), sx: 1 + .03 * hold, sy: 1 - .06 * hold });
    const twitch = sniff * wave(t, .425) * ((1 + wave(t, 1.7, .3)) / 2);
    pose(nose, { cx: 12, cy: 16.5, x: .35 * x, y: .3 * y - .9 * bob, sx: 1 + .17 * twitch, sy: 1 - .17 * twitch });
    const dart = 1 * sniff * wave(t, 1.7, .12);
    const shut = Math.max(hold, free * pulse(click, 0, .04, .2));
    eyes.forEach(({ ex, eye }) => {
      // The outer eye eases off as it nears its cheek; the inner one darts freely.
      const side = ex < 12 ? -1 : 1, out = side * (.7 * x + dart);
      const cx = ex + side * (out > 0 ? out / (1 + .5 * out) : out);
      set(eye, { d: `M${cx - .8 * shut} ${14 + .4 * y + .25 * shut}l${1.6 * shut} ${.5 - .5 * shut}` });
    });
  };
};

export const Doghouse: Drawing = root => {
  const roof = path(root, "");
  const walls = path(root, "");
  const brow = path(root, "");
  const door = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const wait = loopWeight(over, hold, click);
    const stretch = free * (pulse(click, 0, .18, .44) - .35 * pulse(click, .4, .58, .84));
    const pop = free * (pulse(click, .1, .3, .58) - .35 * pulse(click, .54, .72, .96));
    const shrug = wait * wave(t, 2, -.1);
    const r = 1.4 * hold - 1.3 * pop;
    const ends = [-1.1 * shrug + .45 * x, -1.1 * shrug - .45 * x];
    set(roof, { d: `M2 ${9.718 + r + ends[0]}L10.82 ${3.385 + r}A2 2 0 0 1 13.18 ${3.385 + r}L22 ${9.718 + r + ends[1]}` });
    // Each wall top stays on the roof line as the roof moves.
    const [left, right] = ends.map(e => r + .773 * e);
    set(walls, { d: `M${20 - .0924 * right} ${8.282 + right}L18.993 19.184A2 2 0 0 1 17 21H7a2 2 0 0 1-1.992-1.816L${4 + .0924 * left} ${8.282 + left}` });
    const raise = .5 * near + .4 * wait * wave(t, 1, .2) - .6 * hold + .5 * stretch;
    const curve = 7 - 1 * near + .8 * hold;
    set(brow, { d: `M8.5 ${9.938 - raise}a${curve} ${curve} 0 0 1 7 0` });
    pose(brow, { cx: 12, cy: 9.5, x: .4 * x, turn: 5 * x + 9 * wait * wave(t, 1, -.05) });
    const w = 3 + .35 * wait * (1 + wave(t, 1, .3)) + .2 * near;
    const tall = 5 - 1.1 * hold + 1.3 * stretch;
    set(door, { d: `M${12 - w + .3 * x} 21V${21 - tall}a${w} ${w} 0 0 1 ${2 * w} 0V21` });
    pose(root, { cy: 21, x: .3 * x, y: .25 * y, turn: 4 * wait * wave(t, 2, .05) });
  };
};

export const Dome: Drawing = root => {
  const door = path(root, "");
  const spire = path(root, "");
  const pillars = [6, 18].map(px => ({ px, pillar: path(root, "") }));
  path(root, "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1z");
  const dome = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const scan = loopWeight(over, hold, click);
    const spring = free * (pulse(click, 0, .17, .42) - .3 * pulse(click, .38, .56, .8));
    const wobble = free * pulse(click, .1, .45, 1) * Math.sin(click * 30);
    const puff = free * (pulse(click, .08, .28, .55) - .35 * pulse(click, .5, .68, .92));
    const sweep = scan * wave(t, 2.4);
    const s = 1 + .14 * scan * wave(t, 1.2, -.1) - .24 * hold + .1 * puff - .05 * y;
    const top = 12 - 8 * s;
    set(dome, { d: `M4 12A8 ${8 * s} 0 0 1 20 12` });
    const angle = (20 * x + 38 * sweep + 14 * wobble) * Math.PI / 180;
    const length = 2 + .5 * near - .4 * y + 1 * spring - .3 * hold;
    set(spire, { d: `M12 ${top}l${length * Math.sin(angle)} ${-length * Math.cos(angle)}` });
    pillars.forEach(({ px, pillar }, i) => {
      const sway = 1 * scan * wave(t, 1.2, -.15 - .1 * i) + .3 * x;
      set(pillar, { d: `M${px + sway} 12L${px} 21` });
    });
    const peer = .9 * scan * wave(t, 2.4, -.3) + .4 * x;
    set(door, { d: `M${10 + peer} 21v${-3 + .8 * hold}a2 2 0 0 1 4 0v${3 - .8 * hold}` });
    pose(root, { cy: 21, x: .3 * x, y: .25 * y, turn: 3 * scan * wave(t, 2.4, -.2) });
  };
};

export const Donut: Drawing = root => {
  const ring = path(root, "");
  const hole = part(root, "circle", { cx: 12, cy: 12, r: 3 });
  const deg = Math.PI / 180;
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const pride = loopWeight(over, hold, click);
    const spin = free * (pulse(click, 0, .2, .5) - .35 * pulse(click, .45, .66, .95));
    const pop = free * (pulse(click, .12, .32, .6) - .4 * pulse(click, .55, .74, .98));
    const roll = pride * wave(t, 2.3);
    // The bite widens and deepens along the ring, keeping its scalloped edge open.
    const n = pride * ((1 + wave(t, 2.3, .35)) / 2) ** 2;
    const a1 = (-70.1 - 3 * n) * deg, a2 = (-13.3 + 2.5 * n) * deg;
    const p1 = [12 + 10 * Math.cos(a1), 12 + 10 * Math.sin(a1)], p2 = [12 + 10 * Math.cos(a2), 12 + 10 * Math.sin(a2)];
    const q1 = [18 - .35 * n, 7 + .3 * n], q2 = [20.5 - .45 * n, 10 + .1 * n];
    set(ring, { d: `M${q2[0]} ${q2[1]}A2.5 2.5 0 0 1 ${q1[0] + .1} ${q1[1]}H${q1[0]}A2.95 2.95 0 0 1 ${p1[0]} ${p1[1]}A10 10 0 1 0 ${p2[0]} ${p2[1]}C${p2[0] - .3} ${p2[1] + .2} ${q2[0] + .4} ${q2[1]} ${q2[0]} ${q2[1]}` });
    pose(ring, { turn: 26 * x + 32 * y + 8 * near + 48 * roll - 55 * spin, x: .45 * x + .6 * roll, y: .45 * y,
      sx: 1 + .07 * hold, sy: 1 - .11 * hold });
    set(hole, {
      cx: 12 + .55 * x + .6 * roll + .5 * pride * wave(t, 2.3, .25),
      cy: 12 + .55 * y + .55 * pride * wave(t, 1.15, .1) + .3 * hold,
      r: 3 - .75 * hold + .7 * pop,
    });
  };
};

export const Drama: Drawing = root => {
  const back = part(root, "g");
  path(back, "M10 11h.01");
  path(back, "M6.5 13.1h.01");
  const rim = path(back, "");
  const frown = path(back, "");
  const front = part(root, "g");
  path(front, "M14 6h.01");
  path(front, "M18 6h.01");
  path(front, "M22 5c0 9-4 12-6 12s-6-3-6-12q0-3 6-3c6 0 6 1 6 3");
  const smile = path(front, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const show = loopWeight(over, hold, click);
    const leap = free * (pulse(click, 0, .2, .46) - .35 * pulse(click, .42, .6, .84));
    const droop = free * (pulse(click, .1, .36, .7) - .3 * pulse(click, .66, .82, 1));
    // They lean in turns about the point where the gloomy one tucks behind.
    const lean = show * (wave(t, 2) + .35 * wave(t, 1, .2));
    const sulk = show * (wave(t, 2, .38) + .35 * wave(t, 1, .55));
    const smileTurn = 5 * near + 7 * x - 3 * y + 8 * lean - 5 * hold + 8 * leap;
    const smileX = .5 * x + .2 * near;
    const smileY = .45 * y - .2 * near - 2.2 * leap - .6 * show * ((1 + wave(t, 1, .1)) / 2) ** 2;
    pose(front, { cx: 12.75, cy: 12, turn: smileTurn, x: smileX, y: smileY });
    // Mid-loop the gloomy one heaves a long sigh, leaning hard away while the front one holds the light.
    const sigh = show * ((1 + wave(t, 2, -.06)) / 2) ** 3;
    const sadTurn = 2 * x - 7 * sulk - 13 * sigh + 4 * hold - 6 * droop;
    const sadX = .25 * x + .3 * sigh, sadY = .25 * y + .8 * droop + .6 * sigh;
    pose(back, { cx: 12.75, cy: 12, turn: sadTurn, x: sadX, y: sadY });
    // The smile uncovers more of the rear mask on its leap. Project its
    // cheek and chin into the rear mask's frame so both seams follow it.
    const angle = (smileTurn - sadTurn) * Math.PI / 180, undo = -sadTurn * Math.PI / 180;
    const dx = smileX - sadX, dy = smileY - sadY;
    const cx = 12.75 + dx * Math.cos(undo) - dy * Math.sin(undo);
    const cy = 12 + dx * Math.sin(undo) + dy * Math.cos(undo);
    const rx = 2.65 * Math.cos(angle) - 4.9 * Math.sin(angle);
    const ry = 2.65 * Math.sin(angle) + 4.9 * Math.cos(angle);
    set(rim, { d: `M${cx - rx} ${cy - ry}C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4C14.4 21.1 15.4 19.5 ${cx + rx} ${cy + ry}` });
    pose(root, { cx: 13, cy: 12, sx: 1 - .07 * hold, y: .4 * hold });
    const w = 1.2 * show * (1 + wave(t, 1, -.08)) / 2 + .7 * leap + .3 * near;
    set(smile, { d: `M${17.4 + .5 * w} 9.9c${-.8 - .1 * w} ${.8 + .7 * w} ${-2 - .9 * w} ${.8 + .7 * w} ${-2.8 - w} 0` });
    const f = 1.2 * show * (1 + wave(t, 1, .42)) / 2 + .8 * sigh + 1.1 * droop;
    set(frown, { d: `M9.1 16.5c${.3 - .25 * f} ${-1.1 - .55 * f} ${1.4 - .05 * f} ${-1.7 - .55 * f} 2.4 -1.4` });
  };
};

export const Drill: Drawing = root => {
  const battery = path(root, "M10 18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a3 3 0 0 1-3-3 1 1 0 0 1 1-1z");
  path(root, "M13 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1l-.81 3.242a1 1 0 0 1-.97.758H8");
  const chuck = path(root, "M14 4h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3");
  const bit = path(root, "");
  const handle = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const rev = loopWeight(over, hold, click);
    const recoil = free * (pulse(click, 0, .16, .42) - .3 * pulse(click, .38, .56, .8));
    const rattle = free * pulse(click, .08, .3, 1) * Math.sin(click * 34);
    // Two jabs a loop, with the chuck buzzing and the handle kicking behind them.
    const jab = rev * ((1 + wave(t, .8)) / 2) ** 3;
    const shudder = .4 * rev * wave(t, .2) * (.4 + jab);
    const kick = rev * (((1 + wave(t, .8, -.12)) / 2) ** 3 - .25);
    pose(chuck, { cx: 16, cy: 6, x: shudder, sx: 1, sy: 1 + .05 * jab });
    const angle = (-14 * near + 16 * y + 5 * hold) * Math.PI / 180;
    const length = 4 + .7 * near + .5 * x + 1.8 * jab + 1.5 * hold - 1.7 * recoil;
    set(bit, { d: `M${18 + shudder} 6l${length * Math.cos(angle)} ${length * Math.sin(angle)}` });
    const bx = 1.2 * kick + .5 * rattle - .4 * hold;
    const by = .5 * rev * wave(t, .4, -.1) + .2 * hold;
    pose(battery, { x: bx, y: by });
    set(handle, { d: `M5 10L${3 + bx} ${18 + by}M${7 + bx} ${18 + by}L9 10` });
    pose(root, { cx: 6, cy: 20, x: .45 * x - .9 * recoil - .3 * hold, y: .45 * y, turn: -5 * hold - 5 * recoil - 2.5 * jab });
  };
};
