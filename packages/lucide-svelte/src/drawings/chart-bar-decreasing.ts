import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function looping(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function axes(root: SVGGElement) {
  const frame = path(root, "");
  return (lean: number, tilt: number) => {
    set(frame, { d: `M${3 + lean} 3L3 19a2 2 0 0 0 2 2L21 ${21 + tilt}` });
  };
}

export const ChartBarDecreasing: Drawing = root => {
  const frame = axes(root);
  const first = path(root, ""), second = path(root, ""), last = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const pop = (1 - hold) * pulse(click, 0, .15, .46);
    const clap = (1 - hold) * pulse(click, .36, .55, .87);
    const lean = h * wave(t, 1.95, -.35);
    const spark = h * wave(t, .975, -.1) + pop - .38 * clap;
    const short = 10 + 1.6 * near + .5 * x - (1.45 + 1.25 * near) * hold + 1.75 * h * wave(t, 1.95, -.44) + 2 * pop;
    const middle = Math.max(short + 2.3, 15 - 4 * hold + 2 * h * wave(t, 1.95, -.21)
      + 2.7 * (1 - hold) * pulse(click, .06, .24, .62));
    const long = Math.max(middle + 2.3, 19 + .6 * x - 5.2 * hold + 2.4 * h * wave(t, 1.95)
      + 2.5 * (1 - hold) * pulse(click, .13, .33, .75));
    const breath = h * wave(t, .975, .16);
    frame(-near + .35 * x + 1.2 * lean, .6 * y + .7 * clap + .9 * breath);
    set(first, { d: `M7 ${6 + .85 * breath}L${long} ${6 - near + .5 * y - lean + .65 * breath}` });
    set(second, { d: `M7 ${11 - .9 * spark}L${middle} ${11 + .5 * y - .85 * spark + .55 * lean}` });
    set(last, { d: `M7 16Q${(short + 7) / 2} ${16 + .8 * spark} ${short} ${16 - .7 * near + .5 * y - 1.42 * spark + 1.4 * hold}` });
  };
};

export const ChartBarIncreasing: Drawing = root => {
  const frame = axes(root);
  const fry = path(root, ""), trout = path(root, ""), whopper = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const cast = (1 - hold) * pulse(click, 0, .18, .5);
    const tug = (1 - hold) * pulse(click, .12, .31, .65);
    const wag = h * wave(t, 1.1, -.32) + cast - .8 * tug + .5 * (1 - hold) * pulse(click, .46, .61, .94);
    const small = 10 + 2.65 * near + .55 * x + 2.05 * h * wave(t, 2.2, .07) - (1.2 + 2.55 * near) * hold;
    const medium = Math.max(small + 2.3, 15 + near + 2.45 * h * wave(t, 2.2, -.14) - 4.8 * hold + 1.6 * tug);
    const big = Math.max(medium + 2.4, 19 + .6 * x + 3 * h * wave(t, 2.2, -.32) - 4.9 * hold + 3.15 * cast);
    frame(.7 * x - 1.25 * tug, near + .45 * y + .75 * wag - 1.7 * tug);
    set(fry, { d: `M7 6L${small} ${6 - 1.45 * near + .7 * y + h * wave(t, 2.2, -.06)}` });
    set(trout, { d: `M7 11L${medium} ${11 + .6 * y - .8 * h * wave(t, 2.2, -.26)}` });
    set(whopper, { d: `M7 16Q${(7 + big) / 2} ${16 - 1.25 * wag} ${big} ${16 + .45 * y + 2.25 * wag}` });
  };
};

export const ChartBarStacked: Drawing = root => {
  const frame = axes(root);
  const sandwich = () => {
    const bread = part(root, "rect", { x: 7, rx: 1 });
    const filling = path(root, "");
    return (cy: number, width: number, height: number, seam: number, skew: number) => {
      const top = cy - height / 2;
      // Reserve a visible slice at each end, even when the bread contracts.
      const divider = Math.max(10.6, Math.min(7 + width - 3.6, seam));
      set(bread, { y: top, width, height });
      set(filling, { d: `M${divider - skew} ${top}l${2 * skew} ${height}` });
    };
  };
  const upper = sandwich(), lower = sandwich();
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const puff = (1 - hold) * pulse(click, 0, .18, .49);
    const drip = (1 - hold) * pulse(click, .26, .46, .86);
    const squeeze = h * wave(t, 1.8);
    const slide = h * wave(t, 1.8, -.25);
    const plump = h * wave(t, .9);
    const wide = 12 + .85 * near + .5 * x + 1.5 * squeeze + 1.85 * hold;
    const narrow = Math.min(wide - 2.5, 9 + 1.1 * near + .5 * x - 1.2 * squeeze + 2.1 * hold + drip);
    frame(-.65 * near + .4 * x, .65 * y + .5 * squeeze + .55 * plump);
    upper(7 - .85 * near + .35 * y + .6 * squeeze + .85 * plump + 1.35 * hold, wide,
      4 + .5 * near - 1.05 * hold - .95 * squeeze + 1.4 * puff,
      15 - 2.35 * slide - 2.5 * hold + 1.25 * puff, .55 * squeeze);
    lower(15 + .32 * y - .45 * h + .9 * plump - .8 * hold, narrow,
      4 + .4 * near - hold + .95 * squeeze + 1.35 * puff,
      11 + 1.45 * near + .5 * x + 1.95 * slide + 2.7 * hold - 2.3 * puff + drip, .5 * near - .4 * slide);
  };
};

export const ChartBellCurve: Drawing = root => {
  const frame = axes(root);
  const dune = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const spring = (1 - hold) * pulse(click, 0, .17, .49);
    const bow = (1 - hold) * pulse(click, .18, .39, .83);
    const stride = h * wave(t, 2.4);
    const lift = h * wave(t, 1.2);
    const step = h * wave(t, .8, -.22);
    const peak = 13 + 1.7 * x + 2.7 * stride - 1.25 * bow;
    const high = 6 - 2.25 * near + .65 * y + 1.8 * lift + 8.6 * hold - 1.75 * spring + 1.35 * bow;
    const left = 16 + .65 * y - 1.75 * h - 2 * stride + 1.45 * step - 2.3 * bow;
    const right = 16 + .65 * y - 1.75 * h + 2 * stride - 1.45 * step - 2.4 * spring;
    const end = 19 + near + .8 * x + 1.45 * hold + 1.2 * lift;
    frame(-.85 * near + .6 * x - 1.15 * lift, .75 * y - .75 * stride - .95 * step);
    // Preserve the resting 3.5-to-6 handle ratio on each side of the summit.
    const up = (peak - 7) * 3.5 / 6;
    const down = (end - peak) * 3.5 / 6;
    set(dune, { d: `M7 ${left}C${7 + up} ${left} ${peak - up} ${high} ${peak} ${high}`
      + `C${peak + down} ${high} ${end - down} ${right} ${end} ${right}` });
  };
};

export const ChartColumnBig: Drawing = root => {
  const frame = axes(root);
  const boy = part(root, "rect", { rx: 1 }), father = part(root, "rect", { rx: 1 });
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const toes = h * wave(t, 1.92, .05);
    const stoop = h * wave(t, 1.92, -.19);
    const jump = (1 - hold) * pulse(click, 0, .18, .48);
    const nod = (1 - hold) * pulse(click, .2, .39, .7);
    const bounce = (1 - hold) * pulse(click, .42, .58, .92);
    const balance = h * wave(t, .96, -.13);
    const feet = 17 - 1.15 * near - .9 * toes - .5 * balance - 3.4 * jump + nod - bounce + hold;
    const top = 5 - .95 * near + .48 * y + 1.85 * stoop + 6 * hold - 1.95 * jump + 2.1 * nod - .85 * bounce;
    // Leave room for the father's tilted crown even with both heels off the floor.
    const height = Math.min(9 + .75 * near + 1.65 * toes - 4.6 * hold - .9 * nod,
      Math.min(feet, 17) - top - 2.2);
    const waist = .55 * hold - .28 * toes + .25 * nod;
    frame(-.7 * near + .48 * x + 1.1 * balance, .5 * y + 1.15 * stoop - jump + .85 * nod);
    set(boy, { x: 7 + .52 * x - waist / 2 - .62 * stoop, width: 4 + waist, y: feet - height, height });
    set(father, { x: 15 + .75 * near + .62 * x - .6 * stoop + .85 * balance, width: 4 + .6 * hold, y: top, height: 17 - top });
    pose(father, { turn: -3.5 * near - 3 * stoop - 5 * nod, cx: 17, cy: 17 });
  };
};

export const ChartColumnDecreasing: Drawing = root => {
  const frame = axes(root);
  const tall = path(root, ""), middle = path(root, ""), stub = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const flare = (1 - hold) * pulse(click, 0, .16, .44);
    const gust = (1 - hold) * pulse(click, .1, .29, .58);
    const draft = (1 - hold) * pulse(click, .3, .49, .86);
    const flicker = h * wave(t, .72, -.12);
    const tip = 14 - 1.75 * near + .5 * y + (1.15 + 1.65 * near) * hold + 1.5 * h * wave(t, 2.16, -.44)
      + .65 * flicker - 2.95 * flare - .95 * draft;
    const wick = Math.min(tip - 2.35, 9 + .6 * y + 3.95 * hold + 2.2 * h * wave(t, 2.16, -.21) - 2.1 * gust);
    const flame = Math.min(wick - 2.45, 5 + .5 * y + 5 * hold + 2.6 * h * wave(t, 2.16) - 1.85 * draft);
    frame(-.85 * near + .45 * x, near + .5 * y + .7 * flicker);
    set(tall, { d: `M8 17Q8 10 ${8 + .75 * x + 1.36 * h * wave(t, 1.08) - 1.8 * draft} ${flame}` });
    set(middle, { d: `M13 17Q13 13 ${13 + .6 * x + 1.2 * h * wave(t, 1.08, -.27) - 1.65 * gust} ${wick}` });
    set(stub, { d: `M18 17Q18 15 ${18 + 1.32 * near + .77 * x + 1.6 * flicker - 1.9 * flare + gust} ${tip}` });
  };
};

export const ChartColumnIncreasing: Drawing = root => {
  const frame = axes(root);
  const tiny = path(root, ""), young = path(root, ""), giant = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const leap = (1 - hold) * pulse(click, 0, .16, .47);
    const hop = (1 - hold) * pulse(click, .09, .28, .53);
    const tally = (1 - hold) * pulse(click, .41, .6, .9);
    const pull = h * wave(t, 1.84);
    const sway = h * wave(t, 1.84, -.43);
    const strain = h * wave(t, .92, -.1);
    const low = 14 - 2.25 * near + .6 * y - 1.95 * pull - .55 * strain + (1.15 + 2.45 * near) * hold - 2.6 * hop - tally;
    const mid = Math.min(low - 2.3, 9 - near + .4 * y - 2.2 * h * wave(t, 1.84, -.17) + 4.4 * hold - 2 * hop);
    const high = Math.min(mid - 2.4, 5 + .55 * y - 2.6 * h * wave(t, 1.84, -.32) + 4.8 * hold - 3 * leap - tally);
    frame(-near + .45 * x - .65 * strain, .72 * y + .78 * sway);
    set(tiny, { d: `M8 ${17 - 1.8 * hop - .7 * tally}L${8 + near + .55 * x - .9 * strain} ${low}` });
    set(young, { d: `M13 17L${13 + .7 * x + .65 * pull} ${mid}` });
    set(giant, { d: `M18 17Q18 10 ${18 + .95 * near + 1.05 * x + 2.45 * sway + 2 * leap - 1.6 * hop} ${high}` });
  };
};

export const ChartColumnStacked: Drawing = root => {
  const frame = axes(root);
  const flask = (left: number, top: number) => {
    const bottle = part(root, "g");
    part(bottle, "rect", { x: left, y: top, width: 4, height: 17 - top, rx: 1 });
    const tea = path(bottle, "");
    return (turn: number, level: number, slant: number, lift: number) => {
      pose(bottle, { turn, cx: left + 2, cy: 17, y: -lift });
      set(tea, { d: `M${left} ${level - slant}l4 ${2 * slant}` });
    };
  };
  const short = flask(7, 8), tall = flask(15, 5);
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const rock = h * wave(t, 2.06);
    const shake = h * wave(t, 1.03);
    const slosh = h * wave(t, 1.03, -.2);
    const splash = (1 - hold) * pulse(click, 0, .16, .44);
    const spill = (1 - hold) * pulse(click, .07, .26, .58);
    const settle = (1 - hold) * pulse(click, .33, .52, .91);
    frame(-near + .5 * x - .55 * rock, .5 * y - .7 * shake);
    short(-5 * near + 3 * x - 5.5 * rock + 6 * hold - 5 * splash,
      13 - .6 * near + .24 * y + 1.18 * shake + (.65 + .45 * near) * hold - .63 * splash + .9 * settle,
      .5 * near + .42 * rock + .72 * slosh - .8 * hold - 1.2 * splash, .72 * near + .72 * rock + .55 * h + .75 * shake + splash);
    tall(5 * near + 3.5 * x + 7 * rock - 6 * hold + 6 * spill,
      9 + 1.25 * near + .3 * y - 1.8 * shake + 2.85 * hold - 1.45 * spill + 1.45 * settle,
      -.4 * near - .58 * rock - .95 * slosh + 1.1 * spill, -.22 * rock + 1.2 * h + 1.1 * shake + 1.15 * spill);
  };
};

export const CircleLetterB: Drawing = root => {
  const ring = part(root, "ellipse", { cx: 12, cy: 12 });
  const loaves = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const rise = h * wave(t, 1.76);
    const follow = h * wave(t, 1.76, -.32);
    const breathe = h * wave(t, .88, -.08);
    const puff = (1 - hold) * pulse(click, 0, .16, .45);
    const crown = (1 - hold) * pulse(click, .1, .29, .6);
    const sigh = (1 - hold) * pulse(click, .37, .58, .92);
    const lower = 1.18 * near + 1.35 * rise - (1.25 + near) * hold + puff - .7 * sigh;
    const upper = .66 * near + 1.2 * follow - (1.1 + .58 * near) * hold + 1.4 * crown;
    const waist = 12 - .16 * lower + .14 * upper;
    const bottom = 16 + .45 * lower;
    const top = 8 - .5 * upper;
    const end = 13.846 + lower;
    const cap = 13 + upper;
    // Stretch the three arcs of the lower loaf together as the waist moves.
    const stretch = (bottom - waist) / 4;
    const shoulder = 2.24 * stretch;
    set(loaves, { d: `M9 ${waist}H${end}a2.24 ${shoulder} 0 0 1 1.523 ${.586 * stretch}`
      + `a2 ${2 * stretch} 0 0 1 .001 ${2.828 * stretch}a2.24 ${shoulder} 0 0 1-1.524 ${.586 * stretch}`
      + `H9.5a.5 .5 0 0 1-.5-.5V${top + .5}a.5 .5 0 0 1 .5-.5H${cap}a2 ${(waist - top) / 2} 0 0 1 0 ${waist - top}` });
    pose(loaves, { turn: 9 * near + 4 * x - 10 * h + 9 * follow - 9 * hold - 12 * puff,
      x: -.72 * near + .5 * x - .7 * rise, y: .46 * y - .55 * crown - .85 * h * wave(t, 1.76, .14) });
    const belt = 1.15 * breathe + .28 * follow;
    set(ring, { rx: 10 - .24 * near + belt + .65 * hold + .55 * puff,
      ry: 10 + .4 * near - belt - 1.25 * hold + .65 * crown });
  };
};

export const CircleLetterC: Drawing = root => {
  const ring = part(root, "circle", { r: 10 });
  const moon = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const search = h * wave(t, 2.1);
    const bite = h * wave(t, 1.05, -.12);
    const snap = (1 - hold) * pulse(click, 0, .17, .47);
    const turn = (1 - hold) * pulse(click, .09, .31, .67);
    const lick = (1 - hold) * pulse(click, .36, .56, .91);
    // Leave daylight between the tips even at the end of a bite.
    const angle = Math.acos(.75) + .36 * near + .34 * bite - (.15 + .4 * near) * hold + .32 * snap - .21 * lick;
    const radius = 4 + 1.3 * near + .5 * bite - (.4 + .7 * near) * hold + .65 * snap;
    const tip = 12 + radius * Math.cos(angle);
    const gap = radius * Math.sin(angle);
    set(moon, { d: `M${tip} ${12 - gap}A${radius} ${radius} 0 1 0 ${tip} ${12 + gap}` });
    pose(moon, { turn: 35 * Math.tanh((22 * y + 39 * search - 28 * turn + 16 * lick) / 35),
      x: .85 * near + x + .45 * bite, y: .9 * y + .86 * search });
    set(ring, { cx: 12 + .6 * x + .45 * near - .48 * turn + .85 * h * wave(t, 1.05, -.26),
      cy: 12 + .6 * y + .86 * h * wave(t, 2.1, -.12) - .65 * lick });
  };
};
