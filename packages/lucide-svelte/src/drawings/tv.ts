import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function looping(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, 0.4, 1));
}

export const Tv: Drawing = root => {
  const ears = path(root, "");
  const screen = part(root, "rect", { rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = looping(over, hold, click);
    const spring = (1 - hold) * (pulse(click, 0, 0.16, 0.39) + 0.45 * pulse(click, 0.38, 0.55, 0.85));
    const blink = (1 - hold) * pulse(click, 0.12, 0.31, 0.55);
    const tune = h * wave(t, 1.8);
    const hum = h * wave(t, 0.45, -0.17);
    const flutter = (h * (1 + wave(t, 0.9, 0.12)) ** 3) / 8;
    const top = 7 + near + 0.4 * y + 1.9 * hold + 1.55 * blink + 0.45 * hum + 0.42 * tune;
    const inset = 0.78 * near + 0.42 * hold + 0.42 * hum + 0.55 * spring;
    const center = 12 + 0.42 * x + 0.4 * h * wave(t, 0.45, 0.11);
    const hinge = center + 0.85 * x + 1.35 * h * wave(t, 1.8, -0.18);
    const left = 7 + 2.2 * near + x - 4.5 * hold + 2.15 * tune + 1.08 * spring - 1.5 * blink;
    const right = 17 + x + 1.9 * hold + 2.65 * h * wave(t, 1.8, -0.09) - 2.1 * spring + blink;
    set(ears, {
      d: `M${right} ${2 + 1.65 * near + 0.5 * y + 3.36 * hold + 1.4 * tune - 2 * spring}
      L${hinge} ${top} L${left} ${2 + 0.92 * near + 0.45 * y + 4.14 * hold - 1.05 * tune - 1.55 * spring}`,
    });
    set(screen, {
      x: center - 10 + inset,
      y: top,
      width: 20 - 2 * inset,
      height: 22 - 0.85 * near + 0.32 * y - 1.7 * hold - 2.2 * flutter - 3.85 * blink - top,
    });
  };
};

export const Usb: Drawing = root => {
  const trunk = path(root, "");
  const tip = path(root, "m21 3-3 1 2 2Z");
  const branches = path(root, "");
  const round = part(root, "circle", { r: 1 });
  const square = path(root, "m18 12 1-1 1 1-1 1Z");
  part(root, "circle", { cx: 4, cy: 20, r: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = looping(over, hold, click);
    const thrust = (1 - hold) * (pulse(click, 0, 0.16, 0.41) - 0.42 * pulse(click, 0.38, 0.56, 0.88));
    const spread = (1 - hold) * (pulse(click, 0.06, 0.26, 0.55) + 0.32 * pulse(click, 0.53, 0.7, 0.97));
    const lean = 3.3 * x + 2.7 * y - 6.4 * near + 5.6 * h * wave(t, 2) + 7 * hold + 5.9 * thrust;
    pose(root, { turn: lean, cx: 4, cy: 20 });
    const reach = 0.36 * (x - y) - 1.2 * near - 1.25 * hold + 1.72 * thrust + 0.95 * h * wave(t, 1, -0.04);
    const bend = 0.68 * h * wave(t, 2, -0.23) + 0.16 * near - 0.18 * hold;
    const dx = reach + 0.34 * x,
      dy = 0.34 * y - reach;
    set(trunk, { d: `M4.7 19.3 Q${11.85 + dx / 2 + bend} ${12.15 + dy / 2 + bend} ${19 + dx} ${5 + dy}` });
    pose(tip, { x: dx, y: dy, turn: 0.84 * lean, cx: 19, cy: 5 });
    // Sample the flexing trunk at both forks so neither tine slips off it.
    const fork = (u: number) =>
      `${4.7 + (14.3 + dx) * u + 2 * u * (1 - u) * bend} ${19.3 + (dy - 14.3) * u + 2 * u * (1 - u) * bend}`;
    const salute = h * wave(t, 2, 0.18);
    const reply = h * wave(t, 2, -0.28);
    const a = -0.62 * near + 1.31 * hold - 1.25 * spread - 0.9 * salute + 0.16 * x;
    const b = 0.68 * near - 1.3 * hold + 1.15 * spread + 1.02 * reply + 0.18 * y;
    const ax = a + 0.95 * salute - 0.66 * hold,
      ay = a - 0.95 * salute + 0.66 * hold;
    const bx = b - 0.96 * reply - 0.64 * hold,
      by = b + 0.96 * reply + 0.64 * hold;
    set(branches, {
      d: `M${9.26 + ax} ${7.68 + ay} L${5 + 0.65 * a} ${12 + 0.65 * a} L${fork(2.3 / 14.3)}
      M${fork(5.3 / 14.3)} L${15 + 0.7 * b} ${16 + 0.7 * b} L${18.5 + bx} ${12.5 + by}`,
    });
    set(round, { cx: 10 + ax, cy: 7 + ay });
    pose(square, { x: bx, y: by, cx: 19, cy: 12, turn: -18 * reply + 13 * hold });
  };
};

export const Vegan: Drawing = root => {
  const vine = part(root, "g");
  path(vine, "M17.41 3.59a10 10 0 1 0 3 3");
  const leaf = path(vine, "");
  const stem = path(vine, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = looping(over, hold, click);
    const bloom = (1 - hold) * (pulse(click, 0, 0.18, 0.41) + 0.38 * pulse(click, 0.43, 0.6, 0.93));
    const bob = (1 - hold) * (pulse(click, 0.08, 0.27, 0.52) - 0.52 * pulse(click, 0.48, 0.65, 0.94));
    const sway = h * wave(t, 2.4);
    const fan = h * wave(t, 1.2, -0.16);
    const roll = h * wave(t, 2.4, -0.21);
    const turn = -8 * near + 5 * x + 4 * y + 11 * sway + 22 * hold + 12 * bob;
    pose(vine, { turn, x: 0.84 * roll, y: 0.68 * fan, sx: 1 - 0.07 * near - 0.04 * hold - 0.04 * bob + 0.044 * roll });
    const fold = 0.84 * hold - 1.66 * bloom + 0.82 * fan;
    const tx = 22 - 0.56 * near + 0.45 * x - 0.6 * hold + 0.62 * bloom - 0.85 * fan;
    const ty = 2 + 0.44 * y + 0.52 * near + 1.02 * hold - 0.65 * bloom + 0.84 * fan;
    set(leaf, {
      d: `M16 8 Q${22 - 0.62 * fold} ${8 - 0.35 * fold} ${tx} ${ty}
      Q${16 + 0.28 * fold} ${2 + 0.76 * fold} 16 8`,
    });
    const shoot = 2 + 2.3 * near + 0.65 * x - 1.86 * roll + 1.15 * hold - 2.1 * bob;
    const height = 2 - 0.35 * near + 0.35 * y + 0.62 * roll + 0.6 * hold + 1.45 * bob;
    set(stem, {
      d: `M${shoot} ${height} A26.6 26.6 0 0 1 12 22
      c${0.9 + 1.2 * roll} -6.82 ${1.5 + 1.6 * fan + 2 * bob} -9.5 4-14`,
    });
  };
};

export const Vibrate: Drawing = root => {
  const left = path(root, "");
  const right = path(root, "");
  const pager = part(root, "rect", { rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = looping(over, hold, click);
    const buzz = (1 - hold) * pulse(click, 0, 0.14, 0.78) * wave(click, 0.245, -0.14);
    const snap = (1 - hold) * (pulse(click, 0, 0.19, 0.43) + 0.58 * pulse(click, 0.45, 0.61, 0.89));
    const jolt = h * wave(t, 0.4) * (0.92 + 0.35 * wave(t, 1.6));
    const crack = h * wave(t, 0.8, -0.15);
    const cx = 12 + 0.65 * x + jolt + 1.38 * buzz;
    const cy = 12 + 0.82 * y - near + 1.85 * hold + 0.48 * h * wave(t, 0.2, 0.21);
    const width = 8 - 1.42 * hold - 0.8 * near - 0.5 * snap;
    const height = 14 - 2.35 * hold + near + 1.3 * snap;
    set(pager, { x: cx - width / 2, y: cy - height / 2, width, height });
    const turn = -6 * near + 3 * x + 5 * hold + 4.8 * h * wave(t, 0.4, 0.24) + 6 * buzz;
    pose(pager, { turn, cx, cy });
    function zig(node: SVGPathElement, side: number) {
      const jump = side * crack;
      const gap = 4 - 0.18 * near - 0.52 * hold + 0.92 * snap + 0.45 * jump;
      const length = 2 + 0.56 * near - 0.82 * hold + 0.55 * jump + 0.48 * snap;
      const inner = cx + side * (width / 2 + gap);
      const outer = inner + side * (2 - 0.18 * near - 0.16 * hold + 0.38 * jump);
      const mid = 12 + 0.65 * y + side * (near + 1.12 * h * wave(t, 0.4, -0.1)) + 0.66 * hold;
      set(node, {
        d: `M${outer} ${mid - 2 * length} L${inner} ${mid - length} ${outer} ${mid} ${inner} ${mid + length} ${outer} ${mid + 2 * length}`,
      });
      pose(node, { turn: 0.7 * turn, cx, cy });
    }
    zig(left, -1);
    zig(right, 1);
  };
};

export const Wallpaper: Drawing = root => {
  const stand = path(root, "");
  const canvas = part(root, "g");
  const hill = path(canvas, "");
  const moon = part(canvas, "circle", { r: 2 });
  part(canvas, "rect", { x: 2, y: 3, width: 20, height: 14, rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = looping(over, hold, click);
    const rise = (1 - hold) * (pulse(click, 0, 0.17, 0.44) - 0.57 * pulse(click, 0.39, 0.55, 0.8));
    const ripple = (1 - hold) * (pulse(click, 0.07, 0.28, 0.52) - 0.56 * pulse(click, 0.48, 0.66, 0.95));
    const drift = h * wave(t, 2.4);
    const swell = h * wave(t, 1.2, -0.14);
    const base = 12 + 0.72 * x + 0.72 * h * wave(t, 2.4, -0.25) + 0.68 * ripple;
    const foot = 17 - 0.28 * near + 0.37 * y + 1.88 * hold - 0.95 * rise + 0.69 * h * wave(t, 1.2, -0.27);
    pose(canvas, {
      cx: 12,
      cy: 17,
      x: base - 12,
      y: foot - 17,
      turn: 3.55 * near + 2.2 * x + 5.4 * drift - 6 * hold - 4 * ripple,
      sx: 1 - 0.07 * near - 0.06 * hold,
    });
    set(stand, { d: `M${base} ${foot} L12 21 M8 21h8` });
    set(moon, {
      cx: 8 + 0.56 * near + 0.32 * x + 1.29 * drift - 0.8 * hold + 1.32 * rise,
      cy: 9 - 0.94 * near + 0.19 * y + 1.7 * drift * drift - 0.69 * drift + 3.52 * hold - 0.12 * rise,
    });
    set(hill, {
      d: `M${9 + 1.18 * near + 0.84 * drift + 1.66 * hold - 1.42 * ripple} 17
      Q${12.05 + 1.12 * near + 0.74 * drift - 0.5 * ripple} ${13.95 + 0.84 * drift - 1.3 * swell}
      ${15.1 + 0.72 * drift} ${10.9 - 1.46 * swell + 1.65 * hold - 1.38 * ripple}
      a2 2 0 0 1 2.81 .01 Q20 ${12.96 + 0.65 * swell + 1.82 * ripple} 22 15`,
    });
  };
};

// Each straight arm ends in the next acrobat's palm. Fit its local axis
// between the two moving palms before curling the free end.
function swingArm(
  arm: SVGPathElement,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  u: number,
  v: number,
  dx: number,
  dy: number,
) {
  const length = dx * dx + dy * dy;
  const a = ((bx - ax) * dx + (by - ay) * dy) / length;
  const b = ((by - ay) * dx - (bx - ax) * dy) / length;
  set(arm, { transform: `matrix(${a} ${b} ${-b} ${a} ${ax - a * u + b * v} ${ay - b * u - a * v})` });
}

export const Webhook: Drawing = root => {
  const lower = path(root, "");
  const high = path(root, "");
  const last = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = looping(over, hold, click);
    const throwUp = (1 - hold) * (pulse(click, 0, 0.16, 0.41) - 0.45 * pulse(click, 0.36, 0.54, 0.82));
    const catchUp = (1 - hold) * (pulse(click, 0.1, 0.31, 0.59) - 0.42 * pulse(click, 0.55, 0.73, 1));
    const first = h * wave(t, 2.1) + throwUp;
    const second = h * wave(t, 2.1, -0.31) + catchUp;
    const third = h * wave(t, 2.1, -0.64) + (1 - hold) * pulse(click, 0.26, 0.46, 0.82);
    const lx = 6 - 0.66 * near + 0.68 * x + 0.55 * first + 1.22 * hold;
    const ly = 17 - 1.62 * near + 0.64 * y - 1.26 * first + 0.45 * hold;
    const tx = 12 + 0.55 * x + 1.26 * second;
    const ty = 6 + 0.84 * near + 0.44 * y - 0.58 * second + 1.15 * hold;
    const rx = 18 + 0.41 * x - 0.66 * third - 0.98 * hold;
    const ry = 17 + 0.56 * near + 0.45 * y + 1.2 * third - 1.53 * hold;
    swingArm(lower, rx, ry, lx, ly, 18, 17, -12, 0);
    swingArm(high, lx, ly, tx, ty, 6, 17, 6, -11);
    swingArm(last, tx, ty, rx, ry, 12, 6, 6, 11);
    const curl = 0.35 * hold;
    const a = Math.PI / 6 + curl + 0.31 * first;
    const b = 0.505 + 0.13 * near - curl + 0.27 * second;
    const c = curl + 0.4 * third;
    set(lower, {
      d: `M18 16.98h-5.99c-1.1 0-1.95 .94-2.48 1.9A4 4 0 0 1 2 17a4 4 0 0 1 ${4 - 4 * Math.cos(a)} ${-4 * Math.sin(a)}`,
    });
    set(high, {
      d: `M6 17l3.13-5.78c.53-.97.1-2.18-.5-3.1A4 4 0 0 1 12 2A4 4 0 0 1 ${12 + 4 * Math.cos(b)} ${6 - 4 * Math.sin(b)}`,
    });
    set(last, {
      d: `M12 6l3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 4 4A4 4 0 0 1 ${18 - 4 * Math.sin(c)} ${17 + 4 * Math.cos(c)}`,
    });
  };
};

export const Whistle: Drawing = root => {
  const slot = path(root, "");
  const shell = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = looping(over, hold, click);
    const blast = (1 - hold) * (pulse(click, 0, 0.16, 0.38) - 0.47 * pulse(click, 0.35, 0.51, 0.81));
    const exhale = (1 - hold) * (pulse(click, 0.06, 0.3, 0.6) - 0.36 * pulse(click, 0.56, 0.71, 0.99));
    const puff = h * wave(t, 1.8, -0.12);
    const shake = h * wave(t, 0.45, 0.13);
    const radius = 7 + 0.26 * near + 0.91 * puff - 1.9 * hold - 1.55 * exhale;
    const center = 9 + 0.78 * near + 0.52 * x + 0.68 * hold + 0.42 * puff;
    const top = 13 + 0.68 * y - 0.44 * near + 0.45 * shake - radius;
    const end = 21 - 0.62 * near + 0.47 * x + shake - 0.98 * hold + 0.88 * blast;
    const lift = -1.46 * near + 0.8 * y + 1.16 * shake + 2.45 * hold - 2.8 * blast;
    const notch = center + 0.904 * radius;
    const neck = top + 0.572 * radius;
    set(shell, {
      d: `M${center} ${top} L${end} ${top + lift} a1 1 0 0 1 1 1 v2 a1 1 0 0 1-1 1
      L${notch} ${neck} A${radius} ${radius} 0 1 1 ${center} ${top}Z`,
    });
    const start = center + 1 + 0.62 * shake;
    set(slot, {
      d: `M${start} ${top + (lift * (start - center)) / (end - center)}
      l${-2.45 * near + 0.5 * x + 1.8 * h * wave(t, 0.36) + 2.35 * hold + 2.68 * blast} ${4 + 0.46 * puff - 0.62 * hold}`,
    });
  };
};

export const CornerUpRight: Drawing = root => {
  const arrow = path(root, "");
  const stem = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = looping(over, hold, click);
    const dart = (1 - hold) * (pulse(click, 0, 0.16, 0.43) - 0.5 * pulse(click, 0.38, 0.56, 0.86));
    const whip = (1 - hold) * (pulse(click, 0.08, 0.29, 0.59) - 0.44 * pulse(click, 0.54, 0.73, 0.98));
    const pedal = h * wave(t, 1.65);
    const trail = h * wave(t, 1.65, -0.2);
    const wag = h * wave(t, 0.825, -0.12);
    const tip = 20 + 1.18 * near + 0.57 * x + 1.28 * pedal - 3.75 * hold + 1.27 * dart;
    const line = 9 - 1.1 * near + 0.92 * y - 1.46 * trail + 3.88 * hold - 1.8 * whip;
    const corner = 4 + 1.36 * near + 0.72 * x + 1.52 * trail + 1.56 * hold - 2.42 * whip;
    const radius = 4 + 1.55 * near + 1.86 * pedal - 2.65 * hold + 1.65 * whip;
    const slope = 0.94 * y + 1.42 * wag - 1.24 * dart;
    set(arrow, { d: `M${tip - 5 - slope} ${line + 5 - slope} L${tip} ${line} ${tip - 5 + slope} ${line - 5 - slope}` });
    set(stem, {
      d: `M${corner} ${20 + 0.48 * y + 0.78 * wag - 0.97 * hold}
      V${line + radius} a${radius} ${radius} 0 0 1 ${radius} ${-radius} H${tip}`,
    });
  };
};

export const ArmenianDram: Drawing = root => {
  const top = path(root, "");
  const bottom = path(root, "");
  const crook = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = looping(over, hold, click);
    const wake = (1 - hold) * (pulse(click, 0, 0.18, 0.42) - 0.45 * pulse(click, 0.4, 0.57, 0.86));
    const flap = (1 - hold) * (pulse(click, 0.08, 0.27, 0.54) + 0.35 * pulse(click, 0.55, 0.7, 0.94));
    const nod = h * wave(t, 2.2);
    const rock = h * wave(t, 2.2, -0.19);
    const post = 17 + 0.65 * x + 0.83 * rock - 0.78 * near + 0.94 * hold;
    const crown = 10 + 0.85 * y + 1.04 * near + 0.87 * nod + 0.77 * hold - 1.8 * wake;
    const drop = 1.34 * near + 0.68 * y + 1.42 * rock - 1.25 * hold - 1.86 * wake;
    const foot = post + 0.88 * x + 1.36 * rock - 0.75 * near + 0.76 * flap;
    set(crook, {
      d: `M${foot} ${20 + 0.52 * y + 0.67 * nod - 0.98 * hold}
      L${post} ${crown} a6 ${6 - 0.5 * near - 0.82 * nod + 0.68 * wake} 0 0 0-12 ${drop}`,
    });
    const gap = 4 - 0.88 * hold + 1.85 * flap;
    const upper = 10 + 0.62 * y + 1.06 * near + 0.52 * rock + 1.48 * hold - 0.92 * flap;
    const slide = 1.44 * h * wave(t, 1.1, 0.07);
    const tug = 1.5 * h * wave(t, 1.1, -0.33);
    set(top, { d: `M${post - 6 + slide - 0.64 * hold} ${upper} h${8 + 0.9 * near + 1.3 * hold + 1.62 * flap}` });
    set(bottom, { d: `M${post - 6 + tug + 0.95 * near - 1.5 * flap} ${upper + gap} h${8 + 0.82 * near + 1.45 * flap}` });
  };
};

export const ArrowBigDown: Drawing = root => {
  const weight = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = looping(over, hold, click);
    const fall =
      (1 - hold) *
      (pulse(click, 0, 0.17, 0.4) - 0.54 * pulse(click, 0.35, 0.52, 0.76) + 0.21 * pulse(click, 0.7, 0.82, 1));
    const rebound = (1 - hold) * (pulse(click, 0.07, 0.25, 0.5) - 0.56 * pulse(click, 0.44, 0.61, 0.93));
    const swing = h * wave(t, 1.8);
    const plunge = h * (1 - 2 * ((1 + wave(t, 1.8, -0.12)) / 2) ** 3);
    const jiggle = h * wave(t, 0.6, -0.13);
    const cx = 12 + 0.92 * x + 0.84 * swing;
    const top = 4 - 1.25 * near + 0.64 * y + 1.26 * swing + 3.26 * hold + 4.25 * fall;
    const ledge = 12 + 0.96 * near + 0.74 * y - 1.58 * plunge + 0.53 * jiggle + 0.62 * hold + 1.85 * rebound;
    const point = 20.293 + 1.22 * near + 0.65 * y - 1.42 * plunge - 3.12 * hold + 1.48 * fall - 1.08 * rebound;
    const shoulder = 7.293 + 0.67 * near + 0.87 * jiggle + 0.74 * hold - 0.8 * rebound;
    const lean = 0.74 * x + 0.72 * swing;
    set(weight, {
      d: `M${cx - 3} ${top + 1} a1 1 0 0 1 1-1 h4 a1 1 0 0 1 1 1
      V${ledge - 1} a1 1 0 0 0 1 1 H${cx + shoulder} a.707.707 0 0 1 .5 1.207
      L${cx + lean + 0.707} ${point} a1 1 0 0 1-1.414 0 L${cx - shoulder - 0.5} ${ledge + 1.207}
      a.707.707 0 0 1 .5-1.207 H${cx - 4} a1 1 0 0 0 1-1Z`,
    });
  };
};
