import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const RollerCoaster: Drawing = root => {
  const rail = path(root, "");
  const trestles = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const ride = over * (carryHover(hold, click) + free * ramp(click, .34, 1));
    const whip = free * (pulse(click, 0, .21, .5) - .38 * pulse(click, .44, .64, 1));
    const first = ride * wave(t, 1.72);
    const drop = ride * wave(t, 1.72, -.2);
    const last = ride * wave(t, 1.72, -.39);
    const rattle = ride * wave(t, .43);
    const a = 5 - 2.25 * near * free - 1.85 * first + 4.2 * hold + .8 * whip;
    const b = 9 - .9 * near * free - 2.45 * drop + 1.95 * hold - 1.4 * whip;
    const c = 13 - 2.2 * last - 3.2 * whip + .8 * hold;
    const top = c - 8 + 2.15 * hold + .55 * last + .5 * whip;
    const side = (c + top) / 2;
    const tangent = 2.67 * (c - a) / 8;
    pose(root, { x: .97 * x, y: .98 * y + .15 * near, turn: 3 * x });
    set(rail, { d: `M2 19V${a + 4}a4 4 0 0 1 4-4C8 ${a} 10 ${b - tangent} 12 ${b}S16 ${c} 18 ${c}a4 ${c - side} 0 1 0-3 ${-1.6625 * (c - side)}` });
    // Sample the cubic at each post, allowing the foot to lag behind the track.
    const left = (7 * a + 20 * b - 12 * tangent) / 27;
    const right = (7 * c + 20 * b + 12 * tangent) / 27;
    set(trestles, { d: `M6 ${a}L${6 + .7 * first} 19M10 ${left}L${10 + .52 * rattle} 19M14 ${right}L${14 + .86 * drop - .42 * rattle} 19M18 ${top}V${side}M18 ${c}L${18 + .83 * last - whip} 19M22 ${side}V19` });
  };
};

export const RugbyBall: Drawing = root => {
  const leather = part(root, "g");
  path(leather, "M15.34 2.138A15 15 0 0 0 2.138 15.34c-.357 2.94.004 4.919.805 5.717.798.8 2.778 1.162 5.718.805A15 15 0 0 0 21.862 8.661c.357-2.94-.004-4.92-.805-5.718-.798-.8-2.778-1.162-5.717-.805", { transform: "rotate(45 12 12)" });
  const seam = path(leather, "");
  const stitches = path(leather, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const spin = over * (carryHover(hold, click) + free * ramp(click, .33, 1));
    const punt = free * (pulse(click, 0, .19, .49) - .31 * pulse(click, .45, .65, 1));
    const roll = spin * wave(t, .98);
    const tumble = spin * wave(t, 1.96, -.11);
    const edge = spin * wave(t, .98, -.22);
    pose(root, { x: x + 1.45 * punt, y: y - 1.65 * punt, turn: 12 * near + 6 * x + 15 * tumble - 18 * hold - 21 * punt });
    pose(leather, { turn: -45, sx: 1 - .24 * hold + .06 * punt, sy: 1 + .15 * hold });
    // Project the seam onto the belly. Its ends roll past each other before the middle catches up.
    const shift = .61 * near * free + .22 * y + 2.24 * roll - 2.34 * punt;
    const twist = 1.57 * edge + .61 * punt;
    const mid = 12 + shift;
    const length = Math.SQRT2 * 5;
    const drift = 1.44 * punt + .38 * tumble;
    const start = 12 + drift - length;
    const end = 12 + drift + length;
    set(seam, { d: `M${start} ${12 - twist}Q${12 + drift} ${12 + 2 * shift} ${end} ${12 + twist}` });
    const half = 2 * Math.SQRT2 - .123 * shift * shift - .24 * Math.abs(twist);
    const gap = 3 * Math.SQRT2;
    const skew = .48 * twist;
    const low = 12 + .64 * shift - .6 * twist;
    const high = low + 1.2 * twist;
    set(stitches, { d: `M${12 + drift - gap + skew} ${low - half}l${-2 * skew} ${2 * half}M${12 + drift + skew} ${mid - half}l${-2 * skew} ${2 * half}M${12 + drift + gap + skew} ${high - half}l${-2 * skew} ${2 * half}` });
  };
};

export const SaveAll: Drawing = root => {
  const back = path(root, "M18 22H4a2 2 0 0 1-2-2V6");
  const front = part(root, "g");
  path(front, "M8 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9.172a2 2 0 0 1 1.414.586l2.828 2.828A2 2 0 0 1 22 6.828V16a2 2 0 0 1-2.01 2z");
  const tab = path(front, "M10 2v3a1 1 0 0 0 1 1h5");
  const shutter = path(front, "M18 18v-6a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const whisper = over * (carryHover(hold, click) + free * ramp(click, .37, 1));
    const peek = free * (pulse(click, 0, .23, .54) - .33 * pulse(click, .48, .68, 1));
    const nod = whisper * wave(t, 1.64);
    const copy = whisper * wave(t, 1.64, -.14);
    const slide = whisper * wave(t, .82, -.12);
    const tilt = 6.4 * near * free + 4 * x + 7.3 * nod;
    pose(root, { x: .8 * x, y: .86 * y, turn: tilt - 8 * peek });
    pose(front, { x: .51 * near + .62 * nod - .95 * hold + 1.34 * peek, y: -.52 * near + .58 * nod + .94 * hold - 1.3 * peek, cx: 14, cy: 10, sx: 1 - .08 * hold });
    pose(back, { x: -.43 * near + .65 * copy + .52 * hold - 1.26 * peek, y: .45 * near + .74 * copy - .5 * hold + 1.18 * peek, turn: 5 * copy - 3.5 * nod - 4 * near * free + 7 * peek });
    pose(tab, { x: 1.51 * slide - .65 * near + 2.3 * hold + 2 * peek });
    pose(shutter, { x: -1.24 * copy + .31 * near - 1.38 * hold - 1.79 * peek });
  };
};

export const SaveOff: Drawing = root => {
  const disk = part(root, "g");
  path(disk, "M13 13H8a1 1 0 0 0-1 1v7");
  path(disk, "M17 21v-4");
  path(disk, "M20.41 20.41A2 2 0 0 1 19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 .59-1.41");
  const cut = part(disk, "g");
  path(cut, "M9 3h6.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V15");
  const tab = path(cut, "");
  const slash = path(disk, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const hum = over * (carryHover(hold, click) + free * ramp(click, .34, 1));
    const peek = free * (pulse(click, 0, .2, .49) + .43 * pulse(click, .5, .68, 1));
    const buzz = hum * wave(t, .46) * (.75 + .25 * wave(t, 1.84));
    const sway = hum * wave(t, 1.84, -.16);
    const lift = .81 * near + .89 * hum * wave(t, .92) + .74 * peek;
    pose(root, { x: .95 * x, y: .95 * y, turn: -5 * near + 3 * x + 5.4 * sway + 14 * hold - 7 * peek });
    pose(disk, { sx: 1 - .27 * hold, sy: 1 });
    pose(cut, { x: lift + .51 * buzz, y: -lift + .51 * buzz, turn: 6.5 * buzz });
    set(tab, { d: `M${14 - 1.45 * peek - .48 * near + .39 * buzz} ${8 - 1.12 * near + .21 * sway + 1.25 * peek}h${1 + .9 * near + 1.35 * peek}` });
    const brace = 1.09 * near + .79 * sway - hold;
    set(slash, { d: `M${2 - brace} ${2 - brace}L${22 + brace} ${22 + brace}` });
  };
};

export const Scale3d: Drawing = root => {
  const arms = path(root, "");
  const diagonal = path(root, "");
  const corner = path(root, "M5.293 18.707h.01");
  const top = part(root, "circle", { cx: 5, cy: 5, r: 2 });
  const foot = part(root, "circle", { cx: 19, cy: 19, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const reach = over * (carryHover(hold, click) + free * ramp(click, .35, 1));
    const thump = free * (pulse(click, 0, .19, .44) + .47 * pulse(click, .44, .64, 1));
    const up = reach * wave(t, 1.86);
    const out = reach * wave(t, 1.86, -.24);
    const point = reach * wave(t, .93, -.27);
    const high = 5 - 2.6 * near * free + 1.86 * reach - 2.67 * up + 5.3 * hold;
    const far = 19 + .67 * near * free - 1.55 * reach + 3.22 * out - 5.3 * hold + thump;
    const joint = 5 + 1.65 * near + 1.18 * point - 3 * hold + 4.8 * thump;
    pose(root, { x: 1.12 * x, y: 1.12 * y, turn: 4 * x + 4.6 * point - 5 * thump });
    set(arms, { d: `M5 ${high + 2}V18a1 1 0 0 0 1 1H${far - 2}` });
    set(diagonal, { d: `M5.293 18.707L${6 + joint + x} ${18 - joint + y}` });
    pose(diagonal, { cx: 5.293, cy: 18.707, turn: 5 * out });
    pose(corner, { cx: 5.293, cy: 18.707, sx: 2.4 * thump });
    set(top, { cy: high });
    set(foot, { cx: far });
  };
};

export const ScreenShare: Drawing = root => {
  const screen = part(root, "g");
  const frame = path(screen, "");
  const foot = path(root, "M8 21h8");
  const post = path(root, "");
  const shaft = path(screen, "");
  const wings = path(screen, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const glide = over * (carryHover(hold, click) + free * ramp(click, .34, 1));
    const flick = free * (pulse(click, 0, .18, .46) - .32 * pulse(click, .42, .63, 1));
    const chase = glide * wave(t, 1.8, -.17);
    const rock = glide * wave(t, 1.8, -.29);
    const flight = glide * wave(t, .9);
    const lean = 1.1 * near + 1.6 * chase + .85 * x - 2 * hold;
    const lift = .52 * y - .79 * rock + .93 * hold + .58 * flick;
    pose(root, { x: .48 * x - 1.2 * flick, y: .46 * y });
    pose(screen, { cx: 12, cy: 17, x: lean, y: lift, turn: 4.4 * chase + 2.8 * x - 4.65 * hold + .8 * flick });
    set(post, { d: `M12 21l${lean} ${lift - 4}` });
    pose(foot, { cx: 12, cy: 21, turn: 8 * rock - 6 * flick + 3 * x });
    const toss = 1.42 * near * free + 1.22 * flight - 2.1 * hold + .68 * flick;
    const tipX = 22 + toss - .59 * lean + .35 * x;
    const tipY = 3 - toss + .39 * y;
    const stretch = 5 + .8 * near + 2 * flight + 2.1 * hold + 1.6 * flick;
    set(shaft, { d: `M${tipX} ${tipY}l${-stretch} ${stretch}` });
    const wing = 5 + .69 * flick - 1.92 * hold + .5 * flight;
    const opening = 1.2 * near + .8 * hold + .63 * chase;
    set(frame, { d: `M${13 - opening} 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V${12 + opening}` });
    set(wings, { d: `M${tipX - wing} ${tipY}h${wing}v${wing}` });
    pose(wings, { cx: tipX, cy: tipY, turn: 16 * flick - 5 * flight });
  };
};

export const SeparatorHorizontal: Drawing = root => {
  const top = path(root, "");
  const bottom = path(root, "");
  const bar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const argue = over * (carryHover(hold, click) + free * ramp(click, .36, 1));
    const snap = free * (pulse(click, 0, .16, .36) - .66 * pulse(click, .33, .49, .69) + .3 * pulse(click, .65, .79, 1));
    const shove = argue * wave(t, 1.56);
    const reply = argue * wave(t, 1.56, -.39);
    const brace = argue * wave(t, .78, -.12);
    const high = 4 - 2.46 * near * free + .94 * argue - 1.86 * shove + 2.97 * hold - .92 * snap;
    const low = 20 + 1.47 * near * free + 1.9 * reply - 3 * hold + 1.57 * snap;
    const span = 4 + 1.25 * near + .86 * brace - .85 * hold;
    const bow = 4.65 * snap + 1.12 * brace + .61 * y;
    pose(root, { x: .88 * x, y: .76 * y });
    set(top, { d: `M${12 + 1.5 * x - span} ${high + 4 - 2.13 * hold}L${12 + 1.5 * x} ${high}l${span} ${4 - 2.13 * hold}` });
    set(bottom, { d: `M${12 + .82 * x - span} ${low - 4 + 2.13 * hold}L${12 + .82 * x} ${low}l${span} ${-4 + 2.13 * hold}` });
    const width = 9 + 1.57 * near + 1.34 * brace - 2.8 * hold;
    set(bar, { d: `M${12 - width} 12Q12 ${12 + bow} ${12 + width} 12` });
  };
};

export const SeparatorVertical: Drawing = root => {
  const spine = path(root, "");
  const curtains = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const breath = over * (carryHover(hold, click) + free * ramp(click, .35, 1));
    const throwWide = free * (pulse(click, 0, .21, .55) - .46 * pulse(click, .51, .68, 1));
    const parting = breath * wave(t, 2.16);
    const flutter = breath * wave(t, .72, -.14);
    const shiver = breath * wave(t, .54);
    const width = 8 + 2.43 * near * free - 1.77 * breath + 2.33 * parting - 2.88 * hold + 1.56 * throwWide;
    const height = 4 + .83 * near - 1.37 * parting + 1.64 * hold - 1.3 * throwWide;
    const depth = 4 - 2.16 * hold + .94 * parting + 1.5 * throwWide;
    const center = 12 + y + .9 * flutter;
    pose(root, { x: 1.15 * x, y: .75 * y });
    set(curtains, { d: `M${12 - width + depth} ${center - height}l${-depth} ${height}l${depth} ${height}M${12 + width - depth} ${center - height}l${depth} ${height}l${-depth} ${height}` });
    const rise = 1.38 * near + 1.33 * flutter - 2.48 * hold + throwWide;
    set(spine, { d: `M${12 + .68 * shiver} ${3 - rise}L${12 - .42 * shiver} ${21 - .93 * flutter - 2.41 * hold}` });
  };
};

export const ServerCrash: Drawing = root => {
  const upper = part(root, "g");
  const lower = part(root, "g");
  path(upper, "M6 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2");
  path(lower, "M6 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2");
  const first = path(upper, "M6 6h.01");
  const second = path(lower, "M6 18h.01");
  const bolt = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const shock = over * (carryHover(hold, click) + free * ramp(click, .33, 1));
    const spark = free * (pulse(click, 0, .17, .4) - .45 * pulse(click, .35, .5, .68) + .24 * pulse(click, .64, .78, 1));
    const jolt = shock * wave(t, .84) * (.84 + .16 * wave(t, 1.68));
    const after = shock * wave(t, .84, -.17);
    const tremor = shock * wave(t, .42, -.09);
    const gap = 1.61 * near + 1.02 * jolt + .72 * spark;
    const slide = .95 * after + .37 * x - .68 * spark;
    pose(root, { x: .88 * x, y: .92 * y, turn: -4 * near + 2.88 * x + 3.25 * tremor + 6.5 * spark });
    pose(upper, { cy: 10, x: slide, y: -gap + 1.5 * hold, turn: 4 * jolt + 3 * hold, sx: 1, sy: 1 - .25 * hold });
    pose(lower, { cy: 14, x: -slide, y: gap + .78 * hold, turn: -4 * after - 3 * hold, sx: 1, sy: 1 - .23 * hold });
    pose(first, { cx: 6, cy: 6, sx: 1 + .09 * shock + .36 * jolt + .39 * spark });
    pose(second, { cx: 6, cy: 18, x: -.47 * spark, sx: 1 + .1 * shock - .33 * after + .29 * spark });
    const zig = 3 - .15 * near + .34 * tremor - .61 * hold + .68 * spark;
    const height = 6 + gap + .44 * after - 2.5 * hold - .52 * spark;
    const tip = 1 + .44 * near + .85 * tremor + .44 * spark;
    set(bolt, { d: `M${12 + tip} ${12 - height}L${12 - zig} 12h${2 * zig}L${12 - tip} ${12 + height}` });
    pose(bolt, { x: .37 * x + .34 * tremor, y: .33 * y + 1.24 * hold });
  };
};

export const ServerOff: Drawing = root => {
  const top = path(root, "");
  const base = path(root, "");
  const lamp = path(root, "M6 18h.01");
  const slash = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const dream = over * (carryHover(hold, click) + free * ramp(click, .32, 1));
    const blink = free * pulse(click, 0, .19, .53);
    const settle = free * pulse(click, .37, .58, 1);
    const yawn = dream * wave(t, 2.4);
    const sigh = dream * wave(t, 2.4, -.21);
    const sleep = dream * wave(t, 1.2, -.12);
    const ceiling = 2 - 2.27 * near * free + .85 * dream - 1.74 * yawn + 2.7 * hold - .8 * blink;
    const lip = 10 + .88 * yawn + .92 * hold;
    const floor = 22 + 1.48 * sigh + .66 * near - .81 * blink + .56 * settle;
    const edge = 14 + .74 * sigh + 2.78 * hold - .84 * blink;
    set(slash, { d: `M2 2L${Math.max(22, floor)} ${Math.max(22, floor)}` });
    pose(root, { x: .93 * x, y: .9 * y + .84 * hold, turn: 4.9 * near + 3 * x + 4.8 * sigh + 2.25 * sleep - 6 * blink });
    // The inner corners slide along the slash even as the drawers open.
    const end = 22 + 1.66 * sleep + .8 * near - 2 * hold;
    set(top, { d: `M${7 + .42 * yawn + 2.64 * hold} ${ceiling}H${end - 2}a2 2 0 0 1 2 2V${lip - 2}a2 2 0 0 1-2 2H${lip + 5}M${lip} ${lip}L2.5 2.5C2 2 2 2.5 2 5V${lip - 2}a2 2 0 0 0 2 2z` });
    set(base, { d: `M22 17v-1a2 2 0 0 0-2-2h-1M4 ${edge}a2 2 0 0 0-2 2V${floor - 2}a2 2 0 0 0 2 2H${floor - 1.5}l1-.5.5.5L${edge} ${edge}z` });
    pose(lamp, { cx: 6, cy: 18, x: 1.14 * sigh + 1.4 * blink, y: (floor + edge) / 2 - 18, sx: 1 - .025 * near - .29 * sleep + .93 * blink - .12 * settle });
  };
};
