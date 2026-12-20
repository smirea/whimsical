import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function bounce(hold: number, click: number, delay = 0) {
  const t = click - delay;
  return (1 - hold) * (pulse(t, 0, .19, .43) - .38 * pulse(t, .37, .52, .72) + .15 * pulse(t, .65, .74, .85));
}

export const ArrowUpWideNarrow: Drawing = root => {
  const finger = path(root, "M3 8l4-4 4 4M7 4v16");
  const tiers = [10, 7, 4].map((w, i) => path(root, `M11 ${12 + 4 * i}h${w}`));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const lift = bounce(hold, click);
    pose(finger, { x: -.52 * near + .43 * x, y: -.86 * near + .42 * y + 1.3 * hold - 1.65 * lift - h * wave(t, 1.05, -.16),
      turn: 2 * x - 2 * h * wave(t, 2.1), cx: 7, cy: 18 });
    tiers.forEach((tier, i) => {
      const sway = h * wave(t, 2.1, .36 * i);
      const shake = bounce(hold, click, .05 + .05 * i);
      const tip = (near * 5.5 + 2 * x) * (1 - hold) * (1 - i * .65);
      pose(tier, { x: .53 * x + .38 * near + sway * .88 + .65 * shake,
        y: .48 * y - .28 * near + hold - .68 * shake - .48 * h * wave(t, 1.05, -.09 * i),
        turn: tip + 6 * sway - 11 * shake, cx: 16 - i * 1.5, cy: 12 + i * 4 });
    });
  };
};

export const AzerbaijaniManat: Drawing = root => {
  const pole = path(root, "");
  const tent = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const tap = bounce(hold, click);
    const flap = bounce(hold, click, .09);
    const wind = wave(t, 1.9) * h;
    const roof = 6 + .42 * near + .48 * y - 1.21 * h * wave(t, 1.9, -.15) + 2.55 * hold - 1.14 * flap;
    const center = 12 + .85 * x + wind;
    const span = 6 + .57 * near + 1.14 * hold + .65 * h * wave(t, .95, .08) - .6 * flap;
    const right = center + span;
    const step = 1.42 * h * wave(t, .95, -.17) + 1.18 * flap;
    set(tent, { d: `M${18 + near + hold + .5 * x + wind} ${20 + step}L${right} ${roof + 6}c0 -3.314 ${-.448 * span} -6 ${-span} -6s${-span} 2.686 ${-span} 6L${6 - near - hold + .5 * x + wind} ${20 - step}` });
    // Keep the tip above the cloth even when a tap meets a rising arch.
    const tip = roof - 2 - .25 * near - .69 * h * (1 - wave(t, .95, .22)) - 1.36 * tap;
    const foot = 20 + .78 * near + .42 * y + hold + 1.36 * h * wave(t, .95, .22) - 2.78 * tap;
    set(pole, { d: `M12 ${tip}V${foot}` });
    pose(pole, { x: .58 * x + .55 * wind, turn: 5 * x + 3.5 * wind - 4 * tap });
  };
};

export const BadgeQuestionMark: Drawing = root => {
  const ribbon = path(root, "");
  const hook = path(root, "");
  const dot = path(root, "M12 17h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const jump = bounce(hold, click);
    const answer = bounce(hold, click, .04);
    pose(root, { x: .55 * x, y: .52 * y + .55 * hold - .46 * jump, turn: 5 * near + 3 * x + h * 8 * wave(t, 1.8) - 8 * answer });
    let d = "";
    for (let i = 0; i <= 8; i++) {
      const angle = (i + .5) * Math.PI / 4;
      const r = 8.82 + .51 * h * wave(t, 1.8, -i / 8) - .65 * hold + .5 * answer;
      d += (i ? "A4 4 0 0 1 " : "M") + (12 + r * Math.cos(angle)) + " " + (12 + r * Math.sin(angle));
    }
    set(ribbon, { d });
    const sway = h * wave(t, 1.8, -.17);
    const beat = h * wave(t, .6);
    set(hook, { d: `M9 ${9.5 + .78 * hold}a3 ${2.5 + .78 * hold - .45 * answer} 0 0 1 6 0C15 11.5 ${13 - hold} 11.5 ${12 - .56 * hold} ${13 - .9 * hold}` });
    pose(hook, { turn: 7 * near + 5 * x + 13 * sway - 14 * answer, x: .45 * x, y: -.13 * near - .3 * beat - 1.05 * jump, cy: 10 });
    pose(dot, { x: .54 * x - .72 * sway, y: .25 * y + .56 * beat + .12 * hold - 1.68 * jump,
      sx: 1 + .12 * near - .09 * beat + .18 * jump, cy: 17 });
  };
};

export const BangladeshiTaka: Drawing = root => {
  const cane = path(root, "");
  const bar = path(root, "M6 9h12");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const sweep = bounce(hold, click);
    const nod = bounce(hold, click, .1);
    const roll = h * wave(t, 2.2);
    const toe = h * wave(t, 1.1, -.17);
    pose(root, { x: .71 * x + .47 * h * wave(t, 1.1, -.07), y: .48 * y, turn: 3.8 * x - 3 * near + 6 * roll + 3 * nod });
    pose(bar, { x: .62 * near + .36 * x + .65 * roll - 1.3 * hold + nod, y: .28 * y + .61 * toe,
      turn: -8 * near + 4 * y + 10 * h * wave(t, 2.2, .13) + 15 * sweep, sx: 1 + .09 * near, sy: 1, cx: 10, cy: 9 });
    const top = 5 - .44 * near + .98 * h * wave(t, 1.1, .04) + .95 * nod;
    const base = 17 - 1.55 * hold + toe * .64;
    const width = 8 + .65 * near + 1.72 * roll - .95 * hold + 2.2 * sweep;
    const curl = 2 + .23 * roll + .44 * sweep;
    set(cane, { d: `M${6 - .65 * roll} ${top}a${2 + .325 * roll} 2 0 0 1 ${4 + .65 * roll} 0V${base}a${width / 2} ${4 - .45 * hold} 0 0 0 ${width} 0a${curl} ${2 + .58 * toe + .28 * hold} 0 0 0 ${-2 * curl} 0` });
  };
};

export const BelarusianRuble: Drawing = root => {
  const belt = path(root, "");
  const body = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const snap = bounce(hold, click);
    const pat = bounce(hold, click, .11);
    const sway = h * wave(t, 2);
    const fullness = 1.94 * h * wave(t, 2, -.17) + 2.25 * pat - 2.55 * hold;
    const waist = 6 + .48 * x - .48 * near;
    const crown = waist + 1.18 * x + 1.68 * sway - 1.35 * snap;
    const top = 4 - .68 * near + .58 * y + .74 * h * wave(t, 1) + 1.75 * hold;
    const side = 15 + .74 * near + .66 * x + fullness;
    const buckle = 1.26 * near + .52 * x + 1.56 * h * wave(t, 1, -.23) - 2 * hold + 2.18 * snap;
    pose(root, { y: .42 * y - .54 * pat + .43 * h * wave(t, 1, .17), turn: 4 * sway + 2.6 * x });
    set(body, { d: `M${waist} 12H${side}a4 4 0 0 1 0 8H${waist + 1}q-1 0 -1 -1V12L${crown} ${top + 1}q0 -1 1 -1h7` });
    set(belt, { d: `M${waist - 3 + .32 * buckle} 16H${Math.min(side + .3, 13 + buckle)}` });
  };
};

export const BookOpenText: Drawing = root => {
  const pages = [-1, 1].map(side => {
    const page = part(root, "g");
    path(page, "M12 5a5 5 0 0 1 4-2h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4a5 5 0 0 0-4 2");
    const text = [9, 13].map(row => path(page, `M16 ${row}h2`));
    return { side, page, text };
  });
  path(root, "M12 5v16");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const flip = bounce(hold, click);
    const flutter = bounce(hold, click, .13);
    pose(root, { x: .55 * x, y: .48 * y - .72 * hold + .84 * h * wave(t, 1.2, .12), turn: 3.4 * h * wave(t, 2.4, -.21) });
    for (const { side, page, text } of pages) {
      const right = side > 0;
      const lift = h * wave(t, 2.4, right ? -.18 : .26);
      const turn = right ? flip : -.24 * flutter;
      const width = side * (1 - .048 * near - .05 * lift - .21 * turn - .055 * hold);
      const edge = -.65 * near - side * .6 * x - 1.65 * lift + 2.63 * hold - 2.32 * turn + .82 * flutter;
      // Shear from the binding so neither corner can peel off the spine.
      set(page, { transform: `matrix(${width} ${edge / 10} 0 1 ${12 - 12 * width} ${-1.2 * edge})` });
      text.forEach((line, i) => {
        const scan = wave(t, 1.2, .22 * side - .16 * i) * h;
        pose(line, { x: (i ? -.34 : .34) * near * side + .4 * scan,
          y: .5 * y + .45 * scan - 1.36 * flutter,
          sx: 1 + .14 * scan - .08 * near - .25 * hold, sy: 1, cx: 17 });
      });
    }
  };
};

export const BoxesLinked: Drawing = root => {
  const outline = "M2.796 3.611A1.6 1.6 0 0 0 2 4.995v3.013a1.6 1.6 0 0 0 .797 1.384l2.4 1.392a1.6 1.6 0 0 0 1.606 0l2.4-1.392A1.6 1.6 0 0 0 10 8.008V4.995a1.6 1.6 0 0 0-.796-1.384l-2.4-1.394a1.6 1.6 0 0 0-1.514-.052z";
  const upper = path(root, outline + "M2.21 4.202 6 6.4 9.79 4.202M6 6.4V11");
  const lower = path(root, outline + "M2.21 4.202 6 6.4 9.79 4.202M6 6.4V11");
  const left = path(root, "");
  const right = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const tug = bounce(hold, click);
    const echo = bounce(hold, click, .12);
    const pull = h * wave(t, 2);
    const reply = h * wave(t, 2, -.26);
    const a = 6 + .23 * near + .49 * x + .6 * pull + .58 * hold - .48 * echo;
    const b = 11 - .42 * near + .53 * y + 1.06 * reply + 1.68 * hold + echo;
    const c = 18 - .16 * near + .5 * x - .64 * reply - .56 * hold + .8 * tug;
    const d = 13 + .46 * y - 1.02 * pull - 1.5 * hold + .88 * tug;
    pose(upper, { cx: 6, cy: 11, x: a - 6, y: b - 11, turn: -5 * near + 5 * x + 12 * reply + 10 * hold - 10 * echo });
    pose(lower, { cx: 6, cy: 2, x: c - 6, y: d - 2, turn: -5 * near + 4 * y + 12 * pull + 10 * hold + 12 * tug });
    const bottom = 18 + .73 * y + 1.6 * reply - 1.23 * hold + 1.92 * echo;
    const top = 6 + .61 * y - 1.58 * pull + 1.47 * hold - 1.93 * echo;
    set(left, { d: `M${a} ${b}V${bottom - 2}a2 2 0 0 0 2 2H${c - 8 - .3 * near}` });
    set(right, { d: `M${a + 8 + .3 * near} ${top}H${c - 2}a2 2 0 0 1 2 2V${d}` });
  };
};

export const BrainCog: Drawing = root => {
  const lobes = part(root, "g");
  path(lobes, "M6.293 6.294a3 3 0 0 1-.287-1.098l-.004-.07a3 3 0 0 1 5.968-.543c.05.02.057.01.059 0a3 3 0 0 1 5.968.542l-.004.071a3 3 0 0 1-.287 1.098M4.033 17.483A4 4 0 0 0 11.46 20c.184-.31.896-.31 1.076 0a4 4 0 0 0 7.43-2.517");
  const sides = [-1, 1].map(side => {
    const lobe = path(lobes, "");
    pose(lobe, { sx: side, sy: 1 });
    return lobe;
  });
  const wheel = part(root, "g");
  part(wheel, "circle", { cx: 12, cy: 12, r: 3 });
  // Exchange the still and moving teeth at the rim, so pressing never rewinds a turn.
  const teeth = [0, 1].map(() => path(wheel, ""));
  const spokes = Array.from({ length: 8 }, (_, k) => {
    const angle = (k + .5) * Math.PI / 4;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    return { dx, dy, start: `M${12 + 3 * dx} ${12 + 3 * dy}l`, phase: k / 4 };
  });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const spark = bounce(hold, click);
    const idea = bounce(hold, click, .09);
    const thought = h * wave(t, 2.4);
    pose(lobes, { x: .51 * x + .57 * thought, y: .45 * y - .64 * near + 1.12 * hold - .55 * idea,
      turn: 4 * x + 3 * near + 6 * h * wave(t, 2.4, -.22) - 6 * idea,
      sx: 1 - .085 * hold + .045 * spark, sy: 1 - .12 * hold + .04 * h * wave(t, 1.2) });
    sides.forEach((lobe, i) => {
      const swell = h * wave(t, 1.2, .5 * i) + bounce(hold, click, .08 + .06 * i);
      const r = 4 - .56 * swell;
      const s = 4 + .33 * swell;
      set(lobe, { d: `M17.997 5.125A${r} ${r} 0 0 1 20.523 10.895M18 18A4 4 0 0 0 19.967 17.483A${s} ${s} 0 0 0 20 10.536` });
    });
    pose(wheel, { x: .72 * x + .46 * thought, y: .67 * y - .54 * near + 1.04 * hold - .51 * idea + .19 * h * wave(t, 1.2, -.17),
      sx: 1 + .028 * near - .19 * hold + .025 * spark + .033 * h * wave(t, .6), turn: 18 * near + 7 * x + 94 * spark });
    teeth.forEach((rim, i) => {
      let d = "";
      for (const { dx, dy, start, phase } of spokes) {
        const length = (i ? h : 1 - h) * (1 + .32 * h * wave(t, .6, phase));
        d += start + length * dx + " " + length * dy;
      }
      set(rim, { d, opacity: i ? Math.min(1, 4 * h) : Math.min(1, 4 * (1 - h)) });
      if (i) pose(rim, { turn: h ? 150 * t : 0 });
    });
  };
};

export const BuildingComplexPlus: Drawing = root => {
  const tower = part(root, "g");
  const left = path(tower, "");
  const right = path(tower, "");
  const roof = path(tower, "");
  const door = path(tower, "M10 21v-3a2 2 0 0 1 3.05-1.702");
  const windows = [8, 12].map(y => path(tower, `M10 ${y}h4`));
  const plus = path(root, "M16 19h6M19 16v6");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const stamp = h * wave(t, 1.1);
    const build = bounce(hold, click);
    const stretch = bounce(hold, click, .13);
    const west = 10 - .84 * near + 1.08 * hold - 2.5 * build - 2.2 * h * wave(t, 2.2);
    const east = 7 - .53 * near + .97 * hold - 2.08 * bounce(hold, click, .06) + 1.86 * h * wave(t, 2.2, -.1);
    const high = 3 - .64 * near + .56 * y - .89 * h * wave(t, 1.1, -.17) + 1.26 * hold - .88 * build;
    pose(tower, { x: .45 * x + .46 * h * wave(t, 1.1, .18), turn: 2.8 * x + 1.8 * near + 3 * h * wave(t, 2.2, .16), cy: 17 });
    set(left, { d: `M6 ${west}H4a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h8.535` });
    set(right, { d: `M18 ${Math.max(east, high + 2)}h2a2 2 0 0 1 2 2V${13.355 - 1.18 * near + .48 * stamp - 1.15 * build}` });
    set(roof, { d: `M6 21V${high + 2}a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2V${12.126 - .6 * near + .42 * stamp - build}` });
    pose(door, { sy: 1 + .2 * stretch - .14 * hold + .07 * stamp, sx: 1, cy: 21 });
    windows.forEach((window, i) => {
      const blink = (.5 + .5 * wave(t, 1.1, -.14 * i)) ** 3;
      pose(window, { y: (high - 3) * (i ? .26 : .62) - .56 * stretch, sx: 1 - .69 * h * blink - .25 * hold, sy: 1 });
    });
    pose(plus, { x: .47 * x + .34 * near, y: .29 * y + .15 * near + .91 * stamp + .87 * hold - 1.1 * build,
      turn: 11 * near + 3 * x - 7 * stamp - 11 * hold - 21 * build, sx: 1 + .04 * near - .19 * hold + .1 * stamp, cx: 19, cy: 19 });
  };
};

export const ChartBarBig: Drawing = root => {
  const axis = path(root, "");
  const top = part(root, "rect", { x: 7, y: 5, height: 4, rx: 1 });
  const lower = part(root, "rect", { x: 7, y: 13, height: 4, rx: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const lead = bounce(hold, click);
    const chase = bounce(hold, click, .13);
    const reach = h * wave(t, 1.9);
    const strain = h * wave(t, .95, -.17);
    const upright = 3 + .47 * x - .51 * near + .42 * strain;
    const bench = 21 + .45 * y - .74 * hold + .59 * reach;
    const bend = 2 + .94 * near + 1.3 * strain + 1.72 * chase;
    set(axis, { d: `M${upright} ${3 + .72 * y - .93 * near + 1.6 * hold}V${bench - bend}a${bend} ${bend} 0 0 0 ${bend} ${bend}H${21 + .6 * x - 1.55 * reach - 2 * hold}` });
    const first = 12 + .96 * near + .61 * x + 1.22 * h + 1.68 * reach - 3.54 * hold + 2.44 * lead;
    const second = 9 + 1.92 * near + .77 * x - .72 * h - 1.45 * reach + .39 * strain - 4 * hold + 2.96 * chase;
    set(top, { width: first, y: 5 + .6 * y - .41 * near - .79 * strain + .8 * hold - .83 * lead });
    set(lower, { width: Math.min(first - 1.38, second), y: 13 + .42 * y + .62 * reach - .56 * chase });
  };
};
