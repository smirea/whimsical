import { part, path, pose, pulse, set, wave, type Drawing } from "../runtime/art.js";

// The arrow gets there before the display. The foot has to catch the overbalance.
export const MonitorUp: Drawing = root => {
  const screen = part(root, "g");
  const frame = part(screen, "rect", { x: 2, width: 20, rx: 2 });
  const arrow = path(screen, "");
  const neck = path(root, "");
  const foot = path(root, "M8 21h8");
  return ({ near, x, y, over, t, hold, click, open }) => {
    const beat = t % 1.9;
    const shoot = (1 - hold) * pulse(click, 0, .2, .65);
    const jump = (1 - hold) * (pulse(click, .06, .32, .66) - .28 * pulse(click, .66, .78, 1));
    const free = 1 - hold - shoot;
    const play = free * over * (1 - .84 * open);
    const lift = play * (pulse(beat, 0, .51, 1.18) + .54 * pulse(beat, 1.18, 1.47, 1.9));
    const dip = play * pulse(beat, .68, 1.06, 1.48);
    const stretch = over * (1 - hold - Math.abs(jump)) * (1 - .64 * open) * wave(t, 1.9, -.15);
    const crane = free * (.88 * x + .82 * over * wave(t, .95, -.06));
    const top = 3 + 3.95 * hold - 1.5 * jump - .78 * stretch - free * (.64 * near - .54 * y + .38 * open);
    const bottom = 17 + 1.03 * hold - .85 * jump - .53 * stretch + .91 * free * y;
    pose(screen, { x: crane, turn: 2.4 * crane });
    set(frame, { y: top, height: bottom - top });
    const tip = top + Math.max(2.96, 4 + 1.62 * dip - 1.46 * lift - 1.12 * shoot - free * (1.18 * open + .32 * near - .83 * y));
    const head = 12 + free * 1.5 * x;
    const span = 3 - .92 * hold + 1.5 * shoot + .7 * lift;
    const depth = 3 - .53 * hold + .65 * lift + .84 * shoot - .46 * dip;
    const tail = Math.min(bottom - 2.75, tip + 6 + 2.7 * lift + 3 * shoot - 2 * hold + 2 * open);
    set(arrow, { d: `M${head - span} ${tip + depth}l${span} ${-depth} ${span} ${depth}M${head} ${tip}L12 ${tail}` });
    const shuffle = play * wave(t, .95, -.18) + (1 - hold) * pulse(click, .18, .5, 1) * wave(click, .54);
    set(neck, { d: `M${12 + .78 * crane} ${bottom}L${12 + shuffle} 21` });
    pose(foot, { cy: 21, x: 1.88 * shuffle, turn: 12 * shuffle });
  };
};

// Both ends of the abacus wire stay threaded while the tab counts the stops.
export const FolderGit: Drawing = root => {
  const folder = path(root, "");
  const wire = path(root, "");
  const bead = part(root, "circle");
  return ({ near, x, y, over, t, hold, click }) => {
    const toss = (1 - hold) * pulse(click, 0, .22, .64);
    const free = 1 - hold - toss;
    const hop = (1 - hold) * (pulse(click, .18, .41, .7) + .36 * pulse(click, .7, .82, 1));
    const slide = -wave(t, 2.2);
    const tap = pulse(t % 1.1, .4, .63, .96);
    const tab = free * (.97 * near + over * (1.74 * tap - .92)) + 1.6 * hop - 1.1 * hold;
    const cy = 13 + free * (1.25 * y + .91 * over * wave(t, 1.1));
    const travel = free * (x * (2.65 - 2.02 * over) + 3.05 * over * slide)
      + (1 - hold) * 2.6 * pulse(click, 0, .26, .92) * wave(click, .56, -.15);
    const r = 2 - .17 * hold + .75 * toss + .28 * free * over * tap;
    const reach = 5 + free * (.85 * near + .98 * over) + 2.1 * toss - 1.02 * hold;
    const room = reach - r - .94;
    const cx = 12 + Math.max(-room, Math.min(room, travel));
    set(folder, { d: `M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 ${3.9 - tab}A2 2 0 0 0 7.93 ${3 - tab}H4a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2Z` });
    set(bead, { cx, cy, r });
    const pluck = 1.27 * hop * wave(click, .52, -.22) + .72 * hold;
    set(wire, { d: `M${12 - reach} ${cy - pluck}L${cx - r} ${cy}M${cx + r} ${cy}L${12 + reach} ${cy - pluck}` });
    const balance = free * over * wave(t, 2.2, -.08);
    pose(root, { turn: free * 2.6 * x - 4.53 * balance, x: -.84 * balance,
      y: free * (.44 * y - .87 * over * wave(t, 1.1, .1)) - .6 * hop });
  };
};

// A fold travels from the top point to the bottom, then out to the paper edges.
export const ChevronsDownUp: Drawing = root => {
  const top = path(root, ""), bottom = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const contact = pulse(t % 1.6, .27, .56, .86);
    function fold(line: SVGPathElement, side: number, lag: number) {
      const beat = (t + 1.6 - lag) % 1.6;
      const spring = (1 - hold) ** 2 * (pulse(click, 0, .19 + lag, .56 + lag)
        - .46 * pulse(click, .56 + lag, .71 + lag, 1));
      const free = 1 - hold - Math.abs(spring);
      const play = free * over;
      const bend = play * (pulse(beat, 0, .43, .82) - 1.22 * pulse(beat, .82, 1.04, 1.6));
      const dip = free * (near + side * y) * (.72 - .55 * over);
      const point = 12 + side * Math.max(1.54, 3 - dip - 1.54 * bend - 1.43 * hold + 2.02 * spring);
      const flutter = play * pulse(beat, .8, 1.17, 1.6) * wave(beat, .31)
        + (1 - hold) * pulse(click, .41, .61, 1) * wave(click, .32);
      const flat = .84 * hold + .69 * play * contact + .21 * dip;
      const width = 5 + 2.65 * flat - .85 * spring + .5 * flutter;
      const tilt = free * x;
      const reach = Math.min(11 - Math.abs(tilt), side * (point - 12) + 5 - 4.56 * flat + .88 * spring + .9 * flutter);
      const edge = 12 + side * reach;
      set(line, { d: `M${12 - width} ${edge - tilt}L${12 + tilt * 1.6} ${point}L${12 + width} ${edge + tilt}` });
    }
    fold(top, -1, 0);
    fold(bottom, 1, .13);
  };
};

// Anchor each end of the wave to its own height on the sloping glass.
export const FlaskConical: Drawing = root => {
  const glass = path(root, "");
  const tea = path(root, "");
  const lid = path(root, "M8.5 2h7");
  return ({ near, x, y, over, t, hold, click }) => {
    const boil = (1 - hold) * pulse(click, 0, .19, .54);
    const pop = (1 - hold) * (pulse(click, .07, .34, .64) + .37 * pulse(click, .64, .76, 1));
    const backwash = (1 - hold) * pulse(click, .41, .62, .98);
    const free = 1 - hold - boil;
    const play = free * over;
    const lean = free * x * (12 - 7 * over) + play * 13 * wave(t, 2.1)
      - 8 * boil + 5 * backwash;
    const slosh = play * wave(t, 2.1, -.14);
    const rattle = play * pulse(t % 1.05, .36, .72, 1.04);
    const wide = 1.95 * hold + 1.15 * boil + .95 * slosh * slosh;
    const bob = -.07 * Math.abs(lean) - .44 * free * near;
    const tilt = 14 * rattle * wave(t, .21) + 19 * pop * wave(click, .48);
    const hop = 3.12 * pop + .87 * rattle;
    // Shorten the neck to make room for the raised end of the tilted lid.
    const room = 1 - bob + 3.5 * Math.abs(Math.sin((lean + tilt) * Math.PI / 180));
    const neck = Math.max(room + hop, 2 + 5.2 * hold + 2.45 * pop + free * (1.18 * near + 1.36 * y + .85 * over * wave(t, 1.05)));
    const shoulder = 8.96 + 3.06 * hold + .7 * pop + .56 * free * y;
    const corner = 7.755 + wide;
    set(glass, { d: `M14 ${neck}V${shoulder - .96}a2 2 0 0 1 .245.96L${12 + corner} 19.04A2 2 0 0 1 ${18 + wide} 22H${6 - wide}a2 2 0 0 1-1.755-2.96L9.755 ${shoulder}a2 2 0 0 0 .245-.96V${neck}` });
    const level = 15 + 3.07 * hold - 1.91 * boil + 1.62 * backwash
      + free * (1.15 * y - .56 * near) + .97 * play * wave(t, 1.05, .13);
    const slope = 3.45 * slosh + free * x * (2.44 - 1.86 * over) + 1.95 * boil - 2.01 * backwash;
    const left = Math.max(shoulder + .16, Math.min(19, level - slope));
    const right = Math.max(shoulder + .16, Math.min(19, level + slope));
    const flare = (corner - 2.245) / (19.04 - shoulder);
    const crest = 2.23 * play * wave(t, 2.1, .08) - 1.38 * boil + 1.23 * backwash;
    const surface = Math.max(shoulder + 2.25, Math.min(18.75, level + crest));
    set(tea, { d: `M${9.755 - (left - shoulder) * flare} ${left}Q${12 + (right - left) * flare / 2} ${surface} ${14.245 + (right - shoulder) * flare} ${right}` });
    pose(lid, { cy: 2, y: neck - 2 - hop, turn: tilt });
    pose(root, { turn: lean, y: bob });
  };
};

// The rim yields on the struck diagonal, then pushes the inspector back.
export const CircleSlash: Drawing = root => {
  const rim = part(root, "ellipse", { cx: 12, cy: 12 });
  const slash = part(root, "line", { y1: 12, y2: 12 });
  return ({ near, x, y, over, t, hold, click }) => {
    const stretch = (1 - hold) * pulse(click, 0, .21, .62);
    const trim = (1 - hold) * pulse(click, .55, .71, 1);
    const free = 1 - hold - stretch;
    const run = wave(t, 2);
    const hit = wave(t, 2, -.055);
    const bump = free * over * hit ** 5;
    const direction = free * (x - y) * (1 - .81 * over);
    const reach = free * over * 4.64 * run + 1.75 * direction + trim;
    const size = 1 - .18 * hold + .053 * stretch - .06 * trim;
    const bulge = .094 * Math.abs(bump) + .048 * free * near + .061 * free * over * wave(t, 1, -.11);
    pose(root, { x: .47 * free * x + .45 * bump, y: .47 * free * y - .45 * bump,
      turn: -45 + 7 * free * (x + y) + 4 * free * over * wave(t, 1, .1) });
    set(rim, { cx: 12 + bump, rx: 10 * (size + bulge), ry: 10 * (size - bulge) });
    const half = 3 * Math.SQRT2 - 2.02 * hold + 6.31 * stretch - 1.53 * trim + .86 * free * near;
    const room = Math.max(0, 10 * (size + bulge) - half);
    const center = 12 + bump + Math.max(-room, Math.min(room, reach * Math.SQRT2 - bump));
    set(slash, { x1: center - half, x2: center + half });
  };
};

// The receiving hand opens first. Both wrists turn in after the pass.
export const LinkHorizontal: Drawing = root => {
  const left = path(root, ""), right = path(root, "");
  const baton = part(root, "line");
  return ({ near, x, y, over, t, hold, click }) => {
    const taut = (1 - hold) * pulse(click, 0, .22, .56);
    const recoil = (1 - hold) * pulse(click, .45, .62, 1);
    const free = 1 - hold - taut;
    const pass = free * (x * (1 - .8 * over) - over * wave(t, 1.7));
    const catchUp = free * (x * (1 - .78 * over) - over * wave(t, 1.7, -.07));
    const shiver = recoil * wave(click, .31);
    const length = 4 + 2.35 * taut - 1.37 * hold - 1.06 * recoil;
    const center = 12 + 2.12 * pass + .7 * shiver;
    set(baton, { x1: center - length, x2: center + length, y1: 12 + .72 * free * y - shiver, y2: 12 + .72 * free * y + shiver });
    function hand(line: SVGPathElement, side: number) {
      const receive = Math.max(0, side * catchUp);
      const gap = 3 - 1.46 * hold + 2.18 * taut - .84 * recoil + .73 * receive;
      const radius = 5 + 1.94 * receive + .62 * free * near - .86 * hold - .75 * taut;
      const wrist = 5 - 1.36 * hold + 1.24 * taut - .48 * receive;
      const sweep = side > 0 ? 1 : 0;
      set(line, { d: `M${12 + side * gap} ${12 - radius}H${12 + side * wrist}a${10 - wrist} ${radius} 0 0 ${sweep} 0 ${2 * radius}H${12 + side * gap}` });
      pose(line, { cx: 12 + side * wrist, turn: side * (7 * free * over * wave(t, .85, -.11) - 6 * shiver), y: -.54 * side * pass });
    }
    hand(left, -1);
    hand(right, 1);
    pose(root, { turn: 5.4 * free * y + 2 * pass, x: .47 * pass });
  };
};

// The leading line shortens into the top roll as the lower curl pays out.
export const ScrollText: Drawing = root => {
  const paper = path(root, "");
  const first = part(root, "line"), second = part(root, "line");
  return ({ near, x, y, over, t, hold, click }) => {
    const kick = (1 - hold) * pulse(click, 0, .19, .57);
    const settle = (1 - hold) * pulse(click, .56, .71, 1);
    const free = 1 - hold - kick;
    const play = free * over;
    const feed = play * wave(t, 2.5, -.11);
    const climb = play * wave(t, 2.5, -.21);
    const tuck = play * wave(t, 2.5, -.33);
    const roll = 21 + 1.31 * feed + .66 * free * y - 3.25 * hold + 1.47 * kick - .8 * settle;
    const rim = roll - 4 + .63 * hold;
    const end = 22 + free * (.95 * x - .62 * near) + .76 * feed - 1.67 * hold + .9 * kick;
    const top = 3 + .84 * tuck + .84 * hold - .91 * (1 - hold) * pulse(click, .24, .45, .84);
    const lip = 2 + .97 * tuck + 1.24 * hold;
    const curl = top + 5 - .81 * tuck - 1.48 * hold;
    const start = 10 + 1.31 * hold - .76 * feed;
    set(paper, { d: `M19 ${rim}V${top + 2}a2 2 0 0 0-2-2H4M${(start + 6) / 2} ${roll}H${end - 2}a2 2 0 0 0 2-2V${rim + 1}a1 1 0 0 0-1-1H${start + 1}a1 1 0 0 0-1 1V${roll - 2}a${(start - 6) / 2} 2 0 1 1 ${6 - start} 0V${top + 2}a${(6 - lip) / 2} 2 0 1 0 ${lip - 6} 0V${curl - 1}a1 1 0 0 0 1 1H6` });
    const tilt = free * (.85 * x + .52 * over * wave(t, 1.25));
    const row = Math.min(rim - 6.78, Math.max(top + 3.15, 8 - 1.82 * climb - .72 * hold + .66 * free * y - .6 * kick));
    function write(line: SVGLineElement, height: number, lag: number, trim: number) {
      const ink = (1 - hold) * pulse(click, lag, .22 + lag, .64 + lag);
      const span = 2.5 - 1.43 * hold - trim + 1.47 * ink - .42 * settle;
      set(line, { x1: 12.5 - span, x2: 12.5 + span, y1: height - .5 * tilt, y2: height + .5 * tilt });
    }
    write(first, row, 0, 1.44 * Math.max(0, climb));
    write(second, Math.min(row + 4, rim - 2.92), .17, .63 * Math.max(0, -climb));
    pose(root, { turn: -4.6 * free * x - 4.42 * feed, x: -.92 * tuck,
      y: -.66 * free * near - .98 * play * wave(t, 1.25, -.17) });
  };
};

// Pivot on the rubbing corner. The baseline left behind stays on the desk.
export const Eraser: Drawing = root => {
  const block = part(root, "g");
  path(block, "M8 21a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21Z");
  const band = path(block, "m5.082 11.09 8.828 8.828");
  const line = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 1.8;
    const rub = (1 - hold) * pulse(click, 0, .26, .73);
    const erase = (1 - hold) * pulse(click, .26, .43, .97);
    const free = 1 - hold - rub;
    const play = free * over;
    const lean = play * (pulse(beat, 0, .27, 1.4) + .56 * pulse(beat, .65, .97, 1.5));
    const scrub = play * (pulse(beat, .13, .39, .67) + pulse(beat, .67, .9, 1.19));
    const lift = (1 - hold) * (pulse(click, 0, .15, .32) + .46 * pulse(click, .45, .6, .96));
    const sit = play * pulse(beat, 1.19, 1.59, 1.8);
    const dx = 3.42 * scrub - .92 * lean + 3.1 * rub - 1.44 * lift + .65 * free * x - 1.28 * sit;
    const turn = free * (6.3 * x - 3.64 * near + 2 * y) - 11 * lean + 6 * scrub - 8.4 * rub + 6.62 * sit;
    const shift = Math.min(1.07, free * (.44 * near - .65 * x + .67 * y) + 1.07 * hold - 1.83 * lift + .72 * erase - .99 * scrub - 1.15 * sit);
    pose(band, { x: -shift, y: shift });
    pose(block, { cx: 12.834, cy: 21, turn, x: dx, y: -2.24 * lift - .1 * Math.max(0, turn),
      sx: 1 + .09 * hold, sy: 1 - .18 * hold - .09 * scrub - .066 * free * y });
    const gone = play * (.43 * pulse(beat, .19, .46, 1.42) + .72 * pulse(beat, .65, .97, 1.8));
    const corner = 12.834 + dx;
    const desk = 21 - 5.56 * gone - 4.65 * erase + 1.1 * hold;
    set(line, { d: `M${corner} 21H${Math.max(corner + 3.16, desk)}` });
  };
};

// A thought climbs one hemisphere at a time. The crease between them carries
// the fork, so its two eyebrows ride the bend even halfway through a squeeze.
export const Brain: Drawing = root => {
  const crease = path(root, "");
  const fork = path(root, "");
  const top = path(root, ""), bottom = path(root, "");
  const leftUpper = path(root, ""), leftLower = path(root, "");
  const rightUpper = path(root, ""), rightLower = path(root, "");
  return ({ near, x, y, over, open, t, hold, click }) => {
    const beat = t % 2.4;
    const recall = (1 - hold) * pulse(click, 0, .19, .61);
    const puff = (1 - hold) * pulse(click, .05, .29, .69);
    const settle = (1 - hold) * pulse(click, .24, .49, 1);
    const free = 1 - hold - recall;
    const play = free * over * (1 - open);
    const leftThought = play * pulse(beat, 0, .51, 1.36);
    const rightThought = play * pulse(beat, .52, 1.07, 1.92);
    const aha = play * (pulse(beat, 1, 1.47, 1.95) + .5 * pulse(beat, 1.95, 2.12, 2.4));
    const bend = (free * x * (1.85 - 1.04 * over) + 1.51 * (leftThought - rightThought) + .47 * play * wave(t, 1.2)) * (1 - .65 * aha);
    const lift = 2.87 * aha + 3.34 * recall + free * (2.51 * open + .71 * near - .75 * y) - 1.1 * hold - .76 * settle;
    const crown = 5 + 1.48 * hold - .88 * puff - .76 * aha - free * (.76 * open + .6 * near - .6 * y)
      + .78 * play * wave(t, 1.2, .06);
    const base = 18 - 1.23 * hold + 1.19 * settle + .73 * free * y + .78 * play * wave(t, 1.2, -.21);
    const brow = Math.max(crown + 2.93, 9 - .68 * lift);
    const width = Math.min(3.67, 3 + .46 * aha + .66 * recall - .24 * hold + .23 * free * near);
    const depth = 4 - .12 * lift - .42 * hold;
    const stem = 12 + bend;
    const tips = brow + depth;
    set(crease, { d: `M12 ${crown}C12 ${crown + 1} ${stem} ${brow - 1} ${stem} ${brow}C${stem} ${tips} ${stem} ${base - 2} 12 ${base}` });
    const arch = `${4.17 * width / 3} ${4.17 * depth / 4}`;
    set(fork, { d: `M${stem + width} ${tips}A${arch} 0 0 1 ${stem} ${brow}A${arch} 0 0 1 ${stem - width} ${tips}` });
    function hemisphere(side: number, thought: number, other: number, delay: number) {
      const glance = free * (near + side * x);
      const follow = play * pulse(beat, .23 + delay, .78 + delay, 1.58 + delay);
      const upper = 1 + .13 * glance + .24 * thought - .06 * other + .1 * aha + .13 * free * open + .25 * puff - .16 * hold;
      const lower = 1 + .072 * glance + .17 * follow - .055 * other + .2 * settle - .11 * hold;
      // Carry both arcs through one waist, scaling their vertical radii with the space on each side.
      const waist = (upper + lower) / 2;
      const seam = crown + (base - crown) * (5.535 / 13) + .49 * (other - thought) + .52 * play * wave(t, 1.2, -.09);
      const rise = (seam - crown) / 5.535;
      const fall = (base - seam) / 7.465;
      const sweep = side > 0 ? 1 : 0;
      set(side > 0 ? rightUpper : leftUpper, { d: `M${12 + side * 5.996 * upper} ${crown + .125 * rise}A${4 * waist} ${4 * rise} 0 0 ${sweep} ${12 + side * 8.522 * waist} ${seam + .36 * rise}` });
      set(side > 0 ? rightLower : leftLower, { d: `M${12 + side * 6 * lower} ${base}A${4 * waist} ${4 * fall} 0 0 ${1 - sweep} ${12 + side * 8 * waist} ${seam}` });
      return { upper, lower };
    }
    const left = hemisphere(-1, leftThought, rightThought, 0);
    const right = hemisphere(1, rightThought, leftThought, .52);
    set(top, { d: `M${12 + 5.707 * right.upper} ${crown + 1.294}A${3 * right.upper} 3 0 1 0 12 ${crown}a${3 * left.upper} 3 0 1 0 ${-5.707 * left.upper} 1.294` });
    set(bottom, { d: `M${12 + 7.967 * right.lower} ${base - .517}a${4 * right.lower} 4 0 1 1 ${-7.967 * right.lower} .517a${4 * left.lower} 4 0 1 1 ${-7.967 * left.lower} -.517` });
    pose(root, { turn: 3.38 * free * x + 4.6 * (leftThought - rightThought), y: .24 * free * y });
  };
};

// The ferrule leads. The long loose hairs drag along the stroke until they flick free.
export const Paintbrush: Drawing = root => {
  const bristles = path(root, "");
  const streak = path(root, "");
  path(root, "M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2;
    const sweep = (1 - hold) * (pulse(click, 0, .21, .56) - .54 * pulse(click, .56, .7, .99));
    const whip = (1 - hold) * (pulse(click, .08, .36, .6) - .57 * pulse(click, .6, .73, .85) + .29 * pulse(click, .85, .92, 1));
    const free = 1 - hold - Math.abs(sweep);
    const play = free * over;
    const pull = play * (pulse(beat, 0, .52, 1.18) - .76 * pulse(beat, 1.18, 1.66, 2));
    const flick = play * (pulse(beat, 0, .38, .61) - .55 * pulse(beat, .61, .74, .89)
      - .8 * pulse(beat, .89, 1.38, 1.82) + .36 * pulse(beat, 1.82, 1.91, 2));
    const aim = free * (x + y);
    const drag = Math.max(-1.72, Math.min(1.87, 1.68 * flick * (1 - Math.abs(whip)) + 1.84 * whip + .62 * aim));
    const squash = 1.07 * hold + .68 * free * near + .43 * play * wave(t, 1, -.19);
    const spread = 1.13 * hold + .48 * Math.abs(flick);
    const trail = .72 * (1 - hold) * pulse(click, .34, .51, .76) + .44 * play * wave(t, 1, -.16);
    const tipX = 2.417 + squash - spread - drag;
    const tipY = 11.948 - squash - spread - .54 * drag;
    const bend = (tipY - 8) / 3.948;
    const heelX = 9.435 + squash + spread - .68 * drag - trail;
    const heelY = 21.65 - squash + spread - .82 * drag - trail;
    set(bristles, { d: `M9 8C${7.196 + .55 * squash} ${8 + 2.71 * bend} ${tipX + 2.613} ${8 + 3.46 * bend} ${tipX} ${tipY}a.507.507 0 0 0-.302.819L${heelX} ${heelY}a1 1 0 0 0 1.185.204C${heelX + 3.3} ${heelY - 1.245} 16 16.792 16 15` });
    // The streak meets the straight fringe a quarter along, and the curved edge at t ≈ .584.
    const dx = heelX - 9.435, dy = heelY - 21.65;
    set(streak, { d: `M${14.622 + .375 * dx} ${17.897 + .375 * dy}L${3.942 + .75 * (tipX - 2.417) + .25 * dx} ${14.984 + .75 * (tipY - 11.948) + .25 * dy}` });
    pose(root, { turn: 10.46 * aim + 16.45 * pull + 19 * sweep - 8 * hold,
      x: .86 * free * x + 1.12 * pull - 1.23 * hold + sweep,
      y: .76 * free * y + 1.46 * hold + .86 * pull + .68 * sweep });
  };
};
