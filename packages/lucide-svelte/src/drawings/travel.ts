import { clamp, mix, part, path, pose, pulse, set, wave, type Drawing } from "../runtime/art.js";
import { weightedLine } from "../runtime/pen.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const pt = (x: number, y: number) => `${f(x)} ${f(y)}`;
const rad = Math.PI / 180;
const root2 = Math.SQRT2;

// A pulse on a looping beat that may run past the period and finish at the start.
const loop = (beat: number, period: number, start: number, peak: number, end: number) =>
  pulse(beat, start, peak, end) + pulse(beat + period, start, peak, end);

// Shared performance weights: pressure takes over, a fresh release briefly quiets the loop.
const cue = (hold: number, click: number, over: number) => {
  const go = 1 - hold;
  const free = go * (1 - .8 * pulse(click, 0, .22, .7));
  return { go, look: free * (1 - .3 * over), play: over * free };
};

type Segment = [string, ...number[]];
// Rebuilds an absolute path through a warp; arcs keep their radii and flags.
const trace = (segments: Segment[], warp: (x: number, y: number) => [number, number]) => segments.map(([cmd, ...n]) => {
  const head = cmd === "A" ? n.slice(0, 5) : [];
  const points = cmd === "A" ? n.slice(5) : n;
  const moved: number[] = [];
  for (let i = 0; i < points.length; i += 2) moved.push(...warp(points[i], points[i + 1]));
  return cmd + [...head, ...moved].map(f).join(" ");
}).join("");

// Map is proud to be consulted: its three panels unfold one after another,
// each crease lifting and rippling, then the sheet lies flat again.
export const Map: Drawing = root => {
  const sheet: Segment[] = [["M", 14.106, 5.553], ["A", 2, 2, 0, 0, 0, 15.894, 5.553], ["L", 19.553, 3.723], ["A", 1, 1, 0, 0, 1, 21, 4.619], ["L", 21, 17.383],
    ["A", 1, 1, 0, 0, 1, 20.447, 18.277], ["L", 15.894, 20.554], ["A", 2, 2, 0, 0, 1, 14.106, 20.554], ["L", 9.894, 18.448], ["A", 2, 2, 0, 0, 0, 8.106, 18.448],
    ["L", 4.447, 20.278], ["A", 1, 1, 0, 0, 1, 3, 19.381], ["L", 3, 6.618], ["A", 1, 1, 0, 0, 1, 3.553, 5.724], ["L", 8.106, 3.447], ["A", 2, 2, 0, 0, 1, 9.894, 3.447], ["Z"]];
  const outline = path(root, "");
  const rightCrease = path(root, "M15 5.764v15");
  const leftCrease = path(root, "M9 3.236v15");
  const knots = [3, 9, 15, 21];

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = cue(hold, click, over);
    const beat = t % 2.4;
    const swing = loop(beat, 2.4, 0, .28, .7) - .35 * loop(beat, 2.4, .6, .78, 1);
    const lift = loop(beat, 2.4, .3, .6, 1.1) - .3 * loop(beat, 2.4, 1, 1.15, 1.35);
    const flap = loop(beat, 2.4, .65, .95, 1.4) - .45 * loop(beat, 2.4, 1.3, 1.48, 1.7) + .2 * loop(beat, 2.4, 1.62, 1.76, 1.95);
    // The whole sheet settles with one last ripple that runs into the next unfolding.
    const settle = loop(beat, 2.4, 1.47, 1.78, 2.18) - .85 * loop(beat, 2.4, 2.02, 2.31, 2.62);
    const fold = loop(beat, 2.4, 1.7, 2.03, 2.45);
    const shiver = go * .45 * pulse(click, .4, .58, 1) * wave(click, .12);
    // Gaze: the panel on your side hinges up; the far panel stays flat.
    const mine = clamp(-1.4 * x), theirs = clamp(1.4 * x);
    const free = [
      [play * (1.6 * swing + 1.75 * fold) + look * 1.5 * mine, play * (-1.4 * swing + .5 * settle) - look * 1.3 * mine + look * .9 * y],
      [play * (.3 * swing + .95 * settle), play * (-1.1 * lift - 1.45 * settle) - .5 * near * look + look * .7 * y],
      [-play * (.3 * flap + .95 * settle), play * (-lift - .9 * flap + 1.45 * settle) - .5 * near * look + look * .7 * y],
      [-play * (1.6 * flap + 1.7 * fold) - look * 1.5 * theirs, play * (-1.4 * flap - .5 * settle) - look * 1.3 * theirs + look * .9 * y],
    ];
    const pinched = [[3.4, -.7], [1.3, .3], [-1.3, .3], [-3.4, -.7]];
    const snap = [pulse(click, 0, .1, .3), pulse(click, .1, .22, .42), pulse(click, .2, .32, .55), pulse(click, .3, .42, .66)];
    const moves = free.map(([dx, dy], i) => [
      mix(dx, pinched[i][0], hold) + go * (i < 2 ? -1 : 1) * (i % 3 ? 1.35 : 1.9) * snap[i],
      mix(dy, pinched[i][1], hold) + go * (i % 2 ? -1 : 1) * snap[i] + shiver * (i % 2 ? -1 : 1),
    ]);
    const warp = (px: number, py: number): [number, number] => {
      const k = Math.min(2, Math.max(0, Math.floor((px - 3) / 6)));
      const u = clamp((px - knots[k]) / 6);
      return [px + mix(moves[k][0], moves[k + 1][0], u), py + mix(moves[k][1], moves[k + 1][1], u)];
    };
    set(outline, { d: trace(sheet, warp) });
    const crease = (node: SVGElement, cx: number, top: number, bend: number) => {
      const [ax, ay] = warp(cx, top), [bx, by] = warp(cx, top + 15);
      set(node, { d: `M${pt(ax, ay)}Q${pt((ax + bx) / 2 + bend, (ay + by) / 2)} ${pt(bx, by)}` });
    };
    crease(leftCrease, 9, 3.236, play * (1.4 * lift * wave(beat, .6) - 1.8 * settle) - 1.2 * hold);
    crease(rightCrease, 15, 5.764, play * (-1.4 * flap * wave(beat, .6, .25) + 1.8 * settle) + 1.2 * hold);
  };
};

// Route takes the long way on purpose: the start ring sets off, a ripple
// runs down both bends, and the end ring hops as it skids in.
export const Route: Drawing = root => {
  const line = path(root, "");
  const end = part(root, "circle", { cx: 18, cy: 19, r: 3 });
  const start = part(root, "circle", { cx: 6, cy: 5, r: 3 });

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = cue(hold, click, over);
    const beat = t % 2.5;
    const nudge = loop(beat, 2.5, 0, .18, .5) - .4 * loop(beat, 2.5, .42, .58, .8) - 1.15 * loop(beat, 2.5, 2.01, 2.34, 2.64);
    const rippleRight = loop(beat, 2.5, .3, .55, .95) - .3 * loop(beat, 2.5, .85, 1, 1.2) + loop(beat, 2.5, 1.87, 2.16, 2.55);
    const rippleLeft = loop(beat, 2.5, .62, .88, 1.3) - .3 * loop(beat, 2.5, 1.2, 1.35, 1.55) + loop(beat, 2.5, 1.52, 1.8, 2.17);
    const hop = loop(beat, 2.5, 1.2, 1.42, 1.66) + .4 * loop(beat, 2.5, 1.66, 1.8, 1.98);
    const skid = loop(beat, 2.5, 1.15, 1.45, 1.95);
    const whip = go * pulse(click, 0, .12, .36), whipLow = go * pulse(click, .12, .26, .5);
    const bounce = go * (pulse(click, .3, .42, .58) + .45 * pulse(click, .6, .7, .84));

    const startX = mix(play * 1.3 * nudge + look * (1 * x + .4 * near), 1.3, hold) - .6 * whip;
    const startY = mix(look * y - play * .78 * nudge, 1.65, hold) - .5 * whip;
    const endX = mix(play * .9 * skid + look * .5 * x, -1.3, hold);
    const endY = mix(-play * 1.95 * hop + look * .5 * y, -1.65, hold) - 1.8 * bounce;
    const top = 5 + startY, bottom = 19 + endY;
    // Split the available clearance between the rings as they hop or coil in.
    const radius = 3 - .55 * hold;
    const room = Math.min(radius + 2.95, (bottom - top) / 2);
    const middle = Math.max(top + room, Math.min(bottom - room, 12 + play * 1.45 * (rippleRight - rippleLeft)));
    const right = mix(17.5 + play * .6 * rippleRight, 16.5, hold) + .8 * whip;
    const left = mix(6.5 - play * .6 * rippleLeft, 7.5, hold) - .8 * whipLow;
    // Near tightens the first bend; a press coils both bends like a spring.
    const bendRight = mix(3.5 + play * 1.2 * rippleRight - .7 * near * look, 2.2, hold) + 1.2 * whip;
    const bendLeft = mix(3.5 + play * 1.2 * rippleLeft, 2.2, hold) + 1.2 * whipLow;
    set(line, { d: `M${pt(6 + radius + startX, top)}H${f(right)}A${f(bendRight)} ${f((middle - top) / 2)} 0 0 1 ${pt(right, middle)}H${f(left)}A${f(bendLeft)} ${f((bottom - middle) / 2)} 0 0 0 ${pt(left, bottom)}H${f(18 - radius + endX)}` });
    set(start, { cx: 6 + startX, cy: top, r: radius });
    set(end, { cx: 18 + endX, cy: bottom, r: radius });
  };
};

// Car is being coaxed to start: tail squats, nose lifts, then the body
// lurches over planted wheels and rocks level with a shudder.
export const Car: Drawing = root => {
  const body = path(root, "");
  const cabin = "L21 17c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1";
  const rear = part(root, "circle", { cx: 7, cy: 17, r: 2 });
  const axle = path(root, "M9 17h6");
  const front = part(root, "circle", { cx: 17, cy: 17, r: 2 });

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = cue(hold, click, over);
    const beat = t % 1.8;
    const cough = loop(beat, 1.8, 0, .05, .28) * wave(beat, .09);
    const squat = loop(beat, 1.8, .12, .38, .72);
    const lurch = loop(beat, 1.8, .6, .78, 1.05) - .4 * loop(beat, 1.8, 1, 1.15, 1.35);
    const rock = loop(beat, 1.8, 1.1, 1.3, 1.75) * wave(beat - 1.1, .32);
    const bob = loop(beat, 1.8, 1.55, 1.75, 2.05);
    const surge = go * pulse(click, 0, .14, .42);
    const settle = go * (pulse(click, .4, .56, .8) - .35 * pulse(click, .74, .86, 1));
    const skipFront = go * pulse(click, .14, .26, .44), skipRear = go * pulse(click, .22, .34, .52);

    // Negative turns lift the nose; near rocks the body toward your side.
    const pitch = play * (-5 * squat + 3.5 * lurch + 5 * rock) + look * (4.5 * x - 5.5 * near) - 5 * surge + 3 * settle;
    const shift = play * (.72 * cough + 1.2 * lurch + .7 * rock) + look * 1.1 * x + 1.3 * surge;
    const rise = mix(play * (.75 * squat - 1.1 * bob + .6 * rock) + look * (.85 * y + .55 * near), .5, hold) - 1.1 * surge;
    // Noticed, she sits back on her haunches and draws herself up toward you.
    const height = mix(1 + look * (.06 * near - .07 * y), .78, hold);
    pose(body, { x: shift, y: rise, turn: pitch, sy: height, cx: 12, cy: 17 });
    const frontX = mix(play * .5 * lurch, .5, hold), frontY = mix(-play * .5 * lurch, .2, hold) - 1.1 * skipFront;
    const rearX = mix(play * .3 * lurch, -.5, hold), rearY = mix(play * .3 * squat, .2, hold) - 1.1 * skipRear;
    const squash = mix(1, .86, hold);
    pose(front, { x: frontX, y: frontY, sx: 2 - squash, sy: squash, cx: 17, cy: 19 });
    pose(rear, { x: rearX, y: rearY, sx: 2 - squash, sy: squash, cx: 7, cy: 19 });
    // Pin the bumpers to the tires in the cabin's tilted coordinate system.
    const tire = 2 * (2 - squash), hub = 19 - 2 * squash;
    const c = Math.cos(pitch * rad), s = Math.sin(pitch * rad);
    const joint = (px: number, py: number) => {
      const dx = px - 12 - shift, dy = py - 17 - rise;
      return pt(12 + c * dx + s * dy, 17 + (c * dy - s * dx) / height);
    };
    set(body, { d: `M${joint(17 + frontX + tire, hub + frontY)}${cabin}L${joint(7 + rearX - tire, hub + rearY)}` });
    set(axle, { d: `M${pt(7 + rearX + tire, hub + rearY)}L${pt(17 + frontX - tire, hub + frontY)}` });
  };
};

// Plane, folded from an airmail form, performs for the sorting room:
// nose climbs, one wing banks then the other, and the tail swings late.
export const Plane: Drawing = root => {
  const outline: Segment[] = [["M", 17.8, 19.2], ["L", 16, 11], ["L", 19.5, 7.5], ["C", 21, 6, 21.5, 4, 21, 3], ["C", 20, 2.5, 18, 3, 16.5, 4.5], ["L", 13, 8], ["L", 4.8, 6.2],
    ["C", 4.3, 6.1, 3.9, 6.3, 3.7, 6.7], ["L", 3.4, 7.2], ["C", 3.2, 7.7, 3.3, 8.2, 3.7, 8.5], ["L", 9, 12], ["L", 7, 15], ["L", 4, 15], ["L", 3, 16], ["L", 6, 18],
    ["L", 8, 21], ["L", 9, 20], ["L", 9, 17], ["L", 12, 15], ["L", 15.5, 20.3], ["C", 15.8, 20.7, 16.3, 20.8, 16.8, 20.6], ["L", 17.3, 20.4], ["C", 17.7, 20.1, 17.9, 19.7, 17.8, 19.2]];
  const plane = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = cue(hold, click, over);
    const beat = t % 2;
    const climb = loop(beat, 2, 0, .25, .6) - .3 * loop(beat, 2, .5, .65, .85);
    const bankUpper = loop(beat, 2, .35, .58, .95), bankLower = loop(beat, 2, .8, 1.02, 1.4);
    const tail = loop(beat, 2, 1.15, 1.35, 1.62) - loop(beat, 2, 1.5, 1.72, 2.05);
    const glide = loop(beat, 2, 1.52, 1.89, 2.23) - .45 * loop(beat, 2, 1.08, 1.34, 1.61);
    const dart = go * pulse(click, 0, .12, .4), spread = go * pulse(click, .08, .22, .5);
    const waggle = go * pulse(click, .3, .5, 1) * wave(click, .22);
    // Gaze along the flight line and across it, both already weighted by near.
    const along = (x - y) / root2, across = (x + y) / root2;

    const stretch = mix(.08 * near * look, -.14, hold);
    const slide = mix(play * -1.55 * glide + look * .7 * along, -.8, hold) + 1.8 * dart;
    const sweep = mix(0, 1.3, hold);
    const lift = play * (-1.8 * climb - 1.1 * tail);
    const foldUpper = mix(play * .4 * bankUpper, .25, hold) - .18 * spread;
    const foldLower = mix(play * .4 * bankLower, .25, hold) - .18 * spread;
    const swing = play * 1.6 * tail + 1.3 * waggle;
    set(plane, { d: trace(outline, (px, py) => {
      const u = (px - py) / root2, q = (px + py - 24) / root2;
      const nose = clamp((u - 2) / 9), aft = clamp((-u - 3) / 7);
      const upper = clamp((-q - 2) / 7), lower = clamp((q - 2) / 7);
      const nu = u * (1 + stretch * (u > 0 ? 1 : .4)) + slide - sweep * (upper + lower) + .9 * near * look * nose;
      const nq = q - q * (foldUpper * upper + foldLower * lower) + lift * nose + swing * aft + 1.1 * look * across * (upper + lower);
      return [12 + (nu + nq) / root2, 12 + (nq - nu) / root2];
    }) });
  };
};

// Train Front fidgets at the platform: lamps tilt down at the clerks one
// at a time, the windscreen lowers, and it rises on its stilts to sway.
export const TrainFront: Drawing = root => {
  const front = part(root, "g");
  const screen = path(front, "M8 3.1V7a4 4 0 0 0 8 0V3.1");
  const lampLeft = path(front, "m9 15-1-1");
  const lampRight = path(front, "m15 15 1-1");
  path(front, "M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z");
  const legLeft = path(root, "m8 19-2 3");
  const legRight = path(root, "m16 19 2 3");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = cue(hold, click, over);
    const beat = t % 1.7;
    // The settle at the end of a sway overlaps the next lamp tilt across the loop.
    const tiltLeft = loop(beat, 1.7, 0, .15, .42), tiltRight = loop(beat, 1.7, .2, .35, .62);
    const lower = loop(beat, 1.7, .4, .62, .95);
    const rise = loop(beat, 1.7, .75, .95, 1.3) - .3 * loop(beat, 1.7, 1.25, 1.4, 1.6) - .7 * loop(beat, 1.7, 1.5, 1.72, 2.05);
    const sway = loop(beat, 1.7, 1.05, 1.3, 1.85) * wave((beat + 1.7 - 1.05) % 1.7, .55);
    const lunge = go * pulse(click, 0, .14, .42), kick = go * pulse(click, .1, .24, .5), flick = go * pulse(click, .2, .34, .62);

    const lift = mix(play * (1.1 * lower - 1.3 * rise) + look * .5 * y, 1.3, hold) - 1.1 * lunge;
    const turn = mix(play * (4 * sway - 3.7 * tiltLeft + 4.2 * tiltRight) + look * 2.5 * x, 0, hold);
    const grow = mix(1, .95, hold) + .07 * lunge;
    pose(front, { y: lift, turn, sx: grow, sy: grow, cx: 12, cy: 19 });
    // Lamps slant toward you; the brow dips as you approach.
    const slant = look * 22 * x;
    pose(lampLeft, { turn: mix(play * -28 * tiltLeft + slant, 15, hold) - 30 * flick, cx: 8.5, cy: 14.5 });
    pose(lampRight, { turn: mix(play * 28 * tiltRight + slant, -15, hold) + 30 * flick, cx: 15.5, cy: 14.5 });
    pose(screen, { sy: mix(1 + play * (.125 * lower - .12 * loop(beat, 1.7, 1.45, 1.65, 1.95)) + .07 * near * look, .9, hold), cx: 12, cy: 3.1 });
    const splay = mix(0, 1.6, hold) - .9 * kick;
    const hip = (hx: number) => {
      const a = turn * rad, dx = (hx - 12) * grow;
      return [12 + dx * Math.cos(a), 19 + lift + dx * Math.sin(a)];
    };
    const [lx, ly] = hip(8), [rx, ry] = hip(16);
    set(legLeft, { d: `M${pt(lx, ly)}L${pt(6 - splay, 22)}` });
    set(legRight, { d: `M${pt(rx, ry)}L${pt(18 + splay, 22)}` });
  };
};

// The telegram boy never sits down: head bobs low over the bars, back
// wheel skips, front wheel paws, and a glance back checks the lead.
export const PersonCycling: Drawing = root => {
  const rider = path(root, "M12 17.5v-2.672a2 2 0 0 0-.586-1.414l-2.006-2.006a.5.5 0 0 1 .053-.754l3.116-2.337a.5.5 0 0 1 .716.123l1.113 1.67a2 2 0 0 0 1.664.89H17");
  const head = part(root, "circle", { cx: 16, cy: 5, r: 1, fill: "currentColor" });
  const front = part(root, "circle", { cx: 18.5, cy: 17.5, r: 3.5 });
  const back = part(root, "circle", { cx: 5.5, cy: 17.5, r: 3.5 });

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = cue(hold, click, over);
    const beat = t % 1.5;
    const bob = loop(beat, 1.5, 0, .14, .4) + .35 * loop(beat, 1.5, 1.32, 1.45, 1.62);
    const skip = loop(beat, 1.5, .3, .45, .66), paw = loop(beat, 1.5, .55, .72, .95);
    const straighten = loop(beat, 1.5, .9, 1.1, 1.42), glance = loop(beat, 1.5, 1, 1.16, 1.4);
    const rear = go * pulse(click, 0, .12, .36), fling = go * pulse(click, .08, .2, .46), catchUp = go * pulse(click, .24, .38, .6);

    const rebound = loop(beat, 1.5, .82, 1, 1.22) - .75 * loop(beat, 1.5, 1.15, 1.34, 1.57);
    const lean = mix(play * (8 * bob - 11 * straighten) + look * (2 * near + 9 * x), 9, hold) + 9 * fling;
    const crouch = mix(1, .82, hold);
    const stand = play * (.9 * straighten + .54 * paw + .45 * bob) + .6 * near * look;
    pose(rider, { x: fling, y: -stand, turn: lean, sy: crouch, cx: 12, cy: 17.5 });
    const headX = mix(play * (1.25 * bob - 2.6 * glance) + look * (.5 * near + 1.8 * x), 1.2, hold) + 1.4 * fling;
    const headY = mix(play * (.83 * bob - 1.5 * straighten) + look * (.1 * near + .58 * y), 2.2, hold) + .6 * fling;
    pose(head, { x: headX, y: headY - .72 * stand });
    const squash = mix(1, .88, hold);
    pose(front, { x: .6 * hold + .75 * x * look, y: play * (-1.22 * paw + .95 * rebound) + look * (.48 * y - .22 * near) - 2 * rear, sx: 2 - squash, sy: squash, cx: 18.5, cy: 21 });
    pose(back, { x: -.6 * hold + .75 * x * look, y: play * (-1.5 * skip - 1.05 * rebound) + look * (.55 * y + .4 * near) - 1.6 * catchUp, sx: 2 - squash, sy: squash, cx: 5.5, cy: 21 });
  };
};

// Hotel lifts its arched canopy like an eyebrow, and the windows come on
// in pairs up the front, a house clearing its throat.
export const Hotel: Drawing = root => {
  const postLeft = path(root, "M10 22v-6.57");
  const windows = [[12, 11], [12, 7], [16, 11], [16, 7], [8, 11], [8, 7]].map(([cx, cy]) => ({ cx, cy, node: path(root, "") }));
  const postRight = path(root, "M14 15.43V22");
  const arch = path(root, "M15 16a5 5 0 0 0-6 0");
  part(root, "rect", { x: 4, y: 2, width: 16, height: 20, rx: 2 });
  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = cue(hold, click, over);
    const beat = t % 2.5;
    const raise = loop(beat, 2.5, 0, .25, .7) - .3 * loop(beat, 2.5, .6, .75, .95) + .6 * loop(beat, 2.5, 1.45, 1.68, 1.95) - .5 * loop(beat, 2.5, 1.9, 2.2, 2.7);
    const welcome = loop(beat, 2.5, .32, .61, 1.02) - loop(beat, 2.5, .89, 1.19, 1.57);
    const clearThroat = loop(beat, 2.5, .95, 1.22, 1.51);
    const bow = loop(beat, 2.5, 1.63, 1.98, 2.31) - .65 * loop(beat, 2.5, 2.14, 2.43, 2.75);
    const spring = go * (pulse(click, 0, .14, .4) - .45 * pulse(click, .35, .52, .83));
    pose(root, {
      cy: 20, turn: 3.4 * look * x + play * (3.3 * welcome - 2.5 * bow),
      sx: 1 + .08 * hold + .05 * near * look + play * (.08 * bow - .06 * raise + .075 * clearThroat) - .07 * spring,
      sy: 1 - .2 * hold + look * (.02 * near - .025 * y) + play * (.05 * raise - .095 * bow - .085 * clearThroat) + .095 * spring,
    });

    const lift = Math.min(2.25, play * 2.2 * raise + look * (.95 * near - .45 * y) - 1.35 * hold + 2.2 * spring);
    const radius = 5 - .58 * Math.max(0, lift) + 6 * hold;
    const shift = look * .65 * x;
    const sill = 16 - .65 * lift;
    set(arch, { d: `M${pt(15 + shift, sill)}A${f(radius)} ${f(radius)} 0 0 0 ${pt(9 + shift, sill)}` });
    // Keep both posts tucked under the changing arc.
    const postTop = sill + Math.sqrt(radius * radius - 9) - Math.sqrt(radius * radius - 4);
    set(postLeft, { d: `M${pt(10 + shift, 22)}V${f(postTop)}` });
    set(postRight, { d: `M${pt(14 + shift, postTop)}V22` });

    windows.forEach(({ cx, cy, node }) => {
      const row = cy > 9 ? 0 : 1;
      const at = .29 + .46 * row + (cx === 12 ? .2 : 0);
      const glow = loop(beat, 2.5, at, at + .23, at + .61);
      const last = 1.43 + .24 * (1 - row) + (cx - 8) * .06;
      const close = loop(beat, 2.5, last, last + .18, last + .5);
      const flash = go * pulse(click, .08 + .2 * row, .23 + .2 * row, .51 + .2 * row);
      const light = play * (glow + close) + flash;
      const facing = clamp(.5 * near + .5 * ((cx - 12) * x / 4 + (1 - 2 * row) * y));
      const half = Math.min(.78, .75 * light + .54 * facing * look * (1 - .65 * over));
      const height = cy - .55 * light - (.72 - .22 * row) * Math.max(0, lift);
      weightedLine(node, cx - half, height, .01 + 2 * half, 0,
        1 - .5 * hold - .475 * play * loop(beat, 2.5, last + .16, last + .35, last + .58));
    });
  };
};

// Building plays to the matchstick bettors: windows blink off down the
// floors one at a time, then the door slides open on nobody at all.
export const Building: Drawing = root => {
  const windows = [[12, 10], [12, 14], [12, 6], [16, 10], [16, 14], [16, 6], [8, 10], [8, 14], [8, 6]].map(([cx, cy]) => ({ cx, cy, node: path(root, `M${cx} ${cy}h.01`) }));
  const door = path(root, "");
  part(root, "rect", { x: 4, y: 2, width: 16, height: 20, rx: 2 });

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = cue(hold, click, over);
    const beat = t % 2.2;
    const open = loop(beat, 2.2, 1.2, 1.48, 1.92) - .3 * loop(beat, 2.2, 1.85, 2.02, 2.4);
    const pop = go * (pulse(click, .34, .51, .75) - .35 * pulse(click, .69, .83, 1));
    const sweep = loop(beat, 2.2, 0, .26, .61) - loop(beat, 2.2, .44, .72, 1.12) + loop(beat, 2.2, .97, 1.21, 1.6);
    const shut = loop(beat, 2.2, 1.56, 1.86, 2.2);
    const burst = go * pulse(click, 0, .15, .42);
    pose(root, {
      cy: 21, turn: play * (2.6 * sweep - 3 * shut) + look * 1.7 * x,
      sx: 1 + .035 * near * look + play * (.1 * open - .06 * shut) + .07 * burst,
      sy: 1 - play * (.06 * sweep + .08 * open - .04 * shut) + .055 * burst,
    });
    for (const { cx, cy, node } of windows) {
      const floor = (cy - 6) / 4, column = (cx - 12) / 4;
      const at = .36 * floor + .115 * (column + 1);
      const blink = loop(beat, 2.2, at, at + .14, at + .33);
      const relight = loop(beat, 2.2, at + .21, at + .38, at + .62);
      const back = 1.32 + .22 * (2 - floor) - .09 * column;
      const answer = loop(beat, 2.2, back, back + .2, back + .48);
      const side = .4 + .6 * clamp(column * x * 3), rise = .4 + .6 * clamp(-(floor - 1) * y * 3);
      const spring = go * pulse(click, .1 * floor, .14 + .1 * floor, .41 + .1 * floor);
      const gather = 1 - .38 * hold + .26 * spring;
      const px = 12 + (cx - 12) * gather + look * .86 * x * side;
      const py = 10 + (cy - 10) * gather + look * .75 * y * rise - play * (.65 * relight + .95 * answer) - (floor === 2 ? 1.35 * pop + .48 * play * open : 0);
      const half = .76 * play * (relight + answer) + .45 * spring;
      weightedLine(node, px - half, py, .01 + 2 * half, 0, 1 - .3 * hold - .99 * play * blink);
    }
    const width = 3 + play * 2.15 * open - .8 * hold + 1.1 * pop;
    const top = 18 - play * 1.2 * open - .52 * near * look + 1.2 * hold - 1.55 * pop;
    set(door, { d: `M${pt(12 - width, 22)}V${f(top + 1)}A1 1 0 0 1 ${pt(13 - width, top)}H${f(11 + width)}A1 1 0 0 1 ${pt(12 + width, top + 1)}V22` });
  };
};

// Store airs its awning every morning: the scallops shake out left to
// right, the roof gives above them, and the door opens to mean business.
export const Store: Drawing = root => {
  const door = path(root, "");
  const awningShape: Segment[] = [["M", 17.774, 10.31], ["A", 1.12, 1.12, 0, 0, 0, 16.225, 10.31], ["A", 2.5, 2.5, 0, 0, 1, 12.774, 10.31], ["A", 1.12, 1.12, 0, 0, 0, 11.226, 10.31],
    ["A", 2.5, 2.5, 0, 0, 1, 7.774, 10.31], ["A", 1.12, 1.12, 0, 0, 0, 6.225, 10.31], ["A", 2.5, 2.5, 0, 0, 1, 2.455, 7.062], ["L", 5.344, 2.878], ["A", 2, 2, 0, 0, 1, 7, 2],
    ["L", 17, 2], ["A", 2, 2, 0, 0, 1, 18.653, 2.873], ["L", 21.548, 7.065], ["A", 2.5, 2.5, 0, 0, 1, 17.774, 10.309]];
  const awning = path(root, "");
  const walls = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = cue(hold, click, over);
    const beat = t % 2.1;
    const flex = loop(beat, 2.1, .62, .82, 1.12) - .3 * loop(beat, 2.1, 1.05, 1.2, 1.4);
    const swing = loop(beat, 2.1, 1.05, 1.32, 1.72) - .3 * loop(beat, 2.1, 1.66, 1.82, 2.02);
    const breathe = loop(beat, 2.1, 1.78, 2.05, 2.42);
    const snap = go * pulse(click, 0, .13, .4);
    pose(root, {
      cy: 21, sx: 1 + .06 * hold + play * (.065 * swing - .06 * breathe) - .06 * snap,
      sy: 1 - .16 * hold + .055 * snap + play * (.04 * breathe - .06 * swing),
    });

    // Translate each outer scallop as a unit so its wall follows the same seam.
    const hemAt = (px: number) => {
      const u = clamp((px - 6.225) / 11.549);
      const at = .04 + .53 * u;
      const shake = loop(beat, 2.1, at, at + .16, at + .42) - .54 * loop(beat, 2.1, at + .36, at + .5, at + .7);
      const back = 1.09 + .55 * (1 - u);
      const flutter = loop(beat, 2.1, back, back + .19, back + .49);
      const drop = go * (1.8 * pulse(click, .12 * u, .13 + .12 * u, .42) - 1.2 * pulse(click, .32, .49, .7) + .6 * pulse(click, .6, .77, .96));
      return play * (1.9 * shake - 1.5 * flutter - .75 * breathe)
        + look * (.32 * near + 1.25 * x * (2 * u - 1) + .95 * y) - 1.25 * hold + drop;
    };
    const roof = look * (-.78 * near + .65 * y) + 1.7 * hold + play * (-1.45 * flex + .85 * swing) - .9 * snap;
    set(awning, { d: trace(awningShape, (px, py) => [px, py + (py > 6 ? hemAt(px) : roof)]) });
    set(walls, { d: `M4 ${f(10.95 + hemAt(4))}V19A2 2 0 0 0 6 21H18A2 2 0 0 0 20 19V${f(10.95 + hemAt(20))}` });
    const width = 3 + play * 1.9 * swing - .4 * hold + go * 1.6 * pulse(click, .2, .38, .74);
    const lean = look * .95 * x + play * .95 * swing;
    const top = 15 + hold + .55 * look * y + .46 * Math.max(0, hemAt(9), hemAt(15)) - .85 * play * swing;
    set(door, { d: `M${pt(12 + width, 21)}L${pt(12 + width + lean, top + 1)}a1 1 0 0 0-1-1H${f(13 - width + lean)}a1 1 0 0 0-1 1L${pt(12 - width, 21)}` });
  };
};

// Briefcase guards a sandwich like state papers: the handle stands to
// attention, the strap pulls in a notch, and the clasp clicks once.
export const BriefcaseBusiness: Drawing = root => {
  const clasp = path(root, "M12 12h.01");
  const handle = path(root, "M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2");
  const strap = path(root, "");
  part(root, "rect", { width: 20, height: 14, x: 2, y: 6, rx: 2 });
  const restSag = 18.15 - Math.sqrt(18.15 * 18.15 - 100);

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = cue(hold, click, over);
    const beat = t % 2.3;
    const attention = loop(beat, 2.3, 0, .2, .5) - .3 * loop(beat, 2.3, .45, .6, .8);
    const tip = loop(beat, 2.3, .3, .45, .7) - loop(beat, 2.3, .6, .8, 1) + .95 * loop(beat, 2.3, 1.5, 1.7, 1.95) - .8 * loop(beat, 2.3, 1.9, 2.1, 2.45);
    const notch = loop(beat, 2.3, .55, .75, 1.15);
    const drop = loop(beat, 2.3, 1.05, 1.15, 1.3) - .4 * loop(beat, 2.3, 1.28, 1.38, 1.55);
    const jump = go * pulse(click, 0, .1, .3), taut = go * pulse(click, .08, .2, .45), sway = go * pulse(click, .3, .55, 1) * wave(click, .35);

    const lift = loop(beat, 2.3, .23, .48, .88) - .93 * loop(beat, 2.3, 2.19, 2.43, 2.65) - .75 * loop(beat, 2.3, .8, 1.03, 1.25);
    const rock = loop(beat, 2.3, 1.27, 1.56, 1.88) - loop(beat, 2.3, 1.76, 2.01, 2.4);
    pose(root, {
      y: play * (-.9 * lift + .95 * drop + .58 * rock) - 1.25 * jump,
      turn: play * (3.3 * lift - 4.6 * rock) - 2.6 * sway,
      sx: 1 - .085 * play * notch, sy: 1 + play * (.06 * notch - .068 * drop) + .055 * taut,
    });
    // The grip tips on flexible uprights. Both feet stay riveted to the lid.
    const swayX = look * 1.1 * x + play * 2.1 * tip + 1.45 * sway;
    const high = 2 + 2.6 * hold - play * 1.1 * attention - .75 * near * look - 1.15 * go * pulse(click, .15, .3, .55);
    const right = high + .39 * swayX, left = high - .39 * swayX;
    const corner = 2 - 1.3 * hold;
    set(handle, { d: `M16 6L${pt(16 + swayX, right + corner)}A2 ${f(corner)} 0 0 0 ${pt(14 + swayX, right)}L${pt(10 + swayX, left)}A2 ${f(corner)} 0 0 0 ${pt(8 + swayX, left + corner)}L8 6` });
    // Sagitta of the strap arc; a smaller sag pulls it straighter.
    const sag = Math.max(.6, mix(restSag - play * 1.3 * notch - .7 * near * look, 4.6, hold) - 1.5 * taut);
    const radius = (100 + sag * sag) / (2 * sag);
    set(strap, { d: `M22 13A${f(radius)} ${f(radius)} 0 0 1 2 13` });
    const claspY = Math.min(13 + sag - 2.6, 12 + play * 1.3 * drop + look * .6 * y - 1.5 * jump);
    set(clasp, { d: `M${f(12 + look * .5 * x)} ${f(claspY)}h.01` });
  };
};
