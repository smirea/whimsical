import { part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Keep the three edges joined at the moving front corner of each carton.
function carton(root: SVGGElement) {
  const hull = path(root, "");
  const seams = path(root, "");
  return (left: number, right: number, peak: number, joint: number, depth: number, foot: number, bow: number) => {
    set(hull, { d: `M21 ${right + 1}a2 2 0 0 0-1-1.73L13 ${peak + .27}a2 2 0 0 0-2 0L4 ${left - .73}
      a2 2 0 0 0-1 1.73Q${3 - bow} 12 3 16a2 2 0 0 0 1 1.73L${foot - 1} 21.73a2 2 0 0 0 2 0L20 17.73
      A2 2 0 0 0 21 16Q${21 + bow} 12 21 ${right + 1}Z` });
    set(seams, { d: `M3.29 ${left}L${joint} ${depth} 20.71 ${right}M${joint} ${depth}L${foot} 22` });
  };
}

// The free end lifts clear of the back edge. Patting the lid pulls it taut again.
export const Package: Drawing = root => {
  const box = carton(root);
  const tape = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.1;
    const pop = (1 - hold) * pulse(click, 0, .2, .52);
    const flick = (1 - hold) * pulse(click, .12, .36, .64);
    const tuck = (1 - hold) * pulse(click, .41, .61, .96);
    const free = (1 - hold) * (1 - pulse(click, 0, .23, .91));
    const play = over * free, watch = free * (1 - .68 * over);
    const peel = play * (ramp(beat, 0, .56) - ramp(beat, .86, 1.12) + .48 * pulse(beat, 1.26, 1.53, 1.99));
    const bulge = play * (pulse(beat, .24, .8, 1.08) + .37 * pulse(beat, 1.15, 1.43, 1.71));
    const pat = play * (pulse(beat, .89, 1.14, 1.46) + .52 * pulse(beat, 1.56, 1.77, 2.1));
    const roll = play * wave(t, 2.1, -.04);
    const tug = play * (pulse(beat, 0, .24, .53) - pulse(beat, .42, .72, 1.03));
    const lean = 1.6 * x * watch + 1.25 * roll - 1.1 * tug - .65 * flick;
    const lift = 1.64 * bulge - 1.13 * tug + 1.55 * pop - 1.5 * pat - 2.1 * hold - .62 * tuck;
    const apex = 2 - lift - .45 * near * watch;
    const side = 7 - .53 * lift;
    const depth = 12 - lift + .86 * y * watch;
    box(side - .32 * lean, side + .32 * lean, apex, 12 + lean, depth, 12 + .52 * lean, .85 * pat);
    const curl = (near - .36 * y) * watch + .81 * peel + 1.18 * flick;
    const endX = 16.5 + .48 * lean, endY = (depth + side + .32 * lean) / 2 - .08;
    const startY = (apex + side - .32 * lean) / 2 - .23;
    set(tape, { d: `M${7.5 - 2.53 * curl + 1.23 * x * watch} ${startY - 2.67 * curl}
      C${10.5 - .41 * curl} ${(2 * startY + endY) / 3 - 4.12 * curl}
      ${13.5 - 1.73 * curl} ${(startY + 2 * endY) / 3 + .68 * curl} ${endX} ${endY}` });
    pose(root, { turn: 2.6 * lean - 2.7 * tug - 3 * pat + 2 * tuck, y: .58 * y * watch, sx: 1 + .07 * pat + .05 * hold, sy: 1 });
  };
};

// Each ear dips separately. The front post catches up before the walls give way.
export const Box: Drawing = root => {
  const box = carton(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.3;
    const rise = (1 - hold) * pulse(click, 0, .18, .51);
    const stretch = (1 - hold) * pulse(click, .08, .33, .61);
    const land = (1 - hold) * pulse(click, .39, .57, .82);
    const echo = (1 - hold) * pulse(click, .61, .76, 1);
    const free = (1 - hold) * (1 - pulse(click, 0, .24, .94));
    const play = free * over, watch = free * (1 - .62 * over);
    const dip = play * (pulse(beat, 0, .34, .84) - pulse(beat, .59, .98, 1.54));
    const follow = play * (pulse(beat, .12, .5, .94) - pulse(beat, .73, 1.15, 1.7));
    const squat = play * (pulse(beat, 1.22, 1.63, 2.03) - .42 * pulse(beat, 1.87, 2.07, 2.3));
    const spread = play * pulse(beat, 1.43, 1.82, 2.27);
    const tilt = 1.52 * x * watch - 2.05 * dip;
    const sink = 2.55 * hold + 1.91 * squat - 1.6 * rise + .92 * land - .43 * echo;
    const side = 7 + .79 * sink + .88 * near * watch + .48 * Math.abs(dip);
    const joint = 12 + 1.85 * x * watch - 2.13 * follow;
    box(side - tilt, side + tilt, 2 + 1.35 * sink + .8 * y * watch,
      joint, 12 + sink - 1.15 * stretch + 1.62 * y * watch + .66 * Math.abs(follow),
      12 + .79 * x * watch - 1.4 * play * wave(t, 2.3, -.11), 2.9 * hold + 2.25 * spread + land - .82 * stretch);
    pose(root, { turn: 2.2 * tilt - 3.6 * follow, y: .48 * y * watch, sx: 1 + .06 * spread - .05 * rise, sy: 1 });
  };
};

// The lid pivots about the far lip while the handle counts two stops.
export const Archive: Drawing = root => {
  const body = path(root, "");
  const handle = path(root, "");
  const lid = part(root, "rect", { x: 2, y: 3, width: 20, height: 5, rx: 1 });
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2.5;
    const jump = (1 - hold) * pulse(click, 0, .21, .47);
    const snap = (1 - hold) * pulse(click, .09, .3, .61);
    const draw = (1 - hold) * pulse(click, .26, .5, .77);
    const bounce = (1 - hold) * pulse(click, .46, .67, .99);
    const free = (1 - hold) * (1 - pulse(click, 0, .23, .89));
    const play = free * over, watch = free * (1 - .7 * over);
    const open = play * (ramp(beat, 0, .49) - ramp(beat, 1.36, 1.81));
    const count = play * (-pulse(beat, .1, .49, .95) + 1.12 * (ramp(beat, .89, 1.24) - ramp(beat, 1.41, 1.94)));
    const sag = play * (pulse(beat, 1.59, 1.92, 2.27) - .48 * pulse(beat, 2.08, 2.28, 2.5));
    const check = play * pulse(beat, 1.1, 1.34, 1.56);
    const tip = 14.4 * open - 8.4 * x * watch + 2.4 * count - 4 * check;
    const drop = 2.95 * hold + 1.83 * sag - 2.42 * jump - .91 * bounce;
    const flare = 1.74 * hold + 1.08 * sag + .88 * jump - 1.1 * draw;
    pose(lid, { turn: tip, y: drop - 2.26 * open - 1.44 * near * watch + .56 * y * watch, cy: 8 });
    const rim = 8 + drop + 2.61 * jump;
    set(body, { d: `M4 ${rim}L${4 - flare} 19a2 2 0 0 0 2 2h${12 + 2 * flare}a2 2 0 0 0 2-2L20 ${rim}` });
    const span = 2 - 1.55 * hold + 1.17 * snap;
    set(handle, { d: `M${12 - span} 12h${2 * span}` });
    pose(handle, { x: 2.77 * count + 2.36 * x * watch * (1 - .54 * open), y: drop + (1.24 * y + .58 * near) * watch + 1.67 * open + .64 * draw,
      turn: 6 * count });
    pose(root, { turn: 4.5 * count - 3.6 * check + 2.4 * x * watch - 2 * bounce, y: .45 * y * watch + .76 * sag });
  };
};

function clipboard(root: SVGGElement, split = false) {
  if (!split) path(root, "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2");
  return part(root, "rect", { x: 8, y: 2, width: 8, height: 4, rx: 1 });
}

// The dot stamps the board first. Its line nods from the end nearest the stamp.
export const ClipboardList: Drawing = root => {
  const clip = clipboard(root);
  const rows = [11, 16].map(height => ({ height, dot: path(root, `M8 ${height}h.01`), line: path(root, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.9;
    const spring = (1 - hold) * pulse(click, 0, .24, .56);
    const pinch = (1 - hold) * pulse(click, .35, .55, .8);
    const settle = (1 - hold) * pulse(click, .58, .76, 1);
    const free = (1 - hold) * (1 - pulse(click, 0, .25, .94));
    const play = over * free, watch = free * (1 - .5 * over);
    const clamp = play * (pulse(beat, 1.13, 1.39, 1.62) - .64 * pulse(beat, 1.49, 1.68, 1.9));
    let rock = 0;
    for (const { height, dot, line } of rows) {
      const top = height === 11, local = beat - (top ? 0 : .56);
      const hop = play * (pulse(local, 0, .18, .35) - .72 * pulse(local, .22, .38, .61));
      const nod = play * (pulse(local, .14, .37, .61) - .59 * pulse(local, .47, .63, .84));
      const reach = (near + (top ? -y : y)) * .5 * watch;
      const delay = click - (top ? 0 : .13);
      const shoot = (1 - hold) * pulse(delay, 0, .16, .46);
      const jump = (1 - hold) * (pulse(delay, .06, .28, .5) - .5 * pulse(delay, .37, .56, .85));
      const dx = 1.32 * x * watch, dy = .98 * y * watch - 1.06 * reach;
      rock += (top ? 1 : -1) * (hop - .65 * nod);
      pose(dot, { x: dx + .55 * hop, y: dy - 1.33 * hop - 1.34 * jump, cx: 8, cy: height, sx: 1 + .43 * hop + .31 * jump });
      set(line, { d: `M${12 + .8 * dx - .65 * hold} ${height + .65 * dy + .53 * nod}
        L${16 + .75 * dx - 3.26 * hold + 1.51 * shoot - .96 * nod} ${height + dy + 2.13 * nod - .83 * shoot}` });
    }
    pose(clip, { cy: 4, sy: 1 - .41 * hold - .4 * clamp + .37 * spring - .27 * pinch + .17 * settle,
      sx: 1 + .2 * hold + .21 * clamp, turn: 7 * rock + 6 * x * watch });
    pose(root, { turn: 5 * x * watch + 6 * rock + 3.8 * clamp + 4 * spring - 3 * pinch, y: .63 * y * watch + 1.24 * clamp - .6 * settle });
  };
};

// The pen draws the last long stroke with relief, then the clip stamps it official.
export const ClipboardCheck: Drawing = root => {
  const clip = clipboard(root);
  const tick = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2;
    const whip = (1 - hold) * pulse(click, 0, .2, .53);
    const stamp = (1 - hold) * pulse(click, .16, .36, .6);
    const ring = (1 - hold) * pulse(click, .39, .56, .81);
    const finish = (1 - hold) * pulse(click, .57, .74, 1);
    const free = (1 - hold) * (1 - pulse(click, 0, .22, .93));
    const play = over * free, watch = free * (1 - .69 * over);
    const doubt = play * pulse(beat, 0, .4, .68);
    const flourish = play * (1.29 * pulse(beat, .41, .78, 1.09) + .69 * pulse(beat, .93, 1.16, 1.61));
    const tap = play * (pulse(beat, 1.12, 1.36, 1.56) - .65 * pulse(beat, 1.4, 1.62, 1.91));
    const shake = play * (pulse(beat, 1.25, 1.58, 2) * wave(t, .25) + .72 * pulse(beat, 1.73, 1.87, 2));
    const extend = flourish + 1.46 * whip - .72 * ring + .53 * finish;
    const low = 1.65 * hold + .9 * doubt + .68 * tap - .58 * extend;
    const look = watch * x;
    set(tick, { d: `M${9 + 1.25 * look - 1.3 * extend - .32 * hold} ${14 + low + .28 * hold + .55 * y * watch}
      l${2 + 1.3 * extend + .32 * hold} ${2 - .28 * hold + .99 * extend}
      L${15 + 1.26 * look + 1.01 * near * watch + 1.4 * extend - 1.84 * doubt + .85 * hold}
      ${12 + low + .68 * hold - 1.82 * extend + 1.77 * doubt + (1.57 * y - near) * watch}` });
    pose(clip, { cy: 4, turn: 12 * look + 8 * doubt - 7 * flourish + 5 * shake,
      y: .67 * tap - .5 * ring, sx: 1 + .18 * hold, sy: 1 - .41 * hold - .4 * tap - .51 * stamp + .32 * ring });
    pose(root, { turn: 3.3 * look - 6 * doubt + 4.3 * flourish + 4.9 * shake + 5 * whip - 3 * ring,
      y: .71 * y * watch + .77 * hold + .89 * tap - .43 * extend });
  };
};

// The head turns for home before the tail, pulling the two ends of the slot after it.
export const ClipboardCopy: Drawing = root => {
  const clip = clipboard(root, true);
  const board = path(root, "");
  const arrow = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 1.8;
    const land = (1 - hold) * pulse(click, 0, .15, .41);
    const recoil = (1 - hold) * pulse(click, .11, .33, .59);
    const twitch = (1 - hold) * (pulse(click, .22, .46, .7) - .58 * pulse(click, .52, .72, 1));
    const free = (1 - hold) * (1 - pulse(click, 0, .22, .95));
    const play = over * free, watch = free * (1 - .65 * over);
    const reach = play * (ramp(beat, 0, .44) - ramp(beat, .64, .99));
    const drag = play * (ramp(beat, .08, .51) - ramp(beat, .81, 1.21));
    const haul = play * (pulse(beat, .72, 1.04, 1.34) - .4 * pulse(beat, 1.18, 1.4, 1.75));
    const flex = play * (pulse(beat, .93, 1.24, 1.53) - .62 * pulse(beat, 1.36, 1.56, 1.8));
    const tug = play * (pulse(beat, 1.46, 1.67, 1.8) - pulse(beat, .34, .57, .83));
    const lip = 2.1 * flex + 1.85 * twitch - 1.15 * drag;
    const gap = 1.18 * drag + .81 * twitch + .48 * flex;
    set(board, { d: `M16 4h2a2 2 0 0 1 2 2Q20 8 ${20 - lip} ${10 - gap}
      M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2L${20 - lip} ${18 + gap}` });
    const nose = 12 + 2.94 * reach - 3.29 * haul - 3.4 * hold - 4.05 * land + 1.34 * recoil + (1.8 * x + .72 * near) * watch;
    const tail = 20 + 3.81 * drag - 1.52 * flex - 5.95 * hold - 2.52 * land + 3.54 * recoil + (1.95 * near + 2.35 * x) * watch;
    const height = 14 + 1.16 * y * watch - .65 * reach + .55 * haul;
    const wing = 3 - .61 * hold + .58 * haul;
    set(arrow, { d: `M${nose + wing} ${height - wing}L${nose} ${height}l${wing} ${wing}
      M${nose} ${height}L${tail} ${14 + 2.02 * y * watch + .83 * drag - .72 * flex}` });
    pose(clip, { cy: 4, sx: 1 + .17 * hold, sy: 1 - .42 * hold + .27 * twitch, turn: 7 * haul - 5 * reach + 11 * tug });
    pose(root, { turn: 3.86 * x * watch + 4 * drag - 5.8 * haul + 3.5 * flex + 4.2 * tug - 4.4 * land + 3 * twitch,
      x: .61 * x * watch - .78 * drag + .82 * haul, y: .47 * y * watch + .98 * tug });
  };
};

// The notch takes the weight first. Its floor must always clear the tray bottom.
export const Inbox: Drawing = root => {
  const tray = path(root, "");
  const lip = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.2;
    const spring = (1 - hold) * pulse(click, 0, .19, .5);
    const flare = (1 - hold) * pulse(click, .07, .32, .61);
    const rock = (1 - hold) * (pulse(click, .26, .47, .74) - .55 * pulse(click, .58, .76, 1));
    const free = (1 - hold) * (1 - pulse(click, 0, .25, .94));
    const play = over * free, watch = free * (1 - .65 * over);
    const catchMail = play * (pulse(beat, 0, .43, .83) + .62 * pulse(beat, .69, .92, 1.39));
    const widen = play * (pulse(beat, .28, .66, 1.13) + .48 * pulse(beat, .95, 1.23, 1.59));
    const tip = play * (pulse(beat, 1.09, 1.57, 1.98) - .38 * pulse(beat, 1.8, 2, 2.2));
    const lean = 1.62 * x * watch + .93 * catchMail - 1.33 * tip;
    const mouth = 12 + 1.13 * y * watch + 1.02 * catchMail - 1.45 * tip + .42 * hold - 1.37 * spring;
    const notch = Math.min(16.92 + .72 * hold, 15 + (1.42 * near + .67 * y) * watch + 2.12 * catchMail - 1.94 * tip + 2.64 * hold - 3 * spring + .61 * rock);
    const width = 1.56 * widen + 1.24 * flare - 2.14 * hold;
    const base = 20 + .98 * hold + .62 * catchMail + 1.2 * rock;
    const left = 2 - width, right = 22 + width;
    const back = 4 + 2.08 * tip - 1.38 * catchMail - .82 * near * watch + 1.55 * hold;
    set(tray, { d: `M${5.45 + lean} ${back + 1.11}L${left} ${mouth - .64 * lean} 2 ${base - 2}
      a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2L${right} ${mouth + .64 * lean} ${18.55 + lean} ${back + 1.11}
      a2 2 0 0 0-1.79-1.11h-9.52a2 2 0 0 0-1.79 1.11` });
    set(lip, { d: `M${right} ${mouth + .64 * lean}L${16 + lean} ${mouth + .21 * lean}
      L${14 + lean} ${notch}h-4L${8 + lean} ${mouth - .21 * lean} ${left} ${mouth - .64 * lean}` });
    pose(root, { turn: 2.18 * lean - 4.12 * widen + 6.3 * rock, y: .47 * y * watch + .58 * catchMail - .84 * tip });
  };
};

// Give the second knock a longer run-up. The walls ring after the lid lands.
export const ArchiveArrowUp: Drawing = root => {
  const lid = part(root, "rect", { x: 2, y: 3, width: 20, height: 5, rx: 1 });
  const walls = path(root, "");
  const arrow = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 1.7;
    const launch = (1 - hold) * pulse(click, 0, .18, .85);
    const lift = (1 - hold) * pulse(click, .04, .25, .54);
    const land = (1 - hold) * pulse(click, .35, .52, .76);
    const bob = (1 - hold) * pulse(click, .57, .73, 1);
    const free = (1 - hold) * (1 - pulse(click, 0, .22, .94));
    const play = free * over, watch = free * (1 - .62 * over);
    const rap = play * (pulse(beat, .02, .24, .48) + 1.16 * pulse(beat, .51, .78, 1.17));
    const hop = play * (pulse(beat, .14, .32, .54) + 1.21 * pulse(beat, .69, .88, 1.2));
    const sink = play * (pulse(beat, .31, .51, .69) + pulse(beat, 1, 1.25, 1.57));
    const rattle = play * pulse(beat, .97, 1.28, 1.7) * wave(t, .34);
    const ready = play * pulse(beat, 1.24, 1.54, 1.7);
    const roof = 1.82 * hold - 2.51 * hop - 3.18 * lift + .59 * land - .7 * bob;
    const splay = 1.52 * rattle + .81 * sink - 1.18 * hop + .78 * land;
    pose(lid, { cy: 8, y: roof, turn: 10.5 * lift - 4.5 * land + 3.13 * hop - 4 * rattle + 2.4 * x * watch });
    set(walls, { d: `M20 ${8 + 1.82 * hold}L${20 + splay} 19a2 2 0 0 1-2 2H16
      M4 ${8 + 1.82 * hold}L${4 - splay} 19a2 2 0 0 0 2 2H8` });
    const head = 12 + 2.03 * x * watch + .52 * rattle + .44 * lift;
    const top = Math.max(10.92 + roof, 13 - (1.87 * near - .69 * y) * watch - 3.94 * rap + 1.38 * sink
      - 1.12 * ready + 2.84 * hold - 5.11 * launch - .79 * bob);
    const half = 3 - .91 * hold + .39 * sink + .31 * lift;
    set(arrow, { d: `M12 ${21 - 1.67 * rap - 2.16 * launch + .86 * hold}L${head} ${top}
      m${-half} 3l${half}-3 ${half} 3` });
    pose(root, { turn: 3.9 * x * watch + 3.6 * sink - 3.54 * ready + 3 * rattle - 3.4 * lift + 2.63 * bob,
      y: .69 * y * watch + .56 * sink + .56 * land - .4 * rap });
  };
};

// Both files keep the rounded diagonal attached as their dog-ear changes size.
function documentEdge(root: SVGGElement) {
  const page = path(root, "");
  return (size: number, bow: number) => {
    const left = 20 - size, edge = 2 + size, r = Math.min(size / 6, 1);
    set(page, { d: `M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2H${left}
      a${2.4 * r} ${2.4 * r} 0 0 1 ${1.704 * r} ${.706 * r}L${20 - .708 * r} ${edge - 1.706 * r}
      A${2.4 * r} ${2.4 * r} 0 0 1 20 ${edge}Q${20 + bow} 15 20 20a2 2 0 0 1-2 2Z
      M${left} 2v${size - 1}a1 1 0 0 0 1 1H20` });
  };
}

// As the sun sets, hide only the arc below the hill's 45-degree slope.
export const FileImage: Drawing = root => {
  const page = documentEdge(root);
  const sun = path(root, "");
  const hill = path(root, "");
  return ({ near, x, y, over, t, click, hold }) => {
    const beat = t % 2.4;
    const flash = (1 - hold) * pulse(click, 0, .2, .55);
    const bend = (1 - hold) * pulse(click, .08, .34, .7);
    const snap = (1 - hold) * (pulse(click, .2, .41, .61) - .57 * pulse(click, .47, .68, .97));
    const free = (1 - hold) * (1 - pulse(click, 0, .23, .9));
    const play = over * free, watch = free * (1 - .67 * over);
    const rise = play * (ramp(beat, 0, .76) - ramp(beat, 1.25, 2.27));
    const dip = play * (pulse(beat, .29, .97, 1.48) - .58 * pulse(beat, 1.31, 1.68, 2.18));
    const shutter = play * (pulse(beat, .69, 1.04, 1.31) - .64 * pulse(beat, 1.19, 1.43, 1.7));
    const settle = play * pulse(beat, 1.71, 2.16, 2.4);
    const pan = 1.35 * x * watch - .86 * rise + .48 * settle;
    const cx = 10 + pan + 2.05 * hold - .78 * flash;
    const cy = 12 + (1.84 * y - .48 * near) * watch - 4.08 * rise + 1.03 * settle - 4.7 * flash + 4.82 * hold;
    const slope = 1.97 * dip + 1.32 * y * watch + 1.7 * bend - .74 * settle;
    const foot = 9 + 1.48 * x * watch + 2.84 * dip + 2 * bend;
    set(hill, { d: `M20 ${17 + slope}l-1.296-1.296a2.41 2.41 0 0 0-3.408 0
      Q${12.148 + 2.36 * dip + 2.41 * bend + 1.97 * x * watch} ${18.852 + .91 * slope} ${foot} 22` });
    const cutoff = Math.min(1, (31 - cx - cy) / Math.SQRT2 / 2);
    if (cutoff >= 1) {
      set(sun, { d: `M${cx - 2} ${cy}a2 2 0 1 0 4 0a2 2 0 1 0-4 0` });
    } else {
      const along = Math.SQRT2 * cutoff, across = Math.sqrt(2 - along * along);
      set(sun, { d: `M${cx + along - across} ${cy + along + across}a2 2 0 1 1 ${2 * across} ${-2 * across}` });
    }
    page(6 - 1.83 * hold - 2.12 * shutter - 2.03 * snap - .38 * rise + .41 * settle, 0);
    pose(root, { turn: 4.33 * x * watch - 4.1 * rise + 7.42 * dip - 6.89 * shutter + 5.41 * settle - 4.75 * flash + 4.18 * snap,
      y: .57 * y * watch - 1.11 * rise + 1.18 * settle + .91 * hold - .73 * flash });
  };
};

// The column makes room for the stray cell. Its supervisor peers down.
export const FileSpreadsheet: Drawing = root => {
  const page = documentEdge(root);
  const cells = [0, 1, 2, 3].map(index => ({ index, mark: path(root, "") }));
  return ({ near, x, y, over, t, click, hold }) => {
    const beat = t % 1.75;
    const free = (1 - hold) * (1 - pulse(click, 0, .28, .93));
    const play = over * free, watch = free * (1 - .62 * over);
    const wander = play * (ramp(beat, 0, .42) - .46 * ramp(beat, .72, .91) - .54 * ramp(beat, 1.01, 1.24));
    const peer = play * pulse(beat, .34, .68, 1.08);
    const lineUp = play * (pulse(beat, .88, 1.21, 1.45) - .51 * pulse(beat, 1.33, 1.53, 1.75));
    const stray = (1 - hold) * pulse(click, .24, .48, .73);
    const step = (1 - hold) * pulse(click, .53, .73, 1);
    const start = (1 - hold) * pulse(click, 0, .19, .5);
    page(6 + .48 * peer - 1.69 * lineUp - 1.25 * hold - 1.1 * start + .87 * step,
      1.2 * wander + .9 * stray + .6 * x * watch);
    for (const { index, mark } of cells) {
      const col = index % 2 ? 1 : -1, row = index < 2 ? -1 : 1;
      const delay = click - .08 * index;
      const spring = (1 - hold) * pulse(delay, 0, .2, .49);
      const focus = watch * (.5 * near + .34 * col * x + .34 * row * y);
      const walk = index === 3 ? 2.24 * wander * (1 - stray) + .54 * stray - .83 * step : 0;
      const look = index === 1 ? peer : 0;
      const dx = x * watch * .6 + .64 * focus * col - .64 * wander;
      const dy = y * watch * .84 + .58 * focus * row;
      const cx = 12 + col * (3 - 1.08 * hold + .61 * spring - .74 * lineUp) + dx + walk - .44 * look;
      const cy = 15 + row * (2 - .29 * hold + 1.18 * spring + .78 * lineUp) + dy + .35 * walk + .78 * look;
      const half = 1 - .53 * hold + .25 * focus + .29 * spring + .53 * look - .15 * walk;
      const tilt = .45 * look - .1 * walk + .27 * row * lineUp;
      set(mark, { d: `M${cx - half} ${cy - tilt}l${2 * half} ${2 * tilt}` });
    }
    pose(root, { turn: 4 * x * watch + 3.8 * wander - 5.5 * peer + 4.7 * lineUp - 4.56 * start + 4.22 * stray - 2.73 * step,
      y: .57 * y * watch + .87 * wander - 1.45 * peer - 1.33 * lineUp - .88 * start + .49 * step });
  };
};
