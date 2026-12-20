import { clamp, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

type Folder = { tab?: number; lean?: number; top?: number; tabTop?: number; left?: number; right?: number; bottom?: number };

// Lucide's folder outline. The tab slides by `tab`, the top edge leans by `lean`
// over a fixed floor, and every wall can move so the body can squash and bulge.
function folder({ tab = 0, lean = 0, top = 6, tabTop = 3, left = 2, right = 22, bottom = 20 }: Folder) {
  return `M${right - 2} ${bottom}a2 2 0 0 0 2-2L${right + lean} ${top + 2}a2 2 0 0 0-2-2H${12.1 + tab + lean}`
    + `a2 2 0 0 1-1.69-.9L${9.6 + tab + lean} ${tabTop + .9}A2 2 0 0 0 ${7.93 + tab + lean} ${tabTop}H${left + 2 + lean}`
    + `a2 2 0 0 0-2 2L${left} ${bottom - 2}a2 2 0 0 0 2 2Z`;
}

/** A pulse that may run past the loop end and finish at the start of the next lap. */
function lap(beat: number, period: number, start: number, peak: number, end: number) {
  return pulse(beat, start, peak, end) + pulse(beat + period, start, peak, end);
}

/** Lets small values through and eases large negative ones toward -limit. */
function floor(n: number, limit: number) {
  return n >= 0 ? n : -limit * (1 - Math.exp(n / limit));
}

/** Folds the page corner over its hinge from (14,2) to (20,8). Positive opens, negative curls tighter. */
function flap(node: SVGElement, f: number) {
  set(node, { transform: `matrix(${1 - f} ${f} ${f} ${1 - f} ${12 * f} ${-12 * f})` });
}

// The relabelled folder checks its own tab. The tab slides off along the top,
// the body leans after it, the right wall arrives late and everything shuffles home.
export const Folder: Drawing = root => {
  const outline = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const pop = go * pulse(click, 0, .18, .5);
    const ease = go * pulse(click, .38, .62, .95);
    const free = go * (1 - .8 * pulse(click, 0, .25, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.3;
    const slide = play * (pulse(beat, 0, .45, 1.3) - .45 * pulse(beat, 1.2, 1.45, 1.75));
    const lean = play * (pulse(beat, .15, .65, 1.45) - .5 * pulse(beat, 1.35, 1.6, 1.95));
    const late = play * (pulse(beat, .55, .9, 1.25) - .6 * pulse(beat, 1.15, 1.4, 1.65));
    // Two shuffles home: the right wall stamps in, then out, then the tab hops into the next lap.
    const stamp = play * (pulse(beat, 1.5, 1.66, 1.88) - .8 * lap(beat, 2.3, 1.84, 2.02, 2.24));
    const hop = play * lap(beat, 2.3, 2.0, 2.2, 2.5);

    set(outline, {
      d: folder({
        // The tab never slides past its own back corner, whatever the gaze adds.
        tab: floor(3.4 * x * look + 4.6 * slide - .5 * hold, 2.4),
        lean: 1.3 * x * look + 1.5 * lean,
        top: 6 + .6 * y * look + 2.2 * hold - 1.3 * pop + .4 * ease - .5 * near * look + .5 * stamp,
        tabTop: 3 + .5 * y * look - .9 * Math.abs(y) * look + 2.8 * hold - 2.2 * pop + .6 * ease - .9 * near * look
          - .8 * slide - 1.4 * hop,
        left: 2 - 1.1 * pop + .3 * ease,
        right: 22 + 1.2 * late - 1.6 * stamp + 1.1 * pop - .3 * ease,
        bottom: 20 + .3 * hold + .6 * Math.abs(stamp),
      }),
    });
  };
};

// The windbreak folder. The front flap tips forward to show you inside, the
// back stands up straight, then the flap fans shut again, right corner last.
export const FolderOpen: Drawing = root => {
  const outline = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const drop = go * pulse(click, 0, .2, .55);
    const flutter = go * pulse(click, .4, .65, 1) * wave(click, .2);
    const free = go * (1 - .8 * pulse(click, 0, .25, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2;
    const tip = play * (pulse(beat, 0, .45, 1.2) + .35 * pulse(beat, 1.5, 1.72, 2));
    const fan = play * pulse(beat, .9, 1.15, 1.5);
    const trail = play * (pulse(beat, .45, .9, 1.55) + .2 * pulse(beat, 1.55, 1.8, 2));
    const stand = play * pulse(beat, .1, .6, 1.4);

    // Flap height as a share of rest. The right corner can lag the left one.
    // Held shut, the flap stops a slit short of the back's top edge.
    const heightLeft = 1 - .14 * near * look - .45 * tip + .18 * fan + .12 * hold - .38 * drop + .08 * flutter;
    const heightRight = heightLeft + .32 * trail - .1 * fan;
    const slant = 1.6 * x * look + 1.4 * tip - 1.8 * hold + 1.2 * drop;
    const back = .5 * near * look + 1 * stand - .5 * drop - .3 * y * look;
    const at = (px: number, py: number) => {
      const h = mix(heightLeft, heightRight, clamp((px - 6) / 16));
      const k = slant * (20 - py) / 10;
      return `${px + k} ${20 - (20 - py) * h}`;
    };
    const flapTop = 20 - 10 * heightRight;

    set(outline, {
      d: `M${at(6, 14)}L${at(7.5, 11.1)}A2 2 0 0 1 ${at(9.24, 10)}L${at(20, 10)}A2 2 0 0 1 ${at(21.94, 12.5)}`
        + `L${at(20.4, 18.5)}A2 2 0 0 1 18.45 20H4a2 2 0 0 1-2-2V${5 - back}a2 2 0 0 1 2-2h3.9`
        + `a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2V${Math.max(8 - back + .5, mix(10, flapTop, .8))}`,
    });
  };
};

// The spare folder with no name, only a plus. The plus floats up to try the
// tab on as a label, the tab stretches to meet it, then it drops and bounces.
export const FolderPlus: Drawing = root => {
  const plus = part(root, "g");
  path(plus, "M12 10v6");
  path(plus, "M9 13h6");
  const outline = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const pop = go * pulse(click, 0, .18, .5);
    const settle = go * pulse(click, .35, .6, .95) * wave(click, .3);
    const free = go * (1 - .8 * pulse(click, 0, .25, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.9;
    const rise = play * pulse(beat, 0, .5, .95);
    const stretch = play * pulse(beat, .15, .55, 1.0);
    const fall = play * pulse(beat, .82, 1.08, 1.3);
    // It lands, bounces high, then a smaller hop carries over the loop seam.
    const bounce = play * (pulse(beat, 1.18, 1.42, 1.66) + .55 * lap(beat, 1.9, 1.66, 1.84, 2.04));
    const squash = play * (pulse(beat, 1.04, 1.16, 1.32) + .6 * pulse(beat, 1.58, 1.68, 1.8));

    // Gaze and rise share one budget so the plus stays under the tab's roof.
    const climb = floor(1.6 * y * look - 3.4 * rise, 3.8);
    pose(plus, {
      x: 2 * x * look - 1.3 * rise,
      y: climb + 2.4 * fall - 2 * bounce + 1.4 * hold - .4 * pop,
      sx: 1 - .08 * rise + .24 * squash - .4 * hold + .32 * pop + .08 * settle,
      sy: 1 + .08 * rise - .24 * squash + .12 * bounce - .4 * hold + .32 * pop + .08 * settle,
      cx: 12, cy: 13,
    });
    set(outline, {
      d: folder({
        // The tab widens over the rising plus like a label being tried on.
        tab: .9 * x * look + 2.6 * stretch,
        top: 6 + 1.7 * hold - .5 * pop + .4 * squash,
        tabTop: 3 - 1.1 * near * look * clamp(.5 - y) - 1.8 * stretch + 2 * hold - 1.2 * pop + .5 * squash,
        left: 2 - .9 * pop - .5 * settle - .3 * squash,
        right: 22 + .9 * pop + .5 * settle + .6 * squash,
        bottom: 20 + .2 * hold + .5 * squash,
      }),
    });
  };
};

// The strongbox that rattles the handle on the way out. The shutter slides
// across and back, the drawer below lifts to prove it is shut, then both seat.
export const Save: Drawing = root => {
  const body = part(root, "g");
  path(body, "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z");
  const label = path(body, "");
  const shutter = path(body, "");

  return ({ x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const snap = go * pulse(click, 0, .14, .45);
    const jump = go * pulse(click, .05, .25, .55);
    const out = go * pulse(click, .35, .6, .95);
    const free = go * (1 - .8 * pulse(click, 0, .25, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.2;
    const rattle = play * (pulse(beat, 0, .3, .62) - .7 * pulse(beat, .55, .78, 1.05) + .5 * pulse(beat, 1.5, 1.68, 1.9));
    const lift = play * pulse(beat, .7, 1.05, 1.45);
    const dip = play * pulse(beat, 1.3, 1.55, 1.85);
    // After the last shutter check the drawer pushes home and clunks once across the seam.
    const seat = play * (lap(beat, 2.2, 1.82, 2.0, 2.16) - .6 * lap(beat, 2.2, 2.08, 2.24, 2.42));
    // Leftward gaze and the back-rattle share one limit so the shutter clears the case corner.
    const shift = floor(1.9 * x * look + 1.8 * rattle - 2.2 * snap, 1.5);

    set(shutter, { d: `M${7 + shift} 3v${4 - .8 * dip + .6 * hold + .5 * seat}a1 1 0 0 0 1 1h${7 - .3 * Math.abs(rattle)}` });
    set(label, { d: `M17 21V${14 - 1.8 * lift + 2.6 * hold - .6 * out + .7 * dip + 1.8 * seat}a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1V21` });
    pose(body, {
      turn: 5 * x * look + 3 * rattle - 2 * seat,
      y: .6 * y * look + .8 * dip - 1.6 * jump + .4 * seat,
      sy: 1 - .06 * dip - .1 * hold + .05 * jump, sx: 1 + .05 * dip + .05 * hold,
      cx: 12, cy: 21,
    });
  };
};

// The canister in the roof tube. The cradle dips for a good throw, the arrow
// shoots up further than it needs to, then drifts down and the cradle sags.
export const Upload: Drawing = root => {
  const shaft = path(root, "");
  const head = path(root, "");
  const tray = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const launch = go * pulse(click, 0, .22, .58);
    const recoil = go * pulse(click, .02, .18, .42);
    const land = go * pulse(click, .5, .7, .95);
    const free = go * (1 - .8 * pulse(click, 0, .25, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.7;
    const crouch = play * pulse(beat, 0, .2, .42);
    const shoot = play * pulse(beat, .2, .55, 1.3);
    const narrow = play * pulse(beat, .2, .4, .6);
    // At the top the head flares open like a parachute and lets it drift.
    const flare = play * pulse(beat, .5, .66, 1.05);
    // Relieved of the throw, the cradle's rims spring up and wobble while the canister hangs.
    const relax = play * pulse(beat, .3, .5, 1.0) * wave(beat, .32, .1);
    const sag = play * pulse(beat, 1.0, 1.3, 1.7);
    // From below the cradle crouches and splays as if winding up a throw.
    const below = clamp(y) * look;

    const lift = -1.2 * near * look + 1.1 * y * look - 2.9 * shoot + 1.2 * crouch + 3.4 * hold - 2.8 * launch + .8 * land;
    const ax = 1.8 * x * look;
    const tip = 3 + lift;
    const base = 15 + lift + 1.6 * shoot - .5 * hold + 1.2 * launch;
    const wide = 5 - 1.7 * narrow + 1.1 * flare + .6 * hold - 1.2 * launch + .3 * land;
    const deep = 5 + .8 * narrow - .9 * flare - .6 * hold + .8 * launch;
    set(shaft, { d: `M${12 + ax} ${tip}V${base}` });
    set(head, { d: `M${12 + ax + wide} ${tip + deep}L${12 + ax} ${tip}L${12 + ax - wide} ${tip + deep}` });

    const bed = 21 + 1 * crouch + .9 * sag + .5 * hold - .9 * recoil + .5 * land + .8 * below;
    const bow = 1.4 * hold + .8 * sag + .5 * land + .9 * below;
    const splay = 1.1 * hold + .5 * crouch - .5 * recoil + 1.3 * below;
    const rims = 15 + .6 * crouch - 1.2 * recoil + .4 * sag + 1.2 * relax - .8 * below;
    const tilt = 1.2 * x * look;
    set(tray, {
      d: `M${21 + splay + tilt} ${rims - .6 * x * look}L21 ${bed - 2}a2 2 0 0 1-2 2Q12 ${bed + bow} 5 ${bed}`
        + `a2 2 0 0 1-2-2L${3 - splay + tilt} ${rims + .6 * x * look}`,
    });
  };
};

// The top sheet of a fresh ream fusses with where the first word goes. The
// bars part and look, then recross firmly, and the corner clears its throat.
export const FilePlus: Drawing = root => {
  path(root, "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z");
  const fold = path(root, "M14 2v5a1 1 0 0 0 1 1h5");
  const plus = part(root, "g");
  const bar = path(plus, "M9 15h6");
  const upright = path(plus, "M12 18v-6");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const spring = go * pulse(click, 0, .2, .52);
    const flick = go * pulse(click, .06, .26, .6);
    const settle = go * pulse(click, .45, .7, 1) * wave(click, .25);
    const free = go * (1 - .8 * pulse(click, 0, .25, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.1;
    // Apart only so far that it still reads as a plus: the bar keeps a right arm.
    const slideBar = play * (ramp(beat, 0, .26) - ramp(beat, .74, .86));
    const liftUp = play * (ramp(beat, .12, .36) - ramp(beat, .74, .86));
    // While apart, the upright leans to eye the gap, one way then the other.
    const peek = play * pulse(beat, .22, .45, .8) * wave(beat, .4, .15);
    // Two firm recrosses, the second firmer, each answered by the corner.
    const cross = play * (pulse(beat, .8, .88, 1.05) + 1.3 * pulse(beat, 1.32, 1.4, 1.58));
    const clear = play * (pulse(beat, .86, 1.0, 1.24) + 1.2 * pulse(beat, 1.38, 1.52, 1.8));
    // Pleased, the cross sidles toward the corner and the corner flicks back across the seam.
    const nudge = play * pulse(beat, 1.5, 1.78, 2.06);
    const ahem = play * lap(beat, 2.1, 1.86, 2.0, 2.2);

    set(bar, { transform: `translate(${-.9 * slideBar - .7 * peek + .4 * cross} ${-.2 * liftUp})` });
    set(upright, { transform: `translate(${.2 * peek} ${-1.1 * liftUp + .4 * cross}) rotate(${18 * peek} 12 15)` });
    pose(plus, {
      x: 1.6 * x * look + .9 * nudge, y: 1.5 * y * look - .9 * nudge - .7 * cross,
      sx: 1 + .06 * near * look - .4 * hold + .35 * spring + .26 * cross + .08 * settle, cx: 12, cy: 15,
    });
    // Positive folds the corner smaller on its hinge, so pressure curls it in tight.
    flap(fold, .2 * slideBar + .14 * near * look + .26 * look * clamp(x - y) + .55 * clear + .35 * ahem + .32 * hold + .55 * flick - .15 * settle);
  };
};

// The proofreader backs its pen up the slant like a runner, then two quick
// scratches. The page flinches at the corner each time.
export const FilePen: Drawing = root => {
  const page = part(root, "g");
  path(page, "M12.659 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v9.34");
  const fold = path(page, "M14 2v5a1 1 0 0 0 1 1h5");
  const pen = path(root, "M10.378 12.622a1 1 0 0 1 3 3.003L8.36 20.637a2 2 0 0 1-.854.506l-2.867.837a.5.5 0 0 1-.62-.62l.836-2.869a2 2 0 0 1 .506-.853z");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const flick = go * pulse(click, 0, .2, .55);
    const pop = go * pulse(click, .05, .22, .5);
    const landing = go * pulse(click, .45, .65, .9);
    const free = go * (1 - .8 * pulse(click, 0, .25, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.6;
    const backUp = play * (pulse(beat, 0, .45, .7) + .5 * pulse(beat, 1.0, 1.2, 1.4));
    const scratchA = play * pulse(beat, .62, .74, .9);
    const scratchB = play * pulse(beat, .86, .98, 1.15);
    const scratch = scratchA + scratchB;
    const wag = play * (scratchA - scratchB) + play * pulse(beat, 1.3, 1.45, 1.6) * .4;

    // Gaze splits along the pen's own slant and across it. Across, the top
    // swings about the nib; along, the pen reaches up or backs up the slant
    // like a runner. One of the two is always large, so no direction goes dead.
    // Turning up toward the page's open edge, it rises on its slant instead of
    // leaning all the way, keeping the gap at the edge open.
    const along = .707 * (x - y) * look, across = .707 * (x + y) * look;
    const slide = 1.8 * backUp - 1.1 * scratch + 1.5 * flick - .7 * hold - .3 * landing + 1.1 * along + .7 * clamp(-across);
    pose(pen, {
      x: slide, y: -slide,
      turn: 15 * across + 5 * clamp(-across) - 2 * near * look + 12 * wag - 14 * hold + 12 * flick,
      cx: 5, cy: 21,
    });
    pose(page, { turn: -2.5 * hold + 1.2 * scratch - 1.5 * across, cx: 12, cy: 22 });
    flap(fold, .3 * scratch + .1 * backUp + .5 * pop - .2 * hold + .18 * near * look);
  };
};

// The first-line writer hunts for the word. The nib lifts and circles in the
// air, dabs once, and the page's two loose ends reach up to see what it said.
export const SquarePen: Drawing = root => {
  const page = path(root, "");
  const pen = path(root, "M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const sweep = go * pulse(click, 0, .24, .6);
    const spring = go * pulse(click, .4, .62, 1) * wave(click, .22);
    const free = go * (1 - .8 * pulse(click, 0, .25, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.4;
    const lift = play * pulse(beat, 0, .3, 1.45);
    // One full loop in the air, eased in and out by the lift.
    const loop = 2 * Math.PI * clamp((beat - .25) / 1.0);
    const circle = play * pulse(beat, .15, .45, 1.4);
    // While it hunts the pen pivots on its loop, so it never hangs still before the dab.
    // It only tips clockwise, down from the raised corner, so the lifted top stays inside the frame.
    const hunt = play * pulse(beat, .2, .7, 1.4) * (1 - Math.cos(loop)) / 2;
    const dab = play * pulse(beat, 1.4, 1.52, 1.75);
    // The page ends start following the loop early and reach again after the dab.
    const follow = play * pulse(beat, .6, 1.0, 1.42);
    const reach = play * (pulse(beat, 1.5, 1.8, 2.15) + .6 * lap(beat, 2.4, 2.0, 2.22, 2.6));
    // Pleased with the word, the pen rocks back to read it.
    const admire = play * pulse(beat, 1.65, 2.0, 2.4);

    const raise = .9 * near * look + 1.6 * lift + 3 * sweep;
    pose(pen, {
      x: 1.6 * x * look + raise + 1.3 * circle * Math.sin(loop) - .6 * dab - 1.1 * hold,
      y: 1.6 * y * look - raise + 1.3 * circle * (1 - Math.cos(loop)) * .8 + .7 * dab + 1.1 * hold,
      // A pointer down the slant, where lift and gaze cancel, tips the pen about its nib.
      turn: 8 * clamp(y - x) * look + 9 * hold - 6 * sweep - 16 * admire + 12 * hunt,
      cx: 9, cy: 16,
    });
    const pinch = 1.4 * hold;
    const topEnd = 1.4 * reach + .9 * follow + .5 * near * look + pinch + .8 * spring;
    const sideEnd = 1.4 * reach + .6 * follow + .5 * near * look + pinch + .8 * spring;
    set(page, {
      d: `M${12 - .4 * topEnd} ${3 + topEnd}Q10 3 8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V16`
        + `Q21 14 ${21 - sideEnd} ${12 + .4 * sideEnd}`,
    });
  };
};

// The midnight signer and its lucky underline. The pen rocks onto its nib,
// the line creeps over to meet it, then runs out long and flicks at the end.
export const PenLine: Drawing = root => {
  const line = path(root, "");
  const pen = path(root, "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z");

  return ({ near, x, y, over, hold, t, click }) => {
    // A second press pins the nib before the long handle changes direction.
    const go = (1 - hold) * (1 - hold * hold);
    const shoot = go * pulse(click, 0, .22, .6);
    const kick = go * pulse(click, .05, .25, .55);
    const settle = go * pulse(click, .45, .7, 1) * wave(click, .25);
    const free = go * (1 - .8 * pulse(click, 0, .25, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.8;
    const rock = play * (pulse(beat, 0, .3, .7) - .5 * pulse(beat, 1.2, 1.4, 1.65));
    const meet = play * pulse(beat, .15, .55, 1.05);
    const stretch = play * pulse(beat, .75, 1.1, 1.5);
    const flick = play * pulse(beat, 1.15, 1.3, 1.6);
    // The pen sits back to watch the line run out.
    const watch = play * pulse(beat, .7, 1.0, 1.3);
    // The underline's tail settles with a second, smaller flick that the next rock picks up.
    const after = play * lap(beat, 1.8, 1.55, 1.72, 1.98);
    const wind = play * lap(beat, 1.8, 1.62, 1.8, 1.98);

    pose(pen, {
      turn: 9 * (x - y) * look + 8 * rock - 7 * watch - 5 * wind + 8 * hold - 10 * kick + 3 * settle,
      y: -.5 * near * look,
      cx: 2.6, cy: 21.4,
    });
    const shift = 1.2 * x * look;
    const start = 13 + shift - 4.5 * meet + 1.5 * stretch - 1.5 * hold;
    const end = 21 + shift - 3.6 * meet + 2.2 * stretch + .8 * after - 5 * hold + 2.4 * shoot + .6 * settle;
    const tail = Math.max(start + .2, end - 1.5);
    set(line, { d: `M${start} 21H${tail}L${end} ${21 - 1.6 * flick + .9 * after - 1.4 * kick}` });
  };
};

// The careful clipboard tests its grip. The clip lifts and opens, the board
// shrugs up underneath, then two soft bites before the proper one.
export const Clipboard: Drawing = root => {
  const clip = part(root, "rect", { width: 8, height: 4, x: 8, y: 2, rx: 1, ry: 1 });
  const board = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const spring = go * pulse(click, 0, .2, .45);
    const snap = go * pulse(click, .35, .48, .62);
    const bounce = go * pulse(click, .55, .75, .98);
    const free = go * (1 - .8 * pulse(click, 0, .25, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2;
    const open = play * pulse(beat, 0, .4, .95);
    const shrug = play * pulse(beat, .2, .55, 1.05);
    const bites = play * (pulse(beat, 1.0, 1.15, 1.32) + pulse(beat, 1.35, 1.5, 1.67) + 1.3 * pulse(beat, 1.7, 1.82, 2));

    const width = 8 + .8 * Math.abs(y) * look + 2.4 * open + .6 * spring - .6 * bites + .4 * hold;
    const height = 4 - .4 * open - 1.2 * bites - 1.6 * hold - .8 * snap;
    const lift = -1 * near * look + .5 * y * look - 1.8 * open + .5 * bites - 2.2 * spring + 1.2 * hold + .6 * snap;
    set(clip, { width, height, x: 12 - width / 2 + .9 * x * look, y: 2 + lift - .2 * open + .8 * hold });

    // Each bite jolts the shoulders, so the grip reads even at button size.
    const shoulders = 4 - .7 * near * look - 1.4 * shrug + .8 * bites + .8 * hold - .6 * bounce;
    const floor = 22 - .9 * hold - .7 * bounce;
    set(board, {
      d: `M16 ${shoulders}h2a2 2 0 0 1 2 2V${floor - 2}a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V${shoulders + 2}a2 2 0 0 1 2-2h2`,
    });
  };
};
