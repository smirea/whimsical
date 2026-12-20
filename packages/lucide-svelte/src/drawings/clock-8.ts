import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function carry(hold: number, click: number) {
  return carryHover(hold, click) + (1 - hold) * ramp(click, .43, 1);
}

function dial(root: SVGGElement) {
  const rim = part(root, "ellipse", { cx: 12, cy: 12 });
  const hands = path(root, "");
  return (width: number, height: number, hour: number, minute: number, slope: number) => {
    set(rim, { rx: 10 + width, ry: 10 + height });
    set(hands, { d: `M12 ${12 - minute}V12l${-hour} ${hour * slope}` });
  };
}

export const Clock8: Drawing = root => {
  const face = dial(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const blend = carry(hold, click);
    const h = blend * over, n = Math.max(near, over) * blend;
    const p = t / 2.2;
    const prop = h * (ramp(p % 1, .02, .31) - ramp(p % 1, .6, .88));
    const yawn = h * wave(p, 1, -.24);
    const shiver = (1 - hold) * pulse(click, 0, .27, .96) * wave(click, .37, -.32);
    const kick = (1 - hold) * (pulse(click, 0, .19, .48) + .29 * pulse(click, .48, .64, .9));
    pose(root, { x: .87 * x - .42 * prop - .91 * h * wave(p, 1, -.06), y: .87 * y - .69 * yawn + .45 * shiver });
    face(.59 * n - .61 * yawn + .88 * hold + .72 * shiver,
      -.14 * n + .72 * prop + 1.04 * yawn - 1.76 * hold - .51 * shiver + .99 * kick,
      4 + 1.12 * n + 2.03 * prop - 2.06 * h - 1.39 * hold + 1.72 * kick,
      6 + .71 * n - .56 * h + .55 * prop + 1.22 * yawn - 2.31 * hold + 1.48 * kick, .5 + .06 * n);
  };
};

export const Clock9: Drawing = root => {
  const face = dial(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const blend = carry(hold, click);
    const h = blend * over, n = Math.max(near, over) * blend;
    const p = (t / 1.8) % 1;
    const draw = h * (ramp(p, .02, .27) - ramp(p, .64, .97));
    const tap = h * (pulse(p, .22, .34, .49) + pulse(p, .49, .6, .78));
    const snap = (1 - hold) * (pulse(click, 0, .17, .47) + .36 * pulse(click, .47, .62, .92));
    const slide = (1 - hold) * (pulse(click, .06, .29, .54) - .39 * pulse(click, .54, .7, 1));
    pose(root, { x: .88 * x + .64 * h - 1.21 * draw + .44 * h * wave(p, 1) - 1.08 * slide, y: .9 * y - .73 * tap + .53 * h * wave(p, 1) });
    face(.74 * n + 1.32 * draw - .83 * h - 1.42 * hold + .78 * snap,
      -.36 * n + 1.58 * tap + .67 * hold + .32 * snap,
      4 + 1.38 * n - 2.89 * h + 3.04 * draw - 1.64 * hold + 2.01 * snap,
      6 + .41 * n - 1.44 * h + 1.35 * draw + 1.82 * tap - .88 * hold + 1.06 * snap + .53 * slide, 0);
  };
};

// Both ends of every partition run on the same rails as the outer frame.
function rack(root: SVGGElement, count: number) {
  const frame = part(root, "rect", { rx: 2 });
  const walls = Array.from({ length: count }, () => path(root, ""));
  return (width: number, height: number, lean: number, left: number, right: number, middle = 12) => {
    set(frame, { x: 3 - width, y: 3 - height, width: 18 + 2 * width, height: 18 + 2 * height });
    for (let i = 0; i < count; i++) {
      const position = i === 0 ? left : i === count - 1 ? right : middle;
      const tilt = count === 3 && i === 1 ? lean : .34 * lean;
      set(walls[i], { d: `M${position + tilt} ${3 - height}L${position - tilt} ${21 + height}` });
    }
  };
}

export const Columns3: Drawing = root => {
  const booths = rack(root, 2);
  return ({ near, x, y, over, hold, click, t }) => {
    const blend = carry(hold, click);
    const h = over * blend, n = Math.max(near, over) * blend;
    const left = h * wave(t, 2, .07), right = h * wave(t, 2, -.13);
    const push = (1 - hold) * (pulse(click, 0, .22, .5) + .35 * pulse(click, .5, .66, .98));
    const bounce = (1 - hold) * pulse(click, .08, .34, .64);
    pose(root, { x: .82 * x + .47 * (right - left), y: .82 * y, turn: 3.9 * x + 2.6 * (left - right) });
    booths(.62 * n + .53 * (left + right) + 1.22 * bounce - .86 * hold,
      -.46 * n + .64 * (right - left) - 1.25 * hold + .7 * push, 0,
      9 - 1.38 * n + .98 * h - 1.94 * left + 1.29 * hold - 2.07 * push,
      15 + .47 * n + 1.97 * right - 1.29 * hold + 2.07 * push);
  };
};

export const Columns4: Drawing = root => {
  const slots = rack(root, 3);
  return ({ near, x, y, over, hold, click, t }) => {
    const blend = carry(hold, click);
    const h = over * blend, n = Math.max(near, over) * blend;
    const p = (t / 2.1) % 1;
    const first = h * (ramp(p, 0, .23) - ramp(p, .77, 1));
    const second = h * (ramp(p, .1, .33) - ramp(p, .67, .9));
    const third = h * pulse(p, .22, .5, .78);
    const shove = .48 * h * wave(p, 1 / 3, -.21);
    const fan = (1 - hold) * pulse(click, .01, .18, .54);
    const middle = (1 - hold) * pulse(click, .1, .31, .64);
    const last = (1 - hold) * pulse(click, .21, .44, .8);
    pose(root, { x: .82 * x + shove + .47 * third, y: .82 * y - .61 * middle, turn: 3 * x + 3.5 * shove });
    slots(.88 * n + .86 * third + 1.4 * fan + .55 * hold,
      -.52 * n + shove - .94 * hold + .67 * last,
      (.67 * x + .57 * near) * blend - .49 * h + .47 * middle,
      7.5 - .75 * n + 1.86 * first - .97 * hold - 1.18 * last,
      16.5 + .63 * n + 1.88 * third - 2.7 * hold + 2.02 * fan,
      12 + 2.04 * second - 1.89 * hold + 1.3 * middle);
  };
};

export const DiamondMinus: Drawing = root => {
  const sign = path(root, "M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0z");
  const dash = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const blend = carry(hold, click);
    const n = Math.max(near, over) * blend, h = over * blend;
    const pinch = h * wave(t, 1.9, .01);
    const cheeks = h * wave(t, 1.9, -.13);
    const slip = (1 - hold) * (pulse(click, 0, .18, .49) + .34 * pulse(click, .49, .68, 1));
    const breath = (1 - hold) * (pulse(click, .04, .31, .58) - .38 * pulse(click, .58, .73, 1));
    const reach = 4 - 1.17 * n + .68 * h - 1.33 * pinch - 1.88 * hold + 1.54 * slip;
    const center = 12 + .33 * x + 1.12 * h * wave(t, 1.9, .28) - 1.2 * slip + 1.03 * breath;
    pose(root, { x: .93 * x + .69 * h * wave(t, 1.9, .21), y: .85 * y - .84 * cheeks });
    pose(sign, { sx: 1 - .083 * n - .13 * cheeks - .27 * hold + .104 * breath,
      sy: 1 + .054 * n + .066 * pinch - .083 * hold - .044 * breath, turn: 6 * x + 4 * pinch });
    set(dash, { d: `M${center - reach} ${12 + .34 * y}h${2 * reach}` });
  };
};

export const EthernetPort: Drawing = root => {
  const body = path(root, "");
  const teeth = [6, 10, 14, 18].map(() => path(root, ""));
  return ({ near, x, y, over, hold, click, t }) => {
    const blend = carry(hold, click);
    const n = Math.max(near, over) * blend, h = over * blend;
    const bite = (1 - hold) * (pulse(click, .05, .32, .62) + .39 * pulse(click, .62, .77, 1));
    const jaw = 1.14 * n + 2.05 * h * wave(t, 1.65, -.21) - 2.8 * hold + 2.21 * bite;
    const top = 4 - .61 * n + .54 * h * wave(t, 1.65, .1) + .82 * hold;
    const bottom = 17 + jaw;
    pose(root, { x: .89 * x + .54 * h * wave(t, 1.65, .18), y: .78 * y - .27 * jaw, turn: 4.6 * x + 2.8 * h * wave(t, 1.65, .32) });
    set(body, { d: `M19 ${bottom}a2 2 0 0 0-1.765 1.059l-.47.882A2 2 0 0 1 15 ${bottom + 3}H9a2 2 0 0 1-1.765-1.059l-.47-.882A2 2 0 0 0 5 ${bottom}H4a2 2 0 0 1-2-2V${top + 2}a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2V${bottom - 2}a2 2 0 0 1-2 2z` });
    for (let i = 0; i < teeth.length; i++) {
      const delay = i * .083;
      const drop = (1 - hold) * (pulse(click, delay, .16 + delay, .49 + delay) + .32 * pulse(click, .5 + delay, .63 + delay, .75 + delay));
      const blink = .5 + .5 * wave(t, 1.65, .12 - .185 * i);
      const length = 1 + (i % 2 ? -.51 : 2.54) * (n - h) + h * (4.37 * blink ** 2 - .84) - .92 * hold + 3.89 * drop;
      set(teeth[i], { d: `M${6 + i * 4} ${top + 4 - .54 * hold}v${length}` });
    }
  };
};

// The two fold ends stay stitched to the page while its inside corner flicks.
function paper(root: SVGGElement, bottom = 6, edge = 0) {
  const sheet = path(root, "");
  const fold = path(root, "");
  return (flare: number, lift: number, curl: number) => {
    const top = 2 - lift;
    const right = 20 + flare;
    const crease = 14 + flare + curl;
    const foot = top + 6 - curl;
    const finish = edge ? `V${edge}` : "V20a2 2 0 0 0 2 2z";
    set(sheet, { d: `M${bottom} 22H${right - 2}a2 2 0 0 0 2-2V${foot}a2.4 2.4 0 0 0-.706-1.704L${crease + 1.704} ${top + .706}A2.4 2.4 0 0 0 ${crease} ${top}H${6 - flare}a2 2 0 0 0-2 2${finish}` });
    set(fold, { d: `M${crease} ${top}V${foot - 1}a1 1 0 0 0 1 1H${right}` });
  };
}

export const FileBracesCorner: Drawing = root => {
  const page = paper(root, 14, 10);
  const left = path(root, "M5 14a1 1 0 0 0-1 1v2a1 1 0 0 1-1 1 1 1 0 0 1 1 1v2a1 1 0 0 0 1 1");
  const right = path(root, "M9 22a1 1 0 0 0 1-1v-2a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-2a1 1 0 0 0-1-1");
  return ({ near, x, y, over, hold, click, t }) => {
    const blend = carry(hold, click);
    const n = Math.max(near, over) * blend, h = over * blend;
    const a = h * wave(t, 2.15, .06), b = h * wave(t, 2.15, -.11);
    const pop = (1 - hold) * (pulse(click, 0, .2, .49) + .32 * pulse(click, .49, .65, .91));
    const flap = (1 - hold) * (pulse(click, .07, .3, .55) + .55 * pulse(click, .55, .73, 1));
    pose(root, { x: .85 * x + .8 * a, y: .85 * y - .7 * b + .37 * h * wave(t, 2.15, .24), turn: 4.8 * x + 4.1 * a - 3 * pop });
    page(.58 * n + .51 * b - .58 * hold, .44 * n + 1.06 * a - 1.97 * hold, .26 * n + 1.03 * h * wave(t, 2.15, -.26) - 1.14 * hold + 1.31 * flap);
    pose(left, { cx: 4, cy: 18, x: -.94 * n + .48 * h - 1.06 * a + .53 * hold - 1.65 * pop,
      y: -.42 * a - .64 * pop, turn: -9 * n - 11 * a + hold - 22 * pop });
    pose(right, { cx: 10, cy: 18, x: .96 * n - .45 * h + 1.06 * b - .53 * hold + 1.7 * pop,
      y: -.68 * b - .78 * pop, turn: 9 * n + 12 * b - hold + 23 * pop });
  };
};

export const FileChartColumn: Drawing = root => {
  const page = paper(root);
  const bars = [8, 12, 16].map(() => path(root, ""));
  return ({ near, x, y, over, hold, click, t }) => {
    const blend = carry(hold, click);
    const n = Math.max(near, over) * blend, h = over * blend;
    const small = h * wave(t, 1.95, .06);
    const tall = h * wave(t, 1.95, -.12);
    const last = h * wave(t, 1.95, -.27);
    const jump = (1 - hold) * pulse(click, 0, .16, .46);
    const stretch = (1 - hold) * pulse(click, .06, .28, .58);
    const catchUp = (1 - hold) * pulse(click, .15, .38, .69);
    const hop = (1 - hold) * pulse(click, .56, .72, .97);
    pose(root, { x: .91 * x + .48 * (last - small), y: .85 * y - .61 * tall - .63 * stretch,
      turn: 3.8 * x + 2.76 * (last - small) });
    page(.53 * n + .52 * small - .42 * hold, 1.12 * n + 1.18 * tall - 1.66 * hold + 1.46 * stretch,
      .62 * n + .7 * last + 1.35 * catchUp);
    const base = 18 + .68 * hold + .35 * small - .56 * hop;
    set(bars[0], { d: `M8 ${base}v-${1 + 2.19 * n - .62 * h + 1.86 * small - .79 * hold + 3.8 * jump + .94 * hop}` });
    set(bars[1], { d: `M12 ${base}v-${6 + .79 * n + .72 * h + 2.56 * tall - 2.71 * hold + 4.34 * stretch + 1.18 * hop}` });
    set(bars[2], { d: `M16 ${base}v-${3 + .35 * n + 1.08 * h + 2.58 * last - 1.46 * hold + 4.48 * catchUp + .98 * hop}` });
  };
};

export const FileChartLine: Drawing = root => {
  const page = paper(root);
  const line = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const blend = carry(hold, click);
    const n = Math.max(near, over) * blend, h = over * blend;
    const crest = h * wave(t, 2, .05), dip = h * wave(t, 2, -.21), climb = h * wave(t, 2, -.43);
    const kick = (1 - hold) * (pulse(click, 0, .19, .49) + .33 * pulse(click, .49, .68, .98));
    const spring = (1 - hold) * (pulse(click, .05, .25, .49) - .48 * pulse(click, .49, .66, .91));
    pose(root, { x: .9 * x + .83 * dip, y: .89 * y - .61 * climb, turn: 4.2 * x - 3.1 * crest - 3.3 * kick });
    page(.76 * n + .49 * dip - .34 * hold, 1.02 * n + .65 * crest + .76 * climb - 1.48 * hold + 1.38 * kick,
      .32 * n + .94 * climb + 1.14 * kick + .18 * spring);
    const start = 17 - .83 * h * wave(t, 2, .23) + 1.24 * hold + .79 * spring;
    const peak = 14.5 - .81 * n - 1.65 * crest + 2.47 * hold - 1.6 * kick;
    const low = 16.5 + .35 * n + 1.68 * dip + 1.71 * hold + 1.87 * spring;
    const end = 13 - 2.04 * n + .94 * h - 2.52 * climb + 3.29 * hold - 4.04 * kick;
    set(line, { d: `M8 ${start}L10 ${peak}L${12.5 + .58 * crest} ${low}L16 ${end}` });
  };
};

export const FileChartPie: Drawing = root => {
  const page = paper(root, 15.941, 7.512);
  const crust = path(root, "M4.017 11.512a6 6 0 1 0 8.466 8.475");
  const slice = path(root, "M9 16a1 1 0 0 1-1-1v-4c0-.552.45-1.008.995-.917a6 6 0 0 1 4.922 4.922c.091.544-.365.995-.917.995z");
  return ({ near, x, y, over, hold, click, t }) => {
    const blend = carry(hold, click);
    const n = Math.max(near, over) * blend, h = over * blend;
    const offer = h * wave(t, 2.25, .04), roll = h * wave(t, 2.25, -.13);
    const nod = h * wave(t, 2.25, -.27);
    const pop = (1 - hold) * (pulse(click, 0, .19, .48) + .34 * pulse(click, .48, .66, .91));
    const rock = (1 - hold) * (pulse(click, .06, .32, .54) - .58 * pulse(click, .54, .71, 1));
    pose(root, { x: .85 * x + .49 * roll, y: .88 * y - .54 * offer, turn: 4 * x - 3 * roll });
    page(.76 * n + .44 * roll - .58 * hold + .86 * pop, 1.25 * n - 1.14 * hold + .91 * offer + 1.34 * pop,
      .48 * n + .77 * nod + 1.27 * pop);
    pose(slice, { cx: 8, cy: 16, x: 1.68 * n + 1.71 * offer - .65 * hold + 3.34 * pop,
      y: -.78 * n - .84 * offer + .63 * hold - 1.53 * pop, turn: 6 * n + 14 * roll + 19 * pop - 4 * rock });
    pose(crust, { cx: 8.25, cy: 15.75, x: -.41 * n - .53 * roll + .34 * hold - .55 * pop,
      y: .38 * n + .42 * roll - .33 * hold + .53 * pop, turn: 7 * n + 16 * roll + 21 * rock });
  };
};
