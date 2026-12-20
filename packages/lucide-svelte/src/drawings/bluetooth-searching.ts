import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const BluetoothSearching: Drawing = root => {
  const rune = path(root, "m7 7 10 10-5 5V2l5 5L7 17");
  const ripple = path(root, "M20.83 14.83a4 4 0 0 0 0-5.66");
  const cork = path(root, "M18 12h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const bob = over * (carryHover(hold, click) + free * ramp(click, .38, .94));
    const ping = free * (pulse(click, 0, .16, .42) + .4 * pulse(click, .42, .56, .82));
    const cast = free * pulse(click, .03, .27, .68);
    const ring = .5 * bob * (1 + wave(t, .9, -.2));
    const lean = bob * wave(t, 1.8);
    const pull = near * free;
    pose(root, { x: x * .78 - 1.05 * pull - .68 * cast, y: .95 * y, turn: 4 * x });
    pose(rune, { x: -1.14 * pull - .65 * ring, turn: 4 * pull + 8 * lean - 6 * hold, sy: 1 - .12 * hold });
    const span = 2.83 + 1.65 * pull + 2.62 * ring - .7 * hold + 2.15 * cast;
    const radius = span * 4 / 2.83;
    set(ripple, { d: `M${22 - 1.17 * span / 2.83} ${12 + span}a${radius} ${radius} 0 0 0 0 ${-2 * span}` });
    pose(ripple, { x: 1.28 * pull + 1.79 * ring - .48 * hold + 1.55 * cast, y: .7 * y });
    pose(cork, { cx: 18, x: -.42 * pull - .36 * hold, y: .61 * lean + .26 * y,
      sx: 1 + .42 * pull - .61 * bob * wave(t, .9, .09) + .92 * ping - .06 * hold });
  };
};

export const BoneFracture: Drawing = root => {
  const upper = path(root, "M14 4.5a1 1 0 0 1 5 0 .5.5 0 0 0 .5.5 1 1 0 0 1 0 5c-.81 0-1.8-.7-2.5 0l-1.958 1.957a.15.15 0 0 1-.252-.072l-.493-2.07a.15.15 0 0 0-.111-.112l-2.072-.494a.15.15 0 0 1-.072-.252L14 7c.7-.7 0-1.69 0-2.5");
  const lower = path(root, "M9.698 14.19a.15.15 0 0 0 .112.112l2.074.489a.15.15 0 0 1 .072.252L10 17c-.7.7 0 1.69 0 2.5a1 1 0 0 1-5 0 .495.495 0 0 0-.5-.5 1 1 0 0 1 0-5c.81 0 1.8.7 2.5 0l1.956-1.957a.15.15 0 0 1 .252.072z");
  const sparks = ["m16 20-1-2", "m20 16-2-1", "m4 8 2 1", "m8 4 1 2"].map(d => path(root, d));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const tremble = over * (carryHover(hold, click) + free * ramp(click, .4, .94));
    const clap = free * pulse(click, 0, .18, .54);
    const shake = tremble * wave(t, .4) + free * wave(click, .24) * pulse(click, .12, .33, .83);
    const split = .8 * near * free + tremble * (.26 + .68 * wave(t, 1.6)) + 1.02 * clap - .2 * hold;
    pose(root, { x: .78 * x, y: .78 * y, turn: 4 * (x + y) });
    pose(upper, { cx: 17, cy: 7, x: split, y: -split, turn: 8 * near + 9 * shake - 9 * hold });
    pose(lower, { cx: 7, cy: 17, x: -split, y: split, turn: -9 * near + 8 * shake + 10 * hold });
    sparks.forEach((spark, i) => {
      const side = i < 2 ? 1 : -1;
      const flicker = tremble * wave(t, .8, i * .25);
      const jump = 2.85 * clap + .75 * flicker - .5 * hold + .6 * free * pulse(click, .38, .55, .87);
      pose(spark, { cx: i === 0 || i === 3 ? 12 + side * 3.5 : 12 + side * 7,
        cy: i === 0 || i === 3 ? 12 + side * 7 : 12 + side * 3.5,
        x: side * jump, y: side * jump, sx: 1 - .4 * hold + .42 * flicker + .32 * clap });
    });
  };
};

export const BottleWine: Drawing = root => {
  const glass = path(root, "M10 3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a6 6 0 0 0 1.2 3.6l.6.8A6 6 0 0 1 17 13v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-8a6 6 0 0 1 1.2-3.6l.6-.8A6 6 0 0 0 10 5z");
  const paper = path(root, "M17 13h-4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h4");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const polish = over * (carryHover(hold, click) + free * ramp(click, .46, 1));
    const pop = free * (pulse(click, 0, .18, .4) - .42 * pulse(click, .32, .48, .64) + .27 * pulse(click, .57, .71, .96));
    const tilt = polish * wave(t, 2.2);
    const curl = polish * (.5 + .5 * wave(t, 1.1, -.17));
    const nod = polish * wave(t, 1.1, .16);
    const drop = 4.3 * hold - 2.85 * pop + 1.72 * nod;
    const shift = near * .96 * free + .32 * y * free + .64 * tilt + 2.36 * hold - 1.05 * pop;
    pose(root, { x: .86 * x + .68 * polish * wave(t, 2.2, .25), y: .83 * y + .52 * pop, turn: 9 * near + 5 * x + 13 * tilt - 17 * hold - 12 * pop });
    // The lip can nod without stretching the paper or lifting the foot.
    const shoulder = .8 - drop * .145;
    set(glass, { d: `M10 ${3 + drop}a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v${2 - drop * .31}a6 6 0 0 0 1.2 3.6l.6 ${shoulder}A6 6 0 0 1 17 ${13 + drop * .545}V21a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v${-8 + drop * .545}a6 6 0 0 1 1.2-3.6l.6 ${-shoulder}A6 6 0 0 0 10 ${5 + drop * .69}Z` });
    set(paper, { d: `M17 ${13 + shift}q${-2 - curl} ${-2.7 * curl} ${-4 - 2.1 * curl} 0a1 1 0 0 0-1 1v${3 - 1.5 * hold - .64 * curl - .48 * Math.max(0, shift - 1.05) * free}a1 1 0 0 0 1 1H17` });
  };
};

export const BowArrow: Drawing = root => {
  const shaft = part(root, "g");
  path(shaft, "M17 3h4v4");
  const feathers = path(shaft, "M7 14a1.7 1.7 0 0 0-1.207.5l-2.646 2.646A.5.5 0 0 0 3.5 18H5a1 1 0 0 1 1 1v1.5a.5.5 0 0 0 .854.354L9.5 18.207A1.7 1.7 0 0 0 10 17v-2a1 1 0 0 0-1-1z");
  path(shaft, "M9.707 14.293 21 3");
  const right = path(root, "M18.575 11.082a13 13 0 0 1 1.048 9.027 1.17 1.17 0 0 1-1.914.597L14 17");
  const left = path(root, "M7 10 3.29 6.29a1.17 1.17 0 0 1 .6-1.91 13 13 0 0 1 9.03 1.05");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const aim = over * (carryHover(hold, click) + free * ramp(click, .45, .99));
    const shoot = free * (pulse(click, 0, .2, .54) + .24 * pulse(click, .53, .68, .91));
    const spring = free * (pulse(click, .06, .23, .47) - .5 * pulse(click, .42, .56, .77));
    const draw = .56 * near * free + aim * (.23 + 1.18 * wave(t, 1.9, -.12)) + 2.65 * hold - 2.65 * shoot;
    const bend = 1.35 * near * free + 1.05 * aim * wave(t, 1.9, -.19) + 2.7 * hold - 2.18 * spring;
    pose(root, { x: .86 * x, y: .86 * y, turn: 4.8 * (x + y) - 4 * near + 5 * shoot });
    pose(shaft, { x: -draw, y: draw, turn: 4.7 * aim * wave(t, .95) - 2 * hold });
    pose(feathers, { cx: 9.707, cy: 14.293, turn: 13 * aim * wave(t, .38) + 10 * spring });
    pose(right, { cx: 18.575, cy: 11.082, x: -.76 * draw + .74 * near, y: .76 * draw + .74 * near, turn: 5.8 * bend });
    pose(left, { cx: 12.92, cy: 5.43, x: -.76 * draw - .74 * near, y: .76 * draw - .74 * near, turn: -5.8 * bend });
  };
};

export const BowlChopsticks: Drawing = root => {
  const first = path(root, "m14 12 4-9");
  const second = path(root, "m22 5-4 7");
  path(root, "M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z");
  const dumpling = path(root, "M5 11.95a3.5 3.5 0 1 1 5 0");
  path(root, "M7 21h10");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const duel = over * (carryHover(hold, click) + free * ramp(click, .44, .98));
    const hop = free * (pulse(click, .04, .22, .51) + .31 * pulse(click, .5, .63, .85));
    const snap = free * (pulse(click, 0, .15, .39) - .32 * pulse(click, .36, .48, .71));
    const cross = near * free + duel * (.87 + 2.9 * wave(t, .9)) + 1.39 * hold - 2 * snap;
    const sway = duel * wave(t, 1.8, -.14);
    pose(root, { x: .98 * x - .68 * near, y: .92 * y, turn: 4.2 * near + 4 * x + 8 * sway - 8 * hop });
    set(first, { d: `M${14 + hold * .37} 12L${18 + .7 * cross - 1.35 * near + sway} ${3 + .56 * cross + .67 * y}` });
    set(second, { d: `M${22 - 1.48 * cross - 1.35 * near + sway} ${5 - .65 * cross + .67 * y}L${18 - .37 * hold} 12` });
    const lift = .64 * near + 1.47 * duel * wave(t, .9, -.18) - 1.48 * hold + 6.8 * hop;
    // Complete the underside as it clears the rim.
    const round = ramp(lift, 2.1, 3.4);
    const edge = 2.5 - 2.499 * round;
    const base = 11.95 + Math.sqrt(12.25 - edge * edge) - Math.sqrt(6);
    set(dumpling, { d: `M${7.5 - edge} ${base}a3.5 3.5 0 1 1 ${2 * edge} 0` });
    pose(dumpling, { cx: 7.5, cy: 12, y: -Math.max(0, lift - 2.1), sy: 1 + Math.min(2.1, lift) * .145 - .28 * round, x: .64 * sway - .5 * hop });
  };
};

export const BoxDashed: Drawing = root => {
  // Each corner keeps its short return stroke when it flies out.
  const corners = [
    ["m9.268 3.27 1.732-1a2 2 0 0 1 2 0l1.732 1"],
    ["M21 10V8a2 2 0 0 0-1-1.73l-1.732-1", "M20.7 7 18 8.552"],
    ["m18.268 18.732 1.732-1a2 2 0 0 0 1-1.733V14"],
    ["m9.268 20.732 1.732 1a2 2 0 0 0 2-.002l1.732-.998", "M12 22v-3"],
    ["m5.732 18.732-1.732-1A2 2 0 0 1 3 16v-2"],
    ["M3 10V8a2 2 0 0 1 1-1.73l1.732-1", "M3.3 7 6 8.552"]
  ].map(lines => {
    const corner = part(root, "g");
    for (const d of lines) path(corner, d);
    return corner;
  });
  const post = part(root, "g");
  path(post, "m9.468 10.54 2.533 1.462 2.533-1.463");
  const stem = path(post, "M12 12v3");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const build = over * (carryHover(hold, click) + free * ramp(click, .45, 1));
    const burst = free * (pulse(click, 0, .2, .52) - .28 * pulse(click, .48, .62, .84));
    pose(root, { x: .94 * x, y: .94 * y - .78 * near, turn: 6 * near + 5 * x - 11 * hold + 7 * burst });
    corners.forEach((corner, i) => {
      const angle = Math.PI * i / 3;
      const light = build * wave(t, 2, .25 - i / 6);
      const reach = 2.15 * burst - 1.82 * hold + .46 * near + .94 * light;
      const dx = Math.sin(angle), dy = -Math.cos(angle);
      pose(corner, { cx: 12 + 10 * dx, cy: 12 + 10 * dy, x: dx * reach, y: dy * reach,
        sx: 1 - .14 * hold + .11 * light });
      set(corner, { opacity: 1 - (.105 + .075 * (i % 2)) * near * free - .12 * build + .245 * light + .12 * burst });
    });
    const height = build * wave(t, 2, -.14);
    pose(post, { y: -.6 * near + .36 * hold - .74 * height, sx: 1 - .16 * hold });
    set(stem, { d: `M12 12v${3 + .5 * near + 1.44 * height - 1.47 * hold + 1.5 * burst}` });
  };
};

export const BoxingGlove: Drawing = root => {
  const seam = path(root, "M12 17h3");
  const glove = path(root, "M5 7a2 2 0 0 0-2 2v2.5a5.5 5.5 0 0 0 4.1 5.32c.501.132.9.554.9 1.072V20a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-2a1 1 0 0 1 .293-.707C20.293 16.293 21 14 21 12V7a5 5 0 0 0-5-5h-4a5 5 0 0 0-5 5z");
  const thumb = path(root, "M7 7v4");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const spar = over * (carryHover(hold, click) + free * ramp(click, .44, 1));
    const hit = free * (pulse(click, 0, .17, .39) - .37 * pulse(click, .35, .52, .78));
    const kick = free * (pulse(click, .11, .3, .56) - .36 * pulse(click, .51, .68, .89));
    const beat = t / 1.65 % 1;
    const jab = spar * (pulse(beat, .01, .14, .32) + 1.23 * pulse(beat, .34, .47, .7));
    const reset = spar * wave(t, 1.65, -.04);
    const tuck = .67 * near + 1.19 * hold + .95 * jab + .84 * hit;
    const lift = 2.8 * hit + 2.27 * jab - 2.6 * hold;
    const cuff = 1.27 * kick - 1.43 * jab - 1.45 * hold + 1.16 * reset;
    pose(root, { x: .82 * x - 1.32 * near + 2.25 * jab + 1.7 * hit, y: .8 * y + .38 * near - .54 * lift + 1.05 * spar * wave(t, .825, .19),
      turn: -11 * near + 4 * x + 12 * jab + 7 * reset + 21 * hold + 16 * hit });
    set(glove, { d: `M${5 + tuck} 7a2 2 0 0 0-2 2v2.5A5.5 5.5 0 0 0 7.1 16.82c.501.132.9.554.9 1.072V${20 - cuff}a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V18a1 1 0 0 1 .293-.707C20.293 16.293 21 14 21 12V${7 - lift * .54}a5 5 0 0 0-5-5h-4A5 5 0 0 0 ${7 + tuck} 7Z` });
    set(thumb, { d: `M${7 + tuck} 7v${4 + tuck}` });
    pose(seam, { y: -.74 * cuff, x: .45 * tuck, turn: -7 * reset, cy: 17 });
  };
};

export const BrainCircuit: Drawing = root => {
  const lobe = part(root, "g");
  for (const d of ["M12 9a4.17 4.17 0 0 1-3 4", "M6 18a4 4 0 0 1-2-7.465", "M6.004 5.125a4 4 0 0 0-2.526 5.77", "M6.294 6.294A3 3 0 1 1 12 5v13a4 4 0 1 1-7.967-.518"]) path(lobe, d);
  const traces = ["M16 8V5a2 2 0 0 1 2-2", "M12 8h8", "M12 13h4", "M12 18h6a2 2 0 0 1 2 2v1"].map(d => path(root, d));
  const terminals = [[18, 3], [20, 8], [16, 13], [20, 21]];
  const nodes = terminals.map(([cx, cy]) =>
    part(root, "circle", { cx, cy, r: .5, fill: "currentColor" }));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const solve = over * (carryHover(hold, click) + free * ramp(click, .46, .99));
    const flash = free * (pulse(click, 0, .18, .41) + .43 * pulse(click, .4, .57, .83));
    const think = solve * wave(t, 1, .08);
    pose(root, { x: .89 * x, y: .89 * y, turn: -6 * near + 5 * x + 5 * solve * wave(t, 2) + 13 * hold + 7 * flash });
    pose(lobe, { cy: 18, sx: 1 + .1 * near + .14 * think - .25 * hold + .12 * flash, sy: 1 + .065 * think - .13 * hold });
    nodes.forEach((node, i) => {
      const signal = solve * wave(t, 2, -i / 4);
      const glow = solve * wave(t, 2, -.07 - i / 4);
      const length = .78 * near + 1.26 * signal - 1.35 * hold + 1.1 * flash;
      const size = .5 + .27 * near + .47 * glow - .18 * hold + .73 * flash;
      const [cx, cy] = terminals[i];
      const end = cx + (i === 0 ? .47 * length : length);
      let d = `M12 ${cy}H${end}`;
      if (i === 0) d = `M${end - 2} 8V5a2 2 0 0 1 2-2`;
      if (i === 3) d = `M12 18H${end - 2}a2 2 0 0 1 2 2v1`;
      set(traces[i], { d, opacity: 1 - .26 * solve + .26 * signal - .41 * hold });
      set(node, { cx: end, r: size });
    });
  };
};

export const BrainOff: Drawing = root => {
  const folds = part(root, "g");
  for (const d of [
    "M12 18v-6",
    "M12 5v1.344",
    "M17.707 6.293A3 3 0 1 0 12 5a3 3 0 0 0-4.124-2.781",
    "M17.997 5.125a4 4 0 0 1 2.526 5.77",
    "M19.644 19.644A4 4 0 0 1 12 18a4 4 0 1 1-7.967-.517",
    "M20 10.536a4 4 0 0 1 1.533 5.34",
    "M3.477 10.895a4 4 0 0 1 1.876-5.542",
    "M6 18a4 4 0 0 1-2-7.464",
    "M9 13a4.17 4.17 0 0 0 2.166-1.5 4 4 0 0 0 .138-.196"
  ]) path(folds, d);
  const slash = path(folds, "m2 2 20 20");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const drift = over * (carryHover(hold, click) + free * ramp(click, .48, 1));
    const pluck = free * pulse(click, 0, .16, .55);
    const hum = free * wave(click, .34) * (1 - ramp(click, .1, .96));
    const sag = .98 * near + 1.27 * drift * wave(t, 2.4) + 1.68 * hold - 2.14 * pluck;
    const swing = drift * wave(t, 2.4, -.2);
    pose(root, { x: x + .54 * drift * wave(t, 1.2, .07), y: .8 * y, turn: 5.4 * x - 5 * near + 6 * swing + 5 * hum });
    pose(folds, { y: sag, sx: 1 + .045 * sag, sy: 1 - .097 * sag, turn: 3 * drift * wave(t, 1.2, .23) });
    pose(slash, { turn: 3.8 * swing + 5 * hum, sx: 1 + .045 * hold });
  };
};

export const BrickWall: Drawing = root => {
  const wall = part(root, "rect", { x: 3, width: 18, rx: 2 });
  const loose = path(root, "M12 9v6");
  const top = path(root, "M3 9h18");
  const upperLeft = path(root, "M8 3v6");
  const upperRight = path(root, "M16 3v6");
  const bottom = path(root, "M3 15h18");
  const lowerLeft = path(root, "M8 15v6");
  const lowerRight = path(root, "M16 15v6");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const knock = over * (carryHover(hold, click) + free * ramp(click, .46, .98));
    const jump = free * (pulse(click, 0, .18, .4) - .46 * pulse(click, .37, .52, .73) + .17 * pulse(click, .68, .78, .96));
    const slip = knock * wave(t, 2.1);
    const shift = 2 * near + 3.45 * slip - 3.3 * hold - 4.3 * jump;
    const ceiling = 3 + 3.8 * hold - 1.3 * jump;
    const upper = 9 + 2.55 * hold - 2.24 * jump - .64 * near + .92 * knock * wave(t, 1.05, -.12);
    const lower = 15 + .95 * hold - 1.73 * jump + .91 * knock * wave(t, 1.05, -.32);
    const left = -.74 * near - 1.31 * slip + 1.9 * hold + 1.82 * jump;
    const right = -.42 * near - 1.68 * knock * wave(t, 2.1, -.11) + 1.42 * hold + 1.45 * jump;
    pose(root, { x: .94 * x, y: .94 * y - .46 * jump + .63 * knock * wave(t, 1.05, .13), turn: 3 * x + 2 * near - 4 * hold });
    set(wall, { y: ceiling, height: 21 - ceiling });
    set(loose, { d: `M${12 + shift} ${upper}V${lower}` });
    set(top, { d: `M3 ${upper}H21` });
    set(upperLeft, { d: `M${8 + left} ${ceiling}V${upper}` });
    set(upperRight, { d: `M${16 + left} ${ceiling}V${upper}` });
    set(bottom, { d: `M3 ${lower}H21` });
    set(lowerLeft, { d: `M${8 + right} ${lower}V21` });
    set(lowerRight, { d: `M${16 + right} ${lower}V21` });
  };
};
