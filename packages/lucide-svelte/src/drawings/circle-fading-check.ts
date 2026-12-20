import { carryHover, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// The four disconnected strokes run from the little fleck to the long bottom dash.
function fadingRim(root: SVGGElement) {
  const rim = part(root, "g");
  // Keep each dash on the same circle as its stroke swells and fades.
  function arc(x: number, y: number, dx: number, dy: number, sweep = 0) {
    const mark = path(rim, "");
    return (weight: number, stretch = 1, opacity = 1) => {
      const r = 10 / weight;
      set(mark, { opacity, d: `M${x / weight} ${y / weight}a${r} ${r} 0 0 ${sweep} ${dx / weight} ${dy / weight}` });
      const offset = 12 * (1 - stretch);
      pose(mark, { cx: 0, cy: 0, x: offset, y: offset, sx: weight * stretch });
    };
  }
  const shoulder = arc(12, 2, 7.38, 16.75, 1);
  const marks = [
    arc(4.636, 5.235, .891, -.857, 1),
    arc(2.5, 8.875, -.5, 3),
    arc(2.83, 16, 2.43, 3.4),
    arc(8.644, 21.42, 7.631, -.38),
  ];
  return (turn: number, glow: number, flex: number, ink: (i: number) => number) => {
    pose(rim, { turn, sx: 1 + flex, sy: 1 - flex });
    shoulder(1 + .325 * glow);
    marks.forEach((mark, i) => {
      const strength = ink(i);
      mark(1 + .315 * strength, 1 + .045 * strength, 1 + .52 * Math.min(0, strength));
    });
  };
}

export const CircleFadingCheck: Drawing = root => {
  const stamp = fadingRim(root);
  const check = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const p = (t / 1.92) % 1;
    const lift = (1 - hold) * (pulse(click, 0, .2, .49) + .3 * pulse(click, .5, .67, .92));
    const stampDown = h * (1.55 * pulse(p, 0, .16, .36) + 2.35 * pulse(p, .32, .49, .78) - .85);
    const lean = near * (1 - hold) + .4 * x + .55 * h * wave(p, 1);
    const heel = 14.5 + stampDown + 1.9 * hold - 1.72 * lift;
    pose(root, { x: .55 * x, y: .55 * y });
    set(check, { d: `M${16 + lean - .59 * lift} ${9 + .46 * stampDown + 1.5 * hold - 2 * lift + .42 * y}L${10.5 + .75 * lean} ${heel}L${8 - .45 * hold} ${12 + .8 * stampDown + hold - lift}` });
    stamp(7 * near + 4 * x + 3 * y + 6 * h * wave(p, 1, -.16) - 9 * lift, .38 * stampDown,
      .06 * h * wave(p, .5, -.2) + .074 * hold - .041 * lift, i =>
      h * (1.8 * pulse(p, .11 * i, .23 + .11 * i, .63 + .11 * i) - .85)
      - hold + (1 - hold) * pulse(click, .045 * i, .17 + .06 * i, .61 + .1 * i));
  };
};

export const CircleFadingPlay: Drawing = root => {
  const lamp = fadingRim(root);
  const slide = path(root, "M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const p = (t / 1.72) % 1;
    const jump = (1 - hold) * (pulse(click, 0, .19, .48) - .28 * pulse(click, .41, .57, .78));
    const tap = h * (2.6 * pulse(p, 0, .18, .46) + 1.65 * pulse(p, .46, .61, .88) - 1.45);
    const light = (1 - hold) * pulse(click, .15, .38, .88) + h * pulse(p, .46, .71, 1);
    pose(root, { x: .58 * x, y: .57 * y });
    pose(slide, { x: 1.1 * near * (1 - hold) + tap - 1.85 * hold + 1.37 * jump + .35 * x,
      y: .45 * y + .56 * h * wave(p, 1, -.12), sx: 1 - .18 * hold, sy: 1 + .12 * light });
    lamp(-6 * near + 4 * y - 3 * x + 11 * h * wave(p, 1, -.29) + 9 * jump, light,
      .034 * tap + .021 * light - .047 * hold, i =>
      h * (1.85 * pulse(p, .12 * (3 - i), .59 - .12 * i, .99 - .12 * i) - .92)
      + (1 - hold) * pulse(click, .04 * (3 - i), .32 - .055 * i, .86 - .08 * i) - .52 * hold);
  };
};

export const CircleFadingPlus: Drawing = root => {
  const moon = fadingRim(root);
  const cross = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const p = (t / 2.16) % 1;
    const burst = pulse(click, 0, .19, .48) + .34 * pulse(click, .49, .65, .9);
    const pop = (1 - hold) * burst;
    const reach = near * (1 - hold - h);
    // Trade the current stretch for a square pop, leaving room for the brightening rim.
    const tall = 4 - 1.45 * hold + mix(1.4 * reach + 1.4 * h * wave(p, 1), 1.4 * (1 - hold), burst);
    const wide = 4 - 1.45 * hold + mix(.4 * reach + 1.4 * h * wave(p, 1, -.22), 1.4 * (1 - hold), burst);
    pose(root, { x: .57 * x, y: .58 * y });
    set(cross, { d: `M12 ${12 - tall}v${2 * tall}M${12 - wide} 12h${2 * wide}` });
    pose(cross, { x: .55 * x, y: .55 * y, turn: 4 * h * wave(p, 1, .14) });
    moon(8 * near + 3 * x - 4 * y - 12 * h * wave(p, 1, -.35) - 8 * pop, pop * .45,
      .048 * h * wave(p, 1, -.46) - .03 * hold, i =>
      h * (1.77 * pulse(p, .1 * i, .24 + .1 * i, i === 3 ? 1 : .55 + .1 * i) - .8)
      + (1 - hold) * pulse(click, .055 * i, .17 + .08 * i, .58 + .13 * i) - .38 * hold);
  };
};

function windowRing(root: SVGGElement) {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  return (x: number, y: number, dx: number, dy: number, stretch: number) => {
    pose(root, { x: .64 * x, y: .64 * y });
    pose(ring, { x: dx, y: dy, sx: 1 + stretch, sy: 1 - stretch });
  };
}

export const CircleLetterA: Drawing = root => {
  const frame = windowRing(root);
  const legs = path(root, "");
  const belt = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const p = t / 1.84;
    const plant = (1 - hold) * pulse(click, 0, .2, .53);
    const drop = (1 - hold) * pulse(click, .1, .34, .68);
    const hitch = near * (1 - hold - h) + h * (.48 + .76 * wave(p, 1, -.19));
    const spread = .5 * near * (1 - hold - h) + h * (.18 + 1.04 * wave(p, 1)) + .82 * plant - .84 * hold;
    const peak = 12 + .88 * x + h * wave(p, 1, .2) - .45 * drop;
    const top = 8.352 - 1.21 * hitch - .63 * plant + .37 * y;
    const feet = 16 - .25 * spread + .36 * drop;
    const bar = 14 - 1.17 * hitch + (.4 + .85 * near) * drop + .28 * y;
    // Intersect the moving sides so the belt stays sewn to both legs.
    const ratio = (bar - top) / (feet - top);
    const centre = peak + (12 - peak) * ratio;
    const half = .547 + (3.453 + spread) * ratio;
    set(legs, { d: `M${8 - spread} ${feet}L${peak - .547} ${top}a.6.6 0 0 1 1.094 0L${16 + spread} ${feet}` });
    set(belt, { d: `M${centre - half} ${bar}h${2 * half}` });
    frame(x, y, .68 * h * wave(p, 1, .1), -.21 * hitch + .38 * drop, .05 * spread - .025 * hitch);
  };
};

export const CircleLetterH: Drawing = root => {
  const frame = windowRing(root);
  const ladder = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const p = t / 1.96;
    const parting = (1 - hold) * (pulse(click, 0, .2, .5) + .26 * pulse(click, .49, .65, .91));
    const tilt = (1.32 * near + .5 * x) * (1 - hold - h) * (1 - pulse(click, 0, .22, .83));
    const left = 12 - .55 * tilt - 1.57 * h * wave(p, 1) + .27 * y;
    const right = 12 + .55 * tilt - 1.57 * h * wave(p, 1, -.31) + .27 * y;
    const width = 3 + .96 * parting - .64 * hold + .32 * h * wave(p, .5, -.1);
    const slant = .41 * hold;
    const low = width + slant, high = width - slant;
    const offset = .45 * tilt;
    set(ladder, { d: `M${12 - low} ${left + 4}L${12 - high} ${left - 4}M${12 + low} ${right + 4}L${12 + high} ${right - 4}M${12 - width} ${left - offset}L${12 + width} ${right + offset}` });
    frame(x, y, -.65 * h * wave(p, 1, .06), -.45 * h * wave(p, .5, .2), .055 * parting - .05 * hold);
  };
};

export const CircleLetterJ: Drawing = root => {
  const frame = windowRing(root);
  const hook = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const p = t / 2.24;
    const down = (1 - hold) * (pulse(click, 0, .19, .43) + .43 * pulse(click, .44, .61, .87));
    const sweep = (1 - hold) * (1.66 * pulse(click, 0, .18, .37) - 1.34 * pulse(click, .34, .56, .83));
    const swing = (1.47 * near + .79 * x) * (1 - hold - h) * (1 - pulse(click, 0, .22, .87))
      + 2.28 * h * wave(p, 1, -.09) + sweep;
    const sink = .91 * h * wave(p, .5, -.17) + 1.21 * down;
    const stem = 14 + .48 * x + .17 * swing;
    const bend = 13.5 + sink - 1.55 * hold + .41 * y;
    const radius = 2.5 - .51 * hold + .24 * h * wave(p, 1, .18);
    set(hook, { d: `M${stem} ${8 + .62 * sink - .76 * hold}L${14 + swing} ${bend}a${radius} ${radius + .21 * down} 0 0 1 ${-2 * radius} 0v${-.5 - .5 * hold - .33 * near}` });
    frame(x, y, .58 * h * wave(p, 1, -.2) + .18 * sweep, .45 * sink - .44 * hold, -.047 * sink + .048 * hold);
  };
};

export const CircleLetterP: Drawing = root => {
  const frame = windowRing(root);
  const gum = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const p = t / 2.08;
    const puff = (1 - hold) * (pulse(click, 0, .21, .52) + .36 * pulse(click, .49, .68, .96));
    const swell = .74 * near * (1 - hold - h) + h * (.64 + .72 * wave(p, 1, -.13)) + .68 * puff - .08 * hold;
    const lean = .47 * near * (1 - hold - h) + h * (.42 + .85 * wave(p, 1, -.26)) - .48 * puff;
    const radius = 2 + .93 * swell;
    const top = 8 - .48 * swell + .35 * y;
    const joint = 9 - lean + .43 * x;
    const bottom = 16 + .77 * h * wave(p, .5, -.18) + .44 * swell;
    const mid = joint + (9 - joint) * (2 * radius - .5) / (bottom - top - .5);
    const end = 13 + 1.21 * swell - .84 * hold;
    set(gum, { d: `M${mid} ${top + 2 * radius}H${end}a${radius} ${radius} 0 0 0 0 ${-2 * radius}H${joint + .5}a.5.5 0 0 0-.5.5L9 ${bottom}` });
    const bulge = .55 * near * (1 - hold - h) + h * (.37 + .8 * wave(p, 1, -.31)) + .65 * puff - .6 * hold;
    frame(x, y, .65 * bulge, -.86 * h * wave(p, .5, .29), .065 * bulge);
  };
};

export const CircleLetterT: Drawing = root => {
  const frame = windowRing(root);
  const tray = path(root, "");
  const stem = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const p = t / 1.88;
    const rise = (1 - hold) * pulse(click, 0, .17, .48);
    const wobble = (1 - hold) * (1.9 * pulse(click, 0, .22, .4) - 1.2 * pulse(click, .34, .51, .7)
      + .54 * pulse(click, .66, .77, .94));
    const tip = (1.49 * near + .61 * x) * (1 - hold - h) * (1 - pulse(click, 0, .21, .84))
      + h * (1.88 * wave(p, 1) + .42 * wave(p, .5, .08));
    const centre = 12 + .46 * x + .36 * tip;
    const height = 8 + 1.79 * hold + .4 * y - 1.12 * rise + .64 * h * wave(p, .5, -.14);
    const reach = 3 + .63 * near + .46 * rise - .14 * tip * tip;
    const foot = 12 - .77 * tip + .84 * h * wave(p, 1, .24) + wobble;
    set(tray, { d: `M${centre - reach} ${height - tip}L${centre + reach} ${height + tip}` });
    set(stem, { d: `M${foot} ${16 - .67 * hold + .44 * rise}L${centre} ${height}` });
    frame(x, y, .64 * h * wave(p, 1, -.14) - .23 * wobble, .52 * hold - .42 * rise, .048 * h * wave(p, .5, -.22) + .06 * hold);
  };
};

export const CircleLetterV: Drawing = root => {
  const frame = windowRing(root);
  const fingers = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const p = t / 1.64;
    const fling = (1 - hold) * pulse(click, 0, .16, .51);
    const knock = (1 - hold) * (pulse(click, .06, .23, .42) + .59 * pulse(click, .44, .61, .84));
    const spread = 3 + (1 - hold - h) * 1.24 * near + .84 * fling - .35 * hold;
    const left = h * (.51 + 1.47 * wave(p, 1));
    const right = h * (.51 + 1.47 * wave(p, 1, -.32));
    const point = 15.66 + .95 * h * wave(p, .5, -.17) - 1.42 * hold + 1.45 * knock;
    const chin = 12 + .48 * x + .33 * (left - right);
    const top = 8 + .45 * y + .55 * fling;
    set(fingers, { d: `M${12 - spread - left + .64 * x} ${top + .53 * left}L${chin - .475} ${point}a.5.5 0 0 0 .95 0L${12 + spread + right + .64 * x} ${top + .53 * right}` });
    frame(x, y, .38 * h * wave(p, 1, -.1), .56 * h * wave(p, .5, -.29) + .51 * knock, .052 * fling - .053 * hold);
  };
};

export const CircleLetterY: Drawing = root => {
  const frame = windowRing(root);
  const twig = path(root, "");
  const handle = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const p = t / 1.8;
    const plunge = (1 - hold) * (pulse(click, 0, .18, .48) + .38 * pulse(click, .49, .64, .89));
    const spring = (1 - hold) * (pulse(click, .055, .28, .52) - .36 * pulse(click, .46, .64, .83));
    const dip = h * (.29 + 1.19 * wave(p, 1, -.18)) + 1.58 * plunge;
    const shiver = h * wave(p, .25, .09);
    const reach = (1 - hold - h) * near;
    const fork = 3 + .85 * reach - .38 * hold + h * (.56 + 1.18 * wave(p, 1)) + .81 * spring + .28 * shiver;
    const top = 8 + .48 * y * (1 - hold) - .18 * hold + .58 * dip;
    const tilt = .76 * reach * (1 - spring) + .36 * x + .68 * shiver;
    const joint = 12 + .39 * x + .52 * h * wave(p, 1, .07);
    const height = 12 + .76 * dip - .19 * hold;
    set(twig, { d: `M${joint - fork} ${top + tilt}L${joint} ${height}L${joint + fork} ${top - tilt}` });
    set(handle, { d: `M${joint} ${height}L${12 + 1.32 * x - .48 * shiver} ${16 + 1.19 * dip - 1.41 * hold + .54 * y}` });
    frame(x, y, .53 * h * wave(p, 1, -.06), .72 * h * wave(p, 1, -.29) + .58 * plunge - .47 * hold, -.034 * dip + .05 * hold);
  };
};
