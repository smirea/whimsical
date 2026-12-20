import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, 0.4, 1));
}

// The tab can spring independently of the top seam.
function tab(lift: number) {
  return `V${5 - lift}a2 2 0 0 1 2-2h3.9q1.09 0 1.69 .9L10.4 5.1Q11 6 12.07 6H20a2 2 0 0 1 2 2`;
}

export const FolderOutput: Drawing = root => {
  const sleeve = path(root, "");
  const arrow = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const fire = free * pulse(click, 0, 0.18, 0.46);
    const shake = free * pulse(click, 0.2, 0.41, 0.95) * wave(click, 0.35);
    const thrust = h * wave(t, 1.62, 0.1);
    const recoil = h * wave(t, 1.62, -0.03);
    const lift = 0.85 * near + 0.3 * x + 0.77 * h * wave(t, 0.81, -0.11) + 0.76 * shake - 1.35 * hold;
    const hatch = 1.08 * near + 0.32 * h + 0.52 * fire;
    set(sleeve, { d: `M2 ${7.37 - hatch}${tab(lift)}v${10 + 0.66 * hatch}a2 2 0 0 1-2 2H4a2 2 0 0 1-1.796-1` });
    pose(sleeve, {
      x: 0.48 * near + 0.33 * x + 0.91 * recoil + 1.35 * fire + 0.7 * shake,
      y: 0.52 * y,
      turn: 2.8 * recoil + 3 * shake,
    });
    const tip = 2 - 0.95 * near + 0.43 * x + 4.9 * hold + 2 * h - 2.25 * thrust - 0.5 * fire;
    const end = 10 + 1.1 * near + 4.1 * hold + 2.7 * h * wave(t, 1.62, -0.06) + 4 * fire - 1.2 * shake;
    const mid = 13 + 0.74 * y + 0.43 * h * wave(t, 1.62, -0.21);
    set(arrow, { d: `M${tip + 3} ${mid - 3}l-3 3 3 3M${tip} ${mid}H${end}` });
  };
};

export const FolderRoot: Drawing = root => {
  const folder = path(root, "");
  const stem = path(root, "");
  const bulb = part(root, "ellipse", { rx: 2, ry: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const dig = (1 - hold) * pulse(click, 0, 0.19, 0.49);
    const bounce = (1 - hold) * pulse(click, 0.24, 0.43, 0.8);
    const reach = h * wave(t, 1.87);
    const floor = 20 + 0.72 * near + 0.38 * y + 1.66 * reach + 2.15 * dig - 1.15 * bounce - 1.72 * hold;
    const lift = 0.84 * near - 0.33 * y + 0.9 * h * wave(t, 1.87, -0.15) + 1.2 * bounce - 1.45 * hold;
    set(folder, { d: `M4 ${floor}a2 2 0 0 1-2-2${tab(lift)}V${floor - 2}a2 2 0 0 1-2 2Z` });
    pose(root, {
      x: 0.58 * x + 0.68 * h * wave(t, 1.87, 0.03),
      turn: 1.55 * x + 2.9 * h * wave(t, 1.87, -0.26) - 3 * bounce,
    });
    const cx = 12 + 1.4 * x + 1.35 * h * wave(t, 1.87, -0.18);
    const cy = 13 + 1.16 * near + 0.35 * y + 1.22 * h * wave(t, 1.87, -0.23) + 0.88 * dig - 2.45 * bounce;
    const ry = 2 - 0.42 * hold + 0.21 * dig;
    set(bulb, { cx, cy, rx: 2 + 0.74 * hold, ry });
    set(stem, { d: `M${cx} ${cy + ry}Q${12 - 1.4 * reach} ${floor - 2} 12 ${floor}` });
  };
};

export const FolderSync: Drawing = root => {
  const folder = path(root, "");
  const twins = part(root, "g");
  const ends = [1, -1].map(side => {
    const arc = part(twins, "g");
    pose(arc, { cx: 17, cy: 16, turn: side === 1 ? 0 : 180 });
    path(arc, "M12 14l1.535-1.605a5 5 0 0 1 8 1.5");
    return path(arc, "M12 10v4h4");
  });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const spin = (1 - hold) * pulse(click, 0, 0.26, 0.72);
    const snap = (1 - hold) * pulse(click, 0.47, 0.67, 0.97);
    const chase = h * wave(t, 1.56);
    const drag = h * wave(t, 1.56, -0.1);
    const turn = 13 * near + 5 * x + 34 * chase + 103 * spin - 14 * snap;
    // Pull the cut edges clear while the wide diagonal passes.
    const room = Math.abs(Math.sin((turn * Math.PI) / 180));
    const lift = 0.89 * near + 1.18 * drag + 0.7 * snap;
    set(folder, { d: `M${9 - 1.9 * room - 0.43 * spin} 20H4a2 2 0 0 1-2-2${tab(lift)}V${8.5 - 1.7 * room}` });
    pose(folder, { x: 0.46 * x, y: 0.53 * y, turn: 4.1 * drag + 0.52 * spin - 2.3 * hold });
    pose(twins, {
      cx: 17,
      cy: 16,
      x: -0.52 * near + 0.42 * x - 0.3 * room,
      y: 0.46 * y + 0.65 * drag + 0.44 * room + 0.27 * spin,
      turn,
      sx: 1 - 0.1 * room - 0.22 * hold,
    });
    for (const end of ends)
      pose(end, { cx: 12, cy: 14, turn: 8 * near + 11 * h * wave(t, 1.56, 0.16) - 18 * hold + 8 * spin - 17 * snap });
  };
};

export const Grid: Drawing = root => {
  const frame = part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const rows = path(root, "");
  const columns = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const twang =
      (1 - hold) *
      (pulse(click, 0, 0.18, 0.44) - 0.55 * pulse(click, 0.33, 0.51, 0.74) + 0.26 * pulse(click, 0.6, 0.75, 0.95));
    const breath = h * wave(t, 1.82, -0.3);
    const pinch = 0.92 * near + 1.23 * hold - 2.75 * twang;
    const a = 9 + pinch + 2.48 * h * wave(t, 1.82) + 0.88 * y;
    const b = 15 - pinch + 2.48 * h * wave(t, 1.82, -0.16) + 0.88 * y;
    const c = 9 + pinch + 2.6 * h * wave(t, 1.82, -0.26) + 0.94 * x;
    const d = 15 - pinch + 2.6 * h * wave(t, 1.82, -0.38) + 0.94 * x;
    set(rows, { d: `M3 9Q12 ${a} 21 9M3 15Q12 ${b} 21 15` });
    set(columns, { d: `M9 3Q${c} 12 9 21M15 3Q${d} 12 15 21` });
    const ring = 0.84 * h * wave(t, 0.91, -0.18) + (1 - hold) * pulse(click, 0.14, 0.37, 0.92) * wave(click, 0.4);
    set(frame, { rx: 2 + 0.62 * near + 0.56 * ring + 1.1 * hold });
    pose(root, {
      x: 0.52 * x + 0.53 * h * wave(t, 1.82, -0.16),
      y: 0.52 * y + 0.7 * breath,
      sx: 1 + 0.05 * near + 0.085 * ring - 0.12 * hold,
      sy: 1 - 0.051 * near - 0.085 * ring - 0.035 * hold,
      turn: 4.6 * breath + 2.4 * ring,
    });
  };
};

export const GridLines: Drawing = root => {
  const lines = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const fling =
      (1 - hold) *
      (pulse(click, 0, 0.17, 0.45) - 0.46 * pulse(click, 0.34, 0.51, 0.73) + 0.24 * pulse(click, 0.62, 0.76, 0.98));
    const gap = 3 + 0.67 * near - (1 + 0.65 * near) * hold + 1.94 * fling;
    const across = gap + 1.28 * h * wave(t, 2.08);
    const down = gap + 0.97 * h * wave(t, 2.08, -0.29);
    const slide = 1.07 * near + 0.58 * x + 1.68 * h * wave(t, 2.08, -0.13) - 1.35 * hold;
    const shift = 0.91 * near - 0.61 * y + 1.62 * h * wave(t, 2.08, 0.16) - 1.24 * hold;
    const lean = 0.62 * near + 0.62 * h * wave(t, 1.04) - 0.7 * hold - 0.95 * fling;
    set(lines, {
      d: `M${3 + slide} ${12 - down - lean}l18 ${2 * lean}M${3 - slide} ${12 + down - lean}l18 ${2 * lean}
      M${12 - across + lean} ${3 + shift}l${-2 * lean} 18M${12 + across + lean} ${3 - shift}l${-2 * lean} 18`,
    });
    pose(root, { x: 0.43 * x, y: 0.43 * y, turn: 2.7 * h * wave(t, 1.04, -0.19) + 4 * fling });
  };
};

// Each knuckle shares a side with the next. Start at the web and finish
// the arch at the next finger's edge so the deeper curls stay connected.
function arch(shoulder: number, end: number) {
  return `V${shoulder}a2 2 0 0 1 4 0V${end}`;
}

export const HandFist: Drawing = root => {
  const palm = path(root, "");
  const digits = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const beat = t / 1.74;
    const knock = (lag: number) => {
      const u = (beat + 1 - lag) % 1;
      return h * (pulse(u, 0.07, 0.2, 0.36) + 1.17 * pulse(u, 0.39, 0.5, 0.71) - 0.57 * pulse(u, 0.66, 0.85, 1));
    };
    const pop = (1 - hold) * pulse(click, 0, 0.17, 0.41);
    const land = (1 - hold) * pulse(click, 0.31, 0.46, 0.77);
    const rap = knock(0);
    const curl = 0.68 * near + 1.44 * hold + 0.63 * knock(0.04) - 0.89 * pop;
    const hump = (i: number) =>
      0.71 * knock(0.032 * i) +
      0.52 * h * wave(t, 1.74, -0.15 * i) +
      (1 - hold) * 0.81 * pulse(click, 0.18 + 0.066 * i, 0.33 + 0.066 * i, 0.58 + 0.06 * i);
    const index = 5 + 0.36 * curl + 0.65 * hump(0);
    const middle = 4 + 0.55 * curl + 0.83 * hump(1);
    const ring = 5 + 0.55 * curl + hump(2);
    const pinky = 7 + 0.53 * curl + hump(3);
    set(digits, {
      d: `M5 10${arch(index, 7)}M9 7${arch(middle, 7.268)}
      M13 ${middle}${arch(ring, 8)}a2 2 0 0 1-3.112 1.662`,
    });
    const tuck = 0.62 * curl + 0.68 * knock(0.085);
    set(palm, {
      d: `M${12.035 - tuck} ${17.012 - tuck}C${12.035 - tuck} ${15.355 - tuck} 10.692 14.012 9.035 14.012l-.311-.002a.72.72 0 0 1-.505-1.229l1.195-1.195A2 2 0 0 1 10.828 11H12a2 2 0 0 0 0-4H9.243a3 3 0 0 0-2.122.879l-2.707 2.707A4.83 4.83 0 0 0 3 14a8 8 0 0 0 8 8h2a8 8 0 0 0 8-8V${pinky}a2 2 0 0 0-4 0V9a2 2 0 0 0 4 0`,
    });
    pose(root, {
      x: 0.56 * x + 0.52 * h * wave(t, 1.74, -0.1),
      y: 0.51 * y + 0.45 * near + 1.75 * rap - 0.66 * h + 1.35 * hold - 2.65 * pop + 0.92 * land,
      turn: -4.6 * near + 5.5 * x + 5.6 * h * wave(t, 1.74, 0.13) + 9 * pop - 4 * land,
      sy: 1 - 0.067 * rap - 0.13 * hold,
      sx: 1 + 0.036 * hold,
    });
  };
};

export const HandGrab: Drawing = root => {
  const fingers = path(root, "");
  const palm = path(root, "");
  // Lucide inks the thumb twice where the finger and palm meet.
  const thumbTip = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const finger = (i: number) => {
      const drum = wave(t, 1.69, 0.14 - 0.165 * i);
      const open = pulse(click, 0.049 * i, 0.145 + 0.069 * i, 0.46 + 0.092 * i);
      return (
        1.12 * near +
        0.41 * y +
        h * (1.85 * drum + 0.46 * wave(t, 0.845, 0.05 - 0.33 * i)) +
        2.32 * hold -
        (1 - hold) * (4.45 * open - 0.97 * pulse(click, 0.45 + 0.06 * i, 0.58 + 0.06 * i, 0.78 + 0.06 * i))
      );
    };
    const little = 11 + finger(0);
    const ring = 9 + finger(1);
    const middle = 8 + finger(2);
    const index = 9 + finger(3);
    const hook =
      0.86 * near + 1.18 * hold + 0.94 * h * wave(t, 1.69, -0.49) - 1.5 * (1 - hold) * pulse(click, 0.18, 0.4, 0.72);
    const rock = h * wave(t, 1.69, -0.18) + (1 - hold) * pulse(click, 0.36, 0.57, 0.9);
    const thumb = 6 + hook;
    const heel = 22 - 0.86 * near - 1.64 * hold + 1.12 * rock;
    const web = 14 + 0.49 * hook;
    const pad = `a${(thumb - 2) / 2} ${2 - 0.23 * hook} 0 0 1 ${thumb - 2} 0`;
    set(thumbTip, { d: `M2 ${web}${pad}` });
    const first = Math.max(index + 0.9, middle + 2);
    const second = Math.max(middle + 2, ring + 1.4);
    const third = Math.max(ring + 2.5, little + 0.5);
    set(fingers, {
      d: `M${thumb} ${web}L6 ${index}a2 2 0 0 1 4 0V${first}
      M10 ${first}${arch(middle, second)}M14 ${second}${arch(ring, third)}M18 ${third}V${little}`,
    });
    set(palm, {
      d: `M18 ${little}a2 2 0 1 1 4 0V14a8 ${heel - 14} 0 0 1-8 ${heel - 14}h-4a8 ${heel - web} 0 0 1-8 ${web - heel}${pad}`,
    });
    pose(root, {
      x: 0.63 * x,
      y: 0.4 * y,
      turn: 3.3 * near + 3 * x + 5.3 * rock - 6.2 * hold,
      sx: 1 - 0.11 * hold,
      sy: 1,
    });
  };
};

export const HandHelping: Drawing = root => {
  const hand = part(root, "g");
  const upper = path(hand, "");
  const lower = path(hand, "");
  const cuff = path(hand, "m2 13 6 6");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const heave = (1 - hold) * pulse(click, 0, 0.21, 0.56);
    const settle = (1 - hold) * pulse(click, 0.39, 0.59, 0.92);
    const scoop = h * wave(t, 2.14, 0.02);
    const wrist = h * wave(t, 2.14, -0.14);
    const lift = 1.06 * h * wave(t, 2.14, -0.07) + 1.25 * (1 - hold) * pulse(click, 0.07, 0.32, 0.62) - 0.55 * hold;
    const cup = 1.17 * scoop + 1.48 * heave + 1.07 * hold;
    // Pivot both sides of the cuff on their contact points.
    const swing = 5.8 * near + 7 * wrist - 9 * hold - 10 * heave + 6 * settle;
    pose(cuff, { cx: 5, cy: 16, turn: swing });
    const angle = (swing * Math.PI) / 180;
    const dx = 2 * (Math.cos(angle) - 1 - Math.sin(angle));
    const dy = 2 * (Math.sin(angle) + Math.cos(angle) - 1);
    set(upper, { d: `M11 ${12 - lift}H13a2 2 0 0 0 0-4H10q-.9 0-1.4 .6L${3 - dx} ${14 - dy}` });
    set(lower, {
      d: `M${7 + dx} ${18 + dy}L8.6 16.6c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2L21.4 ${10.4 - cup}a2 2 0 0 0-2.75-2.91L14.45 ${11.39 - lift}`,
    });
    pose(hand, {
      x: 0.91 * x + 1.25 * wrist,
      y: 1.03 * near + 0.73 * y - 1.85 * scoop + 2.15 * hold - 3.4 * heave + 0.78 * settle,
      cx: 5,
      cy: 16,
      turn: 3.8 * near + 2.4 * y - 7.7 * scoop - 8.7 * heave + 3.3 * settle,
    });
  };
};

export const HandMetal: Drawing = root => {
  const horns = path(root, "");
  const palm = path(root, "");
  const folded = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const stab = (1 - hold) * pulse(click, 0, 0.18, 0.43);
    const shake = (1 - hold) * pulse(click, 0.13, 0.42, 0.96) * wave(click, 0.32);
    const beat = h * wave(t, 0.89);
    const fist = h * wave(t, 1.78, -0.14);
    const high = 0.97 * near - 0.45 * y + 1.58 * beat - 3.07 * hold + 1.92 * stab;
    const index = 5 - high + 0.71 * fist;
    const pinky = 7 - high - 0.83 * hold - 0.91 * fist + 0.77 * shake;
    const bob = 0.87 * h * wave(t, 0.89, -0.17) + 1.06 * hold - 0.98 * (1 - hold) * pulse(click, 0.14, 0.34, 0.68);
    const thumb = 1.15 * h * wave(t, 0.89, -0.29) + 0.73 * near + 0.51 * hold - 0.82 * shake;
    set(horns, {
      d: `M6 ${14 - Math.min(0, thumb)}V${index}a2 2 0 0 1 4 0V${10.5 + bob}M18 ${12 + bob}V${pinky}a2 2 0 0 1 4 0V14`,
    });
    set(folded, { d: `M10 ${11 + bob}${arch(9 + bob, 11 + bob)}M14 ${11.4 + bob}${arch(10 + bob, 12.5 + bob)}` });
    set(palm, {
      d: `M${7 + thumb} ${15 - thumb}l-1.76-1.76a2 2 0 0 0-2.83 2.82L6.01 19.66C7.5 21.14 9.2 22 12 22h2a8 8 0 0 0 8-8`,
    });
    pose(root, {
      x: 0.6 * x,
      y: 0.51 * y + 0.77 * near + 0.87 * beat + 1.15 * stab,
      turn: 4.5 * near + 4.7 * x + 6 * fist + 9.3 * shake - 7 * hold,
      sy: 1 - 0.071 * near - 0.078 * hold - 0.066 * stab,
      sx: 1,
    });
  };
};

export const HandPlatter: Drawing = root => {
  const dome = path(root, "");
  const knob = path(root, "");
  const tray = path(root, "M4 10h16");
  const hand = part(root, "g");
  const support = path(hand, "");
  path(hand, "M2 14h12a2 2 0 0 1 0 4h-2");
  const cuff = path(hand, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const pop = (1 - hold) * pulse(click, 0, 0.19, 0.51);
    const bounce = (1 - hold) * pulse(click, 0.42, 0.6, 0.85);
    const steam = h * (1 + wave(t, 2.26, -0.05));
    const sway = h * wave(t, 2.26, -0.2);
    const rise = 0.98 * near * (1 - hold) + 1.52 * steam + 3.15 * pop + 1.25 * bounce;
    const base = 0.38 * near + 0.39 * y + 0.54 * hold + 0.58 * h * wave(t, 1.13, 0.05);
    const top = -0.51 * near + 0.24 * y + 0.75 * hold - 0.33 * steam - 0.57 * pop;
    const wobble =
      0.91 * x + 1.12 * h * wave(t, 1.13, -0.21) + 1.41 * (1 - hold) * pulse(click, 0.12, 0.34, 0.67) - 0.82 * bounce;
    const shift = 0.83 * x + 1.26 * h * wave(t, 2.26, -0.36);
    const radius = 7 + 0.53 * hold;
    set(dome, {
      d: `M${12 + shift - radius} ${10 + base - rise}a${radius} ${7 + base - rise - top} 0 0 1 ${2 * radius} 0`,
    });
    set(knob, { d: `M${12 + shift} ${3 + top}l${wobble} ${-1 - 0.39 * near - 0.53 * pop + 0.32 * hold}` });
    pose(tray, { x: 0.42 * x, y: base });
    pose(hand, {
      x: 0.74 * x + 1.87 * sway,
      y: base - 0.14 * near - 0.14 * steam,
      turn: -1.15 * near + 3.6 * sway + 3 * pop,
      cy: 14,
    });
    const tilt = 0.67 * near + 1.18 * h * wave(t, 2.26, -0.39) - 1.43 * hold - 1.4 * bounce;
    set(cuff, { d: `M5 14l${-tilt} 6a1 1 0 0 1-1 1H${2 - tilt}` });
    set(support, {
      d: `m15.4 17.4 3.2-2.8a2 2 0 1 1 2.8 2.9l-3.6 3.3c-.7.8-1.7 1.2-2.8 1.2h-4c-1.1 0-2.1-.4-2.8-1.2l-1.302-1.464A1 1 0 0 0 6.151 19H${5 - (tilt * 5) / 6}`,
    });
  };
};
