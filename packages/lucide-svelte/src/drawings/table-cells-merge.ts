import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, 0.4, 1));
}

export const TableCellsMerge: Drawing = root => {
  const table = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const sigh = (1 - hold) * (pulse(click, 0, 0.19, 0.56) + 0.36 * pulse(click, 0.45, 0.66, 1));
    const reach = near * (1 - hold) * (1 - sigh);
    const call = h * wave(t, 2.1);
    const echo = h * wave(t, 2.1, -0.22);
    const shuffle = h * wave(t, 1.05, -0.1);
    const top = 3 - 0.85 * reach - 0.95 * call + hold - 0.7 * sigh;
    const bottom = 21 + 0.8 * shuffle - hold + 0.7 * sigh;
    const a = 9 + 0.6 * reach + 1.15 * echo + 0.55 * shuffle + .35 * hold - 1.65 * sigh;
    const b = 15 + 0.6 * reach + 1.35 * echo + 0.75 * shuffle - .35 * hold + 1.65 * sigh;
    const u = 9 + 1.25 * reach + 1.5 * call - 2.3 * hold + 2 * sigh;
    const v = 9 + 0.85 * echo - 2.3 * hold + 1.8 * sigh;
    const upper = 12 + 1.7 * x + 2.6 * shuffle;
    const lower = 12 - x - 2.8 * call;
    set(table, {
      d: `M${14 - u} ${top}H${10 + u}a2 2 0 0 1 2 2V${a}L${12 + v} ${b}V${bottom - 2}a2 2 0 0 1-2 2H${14 - v}a2 2 0 0 1-2-2V${b}L${12 - u} ${a}V${top + 2}a2 2 0 0 1 2-2Z
      M${12 - u} ${a}h${2 * u}M${12 - v} ${b}h${2 * v}M${upper} ${top}V${a}M${lower} ${b}V${bottom}`,
    });
    pose(table, { x: 0.55 * x, y: 0.8 * y, turn: 3 * x });
  };
};

export const TableCellsSplit: Drawing = root => {
  const bread = part(root, "rect", { rx: 2 });
  const cut = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const chop = (1 - hold) * (pulse(click, 0, 0.15, 0.47) + 0.3 * pulse(click, 0.4, 0.63, 0.95));
    const lift = (1 - hold) * pulse(click, 0.07, 0.25, 0.75);
    const beat = t % 2.4;
    const check = h * wave(t, 0.8);
    const measure =
      check * (3.7 - 1.2 * ramp(beat, 0.48, 1) - 1.55 * ramp(beat, 1.32, 1.7) + 2.75 * ramp(beat, 2.22, 2.4));
    const bob = h * wave(t, 0.8, -0.21);
    const shift = measure + 1.55 * x * (1 - hold);
    const skew = (1.35 * near + 0.65 * x) * (1 - hold) * (1 - chop) + 1.45 * bob;
    const w = 9 - 1.5 * hold + 2.25 * chop + 0.7 * check;
    // Keep both ends of the blade inside the crust even on the widest swing.
    const limit = w - Math.abs(skew) - 3.4;
    const center = 12 + Math.max(-limit, Math.min(limit, shift));
    const top = 3 - 0.85 * bob - lift + hold;
    const bottom = 21 + 0.7 * check + hold;
    const a = 9 - near + 1.35 * check - 1.8 * lift;
    const b = 15 + near + 1.2 * bob + 1.95 * hold - chop;
    set(bread, { x: 12 - w, y: top, width: 2 * w, height: bottom - top });
    set(cut, { d: `M${12 - w} ${a}h${2 * w}M${12 - w} ${b}h${2 * w}M${center - skew} ${a}L${center + skew} ${b}` });
    pose(root, { x: 0.75 * x, y: 0.7 * y + 0.85 * hold - 0.8 * chop, turn: 3 * x - 3.5 * check });
  };
};

export const TableColumnsSplit: Drawing = root => {
  const teeth = [0, 1, 2, 3].map(() => path(root, ""));
  const left = path(root, "");
  const right = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const parting = (1 - hold) * (pulse(click, 0, 0.16, 0.46) + 0.42 * pulse(click, 0.4, 0.59, 0.94));
    const shiver = near * (1 - hold) * (1 - parting);
    const hop = h * wave(t, 0.825);
    const gap = 0.95 * shiver + 0.85 * hop - 0.7 * hold + 1.95 * parting;
    const zip = h * wave(t, 1.65);
    const l = 10 - gap,
      r = 18 + gap;
    const hem = 2 - 0.62 * gap + 1.25 * hold,
      edge = 22 + 0.72 * gap - 1.35 * hold;
    const bend = 1.6 * zip + 0.85 * y - 1.45 * parting;
    const a = 9 + 1.35 * hop,
      b = 15 + 1.3 * h * wave(t, 0.825, -0.19);
    set(left, {
      d: `M${hem} 3H${l - 2}a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H${hem}M${hem + 3} 3v18M${hem} ${a + bend}L${l} ${a}M${hem} ${b + bend}L${l} ${b}`,
    });
    set(right, {
      d: `M${edge} 3H${r + 2}a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2H${edge}M${edge} ${a - bend}L${r} ${a}M${edge} ${b - bend}L${r} ${b}`,
    });
    pose(left, { y: -1.05 * hop + 0.7 * hold });
    pose(right, { y: 1.55 * hop - 0.7 * hold });
    teeth.forEach((tooth, i) => {
      const run = h * wave(t, 1.65, -0.14 * i);
      const flick = (1 - hold) * pulse(click, 0.07 * i, 0.07 * i + 0.16, 0.07 * i + 0.53);
      const dx = (i % 2 ? 1 : -1) * (0.72 * shiver + 0.65 * run + 0.8 * flick);
      set(tooth, { d: `M${14 + dx} ${2 + i * 6 + 1.18 * run + 0.8 * flick + 0.55 * shiver}v${2 - 0.4 * hold}` });
    });
    pose(root, { x: 0.72 * x, y: 0.65 * y, turn: 3 * x });
  };
};

export const TableRowsSplit: Drawing = root => {
  const rail = [0, 1, 2, 3].map(() => path(root, ""));
  const fence = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const leap = (1 - hold) * (pulse(click, 0, 0.18, 0.5) + 0.4 * pulse(click, 0.44, 0.63, 1));
    const sag = near * (1 - hold) * (1 - leap);
    const step = h * wave(t, 1.95);
    const gap = 0.95 * sag + 0.75 * step + 1.9 * leap - 0.65 * hold;
    const top = 6 - gap,
      bottom = 14 + gap;
    const foot = 22 + 0.55 * gap - 1.3 * hold,
      cap = 2 - 0.65 * gap + 1.25 * hold;
    const brace = 19 + 0.58 * gap - 1.1 * hold + 0.7 * h * wave(t, 0.975);
    let boards = `M3 ${cap}V${top - 2}a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V${cap}M3 ${foot}V${bottom + 2}a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V${foot}M3 ${brace}h18`;
    rail.forEach((dash, i) => {
      const pass = h * wave(t, 1.95, -0.165 * i);
      const kick = (1 - hold) * pulse(click, 0.07 * i, 0.16 + 0.07 * i, 0.58 + 0.07 * i);
      const clack = h * wave(t, 0.975, -0.17 * i);
      const dip = (i === 1 || i === 2 ? 0.76 : -0.5) * sag + 0.72 * pass - 0.8 * kick;
      set(dash, { d: `M${2 + i * 6 + 1.22 * pass + 0.55 * x} ${10 + dip}h2` });
      const board = 9 + 6 * (i % 2);
      const lean = 0.93 * x + 1.7 * clack - 1.5 * kick;
      boards +=
        i < 2
          ? `M${board} ${top}l${lean} ${cap - top + 0.95 * pass - kick}`
          : `M${board} ${bottom}l${lean} ${Math.max(brace + 2.3, foot + 1.15 * pass + kick) - bottom}`;
    });
    set(fence, { d: boards });
    pose(root, { x: 0.55 * x, y: 0.8 * y, turn: 3.4 * x + 3 * step });
  };
};

export const TextCursorInput: Drawing = root => {
  const field = path(root, "");
  const caret = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const beat = t % 2.2;
    const blink = h * (pulse(beat, 1.08, 1.2, 1.34) + pulse(beat, 1.42, 1.54, 1.7));
    const jump = (1 - hold) * (pulse(click, 0, 0.16, 0.42) + 0.4 * pulse(click, 0.4, 0.57, 0.88));
    const stretch = (1 - hold) * (pulse(click, 0.06, 0.24, 0.57) + 0.35 * pulse(click, 0.48, 0.7, 1));
    const slide = h * (0.5 + 0.5 * wave(t, 2.2, -0.21));
    const breath = h * wave(t, 1.1, 0.05);
    const look = near * (1 - hold) * (1 - jump);
    const cx = 9 + 1.6 * look + 1.2 * x + 5.3 * slide + 2 * hold + 1.6 * jump;
    const half = 10 + 0.75 * look + 0.94 * breath - 2.8 * hold + 1.65 * stretch;
    const dy = 0.8 * y - 1.5 * jump;
    const height = 4 + 0.62 * breath - 0.9 * hold - 0.7 * jump;
    const l = Math.min(12 - half + 0.45 * x, cx - 5.5),
      r = Math.max(12 + half + 0.45 * x, cx + 5.5);
    set(field, {
      d: `M${cx - 4} ${12 - height + dy}H${l + 2}a2 2 0 0 0-2 2v${2 * height - 4}a2 2 0 0 0 2 2H${cx - 4}M${cx + 4} ${12 - height + dy}H${r - 2}a2 2 0 0 1 2 2v${2 * height - 4}a2 2 0 0 1-2 2H${cx + 4}`,
    });
    const cy = 12 + dy - 1.65 * jump + 0.75 * h * wave(t, 1.1, -0.2);
    const size = 8 + 0.8 * look - 1.85 * hold + 0.45 * breath;
    const brim = 3 - 1.25 * blink - 0.8 * look - 0.95 * jump;
    const curve = Math.min(2, brim);
    const ends = (v: number, s: number) =>
      `M${cx - brim} ${v}H${cx - curve}a${curve} ${curve} 0 0 ${s > 0 ? 1 : 0} ${curve} ${s * curve}a${curve} ${curve} 0 0 ${s > 0 ? 1 : 0} ${curve} ${-s * curve}H${cx + brim}`;
    set(caret, {
      d: ends(cy - size, 1) + ends(cy + size, -1) + `M${cx} ${cy - size + curve}V${cy + size - curve}`,
      opacity: 1 - 0.6 * blink - 0.25 * look * (1 - over),
    });
    pose(caret, { cx, cy, turn: -5 * x + 5 * breath - 8 * jump });
  };
};

export const TrainFrontTunnel: Drawing = root => {
  const arch = path(root, "");
  const tracks = path(root, "");
  const mole = part(root, "g");
  path(mole, "M10 19a4 4 0 0 1-4-4v-3a6 6 0 1 1 12 0v3a4 4 0 0 1-4 4ZM15 6.8v1.4a3 2.8 0 1 1-6 0V6.8");
  const lamps = [10, 14].map(cx => path(mole, `M${cx} 15h.01`));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const beat = t % 2.35;
    const bound = (1 - hold) * (pulse(click, 0, 0.17, 0.53) + 0.33 * pulse(click, 0.43, 0.63, 1));
    const flare = (1 - hold) * (pulse(click, 0.04, 0.24, 0.62) + 0.27 * pulse(click, 0.55, 0.71, 1));
    const peek = near * (1 - hold) * (1 - bound);
    const sniff = h * (wave(t, 2.35, -0.16) + 0.46 * wave(t, 1.175, -0.08));
    const sway = h * wave(t, 2.35, 0.08);
    const startle = h * pulse(beat, 0.8, 1.14, 1.57);
    const blinkLift = h * pulse(beat, 0.29, 0.56, 0.84);
    const body = 1 + 0.072 * peek + 0.13 * sniff - 0.22 * hold + 0.216 * bound;
    const dx = 0.98 * x + 0.88 * sway - 1.08 * startle;
    const dy = 0.66 * y + 0.45 * peek + 0.56 * sniff - 1.22 * hold + 0.34 * bound - 1.2 * startle;
    const width = 10 + 0.65 * peek + 0.83 * sniff - 0.7 * hold + 1.4 * flare + 0.82 * startle + 0.78 * blinkLift;
    const roof =
      2 - 0.75 * peek - 0.76 * h * wave(t, 1.175, -0.21) - 1.55 * flare + 1.1 * hold - 1.8 * startle - 0.95 * blinkLift;
    set(arch, { d: `M${12 - width} 22V12a${width} ${12 - roof} 0 1 1 ${2 * width} 0V22` });
    pose(arch, { x: 0.51 * x + 0.52 * sway - 0.8 * startle, y: 0.34 * y });
    pose(mole, { cx: 12, cy: 12, x: dx, y: dy, sx: body, sy: body - 0.07 * hold });
    const end = 22 + 0.55 * peek + 0.9 * sniff + 1.54 * bound - 0.45 * hold + 0.44 * y;
    const spread = 5 + 1.67 * bound + 1.06 * sniff - hold - 0.86 * startle;
    set(tracks, {
      d: `M${12 + dx - 3 * body} ${12 + dy + 7 * (body - 0.07 * hold)}L${12 - spread + 0.32 * x} ${end}M${12 + dx + 3 * body} ${12 + dy + 7 * (body - 0.07 * hold)}L${12 + spread + 0.32 * x} ${end}`,
    });
    lamps.forEach((lamp, i) => {
      const wink = h * pulse(beat, 0.25 + i * 1.1, 0.39 + i * 1.1, 0.66 + i * 1.1);
      const blink = (i === 0 ? 0.54 : 0.07) * peek * (1 - over) + 0.61 * wink;
      pose(lamp, { cx: 10 + 4 * i, cy: 15, sx: 1 + 0.19 * peek + 0.15 * bound, sy: 1 + 0.2 * bound - blink });
    });
  };
};

export const TrainHighSpeed: Drawing = root => {
  const rail = path(root, "");
  const hound = path(root, "");
  const streak = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const dart = (1 - hold) * (pulse(click, 0, 0.145, 0.44) + 0.33 * pulse(click, 0.4, 0.57, 0.9));
    const whip = (1 - hold) * (pulse(click, 0.04, 0.22, 0.55) + 0.36 * pulse(click, 0.45, 0.65, 1));
    const reach = near * (1 - hold) * (1 - dart);
    const run = h * wave(t, 0.8);
    const gust = h * wave(t, 0.8, -0.22);
    const wind = h * wave(t, 1.6, 0.1);
    const nose = 20 + 1.45 * reach + 0.8 * x + 1.42 * run - 3 * hold + 2.9 * dart;
    const tail = 2 + 0.75 * x - 0.66 * reach + 0.95 * gust + 1.65 * hold + 2 * dart;
    const roof = 3 + 1.22 * reach + 0.72 * y + 1.45 * gust + 4.15 * hold + 0.45 * dart;
    const floor = 17 + 0.55 * y + 0.72 * wind + 0.72 * hold - 1.1 * dart;
    const tip = 10 + 0.58 * y + 0.68 * reach + 0.78 * run + 2.8 * hold - 0.36 * dart;
    const glass = tail + 7 + 0.6 * reach - 0.65 * gust - 0.85 * hold - 0.3 * dart;
    set(hound, {
      d: `M${tail} ${roof}C${tail + 4} ${roof} ${nose - 7} ${roof} ${nose} ${tip}C${nose + 2} ${tip + 2} ${nose + 4} ${floor} ${nose - 2} ${floor}H${tail}
      M${glass} ${roof + 1}C${glass} ${tip - 2} ${nose - 8} ${tip + 1} ${nose} ${tip + 1}`,
    });
    const back = 2 - 1.22 * reach + 1.24 * wind - 1.55 * whip + 0.45 * hold + 0.48 * x;
    const radius = 2 - 0.58 * hold - 0.28 * reach - 0.33 * gust;
    const mid = Math.min(floor - radius - 3.25, (roof + floor) / 2 + 1 - 0.65 * hold + 0.36 * wind);
    // The window curves away below the roof. Keep the round end behind it.
    const length = Math.min(
      glass - back - radius - 2.75 + 0.75 * (1 - near),
      3 + 1.75 * reach + 1.52 * run + 2.1 * whip - 0.6 * hold,
    );
    set(streak, { d: `M${back} ${mid - radius}h${length}a${radius} ${radius} 0 0 1 0 ${radius * 2}H${back}` });
    const hum = 0.61 * h * wave(t, 0.4) + 1.14 * whip * wave(click, 0.26);
    const track = Math.max(21, floor + 3.1 + Math.abs(hum));
    set(rail, {
      d: `M${2 + x + 1.25 * hold} ${track + hum}Q12 ${track - 2 * hum} ${22 + x - hold} ${track + 0.5 * hum}`,
    });
  };
};

export const TypeOutline: Drawing = root => {
  const uniform = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const pop = (1 - hold) * (pulse(click, 0, 0.17, 0.52) + 0.33 * pulse(click, 0.45, 0.64, 0.94));
    const land = (1 - hold) * (pulse(click, 0.13, 0.33, 0.54) + 0.4 * pulse(click, 0.58, 0.72, 1));
    const puff = near * (1 - hold) * (1 - pop);
    const march = h * wave(t, 1.8);
    const stomp = h * wave(t, 0.9, -0.19);
    const breath = h * wave(t, 0.9, 0.05);
    const w = 10 + 0.97 * puff + 0.95 * breath - 1.9 * hold + 1.5 * pop;
    const cap = 3 - 1.3 * puff - 1.16 * breath + 3.6 * hold - 2 * pop;
    const band = cap + 4 + 1.4 * puff + 0.81 * stomp - 0.58 * hold + 1.25 * pop;
    const left = 12 - w,
      right = 12 + w;
    const center = 12 + 1.15 * x + 2.55 * march;
    const base = 17 + 1.2 * stomp + 0.75 * hold - 0.85 * pop + 1.5 * land;
    const heel = 1.18 * h * wave(t, 1.8, -0.19) + 0.67 * x;
    const radius = 2 + 0.4 * puff + 0.35 * breath - 0.25 * hold + 0.45 * pop;
    const a = center - radius,
      b = center + radius;
    set(uniform, {
      d: `M${b} ${base + heel - 0.5}a.5.5 0 0 0 .5.5h.5a2 2 0 0 1 0 4L${a - 1} ${base + 4 - heel}a2 2 0 0 1 0-4h.5a.5.5 0 0 0 .5-.5
      L10 ${band + 0.5}a.5.5 0 0 0-.5-.5H${left + 4.5}a.5.5 0 0 0-.5.5v.5a2 2 0 0 1-4 0V${cap + 2}a2 2 0 0 1 2-2H${right - 2}a2 2 0 0 1 2 2V${band + 1}a2 2 0 0 1-4 0v-.5a.5.5 0 0 0-.5-.5H14.5a.5.5 0 0 0-.5.5Z`,
    });
    pose(uniform, { x: 0.42 * x, y: 0.62 * y, turn: 4 * x - 5 * march });
  };
};

export const VectorPolygon: Drawing = root => {
  const cords = path(root, "");
  const pegs = [
    [11, 4],
    [20, 8],
    [15, 20],
    [4, 13],
  ].map(([x, y]) => ({
    x,
    y,
    cx: x,
    cy: y,
    pull: 0,
    node: part(root, "circle", { r: 2 }),
  }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const gust = h * wave(t, 2);
    pegs.forEach((p, i) => {
      const phase = (t + 2 - i * 0.5) % 2;
      const tug = h * (pulse(phase, 0, 0.22, 0.78) - 0.36 * pulse(phase, 0.59, 1.22, 1.94));
      const ping =
        (1 - hold) *
        (pulse(click, 0.024 * i, 0.14 + 0.024 * i, 0.43 + 0.024 * i) +
          0.36 * pulse(click, 0.42 + 0.03 * i, 0.58 + 0.03 * i, 0.9 + 0.03 * i));
      const nearPull = near * (1 - hold) * (1 - ping);
      const pull = (i === 0 ? 0.27 : 0.083) * nearPull + 0.275 * tug - 0.29 * hold + 0.34 * ping;
      p.pull = tug + ping;
      p.cx = p.x + (p.x - 12) * pull + x * (0.86 + (i === 0 ? 1.24 * (1 - hold) : 0)) + (1.7 * gust * (p.y - 12)) / 8;
      p.cy =
        p.y + (p.y - 12) * pull + y * (0.7 + (i === 1 ? 1 - hold : 0)) - (1.6 * h * wave(t, 2, 0.19) * (p.x - 12)) / 8;
      set(p.node, { cx: p.cx, cy: p.cy });
    });
    // Aim each end at its control point so the cord stays tied to the rim.
    let d = "";
    pegs.forEach((p, i) => {
      const q = pegs[(i + 1) % 4];
      const sag = 1.9 * hold + (1 - Math.max(p.pull, q.pull)) * (1.65 * h + near * 0.85 * (1 - hold));
      const mx = (p.cx + q.cx) / 2,
        my = (p.cy + q.cy) / 2 + sag;
      const start = Math.atan2(my - p.cy, mx - p.cx),
        end = Math.atan2(my - q.cy, mx - q.cx);
      d += `M${p.cx + 2 * Math.cos(start)} ${p.cy + 2 * Math.sin(start)}Q${mx} ${my} ${q.cx + 2 * Math.cos(end)} ${q.cy + 2 * Math.sin(end)}`;
    });
    set(cords, { d });
  };
};

export const ArrowDown01: Drawing = root => {
  const arrow = path(root, "");
  const zero = part(root, "rect", { width: 4, rx: 2, ry: 2 });
  const one = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const beat = t % 2.1;
    const drop = (1 - hold) * (pulse(click, 0, 0.135, 0.43) + 0.31 * pulse(click, 0.42, 0.57, 0.95));
    const tally = (1 - hold) * (pulse(click, 0.045, 0.21, 0.46) + 0.3 * pulse(click, 0.44, 0.61, 0.86));
    const last = (1 - hold) * (pulse(click, 0.12, 0.29, 0.58) + 0.39 * pulse(click, 0.54, 0.72, 1));
    const tap = near * (1 - hold) * (1 - tally);
    const steps = h * (2.2 * ramp(beat, 0.04, 0.27) + 2.4 * ramp(beat, 0.85, 1.1) - 4.6 * ramp(beat, 1.44, 2.1) - 2.4);
    const dip = h * pulse(beat, 0.16, 0.43, 0.8);
    const nod = h * pulse(beat, 0.93, 1.23, 1.74);
    const sway = h * wave(t, 1.05, -0.08);
    const point = 20 + steps + 0.68 * y - 3.45 * hold + 3.1 * drop;
    const shaft = 7 + 0.66 * x + 0.49 * sway - 0.85 * near - 0.42 * drop;
    const span = 4 - 0.55 * hold + 0.48 * drop;
    set(arrow, {
      d: `M${shaft - span} ${point - 4}l${span} 4 ${span}-4M${shaft} ${point}L${7 + 1.95 * x - 0.8 * sway} ${4 + steps * 0.58 + 0.8 * y + 1.42 * tap + 1.3 * hold + 3.9 * drop}`,
    });
    const cx = 17 + 0.62 * x + 0.65 * h * wave(t, 2.1);
    const cy = 7 + 1.12 * tap + 0.45 * y + 1.12 * dip - 0.8 * nod + hold - 2.65 * tally - 1.45 * last;
    const height = 6 - 0.7 * tap - 1.12 * hold - 0.76 * dip + 0.75 * tally;
    set(zero, { x: cx - 2, y: cy - height / 2, height });
    pose(zero, { cx, cy, turn: 10 * x + 20 * dip - 16 * tally });
    const foot = 20 + 0.58 * y + 1.9 * nod + 1.45 * dip - 1.72 * last;
    // Zero can be on the way down while one is still coming up.
    const leg = Math.min(foot - cy - height / 2 - 3.35, 6 - 1.75 * hold - 1.3 * nod - 0.85 * tap + 0.4 * last);
    const ankle = 17 + 0.68 * x - 0.46 * sway + 0.78 * near;
    set(one, { d: `M${ankle} ${foot}v${-leg}h-2M${ankle - 2} ${foot}h4` });
    pose(one, { cx: ankle, cy: foot, turn: 4 * x - 10 * nod + 9 * last });
  };
};
