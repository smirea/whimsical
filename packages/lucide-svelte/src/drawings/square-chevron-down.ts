import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function attention(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function frame(root: SVGGElement) {
  return part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
}

export const SquareChevronDown: Drawing = root => {
  const hatch = frame(root);
  const cord = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const loop = attention(over, hold, click);
    const snap = free * pulse(click, 0, .16, .4);
    const rebound = free * (pulse(click, .22, .46, .73) - .34 * pulse(click, .58, .74, 1));
    const swing = loop * wave(t, 1.92);
    const drop = loop * wave(t, .96, -.21);
    const curl = loop * wave(t, .96, -.34);
    const floor = .95 * near + .48 * y + 1.06 * loop * wave(t, .96, -.31) - 2 * hold - snap + rebound;
    set(hatch, { y: 3 - .85 * near, height: 18 + floor + .85 * near });
    pose(root, { x: .7 * x, y: .52 * y, turn: 3 * x + 2.4 * swing });
    const mid = 12 + free * x + 1.85 * swing;
    const point = 14 + free * (1.6 * near + .55 * y) + 1.86 * drop - 2.6 * hold - 4 * snap + 1.5 * rebound;
    const tips = 10 + free * (near + .65 * y) + 1.35 * curl - .55 * hold - 3 * snap + rebound;
    const width = 4 + 1.6 * hold - .55 * drop;
    const tilt = .72 * x * free + loop * wave(t, 1.92, -.11);
    const bend = 1.6 * (drop - curl) + .7 * near * free - snap;
    set(cord, { d: `M${mid-width} ${tips-tilt} Q${mid-width/2} ${(tips-tilt+point)/2+bend} ${mid} ${point} Q${mid+width/2} ${(tips+tilt+point)/2+bend} ${mid+width} ${tips+tilt}` });
  };
};

export const SquareExclamationPoint: Drawing = root => {
  const glass = frame(root);
  const stroke = path(root, "");
  const dot = path(root, "M0 0h.01");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const loop = attention(over, hold, click);
    const fly = free * pulse(click, 0, .15, .39);
    const knock = free * (pulse(click, .23, .39, .59) - .5 * pulse(click, .47, .64, .94));
    const beat = (t / 1.68) % 1;
    const hammer = loop * (pulse(beat, 0, .16, .39) + .85 * pulse(beat, .39, .55, .79));
    const jump = loop * (pulse(beat, .14, .29, .54) + .75 * pulse(beat, .54, .68, 1));
    const shake = loop * wave(t, .42, .07) * (.42 + .58 * jump);
    pose(root, { x: .75 * x, y: .72 * y, turn: 3.6 * near + 1.2 * x + 4 * shake - 6 * fly + 3 * knock });
    set(glass, { y: 3 - .84 * fly, height: 18 + .84 * fly });
    pose(glass, { cx: 3, cy: 3, turn: 1.7 * shake, sy: 1 - .09 * hold, sx: 1 + .035 * hold });
    const foot = 12 + .58 * y * free - 1.78 * jump - 1.6 * fly + .6 * knock - .25 * hold;
    const lean = (2.35 * x + .74 * near) * free + 1.5 * loop * wave(t, .84) - 1.5 * fly;
    set(stroke, { d: `M${12+lean} ${foot-4+1.75*hold+.54*jump-.4*fly} L${12+.35*x*free} ${foot}` });
    pose(dot, { x: 12 + .5 * x * free - 1.9 * fly + 1.2 * knock + .84 * shake,
      y: 16 + .58 * y * free + 1.65 * hammer - .72 * jump - 1.84 * fly + 1.42 * knock - 1.12 * hold });
  };
};

export const SquareLetterS: Drawing = root => {
  const snake = path(root, "");
  const tin = frame(root);
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const loop = attention(over, hold, click);
    const stretch = free * pulse(click, 0, .18, .49);
    const rattle = free * (pulse(click, .2, .36, .57) - .72 * pulse(click, .44, .61, .81) + .3 * pulse(click, .68, .81, 1));
    const nose = loop * wave(t, 1.62);
    const belly = loop * wave(t, 1.62, -.21);
    const tail = loop * wave(t, 1.62, -.41);
    const flick = loop * wave(t, .81, -.19) + 1.5 * rattle;
    const width = .66 * near + .94 * belly - 1.38 * hold + .9 * stretch;
    const lid = .53 * near + 1.34 * stretch + .48 * belly;
    set(tin, { x: 3 - width, width: 18 + 2 * width, y: 3 - lid, height: 18 + lid + .48 * stretch });
    pose(root, { x: .58 * x, y: .72 * y, turn: -2.8 * near + 2.2 * y + 4.2 * tail });
    const top = 8 - free * (near - .55 * y) - .74 * belly + .78 * hold - 1.62 * stretch;
    const bottom = 16 + .78 * nose - .78 * hold + 1.54 * stretch;
    const waist = 12 + .55 * tail;
    const left = 11 + 1.7 * belly + .87 * x * free;
    const right = 13 + 1.7 * tail + .75 * rattle;
    const tip = 14.5 + free * (.92 * near + 1.25 * x) + 1.83 * nose + 1.25 * stretch - .8 * hold;
    set(snake, { d: `M${tip} ${top+.55*nose} Q${(left+tip)/2} ${top} ${left} ${top}
      a2 ${(waist-top)/2} 0 1 0 0 ${waist-top} H${right}
      a2 ${(bottom-waist)/2} 0 1 1 0 ${bottom-waist}
      Q${right-2} ${bottom} ${9+1.4*tail-flick+hold-stretch} ${bottom+.68*flick}` });
  };
};

export const SquareUserRound: Drawing = root => {
  const shoulders = path(root, "");
  const head = part(root, "circle", { r: 4 });
  const print = frame(root);
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const loop = attention(over, hold, click);
    const beat = (t / 2.16) % 1;
    const inhale = loop * (pulse(beat, 0, .23, .47) + .78 * pulse(beat, .27, .44, .54));
    const sneeze = loop * (pulse(beat, .45, .55, .73) + .54 * pulse(beat, .68, .76, .95));
    const hitch = loop * pulse(beat, .23, .34, .47);
    const jolt = loop * (pulse(beat, .53, .62, .75) - .66 * pulse(beat, .73, .83, 1));
    const pop = free * pulse(click, 0, .17, .44);
    const settle = free * (pulse(click, .23, .43, .68) - .45 * pulse(click, .55, .7, 1));
    const lean = .87 * x * free + .84 * loop * wave(t, 2.16, -.35);
    const cx = 12 + 1.55 * lean - .78 * inhale + .76 * sneeze + .92 * hitch - pop;
    const cy = 11 + .53 * y * free - 1.3 * inhale + 2.28 * sneeze + 1.42 * hold - 1.65 * pop + .82 * settle;
    const floor = 21 + .65 * jolt - .88 * hold + 1.47 * free * pulse(click, .09, .3, .62);
    const radius = 6 + .73 * inhale - .72 * sneeze + .65 * hold;
    const shoulderX = 12 + .61 * (cx - 12);
    set(head, { cx, cy });
    set(shoulders, { d: `M${shoulderX+radius} ${floor} a${radius} ${floor-cy-4} 0 0 0 ${-2*radius} 0` });
    const top = 3 - 1.28 * inhale - 1.5 * pop + .76 * sneeze;
    set(print, { y: top, height: floor - top });
    pose(root, { x: .52 * x, y: .64 * y - .45 * near + jolt - .64 * inhale + .33 * sneeze + .94 * hitch, turn: 4.4 * near + 1.5 * x - 5 * inhale + 6 * jolt + 4 * hitch - 5 * pop });
  };
};

export const TableOfContents: Drawing = root => {
  const rows = [0, 1, 2].map(i => ({ i, line: path(root, ""), dot: path(root, "M0 0h.01") }));
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const loop = attention(over, hold, click);
    for (const { i, line, dot } of rows) {
      const beat = (t / 1.86 + 1 - i / 3) % 1;
      const reach = loop * pulse(beat, 0, .23, .65);
      const hop = loop * pulse(beat, .19, .34, .56);
      const push = free * pulse(click, 0, .14 + .04 * i, .37 + .05 * i);
      const ripple = free * (pulse(click, .12 + .09 * i, .29 + .09 * i, .56 + .09 * i) - .5 * pulse(click, .48 + .09 * i, .61 + .09 * i, .82 + .09 * i));
      const trace = loop * wave(beat, 1, -.14);
      const row = 5 + i * 7 + .77 * trace + .8 * y + (i - 1) * (.76 * near - 1.95 * hold);
      const end = row + .56 * y * free - 1.27 * reach + 1.23 * ripple;
      const margin = 21 + 1.23 * x * free + 1.22 * hold - 1.9 * push + .76 * ripple;
      const gap = 5 - 1.75 * reach - 1.24 * hold + .54 * push;
      set(line, { d: `M${3+.64*x+3.32*reach+1.54*hold-1.15*push} ${row} Q10 ${row+2.32*reach-2*ripple} ${margin-gap} ${end}` });
      pose(dot, { x: margin, y: end - 2.28 * hop - 1.35 * push + .65 * ripple });
    }
  };
};

export const TextAlignJustify: Drawing = root => {
  const choir = [0, 1, 2].map(() => path(root, ""));
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const loop = attention(over, hold, click);
    const beat = (t / 2.08) % 1;
    const snap = free * pulse(click, 0, .15, .37);
    for (const [i, line] of choir.entries()) {
      const short = loop * (i === 1 ? pulse(beat, 0, .16, .36) : i === 2 ? pulse(beat, .31, .48, .65) : pulse(beat, .62, .8, 1));
      const breath = loop * wave(t, 1.04, .18 * i - .18);
      const hum = free * wave(click, .33, -.08 * i) * pulse(click, .08, .29, 1);
      const middle = 12 + 1.37 * x + .8 * breath;
      const row = 5 + i * 7 + 1.06 * y + (i - 1) * (1.02 * near - 3 * hold) + breath;
      const span = 9 - 3.24 * short - 3.1 * hold + 1.32 * snap + .44 * hum;
      const bend = free * (1.54 * near + 2 * y) + 2.4 * breath + 2.64 * hum;
      const tilt = x * free * 1.13 + 1.12 * short;
      set(line, { d: `M${middle-span} ${row-tilt} Q${middle} ${row+bend} ${middle+span} ${row+tilt}` });
    }
  };
};

export const UserQuestionMark: Drawing = root => {
  const shoulder = path(root, "");
  const head = part(root, "circle", { r: 4 });
  const hook = path(root, "");
  const dot = path(root, "M0 0h.01");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const loop = attention(over, hold, click);
    const uncurl = loop * wave(t, 1.88, -.17);
    const bob = loop * wave(t, .94, -.24);
    const shrug = loop * wave(t, 1.88, -.36);
    const spring = free * pulse(click, 0, .16, .39);
    const pop = free * (pulse(click, .09, .28, .52) - .52 * pulse(click, .4, .57, .87));
    const nod = free * pulse(click, .48, .69, 1);
    const cx = 11 + free * (1.44 * near + .94 * x) - 1.78 * shrug - hold - 1.45 * spring + .85 * nod;
    const cy = 7 + .94 * y + .55 * near - .72 * uncurl + .92 * hold - .98 * spring;
    set(head, { cx, cy });
    const seam = Math.max(cy + 7.48, 15 + .6 * y - 1.33 * shrug + .92 * hold + .82 * pop);
    set(shoulder, { d: `M${13.15+.65*x-1.3*hold-.32*shrug-.43*near} ${seam} H${8+.86*x-.97*shrug} a4 4 0 0 0-4 4 V${21+.6*y+.65*pop}` });
    const lift = 1.62 * uncurl + 2.56 * spring - .65 * pop - hold;
    const length = .8 * uncurl + 1.22 * spring - .64 * hold;
    const end = 17.5 + length;
    set(hook, { d: `M17 14 a2.5 2.5 0 0 1 2-1 a2 2 0 0 1 2 2 C21 16.5 19.5 ${end-1} 19 ${end}` });
    const mx = .68 * x - 1.64 * hold + .73 * bob + 1.4 * spring + .52 * near + .38 * uncurl;
    const my = .68 * y - lift;
    pose(hook, { x: mx, y: my, cx: 19, cy: 15, turn: 15 * uncurl - 27 * hold - 9 * spring });
    pose(dot, { x: 18.988 + mx + 1.12 * hold - .74 * uncurl, y: my + end + 3.5 + .47 * bob - .56 * pop });
  };
};

export const UserRoundGroup: Drawing = root => {
  const front = path(root, "");
  const writer = part(root, "circle", { r: 3 });
  const readers = [-1, 1].map(side => ({
    side,
    head: part(root, "circle", { r: 2.5 }),
    shoulder: path(root, side < 0 ? "M7.507 7.632A3.5 3.5 0 0 0 2 10.5" : "M22 10.5a3.5 3.5 0 0 0-5.507-2.868"),
  }));
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const loop = attention(over, hold, click);
    const split = free * pulse(click, 0, .15, .4);
    const rise = free * pulse(click, .06, .26, .52);
    const land = free * (pulse(click, .34, .53, .75) - .35 * pulse(click, .64, .79, 1));
    const read = loop * wave(t, 2.12);
    const duck = loop * wave(t, 1.06, -.22);
    const cx = 12 + .64 * x - 1.38 * read;
    const cy = 13 + .65 * y + 1.04 * near + .65 * duck + 1.52 * hold - 1.8 * rise + .78 * land;
    const base = 21 + .52 * y + .92 * loop * wave(t, 1.06, -.41) + .56 * land;
    set(writer, { cx, cy });
    set(front, { d: `M${cx+5} ${base} a5 ${base-cy-3} 0 0 0-10 0` });
    for (const { side, head, shoulder } of readers) {
      const peek = (loop + side * read) / 2;
      const shuffle = loop * wave(t, 2.12, -.07);
      const dx = 1.14 * x * free + side * (1.3 * split - 1.63 * peek - .45 * hold - .33 * land);
      const dy = .96 * y + 1.28 * hold + .46 * peek + .69 * side * loop * wave(t, 2.12, .18) - .83 * split + .52 * land;
      const center = 12 + side * 6.5;
      set(head, { cx: center + dx, cy: 4.5 + dy });
      pose(shoulder, { x: dx, y: dy, cx: center, cy: 7, turn: 7 * x - 19 * shuffle + side * (8 * hold - 13 * split) });
    }
  };
};

export const UserRoundKey: Drawing = root => {
  const keeper = part(root, "g");
  path(keeper, "M2 21a8 8 0 0 1 12.868-6.349");
  const head = part(keeper, "circle", { r: 5 });
  const key = part(root, "g");
  path(key, "M19 11v6");
  const tooth = path(key, "");
  part(key, "circle", { cx: 19, cy: 19, r: 2 });
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const loop = attention(over, hold, click);
    const twirl = loop * wave(t, 1.72, -.09);
    const flick = loop * wave(t, .86, -.34);
    const count = loop * wave(t, .86, -.12);
    const whirl = free * pulse(click, 0, .19, .47);
    const check = free * pulse(click, .09, .29, .56);
    const swing = free * (pulse(click, .32, .52, .7) - .56 * pulse(click, .59, .74, 1));
    const dip = .83 * y + .83 * count + .72 * hold - .93 * check;
    pose(keeper, { x: .72 * x - .64 * near - 1.68 * hold - .93 * whirl - .46 * twirl, y: dip, turn: -3.8 * near + 3.65 * twirl + 5 * check, cx: 10, cy: 13 });
    set(head, { cx: 10 + .72 * x + .92 * count + 1.67 * check, cy: 8 + .41 * count + .74 * hold });
    const turn = free * (9 * near + 13 * x) + 8 * loop + 22 * twirl - 8 * hold + 45 * whirl - 10 * swing;
    pose(key, { cx: 19, cy: 19, turn, x: .52 * x + .26 * y - .88 * twirl - 1.2 * hold - 1.12 * whirl,
      y: .92 * y - .78 * near + .86 * flick - .45 * hold + .24 * whirl + .92 * swing });
    set(tooth, { d: `M19 13 l${2+.87*flick+.84*whirl} ${.76*twirl-.87*whirl+.45*swing}` });
  };
};

export const UserRoundStethoscope: Drawing = root => {
  const head = part(root, "circle", { r: 5 });
  const shoulders = path(root, "");
  const tube = path(root, "");
  const bell = part(root, "g");
  const cord = path(bell, "");
  const rim = path(bell, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const loop = attention(over, hold, click);
    const pendulum = loop * wave(t, 2.24);
    const listen = loop * wave(t, 2.24, -.14);
    const lift = loop * wave(t, 1.12, -.11);
    const bounce = free * pulse(click, 0, .14, .38);
    const up = free * pulse(click, .05, .23, .5);
    const echo = free * (pulse(click, .24, .43, .66) - .44 * pulse(click, .54, .72, 1));
    const rise = .64 * near + .72 * listen + .65 * lift - 1.02 * hold + 1.45 * up - .65 * echo;
    pose(root, { x: .82 * x, y: .95 * y, turn: 3.6 * near + 2.5 * listen - 4 * up });
    set(head, { cx: 12 + .83 * x + 1.76 * listen - .86 * up, cy: 8 - rise + .86 * hold });
    const sway = 1.22 * x * free + 1.92 * pendulum - 1.65 * bounce + .79 * echo;
    const span = 8 + .18 * sway * sway;
    set(shoulders, { d: `M${12+span} 21 a${span} ${8+rise} 0 0 0${-2*span} 0` });
    // The two cords start on the changing ellipse at x=8 and x=14.
    const left = 21 - Math.sqrt(1 - (4 / span) ** 2) * (8 + rise);
    const right = 21 - Math.sqrt(1 - (2 / span) ** 2) * (8 + rise);
    const tip = sway * (.44 + .08 * sway);
    set(tube, { d: `M8 ${left} l${tip} ${4.92+.45*lift+.42*bounce+.72*echo-.78*hold+.48*near}` });
    const length = 5.242 + .36 * near - .69 * lift - .45 * bounce + .56 * echo + .93 * hold;
    const height = 2.5 - 1.42 * hold + .41 * bounce;
    pose(bell, { cx: 14, cy: right, turn: -sway * (3.73 - .5 * sway) });
    set(cord, { d: `M14 ${right} v${length}` });
    set(rim, { d: `M${12-.43*hold} ${right+length+height} a${2+.43*hold} ${height} 0 0 1 ${4+.86*hold} 0` });
  };
};
