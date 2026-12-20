import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1));
}

function speechTail(dx: number, dy: number) {
  return `H6.828a2 2 0 0 0-1.414.586L${3.212 + dx} ${21.788 + dy}a.71.71 0 0 1-1.212-.502L2 5a2 2 0 0 1 2-2`;
}

export const MessageSquareShare: Drawing = root => {
  const pane = path(root, "");
  const arrow = part(root, "g");
  const stem = path(arrow, "");
  const head = path(arrow, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const u = t % 1.65;
    const skim = h * wave(t, 1.65, -.14);
    const toss = h * (pulse(u, .14, .41, .88) + .77 * pulse(u, .88, 1.11, 1.48));
    const shoot = free * pulse(click, 0, .18, .49);
    const flare = h * (pulse(u, .31, .55, .85) + pulse(u, 1.02, 1.23, 1.55)) + free * pulse(click, .08, .29, .6);
    const recoil = h * wave(t, .825, -.46) + free * (pulse(click, .06, .29, .57) - .55 * pulse(click, .5, .66, .94));
    const reach = 2.75 * toss + 2.45 * shoot - 1.3 * h - 2.35 * hold;
    const wing = 6 + 1.2 * flare - .85 * h - 1.45 * hold;
    const end = 22 + reach;
    set(stem, { d: `M${16 - 1.35 * near + .9 * recoil} ${9 + 1.35 * near - .9 * recoil}L${end} ${3 - reach}` });
    set(head, { d: `M${end - wing} ${3 - reach}h${wing}v${wing}` });
    pose(arrow, { cx: 16, cy: 9, turn: free * (5 * x + 5 * y) + 5 * skim, x: .6 * x * free, y: .6 * y * free });
    const wag = h * wave(t, .825, -.57) + free * pulse(click, .23, .47, .8);
    set(pane, { d: `M22 ${13 + 1.2 * h + .7 * recoil + 1.4 * hold + .6 * near}V17a2 2 0 0 1-2 2${speechTail(1.3 * wag, -.75 * wag)}H${12 - 1.2 * h - .7 * recoil - 1.4 * hold - .6 * near}` });
    pose(pane, { turn: -2.5 * near + 3.7 * recoil, y: .55 * y + .5 * recoil + hold, x: .55 * x - .65 * recoil, sx: 1 - .05 * hold, sy: 1 - .17 * hold });
  };
};

export const MessageSquareX: Drawing = root => {
  const pane = path(root, "");
  const arms = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const u = t % 1.8;
    const snap = h * (pulse(u, .07, .28, .62) + pulse(u, .86, 1.02, 1.45));
    const fling = free * pulse(click, 0, .19, .51);
    const tuck = h * (pulse(u, .21, .38, .83) + pulse(u, .98, 1.18, 1.63));
    const shake = tuck * wave(t, .3) + free * pulse(click, .15, .39, .8) * wave(click, .39);
    const rock = h * wave(t, .9, -.1);
    const w = 2.5 + .5 * near + 1.3 * snap + .85 * hold + .8 * fling;
    const dy = 2.5 + .85 * h - 1.85 * snap - 1.1 * hold + 1.18 * fling;
    set(arms, { d: `M${12 - w} ${11 - dy}l${2 * w} ${2 * dy}M${12 + w} ${11 - dy}l${-2 * w} ${2 * dy}` });
    pose(arms, { cy: 11, x: .84 * x * free, y: .68 * y * free + .65 * rock, turn: free * (8 * x - 4 * y) + 10 * rock - 9 * fling });
    const kick = free * pulse(click, .1, .36, .71);
    set(pane, { d: `M22 17a2 2 0 0 1-2 2${speechTail(1.9 * tuck - 1.45 * kick + hold, -1.45 * tuck + 1.3 * kick - hold)}h16a2 2 0 0 1 2 2z` });
    pose(pane, { turn: 3.4 * near + 3.2 * rock + 4 * shake - 7 * kick, x: .43 * x + .74 * shake, y: .43 * y - .66 * rock, sx: 1 - .14 * hold + .04 * tuck, sy: 1 - .18 * hold - .07 * tuck + .07 * fling });
  };
};

export const RotateCwClock: Drawing = root => {
  const ring = part(root, "g");
  path(ring, "m21 8-2.3-2.3A9.7 9.7 0 0 0 12 3a9 9 0 1 0 9 9");
  const catchHead = path(ring, "M16 8h5V3");
  const minute = path(root, "M12 12V7");
  const hour = path(root, "M12 12l4 2");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const u = t % 1.95;
    // Two catches of the winding key, then the spring pulls it back.
    const wind = (s: number) => ramp(s, .08, .42) + ramp(s, .64, .91) - 2 * ramp(s, 1.06, 1.7);
    const tick = h * wave(t, .65, -.1);
    const whip = free * (pulse(click, 0, .215, .56) - .32 * pulse(click, .46, .62, .89));
    const rush = free * (pulse(click, .045, .28, .65) - .21 * pulse(click, .56, .71, .96));
    const draw = (15 * near + 4 * x + 5 * y) * free;
    const key = h * wave(t, .65, .07);
    const winding = over * (1 - .32 * hold);
    const turn = draw + winding * (31 * wind(u) - 27) + 7 * key - 34 * hold + 54 * whip;
    pose(ring, { turn });
    pose(catchHead, { cx: 21, cy: 8, turn: 8 * tick + 6 * near - 13 * hold + 22 * rush, sx: 1 + .095 * tick - .15 * rush });
    pose(minute, { turn: .6 * draw + winding * (42 * wind(u - .085) - 38) - 23 * hold + 68 * rush });
    pose(hour, { turn: winding * (17 * wind(u - .195) - 12) - 10 * hold + 30 * free * pulse(click, .11, .39, .84) });
    pose(root, { x: .58 * x, y: .58 * y });
  };
};

// Control points use twice the displacement to put the middle of each edge on its mark.
function box(top: number, right: number, bottom: number, left: number) {
  return `M5 3Q12 ${3 + 2 * top} 19 3a2 2 0 0 1 2 2Q${21 + 2 * right} 12 21 19a2 2 0 0 1-2 2Q12 ${21 + 2 * bottom} 5 21a2 2 0 0 1-2-2Q${3 + 2 * left} 12 3 5a2 2 0 0 1 2-2Z`;
}

export const Rows2: Drawing = root => {
  const frame = path(root, "");
  const slat = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const u = t % 2;
    const shove = h * pulse(u, .74, 1.05, 1.65);
    const roll = h * wave(t, 2, -.04);
    const flex = h * wave(t, 1, -.13);
    const snap = free * (pulse(click, 0, .17, .4) - .39 * pulse(click, .32, .5, .74));
    const jiggle = free * wave(click, .36) * pulse(click, .08, .29, .92);
    const bow = (1.55 * near + 1.2 * y) * free + 2.75 * roll - 3.5 * shove + 5.4 * hold - 4.7 * snap;
    const lean = 1.75 * x * free + 1.55 * flex + .87 * jiggle;
    set(slat, { d: `M3 ${12 - lean}Q${12 + 3 * roll} ${12 + 2 * bow} 21 ${12 + lean}` });
    const stretch = .94 * flex + .74 * jiggle + .77 * hold;
    set(frame, { d: box(-stretch, 0, stretch, 0) });
    pose(root, { x: .54 * x, y: .54 * y + .7 * roll, turn: 3.7 * roll + 3.6 * jiggle, sx: 1 - .042 * flex - .07 * hold, sy: 1 + .05 * roll });
  };
};

export const SearchExclamationPoint: Drawing = root => {
  const handle = path(root, "");
  const glass = part(root, "g");
  part(glass, "circle", { cx: 11, cy: 11, r: 8 });
  const mark = path(glass, "");
  const dot = path(glass, "M11 15h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const sweep = h * wave(t, 1.72);
    const u = t % .86;
    const jolt = h * pulse(u, .17, .37, .69) + free * pulse(click, 0, .185, .54);
    const hop = h * pulse(u, .32, .52, .8) + free * pulse(click, .13, .34, .65);
    const twitch = h * wave(t, .86, -.36) + free * (pulse(click, .04, .27, .49) - .56 * pulse(click, .39, .55, .85));
    const dx = 1.12 * x * free + 2.2 * sweep + 1.05 * hold;
    const dy = 1.12 * y * free - 1.65 * sweep - .84 * jolt + 1.7 * hold;
    pose(glass, { x: dx, y: dy, cx: 11, cy: 11, sx: 1 + .055 * jolt, sy: 1 - .11 * hold + .055 * jolt });
    set(handle, { d: `M${16.66 + dx + .3 * jolt} ${16.66 + dy - .62 * hold + .3 * jolt}L${21 + 1.35 * twitch} ${21 - 1.35 * twitch}` });
    set(mark, { d: `M11 ${7 - .49 * near - .49 * jolt + 1.93 * hold + 1.18 * h}V${11 + .45 * near - .52 * hop - .46 * hold}` });
    pose(mark, { cx: 11, cy: 11, turn: 7 * x + 12 * sweep });
    pose(dot, { y: .32 * twitch - .95 * hop });
  };
};

export const ShieldCogCorner: Drawing = root => {
  const guard = path(root, "");
  const wheel = part(root, "g");
  const hub = part(wheel, "circle", { cx: 17.695, cy: 17.695, r: 3 });
  const teeth = path(wheel, "");
  const spokes = Array.from({ length: 8 }, (_, i) => {
    const angle = (i + .5) * Math.PI / 4;
    return { a: Math.cos(angle), b: Math.sin(angle) };
  });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const u = t % 1.8;
    const step = t % .6;
    const clickBack = h * pulse(step, .14, .26, .54);
    const whir = free * (pulse(click, 0, .36, .85) - .09 * pulse(click, .78, .86, 1));
    const strain = h * wave(t, 1.8, -.21);
    const flinch = clickBack + free * pulse(click, .06, .27, .63);
    const size = 3 + .44 * flinch - .36 * hold;
    set(hub, { r: size });
    const length = 1 + .38 * near + .43 * flinch - .47 * hold;
    let d = "";
    for (const { a, b } of spokes) {
      d += `M${17.695 + a * size} ${17.695 + b * size}l${a * length} ${b * length}`;
    }
    set(teeth, { d });
    pose(wheel, {
      cx: 17.695, cy: 17.695, x: .59 * x * free + .62 * strain - .55 * hold, y: .45 * y * free - .57 * strain - .65 * hold,
      turn: 22 * near + 14 * (x - y) + h * (54 * ramp(u, .02, .21) + 51 * ramp(u, .62, .81) - 105 * ramp(u, 1.2, 1.76)) - 37 * hold + 148 * whir,
    });
    set(guard, { d: `M${11 - 1.45 * flinch - .7 * hold - .48 * near} 22C7.194 20.55 4 18.034 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1V${10 - 1.7 * flinch - hold}` });
    pose(guard, { turn: -3 * near - 4 * strain - 4 * flinch + 6 * hold, x: -.76 * flinch - .29 * near, y: -.67 * flinch + .56 * hold });
    pose(root, { x: .6 * x, y: .6 * y });
  };
};

// Work along the arrow's axis. The receiving wall can give under the tip
// while the far wall, the loose end of the shaft and the wings catch up.
function squareArrow(root: SVGGElement, angle: number) {
  const stage = part(root, "g", { transform: `rotate(${angle} 12 12)` });
  const frame = path(stage, "");
  const shaft = path(stage, "");
  const wings = path(stage, "");
  return ({ tip, tail, depth, span, wall, far, lift, drag, bend }: {
    tip: number; tail: number; depth: number; span: number; wall: number;
    far: number; lift: number; drag: number; bend: number;
  }) => {
    set(frame, { d: box(0, wall, 0, far) });
    const nose = 16 + tip;
    const start = 8 + tail;
    const line = 12 + lift;
    set(shaft, { d: `M${start} ${line + drag}Q${(start + nose) / 2} ${line + 2 * bend} ${nose} ${line}` });
    set(wings, { d: `M${nose - depth} ${line - span}l${depth} ${span}-${depth} ${span}` });
  };
}

export const SquareArrowDown: Drawing = root => {
  const lower = squareArrow(root, 90);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const u = t % 2.1;
    const dip = (1.4 * near + .34 * y) * (free - h);
    const rope = (s: number) => 1.85 * ramp(s, .01, .33) + 2.4 * ramp(s, .55, .84) - 4.25 * ramp(s, 1.21, 1.94);
    const drop = h * (rope(u - .105) - 1.75);
    const catchTray = h * (pulse(u, .36, .49, .7) + 1.2 * pulse(u, .93, 1.12, 1.4));
    const swing = h * wave(t, 2.1, .035);
    const jerk = h * pulse(u, .24, .43, .69);
    const tension = h * pulse((u + .32) % 2.1, 0, .27, .54);
    const yank = free * pulse(click, 0, .19, .45);
    const land = free * pulse(click, .33, .52, .85);
    const dent = h * pulse(u, .79, 1.04, 1.56) + .73 * land;
    lower({
      tip: dip + drop - .92 * catchTray + 2.89 * hold - 3.56 * yank + 1.5 * land,
      tail: .45 * dip + h * (rope(u) - 1.2) + 1.42 * hold - 2.38 * yank + 1.1 * land,
      depth: 4 - 1.23 * catchTray + .75 * yank + .62 * hold,
      span: 4 + .73 * catchTray - .74 * yank,
      wall: .42 * dip + 1.84 * dent + 1.77 * hold,
      far: -.86 * yank + .87 * swing - 1.16 * tension,
      lift: -.72 * x * free + .68 * swing,
      drag: -.96 * swing,
      bend: .48 * catchTray,
    });
    pose(root, { x: .53 * x, y: .51 * y + .66 * dent - .62 * yank + .76 * jerk - .58 * tension, turn: 4.55 * swing - 2.8 * near, sy: 1 + .05 * hold, sx: 1 - .044 * dent - .045 * jerk });
  };
};

export const SquareArrowLeft: Drawing = root => {
  const returnParcel = squareArrow(root, 180);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const u = t % 2.25;
    const nose = (1.48 * near - .37 * x) * (free - h);
    const shuffle = (s: number) => 1.6 * ramp(s, .06, .38) + 2 * ramp(s, .67, .99) - 3.6 * ramp(s, 1.54, 2.07);
    const step = h * (pulse(u, .04, .2, .49) + pulse(u, .63, .8, 1.09));
    const tap = h * (pulse(u, .91, 1.09, 1.27) + pulse(u, 1.28, 1.46, 1.67));
    const slog = h * wave(t, 2.25, -.055);
    const sigh = h * pulse(u, 1.58, 1.94, 2.25);
    const back = free * pulse(click, 0, .22, .57);
    const wag = free * wave(click, .44, -.17) * pulse(click, .04, .32, .92);
    returnParcel({
      tip: nose + h * (shuffle(u) - 2.03) + .96 * tap + 2.72 * hold - 3.7 * back,
      tail: .25 * nose + h * (shuffle(u - .16) - 1.24) + 1.65 * hold - 2.46 * back,
      depth: 4 - 1.45 * tap - 1.65 * hold + .73 * back,
      span: 4 + .9 * tap + 1.07 * hold - .5 * step,
      wall: 1.05 * tap + 1.48 * hold + .25 * nose,
      far: -.72 * back + .67 * slog,
      lift: -.8 * y * free + 1.26 * step - .66 * slog,
      drag: -1.46 * step + 2.16 * wag,
      bend: -.77 * slog,
    });
    pose(root, { x: .54 * x - .68 * tap + .83 * back, y: .54 * y - .53 * step + 1.07 * sigh, turn: 2.95 * near - 5.4 * slog + 2.75 * wag, sx: 1 - .085 * hold, sy: 1 + .048 * tap - .088 * sigh });
  };
};

export const SquareArrowRight: Drawing = root => {
  const point = squareArrow(root, 0);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const u = t % 1.5;
    const perk = (1.51 * near + .42 * x) * (free - h);
    const jab = (s: number) => pulse(s, .03, .19, .58) + .86 * pulse(s, .64, .8, 1.34);
    const reach = h * jab(u);
    const sleeve = h * jab(u - .145);
    const push = free * pulse(click, 0, .165, .49);
    const quiver = free * wave(click, .26) * pulse(click, .09, .33, .78);
    const bend = h * wave(t, .75, -.15);
    const wall = h * jab(u - .073) + push;
    point({
      tip: perk + 4.57 * reach - 1.85 * h - 2.35 * hold + 1.53 * push,
      tail: 2.98 * sleeve - 1.4 * h - 1.36 * hold - 1.58 * push,
      depth: 4 + .74 * h - 1.53 * reach - .93 * hold - .9 * quiver,
      span: 4 - .82 * h + 1.99 * reach - .52 * hold + .96 * quiver,
      wall: .41 * perk + 2.03 * wall - .96 * hold,
      far: -.96 * bend - 1.22 * hold,
      lift: .86 * y * free - .65 * bend,
      drag: .92 * bend,
      bend: 1.16 * hold + .65 * sleeve,
    });
    pose(root, { x: .57 * x + .82 * sleeve - .71 * hold, y: .53 * y + .45 * bend, turn: -3 * near + 3.5 * bend + 2.3 * quiver, sy: 1 - .056 * wall, sx: 1 });
  };
};

export const SquareArrowUp: Drawing = root => {
  const launch = squareArrow(root, -90);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const u = t % 1.85;
    const lift = (1.41 * near - .43 * y) * (free - h);
    const crouch = h * pulse(u, .04, .44, .68);
    const rocket = h * pulse(u, .48, .78, 1.63);
    const flap = h * (pulse(u, .71, .89, 1.11) - .7 * pulse(u, 1.1, 1.28, 1.54));
    const blast = free * pulse(click, 0, .19, .57);
    const flutter = free * wave(click, .33, -.34) * pulse(click, .1, .37, .89);
    const lid = h * pulse(u, .59, .86, 1.37) + free * pulse(click, .055, .24, .6);
    const sway = h * wave(t, 1.85, .17);
    const settle = h * pulse(u, 1.29, 1.61, 1.85);
    launch({
      tip: lift - 2.86 * crouch + 3.16 * rocket - 3.6 * hold + 1.83 * blast,
      tail: .45 * lift - 1.99 * crouch + 3.96 * h * pulse(u, .58, .96, 1.71) - 2.04 * hold + 1.79 * blast,
      depth: 4 - 1.51 * flap - 1.34 * hold - 1.2 * crouch + .96 * blast - 1.19 * flutter,
      span: 4 + 1.13 * flap + .92 * hold + .87 * crouch - .53 * blast + 1.13 * flutter,
      wall: .43 * lift + 2.38 * lid - 1.18 * crouch - 1.75 * hold,
      far: -1.3 * crouch - 1.64 * hold + .74 * sway - 1.25 * settle,
      lift: .78 * x * free + .84 * sway,
      drag: -.84 * sway,
      bend: .86 * crouch,
    });
    pose(root, { x: .57 * x, y: .56 * y + .73 * crouch - .89 * lid + .73 * settle, turn: 2.75 * near - 4.3 * sway + 2.5 * flutter - 3.1 * settle, sx: 1 + .08 * crouch - .065 * lid, sy: 1 - .097 * hold });
  };
};
