import { clamp, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const pt = (x: number, y: number) => `${f(x)} ${f(y)}`;
const cap = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

// The shared opening: pressure silences the loop, and the first beat of a
// release takes over from gaze so the reply never stacks on the lean.
function weights(over: number, hold: number, click: number) {
  const go = 1 - hold;
  const free = go * (1 - .8 * pulse(click, 0, .22, .7));
  return { go, look: free * (1 - .3 * over), play: over * free };
}

// The finger from the old directions sign. The tip pecks first, the broad
// back end swings round after like a dog's hindquarters and the notch pinches.
export const MousePointer2: Drawing = root => {
  const arrow = path(root, "");
  // Lucide's outline in the arrow's own frame: a runs from the tip to the tail, s across it.
  const tip = 3.6, k = Math.SQRT1_2;
  const local = (px: number, py: number) => [(px - tip + py - tip) * k, (px - tip - py + tip) * k] as const;
  const [notchL, notchR] = [local(13.97, 15.76), local(15.77, 13.96)];
  const lobes = [local(21.48, 11.88), local(21.38, 10.08), local(10.08, 21.38), local(11.94, 21.34)];
  const [tipR, tipL] = [local(4.38, 3.08), local(3.08, 4.38)];

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 1.6;

    const peck = -.8 * pulse(beat, 0, .14, .32) + 1.1 * pulse(beat, .26, .4, .58) + pulse(beat, .58, .72, .92);
    const fan = .24 * pulse(beat, .34, .56, .86) + .16 * pulse(beat, .68, .88, 1.16);
    const wag = 6 * pulse(beat, .5, .7, .95) - 5 * pulse(beat, .88, 1.1, 1.34) + 2.5 * pulse(beat, 1.28, 1.45, 1.6);
    const pinch = play * (pulse(beat, .7, .9, 1.12) - .7 * pulse(beat, 1.05, 1.28, 1.6));
    const jab = go * pulse(click, 0, .12, .36);
    const narrow = go * pulse(click, .06, .2, .46);
    const wagBack = go * (5 * pulse(click, .28, .44, .62) - 3 * pulse(click, .54, .7, .86) + 1.2 * pulse(click, .8, .9, 1));

    // Cross and dot of the pointer with the arrow's heading: swivel toward it, reach if ahead.
    const aim = (x - y) * k, ahead = -(x + y) * k;
    const swing = play * wag + wagBack;
    const squash = 1 - .16 * hold + .05 * jab + .05 * clamp(ahead) * look;
    const spread = 1 + play * fan + .2 * hold - .22 * narrow + .12 * near * look + .1 * clamp(-ahead) * look;
    const tail = .2 * swing - .5 * aim * look;
    const notchA = 15.93 - 1.5 * pinch + .6 * hold, notchS = 1 - .45 * pinch + .35 * hold;
    const at = ([a, s]: readonly [number, number], stretch = squash, wide = spread, depth = a) =>
      pt(tip + (depth * stretch + s * wide + tail * depth / 18) * k, tip + (depth * stretch - s * wide - tail * depth / 18) * k);
    const nl = at(notchL, squash, spread * notchS, notchA), nr = at(notchR, squash, spread * notchS, notchA);
    set(arrow, {
      d: `M${nl}A3 3 0 0 1 ${nr}L${at(lobes[0])}A1 1 0 0 0 ${at(lobes[1])}L${at(tipR, 1, 1)}A1 1 0 0 0 ${at(tipL, 1, 1)}`
        + `L${at(lobes[2])}A1 1 0 0 0 ${at(lobes[3])}Z`,
    });
    const forward = play * peck + 1.3 * jab + .5 * clamp(ahead) * look;
    pose(arrow, {
      turn: 11 * aim * look + .4 * swing, x: -forward * k + .4 * x * look, y: -forward * k + .4 * y * look,
      sx: 1 - .05 * near * look - .05 * play - .03 * jab, cx: 11, cy: 11,
    });
  };
};

// Rang the counter bell once and three clerks came running. It creeps up,
// taps, and the sparks fly off before it can stop them.
export const MousePointerClick: Drawing = root => {
  // Inner end, outer end and the clockwise order each spark fires in.
  const sparks = ([[8, 5.1, 7.2, 2.2, 0], [12, 6, 14, 4.1, 1], [6, 12, 4.1, 14, 2], [5.1, 8, 2.2, 7.2, 3]] as const).map(([ix, iy, ox, oy, order]) => {
    const length = Math.hypot(ox - ix, oy - iy), ux = (ox - ix) / length, uy = (oy - iy) / length;
    // How far the outer end may travel before the stroke touches the edge.
    const room = Math.min(ux < 0 ? (ox - 1.3) / -ux : (22.7 - ox) / ux, uy < 0 ? (oy - 1.3) / -uy : (22.7 - oy) / uy);
    return { ix, iy, ox, oy, ux, uy, order, room, node: path(root, "") };
  });
  const arrow = path(root, "M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 1.7;

    const dab = play * (pulse(beat, .02, .16, .36) - .15 * pulse(beat, .3, .4, .5));
    const shrink = play * (pulse(beat, .5, .82, 1.3) + .3 * pulse(beat, 1.25, 1.45, 1.7));
    const burst = go * pulse(click, 0, .1, .38);
    const recoil = go * (pulse(click, .04, .18, .44) - .35 * pulse(click, .4, .56, .76) + .1 * pulse(click, .72, .86, 1));

    for (const spark of sparks) {
      const j = spark.order;
      const shoot = play * pulse(beat, .14 + .09 * j, .26 + .09 * j, .7 + .09 * j);
      // The rays draw back in clockwise turn, clearly one after another.
      const shorten = play * pulse(beat, .66 + .16 * j, .86 + .16 * j, 1.14 + .16 * j);
      const retract = go * pulse(click, .3 + .08 * j, .44 + .08 * j, .66 + .08 * j);
      const facing = clamp(spark.ux * x + spark.uy * y) * look;
      const out = Math.min(spark.room, .9 * shoot - 1.2 * shorten + .9 * facing + .25 * near * look - .7 * hold + 1.1 * burst - .5 * retract);
      const inn = -.2 * shoot - .5 * shorten + .3 * near * look + .3 * facing - .6 * hold + .5 * burst - .4 * retract;
      set(spark.node, {
        d: `M${pt(spark.ix - spark.ux * inn, spark.iy - spark.uy * inn)}L${pt(spark.ox + spark.ux * out, spark.oy + spark.uy * out)}`,
      });
    }
    // Pressure pushes the tip in toward the sparks; the release kicks it back down right.
    const slide = -1.1 * dab + .8 * shrink - 1.1 * hold + 1.1 * recoil;
    // Then the tip creeps toward the last ray and waits there to dab again.
    const creep = play * (beat > .85 ? ramp(beat, 1.12, 1.6) : 1 - ramp(beat, .1, .3));
    pose(arrow, {
      x: slide - .8 * creep + .8 * x * look, y: slide - .3 * creep + .8 * y * look,
      turn: 6 * recoil - 4 * dab + 8 * play * pulse(beat, 1.06, 1.34, 1.64), sx: 1 - .12 * shrink - .05 * recoil + .06 * dab, cx: 9.4, cy: 9.4,
    });
  };
};

// Checked postmarks with a jeweller's loupe. It frames a thing from two
// corners, then the other two, trembles sharp for a breath and drifts off.
export const Scan: Drawing = root => {
  // Order is clockwise from top left, which is how the release ripples.
  const corners = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([sx, sy], order) => ({ sx, sy, order, node: path(root, "") }));

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 1.9;

    const tremble = pulse(beat, .66, .9, 1.3) * wave(t, .13);
    const snap = pulse(beat, .56, .66, .84);
    for (const corner of corners) {
      const { sx, sy, order } = corner;
      // Top left and bottom right close first and leave last.
      const first = sx === sy;
      const close = first ? ramp(beat, .04, .38) - ramp(beat, 1.42, 1.86) : ramp(beat, .22, .58) - ramp(beat, 1.24, 1.62);
      const facing = clamp(sx * x + sy * y) * look;
      const spring = go * (-1.1 * pulse(click, .05 * order, .12 + .05 * order, .36 + .05 * order)
        + .4 * pulse(click, .32 + .05 * order, .46 + .05 * order, .62 + .05 * order) - .12 * pulse(click, .7, .82, .94));
      const inset = play * (2.2 * close + .5 * snap + .22 * tremble) + 3 * hold + spring - .7 * facing + .25 * near * look;
      const cx = cap(12 + sx * (9 - inset) + .9 * x * look, 2.2, 21.8), cy = cap(12 + sy * (9 - inset) + .9 * y * look, 2.2, 21.8);
      const arm = 4 + 1.3 * facing ** 1.5 - 1 * hold + .3 * play * snap;
      const bend = Math.min(2, arm - .3);
      set(corner.node, {
        d: `M${pt(cx, cy - sy * arm)}L${pt(cx, cy - sy * bend)}A${f(bend)} ${f(bend)} 0 0 ${sx * sy > 0 ? 1 : 0} ${pt(cx - sx * bend, cy)}L${pt(cx - sx * arm, cy)}`,
      });
    }
  };
};

// Sorts the pigeonholes. The three big boxes keep watch while the loose
// dots and dashes trade places, and one corner piece always arrives last.
export const QrCode: Drawing = root => {
  const boxes = ([[3, 3], [16, 3], [3, 16]] as const).map(([bx, by], i) => ({ bx, by, i, node: part(root, "rect", { width: 5, height: 5, x: bx, y: by, rx: 1 }) }));
  const bracket = path(root, "M21 16h-3a2 2 0 0 0-2 2v3");
  const hook = path(root, "");
  // Loose dots and dashes with their home, hop order and how far inward each may travel before it meets the hook or bracket.
  const bits = ([["M21 21v.01", 21, 21, 1.6], ["M3 12h.01", 3, 12, .7], ["M12 3h.01", 12, 3, .7], ["M12 16v.01", 12, 16, 1.5], ["M16 12h1", 16.5, 12, 1.4], ["M21 12v.01", 21, 12, 2.4], ["M12 21v-1", 12, 20.5, 2.2]] as const)
    .map(([d, hx, hy, room], i) => ({ hx, hy, room, i, node: path(root, d) }));

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.2;

    for (const box of boxes) {
      const throb = play * (pulse(beat, .45 + .14 * box.i, .6 + .14 * box.i, .9 + .14 * box.i) + .6 * pulse(beat, 1.2 + .12 * box.i, 1.34 + .12 * box.i, 1.6 + .12 * box.i));
      const pop = go * (pulse(click, .04 + .04 * box.i, .16 + .04 * box.i, .4 + .04 * box.i) - .3 * pulse(click, .4, .55, .75));
      // A corner makes room just before its neighbour lands.
      const clear = play * (pulse((beat + .32) % 2.2, .15 + .16 * box.i, .34 + .16 * box.i, .62 + .16 * box.i)
        + .85 * pulse(beat, .68 + .15 * box.i, .89 + .15 * box.i, 1.14 + .15 * box.i)
        + pulse(beat, 1.37 + .14 * box.i, 1.6 + .14 * box.i, 1.89 + .14 * box.i));
      const cx = box.bx + 2.5, cy = box.by + 2.5;
      pose(box.node, {
        x: .55 * x * look + (.5 * hold - .8 * clear) * Math.sign(12 - cx),
        y: .55 * y * look + (.5 * hold - .8 * clear) * Math.sign(12 - cy),
        sx: 1 + .16 * throb - .1 * hold + .16 * pop + .04 * near * look, cx, cy,
      });
    }
    for (const bit of bits) {
      const start = .1 + .16 * bit.i;
      const hop = play * pulse(beat, start, start + .12, start + .32);
      const dx = bit.hx - 12, dy = bit.hy - 12, far = Math.hypot(dx, dy) || 1;
      // The last dot lands late with its own small hop.
      const late = bit.i === 0;
      const scatter = go * (late ? 0 : pulse(click, .03 * bit.i, .1 + .03 * bit.i, .34 + .03 * bit.i) - .3 * pulse(click, .3, .42, .56));
      const land = late ? go * (pulse(click, .3, .5, .72) - .35 * pulse(click, .72, .84, .96)) : 0;
      // Dashes slide along their own line; dots hop up and over.
      const along = bit.i === 4 ? 1.1 * hop : bit.i === 6 ? -1 * hop : 0;
      // The corner dot hops back again late, after the bracket's sidestep.
      const back = late ? play * pulse(beat, 1.72, 1.94, 2.2) : 0;
      const lift = bit.i === 4 || bit.i === 6 ? 0 : -1.4 * hop - 1.5 * back;
      // Limit the held displacement before blending so partial pressure preserves the gaps, too.
      const gather = Math.min(.35, bit.room / far) * hold;
      const ox = .9 * x * look + (bit.i === 4 ? along : .5 * hop * Math.sign(dx)) - gather * dx + .9 * scatter * dx / far - .5 * back;
      const rise = late ? Math.max(-1.5 * go, lift - 1.6 * land) : lift;
      const oy = .9 * y * look + rise + (bit.i === 6 ? along : 0) - gather * dy + .9 * scatter * dy / far;
      pose(bit.node, { x: cap(ox, 1.9 - bit.hx, 22.1 - bit.hx), y: cap(oy, 1.9 - bit.hy, 22.1 - bit.hy) });
    }
    // The hook slides along itself: its top shortens as its foot lengthens, then back.
    const slip = play * (pulse(beat, 0, .22, .5) - .5 * pulse(beat, .45, .66, .9) + .5 * pulse(beat, 1.9, 2.05, 2.2)) + .4 * go * pulse(click, .08, .22, .46);
    const hx = .7 * x * look - .3 * hold, hy = .7 * y * look - .3 * hold;
    set(hook, { d: `M${pt(12 + hx, 7 + 1.4 * slip + hy)}V${f(10 + hy)}A2 2 0 0 1 ${pt(10 + hx, 12 + hy)}H${f(7 + 1.4 * slip + hx)}` });
    // The corner piece shuffles in late, sideways, then settles.
    const shuffle = play * (1.3 * pulse(beat, 1.42, 1.62, 1.86) - 1 * pulse(beat, 1.78, 1.96, 2.12) + .3 * pulse(beat, 2.06, 2.14, 2.2));
    const sink = play * pulse(beat, 1.45, 1.66, 1.92);
    const tuck = go * (pulse(click, .18, .34, .58) - .3 * pulse(click, .56, .7, .86));
    pose(bracket, {
      x: -.72 * shuffle + .9 * x * look - .8 * hold + .5 * tuck,
      y: -.5 * sink + .9 * y * look - .8 * hold + .5 * tuck,
    });
  };
};

// Ran off the parish notices on a hand crank and misses the crank. A shudder
// through the shoulders, the top sheet sinks and the page eases out in steps.
export const Printer: Drawing = root => {
  const machine = part(root, "g");
  const body = path(machine, "");
  const tray = path(machine, "");
  const page = part(machine, "rect", { x: 6, y: 14, width: 12, height: 8, rx: 1 });

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.3;

    const sink = ramp(beat, .05, .32) - ramp(beat, 1.72, 2.25);
    const shudder = pulse(beat, .26, .5, 1) * wave(t, .16);
    const feed = 2.8 * ramp(beat, .34, .6) - 2.8 / 3 * (ramp(beat, .95, 1.08) + ramp(beat, 1.25, 1.38) + ramp(beat, 1.55, 1.68));
    // The last feed leaves the page crooked; it squares up as the top sheet rises.
    const crook = play * (pulse(beat, 1.52, 1.72, 1.94) - .55 * pulse(beat, 1.86, 2.04, 2.2) + .2 * pulse(beat, 2.14, 2.22, 2.3));
    const thunk = pulse(beat, .95, 1.03, 1.2) + pulse(beat, 1.25, 1.33, 1.5) + pulse(beat, 1.55, 1.63, 1.8);
    const out = go * pulse(click, 0, .12, .34);
    const kick = go * (pulse(click, .1, .24, .46) - .3 * pulse(click, .42, .56, .74));
    const rise = go * (pulse(click, .2, .36, .6) - .3 * pulse(click, .56, .72, .9));

    // Lean toward the pointer, the top sheet further than the body.
    const square = play * (pulse(beat, 1.68, 1.93, 2.13) - .7 * pulse(beat, 2.05, 2.24, 2.51)
      - .7 * pulse(beat + 2.3, 2.05, 2.24, 2.51));
    const shift = .55 * play * shudder + .5 * x * look + .8 * square;
    const lean = shift + .45 * x * look + .7 * square;
    const top = 9 + 1.6 * hold - .25 * play * thunk - .4 * kick + .3 * clamp(y) * look;
    const sheet = Math.max(1.7, top - 7 + 2.25 * play * sink + .6 * hold - .5 * rise - .5 * clamp(-y) * look);
    const tuck = cap(mix(play * feed - .3 * near * look, 3.2, hold) - .5 * out, -.5, 3.4);
    set(body, {
      d: `M${f(6 + shift)} 18H${f(4 + shift)}A2 2 0 0 1 ${f(2 + shift)} 16V${f(top + 2)}A2 2 0 0 1 ${pt(4 + shift, top)}`
        + `H${f(20 + shift)}A2 2 0 0 1 ${pt(22 + shift, top + 2)}V16A2 2 0 0 1 ${f(20 + shift)} 18H${f(18 + shift)}`,
    });
    set(tray, { d: `M${pt(6 + lean, top)}V${f(sheet + 1)}A1 1 0 0 1 ${pt(7 + lean, sheet)}H${f(17 + lean)}A1 1 0 0 1 ${pt(18 + lean, sheet + 1)}V${f(top)}` });
    set(page, { x: 6 + shift + .3 * crook, height: 8 - tuck });
    pose(page, { turn: 4 * x * look + 2 * play * shudder - 3 * kick + 7 * crook, cx: 12 + shift, cy: 14 });
    pose(machine, { y: -.5 * kick, sx: 1 - .05 * near * look - .03 * play, cy: 12 });
  };
};

// Read aloud at the counter so often it knows the next page and cannot wait.
// The right page curls toward the spine, remembers the reader and sighs flat.
export const BookOpen: Drawing = root => {
  const spine = path(root, "");
  const pages = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.4;

    const curl = ramp(beat, .05, .6) + .14 * pulse(beat, .6, .75, .92) - .12 * pulse(beat, .88, 1.02, 1.2) - ramp(beat, 1.15, 1.5);
    const sympathy = .62 * (ramp(beat, .39, .87) - ramp(beat, .97, 1.54));
    const sigh = pulse(beat, 1.4, 1.75, 2.25);
    const rockLoop = pulse(beat, 1.95, 2.1, 2.25) - .6 * pulse(beat, 2.15, 2.28, 2.4);
    const flapRight = go * pulse(click, 0, .14, .42), flapLeft = go * pulse(click, .06, .22, .5);
    const flop = go * pulse(click, .4, .58, .86);
    const rock = go * (pulse(click, .42, .56, .7) - .7 * pulse(click, .62, .76, .9) + .25 * pulse(click, .84, .92, 1)) + play * rockLoop;

    // The page on the pointer's side lifts; a pointer below raises both bottom corners.
    // After the sigh the pages spread around the spine, right first, then left.
    const spreadRight = play * pulse(beat, 1.5, 1.76, 2.06), spreadLeft = play * pulse(beat, 1.72, 1.98, 2.34);
    // Curl and gaze together never pinch a page past half width.
    const right = Math.min(1.15, play * curl + .55 * flapRight + .45 * clamp(x) * look + .14 * near * look);
    const left = Math.min(1.15, play * sympathy + .45 * flapLeft + .45 * clamp(-x) * look + .14 * near * look);
    const low = .5 * clamp(y) * look;
    const flat = .5 * play * sigh + .5 * flop;
    const sides = [
      { w: 1 - .42 * right + .03 * flat + .03 * hold + .07 * spreadRight, h: 3 * right + low - .4 * flat - .6 * hold - .8 * spreadRight },
      { w: 1 - .42 * left + .03 * flat + .03 * hold + .07 * spreadLeft, h: 3 * left + low - .4 * flat - .6 * hold - .8 * spreadLeft },
    ];
    // A fully curled page tugs the spine before the left cover answers.
    const tug = play * (pulse(beat, .49, .77, .99) - .7 * pulse(beat, .92, 1.12, 1.37));
    const lean = .8 * x * look + .5 * rock + .5 * (spreadLeft - spreadRight) - 1.3 * tug;
    const dip = .6 * flat + .9 * hold - .6 * clamp(-y) * look;
    const at = (px: number, py: number) => {
      const side = px >= 12 ? sides[0] : sides[1], rel = Math.abs(px - 12) / 10, top = (21 - py) / 16;
      return pt(12 + (px - 12) * side.w + lean * (1 - rel) * top, py - side.h * rel * (.25 + .75 * (py - 3) / 16) + dip * (1 - rel) * top);
    };
    // Corners narrow with the page but keep their full height, so a pinched page never hooks.
    const rr = `${f(2 * sides[0].w)} 2`, lr = `${f(2 * sides[1].w)} 2`;
    set(pages, {
      d: `M${at(20.001, 19)}A${rr} 0 0 0 ${at(22, 17)}L${at(22, 5)}A${rr} 0 0 0 ${at(20.001, 3)}L${at(16, 3.002)}`
        + `A5 5 0 0 0 ${at(12, 5)}A5 5 0 0 0 ${at(8, 3)}L${at(4, 3)}A${lr} 0 0 0 ${at(2, 5)}L${at(2, 17)}A${lr} 0 0 0 ${at(3.999, 19)}`
        + `L${at(8, 19)}A5 5 0 0 1 ${at(12, 21)}A5 5 0 0 1 ${at(16, 19)}Z`,
    });
    set(spine, { d: `M${at(12, 5)}L12 21` });
  };
};

// The office dictionary, ribbon kept at the page where someone once laughed.
// The tails swing when jostled, the cover hunches and the notch snips shut.
export const BookBookmark: Drawing = root => {
  const book = path(root, "");
  const ribbon = path(root, "");

  return ({ near, x, y, over, open, hold, t, click }) => {
    const { go, look: gaze, play: loop } = weights(over, hold, click);
    // A saved book keeps its place: the ribbon hangs long and spread, and stays still.
    const calm = 1 - open;
    const look = gaze * calm, play = loop * calm;
    const beat = t % 2.1;

    const kick = -1.5 * pulse(beat, .04, .2, .42) + 1.7 * pulse(beat, .36, .56, .82) - .6 * pulse(beat, .78, .94, 1.12)
      - 1.1 * pulse(beat, 1.2, 1.44, 1.72) + .7 * pulse(beat, 1.6, 1.84, 2.1);
    const flare = pulse(beat, 1.28, 1.5, 1.8);
    const snip = pulse(beat, .14, .26, .4) + pulse(beat, .52, .64, .78) + .6 * pulse(beat, 1.7, 1.82, 1.96);
    const rockLoop = 3 * pulse(beat, .7, .95, 1.25) - 2 * pulse(beat, 1.15, 1.4, 1.7)
      + 2.8 * pulse(beat, 1.6, 1.83, 2.1) - 2.5 * pulse(beat, 0, .21, .42) + 2.2 * pulse(beat, .34, .54, .8);
    const slide = pulse(beat, 1, 1.35, 1.85);
    const drop = go * pulse(click, 0, .14, .42), splay = go * pulse(click, 0, .16, .5);
    const bounce = go * (pulse(click, .12, .26, .5) - .35 * pulse(click, .44, .58, .76));
    const swing = go * (1.2 * pulse(click, .34, .5, .66) - .8 * pulse(click, .58, .72, .86) + .35 * pulse(click, .8, .9, 1));

    const hunch = near * look * (1 - over);
    const top = 2 + .95 * hunch + 1.3 * hold - .5 * bounce + .3 * play * pulse(beat, .74, .9, 1.1);
    const tug = play * (pulse(beat, .1, .3, .52) - pulse(beat, .44, .65, .88) + pulse(beat, 1.54, 1.82, 2.1));
    const length = 7.751 + 1.32 * tug - 3 * hold + 1.8 * drop + 1.2 * open + .5 * near * look + 1.1 * clamp(y) * look - (1.8 + 1.2 * (1 - over)) * clamp(-y) * look;
    const spread = .9 * splay + .8 * open - .3 * hold + .25 * near * look + .42 * hunch + .6 * clamp(-y) * look + .5 * play * flare;
    // Sway only as far as the tails' spread leaves room inside the cover.
    const sway = cap(play * kick + 1.4 * x * look + 1.2 * swing, spread - 3.4, 1.5 - spread);
    const depth = Math.max(.45, 1.834 * (1 - .8 * play * snip - .35 * near * look) + .3 * splay + .2 * open);
    const bottom = top + length, notch = bottom + .195 - depth;
    set(ribbon, {
      d: `M10 ${f(top)}L${pt(10 - spread + sway, bottom)}A.25 .25 0 0 0 ${pt(10.407 - spread + sway, bottom + .195)}L${pt(12.687 + sway, notch)}`
        + `A.5 .5 0 0 1 ${pt(13.314 + sway, notch)}L${pt(15.594 + spread + sway, bottom + .195)}A.25 .25 0 0 0 ${pt(16 + spread + sway, bottom)}L16 ${f(top)}`,
    });
    set(book, {
      d: `M4 19.5V${f(top + 2.5)}A2.5 2.5 0 0 1 6.5 ${f(top)}H19A1 1 0 0 1 20 ${f(top + 1)}V21A1 1 0 0 1 19 22H6.5A2.5 2.5 0 0 1 6.5 17H${f(20 - 2 * play * slide - .8 * hold - 1.2 * Math.abs(y) * look)}`,
    });
    const turn = play * rockLoop + 3 * x * look - 2 * swing + 1.5 * bounce;
    pose(book, { turn, cx: 12, cy: 22 });
    pose(ribbon, { turn, cx: 12, cy: 22 });
  };
};

// Shelves the returned directories, and one will not stand up straight.
// The three good ones brace it in a ripple, it stands proud, then slides back.
export const Library: Drawing = root => {
  const uprights = ([[4, 16], [8, 12], [12, 14]] as const).map(([bx, length], i) => ({ bx, length, i, node: path(root, "") }));
  const leaner = path(root, "");
  const reach = Math.hypot(4, 14), slant = Math.atan2(4, 14) * 180 / Math.PI;
  const rad = Math.PI / 180;

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.5;

    const stand = ramp(beat, .05, .5) - ramp(beat, 1.45, 2.05);
    const quiver = pulse(beat, .8, 1.05, 1.5) * wave(t, .2);
    const slip = pulse(beat, 1.05, 1.29, 1.52);
    // Overshoots past upright with pride, and the braces push once to hold it.
    const proud = pulse(beat, .45, .66, .92);
    const push = pulse(beat, .78, .94, 1.16);
    // It slips down the shelf, then the uprights lean back in turn to catch it.
    const slump = pulse(beat, 1.9, 2.12, 2.5);
    const tall = .8 * clamp(-y) * look - 1.4 * clamp(y) * look + .2 * near * look;
    let edge = 12;
    for (const book of uprights) {
      const i = book.i;
      const brace = ramp(beat, .22 + .1 * i, .52 + .1 * i) - ramp(beat, 1.5 + .1 * i, 1.92 + .1 * i);
      const rebound = go * (pulse(click, .1 + .08 * (2 - i), .24 + .08 * (2 - i), .5 + .08 * (2 - i)) - .3 * pulse(click, .5 + .08 * (2 - i), .62 + .08 * (2 - i), .8));
      const steady = pulse(beat, 2.02 + .1 * i, 2.22 + .1 * i, 2.5);
      const angle = cap(7 * play * brace + 3 * play * push - 4 * play * slip + 3 * x * look - 6 * rebound + 6 * play * steady - 2 * play * slump, -6, 12) * rad;
      const bx = book.bx + (12 - book.bx) * .12 * hold;
      const length = book.length * (1 - .15 * hold) + tall;
      const tx = bx + length * Math.sin(angle), ty = 20 - length * Math.cos(angle);
      if (i === 2) edge = tx;
      set(book.node, { d: `M${pt(bx, 20)}L${pt(tx, ty)}` });
    }
    const flop = go * (9 * pulse(click, 0, .14, .4) - 3 * pulse(click, .36, .52, .72) + pulse(click, .7, .84, 1));
    const length = reach * (1 - .15 * hold) + .7 * tall - 1.6 * play * slump;
    // Pointer left: it leans further that way. Right: it tries to stand for it.
    const wanted = mix(slant - 14 * play * stand - 4 * play * proud + 3 * play * quiver + 5 * play * slip + 9 * play * slump
      - 8 * x * look + 7 * clamp(y) * look - 3 * near * look, 8, hold) + flop;
    // Never let it fall onto its neighbour.
    const base = 20 - .5 * hold;
    const room = Math.asin(clamp((base - edge - 3.25) / length)) / rad;
    const angle = cap(wanted, -5, room) * rad;
    set(leaner, { d: `M${pt(base - length * Math.sin(angle), 20 - length * Math.cos(angle))}L${pt(base, 20)}` });
  };
};

// Rang its own bell for sixty years and feels the hour coming. The clock
// jumps, the roof lifts like a cap and the door stretches to let everyone in.
export const School: Drawing = root => {
  const door = path(root, "");
  const rightWall = path(root, "");
  const roof = path(root, "m4 6 7.106-3.79a2 2 0 0 1 1.788 0L20 6");
  const wings = path(root, "");
  const leftWall = path(root, "");
  const clock = part(root, "circle", { cx: 12, cy: 9, r: 2 });

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.6;

    const hop = play * (pulse(beat, 0, .18, .38) - .46 * pulse(beat, .32, .46, .67) + .5 * pulse(beat, .91, 1.1, 1.31));
    const lift = play * (ramp(beat, .12, .44) - ramp(beat, 1.35, 1.78));
    const tilt = play * (10 * pulse(beat, .22, .49, .86) - 8 * pulse(beat, .73, .98, 1.28)
      + 6 * pulse(beat, 1.18, 1.4, 1.7) - 4 * pulse(beat, 1.58, 1.8, 2.14));
    const welcome = play * (ramp(beat, .76, 1.17) - ramp(beat, 1.6, 2.12));
    const stretch = play * pulse(beat, 1.02, 1.26, 1.53);
    const settle = play * pulse(beat, 1.65, 1.84, 2.06);
    const sag = play * (pulse(beat, 2.18, 2.51, 2.74) + pulse(beat + 2.6, 2.18, 2.51, 2.74));
    const arch = go * (pulse(click, 0, .12, .36) - .3 * pulse(click, .32, .46, .62));
    const pop = go * (pulse(click, .08, .22, .46) - .35 * pulse(click, .42, .56, .74));
    const bounce = go * (pulse(click, .16, .3, .52) - .4 * pulse(click, .48, .62, .8));
    const breathe = go * (pulse(click, .3, .48, .7) - .4 * pulse(click, .64, .8, .96));

    // Duck the walls as the cap comes off. The low eave leads it back down.
    const roofY = cap(-.82 * lift + .9 * settle + .7 * sag + 1.3 * hold - .8 * pop + .55 * y * look - .25 * near * look, -.86, 1.6);
    const turn = tilt + 7 * x * look + 5 * pop - 6 * sag;
    pose(roof, { y: roofY, turn, cx: 12, cy: 4.5 });
    const sin = Math.sin(turn * Math.PI / 180);
    const duck = clamp(lift + .8 * pop);
    const wallTop = (side: number) => mix(4.933 + roofY + side * 6 * sin, 8.25 + side * 2 * sin, duck);
    set(leftWall, { d: `M6 ${f(wallTop(-1))}V21` });
    set(rightWall, { d: `M18 ${f(wallTop(1))}V21` });

    // The arch opens wide, taking the clock up with it even under downward gaze.
    const invite = cap(welcome + arch + .2 * near * look, 0, 1.15);
    const half = 2 + .85 * invite - .25 * hold;
    const crown = Math.max(13, 16 - 2.15 * invite - .65 * stretch + hold - .65 * clamp(y) * look + .55 * sag);
    const spring = crown + 2 + .35 * invite;
    set(door, { d: `M${f(12 + half)} 21V${f(spring)}A${pt(half, spring - crown)} 0 0 0 ${pt(12 - half, spring)}V21` });
    const tick = 9 - 1.65 * hop - .85 * invite + settle + .9 * sag + 1.2 * hold - 1.1 * bounce + 1.1 * y * look;
    set(clock, {
      cx: 12 + cap(1.25 * x * look - .07 * tilt, -1.25, 1.25),
      cy: cap(tick, 7.25 + roofY, crown - 5.7),
      r: 2 + .15 * near * look - .15 * hold,
    });

    // Each wing pivots about the tower, drops past home, then catches itself.
    const wing = (side: number, delay: number) => {
      const u = beat - delay;
      const sweep = play * (ramp(u, .34, .75) - .68 * pulse(u, .77, 1.03, 1.31) - ramp(u, 1.36, 1.76)
        - .53 * pulse(u, 1.57, 1.8, 2.01) + .55 * pulse(u, 1.91, 2.09, 2.34));
      return cap(sweep - .35 * sag + .85 * breathe + .23 * near * look + .22 * side * x * look - .28 * hold, -.6, 1.25);
    };
    const left = wing(-1, 0), right = wing(1, .24);
    const lx = 2 - .68 * left, rx = 22 + .68 * right;
    set(wings, {
      d: `M6 ${f(11 - left)}L${pt(lx + .48, 13.147 - 4 * left)}A1 1 0 0 0 ${pt(lx, 14.001 - 4 * left)}V19`
        + `A2 2 0 0 0 ${f(lx + 2)} 21H${f(rx - 2)}A2 2 0 0 0 ${f(rx)} 19V${f(14 - 4 * right)}`
        + `A1 1 0 0 0 ${pt(rx - .48, 13.147 - 4 * right)}L18 ${f(11 - right)}`,
    });
  };
};

// Passed the postal exam on the fourth try and wears the hat to work. It
// practises the throw: a dip, a toss, the board tilts and the tassel swings.
export const GraduationCap: Drawing = root => {
  const band = path(root, "");
  const board = path(root, "M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z");
  const tassel = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 1.9;

    const dip = pulse(beat, 0, .12, .26);
    const hop = pulse(beat, .2, .42, .72);
    const trail = pulse(beat, .28, .52, .82);
    const land = pulse(beat, .66, .78, .94);
    const tilt = 9 * pulse(beat, .28, .48, .78) - 6 * pulse(beat, .7, .86, 1.1)
      + 5 * pulse(beat, .99, 1.22, 1.45) - 3.5 * pulse(beat, 1.34, 1.53, 1.75) + 2 * pulse(beat, 1.66, 1.79, 1.9);
    const swing = 2.8 * pulse(beat, .32, .55, .82) - 1 * pulse(beat, .73, .9, 1.08)
      + 2.35 * pulse(beat, 1, 1.23, 1.5) - .8 * pulse(beat, 1.39, 1.55, 1.7) + 1.25 * pulse(beat, 1.62, 1.76, 1.9);
    const toss = go * pulse(click, 0, .16, .45);
    const follow = go * pulse(click, .08, .26, .55);
    const whip = go * (3 * pulse(click, .04, .21, .42) - pulse(click, .34, .5, .66)
      + 1.6 * pulse(click, .57, .73, .91) - .45 * pulse(click, .84, .92, 1));

    // Foreshorten the board as it banks left to give the pendulum room.
    const dx = cap(play * swing + whip + .7 * near * look - 1.55 * x * look, -.75, 3.2);
    const bank = clamp(dx / 3.2);
    const bx = .35 * x * look - 1.55 * bank;
    const by = play * (.8 * dip - 2 * hop + .55 * land) + 1.3 * hold - 2.2 * toss + .7 * y * look - .3 * near * look;
    const turn = play * tilt + 6 * x * look - 7 * toss + 2.5 * follow;
    const width = 1 - .12 * bank;
    pose(board, { x: bx, y: by, turn, sx: width, sy: 1, cx: 12, cy: 10 });
    const angle = turn * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
    const topX = 12 + bx + 10 * width * c, topY = 10 + by + 10 * width * s;
    const cord = 6 - 2 * hold + .6 * near * look;
    set(tassel, { d: `M${pt(topX, topY)}L${pt(Math.min(22.8, topX + dx), topY + Math.sqrt(cord * cord - dx * dx))}` });

    // Stitch the top to the moving board while the heavier hem trails below.
    const seam = (side: number) => pt(12 + bx + side * 6 * width * c - 2.5 * s, 10 + by + side * 6 * width * s + 2.5 * c);
    const hem = 16 + play * (.6 * dip - 1.3 * trail + .5 * land) + .65 * hold - 1.2 * follow + .3 * y * look;
    set(band, {
      d: `M${seam(-1)}L${pt(6 + bx, hem)}A6 3 0 0 0 ${pt(18 + bx, hem)}L${seam(1)}`,
    });
  };
};
