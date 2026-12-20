import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function playing(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, 0.34, 0.96));
}

export const Rotate3d: Drawing = root => {
  const globe = part(root, "g");
  const tall = path(globe, "M16.472 7.528A5 10 0 1 0 13 21.798");
  const orbit = part(globe, "g");
  path(orbit, "M21.798 11A10 5 0 1 0 19 15.57");
  const elbow = path(orbit, "m15.194 13.707 3.814 1.86-1.86 3.814");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = playing(over, hold, click);
    const spin = (1 - hold) * (pulse(click, 0, 0.26, 0.57) - 0.38 * pulse(click, 0.48, 0.66, 1));
    const jab = (1 - hold) * pulse(click, 0, 0.13, 0.34);
    const tilt = h * wave(t, 1.1);
    const turn = h * wave(t, 2.2, 0.12);
    pose(globe, { x: 0.65 * x, y: 0.65 * y, turn: 9 * x + 6 * y - 10 * near + 42 * spin });
    pose(tall, {
      turn: 17 * tilt + 8 * spin,
      sx: 1 - 0.27 * hold + 0.16 * h * wave(t, 1.1, 0.25),
      sy: 1 - 0.15 * hold,
    });
    pose(orbit, {
      turn: -18 * turn - 8 * spin,
      sx: 1 - 0.16 * hold,
      sy: 1 - 0.27 * hold + 0.15 * h * wave(t, 2.2, -0.13),
    });
    pose(elbow, {
      cx: 19,
      cy: 15.57,
      turn: -15 * near + 15 * turn + 12 * hold + 12 * spin + 20 * jab,
      sx: 1 + 0.14 * near,
    });
  };
};

// Each finger can move independently without changing its bend or line weight.
function fingers(root: SVGGElement) {
  const corners = [
    "M3 7V5a2 2 0 0 1 2-2h2",
    "M17 3h2a2 2 0 0 1 2 2v2",
    "M21 17v2a2 2 0 0 1-2 2h-2",
    "M7 21H5a2 2 0 0 1-2-2v-2",
  ].map(d => path(root, d));
  return (dx: number, dy: number, pinch: number, phase = 0, reach = 0) => {
    corners.forEach((corner, i) => {
      const inward = pinch + reach * ((1 + wave(phase, 1, 0.25 - i / 4)) / 2) ** 3;
      pose(corner, { x: dx + (i === 0 || i === 3 ? inward : -inward), y: dy + (i < 2 ? inward : -inward) });
    });
  };
}

export const ScanBarcode: Drawing = root => {
  const frame = fingers(root);
  const stripes = [8, 12, 17].map(x => path(root, `M${x} 7v10`));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = playing(over, hold, click);
    const snap = (1 - hold) * (pulse(click, 0, 0.17, 0.42) - 0.45 * pulse(click, 0.38, 0.56, 0.94));
    const squeeze = h * wave(t, 1.8, -0.08);
    const pinch = 0.25 * near + 0.86 * hold + 0.57 * squeeze - 1.12 * snap;
    frame(0.66 * x, 0.65 * y, pinch);
    stripes.forEach((bar, i) => {
      const side = i - 1;
      const step = h * wave(t, 1.8, (i - 2) * 0.105);
      const flick = h * wave(t, 0.9, (i - 2) * 0.19);
      const centre = 12 + 0.97 * x + side * (4 - 0.73 * hold + 0.83 * snap) - 1.16 * step;
      const extra = i === 2 ? 1 - 0.65 * near - 0.35 * hold : 0;
      const half = 5 + (i === 2 ? 0.39 : -0.99) * near - 1.68 * hold - 0.57 * squeeze + 0.84 * flick + 0.32 * snap;
      const mid = 12 + 0.95 * y + 0.48 * step - 0.72 * side * snap;
      // Reserve breathing room beside the horizontal ends of the brackets.
      const room = 6.13 - pinch - Math.abs(mid - 12 - 0.65 * y);
      const height = i === 1 ? half : Math.min(half, room);
      set(bar, { d: `M${centre + extra} ${mid - height}v${2 * height}` });
    });
  };
};

export const ScanBox: Drawing = root => {
  const frame = fingers(root);
  const crate = part(root, "g");
  path(
    crate,
    "M7.995 8.514A2 2 0 0 0 7 10.244v3.516a2 2 0 0 0 .996 1.73l3 1.74a2 2 0 0 0 2.008 0l3-1.74A2 2 0 0 0 17 13.76v-3.517a2 2 0 0 0-.995-1.73l-3-1.742a2 2 0 0 0-1.892-.064z",
  );
  const seams = path(crate, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = playing(over, hold, click);
    const jump = (1 - hold) * (pulse(click, 0, 0.21, 0.49) - 0.4 * pulse(click, 0.41, 0.57, 0.88));
    const twitch = h * (pulse(t % 2, 0.55, 0.76, 1.13) + 0.7 * pulse(t % 2, 1.31, 1.47, 1.75));
    frame(0.52 * x, 0.52 * y, 0.54 * near + 0.41 * hold - 0.94 * h - 1.22 * jump, t / 2, 1.34 * h);
    pose(crate, {
      x: 0.81 * x + 0.73 * h * wave(t, 2),
      y: 0.72 * y + 0.6 * hold - 1.52 * jump - 0.57 * twitch + 0.47 * h * wave(t, 1, -0.19),
      turn: 9 * x + 7 * h * wave(t, 2, -0.1) - 9 * jump,
      sx: 1 + 0.06 * hold,
      sy: 1 - 0.21 * hold + 0.08 * twitch,
    });
    const join = 12 + 0.54 * x + 0.95 * h * wave(t, 2, -0.22);
    const lid = 12 + 0.65 * near - 1.4 * twitch - 1.17 * jump + 0.37 * y;
    set(seams, { d: `M7.264 9.252L${join} ${lid} 16.737 9.252M${join} ${lid}L12 17.5` });
  };
};

export const ScanFace: Drawing = root => {
  const frame = fingers(root);
  const eyes = [path(root, ""), path(root, "")];
  const smile = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = playing(over, hold, click);
    const grin = (1 - hold) * (pulse(click, 0, 0.19, 0.47) - 0.33 * pulse(click, 0.39, 0.56, 0.92));
    const pop = (1 - hold) * pulse(click, 0.08, 0.3, 0.63);
    const wobble = h * wave(t, 1.2);
    const spread = h * wave(t, 2.4, -0.18);
    frame(0.68 * x + 0.62 * h * wave(t, 1.2, 0.22), 0.58 * y, 0.37 * near - 0.73 * spread + 0.67 * hold - 0.98 * grin);
    eyes.forEach((eye, i) => {
      const wink = h * pulse(t % 2.4, 0.32 + i * 1.2, 0.49 + i * 1.2, 0.64 + i * 1.2);
      const width = 0.01 + 1.7 * wink + 1.38 * hold;
      const mid = 9 + 6 * i + 1.46 * x + 0.7 * spread + 0.71 * h * wave(t, 1.2, 0.22);
      const top = 9 + 1.22 * y - 0.46 * near + 1.25 * wink + 1.2 * hold - 1.32 * pop - 0.72 * wobble;
      set(eye, { d: `M${mid - width / 2} ${top}h${width}` });
    });
    const mid = 12 + 0.94 * x + 0.54 * spread;
    const width = 4 + 0.63 * near + 0.68 * spread + 0.61 * grin;
    const lip = 14 + 0.82 * y + 0.78 * hold - 1.08 * grin - 0.27 * spread;
    const chin = lip + 2 * (1 - hold) + 0.71 * spread + 0.84 * grin;
    set(smile, {
      d: `M${mid - width} ${lip + wobble}C${mid - width} ${lip + wobble} ${mid - 2.5} ${chin} ${mid} ${chin}S${mid + width} ${lip - wobble} ${mid + width} ${lip - wobble}`,
    });
  };
};

export const ScanSquare: Drawing = root => {
  const frame = fingers(root);
  const tile = part(root, "rect", { width: 8, height: 8, x: 8, y: 8, rx: 1 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = playing(over, hold, click);
    const jump = (1 - hold) * (pulse(click, 0, 0.24, 0.49) - 0.37 * pulse(click, 0.39, 0.61, 0.98));
    const creep = h * wave(t, 2.3, -0.12);
    const dodge = h * (wave(t, 2.3) - 0.38 * wave(t, 1.15));
    frame(
      0.79 * x + 1.16 * creep,
      0.72 * y + 0.92 * h * wave(t, 2.3, 0.16),
      0.34 * near + 1.45 * hold - 0.84 * jump - 0.89 * h,
      t / 2.3,
      1.03 * h,
    );
    pose(tile, {
      x: 1.49 * x + 1.63 * dodge + 0.64 * jump,
      y: 1.33 * y + 1.35 * h * wave(t, 2.3, 0.25) - 2.14 * jump,
      turn: 10 * near + 9 * x + 14 * dodge + 24 * jump - 10 * hold,
      sx: 1 - 0.22 * hold + 0.08 * jump,
    });
  };
};

// Keep the tips of the seam and bar on the moving shield outline.
function shield(root: SVGGElement) {
  const shell = path(root, "");
  return (left: number, right: number, shoulder: number, peak: number, bottom: number, crest = 12, point = 12) => {
    set(shell, {
      d: `M${right} 13C${right} 18 ${point + 4.5} ${bottom - 1.5} ${point + 0.34} ${bottom - 0.05}a1 1 0 0 1-.67-.01
      C${point - 4.5} ${bottom - 1.5} ${left} 18 ${left} 13V${shoulder + 1}a1 1 0 0 1 1-1
      C${left + 3} ${shoulder} ${crest - 2.5} ${peak + 1.8} ${crest - 0.76} ${peak + 0.28}a1.17 1.17 0 0 1 1.52 0
      C${crest + 2.51} ${peak + 1.81} ${right - 3} ${shoulder} ${right - 1} ${shoulder}a1 1 0 0 1 1 1Z`,
    });
  };
}

export const ShieldBan: Drawing = root => {
  const shell = shield(root);
  const bar = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = playing(over, hold, click);
    const slam = (1 - hold) * (pulse(click, 0, 0.17, 0.43) - 0.37 * pulse(click, 0.37, 0.53, 0.9));
    const jolt = (1 - hold) * (pulse(click, 0.1, 0.31, 0.53) - 0.44 * pulse(click, 0.48, 0.65, 1));
    const u = t % 1.9;
    const brace = h * pulse(u, 1.26, 1.69, 1.9);
    const square = h * (pulse(u, 0.12, 0.59, 1.56) - 0.38 * wave(t, 1.9, 0.26)) - 0.81 * brace;
    const lift = h * (0.5 + 0.5 * wave(t, 1.9, 0.13)) ** 3;
    const rattle = h * pulse(u, 0.56, 0.87, 1.35) * wave(t, 0.38);
    const shoulder = 5 - 0.85 * near - 0.79 * square + 1.64 * hold + 1.4 * jolt + 0.88 * lift;
    const left = 4 - 0.72 * square + 0.56 * hold - 0.63 * jolt + 0.82 * lift;
    const right = 24 - left;
    const bottom = 22 - 0.47 * near - 1.45 * hold + 1.17 * square - 0.67 * jolt;
    shell(left, right, shoulder, 2 + 0.84 * hold + 0.6 * jolt - 0.66 * square, bottom);
    // Evaluate the lower right cubic at the sliding foot of the barrier.
    const f =
      0.379 - 0.112 * near + 0.061 * y - 0.114 * lift + 0.15 * square + 0.062 * rattle + 0.22 * hold + 0.32 * slam;
    const a = 1 - f;
    const bx = right * a * a * (1 + 2 * f) + 3 * 16.5 * a * f * f + 12.34 * f ** 3;
    const by = 13 * a ** 3 + 54 * f * a * a + 3 * (bottom - 1.5) * a * f * f + (bottom - 0.05) * f ** 3;
    const hinge = shoulder + 0.21 + near * (1.72 - 1.09 * hold - 1.22 * slam) + 1.58 * lift + 0.39 * rattle;
    set(bar, { d: `M${left + 0.243 * (1 - near)} ${hinge}L${bx} ${by}` });
    pose(root, {
      x: 0.66 * x,
      y: 0.59 * y - 0.8 * hold,
      turn: 6 * x - 5 * lift + 5 * jolt + 6 * h * wave(t, 1.9, -0.083) + 7 * brace,
    });
  };
};

export const ShieldHalf: Drawing = root => {
  const shell = shield(root);
  const seam = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = playing(over, hold, click);
    const snap = (1 - hold) * (pulse(click, 0, 0.16, 0.36) - 0.58 * pulse(click, 0.28, 0.45, 0.72));
    const wobble = (1 - hold) * pulse(click, 0.06, 0.33, 1) * wave(click, 0.45, -0.35);
    const slide = h * wave(t, 2.2);
    const sway = h * wave(t, 2.2, -0.09);
    const nod = h * wave(t, 1.1, -0.14);
    const crest = 12 + 1.2 * x * (1 - hold) + 1.81 * sway + 0.67 * snap;
    const peak = 2 + 0.77 * y + 1.15 * nod + 1.3 * hold;
    const point = 12 + 0.58 * x * (1 - hold) + 1.36 * slide - 0.46 * wobble;
    const bottom = 22 + 0.72 * y - 0.75 * hold - 0.46 * nod;
    const width = 8 + 0.58 * near - 2.65 * hold + 0.53 * nod + 1.18 * wobble;
    shell(12 - width + 0.85 * sway, 12 + width + 0.85 * sway, 5 - 0.7 * near + 0.51 * nod, peak, bottom, crest, point);
    const bow = 12 + (1 - hold) * (2.4 * x + 1.1 * near) + 3.89 * slide - 4.17 * snap;
    set(seam, { d: `M${point} ${bottom}C${bow} 16 ${bow} 7 ${crest} ${peak}` });
    pose(root, { turn: 4 * x + 4 * sway, y: 0.27 * y });
  };
};

export const ShieldHouse: Drawing = root => {
  const shell = path(root, "");
  const hut = part(root, "g");
  const house = path(hut, "");
  const door = path(hut, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = playing(over, hold, click);
    const pop = (1 - hold) * (pulse(click, 0, 0.18, 0.43) - 0.39 * pulse(click, 0.39, 0.55, 0.92));
    const rock = (1 - hold) * (pulse(click, 0.08, 0.29, 0.53) - 0.47 * pulse(click, 0.47, 0.67, 1));
    const peek = h * wave(t, 2.5, 0.08);
    const shelter = h * wave(t, 2.5, -0.09);
    const lift = h * (0.5 + 0.5 * wave(t, 2.5, -0.05)) ** 2;
    const dx = 0.97 * x + 0.43 * near + 1.27 * peek - 1.65 * hold + 0.48 * pop;
    const dy = 0.83 * y - 0.56 * near - 0.93 * shelter - 0.74 * hold - 0.65 * pop;
    const roof = 14 - 1.34 * lift + 1.17 * hold - 1.38 * pop;
    set(house, {
      d: `M15 22a1 1 0 0 1-1-1v-4a1 1 0 0 1 .445-.832L17.445 ${roof + 0.168}a1 1 0 0 1 1.11 0L21.555 16.168A1 1 0 0 1 22 17v4a1 1 0 0 1-1 1z`,
    });
    set(door, {
      d: `M18 22l${0.49 * x + 0.84 * h * wave(t, 1.25, -0.16) - 1.03 * pop} ${-3 - 0.78 * lift + 0.3 * hold - 0.64 * pop}`,
    });
    pose(hut, { x: dx, y: dy, turn: 6 * x + 7 * peek - 6 * pop, cx: 18, cy: 18, sx: 1 - 0.11 * hold });
    const gust = h * wave(t, 1.25, 0.14);
    const top = 5 - 0.76 * near - 0.85 * shelter + 0.74 * hold;
    const left = 4 - 1.08 * gust + 0.7 * hold;
    const crest = 12 + 1.42 * gust + 0.62 * shelter;
    const wall = 20 + 0.7 * x + 1.16 * shelter - 1.14 * rock;
    const end = 10.418 + dy + roof - 14;
    const toe = 10.037 + dx + 0.39 * hold;
    set(shell, {
      d: `M${wall} ${end}V${top + 1}a1 1 0 0 0-1-1C${wall - 3} ${top} ${crest + 2.51} 3.81 ${crest + 0.76} 2.28a1.17 1.17 0 0 0-1.52 0C${crest - 2.5} 3.8 ${left + 3} ${top} ${left + 1} ${top}a1 1 0 0 0-1 1V13C${left} 17.602 ${toe - 3.367} ${20.1 + dy * 0.55} ${toe} ${21.603 + dy * 0.55}`,
    });
    pose(root, { x: -0.4 * near, y: 0.37 * y, turn: 5 * x - 5 * peek - 9 * rock + 3 * h * wave(t, 1.25, 0.1) });
  };
};

export const ShieldKeyhole: Drawing = root => {
  const shell = shield(root);
  const key = part(root, "g");
  const ring = part(key, "circle", { cx: 12, cy: 11, r: 2 });
  const stem = path(key, "M12 13v3");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = playing(over, hold, click);
    const twist = (1 - hold) * (pulse(click, 0, 0.21, 0.43) - 0.49 * pulse(click, 0.36, 0.56, 0.94));
    const flick = (1 - hold) * (pulse(click, 0.1, 0.34, 0.58) - 0.42 * pulse(click, 0.5, 0.68, 1));
    const roll = h * wave(t, 1.7);
    const breath = h * wave(t, 0.85, -0.12);
    const swing = h * wave(t, 1.7, -0.11);
    const width = 8 + 0.7 * near + 0.86 * breath - 1.84 * hold + 0.64 * flick;
    shell(
      12 - width,
      12 + width,
      5 - 0.61 * near + 0.94 * breath + 0.92 * hold,
      2 + 0.66 * breath + 0.82 * hold,
      22 - 0.61 * breath,
    );
    pose(root, { x: 0.48 * x, y: 0.53 * y, turn: 4 * x - 4 * roll });
    pose(key, {
      x: 1.01 * x + 1.33 * roll,
      y: 0.72 * y + 1.85 * hold - 0.67 * breath - 1.36 * twist,
      turn: -12 * near - 7 * x + 29 * swing + 52 * twist + 12 * hold,
      cy: 11,
    });
    const radius = 2 + 0.24 * near + 0.23 * breath - 0.32 * hold;
    set(ring, { r: radius });
    set(stem, { d: `M12 ${11 + radius}v${3 + 0.1 * near - 0.83 * hold}` });
    pose(stem, { cy: 11 + radius, turn: 13 * swing - 23 * flick });
  };
};

export const SquareAsterisk: Drawing = root => {
  const box = part(root, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2 });
  const star = part(root, "g");
  const arms = [
    [0, 4],
    [3.5, -2],
    [3.5, 2],
  ].map(([dx, dy]) => ({ dx, dy, line: path(star, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = playing(over, hold, click);
    const spin = (1 - hold) * (pulse(click, 0, 0.31, 0.82) - 0.12 * pulse(click, 0.68, 0.81, 1));
    const tremble = (1 - hold) * pulse(click, 0.09, 0.31, 1) * wave(click, 0.35);
    const turn = h * wave(t, 2.1);
    const lag = h * wave(t, 2.1, -0.08);
    set(box, { rx: 2 + near + 1.67 * h * wave(t, 0.7) + 0.9 * hold });
    pose(box, {
      x: 0.51 * x,
      y: 0.51 * y,
      turn: 4 * x + 6 * lag + 5 * tremble,
      sx: 1 - 0.12 * hold + 0.043 * lag,
      sy: 1 - 0.12 * hold - 0.043 * lag,
    });
    pose(star, { x: 1.08 * x, y: 1.08 * y, turn: 16 * near + 61 * turn + 97 * spin });
    arms.forEach(({ dx, dy, line }, i) => {
      const stretch = h * wave(t, 0.7, -i / 3);
      const reach = 1 + 0.17 * near + 0.21 * stretch - 0.42 * hold + 0.23 * spin;
      set(line, { d: `M${12 - dx * reach} ${12 - dy * reach}L${12 + dx * reach} ${12 + dy * reach}` });
    });
  };
};
