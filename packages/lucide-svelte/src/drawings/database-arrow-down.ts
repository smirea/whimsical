import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function playing(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// Cut the shelf and right wall back with the arrow as it climbs.
function drum(root: SVGGElement, up: boolean) {
  const lid = part(root, "ellipse", { cx: 12, cy: 5, rx: 9 });
  const sides = path(root, "");
  const shelf = path(root, "");
  const arrow = path(root, "");
  return (top: number, tip: number, mid: number, base: number, head: number, length: number, dx: number) => {
    const edge = Math.sqrt(81 - tip * tip);
    const rise = Math.max(0, (up ? 16 : 22) - head);
    const end = Math.min(mid + .536, 12.536 - rise);
    const reach = (up ? 11.457 : 12.182) - .75 * rise - (up ? 0 : .91 * Math.max(0, mid - 12));
    const depth = 3 * Math.sqrt(1 - ((reach - 9) / 9) ** 2);
    set(lid, { ry: 3 - .37 * Math.abs(tip) - .67 * Math.max(0, 5 - top) });
    pose(lid, { cy: 5, y: top - 5, turn: Math.asin(tip / 9) * 180 / Math.PI });
    set(sides, { d: `M${12 + edge} ${top + tip}V${end}M${12 - edge} ${top - tip}L3 ${mid}V${base}a9 3 0 0 0 10.318 2.968` });
    set(shelf, { d: `M3 ${mid}a9 3 0 0 0 ${reach} ${depth}` });
    const wing = up ? 3 : -3;
    set(arrow, { d: `M${16 + dx} ${head + wing}l3 ${-wing} 3 ${wing}M${19 + dx} ${head}v${up ? length : -length}` });
  };
}

export const DatabaseArrowDown: Drawing = root => {
  const draw = drum(root, false);
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const play = playing(over, hold, click);
    const look = free * (1 - .87 * over);
    const u = t % 2.4;
    const drop = free * pulse(click, 0, .16, .38);
    const bounce = free * pulse(click, .19, .39, .7);
    const ripple = free * pulse(click, .08, .34, .78) * wave(click, .43, -.21);
    const rope = play * (pulse(u, 0, .36, .69) + .63 * pulse(u, .58, .85, 1.21) - 1.65 * pulse(u, 1, 1.75, 2.4));
    const sink = play * (wave(t, 2.4, -.1) + .44 * wave(t, 1.2, -.18));
    const tilt = play * (1.92 * wave(t, 2.4, -.34) + .83 * wave(t, 1.2, .22)) + 1.42 * x * look + 1.7 * ripple;
    draw(5 + (.98 * near + .36 * y) * look + 2.7 * hold + .92 * sink + 1.6 * drop - .62 * bounce,
      tilt, 12 + .86 * near * look + 1.3 * hold + 1.34 * sink + .91 * play * wave(t, 1.2, -.35) + 1.46 * ripple,
      19 - 1.55 * hold + .88 * play * wave(t, 2.4, -.24) + .78 * bounce,
      22 + (.77 * near + .28 * y) * look + .78 * rope + .45 * hold + 1.04 * drop - 1.64 * bounce,
      6 - .6 * hold - .48 * rope - .82 * drop, .53 * x * look + .48 * play * wave(t, 2.4));
  };
};

export const DatabaseArrowUp: Drawing = root => {
  const draw = drum(root, true);
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const play = playing(over, hold, click);
    const look = free * (1 - .88 * over);
    const u = t % 1.9;
    const yank = play * (pulse(u, .1, .35, .83) + .63 * pulse(u, .91, 1.12, 1.58));
    const heave = play * wave(t, .95, -.28);
    const hop = free * pulse(click, .08, .27, .52);
    const shoot = free * pulse(click, 0, .15, .45);
    const settle = free * pulse(click, .34, .52, .85);
    const strain = (1.58 * near - .49 * y) * look + 1.32 * hold + 2.68 * yank + 3.63 * shoot - .57 * settle;
    draw(5 - .85 * near * look - .87 * heave + 1.64 * hold - 1.33 * hop + 1.17 * settle,
      1.58 * x * look + 1.57 * play * wave(t, 1.9, .12) - 1.25 * hop + .8 * settle,
      12 - .71 * strain - .56 * heave - .63 * hop + .9 * hold,
      19 - 1.14 * heave - 1.12 * hop + .56 * settle - 1.7 * hold,
      16 - strain, 6 + .53 * strain + .84 * hold, .56 * x * look + .4 * yank + .48 * shoot);
  };
};

export const DisplayPort: Drawing = root => {
  const shell = path(root, "");
  const slot = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const play = playing(over, hold, click);
    const spring = free * pulse(click, 0, .16, .4);
    const flick = free * pulse(click, .09, .3, .57);
    const echo = free * pulse(click, .36, .56, .88);
    const slide = play * wave(t, 1.8) + .49 * x * free;
    const clip = 3.833 + 1.46 * near + .51 * y + 1.54 * play * wave(t, 1.8, -.18) - 1.64 * hold + 1.5 * flick - 1.35 * echo;
    const h = 4 + .71 * near + 1.1 * play * wave(t, .9, -.19) - 1.32 * hold + 1.55 * spring - .9 * echo;
    const cut = Math.min(2 * h - 1.2, clip);
    const tilt = free * (3 * x + 2.5 * y) + 4.4 * play * wave(t, 1.8, .22) - 5 * flick;
    set(shell, { d: `M2 ${12 + h - cut}a2 2 0 0 0 .59 1.42l${cut - 2.01} ${cut - 2.01}a2 2 0 0 0 1.42 .59H21a1 1 0 0 0 1 -1V${13 - h}a1 1 0 0 0 -1 -1H3a1 1 0 0 0 -1 1Z` });
    const width = 5 - 2.45 * hold + 1.8 * spring - .77 * echo + .65 * play * wave(t, .9);
    const center = 12 + 1.62 * slide + .4 * near;
    const start = Math.max(6 + cut - h, center - width);
    const end = Math.min(18.7, center + width);
    set(slot, { d: `M${start} 12H${end}` });
    pose(root, { turn: tilt, y: .65 * y });
  };
};

export const EarbudsOff: Drawing = root => {
  const left = path(root, "");
  const right = path(root, "");
  const slash = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const play = playing(over, hold, click);
    const look = free * (1 - .78 * over);
    const twang = free * (pulse(click, 0, .14, .28) - .72 * pulse(click, .21, .33, .47) + .37 * pulse(click, .42, .55, .74));
    const droop = free * pulse(click, .08, .31, .64);
    const sigh = free * pulse(click, .44, .63, .91);
    const sway = play * wave(t, 2, .04);
    const bow = 1.55 * hold + 1.18 * droop - .65 * sigh;
    const a = (.91 * near + .51 * x) * look + 1.26 * sway + bow;
    const b = (-1.12 * near + .49 * y) * look + 1.52 * play * wave(t, 2, .43) + bow;
    const swing = play * wave(t, 2, -.17);
    const l = -1.54 * swing - 1.55 * hold - 1.2 * droop + .72 * x * look;
    const r = 1.48 * play * wave(t, 2, .24) + 1.65 * hold + 1.21 * droop + .59 * x * look;
    const foot = 19 + 1.03 * play * wave(t, 1, -.11) - 1.45 * hold + .71 * y * look;
    set(left, { d: `M${10 + a - 1.23 * twang} ${10 + a + 1.23 * twang}L${10 + l} ${foot}a2 2 0 0 1-4 0L${6 + a} ${11 + a}a5 5 0 0 1-3.75-1.693A1 1 0 0 1 ${2 + a} ${8.646 + a}v-3.292a1 1 0 0 1 .25-.661 5 5 0 0 1 1.359-1.084` });
    const heel = 19 + .65 * r + .72 * play * wave(t, 1, -.11) + .9 * twang + .45 * y * look;
    const joint = 14 + .54 * r;
    const outer = 18 + .54 * r;
    set(right, { d: `M${joint - 1.25 * twang} ${joint + 1.25 * twang}L${14 + r} ${heel}a2 2 0 0 0 4 0L${outer - .84 * twang} ${outer + .84 * twang}M${18 + .38 * b} ${12.343 + .38 * b}V${11 + b}a5 5 0 0 0 3.75-1.693 1 1 0 0 0 .25-.661v-3.292a1 1 0 0 0-.25-.661 5 5 0 0 0-3.75-1.693 4 4 0 0 0-4 4V${8.343 + .38 * b}` });
    const stretch = .76 * near + .24 * y;
    set(slash, { d: `M${2 - stretch} ${2 - stretch}Q${12 - 2.6 * twang} ${12 + 2.6 * twang} ${22 + stretch} ${22 + stretch}` });
  };
};

export const EarthLock: Drawing = root => {
  const globe = part(root, "g");
  path(globe, "M21.54 15H17a2 2 0 0 0-2 2v4.54M12 2a10 10 0 1 0 9.54 13");
  const coast = path(globe, "M7 3.34V5a3 3 0 0 0 3 3");
  const land = path(globe, "M11 21.95V18a2 2 0 0 0-2-2 2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05");
  const lock = part(root, "g");
  const arch = path(lock, "");
  part(lock, "rect", { width: 8, height: 5, x: 14, y: 6, rx: 1 });
  return ({ near, x, y, t, over, click, hold }) => {
    const free = 1 - hold;
    const play = playing(over, hold, click);
    const look = free * (1 - .77 * over);
    const snap = free * pulse(click, 0, .14, .38);
    const chatter = free * pulse(click, .08, .28, .68) * wave(click, .29, .3);
    const settle = free * pulse(click, .23, .46, .88);
    const drift = play * wave(t, 2.5);
    const nod = play * wave(t, 1.25, -.18);
    const lean = 1.25 * x * look + 1.04 * play * wave(t, 1.25, .04) + .86 * chatter;
    const crown = 4 + .79 * hold + .7 * snap + .42 * nod + .46 * y * look;
    set(arch, { d: `M20 6L${20 + lean} ${crown}a2 2 0 1 0-4 0L16 6` });
    pose(lock, { cx: 18, cy: 8, x: .48 * x * look + .72 * drift + .88 * chatter,
      y: (.57 * near + .32 * y) * look + .94 * nod + .41 * hold + .83 * snap - .53 * settle,
      turn: 8 * x * look + 10 * nod + 9 * chatter });
    pose(globe, { x: -.82 * near - .56 * drift, y: 1.08 * near + .76 * nod + .57 * snap,
      turn: -2.1 * near + 3 * drift + 4 * hold + 2 * snap, sx: 1 - .056 * near - .05 * hold });
    pose(coast, { turn: 4 * near + 5 * x * look + 12 * play * wave(t, 2.5, -.12) - 15 * snap + 5 * settle });
    pose(land, { turn: 9 * near + 5 * y * look + 13 * drift + 14 * snap - 7 * settle });
  };
};

export const EmiratiDirham: Drawing = root => {
  const bowl = path(root, "");
  const top = path(root, "");
  const bottom = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const play = playing(over, hold, click);
    const look = free * (1 - .82 * over);
    const loose = free * pulse(click, 0, .17, .41);
    const jiggle = free * (pulse(click, .08, .28, .52) - .56 * pulse(click, .39, .56, .85));
    const barter = play * wave(t, 1.9);
    const swell = play * wave(t, .95, -.18);
    const lean = 1.31 * x * look + 1.52 * play * wave(t, 1.9, -.11) + 1.37 * jiggle;
    const radius = 8 + .87 * near * look + 1.42 * swell + 1.64 * jiggle - 1.42 * hold;
    const height = 8 + .68 * near * look - .62 * swell - 1.63 * hold + .93 * loose;
    set(bowl, { d: `M11 ${12 - height}a${radius} ${height} 0 0 1 0 ${2 * height}H${6.406 - lean}q-.406 0 -.406 -.406L${6 + lean} ${12 - height + .406}q0 -.406 .406 -.406Z` });
    const gap = 2 - .41 * hold + .97 * loose + .45 * play * wave(t, .95, .1);
    const belt = .67 * barter + .46 * y * look + .47 * jiggle;
    const slide = (1.41 * near + .3 * x) * look + 1.54 * barter;
    set(top, { d: `M${Math.min(4 + slide, 4.77 + .25 * lean)} ${12 - gap + belt}H${13 + radius + .65 * slide}` });
    set(bottom, { d: `M${Math.min(4 - 1.36 * barter, 4.77 - .25 * lean)} ${12 + gap + belt}H${13 + radius - .91 * barter}` });
  };
};

// The two ends stay sewn to the page while the free point of the fold flaps.
function paper(root: SVGGElement, open = false) {
  const edge = path(root, "");
  const fold = path(root, "");
  return (flap: number, tilt: number, squeeze: number, lift: number) => {
    flap = Math.max(-.67, flap);
    const tip = 14 - 1.22 * flap;
    const height = 8 + .91 * flap;
    const corner = 14 - .53 * flap;
    set(edge, { d: `${open ? "M10.5 22H6" : "M6 22"}a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2H${corner}a2.4 2.4 0 0 1 1.706 .706L19.294 ${20.294 - corner}A2.4 2.4 0 0 1 20 ${22 - corner}${open ? "V14" : "V20a2 2 0 0 1-2 2Z"}` });
    set(fold, { d: `M${corner} 2L${tip} ${height - 1}q0 1 1 1L20 ${22 - corner}` });
    pose(root, { turn: tilt, sy: 1 - .12 * squeeze, sx: 1 + .04 * squeeze, y: squeeze - lift });
  };
}

export const FileAxis3d: Drawing = root => {
  const page = paper(root);
  const axes = path(root, "");
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const play = playing(over, hold, click);
    const look = free * (1 - .78 * over);
    const fan = free * pulse(click, 0, .16, .43);
    const snap = free * (pulse(click, .08, .29, .51) - .6 * pulse(click, .39, .57, .89));
    const swivel = play * wave(t, 2.1);
    const reach = play * wave(t, 2.1, -.17);
    const flap = play * wave(t, 1.05, -.23);
    const dx = 12 + (1.45 * near + .65 * x) * look + 1.46 * swivel + 1.44 * hold + 1.35 * fan;
    const dy = 14 - (1.11 * near - .58 * y) * look + 1.1 * reach + 1.13 * hold - 2.23 * fan + .83 * snap;
    set(axes, { d: `M${8 + 1.05 * swivel + .89 * hold - 1.11 * fan} ${10 - 1.58 * swivel + 3.26 * hold - 1.62 * fan}L8 18L${16 + 1.11 * reach + .46 * fan} ${18 + .85 * reach + .79 * hold + .62 * fan}M8 18L${dx} ${dy}` });
    page(.85 * flap + .83 * snap - .65 * hold, (5 * x - 2 * near) * look + 5.57 * reach - 4 * fan,
      hold, (.78 * near - .33 * y) * look + .81 * flap + .73 * fan);
  };
};

export const FileChartColumnIncreasing: Drawing = root => {
  const page = paper(root);
  const bars = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const play = playing(over, hold, click);
    const look = free * (1 - .83 * over);
    const u = t % 2.2;
    const one = play * pulse(u, 0, .36, 1.28) + free * pulse(click, .16, .38, .68);
    const two = play * pulse(u, .32, .71, 1.56) + free * pulse(click, .08, .27, .55);
    const three = play * pulse(u, .67, 1.11, 1.8) + free * pulse(click, 0, .15, .43);
    const nod = play * wave(t, 2.2, -.4) + free * pulse(click, .24, .52, .92);
    const crouch = play * pulse((u + .69) % 2.2, 0, .39, .84);
    const foot = 18 + .64 * three + .38 * hold + .36 * two;
    const short = 2 + (1.47 * near - .37 * y) * look + 1.97 * one - .68 * hold - .58 * crouch;
    const middle = 4 + .85 * near * look + 1.96 * two + .83 * one - 1.34 * hold - 1.41 * crouch;
    const tall = 6 + 1.57 * three + 1.16 * two + .26 * one - 2 * hold - 2 * crouch;
    set(bars, { d: `M8 ${foot}v${-short}M12 ${foot}v${-middle}M16 ${foot}v${-tall}` });
    page(-.94 * three - .52 * two + .78 * nod + .54 * hold,
      (5.5 * x - 2.45 * near) * look + 4.9 * play * wave(t, 1.1, .13) - 3.6 * three + 2.1 * two - 2.92 * one,
      hold, (.91 * near - .36 * y) * look + 1.13 * three - .94 * crouch + .65 * two + .83 * play * wave(t, 1.1, -.13));
  };
};

export const FileCheckCorner: Drawing = root => {
  const page = paper(root, true);
  const check = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const play = playing(over, hold, click);
    const free = 1 - hold;
    const look = free * (1 - .83 * over);
    const u = t % 1.8;
    const down = play * pulse(u, 0, .35, 1.05);
    const sweep = play * pulse(u, .31, .72, 1.49) + free * pulse(click, 0, .17, .49);
    const peek = play * wave(t, 1.8, -.42);
    const flutter = free * (pulse(click, .09, .27, .47) - .83 * pulse(click, .34, .51, .74) + .37 * pulse(click, .63, .75, .98));
    const mark = (1.12 * near + .35 * x) * look + 1.8 * sweep;
    const tick = 1.18 * down - .69 * hold - .96 * peek + .48 * flutter;
    set(check, { d: `M${14 + .55 * x * look} ${20 - .74 * mark - .69 * down + .34 * hold}L${16 + .23 * mark + .45 * hold} ${22 + .62 * tick - .61 * mark}L${20 + 1.33 * mark - 1.46 * down - .44 * hold} ${18 - .8 * mark + .48 * y * look + .89 * down + .99 * hold}` });
    page(peek + 1.05 * flutter + .72 * near * look - .56 * hold, (-4.96 * x + 3.36 * near) * look + 5.2 * play * wave(t, 1.8, -.16) - 2.9 * sweep + 2.55 * play * wave(t, .9, -.34) + 2.7 * flutter,
      hold, (.79 * near - .4 * y) * look + 1.09 * peek + .83 * sweep - .5 * down + .62 * play * wave(t, .9, -.1));
  };
};

export const Flower2: Drawing = root => {
  const stem = path(root, "");
  const face = part(root, "g");
  path(face, "M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1");
  part(face, "circle", { cx: 12, cy: 8, r: 2 });
  const right = path(root, "M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5");
  const left = path(root, "M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const play = playing(over, hold, click);
    const look = free * (1 - .75 * over);
    const bloom = free * pulse(click, 0, .17, .45);
    const flap = free * (pulse(click, .09, .32, .56) - .64 * pulse(click, .45, .64, .93));
    const sway = play * wave(t, 2.6);
    const spin = play * wave(t, 2.6, -.19);
    const fan = play * wave(t, 1.3, -.16);
    const dx = 2.41 * x * look + 3.04 * sway + 1.64 * hold - 1.51 * flap;
    const dy = (.73 * y - .62 * near) * look + .64 * fan + 1.86 * hold - .49 * bloom + .46 * flap;
    const size = 1 + .18 * bloom - .13 * hold;
    const turn = (21 * near + 13 * x) * look + 55 * spin + 27 * hold - 47 * bloom + 18 * flap;
    // The lowest petal has centre (±3(cos−sin), 3(cos+sin)) relative to the bloom.
    // Meet its outer arc vertically so the curve clears both petals at the upright cleft.
    const angle = turn * Math.PI / 180;
    const c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle));
    const rim = 8 + dy + 3 * size * (c + s + Math.sqrt(2 * c * s));
    set(stem, { d: `M12 22C12 16 ${12 + dx} ${Math.max(16, rim + 1.5)} ${12 + dx} ${rim}` });
    pose(face, { cy: 8, x: dx, y: dy, turn, sx: size });
    pose(left, { cy: 22, turn: 12 * near * look + 17 * fan + 17 * hold - 15 * flap });
    pose(right, { cy: 22, turn: -9 * near * look + 17 * fan - 7 * hold + 16 * flap });
  };
};
