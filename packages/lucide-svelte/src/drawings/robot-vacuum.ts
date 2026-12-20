import { carryHover, part, remainingTurn, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Hover weight that survives a click without flashing back to rest.
function looping(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// A big release swing out and back, under a half turn. A second press brakes
// it evenly with remainingTurn instead of scaling the angle and flying back.
function whirl(click: number, hold: number, amount: number, lag = 0) {
  const out = pulse(click, lag, lag + .28, lag + .78) - .12 * pulse(click, lag + .66, lag + .8, 1);
  return amount * out * remainingTurn(hold);
}

export const RobotVacuum: Drawing = root => {
  const bot = part(root, "g");
  const body = part(bot, "ellipse", { cx: 12, cy: 12, rx: 10, ry: 10 });
  const face = part(bot, "g");
  const visor = path(face, "M17 12a5 5 0 0 0-10 0");
  const eye = path(face, "M12 12h.01");
  const mouth = path(face, "M11 17h2");
  const left = part(bot, "g");
  path(left, "M5 2v2.8");
  path(left, "M2 5h2.8");
  const right = part(bot, "g");
  path(right, "M19 2v2.8");
  path(right, "M22 5h-2.8");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.7;
    // He trundles right, bonks the same desk leg, rocks back proudly and goes again.
    const roll = h * (ramp(beat, 0, .5) - ramp(beat, .52, 1.55));
    const bonk = h * pulse(beat, .5, .56, .85);
    const proud = h * pulse(beat, .6, .9, 1.5) * wave(beat, .45, .1);
    const sweep = h * wave(t, 1.7, .15);
    const blink = h * pulse(beat, .52, .6, .74);
    // The visor swings back before the dizzy eye can catch it.
    const turn = whirl(click, hold, 147);
    const dizzy = free * pulse(click, .45, .65, 1);
    const bx = .3 * x + .8 * roll - .45 * bonk;
    set(body, { cx: 12, cy: 12 + 1.3 * hold, rx: 10 - .5 * bonk + .6 * hold, ry: 10 + .3 * bonk - 1.3 * hold });
    pose(bot, { x: bx, y: .3 * y, turn: 3 * proud + 2 * dizzy * wave(click, .22), cx: 12, cy: 22 });
    pose(face, { x: .6 * x, y: .6 * y + 1 * hold, turn: turn + 4 * proud, cx: 12, cy: 12 });
    pose(visor, { turn: 30 * sweep + 6 * x * near - 10 * bonk, sy: 1 - .2 * hold, cx: 12, cy: 12 });
    const ex = 12 + 1.1 * x + .8 * sweep + 1.1 * dizzy * Math.cos(click * 14);
    const ey = 12 + 1.1 * y - .3 * near + 1.1 * dizzy * Math.sin(click * 14);
    const lid = .6 * blink;
    set(eye, { d: `M${ex - lid} ${ey}h${.01 + 2 * lid}` });
    set(mouth, { d: `M${11 + .5 * x - .4 * bonk} ${17 + .4 * y - .3 * hold}h${2 + .8 * bonk}` });
    // Bumper whiskers: the right pair flinches on the bonk, the left pair trails.
    const sink = 1.9 * hold;
    pose(right, { y: sink, turn: 18 * bonk - 6 * roll + 6 * h * wave(t, 1.7 / 6) + 10 * hold + 14 * dizzy, cx: 19.5, cy: 5 });
    pose(left, { y: sink, turn: -6 * roll - 10 * hold - 14 * dizzy + 5 * h * wave(t, 1.7 / 4), cx: 4.5, cy: 5 });
  };
};

export const RotateCcwKey: Drawing = root => {
  const dial = part(root, "g");
  path(dial, "M3 12a9 9 0 1 0 9-9 9.74 9.74 0 0 0-6.74 2.74L3 8");
  const head = path(dial, "M3 3v5h5");
  const swing = part(root, "g");
  const key = part(swing, "g");
  path(key, "M12 7v6");
  path(key, "M12 9h2");
  part(key, "circle", { cx: 12, cy: 15, r: 2 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.1;
    // Three ratchet clicks backward, then the spring lets go and the clock hums on.
    const steps = ramp(beat, 0, .14) + ramp(beat, .32, .46) + ramp(beat, .64, .78);
    const wind = h * steps / 3 * (1 - ramp(beat, 1.15, 1.75));
    const tick = h * (pulse(beat, 0, .07, .3) + pulse(beat, .32, .39, .62) + pulse(beat, .64, .71, .94));
    const settle = h * pulse(beat, 1.55, 1.8, 2.1);
    // The key hangs from the arc's hub and swings behind every click.
    const lag = h * wave(t, 2.1, -.12);
    const jingle = tick * wave(t, .16);
    // The spring unwinds, the key follows a little late.
    const unwind = free * (pulse(click, 0, .18, .55) - .35 * pulse(click, .4, .6, .9));
    const twirl = whirl(click, hold, 150, .04);
    const shrink = 1 - .13 * hold - .06 * wind - .05 * unwind;
    pose(dial, { x: .4 * x, y: .4 * y, turn: -30 * wind + 5 * settle + 26 * unwind, sx: shrink + .04 * Math.abs(twirl) / 150, cx: 12, cy: 12 });
    pose(head, { turn: -14 * near - 18 * tick / 3 + 6 * x, cx: 3, cy: 8 });
    pose(swing, { x: .5 * x, y: .5 * y, turn: 14 * lag + 9 * jingle + 3 * h * wave(t, .35) + 6 * near * x, cx: 12, cy: 7 });
    pose(key, { turn: twirl, sx: 1 - .1 * hold - .24 * Math.abs(twirl) / 150, cx: 12, cy: 12 });
  };
};

export const RouteOff: Drawing = root => {
  const left = part(root, "circle", { cx: 6, cy: 19, r: 3 });
  const tether = path(root, "M9 19h8.5c.4 0 .9-.1 1.3-.2");
  const lower = path(root, "M21 15.3a3.5 3.5 0 0 0-3.3-3.3");
  const upper = path(root, "M5.2 5.2A3.5 3.53 0 0 0 6.5 12H12");
  const reach = path(root, "M15 5h-4.3");
  const right = part(root, "circle", { cx: 18, cy: 5, r: 3 });
  const slash = path(root, "m2 2 20 20");
  // Unit vector from the lower pin toward the upper one.
  const ux = .651, uy = -.759;
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // They strain toward each other, tremble at the barrier, then sigh and sag back.
    const strain = h * ramp(beat, 0, .7) * (1 - ramp(beat, 1.3, 2.1));
    const quiver = strain * .14 * wave(t, .14);
    const sigh = h * pulse(beat, 1.25, 1.6, 2.1);
    const wobble = h * wave(t, 1.1, .2);
    // Release: the pins bounce apart, then drift back toward each other.
    const apart = free * (pulse(click, 0, .14, .5) - .3 * pulse(click, .4, .62, .95));
    const pull = .7 * near + 1.2 * strain - .4 * sigh + quiver - .7 * hold - 1.5 * apart;
    const gx = .6 * x, gy = .6 * y;
    const lx = 6 + gx + pull * ux, ly = 19 + gy + pull * uy;
    const rx = 18 + gx - pull * ux, ry = 5 + gy - pull * uy;
    set(left, { cx: lx, cy: ly });
    set(right, { cx: rx, cy: ry });
    // Each pin drags its own stub, whose loose end flutters at the barrier.
    const flap = h * wave(t, .5) * (.35 + .5 * strain);
    set(tether, { d: `M${lx + 3} ${ly}L${17.5 - .4 * hold} ${19 + flap}c.4 0 .9-.1 1.3-.2` });
    set(reach, { d: `M${rx - 3} ${ry}L${10.7 + .4 * hold} ${5 - flap}` });
    pose(upper, { x: .3 * x, y: .3 * y, turn: 6 * flap - 3 * near * x, cx: 12, cy: 12 });
    pose(lower, { x: .3 * x, y: .3 * y, turn: -6 * flap + 3 * near * x, cx: 17.7, cy: 12 });
    pose(slash, { turn: 4 * wobble - 3 * apart, sx: 1 - .05 * hold, cx: 12, cy: 12 });
  };
};

const SAVE_BODY = "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4v.3";

export const SavePen: Drawing = root => {
  const disk = part(root, "g");
  path(disk, SAVE_BODY);
  const label = path(disk, "M13.33 13H8a1 1 0 0 0-1 1v7");
  const shutter = path(disk, "M7 3v4a1 1 0 0 0 1 1h7");
  const pen = path(root, "M14.363 17.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 1 0-3.004-3.004z");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // A lick of the nib, a fussy scribble at the label, a squint, then once more.
    const lick = h * pulse(beat, 0, .2, .4);
    const scrib = h * ramp(beat, .3, .45) * (1 - ramp(beat, 1.2, 1.45));
    const zig = scrib * wave(t, .2);
    const squint = h * pulse(beat, 1.3, 1.6, 2);
    const sway = h * wave(t, 2, .15);
    const nod = h * (pulse(beat, .45, .6, .8) + pulse(beat, .85, 1, 1.2));
    // Release: a looping flourish off the page while the disk settles.
    const u = ramp(click, 0, .7);
    const loop = free * pulse(click, 0, .35, .75);
    const fx = loop * (1.1 * Math.sin(2 * Math.PI * u) - .4), fy = -1.3 * loop * (1 - Math.cos(2 * Math.PI * u)) - .6 * loop;
    const settle = free * pulse(click, .2, .4, .85) * wave(click, .3);
    // Pressure drives the nib down along the barrel toward the label.
    const stab = hold;
    pose(disk, { x: .3 * x, y: .3 * y + .35 * hold, turn: 2.5 * sway - 1.5 * settle - 2 * squint, cx: 12, cy: 21 });
    pose(label, { y: .5 * zig * scrib, cx: 12, cy: 13 });
    pose(shutter, { y: .7 * nod + .3 * hold, cx: 11, cy: 5 });
    pose(pen, {
      x: .7 * x + .7 * near - .3 * scrib + .5 * zig + .4 * lick - .75 * stab + .5 * squint + fx,
      y: .5 * y - .5 * near - .5 * lick + .25 * zig + .7 * stab + .3 * squint + fy,
      turn: 7 * near + 10 * lick + 7 * zig + 12 * squint + 4 * stab + 12 * loop, cx: 13.2, cy: 21.3,
    });
  };
};

function plus(cx: number, cy: number, s: number) {
  return [`M${cx} ${cy + s}v${-2 * s}`, `M${cx + s} ${cy}h${-2 * s}`];
}

export const SavePlus: Drawing = root => {
  const disk = part(root, "g");
  path(disk, "M12.5 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V12");
  path(disk, "M16 13H8a1 1 0 0 0-1 1v7");
  const shutter = path(disk, "M7 3v4a1 1 0 0 0 1 1h7");
  const stem = path(root, "M19 22v-6");
  const bar = path(root, "M22 19h-6");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.6;
    // Two proud taps on the lid, the jar rocks from them, the shutter bobs last.
    const tap = h * (pulse(beat, 0, .1, .3) + .7 * pulse(beat, .32, .42, .62) + .5 * pulse(beat, 1.05, 1.15, 1.4));
    const rock = h * (pulse(beat, .12, .4, .85) - .8 * pulse(beat, .8, 1.15, 1.6));
    const bob = h * (pulse(beat, .35, .5, .7) + .6 * pulse(beat, .66, .8, 1) + .6 * pulse(beat, 1.2, 1.35, 1.6));
    const breathe = h * wave(t, 1.6, .35);
    // Release: the plus pops up off the corner and drops back with a bounce.
    const pop = free * (pulse(click, 0, .2, .55) - .3 * pulse(click, .45, .62, .85));
    const rise = free * pulse(click, .1, .3, .7);
    const px = 19 + .6 * x - .3 * rock - .5 * pop - .3 * h * wave(t, 1.6, .1);
    const py = 19 + .8 * y + .3 * y * y - .5 * near - .9 * tap + .3 * breathe + .7 * hold - 1.5 * pop + .5 * h * wave(t, 1.6, .6);
    const s = 3 + .4 * near + .55 * tap - .45 * hold + .5 * pop;
    const [v, hz] = plus(px, py, s);
    set(stem, { d: v });
    set(bar, { d: hz });
    // The squat keeps the bottom edge planted.
    pose(disk, { x: .35 * x, y: .35 * y, turn: -2.5 * rock + 1.5 * rise * wave(click, .4), sy: 1 - .12 * hold + .04 * rise, cx: 4, cy: 21 });
    pose(shutter, { y: .8 * bob - .3 * hold, cx: 11, cy: 5 });
  };
};

const CORNERS = [
  { d: "M3 7V5a2 2 0 0 1 2-2h2", ix: 1, iy: 1, sx: 1, sy: 0 },
  { d: "M17 3h2a2 2 0 0 1 2 2v2", ix: -1, iy: 1, sx: 0, sy: 1 },
  { d: "M21 17v2a2 2 0 0 1-2 2h-2", ix: -1, iy: -1, sx: -1, sy: 0 },
  { d: "M7 21H5a2 2 0 0 1-2-2v-2", ix: 1, iy: -1, sx: 0, sy: -1 },
];

export const ScanQrCode: Drawing = root => {
  const corners = CORNERS.map(c => path(root, c.d));
  const code = part(root, "g");
  const box = part(code, "rect", { x: 7, y: 7, width: 5, height: 5, rx: 1 });
  path(code, "M17 12v4a1 1 0 0 1-1 1h-4");
  const tick = path(code, "M17 8V7");
  const dot = path(code, "M7 17h.01");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // Two clockwise rounds of the monocle, then one satisfied nod.
    const nod = h * pulse(beat, 1.65, 1.9, 2.4);
    // Release: the frame snaps wide then clicks back into place.
    const snap = free * (pulse(click, 0, .14, .45) - .35 * pulse(click, .38, .55, .85));
    let dx = 0, dy = 0;
    CORNERS.forEach((c, i) => {
      const lead = h * (pulse(beat, .2 * i, .2 * i + .12, .2 * i + .34) + pulse(beat, .8 + .2 * i, .92 + .2 * i, 1.14 + .2 * i));
      dx += lead * (c.sx - .5 * c.ix);
      dy += lead * (c.sy - .5 * c.iy);
      const inward = .5 * near + .3 * lead + .8 * hold - .9 * snap;
      pose(corners[i], {
        x: .5 * x + inward * c.ix + .8 * lead * c.sx,
        y: .5 * y + inward * c.iy + .8 * lead * c.sy + .6 * nod,
      });
    });
    // The square darts after whichever corner is circling.
    pose(code, { x: .9 * x + .45 * dx, y: .9 * y + .45 * dy + 1.1 * nod - .5 * snap, sx: 1 - .06 * hold, cx: 12, cy: 12 });
    set(box, { x: 7 + .3 * hold, y: 7 + .3 * hold, width: 5 - .6 * hold, height: 5 - .6 * hold });
    const wink = h * pulse(beat, 1.7, 1.85, 2.05) + free * pulse(click, .5, .6, .75);
    set(dot, { d: `M${7 - .6 * wink} 17h${.01 + 1.2 * wink}` });
    set(tick, { d: `M17 ${8 - .5 * wink}V${7 + .5 * wink}` });
  };
};

const BLOCK_TOP = "M3 12V5.286c0-.394.11-.785.36-1.09a6 6 0 0 1 9.168-.133C12.996 4.6 13.637 5 14.35 5H19a2 2 0 0 1 2 2V12";

function seam(y: number, dx: number) {
  return `M21 ${y}H${13.414 + dx}a1 1 0 0 0-.707.293l-1.414 1.414a1 1 0 0 1-.707.293H${8.414 + dx}a1 1 0 0 1-.707-.293l-1.414-1.414A1 1 0 0 0 ${5.586 + dx} ${y}H3`;
}

export const ScratchBlocks: Drawing = root => {
  const stack = part(root, "g");
  const top = part(stack, "g");
  path(top, BLOCK_TOP);
  path(top, seam(12, 0));
  const base = path(stack, "M21 12V18a2 2 0 0 1-2 2h-5.586a1 1 0 0 0-.707.293l-1.414 1.414a1 1 0 0 1-.707.293H8.414a1 1 0 0 1-.707-.293l-1.414-1.414A1 1 0 0 0 5.586 20H5a2 2 0 0 1-2-2V12");
  const notch = path(stack, seam(12, 0), { opacity: 0 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.8;
    // Unclip, wiggle the tab about, let the notch chase it, then click home.
    const reach = near * free * (1 - over);
    const lift = 1.5 * h * ramp(beat, 0, .3) * (1 - ramp(beat, 1.3, 1.6)) + .5 * reach;
    const wiggle = h * ramp(beat, .2, .4) * (1 - ramp(beat, 1.2, 1.45)) * wave(t, .6);
    const chase = h * ramp(beat, .3, .5) * (1 - ramp(beat, 1.2, 1.45)) * wave(t, .6, -.12);
    const home = h * pulse(beat, 1.5, 1.6, 1.8);
    // Release: the top jumps once and clicks down, then the stack bounces.
    const hop = free * pulse(click, 0, .12, .3);
    const bounce = free * (pulse(click, .28, .42, .7) - .35 * pulse(click, .62, .76, .95));
    const up = 1.3 * lift + 1.6 * hop - .25 * home;
    const drop = 1.4 * lift - .6 * bounce;
    const squeeze = .9 * hold;
    pose(top, { x: .4 * x * free, y: .3 * y * free - up + squeeze, turn: 6 * wiggle + 3 * reach * x, cx: 12, cy: 9 });
    const my = 12 + drop + squeeze;
    const dx = 1.2 * chase + .3 * x * free;
    // The bottom seam hides under the top one until they part, so the rest has one line.
    set(notch, { d: seam(my, dx), opacity: ramp(up + drop, .05, .6) });
    set(base, { d: `M21 ${my}V18a2 2 0 0 1-2 2h-5.586a1 1 0 0 0-.707.293l-1.414 1.414a1 1 0 0 1-.707.293H8.414a1 1 0 0 1-.707-.293l-1.414-1.414A1 1 0 0 0 5.586 20H5a2 2 0 0 1-2-2V${my}` });
    pose(stack, { x: .3 * x, y: .4 * y - .9 * bounce, cx: 12, cy: 22 });
  };
};

export const ServerNas: Drawing = root => {
  const frame = part(root, "rect", { x: 2, y: 4, width: 20, height: 16, rx: 2 });
  const bars = [10, 14, 18].map(bx => path(root, `M${bx} 16V8`));
  const led = path(root, "M6 12h.01");
  const led2 = path(root, "M6 16h.01");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // A rising scale left to right, then a softer echo coming home right to left.
    let sing = 0;
    bars.forEach((bar, i) => {
      const up = h * pulse(beat, .18 * i, .18 * i + .2, .18 * i + .55);
      const echo = h * .85 * pulse(beat, .95 + .18 * (2 - i), 1.15 + .18 * (2 - i), 1.5 + .18 * (2 - i));
      const ripple = free * (pulse(click, .07 * i, .07 * i + .16, .07 * i + .45) - .3 * pulse(click, .07 * i + .4, .07 * i + .55, .07 * i + .8));
      sing += up + echo;
      const rise = 1.25 * (up + echo) + 1.3 * ripple + .5 * h * wave(t, 1, .55 - .12 * i);
      const top = 8 - .55 * rise - .5 * near * (1 - .3 * i) + 1.8 * hold + .6 * y;
      const bottom = 16 - 1.5 * rise - .3 * hold + .6 * y;
      set(bar, { d: `M${bx(i) + .8 * x} ${bottom}V${top}` });
    });
    // The lamp flashes with each note and the frame hums along.
    const glow = .5 * near + .45 * sing + .4 * free * pulse(click, 0, .1, .4);
    set(led, { d: `M${6 + .7 * x - .6 * glow} ${12 + .7 * y}h${.01 + 1.2 * glow}` });
    const blink2 = .5 * h * pulse(beat, 1.55, 1.75, 2);
    set(led2, { d: `M${6 + .7 * x - .6 * blink2} ${16 + .7 * y + .3 * hold}h${.01 + 1.2 * blink2}` });
    const hum = .2 * h * wave(t, .25), swell = .3 * sing;
    set(frame, { x: 2 + hum + .3 * x - swell, y: 4 + .3 * y + .4 * hold - swell, width: 20 + 2 * swell, height: 16 - .4 * hold + 2 * swell });
  };
};

function bx(i: number) {
  return 10 + 4 * i;
}

export const SignpostBig: Drawing = root => {
  const post = part(root, "g");
  const left = path(post, "M10 9H4L2 7l2-2h6");
  const right = path(post, "M14 5h6l2 2-2 2h-6");
  path(post, "M10 22V4a2 2 0 1 1 4 0v18");
  const base = path(root, "M8 22h8");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    // A see-saw of confident pointing, with a flap that trails each swing.
    const swing = h * wave(t, 1.8);
    const flapL = h * wave(t, .45, .1) * (.7 + .5 * Math.abs(wave(t, 1.8, .25)));
    const flapR = h * wave(t, .45, .35) * (.7 + .5 * Math.abs(wave(t, 1.8, .25)));
    const sway = h * wave(t, 1.8, .28);
    // Release: both arms whip, then settle in shrinking swings.
    const whip = free * (pulse(click, 0, .12, .34) - .6 * pulse(click, .28, .44, .66) + .25 * pulse(click, .6, .74, .92));
    const whipR = free * (pulse(click, .04, .16, .38) - .6 * pulse(click, .32, .48, .7) + .25 * pulse(click, .64, .78, .96));
    const point = 7 * near * x;
    pose(left, { turn: 12 * swing + 6 * flapL - 5 * near + point + 3 * y - 20 * whip, cx: 10, cy: 7 });
    pose(right, { turn: 12 * swing + 6 * flapR - 7 * near + point - 3 * y + 20 * whipR, cx: 14, cy: 7 });
    pose(post, { x: .3 * x, y: .3 * y + .5 * hold, turn: 2.5 * sway + .8 * x + 2 * whip, sy: 1 - .04 * hold, cx: 12, cy: 22 });
    set(base, { d: `M${8 + .3 * x - 1.1 * hold} ${22 + .3 * y}H${16 + .3 * x + 1.1 * hold}` });
  };
};

export const SixteenthNotes: Drawing = root => {
  const notes = part(root, "g");
  const frame = path(notes, "M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19");
  const beam = path(notes, "M21 6 9 9.5");
  const big = part(notes, "ellipse", { cx: 18, cy: 16, rx: 3, ry: 3 });
  const small = part(notes, "ellipse", { cx: 6, cy: 19, rx: 3, ry: 3 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.2;
    // Four quick sixteenth hops on the right, the left answering each a beat late,
    // then the beam drags the rusher back for the turnaround.
    let skip = 0, lag = 0;
    for (let k = 0; k < 4; k++) {
      const amp = [1, .75, .9, 1.15][k];
      skip += amp * pulse(beat, .15 * k, .15 * k + .05, .15 * k + .14);
      lag += amp * pulse(beat, .15 * k + .07, .15 * k + .13, .15 * k + .24);
    }
    const drag = h * pulse(beat, .6, .82, 1.2);
    const bob = near * (.35 + 1.05 * (1 - over) * free);
    // Release: the beams snap taut with a twang, the heads jolt up.
    const twang = free * (pulse(click, 0, .1, .3) - .5 * pulse(click, .25, .38, .55) + .2 * pulse(click, .5, .62, .8));
    const jolt = free * pulse(click, .03, .16, .45);
    const rHead = -1.1 * h * skip + .7 * drag + .3 * drag * wave(t, .15) - bob + .5 * hold - .8 * jolt + .4 * y;
    const lHead = -.7 * h * lag - .3 * drag - .6 * bob + .5 * hold - .5 * jolt + .4 * y;
    const rTop = rHead + .9 * hold - .4 * x - 1.1 * twang;
    const lTop = .45 * rHead + .55 * lHead - .9 * drag + .9 * hold + .4 * x + .8 * twang;
    const ry = 3 - .55 * hold, rx = 3 + .25 * hold;
    const rc = 16 + rHead + (3 - ry), lc = 19 + lHead + (3 - ry);
    set(frame, { d: `M21 ${rc}V${3 + rTop}a1 1 0 0 0-1.28-.96L9.72 ${4.957 + lTop}a1 1 0 0 0-.72.96V${lc}` });
    set(beam, { d: `M21 ${6 + rTop}L9 ${9.5 + lTop}` });
    set(big, { cx: 18 - (rx - 3), cy: rc, rx, ry });
    set(small, { cx: 6 - (rx - 3), cy: lc, rx, ry });
    pose(notes, { x: .4 * x, cx: 12, cy: 12 });
  };
};
