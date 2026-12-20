import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// The four corners can travel with the subject or close independently around it.
function corners(root: SVGGElement) {
  const pieces = [
    path(root, "M3 7V5a2 2 0 0 1 2-2h2"),
    path(root, "M17 3h2a2 2 0 0 1 2 2v2"),
    path(root, "M21 17v2a2 2 0 0 1-2 2h-2"),
    path(root, "M7 21H5a2 2 0 0 1-2-2v-2"),
  ];
  return (x: number, y: number, pinch: number, dip: number, tilt = 0) => {
    pieces.forEach((piece, i) => pose(piece, {
      x: x + (i === 0 || i === 3 ? pinch : -pinch),
      y: y + (i < 2 ? dip : -dip), turn: tilt,
    }));
  };
}

export const ScanEye: Drawing = root => {
  const frame = corners(root);
  const pupil = part(root, "circle", { r: 1 });
  const lids = path(root, "M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const live = over * (carryHover(hold, click) + free * ramp(click, .37, .95));
    const sweep = live * wave(t, 1.8);
    const narrow = live * wave(t, .9, -.32);
    const startle = free * (pulse(click, 0, .18, .47) - .32 * pulse(click, .36, .56, .86));
    const look = x * free * (1 - .76 * live);
    const dx = .6 * x + .6 * sweep;
    const dy = .77 * y + .34 * live * wave(t, .9);
    frame(.58 * x + .43 * sweep, .67 * y, .25 * near + .36 * narrow - .98 * startle,
      .42 * near + .57 * narrow + .82 * hold - 1.3 * startle, 2.3 * look);
    pose(lids, { x: dx, y: dy, sy: 1 + .11 * near - .15 * narrow - .32 * hold + .34 * startle, sx: 1 - .06 * hold });
    set(pupil, { cx: 12 + dx + 1.94 * sweep + 1.62 * look, cy: 12 + dy + .62 * y * free * (1 - .79 * sweep * sweep) });
  };
};

export const ScanHeart: Drawing = root => {
  const frame = corners(root);
  const heart = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const live = over * (carryHover(hold, click) + free * ramp(click, .43, 1));
    const phase = t % 1.6;
    const left = pulse(phase, 0, .19, .51);
    const right = pulse(phase, .37, .56, .95);
    const beat = live * (left + .86 * right);
    const thump = free * (pulse(click, 0, .18, .44) + .48 * pulse(click, .41, .58, .89));
    const flinch = free * (pulse(click, .06, .26, .53) + .45 * pulse(click, .49, .67, .96));
    const rock = live * wave(t, 1.6, .1);
    const cup = .17 * near + 1.28 * hold + .78 * live * wave(t, 1.6, -.04) - 1.27 * beat - .83 * thump - .88 * flinch;
    frame(.83 * x + .48 * rock, .83 * y + .64 * live * wave(t, 1.6, -.23) - .45 * beat, cup, .86 * cup, 3 * rock);
    const a = .72 * live * left, b = .72 * live * right;
    set(heart, { d: `M${7.828-a} 13.07A3 ${3+a} 0 0 1 12 8.764a${3+b} 3 0 0 1 ${4.172+b} 4.306L12.725 16.69a1 1 0 0 1-1.449 0z` });
    pose(heart, { x: x + .52 * rock, y: y - .74 * beat + .45 * live * wave(t, .8) - .7 * thump,
      turn: 6 * x - 8 * rock, sx: 1 + .12 * near + .29 * near * (1 - near) - .18 * live + .24 * beat - .34 * hold + .21 * thump });
  };
};

export const ScanText: Drawing = root => {
  const frame = corners(root);
  const lines = [path(root, ""), path(root, ""), path(root, "")];
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const live = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const phase = t % 2.4;
    const step = live * (ramp(phase, .23, .64) + ramp(phase, .97, 1.43) - 2 * ramp(phase, 1.92, 2.4) - 1);
    const snap = free * (pulse(click, .04, .23, .5) - .34 * pulse(click, .4, .6, .91));
    const sway = live * wave(t, .8, -.14);
    frame(.76 * x + .62 * sway, .8 * y + 1.1 * step, -.54 * near + .91 * hold - .39 * snap,
      -.27 * near + .48 * hold - .76 * snap, (4 * x + 2.1 * sway) * (1 - snap));
    lines.forEach((line, i) => {
      const read = pulse(phase, .63 * i, .63 * i + .4, i === 2 ? 2.4 : .63 * i + 1);
      const spring = free * pulse(click, .035 * i, .15 + .042 * i, .49 + .06 * i);
      const length = [8, 10, 6][i]! + (i === 0 ? 2 * near : 0) - 3.5 * hold
        + live * (6.1 * read - 4.15) + (i === 1 ? 1.4 : 2.25) * spring;
      set(line, { d: `M${7 + .77 * x + .32 * sway + 1.12 * hold} ${8 + 4 * i + .8 * y + .68 * step}h${length}` });
    });
  };
};

// Swing the joint round the rim, then let the free end lag or tap.
function glass(root: SVGGElement) {
  const lens = part(root, "circle", { cx: 11, cy: 11, r: 8 });
  const joint = part(root, "g");
  const handle = path(joint, "m21 21-4.3-4.3");
  return (x: number, y: number, roll: number, wag: number) => {
    set(lens, { cx: 11 + x, cy: 11 + y });
    pose(joint, { x, y, turn: roll, cx: 11, cy: 11 });
    pose(handle, { turn: wag, cx: 16.7, cy: 16.7 });
  };
}

export const SearchCheck: Drawing = root => {
  const polish = glass(root);
  const tick = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const live = over * (carryHover(hold, click) + free * ramp(click, .34, 1));
    const flick = free * (pulse(click, 0, .16, .41) - .29 * pulse(click, .36, .53, .84));
    const kick = free * (pulse(click, .06, .24, .49) - .49 * pulse(click, .4, .59, .9));
    const rub = live * wave(t, 1.85);
    const dx = .92 * x + 1.24 * rub;
    const dy = .92 * y + 1.24 * live * wave(t, 1.85, -.25) + 1.37 * hold - .95 * flick;
    polish(dx, dy, 6 * near + 5 * (y - x) - 9 * rub + 13 * kick, 17 * live * wave(t, 1.85, -.17) - 18 * hold + 11 * kick);
    const short = 2 - .8 * live * (.5 + .5 * wave(t, .925, .16)) - .69 * hold;
    const long = 4 - 2.08 * live * (.5 + .5 * wave(t, .925)) - 1.92 * hold + .96 * flick;
    set(tick, { d: `M${10-short} ${13-short}L10 13l${long + 1.62 * hold} ${-long + .62 * hold}` });
    pose(tick, { x: dx - .65 * live * wave(t, 1.85, .25), y: dy - .6 * rub - .55 * hold,
      cx: 11, cy: 11, turn: -9 * near + 5 * x - 11 * flick + 13 * live * wave(t, 1.85, -.13) });
  };
};

export const SearchCode: Drawing = root => {
  const peer = glass(root);
  const left = path(root, ""), right = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const live = over * (carryHover(hold, click) + free * ramp(click, .37, .96));
    const phase = t % 1.5;
    const clap = live * (pulse(phase, .02, .25, .48) + pulse(phase, .43, .64, .97));
    const spring = free * (pulse(click, 0, .15, .42) - .42 * pulse(click, .34, .52, .82));
    const bob = free * (pulse(click, .03, .2, .43) - .5 * pulse(click, .35, .55, .87));
    const lean = live * wave(t, 1.5, -.06);
    const dx = .96 * x + 1.18 * lean;
    const dy = .94 * y + .94 * live * wave(t, .75, -.22) + .49 * clap + .75 * hold - 1.48 * bob;
    peer(dx, dy, -6 * near - 5 * x + 9 * lean + 11 * hold, 21 * clap - 9 * live + 16 * bob);
    const gap = 2 + .76 * near * (free - live) + .84 * live - 1.2 * clap - .4 * hold + .56 * spring;
    const width = 2 - .39 * near + .52 * clap - .28 * spring;
    set(left, { d: `M${11-gap} 8.5l${-width} 2.5 ${width} 2.5` });
    set(right, { d: `M${11+gap} 8.5l${width} 2.5 ${-width} 2.5` });
    for (const mark of [left, right]) pose(mark, { x: dx, y: dy - .39 * clap, turn: 5 * x + 8 * lean, cx: 11, cy: 11 });
  };
};

export const SearchSlash: Drawing = root => {
  const roll = glass(root);
  const crack = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const live = over * (carryHover(hold, click) + free * ramp(click, .38, .95));
    const snap = free * (pulse(click, 0, .16, .44) - .36 * pulse(click, .38, .56, .85));
    const rock = free * (pulse(click, .04, .22, .46) - .64 * pulse(click, .37, .57, .93));
    const swing = live * wave(t, 2.1);
    const dx = x + 1.41 * swing + .9 * rock;
    const dy = y + .82 * live * wave(t, 1.05, -.15) + .85 * hold - .63 * snap;
    roll(dx, dy, 5 * x - 5 * near + 13 * swing + 14 * rock, -23 * live * wave(t, 2.1, -.09) + 18 * hold - 7 * rock);
    const radius = 2.5 - .98 * hold + .82 * snap + .34 * live * wave(t, 1.05);
    set(crack, { d: `M${11+radius} ${11-radius}l${-2*radius} ${2*radius}` });
    pose(crack, { x: dx, y: dy, cx: 11, cy: 11,
      turn: (8 * near + 4 * y) * (1 - live) + 19 * swing + 4 * live * wave(t, .7, -.14) - 17 * hold - 19 * rock });
  };
};

export const SearchSparkles: Drawing = root => {
  const rim = part(root, "g");
  path(rim, "M18.419 14A8 8 0 1 1 10 3.062");
  const handle = path(rim, "m21 21-4.34-4.34");
  const little = path(root, "");
  const big = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const live = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const phase = t % 1.72;
    const flare = live * pulse(phase, .04, .42, .88);
    const wink = live * pulse(phase, .52, .88, 1.44);
    const burst = free * (pulse(click, 0, .18, .43) + .43 * pulse(click, .41, .6, .87));
    const recoil = free * (pulse(click, .05, .25, .55) - .16 * pulse(click, .48, .67, .94));
    const lunge = live * wave(t, 1.72, -.13);
    const dx = .94 * x, dy = .94 * y;
    pose(rim, { x: dx + .35 * near + .93 * lunge + .6 * hold - 1.38 * recoil,
      y: dy - .3 * near - .68 * lunge - .53 * hold + 1.25 * recoil,
      cx: 11, cy: 11, turn: -1.2 * near + 1.6 * x + 3.5 * live * wave(t, 1.72, .15) - 4 * hold + 6 * recoil });
    pose(handle, { cx: 16.66, cy: 16.66, turn: -19 * live * wave(t, .86, -.14) + 16 * hold - 17 * recoil });
    const ray = 1 + .32 * near - .51 * live + .81 * wink - .71 * hold + .34 * burst;
    const beam = 2 - .68 * live + 1.25 * flare - .94 * hold + .71 * burst;
    set(little, { d: `M${15-ray} 3h${2*ray}M15 ${3-ray}v${2*ray}` });
    set(big, { d: `M${19-beam} 8h${2*beam}M19 ${8-beam}v${2*beam}` });
    pose(little, { x: dx + .22 * near + .48 * lunge - .68 * burst, y: dy + .24 * live * wave(t, .86) + .26 * burst,
      cx: 15, cy: 3, turn: 33 * near + 53 * wink - 41 * burst });
    pose(big, { x: dx + .68 * near + .74 * flare + .58 * burst, y: dy - .86 * lunge + .32 * burst + .53 * recoil,
      cx: 19, cy: 8, turn: -23 * flare + 14 * wink + 26 * burst });
  };
};

export const ShieldLock: Drawing = root => {
  const guard = part(root, "g");
  const coat = path(guard, "");
  const buckle = part(guard, "g");
  const loop = path(buckle, "");
  part(buckle, "rect", { x: 13, y: 17, width: 8, height: 5, rx: 1 });
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const live = over * (carryHover(hold, click) + free * ramp(click, .38, 1));
    const phase = t % 1.88;
    const hop = live * (pulse(phase, .13, .48, .82) + .63 * pulse(phase, .94, 1.19, 1.51));
    const tug = live * wave(t, .94, -.34);
    const lean = live * wave(t, 1.88, -.12);
    const stand = free * (pulse(click, 0, .16, .42) - .28 * pulse(click, .35, .57, .89));
    const clack = free * (pulse(click, .04, .23, .39) - .35 * pulse(click, .36, .48, .68) + .24 * pulse(click, .55, .68, .92));
    const dx = .85 * x, dy = .83 * y;
    const curl = 2.03 * hop + .85 * near + .35 * hold + .55 * tug;
    set(coat, { d: `M20 ${9.807 - curl - 1.43 * clack}V6a1 1 0 0 0-1-1c-2 0-4.49-1.19-6.24-2.72a1.17 1.17 0 0 0-1.52 0C9.5 3.8 7 5 5 5a1 1 0 0 0-1 1v7c0 3.88 2.107 6.254 ${5 + .45 * hop} 7.796` });
    pose(guard, { x: dx + .74 * lean, y: dy + .49 * live * wave(t, .94) + .47 * hold - .66 * stand,
      turn: 3 * x + 3 * near + 6 * lean + 4 * hold - 8 * stand });
    pose(coat, { sy: 1 - .11 * hold + .05 * stand });
    pose(buckle, { x: .42 * near + .48 * lean, y: -1.7 * hop - 1.38 * clack - .3 * hold, cx: 17, cy: 19.5,
      turn: -6 * near + 9 * tug + 12 * clack });
    // Both feet stay seated on the box, even when the bow pulls sideways.
    const pull = .51 * near + .58 * tug - .92 * hold + .48 * clack;
    const skew = .56 * x + .43 * near + .46 * live * wave(t, .47);
    set(loop, { d: `M19 17l${skew} ${-2-pull}a2 2 0 0 0-4 0L15 17` });
  };
};

function shield(root: SVGGElement) {
  const body = path(root, "");
  return (width: number, dip: number, heel: number) => {
    set(body, { d: `M${20+width} 13c0 5 ${-3.5-width+heel} 7.5 ${-7.66-width+heel} 8.95a1 1 0 0 1-.67-.01C${7.5+heel} 20.5 ${4-width} 18 ${4-width} 13V6a1 1 0 0 1 1-1C${7-width} 5 9.5 ${3.8+dip} 11.24 ${2.28+dip}a1.17 1.17 0 0 1 1.52 0C14.51 ${3.81+dip} ${17+width} 5 ${19+width} 5a1 1 0 0 1 1 1z` });
  };
}

export const ShieldMinus: Drawing = root => {
  const refusal = part(root, "g");
  const frown = shield(refusal);
  const mouth = path(refusal, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const live = over * (carryHover(hold, click) + free * ramp(click, .45, 1));
    const shake = live * wave(t, 1.94);
    const duck = live * wave(t, .97, -.39);
    const follow = live * wave(t, 1.94, -.09);
    const stretch = free * (pulse(click, 0, .15, .43) - .4 * pulse(click, .36, .55, .89));
    const puff = free * (pulse(click, .04, .23, .5) - .36 * pulse(click, .42, .61, .94));
    pose(refusal, { x: .84 * x + .91 * follow, y: .88 * y + .68 * duck + .92 * hold - .68 * puff,
      turn: 4 * x + 5 * follow, sx: 1, sy: 1 - .12 * hold + .05 * puff });
    frown(-.55 * near - .48 * duck - 1.02 * hold + .57 * shake * shake + 1.95 * puff, .57 * near + .92 * duck + 1.1 * hold - .9 * puff, -.93 * shake);
    const center = 12 + .45 * x + 1.72 * shake;
    const half = 3 - .82 * near - .67 * hold + 2.23 * stretch;
    set(mouth, { d: `M${center-half} ${12 + .59 * y + .62 * live * wave(t, .97) + .29 * hold}h${2*half}` });
  };
};

export const ShieldPlus: Drawing = root => {
  const chest = part(root, "g");
  const stride = shield(chest);
  const cross = path(chest, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const live = over * (carryHover(hold, click) + free * ramp(click, .42, .96));
    const step = live * wave(t, 1.68, -.15);
    const lift = live * wave(t, .84);
    const arms = live * wave(t, .84, -.21);
    const pop = free * (pulse(click, 0, .15, .38) + .32 * pulse(click, .36, .53, .8));
    const bounce = free * (pulse(click, .04, .22, .44) - .54 * pulse(click, .38, .53, .75) + .17 * pulse(click, .7, .82, 1));
    pose(chest, { x: .86 * x + .78 * step, y: .87 * y - .86 * lift + 1.02 * hold - 1.32 * bounce,
      turn: 4 * x - 5 * step, sx: 1, sy: 1 - .13 * hold + .05 * arms });
    stride(.63 * near + .82 * arms - .95 * hold + .75 * pop, -.48 * near - .55 * lift + 1.24 * hold, 1.6 * live * wave(t, 1.68, -.29));
    const reach = 3 + .9 * near * free - .85 * hold + 1.2 * pop;
    const h = reach + .92 * arms, v = reach + 1.06 * lift;
    const cx = 12 + .62 * x + .48 * step, cy = 12 + .59 * y - .59 * arms;
    set(cross, { d: `M${cx-h} ${cy}h${2*h}M${cx} ${cy-v}v${2*v}` });
  };
};
