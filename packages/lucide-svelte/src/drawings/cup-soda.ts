import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function hover(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const CupSoda: Drawing = root => {
  const cup = path(root, "");
  const lid = path(root, "");
  const fizz = path(root, "");
  const straw = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = hover(over, hold, click);
    const pop = (1 - hold) * (pulse(click, 0, .17, .43) - .42 * pulse(click, .35, .54, .86));
    const slosh = h * wave(t, .94, .14) + .7 * x - pop;
    const tilt = .9 * x + 1.25 * h * wave(t, .94, -.02) + 1.3 * pop;
    const rim = 8 + .65 * near + .55 * y + 1.45 * hold - pop + .48 * h * wave(t, 1.88);
    set(cup, { d: `M6 ${rim - tilt}L7.75 20.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 ${rim + tilt}` });
    set(lid, { d: `M5 ${rim - tilt * 7/6}L19 ${rim + tilt * 7/6}` });
    const level = 15 + .8 * near + 2.1 * hold + h * wave(t, 1.88, -.15) - 1.9 * pop;
    const crest = 6.47 - 3.7 * slosh / (1 + Math.abs(slosh));
    set(fizz, { d: `M7 ${level + slosh}A${crest} ${crest} 0 0 1 12 ${level}a${12.94 - crest} ${12.94 - crest} 0 0 0 5 ${-slosh}` });
    const dip = 1.4 * near + .65 * y + 1.3 * hold + h * wave(t, .94, .34) - 2.65 * pop;
    set(straw, { d: `M12 ${rim}L${13 + 2.6 * x + 2.7 * h * wave(t, 1.88, .2) + 1.6 * pop} ${2 + dip}h2` });
  };
};

export const DiamondPercent: Drawing = root => {
  const stamp = path(root, "M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0Z");
  const slash = path(root, "m14.5 9.5-5 5");
  const dots = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = hover(over, hold, click);
    const fling = (1 - hold) * (pulse(click, 0, .19, .48) - .46 * pulse(click, .41, .61, .92));
    const tip = 10 * near + 6 * x + 14 * h * wave(t, 1.72) - 16 * hold - 24 * fling;
    const bounce = .95 * y + .6 * h * wave(t, .86) + .6 * hold;
    pose(stamp, { turn: tip, y: bounce });
    const orbit = 8 * x + 30 * h * wave(t, 1.72, -.2) + 27 * fling;
    pose(slash, { turn: .45 * orbit - 8 * hold, y: bounce });
    const radius = 1 + .08 * near + .095 * h * wave(t, .86, .17) - .34 * hold + .26 * fling;
    set(dots, { d: `M${12 - 2.8 * radius} ${12 - 2.8 * radius}h.01M${12 + 2.7 * radius} ${12 + 2.8 * radius}h.01` });
    pose(dots, { turn: orbit - 9 * hold, y: bounce });
  };
};

export const DnaOff: Drawing = root => {
  // Work in the lower twin's coordinates. Only the lower strand reaches the bar.
  const twins = [0, 1].map(i => {
    const half = part(root, "g", { transform: `rotate(${180 * i} 12 12)` });
    const tail = part(half, "g");
    return {
      spine: path(half, ""), outer: path(half, ""), inner: path(half, ""),
      tail, hook: path(tail, ""), finger: path(tail, "M9.891 20.891 7 18"),
    };
  });
  path(root, "M2 2 22 22");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = hover(over, hold, click);
    twins.forEach(({ spine, outer, inner, tail, hook, finger }, i) => {
      const side = 1 - 2 * i;
      const ripple = (delay: number) => (1 - hold) * pulse(click, delay, delay + .15, delay + .39);
      const curl = .4 * near + .85 * side * y + 2.05 * h * wave(t, 1.64, i * .5) - 2.5 * hold + 1.65 * ripple(.08 * i);
      const end = 15 + curl;
      // Sample the two rungs on the same curve as the spine.
      const middle = 12.5 + .1664 * curl;
      const curve = i ? `3.5 ${13.65 + .55 * curl} 5 ${12.908 + .29 * curl} 6.5 ${middle}` : "5.333 12 8.667 12 12 12";
      set(spine, { d: `M2 ${end}C${curve}` });
      const flick = .85 * near + .55 * side * x + 1.25 * h * wave(t, .82, .4 * i);
      set(outer, { d: `M3.109 ${12 + (end - 12) * .703}l${.891 - .4 * flick} ${.891 + .6 * flick + 1.4 * ripple(.09)}` });
      set(inner, { d: `M6.5 ${middle}l${1 + .47 * flick + 1.45 * ripple(.19)} ${1 - .15 * flick}` });
      const twist = -8 * near - 7 * side * x + 19 * h * wave(t, 1.64, .36 + .5 * i) - 19 * hold - 14 * ripple(.24);
      pose(tail, { cx: 11.5, cy: 17.5, turn: twist, x: .8 * near + .45 * side * x, y: .4 * side * y + .6 * near + .64 * h * wave(t, .82, .5 * i) });
      set(hook, { d: `M9 22c1.35-1.5 2.092-3 2.5-4.5l${i ? -1.5 : -1} ${(i ? -1.5 : -1) + .2 * flick}` });
      pose(finger, { cx: 9.891, cy: 20.891, turn: -16 * near + 16 * h * wave(t, .82, .3 + .5 * i) - 22 * ripple(.35) });
    });
  };
};

export const DoorClosed: Drawing = root => {
  const frame = path(root, "");
  const floor = path(root, "");
  const knob = path(root, "M9 12h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = hover(over, hold, click);
    const kick = (1 - hold) * (pulse(click, 0, .15, .36) - .47 * pulse(click, .31, .5, .78));
    const shiver = h * wave(t, .54, -.12);
    const lean = 1.5 * x + shiver + 1.6 * kick;
    const head = 3 + .95 * near + .85 * y + .75 * h * wave(t, .81) + 2 * hold - 1.45 * kick;
    const bow = .65 * near + 1.55 * hold - 1.25 * kick + .8 * h * wave(t, .81, -.17);
    set(frame, { d: `M19 21Q${19 + 2 * bow} 13 ${19 + lean} ${head + 2}a2 2 0 0 0-2-2h-10a2 2 0 0 0-2 2Q${5 - 2 * bow} 13 5 21` });
    const ripple = 1.9 * h * wave(t, .81, -.31) + 2.6 * kick;
    set(floor, { d: `M2 21H5Q8.5 ${21 - ripple} 12 21T19 21H22` });
    const twitch = h * wave(t, .405) * (1 + .5 * wave(t, 1.62));
    const spin = 2 * Math.PI * click;
    const reach = (1 - hold) * pulse(click, 0, .13, .81);
    pose(knob, {
      x: 1.25 * near + x + .75 * twitch + 1.85 * reach * Math.sin(spin),
      y: 1.45 * y + 1.45 * twitch + 1.7 * hold - 2.35 * reach * Math.cos(spin),
      sx: 1 + .26 * near + .32 * reach, cx: 9,
    });
  };
};

export const DoorOpen: Drawing = root => {
  const jamb = path(root, "");
  const panel = path(root, "");
  const knob = path(root, "M14 12h.01");
  path(root, "M22 21h-3");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = hover(over, hold, click);
    const gust = (1 - hold) * (pulse(click, 0, .18, .48) - .48 * pulse(click, .4, .62, .94));
    const swing = 1.3 * near + .85 * x + h * (-1 + 2.8 * wave(t, 2.32) + .72 * wave(t, 1.16, .18)) + 3.3 * gust - 3.15 * hold;
    // Leave a sliver of hallway even when the draught pushes the leaf shut.
    const range = swing > 0 ? 2.85 : 1.55;
    const edge = 10 + range * Math.tanh(1.36 * swing / range);
    const depth = 1 + .3 * (edge - 10);
    const lift = .85 * y + .95 * h * wave(t, 2.32 / 3, -.16) - .25 * gust;
    const draught = 1.35 * h * wave(t, 1.16, -.26);
    const top = 3 - depth + lift;
    const foot = 21 + depth + lift;
    set(jamb, { d: `M2 21H5L${edge} ${21 + lift}M${edge} ${3 + lift}H${7 + draught}a2 2 0 0 0-2 2L5 21` });
    set(panel, { d: `M19 21L${19 + .64 * draught} 5a2 2 0 0 0-1.675-1.974L${edge + 1.162} ${top + .013}a1 1 0 0 0-1.162 .987V${foot - 1}a1 1 0 0 0 1.124 .992Z` });
    pose(knob, { x: .53 * (edge - 10) + .15 * draught, y: lift + 1.3 * h * wave(t, 2.32, -.22) - 1.6 * gust + hold });
  };
};

export const DoorStairwell: Drawing = root => {
  const entry = part(root, "g");
  const steps = [0, 1, 2].map(() => path(entry, ""));
  const frame = path(entry, "");
  path(root, "M22 21H2");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = hover(over, hold, click);
    const sway = 1.85 * x + 1.75 * h * wave(t, 1.83, -.18) - 1.65 * (1 - hold) * pulse(click, .06, .3, .7);
    set(entry, { transform: `matrix(1 0 ${-sway / 18} 1 ${21 * sway / 18} 0)` });
    const crown = 3 + .8 * y + 1.4 * hold - .8 * h * wave(t, .915, -.33);
    set(frame, { d: `M19 21V${crown + 2}a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2V21` });
    let base = 21;
    steps.forEach((step, i) => {
      const delay = .105 * (2 - i);
      const note = (1 - hold) * (pulse(click, delay, delay + .14, delay + .46) - .35 * pulse(click, delay + .41, delay + .54, delay + .76));
      const beat = h * wave(t, .915, .12 - .145 * i);
      const rise = 17 - i * 4 - (1.18 - .08 * i) * near + .5 * y - .83 * beat + (1.32 + .35 * i) * hold - 1.38 * note;
      const run = 9 + i * 3 - (.43 + .08 * i) * near - .72 * beat - .84 * note;
      set(step, { d: `M${run} ${base}V${rise + 1}a1 1 0 0 1 1-1H19` });
      base = rise;
    });
  };
};

export const DraftingCompass: Drawing = root => {
  const dancer = part(root, "g");
  const toe = path(dancer, "m3 21 8.02-14.26");
  const sweep = path(dancer, "m12.99 6.74 1.93 3.44M21 21l-2.16-3.84");
  const arc = path(dancer, "M19.136 12a10 10 0 0 1-14.271 0");
  part(dancer, "circle", { cx: 12, cy: 5, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = hover(over, hold, click);
    const leap = (1 - hold) * (pulse(click, 0, .16, .44) - .4 * pulse(click, .36, .58, .94));
    const follow = (1 - hold) * pulse(click, .08, .29, .63);
    const pivot = 5 * x + 5.8 * h * wave(t, 2.08, -.16) - 6 * leap;
    pose(dancer, { cx: 3, cy: 21, turn: pivot, y: .85 * y - .16 * pivot - .85 * leap });
    pose(toe, { cy: 5, turn: -9 * hold - 3 * near + 4 * h * wave(t, 1.04, .17) + 3 * leap });
    const sweepAngle = 8 * near - 6 * x + 12 * h * wave(t, 2.08, .1) + 10 * hold - 15 * leap + 13 * follow;
    pose(sweep, { cy: 5, turn: sweepAngle });
    pose(arc, { cy: 5, turn: .38 * sweepAngle + 5 * h * wave(t, 1.04, -.1) - 9 * follow });
  };
};

export const DropletOff: Drawing = root => {
  const tip = path(root, "");
  const belly = path(root, "");
  path(root, "M2 2 22 22");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = hover(over, hold, click);
    const jiggle = (delay: number) => (1 - hold) * (pulse(click, delay, delay + .13, delay + .33)
      - .65 * pulse(click, delay + .26, delay + .43, delay + .63) + .32 * pulse(click, delay + .55, delay + .69, delay + .89));
    const fall = .85 * near + .8 * y + 1.35 * h * wave(t, 1.74) - 1.25 * jiggle(.09);
    const height = 3 + fall + 2.1 * hold;
    // The small hook needs room above the slash even at the bottom of its dip.
    const bend = 1.5 * x + 1.85 * h * wave(t, 1.74, .13) + jiggle(0);
    const peak = 12 + .72 * fall + 1.9 * hold + (bend < 0 ? Math.tanh(bend) : bend);
    const swell = 1.25 * near + x + 1.5 * h * wave(t, 1.74, .31) + jiggle(.09);
    set(tip, { d: `M${18.715 + swell} ${13.186 + .55 * swell}C${18.29 + swell} 11.858 ${17.384 + swell} 10.607 ${16 + .65 * swell} 9.5C${14 + .5 * swell} 7.9 ${peak + .5} ${height + 2.5} ${peak} ${height}a10.7 10.7 0 0 1-.884 2.586` });
    // Both ends of the lower half stay caught on the plumber's bar.
    const side = 5 - 1.25 * near + x + 1.55 * h * wave(t, 1.74, -.22) - 1.2 * hold - 1.85 * jiggle(0);
    const base = 22 + .55 * y - 1.7 * h * wave(t, 1.74) - 2.45 * hold + 1.45 * jiggle(.09);
    set(belly, { d: `M8.795 8.797A11 11 0 0 1 8 9.5C6 11.1 ${side} 13 ${side} 15C${side} ${base - 3.134} 8.134 ${base} 12 ${base}C14.62 ${base} 17.02 ${base - 1.46} 18.222 18.208` });
  };
};

export const EggCrack: Drawing = root => {
  path(root, "M12 2C8 2 4 8 4 14a8 8 0 0 0 16 0c0-6-4-12-8-12");
  const crack = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = hover(over, hold, click);
    const split = (1 - hold) * (pulse(click, 0, .17, .49) + .48 * pulse(click, .41, .56, .82));
    const beat = (p: number) => pulse(p, 0, .09, .24) - pulse(p, .22, .31, .45) + pulse(p, .43, .62, .97);
    const tap = h * beat((t / 1.91) % 1);
    const rock = h * beat((t / 1.91 + .945) % 1);
    pose(root, { turn: 9 * x + 13 * rock - 9 * split, y: .75 * y + 1.65 * hold - 1.25 * Math.abs(rock) + .68 * h * wave(t, 1.91 / 3, .07),
      sx: 1 + .14 * hold + .09 * split, sy: 1 - .17 * hold });
    const width = .85 * near + .78 * tap + 1.1 * split - .65 * hold;
    const point = 12 + x + 1.45 * tap;
    set(crack, { d: `M12 2L${11.098 - .6 * width} 4.707a.5.5 0 0 0 .121 .512l${1.928 + 1.6 * width} 1.927a.5.5 0 0 1 0 .707l${-2.293 - 2 * width} 2.293a.5.5 0 0 0 0 .707L${point} ${12 + 1.5 * near + y + 1.5 * Math.abs(tap) + 4.25 * split}` });
  };
};

export const EggFried: Drawing = root => {
  const yolk = part(root, "ellipse");
  const white = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = hover(over, hold, click);
    const wobble = (lag: number) => (1 - hold) * (pulse(click, lag, lag + .14, lag + .36)
      - .66 * pulse(click, lag + .29, lag + .46, lag + .68) + .27 * pulse(click, lag + .55, lag + .69, lag + .84));
    const glide = 1.35 * x + 1.8 * h * wave(t, 2.18) + 1.45 * wobble(0);
    const dip = 1.55 * y - 1.8 * h * wave(t, 2.18, .25) - 1.55 * wobble(.05);
    set(yolk, { cx: 11.5 + glide, cy: 12.5 + dip, rx: 3.5 + .28 * near + .85 * hold - .65 * wobble(0), ry: 3.5 - 1.25 * hold + .9 * wobble(0) });
    const trail = .52 * glide + 1.25 * h * wave(t, 2.18, -.13) + 1.5 * wobble(.13);
    const swell = .85 * near + 1.35 * h * wave(t, 1.09, .16) - .65 * hold + 1.42 * wobble(.08);
    set(white, { d: `M3 8C3 4.5 5.5 2 ${9.5 + trail} 2C${14.5 + trail} 2 ${14.33 + swell} 5 ${17 + swell} 7S22 9 22 13C22 17.5 19.5 ${19.5 + swell} 15 ${19.5 + swell}C12.5 ${19.5 + swell} 12.5 22 ${9 + trail} 22S2 20 2 16.5C2 13.5 ${3.5 - .36 * swell - .5 * hold} 13.5 ${3.5 - .36 * swell - .5 * hold} 11.5C${3.5 - .36 * swell - .5 * hold} 10 3 9 3 8` });
    pose(white, { x: .57 * glide + .18 * trail, y: .76 * dip, turn: 6 * h * wave(t, 2.18, -.25) + 6 * wobble(.13) });
  };
};
