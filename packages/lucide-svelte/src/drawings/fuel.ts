import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

// Hover weight that survives a click and hands over smoothly to the release.
const liveOf = ({ over, hold, click }: Pose) => over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
// Early release payoff with a smaller settling beat.
const pop = (click: number, peak = .15) => pulse(click, 0, peak, peak + .26) - .32 * pulse(click, peak + .22, peak + .42, peak + .7);
// Decaying shake for release replies, zero at both ends of the timeline.
const shake = (click: number, start: number, beat: number) =>
  ramp(click, start, start + .08) * (1 - ramp(click, start + .08, 1)) * wave(click - start, beat);
// Scrub-safe position within a loop.
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;
const rad = (deg: number) => deg * Math.PI / 180;

export const Fuel: Drawing = root => {
  const cabinet = part(root, "g");
  const hose = path(cabinet, "");
  path(cabinet, "M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16");
  path(root, "M2 21h13");
  const bar = path(cabinet, "");
  return state => {
    const { near, x, y, t, hold, click } = state;
    const free = 1 - hold, live = liveOf(state);
    const flick = free * pop(click, .14);
    const swish = free * shake(click, .08, .3);
    // The loop swings out first, the cabinet and the gulp follow behind it.
    const swing = live * (wave(t, 2.2) + .4 * wave(t, 1.1, -.15));
    const gulp = live * Math.max(0, wave(t, 2.2, -.3)) ** 2;
    const s = 1.7 * swing + 2 * swish + .9 * x - .6 * hold;
    const ly = 17 + .7 * live * wave(t, 1.1, -.1) - 1.6 * hold + .8 * flick + .3 * y;
    const dl = 18 + .45 * s, rx = 22 + .4 * s;
    // The nozzle perks toward the pointer and flicks up like a scarf end.
    const a = rad(225 + 22 * near + 10 * x - 9 * y + 10 * live * wave(t, 1.1, .2) - 14 * hold + 58 * flick + 14 * swish);
    const hx = 21.41, hy = 8.58;
    set(hose, { d: `M14 13H16C17.105 13 ${dl} ${15 - 1.105} ${dl} 15V${ly}C${dl} ${ly + 2.667} ${rx} ${ly + 2.667} ${rx} ${ly}C${rx} ${ly - 3} 22 13 22 10.002C22 9.47 21.785 8.955 ${hx} ${hy}L${hx + 4.82 * Math.cos(a)} ${hy + 4.82 * Math.sin(a)}` });
    const by = 9 + 1.1 * gulp + .7 * hold;
    set(bar, { d: `M3 ${by}Q8.5 ${by + .9 * gulp} 14 ${by}` });
    pose(cabinet, { cx: 8.5, cy: 21, turn: 2.6 * live * wave(t, 2.2, -.14) + 2.4 * x - 2 * flick, sy: 1 - .05 * hold });
    pose(root, { x: .45 * x, y: .45 * y });
  };
};

export const Galaxy: Drawing = root => {
  const disc = part(root, "g");
  const spiral = part(disc, "g");
  path(spiral, "M16.005 15.108a5.041 6.52 28.25 0 0-8.008-6.217 5.041 6.52 28.25 0 0 8.008 6.217A11.884 7.288-60.76 0 1 4.029 7.001");
  const stars = [[17, 21], [7, 3]].map(([sx, sy]) => ({ node: path(root, ""), r: Math.hypot(sx - 12, sy - 12), a: Math.atan2(sy - 12, sx - 12) }));
  const arm = path(spiral, "M7.997 8.891a11.885 7.288-60.756 0 1 11.977 8.107");
  const core = part(root, "circle", { cx: 12, cy: 12, r: 1, fill: "currentColor" });
  return state => {
    const { near, x, y, t, hold, click } = state;
    const free = 1 - hold, live = liveOf(state);
    const burst = free * pop(click, .16);
    const swirl = live * wave(t, 2.4);
    const lag = live * wave(t, 2.4, -.12);
    const turn = 28 * swirl - 42 * hold + 26 * burst + 10 * x - 4 * y;
    const size = 1 - .1 * hold + .1 * burst + .03 * live * wave(t, 1.2);
    pose(spiral, { turn, sx: size });
    // The disc tips as if leaning to look for a missing star.
    const tip = live * (1 + wave(t, 2.4, .25)) / 2;
    pose(disc, { x: .5 * x, y: .5 * y, sy: 1 - .13 * tip - .05 * near, turn: 0 });
    pose(arm, { cx: 7.997, cy: 8.891, turn: 9 * lag - 5 * hold + 8 * burst - 4 * near });
    set(core, { cx: 12 + .45 * x + .3 * near, cy: 12 + .45 * y, r: 1 + .3 * live * (1 + wave(t, 1.2, .1)) / 2 + .2 * hold + .4 * burst });
    stars.forEach((star, i) => {
      // Stars follow the spiral loosely and wander on their own clock.
      const wander = live * wave(t, i ? 1.2 : 2.4, -.2 - .3 * i);
      const angle = star.a + rad(.8 * turn + 12 * wander);
      const r = star.r * (1 + .05 * live * wave(t, 2.4, .1 + .4 * i) + .13 * burst - .04 * hold);
      const twinkle = live * Math.max(0, wave(t, 1.2, i ? .55 : .05)) ** 6;
      const len = Math.max(.01, 1.1 * twinkle + .8 * burst);
      const px = 12 + r * Math.cos(angle) + .25 * x, py = 12 + r * Math.sin(angle) + .25 * y;
      const spin = rad(90 * twinkle);
      set(star.node, { d: `M${px - len / 2 * Math.cos(spin)} ${py - len / 2 * Math.sin(spin)}l${len * Math.cos(spin)} ${len * Math.sin(spin)}` });
    });
  };
};

export const Gamepad: Drawing = root => {
  const body = part(root, "g");
  const across = path(body, ""), down = path(body, "");
  const buttons = [[15, 13], [18, 11]].map(([bx, by]) => ({ node: path(body, ""), bx, by }));
  part(body, "rect", { width: 20, height: 12, x: 2, y: 6, rx: 2 });
  const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  return state => {
    const { near, x, y, t, hold, click } = state;
    const free = 1 - hold, live = liveOf(state);
    const jump = free * pop(click, .13);
    // The cross rocks up, right, down, left. Each push fades out before the next.
    const u = phase(t, 2.4) * 4, k = Math.floor(u) % 4;
    const push = live * Math.sin(Math.PI * (u % 1));
    const dx = dirs[k][0] * push + .8 * x, dy = dirs[k][1] * push + .8 * y;
    const cx = 8 + .75 * dx, cy = 12 + .75 * dy;
    // A pressed arm sinks into the shell and looks shorter.
    const sink = (dir: number) => .55 * Math.max(0, dir);
    // On release the cross flips once about its upright arm, never through a diagonal.
    const flip = 1 + free * .7 * (Math.abs(Math.cos(Math.PI * ramp(click, .12, .62))) - 1);
    set(across, { d: `M${cx - 2 * flip + sink(-dx)} ${cy}H${cx + 2 * flip - sink(dx)}` });
    set(down, { d: `M${cx} ${cy - 2 + sink(-dy)}V${cy + 2 - sink(dy)}` });
    buttons.forEach((b, i) => {
      const mash = live * Math.max(0, wave(t, .6, i ? .5 : 0)) ** 1.5 + hold;
      const w = .01 + .75 * mash;
      const by = b.by - .3 * near + .75 * mash - 1.5 * jump * (i ? .8 : 1) + .25 * y;
      set(b.node, { d: `M${b.bx - w / 2 + .3 * x} ${by}h${w}` });
    });
    pose(body, { cx: 12, cy: 18, turn: 3 * live * wave(t, 2.4, -.05) + 2.5 * x - 3 * free * shake(click, .1, .25), y: .5 * hold - .4 * jump, sy: 1 - .03 * hold });
    pose(root, { x: .4 * x, y: .5 * y });
  };
};

export const Gavel: Drawing = root => {
  const arm = part(root, "g");
  path(arm, "m14 13-8.381 8.38a1 1 0 0 1-3.001-3l8.384-8.381");
  const head = part(arm, "g");
  for (const d of ["m16 16 6-6", "m21.5 10.5-8-8", "m8 8 6-6", "m8.5 7.5 8 8"]) path(head, d);
  return state => {
    const { near, x, y, t, hold, click } = state;
    const free = 1 - hold, live = liveOf(state);
    // One firm tap, a long wavering doubt, then two quick brave ones.
    const u = phase(t, 2.4);
    const tap = pulse(u, .02, .12, .24) + pulse(u, .6, .66, .73) + pulse(u, .73, .79, .9);
    const doubt = pulse(u, .26, .42, .58) + .6 * pulse(u, .9, .96, 1);
    const quiver = doubt * wave(t, .12);
    const rebound = free * pop(click, .1);
    const ring = free * shake(click, .2, .07);
    const swing = live * (10 * tap - 8 * doubt + 1.6 * quiver) + 11 * hold - 9 * rebound + 3 * ring - 5 * near + 4 * x + 4 * y;
    pose(arm, { cx: 4.2, cy: 19.8, turn: swing });
    pose(head, { cx: 12.5, cy: 11.5, turn: -7 * near + 3 * (x - y) + live * (4 * tap - 3 * doubt) + 4 * hold - 3 * rebound + 5 * ring });
    pose(root, { x: .5 * x, y: .4 * y + .5 * hold });
  };
};

export const Gem: Drawing = root => {
  const facets = path(root, "");
  const outline = path(root, "");
  const girdle = path(root, "");
  // Rounded polygon through the gem's sharp corners. Each entry is a vertex and its tangent distance.
  const round = (pts: [number, number, number][]) => {
    const n = pts.length;
    const along = (a: number[], b: number[], d: number) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l];
    };
    let d = "";
    for (let i = 0; i < n; i++) {
      const p = pts[i], prev = pts[(i + n - 1) % n], next = pts[(i + 1) % n];
      const a = along(p, prev, p[2]), b = along(p, next, p[2]);
      d += `${i ? "L" : "M"}${a[0]} ${a[1]}Q${p[0]} ${p[1]} ${b[0]} ${b[1]}`;
    }
    return d + "Z";
  };
  return state => {
    const { near, x, y, t, hold, click } = state;
    const free = 1 - hold, live = liveOf(state);
    const flash = free * pop(click, .14);
    const twirl = free * ramp(click, .2, .75) * (1 - ramp(click, .75, 1));
    const spin = 2 * Math.PI * ramp(click, .2, .9);
    // The table tips toward the lamp. The facets slide as if she were turning.
    const tilt = .9 * live * wave(t, 2.4, -.25) + .6 * x;
    const turn = rad(15 * live * wave(t, 2.4) + 5 * x);
    const p = .9 * live * wave(t, 2.4, -.22) + .35 * x + 1.1 * twirl * Math.sin(spin);
    const pb = -.5 * twirl * (1 - Math.cos(spin)) - .5 * hold;
    const top = 3 + 1.7 * hold - .6 * near + .3 * flash;
    const tl = top - .8 * tilt, tr = top + .8 * tilt;
    const gl = 9 - .5 * tilt, gr = 9 + .5 * tilt;
    set(outline, { d: round([[6, tl, 1], [18, tr, 1], [22.49, 8.98 + .5 * tilt, 1.48], [12 + p, 23.41 + pb, 2.77], [1.51, 8.98 - .5 * tilt, 1.48]]) });
    set(girdle, { d: `M2 ${gl}L22 ${gr}` });
    const topAt = (fx: number) => tl + (tr - tl) * (fx - 6) / 12;
    const girdleAt = (fx: number) => gl + (gr - gl) * (fx - 2) / 20;
    const wide = 1 + .6 * flash;
    const t1 = 12 + Math.min(5.5, 5 * wide) * Math.sin(turn - rad(17.46)), t2 = 12 + Math.min(5.5, 5 * wide) * Math.sin(turn + rad(17.46));
    const g1 = 12 + 10 * Math.sin(turn - rad(23.58) * wide), g2 = 12 + 10 * Math.sin(turn + rad(23.58) * wide);
    set(facets, { d: `M${t1} ${topAt(t1)}L${g1} ${girdleAt(g1)}L${12 + p} ${22 + pb}L${g2} ${girdleAt(g2)}L${t2} ${topAt(t2)}` });
    pose(root, { x: .35 * x, y: .4 * y, cy: 22, turn: 2 * x });
  };
};

export const Germ: Drawing = root => {
  const body = part(root, "g");
  const ends: [number, number, number, number][] = [[11.925, 3.848, 11, 2], [18, 3.804, 19, 2], [20.196, 6, 22, 5], [19.526, 13.87, 22, 16],
    [15, 18.528, 16, 21], [9, 20, 9, 22], [4.746, 17.627, 2, 19], [5, 12, 3, 10]];
  const feelers = ends.map(([bx, by, tx, ty], i) => ({ node: path(body, ""), bx, by, vx: tx - bx, vy: ty - by, order: i / ends.length }));
  const dots = [[13, 15], [9, 16]].map(([dx, dy]) => ({ node: path(body, ""), dx, dy }));
  path(body, "M9.33 7.035c-.51 1.478-1.786 2.93-3.09 3.794A5 5 0 0 0 9 20a12.1 12.1 0 0 0 11.902-9.916A6 6 0 0 0 9.33 7.035");
  const nucleus = part(body, "circle", { cx: 15, cy: 9, r: 2 });
  return state => {
    const { near, x, y, t, hold, click } = state;
    const free = 1 - hold, live = liveOf(state);
    const burst = free * pop(click, .14);
    const bounce = free * (pulse(click, .08, .24, .46) - .4 * pulse(click, .42, .58, .8));
    for (const f of feelers) {
      // The wave runs clockwise around the body, each feeler a little after the last.
      const w = live * wave(t, 1.2, -f.order);
      const len = Math.hypot(f.vx, f.vy);
      const toward = Math.max(0, (f.vx * x + f.vy * y) / len);
      const k = (1 + .2 * near + .55 * toward + .22 * live * Math.max(0, w)) * (1 - .55 * hold) + .45 * burst;
      const a = rad(24 * w);
      const vx = (f.vx * Math.cos(a) - f.vy * Math.sin(a)) * k, vy = (f.vx * Math.sin(a) + f.vy * Math.cos(a)) * k;
      set(f.node, { d: `M${f.bx} ${f.by}l${vx} ${vy}` });
    }
    const u = phase(t, 2.4);
    dots.forEach((d, i) => {
      const blink = pulse(u, .44 + .12 * i, .49 + .12 * i, .54 + .12 * i) * live;
      const w = .01 + 1.1 * blink;
      set(d.node, { d: `M${d.dx - w / 2} ${d.dy}h${w}` });
    });
    // Nucleus traces a lazy figure eight and leans toward the visitor.
    set(nucleus, {
      cx: 15 + .85 * live * wave(t, 2.4, .1) + .7 * x,
      cy: 9 + .7 * live * wave(t, 1.2, .1) + .6 * y - 1 * bounce,
      r: 2 - .05 * hold + .2 * burst,
    });
    const squirm = live * wave(t, 1.2, -.2);
    pose(body, { cx: 12.5, cy: 13, turn: 4 * live * wave(t, 2.4, -.15) + 3 * x, sx: 1 + .045 * squirm - .07 * hold + .05 * burst, sy: 1 - .045 * squirm - .07 * hold + .05 * burst, x: .5 * x, y: .45 * y });
  };
};

export const Ghost: Drawing = root => {
  const eyes = [9, 15].map(ex => ({ node: path(root, ""), ex }));
  const sheet = path(root, "");
  return state => {
    const { near, x, y, t, hold, click } = state;
    const free = 1 - hold, live = liveOf(state);
    const hop = free * pop(click, .14);
    const flare = free * pulse(click, .05, .22, .7);
    // A ripple runs along the hem from left to right.
    const dy = [0, 1, 2, 3, 4].map(k => .6 * live * wave(t, 1.2, -k / 4) - 1.1 * hold + .5 * flare);
    const f = 1 - .09 * hold + .13 * flare + .02 * live * wave(t, 1.2, -.5);
    const X = (px: number) => 12 + (px - 12) * f;
    const P = (px: number, py: number, k: number) => `${X(px)} ${py + dy[k]}`;
    set(sheet, {
      d: `M${P(7.528, 20.472, 1)}A1.6 1.6 0 0 1 ${P(9.805, 20.472, 1)}L${P(10.862, 21.528, 2)}A1.6 1.6 0 0 0 ${P(13.138, 21.528, 2)}L${P(14.195, 20.472, 3)}A1.6 1.6 0 0 1 ${P(16.472, 20.472, 3)}L${P(17.586, 21.586, 4)}A1.4 1.4 0 0 0 ${P(20, 20.586, 4)}L20 10A8 8 0 0 0 4 10L${P(4, 20.586, 0)}A1.4 1.4 0 0 0 ${P(6.414, 21.586, 0)}Z`,
    });
    const u = phase(t, 2.4);
    const open = 1 - Math.max(hold, live * pulse(u, .7, .75, .8));
    const tall = 1 + .3 * near + 1.1 * hop + .3 * flare;
    for (const e of eyes) {
      const cx = e.ex + 1.1 * x, cy = 10.5 + .9 * y;
      const wd = (1 - open) * .65;
      set(e.node, { d: `M${cx - wd} ${cy - open * tall / 2}L${cx + wd} ${cy + open * tall / 2}` });
    }
    const drift = live * (.5 + .5 * wave(t, 2.4, -.1));
    pose(root, { x: .5 * x, y: .5 * y - 1 * drift - 1.4 * hop + .5 * hold, turn: 2 * x + 2 * live * wave(t, 2.4, .15) });
  };
};

export const Glasses: Drawing = root => {
  const front = part(root, "g");
  const lenses = [6, 18].map(cx => part(front, "ellipse", { cx, cy: 15, rx: 4, ry: 4 }));
  const bridge = path(front, "");
  const temples = [path(root, "M2.5 13 5 7c.7-1.3 1.4-2 3-2"), path(root, "M21.5 13 19 7c-.7-1.3-1.5-2-3-2")];
  return state => {
    const { near, x, y, t, hold, click } = state;
    const free = 1 - hold, live = liveOf(state);
    const hop = free * pop(click, .13);
    const spring = free * shake(click, .12, .14);
    // They slip slowly down the nose until the bridge shoves them back up.
    const u = phase(t, 2.4);
    const slip = ramp(u, 0, .55) * (1 - ramp(u, .56, .7));
    const shove = pulse(u, .5, .58, .72);
    const waggle = pulse(u, .6, .7, .98) * wave(t, .3);
    const scan = wave(t, .8);
    const dx = live * .7 * scan + .8 * x;
    const dy = live * 1.4 * slip + .7 * y + .4 * hold - 1.4 * hop;
    const rx = 4 + .25 * hold, ry = 4 - 1 * hold + .15 * hop;
    lenses.forEach(l => set(l, { rx, ry }));
    const lift = 1.3 * live * shove + 1.1 * hop + .3 * near;
    set(bridge, { d: `M14 15C14 ${13.895 - lift} 13.105 ${13 - lift} 12 ${13 - lift}C10.895 ${13 - lift} 10 ${13.895 - lift} 10 15` });
    pose(front, { x: dx, y: dy });
    // Temples hang from the lens rims and lag behind them.
    temples.forEach((temple, i) => {
      const side = i ? 1 : -1;
      const hx = 12 + side * 6 + side * .875 * rx + dx, hy = 15 - .5 * ry + dy;
      const hinge = [12 + side * 9.5, 13];
      const turn = side * (3 * (dy - .4 * x * side) + 9 * live * waggle + 14 * spring) - side * 3 * near;
      pose(temple, { x: hx - hinge[0], y: hy - hinge[1], cx: hinge[0], cy: hinge[1], turn });
    });
    pose(root, { x: .3 * x, y: .2 * y });
  };
};

export const Goal: Drawing = root => {
  const flag = path(root, "");
  const outer = path(root, ""), inner = path(root, "");
  const arc = (r: number, from: number, to: number, sweep: number) =>
    `M${12 + r * Math.cos(rad(from))} ${13 + r * Math.sin(rad(from))}A${r} ${r} 0 1 ${sweep} ${12 + r * Math.cos(rad(to))} ${13 + r * Math.sin(rad(to))}`;
  return state => {
    const { near, x, y, t, hold, click } = state;
    const free = 1 - hold, live = liveOf(state);
    const snap = free * pop(click, .12);
    const whip = free * shake(click, .1, .12);
    const ripIn = free * (pulse(click, .04, .18, .42) - .3 * pulse(click, .38, .56, .8));
    const ripOut = free * (pulse(click, .14, .3, .54) - .3 * pulse(click, .5, .68, .92));
    // Pole sways about its foot. The pennant flutters on a faster clock.
    const s = rad(live * (5 * wave(t, 2.2) + 2.5 * wave(t, 1.1, .2)) + 5 * x - 6 * snap - 2 * hold);
    const ux = Math.sin(s), uy = -Math.cos(s), vx = -uy, vy = ux;
    const at = (v: number, u: number) => [12 + v * vx + u * ux, 13 + v * vy + u * uy];
    const flap = live * wave(t, 1.1, -.1);
    const top = at(0, 11), foot = at(0, 3);
    const tip = at(8 + 1.1 * snap - .3 * hold, 7 + .75 * flap + .7 * near - .4 * y + 1.5 * whip - .5 * hold);
    const bend = .9 * live * wave(t, 1.1, -.35) + .4 * near + .8 * whip;
    const c1 = at(4, 9 + bend - .3 * hold), c2 = at(4, 5 + bend);
    set(flag, { d: `M12 13L${top[0]} ${top[1]}Q${c1[0]} ${c1[1]} ${tip[0]} ${tip[1]}Q${c2[0]} ${c2[1]} ${foot[0]} ${foot[1]}` });
    // The inner ring chases the outer one round, a beat behind.
    // Turning back up toward the pennant is damped so neither ring end meets it.
    const soft = (turn: number) => turn > 0 ? turn : .3 * turn;
    const ro = soft(live * 11 * wave(t, 2.2, -.12) + 5 * x + 3 * y);
    const ri = soft(live * 15 * wave(t, 2.2, -.3) + 7 * x + 2 * y);
    set(outer, { d: arc(9 - .9 * hold + 1.1 * ripOut, -17.98 + ro, 243.69 + ro, 1) });
    set(inner, { d: arc(5 - 1 * hold + 1.3 * ripIn, -143.09 + ri, -371.34 + ri, 0) });
    pose(root, { x: .4 * x, y: .35 * y });
  };
};

export const Grape: Drawing = root => {
  const stem = path(root, "");
  const centres = [[16.6, 15.89], [8.11, 7.4], [12.35, 11.65], [13.91, 5.85], [18.15, 10.09], [6.56, 13.2], [10.8, 17.44], [5, 19]];
  const berries = centres.map(([bx, by]) => {
    // Depth down the bunch from the stalk, 0 at the top and 1 at the lowest cousin.
    const depth = Math.min(1, Math.max(0, ((bx - 16.11) * -.707 + (by - 7.89) * .707) / 15.7));
    return { node: part(root, "circle", { cx: bx, cy: by, r: 3 }), bx, by, depth };
  });
  const order = [...berries].sort((a, b) => a.depth - b.depth);
  return state => {
    const { near, x, y, t, hold, click } = state;
    const free = 1 - hold, live = liveOf(state);
    const shuffle = free * shake(click, .3, .18);
    const drop = free * (pulse(click, .02, .18, .4) - .45 * pulse(click, .36, .52, .74));
    const swing = live * wave(t, 2.4);
    const dangle = live * (1 + wave(t, 2.4, -.3)) / 2;
    order.forEach((b, i) => {
      // Lower berries swing wider and later, like a bunch on a string.
      const a = rad((3 * live * wave(t, 2.4, -.06 - .1 * b.depth) - 3 * x) * (.4 + b.depth));
      let px = 22 + (b.bx - 22) * Math.cos(a) - (b.by - 2) * Math.sin(a);
      let py = 2 + (b.bx - 22) * Math.sin(a) + (b.by - 2) * Math.cos(a);
      const jostle = .45 * live * wave(t, 1.2, -i / 8) + .5 * shuffle * (i % 2 ? 1 : -1);
      const reach = .32 + .5 * b.depth;
      px += .707 * jostle + reach * x - .45 * hold * (px - 12) / 6;
      py += .707 * jostle + reach * y - .45 * hold * (py - 12) / 6;
      if (b.depth === 1) {
        // The lowest cousin keeps edging off to see the world.
        const out = .9 * dangle + 1.6 * drop;
        px += -.707 * out + .3 * swing;
        py += .707 * out;
      }
      set(b.node, { cx: px, cy: py });
    });
    // The stalk end rides with the top berries.
    const a0 = rad((3 * live * wave(t, 2.4, -.06) - 3 * x) * .4);
    const ax = 22 + (16.11 - 22) * Math.cos(a0) - (7.89 - 2) * Math.sin(a0), ay = 2 + (16.11 - 22) * Math.sin(a0) + (7.89 - 2) * Math.cos(a0) + .3 * y;
    set(stem, { d: `M${22 + .8 * x - .8 * near + .4 * live * wave(t, 1.2, -.2)} ${5 + .4 * y - .6 * hold}L22 2L${ax + .3 * x} ${ay}` });
  };
};
