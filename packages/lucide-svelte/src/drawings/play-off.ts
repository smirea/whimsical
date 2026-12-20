import { part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

const n = (v: number) => Math.round(v * 1000) / 1000;

// Beats wrap across the loop seam so the last reply runs into the next lead.
// A release fades the loop out and hands it back as its echoes die away.
function beats({ t, over, hold, click }: Pose, period: number) {
  const free = 1 - hold;
  const live = free * over * (1 - pulse(click, 0, .18, .91));
  const time = t % period;
  const beat = (a: number, b: number, c: number) => live * (pulse(time, a, b, c) + pulse(time + period, a, b, c));
  const tap = (a: number, b: number, c: number) => free * pulse(click, a, b, c);
  return { free, live, beat, tap };
}

// A decaying shake for release replies. Zero at both ends of the timeline.
function ring(click: number, cycles: number) {
  return Math.sin(2 * Math.PI * click * cycles) * (1 - ramp(click, .15, 1)) * ramp(click, 0, .06);
}

// The two halves of the play arrow live on either side of the shutter.
// Upper moves along x or up-right, lower along the diagonal or down-left,
// so neither ever crosses the slash.
export const PlayOff: Drawing = root => {
  const upper = path(root, "m10.215 4.56 9.79 5.71a2 2 0 0 1 .003 3.458l-.393.23");
  const lower = path(root, "m16.042 16.042-8.034 4.686A2 2 0 0 1 5 19V5");
  const slash = path(root, "m2 2 20 20");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = beats(state, 2.2);
    const nudge = beat(0, .26, .6) + .72 * beat(1.08, 1.32, 1.64);
    const sweep = beat(.36, .6, .98) + .78 * beat(1.42, 1.66, 2.06);
    const sigh = beat(.7, 1.04, 1.5) + .85 * beat(1.78, 2.1, 2.56);
    const lift = tap(0, .16, .42) - .3 * tap(.34, .54, .8);
    const settle = tap(.1, .32, .62) - .45 * tap(.5, .7, 1);
    const along = free * .75 * (x + y);
    const side = free * .7 * (x - y);
    const out = (Math.abs(side) + side) / 2, back = (Math.abs(side) - side) / 2;
    const lean = free * near;
    const ux = .95 * lean + along + 1.45 * nudge - .92 * sweep + out + .7 * settle;
    const uy = along - out - .15 * sweep;
    pose(upper, { cx: 15.3, cy: 15.3, sx: 1 - .13 * hold, x: ux, y: uy, turn: 6 * nudge - 5 * sweep });
    const lx = .55 * lean + along - back + .45 * settle;
    const ly = .55 * lean + along + back + .45 * settle;
    pose(lower, { cx: 10, cy: 10, x: lx, y: ly + 1.1 * sigh, sx: (1 - .12 * hold) * (1 + .03 * sigh), sy: (1 - .12 * hold) * (1 - .09 * sigh) });
    pose(slash, { turn: 4.5 * side - 6 * sweep + 2.5 * lift, x: .4 * sweep, y: -.4 * sweep - .8 * lift, sx: 1 + .05 * hold });
  };
};

// The dart flies on its crease. The crease leads, the nose catches up.
export const SendHorizontal: Drawing = root => {
  const crease = path(root, "");
  const dart = path(root, "");
  return state => {
    const { near, x, y, hold, t } = state;
    const { free, live, beat, tap } = beats(state, 1.9);
    const stretch = beat(0, .28, .66) + .7 * beat(.95, 1.2, 1.56);
    const late = beat(.1, .4, .8) + .7 * beat(1.05, 1.32, 1.72);
    const tuck = beat(.46, .76, 1.12) + .75 * beat(1.4, 1.66, 2.04);
    const flutter = live * wave(t, .38) * (.7 + .3 * wave(t, 1.9, .2));
    const shoot = tap(0, .2, .5) - .35 * tap(.4, .6, .86);
    const trail = tap(.06, .3, .66);
    const h = 6.57 + .8 * flutter - 1.9 * hold - .7 * shoot;
    const tx = 3.1 - .45 * flutter - .9 * hold - .5 * shoot;
    const k = .95 * tuck + .3 * hold;
    const nx = Math.min(22.7, 22 + .7 * late);
    set(dart, { d: `M${n(tx)} ${n(12 - h)}a1 1 0 0 1 1.28-1.35L${n(nx - .62)} 11.08a1 1 0 0 1 0 1.84L${n(tx + 1.28)} ${n(12 + h + 1.35)}a1 1 0 0 1-1.28-1.35L${n(5.6 + k)} 13.29a3 3 0 0 0 0-2.58z` });
    set(crease, { d: `M${n(Math.min(22.9, 22 + 1.1 * stretch))} 12H${n(6 + k)}` });
    const gx = free * (.8 * x + .35 * near) + 1.6 * shoot;
    pose(dart, { x: gx, turn: free * (3 * near + 7 * y) - 4 * shoot, cx: 4, cy: 12 });
    pose(crease, { x: gx - 1.4 * trail, turn: free * (3 * near + 7 * y) - 4 * shoot, cx: 4, cy: 12 });
  };
};

// Eight identical teeth, so a quarter-turn whirl lands where it started.
const COG = [-112.5, -67.5, -22.5, 22.5, 67.5, 112.5, 157.5, -157.5];

export const ShieldCog: Drawing = root => {
  const shield = path(root, "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z");
  const teeth = COG.map(() => path(root, ""));
  const hub = part(root, "circle", { cx: 12.077, cy: 11.695, r: 3 });
  return state => {
    const { near, x, y, hold, t, click } = state;
    const { free, live, beat, tap } = beats(state, 2);
    const u = t % 2;
    // Two notches forward, then the oiled wheel rolls back while the teeth ripple round.
    // The rollback starts as the second brace lets go, and the oil ripple swells while it rolls.
    // Before the second notch the stiff wheel slips back a hair, and the rollback overshoots before the next lap.
    const notch = live * (ramp(u, .06, .22) - .14 * pulse(u, .3, .46, .62) + ramp(u, .6, .76) - 2 * ramp(u, .86, 1.6) - .25 * pulse(u, 1.56, 1.8, 2));
    const brace = beat(.06, .17, .4) + beat(.6, .71, .94) + .7 * beat(1.04, 1.3, 1.62) + .7 * beat(1.66, 1.88, 2.22);
    const oil = .6 + .5 * (beat(.7, 1.1, 1.6) + .7 * beat(1.4, 1.7, 2.1));
    // The wall sways with the rolling wheel, then sways back as it overshoots.
    const roll = beat(.9, 1.2, 1.56) - 1.1 * beat(1.56, 1.84, 2.26);
    // A held retap would replay the quarter turn on longer teeth, so pressure shortens it to a blink.
    // Both ends stay whole tooth steps at any pressure.
    const whirl = 90 * ramp(click, 0, .55 - .5 * hold) + 9 * tap(.42, .6, .9);
    const puff = tap(.05, .24, .56) - .35 * tap(.46, .64, .9);
    const cx = 12.077 + .6 * free * x, cy = 11.695 + .8 * free * y;
    const south = free * (y + Math.abs(y)) / 2;
    const r = 3 - .35 * hold + .2 * puff;
    const spin = 45 * notch + free * (12 * near + 16 * x) + whirl;
    COG.forEach((a, i) => {
      const angle = (a + spin) * Math.PI / 180;
      // The ripple runs round fixed positions, so the release whirl lands on the same pattern.
      const ripple = live * oil * .85 * Math.pow(.5 + .5 * Math.cos(2 * Math.PI * t - angle), 4);
      // Held teeth pull in but keep a clear tooth beyond the smaller hub.
      const outer = 4 - .4 * hold + ripple + .25 * puff + .18 * free * near;
      const c = Math.cos(angle), s = Math.sin(angle);
      set(teeth[i], { d: `M${n(cx + r * c)} ${n(cy + r * s)}L${n(cx + outer * c)} ${n(cy + outer * s)}` });
    });
    set(hub, { cx, cy, r });
    // A south approach braces the wall a little, as if someone were leaning on the gate.
    pose(shield, { cy: 13, sx: 1 - .075 * brace - .05 * south + .055 * puff - .02 * hold, sy: 1 + .02 * brace + .025 * south + .04 * puff - .04 * hold,
      x: .25 * free * x, y: .3 * free * y, turn: -4 * roll });
  };
};

// Points along the shield's crest, from its left shoulder over the peak to the right.
const CREST = [[4, 6], [5, 5], [6.6, 4.9], [8.2, 4.2], [9.8, 3.3], [11.24, 2.28], [12, 2], [12.76, 2.28], [14.2, 3.3], [15.8, 4.2], [17.4, 4.9], [19, 5], [20, 6]];

// The doorman ducks behind the shoulder arc, then peeks over the crest.
export const ShieldUser: Drawing = root => {
  const shield = path(root, "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z");
  const shoulders = path(root, "");
  const head = part(root, "circle", { cx: 12, cy: 11, r: 4 });
  return state => {
    const { near, x, y, hold, click } = state;
    const { free, live, beat, tap } = beats(state, 2.3);
    const sink = beat(0, .32, .72) + .6 * beat(1.2, 1.46, 1.8);
    const peek = beat(.6, .86, 1.24) + .65 * beat(1.66, 1.9, 2.36);
    const shiver = live * wave(state.t, .23) * (beat(.86, 1.04, 1.4) + .7 * beat(1.9, 2.06, 2.42));
    const pop = tap(0, .18, .44) - .4 * tap(.36, .56, .84);
    const square = tap(.08, .3, .62);
    // The heavy crest rocks after each duck. The doorman looks out on the other side.
    const lean = live * wave(state.t, 1.15, -.08);
    const hx = 12 + free * .95 * x - .55 * lean;
    const hy = 11 + free * (1.15 * y - .2 * near) + 1.45 * sink - 1.9 * peek + 1.25 * hold - 1.25 * pop;
    const r = 4 + .2 * free * near - .45 * sink - .2 * peek - .5 * hold + .15 * pop;
    const turn = 2.6 * shiver + free * 2.5 * x + 4.5 * lean;
    const sx = 1 + .05 * square - .03 * hold + .02 * ring(click, 3) * free + .04 * near * free;
    const sy = 1 - .03 * square - .02 * hold + .06 * y * free + .045 * (peek - sink);
    // Keep daylight between a peeking head and the crest as the shield actually stands, sloping sides included.
    const a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), clear = r + 2.7;
    let floor = 0;
    for (const [px, py] of CREST) {
      const ux = (px - 12) * sx, uy = (py - 21) * sy;
      const dx = hx - (12 + ux * c - uy * s), cy = 21 + ux * s + uy * c;
      if (Math.abs(dx) < clear) floor = Math.max(floor, cy + Math.sqrt(clear * clear - dx * dx));
    }
    set(head, { cx: hx, cy: soft(hy, floor + .7, floor), r });
    set(shoulders, { d: `M6.376 18.91a${n(6 + 1 * sink + 1.2 * hold)} ${n(6 + 1 * sink + 1.2 * hold)} 0 0 1 11.249.003` });
    pose(shoulders, { x: .35 * free * x - .25 * lean, y: -.3 * pop });
    pose(shield, { cy: 21, turn, sx, sy });
  };
};

// Each jolt kinks one bend of the bolt in turn and the case swells with it.
export const SmartphoneCharging: Drawing = root => {
  const frame = part(root, "rect", { x: 6, y: 2, width: 12, height: 20, rx: 2, ry: 2 });
  const bolt = path(root, "");
  return state => {
    const { near, x, y, hold, click } = state;
    const { free, live, beat, tap } = beats(state, 1.8);
    const zig = (s: number) => beat(s, s + .1, s + .3) + .9 * beat(s + .82, s + .92, s + 1.12);
    const a = zig(0), b = zig(.12), c = zig(.24), d = zig(.36);
    const flicker = live * wave(state.t, .09) * beat(1.42, 1.58, 1.84);
    const snap = tap(0, .17, .42) - .35 * tap(.34, .52, .8);
    set(bolt, { d: `M${n(12.667 + 1 * a)} ${n(8 - 1.4 * a)}L${n(10 - 1.2 * b)} 12h${n(4 + 1.2 * b + 1.1 * c)}L${n(11.333 - 1 * d)} ${n(16 + 1.4 * d)}` });
    // Under pressure the bolt squats but keeps enough height to read as a zigzag.
    pose(bolt, { x: free * .75 * x, y: free * .9 * y, turn: free * 9 * near + 7 * (b - c),
      sx: 1 + .1 * free * near + .2 * flicker + .25 * hold - .12 * snap, sy: 1 + .1 * free * near + .2 * flicker - .28 * hold + .38 * snap });
    const swell = a + b + c + d;
    // Each jolt kicks the case a little toward the bend that fired, so the case answers every hit.
    pose(frame, { sx: 1 + .08 * swell + .04 * free * near, sy: 1 + .025 * swell - .03 * hold, turn: 2.2 * free * ring(click, 6) + 1.5 * free * x + 3 * (a - d) + 1.6 * flicker });
  };
};

// Approach a limit with matching slope, so a bounded extreme eases in instead of parking.
function soft(v: number, knee: number, floor: number) {
  const room = knee - floor;
  return (v - knee) * room >= 0 ? v : knee - room * Math.tanh((knee - v) / room);
}

// A pulse runs left to right. The spike leaps when it arrives and the frame flinches a beat later.
// The spike column then sways on, shoving the next pulse through the loop seam.
const TRACE = [[17, 12], [15, 12], [13, 17], [11, 7], [9, 12], [7, 12]];

export const SquareActivity: Drawing = root => {
  const frame = part(root, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2 });
  const line = path(root, "");
  return state => {
    const { near, x, y, hold, click, t } = state;
    const { free, live, beat, tap } = beats(state, 2.1);
    // Pressure squeezes the trace low but keeps a readable kink.
    const flat = 1 - .62 * hold;
    const rebound = tap(0, .17, .44) - .45 * tap(.36, .56, .84);
    const south = free * (y + Math.abs(y)) / 2;
    // The frame shifts a little with the gaze, so every approach moves the largest contour.
    const fy = .35 * free * y;
    // The spike crouches as the pulse nears, then leaps. The second crouch wraps through the seam.
    const crouch = beat(1.94, 2.16, 2.48) + .85 * beat(.92, 1.1, 1.38);
    const leap = beat(.3, .48, .84) + .85 * beat(1.3, 1.46, 1.82);
    const shove = 1.6 * beat(.42, .66, 1.04) - 1.4 * beat(.9, 1.14, 1.5) + 1.4 * beat(1.4, 1.64, 2.02) - 1.3 * beat(1.88, 2.12, 2.56);
    const d = TRACE.map(([px, py]) => {
      const at = (px - 7) * .06;
      const run = beat(at, at + .14, at + .36) + .9 * beat(at + 1, at + 1.14, at + 1.36);
      // Flat ends hop up as the pulse passes, the peaks stretch away from the baseline.
      // Between beats the line keeps ticking, a small ripple running the same way as the pulse.
      let dy = (py < 12 ? -1.2 : py > 12 ? 1.2 : -2) * run + .75 * live * wave(t, 1.05, -at * 1.6);
      if (py === 7) dy += -1.2 * free * near * (1 - .7 * south) + 2.8 * crouch - 2 * leap - 2.2 * rebound;
      // A south approach digs the dip toward the viewer.
      if (py === 17) dy += 1.4 * rebound - 2 * crouch + .9 * leap + 1.3 * south;
      const sway = (px === 11 ? 1 : px === 13 ? .55 : 0) * .8 * live * wave(t, 2.1, .3) + (px === 11 ? 1.1 * shove + .8 * free * x : px === 13 ? .7 * shove + .2 * free * x : px === 9 ? .35 * shove : 0);
      const at12 = 12 + (py + dy - 12) * flat + .9 * free * y;
      // Daylight under the top border and above the bottom one, before the frame's own motion.
      const ly = soft(soft(at12, 6.9 + fy, 6 + fy), 17 + fy, 18 + fy);
      return `${n(px + sway)} ${n(ly)}`;
    });
    set(line, { d: `M${d.join("L")}` });
    pose(line, { x: .7 * free * x });
    const flinch = beat(.5, .62, .92) - .5 * beat(.82, .98, 1.3) + .7 * beat(1.48, 1.6, 1.9) - .45 * beat(1.82, 2, 2.36);
    // The clerk holds his breath while the spike crouches: the frame tightens, then flinches after the leap.
    pose(frame, { sx: 1 - .05 * flinch + .035 * crouch - .02 * hold, sy: 1 + .025 * flinch - .045 * crouch - .02 * hold, x: .3 * free * x, y: fy,
      turn: -2.6 * flinch + 1.6 * crouch + 2.4 * free * ring(click, 3) });
  };
};

// Three queues compete. The middle one cheats, the others stretch and drop in turn.
export const SquareKanban: Drawing = root => {
  const frame = part(root, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2 });
  const bars = [8, 12, 16].map(() => path(root, ""));
  return state => {
    const { near, x, y, hold, t } = state;
    const { free, live, beat, tap } = beats(state, 2.4);
    // Each outer queue stretches, then drops short while the other one takes its turn.
    // The right queue is already long, so it mostly answers by dropping.
    const right = 1.5 * beat(2.18, 2.44, 2.86) - 2.8 * beat(.56, .8, 1.18) + 1.4 * beat(1.08, 1.3, 1.66) - 2.6 * beat(1.6, 1.84, 2.26);
    const left = 2.6 * beat(.28, .54, .94) - 2.4 * beat(.9, 1.14, 1.52) + 2.5 * beat(1.3, 1.56, 1.96) - 2.2 * beat(1.98, 2.22, 2.64);
    // The middle shrinks as it hands letters over and sneaks back up in between.
    const mid = -1.6 * beat(2.16, 2.4, 2.86) + 1.1 * beat(.56, .82, 1.14) - 1.5 * beat(.98, 1.22, 1.62) + 1 * beat(1.58, 1.84, 2.2) - .5 * free * near;
    const pass = 1.1 * beat(2.16, 2.42, 2.9) - 1.05 * beat(.58, .82, 1.16) + 1.1 * beat(.98, 1.24, 1.62) - 1 * beat(1.58, 1.84, 2.2);
    const drop = tap(0, .2, .48) - .42 * tap(.4, .6, .88);
    const nod = tap(.12, .34, .64) - .4 * tap(.52, .72, 1);
    const fy = .3 * nod - .2 * hold + .5 * free * y;
    const ends = [14 + left, 11 + mid, 16 + right].map((e, i) => {
      const len = e + (i === 1 ? .8 : 1.8) * free * y + [1.2, 1.6, 1] [i] * drop;
      // A visible stem for the middle, daylight above the bottom border for all three.
      return soft(soft(len + (12.6 - len) * hold, 10.4, 9.5), 17.2 + fy, 18 + fy);
    });
    // The outer queues jostle the middle one, turn and turn about, and lean away as it leans in.
    const swings = [0, 1, 2].map(i => .95 * free * x + (i === 1 ? pass : .9 * live * wave(t, 1.2, i ? .5 : 0) + .6 * pass));
    // The outer feet stay clear of the side borders.
    swings[0] = soft(swings[0], -1.6, -2.1);
    swings[2] = soft(swings[2], 1.6, 2.1);
    // Where each outer bar passes the middle bar's foot, keep a clear gap.
    const at = (i: number) => 4 * (i - 1) + 12 + swings[i] * (ends[1] - 7) / (ends[i] - 7);
    swings[1] = soft(soft(swings[1], at(2) - 15.4, at(2) - 14.9), at(0) - 8.6, at(0) - 9.1);
    [8, 12, 16].forEach((bx, i) => set(bars[i], { d: `M${bx} 7L${n(bx + swings[i])} ${n(ends[i])}` }));
    // The board hangs from its top edge and tips toward whichever queue is heavier.
    pose(frame, { cy: 3, turn: -2.2 * nod + 1.5 * free * x - .9 * (right - left) - 1.3 * pass, y: fy });
  };
};

// The slide pushes forward and the frame bulges out behind it. She bounces on her stool between goes.
export const SquarePlay: Drawing = root => {
  const frame = path(root, "");
  const slide = path(root, "M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z");
  return state => {
    const { near, x, y, hold, click } = state;
    const { free, beat, tap } = beats(state, 1.8);
    const push = beat(0, .22, .5) + .8 * beat(.9, 1.1, 1.4);
    const bulge = beat(.12, .32, .66) + .8 * beat(1.02, 1.22, 1.58);
    const rock = beat(.38, .6, .96) + .8 * beat(1.28, 1.5, 1.92);
    // After each rock back the edge snaps in past rest and she hops on the stool, so the gap never parks.
    const snap = beat(.56, .76, 1.08) + .8 * beat(1.46, 1.66, 2);
    const hop = beat(.6, .76, .98) - .5 * beat(.86, 1, 1.2) + .8 * beat(1.5, 1.66, 1.88) - .4 * beat(1.76, 1.9, 2.1);
    const spring = tap(0, .18, .46) - .4 * tap(.38, .58, .86);
    const b = 1.5 * bulge - .75 * snap + 1.3 * Math.max(0, spring) - .3 * hold + .5 * free * near;
    set(frame, { d: `M5 3h14a2 2 0 0 1 2 2Q${n(21 + 2 * b)} 12 21 19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z` });
    pose(frame, { y: .35 * free * y, turn: 1.6 * snap, sx: 1 - .03 * hold + .03 * free * ring(click, 4), sy: 1 - .03 * hold - .03 * free * ring(click, 4) });
    pose(slide, { cx: 15, cy: 12, x: free * (.35 * near + 1.15 * x) + 1.5 * push - .9 * rock + 2.2 * spring - .4 * hold,
      y: free * 1.15 * y - 1 * hop, turn: free * (7 * near + 8 * y) + 7 * push - 9 * rock + 6 * hop,
      sx: 1 + .1 * push - .2 * hold, sy: 1 + .06 * push - .24 * hold + .08 * hop });
  };
};

// The sitter swings from one cheek straight to the other. The frame refuses to help.
export const SquareUser: Drawing = root => {
  part(root, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2 });
  const head = part(root, "circle", { cx: 12, cy: 10, r: 3 });
  const body = path(root, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = beats(state, 2.2);
    // Each try snaps to a cheek, then eases back while the collar is straightened for the next one.
    const left = beat(1.94, 2.18, 2.86), right = beat(.84, 1.08, 1.76);
    const side = 2.4 * (right - left);
    const cheek = left + right;
    const shrug = beat(0, .26, .64) + beat(1.1, 1.36, 1.74);
    // Two quick tugs at the collar before the next try.
    const tug = (a: number) => beat(a, a + .16, a + .34) + .8 * beat(a + .28, a + .44, a + .64);
    const collar = tug(.34) + tug(1.44);
    // Each tug jerks the head a little sideways, first one way, then the other.
    const jerk = (a: number) => beat(a, a + .16, a + .34) - .8 * beat(a + .28, a + .44, a + .64);
    const wiggle = .8 * (jerk(.34) - jerk(1.44));
    const rise = tap(0, .18, .46) - .4 * tap(.38, .58, .86);
    const broad = tap(.08, .3, .64) - .3 * tap(.5, .7, 1);
    const hx = 12 + free * 1.3 * x + side + wiggle;
    const hy = 10 + free * (1.2 * y - .15 * near) - 1.6 * collar + 1.6 * hold - 1.2 * rise;
    // Daylight between the head and the frame at the gaze and cheek extremes.
    const cx = soft(soft(hx, 15.2, 16), 8.8, 8), cy = soft(hy, 9.6, 8.9);
    set(head, { cx, cy });
    pose(head, { cx, cy, sx: 1 - .1 * free * near - .24 * cheek });
    const top = 17 - 1.5 * shrug + 1.2 * collar - .6 * hold + .5 * free * y;
    const w = 5 + .4 * hold + 1.1 * broad + .2 * shrug - .5 * collar;
    const s = .5 * side + .6 * free * x;
    set(body, { d: `M${n(12 - w + s)} 21V${n(top + 2)}a2 2 0 0 1 2-2H${n(10 + w + s)}a2 2 0 0 1 2 2V21` });
  };
};

// The pen scribbles the bottom line longer. The middle line wriggles with envy.
export const TextPen: Drawing = root => {
  const top = path(root, "");
  const middle = path(root, "");
  const bottom = path(root, "");
  const pen = path(root, "M21.377 14.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z");
  return state => {
    const { near, x, y, hold, t } = state;
    const { free, live, beat, tap } = beats(state, 2);
    const grow = beat(0, .62, 1.5) + .4 * beat(1.5, 1.76, 2.1);
    const scribble = live * wave(t, .25) * (.65 + .35 * wave(t, 2, .1));
    const bob = live * wave(t, .125, .25);
    const envy = beat(.5, .74, 1.02) - beat(.84, 1.08, 1.38) + .8 * beat(1.2, 1.44, 1.8) - .6 * beat(1.62, 1.86, 2.2);
    const flick = tap(0, .17, .44) - .35 * tap(.36, .56, .84);
    const settle = tap(.1, .3, .6) - .4 * tap(.48, .68, .96);
    const len = 1.7 * grow + .5 * hold;
    set(bottom, { d: `M${n(8 + len)} 19H3` });
    set(middle, { d: `M${n(12 + .6 * envy + .5 * settle)} 12Q7.5 ${n(12 + 1.6 * envy)} 3 12` });
    set(top, { d: `M${n(21 - .7 * settle)} 5H3` });
    // From above or below the nib still dips, so a north approach does not cancel the reach.
    pose(pen, { cx: 20, cy: 13, turn: free * (-7 * near - 2 * y - 5 * Math.abs(y)) + 3 * scribble + 12 * flick - 3 * hold,
      x: free * .7 * x + .55 * scribble - .35 * grow - .5 * hold, y: free * .35 * y + .3 * bob + .7 * hold - 1.1 * flick,
      sx: 1 - .07 * hold, sy: 1 - .07 * hold });
  };
};
