import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// The ends of the lid and the tops of the walls share the same slope.
function tin(root: SVGGElement) {
  const lid = part(root, "ellipse", { cx: 12, cy: 5, rx: 9 });
  const walls = path(root, "");
  const band = path(root, "");
  return (lift: number, tilt: number, depth: number, bottom: number, foot: number, edge: number, seam: string) => {
    set(lid, { ry: depth, transform: `matrix(1 ${tilt / 9} 0 1 0 ${-lift - tilt * 4 / 3})` });
    set(walls, { d: `M21 ${edge}V${5 - lift + tilt}M3 ${5 - lift - tilt}V${bottom}a9 3 0 0 0 ${foot} ${3 * Math.sqrt(1 - ((foot - 9) / 9) ** 2)}` });
    set(band, { d: seam });
  };
}

export const DatabaseBackup: Drawing = root => {
  const stack = tin(root);
  const coil = part(root, "g");
  const corner = path(coil, "M12 12v4h4");
  const spring = path(coil, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const pull = h * wave(t, 2.1);
    const tail = h * wave(t, 2.1, -.15);
    const spin = free * (pulse(click, 0, .2, .56) - .38 * pulse(click, .46, .65, .98));
    const hop = free * (pulse(click, .07, .31, .58) - .4 * pulse(click, .54, .71, 1));
    const angle = -16 * near + 11 * x - 8 * y - 34 * pull - 39 * hold + 57 * spin;
    // A keyboard release also needs room above the turning corner.
    const room = Math.max(near, h, Math.abs(spin), hold);
    const tuck = .085 * room + .155 * hold + .06 * tail - .08 * spin;
    pose(coil, { cx: 17, cy: 17, turn: angle, sx: 1 - tuck, x: .65 * x, y: .7 * y });
    pose(corner, { cx: 12, cy: 16, turn: -12 * pull + 9 * tail + 9 * spin });
    set(spring, { d: `M${13 + .8 * (tail - pull)} ${20 + .9 * (tail - pull)}a5 5 0 0 0 ${9 - .8 * (tail - pull)} ${-3 - .9 * (tail - pull)} 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L12 16` });
    const breath = h * wave(t, 1.05, -.13);
    stack(.45 * room - .53 * y + .76 * breath + 1.45 * hop - hold, .82 * x + .42 * tail,
      3 - .35 * room - .55 * hold, 19 + .55 * y + .68 * tail - .65 * hold,
      6.47 - 1.35 * room + .55 * x - .55 * pull - 1.2 * spin, 9.3 - .8 * room + .5 * y - .5 * breath,
      `M3 ${12 + .6 * y - .93 * tail + hold}a9 3 0 0 0 ${5 - 1.15 * room + .5 * x - .5 * pull - .8 * spin} 2.69`);
  };
}

export const DatabaseCheck: Drawing = root => {
  const stack = tin(root);
  const chalk = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const down = h * wave(t, 1.86, .12);
    const settle = h * wave(t, 1.86, -.04);
    const kick = h * wave(t, 1.86, -.26);
    const flick = free * (pulse(click, 0, .17, .47) - .3 * pulse(click, .43, .6, .88));
    const bounce = free * (pulse(click, .05, .29, .56) - .45 * pulse(click, .5, .69, 1));
    const heel = 18 + .92 * x + .44 * settle - .56 * hold;
    const low = 21 + .71 * y - .91 * hold + .36 * down;
    const tip = low - 4 - .71 * near - 1.38 * kick - 2.13 * flick + .25 * y + 1.3 * hold;
    const toe = 22 + .65 * x - .41 * near - .53 * kick - .51 * hold + .32 * flick;
    const band = 12 - .54 * near + .45 * y + 1.06 * settle - .75 * flick + .6 * hold;
    // Raise the right end ahead of the long chalk stroke.
    const right = Math.min(band, tip - 4.42 + .48 * (toe - 22));
    const curve = 3 - .55 * near - .47 * kick - .64 * hold;
    const middle = (band + right) / 2 + curve;
    stack(.48 * near - .65 * y - 1.06 * down - 2.3 * hold + 1.6 * bounce,
      .92 * x + .88 * kick + .56 * h * wave(t, .93, .05),
      3 - .42 * near - .82 * hold, 19 + .84 * h * wave(t, 1.86, -.18) + .53 * y - 1.45 * hold,
      10.318 - 1.44 * near + .88 * x - .64 * settle - hold, right + 1.127 - .68 * near,
      `M3 ${band}C3 ${band + .552 * curve} 7.03 ${middle} 12 ${middle}S21 ${right + .552 * curve} 21 ${right}`);
    set(chalk, { d: `M${heel - 2 - .5 * near + .4 * hold} ${low - 2 + .45 * kick}L${heel} ${low}L${toe} ${tip}` });
  };
}

export const DatabaseZap: Drawing = root => {
  const stack = tin(root);
  const eel = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const dart = h * wave(t, 1.52);
    const jolt = h * wave(t, .38, .07);
    const crack = free * (pulse(click, 0, .15, .39) + .53 * pulse(click, .39, .51, .76));
    const rattle = free * pulse(click, .02, .21, .96) * wave(click, .35, -.27);
    const leap = h * wave(t, .76, -.14) + .28 * jolt + 1.6 * rattle;
    const ripple = h * wave(t, .76, -.28);
    const dx = .92 * x - .62 * near + .77 * jolt - crack - .75 * hold;
    const dy = .83 * y + 1.1 * dart - .25 * jolt - .48 * hold;
    const reach = 5 + .38 * near + .58 * ripple + 1.52 * crack - 2.05 * hold;
    set(eel, { d: `M${21 + dx - .55 * jolt} ${17 + dy - reach}L${18 + dx} ${17 + dy}h${4 + .55 * crack}L${19 + dx - .7 * dart} ${17 + dy + reach}` });
    stack(.53 * near - .61 * y + leap - 2.5 * hold, .85 * x + .61 * jolt - .65 * crack,
      3 - .4 * near - .95 * hold, 19 + .6 * y + .52 * dart - .86 * hold,
      12 + dx - .89 * near - .66 * dart, 8 + dy - .4 * near - .75 * ripple - 1.38 * crack + 1.25 * hold,
      `M3 ${12 + .68 * y - ripple + hold}a9 ${3 + .43 * jolt} 0 0 0 ${11.59 + dx - .9 * near} ${2.87 + .8 * ripple}`);
  };
}

export const EyeClosed: Drawing = root => {
  const lid = path(root, "");
  const lashes = [-6.274, -2.278, 2.278, 6.274].map(offset => ({ offset, line: path(root, "") }));
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const flutter = h * (.92 * wave(t, 2.32) + .48 * wave(t, 1.16, -.16));
    const sag = free * (pulse(click, .12, .39, .73) - .32 * pulse(click, .71, .82, 1));
    const depth = 7 - .87 * near - 3.52 * hold - flutter + 1.52 * sag;
    const corner = 8 + 1.2 * y + .54 * near + 1.9 * hold - .55 * h * wave(t, 2.32, -.15);
    const radius = (100 + depth * depth) / (2 * depth);
    set(lid, { d: `M2 ${corner}a${radius} ${radius} 0 0 0 20 0` });
    pose(root, { turn: -4.6 * x + 4.1 * h * wave(t, 2.32, -.28), x: .58 * x });
    lashes.forEach(({ line, offset }, i) => {
      const side = offset < 0 ? -1 : 1;
      const outer = i === 0 || i === 3;
      const fan = h * wave(t, 2.32, .06 - .106 * i);
      const flick = free * pulse(click, 0, .13 + i * .03, .45 + i * .04);
      const dx = offset * (1 - .24 * hold + .06 * fan);
      const base = corner + depth - radius + Math.sqrt(radius * radius - dx * dx);
      const spread = .62 * near + 1.42 * fan - 1.05 * hold + 2.26 * flick;
      const run = side * ((outer ? 1.726 : .722) + spread) + 1.5 * x;
      const drop = (outer ? 2.05 : 3.25) + .58 * y - .7 * fan + .85 * hold - .56 * flick + .66 * sag;
      set(line, { d: `M${12 + dx} ${base}l${run} ${drop}` });
    });
  };
}

export const EyeDashed: Drawing = root => {
  const rim = [
    [12, 5, "M13.054 5.054a11 11 0 0 0-2.11-.001"],
    [18, 6.8, "M17.072 6.274a11 11 0 0 1 1.753 1.173"],
    [22, 12, "M21.485 10.697a11 11 0 0 1 .453 .955 1 1 0 0 1 0 .697 11 11 0 0 1-.453 .954"],
    [18, 17.2, "M18.825 16.552a11 11 0 0 1-1.753 1.174"],
    [12, 19, "M13.054 18.946a11 11 0 0 1-2.11 0"],
    [6, 17.2, "M6.926 17.726a11 11 0 0 1-1.753-1.174"],
    [2, 12, "M2.514 13.303a11 11 0 0 1-.452-.954 1 1 0 0 1 0-.697 11 11 0 0 1 .45-.955"],
    [6, 6.8, "M5.173 7.448a11 11 0 0 1 1.753-1.174"],
  ] as const;
  const pieces = rim.map(([cx, cy, d]) => ({ cx, cy, dash: path(root, d) }));
  const pupil = part(root, "circle", { cx: 12, cy: 12, r: 3 });
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const march = h * wave(t, 2.16);
    const blink = h * pulse(t % 2.16, 1.42, 1.71, 2.06);
    const scatter = free * (pulse(click, 0, .2, .53) - .26 * pulse(click, .49, .69, .95));
    const widen = free * pulse(click, .06, .3, .72);
    pieces.forEach(({ cx, cy, dash }, i) => {
      const step = h * wave(t, 2.16, -.125 * i);
      const size = 1 + .08 * near + .17 * step - .19 * hold + .1 * scatter;
      const out = .06 * near - .19 * hold + .15 * scatter + .07 * step;
      pose(dash, { cx, cy, sx: size, turn: 9 * march + 13 * step,
        x: .61 * x + (cx - 12) * out - (cy - 12) * .21 * march,
        y: .68 * y + (cy - 12) * (out - .235 * blink) + (cx - 12) * .12 * march });
    });
    pose(pupil, { x: 2.2 * x - 1.25 * march, y: 1.48 * y + .48 * h * wave(t, 2.16, -.25),
      sx: 1 - .08 * near - .15 * hold + .2 * widen, sy: 1 - .08 * near - .19 * hold - .29 * blink + .16 * widen });
  };
}

// Keep the shoulders rounded while changing the height of the tab and shelf independently.
function shoulder(tab: number, shelf: number) {
  tab = Math.max(tab, shelf - 1.45);
  return `V${5 - tab}a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69 .9l.81 ${1.2 + tab - shelf}a2 2 0 0 0 1.67 .9H20a2 2 0 0 1 2 2`;
}

export const FolderArchive: Drawing = root => {
  const coat = path(root, "");
  const teeth = path(root, "");
  const pull = part(root, "circle", { r: 2 });
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const climb = h * pulse(t % 2.25, .05, 1.19, 1.58);
    const pendulum = h * wave(t, 1.125, -.14);
    const zip = free * pulse(click, 0, .22, .6);
    const chatter = free * wave(click, .31) * pulse(click, .09, .35, .98);
    const swing = 1.42 * x + 1.23 * pendulum + 1.03 * chatter;
    const up = 1.03 * near - .7 * y + 3.83 * climb + 4.5 * zip - 1.55 * hold;
    const shelf = .89 * near - .28 * y + 1.89 * climb + 2.35 * zip + .4 * pendulum;
    const tab = 1.07 * near + .65 * x - .35 * y + 1.08 * h * wave(t, 2.25) - 1.8 * hold + zip;
    const bottom = 20 + 1.13 * y + .96 * pendulum - 1.4 * climb + .97 * hold - 1.75 * zip;
    set(coat, { d: `M${9.1 + .7 * swing} ${bottom}H4a2 2 0 0 1-2-2${shoulder(tab, shelf)}Q${22 + .43 * swing} 13 ${22 + .58 * swing} ${bottom - 2 - .98 * pendulum}a2 2 0 0 1 ${-1.1 + .31 * swing} 1.8` });
    const parting = 1.86 * climb + 2.18 * zip;
    set(teeth, { d: `M${15 - parting + .66 * swing} ${10 - shelf}l${-.54 * parting + .75 * chatter} 1M${15 + swing} ${17 - up}l${-.53 * swing + .39 * parting} ${-2 + .63 * parting}` });
    set(pull, { cx: 15 + swing, cy: 19 - up });
  };
}

export const FolderBox: Drawing = root => {
  const jacket = path(root, "");
  const crate = part(root, "g");
  const shell = path(crate, "");
  const folds = path(crate, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const rock = h * wave(t, 2.42);
    const breathe = h * wave(t, 1.21, -.13);
    const pop = free * pulse(click, 0, .15, .4);
    const hop = free * (pulse(click, .03, .27, .55) - .35 * pulse(click, .54, .69, .97));
    const dx = .96 * x + .74 * rock;
    const dy = .83 * y - .55 * near + 1.53 * hold - 1.88 * hop + .63 * breathe;
    const left = 13.75 - 1.91 * Math.max(0, rock) - 1.37 * pop + .58 * hold;
    const right = 13.75 - 1.91 * Math.max(0, -rock) - 1.37 * pop + .58 * hold;
    const top = 11 + .48 * breathe - 1.17 * pop + 1.15 * hold;
    const join = 16.5 + .82 * breathe - .66 * near - 1.99 * pop + .77 * hold;
    pose(crate, { cx: 17, cy: 16.5, x: dx, y: dy, turn: 7 * x + 6 * rock - 4 * hop });
    set(shell, { d: `M12 ${left + 1}Q12 ${left - .19} 13 ${left - .75}L16 ${top + .27}Q17 ${top - .28} 18 ${top + .27}L21 ${right - .75}Q22 ${right - .19} 22 ${right + 1}V18.26a2 2 0 0 1-.996 1.73l-3 1.74a2 2 0 0 1-2.008 0l-3-1.74A2 2 0 0 1 12 18.26Z` });
    set(folds, { d: `M12.264 ${left}L17 ${join}L21.737 ${right}M17 ${join}V22` });
    const tab = 1.02 * near - .7 * x - .33 * y + 1.26 * h * wave(t, 2.42, -.12) - 1.23 * hold + 1.35 * hop;
    const shelf = .83 * near - .58 * y - .56 * breathe + 1.27 * pop + 1.57 * hop - .76 * hold;
    const floor = 20 + 1.06 * y + 1.42 * hold + 1.12 * h * wave(t, 1.21, -.35) - .9 * hop;
    set(jacket, { d: `M${8.25 + dx - .54 * near} ${floor}H4a2 2 0 0 1-2-2${shoulder(tab, shelf)}v${.95 - .82 * Math.max(0, -rock) - .54 * pop}` });
  };
}

export const FolderCheck: Drawing = root => {
  const jacket = path(root, "");
  const medal = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const proud = h * wave(t, 2.06);
    const stretch = h * wave(t, 2.06, -.14);
    const snap = free * (pulse(click, 0, .17, .45) - .27 * pulse(click, .4, .56, .84));
    const nod = free * (pulse(click, .06, .29, .49) - .72 * pulse(click, .46, .63, .93));
    const tab = 1.26 * near - .87 * y + .69 * x + 1.38 * h * wave(t, 2.06, -.25) + .62 * h * wave(t, 1.03, .12) - 2.54 * hold + 1.55 * nod;
    const shelf = .51 * near - .76 * y + .92 * proud - 1.63 * hold + .92 * snap;
    const swell = .66 * near + .86 * proud + .82 * snap - 1.35 * hold;
    const floor = 20 + .72 * y + swell + .91 * h * wave(t, 1.03, -.06);
    set(jacket, { d: `M20 ${floor}H4a2 2 0 0 1-2-2${shoulder(tab, shelf)}Q${22 + 1.48 * swell} 13 22 ${floor - 2}a2 2 0 0 1-2 2Z` });
    const wide = 1.12 * near + 1.41 * stretch + 1.77 * snap - 1.96 * hold;
    const tip = .68 * h * wave(t, .515) + .62 * snap;
    set(medal, { d: `M${9 + 1.33 * x - wide} ${13 + y - .53 * stretch}l${2 + .55 * wide} ${2 + .48 * wide}l${4 + 1.45 * wide} ${-4 - 1.01 * wide - tip}` });
  };
}

export const FolderInput: Drawing = root => {
  const mouth = path(root, "");
  const arrow = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const step = h * wave(t, .95, -.13);
    const stride = h * (2.83 - 2.83 * wave(t, 1.9, .22) + .42 * wave(t, .95, .1));
    const gulp = h * wave(t, 1.9, .04);
    const recoil = free * (pulse(click, 0, .19, .47) - .61 * pulse(click, .42, .61, .95));
    const swallow = free * pulse(click, .12, .34, .73);
    const reach = 1.79 * near + 1.15 * x + stride + 6.65 * hold - 2.18 * recoil;
    const center = 13 + .85 * y;
    const nod = .82 * step + .81 * y + .9 * recoil;
    set(arrow, { d: `M${2 + reach} ${center - .3 * nod}L${10 + reach} ${center + nod}m-3 ${-3 - nod}l3 ${3 + nod}l-3 ${3 - nod}` });
    const gap = 4 + .72 * near + 1.23 * gulp - 2.54 * hold - 1.38 * swallow;
    const wall = 1.03 * near + 1.09 * x + h * (1.33 - 1.58 * wave(t, 1.9, .06)) + 2.65 * hold + 2.21 * swallow;
    const shelf = .53 * near - .8 * y + .62 * step + .66 * hold + .93 * swallow;
    const floor = 20 + .75 * y + .72 * gulp + .87 * hold - .75 * swallow;
    set(mouth, { d: `M2 ${center - gap}${shoulder(1.05 * near - .88 * y - .54 * x - .83 * step - .93 * hold, shelf)}Q${22 + wall} 13 22 ${floor - 2}a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V${center + gap}` });
  };
}

export const FolderKey: Drawing = root => {
  const mat = path(root, "");
  const bow = part(root, "circle", { r: 2 });
  const key = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const turn = h * wave(t, 2.24);
    const pat = h * wave(t, 1.12, -.11);
    const drop = free * (pulse(click, 0, .18, .46) - .45 * pulse(click, .42, .6, .93));
    const swing = free * (pulse(click, .04, .28, .55) - .61 * pulse(click, .51, .69, 1));
    const dx = 1.35 * x - .75 * near + 1.82 * turn - 2.23 * hold - 2.33 * swing;
    const dy = .83 * y - .62 * near + .66 * pat - 2.67 * hold + 1.71 * drop;
    const lean = -9 * x - 16 * h * wave(t, 2.24, .09) + 14 * hold + 12 * swing;
    const tooth = 2 + .47 * near + 2.51 * h * (Math.tanh(2.65 * wave(t, 2.24)) - 1) - 4.35 * hold + .74 * drop;
    set(bow, { cx: 19 + dx, cy: 20 + dy });
    set(key, { d: `M19 12v6M19 14l${tooth} ${-.72 * pat + .6 * swing}` });
    pose(key, { cx: 19, cy: 20, turn: lean, x: dx, y: dy });
    const tab = .94 * near - .78 * y + .63 * x + .78 * turn + 1.19 * hold + 1.65 * swing;
    const shelf = .98 * near - .73 * y - .43 * pat + 1.67 * hold + .34 * turn;
    const floor = 20 + .75 * y + 1.08 * h * wave(t, 1.12, -.23) - 2.82 * hold + .87 * drop;
    set(mat, { d: `M${13 + dx - .47 * near} ${floor}H4a2 2 0 0 1-2-2${shoulder(tab, shelf)}v${1.36 + .45 * pat - .9 * hold - .59 * near - .48 * swing}` });
  };
}
