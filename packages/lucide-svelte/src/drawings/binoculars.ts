import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const Binoculars: Drawing = root => {
  const bridge = path(root, "");
  const barrels = [-1, 1].map(side => {
    const barrel = part(root, "g");
    const cup = path(barrel, "M19 7V4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3");
    path(barrel, "M20 21a2 2 0 0 0 2-2v-3.851c0-1.39-2-2.962-2-4.829V8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2zM14 16h8");
    return { barrel, cup, side };
  });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const watch = carryHover(hold, click) + free * ramp(click, .4, 1);
    const scan = over * watch;
    const snap = free * (pulse(click, 0, .17, .46) + .36 * pulse(click, .45, .61, .92));
    const spread = .4 * near * watch + .63 * scan * wave(t, 1.7, -.12) + 1.4 * snap - .21 * hold;
    const left = -1.35 * near * watch - 1.24 * scan * wave(t, 1.7) - 1.5 * snap;
    const right = .56 * near * watch - 1.68 * scan * wave(t, 1.7, -.34) - 1.74 * free * pulse(click, .1, .32, .67);
    pose(root, { x: .68 * x, y: .58 * y + .94 * hold, turn: 3 * x });
    for (const { barrel, cup, side } of barrels) {
      const lift = side < 0 ? left : right;
      pose(barrel, { cx: 12, sx: side, sy: 1, x: side * spread, y: lift });
      const twist = side * x + 1.38 * scan * wave(t, .85, side * .1) + snap;
      set(cup, { transform: `matrix(1 0 ${-.31 * twist} ${1 - .23 * hold} ${2.17 * twist} ${1.61 * hold})` });
    }
    set(bridge, { d: `M${10-spread} ${10+left}L${14+spread} ${10+right}M${10-spread} ${16+left}L${14+spread} ${16+right}` });
  };
};

export const Blinds: Drawing = root => {
  path(root, "M3 3h18");
  const slats = [7, 11, 15, 19].map(level => ({ level, slat: path(root, "") }));
  const cord = path(root, "");
  const pull = part(root, "circle", { r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const look = carryHover(hold, click) + free * ramp(click, .41, 1);
    const peep = over * look;
    const swing = wave(t, 1.65, -.1);
    const flick = free * (pulse(click, 0, .22, .5) - .45 * pulse(click, .48, .68, .98));
    const dx = (-1.35 * near + 1.66 * x) * look + 1.89 * peep * swing - 2.3 * flick;
    const dy = (.75 * y - .7 * near) * look + peep * 1.48 * wave(t, .825, -.16) - 2.3 * hold + flick;
    pose(root, { turn: 2.7 * x, y: .48 * y + .42 * peep * wave(t, .825, .13) });
    set(cord, { d: `M4 3Q${4 + .32 * dx + .65 * peep * wave(t, 1.65)} 11 ${4 + dx} ${17 + dy}` });
    set(pull, { cx: 4 + dx, cy: 19 + dy });
    slats.forEach(({ level, slat }, i) => {
      const delay = .035 * i;
      const open = (.5 + .5 * wave(t, 1.65, .02 - i * .17)) ** 2;
      const flash = free * (pulse(click, delay, .14 + delay, .44 + delay) + .31 * pulse(click, .49 + delay, .64 + delay, .87 + delay));
      const inset = (i ? .45 : 2.6) * near * look + 4.9 * open * peep + 5.8 * flash - (i === 3 ? 2 : 1) * hold;
      const start = Math.max((i === 3 ? 10 : 8) + inset, (i > 1 ? 8.5 : 7) + dx);
      set(slat, { d: `M${start} ${level + .85 * open * peep + .68 * flash - .54 * near * look}L${20 + hold} ${level - .75 * open * peep - .7 * flash + .6 * near * look}` });
    });
  };
};

export const Calendars: Drawing = root => {
  const old = path(root, "M15.726 21.01A2 2 0 0 1 14 22H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2M2 13h2");
  const book = part(root, "g");
  part(book, "rect", { x: 8, y: 3, width: 14, height: 14, rx: 2 });
  path(book, "M8 8h14");
  const rings = [12, 18].map(cx => path(book, `M${cx} 2v2`));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const curious = carryHover(hold, click) + free * ramp(click, .42, 1);
    const listen = curious * over;
    const peek = near * curious + 1.46 * listen * wave(t, 1.8) + 2 * free * pulse(click, 0, .18, .5);
    const nod = listen * wave(t, 1.8, -.22) + free * (pulse(click, .09, .31, .55) - .45 * pulse(click, .54, .7, .96));
    pose(old, { cx: 8, cy: 15, x: -.55 * peek - 1.02 * Math.max(0, nod) + .38 * hold, y: -.6 * peek - .48 * hold, turn: 4.5 * peek });
    pose(book, { cx: 15, cy: 10, x: .47 * x * free - .39 * hold + .53 * listen * wave(t, .9, -.25), y: .56 * y * free + .5 * hold - .89 * nod, turn: -4.9 * near * curious + 2.6 * x * free - 7.7 * nod });
    rings.forEach((ring, i) => {
      const jiggle = listen * wave(t, .6, -.22 * i) + free * pulse(click, .09 * i, .19 + .09 * i, .47 + .09 * i);
      pose(ring, { cx: 12 + i * 6, cy: 3, x: .77 * jiggle, turn: 31 * jiggle, sy: 1 + .3 * jiggle });
    });
  };
};

export const Camcorder: Drawing = root => {
  const grip = path(root, "");
  const body = path(root, "");
  const ring = part(root, "circle");
  const glass = part(root, "circle", { r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const watch = carryHover(hold, click) + free * ramp(click, .45, 1);
    const roll = over * watch;
    const dart = free * (pulse(click, 0, .14, .4) - .63 * pulse(click, .35, .51, .83));
    const nod = roll * wave(t, .8, -.24) + free * (pulse(click, .09, .29, .53) - .48 * pulse(click, .53, .68, .94));
    const cx = 8 + .77 * x * watch + 1.27 * roll * wave(t, 1.6, -.13) + .88 * dart;
    const cy = 10 + (.6 * y - .85 * near) * watch + .68 * nod + .96 * hold;
    const r = 6 - .88 * hold + .36 * dart;
    const glance = 1.47 * roll * wave(t, 1.6) + 1.83 * dart;
    const dx = x * watch + glance;
    const dy = y * watch + .7 * roll * wave(t, 1.6, .25);
    const limit = Math.max(1, Math.hypot(dx, dy) / 1.04);
    set(ring, { cx, cy, r });
    set(glass, { cx: cx + dx / limit, cy: cy + dy / limit });
    // Anchor each edge directly on the moving brass collar.
    const low = (offset: number) => cy + Math.sqrt(r * r - offset * offset);
    set(grip, { d: `M${cx+4} ${low(4)}V18a2 2 0 0 1-2 2h-4.086a2 2 0 0 1-2-2V${low(-4.086)}` });
    set(body, { d: `M${cx+4} ${cy+6}H20a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H${cx+Math.sqrt(r*r-4)}` });
    pose(root, { cx: 9, cy: 11, turn: 5 * near * watch + 6.9 * nod + 3.7 * y - 4 * hold });
  };
};

export const Cap: Drawing = root => {
  const silk = part(root, "g");
  path(silk, "M5 16c-1.5 0-2.543-.664-2.713-1.3A8.5 8.5 0 1 1 19 12.5a8.6 8.6 0 0 1-.131 1.496");
  const seam = path(silk, "");
  const peak = path(root, "M5 16c3.298 0 6-3 10-3a8 8 0 0 1 6.81 3.799 1.33 1.33 0 0 1 .19.701.5.5 0 0 1-.5.5c-.732.001-2.04-1.004-3.5-1-3.005.008-5.197 2.982-8 3-2.761 0-5-1.79-5-4");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const salute = carryHover(hold, click) + free * ramp(click, .41, 1);
    const bow = over * salute;
    const flip = free * (pulse(click, 0, .18, .43) - .46 * pulse(click, .4, .57, .79) + .17 * pulse(click, .73, .84, 1));
    const angle = (8 * near + 3.3 * y) * salute + 12 * bow * wave(t, 1.75, .08) + 21 * hold - 20 * flip;
    const sway = bow * wave(t, 1.75, -.1) + free * (pulse(click, .08, .3, .52) - .65 * pulse(click, .45, .65, .94));
    // The peak and crown share the left stitch. Squash the silk about the tilted brim.
    const tilt = angle * Math.PI / 180;
    const lean = .14 * sway - .08 * x;
    const height = 1 - .27 * hold - .11 * sway;
    const a = Math.cos(tilt), b = Math.sin(tilt);
    const c = lean * a - height * b, d = lean * b + height * a;
    set(silk, { transform: `matrix(${a} ${b} ${c} ${d} ${5-5*a-16*c} ${16-5*b-16*d})` });
    set(seam, { d: `M11.04 4.017Q${6.7 + 3.24 * sway + 1.2 * x} 8.6 8.409 15.118` });
    pose(peak, { cx: 5, cy: 16, turn: angle });
    pose(root, { x: .54 * x - .09 * angle, y: -.15 * angle + .47 * y });
  };
};

export const Captions: Drawing = root => {
  part(root, "rect", { width: 18, height: 14, x: 3, y: 5, rx: 2 });
  const chalk = [2, 4, 4, 2].map(length => ({ length, dash: path(root, "") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const read = carryHover(hold, click) + free * ramp(click, .43, 1);
    const write = read * over;
    const bob = write * wave(t, .925, -.18) + free * (pulse(click, .05, .22, .46) - .5 * pulse(click, .45, .63, .9));
    pose(root, { turn: (6.2 * near + 1.8 * x) * read + 4.2 * write * wave(t, 1.85) - 4 * hold - 5 * bob, x: .6 * x, y: .63 * y + .92 * bob + .8 * hold });
    chalk.forEach(({ dash, length }, i) => {
      const delay = i === 3 ? .56 : .145 * i;
      const stroke = wave(t, 1.85, .06 - delay);
      const scribble = free * (pulse(click, .29 * delay, .13 + .34 * delay, .44 + .35 * delay) + .3 * pulse(click, .48, .59 + .17 * delay, .91));
      const row = i < 2 ? 11 : 15;
      const start = [7, 13, 7, 15][i] - (i % 2 ? .2 : .85) * scribble - (i % 2 ? .21 : .59) * stroke * write - (i === 0 ? .45 : 0) * near * read;
      const width = length * (1 - .65 * hold) + (i === 0 ? .91 : 0) * near * read + (length === 4 ? 1.17 : 1.01) * stroke * write + 1.35 * scribble;
      const rise = .47 * stroke * write + .42 * scribble;
      set(dash, { d: `M${start} ${row+rise}l${width} ${-1.6 * rise}` });
    });
  };
};

export const Cast: Drawing = root => {
  const board = path(root, "M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6");
  const far = path(root, "");
  const close = path(root, "");
  const pellet = path(root, "M2 20h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const aim = carryHover(hold, click) + free * ramp(click, .42, 1);
    const wind = aim * over;
    const hop = wind * wave(t, 1.55, .16);
    const toss = free * pulse(click, 0, .15, .46);
    const fling = free * (pulse(click, .04, .24, .57) + .33 * pulse(click, .56, .7, .94));
    const hit = wind * wave(t, 1.55, -.27) + free * (pulse(click, .12, .32, .58) - .5 * pulse(click, .55, .69, .98));
    const outer = 1.14 * near * aim + 1.57 * wind * wave(t, 1.55, -.11) + 2.84 * fling - 1.55 * hold;
    const inner = Math.min(outer + .94, .78 * near * aim + 1.12 * wind * wave(t, 1.55, .025) + 1.86 * toss - .66 * hold);
    set(far, { d: `M2 ${12-outer}a${9+outer} ${9+outer} 0 0 1 ${8+outer} ${8+outer}` });
    set(close, { d: `M2 ${16-inner}a${5+inner} ${5+inner} 0 0 1 ${4+inner} ${4+inner}` });
    pose(pellet, { x: .35 * near * aim + .28 * hop, y: -.84 * near * aim - .68 * hop + 1.55 * fling + .66 * hold });
    pose(board, { cx: 12, cy: 12, x: .72 * outer + .36 * hit, y: -.72 * outer - .35 * hit, turn: 3.7 * hit + 1.7 * x });
    pose(root, { x: .6 * x, y: .7 * y });
  };
};

export const Cone: Drawing = root => {
  const sides = path(root, "");
  const rim = part(root, "ellipse", { cx: 12, cy: 19 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const proud = carryHover(hold, click) + free * ramp(click, .42, 1);
    const strut = over * proud;
    const spring = free * (pulse(click, 0, .17, .41) - .48 * pulse(click, .39, .55, .78) + .17 * pulse(click, .75, .84, 1));
    const follow = strut * wave(t, 1.6, -.13) + free * (pulse(click, .08, .27, .49) - .63 * pulse(click, .44, .62, .93));
    const tip = (2.75 * near + 3 * x) * proud + 5.25 * strut * wave(t, 1.6) + 2.8 * spring;
    const top = 2.57 + (1.18 * near + .89 * y) * proud + 6.3 * hold - 2.6 * spring + 1.07 * strut * wave(t, .8, -.22);
    const wide = 1.42 * hold - .74 * spring + .61 * strut * wave(t, .8, -.35);
    const rock = (1.3 * near - .48 * x) * proud + 1.52 * follow;
    const belly = 12 + .5 * tip + 1.7 * follow;
    const mid = (top + 18.55) / 2;
    set(sides, { d: `M${20.9+wide} ${18.55+rock}Q${belly+4.9+wide} ${mid+.5*rock} ${12.9+tip} ${top}a1 1 0 0 0-1.8 0Q${belly-4.9-wide} ${mid-.5*rock} ${3.1-wide} ${18.55-rock}` });
    const slope = rock / (9 + wide);
    set(rim, { rx: 9 + wide, ry: 3 - .65 * hold + .44 * follow, transform: `matrix(1 ${slope} 0 1 0 ${-12*slope})` });
    pose(root, { x: -.19 * tip, y: .56 * y - .6 * hold });
  };
};

export const Container: Drawing = root => {
  const crate = path(root, "");
  const seam = path(root, "");
  const ribs = [14, 18].map(at => ({ at, rib: path(root, "") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const dream = carryHover(hold, click) + free * ramp(click, .45, 1);
    const sea = over * dream;
    const spring = free * (pulse(click, 0, .16, .42) - .46 * pulse(click, .39, .54, .8));
    const heave = sea * wave(t, 1.8, -.17) + free * (pulse(click, 0, .18, .36) - .78 * pulse(click, .32, .46, .64) + .38 * pulse(click, .61, .72, .94));
    const corner = sea * wave(t, 1.8, -.33);
    const drop = .86 * near * dream + .99 * corner - 1.12 * hold - .83 * spring;
    const lid = .62 * near * dream - 1.51 * heave + 1.83 * hold;
    const left = 9.1 + .48 * lid, right = 7.1 + .6 * lid;
    const spread = .3 * near * dream + .46 * sea * wave(t, 1.8) + .72 * spring - .21 * hold;
    set(crate, { d: `M22 ${right+.6}c0-.6-.4-1.2-.8-1.5L14.9 2.3a1.72 1.72 0 0 0-1.7 0L2.9 ${left-.8}c-.5.2-.9.8-.9 1.4V16.3c0 .5.4 1.2.8 1.5L9.1 ${21.7+drop}a1.72 1.72 0 0 0 1.7 0L21.1 15.7c.5-.3.9-1 .9-1.5Z` });
    set(seam, { d: `M10 ${21.9+drop}V${14+lid}L2.1 ${left}M10 ${14+lid}L21.9 ${right}` });
    ribs.forEach(({ rib, at: rest }, i) => {
      const at = rest + (i ? spread : -spread);
      const top = 14 + lid + (right - 14 - lid) * (at - 10) / 11.9;
      const bottom = 21.7 + drop - (6 + drop) * (at - 10.8) / 10.3;
      set(rib, { d: `M${at} ${bottom}V${top}` });
    });
    pose(root, { turn: 4.1 * near * dream + 3 * x + 6.4 * corner - 6 * spring, y: .65 * y - .51 * drop + .71 * sea * wave(t, .9, -.08), x: .48 * x });
  };
};

export const Cookie: Drawing = root => {
  const biscuit = part(root, "g");
  const bite = path(biscuit, "");
  const chips = [[11,17],[12,12],[16,16],[7,14],[9,8]].map(([cx,cy]) => ({
    chip: path(biscuit, `M${cx} ${cy}h.01`), cx, cy,
  }));
  const crumbs = [[16,3],[21,4],[21,8]].map(([cx,cy]) => path(root, `M${cx} ${cy}h.01`));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const sneak = carryHover(hold, click) + free * ramp(click, .45, 1);
    const plot = sneak * over;
    const scatter = free * pulse(click, 0, .19, .48);
    const quake = plot * wave(t, 1.7 / 3, -.18) + free * (pulse(click, .06, .24, .46) - .59 * pulse(click, .41, .59, .87));
    const roll = plot * wave(t, 1.7, -.16);
    pose(biscuit, { turn: 4.8 * x + 6.7 * roll - 6 * scatter, x: -.88 * near * sneak - .72 * scatter + .23 * hold, y: .73 * near * sneak + .52 * y * free + .67 * quake - .15 * hold });
    const nibble = .74 * quake;
    set(bite, { d: `M11.496 2c.324-.016.558.292.529.615A4 4 0 0 0 ${16.26-nibble} ${6.983+nibble}a.713.713 0 0 1 .758.757A4 4 0 0 0 21.384 11.977c.323-.03.63.204.614.527a10 10 0 0 1-2.915 6.566A1 1 0 1 1 4.93 4.918 10 10 0 0 1 11.496 2` });
    chips.forEach(({ chip, cx, cy }, i) => {
      const jolt = plot * wave(t, .85, -.13 * i) + quake * .55;
      pose(chip, { x: .79 * jolt + (12 - cx) * .19 * hold, y: -.75 * jolt + (12 - cy) * .19 * hold });
    });
    crumbs.forEach((crumb, i) => {
      const hop = plot * (.5 + .5 * wave(t, 1.7, .09 - .3 * i)) ** 3;
      const bolt = free * (pulse(click, .046 * i, .14 + .065 * i, .47 + .05 * i) + .36 * pulse(click, .49, .69, .96));
      const run = 1.12 * near * sneak + 2.34 * hop + 2.67 * bolt;
      pose(crumb, {
        x: [0, .75, 1][i] * run + .84 * x * sneak - [0, 1.31, .8][i] * hold,
        y: [-.86, -.83, -.1][i] * run + .73 * y * sneak + [.65, .77, .1][i] * hold - .88 * hop,
      });
    });
  };
};
