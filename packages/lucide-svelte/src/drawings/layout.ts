import { part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Give the first rebound room, then bring the ongoing gesture back underneath it.
function freedom(hold: number, click: number) {
  return (1 - hold) * (1 - ramp(click, 0, .18) + ramp(click, .41, .96));
}

// The square brakes before the tram. Its corners stay square even at full lean.
export const CircleStop: Drawing = root => {
  const rim = part(root, "ellipse");
  const stop = part(root, "rect");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.1;
    const free = freedom(hold, click);
    const roll = free * over;
    const look = free * (1 - .72 * over);
    const coast = roll * (pulse(beat, 0, .49, .94) - .8 * pulse((beat + .54) % 2.1, 0, .43, .94));
    const brake = roll * (pulse(beat, .32, .78, 1.07) + .68 * pulse(beat, 1.27, 1.56, 1.98));
    const rock = roll * (pulse(beat, .21, .71, 1.09) - .89 * pulse(beat, .96, 1.24, 1.61)
      + .53 * pulse(beat, 1.51, 1.78, 2.1) - .52 * pulse((beat + .16) % 2.1, 0, .27, .59));
    const snap = (1 - hold) * pulse(click, 0, .17, .43);
    const wobble = (1 - hold) * (pulse(click, .12, .32, .5) - .72 * pulse(click, .42, .56, .72)
      + .45 * pulse(click, .67, .79, 1));
    const sway = 1.35 * rock + .74 * x * look + wobble;
    const squash = .83 * brake + 1.17 * hold - .75 * snap;
    set(rim, { cx: 12 + sway, cy: 12 + .75 * y * look + .65 * brake + .46 * hold,
      rx: 10 - .92 * hold + 1.47 * snap - .89 * rock + .52 * wobble,
      ry: 10 - .85 * squash + .58 * rock + .74 * snap - .78 * wobble });
    const w = 6 + 1.7 * squash + .56 * near * look;
    const h = 6 - .83 * squash - 1.54 * snap + .42 * near * look;
    set(stop, { x: 12 - w / 2 + 2 * coast - 1.28 * x * look,
      y: 12 - h / 2 + 1.37 * squash - 1.22 * y * look + .9 * roll * wave(t, 1.05, .14),
      width: w, height: h, rx: 1 - .78 * near * free - .54 * hold });
  };
};

// The thought hits one side of the glass, crosses to the other, then shoots up.
export const Lightbulb: Drawing = root => {
  const glass = path(root, "");
  const screw = path(root, "M9 18h6");
  const foot = path(root, "M10 22h4");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.3;
    const free = freedom(hold, click);
    const play = free * over;
    const left = play * (pulse(beat, 0, .34, .82) + .53 * pulse(beat, 1.43, 1.71, 2.06));
    const right = play * (pulse(beat, .45, .83, 1.22) + .65 * pulse(beat, 1.82, 2.08, 2.3));
    const spark = play * (pulse(beat, .87, 1.32, 1.74) - .61 * pulse((beat + .26) % 2.3, 0, .25, .6));
    const rise = (1 - hold) * (pulse(click, 0, .18, .47) - .38 * pulse(click, .38, .54, .75)
      + .2 * pulse(click, .58, .77, 1));
    const look = free * (1 - .76 * over);
    const cx = 12 + 1.72 * x * look + 1.23 * (right - left);
    const shoulder = 8 + .86 * y * look + 2.4 * hold - .8 * rise - .55 * spark;
    const height = Math.min(shoulder - 1, 6 + 1.45 * spark + 1.07 * rise - 1.64 * hold + (.62 * near - .54 * y) * look);
    const radius = 6 + .66 * near * look + 1.23 * hold + 1.08 * rise - .79 * spark;
    // The receding wall must still turn inward as it meets the neck.
    const a = Math.max(cx - 7.1, radius + 2.18 * left - .5 * right);
    const b = Math.max(16.9 - cx, radius + 2.18 * right - .5 * left);
    const neck = 14 + 1.62 * hold - 1.14 * rise + .49 * play * wave(t, 1.15);
    set(glass, { d: `M15 ${neck}c.2-1 .7-1.7 1.5-2.5C${Math.min(17.5, cx + b)} ${neck - 3.4} ${cx + b} ${shoulder + 1.3} ${cx + b} ${shoulder}
      a${b} ${height} 0 0 0 ${-b} ${-height}a${a} ${height} 0 0 0 ${-a} ${height}
      c0 1 .2 2.2 ${7.5 - cx + a} ${neck - 2.5 - shoulder}c.7.7 1.3 1.5 1.5 2.5` });
    const twist = 2.06 * play * wave(t, 2.3 / 3, -.12);
    const hop = (1 - hold) * (pulse(click, .07, .25, .52) - .24 * pulse(click, .47, .64, .84));
    const trail = (1 - hold) * (pulse(click, .22, .42, .69) - .47 * pulse(click, .61, .79, 1));
    pose(screw, { x: twist - x * look, y: .88 * hold - 1.3 * hop + .32 * play * wave(t, 1.15) });
    pose(foot, { x: -.79 * twist - 1.53 * x * look, y: -.2 * hold - 1.21 * trail - .4 * spark });
  };
};

// The page yields at the loaded corner. The two loops feel the tug in succession.
export const CalendarArrowDown: Drawing = root => {
  const page = path(root, "");
  const header = path(root, "");
  const first = path(root, "M16 2v3");
  const second = path(root, "M8 2v3");
  const arrow = path(root, "");
  const wingTip = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.2;
    const free = freedom(hold, click);
    const play = free * over;
    const look = free * (1 - .82 * over);
    const slide = play * (pulse(beat, 0, .47, 1.03) + .7 * pulse(beat, 1.19, 1.58, 2.05)
      - .42 * pulse((beat + .35) % 2.2, 0, .32, .64));
    const sag = play * (pulse(beat, .21, .71, 1.21) + .64 * pulse(beat, 1.42, 1.82, 2.2));
    const drop = (1 - hold) * (pulse(click, 0, .18, .46) - .35 * pulse(click, .37, .54, .73)
      + .19 * pulse(click, .63, .79, 1));
    const tug = (delay: number) => play * (pulse(beat, .33 + delay, .68 + delay, 1.12 + delay)
      + .74 * pulse((beat + .91 - delay) % 2.2, 0, .4, .81))
      - (1 - hold) * (pulse(click, delay * .56, .26 + delay * .56, .55 + delay * .56)
        - .36 * pulse(click, .46 + delay * .56, .62 + delay * .56, .85 + delay * .56));
    pose(first, { y: 1.68 * tug(.04) + .23 * near * free });
    pose(second, { y: 1.08 * tug(.28) });
    const bend = 2.15 * sag + 1.57 * near * look + .88 * drop - .86 * hold;
    set(header, { d: `M3 9Q13 ${9 + .22 * bend} 21 ${9 + bend}` });
    const room = 1.92 * Math.max(0, slide, drop) + 1.39 * near * free;
    set(page, { d: `M21 ${12.343 - .86 * hold}V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h${7.37 - room}` });
    pose(page, { sy: 1 - .11 * hold + .023 * sag, cy: 3 });
    const end = 21 + 2.72 * slide + (2.18 * near + .74 * y) * look + 3.06 * drop - 3.13 * hold;
    const mid = 18 + 1.09 * x * free - .36 * hold;
    const span = 3 + 1.07 * slide + 1.16 * drop - .68 * hold;
    const wing = end - 3 + .4 * slide + .36 * hold;
    set(arrow, { d: `M${mid - span} ${wing}L${mid} ${end}V${15 + .35 * slide - 2.49 * hold}` });
    set(wingTip, { d: `M${mid} ${end}L${mid + span} ${wing}` });
    pose(root, { x: .49 * x * free, y: -.63 * slide + .51 * free * y - .84 * drop,
      turn: 3.2 * sag - 2.7 * play * wave(t, 1.1) + 2.1 * near * look });
  };
};

// The two storytellers close ranks just as the middle dot pipes up.
export const ChevronsLeftRightEllipsis: Drawing = root => {
  const left = path(root, "");
  const right = path(root, "");
  const dots = [-1, 0, 1].map(side => path(root, `M${12 + 4 * side} 12h.01`));
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2;
    const free = freedom(hold, click);
    const play = over * free;
    const look = free * (1 - .68 * over);
    const stretch = play * (pulse(beat, 0, .51, 1.24) - .66 * pulse(beat, 1.02, 1.43, 1.87)
      + .37 * pulse((beat + .34) % 2, 0, .17, .48));
    const fling = (1 - hold) * (pulse(click, 0, .16, .52) - .53 * pulse(click, .43, .61, .84)
      + .24 * pulse(click, .72, .85, 1));
    const reach = stretch + fling;
    for (const side of [-1, 1]) {
      const attention = (.75 * near + .67 * x * side) * look;
      const tip = 12 + side * (10 + 1.75 * reach - 1.99 * hold + .55 * attention);
      const inner = 12 + side * (5 + .78 * reach - 1.16 * hold - .77 * attention);
      const half = 5 + 1.64 * attention + 1.19 * reach - .72 * hold + side * .78 * play * wave(t, 1, .08);
      const axis = 12 + 1.31 * y * look - side * .26 * play * wave(t, 1, -.17);
      set(side < 0 ? left : right, { d: `M${inner} ${axis - half}L${tip} ${axis}L${inner} ${axis + half}` });
    }
    for (let i = 0; i < dots.length; i++) {
      const side = i - 1;
      const ripple = play * pulse(beat, .1 + i * .16, .47 + i * .16, .92 + i * .16);
      const scatter = (1 - hold) * pulse(click, 0, .17, .58 + i * .15);
      const pop = play * pulse(beat, 1.22, 1.58, 1.93) + (1 - hold) * pulse(click, .16, .38, .72);
      const spacing = .79 * ripple + 1.03 * scatter - .85 * hold + 1.17 * Math.min(0, reach);
      pose(dots[i], { x: side * spacing - 1.06 * x * look,
        y: -1.56 * ripple + (side === 0 ? -2.97 : .42) * pop - .39 * y * look
          + .82 * play * wave(t, 1, .19 * i) });
    }
  };
};

// Both shelves and the dividing line meet this frame. A quadratic wall
// reaches half of its control point's displacement at the midpoint.
function frame(box: SVGPathElement, top: number, bottom: number, left: number, right: number) {
  set(box, { d: `M5 ${top}H19a2 2 0 0 1 2 2Q${21 + 2 * right} ${(top + bottom) / 2} 21 ${bottom - 2}
    a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Q${3 - 2 * left} ${(top + bottom) / 2} 3 ${top + 2}a2 2 0 0 1 2-2Z` });
}

// The left clerk shoves, the wall pushes back, the right clerk catches the line.
export const Columns2: Drawing = root => {
  const box = path(root, "");
  const divider = path(root, "");
  return ({ near, x, y, over, t, hold, click, open }) => {
    const beat = t % 2.4;
    const free = freedom(hold, click);
    const play = over * free;
    const look = (1 - open) * free * (1 - .86 * over);
    const lean = play * (pulse(beat, 0, .54, 1.11) - .76 * pulse(beat, .92, 1.36, 1.86)
      + .56 * pulse(beat, 1.74, 2.02, 2.4));
    const elbow = play * (pulse(beat, .23, .77, 1.21) - .63 * pulse(beat, 1.09, 1.39, 1.77)
      + .62 * pulse((beat + .32) % 2.4, 0, .29, .62));
    const catchLine = play * (pulse(beat, 1.18, 1.59, 2.13) - .6 * pulse(beat, .16, .41, .88));
    const stretch = (1 - hold) * (pulse(click, 0, .17, .4) - .59 * pulse(click, .32, .5, .7)
      + .29 * pulse(click, .64, .78, 1));
    const broad = .88 * open * free - 1.74 * hold + .79 * near * look;
    const left = broad - x * look + 2.39 * elbow + (1 - hold) * (2.25 * pulse(click, 0, .18, .48) - pulse(click, .42, .58, .81));
    const right = broad + x * look + 2.29 * catchLine + (1 - hold) * (2.41 * pulse(click, .12, .32, .6) - pulse(click, .51, .72, 1));
    const inset = 2.35 * hold - 1.72 * stretch + .67 * play * wave(t, 1.2, -.18) - .48 * y * look;
    frame(box, 3 + inset, 21 - inset, left, right);
    const head = 12 + (3.27 * x - 1.12 * near) * look - 3.84 * lean;
    const foot = 12 - 1.18 * x * look - 2.73 * play * wave(t, 2.4, .1);
    set(divider, { d: `M${head} ${3 + inset}L${foot} ${21 - inset}` });
  };
};

// Run a scale down the two staggered rows. The space bar is the bass drum.
export const Keyboard: Drawing = root => {
  const body = part(root, "rect", { x: 2, y: 4, width: 20, height: 16, rx: 2 });
  const keys = [6, 8, 10, 12, 14, 16, 18].map((cx, i) => path(root, `M${cx} ${i % 2 ? 12 : 8}h.01`));
  const bar = path(root, "M7 16h10");
  const byRow = [0, 2, 4, 6, 1, 3, 5];
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 1.6;
    const free = freedom(hold, click);
    const play = free * over;
    const look = free * (1 - .84 * over);
    const thump = play * (pulse(beat, .92, 1.13, 1.36) - .75 * pulse(beat, .66, .93, 1.13));
    const bounce = play * (pulse(beat, 1.08, 1.24, 1.4) - 1.07 * pulse((beat + .28) % 1.6, 0, .16, .4));
    const spring = (1 - hold) * (pulse(click, .09, .27, .52) - .65 * pulse(click, .43, .61, .79)
      + .32 * pulse(click, .69, .82, 1));
    const lift = (1 - hold) * pulse(click, 0, .16, .5);
    const roof = 4 + 3.08 * hold - 1.54 * lift;
    let secondRow = 10, lowest = 10;
    // Paint the upper four notes first so the lower three can yield to them.
    for (const i of byRow) {
      const note = (beat + 1.6 - i * .13) % 1.6;
      const distance = Math.abs(i - 3) / 3;
      const delay = .105 * distance;
      const pop = (1 - hold) * (pulse(click, delay, .16 + delay, .41 + delay)
        - .61 * pulse(click, .37 + delay, .54 + delay, .78 + delay));
      const dip = play * (pulse(note, .07, .24, .45) - .67 * pulse(note, 0, .085, .23));
      const approach = look * (near * (.63 + .16 * (i % 2)) + .67 * x * (i - 3) / 3);
      const home = i % 2 ? 12 : 8;
      const depth = 1.32 * dip + approach + (i % 2 ? 1.35 : 2.18) * hold - 1.67 * pop;
      const size = 1 + .21 * dip + .17 * pop;
      const center = Math.max(home + depth, (i % 2 ? secondRow : roof + 2) + size);
      if (i % 2) lowest = Math.max(lowest, center + size);
      else secondRow = Math.max(secondRow, center + size + 1);
      pose(keys[i], { x: .44 * x * free, y: center - home, sx: size, cx: 6 + i * 2, cy: home });
    }
    // The case yields beneath the lowest note, leaving the long bar a distinct stroke.
    const keyway = Math.max(lowest + 2.12, 16 + 1.43 * thump + .51 * hold - 1.92 * spring + .71 * y * look);
    pose(bar, { x: 1.78 * x * look + 1.13 * play * wave(t, .8), y: keyway - 16,
      sx: 1 + .32 * hold + .115 * thump - .21 * spring, sy: 1, cy: 16 });
    const floor = Math.max(keyway + 3.06, 20 - .82 * bounce + 1.05 * near * look - .43 * hold + 1.18 * lift);
    set(body, { y: roof, height: floor - roof });
    pose(root, { y: 1.54 * bounce + .64 * free * y - .18 * hold - .92 * spring + .71 * play * wave(t, 1.6 / 3, .14),
      turn: 2.25 * play * wave(t, .8, -.19) + 3.3 * x * look });
  };
};

// The collar tips after the prongs. Its belly carries the cord's pivot with it.
export const Plug2: Drawing = root => {
  const plug = part(root, "g");
  const pins = [path(plug, ""), path(plug, "")];
  const collar = path(plug, "");
  const belly = path(plug, "");
  const cord = path(plug, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 1.9;
    const free = freedom(hold, click);
    const play = free * over;
    const look = free * (1 - .65 * over);
    const listen = play * (pulse(beat, 0, .37, .79) + .62 * pulse(beat, 1.06, 1.37, 1.73));
    const cock = play * (pulse(beat, .32, .77, 1.18) - .73 * pulse(beat, 1.19, 1.57, 1.9));
    const nod = play * wave(t, .95, .18);
    const jump = (1 - hold) * (pulse(click, 0, .17, .45) - .48 * pulse(click, .36, .52, .75)
      + .22 * pulse(click, .61, .78, 1));
    const swing = (1 - hold) * (pulse(click, .07, .31, .59) - .65 * pulse(click, .51, .71, 1));
    const length = 6 - 3.21 * hold + 2.27 * jump + 1.09 * listen + (.91 * near - .95 * y) * look;
    for (let i = 0; i < pins.length; i++) {
      const base = 9 + i * 6;
      const tip = base + (2 * i - 1) * (2.66 * listen + .97 * near * look)
        + 3.35 * cock + 2.36 * x * look;
      set(pins[i], { d: `M${base} 8L${tip} ${8 - length}` });
    }
    const width = 6 + 1.52 * hold - .98 * jump + .66 * nod;
    const depth = 6 + .96 * hold - 1.38 * jump - 1.43 * nod;
    set(collar, { d: `M${11 - width} 8h${2 * width + 2}` });
    set(belly, { d: `M${12 - width} 11V8h${2 * width}v3a${width} ${depth} 0 1 1 ${-2 * width} 0` });
    const kick = 3.35 * play * wave(t, 1.9, -.4) + 4.45 * swing - 1.16 * x * free;
    set(cord, { d: `M12 ${11 + depth}q0 2.7 ${kick} ${5 - .64 * hold - .38 * kick * kick / 4}` });
    pose(plug, { cy: 8, turn: 6.11 * x * free + 12.43 * play * wave(t, 1.9, -.22) - 5 * swing,
      y: .95 * nod + .57 * free * y + .45 * jump });
  };
};

// A draft scatters the edges. The tail tries to catch the last word.
export const MessageSquareDashed: Drawing = root => {
  const corners = [path(root, ""), path(root, ""), path(root, "")];
  const top = [path(root, ""), path(root, "")];
  const bottom = [path(root, ""), path(root, "")];
  const sides = [path(root, ""), path(root, "")];
  const tail = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.5;
    const free = freedom(hold, click);
    const play = over * free;
    const look = free * (1 - .73 * over);
    const gust = play * (pulse(beat, 0, .61, 1.63) + .53 * pulse(beat, 1.75, 2.06, 2.5));
    const fade = play * (pulse(beat, .27, .92, 1.52) + .65 * pulse((beat + .45) % 2.5, 0, .27, .66));
    const lag = play * (pulse(beat, .81, 1.41, 1.94) + .6 * pulse((beat + .39) % 2.5, 0, .36, .75));
    const flick = play * (pulse(beat, .53, .86, 1.15) - .8 * pulse(beat, 1.09, 1.36, 1.71)
      + .73 * pulse(beat, 1.62, 1.89, 2.31));
    const stretch = (delay: number) => (1 - hold) * (pulse(click, 0, .17, .48 + delay)
      - .52 * pulse(click, .38 + delay, .53 + delay, .72 + delay));
    const flash = stretch(0);
    const middle = stretch(.14);
    const last = stretch(.28);
    for (let i = 0; i < 2; i++) {
      const side = i * 2 - 1;
      const attention = (.33 * near + .28 * side * x) * look;
      const drift = side * play * wave(t, 1.25, -.04);
      const dash = 1 - .43 * hold + attention;
      const up = dash - .21 * y * look + .5 * flash;
      const down = dash + .21 * y * look + .5 * last;
      const tall = Math.max(.56, dash + .6 * middle - .56 * fade);
      const tx = 12 + side * (3 + 1.29 * gust);
      const bx = 12 + side * (3 - .42 * lag);
      set(top[i], { d: `M${tx - up} ${3 - 1.68 * gust + drift + 1.2 * hold}h${2 * up}` });
      set(bottom[i], { d: `M${bx - down} ${19 + 1.87 * lag - .85 * drift - 1.2 * hold}h${2 * down}` });
      set(sides[i], { d: `M${12 + side * (10 + 1.62 * fade - 1.15 * hold)} ${11 - tall + .84 * drift}v${2 * tall}` });
    }
    for (let i = 0; i < corners.length; i++) {
      const side = i === 0 ? -1 : 1;
      const row = i === 2 ? 1 : -1;
      const pull = row < 0 ? flash : last;
      const breeze = row < 0 ? gust : lag;
      const edge = 12 + side * (10 + 1.2 * breeze - .23 * pull - 1.15 * hold);
      const level = 11 + row * (8 + .78 * breeze - .2 * pull - 1.2 * hold);
      const arm = 1 - .55 * hold + .45 * pull + .36 * (near + side * x + row * y) * look;
      set(corners[i], { d: `M${edge - 2 * side} ${level}a2 2 0 0 ${i === 1 ? 1 : 0} ${2 * side} ${-2 * row}v${-row * arm}` });
    }
    const whip = (1 - hold) * (pulse(click, .03, .24, .5) - .58 * pulse(click, .46, .64, .84) + .25 * pulse(click, .74, .87, 1));
    const tx = 2 + Math.min(.8, 1.06 * x * look - 1.67 * flick - 1.09 * whip) + 1.72 * hold;
    const ty = 21.286 + (.94 * near + 1.12 * y) * look + 1.28 * flick - .83 * hold + 1.33 * whip;
    set(tail, { d: `M${2 + 1.15 * hold} ${16 - .67 * hold - .37 * middle}L${tx} ${ty}a.71.71 0 0 0 1.212.502l${1.149 - .23 * hold} ${-1.149 - .25 * hold - .83 * whip}` });
    pose(root, { turn: 3.53 * play * wave(t, 1.25, -.24) + 2.6 * flick, y: .46 * y * free - .56 * lag });
  };
};

// Bow a shelf at its load and keep its ends seated on the flexing walls.
export const Rows3: Drawing = root => {
  const box = path(root, "");
  const shelves = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.3;
    const free = freedom(hold, click);
    const play = over * free;
    const look = free * (1 - .82 * over);
    const sack = play * (pulse(beat, 0, .45, .94) - .54 * pulse(beat, .83, 1.16, 1.54)
      + .64 * pulse(beat, 1.49, 1.83, 2.26));
    const follow = play * (pulse(beat, .29, .86, 1.39) - .51 * pulse(beat, 1.31, 1.59, 1.88)
      + .58 * pulse((beat + .45) % 2.3, 0, .24, .68));
    const brace = play * (pulse(beat, .54, 1.07, 1.55) + .73 * pulse(beat, 1.64, 2.01, 2.3));
    const lift = (1 - hold) * (pulse(click, .05, .25, .49) - .55 * pulse(click, .42, .59, .8)
      + .26 * pulse(click, .68, .83, 1));
    const half = 9 + 1.98 * lift - 2.25 * hold + .8 * follow - .8 * play * wave(t, 1.15, .02);
    const bow = 2.16 * brace + .85 * hold - 1.1 * lift + .86 * near * look;
    frame(box, 12 - half, 12 + half, bow, bow);
    for (let i = 0; i < shelves.length; i++) {
      const side = 2 * i - 1;
      const delay = i === 0 ? .1 : 0;
      const hop = (1 - hold) * (pulse(click, delay, .15 + delay, .42 + delay) - .46 * pulse(click, .34 + delay, .54 + delay, .9 + delay));
      const offset = side * (3 - 1.03 * hold + 1.9 * hop + .31 * brace);
      const depth = (i ? 2.81 * follow : 2.89 * sack) + (1.37 * y + .72 * side * near) * look;
      const wall = bow * (1 - (offset / (half - 2)) ** 2);
      set(shelves[i], { d: `M${21 + wall} ${12 + offset}q${-9 - wall + 4.53 * x * free} ${2 * depth} ${-18 - 2 * wall} 0` });
    }
    pose(root, { y: .75 * sack + .54 * follow - .77 * brace + .55 * y * free, turn: 3.34 * x * free });
  };
};

// The left ends snap to attention first. The free ends carry on past the mark.
export const TextAlignStart: Drawing = root => {
  const lines = [path(root, ""), path(root, ""), path(root, "")];
  return ({ near, x, y, over, t, hold, click, open }) => {
    const beat = t % 1.8;
    const free = freedom(hold, click);
    const play = over * free;
    const look = free * (1 - .66 * over) * (1 - open);
    for (let i = 0; i < lines.length; i++) {
      const delay = .05 * i;
      const step = play * pulse(beat, .23 * i, .51 + .22 * i, .88 + .22 * i);
      const kick = play * (pulse(beat, .63 + .22 * i, .89 + .22 * i, 1.18 + .22 * i)
        - .7 * pulse((beat + .63 - .19 * i) % 1.8, 0, .28, .63));
      const reach = (1 - hold) * (pulse(click, delay, .16 + delay, .43 + delay)
        - .54 * pulse(click, .34 + delay, .51 + delay, .7 + delay) + .24 * pulse(click, .6 + delay, .76 + delay, .9 + delay));
      const march = i === 0 ? .77 : i === 1 ? 4.57 : 3.29;
      const start = 3 - 1.21 * near * look + march * step - 1.32 * hold;
      const end = (i === 0 ? 21 : i === 1 ? 15 : 17) + (i === 0 ? 0 : 1.55 * open * free)
        + (1.74 * x - .48 * near) * look + .84 * march * step - 2.75 * kick
        + (i === 0 ? 2.57 : 4.56) * reach - (4.71 + i * .75) * hold;
      const row = 12 + (i - 1) * (7 - 2.72 * hold + 1.78 * reach + .84 * near * look);
      const tilt = (2.48 * y + .95 * (i - 1) * x) * look + 1.86 * play * wave(t, .9, -.14 * i)
        - 1.38 * kick + .85 * (i - 1) * reach;
      set(lines[i], { d: `M${start} ${row}L${end} ${row + tilt}` });
    }
  };
};
