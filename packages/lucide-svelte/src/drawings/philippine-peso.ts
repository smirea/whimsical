import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1));
}

export const PhilippinePeso: Drawing = root => {
  const cab = part(root, "path");
  const top = path(root, "M4 8H20");
  const bottom = path(root, "M4 12H20");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const kick = (1 - hold) * pulse(click, 0, .18, .53);
    const rebound = (1 - hold) * pulse(click, .31, .58, .97);
    const lean = 7 * near + 2.5 * x + 11 * h * wave(t, 1.9) - 15 * hold + 7 * kick - 6 * rebound;
    pose(root, { turn: lean, x: .52 * x, y: .66 * y + .7 * hold + .94 * h * wave(t, 1.9, -.24) });
    const width = 6 + .5 * near + h * (.3 + wave(t, 1.9, -.23)) - 1.1 * hold + .7 * kick;
    set(cab, { d: `M6 20V5a1 1 0 0 1 1-1h5a${width} 6 0 0 1 0 12H6` });
    const slide = 1.55 * h * wave(t, 1.9, -.13) - 1.65 * hold - .8 * rebound;
    pose(top, { x: slide + 1.6 * kick, turn: -lean * .23, cy: 8 });
    pose(bottom, { x: 1.55 * h * wave(t, 1.9, -.23) - 1.65 * hold - rebound
      + 1.75 * (1 - hold) * pulse(click, .09, .29, .61), turn: -lean * .23 });
  };
};

export const PoundSterling: Drawing = root => {
  const swan = part(root, "path");
  const ribbon = path(root, "M6 12H13");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const stretch = (1 - hold) * pulse(click, 0, .2, .56);
    const paddle = (1 - hold) * (pulse(click, .1, .34, .6) - .47 * pulse(click, .5, .69, 1));
    const dip = 1.45 * near + .62 * y + h * (1.85 * wave(t, 2.2) - .95) + 1.35 * hold - 3 * stretch;
    const curl = x + 1.6 * h * wave(t, 2.2, .23) - 1.1 * hold + 1.3 * stretch;
    const foot = .66 * near + .5 * x + 2.25 * h * wave(t, 2.2, -.2) + 2.6 * paddle;
    const tip = 16 + curl;
    const crown = 4 + dip;
    set(swan, { d: `M${17 + foot} ${18 - paddle}Q${17 + foot} 20 ${15 + foot} 20H5a3 3 0 0 0 3-3V${crown + 4}
      C8 ${crown - 1.33} ${tip} ${crown - 1.33} ${tip} ${8 + .72 * dip}` });
    pose(ribbon, { cx: 8, turn: 15 * h * wave(t, 1.1, -.1) + 8 * hold - 14 * stretch + 11 * paddle, y: .46 * dip });
    pose(root, { x: .44 * x, y: .25 * y, turn: 3 * near + 4.5 * h * wave(t, 2.2, .2) - 5 * stretch });
  };
};

export const RefreshCwOff: Drawing = root => {
  const upper = part(root, "path");
  const lower = part(root, "path");
  const stripe = path(root, "M22 22 2 2");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const lunge = (1 - hold) * (pulse(click, 0, .16, .41) + .46 * pulse(click, .35, .5, .78));
    const ring = (1 - hold) * (pulse(click, .13, .29, .51) - .56 * pulse(click, .41, .61, .92));
    pose(root, { x: .55 * x, y: .55 * y, turn: 5 * near + 2 * x - 5 * hold });
    pose(stripe, { sx: 1 + .065 * near + .09 * ring, turn: -2.7 * ring });
    // The cut ends on the stripe stay pinned. Only the free ends can paw.
    const strain = h * wave(t, 1.8) + lunge - hold;
    const front = 8 + 1.72 * strain;
    const back = 16 - 1.72 * (h * wave(t, 1.8, -.18) + .9 * lunge - hold);
    const paw = 1.12 * h * wave(t, .9, -.12) + .94 * lunge + .55 * hold;
    const heel = 1.16 * h * wave(t, .9, -.38) + .8 * lunge + .55 * hold;
    const rise = h * wave(t, 1.8, -.25) - .8 * lunge;
    const fall = h * wave(t, 1.8, -.42) - .65 * lunge;
    const right = 21 + 1.25 * rise;
    const left = 3 - 1.25 * fall;
    // Leave enough of the short rim visible when the arrow strains forward.
    const rim = 12 + .45 * (front - 8);
    const span = 14.87 - rim;
    set(upper, { d: `M9.13 3.47Q10.48 ${3 + rise} 12 ${3 + rise}
      C14.5 ${3 + rise} ${right - 4.05} ${front - 4.05} ${right - 2.26} ${front - 2.26}l2.26 2.26
      v${-5 + paw}M${right} ${front}h${-5 - paw}
      M${right} ${rim}C${right} ${rim + .35 * span} ${20.84 + .45 * rise} ${rim + .686 * span} 20.53 14.87` });
    set(lower, { d: `M18.36 18.36Q15.72 ${21 - fall} 12 ${21 - fall}
      C9.5 ${21 - fall} ${left + 4.05} ${back + 4.05} ${left + 2.26} ${back + 2.26}l-2.26-2.26
      v${5 - heel}M${left} ${back}h${5 + heel}
      M${left} ${back - 4}C${left} ${back - 6.49} 4 7.26 5.64 5.64` });
  };
};

// The arrow and the short edge share a moving hinge. Keep the open side
// gap constant as the potter rounds the corners.
function tile(root: SVGGElement, direction: number) {
  const frame = part(root, "path");
  const tip = part(root, "path");
  const side = 12 - 8 * direction;
  const far = 12 + 8 * direction;
  const cut = direction > 0 ? 10 : 9;
  return (reach: number, lift: number, radius: number, wing: number) => {
    const r = direction * radius;
    const point = 12 + direction * reach;
    const end = point - direction * (3 + wing);
    set(frame, { d: `M${point} ${5 + lift}L${side + r} 5q${-r} 0 ${-r} ${radius}V${cut}
      m0 4V${20 - radius}q0 ${radius} ${r} ${radius}H${far - r}q${r} 0 ${r} ${-radius}
      V${5 + radius}q0 ${-radius} ${-r} ${-radius}H${far - direction * Math.max(radius, 4 - .55 * reach)}` });
    set(tip, { d: `M${end} ${2 + lift}L${point} ${5 + lift}L${end} ${8 + lift}` });
  };
}

export const RotateCcwSquare: Drawing = root => {
  const deal = tile(root, -1);
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const flip = (1 - hold) * pulse(click, 0, .24, .62);
    const snap = (1 - hold) * pulse(click, 0, .15, .42);
    const catchUp = (1 - hold) * pulse(click, .43, .64, .96);
    const flick = h * wave(t, 1.7, .16);
    const rock = h * wave(t, 1.7);
    pose(root, { turn: -5 * near - 11 * rock + 16 * hold - 23 * flip + 7 * catchUp,
      sx: 1 - .19 * snap - .06 * flick, sy: 1, x: .62 * x, y: .62 * y });
    deal(.59 * near - .26 * x + .76 * flick - 1.43 * hold + .81 * snap,
      .83 * h * wave(t, 1.7, -.19) + .7 * hold - .74 * flip + .6 * catchUp,
      2, .55 * flick - .65 * hold + .72 * snap);
  };
};

export const RotateCwFadingClock: Drawing = root => {
  const rim = part(root, "g");
  path(rim, "M7.5 19.794c-6-3.464-6-12.124 0-15.588");
  path(rim, "M7.5 4.206A9 9 0 0 1 12 3");
  path(rim, "M12 3a9.75 9.75 0 0 1 6.74 2.74");
  path(rim, "M18.74 5.74 21 8");
  path(rim, "M21 8V3");
  path(rim, "M21 8h-5");
  const hands = path(root, "M12 7v5l4 2");
  const chips = [
    path(root, "M21 12a9 9 0 0 1-.228 2"),
    path(root, "M19 17.656a9 9 0 0 1-1.5 1.456"),
    path(root, "M14 20.775A9 9 0 0 1 12 21"),
  ];
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const whip = (1 - hold) * pulse(click, 0, .19, .56);
    const tug = (1 - hold) * pulse(click, .39, .6, .96);
    const sweep = h * wave(t, 2);
    const turn = 4 * near + 9 * h * wave(t, 2, -.12) - 11 * hold + 14 * whip - 5 * tug;
    pose(root, { turn, x: .55 * x, y: .55 * y + .87 * h * wave(t, 1, -.14) });
    pose(rim, { turn: 3 * h * wave(t, 1, .05) + 4 * whip });
    pose(hands, { turn: 6 * near + 1.5 * x + 13 * sweep - 11 * h - 21 * hold + 5 * whip - 9 * tug });
    chips.forEach((chip, i) => {
      const beat = h * (.52 + .75 * wave(t, 2, -.16 * i));
      const scatter = (1 - hold) * pulse(click, .04 + i * .07, .26 + i * .07, .72 + i * .07);
      const drift = beat + 1.5 * scatter - .7 * hold;
      const angle = .12 + i * .66;
      pose(chip, { x: drift * Math.cos(angle), y: drift * Math.sin(angle), turn: 3 * near + 3 * beat + 4 * scatter });
    });
  };
};

export const RotateCwSquare: Drawing = root => {
  const mold = tile(root, 1);
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const spin = (1 - hold) * pulse(click, 0, .23, .65);
    const follow = (1 - hold) * pulse(click, .12, .35, .61);
    const rebound = (1 - hold) * pulse(click, .48, .68, 1);
    const shove = h * (7.8 * wave(t, 1.05) - 5 * wave(t, 2.1, .09));
    const soft = h * (.55 + .53 * wave(t, 1.05, -.18));
    pose(root, { turn: 5.5 * near + shove - 17 * hold + 26 * spin - 6 * rebound,
      x: .64 * x, y: .54 * y + .8 * hold, sx: 1, sy: 1 - .1 * hold });
    mold(.48 * near + .21 * x + .6 * h * wave(t, 1.05, .08) - 1.26 * hold + .68 * follow,
      .95 * soft + .75 * follow - .58 * hold, 2 + 1.68 * soft - .98 * hold + 1.6 * spin,
      -.6 * soft + .4 * hold + .68 * follow);
  };
};

export const RussianRuble: Drawing = root => {
  const kettle = part(root, "path");
  const rail = path(root, "M4 16H10");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const steam = (1 - hold) * pulse(click, 0, .18, .48);
    const jingle = (1 - hold) * (pulse(click, .06, .23, .41) - .7 * pulse(click, .33, .49, .68) + .36 * pulse(click, .58, .72, .96));
    const breath = near + h * (1.6 * wave(t, 1.85) + .3) + .9 * hold + 2.2 * steam;
    const height = 4 + .52 * breath + .52 * hold;
    set(kettle, { d: `M7 20V${9 - height}a1 1 0 0 1 1-1H${14 + .59 * breath}
      a${4 + .61 * breath} ${height} 0 0 1 0 ${2 * height}H4` });
    pose(root, { x: .6 * x - .4 * near, y: .56 * y, turn: 4 * near + 3.5 * x + 7 * h * wave(t, 1.85, -.21) - 12 * hold + 6 * steam - 3 * jingle });
    pose(rail, { cx: 7, cy: 16, y: .53 * breath,
      turn: 21 * h * wave(t, 1.85, -.34) + 12 * h * wave(t, .925) + 26 * jingle });
  };
};

export const SaudiRiyal: Drawing = root => {
  const tall = part(root, "path");
  const short = part(root, "path");
  const leaf = path(root, "M19 18l-5 2");
  const branch = part(root, "path");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const whip = (1 - hold) * pulse(click, 0, .19, .51);
    const echo = (1 - hold) * pulse(click, .32, .53, .91);
    const gust = 1.6 * near + .85 * x + 2.35 * h * wave(t, 2.35) - 3.7 * hold - 3.35 * whip + 1.24 * echo;
    const follow = .94 * gust + .5 * h * wave(t, 2.35, -.2) - .36 * near + .85 * echo;
    set(tall, { d: `M${10 + gust} ${2.977 + 2 * hold - .7 * whip}
      Q10 12 10 16.167a2 2 0 0 1-1.23 1.846L4 ${19.999 - hold}` });
    set(short, { d: `M${14 + follow} ${4 + 1.5 * hold}Q14 11 14 13.523a1 1 0 0 0 1.371.928L19 ${13 + .7 * hold}` });
    const bend = h * wave(t, 2.35, -.23) - .75 * whip + .57 * echo;
    set(branch, { d: `M19 ${8 - .73 * near + 1.65 * hold + bend}Q${11.5 + .45 * gust} ${11 - 1.6 * bend} 4 ${14 - bend - 1.18 * hold}` });
    pose(leaf, { cx: 16.5, cy: 19, turn: 15 * hold + 13 * h * wave(t, 1.175, -.17) + 16 * (echo - whip),
      x: .76 * h * wave(t, 2.35, -.35), y: .65 * h * wave(t, 1.175, .08) + .73 * echo });
    pose(root, { x: .62 * x, y: .62 * y + .7 * h * wave(t, 1.175, -.13), turn: 3 * near + 4.5 * h * wave(t, 2.35, -.12) - 6 * whip });
  };
};

export const SendToBack: Drawing = root => {
  const lead = part(root, "rect", { x: 2, y: 2, width: 8, height: 8, rx: 2 });
  const rear = part(root, "rect", { x: 14, y: 14, width: 8, height: 8, rx: 2 });
  const elbows = path(root, "M7 14v1a2 2 0 0 0 2 2h1M14 7h1a2 2 0 0 1 2 2v1");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const peek = (1 - hold) * pulse(click, 0, .17, .5);
    const reply = (1 - hold) * pulse(click, .08, .31, .62);
    const puff = h * wave(t, .975, -.16) + reply - .47 * (1 - hold) * pulse(click, .5, .69, .98);
    const step = h * wave(t, 1.95);
    const duck = .75 * near + 1.08 * step + 1.3 * hold - 1.05 * peek;
    const hide = .42 * near - step + 1.64 * hold - .98 * reply;
    pose(lead, { cx: 6, cy: 6, x: duck, y: duck + .32 * near, sx: 1 - .155 * duck, turn: -6 * duck });
    pose(rear, { cx: 18, cy: 18, x: -hide, y: -hide, sx: 1 - .15 * hide, turn: -7 * hide });
    pose(elbows, { x: .25 * x, y: .25 * y, sx: 1 + .09 * near + .16 * puff + .18 * hold });
    pose(root, { x: .44 * x, y: .44 * y });
  };
};

export const ServerCog: Drawing = root => {
  const cog = part(root, "g");
  part(cog, "circle", { cx: 12, cy: 12, r: 3 });
  for (let i = 0; i < 8; i++) {
    path(cog, "M12 9V8", { transform: `rotate(${22.5 + 45 * i} 12 12)` });
  }
  const bunks = [
    path(root, "M4.5 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-.5"),
    path(root, "M4.5 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-.5"),
  ];
  const lights = [path(root, "M6 6h.01"), path(root, "M6 18h.01")];
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loop(over, hold, click);
    const spin = (1 - hold) * pulse(click, 0, .32, .86);
    const tick = h * wave(t, .8);
    pose(root, { x: .58 * x, y: .59 * y });
    pose(cog, { turn: 23 * near + 39 * tick - 34 * hold + 112 * spin,
      sx: 1 + .08 * near + .075 * h * wave(t, .8, -.23) - .23 * hold + .08 * spin });
    bunks.forEach((bunk, i) => {
      const side = i ? 1 : -1;
      const blink = h * (.5 + .5 * wave(t, 1.6, i * .5)) + (1 - hold) * pulse(click, i * .13, .2 + i * .13, .64 + i * .13);
      const nudge = h * wave(t, 1.6, .12 + i * .5);
      const lift = side * (.58 * near + .69 * nudge - .92 * hold + .52 * spin);
      pose(bunk, { y: lift, x: .55 * tick * side, cy: 12 + 2 * side, sx: 1, sy: 1 - .14 * hold });
      pose(lights[i]!, { x: .55 * tick * side + 1.27 * blink, y: lift - .56 * side * hold, sx: 1 + .39 * blink, sy: 1 - .58 * blink + .5 * spin, cx: 6, cy: 12 + 6 * side });
    });
  };
};
