import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function playing(hold: number, click: number) {
  return carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
}

export const LineSquiggle: Drawing = root => {
  const ink = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const dance = over * playing(hold, click);
    const whip = free * (pulse(click, 0, .16, .43) - .46 * pulse(click, .36, .53, .8));
    const flick = free * (pulse(click, .08, .27, .55) + .45 * pulse(click, .56, .72, 1));
    const head = 1.85 * dance * wave(t, 1.56);
    const belly = 1.5 * dance * wave(t, 1.56, -.23);
    const hip = 1.48 * dance * wave(t, 1.56, -.47);
    const curl = free * (near - .32 * x) + dance * wave(t, 1.56, -.72) - 1.32 * flick;
    const tuck = 1.86 * hold - 1.58 * whip;
    const left = tuck + belly;
    const right = hip - tuck;
    // Pass the bend along the joins, keeping the top hook clear of the long diagonal.
    set(ink, { d: `M${7 + head + tuck} ${3.5 + tuck - .8 * whip}
      C${12 + head} ${1.5 + tuck} ${14 + head} ${6 + .65 * tuck} ${10 + .6 * head} ${7.5 + .45 * tuck}
      C${1.5 + left} ${10 + head} ${2 + left} ${15 - belly} ${5 + left} ${16 - belly - .36 * tuck}
      C${10 + left} ${18 - belly} ${14 + right} ${6 + hip} ${19 + right} ${9 + hip}
      C${24 + right} ${12 + hip} ${19.5 + right} ${22.5 - tuck} ${15 + right} ${21 - tuck}
      C${10 + right} ${18.5 - tuck} ${15.5 + right} ${10 - 1.53 * curl} ${21 + right + .72 * curl} ${19 - 1.5 * curl + .64 * y * free}` });
    pose(ink, { x: .95 * x * free, y: .86 * y * free, turn: free * (5 * x - 5 * near) + 5 * belly + 6 * whip });
  };
};

export const LineStyle: Drawing = root => {
  const dots = [0, 1, 2].map(() => path(root, "M-1 0h2"));
  const strides = [0, 1].map(() => path(root, "M-3 0h6"));
  const sleeper = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const dance = over * playing(hold, click);
    const step = dance * wave(t, 1.92);
    const free = 1 - hold;
    const stretch = free * pulse(click, 0, .17, .43);
    for (const [i, dot] of dots.entries()) {
      const foot = dance * wave(t, .64, -.32 * i);
      const leap = free * (pulse(click, .04 * i, .16 + .055 * i, .47 + .04 * i) + .38 * pulse(click, .47, .64 + .035 * i, .94));
      const side = i - 1;
      pose(dot, { cx: 0, cy: 0, x: 12 + side * (8 + 1.45 * leap + .6 * hold) + 1.17 * x * free + 1.7 * step,
        y: 5 + free * (1.02 * y + (i === 1 ? .12 : -1.15) * near) + 1.19 * foot + 2.45 * hold + (i === 1 ? 1.68 : -2.1) * leap,
        turn: 21 * foot + 32 * side * leap + free * 15 * x, sx: 1 + .55 * hold });
    }
    for (const [i, dash] of strides.entries()) {
      const pace = dance * wave(t, .96, .5 * i - .08);
      pose(dash, { cx: 0, cy: 0, x: 6 + 12 * i - 1.92 * step - free * x,
        y: 12 + 1.17 * pace + free * .34 * y + (i ? 1.46 : -.89) * stretch,
        turn: -16 * pace + 16 * stretch, sx: 1 + .31 * hold + .13 * pace });
    }
    const bottom = 19 - 2.45 * hold;
    set(sleeper, { d: `M${3 - hold} ${bottom}Q12 ${bottom + free * (2.85 * near + y) + 1.9 * dance * wave(t, 1.92, -.23) - 5 * stretch} ${21 + hold} ${bottom}` });
  };
};

export const MarsStroke: Drawing = root => {
  const ring = part(root, "circle", { cx: 9, cy: 15 });
  const shaft = path(root, "");
  const tally = path(root, "");
  const point = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const drill = over * playing(hold, click);
    const thrust = drill * (1.37 * wave(t, .89) + .44 * wave(t, 1.78, -.14));
    const strike = free * (pulse(click, 0, .16, .39) - .42 * pulse(click, .33, .5, .73));
    const snap = free * (pulse(click, .04, .22, .4) - .6 * pulse(click, .35, .5, .71) + .24 * pulse(click, .67, .8, 1));
    const ready = free * (near + .25 * (x - y));
    const radius = 6 - .59 * near * free - 1.25 * hold - .28 * thrust + .46 * strike;
    const tip = 21 + 1.33 * ready + thrust - 1.48 * hold + 2.27 * strike;
    const wing = 4 + .22 * ready + .24 * thrust - .65 * hold + .25 * strike;
    // Keep the tally between the ring and both wings even at the shortest draw.
    const center = 16 + .78 * ready + .56 * thrust + .38 * drill * wave(t, .89, -.19) - 1.05 * hold + 1.16 * strike;
    const span = 2 + .48 * ready + .51 * drill * wave(t, 1.78) + 1.05 * snap;
    set(ring, { r: radius });
    set(shaft, { d: `M${tip} ${24 - tip}L${9 + radius * Math.SQRT1_2} ${15 - radius * Math.SQRT1_2}` });
    set(point, { d: `M${tip - wing} ${24 - tip}h${wing}v${wing}` });
    set(tally, { d: `M${center - span} ${24 - center - span}l${2 * span} ${2 * span}` });
    pose(tally, { cx: center, cy: 24 - center, turn: 10 * snap });
    pose(root, { x: free * .84 * x - .66 * thrust - 1.15 * strike - .47 * ready, y: free * .84 * y + .66 * thrust + 1.15 * strike + .47 * ready,
      turn: free * 5 * (x + y) + 7 * drill * wave(t, 1.78, -.07) - 6 * hold });
  };
};

export const MilkOff: Drawing = root => {
  const neck = part(root, "g");
  const cap = path(neck, "");
  const shoulder = path(neck, "");
  const bottle = path(root, "");
  const milk = path(root, "");
  path(root, "M2 2 22 22");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const sway = over * playing(hold, click);
    const rock = sway * wave(t, 1.84);
    const slosh = sway * wave(t, .92, -.12);
    const bob = free * (pulse(click, 0, .16, .37) - .57 * pulse(click, .31, .46, .62) + .39 * pulse(click, .58, .73, 1));
    const spill = free * (pulse(click, .09, .28, .54) - .43 * pulse(click, .49, .65, .94));
    const tilt = .51 * rock + .38 * x * free + .65 * hold - .65 * bob;
    const lid = 2 + 2.35 * hold - 1.62 * bob + .48 * y * free - 1.06 * sway * wave(t, .92, .06);
    set(cap, { d: `M8 ${lid - tilt}l8 ${2 * tilt}` });
    set(shoulder, { d: `M9 ${lid - .75 * tilt}v1.343M15 ${lid + .75 * tilt}V${4.789 + 1.2 * hold}Q15 ${6.005 + .62 * hold} 15.672 7.008l.656.984A4 4 0 0 1 17 10.212v1.131` });
    pose(neck, { cx: 16, cy: 10, x: .54 * sway, turn: 8.5 * rock + free * (4.5 * x + 10 * near) + 7 * bob + 6 * hold });
    const shift = 1.68 * sway * wave(t, 1.84, -.32) + free * (x - .97 * near) + 1.12 * spill;
    const base = 22 - .98 * hold + .58 * slosh;
    set(bottle, { d: `M7.8 7.8l-.128.192A4 4 0 0 0 7 10.212V13Q7 16 ${7 + shift} ${base - 2}a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2L17 17` });
    // The far end of the liquid always meets the off stroke at x = y.
    const level = 15 + free * (.85 * y + .68 * near) + 1.81 * slosh + 1.83 * hold - 1.83 * spill;
    const end = 15.435 - .75 * slosh + .56 * near + .92 * hold + .64 * spill;
    const crest = free * (.49 * near + .61 * x) + 1.86 * rock - 2.1 * spill;
    // Solve the left wall’s quadratic for the wave height.
    const u = Math.max(0, (level - 13) / (3 + Math.sqrt(9 + (base - 21) * (level - 13))));
    set(milk, { d: `M${7 + shift * u * u} ${level}Q9.5 ${level - 1.04 - crest} 12 ${(level + end - .435) / 2}Q13.6 ${end + .21 + .41 * crest} ${end} ${end}` });
  };
};

export const MopSparkles: Drawing = root => {
  const mop = part(root, "g");
  const yarn = part(mop, "g");
  path(yarn, "M10 22a3 3 0 0 1-3-3M10 22c2.761 0 5-1.79 5-4-4.42 0-4.08-5-8.5-5a4.501 4.501 0 0 0 0 9z");
  path(yarn, "m6.98 13.02 2.665-2.664a1.21 1.21 0 0 1 1.71 0l2.29 2.288a1.21 1.21 0 0 1 0 1.712l-2.088 2.087");
  const handle = path(mop, "");
  const west = path(root, "M4 5v4M6 7H2");
  const east = path(root, "M20 13v4M22 15h-4");
  const high = path(root, "M10 3H8M9 2v2");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const waltz = over * playing(hold, click);
    const sweep = waltz * wave(t, 2.1);
    const beat = waltz * wave(t, .7, -.11);
    const spring = free * (pulse(click, 0, .16, .41) - .38 * pulse(click, .33, .49, .74));
    const pop = free * (pulse(click, .04, .22, .46) + .51 * pulse(click, .47, .63, .93));
    const glint = waltz * wave(t, 1.05, -.17);
    const dx = free * (.85 * x + .42 * near) + 1.61 * sweep - .48 * spring;
    const dy = free * (.7 * y + .18 * near) + .87 * beat + 2.85 * hold - .78 * spring;
    pose(mop, { x: dx, y: dy });
    pose(yarn, { cx: 12.5, cy: 11.5, turn: free * (6 * near + 5 * x) + 15 * waltz * wave(t, 2.1, -.14) - 12 * spring,
      sx: 1 + .08 * hold, sy: 1 - .29 * hold + .08 * beat + .09 * spring });
    const angle = Math.PI / 4 + .24 * sweep - .1 * beat - .1 * x * free + .25 * hold - .19 * spring;
    const length = Math.SQRT2 * (9.5 - .9 * waltz - .62 * near + .92 * hold);
    set(handle, { d: `M12.5 11.5l${length * Math.cos(angle)} ${-length * Math.sin(angle)}` });
    pose(west, { cx: 4, cy: 7, x: .3 * dx - .92 * near - .88 * pop, y: .62 * beat - 1.05 * near - .95 * pop - 1.42 * Math.max(0, sweep), sx: 1 + .26 * glint - .32 * hold + .26 * pop, turn: 23 * glint + 46 * pop });
    pose(east, { cx: 20, cy: 15, x: 1.15 * sweep + .98 * near + .96 * spring - 1.24 * glint, y: -.94 * glint - .48 * near + 1.89 * Math.max(0, -sweep), sx: 1 - .3 * glint - .42 * hold + .32 * spring, turn: -30 * glint - 54 * spring });
    pose(high, { cx: 9, cy: 3, x: .84 * beat + .87 * near + .88 * pop, y: -.72 * pop, sx: 1 + .44 * beat + .65 * pop - .22 * hold, turn: 36 * beat });
  };
};

export const MoundShovel: Drawing = root => {
  const tool = part(root, "g");
  path(tool, "m16 16 1.553-3.106a1 1 0 0 0-.447-1.341l-2.212-1.106a1 1 0 0 0-1.341.447l-1.193 2.387M20 3l-4 8M22 4l-4-2");
  const soil = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const work = over * playing(hold, click);
    const lift = work * wave(t, 2.16, -.22);
    const scoop = work * wave(t, 2.16);
    const toss = free * (pulse(click, 0, .18, .47) - .36 * pulse(click, .42, .58, .84));
    const jiggle = free * (pulse(click, .07, .26, .42) - .66 * pulse(click, .39, .52, .67) + .36 * pulse(click, .64, .76, .98));
    const angle = free * (8 * x - 9 * near) - 22 * scoop - 19 * hold - 26 * toss;
    const dx = free * (.95 * x - near) - .94 * scoop - 2.22 * hold - 1.36 * toss;
    const dy = free * (1.43 * near + .82 * y) - 1.6 * lift + 3 * hold - 1.72 * toss;
    pose(tool, { cx: 16, cy: 16, turn: angle, x: dx, y: dy });
    // Carry the soil up to both corners of the buried blade.
    const a = angle * Math.PI / 180;
    const seamX = 16 + dx - 3.64 * Math.cos(a) + 2.719 * Math.sin(a);
    const seamY = 16 + dy - 3.64 * Math.sin(a) - 2.719 * Math.cos(a);
    const crest = 12 - 2.3 * work * wave(t, 2.16, -.33) - 2.8 * jiggle + hold - .7 * near;
    const peak = 9.5 + .82 * x * free - 1.63 * work - 2.4 * hold - 2.35 * toss;
    const clod = 15 + 1.3 * lift + 1.84 * jiggle - .67 * hold;
    set(soil, { d: `M21 21a1 1 0 0 0 .599-1.801C20.266 18.201 20.607 ${clod} 18 ${clod}
      C16.729 ${clod} ${16.5 + dx} ${16 + dy} ${16 + dx} ${16 + dy}
      C${14.445 + dx} ${16 + dy} ${seamX + 1.22} ${seamY + 1.17} ${seamX} ${seamY}
      C${seamX - .74} ${seamY - .71} ${peak + 1.24} ${crest} ${peak} ${crest}
      C${peak - 5.106} ${crest} 5.5 17.107 2.441 19.17A1 1 0 0 0 3 21z` });
  };
};

export const MountainSnow: Drawing = root => {
  const rock = path(root, "");
  const snow = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const shrug = over * playing(hold, click);
    const rise = shrug * wave(t, 2.28);
    const puff = free * (pulse(click, 0, .17, .44) - .37 * pulse(click, .41, .58, .9));
    const drift = free * (pulse(click, .04, .25, .51) - .5 * pulse(click, .45, .66, .95));
    const tip = 1.52 * x * free + 1.63 * rise - .93 * hold;
    const top = free * (.86 * y - .65 * near) + 1.61 * shrug * wave(t, 1.14, -.09) + 3.74 * hold - 1.66 * puff;
    const ridge = free * (.92 * y + .48 * near) - 1.58 * rise + 2.1 * hold - 1.33 * puff;
    const valley = .41 * top + .49 * ridge;
    set(rock, { d: `M${9.895 + tip} ${2.553 + top}a1 1 0 0 0-1.777-.021l-.06.135L2.058 19.667A1 1 0 0 0 3.001 21h18a1 1 0 0 0 .941-1.336
      L${16.942 + .53 * tip} ${5.664 + ridge}a1 1 0 0 0-1.717-.296L${14.017 + .62 * tip} ${7.361 + valley}a1 1 0 0 1-1.752-.067z` });
    // Intersect each snow bank with its own slope as the peaks shrug.
    const slide = free * (1.52 * near + .7 * y) + 1.93 * shrug * wave(t, 2.28, -.17) + 1.98 * hold - 2.9 * drift;
    const shiver = .81 * x * free + .95 * shrug * wave(t, .57, .06) + .61 * puff;
    const left = 2.058 + (7.082 - slide - shiver) * (6 + tip) / (17 - top);
    const right = 21.942 - (7.977 - slide + shiver) * (5 - .53 * tip) / (14 - ridge);
    const width = (right - left) / 14.536;
    const height = 1 - .14 * hold - .07 * slide + .16 * drift;
    const shear = (-2 * shiver + .898 * (height - 1)) / 14.536;
    const bank = (u: number, v: number) => `${left + u * width} ${12.585 + slide + shiver + v * height + shear * u}`;
    set(snow, { d: `M${bank(0, 0)}L${bank(3.161, 3.1)}A1 1 0 0 0 ${bank(4.636, 3.018)}
      L${bank(6.471, .77)}A1 1 0 0 1 ${bank(7.961, .702)}
      L${bank(9.368, 2.14)}A1 1 0 0 0 ${bank(10.715, 2.216)}L${bank(14.536, -.898)}` });
  };
};

export const MousePointer: Drawing = root => {
  path(root, "M12.79 14.52a3 3 0 0 1 1.73-1.73l4.98-1.92a1 1 0 0 0-.13-1.8l-15-6a1 1 0 0 0-1.3 1.3l6 15a1 1 0 0 0 1.86-.01z");
  const cane = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const prowl = over * playing(hold, click);
    const walk = prowl * wave(t, 1.73);
    const tap = prowl * (pulse(t % 1.73, .04, .21, .45) + .88 * pulse(t % 1.73, .46, .6, .91));
    const spring = free * (pulse(click, 0, .14, .36) + .47 * pulse(click, .35, .5, .8));
    const wag = free * (pulse(click, 0, .16, .31) - .89 * pulse(click, .28, .43, .59) + .46 * pulse(click, .57, .71, .95));
    pose(root, { x: free * (1.47 * x - .61 * near) + 2 * walk - 1.55 * hold + 1.12 * spring,
      y: free * (1.35 * y - .66 * near) + 1.35 * tap - 1.24 * hold + 1.55 * spring,
      turn: free * (5 * (x - y) - 6 * near) + 8 * prowl * wave(t, 1.73, -.18) + 7 * hold - 5 * spring });
    const angle = Math.PI / 4 + free * (.33 * near + .13 * (y - x)) + .44 * prowl * wave(t, 1.73, -.33) - .34 * hold - .79 * wag;
    const length = Math.SQRT2 * 7.53 - 1.86 * near * free - 3.43 * hold + 1.45 * tap - 1.29 * spring;
    set(cane, { d: `M13.47 13.47l${length * Math.cos(angle)} ${length * Math.sin(angle)}` });
  };
};

export const MoveDiagonal: Drawing = root => {
  const low = path(root, "");
  const high = path(root, "");
  const rope = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const haul = over * playing(hold, click);
    const pull = haul * wave(t, 1.98);
    const lean = haul * wave(t, .99, -.16);
    const stretch = free * (pulse(click, 0, .16, .38) + .48 * pulse(click, .39, .53, .76));
    const twang = free * (pulse(click, 0, .14, .28) - .78 * pulse(click, .26, .41, .55) + .44 * pulse(click, .53, .66, .83) - .18 * pulse(click, .79, .89, 1));
    const reach = free * (1.58 * near + .43 * (x - y)) + .94 * lean + 1.67 * stretch - 2.2 * hold;
    const a = 5 - reach + 1.45 * pull;
    const b = 19 + reach + 1.45 * pull;
    const elbow = 6 + .94 * near * free - 1.7 * hold + .8 * stretch;
    const pump = 1.99 * haul * wave(t, 1.98, -.13);
    set(low, { d: `M${a + elbow - pump} ${24 - a}H${a}v${-elbow + pump + .85 * lean}` });
    set(high, { d: `M${b - elbow - pump} ${24 - b}H${b}v${elbow + pump + .85 * lean}` });
    const bow = 4.59 * twang + .83 * lean - 1.55 * hold;
    set(rope, { d: `M${a} ${24 - a}Q${12 + bow} ${12 + bow} ${b} ${24 - b}` });
    pose(root, { x: free * 1.18 * x, y: free * 1.18 * y });
  };
};

export const MoveHorizontal: Drawing = root => {
  const shaft = path(root, "");
  const west = path(root, "");
  const east = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const wind = over * playing(hold, click);
    const gust = wind * wave(t, 1.64);
    const flare = wind * wave(t, 1.64, .13);
    const snap = free * (pulse(click, 0, .15, .35) - .43 * pulse(click, .32, .47, .66) + .24 * pulse(click, .64, .77, .99));
    const echo = free * (pulse(click, .08, .26, .5) - .44 * pulse(click, .45, .6, .84));
    const center = 12 + 1.46 * x * free + 2.56 * gust - 1.1 * snap + .98 * echo;
    const half = 10 - .95 * near * free - 2.15 * hold - .72 * wind * wave(t, .82, -.25) + .79 * snap + .61 * echo;
    const left = center - half;
    const right = center + half;
    const level = 12 + 1.46 * y * free + .79 * wind * wave(t, .82);
    const h = 4 + 1.94 * near * free - 1.55 * hold - 1.93 * flare + 2.21 * snap;
    const k = 4 + .51 * near * free - 1.41 * hold + 1.64 * flare + 2.8 * echo;
    const depth = 4 - .96 * hold + .81 * near * free;
    const a = depth - flare + 1.25 * snap;
    const b = depth + flare + 1.52 * echo;
    set(shaft, { d: `M${left} ${level}H${right}` });
    set(west, { d: `M${left + a} ${level - h}l${-a} ${h}l${a} ${h}` });
    set(east, { d: `M${right - b} ${level - k}l${b} ${k}l${-b} ${k}` });
  };
};
