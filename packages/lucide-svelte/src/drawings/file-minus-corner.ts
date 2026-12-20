import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";
import { weightedLine } from "../runtime/pen.js";

// The folded corner stays pinned to both edges while its loose tip flutters.
const header = "V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8";
const back = "H6a2 2 0 0 1-2-2" + header;

function paper(root: SVGGElement) {
  const sheet = part(root, "g");
  const outline = path(sheet, "");
  const ear = path(sheet, "");
  return (d: string, lean: number, drop: number, tip: number) => {
    set(sheet, { transform: `matrix(1 0 ${-lean / 20} ${1 - drop / 20} ${1.1 * lean} ${1.1 * drop})` });
    set(outline, { d });
    set(ear, { d: `M14 2L${14 - tip} ${7 + tip}a1 1 0 0 0 1 1L20 8` });
  };
}

export const FileMinusCorner: Drawing = root => {
  const page = paper(root);
  const strip = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const blend = carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
    const approach = (1 - over) * blend;
    const loop = over * blend;
    const cut = loop * wave(t, 1.7);
    const chase = loop * wave(t, 1.7, -.16);
    const flick = loop * wave(t, .85, -.15);
    const slip = (1 - hold) * (pulse(click, 0, .17, .49) + .32 * pulse(click, .46, .63, .93));
    const lift = (1 - hold) * pulse(click, .06, .28, .8);
    const pinch = 1.35 * near * (1 - hold) + 2.35 * hold + 1.05 * cut - 3 * slip;
    const left = 14 + .8 * x - .7 * near + 1.35 * chase + .65 * slip;
    const height = 18 + .4 * y + .36 * hold - .68 * flick;
    set(strip, { d: `M${left} ${height}h${6 - pinch}` });
    const reach = .55 * near + .85 * chase + .5 * hold - 1.65 * lift;
    const bottom = Math.min(18.45, left + 4 - pinch - 1.8 * slip);
    page(`M${bottom} 22${back}V${Math.min(14 + reach, height - 3.35)}`,
      (-1.45 * near + .55 * x) * approach + 1.4 * chase + .6 * flick + 2 * lift, .7 * y + .8 * cut + .76 * flick + hold,
      .5 * near + .7 * flick - .6 * lift);
  };
};

export const FilePlusCorner: Drawing = root => {
  const page = paper(root);
  const pen = path(root, "");
  const bar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
    const down = loop * wave(t, 1.55);
    const cross = loop * wave(t, 1.55, -.16);
    const reach = loop * wave(t, 1.55, -.31);
    const nod = loop * wave(t, .775, -.1);
    const stamp = (1 - hold) * pulse(click, 0, .16, .5);
    const bounce = (1 - hold) * (pulse(click, .06, .25, .48) - .6 * pulse(click, .42, .59, .9));
    const cx = 17 + .72 * x + .7 * cross + hold;
    const cy = 19 - .8 * near + .48 * y + .95 * down + 1.15 * hold + .65 * stamp;
    const width = 3 - .65 * hold + .8 * cross + .8 * stamp;
    const height = 3 + .55 * near - 1.2 * hold + .38 * down + .5 * stamp;
    set(pen, { d: `M${cx} ${cy - height}v${2 * height}` });
    set(bar, { d: `M${cx - width + .6 * down} ${cy + .4 * (near - down - hold)}h${2 * width}` });
    page(`M${11.35 + 1.55 * reach - 1.5 * bounce} 22${back}V${13.35 - 1.45 * near + 1.15 * reach + 2 * hold - bounce}`,
      1.4 * near + x - 1.4 * reach, -.65 * near + .7 * y + .9 * nod + 1.8 * hold + 2 * bounce,
      .4 * near + .72 * nod + .55 * bounce);
  };
};

export const FileTextSparkles: Drawing = root => {
  const page = paper(root);
  const lines = [path(root, ""), path(root, ""), path(root, "")];
  const star = path(root, "");
  const spark = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
    const flash = loop * wave(t, 1.95, -.13);
    const echo = loop * wave(t, 1.95, -.36);
    const burst = (1 - hold) * pulse(click, 0, .17, .5);
    const glint = (1 - hold) * pulse(click, .07, .28, .63);
    const lean = -1.3 * near + .6 * x + 1.12 * echo;
    const drop = .55 * y + .76 * flash + 1.25 * hold - glint;
    page(`M${12.536 - 1.25 * near - burst} 22${back}v1.127`, lean, drop,
      .2 * near + .54 * loop * wave(t, .975, .2) + .34 * glint);
    for (let i = 0; i < lines.length; i++) {
      const shine = loop * wave(t, .975, .15 - i * .18)
        + (1 - hold) * pulse(click, .09 + .12 * i, .26 + .12 * i, .64 + .12 * i);
      const start = 8 + lean * (.65 - .2 * i);
      const end = i === 0 ? 10 + .65 * lean - .5 * near : i === 1 ? 16 - near : 13.5 - .95 * near;
      const length = end - start + (i === 0 ? .45 : .9) * shine;
      weightedLine(lines[i], start, 9 + 4 * i + drop * .48 - .4 * shine, length, 0, 1 + .26 * shine);
    }
    // Extend the rays independently of stroke weight so the stars keep a gap.
    const big = 2 + .25 * near * (1 - hold) - .32 * hold + .62 * flash + .65 * burst;
    const small = 1 + .1 * near * (1 - hold) - .04 * hold + .29 * echo + .5 * glint;
    const main = 1 - .115 * hold, satellite = 1 - .22 * hold;
    const a = big / main, b = small / satellite;
    set(star, { d: `M18 ${20 - a}v${2 * a}M${18 - a} 20h${2 * a}` });
    set(spark, { d: `M21 ${14 - b}v${2 * b}M${21 - b} 14h${2 * b}` });
    pose(star, { cx: 18, cy: 20, sx: main, x: .85 * near + .46 * x + .7 * flash, y: .38 * y - .28 * echo + .22 * near,
      turn: 32 * near * (1 - hold) + 54 * flash + (67 - 22 * near) * burst });
    pose(spark, { cx: 21, cy: 14, sx: satellite, x: .36 * x + .36 * near, y: .35 * y - .57 * near - .26 * flash,
      turn: -22 * near * (1 - hold) - 46 * echo - (52 - 12 * near) * glint });
  };
};

export const FileTypeCorner: Drawing = root => {
  const page = paper(root);
  const hat = path(root, "M3 16v-1.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 .5.5V16");
  const stem = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const blend = carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
    const approach = (1 - over) * blend;
    const loop = over * blend;
    const level = loop * wave(t, 1.8, -.06);
    const stretch = loop * wave(t, 1.8, -.26);
    const nudge = loop * wave(t, 1.8, -.4);
    const spring = (1 - hold) * (pulse(click, 0, .16, .44) - .45 * pulse(click, .38, .55, .88));
    const square = (1 - hold) * pulse(click, 0, .29, .97);
    const cx = 7 + .76 * x + .8 * level;
    const top = 14 + .42 * y - 1.36 * stretch + 2.35 * hold - 1.55 * spring;
    const foot = 7 + .5 * x + .64 * nudge;
    const tilt = (-13 * near + 2 * x) * approach + 15 * level + 13 * square;
    pose(hat, { cx: 7, cy: 14, x: cx - 7, y: top - 14, turn: tilt });
    set(stem, { d: `M${cx} ${top}L${foot} 22m${-1 + .3 * stretch} 0h2` });
    page(`M4 ${10 - near - 1.8 * stretch + 1.8 * hold - 1.5 * spring}${header}v12a2 2 0 0 1-2 2H${12 + .35 * near + 1.05 * level + .6 * nudge + .6 * stretch + .5 * x}`,
      1.65 * near * approach + .85 * x + 1.4 * nudge - .52 * loop * wave(t, .9) - 2 * spring, -.55 * near + y + .85 * level + .82 * loop * wave(t, .9, .19) + hold,
      .4 * near - .68 * nudge + .5 * square);
  };
};

export const FileVideoCamera: Drawing = root => {
  const page = paper(root);
  const box = part(root, "g");
  part(box, "rect", { x: 3, y: 16, width: 7, height: 6, rx: 1 });
  const lens = path(box, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const blend = carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
    const approach = (1 - over) * blend;
    const loop = over * blend;
    const crank = loop * wave(t, .8);
    const kick = loop * wave(t, .8, -.13);
    const sweep = loop * wave(t, 1.6, -.25);
    const snap = (1 - hold) * pulse(click, 0, .14, .46);
    const recoil = (1 - hold) * (pulse(click, .04, .22, .47) - .45 * pulse(click, .45, .62, .9));
    // Keep the throat pinned to the box while the far rim swings.
    const flare = .53 * near * blend + .88 * crank - .65 * hold + 1.4 * snap;
    const aim = (-.84 * near + .66 * y) * approach + .62 * sweep + .48 * kick + .1 * y * loop;
    set(lens, { d: `M10 17.843l${3.033 + flare} ${-1.755 + aim}a.64.64 0 0 1 .967.56v4.704a.65.65 0 0 1-.967.56L10 20.157` });
    pose(box, { cx: 6.5, cy: 19, x: .46 * x - .52 * near - .57 * kick - 1.15 * recoil + 1.25 * hold,
      y: -.36 * near + .34 * sweep - .3 * recoil, turn: -4 * near - 8 * kick + 7 * hold - 6 * recoil });
    page(`M4 ${12 - near - kick - recoil}${header}v${12 - .75 * near - .7 * sweep}a2 2 0 0 1-2 2`,
      -1.35 * near + .7 * x + .9 * sweep + 1.5 * recoil, .8 * y + .62 * kick + hold,
      .58 * near + .86 * loop * wave(t, .8, -.27) + .6 * recoil);
  };
};

export const FileXCorner: Drawing = root => {
  const page = paper(root);
  const pencils = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const blend = carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
    const approach = (1 - over) * blend;
    const loop = over * blend;
    const u = (t / 1.65) % 1;
    const rub = loop * (pulse(u, 0, .17, .35) - pulse(u, .3, .42, .56));
    const strike = loop * pulse(u, .58, .68, .96) + (1 - hold) * pulse(click, 0, .15, .5);
    const flinch = loop * pulse(u, .64, .76, 1) + (1 - hold) * pulse(click, .06, .24, .65);
    const shake = loop * wave(t, .55, -.2) + (1 - hold) * wave(click, .38) * pulse(click, .1, .35, .92);
    const cx = 17.5 + .65 * x - .82 * near + .86 * hold + .54 * rub;
    const cy = 19.5 + .55 * y - .8 * near - .6 * rub + .57 * strike + .95 * hold;
    const r = 2.5 - .2 * near * (1 - hold) - .5 * hold + 1.14 * strike;
    const slide = .32 * rub;
    set(pencils, { d: `M${cx - r + slide} ${cy - r + slide}l${2 * r} ${2 * r}M${cx + r + slide} ${cy - r - slide}l${-2 * r} ${2 * r}` });
    page(`M${11 - near - 2 * flinch + hold} 22${back}V${13 - 1.35 * near - 1.8 * flinch + hold}`,
      (-1.45 * near + x) * approach + 1.48 * rub - 1.9 * flinch + .65 * shake, .65 * y + .68 * shake - .85 * flinch + 1.6 * hold,
      .45 * near + .84 * shake + .45 * rub);
  };
};

export const FolderOpenDot: Drawing = root => {
  const folder = path(root, "");
  const pea = part(root, "circle", { r: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
    const flap = loop * wave(t, 1, .1);
    const roll = loop * wave(t, 2, -.12);
    const tab = loop * wave(t, 2, -.29);
    const open = (1 - hold) * (pulse(click, 0, .15, .42) - .42 * pulse(click, .4, .58, .88));
    const hop = (1 - hold) * (pulse(click, .04, .24, .47) + .48 * pulse(click, .45, .61, .88));
    const py = 15 + .32 * y + .54 * flap + .88 * hold - 2.1 * hop;
    const lip = Math.min(py - 4, 10 - 1.12 * near + .48 * y + 1.2 * flap + 2.9 * hold - .85 * open);
    const top = Math.min(6 - .65 * near + .55 * tab - .58 * open, lip - 3.35);
    const left = 6 + x - near + .94 * roll + 1.85 * hold;
    const seam = 9.24 + .6 * x + .85 * roll + 1.25 * hold;
    const end = 7.93 + .82 * near + 1.4 * tab;
    const rise = Math.min(top - 1.85, 3 - .46 * near + .45 * y - .55 * tab + hold);
    set(folder, { d: `M${left} ${lip + 4 + .95 * flap - hold}L${seam - 1.79} ${lip + 1.1}A2 2 0 0 1 ${seam} ${lip}H20a2 2 0 0 1 1.94 2.5L20.39 18.5a2 2 0 0 1-1.94 1.5H4a2 2 0 0 1-2-2V${rise + 2}c0-1.1.9-2 2-2H${end}q1 0 1.66 .9L${end + 2.48} ${top - .9}q.66 .9 1.66 .9H18a2 2 0 0 1 2 2V${lip}` });
    set(pea, { cx: 14 + 1.22 * x - 1.5 * near + 3.02 * roll + 1.5 * hop,
      cy: py });
  };
};

export const GitBranchMinus: Drawing = root => {
  const branch = path(root, "");
  const high = part(root, "circle", { r: 3 });
  const low = part(root, "circle", { cx: 6, cy: 18 });
  const twig = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
    const bend = loop * wave(t, 2.1);
    const prune = loop * wave(t, 2.1, -.14);
    const grow = loop * wave(t, 2.1, -.37);
    const spring = (1 - hold) * (pulse(click, .04, .21, .46) - .48 * pulse(click, .4, .61, .94));
    const slip = (1 - hold) * pulse(click, 0, .14, .47);
    const cx = 18 + 1.3 * x - 1.35 * near - 1.25 * prune - 2.5 * hold + 2.12 * spring;
    const cy = 6 + 1.65 * near + y + 2.33 * bend + 2.2 * hold - 2.7 * spring;
    const r = 3 + .61 * grow - .26 * hold + .35 * spring;
    const lean = 1.45 * near + .8 * x - 1.6 * prune - 1.8 * spring;
    set(high, { cx, cy });
    set(low, { r });
    set(branch, { d: `M${cx - 3} ${cy}a${cx - 9} ${18 - r - cy} 0 0 0 ${9 - cx} ${18 - r - cy}Q6 9 ${6 + lean} ${3 + y + grow}` });
    const width = 6 - 1.27 * near - 1.2 * prune - .8 * hold + 2.3 * slip;
    set(twig, { d: `M${15 - near + x - 1.2 * prune - .7 * slip} ${18 - near + y - 1.75 * prune + 1.12 * slip}h${width}` });
  };
};

function panes(root: SVGGElement) {
  const frame = path(root, "");
  return (column: number, row: number, right: number, bottom: number) => {
    set(frame, { d: `M${column} 3V${bottom - 1}a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2H${right - 2}a2 2 0 0 1 2 2V${row - 1}a1 1 0 0 1-1 1H3` });
  };
}

export const Grid2X2Plus: Drawing = root => {
  const frame = panes(root);
  const tape = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
    const offer = loop * wave(t, 1.75);
    const fit = loop * wave(t, 1.75, -.12);
    const pull = loop * wave(t, 1.75, -.28);
    const pop = (1 - hold) * pulse(click, 0, .15, .48);
    const settle = (1 - hold) * (pulse(click, .05, .24, .51) - .46 * pulse(click, .45, .62, .91));
    const cx = 19 - 1.6 * near + .8 * x - 1.57 * offer + 2.1 * hold + .86 * pop;
    const cy = 19 - 1.3 * near + .8 * y - 1.25 * fit + 1.87 * hold + .64 * pop;
    const r = 3 - .56 * hold + .83 * pop;
    set(tape, { d: `M${cx - r} ${cy}h${2 * r}M${cx} ${cy - r}v${2 * r}` });
    frame(Math.min(cx - r - 3.35, 12 - 1.85 * near + .7 * x - 1.75 * fit + 2.36 * hold - 1.3 * settle),
      Math.min(cy - r - 3.35, 12 - 1.36 * near + .7 * y - 1.43 * pull + 2.6 * hold - pop),
      21 + .85 * x + 1.1 * pull + settle, 21 + .86 * y + 1.22 * offer - settle);
  };
};

export const Grid2X2X: Drawing = root => {
  const frame = panes(root);
  const laths = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const blend = carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
    const approach = (1 - over) * blend;
    const loop = over * blend;
    const knock = loop * wave(t, .75);
    const answer = loop * wave(t, .75, -.24);
    const recoil = loop * wave(t, 1.5, -.18);
    const jolt = (1 - hold) * pulse(click, 0, .14, .43);
    const ring = (1 - hold) * wave(click, .41, -.15) * pulse(click, .04, .22, .92);
    const cx = 19 + .62 * x - .73 * near + .66 * hold;
    const cy = 19 + .62 * y - .46 * near + .76 * hold;
    const a = 2.5 + .66 * knock + .84 * jolt - .45 * hold;
    const b = 2.5 + .63 * answer + .98 * jolt - .45 * hold;
    const slide = .28 * near * approach + .28 * recoil;
    set(laths, { d: `M${cx - a + slide} ${cy - a + slide}l${2 * a} ${2 * a}M${cx - b} ${cy + b}l${2 * b} ${-2 * b}` });
    frame(12 - 1.48 * near + .59 * x - .98 * answer + 2.55 * hold - .8 * jolt + .92 * ring,
      12 - 1.3 * near + .61 * y + .89 * knock + 2.45 * hold - .92 * jolt - 1.16 * ring,
      21 - 1.25 * near + .74 * x + 1.4 * recoil - 1.8 * ring, 21 - .91 * near + y - 1.2 * recoil + 1.5 * ring);
  };
};
