import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const HdmiPort: Drawing = root => {
  const shell = path(root, "");
  const slot = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const chew = h * wave(t, 2.1);
    const shrug = h * wave(t, 1.05, -.12);
    const gulp = h * wave(t, 2.1, -.29);
    const yawn = (1 - hold) * (pulse(click, 0, .17, .43) + .32 * pulse(click, .47, .64, .92));
    const drop = (1 - hold) * pulse(click, .08, .31, .63);
    const mid = 12 + .7 * y + .95 * gulp + .42 * drop;
    const top = mid - 4 - .95 * near + 1.4 * hold - .9 * yawn - .65 * shrug;
    const jaw = mid + 4 + .89 * near - 1.29 * hold + .76 * drop;
    const shoulder = jaw - 2 - .68 * shrug + .6 * hold;
    const side = .73 * x - .17 * chew;
    pose(shell, { x: side, sx: 1 + .012 * near - .108 * hold + .026 * shrug, sy: 1 });
    set(shell, { d: `M22 ${top + 1}a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1V${shoulder - 1}a1 1 0 0 0 1 1h.5C5.4 ${shoulder} 5 ${jaw} 7 ${jaw}h10C19 ${jaw} 18.6 ${shoulder} 20.5 ${shoulder}h.5a1 1 0 0 0 1-1Z` });
    const mouth = side + 12 + .49 * x + 1.35 * chew;
    const half = 4 + 1.05 * near - 2.35 * hold + .98 * yawn - .93 * chew * chew - .35 * shrug;
    set(slot, { d: `M${mouth - half} ${mid - .3 * near + .3 * hold}h${2 * half}` });
  };
};

export const HousePlusCenter: Drawing = root => {
  const house = path(root, "");
  const lamp = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const reach = h * wave(t, 1.85);
    const rise = h * wave(t, 1.85, -.28);
    const rafters = h * wave(t, .925, -.19);
    const bloom = (1 - hold) * (pulse(click, 0, .16, .46) + .3 * pulse(click, .45, .61, .91));
    const bounce = (1 - hold) * (pulse(click, .07, .26, .5) - .46 * pulse(click, .48, .63, .88));
    const peak = 12 + 1.5 * x + 1.15 * reach;
    const height = 2.472 - .78 * near + .48 * y - .88 * rise + 2.35 * hold - .65 * bounce;
    const eave = 10 - .68 * near + .55 * y - 1.32 * rafters + 1.25 * hold - 1.18 * bounce;
    pose(house, { sx: 1 + .053 * near - .15 * hold + .068 * rise, sy: 1, x: .58 * x + .58 * reach, y: -.55 * rafters });
    set(house, { d: `M3 ${eave}a2 2 0 0 1 .709-1.528L${peak - 1.291} ${height}a2 2 0 0 1 2.582 0L20.291 ${eave - 1.528}A2 2 0 0 1 21 ${eave}V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z` });
    const cx = 12 + 1.19 * x + .68 * reach;
    const cy = 13 + .67 * y - .52 * near - .72 * rise - .46 * rafters + 1.13 * hold - .48 * bounce;
    const wide = 3 + 1.03 * near + 1.55 * reach - 1.52 * hold + 1.64 * bloom;
    const tall = 3 + .95 * near + 1.38 * rise - 1.48 * hold + 1.48 * bloom;
    set(lamp, { d: `M${cx} ${cy - tall}v${2 * tall}M${cx - wide} ${cy}h${2 * wide}` });
  };
};

export const IndianRupee: Drawing = root => {
  const shelves = path(root, "");
  const bowl = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const sway = h * wave(t, 1.8, -.17);
    const step = h * wave(t, 1.8, -.33);
    const kick = (1 - hold) * (pulse(click, 0, .19, .44) + .29 * pulse(click, .52, .67, .94));
    const rattle = (1 - hold) * (pulse(click, .06, .26, .44) - .7 * pulse(click, .41, .54, .75));
    const tilt = .57 * x + .73 * h * wave(t, .9) + .87 * rattle;
    const cx = 12 + x + 1.34 * sway;
    const top = 4 - .94 * near + .61 * y + 1.92 * hold - .46 * sway;
    const mid = 8 + .44 * near + .61 * y + .36 * hold - .46 * sway;
    const pivot = 6 + .55 * x + 1.04 * step + hold;
    const knee = 12 + .7 * y + .47 * near + .76 * sway + .86 * hold;
    const heel = 14 + .62 * x + 2.86 * step - 2.35 * hold + 4.27 * kick;
    set(shelves, { d: `M${cx - 6} ${top - tilt}l12 ${2 * tilt}M${cx - 6} ${mid + .62 * tilt}l12 ${-1.24 * tilt}` });
    // Meet the tilted top shelf a third of the way along its length.
    set(bowl, { d: `M${heel} ${20 + .54 * y - .95 * step - 1.3 * hold - 2.48 * kick}L${pivot} ${knee}H${cx - 2}C${cx + 3.333} ${knee} ${cx + 3.333} ${top} ${cx - 2} ${top - tilt / 3}` });
  };
};

export const JapaneseYen: Drawing = root => {
  const crane = path(root, "");
  const ladder = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const flap = h * wave(t, 2.2);
    const dip = h * wave(t, 1.1, -.21);
    const slide = h * wave(t, 1.1, .07);
    const open = (1 - hold) * (pulse(click, 0, .17, .48) + .35 * pulse(click, .45, .6, .86));
    const clack = (1 - hold) * (pulse(click, .06, .23, .39) - .65 * pulse(click, .36, .5, .72));
    const joint = 12 + 1.25 * x + .67 * slide;
    const fork = 12 - 1.07 * near + .54 * y + 1.06 * dip + 1.04 * hold;
    const span = 6 + 1.36 * near + 1.35 * flap - 1.66 * hold + 1.95 * open;
    const tip = 4 - 1.16 * near + .53 * y + 1.18 * flap + 2.18 * hold + .79 * open;
    const lean = .92 * x + .62 * slide;
    const rung = .48 * y + 1.52 * slide + 1.5 * clack;
    set(crane, { d: `M${joint - span} ${tip - lean}L${joint} ${fork}L${joint + span} ${tip + lean}M${joint} ${fork}V${fork + 8 - .84 * hold - .51 * dip}` });
    set(ladder, { d: `M${joint - 4 + rung} ${fork + 1}h8M${joint - 4 - rung} ${fork + 5 - .33 * hold}h8` });
  };
};

export const KazakhTenge: Drawing = root => {
  const hats = path(root, "");
  const pole = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const wind = h * wave(t, 1.95);
    const flutter = h * wave(t, .975, .06);
    const bow = h * wave(t, 1.95, -.22);
    const toss = (1 - hold) * (pulse(click, 0, .2, .48) + .35 * pulse(click, .51, .66, .94));
    const snap = (1 - hold) * pulse(click, .08, .28, .56);
    const tip = .52 * x + .87 * flutter - .8 * toss;
    const crown = 12 + 1.45 * x + 2.23 * wind;
    const joint = 12 + .83 * x + 1.48 * bow + 1.2 * hold;
    const upper = 4 - 1.24 * near + .59 * y + 3 * hold - .65 * wind - 1.25 * toss;
    const lower = 8 + .44 * near + .59 * y + 2.04 * hold - .9 * bow - .73 * snap;
    const bend = 1.93 * x + 4.4 * bow + 4.83 * hold;
    set(hats, { d: `M${crown - 6} ${upper - tip}l12 ${2 * tip}M${joint - 6} ${lower + .61 * tip}l12 ${-1.22 * tip}` });
    set(pole, { d: `M${joint} ${lower}Q${12 + bend * (1 - snap)} 14 12 ${20 + .45 * y - .53 * wind}` });
  };
};

export const LaptopMinimalCheck: Drawing = root => {
  const screen = path(root, "");
  const check = path(root, "");
  const base = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const trace = h * wave(t, 2.05);
    const rock = h * wave(t, 2.05, -.21);
    const slide = h * wave(t, 1.025, -.08);
    const hop = (1 - hold) * (pulse(click, 0, .16, .37) + .43 * pulse(click, .37, .52, .73));
    const lift = (1 - hold) * (pulse(click, .04, .27, .49) - .4 * pulse(click, .48, .61, .84));
    const cx = 12 + .77 * x + .64 * rock;
    const bottom = 16 + .61 * y + .84 * slide + .46 * hold - .4 * lift;
    const top = 4 + .65 * y - 1.12 * near + 1.37 * rock + 3.65 * hold - 1.14 * lift;
    const inset = .65 * near + 1.16 * rock + 1.56 * hold - 1.12 * lift;
    const left = cx - 9 + inset;
    const right = cx + 9 - inset;
    set(screen, { d: `M${left + 2} ${top}H${right - 2}q2 0 2 2L${cx + 9} ${bottom - 2}q0 2-2 2h-14q-2 0-2-2L${left} ${top + 2}q0-2 2-2Z` });
    const nib = cx - 1 + .49 * x - .33 * trace - .54 * rock;
    const joint = (top + bottom) / 2 + 2 + .38 * near - .92 * hold - 1.2 * hop;
    const short = 2 + .63 * near + .82 * h * wave(t, 2.05, .2) - .98 * hold;
    const long = 4 + .76 * near + 1.14 * trace - 1.4 * hold;
    set(check, { d: `M${nib - short} ${joint - short}L${nib} ${joint}l${long} ${-long + .56 * rock + .36 * hop}` });
    set(base, { d: `M${2 + .55 * x - 1.19 * slide + 1.25 * hold} ${bottom + 4 + .39 * near - .55 * hold}h${20 - 2.5 * hold}` });
  };
};

function panel(root: SVGGElement) {
  const box = part(root, "rect", { rx: 1 });
  return (x: number, y: number, width = 7, height = 7) => set(box, { x, y, width, height });
}

export const LayoutArrowDown: Drawing = root => {
  const sky = panel(root);
  const sea = panel(root);
  const rope = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const pull = h * wave(t, 1.75);
    const fall = h * wave(t, 1.75, -.16);
    const shuffle = h * wave(t, .875, -.13);
    const drop = (1 - hold) * (pulse(click, 0, .15, .38) + .28 * pulse(click, .45, .59, .82));
    const bounce = (1 - hold) * (pulse(click, .06, .24, .43) - .76 * pulse(click, .41, .56, .83));
    const skip = (1 - hold) * pulse(click, .17, .35, .62);
    const line = 18 + .95 * x - .84 * near + .65 * shuffle + 1.28 * drop;
    const end = 21 + .56 * near + .44 * y + 1.22 * pull - 3.1 * hold + 1.14 * drop;
    const start = 3 + 1.56 * near + .71 * y + 2.06 * pull + 2.26 * hold + 2.5 * drop;
    const head = 3 + .62 * near - .83 * hold;
    set(rope, { d: `M${line} ${start}V${end}m${-head} ${-head}l${head} ${head}l${head} ${-head}` });
    const left = 3 + .69 * x - .47 * near;
    const ceiling = 3 + .79 * near + .56 * y + 1.48 * fall + 1.65 * hold + 1.3 * bounce;
    const height = 7 - .82 * near - .65 * hold - .67 * fall - .67 * bounce;
    sky(left - .47 * pull, ceiling, 7 + .63 * pull, height);
    sea(left + 1.18 * shuffle, 14 + .58 * y + .77 * fall - .49 * hold + .65 * bounce + .88 * skip, 7 - .66 * shuffle, 7 - .72 * hold);
  };
};

export const LayoutArrowRight: Drawing = root => {
  const first = panel(root);
  const buns = panel(root);
  const arrow = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const run = h * wave(t, 1.65);
    const push = h * wave(t, 1.65, -.12);
    const shove = h * wave(t, 1.65, -.25);
    const bump = h * wave(t, .825, -.24);
    const dart = (1 - hold) * (pulse(click, 0, .14, .38) + .24 * pulse(click, .43, .57, .77));
    const scoot = (1 - hold) * (pulse(click, .03, .21, .44) - .43 * pulse(click, .4, .55, .8));
    const coast = (1 - hold) * pulse(click, .15, .35, .63);
    const start = 3 + 1.28 * near + .74 * x + 2.55 * run + 1.35 * hold + 2.64 * dart;
    const tip = 21 + .68 * near + .46 * x + 1.09 * run - 4.18 * hold + 1.1 * dart;
    const line = 18 + .97 * y + .56 * near - .69 * bump;
    const depth = 3 + 1.32 * near + .72 * run - 1.16 * hold;
    const wing = 3 + .39 * near + .83 * dart;
    set(arrow, { d: `M${start} ${line}H${tip}m${-depth} ${-wing}l${depth} ${wing}l${-depth} ${wing}` });
    const tray = 3 + .56 * x + .81 * near + 1.6 * push - 1.62 * hold + 2.09 * scoot;
    const top = 3 + .74 * y - .54 * near;
    const width = 7 - .78 * near - .83 * push - .86 * hold - .87 * scoot;
    first(tray, top - .68 * bump, width, 7 + .42 * bump);
    buns(tray + width + 4 + .35 * near + .66 * (shove - push) - .88 * hold + .94 * coast, top + .9 * bump, 7 - .87 * hold, 7 - .62 * bump);
  };
};

export const LayoutPanelTop: Drawing = root => {
  const cloth = path(root, "");
  const left = panel(root);
  const right = panel(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const gust = h * wave(t, 2.25);
    const tug = h * wave(t, 1.125, -.14);
    const jostle = h * wave(t, 2.25, -.19);
    const taut = (1 - hold) * (pulse(click, 0, .18, .47) + .24 * pulse(click, .45, .61, .84));
    const parting = (1 - hold) * (pulse(click, .07, .27, .54) - .35 * pulse(click, .51, .66, .9));
    const span = 8 + 1.1 * near - 1.55 * hold + .69 * tug + .83 * taut;
    const top = 3 + .64 * y - .62 * near + .82 * gust + 2.68 * hold - .71 * taut;
    const arch = 1.37 * near + 2.05 * tug - 1.37 * hold - 1.37 * taut;
    const edge = top + 7 - 1.43 * hold;
    pose(cloth, { x: .66 * x + .68 * jostle, turn: 4.55 * x + 3.54 * gust, cy: 7 });
    set(cloth, { d: `M${12 - span} ${top}q${span} ${-arch} ${2 * span} 0a1 1 0 0 1 1 1V${edge - 1}a1 1 0 0 1-1 1q${-span} ${-arch} ${-2 * span} 0a1 1 0 0 1-1-1V${top + 1}a1 1 0 0 1 1-1Z` });
    const center = 12 + .57 * x + 1.14 * jostle;
    const gap = 2 + .36 * near - .55 * hold + .87 * parting + .4 * tug;
    const floor = 14 + .38 * near + .65 * y + .72 * gust + .8 * hold;
    const width = 7 - .87 * hold;
    left(center - gap - width, floor - .68 * x - .82 * jostle, width, 7 + .67 * jostle - .73 * hold);
    right(center + gap, floor + .68 * x + .82 * jostle, width, 7 - .67 * jostle - .73 * hold);
  };
};

export const LetterS: Drawing = root => {
  const eel = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const nose = h * wave(t, 1.9);
    const neck = h * wave(t, 1.9, -.16);
    const waist = h * wave(t, 1.9, -.34);
    const hip = h * wave(t, 1.9, -.51);
    const flick = h * wave(t, 1.9, -.69);
    const stretch = (1 - hold) * (pulse(click, 0, .17, .42) + .29 * pulse(click, .46, .62, .89));
    const whip = (1 - hold) * (pulse(click, .05, .28, .48) - .53 * pulse(click, .45, .61, .87));
    pose(eel, { x: .93 * x, y: .75 * y });
    const upper = 10 + .52 * x + 2.1 * neck - 1.12 * near + 1.92 * hold - 1.15 * stretch;
    const lower = 14 + 2.28 * hip + .92 * near - 1.88 * hold + 1.31 * stretch;
    const mid = 12 + 1.21 * waist;
    const top = 4 - .6 * near + .96 * nose + 2.1 * hold - .97 * stretch;
    const bottom = 20 + .89 * flick - 1.96 * hold + .93 * stretch;
    const head = 17 + .22 * x + 1.6 * nose - 2.54 * hold + 1.43 * stretch;
    const tail = 6 + .16 * x - .95 * near + 1.43 * flick + 2.94 * hold - 1.96 * whip;
    const curl = 2.32 * near - .54 * y + 2.17 * flick - .89 * hold + 2.69 * whip;
    const spine = 10 + 2 * waist;
    const radius = 4 + .68 * near - hold + .51 * waist;
    const left = (upper + spine) / 2 - radius;
    const right = (lower + spine + 4) / 2 + radius;
    // Quarter-circle handles keep Lucide's round bends when the ripple subsides.
    const handle = .5523 * radius;
    const first = (mid - top) * .27615;
    const last = (bottom - mid) * .27615;
    set(eel, { d: `M${head} ${top + 2.07 * nose + .92 * near}Q${head - 1} ${top} ${upper} ${top}
      C${upper - handle} ${top} ${left} ${(top + mid) / 2 - first} ${left} ${(top + mid) / 2}
      S${spine - handle} ${mid} ${spine} ${mid}h4
      C${spine + 4 + handle} ${mid} ${right} ${(mid + bottom) / 2 - last} ${right} ${(mid + bottom) / 2}
      S${lower + handle} ${bottom} ${lower} ${bottom}Q${tail + 1} ${bottom} ${tail} ${bottom - curl}` });
  };
};
