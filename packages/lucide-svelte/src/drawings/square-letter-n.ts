import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function play(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function approach(near: number, over: number, hold: number, click: number) {
  return near * (1 - over) * (1 - hold) * (1 - pulse(click, 0, .15, .64));
}

function spring(hold: number, click: number, delay = 0) {
  const u = click - delay;
  return (1 - hold) * (pulse(u, 0, .16, .39) - .41 * pulse(u, .3, .47, .67) + .18 * pulse(u, .56, .7, .86));
}

function tile(root: SVGGElement) {
  const frame = part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const letter = part(root, "g");
  return { frame, letter };
}

export const SquareLetterN: Drawing = root => {
  const { frame, letter } = tile(root);
  const porter = path(letter, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const run = play(over, hold, click);
    const race = run * wave(t, 1.48);
    const step = run * wave(t, 1.48, -.16);
    const vault = spring(hold, click);
    const wobble = spring(hold, click, .11);
    const lean = approach(near, over, hold, click);
    const reach = .77 * lean + .93 * race - 1.03 * vault;
    const span = 3 - .53 * hold + .55 * wobble;
    const lift = 1.26 * step + .93 * wobble;
    const left = 12 - span, right = 12 + span;
    set(porter, { d: `M${left} ${16 + lift + .64 * race}V${8.576 + reach}
      a.496.496 0 0 1 .937-.243L${right - .937} ${15.763 - reach}
      a.496.496 0 0 0 .937-.243V${8 + lift - .71 * race}` });
    pose(root, { x: .5 * x, y: .5 * y });
    pose(letter, { x: .46 * x + .82 * race, y: .43 * y - .47 * vault, turn: -9 * lean + 6 * step + 7 * wobble });
    pose(frame, { turn: 5.8 * run * wave(t, 1.48, -.26) - 4 * wobble, sx: 1 - .16 * hold, sy: 1 + .042 * run * wave(t, .74) });
  };
};

export const SquareLetterO: Drawing = root => {
  const { frame, letter } = tile(root);
  const glass = part(letter, "ellipse", { cx: 12, cy: 12 });
  return ({ near, x, y, over, hold, click, t }) => {
    const watch = play(over, hold, click);
    const wide = watch * wave(t, 2.12);
    const mist = watch * wave(t, 1.06, -.22);
    const pop = spring(hold, click);
    const jolt = spring(hold, click, .1);
    const look = approach(near, over, hold, click);
    const radius = 4 + 1.39 * pop - .75 * hold + .96 * look + .25 * watch;
    set(glass, { rx: radius + 1.04 * wide, ry: radius + .31 * hold + .68 * watch * wave(t, 2.12, -.1) + .43 * mist });
    pose(root, { x: .52 * x, y: .52 * y });
    pose(letter, { x: .66 * x, y: .55 * y - .32 * mist - .22 * pop });
    pose(frame, { y: .32 * jolt - .27 * pop - .15 * mist, turn: 5 * watch * wave(t, 2.12, -.18) + 4.4 * jolt, sx: 1 + .058 * mist - .1 * hold, sy: 1 - .046 * mist - .1 * hold });
  };
};

export const SquareLetterPOff: Drawing = root => {
  const sign = part(root, "g");
  const corner = path(sign, "M15.343 21H5a2 2 0 0 1-2-2V8.657");
  const roof = path(sign, "M3.586 3.586A2 2 0 0 1 5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-.586 1.414");
  const bowl = path(sign, "M12 12h1a2 2 0 0 0 0-4H9.5a.5.5 0 0 0-.5.5V9");
  const stem = path(sign, "M9 14.657V16");
  const slash = path(sign, "M22 22 2 2");
  return ({ near, x, y, over, hold, click, t }) => {
    const drill = play(over, hold, click);
    const stretch = drill * wave(t, 1.72);
    const toes = drill * wave(t, .86, -.12);
    const shrug = drill * wave(t, .86, -.32);
    const stiff = approach(near, over, hold, click);
    const shake = spring(hold, click);
    const droop = spring(hold, click, .14);
    // Slide the broken ends along the bar. The little foot stays on its own side.
    const slide = -.48 * stretch - .6 * stiff + .86 * droop + .54 * hold;
    const rattle = .49 * shake - .58 * spring(hold, click, .11);
    pose(root, { x: .49 * x, y: .49 * y });
    pose(sign, { turn: -5 * stiff + 3.6 * stretch + 4.6 * hold + 6 * rattle });
    pose(bowl, { x: slide, y: slide, sx: 1 + .1 * drill + .11 * stretch + .11 * stiff + .09 * shake, sy: 1 + .06 * drill + .11 * stretch + .13 * stiff + .1 * shake });
    pose(stem, { x: -.54 * stretch - .54 * stiff + .48 * hold, y: -.42 * stretch - .73 * toes - .43 * stiff });
    pose(slash, { x: rattle - .17 * hold, y: rattle + .17 * hold, sx: 1 + .06 * stiff + .048 * toes + .045 * shake });
    pose(roof, { sx: 1 + .055 * shrug - .09 * hold, x: .34 * shrug, y: .34 * shrug });
    pose(corner, { x: -.67 * shrug + .54 * hold, y: .67 * shrug - .54 * hold });
  };
};

export const SquareLetterQ: Drawing = root => {
  const { frame, letter } = tile(root);
  const ring = part(letter, "ellipse", { cx: 12, cy: 12 });
  const shoe = path(letter, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const queue = play(over, hold, click);
    const beat = 3 * t / 1.92 - .29 * wave(t, 1.92);
    const taps = queue * wave(beat, 1);
    const nod = queue * wave(beat, 1, -.19);
    const kick = spring(hold, click);
    const spin = spring(hold, click, .1);
    const point = approach(near, over, hold, click);
    const toe = 16 + .45 * point + .29 * taps + .96 * kick - .13 * hold;
    set(shoe, { d: `M13.5 13.5L${toe} ${toe}` });
    pose(shoe, { turn: 9 * point + 12 * taps - 14 * kick + 7 * hold });
    const squash = .35 * nod + .66 * hold + .64 * spin;
    set(ring, { rx: 4 + squash, ry: 4 - squash });
    pose(ring, { turn: 108 * spin });
    pose(root, { x: .52 * x, y: .52 * y });
    pose(letter, { x: .42 * x - .45 * point - .6 * kick, y: .39 * y + .8 * nod + .49 * hold - .66 * kick });
    pose(frame, { x: .48 * queue * wave(t, 1.92, .12), y: .42 * nod + .21 * hold, turn: 4.5 * queue * wave(t, 1.92) + 4.5 * spin, sy: 1 - .05 * nod - .13 * hold, sx: 1 + .036 * taps });
  };
};

export const SquareLetterR: Drawing = root => {
  const { frame, letter } = tile(root);
  const shin = path(letter, "");
  const chest = path(letter, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const run = play(over, hold, click);
    const lap = t / 1.64 % 1;
    const stride = run * (pulse(lap, 0, .19, .55) + .68 * pulse(lap, .49, .62, .92));
    const pump = run * wave(t, .82, -.08);
    const sprint = approach(near, over, hold, click) + stride;
    const kick = spring(hold, click);
    const bounce = spring(hold, click, .13);
    const reach = 1.85 * sprint + 2.27 * kick;
    const radius = 2 + .29 * (run + pump) + .49 * bounce;
    set(chest, { d: `M9 12h4a${2 + .57 * pump + .49 * bounce} ${radius} 0 0 0 0 ${-2 * radius}H9.5a.5.5 0 0 0-.5.5V16` });
    set(shin, { d: `M11 12Q${13 + .86 * hold} ${14 + .62 * sprint} ${15 + reach - .86 * hold} ${16 - 1.15 * kick - .84 * hold}` });
    pose(root, { x: .52 * x, y: .52 * y });
    pose(letter, { turn: 8 * sprint - 6 * pump - 9 * hold, x: .4 * x - .57 * sprint, y: .4 * y - .73 * pump + .98 * hold - .64 * bounce });
    pose(frame, { sx: 1 + .055 * pump, y: .58 * hold, sy: 1 - .12 * hold - .052 * bounce, turn: -4.8 * run * wave(t, .82, -.29) + 4 * bounce });
  };
};

export const SquareLetterU: Drawing = root => {
  const { frame, letter } = tile(root);
  const cup = path(letter, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const hum = play(over, hold, click);
    const draw = hum * wave(t, 1.96);
    const buzz = hum * wave(t, .49);
    const pull = approach(near, over, hold, click);
    const snap = spring(hold, click);
    const sink = spring(hold, click, .12);
    const spread = 1.94 * snap + .35 * pull + 1.3 * draw + .32 * hum;
    const radius = 3 + .73 * spread;
    const tips = 8 - 1.65 * pull + .93 * hold - .76 * snap + .74 * hum * wave(t, .98);
    const bottom = 13 + 1.68 * hold + 1.02 * hum * wave(t, 1.96, -.21) - 1.28 * sink;
    set(cup, { d: `M${15 + spread} ${tips + .47 * buzz}L${12 + radius} ${bottom}a${radius} 3 0 1 1 ${-2 * radius} 0L${9 - spread} ${tips - .47 * buzz}` });
    pose(root, { x: .52 * x, y: .52 * y });
    pose(letter, { x: .53 * x, y: .4 * y, turn: 5 * x + 3.8 * buzz });
    pose(frame, { x: .36 * buzz, y: .86 * hold - .47 * sink, sx: 1 + .055 * draw - .13 * hold, sy: 1 + .042 * hum * wave(t, .98, -.2) });
  };
};

export const SquareLetterW: Drawing = root => {
  const { frame, letter } = tile(root);
  const loom = path(letter, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const weave = play(over, hold, click);
    const pass = weave * wave(t, 1.56);
    const tug = weave * wave(t, 1.56, -.16);
    const pick = approach(near, over, hold, click);
    const bounce = spring(hold, click);
    const fan = spring(hold, click, .1);
    const peak = 12.36 - 2.01 * pick - 1.18 * weave - .59 * weave * wave(t, .78) - 1.61 * bounce + .34 * hold;
    const span = 4 + .55 * near + .94 * fan + .51 * hold;
    const tip = 8 + 1.45 * hold - .6 * pick;
    const depth = 15.598 + .55 * hold - .75 * bounce;
    const shuttle = .52 * pass;
    set(loom, { d: `M${12 + span + tug} ${tip}L14.409 ${depth + 1.07 * pass}a.497.497 0 0 1-.97.038
      L${12.479 + shuttle} ${peak}a.5.5 0 0 0-.959 0
      L10.56 ${depth - 1.07 * pass + .038}a.496.496 0 0 1-.969-.038
      L${12 - span + tug} ${tip}` });
    pose(root, { x: .51 * x, y: .51 * y });
    pose(letter, { x: .28 * x, y: .43 * y - .46 * bounce });
    pose(frame, { x: .54 * tug, turn: 5 * tug + 3.8 * fan, sy: 1 - .135 * hold + .05 * weave * wave(t, .78, -.2), y: .67 * hold });
  };
};

export const SquareLetterX: Drawing = root => {
  const { frame, letter } = tile(root);
  const left = path(letter, "M9 16 15 8");
  const right = path(letter, "M9 8 15 16");
  return ({ near, x, y, over, hold, click, t }) => {
    const knit = play(over, hold, click);
    const lap = t / 1.72 % 1;
    const shut = knit * (pulse(lap, .12, .29, .48) + pulse(lap, .53, .66, .97));
    const flinch = knit * (pulse(lap, .22, .36, .52) + pulse(lap, .61, .74, 1));
    const flick = spring(hold, click);
    const quiver = (1 - hold) * pulse(click, .23, .42, .83) * wave(click, .21);
    const snip = 14 * approach(near, over, hold, click) + 15 * knit - 22 * shut + 19 * flick - 7 * hold + 4 * quiver;
    const lead = 6 * knit * wave(t, .86);
    pose(left, { turn: snip + lead });
    pose(right, { turn: -snip + lead });
    pose(root, { x: .51 * x, y: .51 * y });
    pose(letter, { x: .55 * x, y: .5 * y - .84 * flinch + .7 * hold, turn: 8 * quiver });
    pose(frame, { sx: 1 - .16 * hold - .105 * flinch + .053 * quiver, sy: 1 - .06 * knit + .082 * flinch, turn: 5.2 * knit * wave(t, 1.72), x: .51 * knit * wave(t, .86, .08) });
  };
};

export const SquareLetterZ: Drawing = root => {
  const { frame, letter } = tile(root);
  const chair = path(letter, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const snooze = play(over, hold, click);
    const lap = t / 2.28 % 1;
    const slump = snooze * (ramp(lap, 0, .73) - ramp(lap, .73, .86));
    const snore = snooze * wave(t, .76);
    const jerk = spring(hold, click);
    const answer = spring(hold, click, .12);
    const droop = approach(near, over, hold, click);
    const slide = 1.08 * slump - .62 * snooze + .63 * snore - .78 * answer;
    const top = 8 + 1.68 * slump - .72 * snooze + 1.18 * hold - 1.49 * jerk;
    const bottom = 16 + .32 * snore - .35 * hold + .72 * jerk;
    set(chair, { d: `M${9 + slide} ${top + 1.52 * droop + .53 * snore}L${14.501 + slide} ${top}
      a.5.5 0 0 1 .37.836L${9.13 - slide} ${bottom - .836}a.5.5 0 0 0 .37.836h5.5` });
    pose(root, { x: .5 * x, y: .5 * y });
    pose(letter, { x: .51 * x, y: .45 * y, turn: -6 * droop + 7 * slump - 6 * jerk });
    pose(frame, { sy: 1 - .15 * hold - .062 * slump + .044 * snore, y: .66 * hold + .48 * slump, turn: -4.3 * snooze * wave(t, .76, -.21) + 4 * answer });
  };
};

export const SquareMousePointer: Drawing = root => {
  const cursor = path(root, "M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z");
  const frame = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const drill = play(over, hold, click);
    const lap = t / 1.84 % 1;
    const hop = drill * (pulse(lap, 0, .19, .39) + .74 * pulse(lap, .48, .63, .84));
    const tap = drill * (pulse(lap, .31, .42, .56) + pulse(lap, .76, .86, 1));
    const glide = drill * wave(t, 1.84, -.18);
    const land = drill * wave(t, .92, -.22);
    const crouch = approach(near, over, hold, click);
    const jump = spring(hold, click);
    const ripple = spring(hold, click, .13);
    const travel = -1.87 * hop - 2.42 * hold - 2.93 * jump + .81 * tap;
    const tuck = 1 - .17 * crouch - .13 * hold - .11 * tap + .06 * jump;
    pose(root, { x: .51 * x, y: .51 * y, turn: 3 * land - 4 * ripple - 3 * crouch });
    const aim = 7 * glide - 5 * crouch - 5 * jump + 3 * x;
    const dx = travel + 1.22 * glide + .6 * x;
    const dy = travel - 1.22 * glide + .6 * y;
    pose(cursor, { x: dx, y: dy, sx: tuck, turn: aim });
    // Pull each free end back with the wing that passes it.
    const opening = 11 + 4 * (tuck - 1) - .62 * drill;
    const side = opening + dy + .17 * aim;
    const floor = opening + dx - .17 * aim;
    const right = 21 - .72 * land - .95 * hold + .65 * ripple;
    const base = 21 + .74 * land - .95 * hold - .83 * ripple;
    set(frame, { d: `M${right} ${side}V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2V${base - 2}a2 2 0 0 0 2 2h${floor - 5}` });
  };
};
