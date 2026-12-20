import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function hover(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const SquareRoundCorner: Drawing = root => {
  const frame = path(root, "");
  const corner = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = hover(over, hold, click);
    const spring = (1 - hold) * (pulse(click, 0, .18, .41) - .45 * pulse(click, .34, .5, .76));
    const twang = (1 - hold) * (pulse(click, .09, .3, .5) - .55 * pulse(click, .46, .62, .88));
    const rub = loop * (1.65 * wave(t, 1.8) + .58 * wave(t, .9));
    const follow = loop * 1.65 * wave(t, 1.8, -.045) + twang;
    const cut = .8 * (x + y) + rub;
    const lip = .8 * (x + y) + follow;
    const reach = 1.05 * near + .72 * loop * wave(t, .9, -.19) - 1.8 * hold + .55 * spring;
    const bend = 4.418 + .62 * near + 1.35 * spring - 2.55 * hold;
    const right = 21 + reach + .32 * cut;
    const top = 3 - reach + .32 * cut;
    const flat = 1.91 * hold;
    set(corner, { d: `M${13 + cut} ${top} C${13 + cut + bend} ${top + flat} ${right - flat} ${11 + cut - bend} ${right} ${11 + cut}` });
    const lean = .75 * near + 1.25 * loop * wave(t, .9, -.41) + 1.6 * twang - 1.45 * hold;
    const flex = .94 * loop * wave(t, .9, -.07) + .82 * twang;
    set(frame, { d: `M${21 + lean} ${15 + lip} L21 19a2 2 0 0 1-2 2Q12 ${21 + flex} 5 21a2 2 0 0 1-2-2Q${3 - flex} 12 3 5a2 2 0 0 1 2-2L${9 + lip} ${3 - lean}` });
    pose(root, { x: .53 * x - .5 * near, y: .53 * y + .5 * near });
  };
};

export const SwissFranc: Drawing = root => {
  const stem = path(root, "");
  const high = path(root, "");
  const low = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = hover(over, hold, click);
    const stamp = loop * wave(t, 1.6);
    const nod = loop * wave(t, .8, -.16);
    const split = (1 - hold) * (pulse(click, 0, .18, .46) - .4 * pulse(click, .38, .55, .82));
    const tap = (1 - hold) * pulse(click, .12, .32, .64);
    const slide = -1.3 * near + 1.05 * x + 1.75 * hold + 1.58 * stamp - .65 * split;
    set(stem, { d: `M10 20V5a1 1 0 0 1 1-1l${7 + .7 * near + stamp} ${.65 * y + 1.45 * nod + 1.5 * tap}` });
    set(high, { d: `M10 ${10 + 1.25 * hold - split - 1.04 * stamp}h${7 - 1.7 * stamp + .8 * split}` });
    set(low, { d: `M${6 + slide} ${16 + .12 * near + .25 * y - 1.55 * hold + split + 1.02 * loop * wave(t, 1.6, .18)}h${9 + 1.1 * near}` });
    pose(root, { turn: (4.5 * near + 4 * x) * (1 - hold - loop - (1 - hold) * pulse(click, 0, .19, .61)) + 3.5 * nod, x: .62 * x, y: .3 * y });
  };
};

export const TextAlignCenter: Drawing = root => {
  const lines = [path(root, ""), path(root, ""), path(root, "")];
  const widths = [9, 5, 7];
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = hover(over, hold, click);
    const cx = 12 + .68 * x + 1.1 * loop * wave(t, 2);
    for (let i = 0; i < 3; i++) {
      const middle = i === 1;
      const balance = loop * wave(t, 1, -.13 * i);
      const pop = (1 - hold) * (pulse(click, .035 * i, .15 + .05 * i, .43 + .04 * i) - .42 * pulse(click, .42, .58, .86));
      const cy = 5 + 7 * i + (middle ? 1 : .36) * y + (i - 1) * (.65 * near - 2.2 * hold) + 1.08 * balance;
      const span = widths[i]! + (middle ? .8 : i ? .45 : .36) * near - (middle ? 2.65 : 3.2) * hold
        + (middle ? 1 : 1.38) * pop + 1.05 * loop * wave(t, 1, -.085 * i);
      set(lines[i]!, { d: `M${cx - span} ${cy}h${2 * span}` });
    }
  };
};

export const TextAlignEnd: Drawing = root => {
  const lines = [path(root, ""), path(root, ""), path(root, "")];
  const lengths = [18, 12, 14];
  const order = [0, 2, 1];
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = hover(over, hold, click);
    const rail = 21 + .52 * x + .35 * hold + .64 * loop * wave(t, .6, -.23);
    for (let i = 0; i < 3; i++) {
      const late = i === 1;
      const beat = order[i]! / 3;
      const run = (1 + wave(t, 1.8, -.25 - beat)) / 2;
      const knock = run ** 5;
      const bounce = (1 - hold) * (pulse(click, 0, .16 + .15 * beat, .46) - .35 * pulse(click, .38, .54, .78));
      const height = 5 + 7 * i + .65 * y + (1 - i) * (.95 * near + .62 * hold) + loop * 1.08 * wave(t, 1.8, -.07 - beat);
      const width = lengths[i]! - (late ? 2.45 : .6) * near - (late ? 2.3 : 4.8) * hold
        + (late ? 3.25 : 1.9) * bounce - loop * ((late ? 3.9 : 3.2) * knock - 1.45 * (1 - run));
      set(lines[i]!, { d: `M${rail} ${height}h${-width}` });
    }
  };
};

export const TurkishLira: Drawing = root => {
  const coat = path(root, "");
  const upper = path(root, "");
  const lower = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = hover(over, hold, click);
    const salute = loop * wave(t, 1.9);
    const flick = (1 - hold) * (pulse(click, 0, .16, .43) - .38 * pulse(click, .36, .53, .77));
    const gust = (1 - hold) * (pulse(click, .07, .28, .55) - .33 * pulse(click, .5, .67, .93));
    const billow = loop * wave(t, 1.9, -.2);
    const tip = 18 + .88 * near + .82 * x + 2.35 * billow + 2.55 * gust - 2.3 * hold;
    const height = 12 + .7 * y - 1.6 * loop * wave(t, .95) - 2 * gust + 2 * hold;
    set(coat, { d: `M${tip} ${height}C${tip} ${16.08 + billow} 15.02 19.43 10.997 19.937c-.547.07-.997-.385-.997-.937V4` });
    const lift = 1.22 * near - .5 * y + 1.19 * salute - 2.6 * hold + 1.35 * flick;
    set(upper, { d: `M${14 + .82 * near + x} ${5 - lift}L6 ${9 - .3 * lift}` });
    set(lower, { d: `M${14 + .75 * x - salute} ${10 + 1.23 * salute + 1.55 * hold - 2 * flick}L6 ${14 + .55 * salute + hold - .68 * flick}` });
    pose(root, { turn: 4 * x + 4.5 * loop * wave(t, .95, -.13) - 4 * gust, x: .48 * x, y: .24 * y });
  };
};

export const Airplay: Drawing = root => {
  const screen = path(root, "");
  const kite = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = hover(over, hold, click);
    const throwUp = (1 - hold) * (pulse(click, 0, .21, .51) - .19 * pulse(click, .46, .61, .87));
    const open = (1 - hold) * (pulse(click, .06, .31, .58) - .3 * pulse(click, .5, .69, .93));
    const toss = loop * (.5 + .5 * wave(t, 1.7, -.12)) ** 2;
    const flutter = 1.42 * loop * wave(t, .85, -.05);
    const bow = loop * (wave(t, 1.7, -.27) + .3 * wave(t, .85, -.08)) + open;
    const lift = 1.85 * near - .85 * y + 5.25 * toss + 5.95 * throwUp - 1.42 * hold;
    const drift = (.37 * x + .36 * loop * wave(t, 1.7, .11)) * (1 - .72 * hold);
    const half = 5 - .84 * near + 1.25 * hold - .93 * toss - .95 * throwUp;
    const base = 21 - lift;
    set(kite, { d: `M${12 + drift} ${base - 6 + 1.25 * hold - toss - throwUp}l${half} ${6 - 1.25 * hold + toss + throwUp}h${-2 * half}Z` });
    pose(root, { x: .53 * x });
    const sill = 17 - .92 * near - 1.8 * bow - 1.58 * hold + .5 * y;
    const edge = 5 - .88 * near - .12 * toss - .12 * throwUp - .12 * hold;
    set(screen, { d: `M${edge} ${sill + flutter}H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2q8 ${-2.7 * bow + 1.45 * hold} 16 0a2 2 0 0 1 2 2V${sill - flutter - 2}a2 2 0 0 1-2 2H${24 - edge}` });
  };
};

export const Ambulance: Drawing = root => {
  const box = path(root, "M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2");
  const cab = path(root, "M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14");
  const cross = path(root, "");
  const axle = path(root, "");
  const rear = part(root, "circle", { r: 2 });
  const front = part(root, "circle", { r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = hover(over, hold, click);
    const dash = (1 - hold) * (pulse(click, 0, .18, .44) - .36 * pulse(click, .35, .54, .8));
    const hop = (1 - hold) * pulse(click, .03, .22, .43);
    const skip = (1 - hold) * pulse(click, .16, .35, .6);
    const rattle = loop * wave(t, .8, -.19);
    const rev = loop * wave(t, .8);
    const lean = .56 * x + 1.1 * dash + .65 * loop * wave(t, 1.6);
    const nose = 18 - rev - 1.9 * hop + .72 * skip;
    const tail = 18 - .83 * rattle - 1.65 * skip + .5 * hop;
    const body = 1 + .055 * near - .205 * hold + .055 * rattle + .085 * dash;
    pose(box, { y: tail - 18, cy: 18, sx: 1, sy: body });
    pose(cab, { y: nose - 18, cx: 14, cy: 18, sx: 1 + .1 * rev + .13 * dash - .14 * hold, sy: 1 - .23 * hold + .065 * rev });
    const arm = 2 + .58 * near + .64 * loop * wave(t, .8, -.03) - .82 * hold + .53 * dash;
    const center = tail - 8 * body - .36 * hold + .18 * y;
    set(cross, { d: `M${8 - arm} ${center}h${2 * arm}M8 ${center - arm}v${2 * arm}` });
    set(axle, { d: `M9 ${tail}H14L15 ${nose}` });
    // Turn an oval tread by rotating its stretch axes. Pressure rounds it
    // back into a circle without rewinding the wheel.
    const radius = 1 + .07 * near;
    const stretch = .14 * loop * wave(t, .4, .25);
    const slant = .14 * loop * wave(t, .4);
    set(rear, { transform: `matrix(${radius + stretch} ${slant} ${slant} ${radius - stretch} 7 ${tail})` });
    set(front, { transform: `matrix(${radius - stretch} ${-slant} ${-slant} ${radius + stretch} 17 ${nose})` });
    pose(root, { x: lean, turn: 3.2 * x + 2.4 * y - 3.8 * dash + 2.5 * loop * wave(t, 1.6, .23), y: .36 * y + .68 * hold });
  };
};

export const Amphora: Drawing = root => {
  const jar = part(root, "g");
  const sides = [path(jar, ""), path(jar, "")];
  const ears = [path(jar, ""), path(jar, "")];
  const rim = path(jar, "M9 2h6");
  path(root, "M18 22H6");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = hover(over, hold, click);
    const fling = (1 - hold) * pulse(click, 0, .17, .46);
    const wobble = (1 - hold) * (pulse(click, .04, .24, .47) - .62 * pulse(click, .38, .57, .84));
    const sing = loop * wave(t, 2.2);
    const sway = .96 * x + 1.84 * loop * wave(t, 2.2, -.14) + 1.45 * wobble;
    const bulge = 1.66 * hold + .57 * near - .62 * wobble + .74 * loop * wave(t, 1.1, -.08);
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1;
      const neck = 12 + 2 * sign;
      const hip = 12 + (6 + bulge) * sign - sway;
      const lift = .96 * near + 1.42 * sign * sing + 1.8 * fling - .74 * hold;
      const elbow = neck + sign * (4 + 1.65 * near + .95 * sign * sing + 1.65 * fling + .65 * hold);
      set(ears[i]!, { d: `M${neck} 5 L${elbow - 2 * sign} ${5 - lift}c${1.105 * sign} 0 ${2 * sign} .895 ${2 * sign} 2s${-.895 * sign} 2 ${-2 * sign} 2L${neck + sign * 1.32} 9` });
      set(sides[i]!, { d: `M${neck} 2v5.632c0 .424 ${.272 * sign} .795 ${.653 * sign} .982 C${neck + 2.68 * sign} 9.62 ${hip} 11.7 ${hip} 14 C${hip} 18 ${12 + sign * 3 - sway} 21 ${12 + sign - .23 * sway} 22` });
    }
    pose(rim, { cx: 12, cy: 2, turn: 7 * x + 9 * loop * wave(t, 2.2, .12) + 6 * wobble });
    const stretch = .006 * near - .027 * y - .205 * hold + .021 * fling + .045 * loop * wave(t, 1.1, -.12);
    set(jar, { transform: `matrix(1 0 ${-sway / 20} ${1 + stretch} ${1.1 * sway} ${-22 * stretch})` });
  };
};

export const Anchor: Drawing = root => {
  const arms = path(root, "");
  const shaft = path(root, "");
  const bar = path(root, "M9 11h6");
  const ring = part(root, "circle");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = hover(over, hold, click);
    const hoist = (1 - hold) * (pulse(click, 0, .2, .47) - .36 * pulse(click, .36, .55, .82));
    const jingle = (1 - hold) * (pulse(click, .08, .27, .44) - .72 * pulse(click, .37, .53, .73));
    const rock = loop * wave(t, 2.4);
    const lag = loop * wave(t, 2.4, -.106);
    const bob = loop * wave(t, 1.2, -.1);
    const head = 12 + 1.43 * x - .68 * lag + 1.46 * jingle;
    const top = 4 - .72 * near + .67 * y + 1.98 * hold + .48 * bob - .64 * jingle;
    const radius = 2 + .38 * near + .18 * bob;
    set(ring, { cx: head, cy: top, r: radius });
    const foot = 12 - .95 * x + 3.7 * rock + 1.32 * jingle;
    const bottom = 22 - 1.1 * near + .57 * y + 1.53 * hold - 3.05 * hoist - .83 * bob;
    const bend = 1.55 * (lag - rock);
    set(shaft, { d: `M${head} ${top + radius} Q${(head + foot) / 2 + bend} ${(top + radius + bottom) / 2} ${foot} ${bottom}` });
    // Change the bow of the arms without scaling the barbs or their strokes.
    const width = 9 - .55 * hold + .62 * hoist;
    const depth = 9 - .55 * near - .55 * hold - 1.65 * hoist - .5 * bob;
    set(arms, { d: `M${10 + width} ${22 - depth}l2-1a${width} ${depth} 0 0 1 ${-2 * width} 0l2 1` });
    pose(arms, { cy: 21, x: foot - 12, y: bottom - 22, turn: -10 * rock + 2.5 * x + 2.4 * hoist });
    const drop = 5 - 1.02 * near - .78 * hoist + .1 * hold - .56 * bob - .7 * rock * rock;
    const u = drop / (bottom - top - radius);
    pose(bar, { cy: 11, x: head + (foot - head) * u + 2 * u * (1 - u) * bend - 12,
      y: top + radius + drop - 11, turn: -10 * rock - 6 * lag + 4 * x + 4 * hoist - 4 * jingle });
  };
};

export const Angle: Drawing = root => {
  const jamb = path(root, "");
  const arc = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = hover(over, hold, click);
    const sweep = (1 - hold) * (pulse(click, 0, .19, .46) - .49 * pulse(click, .38, .55, .81));
    const kick = (1 - hold) * (pulse(click, .07, .29, .54) - .4 * pulse(click, .48, .65, .91));
    const reach = 1.93 * near + 2.95 * loop * wave(t, 1.8) - 4.92 * hold + 2.89 * sweep;
    const width = 10 + reach + 1.08 * x;
    const height = 10 + reach - 1.08 * y - .83 * loop * wave(t, 1.8, .2);
    const tilt = -.74 * near + 1.14 * y - 1.86 * loop * wave(t, 1.8, -.12) + 1.52 * hold - 2.52 * kick;
    const lean = 1.15 * x + 1.34 * loop * wave(t, .9, -.14) - .9 * kick;
    set(jamb, { d: `M${3 + lean} 3L3 19a2 2 0 0 0 2 2l16 ${tilt}` });
    const start = 3 + lean * (height - 2) / 16;
    const end = 21 + tilt * (width - 2) / 16;
    set(arc, { d: `M${start} ${21 - height} C${start + .5523 * width} ${21 - height} ${3 + width} ${end - .5523 * height} ${3 + width} ${end}` });
  };
};
