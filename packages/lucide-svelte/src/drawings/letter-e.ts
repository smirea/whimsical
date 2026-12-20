import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Let the reply take over from the current beat, even for a click without a press.
function playing(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function beat(time: number, peak: number) {
  return (.5 + .5 * wave(time, 1, .25 - peak)) ** 3;
}

export const LetterE: Drawing = root => {
  const rack = path(root, "");
  const peg = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const u = t / 1.8;
    const play = playing(over, hold, click);
    const count = (delay: number) => play * (4.6 * beat(u, delay) - 1.6)
      + (1 - hold) * (4 * pulse(click, delay * .24, .14 + delay * .24, .46 + delay * .24)
        - 1.4 * pulse(click, .44, .59 + delay * .16, .92));
    const top = count(.12), middle = count(.4), bottom = count(.68);
    const tilt = 1.25 * near;
    const reach = .9 * x - 4 * hold;
    const jiggle = play * 1.55 * wave(u, 1 / 3) - .52 * middle;
    pose(root, { x: 1.15 * x, y: 1.25 * y, turn: 5 * x + 9 * play * wave(u, 1, .1) });
    set(rack, { d: `M${18 + reach + top} ${4 - tilt - .4 * top} L7 4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1L${18 + reach + bottom} ${20 + tilt + .35 * bottom}` });
    set(peg, { d: `M6 12L${14 + .8 * reach + middle} ${12 - 1.7 * near + .6 * y + jiggle + 2 * hold}` });
  };
};

export const LetterF: Drawing = root => {
  const stripe = path(root, "");
  const flag = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const u = t / 1.65;
    const play = playing(over, hold, click);
    const snap = (1 - hold) * (pulse(click, 0, .15, .42) - .57 * pulse(click, .35, .53, .9));
    const wind = play * wave(u, 1);
    const flap = play * (2.7 * wave(u, 1, -.18) + 1.2 * wave(u, .5, -.24));
    const salute = play * (4.5 * beat(u, .56) - 1) + 3 * (1 - hold) * pulse(click, .1, .3, .65);
    pose(root, { x: .85 * x, y: 1.2 * y + .8 * snap, cx: 6, cy: 20, turn: 6 * x + 4 * wind });
    const tip = 4 - 1.8 * near + .35 * y - flap + 6.4 * hold - 2.55 * snap;
    set(flag, { d: `M6 20V5a1 1 0 0 1 1-1 Q${12 + x} ${4 - 4.8 * wind + 1.4 * hold - 3 * snap} ${18 + x - 3 * hold + snap} ${tip}` });
    set(stripe, { d: `M6 12l${8 + near - 2.8 * hold + .35 * salute} ${-.8 * near + 4.8 * hold - salute}` });
  };
};

export const LetterG: Drawing = root => {
  const bowl = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const u = (t / 2.1) % 1;
    const play = playing(over, hold, click);
    const read = play * (ramp(u, 0, .25) - ramp(u, .56, .8));
    const dart = (1 - hold) * (pulse(click, 0, .14, .4) - .36 * pulse(click, .36, .53, .85));
    const rock = play * wave(u, 1, -.14) + (1 - hold) * pulse(click, .08, .26, .63);
    const wide = 1 + .11 * near + .06 * play * wave(u, 1, .22) + .1 * hold;
    const tall = 1 + .08 * near - .24 * hold + .09 * rock;
    const lip = 12 - 1.35 * near + .45 * y + 1.25 * hold + .65 * play * wave(u, 1, .35);
    const wall = 11 + 8 * wide;
    const spoon = 14 + .4 * x - 2.55 * read - 2.65 * dart + 1.5 * hold;
    pose(root, { x: 1.35 * x + .6 * near - rock, y: 1.45 * y + 1.45 * hold - 1.35 * play * wave(u, 1, .11), turn: 3 * x - 8 * rock });
    set(bowl, {
      d: `M${wall} ${12 - 5.292 * tall}`
        + `a${8 * wide} ${8 * tall} 0 1 0 ${-.526 * wide} ${11.126 * tall}`
        + `c${.355 * wide} ${-.333 * tall} ${.526 * wide} ${-.811 * tall} ${.526 * wide} ${-1.299 * tall}`
        + `V${lip + 1}a1 1 0 0 0-1-1L${spoon} ${lip - .48 * read - .56 * dart}`,
    });
  };
};

export const LetterI: Drawing = root => {
  const reed = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const u = (t / 1.75) % 1;
    const play = playing(over, hold, click);
    const spring = (1 - hold) ** 2 * (pulse(click, 0, .15, .39) - .55 * pulse(click, .31, .46, .73) + .22 * pulse(click, .59, .73, 1));
    const attention = pulse(u, .65, .81, 1);
    const sway = play * (beat(u, .19) - beat(u, .56) + .19 * wave(u, .25, -.24));
    const lean = x * (1 - .8 * hold);
    const center = 12 + 1.45 * y;
    const bow = 2.3 * lean + 2.15 * sway + 3.65 * play * wave(u, 1, -.09) * (1 - attention) + 1.35 * hold - 4.5 * spring;
    const tip = center + 3.4 * lean + 5.2 * sway - 1.8 * spring;
    const top = 4 - 2.15 * near + .75 * y + 3.75 * hold - 1.35 * spring
      + play * (1.6 * wave(u, .5, -.23) - 2 * attention) + .9 * sway;
    const foot = 20 + .8 * y + .7 * near + 1.1 * spring;
    set(reed, { d: `M${center - .85 * lean} ${foot}C${center + .4 * bow} ${foot - 5} ${center + bow} ${top + 5} ${tip} ${top}` });
  };
};

export const LetterK: Drawing = root => {
  const upper = path(root, "");
  path(root, "M6 20V4");
  const lower = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const u = t / 1.55;
    const play = playing(over, hold, click);
    const kick = play * (beat(u, .16) - beat(u, .66));
    const flick = (1 - hold) * (pulse(click, 0, .15, .39) - .52 * pulse(click, .32, .5, .82));
    const hop = play * (beat(2 * u, .78) * 2.9 - .65) + (1 - hold) * pulse(click, .09, .28, .6);
    const toeX = 17 - 1.1 * near + x - (2.75 - .8 * kick) * kick + 2.45 * hold + flick;
    const toeY = 4 - 1.45 * near + .35 * y - 1.95 * kick + 2.25 * hold - 1.05 * (1 - hold) * pulse(click, .15, .33, .62);
    pose(root, { x: 1.1 * x, y: .96 * y - hop, turn: 6 * x + 5 * kick });
    set(upper, { d: `M${toeX} ${toeY}L6 15` });
    // The second leg always starts three elevenths of the way up the first.
    const knee = 3 / 11;
    set(lower, { d: `M${6 + knee * (toeX - 6)} ${15 + knee * (toeY - 15)}L${17 + x + near - 2.9 * kick + 2.5 * hold + 3.6 * flick} ${20 + 2.75 * kick - 1.65 * hold - 5 * flick}` });
  };
};

export const LetterL: Drawing = root => {
  const boot = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const u = t / 2.25;
    const play = playing(over, hold, click);
    const taps = play * (beat(u * 2, .22) + .3 * beat(u, .59));
    const stomp = (1 - hold) * (pulse(click, 0, .12, .33) - .73 * pulse(click, .2, .41, .67) + .24 * pulse(click, .54, .68, .94));
    const back = play * (3.25 * wave(u, 1, .04) + 1.8 * wave(u, .5, -.05));
    const heel = 20 + y + 1.2 * play * wave(u, 1, .18) + .84 * taps + .95 * stomp;
    const lift = 2.7 * near * (1 - hold) + 2 * play - 4.65 * taps + 3 * hold - (3.65 + .95 * stomp) * stomp;
    const toe = 18 + 1.3 * x - 2.15 * hold + 1.4 * stomp;
    pose(root, { x: x, y: .35 * y });
    set(boot, { d: `M${6 + 2.4 * x - back - 2.7 * stomp} ${4 - near + 2 * hold + 1.4 * taps + y}L6 ${heel - 1}a1 1 0 0 0 1 1 Q${14 + x} ${heel - .12 * lift} ${toe} ${heel - lift}` });
  };
};

export const LetterM: Drawing = root => {
  const peaks = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const u = t / 1.9;
    const play = playing(over, hold, click);
    const echo = (delay: number) => (1 - hold) * (pulse(click, delay, delay + .15, delay + .36)
      - .54 * pulse(click, delay + .27, delay + .42, delay + .59) + .25 * pulse(click, delay + .52, delay + .65, delay + .82));
    const west = 4.253 - 2.25 * near + 2.9 * hold - 3.15 * play * wave(u, 1) - 2.7 * echo(.055);
    const east = 4.253 + 1.6 * hold + 3.4 * play * wave(u, 1, -.055) - 3.1 * echo(.17);
    const pass = 13.576 + y + 1.25 * near + 2.15 * play * wave(u, .5, -.18) - 4.1 * hold + 3 * echo(0);
    const center = 12 + 1.6 * x + 1.5 * play * wave(u, 1, -.14);
    const brace = 1.2 * near + 1.7 * play * wave(u, .5, .02) + 1.5 * hold + echo(.1);
    pose(root, { x: x, y: 1.25 * y });
    set(peaks, {
      d: `M${4 - brace} 20L4 ${west}a.25.25 0 0 1 .454-.144`
        + `L${center - .819} ${pass}a1 1 0 0 0 1.63 0`
        + `L19.546 ${east - .145}a.25.25 0 0 1 .454.145L${20 + brace} 20`,
    });
  };
};

export const LetterN: Drawing = root => {
  const wire = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const u = t / 1.7;
    const play = playing(over, hold, click);
    const twang = (1 - hold) * (pulse(click, 0, .14, .32) - .78 * pulse(click, .22, .38, .56)
      + .43 * pulse(click, .46, .6, .77) - .18 * pulse(click, .68, .81, 1));
    const sway = play * wave(u, 1, -.35) + .5 * twang;
    const left = 6 - 1.1 * near + 1.1 * x + 2.35 * play * wave(u, 1, -.54) + 3.1 * hold - twang;
    const right = 18 + near + 1.7 * sway;
    const high = 4.25 - 1.65 * near + 1.9 * hold + 1.15 * play * wave(u, 1);
    const low = 19.749 + 1.65 * near - 1.1 * hold + sway;
    // Pass the bend from the upper third of the wire to the lower third.
    const sag = 2.1 * hold - 3.35 * twang;
    const start = sag + play * (6 * beat(u, .13) - 2.3);
    const end = sag + play * (5.9 * beat(u, .41) - 2);
    pose(root, { x: 1.22 * x, y: 1.45 * y });
    set(wire, {
      d: `M6 20L${left} ${high}a.25.25 0 0 1 .455-.143`
        + `C${(2 * left + right + .455) / 3 - start} ${(2 * high + low) / 3 + start - .047}`
        + ` ${(left + 2 * right - .455) / 3 - end} ${(high + 2 * low) / 3 + end + .048}`
        + ` ${right - .455} ${low + .144}a.25.25 0 0 0 .455-.144L${18 + x + 3.3 * sway - 2.35 * hold} 4`,
    });
  };
};

export const LetterO: Drawing = root => {
  const rim = part(root, "ellipse");
  return ({ near, x, y, over, t, hold, click }) => {
    const u = t / 2.4;
    const play = playing(over, hold, click);
    const pop = (1 - hold) * (pulse(click, 0, .115, .35) - .6 * pulse(click, .28, .42, .62) + .31 * pulse(click, .52, .67, .94));
    const swell = play * wave(u, 1, .07) + pop;
    const ripple = play * wave(u, .5, .23);
    pose(rim, { x: 1.75 * x + 1.55 * play * wave(u, 1, -.18), y: 1.65 * y + 1.85 * hold - 1.95 * play * wave(u, 1, -.29) - pop, turn: 23 * x + 26 * ripple - 16 * pop });
    set(rim, { cx: 12, cy: 12, rx: 8 - .9 * near - 1.85 * swell + .55 * ripple + 3.35 * hold + 1.6 * pop,
      ry: 8 + 1.5 * near + 1.8 * swell + .46 * ripple - 4.2 * hold });
  };
};

export const LetterQ: Drawing = root => {
  const cat = part(root, "ellipse");
  const tail = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const u = (t / 2) % 1;
    const play = playing(over, hold, click);
    const lash = (1 - hold) * (pulse(click, 0, .15, .41) - .68 * pulse(click, .29, .48, .7) + .23 * pulse(click, .6, .75, .98));
    const flick = play * (pulse(u, .5, .62, .735) + pulse(u, .745, .855, .98));
    const angle = Math.PI / 4 - .16 * near + .09 * y + play * (.56 * beat(u, .28) + .19)
      - .57 * flick + .63 * hold - .35 * lash;
    const breath = play * wave(u, .5, -.04);
    const rx = 8 + .9 * near - 1.2 * breath + 1.1 * hold - .9 * lash;
    const ry = 8 + 1.45 * breath - 2.3 * hold + 1.2 * lash;
    const length = 8 * Math.SQRT2 - 8 + .95 * near - 1.65 * hold + .65 * lash;
    pose(root, { x: 1.45 * x, y: 1.45 * y + 1.3 * hold - .85 * breath });
    set(cat, { cx: 12, cy: 12, rx, ry });
    const inset = 8 - 3 * Math.SQRT2;
    const c = Math.cos(angle), s = Math.sin(angle);
    set(tail, { d: `M${12 + (rx - inset) * c} ${12 + (ry - inset) * s}L${12 + (rx + length) * c} ${12 + (ry + length) * s}` });
  };
};
