import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function kick(hold: number, click: number, delay = 0) {
  return (1 - hold) * (pulse(click, delay, .19 + delay, .44 + delay) - .32 * pulse(click, .44 + delay, .6 + delay, .84 + delay));
}

export const TextAlignJustifyEnd: Drawing = root => {
  const top = path(root, "M3 5h18");
  const middle = path(root, "M3 12h18");
  const car = path(root, "M11 19h10");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t / 1.8 % 1;
    const roll = h * (pulse(u, 0, .39, .56) + .29 * pulse(u, .57, .68, .81));
    const bump = h * pulse(u, .47, .57, .7) + kick(hold, click);
    const jolt = h * pulse(u, .55, .66, .83) + kick(hold, click, .07);
    const bounce = h * pulse(u, .62, .77, 1) + kick(hold, click, .15);
    const end = 21 + .85 * near + .45 * x;
    const drift = .7 * y;
    const rock = h * wave(t, .9);
    const rattle = h * wave(t, .9, -.19);
    set(top, { d: `M${3 + x + bounce} ${5 + drift - .75 * near + 2 * hold - 1.45 * bounce + .98 * rattle}H${end + .65 * bounce}` });
    set(middle, { d: `M${3 + x + 1.4 * jolt} ${12 + drift - 1.6 * jolt + .5 * hold + .88 * rock}H${end + .75 * jolt}` });
    const right = end - 2.55 * roll + .65 * bump;
    set(car, { d: `M${right} ${19 + drift + .8 * near - 1.5 * hold - bump - .9 * rock}h${-10 + 1.35 * near + 2.9 * hold - 1.9 * roll - 2.8 * bump}` });
  };
};

export const TextAlignJustifyStart: Drawing = root => {
  const top = path(root, "M3 5h18");
  const middle = path(root, "M3 12h18");
  const last = path(root, "M3 19h10");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t / 1.65 % 1;
    const keys = h * (3.4 * pulse(u, 0, .24, .78) + 2.5 * pulse(u, .25, .38, .51)
      + 4.6 * pulse(u, .43, .6, .87) - 3 * pulse(u, .7, .87, 1));
    const type = kick(hold, click);
    const tap = h * wave(t, .4125) + type - .65 * kick(hold, click, .13);
    const margin = 3 - .65 * near + .55 * x;
    const right = 21 + .8 * x;
    const lift = .85 * y - .8 * near;
    set(top, { d: `M${margin} ${5 + lift + 1.55 * hold}H${right}` });
    set(middle, { d: `M${margin} ${12 + .7 * y - .35 * near + .45 * hold}H${right}` });
    set(last, { d: `M${margin} ${19 + .7 * y + 1.15 * near - 1.5 * hold - 1.35 * tap}h${10 - 1.6 * near + keys - 4 * hold + 6 * type + 2.8 * kick(hold, click, .15)}` });
  };
};

export const UserRoundArrowLeft: Drawing = root => {
  const shoulder = path(root, "M2 21a8 8 0 0 1 12.664-6.5");
  const head = part(root, "circle", { cx: 10, cy: 8, r: 5 });
  const arrow = path(root, "M19 16l-3 3 3 3M16 19h6");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const pull = h * wave(t, 1.85, -.16) + kick(hold, click);
    const bow = h * wave(t, 1.85, -.27) + kick(hold, click, .12);
    const coat = h * wave(t, 1.85, -.35);
    const dx = 1.05 * x - .65 * near - 1.45 * bow;
    const dy = .85 * y - .6 * near + 1.65 * hold + 1.35 * bow;
    pose(head, { x: dx, y: dy, sx: 1 - .09 * bow, sy: 1 - .12 * hold, cx: 10, cy: 13 });
    pose(shoulder, { x: dx, y: dy, sx: 1 - .13 * near - .09 * pull - .06 * coat, sy: 1 - .14 * hold - .16 * coat, turn: 4 * coat - 3 * x - 6 * hold, cx: 10, cy: 13 });
    pose(arrow, { x: -1.32 * near - 2.25 * pull + 1.55 * hold + .35 * x,
      y: .45 * y - .45 * near + .65 * pull - .55 * hold, sx: 1 + .12 * near + .22 * pull - .31 * hold, sy: 1, cx: 16, cy: 19 });
  };
};

export const UserRoundQuestionMark: Drawing = root => {
  const shoulder = path(root, "M3 21a8 8 0 0 1 11.021-7.408");
  const head = part(root, "circle", { cx: 11, cy: 8, r: 5 });
  const hook = path(root, "M20 17.5c.5-1 2-1 2-2.5a2 2 0 0 0-2-2 2.5 2.5 0 0 0-2 1");
  const dot = path(root, "M19.99 21H20");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const spring = kick(hold, click);
    const tip = h * wave(t, 2.1, -.12) + kick(hold, click, .12);
    const shrug = h * wave(t, 1.05, -.17);
    const dx = x - .95 * near + .85 * tip;
    const dy = .9 * y - .7 * near + 1.45 * hold - .85 * shrug;
    pose(head, { x: dx, y: dy, turn: 6 * tip, cx: 11, cy: 13 });
    pose(shoulder, { x: dx, y: dy, turn: -7 * shrug, sy: 1 + .13 * shrug - .12 * hold, cx: 11, cy: 13 });
    const sway = h * wave(t, 2.1);
    const shift = .48 * x + .6 * tip;
    pose(hook, { x: shift, y: .35 * y - .9 * near + 1.35 * hold - 2.1 * spring - .8 * shrug,
      turn: 13 * near + 24 * sway - 24 * hold + 8 * x, sy: 1 + .17 * near - .18 * hold, sx: 1, cx: 20, cy: 17.5 });
    pose(dot, { x: shift - .55 * sway, y: .35 * y + .75 * hold - 1.18 * spring - .42 * shrug - .31 * near });
  };
};

export const UserRoundShield: Drawing = root => {
  const shoulder = path(root, "M2 21a8 8 0 0 1 8-8");
  const head = path(root, "");
  const shield = path(root, "M22 17.5c0 2.5-1.75 3.75-3.83 4.474a.5.5 0 0 1-.335-.005C15.75 21.25 14 20 14 17.5V14a.5.5 0 0 1 .5-.499c1 0 2.25-.6 3.12-1.36a.6.6 0 0 1 .76-.001c.875.765 2.12 1.36 3.12 1.36a.5.5 0 0 1 .5.5z");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const guard = h * (.5 + .5 * wave(t, 2, -.2)) + hold;
    const duck = h * wave(t, 2, -.3) + hold - kick(hold, click, .11);
    const brace = h * wave(t, 2, -.38) + hold;
    const dx = .64 * x - .86 * near - .58 * duck + .68 * h * wave(t, 1);
    const dy = .55 * y - .54 * near + 1.16 * duck;
    // The tray takes over the open edge of the face as it rises.
    const angle = Math.asin(1.241 / 5) - .2 * near - .29 * guard + .43 * Math.max(0, -duck);
    set(head, { d: `M10 13a5 5 0 1 1 ${5 * Math.cos(angle)} ${5 * Math.sin(angle) - 5}` });
    pose(head, { x: dx, y: dy });
    pose(shoulder, { x: dx, y: dy, sx: 1 + dx / 8 - .1 * brace, sy: 1 - .18 * brace, cx: 10, cy: 13 });
    pose(shield, { x: .56 * x + .14 * near - .36 * guard,
      y: .55 * y - near - 2.4 * guard + (1.03 * near + .38) * kick(hold, click),
      turn: 4 * x - 11 * guard + 5 * h * wave(t, 1), cx: 18, cy: 17 });
  };
};

export const Volume1: Drawing = root => {
  const cone = path(root, "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z");
  const breath = path(root, "M16 9a5 5 0 0 1 0 6");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const puff = h * wave(t, 2.25) + kick(hold, click);
    const swell = h * wave(t, 2.25, -.18) + kick(hold, click, .13);
    const hum = h * wave(t, .75);
    pose(cone, { x: .8 * x + .7 * swell, y: 1.1 * y + .55 * hum,
      sx: 1 + .11 * near + .08 * swell - .09 * hold, sy: 1 + .1 * near + .14 * swell - .27 * hold, turn: 7 * y, cx: 6 });
    const half = 3 + .8 * near + 1.4 * puff - 1.4 * hold;
    const depth = 1 + .63 * near + .56 * puff - .38 * hold;
    const radius = (half * half + depth * depth) / (2 * depth);
    set(breath, { d: `M16 ${12 - half}a${radius} ${radius} 0 0 1 0 ${2 * half}` });
    pose(breath, { x: 1.85 * near + .8 * x + 2.85 * puff - 3.1 * hold + .58 * swell, y: 1.8 * y + .85 * hum });
  };
};

export const Ad: Drawing = root => {
  const board = part(root, "g");
  part(board, "rect", { x: 2, y: 5, width: 20, height: 14, rx: 2 });
  const a = path(board, "M10 13H6M10 15v-4a2 2 0 0 0-4 0v4");
  const d = path(board, "M14 14.5a.5.5 0 0 0 .5.5h1a2.5 2.5 0 0 0 2.5-2.5v-1A2.5 2.5 0 0 0 15.5 9h-1a.5.5 0 0 0-.5.5z");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const shove = h * wave(t, 1.9) + kick(hold, click, .15);
    const hop = h * wave(t, 1.9, -.23) + kick(hold, click);
    const rock = h * wave(t, 1.9, -.12) - kick(hold, click) + kick(hold, click, .14);
    pose(board, { x: .8 * x, y: y - .65 * near + .48 * hop + .9 * hold + .78 * h * wave(t, .95),
      turn: 5 * near + 4 * x + 9 * rock - 8 * hold, sy: 1 - .12 * hold, sx: 1 });
    pose(d, { x: .15 * near + .31 * shove - .55 * hold, y: .85 * hop + .55 * hold,
      sx: 1 + .09 * near + .1 * shove - .13 * hold, sy: 1 - .2 * hold + .09 * shove, cx: 16 });
    pose(a, { x: .4 * hold - .36 * shove, y: -.72 * hop + .52 * hold, sx: 1 - .12 * hold, sy: 1 + .1 * hop - .16 * hold, cx: 8 });
  };
};

export const Ampersand: Drawing = root => {
  const ribbon = path(root, "");
  const bar = path(root, "M16 12h3");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const whip = kick(hold, click);
    const tug = h * wave(t, 1.8) - kick(hold, click, .12);
    const loose = h * wave(t, 1.8, -.15) + whip;
    const knot = h * wave(t, 1.8, -.32) + kick(hold, click, .15);
    const end = 17.5 + 1.65 * near + 1.52 * tug - 3 * hold;
    const level = 12 + 1.3 * loose - .72 * near + 1.3 * hold;
    const base = 20 + 1.65 * loose - 1.7 * hold;
    const r = 3 + .55 * knot - .27 * hold;
    const eye = 10 + .54 * x - 1.08 * tug;
    const tail = 19 + .75 * near + 2.25 * loose - 3.35 * hold;
    pose(root, { x: .85 * x, y: .8 * y, turn: 4 * near + 4 * y - 5 * knot });
    pose(bar, { x: end - 17.5, y: level - 12, turn: 16 * tug, cx: 17.5 });
    set(ribbon, { d: `M${end} ${level}A${end - 9.5} ${base - level} 0 0 1 9.5 ${base}
      a4.5 4.5 0 0 1-4.5-4.5C5 ${base - 10.5} ${eye + r} 11.5 ${eye + r} 7a${r} ${r} 0 0 0 ${-r} ${-r}a${r} ${r} 0 0 0 ${-r} ${r}
      C${eye - r} 10 ${9.5 + loose} ${15.5 + knot} ${tail} ${20 - 1.05 * loose - 1.2 * hold}` });
  };
};

export const Ampersands: Drawing = root => {
  const left = path(root, "");
  const right = path(root, "");
  function stitch(node: SVGPathElement, offset: number, slip: number, curl: number, squeeze: number) {
    const toe = 17 + .72 * slip - .67 * squeeze;
    const top = 8 + .3 * curl + .45 * squeeze;
    set(node, { d: `M${10 + .46 * curl} ${toe - .9 * curl}C5 ${toe - 3} 3 ${top + 2} 3 ${top}
      a2 2 0 0 1 4 0C7 ${top + 2.5} 2 ${toe - 6.5} 2 ${toe - 3}
      c0 1.7 1.3 3 3 3c2.8 0 5-2.2 5-5` });
    pose(node, { x: offset, y: 2 * slip, turn: -5 * curl, cx: 5 });
  }
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const first = kick(hold, click);
    const next = kick(hold, click, .15);
    const drop = h * wave(t, 1.7);
    const follow = h * wave(t, 1.7, -.21);
    pose(root, { x: .85 * x, y: y, turn: 3.5 * x });
    stitch(left, .22 * hold - .28 * near, .62 * near + .9 * drop - 1.65 * next - .54 * hold, follow + next, hold);
    stitch(right, 12 - .22 * near - .26 * hold, -.32 * near + follow - 1.16 * first + .42 * hold, h * wave(t, 1.7, -.37) + first, hold);
  };
};

export const Baseline: Drawing = root => {
  const line = path(root, "");
  const legs = path(root, "");
  const bar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const twang = kick(hold, click);
    const snap = h * wave(t, .875) + twang;
    const left = h * wave(t, 1.75, -.09);
    const right = h * wave(t, 1.75, -.23);
    const hop = kick(hold, click, .12);
    const foot = 16 + .6 * y - .65 * near - .65 * h * (1 - near) - 2.25 * hop + .65 * hold;
    const apex = 12 + 1.85 * x + 1.9 * left;
    const height = 4 + .8 * y - .95 * near + 3.25 * hold - 1.55 * hop + .95 * right;
    const span = 6 + 1.85 * hold + .8 * hop;
    const lx = 12 - span + .7 * x;
    const rx = 12 + span + .7 * x;
    const ly = foot + 1.25 * left;
    const ry = foot + 1.25 * right;
    set(legs, { d: `M${lx} ${ly}L${apex} ${height} ${rx} ${ry}` });
    // Slide the ends along their respective legs to keep the rung attached.
    const tilt = .11 * h * wave(t, 1.75, -.36) + .07 * x;
    const a = 2 / 3 - tilt - .035 * hold;
    const b = 2 / 3 + tilt - .035 * hold;
    set(bar, { d: `M${apex + a * (lx - apex)} ${height + a * (ly - height)}L${apex + b * (rx - apex)} ${height + b * (ry - height)}` });
    const level = 20 + .8 * y + .65 * hold;
    const slack = near * (1 - hold - h) * (1 - Math.abs(twang));
    set(line, { d: `M${4 + x} ${level}Q${12 + x} ${level + 2.8 * (slack - snap)} ${20 + x} ${level}` });
  };
};
