import { clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const pt = (x: number, y: number) => `${f(x)} ${f(y)}`;
const K = .5523;
// Identity above floor + width, then eases toward the floor without reaching it.
const soften = (v: number, floor: number, width: number) =>
  v >= floor + width ? v : floor + width * Math.exp((v - floor - width) / width);

type Frame = { x?: number; y?: number; turn?: number; sx?: number; sy?: number; cx?: number; cy?: number };
// Same matrix as `pose`, so computed endpoints stay glued to posed parts.
function at(px: number, py: number, { x = 0, y = 0, turn = 0, sx = 1, sy = sx, cx = 12, cy = 12 }: Frame): [number, number] {
  const r = turn * Math.PI / 180, cos = Math.cos(r), sin = Math.sin(r);
  const a = cos * sx, b = sin * sx, c = -sin * sy, d = cos * sy;
  return [a * (px - cx) + c * (py - cy) + cx + x, b * (px - cx) + d * (py - cy) + cy + y];
}

// A cutting of the windowsill fig. The side shoot creeps toward the lamp
// with its bud held high while the main stem leans the other way to balance.
export const GitBranch: Drawing = root => {
  const stem = path(root, "");
  const base = part(root, "circle", { cx: 6, cy: 18, r: 3 });
  const shoot = path(root, "");
  const bud = part(root, "circle", { cx: 18, cy: 6, r: 3 });

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.5;

    // A small dip toward the stem winds the shoot up before it reaches.
    const dip = play * pulse(beat, .03, .22, .5);
    const reach = play * pulse(beat, .28, .68, 1.3);
    const sway = play * pulse(beat, .5, 1.05, 1.6);
    const curl = play * pulse(beat, 1.2, 1.6, 2.15);
    // The nod is timed on a shifted clock so it bows across the loop seam and
    // hands straight into the next reach. It sits out the first lap's opening.
    const nod = play * ramp(t, 1, 1.5) * pulse((t + .6) % 2.5, .02, .42, .95);
    const nodBob = nod * wave(t, .32);
    const whip = go * pulse(click, 0, .14, .38);
    const back = go * pulse(click, .28, .46, .7);
    const bob = go * pulse(click, .12, .4, .95) * wave(click, .24);
    const quiver = go * pulse(click, .05, .3, .85) * wave(click, .13);
    // Positive turns swing the bud clockwise, toward a pointer on that side.
    const toward = .8 * y + .6 * x;
    const swell = 3 + .35 * near * look + .45 * reach - .3 * dip - .2 * curl + .15 * nod - .55 * hold + .45 * bob + .3 * whip;
    const sx = 1 + .05 * near * look + .06 * reach - .05 * curl - .2 * hold + .07 * whip;
    const low = .7 * hold;
    // The bud sits 15 units from the pivot at 36.87° above the stem line.
    // Limit how far the shoot swings up so the swelling bud keeps clear of
    // the top and right edges instead of being squeezed smaller.
    const reachUp = Math.min(1, (13.9 + low - swell) / (15 * sx));
    const reachOut = Math.min(1, (16.9 - swell) / (15 * sx));
    const lowest = (Math.asin(-reachUp) + Math.atan2(9, 12)) * 180 / Math.PI;
    const highest = (Math.atan2(9, 12) - Math.acos(reachOut)) * 180 / Math.PI;
    const wanted = 18 * toward * look + 10 * dip - 4 * reach + 4 * reach * (1 - wave(beat, .42, .1)) + 10 * curl + 9 * nod + 5 * nodBob + 16 * hold - 14 * whip + 5 * back;
    const frame = { turn: Math.min(highest, soften(wanted, lowest + 3, 3)), sx, cx: 6, cy: 15 };
    // Curl bows the shoot's middle up and in, as though it were coiling home.
    const bow = 1.6 * curl - 2.4 * reach + 1.4 * dip + 1.2 * hold - .8 * whip;
    const [c1x, c1y] = at(6 + .3 * bow, 10.03 - .4 * bow, frame);
    const [c2x, c2y] = at(10.03 - .6 * bow, 6 - .5 * bow, frame);
    const [ex, ey] = at(15, 6, frame);
    const [bx, by] = at(18, 6, frame);
    set(shoot, { d: `M6 ${f(15 + low)}C${pt(c1x, c1y + low)} ${pt(c2x, c2y + low)} ${pt(ex, ey + low)}` });
    // The travel limit already leaves room. This only guards rounding.
    set(bud, { cx: bx, cy: by + low, r: Math.max(2.2, Math.min(swell, by + low - 1.1, 22.9 - bx)) });

    const lean = -1.4 * x * look - 2.8 * sway + .6 * curl + 1.1 * quiver - .8 * whip + .5 * hold;
    set(stem, { d: `M6 ${f(15 + low)}Q6 ${f(9 + .5 * low)} ${pt(6 + lean, 3 + .4 * hold)}` });
    set(base, { cy: 18 + low });
  };
};

// Took dictation for a slow postmaster. The cursor line taps its foot, the
// prompt leans in to listen, then the line guesses a word and takes it back.
export const Terminal: Drawing = root => {
  const prompt = path(root, "");
  const line = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.7;

    const tap = play * (pulse(beat, .04, .11, .24) + pulse(beat, .26, .33, .48));
    const peek = play * pulse(beat, .4, .72, 1.1);
    const write = play * pulse(beat, .9, 1.16, 1.28);
    const snap = play * pulse(beat, 1.22, 1.32, 1.68);
    const open = go * pulse(click, 0, .16, .42);
    const draw = go * pulse(click, .08, .26, .5);
    const tapBack = go * pulse(click, .46, .58, .8);
    const settle = go * pulse(click, .62, .78, 1);

    const shove = 1.7 * hold + .9 * peek - .5 * snap + .6 * near * look - .5 * open;
    const tipX = 10 + shove + 1.3 * x * look + .5 * write;
    const tipY = 11 + 1.6 * y * look - .9 * peek;
    const spread = 6 - 1.5 * hold + 1.7 * open - .6 * settle + .25 * near * look;
    const armX = 4 + .9 * shove;
    set(prompt, { d: `M${pt(armX, tipY + spread)}L${pt(tipX, tipY)}L${pt(armX, tipY - spread)}` });

    // The end nearest the pointer lifts, as if the line were listening for it.
    const ly = 19 + .8 * y * look + .9 * tap + .9 * tapBack;
    const left = ly - 1.4 * clamp(-x) * look - .5 * clamp(-y) * look - .3 * near * look;
    const right = ly - 1.4 * clamp(x) * look - .5 * clamp(-y) * look;
    const start = 12 + 3.6 * hold + .6 * snap;
    const end = 20 + 2.6 * write - 3 * snap + 2.7 * draw - .4 * settle - .4 * hold;
    set(line, { d: `M${pt(start, left)}L${pt(Math.max(start + .2, end), right)}` });
  };
};

// Two retired bookends still holding the space of a shelf that was sold.
// One steps out for a book that isn't coming, the other matches, they peek.
export const Code: Drawing = root => {
  const left = path(root, "");
  const right = path(root, "");
  // Side -1 is the left bracket. Positions are measured inward from its edge.
  const bracket = (node: SVGPathElement, side: number, tip: number, arm: number, h: number, ty: number, ay: number) => {
    const X = (u: number) => side < 0 ? u : 24 - u;
    set(node, { d: `M${pt(X(arm), ay - h)}L${pt(X(Math.max(1.2, tip)), ty)}L${pt(X(arm), ay + h)}` });
  };

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.2;

    const sides = [-1, 1].map(side => {
      const lead = side < 0;
      const out = play * (lead ? pulse(beat, .04, .3, .7) : pulse(beat, .2, .46, .86));
      const peek = play * (lead ? pulse(beat, 1.12, 1.36, 1.72) : pulse(beat, .78, 1.02, 1.38));
      const sway = play * pulse(beat, lead ? 1.62 : 1.72, lead ? 1.86 : 1.96, 2.2);
      const fling = go * (lead ? pulse(click, 0, .13, .38) : pulse(click, .08, .22, .48));
      const rebound = go * (lead ? pulse(click, .34, .48, .7) : pulse(click, .46, .6, .84));
      // Toward is positive on the pointer's side. Both brackets drift with it.
      const toward = side * x;
      const shift = .9 * toward * look - .3 * clamp(toward) * look;
      const tip = 2 - .7 * out + 1.9 * peek - .4 * sway + 2.4 * hold - .8 * fling + .8 * rebound - shift - .3 * near * look;
      const arm = 8 - 1.7 * out + 1.6 * peek - .5 * sway + 2 * hold - 1.2 * fling + .6 * rebound - shift;
      const h = 6 + .6 * out - .9 * peek + 1.4 * clamp(toward) * look + .3 * near * look + .4 * hold - .8 * fling + .3 * rebound;
      return { side, tip, arm, h, ty: 12 + 1.5 * y * look - 1.3 * peek + .7 * sway, ay: 12 + .5 * y * look - .3 * peek };
    });
    bracket(left, -1, sides[0].tip, sides[0].arm, sides[0].h, sides[0].ty, sides[0].ay);
    bracket(right, 1, sides[1].tip, sides[1].arm, sides[1].h, sides[1].ty, sides[1].ay);
  };
};

// Keeper of a very small family tree. The lid lifts and the newest twig
// stretches out of the corner, far bud first, to be admired, then tucked away.
export const FolderGit2: Drawing = root => {
  const folder = part(root, "g");
  const sides = path(folder, "");
  const lid = path(folder, "M2 8V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2");
  const tree = part(root, "g");
  const trunk = path(tree, "M13 14v8");
  const node = part(tree, "circle", { cx: 13, cy: 12, r: 2 });
  const twig = path(tree, "");
  const bud = part(tree, "circle", { cx: 20, cy: 19, r: 2 });

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.3;

    const lift = play * pulse(beat, .04, .28, 1.05);
    const shut = play * pulse(beat, 1.05, 1.16, 1.34);
    const admire = play * pulse(beat, .7, 1, 1.5) * wave(t, .3);
    const lead = play * pulse(beat, .14, .44, 1.1);
    const stretch = play * pulse(beat, .26, .6, 1.3);
    const tuck = play * pulse(beat, 1.3, 1.55, 2.3);
    const fold = play * (pulse(beat, 1.62, 1.8, 2.02) - .6 * pulse(beat, 1.92, 2.08, 2.3));
    const pop = go * pulse(click, 0, .14, .42);
    const spring = go * pulse(click, .06, .24, .55);
    const wag = go * pulse(click, .2, .45, .95) * wave(click, .2);
    const rock = go * (pulse(click, .26, .42, .62) - .6 * pulse(click, .52, .68, .88));

    // Right lift hinges at the left corner and left lift at the right one.
    const rightLift = 10 * lift + 9 * clamp(x) * look + 4 * clamp(-y) * look + 2 * near * look + 13 * pop - 2.5 * shut - 1.5 * tuck + 3 * fold;
    const leftLift = 9 * clamp(-x) * look + 4 * clamp(-y) * look;
    // When both corners lift, the walls reach up to the lower hinge.
    const rise = 20 * Math.sin(Math.min(leftLift, rightLift) * Math.PI / 180);
    pose(lid, { turn: leftLift - rightLift, cx: leftLift > rightLift ? 22 : 2, cy: 8, y: -rise });
    pose(folder, { sy: 1 - .13 * hold, sx: 1 + .03 * hold, turn: 3 * rock, cx: 12, cy: 20 });

    // The twig leans toward the pointer around the node where it buds.
    const lean = 15 * (.81 * y - .58 * x) * look;
    const grow = (s: number) => ({
      turn: Math.max(-26, lean - 14 * s) + 9 * admire + 6 * tuck + 7 * hold - 10 * pop + 9 * wag, cx: 13, cy: 14,
      sx: 1 + .05 * near * look + .16 * s - .1 * tuck - .17 * hold + .12 * spring,
    });
    // Pull a frame in along its own ray, just enough that a bud of radius r
    // centred where (20, 19) lands keeps clear of the right and bottom edges.
    const r = 2 + .2 * spring + .25 * stretch;
    const fit = (frame: ReturnType<typeof grow>) => {
      const [px, py] = at(20, 19, frame);
      const room = Math.min(1, (9.9 - r) / Math.max(.01, px - 13), (8.9 - r) / Math.max(.01, py - 14));
      return { ...frame, sx: frame.sx * room };
    };
    const arc = fit(grow(stretch)), tip = fit(grow(lead));
    const [bx, by] = at(20, 19, tip);
    // The open corner draws up just ahead of the rising bud.
    const edge = Math.min(13, by - r - 2.8 - .55 * rock);
    set(sides, { d: `M9 20H4a2 2 0 0 1-2-2V${8 - rise}M22 ${8 - rise}V${edge}` });
    const [c1x, c1y] = at(15.24, 19, arc), [c2x, c2y] = at(13, 16.76, arc);
    // The twig meets the rim of the bud on the side facing its first bend.
    const toBend = Math.hypot(c1x - bx, c1y - by) || 1;
    const ax = bx + r * (c1x - bx) / toBend, ay = by + r * (c1y - by) / toBend;
    set(twig, { d: `M${pt(ax, ay)}C${pt(c1x, c1y)} ${pt(c2x, c2y)} 13 14` });
    set(bud, { cx: bx, cy: by, r });
    const top = 12 - 1.3 * stretch + .4 * tuck - .9 * fold - .4 * spring;
    set(node, { cy: top });
    set(trunk, { d: `M13 ${top + 2}V22` });
    pose(tree, { y: .9 * hold, x: .4 * x * look - .5 * hold });
  };
};

// Two shelves stacked since the office opened. They talk by lamp: a long
// wink from the top, two short ones back, then the top shelf laughs.
export const Server: Drawing = root => {
  const top = part(root, "g");
  part(top, "rect", { width: 20, height: 8, x: 2, y: 2, rx: 2, ry: 2 });
  const topLamp = path(top, "");
  const low = part(root, "g");
  part(low, "rect", { width: 20, height: 8, x: 2, y: 14, rx: 2, ry: 2 });
  const lowLamp = path(low, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.4;

    const wink = play * pulse(beat, .04, .36, .82);
    const answer = play * (pulse(beat, .78, .87, 1) + pulse(beat, 1, 1.09, 1.24));
    const laugh = play * pulse(beat, 1.2, 1.46, 1.88);
    const giggle = laugh * wave(t, .16);
    const bounce = play * (pulse(beat, 1.5, 1.7, 1.96) - .8 * pulse(beat, 1.9, 2.08, 2.36));
    const blink = play * pulse(beat, 2.02, 2.16, 2.36);
    const apart = go * pulse(click, 0, .15, .42);
    const settle = go * pulse(click, .42, .58, .8);
    const dashTop = go * pulse(click, .06, .22, .48);
    const dashLow = go * pulse(click, .2, .36, .62);

    // The wink screws up the whole top shelf, and the bottom leans up to watch.
    pose(top, { y: .45 * y * look - .35 * near * look + .75 * hold - 1.2 * laugh + .25 * giggle - .9 * apart + .3 * settle + .5 * wink,
      turn: -3.5 * wink + 2 * giggle, cx: 4, cy: 6 });
    pose(low, { y: .45 * y * look + .2 * near * look - .75 * hold + .9 * bounce + .9 * apart - .3 * settle - .45 * wink + .3 * answer,
      turn: 2 * answer, cx: 4, cy: 18 });
    // Lamps slide toward the pointer. The left end is close to the wall, so
    // they travel less that way. The top lamp is keener and goes further.
    const slide = (keen: number) => (x > 0 ? 5 * x : 1.3 * x) * keen * look;
    const lamp = (node: SVGPathElement, cy: number, keen: number, dash: number) => {
      const from = Math.max(4.4, 6 + slide(keen));
      const len = Math.min(dash + .6 * near * look * keen, 19.6 - from);
      set(node, { d: `M${pt(from, cy + .9 * y * look * keen)}h${f(.01 + len)}` });
    };
    lamp(topLamp, 6, 1, 4.2 * wink + 1.2 * laugh + 1.6 * blink + 4 * dashTop);
    lamp(lowLamp, 18, .75, 2.4 * answer + 4 * dashLow);
  };
};

// Does the nightly sums on twelve legs, counting clockwise from the top
// left. Thirteen is the difficulty: the core shrinks to think, then pops.
export const Cpu: Drawing = root => {
  part(root, "rect", { x: 4, y: 4, width: 16, height: 16, rx: 2 });
  const core = part(root, "rect", { x: 8, y: 8, width: 8, height: 8, rx: 1 });
  const legs = path(root, "");
  const order: [number, number, number, number][] = [];
  for (const p of [7, 12, 17]) order.push([p, 4, 0, -1]);
  for (const p of [7, 12, 17]) order.push([20, p, 1, 0]);
  for (const p of [17, 12, 7]) order.push([p, 20, 0, 1]);
  for (const p of [17, 12, 7]) order.push([4, p, -1, 0]);

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2;

    const think = play * pulse(beat, 1.04, 1.42, 1.7);
    const pop = play * pulse(beat, 1.62, 1.72, 1.98);
    const swell = go * pulse(click, 0, .16, .46);
    let d = "", lookX = 0, lookY = 0;
    order.forEach(([bx, by, nx, ny], k) => {
      const tap = play * pulse(beat, .04 + .085 * k, .12 + .085 * k, .28 + .085 * k);
      const ripple = go * pulse(click, .02 + .026 * k, .1 + .026 * k, .3 + .026 * k);
      const settle = go * pulse(click, .5 + .02 * k, .58 + .02 * k, .72 + .02 * k);
      const reach = clamp(nx * x + ny * y) * look;
      // The core glances at whichever leg is counting.
      lookX += (bx - 12) * tap * .13;
      lookY += (by - 12) * tap * .13;
      const len = 2 + .85 * tap + .7 * pop - .25 * think + .8 * reach + .2 * near * look - 1.35 * hold + .85 * ripple - .35 * settle;
      d += `M${pt(bx, by)}L${pt(bx + nx * len, by + ny * len)}`;
    });
    set(legs, { d });
    const s = 1 - .42 * think + .18 * pop - .28 * hold + .18 * swell;
    const turn = 6 * pop - 4 * think;
    // Gaze and counting share one budget: the core's turned half-width plus
    // its stroke must leave about a unit of daylight inside the frame's stroke.
    const half = 4 * s * (Math.abs(Math.cos(turn * Math.PI / 180)) + Math.abs(Math.sin(turn * Math.PI / 180)));
    const room = Math.max(0, 5.1 - half);
    // Nearly linear inside the budget so small counting glances stay visible.
    const keep = (v: number) => v / (1 + (Math.abs(v) / Math.max(.01, room)) ** 4) ** .25;
    pose(core, { sx: s, x: keep(x * look + lookX), y: keep(y * look + lookY), turn });
  };
};

// Old parcel tongs that still hold the size of whatever came last. Wide for
// the cello, then small for the cat, left arm first, held a little longer.
export const Braces: Drawing = root => {
  const left = path(root, "");
  const right = path(root, "");
  // Stem s, middle point p, hook end reach e and top/bottom y, left-handed.
  const brace = (node: SVGPathElement, mirror: boolean, s: number, p: number, e: number, top: number, bot: number, mid: number) => {
    const X = (u: number) => f(mirror ? 24 - u : u);
    const q = (s - p) * K;
    set(node, {
      d: `M${X(s + 3 + e)} ${f(top)}H${X(s + 2)}C${X(s + .895)} ${f(top)} ${X(s)} ${f(top + .895)} ${X(s)} ${f(top + 2)}`
        + `V${f(mid - 2)}C${X(s)} ${f(mid - .895)} ${X(p + q)} ${f(mid)} ${X(p)} ${f(mid)}`
        + `C${X(p + q)} ${f(mid)} ${X(s)} ${f(mid + .895)} ${X(s)} ${f(mid + 2)}`
        + `V${f(bot - 2)}C${X(s)} ${f(bot - .9)} ${X(s + .9)} ${f(bot)} ${X(s + 2)} ${f(bot)}H${X(s + 3 + e)}`,
    });
  };

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.5;

    const wide = play * pulse(beat, .04, .38, .84);
    [left, right].forEach((node, i) => {
      const late = .13 * i;
      const small = play * (ramp(beat, .74 + late, 1.04 + late) - ramp(beat, 1.62 + late, 2.04 + late));
      // The hooks give one last measuring reach that ends exactly on the wrap.
      const measure = play * pulse(beat, 1.94 + .08 * i, 2.16 + .1 * i, 2.5);
      const grip = play * pulse(beat, 1.1 + late, 1.3 + late, 1.6 + late);
      const spring = go * pulse(click, .08 * i, .13 + .08 * i, .4 + .08 * i);
      const settle = go * pulse(click, .36 + .1 * i, .5 + .1 * i, .72 + .1 * i);
      const flick = go * pulse(click, .1 + .06 * i, .24 + .06 * i, .5 + .06 * i);
      // Positive toward means this brace is on the pointer's side.
      const toward = (i ? x : -x);
      const s = 5 - 1.2 * wide + 1.7 * small - .6 * measure + 2.2 * hold - 1.1 * spring + .4 * settle - .5 * toward * look;
      // Squeezed braces keep a real cusp so they never read as square brackets.
      const poke = 2 + .7 * wide - .5 * small + .7 * measure - .5 * hold + .9 * spring
        + 1.3 * clamp(toward) * look + .5 * clamp(-toward) * look + .3 * near * look + .9 * Math.abs(y) * look;
      const p = Math.max(1.1, s - poke);
      const squeeze = 1.3 * small;
      brace(node, i === 1, s + .5 * grip, p, .9 * flick + .9 * grip + 1.4 * measure - .4 * hold, 3 + squeeze + .5 * clamp(y) * look, 21 - squeeze - .5 * clamp(-y) * look, 12 + 1.6 * y * look);
    });
  };
};

// Lives behind the stamp drawer and would rather be taken for a button. The
// feelers part, six legs paddle a step, then it freezes. One feeler forgets.
export const Bug: Drawing = root => {
  const body = part(root, "g");
  path(body, "M12 20v-9");
  path(body, "M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z");
  path(body, "M9 7.13V6a3 3 0 1 1 6 0v1.13");
  const feelerR = path(body, "M14.12 3.88 16 2");
  const feelerL = path(body, "m8 2 1.88 1.88");
  // Attach point, side and tripod group (alternate legs paddle together).
  const legs = ([
    ["M21 5a4 4 0 0 1-3.55 3.97", 17.45, 8.97, 1, 1, 0],
    ["M22 13h-4", 18, 13, 1, 0, 1],
    ["M21 21a4 4 0 0 0-3.81-4", 17.19, 17, 1, 1, 2],
    ["M3 5a4 4 0 0 0 3.55 3.97", 6.55, 8.97, -1, 0, 0],
    ["M6 13H2", 6, 13, -1, 1, 1],
    ["M3 21a4 4 0 0 1 3.81-4", 6.81, 17, -1, 0, 2],
  ] as const).map(([d, cx, cy, side, group, row]) => ({ node: path(root, d), cx, cy, side, group, row }));

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.5;

    const part_ = play * pulse(beat, 0, .1, .32);
    const gait = play * pulse(beat, .04, .36, .92);
    const paddle = gait * wave(beat, .3);
    const scuttle = play * pulse(beat, .06, .5, 1.02);
    const freeze = play * pulse(beat, .88, 1.02, 1.36);
    // Nobody noticed. The legs let out their breath, front pair first.
    const relief = (row: number) => play * pulse(beat, 1.12 + .06 * row, 1.3 + .04 * row, 1.5);
    // The right feeler forgets to freeze. It twitches, then makes one slow
    // sweep timed on a shifted clock so it peaks at the wrap and folds into
    // the next parting. The sweep sits out the first lap's opening.
    const forgot = freeze * wave(t, .17);
    const sweep = play * ramp(t, .9, 1.1) * pulse((t + .4) % 1.5, .02, .4, .76);
    const jump = go * pulse(click, 0, .15, .4);
    const fling = go * pulse(click, .02, .16, .44);

    // The body edges away from the pointer while the feelers turn to it.
    pose(body, {
      x: -.7 * x * look + .8 * scuttle, y: -.8 * y * look - .3 * near * look - .7 * jump + .35 * freeze,
      sx: 1 + .05 * hold, sy: 1 - .1 * hold, cx: 12, cy: 20,
    });
    const swing = 22 * x * look;
    const lift = 26 * y * look;
    pose(feelerR, { turn: swing + lift + 18 * part_ + 30 * hold - 16 * fling + 34 * forgot - 64 * sweep - 6 * near * look, cx: 14.12, cy: 3.88 });
    pose(feelerL, { turn: swing - lift - 18 * part_ - 30 * hold + 16 * fling + 6 * near * look, cx: 9.88, cy: 3.88 });
    for (const leg of legs) {
      const stroke = (leg.group ? 1 : -1) * paddle;
      const splay = go * pulse(click, .02, .14, .36 + .1 * leg.row);
      const settle = go * pulse(click, .36 + .1 * leg.row, .48 + .1 * leg.row, .66 + .1 * leg.row);
      pose(leg.node, {
        x: -.4 * x * look + .5 * scuttle, y: -.5 * y * look - .5 * jump + .4 * hold,
        turn: 16 * stroke * leg.side + 8 * settle * leg.side * (leg.row - 1) - 14 * relief(leg.row) * leg.side * (leg.row - 1) + 3 * near * look * leg.side * (leg.row - 1),
        // Legs on the pointer's end reach for it and the far legs brace short.
        sx: 1 - .38 * hold + .16 * splay - .14 * freeze + .12 * relief(leg.row) + .16 * y * look * (leg.row - 1), cx: leg.cx, cy: leg.cy,
      });
    }
  };
};

// Tightened every bolt in the building in its first week, biscuit tin
// included. The jaw stays seated on its bolt and bites while the handle
// hauls down, ratchets back in two clicks, then hauls again to be sure.
export const Wrench: Drawing = root => {
  const tool = path(root, "");
  // Lucide's wrench in absolute points. The head ring and both necks sit on
  // a circle of radius 6 around (16, 8), so turning any of them about that
  // centre keeps the head arcs exact.
  const head = { cx: 16, cy: 8 };
  const seat = [[14.7, 6.3], [14.7, 7.7], [16.3, 9.3], [17.7, 9.3]] as const;
  const lowLip = [[20.806, 6.195], [21.126, 5.873], [21.669, 5.975], [21.789, 6.413]] as const;
  const highLip = [[17.588, 2.211], [18.026, 2.331], [18.128, 2.873], [17.807, 3.195]] as const;
  const neck = [[13.53, 13.47], [10.531, 10.47]] as const;
  const end = [[5.62, 21.38], [2.621, 18.38]] as const;
  // Cap centre relative to the head centre, split into neck and shaft parts.
  const toNeck = [-3.97, 3.97], shaft = [-7.91, 7.91];
  const spin = (p: readonly [number, number], turn: number) => at(p[0], p[1], { turn, ...head });

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.9;

    // Down is a negative handle turn. Each ratchet click is a short snap back.
    const crank = play * (-13 * ramp(beat, .04, .36) + 4.8 * ramp(beat, .5, .57) + 4.8 * ramp(beat, .74, .81)
      - 11.5 * ramp(beat, .98, 1.26) + 14.9 * ramp(beat, 1.42, 1.84));
    const tick = play * (pulse(beat, .5, .55, .66) + pulse(beat, .74, .79, .9));
    // The jaw bites on each haul and lets go to look around on the return.
    const bite = play * (pulse(beat, .02, .2, .46) + pulse(beat, .94, 1.1, 1.36));
    const peer = play * pulse(beat, 1.4, 1.62, 1.9);
    const snap = go * pulse(click, 0, .14, .4);
    const shake = go * pulse(click, .22, .42, .86) * wave(click, .14);
    const gape = go * pulse(click, 0, .1, .5);

    // The mouth faces up and right. Positive hunt turns it clockwise, toward
    // a pointer below or to the right, and near alone opens it a little.
    const hunt = (11 * .707 * (x + y) - 4 * near) * look + 3 * tick - 4 * hold - 5 * snap;
    const open = 9 * near * look + 5 * clamp(.707 * (x - y)) * look - 7 * bite + 7 * peer - 5 * hold + 14 * gape;
    // Free swing stays above -14 so a press only ever deepens it to -20.
    const swing = soften(crank + .5 * hunt + 13 * snap + 5 * shake, -14, 3) * go - 20 * hold;
    const shift = { x: .4 * x * look - .2 * tick, y: .4 * y * look + .2 * tick };

    // The shaft foreshortens just enough to keep its rounded end in frame.
    const reach = Math.max(Math.sin((135 + swing) * Math.PI / 180), -Math.cos((135 + swing) * Math.PI / 180));
    const fits = (12.6 - Math.max(shift.y, -shift.x)) / reach;
    const length = Math.min(1 - .04 * hold, (fits - Math.hypot(toNeck[0], toNeck[1])) / Math.hypot(shaft[0], shaft[1]));

    const move = ([px, py]: readonly [number, number] | [number, number]) => pt(px + shift.x, py + shift.y);
    const seatAt = seat.map(p => spin(p, hunt));
    const low = lowLip.map(p => spin(p, hunt + open));
    const high = highLip.map(p => spin(p, hunt - open));
    const necks = neck.map(p => spin(p, swing));
    const ends = end.map(([px, py], i) => {
      const [nx, ny] = neck[i];
      return spin([nx + length * (px - nx), ny + length * (py - ny)], swing);
    });
    set(tool, {
      d: `M${move(seatAt[0])}A1 1 0 0 0 ${move(seatAt[1])}L${move(seatAt[2])}A1 1 0 0 0 ${move(seatAt[3])}`
        + `L${move(low[0])}C${move(low[1])} ${move(low[2])} ${move(low[3])}A6 6 0 0 1 ${move(necks[0])}`
        + `L${move(ends[0])}A1 1 0 0 1 ${move(ends[1])}L${move(necks[1])}`
        + `A6 6 0 0 1 ${move(high[0])}C${move(high[1])} ${move(high[2])} ${move(high[3])}Z`,
    });
  };
};

// Two pigeonholes joined by old pneumatic tube. A note goes in the top with
// a thump, swings the bend wide, lands below with a hop, and top wants more.
export const Workflow: Drawing = root => {
  const top = part(root, "rect", { width: 8, height: 8, x: 3, y: 3, rx: 2 });
  const pipe = path(root, "");
  const low = part(root, "rect", { width: 8, height: 8, x: 13, y: 13, rx: 2 });

  return ({ x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.1;

    const squash = play * pulse(beat, .04, .28, .6);
    const swing = play * pulse(beat, .28, .64, 1.08);
    const hop = play * pulse(beat, .84, 1.04, 1.26);
    const land = play * pulse(beat, 1.2, 1.3, 1.5);
    const spring = play * pulse(beat, 1.14, 1.4, 1.78);
    const settle = play * pulse(beat, 1.6, 1.8, 2.06);
    const after = play * pulse(beat, 1.66, 1.82, 2.02);
    const pop = go * pulse(click, 0, .15, .4);
    const taut = go * pulse(click, .04, .18, .44);
    const bounce = go * (pulse(click, .32, .43, .56) + .5 * pulse(click, .58, .68, .8));

    // The box on the pointer's side tips toward it the most.
    const upper = clamp(-(x + y) * .707), lower = clamp((x + y) * .707);
    const topFrame = {
      x: x * look * (.3 + .6 * upper) + .55 * hold - .7 * pop, y: y * look * (.3 + .6 * upper) + .8 * squash - .5 * spring + .55 * hold - .7 * pop + .2 * settle,
      turn: 10 * x * look * (.3 + .7 * upper) + 5 * settle, sx: 1 + .1 * squash - .05 * spring, sy: 1 - .24 * squash + .1 * spring - .12 * settle, cx: 7, cy: 11,
    };
    const lowFrame = {
      x: x * look * (.3 + .6 * lower) - .55 * hold + .6 * pop, y: y * look * (.3 + .6 * lower) - 1.4 * hop - .6 * after - .55 * hold + .6 * pop - .9 * bounce,
      turn: 10 * x * look * (.3 + .7 * lower), sx: 1 + .1 * land, sy: 1 - .14 * land + .06 * hop, cx: 17, cy: 21,
    };
    pose(top, topFrame);
    pose(low, lowFrame);

    const [sx, sy] = at(7, 11, topFrame);
    const [ex, ey] = at(13, 17, lowFrame);
    // The bend swings out with the note and pulls nearly straight on release.
    let kx = 7 - 1.6 * swing + .7 * x * look + .8 * hold, ky = 17 + 1.2 * swing + .7 * y * look - .8 * hold;
    kx += (((sx + ex) / 2) - kx) * .55 * taut;
    ky += (((sy + ey) / 2) - ky) * .55 * taut;
    const r = Math.max(.4, 2 + 1.1 * swing - 1.3 * hold);
    const bend = (px: number, py: number) => {
      const len = Math.hypot(px - kx, py - ky) || 1, u = Math.min(r, .9 * len) / len;
      return [kx + (px - kx) * u, ky + (py - ky) * u];
    };
    const [ax, ay] = bend(sx, sy), [bx, by] = bend(ex, ey);
    set(pipe, {
      d: `M${pt(sx, sy)}L${pt(ax, ay)}C${pt(ax + (kx - ax) * K, ay + (ky - ay) * K)} ${pt(bx + (kx - bx) * K, by + (ky - by) * K)} ${pt(bx, by)}L${pt(ex, ey)}`,
    });
  };
};
