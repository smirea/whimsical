import { clamp, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// The night usher counts its way to the door. The point steps off first,
// the arm tips trail like coat tails, then it glances back to check on you.
export const ChevronLeft: Drawing = root => {
  const line = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const dart = go * pulse(click, 0, .2, .5);
    const fling = go * pulse(click, .05, .26, .62);
    const ease = go * pulse(click, .4, .66, .97);
    const free = go * (1 - .8 * pulse(click, 0, .25, .7));
    const look = free * (1 - .4 * over);
    const play = over * free;
    const beat = t % 1.9;
    // Two steps, the second a little slower, each followed by a look back.
    const step = play * (pulse(beat, 0, .2, .55) + .8 * pulse(beat, .95, 1.22, 1.6));
    const trail = play * (pulse(beat, .1, .34, .74) + .8 * pulse(beat, 1.06, 1.36, 1.8));
    const glance = play * (pulse(beat, .55, .72, .98) + .75 * pulse(beat, 1.52, 1.68, 1.9));

    const tipX = 9 - 1.2 * near * look + 1.7 * x * look - 2.7 * step + 1.4 * glance - 1.9 * hold - 3.2 * dart + .7 * ease;
    const tipY = 12 + 1.5 * y * look - .4 * step - .8 * glance + 1.3 * hold - .5 * dart;
    // The ends answer the pointer late and less, so the point visibly leads.
    const endX = 15 + .6 * x * look - .7 * near * look - 2.4 * trail - .6 * glance - .5 * hold - 1.6 * fling + .5 * ease;
    const endY = 12 + .5 * y * look + .4 * hold;
    const top = 6 - 3.9 * hold + 2.6 * fling + .6 * step + .9 * glance - .5 * ease;
    const bottom = 6 - 3.9 * hold + 2.6 * fling + .6 * step - .5 * glance - .5 * ease;
    set(line, { d: `M${endX} ${endY + bottom}L${tipX} ${tipY}L${endX} ${endY - top}` });
  };
};

// The office ladder tests each rung with a toe. One foot lifts, the peak
// follows, the other foot wobbles up after, then it stretches tall at the top.
export const ChevronUp: Drawing = root => {
  const line = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const spring = go * pulse(click, 0, .2, .48);
    const stepLeft = go * pulse(click, .4, .55, .72);
    const stepRight = go * pulse(click, .58, .74, .92);
    const free = go * (1 - .8 * pulse(click, 0, .25, .75));
    const look = free * (1 - .4 * over);
    const play = over * free;
    const beat = t % 2.1;
    const climbLeft = play * pulse(beat, 0, .2, .46);
    const rise = play * pulse(beat, .15, .42, .8);
    const climbRight = play * pulse(beat, .38, .6, .88);
    const wobble = play * pulse(beat, .5, .76, 1.06) * wave(t, .2);
    const stretch = play * pulse(beat, .85, 1.3, 1.75);
    // Pretends that was easy with a small shrug back down.
    const shrug = play * pulse(beat, 1.6, 1.84, 2.1);
    const liftLeft = 1.9 * near * look * clamp(-1.5 * x);
    const liftRight = 1.9 * near * look * clamp(1.5 * x);

    const peakX = 12 + 1.6 * x * look + .6 * (climbRight - climbLeft);
    const peakY = 9 - .8 * near * look + 1.3 * y * look - 1.7 * rise - 2.7 * stretch + 1 * shrug + 3 * hold - 3.6 * spring;
    const leftX = 6 + 1.2 * climbLeft + 1.7 * stretch - 2.6 * hold + 1.9 * spring - .5 * shrug;
    const leftY = 15 - liftLeft - 2.5 * climbLeft + .4 * hold - 1.7 * stepLeft;
    const rightX = 18 - 1.2 * climbRight - 1.7 * stretch + 2.6 * hold - 1.9 * spring + .6 * wobble + .5 * shrug;
    const rightY = 15 - liftRight - 2.5 * climbRight + .4 * hold - 1.7 * stepRight + .5 * wobble;
    set(line, { d: `M${rightX} ${rightY}L${peakX} ${peakY}L${leftX} ${leftY}` });
  };
};

// The stock keeper hates striking one off. An end tucks in, a gulp travels
// along the line, the far end shrugs, then the whole line sags with regret.
export const Minus: Drawing = root => {
  const line = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const snap = go * pulse(click, 0, .16, .42);
    const quiver = go * pulse(click, .3, .55, .95) * wave(click, .14);
    const free = go * (1 - .8 * pulse(click, 0, .2, .6));
    const look = free * (1 - .35 * over);
    const play = over * free;
    const beat = t % 2.3;
    const shy = near * look;
    const tuckRight = 3.2 * play * pulse(beat, 0, .22, .6) + 3 * shy * clamp(.3 + x);
    const tuckLeft = 3 * shy * clamp(.3 - x);
    // The gulp holds full height all the way left, then hands its lift to the end.
    const gulp = play * (ramp(beat, .18, .42) - ramp(beat, 1.1, 1.4));
    const shrug = play * pulse(beat, 1.05, 1.35, 1.75);
    const sag = play * pulse(beat, 1.5, 1.86, 2.3);

    const level = 12 + .9 * y * look;
    const left = 5 + 3.6 * hold + tuckLeft + 1.2 * shrug - 1.2 * snap;
    const right = 19 - 3.6 * hold - tuckRight + 1.2 * snap;
    const leftY = level - .5 * tuckLeft - 2.6 * shrug - .6 * sag + .6 * quiver;
    const rightY = level - .5 * tuckRight - .6 * sag - .6 * quiver;
    // One lump travels right to left, then settles into a sag at the centre.
    const width = 3;
    const lump = 2.5 * gulp - 1.7 * sag;
    const travel = mix(15.5, 7, ramp(beat, .22, 1.2)) + 5 * ramp(beat, 1.3, 1.6) + 3.5 * ramp(beat, 1.9, 2.3);
    const at = Math.min(Math.max(mix(15.5, travel, over), left + width), Math.max(left + width, right - width));
    const top = level - lump;
    set(line, {
      d: `M${left} ${leftY}L${at - width} ${level}C${at - width / 2} ${level} ${at - width / 2} ${top} ${at} ${top}`
        + `C${at + width / 2} ${top} ${at + width / 2} ${level} ${at + width} ${level}L${right} ${rightY}`,
    });
  };
};

// A drop of ink that wants to be the dot on an i. Squat, spring, hang at
// exactly that height, land wide and take one small extra hop.
export const Dot: Drawing = root => {
  const dot = part(root, "circle", { cx: 12, cy: 12, r: 1 });

  return ({ x, y, over, hold, t, click }) => {
    // Catch the dot against the floor before a rapid second tap relaunches it.
    const go = (1 - hold) * (1 - hold * hold);
    const pop = go * pulse(click, 0, .18, .42);
    const flat = go * pulse(click, .36, .5, .64);
    const bounce = go * pulse(click, .58, .74, .92);
    const free = go * (1 - .85 * pulse(click, 0, .2, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.45;
    const squat = play * pulse(beat, 0, .12, .3);
    const up = play * (ramp(beat, .22, .5) - ramp(beat, .7, .98));
    const stretch = play * pulse(beat, .22, .34, .52);
    // The top is a slow drifting arc, then it stretches into the fall.
    const hang = play * pulse(beat, .4, .62, .84);
    const drift = play * (ramp(beat, .36, .88) - ramp(beat, 1, 1.42));
    const fall = play * pulse(beat, .74, .87, .98);
    const land = play * pulse(beat, .94, 1.02, 1.14);
    const hop = play * pulse(beat, 1.1, 1.22, 1.36);
    const tap = play * pulse(beat, 1.32, 1.39, 1.45);

    // Squash against the floor under the dot so it never sinks through it.
    const wide = .5 * squat - .28 * stretch + .2 * hang - .3 * fall + .6 * land + .3 * tap + .75 * hold - .32 * pop + .5 * flat - .12 * bounce;
    pose(root, {
      x: 1.8 * x * look + 1.6 * drift,
      y: 1.6 * y * look + .6 * squat - 5 * up - 1.1 * hang - 1.6 * hop + .4 * land + .8 * hold - 4.4 * pop + .4 * flat - 1.4 * bounce,
      sx: 1 + wide, sy: 1 / (1 + wide) - .08 * hold, cx: 12, cy: 14,
    });
    // Reach toward the pointer along its direction. The ellipse is symmetric,
    // so the half turn where atan2 wraps is invisible.
    const reach = Math.hypot(x, y) * look;
    pose(dot, { turn: Math.atan2(y, x) * 180 / Math.PI, sx: 1 + .5 * reach, sy: 1 - .15 * reach });
  };
};

// The lantern pole leans out of the corner window. The shaft slides out
// through the corner, which opens to let it pass and closes a beat late.
export const ArrowUpRight: Drawing = root => {
  const corner = path(root, "");
  const shaft = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const shoot = go * pulse(click, 0, .18, .46);
    const flare = go * pulse(click, .06, .28, .64);
    const settle = go * pulse(click, .45, .68, .96);
    const free = go * (1 - .8 * pulse(click, 0, .24, .72));
    const look = free * (1 - .4 * over);
    const play = over * free;
    const beat = t % 1.8;
    const push = play * (pulse(beat, 0, .3, .72) + .6 * pulse(beat, 1.3, 1.52, 1.8));
    const opening = play * (pulse(beat, .12, .42, .98) + .5 * pulse(beat, 1.38, 1.6, 1.8));
    // Out in the cold air it looks down the road, then back up the lane.
    const gaze = play * (pulse(beat, .78, 1.02, 1.28) - .7 * pulse(beat, 1.1, 1.3, 1.52));
    const diagonal = Math.SQRT1_2;

    const reach = .5 * near * look + 3.1 * push - 4.2 * hold + 3.3 * shoot - .7 * settle;
    const slide = .6 * near * look + 1.4 * push - 1.6 * hold + 1.8 * shoot;
    const tipX = 17 + diagonal * reach + 1.4 * x * look + 1.3 * gaze;
    const tipY = 7 - diagonal * reach + 1.4 * y * look + 1.3 * gaze;
    set(shaft, { d: `M${7 + diagonal * slide} ${17 - diagonal * slide - .6 * hold}L${tipX} ${tipY}` });

    // A positive angle pinches the two arms toward each other.
    const angle = .21 * hold - .15 * opening - .24 * flare + .05 * settle;
    // The corner rides on the shaft tip and may only lead it, never fall behind,
    // so the shaft pushes the corner out instead of forking through it.
    const lead = .4 * near * look + 1.1 * opening - 1.1 * hold + 1.9 * flare - reach;
    const ahead = lead > 0 ? lead * lead / (lead + .2) : 0;
    const cx = tipX + diagonal * ahead;
    const cy = tipY - diagonal * ahead;
    const length = 10 - 3.4 * hold + .6 * flare;
    // The corner turns to face a pointer off to either side of its diagonal.
    const tilt = .2 * (y - x) * look;
    set(corner, {
      d: `M${cx - length * Math.cos(angle + tilt)} ${cy + length * Math.sin(angle + tilt)}L${cx} ${cy}`
        + `L${cx - length * Math.sin(angle - tilt)} ${cy + length * Math.cos(angle - tilt)}`,
    });
  };
};

// Two trays on one dumbwaiter rope. One sinks as the other rises, and
// their heads turn to each other as they pass before each lands with a bounce.
export const ArrowDownUp: Drawing = root => {
  const lanes = [
    { cx: 7, dir: 1, head: path(root, ""), shaft: path(root, "") },
    { cx: 17, dir: -1, head: path(root, ""), shaft: path(root, "") },
  ];

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const fire = go * pulse(click, 0, .18, .46);
    const flick = go * pulse(click, .04, .24, .58);
    const settle = go * pulse(click, .44, .66, .94);
    const free = go * (1 - .8 * pulse(click, 0, .24, .72));
    const look = free * (1 - .4 * over);
    const play = over * free;
    const beat = t % 2;
    const rope = 2.6 * play * (ramp(beat, 0, .6) - ramp(beat, .95, 1.55));
    const passing = play * (pulse(beat, .1, .3, .56) + pulse(beat, 1.05, 1.25, 1.52));
    const landing = play * (pulse(beat, .55, .66, .82) + pulse(beat, 1.5, 1.62, 1.8));
    const rebound = play * (pulse(beat, .76, .86, .98) + pulse(beat, 1.74, 1.86, 2));
    const pull = near * look;

    for (const { cx, dir, head, shaft } of lanes) {
      // The tray nearer the pointer stretches for it, the rope moves the other.
      const keen = 1.6 * pull * clamp(-dir * 1.4 * x);
      const travel = .8 * pull + rope;
      const tip = (dir > 0 ? 20 : 4) + dir * (travel + keen - 4.5 * hold + 2.6 * fire - .6 * settle - .9 * landing + .5 * rebound);
      const tail = (dir > 0 ? 4 : 20) + dir * (travel + 4.5 * hold - .8 * settle);
      // Squeezed heads stay a clear V, never a flat T bar.
      const depth = 4 + .4 * keen - 1.4 * hold - .6 * flick - 1.3 * landing + .5 * rebound + .4 * passing;
      const span = 4 + .4 * keen + .3 * hold + 1.9 * flick + 1.3 * passing + .6 * landing;
      // Heads turn toward the partner on the way by.
      const turn = 1.5 * passing * dir + .9 * y * look * dir;
      const lean = 1.2 * x * look;
      const back = tip - dir * depth;
      set(head, { d: `M${cx + lean - span} ${back - turn}L${cx + lean} ${tip}L${cx + lean + span} ${back + turn}` });
      set(shaft, { d: `M${cx + lean} ${tip}L${cx + .4 * lean} ${tail}` });
    }
  };
};

// Second runner for eleven years. The rear chevron creeps up and nudges,
// the front hops clear without looking, and the rear tries twice more.
export const ChevronsRight: Drawing = root => {
  const rear = path(root, "");
  const front = path(root, "");
  const chevron = (tip: number, level: number, depth: number, span: number, lean: number) =>
    `M${tip - depth} ${level + span + lean}L${tip} ${level}L${tip - depth} ${level - span + lean}`;

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const dash = go * pulse(click, 0, .16, .4);
    const chase = go * pulse(click, .12, .3, .56);
    const drop = go * pulse(click, .48, .68, .95);
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .4 * over);
    const play = over * free;
    const beat = t % 1.5;
    const nudge = play * (pulse(beat, 0, .18, .4) + .75 * pulse(beat, .6, .74, .88) + .75 * pulse(beat, .92, 1.06, 1.2));
    const hopAhead = play * (pulse(beat, .14, .3, .56) + .6 * pulse(beat, .7, .84, 1) + .6 * pulse(beat, 1.02, 1.16, 1.34));
    // Another pencil mark on the bench: the rear chevron nods to itself.
    const tally = play * pulse(beat, 1.2, 1.36, 1.5);

    const frontTip = 18 + 1.4 * x * look + .5 * near * look + 2.2 * hopAhead - 3.6 * hold + 3.8 * dash - .4 * drop;
    const frontLevel = 12 + 1.1 * y * look - .9 * hopAhead + .5 * drop;
    set(front, { d: chevron(frontTip, frontLevel, 5 - 2.6 * hold + .6 * hopAhead - 1.2 * dash, 5 + .7 * hold - .4 * hopAhead, .4 * y * look) });

    const rearTip = 11 + 1.1 * near * look + .5 * x * look + 2.3 * nudge - 2.4 * hold + 3.3 * chase - .3 * drop;
    const rearLevel = 12 + .6 * y * look + .5 * tally + .7 * drop * (1 - chase);
    set(rear, { d: chevron(rearTip, rearLevel, 5 - .8 * hold - .9 * nudge + .5 * chase, 5 - .3 * hold + .4 * nudge, 1.4 * tally) });
  };
};

// The night manager's waistcoat buttons. Breathing in, the middle one
// pushes out sideways and the others lean in; breathing out, the top pops up.
export const EllipsisVertical: Drawing = root => {
  const buttons = [5, 12, 19].map(cy => ({ cy, dot: part(root, "circle", { cx: 12, cy, r: 1 }) }));

  return ({ x, y, over, open, hold, t, click }) => {
    const go = 1 - hold;
    const burst = go * pulse(click, 0, .2, .5);
    const late = go * pulse(click, .16, .38, .7);
    const drop = go * pulse(click, .5, .7, .96);
    const free = go * (1 - .8 * pulse(click, 0, .24, .74));
    const look = free * (1 - .4 * over);
    const play = over * free * (1 - .4 * open);
    const beat = t % 2.4;
    const inhale = play * (pulse(beat, 0, .4, .9) + .7 * pulse(beat, 1.2, 1.55, 1.95));
    const relief = play * (pulse(beat, .82, 1.02, 1.32) + .6 * pulse(beat, 1.9, 2.1, 2.4));
    const busy = free * open;

    for (const { cy, dot } of buttons) {
      const middle = cy === 12;
      const side = Math.sign(cy - 12);
      // 5.4 apart at full pressure leaves a visible gap between the 4-wide dots.
      const spread = 1.6 * busy - 1.6 * hold + 2.2 * burst - .6 * drop - 1.5 * inhale;
      pose(dot, {
        x: middle ? 1.7 * x * look + 2.3 * inhale + 1.1 * busy + 1.8 * late : .8 * x * look + .5 * inhale,
        y: middle ? .9 * y * look : side * spread + .5 * y * look - (side < 0 ? 2.3 * relief : .3 * relief),
        sx: middle ? 1 + .45 * inhale + .3 * hold : 1, sy: middle ? 1 - .2 * inhale - .15 * hold : 1, cx: 12, cy,
      });
    }
  };
};

// The porter rubs its palms before every lift, one column sliding up as the
// other slides down. Then the fingers close from the top, row by row.
export const GripVertical: Drawing = root => {
  const knuckles = [9, 15].flatMap(cx => [5, 12, 19].map((cy, row) => ({ cx, cy, row, dot: part(root, "circle", { cx, cy, r: 1 }) })));

  return ({ x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .24, .74));
    const look = free * (1 - .4 * over);
    const play = over * free;
    const beat = t % 1.7;
    const rub = play * (pulse(beat, 0, .28, .6) - pulse(beat, .45, .7, 1));

    for (const { cx, cy, row, dot } of knuckles) {
      const side = Math.sign(cx - 12);
      // Rows close one after another, top first.
      const pinch = play * pulse(beat, .95 + .1 * row, 1.18 + .1 * row, 1.5 + .07 * row);
      const fling = go * pulse(click, 0, .18 + .07 * row, .46 + .15 * row);
      const keen = 1.3 + .8 * side * x;
      set(dot, {
        // Columns sit 6 apart on 4-wide dots, so they may close only a little.
        // Most of the grip comes from the rows drawing together.
        cx: cx + x * look * keen - side * (.45 * hold + .45 * pinch - 2.4 * fling),
        cy: cy + .9 * y * look - 2.3 * side * rub - (row - 1) * (1.5 * hold + 1.2 * pinch),
      });
    }
  };
};

// A rubber band trying to get back to the Christmas size. It reaches wide,
// then tall with the far side arriving late, then shivers all the way round.
export const Circle: Drawing = root => {
  const band = path(root, "");
  // Each quarter is a cubic, so every side can stretch on its own.
  const k = .5523;

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const tall = go * pulse(click, 0, .2, .46);
    const wobble = go * pulse(click, .3, .55, .98) * wave(click, .3);
    const free = go * (1 - .8 * pulse(click, 0, .24, .74));
    const look = free * (1 - .4 * over);
    const play = over * free;
    const beat = t % 2.2;
    const wide = play * pulse(beat, 0, .3, .65);
    const top = play * pulse(beat, .5, .84, 1.22);
    const bottom = play * pulse(beat, .64, .98, 1.38);
    const shiver = play * pulse(beat, 1.2, 1.6, 2.2) * 1.4;
    const ripple = (i: number) => shiver * Math.sin(2 * Math.PI * (beat / .5 - i / 4));
    const reach = near * look;

    // Stretch the side nearest the pointer and keep the box clear of the edge.
    const right = 10 + 1.1 * reach * clamp(1.3 * x) - .9 * reach * Math.abs(y) + .9 * wide - 1.6 * (top + bottom) + .9 * hold - 2.6 * tall + ripple(0) + wobble;
    const below = 10 + 1.1 * reach * clamp(1.3 * y) - .9 * reach * Math.abs(x) - 1.8 * wide + 1.1 * bottom - 4 * hold + .9 * tall + ripple(1) - wobble;
    const left = 10 + 1.1 * reach * clamp(-1.3 * x) - .9 * reach * Math.abs(y) + .9 * wide - 1.6 * (top + bottom) + .9 * hold - 2.6 * tall + ripple(2) + wobble;
    const above = 10 + 1.1 * reach * clamp(-1.3 * y) - .9 * reach * Math.abs(x) - 1.8 * wide + 1.1 * top - 4 * hold + .9 * tall + ripple(3) - wobble;
    const cx = 12 + .6 * x * reach;
    const cy = 12 + .6 * y * reach + 1.6 * hold;
    set(band, {
      d: `M${cx + right} ${cy}C${cx + right} ${cy + k * below} ${cx + k * right} ${cy + below} ${cx} ${cy + below}`
        + `C${cx - k * left} ${cy + below} ${cx - left} ${cy + k * below} ${cx - left} ${cy}`
        + `C${cx - left} ${cy - k * above} ${cx - k * left} ${cy - above} ${cx} ${cy - above}`
        + `C${cx + k * right} ${cy - above} ${cx + right} ${cy - k * above} ${cx + right} ${cy}Z`,
    });
  };
};
