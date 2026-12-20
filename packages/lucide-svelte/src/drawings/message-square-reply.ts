import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function spring(click: number, hold: number, delay = 0) {
  return (1 - hold) * (pulse(click, delay, delay + .18, delay + .46)
    - .32 * pulse(click, delay + .38, delay + .54, delay + .78));
}

export const MessageSquareReply: Drawing = root => {
  const paper = path(root, "");
  const shaft = path(root, "");
  const point = path(root, "m11 8-3 3 3 3");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const dart = spring(click, hold);
    const snap = spring(click, hold, .12);
    const back = h * wave(t, 1.75);
    const dip = h * wave(t, 1.75, -.17);
    const sweep = h * wave(t, 1.75, -.34);
    const tipX = 8 - .77 * near + .52 * x - 1.35 * back - 1.48 * dart + .35 * hold;
    const tipY = 11 + .62 * y + .62 * back + 1.58 * hold - .76 * dart;
    const bend = 11 + 1.94 * dip + 1.57 * hold - 2.15 * snap;
    const end = 16 + .6 * x - 1.15 * dip - 1.34 * hold + 1.5 * snap;
    // Let the point follow the dipping shaft so the barbs stay open.
    const turn = 8 * (bend - tipY) + (1 - hold) * (-8 * near + 3 * y - 4 * back) + 14 * dart;
    pose(point, { cx: 8, cy: 11, x: tipX - 8, y: tipY - 11, turn });
    set(shaft, { d: `M${tipX} ${tipY}Q${tipX + 3} ${bend} ${end - 2} ${bend}a2 2 0 0 1 2 2v1` });
    const tail = 1.1 * near + 2.25 * sweep + snap - 1.6 * hold;
    set(paper, { d: `M22 17a2 2 0 0 1-2 2H${6.828 + tail}a2 2 0 0 0-1.414.586L${3.212 + .52 * tail} 21.788a.7.7 0 0 1-1.212-.502L2 5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z` });
    pose(root, { turn: 2 * x + 5.4 * sweep - 3 * snap, y: .25 * y + .67 * dip });
  };
};

export const MidiPort: Drawing = root => {
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const notch = path(root, "");
  const pins = [[6, 12], [8, 16], [12, 18], [16, 16], [18, 12]].map(([cx, cy]) =>
    ({ cx, cy, pin: path(root, `M${cx} ${cy}h.01`) }));
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const tap = spring(click, hold, .13);
    const beat = h * wave(t, 1.8 / 3);
    const depth = 5 + 1.22 * near + .52 * y + 1.21 * beat + .3 * hold - 1.32 * tap;
    set(notch, { d: `M15 2.458V${depth}a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V2.458` });
    pins.forEach(({ cx, cy, pin }, i) => {
      const sing = h * wave(t, 1.8, -.2 * i);
      const out = spring(click, hold, .05 * i);
      const spread = .145 * out - .21 * hold - .08 * near;
      pose(pin, { cx, cy, x: (cx - 12) * spread + .42 * x + .16 * sing,
        y: (cy - 12) * spread + .45 * y - 1.11 * sing - .53 * hold - .55 * h,
        sx: 1 + .26 * out + .14 * sing,
        sy: 1 + .26 * out + .14 * sing - (i === 0 ? .29 * (near - h) : 0) });
    });
    pose(root, { turn: 7 * x + 6 * h * wave(t, 1.8) - 5 * tap, y: .32 * y - .38 * beat });
  };
};

export const PanelTopDashed: Drawing = root => {
  const frame = part(root, "rect", { x: 3, width: 18, rx: 2 });
  const marks = [4, 9.5, 14.5, 20].map((cx, i) => {
    const half = i === 0 || i === 3 ? 1 : .5;
    return { cx, line: path(root, `M${cx - half} 9h${2 * half}`) };
  });
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const spread = spring(click, hold);
    const shiver = spring(click, hold, .1);
    const march = wave(t, 1.6);
    const lift = .8 * near + 1.35 * h * wave(t, 1.6, -.16) - 2 * hold + shiver;
    set(frame, { y: 3 - lift, height: 18 + lift });
    marks.forEach(({ cx, line }, i) => {
      const step = h * wave(t, .8, -.17 * i);
      const inset = .12 * near + .091 * h + .087 * hold - .1 * spread;
      pose(line, { cx, cy: 9, x: (12 - cx) * inset + .68 * x + 1.44 * h * march,
        y: .63 * y + (i % 2 ? .61 : -.61) * (near - hold) - 1.38 * step + 1.8 * hold - spread,
        turn: 18 * step + 8 * x });
    });
    pose(root, { turn: 2.4 * x + 2 * h * wave(t, .8) + 5 * shiver - 4 * spread, y: .3 * y });
  };
};

export const PowerOff: Drawing = root => {
  const bowl = path(root, "");
  const lip = path(root, "M18.36 6.64A9 9 0 0 1 20.77 15");
  const wick = path(root, "");
  const pole = path(root, "m2 2 20 20");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const twang = spring(click, hold);
    const pop = spring(click, hold, .1);
    const sweep = h * wave(t, 1.7);
    const sag = 1.15 * h * wave(t, 1.7, -.19) + 1.92 * hold - 1.34 * pop;
    const angle = -6 * near + 3 * x - 10 * sweep + 19 * twang + 6 * hold;
    // The two ends of the bowl ride on the pole as its belly sags.
    set(bowl, { d: `M6.16 6.16a9 ${9 + sag} 45 1 0 12.68 12.68` });
    pose(bowl, { turn: angle });
    pose(pole, { turn: angle, sx: 1 - .08 * near - .12 * hold + .04 * twang });
    pose(lip, { turn: angle, y: .43 * sag });
    const duck = 1.06 * near + .51 * y + 1.35 * h * wave(t, 1.7, -.29) + 1.66 * hold - 1.66 * pop;
    const slope = (45 + angle) * Math.PI / 180;
    const stemX = 12 + .72 * x;
    const limit = 12 + (stemX - 12) * Math.tan(slope) - 3.45 / Math.cos(slope);
    const end = Math.min(limit, 6 + duck - 1.37 * hold - .5 * sweep + .6 * pop);
    set(wick, { d: `M${stemX} ${Math.min(2 + duck, end - 2.4)}V${end}` });
  };
};

export const RectangleEllipsis: Drawing = root => {
  const frame = part(root, "rect", { rx: 2 });
  const dots = [7, 12, 17].map(cx => path(root, `M${cx} 12h.01`));
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const open = spring(click, hold);
    const purse = .92 * near + 1.05 * h * wave(t, 1.85, -.32) + .74 * hold - 1.45 * open;
    const squeeze = 1.64 * hold + .92 * h * wave(t, 1.85, -.4) - 1.64 * open;
    set(frame, { x: 2 + purse, width: 20 - 2 * purse, y: 6 + squeeze, height: 12 - 2 * squeeze });
    dots.forEach((dot, i) => {
      const gulp = h * wave(t, 1.85, -.18 * i);
      const pop = spring(click, hold, .09 * i);
      pose(dot, { cx: 7 + 5 * i, x: .65 * x + (1 - i) * .64 * purse,
        y: .44 * y + (i === 0 ? .95 * (near - hold) : 0) + 1.82 * gulp + 1.05 * hold - 2.42 * pop,
        sx: 1 + .16 * near - .24 * gulp + .32 * pop });
    });
    pose(root, { turn: 3 * x - 3.3 * h * wave(t, 1.85) + 3 * open, y: .42 * y + .67 * h * wave(t, 1.85, -.21) });
  };
};

export const RefreshCcwDot: Drawing = root => {
  const round = part(root, "g");
  const hands = [0, 180].map(turn => {
    const arm = part(round, "g");
    pose(arm, { turn });
    path(arm, "M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8");
    return path(arm, "M3 3v5h5");
  });
  const stove = part(root, "circle", { cx: 12, cy: 12, r: 1 });
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    // Keep the watchman's footing through a press. Only the curl yields to pressure.
    const stride = over * (.5 + .5 * wave(t, 2, -.2));
    const curl = h * wave(t, 1, -.14);
    const unwind = spring(click, hold);
    const blink = spring(click, hold, .14);
    pose(round, { turn: 15 * near + 5 * x - 98 * stride + 12 * hold - 56 * unwind,
      sx: 1 - .06 * near - .07 * curl - .12 * hold + .08 * unwind });
    hands.forEach((hand, i) => pose(hand, { cx: 3, cy: 8,
      turn: 5 * near + (i ? 3 : -3) * y - 8 * curl + 2 * hold - 17 * unwind }));
    pose(stove, { sx: 1 - .55 * blink });
  };
};

export const Rows4: Drawing = root => {
  const frame = part(root, "rect", { x: 3, width: 18, rx: 2 });
  const shelves = [7.5, 12, 16.5].map(cy => path(root, `M21 ${cy}H3`));
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const jump = spring(click, hold);
    const breath = h * wave(t, 1.55);
    const floor = h * wave(t, 1.55, -.45);
    const top = 3 - .95 * near - 1.12 * breath + .85 * hold - 1.5 * jump;
    const bottom = 21 + .62 * near - 1.1 * floor + .55 * hold - 1.22 * spring(click, hold, .2);
    set(frame, { y: top, height: bottom - top });
    shelves.forEach((shelf, i) => {
      const phase = t / 1.55 - .12 * (i + 1);
      const hic = h * (wave(phase, 1) - .28 * wave(phase, .5, .25));
      const twitch = i === 0 ? -.85 * near : .24 * i * near;
      pose(shelf, { y: twitch - 1.13 * hic + (2.1 - .67 * i) * hold - 1.9 * spring(click, hold, .06 * i) });
    });
    pose(root, { turn: 3.7 * x + 2.5 * breath - 2 * floor, y: .65 * y + .45 * hold });
  };
};

export const ShieldExclamationPoint: Drawing = root => {
  const plate = path(root, "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z");
  const stem = path(root, "");
  const dot = path(root, "M12 16h.01");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const beat = t / 1.65 % 1;
    const knock = h * (pulse(beat, .03, .19, .39) + pulse(beat, .4, .53, .8));
    const puff = h * (.78 * pulse(beat, .13, .28, .51) + pulse(beat, .51, .64, 1));
    const lift = spring(click, hold);
    const jolt = spring(click, hold, .115);
    const sway = h * wave(t, 1.65);
    const dx = .85 * x + .58 * sway;
    const down = .53 * y + 1.34 * hold + .95 * knock;
    set(stem, { d: `M${12 + dx} ${8 - 1.32 * near + down + 1.76 * knock + 2.85 * hold - 1.09 * lift}V${12 + down - .47 * near + .85 * knock + .92 * hold - 2.14 * lift}` });
    pose(dot, { cx: 12, cy: 16, x: dx, y: down - .71 * jolt, sx: 1 + .18 * near + .1 * puff });
    pose(plate, { sx: 1 + .07 * near + .15 * puff - .15 * hold + .08 * jolt, sy: 1 - .075 * puff + .05 * lift });
    pose(root, { turn: 4.6 * x + 4 * sway - 5 * jolt, y: .32 * y - .72 * sway - .85 * jolt });
  };
};

function cart(root: SVGGElement, add: boolean) {
  const sign = part(root, "g");
  path(sign, "M16 5h6");
  if (add) path(sign, "M19 2v6");
  const handle = path(root, "");
  const rim = path(root, "");
  const basket = path(root, "");
  const rear = part(root, "circle", { r: 2 });
  const front = part(root, "circle", { r: 2 });

  return (roll: number, back: number, nose: number, load: number, reach: number, dx: number, dy: number, tilt: number) => {
    const left = 8 + roll, right = 18 + roll;
    set(rear, { cx: left, cy: 20 + back });
    set(front, { cx: right, cy: 20 + nose });
    // The handle, rim and basket share the same sloping upright.
    const top = 2.837 + reach;
    const foot = 17.184 + back;
    const rail = (y: number) => 4.157 + roll + 2.69 * (y - top) / (foot - top);
    set(handle, { d: `M${2.05 + roll} ${2.05 + reach}l1.099-.028a1 1 0 0 1 1.008.815L${6.847 + roll} ${foot}a1 1 0 0 0 .983.816L${right} ${18 + nose}` });
    // The open rim draws in as the cargo passes its end.
    const edge = Math.min(12 + roll - .46 * load, 12.48 + dx);
    set(rim, { d: `M${rail(5 + reach)} ${5 + reach}L${edge} ${5 + reach + .62 * load}` });
    const base = 14 + back;
    const floor = 14 + nose + load;
    const side = add ? 1.041 : Math.min(3.113, floor - 1.57 - (8.66 + dy));
    set(basket, { d: `M${rail(base)} ${base}Q${13 + roll} ${(base + floor) / 2 + .5 * load} ${18.962 + roll} ${floor}a2 2 0 0 0 1.991-1.57l${.165 * side} ${-side}` });
    pose(sign, { cx: 19, cy: 5, x: dx, y: dy, turn: tilt });
  };
}

export const ShoppingCartMinus: Drawing = root => {
  const barrow = cart(root, false);
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const flick = spring(click, hold);
    const skip = spring(click, hold, .09);
    const hop = spring(click, hold, .19);
    const slip = h * wave(t, 2.1);
    const sigh = h * wave(t, 2.1, -.16);
    const retreat = h * wave(t, 2.1, -.31);
    const roll = -.68 * near + .45 * x - 1.15 * retreat + .65 * hold - .86 * skip;
    const rear = -.58 * h * wave(t, .7) - 1.65 * skip;
    const front = -.56 * near - .65 * h * wave(t, .7, -.32) - .72 * sigh + .78 * hold - 1.54 * hop;
    const load = -.71 * near - 1.05 * sigh + 1.84 * hold - .95 * flick;
    barrow(roll, rear, front, load, .58 * y + .76 * sigh + 1.8 * hold - .86 * hop,
      .24 * near + .31 * x + .92 * slip - 1.75 * hold + 1.08 * flick,
      -.95 * near + .54 * y - 1.34 * slip + 1.85 * hold - 1.34 * flick, -8 * slip + 5 * x + 11 * flick);
  };
};

export const ShoppingCartPlus: Drawing = root => {
  const hamper = cart(root, true);
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const bounce = spring(click, hold);
    const rock = spring(click, hold, .12);
    const beat = t / 1.8 % 1;
    const drop = h * (pulse(beat, .12, .32, .77) + .28 * pulse(beat, .49, .66, .91));
    const tiptoe = h * pulse(beat, 0, .14, .29);
    const thud = h * (pulse(beat, .25, .41, .69) - .6 * pulse(beat, .63, .78, 1));
    const stride = h * wave(t, 1.8, -.38);
    const rise = h * wave(t, 1.8, .09);
    const roll = .56 * x + .48 * near + 1.15 * stride - .98 * rock;
    const rear = -.66 * thud - .61 * rise - .52 * tiptoe + .5 * hold + .56 * rock;
    const front = .64 * thud - .72 * rise + .43 * tiptoe + .83 * hold - 1.14 * rock;
    const load = .35 * near + 1.16 * thud + 1.12 * hold - .54 * rock;
    hamper(roll, rear, front, load, .62 * y + .9 * near + 1.27 * rise - 1.2 * thud + hold + .92 * rock,
      -.62 * near + .52 * x - 1.57 * drop + .86 * tiptoe - 1.23 * hold - .68 * bounce,
      -.58 * near + .38 * y + 2.1 * drop + 2 * hold - .53 * bounce, 6 * x + 8 * rise - 11 * bounce);
  };
};
