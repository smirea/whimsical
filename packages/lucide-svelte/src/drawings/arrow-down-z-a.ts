import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// The two corners of the head stay tied to the tip even when one trails.
function shaft(root: SVGGElement, direction: number) {
  const arrow = path(root, "");
  return (lean: number, jump: number, tail: number, spread: number, tilt: number) => {
    const cx = 7 + lean;
    const point = 12 + direction * (8 + jump);
    const back = point - direction * (4 - spread);
    set(arrow, { d: `M${cx - 4 - spread * .4} ${back - tilt}L${cx} ${point}L${cx + 4 + spread * .4} ${back + tilt}M${cx} ${point}L7 ${12 - direction * (8 - tail)}` });
  };
}

function alphabet(root: SVGGElement, aFirst: boolean) {
  const a = part(root, "g");
  path(a, "M15 10V6.5a2.5 2.5 0 0 1 5 0V10");
  const bar = path(a, "M15 8h5");
  const z = path(root, "M15 4h5l-5 6h5");
  return (ax: number, ay: number, nod: number, zx: number, zy: number, zig: number) => {
    pose(a, { x: ax, y: ay + (aFirst ? 0 : 10), turn: -ax * 5, cx: 17.5, cy: 7 });
    pose(bar, { y: nod, turn: 4 * nod, cx: 17.5, cy: 8 });
    pose(z, { x: zx, y: zy + (aFirst ? 10 : 0), turn: zig, cx: 17.5, cy: 7 });
  };
}

export const ArrowDownZA: Drawing = root => {
  const pump = shaft(root, 1);
  const file = alphabet(root, false);
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const plunge = (1 - hold) * (pulse(click, 0, .17, .47) - .36 * pulse(click, .44, .6, .92));
    const tug = h * wave(t, 1.72, -.17);
    const first = h * wave(t, 1.72, .08) + (1 - hold) * pulse(click, .07, .26, .57);
    const last = h * wave(t, 1.72, -.05) + (1 - hold) * pulse(click, .15, .36, .72);
    pump(.55 * x - .5 * hold, 1.25 * near + .3 * y + 1.18 * (tug + plunge) - 3.4 * hold,
      1.25 * near + 2.35 * tug + 2.6 * plunge + 1.8 * hold, .75 * tug - .6 * hold, .75 * x);
    file(.38 * x - 1.35 * hold, .54 * near + .36 * y + 1.35 * last, -.38 * last,
      .5 * x - 1.7 * hold, .7 * near + .36 * y + 1.29 * first, 6 * first - 4 * x);
  };
};

export const ArrowUpAZ: Drawing = root => {
  const conduct = shaft(root, -1);
  const sing = alphabet(root, true);
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const flick = (1 - hold) * (pulse(click, 0, .16, .42) - .42 * pulse(click, .4, .56, .88));
    const beat = h * wave(t, 1.95, .04) + flick;
    const nod = h * wave(t, 1.95, -.11) + (1 - hold) * pulse(click, .06, .25, .61);
    const zig = h * wave(t, .975, -.43) + (1 - hold) * pulse(click, .14, .35, .7);
    conduct(.62 * x + .7 * beat, 1.36 * near - .32 * y + 1.1 * beat - 3 * hold,
      1.65 * near + 2.45 * beat - 2.2 * hold, -.7 * beat + .65 * hold, .63 * x + .82 * beat);
    sing(.42 * x, -.8 * near + .33 * y - 1.35 * nod + 1.8 * hold, -.52 * nod + .3 * hold,
      .5 * x + 1.3 * zig, -.64 * near + .33 * y - .83 * beat + .7 * hold, -8 * zig + 4 * x);
  };
};

export const ArrowUpZA: Drawing = root => {
  const haul = shaft(root, -1);
  const ride = alphabet(root, false);
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const u = (t / 2.18) % 1;
    const lift = h * (1.8 * pulse(u, 0, .14, .4) + 2.5 * pulse(u, .34, .49, .98) - 1.2);
    const spring = (1 - hold) * (pulse(click, 0, .18, .51) - .32 * pulse(click, .5, .65, .95));
    const car = h * wave(t, 2.18, -.31) + (1 - hold) * pulse(click, .04, .24, .58);
    const sway = h * wave(t, 2.18, -.48) + (1 - hold) * pulse(click, .16, .37, .73);
    haul(.62 * x - .5 * lift, 1.22 * near - .32 * y + lift + 1.53 * spring - 3.8 * hold,
      2 * near + 2 * lift + 2.9 * spring + hold, .66 * lift + spring, .7 * x - .56 * lift);
    ride(.4 * x + 1.36 * sway, -.72 * near + .28 * y - 1.24 * sway - .6 * hold, -.38 * sway,
      .43 * x, -.84 * near + .28 * y - 1.45 * car + .7 * hold, 4 * x + 4 * lift);
  };
};

export const AudioLinesOff: Drawing = root => {
  const slash = path(root, "");
  const bars = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const ease = (1 - hold) * (pulse(click, 0, .2, .54) - .32 * pulse(click, .49, .68, .97));
    const rock = h * wave(t, 2.32, -.11);
    const width = 10 - 2.2 * near + .55 * x + 1.8 * rock - 1.6 * hold + 1.9 * near * ease;
    const mid = 12 + .65 * y + 1.45 * hold - .76 * ease + 1.1 * h * wave(t, 1.16, -.015);
    const left = h * wave(t, 2.32, -.22) + (1 - hold) * pulse(click, .06, .29, .7);
    const right = h * wave(t, 2.32, -.37) + (1 - hold) * pulse(click, .19, .4, .84);
    const breath = near - .94 * hold;
    const drift = .62 * h * wave(t, 2.32, -.31);
    pose(bars, { x: drift });
    const a = 1.5 + 1.35 * breath + 1.58 * left;
    const b = 1.5 + 1.35 * breath + 1.58 * right;
    // Carry both banks of cut ends with the ruler as its slope changes.
    const cut = (column: number) => mid + (column + drift - 12) * width / 10;
    const start = Math.max(11.5 - a, cut(2) + 3.9);
    const end = Math.min(11.5 + b, cut(22) - 3.9);
    set(slash, { d: `M2 ${mid - width}L22 ${mid + width}` });
    set(bars, { d: `M2 ${start}v${2 * a}M22 ${end}v${-2 * b}
      M6 ${cut(6)}V${17 + left * 2 - 2 * hold}M10 ${cut(10)}V${21 + left - 3.5 * hold}
      M10 ${3 + 2 * hold}v${1.35 + .42 * right}M14 ${cut(14)}v${1 + .64 * left}
      M14 ${cut(14) - 6}v.35M18 ${5 + 2 * hold - 1.67 * right}V${cut(18) - 5.65}` });
  };
};

export const AudioLinesX: Drawing = root => {
  const sound = path(root, "");
  const skip = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const snap = (1 - hold) * (pulse(click, 0, .14, .45) - .45 * pulse(click, .42, .55, .85));
    const trip = h * wave(t, 1.58, -.36) + snap;
    const span = 2.5 + .34 * near + .34 * trip - .31 * hold;
    const rise = 2.5 - .31 * near - .15 * trip + .12 * hold;
    pose(skip, { turn: 7 * near + 4 * x + 7 * trip - 10 * hold, x: -.4 * near, y: .33 * y, cx: 19.5, cy: 19.5 });
    set(skip, { d: `M${19.5 - span} ${19.5 - rise}l${2 * span} ${2 * rise}M${19.5 + span} ${19.5 - rise}l${-2 * span} ${2 * rise}` });
    const roll = (i: number) => h * wave(t, 1.58, .12 - .136 * i)
      + (1 - hold) * pulse(click, i * .055, .15 + i * .065, .57 + i * .07);
    const a = 1.5 + 1.44 * near + 2.3 * roll(0) - 1.85 * hold;
    const b = 5.5 + near + 2.86 * roll(1) - 4.8 * hold;
    const c = 9 - 1.2 * near + 2.35 * roll(2) - 5.6 * hold;
    const stub = 1.5 + .57 * near + 1.28 * roll(5) - 1.18 * hold;
    pose(sound, { x: .38 * x + .56 * h * wave(t, .79, .24), y: .44 * y });
    set(sound, { d: `M2 ${11.5 - a}v${2 * a}M6 ${11.5 - b}v${2 * b}M10 ${12 - c}v${2 * c}
      M14 ${8 - 1.85 * roll(3) + hold}V${14.35 - hold}
      M18 ${5 - 2.5 * roll(4) + 3.2 * hold}V${13.1 - hold}M22 ${11.5 - stub - .55 * near}v${2 * stub}` });
  };
};

// Moving the radius while keeping the eight joins fixed deepens the scallops.
function rosette(root: SVGGElement) {
  const edge = path(root, "");
  return (x: number, y: number, turn: number, radius: number, stretch = 0) => {
    const r = Math.max(3.62, radius);
    const arc = `a${r} ${r} 0 0 1 `;
    set(edge, { d: `M3.85 8.62${arc}4.78-4.77${arc}6.74 0${arc}4.78 4.78${arc}0 6.74${arc}-4.77 4.78${arc}-6.75 0${arc}-4.78-4.77${arc}0-6.76` });
    pose(edge, { turn, sx: 1 + stretch, sy: 1 - stretch });
    pose(root, { x: .55 * x, y: .55 * y });
  };
}

export const BadgeDollarSign: Drawing = root => {
  const ring = rosette(root);
  const coin = part(root, "g");
  const s = path(coin, "");
  const stem = path(coin, "M12 18V6");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const chime = (1 - hold) * (pulse(click, 0, .15, .39) - .66 * pulse(click, .31, .49, .78));
    const strike = h * wave(t, .89, -.23) + chime;
    const top = h * wave(t, 1.78, .08) + (1 - hold) * pulse(click, .05, .23, .54);
    const bottom = h * wave(t, 1.78, -.15) + (1 - hold) * pulse(click, .15, .36, .74);
    ring(x, y, 12 * near + 12 * strike - 19 * hold, 4 + .62 * strike - .23 * near + .84 * hold, .043 * bottom);
    pose(coin, { turn: -5 * near + 3 * x + 8 * top + 12 * hold, y: .24 * bottom, x: -.36 * top });
    pose(stem, { turn: 7 * near - 6 * top - 6 * hold + 9 * strike, sy: 1 - .025 * hold + .025 * strike });
    const a = 10 + .82 * top + .65 * hold;
    const b = 14 + .85 * bottom - .65 * hold;
    set(s, { d: `M${16 + .6 * top - 1.45 * hold} 8H${a}a2 2 0 1 0 0 4H${b}a2 2 0 1 1 0 4H${8 + .65 * bottom + 1.45 * hold}` });
  };
};

export const BadgeIndianRupee: Drawing = root => {
  const rim = rosette(root);
  const knot = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const snap = (1 - hold) * pulse(click, .1, .29, .63);
    const first = h * wave(t, 2.1, .1) - snap;
    const second = h * wave(t, 2.1, -.08) - (1 - hold) * pulse(click, .19, .39, .75);
    const kick = h * wave(t, 2.1, -.26) + (1 - hold) * (pulse(click, 0, .17, .44) - .42 * pulse(click, .42, .61, .89));
    rim(x, y, -14 * near + 22 * kick + 21 * hold,
      4 - .54 * second + .66 * hold, .055 * h * wave(t, 1.05, -.03));
    pose(knot, { turn: 6 * near + 5 * x - (3 + 4 * near) * kick - 3 * hold, x: -.5 * near - .48 * first + .69 * hold, y: .26 * first });
    const top = 8 + .3 * hold - .4 * first;
    const mid = 12 - .3 * hold - .48 * second;
    const thread = 1.26 * near + 1.36 * first - 1.65 * hold;
    const anchor = 9 + .59 * thread;
    const heel = 16 - .55 * near - .45 * hold;
    const curl = 13 + .86 * second - .63 * hold;
    set(knot, { d: `M${8 + .8 * thread} ${top}H${16 + .39 * thread}
      M${8 + 1.2 * second} ${mid}h${8 - 1.35 * hold}
      M${13 + 1.35 * kick - .46 * hold} ${17 + .65 * Math.max(0, kick) + .48 * hold}L${8 + .54 * near} ${heel}H9
      C11.21 ${heel} ${curl} 14.21 ${curl} 12S${anchor + 2.21} ${top} ${anchor} ${top}` });
  };
};

export const BadgePoundSterling: Drawing = root => {
  const rim = rosette(root);
  const sovereign = part(root, "g");
  const chest = path(sovereign, "");
  const foot = path(sovereign, "M8 16h7");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const puff = h * wave(t, 2.22, .08) + (1 - hold) * (pulse(click, 0, .18, .49) - .32 * pulse(click, .45, .63, .9));
    const tuck = h * wave(t, 1.11, -.18) - (1 - hold) * pulse(click, .1, .3, .68);
    const rock = h * wave(t, 2.22, -.21) + (1 - hold) * pulse(click, .13, .37, .8);
    rim(x, y, 13 * near - 18 * rock - 22 * hold + 10 * h * wave(t, 1.11, -.24),
      4 + .62 * tuck, -.046 * puff);
    pose(sovereign, { turn: -8 * near + 5 * x + 14 * rock + 17 * hold, y: .34 * puff, x: .23 * near - .21 * puff });
    pose(foot, { turn: 11 * rock + 4 * y - 3 * tuck, cx: 10, cy: 16, sx: 1 + .12 * tuck });
    const crown = 7 - .35 * near - .93 * puff + 1.7 * hold;
    const reach = 15 + .64 * near + .93 * puff - 1.47 * hold;
    const lip = 9.5 + .67 * near - .53 * puff + .55 * hold;
    set(chest, { d: `M10 16V${crown + 2.5}c0-1.38 1.12-2.5 2.5-2.5S${reach} ${crown + 1.12} ${reach} ${lip}
      M${8 - .44 * tuck} ${12 + .5 * hold - .48 * tuck}H${12 - 1.1 * tuck + .6 * near}` });
  };
};

export const BadgeRussianRuble: Drawing = root => {
  const rim = rosette(root);
  const seal = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const u = (t / 2.06) % 1;
    const stamp = h * (1.52 * pulse(u, .26, .39, .54) + 1.85 * pulse(u, .54, .65, .94) - .8)
      + (1 - hold) * (pulse(click, 0, .16, .4) + .46 * pulse(click, .41, .55, .8));
    const blow = h * wave(t, 2.06, .05) + (1 - hold) * pulse(click, .09, .31, .74);
    const shiver = h * wave(t, 2.06 / 4, -.19) + (1 - hold) * pulse(click, .15, .35, .6);
    rim(x, y, -12 * near + 12 * stamp + 8 * shiver + 18 * hold, 4 + 1.1 * stamp + .4 * near, -.03 * stamp);
    pose(seal, { turn: 7 * near + 5 * x + 8 * blow - 14 * hold, y: -.17 * stamp + .15 * blow, x: -.48 * near - .63 * blow + .6 * hold });
    const top = 8 - .48 * near - .75 * blow + .73 * hold;
    const radius = (12 - top) / 2;
    const width = 2 + .46 * near + .83 * blow - 1.04 * hold;
    set(seal, { d: `M${9 + .92 * shiver + .38 * near} ${16 + .38 * stamp - .6 * hold}h5
      M9 12H14a${width} ${radius} 0 1 0 0 ${top - 12}H11V${17 + .69 * stamp - .92 * hold}` });
  };
};

export const BadgeSwissFranc: Drawing = root => {
  const rim = rosette(root);
  const measure = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const u = (t / 1.86) % 1;
    const top = h * (pulse(u, 0, .17, .56) * 2 - .77) + (1 - hold) * pulse(click, 0, .14, .45);
    const mid = h * (pulse(u, .21, .38, .78) * 2 - .77) + (1 - hold) * pulse(click, .09, .26, .59);
    const low = h * (pulse(u, .44, .61, 1) * 2 - .77) + (1 - hold) * pulse(click, .2, .39, .76);
    const tick = h * wave(t, 1.86 / 3, -.11) + (1 - hold) * (pulse(click, 0, .18, .38) - .62 * pulse(click, .41, .59, .87));
    rim(x, y, 14 * near + 11 * tick + 8 * low - 22 * hold, 4 - .42 * tick + .72 * hold, .035 * tick);
    pose(measure, { turn: -6 * near + 5 * x + 6 * tick + 8 * hold, x: -.55 * Math.max(top, mid) + .35 * Math.max(0, low) - .43 * near + .84 * hold, y: -.4 * mid });
    // The lower ruler opens to the left so the three right tips stay stepped.
    const foot = 16 + .57 * low - .36 * near - .48 * hold;
    const lower = 13 + .38 * low - .42 * hold;
    const middle = Math.max(lower + .85, 14 + .48 * near + .83 * mid - .5 * hold);
    const upper = Math.max(14.55, middle + 1, 15 + 1.47 * top - .45 * hold);
    set(measure, { d: `M11 ${foot + 1 + .7 * near + .48 * hold}V${8 - .56 * top + .6 * hold}H${upper}
      M11 12H${middle}
      M${9 - 1.1 * low + .45 * hold} ${foot}H${lower}` });
  };
};
