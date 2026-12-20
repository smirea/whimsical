import { mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Carry the press through the first few frames as the player's pressure drops.
// A second press can take the load back at any point during the stroke.
function spring(pressure: number, click: number, peak: number, stay: number, end: number) {
  const rise = ramp(click, 0, peak);
  const load = pressure + (1 - pressure) * (ramp(click, 0, .12 - .09 * ramp(pressure, 0, .32)) - rise);
  const stroke = (1 - pressure) * (rise - ramp(click, stay, end));
  return { load, stroke, free: 1 - load - stroke };
}

// Ease between flat [time, value, time, value, …] keys. A part that lags reads
// the same keys a little earlier in the loop, wrapping past zero.
function track(t: number, period: number, keys: readonly number[], lag = 0) {
  const at = ((t - lag) % period + period) % period;
  for (let i = 2; i < keys.length; i += 2) {
    if (at < keys[i]) return mix(keys[i - 1], keys[i + 1], ramp(at, keys[i - 2], keys[i]));
  }
  return keys[keys.length - 1];
}

// PanelRightOpen tiptoes up to the partition to listen, PanelRightClose
// shoulders it shut. Both habits blend through a swap, so either glyph can
// finish the other's pose.
const SIDLE = [0, 0, .1, 1.1, .16, .9, .26, 2, .32, 1.8, .44, 2.8, .62, 2.3, .8, 2.8, .96, 2.3, 1.42, 2.2, 1.62, -2.1, 1.78, -1.4, 1.96, -1.9, 2.25, 0];
const EAR = [0, 0, .44, 12, .62, 4, .72, 16, .86, 6, 1, 15, 1.44, 10, 1.62, -8, 1.8, 6, 2, 18, 2.25, 0];
const CRACK = [0, 0, .58, 0, .66, .9, .74, -.1, .88, .7, .98, 0, 1.4, -1.7, 1.5, -1.6, 1.58, .9, 1.7, -.5, 1.84, .25, 2, 0];
const SHOVE = [0, 0, .15, -1.3, .28, 2.4, .4, 1, .54, 2.2, .68, 1, .9, 1.8, 1.05, 1.1, 1.2, 1.9, 1.4, 1.3, 1.72, 1.2, 1.9, -.8, 2.11, 2.4, 2.25, 0];
const CREEP = [0, 0, .28, 1.6, .4, .3, .54, 1.2, .68, .2, .9, .9, 1.05, .2, 1.2, .9, 1.4, 0, 1.7, -1.9, 1.9, -2, 2.08, .9, 2.25, 0];

function panel(side: -1 | 1): Drawing {
  return root => {
    const frame = part(root, "rect");
    const divider = path(root, "");
    const latch = path(root, "");
    return ({ near, x, y, over, open, swap, t, hold, click }) => {
      const { load, stroke, free } = spring(hold, click, .24, .31, .73);
      // The latch flips only if the panel changed, including Escape. A
      // click that opens the page picker just gives the divider a tug.
      const facing = side * (1 - 2 * ramp(swap, .13, .87));
      const listen = (1 - facing) / 2, guard = 1 - listen;
      const idle = free * free;
      const look = idle * (1 - .7 * over);
      const beat = t % 2.25;
      const play = idle * over * (1 - .18 * open);
      const sway = play * wave(t, 1.125);
      const catchUp = (1 - hold) * (pulse(click, .3, .48, .72) - .42 * pulse(click, .72, .82, .98));

      // Listening: three tiptoes, two knocks from behind the door that make
      // the latch jump, a crack eased open at the top, then a bolt at the slam.
      const rock = pulse(beat, 0, .06, .12) - pulse(beat, .15, .21, .28) + pulse(beat, .31, .38, .46);
      const tiptoe = pulse(beat, 0, .06, .12) + pulse(beat, .15, .21, .28) + pulse(beat, .31, .38, .46)
        + .7 * (pulse(beat, 1.84, 1.9, 1.98) + pulse(beat, 2.02, 2.08, 2.17));
      const jump = pulse(beat, .66, .71, .82) + pulse(beat, .88, .93, 1.04);
      const slam = pulse(beat, 1.5, 1.56, 1.74);
      // Shoving: two pushes, a lean, the door creeps back and gets a look.
      const shove = track(t, 2.25, SHOVE);
      const push = Math.max(0, shove - 1);
      const glare = pulse(beat, 1.64, 1.8, 2.02);
      const notice = pulse(beat, 1.5, 1.6, 1.74);
      const nudge = play * mix(.75 * shove, .76 * track(t, 2.25, SIDLE), listen);
      const lean = play * mix(track(t, 2.25, CREEP), track(t, 2.25, CRACK), listen);
      const heel = play * (guard * track(t, 2.25, CREEP, .16) + listen * .6 * track(t, 2.25, CRACK, .1));
      const bend = play * (guard * 1.4 * push + listen * (.7 * ramp(beat, .3, .5) * (1 - ramp(beat, 1.48, 1.56)) - 1.2 * jump));
      const jolt = play * (guard * .5 * push + listen * (.6 * slam + .5 * jump));

      // The top of the divider leads the foot. Whatever the latch does
      // shows up in the seam a beat later, with both ends inside the frame.
      const left = 3 - .65 * near * free - .75 * stroke - .45 * load + .35 * x * look - 1.2 * play * guard * glare;
      const top = 3 + 1.7 * load - .55 * stroke;
      const seam = 15 + facing * (2.1 * near * (1 - over) * idle + .46 * sway - 2.35 * stroke + .48 * catchUp)
        + .32 * x * look - 1.23 * open * free + heel + listen * .45 * Math.max(0, nudge) + .95 * play * guard * glare;
      const skew = .94 * y * look + facing * 1.15 * pulse(click, 0, .13, .38) * (1 - hold);
      const bow = 1.7 * load + bend + facing * (-.56 * stroke - .85 * catchUp);
      set(frame, { x: left, y: top, width: 21 - left + .45 * stroke + jolt, height: 24 - 2 * top, rx: 2 + .96 * load });
      set(divider, { d: `M${seam - skew + lean} ${top} Q${seam + bow + .5 * lean} 12 ${seam + skew} ${24 - top}` });

      // Fold across the vertical pin. The tips never point down like a tick.
      const reach = facing * (1.5 - .16 * load + .27 * stroke) + play * (listen * .5 * jump - guard * .3 * push);
      const span = 3 + .86 * near * look - .46 * load - .4 * stroke + play * (guard * .35 * push + listen * .4 * jump);
      const cy = 12 + 2.15 * y * look + .85 * sway + .84 * load - .9 * catchUp
        - play * (listen * (1.5 * tiptoe + 1.3 * jump + .8 * slam) + guard * .7 * notice);
      const turn = facing * (16 * load + 12 * y * look - 9 * catchUp)
        + play * mix(-16 * glare + 6 * push, track(t, 2.25, EAR) + 10 * rock, listen);
      // Leave space for the tilted ear as the door swings toward it.
      const tuck = (listen * .05 * Math.max(turn, 0) + guard * .024 * Math.min(turn, 0)) * play;
      const cx = (left + seam + .5 * bow) / 2 + .36 * x * look + facing * (.5 * free * (1 - near) + .55 * load)
        + nudge + .48 * Math.min(0, lean) * listen - tuck;
      set(latch, { d: `M${cx - reach} ${cy - span}l${2 * reach} ${span}l${-2 * reach} ${span}` });
      pose(latch, { cx, cy, turn });
    };
  };
}

export const PanelRightOpen: Drawing = panel(-1);
export const PanelRightClose: Drawing = panel(1);

// Two strides ahead, a wait with one heel tapping, a look back, then back for you.
const STRIDE = [0, -.45, .1, -.9, .3, 2.4, .4, 2, .56, 3.6, .68, 3.1, 1.42, 3.4, 1.6, 3.9, 1.9, -.45];
const EAGER = [0, 0, .1, -.4, .4, .6, .64, 1, 1.42, 1.15, 1.6, .7, 1.86, -.2, 1.98, 0];

export const ChevronRight: Drawing = root => {
  const dart = path(root, "");
  return ({ near, x, y, over, open, t, hold, click }) => {
    const { load, stroke, free } = spring(hold, click, .22, .29, .64);
    const look = free * (1 - .72 * over);
    const beat = t % 1.98;
    const play = over * free * (1 - .24 * open);
    const float = play * wave(t, .99);
    const body = play * track(t, 1.98, STRIDE);
    const heels = play * track(t, 1.98, STRIDE, .08);
    const eager = play * track(t, 1.98, EAGER);
    const tap = play * (pulse(beat, .74, .8, .9) + .8 * pulse(beat, .94, 1, 1.1) + 1.2 * pulse(beat, 1.14, 1.2, 1.32));
    const shrug = play * (pulse(beat, .78, .84, .96) + .8 * pulse(beat, .98, 1.04, 1.16) + 1.2 * pulse(beat, 1.18, 1.24, 1.38));
    const glance = play * pulse(beat, 1.4, 1.55, 1.74);
    const recoil = (1 - hold) * (pulse(click, .31, .51, .71) - .42 * pulse(click, .71, .8, .97));
    const lag = (1 - hold) * (pulse(click, .06, .21, .36) - .72 * pulse(click, .36, .48, .63));
    const fling = (1 - hold) * pulse(click, .12, .3, .52);

    // The tip strides first and the heels trail it. While it waits, the lower
    // heel taps and the point bobs half a beat later.
    const tip = 15 + (1.63 * near + 1.55 * x) * look + body + .53 * float - 2.42 * load + 5.1 * stroke - 1.8 * recoil;
    // Walking back, the heels may catch up but never flatten the point into a bracket.
    const tail = Math.min(tip - 4.2, 9 + (1.3 * x - 1.38 * near) * look + heels - .55 * float - 2.1 * load + 2.85 * stroke - 1.45 * (recoil + lag) - 1.3 * fling);
    const height = 6 - .8 * near * look - .75 * eager + .84 * load - 1.45 * stroke + 1.12 * recoil + 1.4 * fling;
    const lean = y * look;
    const cy = 12 + 1.52 * lean + .4 * shrug;
    const bend = (tip + tail) / 2 + .55 * Math.min(.5, heels - body) - .42 * load + 1.25 * stroke - 1.2 * recoil;
    set(dart, { d: `M${tail + 2 * lean} ${cy - height}
      Q${bend + lean} ${cy - height / 2} ${tip} ${cy + 1.1 * lean}
      Q${bend - lean} ${cy + height / 2} ${tail - 2 * lean + .5 * tap} ${cy + height - 1.8 * tap}` });
    pose(dart, { cx: tail, cy, turn: glance * (14 * y - 9) });
  };
};

// Nod, nod, hold back, one more nod. Open, it strains under the list,
// sags once and heaves it up again.
const NOD = [0, 0, .12, -1, .42, 3.5, .56, .4, .82, 2.6, 1, .1, 1.2, .7, 1.36, -.1, 1.6, -.5, 1.74, 1.8, 1.9, -.4, 2.08, .3, 2.32, 0];
const HEAVE = [0, 0, 1.2, .25, 1.5, -1.3, 1.62, -1.1, 1.78, 1.5, 1.95, -.3, 2.12, .2, 2.32, 0];

export const ChevronDown: Drawing = root => {
  const hinge = path(root, "");
  return ({ near, x, y, over, open, t, hold, click }) => {
    const { load, stroke, free } = spring(hold, click, .25, .32, .72);
    const look = free * (1 - .67 * over);
    const beat = t % 2.32;
    const play = over * free;
    const nod = play * (1 - open) * track(t, 2.32, NOD);
    const follow = play * (1 - open) * track(t, 2.32, NOD, .08);
    const spread = play * (1 - open) * pulse(beat, .95, 1.5, 1.95);
    const drift = play * wave(t, 1.16);
    const settle = (1 - hold) * (pulse(click, .32, .53, .71) - .42 * pulse(click, .72, .81, .98));
    const pop = (1 - hold) * open * pulse(click, .18, .32, .52);
    // Open, the arms tremble harder until the list sags, then it heaves.
    const strain = play * open * (.35 + .65 * ramp(beat, .2, 1.45) - .7 * ramp(beat, 1.6, 1.9));
    const tremble = strain * Math.sin(beat * 2 * Math.PI / .29);
    const heave = play * open * track(t, 2.32, HEAVE);
    const buckle = play * open * pulse(beat, 1.3, 1.52, 1.75);

    // Roll the hinge onto one end as the menu flips. At the halfway point
    // the joint stays visible even at the version picker's 13px size.
    const flip = ramp(open, .08, .92);
    const face = 1 - 2 * flip;
    const roll = 1 - face * face;
    const tip = 15 + 1.64 * near * look + nod + .64 * drift + 1.12 * load + 3.8 * stroke - 1.6 * settle + roll
      + open * free + heave + 1.5 * pop;
    const tail = 9 - 1.25 * near * look + .6 * follow - .42 * drift - 1.2 * load + 1.6 * stroke - .9 * settle
      + .6 * heave - .7 * buckle;
    const span = 6 - .9 * near * look + .3 * follow - .3 * nod + .8 * spread + 1.45 * load - 1.4 * stroke + .88 * settle
      - 1.65 * roll + .7 * buckle;
    const bend = (tip + tail) / 2 + .4 * (follow - nod) + .2 * load - 1.58 * stroke + settle;
    const cx = 12 + 1.5 * x * look * face, cy = 1.72 * y * look * face;
    const pitch = 2 * x * look * face + 1.32 * roll + 1.1 * tremble;
    set(hinge, { d: `M${cx - span} ${tail + cy + pitch}
      Q${cx - span / 2} ${bend + cy + pitch / 2} ${cx + x * look * face} ${tip + cy}
      Q${cx + span / 2} ${bend + cy - pitch / 2} ${cx + span} ${tail + cy - pitch}` });
    pose(hinge, { turn: -180 * flip });
  };
};

// The lift: up for the attic, stops dead at the top, remembers the basement
// and rattles down. The lower car hangs on a slack cable.
const UPPER = [0, 0, .15, .8, .42, -3.3, .52, -2.7, .7, -3.1, .9, -2.9, 1.02, -3.4, 1.36, 1.4, 1.52, .5, 1.68, 1.1, 1.92, -.35, 2.1, .15, 2.26, 0];
const LOWER = [0, 0, .15, .8, .3, .7, .58, -1.6, .8, -1.1, 1, -1.5, 1.08, -.7, 1.28, 2.3, 1.44, 1.2, 1.6, 1.9, 1.86, -.3, 2.06, .2, 2.26, 0];

export const ChevronsUpDown: Drawing = root => {
  const pair = path(root, "");
  return ({ near, x, y, over, open, t, hold, click }) => {
    const { load, stroke, free } = spring(hold, click, .26, .3, .67);
    const look = free * (1 - .63 * over);
    const play = over * free * (1 - .55 * open);
    const beat = t % 2.26;
    const rock = play * wave(t, 1.13);
    const bounce = (1 - hold) * (pulse(click, .34, .54, .72) - .37 * pulse(click, .72, .82, .99));
    const clank = (1 - hold) * pulse(click, .62, .72, .88);
    const ceiling = play * pulse(beat, .9, 1.0, 1.12);
    const landing = play * (pulse(beat, 1.3, 1.4, 1.56) + .6 * pulse(beat, 1.56, 1.66, 1.8));
    const swing = play * pulse(beat, .45, .7, 1.25) * Math.sin((beat - .45) * 2 * Math.PI / .4);

    // One chevron sets off, the other is dragged after it on a slack cable.
    // On release they pass on opposite sides of the centre and land together.
    function chevron(side: number) {
      const upper = side < 0;
      const ride = play * track(t, 2.26, upper ? UPPER : LOWER);
      const slack = upper ? 0 : play * (track(t, 2.26, LOWER, .1) - track(t, 2.26, LOWER));
      const squash = (upper ? ceiling : .5 * ceiling) + landing + clank;
      const drift = side * (-3.9 * stroke + 1.65 * bounce + .3 * rock) + (upper ? 0 : 1.2 * swing);
      const cx = 12 + 1.63 * x * look + drift;
      const cy = 12 + 1.36 * y * look + ride;
      const tip = cy + slack + side * (8 + 1.3 * near * look - 1.86 * load + 1.26 * stroke - bounce + .63 * open * free - 1.1 * squash);
      const base = cy + side * (3 - .26 * near * look - 1.25 * load + 1.42 * stroke - .67 * bounce + 1.3 * open * free);
      const width = 5 - .98 * near * look - .33 * load - .42 * stroke + 1.1 * squash;
      const lean = 1.08 * x * look + .32 * drift;
      const bend = (base + tip) / 2 + side * (.17 * load - .55 * stroke);
      return `M${cx - width} ${base + side * lean}Q${cx - width / 2} ${bend} ${cx + lean} ${tip}
        Q${cx + width / 2} ${bend} ${cx + width} ${base - side * lean}`;
    }
    set(pair, { d: chevron(-1) + chevron(1) });
  };
};

// Maximize2 saves up one enormous stretch and a sneaky extra inch.
// Minimize2 folds the corners in, pats the crease twice and peeks.
const STRETCH = [0, 0, .25, -1.5, .62, 1.75, .76, 1.25, 1.15, 1.5, 1.5, 1.3, 1.95, -.3, 2.12, .25, 2.28, 0];
const CREEP_IN = [0, 0, 1.2, 0, 1.62, 1.1, 1.76, -.6, 1.9, .25, 2.05, 0];
const FOLD = [0, 0, .2, 1.2, .5, -1.6, .6, -2.3, .7, -1.3, .84, -2, .96, -1.4, 1.3, -1.4, 1.6, -.8, 1.78, 1.5, 1.92, 1.2, 2.12, -.5, 2.28, 0];

function corners(side: -1 | 1): Drawing {
  return root => {
    const shafts = path(root, "");
    const heads = path(root, "");
    return ({ near, x, y, over, open, swap, t, hold, click }) => {
      const { load, stroke, free } = spring(hold, click, .24, .34, .68);
      const look = free * (1 - .64 * over);
      const along = (x - y) * .5 * look;
      const across = (x + y) * .5 * look;
      const play = over * free * (1 - .2 * open);
      const beat = t % 2.28;
      const pull = near * look;
      const rebound = (1 - hold) * (pulse(click, .36, .54, .73) - .42 * pulse(click, .73, .83, .98));

      // Heads travel along their shafts through a swap, shut flat while
      // they move so the pair never crosses into an X.
      const facing = side * (1 - 2 * ramp(swap, .12, .88));
      const grand = (1 + facing) / 2;
      const shiver = play * grand * pulse(beat, .66, .74, 1.25) * Math.sin((beat - .66) * 2 * Math.PI / .13);
      const pat = play * (1 - grand) * (pulse(beat, .52, .6, .72) + .6 * pulse(beat, .78, .85, .97));
      const peek = play * (1 - grand) * pulse(beat, 1.6, 1.8, 2.06);
      // Between the pats and the peek, a thumb runs down the crease and back.
      const smooth = play * (1 - grand) * (pulse(beat, .98, 1.14, 1.32) - pulse(beat, 1.24, 1.4, 1.6));
      function arrow(end: number) {
        // Upper right leads the stretch. Lower left leads the fold.
        const lag = end > 0 ? .09 * (1 - grand) : .09 * grand;
        const big = track(t, 2.28, STRETCH, lag) + (end < 0 ? track(t, 2.28, CREEP_IN) : -.35 * track(t, 2.28, CREEP_IN, .1));
        const small = track(t, 2.28, FOLD, lag);
        const habit = play * mix(small, big, grand);
        const swing = play * wave(t, 1.14, end * .09);
        const stretch = facing * (pull + .46 * swing - 1.45 * stroke + rebound);
        // A stretch reaches mostly with the outer ends. A fold moves the tips.
        const reachOut = habit > 0 ? mix(1.48, .35, grand) : mix(.36, .5, grand);
        const inner = 2 + (stretch > 0 ? 1.48 : .36) * stretch + reachOut * habit + .64 * end * along + .35 * load;
        const outer = 9 + (stretch > 0 ? .84 : 1.55) * stretch + mix(habit > 0 ? .84 : 1.55, 1.05, grand) * habit + .96 * end * along - .28 * load;
        const center = 12 + 1.46 * across;
        const middle = end * (inner + outer) / 2;
        const tense = play * grand * (track(t, 2.28, STRETCH, lag + .1) - track(t, 2.28, STRETCH, lag));
        const flex = 2.25 * across + end * (1.74 * load - 1.52 * stroke + rebound + .9 * tense + 1.3 * pat) + 1.5 * smooth;
        const radius = mix(inner, outer, grand);
        const reach = Math.min(6 - 1.65 * load + .42 * stroke + .8 * pat, 1.75 * radius + 2.5);
        const bend = .83 * pull - rebound + .78 * load - .5 * pat;
        const tilt = 1.2 * end * across + .34 * swing + .8 * end * shiver + (end > 0 ? 1.6 * peek : 0);
        const tip = radius * end;
        const back = tip - end * facing * (reach - bend) / 2;
        const wing = (reach + bend) * .5 * facing * facing;
        return {
          shaft: `M${center + end * inner} ${center - end * inner} Q${center + middle + flex} ${center - middle + flex} ${center + end * outer} ${center - end * outer}`,
          heads: `M${center + back - wing - tilt} ${center - back - wing}L${center + tip} ${center - tip}L${center + back + wing} ${center - back + wing - tilt}`,
        };
      }
      const a = arrow(1), b = arrow(-1);
      set(shafts, { d: a.shaft + b.shaft });
      set(heads, { d: a.heads + b.heads });
    };
  };
}

export const Maximize2: Drawing = corners(1);
export const Minimize2: Drawing = corners(-1);
