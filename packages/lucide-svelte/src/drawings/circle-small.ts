import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, 0.4, 1));
}

export const CircleSmall: Drawing = root => {
  const stud = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click),
      u = t % 1.8;
    const hit = h * pulse(u, 0.28, 0.45, 0.67);
    const roll = h * wave(t, 1.8, 0.01);
    const wobble = h * wave(t, 0.6, -0.06) + 0.45 * h * wave(t, 0.3) * pulse(u, 0.92, 1.35, 1.8);
    const spring =
      (1 - hold) *
      (pulse(click, 0, 0.19, 0.4) - 0.51 * pulse(click, 0.31, 0.48, 0.68) + 0.25 * pulse(click, 0.59, 0.74, 0.97));
    const a = 6 + 0.45 * near + 0.8 * hold - 1.95 * hit - 1.65 * spring + 0.65 * wobble;
    const b = 6 + 0.22 * near - 2.65 * hold + 1.43 * hit + 2 * spring - 0.64 * wobble;
    const k = 0.5523,
      edge = k + 0.42 * hit;
    // On contact only the leading edge fits itself to the wall.
    set(stud, {
      d: `M0 ${-b}C${edge * a} ${-b} ${a} ${-edge * b} ${a} 0S${edge * a} ${b} 0 ${b}C${-k * a} ${b} ${-a} ${k * b} ${-a} 0S${-k * a} ${-b} 0 ${-b}Z`,
    });
    pose(stud, {
      cx: 0,
      cy: 0,
      x: 12 + 1.65 * x + 2.05 * roll + 0.95 * hit,
      y: 12 + 1.65 * y + 1.9 * hold - spring + 0.8 * h * wave(t, 0.9),
      turn: 15 * x + 24 * roll - 39 * hit + 12 * wobble,
    });
  };
};

export const ClipboardPaste: Drawing = root => {
  const board = path(root, "");
  const clip = part(root, "rect", { x: 8, width: 8, rx: 1 });
  const arrow = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click),
      u = t % 1.65;
    const shoot = (1 - hold) * (pulse(click, 0, 0.18, 0.44) + 0.31 * pulse(click, 0.48, 0.63, 0.89));
    const slide =
      h * (2.4 * pulse(u, 0.21, 0.56, 0.98) - 2.24 * wave(t, 1.65, 0.15) - 1.67 * pulse(u, 1.01, 1.35, 1.65));
    const jab = h * pulse(u, 0.47, 0.65, 0.89) + shoot;
    const bite =
      h * (pulse(u, 0.63, 0.84, 1.18) - 0.52 * pulse(u, 0.18, 0.53, 0.75)) +
      hold -
      (1 - hold) * pulse(click, 0.06, 0.27, 0.57);
    const gape = Math.min(1, (1.55 * jab + h * pulse(u, 0.35, 0.73, 1.33) + 0.54 * near) / 3.1);
    const point = 20 + 0.87 * near + 0.8 * x + 0.72 * slide + jab - 4 * hold + 2 * shoot;
    const wing = 3 + 0.66 * hold - 0.67 * jab;
    set(arrow, { d: `M${point - 8 - 1.5 * jab + hold} 14H${point}m${-wing} -3  ${wing} 3 -${wing} 3` });
    pose(arrow, { cx: point - 4, cy: 14, turn: 12 * y + 5 * h * wave(t, 1.65, 0.35) - 5 * shoot });
    set(board, {
      d: `M16 4h${2 + gape}q2 0 2 2v${2.37 * (1 - gape)}M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h${12 + gape}q2 0 2 ${-2 + 1.55 * gape}v${-0.37 * (1 - gape)}`,
    });
    set(clip, { y: 2 + 1.35 * bite, height: 4 - 0.35 * bite });
    pose(clip, { cy: 4, turn: 6 * x - 9 * bite + 6 * h * wave(t, 0.825) });
    pose(root, {
      x: 0.68 * x - 0.54 * jab,
      y: 0.65 * y + 0.54 * bite + 0.68 * h * wave(t, 0.825, 0.11),
      turn: 4 * x - 3 * near + 4 * h * wave(t, 1.65, -0.14) + 4 * hold,
    });
  };
};

// Travel along the original two arcs to open the cloud around its falling ink.
function bank(root: SVGGElement, storm = false) {
  const rim = path(root, "");
  return (lift: number, tilt: number, swell: number, left: number, right: number) => {
    const a = (storm ? 1.128 : 0.7752) + 0.145 * left;
    const b = (storm ? 1.4595 : 0.9818) + 0.22 * right;
    const tall = 1 + 0.128 * swell;
    set(rim, {
      d: `M${9 - 7 * Math.cos(a)} ${8 + (2 + 7 * Math.sin(a)) * tall}
      A7 ${7 * tall} 0 1 1 15.71 8H17.5a4.5 4.5 0 0 1 ${4.5 * Math.cos(b)} ${4.5 + 4.5 * Math.sin(b)}`,
    });
    pose(rim, { y: lift, turn: tilt, sx: 1 + 0.045 * swell, sy: 1, cy: 10 });
  };
}

export const CloudDrizzle: Drawing = root => {
  const cloud = bank(root);
  const drops = Array.from({ length: 6 }, () => path(root, ""));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const puff = (1 - hold) * (pulse(click, 0, 0.23, 0.55) + 0.32 * pulse(click, 0.52, 0.67, 0.96));
    let dab = 0,
      tip = 0;
    drops.forEach((drop, i) => {
      const col = (i % 3) - 1,
        row = Math.floor(i / 3);
      const u = (t + 1.8 - 0.3 * i) % 1.8;
      const fall = h * pulse(u, 0, 0.23, 0.59);
      const dip = h * pulse(u, 0, 0.115, 0.29);
      const trail = row ? h * pulse((u + 0.9) % 1.8, 0, 0.28, 0.58) : 0;
      dab += dip;
      tip += dip * col;
      const dx =
        12 + col * (4 + (row ? 1.72 : 0.88) * puff - 0.62 * hold) + 0.34 * x + 0.46 * h * wave(t, 1.8, -row * 0.3);
      const dy =
        14 +
        (col === 0 ? 2 : 0) +
        5 * row +
        1.36 * fall +
        0.86 * trail -
        (1.7 + 0.45 * row) * hold +
        (0.48 + row) * puff -
        0.58 * h;
      set(drop, { d: `M${dx} ${dy}l${0.41 * x + 0.48 * col * puff} ${1 + 0.51 * fall - 0.66 * hold}` });
    });
    cloud(
      0.71 * dab - 0.54 * puff - 0.75 * hold,
      3.3 * tip + 4 * h * wave(t, 1.8),
      puff + 0.67 * hold,
      -0.85 * dab + 0.82 * tip - 1.51 * h - 1.36 * puff,
      -0.85 * dab - 0.82 * tip - 1.51 * h - 1.36 * puff,
    );
    pose(root, { x: 0.68 * x, y: 0.76 * y - 0.37 * near, turn: 6 * x + 2 * near });
  };
};

export const CloudFog: Drawing = root => {
  const cloud = bank(root);
  const wool = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const drag = h * wave(t, 2.5),
      sink = h * wave(t, 2.5, -0.28);
    const lift = (1 - hold) * (pulse(click, 0, 0.17, 0.58) + 0.28 * pulse(click, 0.55, 0.71, 0.96));
    cloud(
      1.36 * sink + 1.54 * hold - 0.43 * h * wave(t, 1.25, 0.21) - 2 * lift,
      -3.6 * drag + 2 * x - 2 * lift + 4.4 * h * wave(t, 1.25, 0.02),
      -0.85 * hold + 0.58 * sink,
      -1.34 * h - 1.25 * lift + 0.61 * drag,
      -1.52 * h - 1.61 * lift - 0.78 * drag,
    );
    wool.forEach((line, i) => {
      const drift = h * wave(t, 2.5, i * 0.43);
      const spread = (1 - hold) * pulse(click, 0.07 * i, 0.16 + 0.1 * i, 0.6 + 0.1 * i);
      const mid = (i ? 13 : 11.5) + (i ? 2.96 : 1.86) * drift + 1.12 * x + (i ? 1 : -1) * lift;
      const half = (i ? 4 : 4.5) + 1.17 * h * wave(t, 2.5, 0.31 + i * 0.5) - 1.71 * hold + (i ? 4.15 : 3.3) * spread;
      const level = (i ? 21 : 17) + 0.52 * y + 0.79 * hold + 0.53 * sink + 0.45 * near;
      set(line, {
        d: `M${mid - half} ${level - 0.47 * drift}q${half} ${1.05 * sink + 0.79 * drift} ${half * 2} ${0.94 * drift}`,
      });
    });
    pose(root, { x: 0.57 * x, y: 0.62 * y, turn: 2.6 * x + 1.8 * near });
  };
};

export const CloudHail: Drawing = root => {
  const cloud = bank(root);
  const chutes = [-1, 0, 1].map((col) => ({ col, barrel: path(root, ""), stone: path(root, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const volley = (1 - hold) * pulse(click, 0, 0.14, 0.35);
    const shake =
      h * wave(t, 0.275) * pulse(t % 1.65, 0.79, 1.19, 1.65) +
      (1 - hold) * wave(click, 0.26) * pulse(click, 0.11, 0.32, 0.85);
    let recoil = 0,
      kick = 0;
    for (const { col, barrel, stone } of chutes) {
      const u = (t + 1.65 - 0.36 * (col + 1)) % 1.65;
      const fire = h * pulse(u, 0, 0.15, 0.39) + volley;
      const load = h * pulse(u, 0.28, 0.53, 1.48) + (1 - hold) * pulse(click, 0.19, 0.41, 0.8);
      const skip =
        h * (pulse(u, 0.16, 0.39, 0.71) + 0.41 * pulse(u, 0.7, 0.84, 1.1)) +
        (1 - hold) * (pulse(click, 0.13, 0.34, 0.52) + 0.52 * pulse(click, 0.48, 0.63, 0.82));
      recoil += fire;
      kick += col * fire;
      const cx = 12 + col * 4 + 0.6 * x,
        level = col ? 14 : 16;
      const start = level + 2.04 * fire - 1.34 * load - 2.17 * hold - 0.46 * h;
      set(barrel, { d: `M${cx} ${start}l${0.62 * x + 0.37 * shake} ${2 - 0.79 * hold - 0.55 * load + 0.37 * y}` });
      set(stone, {
        d: `M${cx + 0.76 * x + (col || -1) * 1.09 * skip + 0.42 * shake} ${level + 6 + 1.68 * fire - 1.43 * skip - 1.24 * hold - 0.44 * h}h.01`,
      });
    }
    cloud(
      -1.45 * recoil + 2.56 * volley + 0.56 * shake,
      -5 * kick + 6.8 * shake,
      -1.3 * hold + 0.64 * recoil,
      kick + shake - 1.34 * h - 0.7 * hold - 0.94 * Math.abs(shake),
      -kick - shake - 1.34 * h - 0.7 * hold - 0.94 * Math.abs(shake),
    );
    pose(root, { x: 0.58 * x, y: 0.86 * y - 0.34 * near, turn: 4 * x - 2 * near });
  };
};

export const CloudLightning: Drawing = root => {
  const cloud = bank(root, true);
  const bolt = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click),
      u = t % 1.9;
    const breath = h * pulse(u, 0, 0.92, 1.14);
    const thrust = h * pulse(u, 0.88, 1.03, 1.47) + (1 - hold) * pulse(click, 0, 0.18, 0.49);
    const recoil =
      h * pulse(u, 0.98, 1.19, 1.7) +
      (1 - hold) * (pulse(click, 0.09, 0.26, 0.51) + 0.51 * pulse(click, 0.48, 0.6, 0.85));
    const tremor =
      h * wave(t, 1.9 / 6) * pulse(u, 1, 1.31, 1.9) + (1 - hold) * wave(click, 0.32) * pulse(click, 0.2, 0.41, 0.88);
    const elbow = 17 + 1.75 * thrust - 2.24 * breath - 2.45 * hold + 0.58 * tremor;
    const reach = 5 + 1.16 * thrust - 1.22 * hold - 0.74 * breath;
    const kink = 0.68 * thrust + 0.43 * tremor;
    set(bolt, {
      d: `M${13 + x} ${elbow - reach}L${10 - kink} ${elbow}h${4 + 2 * kink}L${11 + 1.75 * x - 1.09 * thrust} ${elbow + reach}`,
    });
    pose(bolt, { x: 0.61 * tremor, y: 0.84 * y - 0.54 * near, turn: -6 * x, cy: 17 });
    const flinch = -0.93 * breath - 0.95 * recoil - 1.14 * thrust - 0.44 * near;
    cloud(
      0.56 * breath - 1.69 * recoil + 0.89 * h * wave(t, 1.9, 0.03),
      5 * breath - 6 * recoil + 4 * h * wave(t, 0.95) + 5 * tremor,
      1.71 * breath - 1.42 * hold - 0.91 * recoil,
      flinch,
      flinch,
    );
    pose(root, { x: 0.62 * x, y: 0.73 * y, turn: 3 * x - 2.6 * near });
  };
};

export const CloudMoon: Drawing = root => {
  const moon = path(root, "");
  path(root, "M13 16a3 3 0 0 1 0 6H7a5 5 0 1 1 4.9-6z");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const peep = h * wave(t, 2.2, 0.06);
    const tuck = h * wave(t, 2.2, -0.29);
    const pop = (1 - hold) * (pulse(click, 0, 0.2, 0.49) + 0.32 * pulse(click, 0.53, 0.69, 0.96));
    const bob = (1 - hold) * wave(click, 0.62, -0.31) * pulse(click, 0, 0.29, 0.89);
    const cover = hold + 0.32 * h + 0.42 * tuck - 0.13 * peep - 0.27 * pop;
    const rock = (7 * x + 4 * y - 18 * peep - 14 * pop) * (1 - 0.58 * cover);
    // Trim both arcs at the cloud's shoulder while the crescent rocks inside them.
    const angle = (rock * Math.PI) / 180;
    const right = -0.53 * cover - angle;
    const left = 0.43 * cover - angle;
    const startX = 16 + 2.376 * Math.cos(right) - 5.512 * Math.sin(right);
    const startY = 9 + 2.376 * Math.sin(right) + 5.512 * Math.cos(right);
    const endX = 16 - 5.98 * Math.cos(left) + 0.477 * Math.sin(left);
    const endY = 9 - 5.98 * Math.sin(left) - 0.477 * Math.cos(left);
    set(moon, {
      d: `M${startX} ${startY}A6 6 0 0 0 21.837 10.385c.148-.625-.659-.97-1.248-.714a4 4 0 0 1-5.259-5.26c.255-.589-.09-1.395-.716-1.248A6 6 0 0 0 ${endX} ${endY}`,
    });
    pose(moon, { cx: 16, cy: 9, x: -2.7 * cover, y: 2.55 * cover, turn: rock });
    pose(root, {
      x: 0.95 * x + 2.1 * cover + 0.65 * peep + 0.53 * pop,
      y: 0.96 * y - 2.1 * cover + 0.93 * bob - 0.53 * peep - 0.42 * pop,
      turn: 4 * near - 3 * x - 4 * tuck + 5 * h * wave(t, 1.1) - 8 * hold,
    });
  };
};

export const CloudSnow: Drawing = root => {
  const cloud = bank(root);
  const flakes = Array.from({ length: 6 }, () => path(root, ""));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const sway = h * wave(t, 2.45),
      drift = h * wave(t, 2.45, -0.24);
    const sigh = (1 - hold) * (pulse(click, 0, 0.29, 0.69) + 0.24 * pulse(click, 0.66, 0.79, 0.99));
    cloud(
      -0.75 * drift - 1.43 * sigh + 0.64 * h * wave(t, 1.225, 0.13),
      -6.2 * sway + 2 * x + 2.2 * h * wave(t, 1.225, 0.03),
      sigh - 0.8 * hold,
      -1.28 * h - 1.58 * sigh - 0.73 * near + 0.88 * sway,
      -1.28 * h - 1.58 * sigh - 0.73 * near - 0.88 * sway,
    );
    flakes.forEach((flake, i) => {
      const col = (i % 3) - 1,
        row = Math.floor(i / 3);
      const swing = h * wave(t, 2.45, row * 0.5 + col * 0.036);
      const fan = (1 - hold) * pulse(click, 0.08 * row, 0.22 + 0.11 * row, 0.82 + 0.08 * row);
      const cx = 12 + col * (4 - 0.75 * hold + (row ? 1.89 : 1.16) * fan) + 1.36 * swing + 0.81 * x;
      // The rows level out as they cross so the centre flake stays clear.
      const offset = col ? 0 : 2 - 1.68 * Math.abs(sway) - 0.82 * hold;
      const cy =
        15 + row * (4 - 0.68 * hold) + offset + 1.31 * drift + 0.52 * y - 1.53 * hold + (row ? 1.19 : -0.51) * fan;
      set(flake, { d: `M${cx} ${cy}h.01` });
    });
    pose(root, { x: 0.56 * x, y: 0.64 * y, turn: 3 * near + 2 * x });
  };
};

function cabinet(root: SVGGElement, right: boolean) {
  const frame = path(root, "");
  const divider = path(root, "");
  if (right) pose(frame, { sx: -1, sy: 1 });
  return (top: number, bottom: number, crown: number, foot: number, bend: number) => {
    set(frame, {
      d: `M${3 - top} ${5.536 - top * 0.55}Q${3 - top} 3 5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5Q${3 - bottom} 21 ${3 - bottom} ${18.465 + bottom * 0.55}`,
    });
    set(divider, { d: `M${12 + crown} 3Q${12 + bend} 12 ${12 + foot} 21` });
  };
}

export const Columns2PlusLeft: Drawing = root => {
  const wood = cabinet(root, false);
  const hammer = path(root, "M5 15V9M8 12H2");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click),
      u = t % 1.7;
    const knock = h * (pulse(u, 0.09, 0.26, 0.47) + 1.23 * pulse(u, 0.48, 0.64, 0.96));
    const yieldWall = h * (0.72 * pulse(u, 0.19, 0.35, 0.56) + 1.48 * pulse(u, 0.56, 0.82, 1.56));
    const scoot = h * pulse(u, 0.51, 0.96, 1.63);
    const hop = (1 - hold) * (pulse(click, 0, 0.18, 0.42) + 0.38 * pulse(click, 0.44, 0.6, 0.87));
    const windup = h * wave(t, 0.85, 0.27);
    const shift = 3.45 * hold + 2.67 * scoot + 1.35 * knock + 0.64 * near - 1.39 * hop;
    wood(
      yieldWall + 0.58 * hold + 1.4 * hop + 0.55 * near,
      yieldWall + 0.47 * knock + 0.55 * near,
      shift - 0.54 * scoot,
      shift + 0.42 * scoot,
      shift + 1.3 * knock + 0.88 * hold,
    );
    pose(hammer, {
      cx: 5,
      x: 0.83 * near + 0.84 * x + 2.18 * knock - 0.81 * h + 3.21 * hold - 2.34 * hop,
      y: 0.91 * y - 0.88 * hop + 0.55 * h * wave(t, 1.7, 0.28) - 0.36 * windup,
      turn: 8 * y - 9 * knock + 13 * hop,
    });
    pose(root, {
      x: 0.49 * x,
      y: 0.55 * y,
      turn: 3 * x - 2 * near + 4 * scoot + 3 * h * wave(t, 1.7, -0.09) + 2.4 * windup + 3 * hop,
    });
  };
};

export const Columns2PlusRight: Drawing = root => {
  const wood = cabinet(root, true);
  const rider = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click),
      u = t % 2.05;
    const swing = h * wave(t, 2.05, 0.08),
      kick = h * pulse(u, 0.54, 0.94, 1.38);
    const peek = h * pulse(u, 0.88, 1.35, 1.97);
    const free = (1 - hold) * (pulse(click, 0, 0.22, 0.5) - 0.38 * pulse(click, 0.44, 0.62, 0.94));
    const sway = (1 - hold) * wave(click, 0.69, -0.12) * pulse(click, 0, 0.36, 0.94);
    const reach = 0.74 * near - 0.58 * peek + 1.35 * kick - 0.74 * hold;
    const lean =
      0.63 * peek - 2.19 * kick - 1.93 * hold - 1.04 * near + 1.53 * sway - 0.82 * h * wave(t, 1.025, 0.11);
    wood(
      0.51 * swing + 0.66 * hold + 0.58 * near + 0.93 * free,
      1.01 * kick + 0.53 * swing + 0.86 * near,
      lean + 1.68 * peek,
      lean - 0.86 * peek,
      lean - 1.26 * kick - 1.67 * peek,
    );
    set(rider, { d: `M${16 - reach} 12H22M19 9V12Q19 14 ${19 - 1.74 * kick} ${15 - 0.74 * kick}` });
    pose(rider, {
      cx: 16,
      x: 0.7 * x + 0.75 * swing + 0.61 * peek - 0.81 * kick - 1.71 * hold + 1.36 * free,
      y: 0.38 * y - 0.29 * peek - 0.53 * swing + 0.71 * free,
      turn: 8 * y + 4 * near + 14 * swing + 11 * kick - 11 * hold - 24 * free,
    });
    pose(root, {
      x: 0.55 * x,
      y: 0.6 * y,
      turn: 3 * x + 2.37 * near - 4.43 * swing + 4 * peek + 2.74 * h * wave(t, 1.025, 0.21) + 3 * sway,
    });
  };
};
