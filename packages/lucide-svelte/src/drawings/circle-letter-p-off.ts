import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// On exit the pointer can still be close. Leave room for the release stroke.
function approach(near: number, over: number, hold: number, click: number) {
  return near * (1 - over) * (1 - hold) * (1 - pulse(click, 0, .14, .66));
}

function kick(hold: number, click: number, delay = 0) {
  const u = click - delay;
  return (1 - hold) * (pulse(u, 0, .17, .41) - .38 * pulse(u, .32, .5, .69) + .15 * pulse(u, .6, .73, .9));
}

function medallion(root: SVGGElement) {
  const rim = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const letter = part(root, "g");
  return { rim, letter };
}

export const CircleLetterPOff: Drawing = root => {
  const sign = part(root, "g");
  const lower = path(sign, "M15.652 21.31A10 10 0 0 1 2.691 8.348");
  const upper = path(sign, "M4.929 4.929a10 10 0 0 1 16.729 4.483 10 10 0 0 1-2.588 9.658");
  const p = part(sign, "g");
  const bowl = path(p, "M12 12h1a2 2 0 0 0 0-4H9.5a.5.5 0 0 0-.5.5V9");
  path(p, "M9 14.657V16");
  const chalk = path(sign, "M22 22 2 2");
  return ({ near, over, x, y, t, hold, click }) => {
    const march = loop(over, hold, click);
    const sweep = march * wave(t, .92);
    const slide = march * wave(t, .92, -.2);
    const snap = kick(hold, click);
    const rattle = .45 * march * wave(t, .46) + .9 * kick(hold, click, .1);
    const duck = 1.18 * hold - .8 * snap + .65 * march * wave(t, 1.84, -.17);
    // Keep the broken stem and both ends of the upper arc on the chalk line.
    pose(sign, { x: .46 * x, y: .46 * y, turn: 10 * approach(near, over, hold, click) + 4 * x + 9 * sweep - 9 * hold + 14 * snap });
    pose(p, { x: duck, y: duck });
    pose(bowl, { cx: 12, cy: 12, sy: 1 - .14 * slide - .1 * hold + .16 * snap });
    pose(chalk, { x: 1.45 * slide + 1.7 * snap, y: 1.45 * slide + 1.7 * snap });
    pose(lower, { x: -.66 * rattle, y: .66 * rattle, sx: 1 - .09 * hold });
    pose(upper, { sx: 1 + .06 * rattle - .09 * hold });
  };
};

export const CircleLetterQ: Drawing = root => {
  const { rim, letter } = medallion(root);
  part(letter, "circle", { cx: 12, cy: 12, r: 4 });
  const tail = path(letter, "");
  return ({ near, over, x, y, t, hold, click }) => {
    const purr = loop(over, hold, click);
    const rock = purr * wave(t, 2.16);
    const swish = purr * (.74 * wave(t, 1.08) + .26 * wave(t, .54, -.15));
    const whip = (1 - hold) * (pulse(click, 0, .15, .32) - .57 * pulse(click, .23, .36, .48) + .76 * pulse(click, .39, .54, .8));
    const curl = approach(near, over, hold, click) + swish + 1.2 * whip;
    const ripple = .09 * purr * wave(t, .54, -.22) + .1 * kick(hold, click, .09);
    // Swing the tip around the ring so the flick never retracts into the O.
    const sweep = curl * (curl < 0 ? 19 : 8);
    const bend = 1.12 * hold - .92 * curl;
    const tip = 16 + .22 * hold + .21 * Math.abs(curl);
    set(tail, { d: `M13.5 13.5Q${14.75 + bend} ${14.75 - bend} ${tip} ${tip}` });
    pose(tail, { turn: 13 * hold - sweep - 3 * x + 2 * y + 48 * ripple });
    pose(root, { x: .5 * x, y: .5 * y });
    pose(letter, { x: .45 * x + .5 * rock, y: .45 * y + .78 * hold, sx: 1 + ripple + .1 * hold, sy: 1 - ripple - .16 * hold });
    pose(rim, { x: .71 * purr * wave(t, 2.16, -.08), y: .46 * hold + .58 * purr * wave(t, 1.08, -.02), sx: 1 + .04 * hold + .041 * purr * wave(t, .72), sy: 1 - .12 * hold - .058 * kick(hold, click, .12) });
  };
};

export const CircleLetterR: Drawing = root => {
  const { rim, letter } = medallion(root);
  const leg = path(letter, "");
  const chest = path(letter, "");
  return ({ near, over, x, y, t, hold, click }) => {
    const walk = loop(over, hold, click);
    const stride = walk * wave(t, .94);
    const scratch = walk * (.72 * wave(t, .94, -.2) + .28 * wave(t, .47, -.15));
    const puff = walk * (.18 + .3 * wave(t, 1.88)) + .48 * kick(hold, click);
    const fling = approach(near, over, hold, click) + scratch + 1.35 * kick(hold, click, .085);
    const foot = 9 - .83 * stride + .35 * hold;
    const rx = 2 + puff;
    set(chest, { d: `M9 12h4a${rx} ${rx} 0 0 0 0 ${-2 * rx}H9.5a.5.5 0 0 0-.5.5L${foot} ${16 + .69 * stride}` });
    set(leg, { d: `M11 12L${15 + 1.55 * fling - 1.1 * hold} ${16 - 1.32 * fling + .53 * hold}` });
    pose(root, { x: .48 * x, y: .48 * y });
    pose(letter, { x: .46 * x - .54 * stride, y: .4 * y + .5 * scratch + .72 * hold, turn: 6 * x + 6 * stride - 9 * hold });
    const step = .052 * walk * wave(t, .94, -.31) + .056 * kick(hold, click, .13);
    pose(rim, { x: -.44 * stride, y: .45 * hold, sx: 1 + step, sy: 1 - step - .12 * hold });
  };
};

export const CircleLetterU: Drawing = root => {
  const { rim, letter } = medallion(root);
  const magnet = path(letter, "");
  return ({ near, over, x, y, t, hold, click }) => {
    const pull = loop(over, hold, click);
    const gleam = approach(near, over, hold, click);
    const open = pull * wave(t, 1) + 1.36 * kick(hold, click) - .89 * hold;
    const swing = pull * wave(t, 2, -.14);
    const drop = .79 * pull * wave(t, 1, -.26) + 1.25 * kick(hold, click, .13);
    const spread = open * (open < 0 ? .78 : 1.16);
    const tilt = .42 * swing;
    const dx = .84 * swing;
    const base = 13 + drop;
    set(magnet, { d: `M${15 + spread} ${8 + tilt + hold}L${15 + dx} ${base}a3 3 0 1 1-6 0L${9 - spread} ${8 - 1.72 * gleam - tilt + hold}` });
    pose(root, { x: .48 * x, y: .48 * y });
    pose(letter, { x: .5 * x, y: .47 * y, turn: 6 * x + 8 * swing });
    pose(rim, { x: .43 * swing, y: .46 * drop, sx: 1 + .047 * open - .08 * hold, sy: 1 - .04 * open });
  };
};

export const CircleLetterW: Drawing = root => {
  const { rim, letter } = medallion(root);
  const wings = path(letter, "");
  return ({ near, over, x, y, t, hold, click }) => {
    const flight = loop(over, hold, click);
    const flap = flight * wave(t, .84);
    const dip = .88 * flight * wave(t, .84, -.19);
    const spread = kick(hold, click);
    const reach = approach(near, over, hold, click);
    const peak = 12.36 - 1.64 * reach - flight * (1.22 + .78 * wave(t, .42, -.1)) - 1.02 * hold - 1.93 * kick(hold, click, .1);
    const valley = 15.598 + .43 * flight * wave(t, 1.68) + .31 * spread;
    const span = 4 + .47 * near + .63 * spread - .23 * hold;
    const tip = 8 + 1.97 * hold - .52 * spread;
    set(wings, { d: `M${12 + span - .51 * flap} ${tip - 1.48 * flap}
      L14.409 ${valley - dip}a.497.497 0 0 1-.97.038
      L12.479 ${peak}a.5.5 0 0 0-.959 0
      L10.56 ${valley + dip + .038}a.496.496 0 0 1-.969-.038
      L${12 - span - .51 * flap} ${tip + 1.48 * flap}` });
    pose(root, { x: .49 * x, y: .49 * y });
    pose(letter, { x: .33 * x, y: .3 * y + .32 * dip, turn: 5 * x + 8 * flight * wave(t, 1.68) });
    pose(rim, { x: .46 * dip, y: .57 * hold + .32 * dip, sx: 1 + .045 * dip, sy: 1 - .14 * hold + .04 * spread });
  };
};

export const CircleLetterX: Drawing = root => {
  const { rim, letter } = medallion(root);
  const foil = path(letter, "m9 16 6-8");
  const sabre = path(letter, "m9 8 6 8");
  return ({ near, over, x, y, t, hold, click }) => {
    const duel = loop(over, hold, click);
    const slide = approach(near, over, hold, click) + duel * wave(t, .96);
    const clash = kick(hold, click);
    const scissor = duel * wave(t, .96, -.23);
    const cross = 7.5 * hold - 18 * clash + scissor * (scissor > 0 ? 7 : 12);
    const circle = duel * wave(t, 1.92);
    pose(foil, { x: .66 * slide, y: -.88 * slide, turn: -cross });
    pose(sabre, { x: -.66 * slide, y: -.88 * slide, turn: cross });
    pose(root, { x: .5 * x, y: .5 * y });
    pose(letter, { x: .36 * x + .71 * circle, y: .36 * y + .63 * duel * wave(t, 1.92, .25), turn: 8 * x - 4 * y + 12 * circle });
    const ring = .063 * duel * wave(t, .96, -.11) + .1 * kick(hold, click, .09);
    pose(rim, { x: .45 * circle, y: .38 * duel * wave(t, 1.92, .25), sx: 1 + ring - .16 * hold, sy: 1 - ring, turn: 39 * circle });
  };
};

export const CircleLetterZ: Drawing = root => {
  const { rim, letter } = medallion(root);
  const sleeper = path(letter, "");
  return ({ near, over, x, y, t, hold, click }) => {
    const snore = loop(over, hold, click);
    const inhale = snore * wave(t, 1.12);
    const slipper = 1.48 * snore * wave(t, 1.12, -.24);
    const slump = snore * wave(t, 2.24, -.1);
    const straighten = kick(hold, click);
    const top = 8 - 1.42 * approach(near, over, hold, click) - 1.24 * inhale - .22 * snore + 1.06 * hold - 1.58 * straighten;
    const bottom = 16 - .28 * hold + .55 * straighten + .52 * slump;
    const sag = .54 * (snore + slump) - .85 * kick(hold, click, .14);
    set(sleeper, { d: `M9 ${top}h5.501a.5.5 0 0 1 .37.836
      Q${12 + .5 * slipper} ${(top + bottom) / 2 + sag} ${9.13 + slipper} ${bottom - .836}
      a.5.5 0 0 0 .37.836h5.5` });
    pose(root, { x: .49 * x, y: .49 * y });
    pose(letter, { x: .46 * x, y: .4 * y, turn: 8 * x + 9 * slump });
    pose(rim, { y: .48 * hold - .47 * inhale, sx: 1 - .049 * inhale, sy: 1 + .042 * inhale - .175 * hold + .04 * straighten });
  };
};

export const CircleSmallOff: Drawing = root => {
  const hood = path(root, "M11.666 6.01A6 6 0 0 1 18 12");
  const cup = path(root, "M16.243 16.243a6 6 0 0 1-8.486-8.486");
  const stick = path(root, "");
  return ({ near, over, x, y, t, hold, click }) => {
    const whistle = loop(over, hold, click);
    const rock = whistle * wave(t, .88);
    const peek = whistle * wave(t, 1.76, -.12);
    const swipe = kick(hold, click);
    const jolt = kick(hold, click, .115);
    const gap = .87 * whistle * (1 + peek) + 1.62 * jolt;
    const size = 1 - .31 * hold + .1 * whistle * wave(t, .88, -.21);
    pose(root, { x: .55 * x, y: .55 * y, turn: -14 * approach(near, over, hold, click) + 5 * x - 4 * y + 15 * rock + 11 * hold - 20 * swipe });
    pose(hood, { sx: size, x: gap, y: -gap, turn: 11 * peek });
    pose(cup, { sx: size, x: -.55 * gap, y: .55 * gap });
    const half = 10 - 1.5 * near - 1.4 * hold + .8 * peek;
    const mid = 12 + 1.52 * swipe;
    set(stick, { d: `M${mid - half} ${mid - half}L${mid + half} ${mid + half}` });
  };
};

// The arrow stays level while the face tips behind it.
function watch(root: SVGGElement, left: boolean) {
  const face = part(root, "g");
  const arc = path(face, "");
  // Open the cutout on the side that the arrowhead is travelling into.
  function rim(bottom: number, side: number) {
    const a = (left ? .127 : .186) - bottom;
    const b = (left ? .186 : .127) - side;
    set(arc, { d: `M${12 + 10 * Math.sin(a)} ${12 + 10 * Math.cos(a)}A10 10 0 1 1 ${12 + 10 * Math.cos(b)} ${12 + 10 * Math.sin(b)}` });
  }
  const minute = path(face, "M12 6v6");
  const hour = path(face, left ? "M12 12l2.229 1.114" : "M12 12l2.422 1.211");
  const arrow = part(root, "g");
  const shaft = path(arrow, "");
  path(arrow, left ? "m18 15-3 3 3 3" : "m18 15 3 3-3 3");
  return { face, minute, hour, arrow, shaft, rim };
}

export const ClockArrowLeft: Drawing = root => {
  const { face, minute, hour, arrow, shaft, rim } = watch(root, true);
  return ({ near, over, x, y, t, hold, click }) => {
    const wind = loop(over, hold, click);
    const pull = wind * wave(t, 1.1);
    const recoil = wind * wave(t, 2.2, -.23);
    const tick = wind * wave(t, .55, -.15);
    const reach = approach(near, over, hold, click);
    const yank = kick(hold, click);
    const skip = kick(hold, click, .098);
    const drag = 1.52 * reach + 1.32 * pull + .47 * recoil - 1.1 * hold + 2.67 * yank;
    const ratchet = over * (1 - hold) * (1 - pulse(click, 0, .26, .8));
    const back = 25 * reach + 28 * ratchet * (1 + wave(t, 1.1)) + 9 * tick + 65 * skip;
    pose(root, { x: .49 * x, y: .49 * y });
    rim(.07 * near + .115 * drag + .13 * hold, .13 * near - .065 * drag + .13 * hold);
    pose(arrow, { x: -drag, y: .22 * y - .27 * recoil + .33 * yank, cx: 15, cy: 18, sy: 1 - .19 * hold });
    set(shaft, { d: `M15 18h${6 + .63 * drag}` });
    pose(face, { x: -.41 * reach - .61 * wind * wave(t, 1.1, -.14) - .85 * skip, y: .42 * recoil + .36 * hold, turn: -4 * pull - 6 * skip, sx: 1 - .087 * hold, sy: 1 });
    pose(minute, { turn: -back + 7 * x + 14 * hold });
    pose(hour, { turn: -.33 * back + 6 * y - 9 * hold });
  };
};

export const ClockArrowRight: Drawing = root => {
  const { face, minute, hour, arrow, shaft, rim } = watch(root, false);
  return ({ near, over, x, y, t, hold, click }) => {
    const run = loop(over, hold, click);
    const stride = run * wave(t, .8);
    const hurry = run * wave(t, .8, -.13);
    const bounce = run * wave(t, 1.6, -.22);
    const reach = approach(near, over, hold, click);
    const dash = kick(hold, click);
    const lurch = kick(hold, click, .088);
    const thrust = 1.46 * reach + 1.29 * stride + .38 * bounce - 1.37 * hold + 2.05 * dash;
    // Let the dash take over from the running hand before it can hit the arrow.
    const strideTurn = over * (1 - hold) * (1 - pulse(click, 0, .26, .8));
    const forward = 28 * reach + 26 * strideTurn * (1 + wave(t, .8, -.13)) + 9 * bounce + 61 * lurch;
    pose(root, { x: .48 * x, y: .48 * y });
    rim(.09 * near - .04 * thrust + .13 * hold, .09 * near + .105 * thrust + .1 * hold);
    pose(arrow, { x: thrust, y: .26 * y - .47 * bounce, cx: 21, cy: 18, sy: 1 - .15 * hold });
    set(shaft, { d: `M21 18h${-6 - .56 * thrust}` });
    pose(face, { x: .55 * hurry + .4 * reach + .68 * lurch, y: -.48 * bounce - .48 * hold, turn: 5 * hurry + 5 * lurch, sx: 1, sy: 1 - .105 * hold });
    pose(minute, { turn: forward + 7 * x - 17 * hold });
    pose(hour, { turn: .26 * forward + 6 * y - 12 * hold });
  };
};
