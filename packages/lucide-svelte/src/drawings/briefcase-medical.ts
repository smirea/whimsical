import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function play(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1));
}

export const BriefcaseMedical: Drawing = root => {
  const handle = path(root, "");
  const bag = part(root, "rect", { x: 2, width: 20, rx: 2 });
  const straps = [path(root, ""), path(root, "")];
  const cross = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = play(over, hold, click);
    const jump = (1 - hold) * pulse(click, 0, .16, .45);
    const double = (1 - hold) * (pulse(click, .06, .23, .44) + .75 * pulse(click, .4, .59, .91));
    const beat = wave(t, 1.65, .04);
    const arch = h * wave(t, .825, -.18);
    const top = 6 + 2.5 * hold - 1.05 * near + .34 * y + .52 * arch + .35 * h + .85 * jump;
    const floor = 20 + .78 * h * wave(t, .825, .05);
    const mid = (top + floor) / 2;
    pose(root, { x: .54 * x + .82 * h * wave(t, 1.65, .04), turn: 2.8 * x, cy: 19 });
    set(bag, { y: top, height: floor - top });
    const crown = 2 - .71 * near + .26 * y + 3 * hold - .68 * arch - .28 * h - .93 * jump;
    const reach = 1.6 * x + .76 * h * wave(t, 1.65, -.14);
    set(handle, { d: `M8 ${top}L${8 + reach} ${crown + 2}q0 -2 2 -2h4q2 0 2 2L16 ${top}` });
    const width = 2 + .47 * near * (1 - hold) + h * (.91 * beat + .7) + 1.35 * double - .15 * hold;
    const height = 2 + .52 * near * (1 - hold) + h * (.78 - beat) + 1.7 * double - .15 * hold;
    set(cross, { d: `M${12 - width} ${mid}h${2 * width}M12 ${mid - height}v${2 * height}` });
    straps.forEach((strap, i) => {
      const side = i * 2 - 1;
      const bow = .66 * near + h * (1.3 * wave(t, 1.65, -.05) + .64) + 1.25 * double;
      set(strap, { d: `M${12 + side * 6} ${top}q${side * bow} ${mid - top} 0 ${floor - top}` });
    });
  };
};

export const CarBattery: Drawing = root => {
  part(root, "rect", { x: 2, y: 7, width: 20, height: 12, rx: 2 });
  const plus = path(root, "");
  const minus = path(root, "");
  const posts = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, hold, click, t }) => {
    const h = play(over, hold, click);
    const surge = (1 - hold) * (pulse(click, 0, .18, .43) + .41 * pulse(click, .43, .56, .89));
    const rock = h * wave(t, 1.8);
    pose(root, { x: .54 * x, y: .59 * y + 1.12 * h * wave(t, .9, .04), turn: 3 * x - 7.3 * rock - 4 * surge });
    const size = 2 + .35 * near * (1 - hold) + h * (.2 + .42 * wave(t, 1.8, .1)) - .15 * hold + .69 * surge;
    set(plus, { d: `M${16 - size} 13h${2 * size}M16 ${13 - size}v${2 * size}` });
    pose(plus, { cx: 16, cy: 13, turn: -7 * rock, x: -.15 * near, y: -.26 * near - .07 * surge });
    const sulk = h * wave(t, 1.8, -.22);
    const length = 2 + .55 * sulk + .16 * h - .6 * hold - .43 * surge;
    set(minus, { d: `M${8 - length - .29 * h} ${13 + 1.14 * sulk + .5 * near}h${2 * length}`, "stroke-width": 2 - .32 * sulk });
    posts.forEach((post, i) => {
      const spring = (1 - hold) * pulse(click, .07 + i * .12, .26 + i * .12, .7 + i * .16);
      const hop = h * (1 + (i ? 1 : -1) * wave(t, 1.8, .17)) ** 2;
      set(post, { d: `M${6 + 12 * i} 7l${1.6 * x + .55 * rock} ${-2 - (.95 * near - .51 * y) * (1 - hold) + .5 * hold - .54 * hop - 2.22 * spring}` });
    });
  };
};

export const CarFront: Drawing = root => {
  const cab = part(root, "g");
  const roof = path(cab, "");
  part(cab, "rect", { x: 3, y: 10, width: 18, height: 8, rx: 2 });
  const sides = [-1, 1].map(side => ({ side, lamp: path(cab, ""), tyre: path(cab, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = play(over, hold, click);
    const lift = (1 - hold) * (pulse(click, 0, .19, .47) + .34 * pulse(click, .48, .63, .95));
    const perk = (1 - hold) * pulse(click, .08, .3, .72);
    const rock = h * wave(t, 1.72);
    const bounce = .43 * h * wave(t, .86, .21);
    pose(cab, { x: .65 * x + .92 * rock, y: .63 * y + 1.55 * hold - 2.45 * lift + bounce, turn: 2.6 * x + 5.9 * rock, cy: 18 });
    const mirror = (side: number) => {
      const flap = side * h * wave(t, 1.72, .17);
      return `${12 + side * (9 + .88 * flap - 1.76 * hold - .5 * perk)} ${8 - .95 * near + 1.65 * flap - 1.6 * perk + 1.53 * hold}`;
    };
    set(roof, { d: `M${mirror(1)}L19 10l-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10  ${mirror(-1)}` });
    for (const { side, lamp, tyre } of sides) {
      const wink = h * Math.max(0, side * wave(t, 1.72, .06)) ** 12;
      const cx = 12 + 5 * side + .78 * x + .28 * rock;
      const cy = 14 + y + .4 * bounce;
      set(lamp, { d: `M${cx - .71 * wink} ${cy}h${.01 + 1.42 * wink}`, "stroke-width": 2 + .31 * near - 1.38 * wink });
      const stamp = h * Math.max(0, side * wave(t, 1.72, -.08)) ** 4;
      set(tyre, { d: `M${12 + side * 7} 18l${-.66 * rock} ${2 - 1.45 * hold + .89 * lift + 1.15 * stamp - side * .72 * rock - bounce}` });
    }
  };
};

export const CheckLine: Drawing = root => {
  const tick = path(root, "");
  const wire = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = play(over, hold, click);
    const leap = (1 - hold) * (pulse(click, 0, .21, .52) + .32 * pulse(click, .53, .69, 1));
    const hum = (1 - hold) * pulse(click, 0, .12, 1) * wave(click, .42, -.02);
    const step = wave(t, 1.6);
    const hop = h * (1 - step * step);
    const land = h * step ** 6;
    const toe = 9 + 1.66 * near + x * 1.32 + 2.8 * h * step;
    const dip = 2.5 * hold + 1.84 * land - 1.32 * hum - .29 * near;
    const base = 15 + .52 * y + 2.65 * hold + 1.89 * land - 3.18 * hop - 4.2 * leap;
    const reach = 11 - 1.12 * near - 3.5 * hold - 2 * hop - 2.46 * leap;
    const tilt = 1.54 * x + 2.4 * h * wave(t, 1.6, .14);
    set(tick, { d: `M${toe - 5 - hold + .3 * tilt + .85 * leap + .6 * hop + .6 * hold - .37 * h * step} ${base - 5 - .67 * tilt + 2.4 * hold}L${toe} ${base}l${reach + .5 * tilt - .64 * (toe - 9) + .88 * leap} ${-reach + .62 * tilt + .93 * y + 1.34 * leap + .96 * hop}` });
    set(wire, { d: `M3 19Q${toe} ${19 + 2 * dip} 21 19` });
  };
};

export const CircleDivide: Drawing = root => {
  const rim = part(root, "ellipse", { cx: 12, cy: 12 });
  const blade = part(root, "g");
  const bar = path(blade, "");
  const peas = [-1, 1].map(side => ({ side, dot: path(blade, "M0 0h.01") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = play(over, hold, click);
    const pop = (1 - hold) * (pulse(click, 0, .2, .48) + .38 * pulse(click, .47, .59, .89));
    const tremble = (1 - hold) * pulse(click, 0, .16, .92) * wave(click, .33);
    const tilt = h * wave(t, 1.85, -.13);
    const roll = h * wave(t, 1.85);
    pose(root, { x: .62 * x + .54 * tilt, y: .66 * y });
    set(rim, { rx: 10 + .54 * hold - .52 * pop, ry: 10 - .58 * near - .81 * hold + .78 * pop + .51 * h * wave(t, .925) });
    pose(rim, { turn: 34 * tilt + 14 * x });
    pose(blade, { x: .69 * x, y: .68 * y, turn: (1 - hold) * (1 - pop) * (8 * x + 19 * tilt) + 11 * tremble });
    const reach = 4 + .79 * near + .63 * h * wave(t, .925, .19) - .55 * hold;
    set(bar, { d: `M${12 - reach} 12h${2 * reach}` });
    for (const { side, dot } of peas) {
      const travel = 3.04 * roll * (1 - .21 * Math.abs(x));
      const gap = 4 + .32 * near - .5 * hold + 1.36 * pop + side * .39 * h * wave(t, .925);
      pose(dot, { cx: 0, cy: 0, x: 12 + .41 * x + side * travel, y: 12 + side * gap, sx: 1 + .23 * near * (1 - hold) + .16 * pop });
    }
  };
};

export const CircleEqual: Drawing = root => {
  const seal = part(root, "ellipse", { cx: 12, cy: 12 });
  const rules = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, hold, click, t }) => {
    const h = play(over, hold, click);
    const parting = (1 - hold) * (pulse(click, 0, .2, .51) + .37 * pulse(click, .5, .65, .94));
    const shiver = (1 - hold) * pulse(click, .08, .27, .92) * wave(click, .31);
    const sway = h * wave(t, 2.05, -.17);
    pose(root, { x: .72 * x, y: .7 * y, turn: 10 * x + 4 * y });
    set(seal, { rx: 10 - .33 * near + .56 * hold + .39 * sway + .65 * shiver, ry: 10 + .34 * near - .45 * sway - 1.1 * hold - .68 * shiver });
    pose(seal, { x: .52 * sway, y: .61 * h * wave(t, 1.025, .06), turn: -33 * sway });
    rules.forEach((rule, i) => {
      const side = 2 * i - 1;
      const swing = h * wave(t - .16 * i, 2.05);
      const reach = 5 - .48 * near + 1.06 * h * wave(t - .18 * i, 2.05, .22) - .64 * hold - .76 * parting;
      const level = 12 + .52 * y + .54 * h * wave(t, 1.025, -.02) + side * (2 + .39 * near * (1 - hold) + .26 * h - .27 * hold + 1.83 * parting);
      set(rule, { d: `M${12 - reach} ${level}h${2 * reach}` });
      pose(rule, { x: .31 * x + .28 * swing, cy: level, turn: 15 * swing });
    });
  };
};

// The mouth follows the pointer more slowly than the needle. Keep each
// brass lip clear of the tip even at the far end of the sweep.
export const CircleGauge: Drawing = root => {
  const dial = path(root, "");
  const hub = part(root, "circle", { r: 2 });
  const needle = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = play(over, hold, click);
    const u = (t % 2.4) / 2.4;
    const rise = .32 * ramp(u, .03, .17) + .35 * ramp(u, .21, .31) + .33 * ramp(u, .36, .46);
    const climb = rise - ramp(u, .64, .97);
    const shake = wave(t, .2) * pulse(u, .39, .51, .72);
    const drop = (1 - hold) * (pulse(click, 0, .19, .42) - .47 * pulse(click, .34, .5, .71) + .19 * pulse(click, .62, .74, 1));
    const gasp = (1 - hold) * pulse(click, 0, .25, .78);
    const look = (x + y) * (1 - .6 * h - hold);
    const sweep = 27 * look + h * (88 * climb - 44 + 6 * shake) + 49 * hold - 65 * drop;
    const aim = (-45 + sweep) * Math.PI / 180;
    const width = Math.atan2(5.7, 12.9) + .16 * near + h * (.12 + .13 * wave(t, 1.2, -.1)) - .22 * hold + .34 * gasp;
    const mouth = aim - (.113 * look + .16 * h * wave(t, 2.4) - .17 * drop);
    const r = 10 - .82 * hold + .36 * h * wave(t, .8);
    const a = mouth - width, b = mouth + width;
    const lip = r + Math.hypot(3.6, 9.3) - 10;
    pose(root, { x: .73 * x, y: .73 * y });
    set(dial, { d: `M${12 + lip * Math.cos(a)} ${12 + lip * Math.sin(a)}A${r} ${r} 0 1 0 ${12 + lip * Math.cos(b)} ${12 + lip * Math.sin(b)}` });
    const cx = 12 + .49 * x + .76 * h * wave(t, 2.4, -.17) - .65 * gasp;
    const cy = 12 + .49 * y + h * (.6 * wave(t, .8, .09) + .2 * shake);
    const length = 7 * Math.SQRT2 + .73 * near + .85 * h * (climb - .5) - 1.13 * hold;
    set(hub, { cx, cy });
    set(needle, { d: `M${cx + 1.4 * Math.SQRT2 * Math.cos(aim)} ${cy + 1.4 * Math.SQRT2 * Math.sin(aim)}L${12 + length * Math.cos(aim)} ${12 + length * Math.sin(aim)}` });
  };
};

export const CircleOff: Drawing = root => {
  const loose = path(root, "");
  const fixed = path(root, "");
  const plank = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = play(over, hold, click);
    const snap = (1 - hold) * (pulse(click, 0, .18, .42) - .48 * pulse(click, .36, .53, .83));
    const rattle = (1 - hold) * pulse(click, .06, .27, .94) * wave(click, .33);
    const strain = h * wave(t, 1.94, -.15);
    const saw = h * (1.44 * wave(t, 1.94) + .51 * wave(t, .97, .1));
    const slip = .41 * (x + y) + saw - 1.41 * snap;
    const reach = 10 - .43 * near - .54 * hold - .19 * Math.abs(slip);
    pose(root, { x: .55 * x, y: .55 * y, turn: 7 * x - 5 * y + 7.3 * strain - 5 * snap });
    set(plank, { d: `M${12 + slip - reach} ${12 + slip - reach}l${2 * reach} ${2 * reach}`, "stroke-width": 2 + .52 * hold });
    const recoil = h * wave(t, .97, -.19);
    const pull = .71 * near + .76 * strain - .66 * hold + .64 * rattle + .28 * recoil;
    const angle = .374 - .07 * near - .11 * strain + .104 * hold - .026 * recoil + .08 * rattle;
    const end = 10 * Math.sin(angle), rim = 10 * Math.cos(angle);
    set(loose, { d: `M${12 - end} ${12 - rim}A10 10 0 0 1 ${12 + rim} ${12 + end}` });
    pose(loose, { x: pull, y: -pull });
    const radius = 10.012 + .67 * strain - .57 * recoil - .73 * hold - .72 * rattle;
    const corner = radius / Math.SQRT2;
    set(fixed, { d: `M${12 + corner} ${12 + corner}A${radius} ${radius} 0 1 1 ${12 - corner} ${12 - corner}` });
  };
};

export const CirclePercent: Drawing = root => {
  const stamp = part(root, "ellipse", { cx: 12, cy: 12 });
  const face = part(root, "g");
  const slash = path(face, "");
  const eyes = [-1, 1].map(side => ({ side, dot: path(face, "M0 0h.01") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = play(over, hold, click);
    const flick = (1 - hold) * (pulse(click, 0, .17, .42) - .45 * pulse(click, .36, .53, .82));
    const seesaw = h * wave(t, 1.7);
    const lean = 6 * x + 3 * y;
    pose(root, { x: .65 * x, y: .65 * y });
    set(stamp, { rx: 10 - .59 * near + .71 * hold, ry: 10 + .39 * near - .87 * hold });
    pose(stamp, { turn: -lean - 38 * seesaw + 24 * flick, x: -.55 * seesaw });
    pose(face, { x: .64 * x, y: .64 * y, turn: (1 - hold) * lean + 18 * seesaw + 17 * hold - 21 * flick });
    const reach = 3 + .45 * near + .61 * h * wave(t, .85, .16) - .61 * hold;
    set(slash, { d: `M${12 + reach} ${12 - reach}l${-2 * reach} ${2 * reach}` });
    for (const { side, dot } of eyes) {
      const bounce = (1 - hold) * pulse(click, .1 + .07 * side, .31 + .07 * side, .68 + .09 * side);
      const roll = wave(t, 1.7, -.08 * side);
      const slide = h * (1.88 * roll - .37 * wave(t, 1.7 / 3, -.24 * side));
      const gap = 3 - .68 * hold + .65 * bounce + .24 * h * wave(t, .85, .13 * side);
      pose(dot, { cx: 0, cy: 0, x: 12 + side * (gap + slide), y: 12 + side * (gap - slide), sx: 1 + .26 * near + .16 * bounce - .18 * hold });
    }
  };
};

export const CirclePile: Drawing = root => {
  const top = part(root, "ellipse");
  const pair = [-1, 1].map(side => ({ side, fruit: part(root, "ellipse") }));
  const base = [-1, 0, 1].map(side => ({ side, fruit: part(root, "ellipse") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = play(over, hold, click);
    const hop = (1 - hold) * (pulse(click, 0, .2, .48) + .38 * pulse(click, .44, .61, .94));
    const catchUp = (1 - hold) * pulse(click, .12, .36, .77);
    const lean = h * wave(t, 2.1);
    const chase = h * wave(t, 2.1, -.09);
    const spread = h * wave(t, 1.05, .17);
    const squish = .4 * hold;
    set(top, {
      cx: 12 + 2.53 * x + 3.28 * lean, cy: 5 - .63 * near + .9 * y + 2.99 * hold - 2.04 * hop + .49 * spread,
      rx: 2 + squish + .18 * spread, ry: 2 - squish - .17 * spread + .15 * hop,
    });
    for (const { side, fruit } of pair) {
      const reach = 4 + .48 * near + .72 * hold + .68 * spread - .5 * catchUp;
      set(fruit, {
        cx: 12 + 1.24 * x + 1.56 * chase + side * reach,
        cy: 12 + .53 * y + 1.31 * hold + .24 * side * chase - .19 * h - .7 * catchUp,
        rx: 2 + squish, ry: 2 - squish + .14 * side * chase,
      });
    }
    for (const { side, fruit } of base) {
      const shuffle = h * wave(t, 1.05, -.03 + .09 * side);
      set(fruit, {
        cx: 12 + .48 * x + .77 * chase + side * (8 + .72 * hold + .52 * shuffle - .44 * catchUp),
        cy: 19 + .37 * y + .39 * hold + .25 * shuffle - .17 * side * x,
        rx: 2 + .26 * hold, ry: 2 - squish,
      });
    }
  };
};
