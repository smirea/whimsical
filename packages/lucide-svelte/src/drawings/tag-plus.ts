import { carryHover, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .42, 1));
}

function ticket(root: SVGGElement) {
  const paper = part(root, "g");
  const edge = path(paper, "");
  const eye = part(paper, "circle", { r: .5, fill: "currentColor" });
  return (turn: number, tuck: number, curl: number, roll: number, dy: number) => {
    pose(paper, { cx: 7.5, cy: 7.5, turn, sx: 1 - .085 * tuck, x: .65 * tuck, y: dy });
    set(edge, { d: `M${16.5 - curl} ${6.5 - curl}L12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0q.895-.895 ${1.79 + .55 * curl} ${-1.79 + curl}` });
    set(eye, { cx: 7.5 + roll, cy: 7.5 + .65 * curl });
  };
}

export const TagPlus: Drawing = root => {
  const tag = ticket(root);
  const plus = path(root, "M16 13h6M19 10v6");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const h = loop(over, hold, click);
    const lift = free * (pulse(click, 0, .2, .49) + .35 * pulse(click, .5, .68, .94));
    const flap = free * (pulse(click, .05, .3, .54) - .55 * pulse(click, .54, .7, .97));
    const swing = h * wave(t, 1.8) + flap;
    const bob = h * wave(t, .9, -.11);
    const turn = 8 * swing - 4 * x + 3 * y - 8 * hold;
    tag(turn, near + .65 * h + 1.6 * hold + 1.15 * lift, .7 * near + .55 * bob + 1.8 * lift,
      x + h * wave(t, 1.8, -.13) - flap, .4 * y + .7 * hold + .46 * lift);
    pose(plus, { cx: 19, cy: 13, x: -.5 * near + .4 * x - 1.5 * hold - .97 * lift,
      y: -1.65 * near + .6 * y + .107 * turn - 1.38 * bob - 1.7 * lift + 1.8 * hold,
      sx: 1 - .22 * hold + .1 * bob + .04 * lift });
  };
};

export const TagX: Drawing = root => {
  const tag = ticket(root);
  const cross = path(root, "m16.5 10.5 5 5m0-5-5 5");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const snap = (1 - hold) * (pulse(click, 0, .18, .46) + .3 * pulse(click, .49, .68, .92));
    const kick = (1 - hold) * (pulse(click, .05, .28, .51) - .45 * pulse(click, .51, .7, .94));
    const jerk = h * (.8 * wave(t, 1.6) + .37 * wave(t, .8, -.19));
    const twist = h * wave(t, .8, -.18);
    const turn = 4 * near - 4 * x + 2 * y + 10 * jerk + 9 * kick - 10 * hold;
    tag(turn, near + h + 1.5 * hold + kick + .45 * snap, .45 * near + .6 * jerk - .5 * hold,
      x - h * wave(t, 1.6, -.12) - kick, .35 * y - .35 * jerk + .8 * snap + hold + .38 * twist);
    pose(cross, { cx: 19, cy: 13, x: .6 * x - .45 * near - 2.15 * hold - 1.2 * snap,
      y: .1 * turn + .45 * y - .47 * twist - .9 * snap + 1.85 * hold, turn: 15 * twist - 10 * snap + 4 * x,
      sx: 1 - .21 * near + .13 * twist + .26 * snap + .09 * hold });
  };
};

export const TextCursor: Drawing = root => {
  const stem = path(root, "");
  const arms = path(root, "");
  const feet = path(root, "");
  function serif(node: SVGPathElement, center: number, top: number, reach: number, depth: number) {
    const radius = Math.min(4, reach * .8);
    set(node, { d: `M${center - reach} ${top}H${center - radius}c${.5523 * radius} 0 ${radius} ${.4477 * depth} ${radius} ${depth}c0 ${-.5523 * depth} ${.4477 * radius} ${-depth} ${radius} ${-depth}H${center + reach}` });
  }
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const fling = (1 - hold) * (pulse(click, 0, .21, .48) + .34 * pulse(click, .47, .66, .93));
    const step = h * wave(t, 1.8);
    const sway = h * wave(t, 1.8, .18);
    const top = 12 + 2.16 * x + 1.35 * near + 2.8 * step + sway - 1.4 * hold;
    const base = 12 - .5 * x + 3.4 * h * wave(t, 1.8, -.08);
    const height = 10 - 1.15 * near - 3.2 * hold + .5 * sway + 1.5 * fling;
    const mid = 12 + .56 * y + .46 * step;
    const reach = 5 + .95 * near - 3 * hold + 2.6 * fling;
    serif(arms, top, mid - height, Math.min(10.05 - Math.abs(12 - top) - 1.2 * fling, reach + 2 * h * wave(t, .9, -.2) - y), 4 - hold);
    serif(feet, base, mid + height, Math.min(10.1 - Math.abs(12 - base) - 1.18 * fling, reach + 2.4 * h * wave(t, .9, -.35) + y), 4 - hold);
    pose(feet, { sy: -1, sx: 1, cy: mid + height });
    set(stem, { d: `M${top} ${mid - height + 4 - hold}L${base} ${mid + height - 4 + hold}` });
  };
};

export const TextInitial: Drawing = root => {
  const letter = path(root, "");
  const lines = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const leap = (1 - hold) * (pulse(click, 0, .2, .45) + .35 * pulse(click, .45, .63, .91));
    const scatter = (1 - hold) * pulse(click, .04, .31, .64);
    const grow = h * wave(t, 1.8) + .85 * leap;
    const weight = h * wave(t, 1.8, -.16) - leap;
    const spread = 4 + .85 * near + .38 * x + .97 * grow - .25 * hold - .45 * leap;
    const apex = 4 - .5 * near + .4 * y - .85 * grow + .55 * leap + 2.15 * hold;
    const foot = 12 + 1.65 * near + .7 * y + 1.9 * grow - 2.7 * leap - .65 * hold;
    const bar = foot - 2 - .95 * near - .6 * grow + 1.1 * hold;
    const half = spread * (bar - apex) / (foot - apex);
    const center = 7 + 1.04 * near + .32 * x + .45 * leap;
    set(letter, { d: `M${center - spread} ${foot}L${center - .447} ${apex + .276}a.5.5 0 0 1 .894 0L${center + spread} ${foot}M${center - half} ${bar}h${2 * half}` });
    const retreat = 1.15 * near + .7 * x + 1.65 * h * wave(t, 1.8, -.07) + 2 * scatter - 2.65 * hold;
    const second = Math.max(center + spread + 3.2, 15 + retreat + .45 * weight);
    const shuffle = 1.15 * h * wave(t, .9, -.05);
    set(lines, { d: `M${15 + retreat} ${5 + y - scatter + shuffle}H21M${second} ${12 + y + scatter - shuffle}H21M3 19q6 ${3.7 * weight + 1.15 * near} 18 0` });
  };
};

export const TextQuote: Drawing = root => {
  const rail = path(root, "");
  const lines = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const spring = (1 - hold) * (pulse(click, 0, .18, .46) + .32 * pulse(click, .46, .65, .96));
    const shake = (1 - hold) * pulse(click, .05, .34, .9) * wave(click, .36);
    const sweep = h * wave(t, 1.85) + hold;
    const lean = h * wave(t, 1.85, -.19) + .6 * shake;
    const start = 3 + 1.6 * near + .75 * x + 1.85 * sweep;
    const top = 12 - 3 * near + .65 * y - .8 * lean - .8 * spring;
    const end = 19 + near + y + 1.1 * lean;
    set(rail, { d: `M${start + .9 * lean} ${top}L${start - .9 * lean} ${end}` });
    const reply = .92 * h * wave(t, .925, .16);
    const first = 8 + near + x + 2.3 * h * wave(t, 1.85, -.05) + 4 * hold - 2.2 * spring;
    const last = 8 + near + x + 2.6 * h * wave(t, 1.85, -.11) + 3 * hold - 1.6 * spring;
    set(lines, { d: `M${3 + .65 * x + .55 * spring} ${5 - .55 * near + .45 * y}l${14 + near + 2 * lean} ${1.6 * lean + .55 * y + spring}M${Math.max(first, start + 3.55 + .6 * lean)} ${12 + reply}L21 ${12 + .52 * reply}M${Math.max(last, start + 3.45 - .9 * lean)} ${19 - reply}L21 ${19 - .52 * reply}` });
  };
};

export const TimerOff: Drawing = root => {
  const crown = path(root, "M10 2h4");
  const lower = path(root, "M4.6 11a8 8 0 0 0 1.7 8.7 8 8 0 0 0 8.7 1.7");
  const upper = path(root, "M7.4 7.4a8 8 0 0 1 10.3 1 8 8 0 0 1 .9 10.2");
  const slash = path(root, "m2 2 20 20");
  const hand = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const flop = (1 - hold) * (pulse(click, 0, .25, .54) - .48 * pulse(click, .54, .71, .98));
    const swing = h * wave(t, 1.6);
    const drift = h * wave(t, .8, -.115) + .65 * flop;
    // Stretch across the cut, leaving both ends threaded on the slash.
    const split = .018 * near + .035 * drift - .1 * hold - .085 * flop;
    const slide = .78 * near + .3 * x + .28 * y - .4 * swing + .3 * flop;
    pose(slash, { sx: 1 - .04 * near - .03 * hold - .06 * Math.abs(flop) });
    set(upper, { transform: `matrix(${1 + split} ${-split} ${-split} ${1 + split} ${slide} ${slide})` });
    pose(lower, { x: -.65 * drift + .38 * x + .42 * hold, y: -.42 * near + .35 * y - .85 * flop - .32 * hold, turn: -6.4 * swing + 3.2 * y, cy: 14, sx: 1 - .065 * near - .08 * hold });
    pose(crown, { x: x - 2 * swing + drift, y: .56 * near + .18 * y + .32 * hold + 1.2 * flop,
      turn: 10 * x + 17 * h * wave(t, 1.6, -.1) - 16 * flop, cy: 2 });
    set(hand, { d: `M12 12v${-2 - 1.5 * near - .38 * drift + 1.15 * hold}` });
    pose(hand, { x: slide, y: slide, turn: 47 * near + 13 * x + 8 * y + 42 * swing + 49 * flop - 31 * hold });
  };
};

export const TimerReset: Drawing = root => {
  const crown = path(root, "M10 2h4");
  const needle = path(root, "M12 14v-4");
  const dial = part(root, "g");
  path(dial, "M4 13a8 8 0 0 1 8-7 8 8 0 1 1-5.3 14L4 17.6");
  path(dial, "M9 17H4v5");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const flick = (1 - hold) * (pulse(click, 0, .2, .47) - .42 * pulse(click, .47, .65, .94));
    const wind = h * wave(t, 1.7);
    const bob = h * wave(t, .85, -.12);
    const reset = (1 - hold) * pulse(click, 0, .24, .82);
    const move = .32 * near + .35 * y + .54 * bob - .03 * hold - .12 * flick;
    pose(dial, { cy: 14, turn: 9 * near - 5 * x + 14 * wind + 17 * flick - 16 * hold,
      sx: 1 - .09 * near - .12 * hold - .08 * flick, y: -move });
    const sweep = 61 * over * (1 - hold) * wave(t, 1.7, .33);
    pose(needle, { cy: 14, y: -move, sx: 1, sy: 1 - .25 * hold,
      turn: (56 * near + 24 * x + 13 * y + sweep) * (1 - reset) - 23 * flick + 22 * hold });
    pose(crown, { x: 1.2 * x - wind, y: .8 * near - .53 * bob + .99 * hold + .88 * flick - .15 * y,
      cy: 2, turn: 8 * x - 11 * wind + 9 * flick });
  };
};

// Keep the crest fixed while the two ends of a note curl inward.
function note(arc: SVGPathElement, crest: number, width: number, depth: number) {
  const ry = depth / (1 - Math.sqrt(.51));
  set(arc, { d: `M${12 - width} ${crest + depth}a${width / .7} ${ry} 0 0 1 ${2 * width} 0` });
}

export const WifiHigh: Drawing = root => {
  const dot = path(root, "M12 20h.01");
  const inner = path(root, "");
  const outer = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const pop = (1 - hold) * (pulse(click, 0, .18, .43) + .42 * pulse(click, .47, .67, .95));
    const ring = (1 - hold) * (pulse(click, .04, .29, .56) + .3 * pulse(click, .54, .73, .98));
    const hum = h * wave(t, 1.05, .12);
    const sing = h * wave(t, 1.05);
    const belt = h * wave(t, 1.05, -.1);
    const breath = h * wave(t, 2.1);
    const low = 15 - 1.85 * near - 1.84 * sing - 2 * pop + 2.5 * hold;
    const high = 10 - 3.1 * near - 2.25 * belt - 2.25 * ring + 4.25 * hold;
    note(inner, low, 3.5 + near + 1.18 * sing + pop - 1.6 * hold, 1.429 + .7 * near + .4 * sing);
    note(outer, high, 7 + 1.2 * near + 1.1 * belt + .25 * ring - 2.85 * hold, 2.859 + .8 * near + .6 * belt);
    pose(dot, { cy: 20, sx: 1 + .26 * near + .31 * hum + .22 * pop - .31 * hold,
      y: -.85 * hum - 1.9 * pop - .65 * near });
    pose(root, { cy: 10, turn: 10 * x + 5 * breath, x: .45 * x, y: .6 * y });
  };
};

export const WifiLow: Drawing = root => {
  const dot = path(root, "M12 20h.01");
  const arc = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const peep = (1 - hold) * (pulse(click, 0, .2, .47) + .34 * pulse(click, .51, .71, .96));
    const hop = (1 - hold) * pulse(click, .07, .33, .62);
    const lift = h * wave(t, .97);
    const nod = h * wave(t, .97, .14);
    const curl = h * wave(t, .97, -.16);
    const tilt = h * wave(t, 1.94);
    const crest = 15 - 1.65 * near - 1.65 * lift + .85 * hold - 3 * peep;
    note(arc, crest, 3.5 + .7 * near + curl + 1.45 * peep - 1.35 * hold, 1.429 + .72 * near - .8 * curl + .75 * peep);
    pose(arc, { cy: crest, x: 1.3 * x + .84 * tilt, y: .85 * y, turn: 13 * x + 12 * tilt - 10 * peep });
    pose(dot, { cy: 20, x: .65 * x + .65 * h * wave(t, 1.94, -.14), y: .6 * y - .98 * nod - 1.9 * hop - .48 * hold,
      sx: 1 + .23 * near + .23 * nod + .19 * hop - .16 * hold });
  };
};

export const WifiSync: Drawing = root => {
  const pair = part(root, "g");
  const upper = path(pair, "");
  const lower = path(pair, "");
  const wire = path(root, "M2 8.82a15 15 0 0 1 20 0");
  const echo = path(root, "M5 12.86a10 10 0 0 1 3-2.032");
  const dot = path(root, "M8.5 16.429h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    // A bounded exchange lets either messenger be caught mid-flight.
    const room = remainingTurn(hold);
    const pass = room * pulse(click, 0, .32, .86);
    const ping = (1 - hold) * (pulse(click, 0, .21, .49) + .42 * pulse(click, .5, .68, .93));
    const chase = h * wave(t, 1.95);
    const ripple = h * wave(t, .975, -.13);
    const tick = h * wave(t, .975, .07);
    const draw = near + .4 * h + (.5 + .86 * (1 - near)) * pass;
    const arm = 4 - .8 * near - .35 * ping;
    set(upper, { d: `M11.965 ${14.105 - arm}v${arm}L13.5 12.5a5 5 0 0 1 8 1.5M11.965 14.105h${arm}` });
    set(lower, { d: `M${21.965 - arm} 18.105h${arm}L20.43 19.71a5 5 0 0 1-8-1.5M21.965 ${18.105 + arm}v${-arm}` });
    pose(pair, { cx: 16.965, cy: 16.105, x: -draw + .2 * x, y: -.32 * draw + .3 * y - (1 - near) * ping + .34 * hold,
      turn: 21 * near + 12 * x + 83 * over * wave(t, 1.95) - 48 * (1 - room) + 144 * pass - 14 * ping,
      sx: 1 - .145 * draw - .07 * hold });
    pose(upper, { y: -.4 * tick - .22 * ping });
    pose(lower, { y: .4 * tick + .22 * ping });
    pose(wire, { x: .55 * x, y: -1.3 * near + .48 * y - 1.12 * ripple + 1.25 * hold - .45 * ping,
      cy: 6, turn: 4 * x + 3 * chase, sx: 1 - .085 * near + .035 * ripple - .1 * hold - .095 * ping, sy: 1 + .16 * ripple });
    pose(echo, { x: -1.15 * near + .4 * x - .65 * tick - .55 * ping, y: .6 * y - .46 * near - .72 * tick + hold - .65 * ping });
    pose(dot, { cx: 8.5, cy: 16.429, x: -2.15 * near + .35 * x - .6 * tick - ping, y: y + 1.1 * tick + hold - ping, sx: 1 + .28 * tick + .25 * ping });
  };
};
