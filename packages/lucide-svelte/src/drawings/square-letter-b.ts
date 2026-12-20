import { carryHover, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Recenter during the strongest part of a reply, when the frame has least room.
function attention(over: number, hold: number, click: number, x: number, y: number) {
  const gaze = 1 - .74 * (1 - hold) * pulse(click, 0, .2, .58);
  const h = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
  return { h, x: x * gaze, y: y * gaze };
}

// Let individual walls yield to the letter. Leave room for the player's release zoom.
function box(root: SVGGElement) {
  const frame = path(root, "");
  return (x: number, y: number, hold: number, click: number, hover: number,
    { turn = 0, dx = 0, dy = 0, left = 0, right = 0, floor = 0, squeeze = 0 } = {}) => {
    const pop = (1 - hold) * pulse(click, 0, .22, .6);
    const tuck = .64 * hold + .77 * pop + .24 * hover + .27 * (1 - hold) * pulse(click, .6, .74, .98);
    const a = 3 + tuck + squeeze, b = 24 - a, top = 3 + tuck - .45 * squeeze;
    const low = 24 - top + floor, high = 24 - top - floor;
    set(frame, { d: `M${a + 2} ${top}H${b - 2}a2 2 0 0 1 2 2`
      + `Q${b + 2 * right} 12 ${b} ${low - 2}a2 2 0 0 1 -2 2`
      + `L${a + 2} ${high}a2 2 0 0 1 -2 -2Q${a - 2 * left} 12 ${a} ${top + 2}a2 2 0 0 1 2 -2Z` });
    pose(frame, { x: .44 * x + dx, y: .44 * y + dy, turn });
  };
}

export const SquareLetterB: Drawing = root => {
  const frame = box(root), bee = path(root, "");
  return ({ near, x: horizontal, y: vertical, over, hold, click, t }) => {
    const { h, x, y } = attention(over, hold, click, horizontal, vertical);
    const free = 1 - hold;
    const hop = free * pulse(click, 0, .15, .42);
    const lift = free * pulse(click, .08, .29, .57);
    const ring = free * pulse(click, .36, .54, .88);
    const swap = h * wave(t, .8), buzz = h * wave(t, .2);
    const thrum = h * wave(t, .4, -.18) + .8 * lift - .5 * ring;
    const lower = .77 * near * free + 1.13 * swap + .57 * hop - 1.38 * hold;
    const upper = .42 * near * free - 1.47 * swap + 1.47 * lift - 1.21 * hold;
    const spine = 9 + .53 * buzz - .7 * hop + .4 * ring;
    const waist = 12 - .46 * swap + .34 * (lift - hop);
    const top = 8 + .45 * hold - .54 * lift, bottom = 16 - .45 * hold + .48 * hop;
    const u = 13 + upper, l = 13.85 + lower;
    set(bee, { d: `M${spine} ${waist}H${l}C${l + 2.82} ${waist} ${l + 2.82} ${bottom} ${l} ${bottom}`
      + `H${spine + .5}a.5 .5 0 0 1 -.5 -.5V${top + .5}a.5 .5 0 0 1 .5 -.5H${u}`
      + `C${u + 2.67} ${top} ${u + 2.67} ${waist} ${u} ${waist}H${spine}` });
    pose(bee, { x: .98 * x, y: 1.04 * y + .4 * h * wave(t, 1.6) });
    frame(x, y, hold, click, h, { left: .67 * thrum, right: .39 * thrum + .4 * hop + .27 * swap, turn: 3.4 * swap + 2 * ring });
  };
};

export const SquareLetterC: Drawing = root => {
  const frame = box(root), moon = path(root, "");
  return ({ near, x: horizontal, y: vertical, over, hold, click, t }) => {
    const { h, x, y } = attention(over, hold, click, horizontal, vertical);
    const free = 1 - hold;
    const roll = free * pulse(click, 0, .2, .56);
    const flick = free * pulse(click, .23, .4, .77);
    const yawn = h * wave(t, 2.4, -.08);
    const drift = h * wave(t, 2.4, -.33);
    const curl = h * wave(t, 1.2, -.13) + flick;
    const open = .92 * near * free + 1.62 * yawn + 1.1 * roll - 1.04 * hold - .82 * flick;
    const tip = 15 - .53 * open + .38 * curl;
    const lip = 2.646 + .67 * open;
    const rise = 4 + .26 * open;
    set(moon, { d: `M${tip} ${12 - lip}C${14.25 + .65 * curl} ${12.5 - rise - .2 * open} 13.17 ${12 - rise} 12 ${12 - rise}`
      + `C9.79 ${12 - rise} 8 ${12 - .552 * rise} 8 12S9.79 ${12 + rise} 12 ${12 + rise}`
      + `C13.17 ${12 + rise} ${14.25 - .65 * curl} ${11.5 + rise + .2 * open} ${tip} ${12 + lip}` });
    pose(moon, { x: x + .84 * drift, y: .82 * y + .76 * drift - .16 * roll + .4 * hold,
      turn: 9 * x + 25 * drift - 23 * roll + 10 * flick });
    frame(x, y, hold, click, h, { turn: 2.7 * x + 5 * h * wave(t, 2.4, -.4) - 3 * roll + 2 * flick,
      dy: .44 * yawn + .28 * h * wave(t, .8, -.08), squeeze: .55 * curl, dx: .29 * h * wave(t, .8, .06) });
  };
};

export const SquareLetterD: Drawing = root => {
  const frame = box(root), drum = path(root, "");
  return ({ near, x: horizontal, y: vertical, over, hold, click, t }) => {
    const { h, x, y } = attention(over, hold, click, horizontal, vertical);
    const free = 1 - hold;
    const boom = free * pulse(click, 0, .16, .48);
    const echo = free * pulse(click, .28, .45, .78);
    const beat = h * wave(t, .9) * (.82 + .24 * wave(t, 1.8));
    const recoil = h * wave(t, .9, -.15) + echo;
    const skid = h * wave(t, .9, -.24) + .49 * boom - .45 * echo;
    const stem = 9 - 1.2 * recoil + .47 * hold - .65 * boom;
    const depth = 4 + .8 * near * free + 1.22 * beat + .61 * boom - 1.52 * hold;
    const high = 8 + .63 * beat - .58 * recoil - .38 * hold;
    set(drum, { d: `M12 ${high}a${depth} ${12 - high} 0 0 1 0 ${24 - 2 * high}`
      + `H${stem + .41}a.41 .41 0 0 1 -.41 -.41V${high + .41}a.41 .41 0 0 1 .41 -.41Z` });
    pose(drum, { x: .82 * x + .23 * skid, y, turn: -5 * recoil });
    frame(x, y, hold, click, h, { dx: .69 * skid, right: .65 * beat + .2 * boom,
      turn: 3.3 * h * wave(t, .45) + 3 * echo, dy: -.49 * recoil });
  };
};

export const SquareLetterE: Drawing = root => {
  const frame = box(root), comb = path(root, "");
  return ({ near, x: horizontal, y: vertical, over, hold, click, t }) => {
    const { h, x, y } = attention(over, hold, click, horizontal, vertical);
    const free = 1 - hold;
    const snap = free * pulse(click, 0, .15, .46);
    const lag = free * pulse(click, .13, .32, .65);
    const catchUp = free * pulse(click, .4, .56, .9);
    const top = h * wave(t, .975);
    const bottom = h * wave(t, .975, -.16);
    const short = h * wave(t, .975, -.34);
    const rake = h * wave(t, 1.95, .08) + .75 * snap - .42 * catchUp;
    const tilt = 1.17 * rake + .5 * x;
    const spine = 9 + .85 * hold;
    const reach = 15 - .83 * hold + 1.31 * snap + .5 * near * free;
    const middle = Math.min(reach + .3, 13 + 1.5 * near * free + 1.54 * short + 1.95 * lag - .62 * hold);
    set(comb, { d: `M${reach + 1.81 * top} ${8 - .64 * top - .18 * snap}L${spine + tilt} 8`
      + `L${spine - tilt} 16L${reach + 1.78 * bottom} ${16 - .68 * bottom + .23 * snap}`
      + `M${spine} 12L${middle} ${12 - .66 * short + .52 * catchUp}` });
    pose(comb, { x: x + .26 * rake - .58 * snap, y: .85 * y + .46 * short, turn: 3.6 * snap });
    frame(x, y, hold, click, h, { turn: 2.6 * x * (1 - .72 * snap) + 4.1 * rake - 1.77 * snap, dx: .45 * bottom + .16 * snap, right: .45 * short + .4 * lag });
  };
};

export const SquareLetterF: Drawing = root => {
  const frame = box(root), flags = path(root, "");
  return ({ near, x: horizontal, y: vertical, over, hold, click, t }) => {
    const { h, x, y } = attention(over, hold, click, horizontal, vertical);
    const free = 1 - hold;
    const snap = free * pulse(click, 0, .14, .42);
    const flap = free * pulse(click, .09, .28, .55);
    const twang = free * pulse(click, .27, .46, .82);
    const wind = h * wave(t, 2.1);
    const hem = h * wave(t, 1.05, -.23) + .42 * wind;
    const pennant = h * wave(t, 1.05, -.42) + .52 * h * wave(t, .525);
    const bend = 1.6 * wind + .56 * x + 1.26 * snap - 1.15 * twang;
    const mast = 9 + bend;
    const high = 8 - .91 * near * free - .97 * hem + .73 * hold - .38 * snap;
    const long = 15 + 1.24 * wind + 1.85 * snap - 2.23 * hold;
    const short = 13 + .87 * pennant + 1.46 * flap - 1.53 * hold;
    set(flags, { d: `M9 16Q${9 + .3 * bend} 12 ${mast} 8`
      + `C${mast + 2} ${8 - 1.55 * wind} ${long - 2} ${high + 1.28 * wind} ${long} ${high}`
      + `M${9 + .4 * bend} 12Q${11 + .5 * bend} ${12 + .94 * hem} ${short} ${12 - .91 * pennant - .84 * flap + .55 * hold}` });
    pose(flags, { x, y: .77 * y + .55 * hem + .32 * snap });
    frame(x, y, hold, click, h, { floor: .69 * wind, turn: 2.88 * hem + 3.3 * twang, left: .51 * pennant, dx: .38 * wind, dy: -.43 * h * wave(t, .525, .18) });
  };
};

export const SquareLetterG: Drawing = root => {
  const frame = box(root), shell = path(root, "");
  return ({ near, x: horizontal, y: vertical, over, hold, click, t }) => {
    const { h, x, y } = attention(over, hold, click, horizontal, vertical);
    const free = 1 - hold;
    const poke = free * pulse(click, 0, .16, .46);
    const unwind = free * pulse(click, .11, .32, .64);
    const retreat = free * pulse(click, .39, .57, .9);
    const creep = h * (wave(t, 2.25) - .31 * wave(t, 1.125));
    const curl = h * wave(t, 2.25, .37) - unwind + .5 * retreat;
    const slide = h * wave(t, 1.125, -.14);
    const edge = 15 + .78 * near * free + 1.14 * creep + .92 * poke - .54 * hold;
    const shelf = Math.min(edge - 1.95, 12.5 - .39 * near * free - .64 * creep - .63 * poke + .81 * hold);
    const wall = 8 + .95 * curl + .9 * hold;
    const high = 8 + .51 * curl + .54 * hold;
    const low = 16 - .73 * curl - .56 * hold;
    set(shell, { d: `M${shelf} 12H${edge}V${low - 1.74}Q${edge} ${low} 12 ${low}`
      + `C${wall + .9} ${low} ${wall} 14.2 ${wall} 12S${wall + .9} ${high} 12 ${high}H${14.5 - .84 * curl}` });
    pose(shell, { x: x + .62 * slide, y: y + .42 * creep, turn: 9 * curl + 4 * x });
    frame(x, y, hold, click, h, { dx: .55 * slide, turn: 4.6 * h * wave(t, 2.25, -.19) - 3.6 * unwind,
      squeeze: .44 * h * wave(t, 1.125, -.36), right: .49 * creep });
  };
};

export const SquareLetterI: Drawing = root => {
  const frame = box(root), wick = path(root, "");
  return ({ near, x: horizontal, y: vertical, over, hold, click, t }) => {
    const { h, x, y } = attention(over, hold, click, horizontal, vertical);
    const free = 1 - hold;
    const leap = free * pulse(click, 0, .17, .46);
    const flare = free * pulse(click, .23, .42, .76);
    const flame = h * wave(t, 1.65), ripple = h * wave(t, .55, -.13);
    const hum = h * wave(t, .825, -.21) + leap - .56 * flare;
    const tip = 12 + 2.18 * x + .72 * near * free + 2.78 * flame + .52 * ripple - 2.12 * leap + 1.7 * flare;
    const high = 8 + .77 * y - .49 * near * free + 2.42 * hold - .52 * leap - .47 * hum + .37 * ripple;
    set(wick, { d: `M12 16Q${12 + 2.52 * h * wave(t, 1.65, -.22) + 1.36 * leap} 12 ${tip} ${high}` });
    frame(x, y, hold, click, h, { turn: 3.8 * flame + 2.7 * ripple - 3.5 * flare, squeeze: .38 * hum,
      dx: .33 * ripple, dy: .55 * h * wave(t, .825) + .52 * hold });
  };
};

export const SquareLetterK: Drawing = root => {
  const frame = box(root), student = path(root, "");
  return ({ near, x: horizontal, y: vertical, over, hold, click, t }) => {
    const { h, x, y } = attention(over, hold, click, horizontal, vertical);
    const free = 1 - hold;
    const strike = free * pulse(click, 0, .14, .39);
    const guard = free * pulse(click, .065, .26, .58);
    const bow = free * pulse(click, .33, .53, .88);
    const kick = h * wave(t, .875, .06);
    const block = h * wave(t, .875, -.22);
    const brace = h * wave(t, 1.75, -.09) + guard - .57 * bow;
    const foot = 15 + 1.28 * near * free + 1.63 * kick + 1.13 * strike - 1.66 * hold;
    const hand = 15 + 1.64 * block + 1.53 * guard - 1.52 * hold;
    const post = 9 - .81 * brace;
    set(student, { d: `M${9 - .55 * brace} 8L${post} 14L${9 - 1.14 * brace} 16`
      + `M${post} 14L11 12L${hand} ${8 - .53 * block - .58 * guard + .83 * hold}`
      + `M11 12L${foot} ${16 - .65 * near * free - 1.21 * kick - 1.17 * strike - .67 * hold}` });
    pose(student, { x: x - .43 * kick, y: .89 * y - .29 * block, turn: 5 * brace });
    frame(x, y, hold, click, h, { turn: 4.1 * block - 3.5 * strike, right: .72 * kick + .56 * strike,
      dx: .54 * kick, dy: -.43 * h * wave(t, .4375) + .35 * bow });
  };
};

export const SquareLetterL: Drawing = root => {
  const frame = box(root), chair = path(root, "");
  return ({ near, x: horizontal, y: vertical, over, hold, click, t }) => {
    const { h, x, y } = attention(over, hold, click, horizontal, vertical);
    const free = 1 - hold;
    const kick = free * pulse(click, 0, .15, .44);
    const spring = free * pulse(click, .09, .29, .57);
    const sigh = free * pulse(click, .35, .55, .89);
    const stretch = h * wave(t, 2.5);
    const recline = h * wave(t, 2.5, -.16) + spring - .57 * sigh;
    const settle = h * wave(t, 1.25, -.14);
    const corner = 9 + 1.02 * hold + .85 * recline;
    const low = 16 + .67 * recline - .49 * settle - .86 * hold;
    const end = 15 + 1.5 * near * free + 1.66 * stretch - 1.27 * hold + .95 * kick;
    set(chair, { d: `M${9 - 2.29 * recline + 1.33 * hold} ${8 + 1.02 * recline + 1.1 * hold}`
      + `L${corner} ${low - .5}q0 .5 .5 .5L${end} ${low - 1.36 * stretch - 1.85 * kick - .7 * hold}` });
    pose(chair, { x: x - .55 * stretch - .46 * kick, y: .74 * y + .36 * settle - .3 * spring });
    frame(x, y, hold, click, h, { left: .82 * h * wave(t, 2.5, -.23) + .46 * spring,
      turn: -4.36 * recline + 1.6 * x + 1.12 * spring, right: .7 * stretch + .56 * kick, dx: .31 * h * wave(t, .625, .1), dy: .69 * h * wave(t, 1.25, -.39) });
  };
};

export const SquareLetterM: Drawing = root => {
  const frame = box(root), rope = path(root, "");
  return ({ near, x: horizontal, y: vertical, over, hold, click, t }) => {
    const { h, x, y } = attention(over, hold, click, horizontal, vertical);
    const free = 1 - hold;
    const jump = free * pulse(click, 0, .14, .43);
    const first = free * pulse(click, .055, .22, .47);
    const last = free * pulse(click, .18, .35, .67);
    const step = h * wave(t, 2), sag = h * wave(t, 1, -.19);
    const sway = h * wave(t, 2, -.19) + .72 * (first - last);
    const left = 8 - .83 * near * free - .86 * step - .55 * first + 1.32 * hold;
    const right = 8 + 1.48 * step - 1.56 * last + 1.32 * hold;
    const valley = 12 + .42 * near * free + 1.04 * sag - 1.32 * jump + 1.7 * hold;
    const inset = .64 * hold;
    set(rope, { d: `M8 ${16 - .83 * sway}V${left + .5}q0 -.89 .75 -.09`
      + `L11.6 ${valley - .2}q.4 .5 .8 0L15.25 ${right + .41}q.75 -.8 .75 .09V${16 + .83 * sway}` });
    pose(rope, { x: x + .76 * sway, y: .72 * y, sx: 1 - inset / 4, sy: 1, turn: 3 * sag });
    frame(x, y, hold, click, h, { floor: .78 * sway, turn: 3.3 * step - 2.4 * last,
      dy: .37 * sag - .5 * jump, squeeze: .46 * h * wave(t, 1, -.41) });
  };
};
