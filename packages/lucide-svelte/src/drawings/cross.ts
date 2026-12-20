import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

type Point = [number, number];

// Rounded polygon with true tangent fillets, so corners can move independently
// while every arc stays tangent. Distances are measured from the sharp vertex.
function rounded(points: Point[], cut: number[]) {
  const n = points.length;
  let d = "";
  points.forEach(([vx, vy], i) => {
    const [px, py] = points[(i + n - 1) % n], [nx, ny] = points[(i + 1) % n];
    const al = Math.hypot(px - vx, py - vy), bl = Math.hypot(nx - vx, ny - vy);
    const ux = (px - vx) / al, uy = (py - vy) / al, wx = (nx - vx) / bl, wy = (ny - vy) / bl;
    // Handle length for a circular fillet spanning the turning angle.
    const turn = Math.PI - Math.acos(Math.max(-1, Math.min(1, ux * wx + uy * wy)));
    const k = 4 / 3 * Math.tan(turn / 4) / Math.tan(turn / 2);
    const r = cut[i];
    const a = [vx + ux * r, vy + uy * r], b = [vx + wx * r, vy + wy * r];
    d += `${i ? "L" : "M"}${a[0]} ${a[1]}C${a[0] - ux * r * k} ${a[1] - uy * r * k} ${b[0] - wx * r * k} ${b[1] - wy * r * k} ${b[0]} ${b[1]}`;
  });
  return d + "Z";
}

const loopWeight = (over: number, hold: number, click: number) =>
  over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
const crest = (t: number, period: number, phase: number) => ((1 + wave(t, period, phase)) / 2) ** 2;

export const Cross: Drawing = root => {
  const body = path(root, "");
  // Arms in clockwise order with their outward direction.
  const arms: Point[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const stretch = loopWeight(over, hold, click);
    const fling = free * (pulse(click, 0, .18, .46) - .36 * pulse(click, .4, .6, .9));
    // The waist pinches twice per loop while the arms reach in turn.
    const pinch = stretch * (1 + wave(t, 1.1, .25)) / 2;
    const waist = 3 - .62 * pinch - .35 * hold + .12 * fling;
    const soft = 2 + .55 * pinch + .4 * hold;
    const pts: Point[] = [];
    const cut: number[] = [];
    arms.forEach(([dx, dy], i) => {
      const px = dy, py = -dx;
      const reach = (i === 0 ? 1.25 * near * (1 - hold) : 0) + 1.6 * stretch * crest(t, 2.2, .25 - i / 4)
        - .45 * stretch * crest(t, 2.2, -.25 - i / 4) - 2.1 * hold + 1.4 * fling;
      const length = 10 + reach;
      const half = 3 + .45 * hold - .2 * fling;
      // The top arm cranes its neck toward the gaze; the rest only lean.
      const crane = (i === 0 ? 1.5 : .55) * (x * px + y * py) * (1 - .6 * hold);
      pts.push([12 + waist * (dx + px), 12 + waist * (dy + py)],
        [12 + dx * length + px * (half + crane), 12 + dy * length + py * (half + crane)],
        [12 + dx * length - px * (half - crane), 12 + dy * length - py * (half - crane)]);
      cut.push(1 + .3 * pinch, soft, soft);
    });
    set(body, { d: rounded(pts, cut) });
    pose(root, { x: .45 * x, y: .45 * y, turn: 3 * x * near + 6 * stretch * wave(t, 2.2, .1) - 6 * fling * (1 - near * .3) });
  };
};

export const Crosshair: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const ticks = [[1, 0], [-1, 0], [0, -1], [0, 1]].map(([dx, dy]) => ({ dx, dy, line: path(root, "") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const squint = loopWeight(over, hold, click);
    const pop = free * (pulse(click, 0, .17, .44) - .4 * pulse(click, .38, .58, .86));
    const quiver = free * ramp(click, .05, .2) * (1 - ramp(click, .55, 1)) * Math.sin(click * 34);
    const r = 10 - 1.05 * squint * (1 + wave(t, 1.9, .1)) / 2 - 1.35 * hold + .7 * pop;
    set(ring, { r });
    // Every inner end shares the same aim offset so the centre gaps keep their shape.
    const ax = 1.25 * x * (1 - .4 * hold), ay = 1.25 * y * (1 - .4 * hold);
    ticks.forEach(({ dx, dy, line }, i) => {
      const twitch = squint * crest(t, 1.9, -.25 * i);
      const inner = 6 + .35 * near * (1 - hold) - 2.2 * twitch - 2.6 * hold + .9 * pop + .6 * quiver * (i % 2 ? 1 : -1);
      const outer = r - .15 * twitch;
      set(line, { d: `M${12 + dx * outer} ${12 + dy * outer}L${12 + dx * inner + ax} ${12 + dy * inner + ay}` });
    });
    pose(root, { x: .35 * x, y: .35 * y, turn: 9 * squint * wave(t, 1.9, .35) + 3 * quiver });
  };
};

export const Crown: Drawing = root => {
  const crown = path(root, "");
  const base = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const bow = loopWeight(over, hold, click);
    const spring = free * (pulse(click, 0, .17, .45) - .38 * pulse(click, .4, .6, .88));
    const hop = free * (pulse(click, .1, .3, .56) - .3 * pulse(click, .52, .7, .92));
    // Points dip one at a time, left to right, like a polite nod down a queue.
    const dip = (i: number) => 2.9 * bow * crest(t, 2.25, .25 - i * .22);
    const squat = 3 * hold;
    const lift = 1.7 * spring;
    const perk = 1.15 * near * (1 - hold);
    const lx = -.55 * x, rx = .55 * x;
    const lt = [lx - .4 * spring, dip(0) + squat - lift - .25 * near + .4 * y];
    // After the three bows the middle point straightens proudly before the next round.
    const ap = [.9 * x, dip(1) - 1.5 * bow * crest(t, 2.25, -.47) + squat * .95 - lift * 1.15 - perk + .5 * y];
    const rt = [rx + .4 * spring, dip(2) + squat - lift - .25 * near + .4 * y];
    const lv = [0, .4 * dip(0.5) + squat * .7 - .6 * lift], rv = [0, .4 * dip(1.5) + squat * .7 - .6 * lift];
    const bottom = .45 * hold - .35 * hop, spread = .6 * hold;
    set(crown, { d: `M${11.562 + ap[0]} ${3.266 + ap[1]}a.5.5 0 0 1 .876 0L${15.39 + rv[0]} ${8.87 + rv[1]}a1 1 0 0 0 1.516.294`
      + `L${21.183 + rt[0]} ${5.5 + rt[1]}a.5.5 0 0 1 .798.519L${19.147 + spread} ${16.265 + bottom}a1 1 0 0 1-.956.734`
      + `L${5.81 - spread} ${17 + bottom}a1 1 0 0 1-.957-.734L${2.02 + lt[0]} ${6.02 + lt[1]}a.5.5 0 0 1 .798-.519`
      + `L${7.094 + lv[0]} ${9.165 + lv[1]}a1 1 0 0 0 1.516-.294z` });
    const slide = 1.7 * bow * wave(t, 2.25, -.05) + .4 * x;
    const by = 21 - 1.6 * hop + .3 * hold;
    set(base, { d: `M${5 + slide - .5 * hold} ${by}H${19 + slide + .5 * hold}` });
    pose(root, { x: .4 * x, y: .5 * y, turn: 2.5 * x * near + 5 * bow * wave(t, 2.25, .1) + 3 * bow * wave(t, 1.125, .3) });
  };
};

export const Cuboid: Drawing = root => {
  const post = path(root, "");
  const seam = path(root, "");
  const box = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const peek = loopWeight(over, hold, click);
    const pop = free * (pulse(click, 0, .17, .44) - .42 * pulse(click, .38, .58, .86));
    const bounce = free * (pulse(click, .08, .26, .5) - .5 * pulse(click, .46, .66, .9));
    const lift = 1.25 * near * (1 - hold) + 1.6 * peek * (1 + wave(t, 2.1, .1)) / 2 - 2.4 * hold + 2.3 * pop;
    // Lid edges flap alternately, the near side first.
    const flapL = 1.8 * peek * crest(t, 2.1, .25) + .7 * near * Math.max(0, -x) * 1.2;
    const flapR = 1.8 * peek * crest(t, 2.1, -.08) + .7 * near * Math.max(0, x) * 1.2;
    const bulge = 1.1 * peek * crest(t, 2.1, -.3) + .7 * hold - .3 * pop;
    const T = [.45 * x, -lift - .4 * flapL - .4 * flapR];
    const LT = [-.3 * bulge, -lift - flapL], RT = [.3 * bulge, -lift - flapR];
    const LB = [-bulge, .2 * bulge], RB = [bulge, .2 * bulge];
    const front = -lift * .85 - .5 * bounce;
    set(box, { d: `M${22 + RB[0]} ${14 + RB[1]}a2 2 0 0 1-.971 1.715L11.029 21.715a2 2 0 0 1-2.138-.05`
      + `L${2.891 + LB[0]} ${17.665 + LB[1]}A2 2 0 0 1 ${2 + LB[0]} ${16 + LB[1]}L${2 + LT[0]} ${10 + LT[1]}a2 2 0 0 1 .971-1.715`
      + `L${12.971 + T[0]} ${2.285 + T[1]}a2 2 0 0 1 2.138.05L${21.109 + RT[0]} ${6.335 + RT[1]}A2 2 0 0 1 ${22 + RT[0]} ${8 + RT[1]}z` });
    set(seam, { d: `M${2.336 + LT[0]} ${8.89 + LT[1]}L10 ${14 + front}L${21.715 + RT[0]} ${6.971 + RT[1]}` });
    set(post, { d: `M10 22V${14 + front}` });
    pose(root, { x: .4 * x, y: .35 * y, cy: 22, turn: 5 * peek * wave(t, 2.1, -.05) });
  };
};

export const Cupcake: Drawing = root => {
  const wrapper = part(root, "g");
  const pleats = ["M12 22v-9", "m15.5 22 1.5-9", "M8.5 22 7 13"].map(d => path(wrapper, d));
  path(wrapper, "M21 13a1 1 0 0 1 .919 1.394l-2.74 6.394A2 2 0 0 1 17.34 22H6.659a2 2 0 0 1-1.838-1.212l-2.74-6.394A1 1 0 0 1 3 13z");
  const crown = part(root, "g");
  const left = path(crown, "");
  const right = path(crown, "");
  const cherry = part(crown, "circle", { cx: 12, cy: 4, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const fluff = loopWeight(over, hold, click);
    const puff = free * (pulse(click, .04, .22, .5) - .35 * pulse(click, .45, .65, .9));
    const toss = free * (pulse(click, 0, .26, .56) - .25 * pulse(click, .56, .7, .86));
    const swellL = fluff * crest(t, 2.4, .25), swellR = fluff * crest(t, 2.4, -.2);
    const squash = 1 - .25 * hold - .07 * y * free;
    const sL = squash + .27 * swellL + .1 * puff, sR = squash + .27 * swellR + .1 * puff;
    const xL = 1 + .5 * (sL - 1), xR = 1 + .5 * (sR - 1);
    // The cherry rolls along the rim and both frosting ends follow it, so the dome stays sealed.
    const roll = Math.max(-1, Math.min(1, .95 * x + .45 * near + 1.1 * fluff * wave(t, 1.2, .4)));
    set(left, { d: `M3 13v-2a4 4 0 0 1 3.003-3.875L6 7a3 3 0 0 1 3-3H${10 + roll}` });
    set(right, { d: `M${14 + roll} 4H15a3 3 0 0 1 3 3l-.004.125A4 4 0 0 1 21 11v2` });
    pose(left, { cx: 3, cy: 13, sx: xL, sy: sL });
    pose(right, { cx: 21, cy: 13, sx: xR, sy: sR });
    // Seat the cherry between the two ends as they actually stand.
    const lx = 3 + (7 + roll) * xL, rx = 21 - (7 - roll) * xR;
    const seat = 13 - 9 * (sL + sR) / 2;
    set(cherry, { cx: (lx + rx) / 2, cy: seat - .3 * near * free - 1.9 * toss });
    pleats.forEach((pleat, i) => pose(pleat, { cx: 12, cy: 22, sx: 1, sy: 1, turn: 6.5 * fluff * wave(t, 2.4, -.06 * i) }));
    const wx = 1 + .07 * hold - .03 * puff + .04 * y * free, wy = 1 - .1 * hold + .05 * puff - .05 * y * free;
    pose(wrapper, { cx: 12, cy: 22, sx: wx, sy: wy });
    // The frosting stays planted on the wrapper rim as the wrapper squashes.
    pose(crown, { cx: 12, cy: 13, sx: wx, sy: 1, y: 9 * (1 - wy) });
    pose(root, { x: .4 * x, y: .35 * y, cy: 22, turn: 8 * fluff * wave(t, 2.4, .1) });
  };
};

export const Cylinder: Drawing = root => {
  const walls = path(root, "");
  const lid = part(root, "ellipse", { cx: 12, cy: 5, rx: 9, ry: 3 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const swirl = loopWeight(over, hold, click);
    const spring = free * (pulse(click, 0, .17, .45) - .4 * pulse(click, .4, .6, .88));
    const wobble = free * ramp(click, .1, .25) * (1 - ramp(click, .5, 1)) * Math.sin(click * 26);
    // The lid precesses like a coin settling: tilt and foreshortening trade places.
    const tilt = 7 * x * near * (1 - hold) + 9 * swirl * wave(t, 1.8) + 4 * wobble;
    const cy = 5 + 2.7 * hold - 1.5 * spring + .7 * y - .3 * near;
    const rx = 9 - .75 * hold;
    const ry = 3 + .9 * y + .85 * swirl * wave(t, 1.8, .25) - .6 * hold + .5 * spring;
    set(lid, { cx: 12 + .5 * x, cy, rx, ry: Math.max(1.4, ry), transform: `rotate(${tilt} ${12 + .5 * x} ${cy})` });
    const angle = tilt * Math.PI / 180;
    const ex = 9 * Math.cos(angle) * (rx / 9), ey = 9 * Math.sin(angle) * (rx / 9);
    // Wall tops ride the lid rim, then stay at the mouth while the lid sinks inside.
    const lx = 12 + .5 * x - ex * (1 - hold) - 9 * hold, ly = (cy - ey) * (1 - hold) + 5 * hold;
    const rxp = 12 + .5 * x + ex * (1 - hold) + 9 * hold, ryp = (cy + ey) * (1 - hold) + 5 * hold;
    const slosh = 1.1 * swirl * wave(t, 1.8, -.15) + .6 * x + 1.2 * wobble;
    const floor = 3 + .8 * swirl * wave(t, 1.8, .1) + .5 * hold + .4 * wobble;
    set(walls, { d: `M${lx} ${ly}L${3 + slosh} 19A9 ${floor} 0 0 0 ${21 + slosh} 19L${rxp} ${ryp}` });
    pose(root, { x: .3 * x, y: .3 * y });
  };
};

export const Dam: Drawing = root => {
  const waves = [path(root, ""), path(root, "")];
  const rungs = [6, 10, 14, 18].map(level => ({ level, line: path(root, "") }));
  const wall = path(root, "M7 3a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1L10 4a1 1 0 0 0-1-1z");
  // Start, first handle, trough lead-in, trough, crest and tail of each wave.
  const shapes = [
    { s: [11, 11.31], h: [1.17, .56], lead: 1.96, trough: [14.5, 13], crest: [19.5, 11], end: [22, 12] },
    { s: [11.75, 18], h: [.35, .5], lead: 1.3, trough: [14.5, 19], crest: [19.5, 17], end: [22, 18] },
  ];
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const duty = loopWeight(over, hold, click);
    const surge = free * (pulse(click, 0, .18, .46) - .35 * pulse(click, .42, .62, .9));
    const rattle = free * ramp(click, .12, .26) * (1 - ramp(click, .5, 1));
    // Leaning back is a turn about the wall's foot, away from the water.
    const lean = (-7 * duty * (1 + wave(t, 2, -.12)) / 2 + 2.5 * hold - 3.5 * surge - 1.5 * near * (1 - hold) + 3 * x) * Math.PI / 180;
    const shift = (level: number) => -(level - 21) * Math.sin(lean);
    set(wall, { transform: `rotate(${lean * 180 / Math.PI} 9 21)` });
    shapes.forEach((w, i) => {
      const roll = 1.9 * duty * wave(t, 2, -.2 * i) + .7 * duty * wave(t, 1, .1 - .2 * i) - .8 * near - .4 * Math.max(0, -x) * near - 1.2 * surge;
      const height = (1 + .7 * duty * wave(t, 1, .25 - .2 * i)) * (1 - .8 * hold) + .7 * surge;
      const mid = (w.trough[1] + w.crest[1]) / 2;
      const ty = mid + (w.trough[1] - mid) * height, cy = mid + (w.crest[1] - mid) * height - .5 * surge;
      const sx = w.s[0] + shift(w.s[1]) + .35 * hold;
      const tx = w.trough[0] + roll + .3 * hold, cx = w.crest[0] + roll;
      const ey = mid + (w.end[1] - mid) * height + .4 * y - .7 * Math.max(0, x);
      set(waves[i], { d: `M${sx} ${w.s[1]}c${w.h[0]} ${w.h[1]} ${tx - w.lead - sx} ${ty - w.s[1]} ${tx - sx} ${ty - w.s[1]}`
        + `C${tx + 2.5} ${ty} ${cx - 2.5} ${cy} ${cx} ${cy}C${cx + 1.3} ${cy} ${w.end[0] - .6 + .3 * x} ${ey - .5} ${w.end[0] + .3 * x} ${ey}` });
    });
    rungs.forEach(({ level, line }, i) => {
      const count = 1.5 * duty * crest(t, 2, .1 - i * .25);
      const jitter = rattle * Math.sin(click * 40 + i * 1.7) * .9;
      const right = 6 + shift(level);
      set(line, { d: `M${2 - .9 * count + jitter + .3 * x} ${level - .4 * count}H${right}` });
    });
    pose(root, { x: .35 * x, y: .35 * y });
  };
};

export const Dessert: Drawing = root => {
  const body = part(root, "g");
  const drips = path(body, "");
  const cherry = part(body, "circle", { cx: 12, cy: 4, r: 2 });
  const bowl = path(root, "M20.804 14.869a9 9 0 0 1-17.608 0");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const shimmy = loopWeight(over, hold, click);
    const snap = free * (pulse(click, 0, .15, .4) - .3 * pulse(click, .36, .56, .84));
    const hop = free * (pulse(click, .06, .28, .54) - .08 * pulse(click, .54, .7, .88));
    // Each drip lengthens in turn like a dancer's fringe flicking left to right.
    const drip = (i: number, limit: number) => limit * shimmy * crest(t, 1.7, .25 - i * .2) + (i === 1 ? 1.7 : 1) * hold - (i === 1 ? .9 : .55) * snap;
    const a = drip(0, 1.05), b = drip(1, 1.5), c = drip(2, 1.05);
    set(drips, { d: `M10.162 3.167A10 10 0 0 0 2 13v${a}a2 2 0 0 0 4 0v${-1 - a}a2 2 0 0 1 4 0v${4 + b}a2 2 0 0 0 4 0v${-4 - b}`
      + `a2 2 0 0 1 4 0v${1 + c}a2 2 0 0 0 4-.006v${-c}a10 10 0 0 0-8.161-9.826` });
    const peek = near * (1 - hold);
    // Sideways the cherry rises with its lean so it never sinks into the dome line.
    set(cherry, { cx: 12 + .9 * x, cy: 4 - 1.05 * peek - .9 * Math.abs(x) + .3 * y - 2.4 * hop - 1.3 * shimmy * crest(t, .85, .1) });
    const sway = shimmy * wave(t, .85, .05);
    pose(body, { cx: 12, cy: 15, turn: 8 * sway + 1.5 * x * near });
    pose(bowl, { cx: 12, cy: 13, y: hold, turn: -3.2 * sway + 1.5 * x * near });
    pose(root, { x: .4 * x, y: .35 * y });
  };
};

export const Diameter: Drawing = root => {
  const dots = [part(root, "circle", { r: 2 }), part(root, "circle", { r: 2 })];
  const arcs = [path(root, ""), path(root, "")];
  const string = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const tug = loopWeight(over, hold, click);
    const snap = free * (pulse(click, 0, .14, .38) - .3 * pulse(click, .34, .52, .78));
    const swing = free * ramp(click, .05, .2) * (1 - ramp(click, .45, 1)) * Math.sin(click * 15);
    // Whichever pen pal faces the pointer leans toward it, blended without a switch.
    const toward = Math.max(0, Math.min(1, .5 + .55 * (-x - y)));
    const spin = (9 * swing + 5 * tug * wave(t, 2.1, .3)) * Math.PI / 180;
    const ends: Point[] = [[5, 5], [19, 19]].map(([cx, cy], i) => {
      const sign = i ? 1 : -1;
      const pull = tug * crest(t, 2.1, .25 - .5 * i);
      const out = 1.35 * pull - 1.7 * hold + .55 * snap + .35 * near * (1 - hold);
      const lean = 1.35 * (i ? 1 - toward : toward);
      const dx = cx - 12 + sign * out * .707, dy = cy - 12 + sign * out * .707;
      return [12 + dx * Math.cos(spin) - dy * Math.sin(spin) + lean * x, 12 + dx * Math.sin(spin) + dy * Math.cos(spin) + lean * y] as Point;
    });
    const [A, B] = ends;
    dots.forEach((dot, i) => set(dot, { cx: ends[i][0], cy: ends[i][1] }));
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const ux = (B[0] - A[0]) / len, uy = (B[1] - A[1]) / len;
    // Slack bows the string under pressure; it twangs at its own pitch while tugged.
    const bowAmt = 1.5 * hold + 1.1 * tug * wave(t, .7) * (1 - .5 * hold) - 1.2 * snap;
    const mx = (A[0] + B[0]) / 2 - uy * bowAmt, my = (A[1] + B[1]) / 2 + ux * bowAmt;
    const s0: Point = [A[0] + ux * 2, A[1] + uy * 2], s1: Point = [B[0] - ux * 2, B[1] - uy * 2];
    set(string, { d: `M${s0[0]} ${s0[1]}Q${2 * mx - (s0[0] + s1[0]) / 2} ${2 * my - (s0[1] + s1[1]) / 2} ${s1[0]} ${s1[1]}` });
    // Rim arcs leave each dot 87° off the string and flex flatter as they are tugged.
    const c = Math.cos(1.522), s = Math.sin(1.522);
    const radius = 10 * len / 19.8 + 1.4 * tug * crest(t, 2.1, 0) + .4 * hold;
    arcs.forEach((arc, i) => {
      const k = i ? -1 : 1;
      const ax = A[0] + 2 * (ux * c + k * uy * s), ay = A[1] + 2 * (uy * c - k * ux * s);
      const bx = B[0] - 2 * (ux * c - k * uy * s), by = B[1] - 2 * (uy * c + k * ux * s);
      set(arc, { d: `M${ax} ${ay}A${radius} ${radius} 0 0 ${i ? 0 : 1} ${bx} ${by}` });
    });
    pose(root, { x: .3 * x, y: .3 * y });
  };
};

export const Diamond: Drawing = root => {
  const gem = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const balance = loopWeight(over, hold, click);
    const spring = free * (pulse(click, 0, .17, .44) - .38 * pulse(click, .4, .6, .86));
    const shiver = free * ramp(click, .15, .3) * (1 - ramp(click, .5, 1)) * Math.sin(click * 44);
    // The top teeters first; side corners swing the other way a beat later.
    const teeter = balance * wave(t, 2.3);
    const counter = balance * wave(t, 2.3, -.13);
    const foot: Point = [11.995, 23.005];
    const lean = (12 * teeter + 6 * x * near) * Math.PI / 180;
    const rot = ([px, py]: Point): Point => {
      const dx = px - foot[0], dy = py - foot[1];
      return [foot[0] + dx * Math.cos(lean) - dy * Math.sin(lean), foot[1] + dx * Math.sin(lean) + dy * Math.cos(lean)];
    };
    const top = rot([11.995 + 1.1 * x * near, 1.005 - .9 * near * (1 - hold) + 3.4 * hold - 2.1 * spring + .6 * y]);
    const sideY = 12.005 + 1.3 * hold - .5 * spring + .4 * y;
    const span = 11 + 1.45 * hold - .5 * spring;
    const left = rot([.995 + 11 - span - .2 * shiver, sideY + 2.4 * counter - 1.1 * shiver]);
    const right = rot([22.995 - 11 + span + .2 * shiver, sideY - 2.4 * counter + 1.1 * shiver]);
    set(gem, { d: rounded([left, foot, right, top], [2.41, 2.41, 2.41, 2.41]) });
    pose(root, { x: .3 * x, y: .25 * y });
  };
};
