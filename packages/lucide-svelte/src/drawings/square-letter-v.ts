import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// Each edge can give independently without moving the rounded corners.
function square(root: SVGGElement) {
  const rim = path(root, "");
  return (top: number, right: number, bottom: number, left: number, tilt = 0) => {
    set(rim, { d: `M5 ${3 - tilt}Q12 ${3 - 2 * top} 19 ${3 + tilt}
      a2 2 0 0 1 2 2Q${21 + 2 * right} 12 21 19a2 2 0 0 1-2 2
      Q12 ${21 + 2 * bottom} 5 21a2 2 0 0 1-2-2
      Q${3 - 2 * left} 12 3 ${5 - tilt}a2 2 0 0 1 2-2Z` });
  };
}

export const SquareLetterV: Drawing = root => {
  const rim = square(root);
  const beak = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = (t / 1.65) % 1;
    const yawn = (1 - hold) * (pulse(click, 0, .22, .52) + .32 * pulse(click, .5, .65, .9));
    const open = h * pulse(u, 0, .55, .67);
    const gulp = h * pulse(u, .58, .74, .96) + (1 - hold) * pulse(click, .2, .42, .68);
    const stretch = 1.65 * near * (1 - hold) + 2.87 * open - 1.92 * h + 1.45 * yawn;
    const reach = 3 + stretch - .16 * hold;
    const cx = 12 + .94 * x + .67 * h * wave(t, 1.65);
    const tips = 8 + .64 * y - .72 * near + 1.4 * gulp + .85 * open;
    const point = 15.66 + .5 * y + 1.65 * gulp - .85 * open + .72 * hold;
    set(beak, { d: `M${cx - reach} ${tips - .5 * x}L${11.525 + .44 * x} ${point}a.5.5 0 0 0 .95 0L${cx + reach} ${tips + .5 * x}` });
    const puff = .31 * stretch - 1.27 * hold + .75 * h * wave(t, .825, -.08);
    rim(.46 * near + .78 * h * wave(t, 1.65, -.16), puff, 1.18 * gulp - .7 * open, puff);
    pose(root, { turn: 2.6 * x + 4.2 * h * wave(t, 1.65, .05), y: .38 * y - .56 * h * wave(t, 1.65, -.12) });
  };
};

export const SquareLetterY: Drawing = root => {
  const rim = square(root);
  const rails = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const clunk = (1 - hold) * (-pulse(click, 0, .17, .36) + .52 * pulse(click, .31, .46, .72));
    const throwArm = -h * Math.tanh(2 * wave(t, 1.6));
    // The foot travels between stops even when release starts away from the pointer.
    const reach = near * (1 - hold - h);
    const swing = 1.42 * reach * (1 - pulse(click, 0, .17, .76)) + 1.72 * throwArm + 1.55 * hold + 1.8 * clunk;
    const dip = -.7 * h * wave(t, 1.6, -.1) + .43 * hold + .6 * clunk;
    const hinge = 12 + .65 * x + .08 * swing;
    const spread = Math.max(near, h + hold, Math.abs(clunk));
    const height = 12 + .55 * y + .62 * h * wave(t, .8, -.28) - .36 * Math.abs(swing);
    const tip = 8 - .57 * near + .55 * y;
    set(rails, { d: `M${9 + x - 1.14 * spread} ${tip - 1.34 * dip}L${hinge} ${height}L${15 + x + 1.14 * spread} ${tip + 1.34 * dip}M${hinge} ${height}Q${hinge} ${14 + .55 * y} ${12 + swing + .68 * x} ${16 + y + .7 * spread - .3 * hold}` });
    const kick = .51 * swing + .58 * h * wave(t, .8);
    rim(.42 * near, kick, -.73 * hold - .83 * h * wave(t, .8, -.04), -kick, 1.08 * dip);
    pose(root, { turn: 2.6 * x + 4.6 * dip, y: .43 * y });
  };
};

export const SquarePaddingBottom: Drawing = root => {
  const rim = square(root);
  const heels = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = (t / 1.55) % 1;
    const first = pulse(u, .02, .15, .27);
    const second = pulse(u, .27, .39, .61);
    const thump = h * (first + second);
    const jump = (1 - hold) * (pulse(click, 0, .21, .46) + .37 * pulse(click, .43, .61, .86));
    const land = (1 - hold) * pulse(click, .23, .44, .6);
    const rise = near * (1 - hold - jump - land);
    const span = 4 + 1.16 * hold + .43 * thump - .65 * jump;
    const mid = 12 + (1.22 * x + .82 * h * wave(t, 1.55, -.18)) * (1 - .7 * thump - .66 * hold);
    const level = 17 - 2 * rise + .48 * y - .86 * h + 3.25 * thump - 2.88 * jump + .91 * hold;
    const kick = .88 * (rise - h) + .52 * x * (1 - hold - .8 * thump) + .75 * h * (second - first + .89 * wave(t, .775)) * (1 - .68 * thump) - jump;
    set(heels, { d: `M${mid - span} ${level - kick}L${mid + span} ${level + kick}` });
    const boards = h * (pulse(u, .08, .19, .34) + pulse(u, .32, .45, .68) - .66 * pulse(u, .58, .79, 1));
    const sides = .62 * near + .66 * hold + .71 * h * wave(t, .775, -.18) - jump;
    rim(-.8 * boards + .59 * jump, sides, 1.36 * boards + 1.18 * hold + .46 * rise + 1.22 * land, sides);
    pose(root, { turn: 2.65 * x + 3.7 * h * wave(t, 1.55, -.05), y: .41 * y + .47 * boards });
  };
};

export const SquarePaddingHorizontal: Drawing = root => {
  const rim = square(root);
  const left = path(root, "");
  const right = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const swap = (1 - hold) * (-pulse(click, 0, .17, .37) + .47 * pulse(click, .32, .49, .73) - .16 * pulse(click, .68, .8, 1));
    const bow = h * wave(t, 1.75, .16);
    const greet = (near * (1 - hold) - h) * (1 - pulse(click, 0, .21, .88));
    const bend = h * wave(t, 1.75, .02) + .58 * swap + .38 * greet;
    const lean = .68 * near * (1 - hold) + .24 * hold;
    const base = 12 + .6 * y * (1 - hold) + 1.55 * hold;
    const a = 2 * greet + 2.47 * bow + 2.94 * swap;
    const b = -.9 * greet - 2.47 * h * wave(t, 1.75, .1) - 2.79 * swap;
    const l = 7 + lean + .55 * x;
    const r = 17 - lean + .55 * x;
    const len = 4 - .85 * hold;
    const leftHalf = len - .43 * Math.abs(a);
    const rightHalf = len - .43 * Math.abs(b);
    set(left, { d: `M${l + bend} ${base + a - leftHalf}L${l} ${base + a + leftHalf}` });
    set(right, { d: `M${r + bend} ${base + b - rightHalf}L${r} ${base + b + rightHalf}` });
    const walls = .64 * near * (1 - hold) - .32 * hold;
    rim(.48 * near + .44 * h * wave(t, .875) - 1.15 * hold, walls + bend, .76 * hold, walls - bend, -.65 * bend);
    pose(root, { turn: 2.5 * x - 3.3 * bend, y: .47 * y + .53 * h * wave(t, .875, -.22) });
  };
};

export const SquarePaddingLeft: Drawing = root => {
  const rim = square(root);
  const bolt = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = (t / 1.85) % 1;
    const test = pulse(u, 0, .11, .23) - pulse(u, .23, .34, .47) + pulse(u, .47, .88, 1);
    const chatter = h * wave(t, 1.85 / 6) * (.44 + .56 * pulse(u, 0, .26, .57));
    const fly = (1 - hold) * (pulse(click, 0, .16, .38) - .4 * pulse(click, .34, .48, .73));
    const up = 1.91 * (near * (1 - hold) - h) + 2.44 * h * test + .86 * fly - 2.44 * hold;
    const mid = 12 - up + .47 * y;
    const rail = 7 + .79 * near + .58 * x + .54 * chatter + 1.27 * fly - .66 * hold;
    const half = 4 - .64 * hold - .33 * Math.abs(up);
    set(bolt, { d: `M${rail + .69 * chatter} ${mid - half}L${rail} ${mid + half}` });
    rim(.43 * up, -.61 * h * wave(t, .925), -.38 * up, .64 * near + .91 * chatter + .78 * fly);
    pose(root, { turn: 2.7 * x + 3.6 * h * wave(t, .925, .12) + 2.3 * fly, y: .36 * y - .28 * up });
  };
};

export const SquarePaddingRight: Drawing = root => {
  const rim = square(root);
  const carriage = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = (t / 1.65) % 1;
    const type = h * (2 * pulse(u, 0, .71, .86) - 1 + .06 * wave(t, 1.65 / 7));
    const ding = h * pulse(u, .61, .72, .94);
    const rebound = (1 - hold) * pulse(click, 0, .19, .48);
    const quiver = (1 - hold) * pulse(click, .27, .44, .9) * wave(click, .24);
    const lean = near * (1 - hold) - h;
    const rail = 17 + .78 * lean + .32 * x + 1.28 * type + .98 * hold - 4.31 * rebound + .79 * quiver;
    const mid = 12 + .72 * y + 1.18 * h * wave(t, 1.65, -.12);
    const slope = .46 * lean - .66 * h * wave(t, 1.65) * (1 - ding) + .36 * quiver;
    set(carriage, { d: `M${rail + slope} ${mid - 4 - hold}L${rail - slope} ${mid + 4 + hold}` });
    const ring = h * pulse(u, .69, .79, 1) * wave(t, 1.65 / 6, -.23);
    const side = 1.08 * near + .54 * type + .62 * ring + .42 * quiver;
    rim(.69 * type, side, -.71 * type, -.67 * type + .75 * ding + .68 * rebound);
    pose(root, { turn: 2.9 * x + 3.6 * h * wave(t, 1.65, -.24) + 2.8 * ring, y: .46 * y + .49 * h * wave(t, 1.65 / 2) });
  };
};

export const SquarePaddingTop: Drawing = root => {
  const rim = square(root);
  const level = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const rock = (1 - hold) * (-pulse(click, 0, .2, .45) + .54 * pulse(click, .38, .57, .88));
    const look = near * (1 - hold - h);
    const slope = 1.78 * look + .61 * x * (1 - hold) + 2.18 * h * wave(t, 2, .1) + (1.8 + 1.25 * near) * rock;
    const follow = .66 * look + 1.23 * h * wave(t, 2, -.04) + .83 * rock;
    const mid = 12 + .89 * x + .97 * h * wave(t, 2, -.15);
    const height = 7 + (.72 * near + .47 * y) * (1 - hold) + 1.36 * hold + .58 * h * wave(t, 1) + .31 * Math.abs(slope);
    const span = 4 + .36 * near + 1.02 * hold - .17 * Math.abs(slope);
    set(level, { d: `M${mid - span} ${height - slope}L${mid + span} ${height + slope}` });
    rim(.61 * near * (1 - hold) + .56 * Math.abs(rock) - .88 * hold, .4 * near + .39 * follow, .42 * hold - .64 * h * wave(t, 1, -.17), .4 * near - .39 * follow, follow);
    pose(root, { y: .43 * y + .48 * h * wave(t, 1, .09), turn: 2.3 * x + 2.49 * follow });
  };
};

export const SquarePaddingVertical: Drawing = root => {
  const rim = square(root);
  const upper = path(root, "");
  const lower = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = (t / 1.45) % 1;
    const slam = h * pulse(u, .13, .4, .58);
    const recoil = h * pulse(u, .42, .56, .84);
    const fly = (1 - hold) * (pulse(click, 0, .2, .41) - .38 * pulse(click, .37, .54, .82));
    const lean = near * (1 - hold) - h;
    const gap = 5 - 1.68 * lean - 3.27 * hold - 3.19 * slam + .18 * recoil + 1.87 * near * fly;
    const mid = 12 + .41 * y + .45 * h * wave(t, 1.45, -.03);
    const centre = 12 + 1.28 * x;
    const tip = .93 * lean * (1 - fly) + .41 * h * wave(t, 1.45, -.15);
    const span = 4 + 1.14 * hold + .96 * slam;
    set(upper, { d: `M${centre - span} ${mid - gap - tip}L${centre + span} ${mid - gap + tip}` });
    set(lower, { d: `M${centre - span} ${mid + gap + .47 * tip}L${centre + span} ${mid + gap - .47 * tip}` });
    const squeeze = .73 * near + .82 * slam - .96 * recoil + .54 * hold - .54 * fly;
    const flinch = h * wave(t, .725, .08);
    rim(.86 * near - .69 * squeeze + .41 * flinch, squeeze, .86 * near - .69 * squeeze - .41 * flinch, squeeze);
    pose(root, { y: .44 * y + .48 * flinch, turn: 2.86 * x + 3.4 * h * wave(t, 1.45, -.26) });
  };
};

export const TabletSmartphone: Drawing = root => {
  const uncle = path(root, "");
  const phone = part(root, "rect", { rx: 2 });
  const button = path(root, "M7 18h.01");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const lean = h * wave(t, 1.8);
    const copy = h * wave(t, 1.8, -.15);
    const stretch = h * wave(t, .9, -.21);
    const hop = (1 - hold) * (pulse(click, 0, .18, .41) + .31 * pulse(click, .39, .55, .77));
    const stand = (1 - hold) * pulse(click, .09, .29, .58);
    const centre = 7 + .77 * x + .97 * copy + .54 * hop;
    const top = 8 - 1.25 * near * (1 - hold) + .45 * y - 1.15 * copy - .57 * stretch - 1.36 * hop + 3.36 * hold;
    const foot = 22 - 1.43 * near * (1 - hold) - .87 * stretch - 2.07 * hop - .24 * hold;
    const width = 8 + 1.33 * hold - .52 * copy;
    set(phone, { x: centre - width / 2, y: top, width, height: foot - top });
    const blink = h * pulse((t / 1.8) % 1, .32, .39, .47);
    pose(button, { cx: 7, cy: 18, x: centre - 7, y: foot - 22 + .53 * hold, sy: 1 - .73 * blink });
    // The open ends of the tablet withdraw to make room for his nephew.
    const start = 5 + .62 * x - 1.25 * lean;
    const end = 21 + .65 * x - 1.51 * lean + .38 * stand;
    const crown = Math.min(2 + .48 * lean + .29 * y - .47 * stand + 1.17 * hold, top - 3.84);
    const base = 22 - .42 * lean - .35 * near;
    const bend = Math.min(2, top - 3.48 - crown);
    set(uncle, { d: `M${start} ${crown + bend}a2 ${bend} 0 0 1 2 ${-bend}H${end - 2}a2 2 0 0 1 2 2L${21 + .38 * x} ${base - 2}a2 2 0 0 1-2 2H${centre + width / 2 + 3.6}` });
    pose(root, { turn: 2.34 * x - 2.7 * lean + 1.6 * stand, y: .34 * y - .38 * near + .42 * stretch });
  };
};

export const TextAlignJustifyCenter: Drawing = root => {
  const top = path(root, "M3 5h18");
  const middle = path(root, "M3 12h18");
  const stool = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const slide = h * wave(t, 1.9, .15);
    const measure = h * wave(t, .95, -.09);
    const wobble = (1 - hold) * (-pulse(click, 0, .2, .4) + .45 * pulse(click, .35, .53, .77));
    const look = near * (1 - hold - h) * (1 - pulse(click, 0, .23, .84));
    const centre = 12 + 1.04 * look + .36 * x * (1 - hold) * (1 - pulse(click, 0, .2, .87)) + 1.54 * slide + .63 * wobble;
    const span = 5 - 2.48 * hold + .88 * wobble - .52 * Math.abs(slide);
    const height = 19 + y - .69 * near - .93 * measure - .54 * hold + .75 * wobble;
    const rock = .42 * look + .65 * h * wave(t, 1.9, -.08) + .65 * wobble;
    set(stool, { d: `M${centre - span} ${height - rock}L${centre + span} ${height + rock}` });
    pose(middle, { cy: 12, x: -.58 * look - .86 * h * wave(t, 1.9, .07) - .67 * wobble,
      y: .59 * y - .83 * measure + .8 * hold, turn: -3 * x - 3.1 * slide - 3.6 * wobble });
    pose(top, { cy: 5, x: -.43 * look - .8 * h * wave(t, 1.9, -.02) - .62 * wobble,
      y: .49 * y + .75 * near + .8 * measure + .87 * hold, turn: 3.54 * x - 3.37 * h * wave(t, 1.9, -.11) + 2.92 * wobble });
  };
};
