import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loopWeight(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1));
}

// Work along the shaft. The two halves of the barb always meet its tip.
function arrow(root: SVGGElement, angle: number) {
  const axis = part(root, "g", { transform: `rotate(${angle} 12 12)` });
  const shaft = path(axis, "");
  const barb = path(axis, "");
  return (tip: number, front: number, tail: number, back: number, bow: number, spread: number, depth: number, tilt: number) => {
    // Land squarely in the fork, even when the rest of the stem bows away.
    const third = (tip - tail) / 3;
    const slope = Math.tan(tilt * Math.PI / 180);
    set(shaft, { d: `M${tail} ${back}C${tail + third} ${back + bow} ${tip - third} ${front - third * slope} ${tip} ${front}` });
    set(barb, { d: `M${tip - depth} ${front - spread}L${tip} ${front}L${tip - depth} ${front + spread}` });
    pose(barb, { turn: tilt, cx: tip, cy: front });
  };
}

export const MoveDown: Drawing = root => {
  const lower = arrow(root, 90);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const u = t % 2.1;
    const drop = (1 - hold) * (pulse(click, 0, .19, .41) - .52 * pulse(click, .2, .43, .65) + .32 * pulse(click, .45, .65, .9));
    const unwind = ramp(u, 0, .12) + ramp(u, .31, .44) + ramp(u, .64, .81) - 3 * ramp(u, 1.48, 2.1);
    const lean = -2.1 * x + h * (2.5 * wave(t, 1.05) + 1.55 * wave(t, 2.1, .18)) + 1.8 * drop;
    const tip = 22 + 1.28 * near + .47 * y + h * (1.6 * unwind - 4.05) - 5.8 * hold + 1.16 * drop;
    lower(tip, 12 + lean, 2 + .75 * near + .45 * y + h * (1.15 * unwind - 1.45) + 2 * drop, 12 - .4 * x,
      .65 * near, 4 + .95 * near + .64 * drop, 4 + .6 * hold - .68 * drop, 3.6 * lean);
  };
};

export const MoveLeft: Drawing = root => {
  const sidle = arrow(root, 180);
  const step = (s: number) => ramp(s, 0, .13) + ramp(s, .36, .5) + ramp(s, .73, .87) - 3 * ramp(s, 1, 1.46);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const u = t % 1.6;
    const dart = (1 - hold) * (pulse(click, 0, .15, .38) - .68 * pulse(click, .18, .42, .66) + .5 * pulse(click, .4, .61, .91));
    const chase = (1 - hold) * pulse(click, .08, .3, .63);
    const feet = h * wave(t, .4, -.14);
    const head = 22 + 1.45 * near - .48 * x + h * (1.64 * step(u) - 4.25) - 5.45 * hold + 1.16 * dart;
    const tail = 2 - .65 * x + .8 * near + h * (1.62 * step(u - .13) - 1.7) + 4.2 * chase;
    sidle(head, 12 - 1.45 * y + 1.38 * feet + 1.67 * dart, tail, 12 - .71 * y - 1.28 * feet - 1.42 * chase,
      -1.5 * near + 3 * h * pulse(u, .92, 1.22, 1.6) + 3 * hold, 4 + .65 * near + .8 * feet + hold, 4 + feet, 12 * feet - 11 * hold + 14 * dart);
  };
};

export const MoveRight: Drawing = root => {
  const drift = arrow(root, 0);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const reach = (1 - hold) * (pulse(click, .04, .23, .53) - .65 * pulse(click, .26, .51, .81));
    const lunge = (1 - hold) * (pulse(click, 0, .14, .5) + .42 * pulse(click, .45, .64, .95));
    const nod = h * (2.28 * wave(t, 2.4, .06) + 1.08 * wave(t, .8));
    const head = 22 + 1.34 * near + .45 * x + h * (2.1 * wave(t, 2.4, -.23) - 1.4) - 5.2 * hold + 1.25 * reach;
    const tail = 2 + 1.35 * near + .6 * x + h * (2.9 * wave(t, 2.4, -.35) + .6) + 5 * lunge;
    drift(head, 12 + 1.86 * y + nod - 1.8 * reach, tail, 12 + .8 * y + 2.3 * h * wave(t, 2.4, -.29) + 2 * lunge,
      -2.4 * near + 4.4 * h * wave(t, 2.4, -.09) + 6.6 * hold + 4 * lunge, 4 + .83 * near - .48 * hold, 4 + .36 * near + .7 * reach, 3.7 * nod - 12 * reach + 4 * y);
  };
};

export const MoveUp: Drawing = root => {
  const sprout = arrow(root, -90);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const u = t % 1.8;
    const shoot = (1 - hold) * (pulse(click, 0, .17, .38) - .88 * pulse(click, .21, .43, .65) + .6 * pulse(click, .44, .64, .94));
    const open = (1 - hold) * (pulse(click, .05, .27, .55) + .5 * pulse(click, .48, .69, .94));
    const grow = 2.7 * ramp(u, 0, .23) + 3 * ramp(u, .44, .71) - 5.7 * ramp(u, 1.07, 1.8);
    const leaves = h * (pulse(u, .12, .38, .62) + 1.5 * pulse(u, .58, .99, 1.63));
    const sway = 2.15 * x + 2.37 * h * wave(t, 1.8) - 1.55 * shoot;
    const height = 22 + 1.55 * near - .4 * y + h * (grow - 5.05) - 4.35 * hold + 1.1 * shoot;
    sprout(height, 12 + sway, 2 - .45 * y + 1.2 * shoot, 12 + .4 * x,
      1.85 * near + 4.2 * h * wave(t, 1.8, .32) - 4.8 * hold - 3.4 * shoot,
      4 + .44 * near * (1 - hold) + .62 * leaves + .96 * open, 4 + .44 * hold - .24 * leaves - .38 * open, 2.2 * sway + 2.4 * leaves + hold);
  };
};

export const MouseRight: Drawing = root => {
  const wheel = path(root, "M12 7.318V10");
  path(root, "M19 10v5a7 7 0 0 1-14 0V9c0-3.527 2.608-6.515 6-7");
  const button = part(root, "circle", { cx: 17, cy: 4, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const u = t % 1.8;
    const tap = h * (pulse(u, 0, .12, .25) + pulse(u, .25, .36, .48) + pulse(u, .48, .62, .77));
    const dash = h * pulse(u, .55, 1.08, 1.66);
    const hop = h * pulse(u, 1.19, 1.49, 1.8);
    const shimmy = h * wave(t, .45) * (.33 + .67 * dash);
    const wriggle = (1 - hold) * wave(click, .44) * pulse(click, 0, .14, .97);
    const spring = (1 - hold) * pulse(click, .04, .24, .58);
    pose(root, { x: .81 * x + 2.42 * dash + .94 * shimmy + 2.5 * wriggle, y: .77 * y - 1.92 * hop + .83 * hold - .86 * spring,
      turn: 4.5 * near + 3 * x + 10 * shimmy - 9 * hop - 11 * wriggle });
    const perk = (1 - hold) * (1 - .8 * over) * (1 - spring);
    pose(wheel, { y: 1.1 * hold + .52 * tap - .46 * spring });
    pose(button, { x: (1.39 * near + .49 * x) * perk - .55 * tap - .55 * hold + .45 * spring,
      y: (-.7 * near + .42 * y) * perk + 1.82 * tap + 1.85 * hold - 1.14 * spring });
  };
};

export const MouthOff: Drawing = root => {
  const lips = part(root, "g");
  path(lips, "M13.074 7.417a2.6 2.6 0 0 1 2.989.099c1.829 1.36 3.053 2.076 5.479 3.644a1 1 0 0 1 .308 1.368 11.6 11.6 0 0 1-1.617 2.05");
  path(lips, "M2 12a50.5 50.5 0 0 0 10.99.99");
  path(lips, "M21 11a1 1 0 0 1 1 1 51 51 0 0 1-3.734.61");
  path(lips, "M7.695 7.695c-1.7 1.247-2.92 1.967-5.238 3.464a1 1 0 0 0-.307 1.369 11.6 11.6 0 0 0 14.766 4.388");
  const finger = path(root, "M2 2 22 22");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const u = t % 1.65;
    const purse = h * (.5 + .5 * wave(t, 1.65, -.15));
    const hum = h * wave(t, .33);
    const slide = h * (1.65 * pulse(u, .58, 1.06, 1.5) - .72 * wave(t, 1.65));
    const tap = (1 - hold) * pulse(click, 0, .18, .39);
    const sigh = (1 - hold) * pulse(click, .19, .44, .87);
    const width = 1 - .08 * near - .18 * purse + .05 * hold + .07 * sigh;
    const height = 1 - .09 * near + .1 * purse + .07 * hum - .13 * hold - .15 * tap + .17 * sigh;
    pose(root, { x: .84 * x, y: .87 * y, turn: -4 * near + 3 * x + 2.7 * hum + 10 * hold + 9 * tap });
    pose(lips, { sx: width, sy: height });
    // Follow the two gaps in the lip outline even when the mouth purses.
    const along = -1.27 * near + slide + 2.65 * tap - .55 * sigh;
    pose(finger, { x: along * width, y: along * height, turn: Math.atan2(height, width) * 180 / Math.PI - 45 });
  };
};

export const Move3d: Drawing = root => {
  const axes = path(root, "");
  const depth = path(root, "");
  const top = path(root, "");
  const right = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const u = t % 2;
    const unfold = (1 - hold) * pulse(click, 0, .16, .4);
    const snap = (1 - hold) * pulse(click, .075, .26, .57);
    const echo = (1 - hold) * pulse(click, .32, .54, .94);
    const pivot = h * wave(t, 2);
    const left = 5 + 1.04 * x + .79 * near + 1.58 * pivot + .75 * hold - 1.17 * unfold;
    const base = 19 + .97 * y - .6 * near + 1.55 * h * wave(t, 2, -.25) - .76 * hold + 1.3 * snap;
    const up = 3 - 2 * near + .47 * y + 5 * hold + h * (3.26 - 3.95 * pulse(u, 0, .32, .92)) - .96 * unfold + 1.42 * echo;
    const side = 21 + .76 * near + .46 * x - 4.35 * hold + h * (3.6 * pulse(u, .92, 1.33, 1.69) + 3 * pulse(u, 1.49, 1.75, 2) - 1.64) + 2.42 * snap - 1.24 * echo;
    const probe = 6 + .83 * near - 2.5 * hold + h * (4.22 * pulse(u, .36, .81, 1.34) - 1.25) + 3 * echo;
    set(axes, { d: `M${left} ${up}V${base}H${side}` });
    set(depth, { d: `M${left} ${base}l${probe + pivot} ${-probe + pivot}` });
    set(top, { d: `M${left - 3 - .6 * near} ${up + 3}L${left} ${up}l${3 + .6 * near} 3` });
    set(right, { d: `M${side - 3} ${base - 3}l3 3-3 3` });
  };
};

export const NotepadText: Drawing = root => {
  const rings = [8, 12, 16].map(x => path(root, `M${x} 2v4`));
  part(root, "rect", { x: 4, y: 4, width: 16, height: 18, rx: 2 });
  const lengths = [6, 8, 5];
  const lines = lengths.map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const nod = h * wave(t, 2.1);
    const flip = (1 - hold) * (pulse(click, 0, .17, .43) - .7 * pulse(click, .21, .48, .86));
    pose(root, { x: .82 * x + .58 * nod, y: .64 * y + .81 * h * wave(t, .7) + hold - flip,
      turn: -4 * near + 2.35 * x + 5.9 * nod + 6 * hold + 8 * flip });
    for (let i = 0; i < 3; i++) {
      const u = (t + 2.1 - i * .54) % 2.1;
      const tick = h * pulse(u, .18, .36, .57);
      const write = h * (pulse(u, 1.26, 1.88, 2.1) + pulse(u, 0, .04, .25) * .13);
      const scribble = (1 - hold) * (pulse(click, i * .12, i * .12 + .16, i * .12 + .39) - .58 * pulse(click, i * .12 + .24, i * .12 + .42, i * .12 + .7));
      pose(rings[i], { cx: 8 + 4 * i, cy: 4, turn: 6 * near + 19 * tick - 17 * scribble, y: -.88 * tick + .51 * hold });
      const lead = i === 0 ? near : 0;
      const start = 8 + .56 * lead + .5 * write - .55 * scribble;
      const end = 8 + lengths[i] + 1.36 * lead - 3.15 * write - 2.95 * hold + (i === 1 ? .55 : 1.34) * scribble;
      const row = 10 + 4 * i;
      set(lines[i], { d: `M${start} ${row}L${end} ${row - .74 * lead - .67 * tick + .72 * scribble}` });
    }
  };
};

export const OctagonMinus: Drawing = root => {
  const coat = path(root, "M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688a2 2 0 0 1 .586 1.414v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688A2 2 0 0 1 15.312 22H8.688a2 2 0 0 1-1.414-.586z");
  const arm = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const deny = h * wave(t, 1.84);
    const shake = h * wave(t, .46, .13) * (.8 + .2 * wave(t, 1.84, -.25));
    const rock = (1 - hold) * (pulse(click, 0, .16, .36) - .71 * pulse(click, .2, .4, .62) + .35 * pulse(click, .42, .65, .94));
    pose(root, { x: .83 * x, y: .85 * y + .65 * hold });
    pose(coat, { x: 1.24 * shake + .44 * deny + .99 * rock, turn: 5.3 * near + 2.6 * y + 10 * shake - 5.6 * deny + 19 * rock - 6 * hold });
    const middle = 12 + .32 * x + 2.42 * deny + .74 * shake;
    const reach = 4 + 1.08 * near + 1.29 * hold - 1.25 * deny * deny - .26 * rock;
    set(arm, { d: `M${middle - reach} ${12 + .62 * y - .74 * near + .75 * hold}h${2 * reach}` });
  };
};

export const PcCase: Drawing = root => {
  const casework = part(root, "rect", { x: 5, width: 14, rx: 2 });
  const power = path(root, "M15 14h.01");
  const slot = path(root, "");
  const lower = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const u = t % 1.92;
    const hum = h * wave(t, .48);
    const glow = h * (pulse(u, .47, .78, 1.13) + .8 * pulse(u, 1.08, 1.32, 1.65));
    const blink = (1 - hold) * (pulse(click, 0, .13, .29) - .38 * pulse(click, .15, .34, .66));
    const shut = (1 - hold) * (pulse(click, .06, .24, .49) - .21 * pulse(click, .28, .52, .91));
    const drawer = h * pulse(u, 0, .53, 1.57);
    const tuck = 3.12 * hold - 1.39 * shut + .72 * hum;
    pose(root, { x: .91 * x + .64 * hum, y: .63 * y - .35 * tuck, turn: -4.6 * near + 2.6 * x + 4.4 * h * wave(t, 1.92) + 5 * shut });
    set(casework, { y: 2 + tuck, height: 20 - tuck });
    const top = 6 + tuck;
    const offset = .83 * near + .18 * x - .83 * drawer - 1.08 * shut - .64 * hold;
    const span = 3 + .48 * drawer - .68 * shut - .27 * near;
    set(slot, { d: `M${12 + offset - span} ${top}q${span} ${2.12 * drawer} ${2 * span} 0` });
    set(lower, { d: `M9 ${10 + .95 * tuck + 1.04 * drawer}h6` });
    pose(power, { cx: 15, cy: 14, x: -.48 * glow - .42 * blink, y: .94 * tuck + 1.25 * drawer + .91 * glow + .62 * blink, sx: 1 + .81 * glow + .75 * blink + .16 * hold });
  };
};
