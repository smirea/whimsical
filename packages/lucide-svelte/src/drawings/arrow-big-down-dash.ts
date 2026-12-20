import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function looping(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// Trace the three broad arrows pointing east in local coordinates. The rounded
// corners travel with their own section so even a bunched tail keeps its notches.
function broad(root: SVGGElement) {
  const body = path(root, "");
  return (nose: number, shoulder: number, tail: number, span: number, aim: number, drag: number, thickness = 3) => {
    const bottom = 12 + span, top = 12 - span;
    const low = 12 + thickness, high = 12 - thickness;
    set(body, { d: `M${shoulder + 1.207} ${bottom - .207}a.707.707 0 0 1-1.207-.5
      V${low + 1}a1 1 0 0 0-1-1L${tail + 1} ${low + drag}a1 1 0 0 1-1-1
      v${2 - 2 * thickness}a1 1 0 0 1 1-1L${shoulder - 1} ${high}a1 1 0 0 0 1-1
      V${top + .707}a.707.707 0 0 1 1.207-.5L${nose - .353} ${11.147 + aim}
      a1.207 1.207 0 0 1 0 1.707z` });
  };
}

export const ArrowBigDownDash: Drawing = root => {
  const jumper = part(root, "g");
  const draw = broad(jumper);
  const hat = path(root, "M9 4h6");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const sway = h * wave(t, 1.92);
    const fall = h * wave(t, .96, -.16);
    const chase = free * pulse(click, 0, .17, .49);
    const spring = free * pulse(click, .13, .38, .76);
    const bob = free * pulse(click, .43, .64, 1);
    const drop = .82 * near + .33 * y + 1.43 * fall + 1.26 * chase - 2.1 * spring + .67 * bob;
    pose(jumper, { turn: 90, x: .74 * x + 1.63 * sway });
    draw(20.5 + drop - 2.1 * hold, 12 + .82 * drop + .54 * hold,
      8 + .7 * drop + 1.32 * hold, 8 + 1.48 * hold - .63 * fall + .9 * spring,
      -.64 * x + .74 * h * wave(t, .32) - .92 * bob, sway, 3 + .55 * hold);
    pose(hat, { x: 1.56 * x - 1.9 * sway + 1.04 * spring,
      y: -1.53 * near + .3 * y + .66 * h * wave(t, .64) + 2.35 * chase - .8 * spring + .46 * bob,
      turn: 16 * x + 22 * h * wave(t, .64, .2) - 15 * chase + 15 * spring, cy: 4 });
  };
};

export const ArrowBigLeft: Drawing = root => {
  const usher = part(root, "g");
  const draw = broad(usher);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.62;
    const shove = h * (pulse(beat, 0, .21, .65) + 1.18 * pulse(beat, .65, .84, 1.48));
    const follow = h * (pulse(beat, .16, .45, .78) + pulse(beat, .8, 1.07, 1.62));
    const lunge = free * (pulse(click, 0, .16, .41) + .44 * pulse(click, .43, .59, .88));
    const snap = free * (pulse(click, .1, .3, .59) + .43 * pulse(click, .53, .71, 1));
    const wind = h * wave(t, .81, -.25);
    pose(usher, { sx: -1, sy: 1, y: .8 * y + .73 * h * wave(t, 1.62), turn: 5 * y - 5 * shove + 4 * snap });
    draw(20.5 + 1.37 * near - .52 * x + 1.62 * shove + .83 * wind - 1.1 * hold + 1.88 * lunge,
      12 + .97 * near - .44 * x + 2.12 * shove - .91 * follow + 1.86 * lunge,
      4 - .77 * near - .65 * x + 1.15 * shove + 2.74 * follow + 3.64 * hold + 3.3 * snap,
      8 + .7 * near + .88 * shove - .85 * follow + .85 * hold, .78 * y - .94 * shove,
      -.72 * y + 1.4 * wind - 1.27 * lunge, 3 + .74 * hold - .46 * shove + .57 * snap);
  };
};

export const ArrowBigRight: Drawing = root => {
  const coat = part(root, "g");
  const draw = broad(coat);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const chest = h * wave(t, 2.12, .13);
    const step = h * wave(t, 2.12, -.12);
    const skirts = h * wave(t, 2.12, -.27);
    const flare = h * wave(t, 1.06, -.07);
    const surge = free * pulse(click, 0, .19, .56);
    const catchUp = free * pulse(click, .12, .36, .69);
    const settle = free * pulse(click, .48, .68, 1);
    pose(coat, { y: .82 * y - .91 * flare, turn: 5 * y - 6 * chest + 5 * catchUp });
    draw(20.5 + 1.1 * near + .56 * x + 2.13 * step - 3.33 * hold + 2.18 * surge - .77 * catchUp,
      12 - .3 * near + .57 * x + 1.75 * step - 1.62 * hold + 1.95 * surge + .57 * settle,
      4 + .71 * x + 1.96 * skirts - 1.37 * surge + 3.21 * catchUp - .89 * settle,
      8 + 1.29 * near + 1.35 * chest + .64 * flare - .94 * hold + 1.16 * surge - .69 * catchUp,
      .67 * y - .84 * chest, -.83 * y + 1.52 * h * wave(t, 1.06, -.23) + 1.45 * surge - 1.23 * catchUp,
      3 + .56 * chest + .66 * hold + .53 * settle);
  };
};

// Local y runs along the shaft, increasing in the direction of travel.
function pointer(root: SVGGElement) {
  const stem = path(root, "");
  const head = path(root, "");
  return (cx: number, tip: number, tail: number, reach: number, depth: number, bend: number, tilt: number) => {
    set(stem, { d: `M${cx} ${tip}q${bend} ${(tail - tip) * .5} ${bend * .68} ${tail - tip}` });
    set(head, { d: `M${cx - reach} ${tip - depth - tilt}L${cx} ${tip}l${reach} ${tilt - depth}` });
  };
}

export const ArrowDownFromLine: Drawing = root => {
  const rail = path(root, "");
  const dive = pointer(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    const bounce = h * (pulse(beat, 0, .21, .49) + 1.39 * pulse(beat, .43, .68, .95));
    const plunge = h * pulse(beat, .77, 1.12, 1.78) + free * pulse(click, 0, .19, .56);
    const lift = h * wave(t, 1, .14) + free * pulse(click, .29, .51, .86);
    const twang = h * wave(t, .5) + free * pulse(click, 0, .33, .98) * wave(click, .34);
    const arch = -2.68 * near + 1.21 * y + 2.5 * bounce - 1.68 * twang - .88 * hold;
    const level = 3 + .64 * near + .41 * y + .66 * lift;
    set(rail, { d: `M${5 + x} ${level - x}Q12 ${level + arch} ${19 + x} ${level + x}` });
    dive(12 + 1.22 * x + 1.31 * h * wave(t, 2), 21 - .94 * near + .53 * y - 1.86 * bounce
      + 2.75 * plunge - 3.25 * hold - .93 * lift, 7 + .83 * near + .55 * y + .95 * bounce + 3.86 * plunge + .93 * hold,
      6 + .9 * near - .74 * bounce + 1.37 * plunge - 1.45 * hold,
      6 + .9 * lift - 1.42 * plunge - 1.09 * hold, -1.35 * x * free + 1.12 * hold + 1.4 * bounce,
      .83 * x + .89 * twang);
  };
};

function rows(root: SVGGElement) {
  const lines = [path(root, ""), path(root, ""), path(root, "")];
  return (i: number, x: number, y: number, length: number, slope: number, bow = 0) => {
    set(lines[i]!, { d: `M${x} ${y}q${length / 2} ${slope / 2 + bow} ${length} ${slope}` });
  };
}

export const ArrowDownNarrowWide: Drawing = root => {
  const walk = pointer(root);
  const step = rows(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.86;
    const creak = h * pulse(beat, .68, 1.14, 1.72) * wave(t, .465, -.2);
    const drop = free * pulse(click, 0, .15, .43);
    const rise = free * pulse(click, .31, .52, .91);
    const weight = h * (pulse(beat, 0, .2, .48) + 1.68 * pulse(beat, .33, .53, .86)
      + 2.56 * pulse(beat, .65, .89, 1.79));
    const rock = h * wave(t, .62);
    walk(7 + .7 * x - .72 * near - .84 * rock - .53 * rise, 20 - .33 * near + .58 * y + weight + 2.57 * drop - rise - 1.39 * hold,
      4 + near + .6 * y + 1.16 * weight + 2 * drop + 2.77 * hold, 4 + .46 * near - .55 * hold + .51 * rise,
      4 + .29 * rock - .91 * drop - .81 * hold - .83 * rise, .7 * x + 1.88 * rock - 1.45 * rise, -.42 * x + .43 * rock);
    for (let i = 0; i < 3; i++) {
      const tap = h * pulse(beat - i * .33, 0, .16, i === 2 ? 1.09 : .65)
        + free * pulse(click - i * .13, .04, .22, .68);
      const short = i === 0 ? near : 0;
      const groan = i === 2 ? creak + .67 * rise : 0;
      step(i, 11 + .56 * x + .44 * near + .53 * hold + .41 * tap, 4 + 4 * i + .52 * y - .77 * near + .46 * tap,
        4 + 3 * i + 1.22 * tap + .56 * near - (1.7 + i * .89) * hold,
        .46 * x + .82 * short - .54 * tap + 1.1 * groan, .61 * groan);
    }
  };
};

export const ArrowDownToDot: Drawing = root => {
  const peck = pointer(root);
  const stamp = part(root, "circle", { fill: "currentColor" });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.54;
    const hit = h * (pulse(beat, .04, .22, .45) + pulse(beat, .41, .56, .82) + pulse(beat, .97, 1.18, 1.52))
      + free * pulse(click, 0, .14, .35);
    const flinch = h * (pulse(beat, .18, .31, .52) + pulse(beat, .52, .67, .93) + pulse(beat, 1.14, 1.29, 1.54))
      + free * pulse(click, .1, .26, .48);
    const bounce = free * (pulse(click, .28, .46, .69) + .51 * pulse(click, .68, .8, 1));
    const focus = h * wave(t, 1.54);
    const aim = 1.45 * x + focus;
    const dot = 21 + .39 * y + .67 * flinch - 2.02 * bounce;
    peck(12 + aim, 16 + .67 * near + .39 * y + 1.6 * hit - 1.12 * h - 2.83 * bounce + .22 * hold,
      2 + 1.32 * near + .4 * y + 3.91 * hit + 3.27 * hold - 1.31 * bounce, 7 - 1.04 * near
      + 1.48 * hit - .87 * hold + .91 * bounce, 7 - 1.12 * near - 1.42 * hit + .44 * hold,
      -2 * x * free + 2.5 * focus - .92 * hold, 1.13 * x + 1.31 * focus);
    set(stamp, { cx: 12 + .76 * aim, cy: dot, r: 1 + .52 * flinch + .39 * bounce - .27 * hold });
  };
};

export const ArrowDownWideNarrow: Drawing = root => {
  const slide = pointer(root);
  const ice = rows(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const melt = h * wave(t, 2.22, -.25);
    const drift = h * wave(t, 2.22);
    const shiver = h * wave(t, .37);
    const drip = free * pulse(click, 0, .21, .53);
    const blink = free * (pulse(click, .16, .33, .57) + .66 * pulse(click, .54, .69, .96));
    const tip = 20 + .65 * near + .65 * y + 1.57 * melt + 1.73 * drip - .61 * blink - 1.17 * hold;
    slide(7 + .74 * x - .62 * near + .72 * drift, tip, 4 - .82 * near + .63 * y + 1.65 * melt + 2.74 * drip + 2.77 * hold,
      4 - .52 * melt - .75 * hold + .51 * blink, 4 + .33 * melt - .74 * drip - .82 * hold,
      -.61 * x - 2.16 * drift + 1.47 * blink, .53 * x + .5 * drift);
    for (let i = 0; i < 3; i++) {
      const drain = h * (.5 + .5 * wave(t, 2.22, .07 - .21 * i));
      const long = i === 0 ? near : 0;
      const short = i === 2 ? blink : 0;
      ice(i, 11 + .59 * x + .61 * near + .83 * drain, 4 + 4 * i + .52 * y - (1.29 - i * .42) * near + .35 * drain,
        10 - 3 * i - (1.83 - .23 * i) * drain - .08 * long - (3.21 - .83 * i) * hold - 2.44 * short,
        .58 * x + (i === 0 ? .91 * shiver + .29 * long : .49 * drain) - .69 * drip, .65 * drain);
    }
  };
};

export const ArrowRightToLine: Drawing = root => {
  const walker = pointer(part(root, "g", { transform: "translate(0 24) rotate(-90)" }));
  const wall = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.88;
    const pat = h * pulse(beat, .57, .82, 1.02);
    const stride = h * wave(t, .94, -.25);
    const gait = h * wave(t, .94, -.12);
    const nod = h * (1.19 * wave(t, 1.88) + .83 * wave(t, .94, .23));
    const knock = free * pulse(click, 0, .16, .41);
    const recoil = free * pulse(click, .12, .36, .67);
    const apology = free * pulse(click, .44, .63, 1);
    const rock = h * pulse(beat, .75, .97, 1.46) * wave(t, .376) + knock - .71 * recoil + .39 * apology;
    const face = 21 + .47 * x + .95 * rock + .71 * hold;
    set(wall, { d: `M${face - .68 * y - rock} 5q${.68 * y + rock + 1.45 * hold} 7 ${1.36 * y + 2 * rock} 14` });
    const tip = 17 + 1.07 * near + .47 * x + 1.51 * gait - 1.43 * h + 4.33 * pat + 1.16 * hold
      + 1.98 * knock - 3.64 * recoil + .67 * apology;
    walker(12 - 1.14 * y - nod + .89 * apology, tip, 3 + .65 * near + .64 * x + 1.81 * stride + 2.63 * pat
      + 3.42 * hold + 2.35 * knock - 1.89 * recoil, 6 + .78 * near - 1.1 * stride + .83 * pat + 1.21 * hold - 1.34 * recoil,
      6 + .76 * gait - 2.65 * hold - 2.24 * pat + .81 * recoil, 1.57 * y + 1.19 * nod - 2 * apology, -.86 * y + .78 * gait);
  };
};

export const ArrowUpNarrowWide: Drawing = root => {
  const launch = pointer(part(root, "g", { transform: "translate(0 24) scale(1 -1)" }));
  const ribbon = rows(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const climb = h * wave(t, 2.04, -.1);
    const tug = h * wave(t, 1.02);
    const wind = h * wave(t, 2.04, .25);
    const leap = free * pulse(click, 0, .16, .43);
    const loop = free * pulse(click, .24, .46, .82);
    launch(7 - .57 * near + .71 * x + .83 * wind, 20 + 1.34 * near - .58 * y + 1.41 * climb + 1.56 * leap
      - .77 * loop - 2.32 * hold, 4 + .62 * near - .47 * y + 1.45 * climb - 1.12 * tug + 3.24 * hold + 2.6 * leap,
      4 + .65 * near - .68 * hold + .44 * tug, 4 + .47 * climb - 1.26 * hold - .47 * leap - .6 * loop,
      -1.13 * x - 2.54 * wind + 1.76 * loop, .8 * x + .72 * tug);
    for (let i = 0; i < 3; i++) {
      const unfurl = h * wave(t, 2.04, -.14 * i);
      const trail = free * pulse(click - .1 * i, .06, .23, .79);
      const flutter = i === 2 ? h * wave(t, .51) + loop : 0;
      ribbon(i, 11 + .58 * x + .91 * near + .62 * hold, 12 + 4 * i + .6 * y + .27 * near - .68 * unfurl - .71 * trail,
        4 + 3 * i + (1.23 + .22 * i) * unfurl - (1.72 + 1.05 * i) * hold + 1.67 * trail,
        -.72 * near + .57 * x + 1.16 * flutter - .67 * trail, -.71 * flutter + .43 * tug);
    }
  };
};

export const ArrowUpToLine: Drawing = root => {
  const balloon = pointer(part(root, "g", { transform: "translate(0 24) scale(1 -1)" }));
  const ceiling = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const float = h * wave(t, 2.38);
    const bob = wave(t, 1.19, -.1);
    const knock = free * pulse(click, 0, .17, .39);
    const sink = free * pulse(click, .18, .39, .73);
    const echo = free * pulse(click, .46, .64, 1);
    const touch = h * ramp(bob, .64, 1);
    const ring = 1.36 * knock - 1.17 * sink + .76 * echo + .76 * h * wave(t, .595, .25);
    const cx = 12 + 1.17 * x + 2.12 * float - 1.4 * sink + .79 * echo;
    const level = 3 + .46 * y - .44 * near;
    // Put the midpoint of the bending rail directly over the balloon.
    const bend = .73 * touch + .81 * ring - .93 * hold;
    set(ceiling, { d: `M${5 + .86 * x} ${level - .72 * x + .27 * ring}
      Q${2 * cx - 12 - .86 * x} ${level - 2 * bend - .27 * ring} ${19 + .86 * x} ${level + .72 * x + .27 * ring}` });
    balloon(cx, 17 + 1.18 * near - .46 * y + .94 * h * bob + .43 * touch + bend - 2.59 * hold + 1.37 * knock
      - 2.3 * sink + .78 * echo, 3 + .79 * near - .54 * y + 1.61 * h * wave(t, 1.19, -.22)
      + 1.89 * knock - 1.64 * sink - 1.26 * hold, 6 + .62 * near + 1.15 * touch - .91 * hold + 1.23 * knock,
      6 - .69 * near - 1.48 * touch + .61 * sink - .96 * knock, -1.57 * x - 3.31 * float + 2.65 * hold + 1.65 * sink,
      .78 * x + .98 * float + .53 * ring);
  };
};
