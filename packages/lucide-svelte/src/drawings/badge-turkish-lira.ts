import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function knock(click: number, hold: number, lag = 0) {
  return (1 - hold) * (pulse(click, lag, .18 + lag, .49 + lag) + .36 * pulse(click, .49 + lag, .64 + lag, .84 + lag));
}

export const BadgeTurkishLira: Drawing = root => {
  const rim = path(root, "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76");
  const boat = part(root, "g");
  const hull = path(boat, "");
  const oar = path(boat, "m15 8-6 3");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const row = h * wave(t, 1.85) + knock(click, hold);
    const rock = h * wave(t, 1.85, -.15) + knock(click, hold, .12);
    const wake = h * wave(t, .925, -.14) + knock(click, hold, .16);
    pose(rim, { turn: 9 * near + 3 * x + 10 * rock, sx: 1 + .045 * wake, sy: 1 - .035 * wake - .06 * hold });
    pose(boat, { turn: -6 * near + 6 * x + 12 * rock, x: .5 * x + .5 * rock, y: .43 * y - .37 * rock + .6 * hold });
    set(hull, { d: `M11 7V${17 - hold}a${5 - hold} ${5 - hold} 0 0 0 ${5 - hold} ${hold - 5}` });
    // Counter the hull’s roll so the oar always climbs to the right.
    pose(oar, { cx: 11, cy: 10, turn: 3 * near * (1 - hold) + 9 * row + 10 * hold - 12 * rock, x: -.95 * row, y: .75 * row + .62 * near + .5 * hold });
  };
};

function banknote(root: SVGGElement) {
  const paper = part(root, "g");
  const edge = path(paper, "");
  const left = path(paper, "M6 12h.01");
  const right = path(paper, "M18 12h.01");
  const eye = part(paper, "ellipse");
  return { paper, edge, left, right, eye };
}

export const BanknoteCheck: Drawing = root => {
  const { paper, edge, left, right, eye } = banknote(root);
  const tick = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t % 2.2;
    const look = h * wave(t, 2.2, -.05);
    const flutter = h * wave(t, 1.1, -.08) + knock(click, hold, .11);
    const sign = h * (pulse(u, .94, 1.62, 2.2) - pulse(u, .3, .83, 1.32)) + knock(click, hold);
    const lift = 1.25 * near + .78 * flutter - .7 * hold;
    pose(paper, { turn: 3.8 * x - 3 * near + 3 * flutter, y: -.65 * near + .5 * y - .7 * look });
    set(edge, { d: `M${11.748 - 1.4 * near - 1.4 * sign} 18Q6 18 4 18a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Q12 ${6 - 2.1 * lift} 20 6a2 2 0 0 1 2 2V${12.875 - 1.9 * near - .55 * flutter - 1.5 * sign}` });
    set(eye, { cx: 12 + .45 * x, cy: 12 + .31 * y - .14 * near, rx: 2 + .49 * near + .45 * look, ry: 2 + .59 * near + .64 * look - .68 * hold });
    const wink = h * pulse(u, .32, .56, .83) + knock(click, hold, .04);
    const blink = h * pulse(u, .67, .92, 1.17) + knock(click, hold, .15);
    pose(left, { cx: 6, x: -.42 * near, y: -1.5 * wink, sx: 1 + .3 * wink, sy: 1 - .38 * wink });
    pose(right, { cx: 18, x: .42 * near, y: -1.5 * blink, sx: 1 + .3 * blink, sy: 1 - .38 * blink });
    set(tick, { d: `M${16 - .5 * near - .6 * sign + hold} ${19 - near}L18 ${21 - near + hold}l${4 + .65 * sign - hold} ${-4 - 1.25 * sign + hold}` });
    pose(tick, { x: -.22 * near + .38 * x, y: .4 * y - .15 * sign, turn: -5 * near + 12 * hold, cx: 18, cy: 20 });
  };
};

export const BanknoteX: Drawing = root => {
  const { paper, edge, left, right, eye } = banknote(root);
  const slash = path(root, "m17 17 5 5");
  const back = path(root, "m22 17-5 5");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t % 1.9;
    const lift = knock(click, hold);
    const flop = knock(click, hold, .16);
    const sag = h * wave(t, 1.9, -.12) - .57 * flop;
    const curl = h * wave(t, 1.9, .04) + .5 * near - hold;
    pose(paper, { turn: 4 * near + 3 * x + 3 * sag - 9 * hold - 4 * flop, y: -.8 * near + .5 * y - 1.4 * hold + 1.1 * flop, x: -.55 * near - .9 * hold + .4 * x });
    set(edge, { d: `M${13 - 1.2 * near - hold} ${18 + 1.4 * sag}Q8 ${18 + 2 * sag} 4 18a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Q12 ${6 + 3 * sag} 20 6a2 2 0 0 1 2 2Q22 12 ${22 - 1.08 * curl} ${13 - 2.2 * near + 1.45 * curl - hold - 1.65 * lift}` });
    set(eye, { cx: 12, cy: 12 + 1.44 * sag + .45 * y, rx: 2 + .4 * near - .45 * sag, ry: 2 + .42 * sag });
    pose(left, { y: -.9 * sag });
    pose(right, { x: -.5 * near, y: -.55 * curl + .4 * sag - .7 * lift });
    const first = h * pulse(u, .43, .8, 1.31);
    const second = h * pulse(u, .83, 1.25, 1.85);
    const cross = { cx: 19.5, cy: 19.5, x: .45 * x, y: .45 * y - 1.45 * lift };
    pose(slash, { ...cross, turn: -10 * near + 23 * first, sx: 1 + .14 * near - .22 * second + .18 * first - .2 * hold });
    pose(back, { ...cross, turn: -10 * near - 20 * second, sx: 1 + .14 * near - .22 * first + .18 * second - .2 * hold });
  };
};

export const BatteryExclamationPoint: Drawing = root => {
  const dot = path(root, "M10 16h.01");
  const jab = path(root, "");
  const left = path(root, "M6 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2");
  const right = path(root, "M14 6h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2");
  const cap = path(root, "M22 14v-4");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const split = .65 * near + .96 * h * wave(t, 1.6) - 1.95 * hold + .7 * knock(click, hold, .1);
    const strike = h * wave(t, .8, -.15) - knock(click, hold);
    const rattle = h * wave(t, .4, -.21) + knock(click, hold, .13);
    const hop = h * wave(t, .8, -.3) - knock(click, hold, .09);
    const offset = .45 * x;
    pose(left, { x: -split + offset, y: .65 * y - .7 * strike, turn: -4 * near + 8 * hold, cx: 4 });
    pose(right, { x: split + offset, y: .65 * y + .7 * strike, turn: 4 * near - 8 * hold, cx: 16 });
    pose(cap, { cx: 22, x: split + offset + .37 * rattle, y: .8 * y + 1.85 * rattle, turn: 10 * rattle + 7 * near });
    const tip = 12 - near + 1.65 * strike + .55 * y + 1.6 * hold;
    set(jab, { d: `M${10 + x - .8 * strike} ${8 - .7 * near + 2 * strike + .55 * y + 1.9 * hold}L${10 + offset} ${tip}` });
    pose(dot, { x: offset + .55 * x * (1 - hold), y: tip - 12 + .7 * hop - .35 * near });
  };
};

export const BookExclamationPoint: Drawing = root => {
  const cover = path(root, "");
  const stroke = path(root, "");
  const dot = path(root, "M12 13h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t % 2;
    const pop = knock(click, hold);
    const thump = knock(click, hold, .13);
    const flap = h * (pulse(u, 0, .69, .96) + .61 * pulse(u, 1.02, 1.55, 1.83));
    const bend = h * wave(t, 1, .17) + thump;
    const skip = h * wave(t, 1, .34) + pop;
    const right = 20 - 1.65 * near + .85 * x - 3.6 * flap + 2.2 * thump + 1.65 * hold;
    const top = 2 + .66 * y + 1.84 * flap + 1.3 * hold;
    const page = 17 - .9 * near - 1.15 * flap + 1.25 * thump + .8 * hold;
    set(cover, { d: `M4 19.5V4.5A2.5 2.5 0 0 1 6.5 2L${right - 1} ${top}q1 0 1 1V${page}L20 21a1 1 0 0 1-1 1H6.5C${3.17 - bend} 22 ${3.17 - bend} 17 6.5 17L${right} ${page}` });
    const center = 12 - .85 * near - 1.6 * flap + .7 * x;
    const bottom = 9 + .32 * y - .34 * near - .96 * skip + 1.78 * hold;
    set(stroke, { d: `M${center + h * wave(t, .5) + .6 * x} ${bottom - 3 + .71 * skip - .92 * hold + .48 * flap}L${center} ${bottom}` });
    pose(dot, { x: center - 12 + .6 * x + .85 * bend, y: bottom - 9 - .56 * near - .18 * flap - .21 * skip - .58 * hold });
  };
};

function binding(root: SVGGElement) {
  const left = path(root, "M8 2v3");
  const right = path(root, "M16 2v3");
  const line = path(root, "");
  return (a: number, b: number, lean: number, bow: number) => {
    pose(left, { cx: 8, cy: 3, turn: lean, y: a });
    pose(right, { cx: 16, cy: 3, turn: lean, y: b });
    set(line, { d: `M3 9Q12 ${9 + 2 * bow} 21 9` });
  };
}

export const Calendar1: Drawing = root => {
  const pegs = binding(root);
  const sheet = part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const one = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t % 2.1;
    const pop = knock(click, hold);
    const tall = h * wave(t, 2.1, -.31) + pop;
    const left = h * pulse(u, .62, .89, 1.26);
    const right = h * pulse(u, 1, 1.32, 1.76);
    const up = .92 * near + .87 * tall - 1.9 * hold;
    pegs(1.35 * left - knock(click, hold, .08), 1.35 * right - knock(click, hold, .16),
      14 * x - 13 * near + 16 * tall, -.95 * near - .75 * tall + .72 * (left + right) + 1.6 * hold);
    const tug = h * wave(t, 1.05, -.18) + knock(click, hold, .12);
    set(sheet, { y: 3 - .45 * near + .53 * tug, height: 18 + 1.1 * near - 1.25 * tug - 1.05 * hold });
    const top = 13 - up + .46 * y;
    set(one, { d: `M${11 - near - .6 * tall} ${top + .45 * near + .55 * hold}L12 ${top}V${17 + .58 * near + .36 * tall + .46 * y}` });
    pose(one, { cx: 12, cy: 17, turn: 8 * x - 22 * h * pulse(u, 0, .42, 1) - 6 * hold, x: .8 * x + .55 * tall });
  };
};

function diary(root: SVGGElement, side: -1 | 1) {
  const pegs = binding(root);
  const frame = path(root, "");
  const arrow = path(root, "");
  const sweep = side < 0 ? 1 : 0;
  function draw(tip: number, height: number, length: number, curl: number, reach: number, tug: number) {
    const end = 12 + side * .35 - side * 2.1 * curl;
    const edge = 12 + side * 9;
    set(frame, { d: `M${edge - side * curl} ${12.34 - 1.4 * curl}Q${edge} 10 ${edge} 9V5`
      + `a2 2 0 0 ${sweep} ${-2 * side}-2Q12 ${3 - 1.8 * tug} ${12 - 7 * side} 3`
      + `a2 2 0 0 ${sweep} ${-2 * side} 2v${14 + tug}a2 2 0 0 ${sweep} ${2 * side} 2`
      + `Q${12 - 3 * side} ${21 + tug} ${end} ${21 - 1.55 * curl}` });
    const head = tip - side * (3 + reach);
    set(arrow, { d: `M${head} ${height - 3}L${tip} ${height}L${head} ${height + 3}M${tip} ${height}h${-side * length}` });
  }
  return { draw, pegs };
}

export const CalendarArrowLeft: Drawing = root => {
  const page = diary(root, -1);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t % 2.3;
    const thumb = h * (pulse(u, .08, .38, 1.08) + pulse(u, 1.08, 1.46, 2.3));
    const dart = knock(click, hold);
    const curl = h * (pulse(u, .28, .72, 1.2) + pulse(u, 1.31, 1.84, 2.3)) + knock(click, hold, .13);
    const sway = h * wave(t, 1.15, -.1);
    const tip = 3 - .96 * near + .4 * x + 2.35 * h - 2.4 * thumb - .85 * dart + 2.4 * hold;
    page.draw(tip, 18 + .65 * y - 1.05 * curl - .8 * hold, 6 - 1.5 * h + 1.55 * (thumb + dart) - 2.2 * hold, .55 * near + curl + .6 * hold, .6 * (thumb + dart) - .55 * hold, .36 * near + .72 * sway - .85 * hold);
    page.pegs(.52 * sway, -.52 * sway, -21 * near - 26 * (thumb + dart) + 13 * sway + 36 * hold, -.85 * near + .45 * y - 1.15 * sway + 1.15 * hold);
  };
};

export const CalendarArrowRight: Drawing = root => {
  const page = diary(root, 1);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const flight = h * wave(t, 1.65, -.27) + knock(click, hold);
    const stretch = h * wave(t, 1.65, -.12) + knock(click, hold, .06);
    const lift = h * wave(t, 1.65, -.41) + knock(click, hold, .13);
    const tip = 21 + .88 * near + .45 * x + 1.14 * flight - 2.55 * hold;
    page.draw(tip, 18 + .55 * y - .86 * flight - .6 * hold, 6 + .66 * near + 1.65 * stretch - 2.5 * hold, 1.02 * near + .42 * lift + .35 * hold, .64 * near + .42 * flight - 1.45 * hold,
      .52 * near + .84 * h * wave(t, .825, .09) + .6 * stretch - 1.15 * hold);
    page.pegs(-.8 * lift, -1.08 * lift, 18 * near + 14 * x + 22 * flight - 38 * hold, 1.05 * near - .5 * y + 1.25 * lift - 2.1 * hold);
  };
};

export const CircleChevronsUp: Drawing = root => {
  const ring = part(root, "ellipse");
  const upper = path(root, "");
  const lower = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t % 1.8;
    const first = h * (pulse(u, 0, .29, .92) + .8 * pulse(u, .94, 1.19, 1.8)) + knock(click, hold);
    const second = h * (pulse(u, .13, .53, 1.06) + pulse(u, 1.05, 1.42, 1.8)) + knock(click, hold, .16);
    const pipe = h * wave(t, .9, -.23) + knock(click, hold, .1);
    set(ring, { cx: 12, cy: 12, rx: 10 - .55 * near - .54 * pipe + 1.45 * hold, ry: 10 + .86 * near + .86 * pipe - 1.55 * hold });
    const peak = 7 - 1.25 * near + .55 * y - 1.65 * first + 3.85 * hold;
    const chase = 13 + .55 * y - .42 * near - 2.65 * second + 2.64 * hold;
    const width = 3 + .82 * near + .74 * second;
    const middle = 12 + 1.15 * x;
    set(upper, { d: `M${12 - width} ${peak + 3 - hold}L${middle} ${peak}L${12 + width} ${peak + 3 - hold}` });
    set(lower, { d: `M${12 - width} ${chase + 3 - hold}L${middle} ${chase}L${12 + width} ${chase + 3 - hold}` });
  };
};

export const CircleDashedCheck: Drawing = root => {
  const dashes = Array.from({ length: 8 }, () => path(root, ""));
  const check = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t % 2.4;
    const finish = knock(click, hold);
    const draw = h * (pulse(u, 1.04, 1.83, 2.4) - pulse(u, 0, .53, .88) - .52 * pulse(u, .78, .94, 1.24)) + finish;
    // Retrace the step so a press can interrupt it without unwinding a full turn.
    const step = h * (ramp(u, .1, 1.62) - ramp(u, 1.7, 2.4));
    for (let i = 0; i < 8; i++) {
      const hop = h * wave(t, 1.2, -i / 8) + knock(click, hold, i * .02);
      const radius = 10 + .9 * hop - .5 * hold;
      const half = 1.9 + .26 * hop + .15 * hold;
      const top = 12 - Math.sqrt(radius * radius - half * half);
      set(dashes[i], { d: `M${12 - half} ${top}a${radius} ${radius} 0 0 1 ${2 * half} 0` });
      pose(dashes[i], { turn: 45 * i + 11 * near + 4 * x + 45 * step + 12 * finish });
    }
    const length = 5.5 - .32 * near + 1.6 * draw - 1.57 * hold;
    set(check, { d: `M8 12l2.5 2.5 ${length} ${-length}` });
    pose(check, { x: .64 * x - .9 * draw, y: -.95 * near + .55 * y + 1.2 * hold + 1.1 * draw, turn: -6 * near + 9 * draw });
  };
};
