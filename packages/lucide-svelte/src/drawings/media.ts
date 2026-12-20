import { mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// The tab peeks over the top only once the two brackets have clapped shut.
export const FolderCode: Drawing = root => {
  const left = path(root, "M10 10.5 8 13l2 2.5");
  const right = path(root, "m14 10.5 2 2.5-2 2.5");
  const folder = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2;
    const fling = pulse(click, 0, .2, .57);
    const look = (1 - .65 * over) * (1 - fling);
    const play = over * (1 - fling);
    const peek = pulse(beat, .09, .66, .95);
    const windup = pulse((beat + .26) % 2, 0, .39, .72);
    const clap = pulse(beat, .76, .99, 1.24);
    const surprise = pulse(beat, .94, 1.25, 1.65);
    const recoil = pulse((beat + .6) % 2, .02, .32, .82);
    const gap = Math.max(-.51, mix(look * near + play * (2.5 * peek - .78 * clap + 1.23 * surprise - .9 * recoil + .92 * windup)
      + 2.7 * fling - .78 * pulse(click, .4, .57, .9), -.51, hold));
    const tab = Math.max(-1.88, mix(-1.45 * near * look + play * (.23 * peek - 1.48 * surprise + 1.33 * recoil - 1.25 * windup)
      - 1.85 * pulse(click, .12, .36, .69) + .75 * pulse(click, .53, .7, 1), 2.7, hold));
    const shoulder = 6 + 2.15 * hold + (1 - hold) * (.56 * y * look + play * (1.22 * clap - .98 * surprise + 1.23 * recoil - 1.08 * windup + 1.09 * peek));
    set(folder, { d: `M20 20a2 2 0 0 0 2-2V${shoulder + 2}a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 ${3.9 + tab}A2 2 0 0 0 7.93 ${3 + tab}H4a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2z` });
    const glance = x * look * (1 - hold);
    const rise = 1.25 * hold + (1 - hold) * (y * look + play * (.88 * clap - .86 * surprise + 1.12 * recoil - 1.26 * windup + .99 * peek));
    const stretch = 1 - .17 * hold + (1 - hold) * (.16 * peek * play + .14 * fling);
    pose(left, { x: -gap + glance, y: rise, sy: stretch, cy: 13 });
    pose(right, { x: gap + glance, y: rise, sy: stretch, cy: 13 });
  };
};

// Hinge each front flap on the two corners of the diamond mouth.
export const PackageOpen: Drawing = root => {
  const seam = path(root, "");
  const left = path(root, "");
  const base = path(root, "");
  const right = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 1.9;
    const spring = pulse(click, 0, .22, .69);
    const look = (1 - .72 * over) * (1 - spring);
    const play = over * (1 - spring);
    const lift = (u: number) => 2.9 * pulse(u, 0, .32, .62) + 2.15 * pulse(u, .52, .8, 1.21)
      - .85 * pulse(u, 1, 1.33, 1.8);
    const flap = (side: number, u: number, delay: number) => mix(
      (1.12 * near + 1.1 * x * side - .44 * y) * look + play * lift(u)
      + 3.25 * pulse(click, delay, .17 + delay, .52 + delay) - .8 * pulse(click, .45, .66, 1), -1.9, hold);
    const a = flap(-1, beat, 0);
    const b = flap(1, (beat + 1.55) % 1.9, .12);
    const bottom = Math.min(.94, mix(.65 * y * look + play * (1.45 * pulse(beat, .5, 1.16, 1.53)
      - 1.5 * pulse(beat, 1.25, 1.59, 1.9)) + 1.25 * spring - 1.4 * pulse(click, .41, .64, 1), -1.6, hold));
    const offer = play * (1 - hold) * pulse((beat + .54) % 1.9, 0, .33, .7);
    const lip = 13 + 1.15 * hold - .26 * (a + b) * (1 - hold);
    const l = Math.max(0, a), r = Math.max(0, b);
    set(seam, { d: `M12 ${22 + bottom}V${lip}` });
    set(base, { d: `M20 ${13 - .66 * b}V${16.87 + bottom}a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 ${16.87 + bottom}V${13 - .66 * a}` });
    // Folding draws the two free corners in toward the sides of the carton.
    const tuck = 1.5 * hold;
    set(left, { d: `M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L20 ${8.5 - .44 * r} 12 ${lip}L${8.82 - tuck - .43 * l} ${14.79 - .6 * a}a1.66 1.66 0 0 1-1.64 0L${3 - .18 * l} ${12.43 - .72 * a}a1.93 1.93 0 0 1 0-3.36L4 ${8.5 - .44 * l}z` });
    set(right, { d: `M${15.18 + tuck + .43 * r} ${14.79 - .6 * b}a1.64 1.64 0 0 0 1.63 0L${21 + .18 * r} ${12.43 - .72 * b}a1.93 1.93 0 0 0 0-3.36L20 ${8.5 - .44 * r} 8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36L4 ${8.5 - .44 * l} 12 ${lip}z` });
    pose(root, { turn: (3.3 * x * look + 2.4 * (b - a)) * (1 - hold) - 4 * offer, y: .86 * offer, cy: 8.5 });
  };
};

// The drawer hits the stops before the floor gives way under its weight.
export const PanelBottom: Drawing = root => {
  const frame = path(root, "");
  const drawer = path(root, "");
  return ({ near, x, y, over, open, hold, t, click }) => {
    const beat = t % 2.2;
    const pop = pulse(click, 0, .21, .6);
    const free = (1 - hold) * (1 - open);
    const play = over * free * (1 - pop);
    const look = free * (1 - .73 * over) * (1 - pop);
    const peek = pulse(beat, 0, .83, 1.19);
    const slam = pulse(beat, .99, 1.24, 1.56);
    const bounce = pulse(beat, 1.32, 1.61, 1.96);
    const settle = pulse((beat + .42) % 2.2, 0, .27, .63);
    const hit = pulse(click, .26, .46, .78);
    const level = 15 + look * (2.65 * y - 1.02 * near) + play * (-5.6 * peek + 2 * slam - 2.5 * bounce + 1.75 * settle)
      + free * (-5 * pop + 1.6 * hit - .8 * pulse(click, .58, .76, 1)) - 5 * open * (1 - hold) + 2.4 * hold;
    const slope = -2.25 * x * look + play * (.74 * wave(t, 2.2) - .55 * bounce);
    const bow = play * (3.4 * pulse(beat, 1.15, 1.39, 1.7) - 2.4 * pulse(beat, 1.53, 1.83, 2.2))
      + free * (3 * hit - 1.5 * pulse(click, .54, .74, 1)) + 1.8 * near * look;
    const top = 3 + 2 * hold + play * (-.88 * peek + .85 * slam);
    set(frame, { d: `M5 ${top}h14a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2Q12 ${21 + Math.min(3.9, bow)} 5 21a2 2 0 0 1-2-2V${top + 2}a2 2 0 0 1 2-2Z` });
    set(drawer, { d: `M3 ${Math.min(level - slope, 17.83)}L21 ${Math.min(level + slope, 17.83)}` });
  };
};

// The long shelf goes first. The short partition tries each change a beat later.
export const PanelsTopLeft: Drawing = root => {
  part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const header = path(root, "");
  const column = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const drop = (u: number) => 4.8 * pulse(u, 0, .54, 1.25) - 1.7 * pulse(u, 1.02, 1.33, 1.6)
      + 1.85 * pulse(u, 1.43, 1.72, 2.06) - .95 * pulse((u + .39) % 2.3, 0, .24, .6);
    const rail = (gaze: number, delay: number, offset: number) => {
      const out = pulse(click, delay, .18 + delay, .52 + delay);
      const back = pulse(click, .36 + delay, .53 + delay, .84 + delay);
      return Math.max(6.37, 9 + mix((1 - out) * (gaze * (1 - .7 * over) + over * drop((t + 2.3 - offset) % 2.3))
        + 3.75 * out - 1.6 * back + .68 * pulse(click, .66, .8, 1), -2.45, hold));
    };
    const shelf = rail(2.95 * y + .82 * near, 0, 0);
    const side = rail(3.55 * x + 1.1 * near, .12, .39);
    set(header, { d: `M3 ${shelf}h18` });
    set(column, { d: `M${side} 21V${shelf}` });
  };
};

// Travel along the strap to stand up. Its two cut ends never approach the strap.
export const ShieldOff: Drawing = root => {
  path(root, "M2 2 22 22");
  const apron = path(root, "");
  const crest = path(root, "M9.309 3.652A12.3 12.3 0 0 0 11.24 2.28a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7a10 10 0 0 1-.08 1.264");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2.5;
    const lift = pulse(click, 0, .21, .55);
    const slump = pulse(click, .29, .58, 1);
    const look = (1 - .75 * over) * (1 - lift);
    const play = over * (1 - lift);
    const guard = pulse(beat, 0, .38, .88);
    const sink = pulse(beat, .7, 1.27, 1.72);
    const rally = pulse(beat, 1.47, 1.88, 2.32);
    const nod = pulse((beat + .46) % 2.5, 0, .29, .72);
    const slide = (.68 * x + .55 * y) * look + play * (-1.45 * guard + 1.75 * sink - .8 * rally + .99 * nod)
      - 1.3 * lift + .68 * slump;
    const proud = near * look + play * (guard - .85 * sink + .62 * rally - .45 * nod) + lift - .5 * slump;
    const point = play * (-2.65 * pulse(beat, .23, .59, 1.24) + pulse(beat, 1.08, 1.56, 1.98)
      - 1.42 * pulse(beat, 1.82, 2.16, 2.5)) - 1.5 * lift + .86 * slump;
    const tail = mix(1.48 * x * look - .9 * proud, .85, hold);
    const sag = mix(Math.min(.96 - .72 * slide, point + y * look - .5 * near * look), -.55, hold);
    const wall = mix(-.23 * proud + .16 * x * look, .38, hold);
    set(apron, { d: `M5 5a1 1 0 0 0-1 1L${4 + wall} 13c0 5 ${3.5 + tail - wall} ${7.5 + sag} ${7.67 + tail - wall} ${8.94 + sag}a1 1 0 0 0 .67.01C${14.69 + tail} ${21.13 + sag} ${16.82 + tail * .5} ${19.98 + sag * .5} 18.24 18.24` });
    pose(apron, { x: mix(.72 * slide, -1.55, hold), y: mix(.72 * slide, 1.35, hold), sx: 1 - .17 * hold });
    // Scaling about a point on the diagonal preserves clearance at both ends.
    const size = 1 + .093 * proud;
    const offset = Math.max(11 * size - 11.95, Math.min(11.95 - 9 * size, slide + .95 * proud));
    pose(crest, { x: mix(offset, 1.3, hold), y: mix(offset, -1.35, hold), sx: mix(size, .79, hold) });
  };
};

// Each pair cinches across a diameter. The marble escapes toward the next gap.
export const CircleDotDashed: Drawing = root => {
  const dashes = [
    [10.1, 2.18, 3.8, 0], [17.6, 3.71, 2.69, 2.7],
    [21.82, 10.1, 0, 3.8], [20.29, 17.6, -2.7, 2.69],
    [13.9, 21.82, -3.8, 0], [6.4, 20.29, -2.69, -2.7],
    [2.18, 13.9, 0, -3.8], [3.71, 6.4, 2.7, -2.69],
  ].map(([x, y, w, h], i) => {
    const angle = i * Math.PI / 4;
    return { line: path(root, ""), x, y, w, h, dx: Math.sin(angle), dy: -Math.cos(angle) };
  });
  const dot = part(root, "circle", { r: 1 });
  return ({ near, x, y, over, hold, t, click }) => {
    const spring = pulse(click, 0, .2, .58);
    const rebound = pulse(click, .36, .57, .94);
    const look = (1 - .73 * over) * (1 - spring);
    const play = over * (1 - spring);
    const beat = t % 2.4;
    const roll = pulse(beat, .07, .81, 1.54);
    const rethink = pulse(beat, 1.16, 1.7, 2.39);
    const mx = (1 - hold) * (2.3 * x * look + play * (3.75 * roll - 2.65 * rethink));
    const my = (1 - hold) * (2.3 * y * look + play * (-1.55 * roll + 2.75 * wave(t, 2.4, -.18) * rethink)
      - 3.1 * pulse(click, .04, .3, .65) + .93 * pulse(click, .52, .7, 1));
    set(dot, { cx: 12 + mx, cy: 12 + my });
    for (const [i, dash] of dashes.entries()) {
      const { line, dx, dy, w, h } = dash;
      const tug = pulse((beat + 2.4 - .49 * (i % 4)) % 2.4, 0, .43, 1.21);
      const inward = look * (.92 * near + 1.46 * (dx * x + dy * y)) + play * 2.7 * tug;
      // Leave room for the marble even when its hop coincides with a tug.
      const draw = Math.min(5.45 - dx * mx - dy * my, mix(inward - 1.03 * spring + .92 * rebound, 1.36, hold));
      const radius = (i % 2 ? 10 : 9.9) - draw;
      const length = 1 + .074 * hold;
      const startX = dash.x - dx * draw - w * .037 * hold;
      const startY = dash.y - dy * draw - h * .037 * hold;
      set(line, { d: `M${startX} ${startY}a${radius} ${radius} 0 0 1 ${w * length} ${h * length}` });
    }
  };
};

// The shoot bends from the root joint. Its little cross grows one arm at a time.
export const GitBranchPlus: Drawing = root => {
  path(root, "M6 3v12");
  const bud = part(root, "circle", { r: 3 });
  part(root, "circle", { cx: 6, cy: 18, r: 3 });
  const stem = path(root, "");
  const sprout = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2.1;
    const spring = pulse(click, 0, .21, .58);
    const play = over * (1 - ramp(click, 0, .21) + ramp(click, .69, 1));
    // Reach into the first bend. Only later laps pull in from the last nod.
    const reach = 1 - ramp(t, 0, .32);
    const look = (1 - .72 * over) * (1 - spring) + .72 * play * reach;
    const bend = pulse(beat, 0, .46, 1.03);
    const nod = pulse(beat, .21, .63, 1.08) - .55 * pulse(beat, .85, 1.16, 1.45)
      + .6 * pulse(beat, 1.24, 1.58, 1.97);
    const gather = pulse((beat + .54) % 2.1, .02, .33, .86) - 1.1 * reach;
    const bx = 18 + mix((1.66 * x - .5 * near) * look + play * (1.5 * bend - 1.9 * gather - 1.4 * nod)
      + 1.62 * spring - 1.16 * pulse(click, .39, .61, 1), -4.5, hold);
    const nodY = 6 + mix((1.6 * y + 1.06 * near) * look + play * (2.68 * nod - 1.17 * gather)
      - 1.26 * spring + 1.34 * pulse(click, .32, .53, .9), 1.9, hold);
    const curl = mix((2.4 * x + 1.4 * y) * look + play * (4.9 * bend - 2.5 * nod - 2.2 * gather) - 2.4 * spring, -1, hold);
    const grow = (delay: number, gaze: number) => {
      const u = beat - delay;
      const rise = pulse(u, .86, 1.23, 1.78);
      const budge = pulse(click, delay * .45, .2 + delay * .45, .55 + delay * .45);
      return Math.max(2.45, 3 + mix((.67 * near + .6 * Math.abs(gaze)) * look
        + play * (1.4 * rise - .65 * bend - .59 * gather) + 1.36 * budge - .54 * pulse(click, .54, .71, 1), -.55, hold));
    };
    const h = grow(0, y), w = grow(.27, x);
    const cx = 18 + .56 * x * look * (1 - hold);
    const cy = 18 + (.55 * y * look + .71 * play * nod) * (1 - hold);
    const by = Math.min(nodY, cy - h - 6.45);
    set(bud, { cx: bx, cy: by });
    set(stem, { d: `M6 15C${6 + .26 * curl} ${10.03 + .52 * curl} ${bx - 7.97 + .74 * curl + 4 * hold} ${by + .48 * curl} ${bx - 3} ${by}` });
    set(sprout, { d: `M${cx} ${cy - h}v${2 * h}M${cx + w} ${cy}h${-2 * w}` });
  };
};

// The sprockets jump together, then the picture catches up between the rails.
export const Film: Drawing = root => {
  part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const rails = path(root, "");
  const ticks = path(root, "");
  const centre = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 1.7;
    const advance = 2 * pulse(click, 0, .22, .5) - .84 * pulse(click, .42, .61, .87);
    const strike = pulse(click, .14, .41, .69) - .55 * pulse(click, .54, .72, 1);
    const run = pulse(click, 0, .18, .82);
    const look = (1 - .76 * over) * (1 - run);
    const play = over * (1 - run);
    const step = pulse(beat, 0, .32, .68) - .86 * pulse(beat, .5, .8, 1.08)
      + .8 * pulse(beat, .92, 1.2, 1.46) - 1.1 * pulse((beat + .33) % 1.7, 0, .165, .47);
    const jitter = pulse(beat, .19, .4, .56) - .76 * pulse(beat, .43, .59, .78)
      + .85 * pulse(beat, .76, .97, 1.2) - pulse(beat, 1.12, 1.4, 1.7);
    const squeeze = mix(.54 * near * look + play * (.49 * step + .28 * jitter) - .3 * run, .65, hold);
    const space = Math.max(-.3, Math.min(.65, squeeze));
    const left = 7 + space, right = 17 - space;
    set(rails, { d: `M${left} 3v18M${right} 3v18` });
    const middle = 12 + (1 - hold) * (.7 * y * look + 1.88 * play * jitter + 2.14 * strike);
    set(centre, { d: `M${left} ${middle}H${right}` });
    const row = (side: number, rail: number) => {
      const slide = look * (1.2 * y + side * .6 * near + .87 * x) - side * 1.38 * play * step;
      const shift = (1 - hold) * Math.max(-1.95, Math.min(1.95, slide + advance));
      const pitch = 4.5 - hold - .58 * run * (1 - hold);
      const tick = (level: number) => `M${rail} ${level}H${12 + side * 9}`;
      return tick(12 + shift - pitch) + tick(12 + shift) + tick(12 + shift + pitch);
    };
    set(ticks, { d: row(-1, left) + row(1, right) });
  };
};

// Catch the glass on a short swing. Either cap can yield to the next press.
export const Hourglass: Drawing = root => {
  const bottom = path(root, "");
  const top = path(root, "");
  const lower = path(root, "");
  const upper = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2.6;
    const throwOver = pulse(click, 0, .29, .68);
    const catchBack = pulse(click, .56, .73, 1);
    const free = 1 - ramp(click, 0, .29) + ramp(click, .68, 1);
    const look = (1 - .79 * over) * free;
    const play = over * free;
    const brace = pulse((beat + .38) % 2.6, 0, .33, .78);
    const tip = pulse(beat, .12, .97, 1.68);
    const rock = pulse(beat, 1.42, 1.77, 2.13);
    const right = pulse(beat, 1.91, 2.18, 2.52);
    const angle = (1 - ramp(hold, 0, 1)) * ((15 * x + 5 * y) * look + play * (-13 * brace + 76 * tip - 26 * rock + 14 * right)
      + 48 * throwOver - 11 * catchBack);
    const pinch = mix(near * look + play * (1.56 * tip - .53 * rock + .8 * brace) + 1.52 * throwOver, 1.38, hold);
    const lag = mix(-1.35 * x * look + play * (-1.6 * pulse(beat, .11, .69, 1.1)
      + 1.63 * pulse(beat, 1, 1.5, 1.94) - 1.35 * rock + 1.4 * right)
      - 1.74 * pulse(click, 0, .17, .39) + 1.7 * pulse(click, .33, .59, .8) - .83 * pulse(click, .69, .84, 1), 0, hold);
    const height = 10 + mix(.65 * y * look - .75 * near * look - .95 * play * (brace + rock)
      - .95 * throwOver + .64 * catchBack, -2.6, hold);
    const width = 5 - .72 * pinch;
    const neck = 4.414 + .65 * pinch - 1.35 * hold;
    set(bottom, { d: `M${5 - lag} ${12 + height}h14` });
    set(top, { d: `M${5 + lag} ${12 - height}h14` });
    set(lower, { d: `M${12 + width} ${12 + height}V${13.414 + neck}a2 2 0 0 0-.586-1.414L12 12l${.586 - width} ${neck}a2 2 0 0 0-.586 1.414V${12 + height}` });
    set(upper, { d: `M${12 - width} ${12 - height}V${10.586 - neck}a2 2 0 0 0 .586 1.414L12 12l${width - .586} ${-neck}a2 2 0 0 0 .586-1.414V${12 - height}` });
    // Fit the two opposite cap corners, including their trailing offset.
    const radians = angle * Math.PI / 180;
    const c = Math.cos(radians), s = Math.sin(radians);
    const reach = Math.max(Math.abs(lag * c + height * s) + 7 * Math.abs(c),
      Math.abs(lag * s - height * c) + 7 * Math.abs(s));
    pose(root, { turn: angle, sx: Math.min(1, 12 / (1 + reach)) });
  };
};

// Leave daylight between the heads and between the two stubs and the through line.
export const Shuffle: Drawing = root => {
  const lower = path(root, "");
  const upper = path(root, "");
  const through = path(root, "");
  const lead = path(root, "");
  const tail = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 1.6;
    const fan = pulse(click, 0, .19, .57);
    const snap = pulse(click, .34, .52, .85);
    const look = (1 - .76 * over) * (1 - fan);
    const play = over * (1 - fan);
    const deal = pulse(beat, 0, .35, .72) - .82 * pulse(beat, .48, .78, 1.12);
    const riffle = pulse(beat, .74, .99, 1.27) - pulse(beat, 1.12, 1.34, 1.6)
      + .67 * pulse((beat + .23) % 1.6, 0, .2, .56);
    const tuck = mix(near * look + play * (1.25 * deal + .72 * riffle) - .95 * fan + .83 * snap, 1.62, hold);
    const flick = mix(1.25 * y * look + play * (1.59 * riffle - .66 * deal)
      + 1.47 * pulse(click, .13, .35, .57) - 1.1 * pulse(click, .47, .69, 1), 0, hold);
    const split = Math.max(4.72, 6 - tuck);
    const mid = 12 + mix(.86 * y * look + .65 * play * deal, 0, hold);
    const high = mid - split, low = mid + split;
    const reach = mix(.72 * x * look + 1.05 * play * deal + .69 * fan, -1.55, hold);
    const stagger = mix(1.13 * y * look + 1.23 * play * riffle, 0, hold);
    const tip = Math.min(22 + reach, 22.95 - Math.abs(stagger));
    const arm = Math.min(4, split - 1.58, 10.95 - split - Math.abs(mid - 12));
    const head = (tx: number, ty: number) => `M${tx - arm} ${ty - arm}l${arm} ${arm}-${arm} ${arm}`;
    set(lower, { d: head(tip + stagger, low) });
    set(upper, { d: head(tip - stagger, high) });
    const start = 6 + tuck * .54 + flick;
    const end = 18 - tuck * .54 - .84 * flick;
    const squeeze = Math.max(0, tuck * .53 + .66 * flick);
    const stub = Math.max(.48, 1.972 - 1.05 * squeeze);
    const cut = Math.max(0, tuck * .78 - .32 * flick);
    set(through, { d: `M2 ${end}h1.973a4 4 0 0 0 3.3-1.7L12.727 ${high + 1.7}a4 4 0 0 1 3.3-1.7H${tip - stagger}` });
    set(lead, { d: `M2 ${start}h${stub}a4 4 0 0 1 3.6 2.2` });
    set(tail, { d: `M${tip + stagger} ${low}H${15.959 + cut}a4 4 0 0 1-3.3-1.8l-.359-.45` });
  };
};
