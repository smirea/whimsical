import { clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const pt = (x: number, y: number) => `${f(x)} ${f(y)}`;
const cap = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

type Place = { x?: number; y?: number; turn?: number; sx?: number; sy?: number; cx: number; cy: number };
// Where a point lands under the same transform that pose() writes.
function place(px: number, py: number, { x = 0, y = 0, turn = 0, sx = 1, sy = sx, cx, cy }: Place) {
  const r = turn * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), u = (px - cx) * sx, v = (py - cy) * sy;
  return [cx + x + c * u - s * v, cy + y + s * u + c * v];
}

// The shared opening: pressure silences the loop, and the first beat of a
// release takes over from gaze so the reply never stacks on the lean.
function weights(over: number, hold: number, click: number) {
  const go = 1 - hold;
  const free = go * (1 - .8 * pulse(click, 0, .22, .7));
  return { go, look: free * (1 - .3 * over), play: over * free };
}

// A former parcel carrier with a straight back. The breath fills the top bowl,
// rolls down to the belly and the waist does all the worrying.
export const LetterB: Drawing = root => {
  const letter = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.3;

    const inhale = play * pulse(beat, .04, .45, 1);
    const roll = play * pulse(beat, .5, 1.05, 1.75);
    const pinch = play * pulse(beat, 1.05, 1.35, 1.7);
    const spring = play * pulse(beat, 1.45, 1.8, 2.3) * wave(beat, .42, .1);
    const burst = go * pulse(click, 0, .14, .42);
    const follow = go * pulse(click, .1, .28, .55);
    const bounce = go * pulse(click, .3, .55, 1) * wave(click, .3);
    // The lower bowl's recoil rides through the wrap and hands the breath
    // back to the top bowl.
    const seam = (beat + .45) % 2.3;
    const recoil = play * pulse(seam, .02, .26, .62) * wave(seam, .6, .05);

    // The bowl nearer the pointer swells, so the waist moves away from it.
    const upper = clamp(-y) * look, lower = clamp(y) * look;
    const reach = .9 * x * look + .4 * near * look;
    const squat = 1.1 * hold;
    const top = 4 + squat;
    const waist = cap(12 + 1.3 * upper - 1.3 * lower + .9 * inhale - .9 * roll + 1 * spring + .9 * hold + .5 * bounce - .4 * burst - .7 * recoil, top + 4.4, 16);
    const nip = 1.3 * pinch - .9 * spring + .5 * bounce;
    const ue = cap(reach + .5 * upper + 1.2 * inhale - .3 * roll - 1.4 * hold + .9 * follow - nip, -2, 2.4);
    const le = cap(reach + .5 * lower + 1.4 * roll - .2 * inhale - 1.4 * hold + 1.5 * burst - .6 * nip + 1.1 * recoil, -2, 2.4);
    const ur = cap(4 + .4 * upper + .7 * inhale - 1.2 * hold + .6 * follow, 2.4, 22 - 14 - ue);
    const lr = cap(4 + .4 * lower + .8 * roll - 1.2 * hold + 1 * burst + .5 * recoil, 2.4, 22 - 15 - le);
    const uh = waist - top, lh = 20 - waist;
    set(letter, {
      d: `M6 ${f(waist)}h${f(9 + le)}a${f(lr)} ${f(lh / 2)} 0 0 1 0 ${f(lh)}H7a1 1 0 0 1-1-1V${f(top + 1)}a1 1 0 0 1 1-1h${f(7 + ue)}a${f(ur)} ${f(uh / 2)} 0 0 1 0 ${f(uh)}`,
    });
  };
};

// Two porters and the plank between them. They step left then right, the
// plank rides level out of stubbornness and over a threshold they lift it.
export const LetterH: Drawing = root => {
  const right = path(root, "");
  const bar = path(root, "");
  const left = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 1.9;

    const stepL = play * pulse(beat, .03, .3, .62);
    const follow = play * pulse(beat, .16, .44, .8);
    const stepR = play * pulse(beat, .42, .68, 1);
    const lift = play * pulse(beat, .9, 1.15, 1.45);
    const dip = play * pulse(beat, 1.3, 1.52, 1.9);
    const settle = play * pulse(beat, 1.4, 1.65, 1.9) * wave(beat, .25);
    const jump = go * pulse(click, 0, .14, .4);
    const stretch = go * pulse(click, .1, .3, .55);
    const wobble = go * pulse(click, .32, .6, 1) * wave(click, .26);
    // A phase that runs straight through the wrap, so the plank's recovery
    // bob carries from the last bounce into the next step.
    const seam = (beat + .3) % 1.9;
    const recover = play * pulse(seam, .02, .2, .46);
    const sway = play * pulse(seam, .08, .34, .66) * wave(seam, .58);

    // The post on the pointer's side rises and the plank tips up toward it.
    const rise = (side: number) => clamp(side * x) * look;
    const postLift = (side: number, step: number) =>
      1.3 * rise(side) + .5 * clamp(-y) * look + .3 * near * look + 1.9 * step + .8 * lift - .6 * dip + 1 * stretch;
    const crouch = 2.6 * hold + .8 * clamp(y) * look;
    const lTop = cap(4 + crouch - postLift(-1, stepL) + 1.1 * settle, 1.9, 9), rTop = cap(4 + crouch - postLift(1, stepR) - 1.1 * settle, 1.9, 9);
    const lBottom = 20 - .7 * postLift(-1, stepL) + .4 * hold, rBottom = 20 - .7 * postLift(1, stepR) + .4 * hold;
    set(left, { d: `M6 ${f(lBottom)}V${f(lTop)}` });
    set(right, { d: `M18 ${f(rBottom)}V${f(rTop)}` });

    const middle = 12 - .5 * near * look + .7 * y * look + 1.2 * clamp(y) * look - 2.6 * lift + 1.4 * dip + 2.6 * hold - 4.2 * jump + .6 * stretch - 2.2 * recover;
    // Each end of the plank rises with the post that steps under it.
    const tilt = 1.5 * (rise(1) - rise(-1)) - 2.2 * (follow - stepR * .6) + 1.2 * wobble + 2 * sway;
    set(bar, {
      d: `M6 ${f(cap(middle + tilt, lTop + 1.4, lBottom - 1.4))}L18 ${f(cap(middle - tilt, rTop + 1.4, rBottom - 1.4))}`,
    });
  };
};

// The first sort cut for the hand press. It squares its shoulders, shoots
// both cuffs and plants its foot so the serif rings on the bed.
export const Type: Drawing = root => {
  const stem = path(root, "");
  const shoulders = path(root, "");
  const foot = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.2;

    const grow = play * pulse(beat, .04, .4, .85);
    const cuffL = play * pulse(beat, .4, .62, .92);
    const cuffR = play * pulse(beat, .64, .86, 1.16);
    const plant = play * pulse(beat, .95, 1.2, 1.55);
    const roll = play * pulse(beat, 1.35, 1.75, 2.2) * wave(beat, .85, .05);
    const spring = go * pulse(click, 0, .14, .4);
    const level = go * pulse(click, .18, .4, .75) * wave(click, .45);
    const tap = go * (pulse(click, .3, .4, .52) + pulse(click, .55, .65, .8));

    const top = cap(4 - .5 * clamp(-y) * look + 1 * clamp(y) * look - 1.7 * grow + .9 * plant - .3 * near * look + 3 * hold - 1.6 * spring, 2.3, 8);
    set(stem, { d: `M12 ${f(top)}V20` });

    // The bar tips toward the pointer like a hat, the stem holds the brim.
    const tip = 8 * x * look + 10 * roll + 7 * (cuffR - cuffL) + 7 * level;
    const splay = 1.3 * hold;
    const left = 2 + 2.6 * cuffL + 1 * clamp(y) * look - .6 * grow + .6 * hold;
    const right = 2 + 2.6 * cuffR + 1 * clamp(y) * look - .6 * grow + .6 * hold;
    set(shoulders, {
      d: `M${pt(4 - splay - .3 * cuffL, top + 1 + left)}L4 ${f(top + 1)}a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1L${pt(20 + splay + .3 * cuffR, top + 1 + right)}`,
    });
    pose(shoulders, { turn: tip, cx: 12, cy: top });

    const wide = 3 + .5 * near * look + .7 * clamp(y) * look + 1.8 * plant + 1.5 * hold - .3 * grow + .5 * tap;
    const lift = -.7 * tap;
    set(foot, { d: `M${pt(12 - wide + .3 * x * look, 20 + lift)}h${f(2 * wide)}` });
  };
};

// A runner leaning into a headwind since Tuesday. The top always arrives
// first, the feet skid after it and everything rocks back past true.
export const Italic: Drawing = root => {
  const top = part(root, "line");
  const bottom = part(root, "line");
  const stem = part(root, "line");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 1.5;

    const run = play * pulse(beat, .03, .3, .62);
    const lean = play * pulse(beat, .12, .38, .72);
    const skid = play * pulse(beat, .36, .6, .9);
    const rock = play * pulse(beat, .7, .95, 1.2);
    const settle = play * pulse(beat, 1.05, 1.28, 1.5) * wave(beat, .45);
    const kick = go * pulse(click, 0, .12, .36);
    const swing = go * pulse(click, .08, .26, .5);
    const over2 = go * (pulse(click, .2, .36, .56) - .5 * pulse(click, .5, .66, .9));

    const head = cap(1.6 * x * look + .5 * near * look + 2.2 * run - .9 * rock + .5 * settle + 1.8 * hold + 1.6 * over2, -3, 2.8);
    const feet = cap(.3 * x * look + 1.7 * skid - .6 * rock - 1.8 * hold + 2 * kick - .3 * settle, -2.8, 2.8);
    const steep = .9 * lean + 1.4 * hold - 1 * swing;
    const topY = 4 + .7 * y * look - .3 * clamp(-y) * look, bottomY = 20 + .3 * clamp(y) * look;
    set(top, { x1: 19 + head, x2: 10 + head, y1: topY, y2: topY });
    set(bottom, { x1: 14 + feet, x2: 5 + feet, y1: bottomY, y2: bottomY });
    set(stem, { x1: 15 + head + steep, x2: 9 + feet - .7 * steep, y1: topY, y2: bottomY });
  };
};

// Two bubbles who shared a pigeonhole for eleven years. The back one leans
// out with the ending before the middle arrives and gets bumped home.
export const MessagesSquare: Drawing = root => {
  const back = path(root, "M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1");
  const front = path(root, "M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 1.9;

    const puff = play * pulse(beat, .03, .32, .72);
    const interrupt = play * pulse(beat, .4, .7, 1.15);
    const bump = play * pulse(beat, .95, 1.12, 1.42);
    const late = play * pulse(beat, 1.2, 1.5, 1.9) * wave(beat, .7, .1);
    const spring = go * pulse(click, 0, .14, .4);
    const hop = go * pulse(click, .1, .26, .5);
    const wag = go * pulse(click, .3, .6, 1) * wave(click, .28);

    // The back bubble slides toward the pointer, with less room to the lower
    // right. Interrupting, it peeks up and out past the front one's shoulder.
    let bx = cap(1.3 * x * look + .4 * near * look + .5 * interrupt + .6 * bump + .9 * late - .9 * hold + .6 * spring, -2, 1);
    let by = cap(1.1 * y * look + .3 * near * look - 1.3 * interrupt + .3 * bump - .9 * hold + .6 * spring, -2, .7);
    const backPose = { turn: -4 * interrupt + 6 * late, sx: 1 - .08 * hold + .04 * spring, cx: 22, cy: 21 };

    const tail = -5 * x * look + 4 * clamp(y) * look + 7 * bump + 6 * wag;
    const frontPose = {
      x: .8 * hold, y: Math.max(-1, .6 * hold + .4 * y * look - 1.1 * hop + .5 * bump),
      sy: 1 + .13 * puff - .06 * bump - .08 * hold, sx: 1 + .04 * puff - .08 * hold, turn: tail, cx: 2, cy: 13,
    };

    // Keep the back bubble's near corners a visible gap from the front
    // outline wherever both have moved, by nudging it straight away.
    const edges = [[16, 4, 16, 10], [15.4, 11.4, 6.8, 12]].map(([ax, ay, bx2, by2]) => [...place(ax, ay, frontPose), ...place(bx2, by2, frontPose)]);
    let pushX = 0, pushY = 0;
    for (const [px0, py0] of [[20, 9], [8, 16], [8, 17]]) {
      const [px, py] = place(px0, py0, { ...backPose, x: bx, y: by });
      for (const [ax, ay, ex, ey] of edges) {
        const u = clamp(((px - ax) * (ex - ax) + (py - ay) * (ey - ay)) / ((ex - ax) ** 2 + (ey - ay) ** 2));
        const dx = px - ax - u * (ex - ax), dy = py - ay - u * (ey - ay), d = Math.hypot(dx, dy);
        if (d < 3.3 && d > 0) {
          const k = (3.3 - d) / d;
          if (Math.abs(dx * k) > Math.abs(pushX)) pushX = dx * k;
          if (Math.abs(dy * k) > Math.abs(pushY)) pushY = dy * k;
        }
      }
    }
    bx += pushX;
    by += pushY;
    pose(back, { ...backPose, x: bx, y: by });
    pose(front, frontPose);
  };
};

// Reads other people's lines off the lost letters shelf. Before repeating
// one it lifts both hands and bends two fingers, the right a beat behind.
export const Quote: Drawing = root => {
  const marks = [0, 11].map(() => path(root, ""));

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.1;

    const acts = marks.map((_, i) => {
      const lag = .22 * i, side = i ? 1 : -1, ox = i ? 11 : 0;
      const dip = play * pulse(beat, .04 + lag, .34 + lag, .78 + lag);
      const straighten = play * pulse(beat, .85 + lag, 1.12 + lag, 1.45 + lag);
      const bounce = play * pulse(beat, 1.3 + lag * .5, 1.6 + lag * .5, 2.1) * wave(beat, .4, .15);
      const snap = go * pulse(click, .03 * i, .16 + .06 * i, .42 + .06 * i);
      const flick = go * (pulse(click, .1 + .05 * i, .24 + .05 * i, .4 + .05 * i) - .7 * pulse(click, .38, .58, .9));

      // The mark nearer the pointer leans its head further toward it.
      const toward = clamp(side * x) * look;
      const turn = 7 * x * look + 5 * side * toward - 8 * dip + 4 * straighten + 3 * bounce + 6 * hold * side - 3 * snap * side;
      // A lower notch is a finger bent tight. A wider hook flicks the tail out.
      const notch = cap(.8 * dip - .5 * straighten + 1 * hold - .9 * flick + .3 * near * look, -.9, 1.6);
      const hook = cap(.4 * dip + .5 * hold + 1.2 * flick - .3 * straighten, -.6, i ? 1.4 : .8);
      return { side, l: 14 + ox - 11, turn, notch, hook, slide: side * (.9 * hold) - side * .35 * snap,
        y: Math.max(-1.6, .8 * dip - 1 * straighten + .5 * bounce + 1.1 * hold - 1.4 * snap + .4 * y * look), sy: 1 - .1 * hold + .06 * straighten };
    });

    // Heads stand 17 units above their pivots. However the dips, snap and
    // slide stack, the heads close at most .4 units of their gap.
    const [left, right] = acts;
    const closing = (left.turn - right.turn) * .297 + left.slide - right.slide;
    if (closing > .4) {
      left.turn -= (closing - .4) / .594;
      right.turn += (closing - .4) / .594;
    }

    marks.forEach((mark, i) => {
      const { l, turn, notch, hook, slide, y: lift, sy } = acts[i];
      set(mark, {
        d: `M${pt(l + 2, 3)}a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v${f(1 + notch)}a2 2 0 0 1-${f(2 + hook)} 2 1 1 0 0 0-1 1v${f(2 - notch)}a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z`,
      });
      pose(mark, { turn, x: slide, y: lift, sy, cx: l + 3.5, cy: 21 });
    });
  };
};

// Once lost the end of a street off an envelope. Now it walks every long line
// to the margin, takes the corner wide and looks back over its shoulder.
export const TextWrap: Drawing = root => {
  const arrow = path(root, "m16 16-3 3 3 3");
  const curve = path(root, "");
  const short = path(root, "");
  const long = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 1.8;

    const reach = play * pulse(beat, .03, .3, .62);
    const swing = play * pulse(beat, .25, .55, .92);
    const dart = play * pulse(beat, .62, .85, 1.15);
    const nudge = play * pulse(beat, .9, 1.2, 1.62);
    const ease = play * pulse(beat, 1.2, 1.5, 1.8);
    const glance = play * pulse(beat, 1.3, 1.55, 1.8) * wave(beat, .3);
    const shoot = go * pulse(click, 0, .12, .36);
    const hop = go * pulse(click, .1, .24, .45);
    const rebound = go * pulse(click, .25, .5, 1) * wave(click, .32);
    // Over the wrap the bend curls once more and the head peeks back, so the
    // easing never parks before the next reach.
    const seam = (beat + .4) % 1.8;
    const curl = play * pulse(seam, .05, .24, .5);
    const peek = play * pulse(seam, .1, .36, .66) * wave(seam, .56);

    const check = near * look * (1 - over);
    const corner = 17.5 + .8 * reach - 2.2 * swing - .5 * hold - 1.6 * curl;
    // The bend keeps breathing through the glance so the loop never parks.
    const bulge = cap(3.5 + .9 * x * look + .3 * near * look + 2.4 * swing - 1.2 * hold + 1.2 * rebound - .9 * ease + .8 * glance + 1.2 * curl, 1.8, 22 - corner);
    const drop = cap(.8 * y * look + 1.4 * swing - .6 * nudge - .4 * glance + .5 * curl, -.8, 1.4);
    const bottom = 19 + drop, ry = 3.5 + drop / 2;
    set(long, { d: `M${f(3 + 2.2 * reach + 1.4 * ease)} 5H${f(21 + .9 * reach - 1.6 * ease + check)}` });

    // The arrow travels along the return and turns its head to look back. Held,
    // the head winds small. Its upper wing never reaches the middle line or the
    // bend, and the return always ends exactly at its tip.
    const size = 1 - .2 * hold;
    const room = (bottom - 14.8) / (4.243 * size);
    const turn = Math.max(
      cap(14 * check + 14 * y * look - 10 * clamp(-x) * look + 22 * dart - 16 * ease + 14 * glance + 20 * peek - 8 * rebound, -30, 24),
      room < 1 ? 45 - Math.asin(room) * 180 / Math.PI : -30,
    );
    const rad = turn * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad);
    const wingX = 3 * size * (cos + sin), wingY = bottom + 3 * size * (sin - cos);
    const arcX = corner + bulge * Math.sqrt(clamp(1 - ((wingY - 12 - ry) / ry) ** 2));
    const tip = Math.min(13 + cap(-.4 * near * look - .75 * check - 1.8 * dart + .6 * nudge + 1.4 * hold - 1.7 * shoot + .3 * swing - .6 * curl, -1.8, 1.6), arcX - 2.8 - wingX, corner - 1);
    pose(arrow, { x: tip - 13, y: drop, turn, sx: size, cx: 13, cy: 19 });
    set(curve, { d: `M3 12H${f(corner)}a${f(bulge)} ${f(ry)} 0 0 1 0 ${f(7 + drop)}H${f(tip)}` });
    // The short line nudges out, but always stops short of the arrowhead.
    set(short, { d: `M3 ${f(19 - .75 * check - 1.5 * hop - .9 * nudge)}H${f(Math.min(9 + 2.2 * nudge - .5 * hold, tip - 3.3))}` });
  };
};

// A clerk who could not leave a word unstressed. Set the letter down and the
// sprung rule dips under it, then tosses it up as a sign of agreement.
export const Underline: Drawing = root => {
  const letter = path(root, "M6 4v6a6 6 0 0 0 12 0V4");
  const rule = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 1.7;

    const drop = play * pulse(beat, .03, .22, .45);
    const bow = play * pulse(beat, .08, .3, .55);
    const toss = play * pulse(beat, .42, .66, .95);
    const flick = play * pulse(beat, .5, .72, .98);
    const wobble = play * pulse(beat, .8, 1.15, 1.6) * wave(beat, .36, .1);
    const ripple = play * pulse(beat, 1.2, 1.45, 1.7);
    const sweep = go * pulse(click, 0, .14, .42);
    const hop = go * pulse(click, .12, .3, .5);
    const settle = go * pulse(click, .4, .65, 1) * wave(click, .3);

    const load = (near - clamp(-y)) * look * (1 - over);
    const sag = cap(.45 * load + 1.3 * bow - .7 * flick + .5 * clamp(y) * look - .8 * clamp(-y) * look + 1.5 * hold - .4 * ripple, -.9, 1.6);
    // The end nearer the pointer lifts, and a release runs a crest left to right.
    const lifts = (side: number) => .65 * load + 1.4 * clamp(side * x) * look;
    // The crest fades in from the middle and back out, never switching.
    const carry = go * ramp(click, 0, .08) * (1 - ramp(click, .36, .62));
    const crest = 12 + (12 * clamp(click / .42) - 6) * carry;
    const cy = 20 + 2 * sag - 1.6 * sweep;
    set(rule, { d: `M${pt(4, 20 - lifts(-1))}Q${pt(crest, cy)} ${pt(20, 20 - lifts(1))}` });

    // The letter stops short of the rule wherever its crest has travelled.
    let room = sag + .7;
    for (let s = .1; s < 1; s += .1) {
      const rx = (1 - s) ** 2 * 4 + 2 * s * (1 - s) * crest + s * s * 20;
      const ry = (1 - s) ** 2 * (20 - lifts(-1)) + 2 * s * (1 - s) * cy + s * s * (20 - lifts(1));
      if (Math.abs(rx - 12) < 6) room = Math.min(room, ry - 13.3 - Math.sqrt(36 - (rx - 12) ** 2));
    }
    const down = Math.min(1.1 * drop + 1.3 * hold - 1.8 * toss - 1.6 * hop - 1.3 * clamp(-y) * look + .3 * near * look + .4 * load, room);
    pose(letter, {
      y: down, turn: 6 * x * look + 5 * wobble + 4 * settle, sy: 1 - .08 * hold + .05 * toss + .07 * clamp(-y) * look, cx: 12, cy: 16,
    });
  };
};

// Ran the counter queue with a brass ticket machine. One steps up smartly,
// two uncurls first, and the third line shuffles out a beat late anyway.
export const ListOrdered: Drawing = root => {
  const lines = [5, 12, 19].map(() => path(root, ""));
  const one = part(root, "g");
  path(one, "M4 4h1v5");
  path(one, "M4 9h2");
  const two = path(root, "M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02");

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2;

    const hopOne = play * pulse(beat, .03, .2, .4);
    const uncurl = play * pulse(beat, .32, .58, .9);
    const hopTwo = play * pulse(beat, .55, .72, .95);
    const shuffle = play * pulse(beat, .85, 1.12, 1.45);
    const retreat = play * pulse(beat, 1.3, 1.5, 1.8);
    const bob = play * pulse(beat, 1.55, 1.78, 2) * wave(beat, .45);
    const sway = go * pulse(click, .4, .7, 1) * wave(click, .3);

    [5, 12, 19].forEach((row, i) => {
      const reach = [play * pulse(beat, .06, .28, .5), play * pulse(beat, .6, .78, 1), shuffle][i];
      const shoot = go * pulse(click, .07 * i, .1 + .07 * i, .32 + .07 * i);
      const start = cap(11 - .8 * clamp(-x) * look - .3 * near * look - 2.3 * reach + 2 * retreat + 2.6 * hold - 1.6 * shoot, 9, 14);
      const end = cap(21 + .8 * clamp(x) * look + .4 * (i === 2 ? shuffle : 0) - .4 * retreat, 19, 22);
      set(lines[i], { d: `M${pt(start, row + (i === 2 ? .5 * shuffle : 0) - (.9 - .3 * i) * clamp(-y) * look + (.3 + .3 * i) * clamp(y) * look)}H${f(end)}` });
    });

    const hopOneClick = go * pulse(click, .08, .22, .4);
    const hopTwoClick = go * pulse(click, .2, .34, .55);
    pose(one, {
      y: -1.9 * hopOne - 1.4 * hopOneClick + .3 * y * look - 1 * clamp(-y) * look + .5 * clamp(y) * look + 1.2 * bob, turn: 9 * x * look + 8 * hopOne - 6 * retreat, sy: 1 - .2 * hold, cx: 5, cy: 9,
    });
    pose(two, {
      y: -1.8 * hopTwo - 1.2 * hopTwoClick + .3 * y * look, turn: 6 * x * look - 15 * uncurl + 8 * sway + 8 * retreat + 12 * shuffle - 10 * bob, sy: 1 + .12 * uncurl + .1 * clamp(-y) * look - .2 * hold,
      sx: 1 + .14 * uncurl, cx: 4.9, cy: 20,
    });
  };
};

// Keeps the night's jobs on a slate by the kettle and loves the tick more
// than the job. The empty box above leans in, sure that tonight is its turn.
export const ListTodo: Drawing = root => {
  const lines = [5, 12, 19].map(() => path(root, ""));
  const check = path(root, "");
  const box = part(root, "rect", { x: 3, y: 4, width: 6, height: 6, rx: 1 });

  return ({ near, x, y, over, hold, t, click }) => {
    const { go, look, play } = weights(over, hold, click);
    const beat = t % 2.1;

    const redraw = play * pulse(beat, .03, .2, .4);
    const flick = play * pulse(beat, .22, .4, .62);
    const nod = play * pulse(beat, .3, .52, .8);
    const hope = play * pulse(beat, .85, 1.2, 1.55);
    const rock = play * pulse(beat, 1.35, 1.6, 1.9) * wave(beat, .45, .1);
    const proud = play * pulse(beat, 1.68, 1.9, 2.1);
    const snap = go * pulse(click, 0, .14, .4);
    const jump = go * pulse(click, .12, .28, .5);
    const settle = go * pulse(click, .4, .6, .9) * wave(click, .25);

    const boxPose = {
      y: 1.3 * hope - 1.5 * jump + .5 * y * look, x: .8 * x * look,
      turn: 14 * hope - 9 * redraw - 6 * x * look * (1 - hope) + 9 * rock + 5 * settle + 6 * near * look,
      sx: 1 + .15 * hold, sy: 1 - .25 * hold + .04 * jump + .08 * proud, cx: 6, cy: 10,
    };
    pose(box, boxPose);

    // The long arm swings about its elbow toward the pointer, but never past
    // a steep 62 degrees, and shortens rather than touch the leaning box.
    // The whole tick also leans its elbow toward the pointer, most when it is
    // behind the short arm, where turning the long arm alone shows little.
    const ox = .5 * x * look, oy = .45 * y * look;
    const angle = Math.min(62, 45 - 14 * x * look - 16 * y * look + 6 * near * look + 22 * flick + 20 * proud - 26 * hold + 14 * snap - 4 * nod) * Math.PI / 180;
    const want = 5.657 * (1 + .14 * clamp(x) * look + .12 * clamp(y) * look - .6 * redraw + .12 * flick + .1 * proud - .3 * hold + .15 * snap);
    const [l1, t1] = place(3, 10, boxPose), [r1, b1] = place(9, 10, boxPose), [r0, t0] = place(9, 4, boxPose);
    const clearance = (arm: number) => {
      const px = 5 + ox + arm * Math.cos(angle), py = 19 + oy - arm * Math.sin(angle);
      return Math.min(...[[l1, t1, r1, b1], [r0, t0, r1, b1]].map(([ax, ay, ex, ey]) => {
        const u = clamp(((px - ax) * (ex - ax) + (py - ay) * (ey - ay)) / ((ex - ax) ** 2 + (ey - ay) ** 2));
        return Math.hypot(px - ax - u * (ex - ax), py - ay - u * (ey - ay));
      }));
    };
    let arm = want;
    if (clearance(arm) < 3.2) {
      let lo = .35 * want;
      for (let i = 0; i < 10; i++) {
        const mid = (lo + arm) / 2;
        if (clearance(mid) < 3.2) arm = mid;
        else lo = mid;
      }
      arm = lo;
    }
    set(check, { d: `M${pt(3 + ox, 17 + oy)}l2 2L${pt(5 + ox + arm * Math.cos(angle), 19 + oy - arm * Math.sin(angle))}` });

    [5, 12, 19].forEach((row, i) => {
      const land = go * pulse(click, .3 + .08 * i, .42 + .08 * i, .62 + .08 * i);
      const dip = i === 2 ? 1.4 * nod : 0;
      const shy = i === 0 ? 1.3 * hope - .8 * rock : 0;
      set(lines[i], { d: `M${pt(13 - .3 * land - .7 * clamp(-x) * look + shy, row + dip)}H${f(21 + .8 * clamp(x) * look - 2.2 * hold + .6 * land - .6 * rock * (i === 1 ? 1 : 0))}` });
    });
  };
};
