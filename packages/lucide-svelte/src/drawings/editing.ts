import { mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Give the click room at its peak, then pick up the moving hover where it is now.
function attention(hold: number, click: number) {
  return (1 - hold) * (1 - ramp(click, 0, .21) + ramp(click, .46, .98));
}

// The rib stays planted in the blade while the loose stem counters each gust.
export const Leaf: Drawing = root => {
  const blade = path(root, "");
  const stem = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = attention(hold, click);
    const look = free * (1 - .65 * over);
    const play = free * over;
    const beat = t % 2.4;
    const flutter = play * (pulse(beat, 0, .28, .57) + .87 * pulse(beat, .48, .78, 1.13));
    const fold = play * pulse(beat, .91, 1.56, 2.4);
    const spring = (1 - hold) * (pulse(click, 0, .21, .55) - .35 * pulse(click, .39, .62, .98));
    const wag = (1 - hold) * (pulse(click, .08, .33, .63) - .6 * pulse(click, .5, .72, 1));
    const drift = play * (wave(t, 2.4, .07) - 1.04 * pulse(beat, 1.34, 1.78, 2.25));
    const lift = (near - .58 * y) * look + flutter + spring - fold;
    const dx = (2.1 * x - 1.6 * near) * look - 4.4 * flutter - 3.8 * spring - 1.8 * fold + drift + 1.6 * hold;
    const dy = 3.4 * hold - .8 * lift + 2.6 * fold + .55 * drift;
    const edge = 21 + .7 * hold - 1.4 * lift - .8 * fold;
    const belly = 20 + hold - .95 * lift - drift;
    set(blade, { d: `M11 ${belly}A${edge - 11} ${belly - 10} 0 0 0 ${edge} 10`
      + `A25.9 25.9 0 0 0  ${19.96 + dx} ${2.719 + dy}a1 1 0 0 0-1.755-.325`
      + `C${15.833 + .72 * dx} ${5.5 + .14 * dy - .65 * lift} ${13 + .37 * dx} ${5.5 - .96 * lift + .08 * dy} 9.8 6.1`
      + `A${7 + hold} ${7 + (belly - 20) / 2} 0 0 0 11 ${belly}` });
    const counter = play * (pulse(beat, .14, .48, .84) + pulse(beat, .73, 1.04, 1.48) - pulse(beat, 1.48, 1.95, 2.4)) + wag;
    const foot = 2 + (1.2 * near - 1.1 * x) * look + 1.66 * counter - .7 * hold;
    const heel = 21 - 1.6 * y * look + 1.53 * counter + .5 * hold;
    set(stem, { d: `M${foot} ${heel}A${5 + 7 * hold} ${5 + 7 * hold} 0 0 1 4.911 16.456`
      + `C7.613 ${15.212 - counter} 8.351 ${15.24 - hold} ${11 - lift} ${13 - .8 * lift + hold}` });
  };
};

// The binding taps down the spine as the elastic tries to slip off the book.
export const Notebook: Drawing = root => {
  const rings = Array.from({ length: 4 }, () => path(root, ""));
  part(root, "rect", { width: 16, height: 20, x: 4, y: 2, rx: 2 });
  const band = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = attention(hold, click);
    const beat = t % 2.1;
    const play = free * over;
    const look = free * (1 - .8 * over);
    const stretch = play * (ramp(beat, 0, 1.19) - ramp(beat, 1.22, 1.43));
    const tremble = play * pulse(beat, 1.26, 1.48, 2.1) * wave(beat, .33, .34);
    const twang = (1 - hold) * (pulse(click, 0, .19, .44) - .6 * pulse(click, .32, .5, .91));
    const drum = play * pulse(beat, 0, .53, 1.52) * wave(beat, .56, -.14);
    pose(root, { cx: 20, turn: 3.8 * drum + 2.4 * stretch - 2 * twang - 2.2 * tremble });
    const anchor = 16 - 1.65 * near * look - 1.45 * hold - 2.6 * stretch - 2.36 * twang;
    const bend = 2.5 * x * look + 3.45 * stretch + 1.6 * tremble - 2.1 * play * pulse((beat + .38) % 2.1, 0, .34, .61) + 3.16 * twang;
    set(band, { d: `M${anchor} 2Q${anchor + 2 * bend} ${12 + 5 * y * look} ${anchor} 22` });
    rings.forEach((ring, i) => {
      const level = 6 + 4 * i;
      const close = pulse(y * 6, level - 17, level - 12, level - 7);
      const tap = play * pulse(beat, .05 + i * .28, .23 + i * .28, .56 + i * .28);
      const pop = (1 - hold) * pulse(click, .1 * i, .21 + .12 * i, .58 + .14 * i);
      const kick = tap + pop + close * near * look;
      const tip = 2 + 1.1 * hold - 1.15 * kick;
      set(ring, { d: `M${tip} ${level - 1.95 * kick}L${6 - hold + kick} ${level + .5 * kick}` });
    });
  };
};

// A single joint ties the two barbs to the end of the returning curve.
function returnArrow(root: SVGGElement, left: boolean) {
  const head = path(root, "");
  const arc = path(root, "");
  if (left) set(root, { transform: "translate(24 0) scale(-1 1)" });
  return (tip: number, level: number, tail: number, heel: number, crown: number, rise: number, spread: number, length: number) => {
    const shoulder = Math.max(tip - 3, crown + 1);
    const bend = rise + (level - rise) * .46;
    set(arc, { d: `M${tail} ${heel}A${crown - tail} ${heel - rise} 0 0 1 ${crown} ${rise}`
      + `A${1.5 * (shoulder - crown)} ${1.8 * (level - rise)} 0 0 1 ${shoulder} ${bend}L${tip} ${level}` });
    set(head, { d: `M${tip + spread} ${level - length}L${tip} ${level}L${tip - length} ${level + spread}` });
  };
}

// The kettle arm winds in from the heel, then plants its elbow with a snap.
export const Redo: Drawing = root => {
  const draw = returnArrow(root, false);
  return ({ near, x, y, over, hold, t, click }) => {
    const free = attention(hold, click);
    const play = free * over;
    const look = free * (1 - .7 * over);
    const beat = t % 1.6;
    const load = play * pulse(beat, 0, .39, .78);
    const dart = play * (ramp(beat, .36, .6) - ramp(beat, .94, 1.6));
    const fan = play * (pulse(beat, .57, .91, 1.23) - .47 * pulse(beat, 1.09, 1.32, 1.6));
    const swing = play * wave(t, 1.6, -.05);
    const plant = (1 - hold) * pulse(click, 0, .21, .7);
    const roll = (1 - hold) * (pulse(click, .09, .39, .73) - .3 * pulse(click, .58, .76, 1));
    const coil = load + hold;
    const aim = near * look + dart + plant;
    const tip = 21 + (.8 * near + .6 * x) * look - 3 * coil + .75 * dart + 1.5 * plant - .9 * fan;
    const level = 13 + 2.8 * aim + 1.2 * y * look - 1.6 * coil + .8 * swing;
    const tail = 3 + 3.6 * coil + x * look - 1.4 * roll + 1.4 * swing;
    const heel = 17 - 4 * coil - 2.55 * near * look + 2 * dart + 3.7 * roll - 1.7 * swing;
    draw(tip, level, tail, heel, 12 - 1.2 * coil + 1.8 * roll, 8 - 2.45 * coil - 1.6 * swing - 1.7 * roll + 1.2 * fan,
      2.2 * fan - .78 * coil + .7 * roll, 6 - .32 * coil + .85 * aim);
  };
};

// Two small footfalls. The rope pays out well after the second heel lands.
export const Undo: Drawing = root => {
  const draw = returnArrow(root, true);
  return ({ near, x, y, over, hold, t, click }) => {
    const free = attention(hold, click) * (1 - hold);
    const look = free * (1 - .75 * over);
    const play = free * over;
    const beat = t % 2.3;
    const step = play * (ramp(beat, .05, .32) + ramp(beat, .43, .78) - 2 * ramp(beat, 1.54, 2.3));
    const toes = play * (pulse(beat, 0, .17, .36) + pulse(beat, .36, .56, .81));
    const sag = play * pulse(beat, .5, 1.18, 1.89);
    const peek = play * pulse(beat, 1.03, 1.45, 1.85);
    const gather = play * wave(t, 2.3, .25);
    const slip = (1 - hold) ** 2 * pulse(click, 0, .26, .75);
    const tug = (1 - hold) ** 2 * (pulse(click, .08, .38, .64) - .48 * pulse(click, .52, .72, 1));
    const tip = 21 + (.75 * near - .6 * x) * look + 1.35 * step - 1.5 * play - 1.7 * peek + 1.6 * slip - 2.4 * hold;
    const level = 13 + (2.3 * near + 1.2 * y) * look + 1.55 * step - 2.2 * toes + 2.9 * slip + 2 * hold;
    const tail = 3 - 1.25 * x * look + 2 * sag + 3.7 * hold - .9 * tug;
    const heel = 17 + 2.6 * near * look + 3.6 * sag - 2.2 * gather - 2.6 * tug + 1.8 * hold;
    const rise = 8 + 2.35 * sag + 1.15 * near * look - 1.4 * gather - 2.65 * tug + 1.9 * hold;
    draw(tip, level, tail, heel, 12 + 1.9 * gather - 1.5 * sag, rise,
      2.35 * peek - .65 * toes - .54 * hold + .5 * tug, 6 - .6 * hold + .9 * slip + .8 * peek);
  };
};

// The ball gives the square a shove. The triangle feels it on its left foot.
export const Shapes: Drawing = root => {
  const triangle = path(root, "M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z");
  const square = part(root, "rect", { x: 3, y: 14, width: 7, height: 7, rx: 1 });
  const ball = part(root, "circle", { cx: 17.5, cy: 17.5, r: 3.5 });
  return ({ near, x, y, over, hold, t, click }) => {
    const free = attention(hold, click);
    const look = free * (1 - .65 * over);
    const play = free * over;
    const beat = t % 2;
    const roll = play * pulse(beat, 0, .51, 1.28);
    const bump = play * pulse(beat, .28, .54, 1.04);
    const block = play * pulse(beat, .34, .72, 1.55);
    const rock = play * (pulse(beat, .64, 1.04, 1.4) - .7 * pulse(beat, 1.25, 1.58, 1.9)
      + .32 * pulse((beat + .24) % 2, 0, .17, .43));
    const bounce = (1 - hold) * pulse(click, 0, .2, .52);
    const hop = (1 - hold) * pulse(click, .08, .31, .69);
    const leap = (1 - hold) * pulse(click, .045, .39, .78);
    const land = (1 - hold) * pulse(click, .62, .8, 1);
    const left = look * (.96 + .77 * y - .8 * x);
    const right = look * (.96 + .77 * y + .8 * x);
    const top = look * (1.15 - .95 * y);
    const scoot = 6.5 + left * x + .75 * hold - 1.6 * block - 1.28 * hop;
    const radius = 3.5 - .55 * bump + .08 * bounce;
    pose(square, { cx: 6.5, cy: 17.5, x: scoot - 6.5, y: left * y - 1.78 * hop + .55 * block,
      turn: -14 * block + 12 * hop + 9 * x * look - 7 * near * look });
    set(ball, { cx: Math.max(scoot + 6.1 + radius + .35 * roll, 17.5 + right * x - 3.45 * roll - .75 * hold + 1.9 * bounce),
      cy: 17.5 + right * y - 1.72 * bounce - .78 * bump + 1.36 * play * wave(t, 2), r: radius });
    pose(triangle, { cx: 12, cy: 10, x: x * top - 1.7 * rock + 1.4 * leap,
      y: Math.min(.9, top * y) + hold - 2.25 * Math.abs(rock) - 2.05 * leap - .5 * land,
      turn: -26 * rock + 9 * near * look + 9 * x * look + 13 * leap - 9 * land });
  };
};

// Each shelf yields under the parcel before the centre post makes more room.
export const Table: Drawing = root => {
  const post = path(root, "");
  part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const upper = path(root, "");
  const lower = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = attention(hold, click);
    const look = free * (1 - .66 * over);
    const beat = t % 2.2;
    const play = free * over;
    const first = play * (pulse(beat, 0, .37, .92) - .6 * pulse(beat, .75, 1.07, 1.48));
    const next = play * (pulse(beat, .27, .74, 1.26) - .57 * pulse(beat, 1.12, 1.4, 1.73));
    const step = play * (pulse(beat, .86, 1.32, 1.74) - .59 * pulse(beat, 1.51, 1.89, 2.2));
    const snap = (1 - hold) * pulse(click, 0, .18, .55);
    const answer = (1 - hold) * pulse(click, .08, .31, .71);
    const rebound = (1 - hold) * (pulse(click, .19, .42, .77) - .29 * pulse(click, .63, .8, 1));
    const lean = 3.85 * step - 1.8 * rebound + (1.8 * x + .44 * near) * look;
    const brace = play * wave(t, 1.1, .24);
    const settle = play * pulse((beat + .39) % 2.2, 0, .23, .6);
    const postX = 12 - lean + 1.5 * hold;
    set(post, { d: `M${postX} 3q${.63 * lean - 3 * hold + 4.4 * brace} 9 0 18` });
    const pivot = 12 + 7 * x * look;
    const high = 9 + 1.2 * hold - .95 * snap + 1.63 * first - 1.38 * settle;
    const low = 15 - 1.2 * hold + .95 * answer + 1.63 * next - 1.1 * settle;
    const bow = (near - y) * look * 2.3;
    const give = (near + y) * look * 2.3;
    set(upper, { d: `M3 ${high}Q${pivot} ${high + bow + 1.65 * first - 1.5 * snap} 21 ${high}` });
    set(lower, { d: `M3 ${low}Q${pivot} ${low - give + 1.65 * next + 1.5 * answer} 21 ${low}` });
  };
};

// Leave the eighth ray out for the baton. Each neighbour catches the spark in turn.
export const Wand: Drawing = root => {
  const baton = path(root, "");
  const star = part(root, "g");
  const dot = path(star, "M15 9h.01");
  const rays = [[-5, 0], [-2.8, -2.8], [0, -5], [2.8, -2.8], [5, 0], [2.8, 2.8], [0, 5]].map(([dx, dy]) => {
    const size = Math.hypot(dx, dy);
    return { line: path(star, ""), size, ux: dx / size, uy: dy / size, length: dx && dy ? Math.SQRT2 * 1.2 : 2 };
  });
  return ({ near, x, y, over, hold, t, click }) => {
    const free = attention(hold, click);
    const play = free * over;
    const look = free * (1 - .58 * over);
    const beat = t % 1.8;
    const back = play * pulse(beat, 0, .32, .57) + hold;
    const flick = play * pulse(beat, .32, .58, .98) + (1 - hold) * pulse(click, 0, .21, .54);
    const recoil = play * wave(t, 1.8, .4) + (1 - hold) * pulse(click, .35, .58, .96);
    const glow = play * pulse(beat, .76, 1.26, 1.8) + (1 - hold) * pulse(click, .06, .35, .74);
    const dx = Math.min(.8, 1.24 * x * look - 1.85 * back + .74 * flick - .9 * recoil - .72 * glow);
    const dy = Math.max(-.8, (1.16 * y - .73 * near) * look + 2 * back - .91 * flick + .75 * recoil + .72 * glow);
    const turn = -10 * back + 8 * flick + 10 * glow - 7 * recoil;
    // A small turn shifts both coordinates of the diagonal tip by three times the angle in radians.
    const tip = 3 * turn * Math.PI / 180;
    pose(star, { cx: 15, cy: 9, x: dx, y: dy, turn });
    pose(dot, { cx: 15, cy: 9, sx: 1 + .68 * glow + .18 * hold });
    set(baton, { d: `M${3 + .75 * x * look - 1.35 * back + 2.45 * flick + .77 * recoil} ${21 + back - 1.85 * glow + y * look}`
      + `L${12 + dx - back + .44 * flick - tip} ${12 + dy + .8 * back - .44 * flick - tip}` });
    rays.forEach(({ line, size, ux, uy, length }, i) => {
      const reach = (ux * x + uy * y) * look;
      const delay = i * .115;
      const spark = play * pulse(beat, .45 + delay, .68 + delay, 1.09 + delay)
        + (1 - hold) * pulse(click, .05 + delay * .47, .24 + delay * .51, .64 + delay * .51);
      const start = size + .42 * spark - .5 * back + .32 * glow;
      // Leave a full cap at the top and right, even when the baton flicks toward a spark.
      const room = ux === 1 ? 8 - dx : uy === -1 ? 8 + dy : ux && uy ? 7.2 : 10;
      const span = Math.max(1.25, length + 1.18 * spark - .42 * back + .96 * reach + .38 * near * look);
      const end = Math.min(room, start + span);
      set(line, { d: `M${15 + ux * start} ${9 + uy * start}L${15 + ux * end} ${9 + uy * end}` });
    });
  };
};

// The crossed slats slide past one another but always keep their intersection.
export const ArchiveX: Drawing = root => {
  const lid = part(root, "rect", { x: 2, y: 3, width: 20, height: 5, rx: 1 });
  const box = path(root, "");
  const mark = part(root, "g");
  const slash = path(mark, "");
  const backslash = path(mark, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = attention(hold, click);
    const play = free * over;
    const look = free * (1 - .75 * over);
    const beat = t % 2.2;
    const pry = play * (ramp(beat, 0, .54) - ramp(beat, 1.24, 1.57));
    const pat = play * (pulse(beat, 1.43, 1.61, 1.82) - .74 * pulse(beat, 1.65, 1.87, 2.2));
    const shiver = play * pulse(beat, .24, .82, 1.49) * wave(beat, .46);
    const jump = (1 - hold) * (pulse(click, 0, .23, .6) - .32 * pulse(click, .49, .69, .96));
    const strike = (1 - hold) * (pulse(click, .06, .32, .72) - .19 * pulse(click, .58, .77, 1));
    const tilt = 8 * x * look + 11 * pry - 4 * pat + 3 * shiver;
    const lift = (1.25 * near - .52 * y) * look + 1.82 * pry + .51 * shiver + 2.42 * jump - 1.5 * hold - pat;
    pose(lid, { cy: 5.5, y: -lift, turn: -tilt });
    const lip = 8 + 1.45 * hold + .95 * pat;
    set(box, { d: `M4 ${lip}V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V${lip}` });
    pose(mark, { cy: 14.5, x: 1.48 * x * look + .98 * pry - .83 * pat,
      y: .7 * hold + .78 * y * look + .83 * pat - .65 * strike, turn: 17 * x * look + 11 * pry - 9 * pat,
      sx: 1 + .12 * hold + .16 * strike + .05 * pry });
    const arm = 2.5 - .86 * hold + .55 * strike;
    const offset = 1.02 * shiver;
    set(slash, { d: `M${12 - arm + offset} ${14.5 + arm}l${arm * 2} ${-arm * 2}` });
    set(backslash, { d: `M${12 - arm - offset} ${14.5 - arm}l${arm * 2} ${arm * 2}` });
  };
};

// The two banks breathe in antiphony. The long third pipe takes a late solo.
export const AudioLines: Drawing = root => {
  const pipes = [3, 11, 18, 7, 13, 3].map((height, i) => ({
    height, centre: i === 2 ? 12 : 11.5, line: path(root, ""),
  }));
  return ({ near, x, y, over, hold, t, click }) => {
    const free = attention(hold, click);
    const play = free * over;
    const look = free * (1 - .68 * over);
    const beat = t % 1.6;
    pipes.forEach(({ height, centre, line }, i) => {
      const side = (i - 2.5) / 2.5;
      const bass = i === 2;
      const lead = i < 3 ? i * .07 : .33 + (i - 3) * .095;
      const note = pulse(beat, lead, lead + .28, lead + .71);
      const hum = wave(t, 1.6, -.06 * i);
      const echo = pulse((beat + .65) % 1.6, .075 * i, .28 + .075 * i, .61 + .075 * i);
      const solo = pulse(beat, .75, 1.17, 1.6);
      const wait = bass ? .31 : Math.abs(side) * .2;
      const leap = (1 - hold) * pulse(click, wait, .2 + wait, .66 + wait);
      const catchBreath = (1 - hold) * pulse(click, .51 + wait * .6, .68 + wait * .6, 1);
      const stretch = look * ((bass ? .7 : 2.4) * near + 5.5 * x * side);
      const voice = bass ? 2.85 * note + 9 * solo - 5.8 : 7 * note + 2 * hum - 2 * solo + 6.4 * echo;
      const span = Math.max(2, height + stretch + play * voice + (bass ? 4 : 7.5) * leap - 2.3 * catchBreath);
      const middle = mix(centre, 12, hold) + look * (1.38 * y - .66 * near) + play * (1.12 * hum - 1.35 * note + 1.52 * echo);
      const length = mix(Math.min(22, span), 4.2, hold);
      set(line, { d: `M${2 + 4 * i} ${middle - length / 2}v${length}` });
    });
  };
};

// The tube fires first. Its passenger dents the cloud from below a beat later.
export const CloudUpload: Drawing = root => {
  const shaft = path(root, "");
  const cloud = path(root, "M5 16.75A7 7 0 1 1 15.71 9h1.79a4.5 4.5 0 0 1 1.5 8.742");
  const arrow = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = attention(hold, click);
    const play = free * over;
    const look = free * (1 - .7 * over);
    const beat = t % 1.7;
    const squat = play * pulse(beat, 0, .31, .56) + hold;
    const shoot = play * pulse(beat, .31, .62, 1.19) + (1 - hold) * pulse(click, 0, .23, .63);
    const puff = play * pulse(beat, .39, .8, 1.37) + (1 - hold) * pulse(click, .12, .37, .8);
    const land = play * pulse(beat, .96, 1.23, 1.55) + (1 - hold) * pulse(click, .51, .68, 1);
    const drift = play * wave(t, 1.7, .38);
    pose(cloud, { cy: 17, sx: 1 + .11 * puff - .053 * drift,
      sy: 1 - .24 * squat + .14 * puff - .06 * land, y: -.87 * drift - .74 * near * look - 1.02 * shoot });
    const rise = (2.4 * near - .98 * y) * look + 4.35 * shoot - 2.1 * squat - 1.3 * land;
    const point = 13 - rise;
    const lean = 1.38 * x * look + .48 * drift - .64 * shoot;
    const span = 3 + .86 * squat + .47 * puff;
    const wing = point + 3 - .56 * squat + 1.38 * shoot;
    const foot = 21 - 3.45 * puff + squat + 1.22 * land - .65 * near * look;
    set(shaft, { d: `M12 ${foot}L${12 + lean} ${point}` });
    set(arrow, { d: `M${12 + lean - span} ${wing - .48 * lean}`
      + `L${12 + lean} ${point}L${12 + lean + span} ${wing + .48 * lean}` });
  };
};
