import { mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const Plus: Drawing = root => {
  const arms = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const free = (1 - hold) * (1 - pulse(click, 0, .27, .8));
    const look = free * (1 - .62 * over);
    const play = free * over;
    const dx = look * x, dy = look * y;

    // A coat stand on the night shift holds out one arm for anyone's coat,
    // dips politely and waits, then tries the other. Nobody comes, so it
    // shrugs, gives two little hops and gets ready to offer again.
    const beat = t % 1.95;
    // The exchange between arms straddles the start of the next loop.
    const exchange = beat > 1 ? beat - 1.95 : beat;
    const left = play * (ramp(beat, .12, .38) - ramp(beat, .7, .96) + .45 * pulse(exchange, -.13, 0, .15));
    const right = play * (ramp(beat, .76, 1.04) - ramp(beat, 1.42, 1.7) + .5 * pulse(exchange, -.1, .05, .18));
    // Two polite dips of the offered arm, the stand bowing along with it.
    const dips = (start: number) => pulse(beat, start, start + .08, start + .17) + .8 * pulse(beat, start + .17, start + .25, start + .36);
    const bob = play * (dips(.4) + dips(1.06));
    const hop = 1.4 * play * (pulse(beat, 1.5, 1.6, 1.71) + .65 * pulse(beat, 1.7, 1.79, 1.9));
    const shrug = play * pulse(beat, 1.52, 1.7, 1.92);

    // Release: the upright springs tall first, the crossbar bounces level after.
    const spring = (1 - hold) * (pulse(click, 0, .16, .42) - .3 * pulse(click, .42, .56, .74));
    const bounce = (1 - hold) * (pulse(click, .1, .3, .5) - .4 * pulse(click, .5, .63, .82));
    const shimmy = (1 - hold) * (pulse(click, .26, .38, .5) - .6 * pulse(click, .5, .62, .76));
    pose(root, {
      x: .9 * dx, y: .9 * dy - .9 * hop,
      turn: 2.6 * (right - left) + 1.6 * play * (dips(1.06) - dips(.4)) + 2.5 * dx + 4 * shimmy + 1.5 * play * wave(t, 1.95 / 2),
    });

    // The arm nearest the pointer reaches furthest. An offered arm droops
    // at the tip and bobs while it waits. Pressure sags the crossbar.
    const offerWest = left + .5 * Math.max(0, -dx), offerEast = right + .5 * Math.max(0, dx);
    const reach = 7 + .43 * near * free + .6 * bounce;
    const west = reach + .9 * Math.max(0, -dx) + 2.1 * offerWest - .6 * offerEast;
    const east = reach + .9 * Math.max(0, dx) + 2.1 * offerEast - .6 * offerWest;
    const level = 12 - 1.1 * bounce + .3 * hop;
    const sag = 1.6 * hold - .5 * bounce + .5 * hop - .9 * dy;
    const droop = (arm: number) => level + (1.3 + bob) * arm - .8 * shrug - .4 * hold + .5 * dy;
    const stand = 7 + .43 * near * free - 1.8 * hold + 2.8 * spring + .35 * hop;
    const top = stand + 1.8 * Math.max(0, -dy), foot = stand + 1.8 * Math.max(0, dy) - .6 * hop;
    const lean = 1.1 * (left - right) + .8 * dx - .25 * hold + .6 * play * (dips(.4) - dips(1.06));
    set(arms, {
      d: `M${12 - west} ${droop(offerWest)}Q${12 - west / 2} ${level + sag} 12 ${level + sag}T${12 + east} ${droop(offerEast)}
          M${12 + lean} ${12 - top}L12 ${12 + foot}`,
    });
  };
};

export const X: Drawing = root => {
  const legs = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const free = (1 - hold) * (1 - pulse(click, 0, .2, .7));
    const look = free * (1 - .64 * over);
    const play = over * free;
    const length = 6 * Math.SQRT2;

    // A folding stool that has wanted to go home since ten past nine. Two
    // snips towards closed, held halfway up, then it remembers the hour,
    // sinks back wider than before and taps a foot. The crossing anchors,
    // the top ends lead and the feet follow a beat late.
    function spread(beat: number) {
      const b = (beat + 2.1) % 2.1;
      const fold = ramp(b, .34, .46) - ramp(b, .76, 1.02);
      const sink = ramp(b, .8, 1.12) - ramp(b, 1.66, 2.02);
      const snip = (1 - hold) * (pulse(click, 0, .14, .42) + .3 * pulse(click, .42, .56, .74));
      const angle = play * (4 * pulse(b, 0, .1, .18) - 14 * pulse(b, .12, .24, .36) - 17 * fold + 12 * sink)
        - (7.5 - 2.5 * over) * near * free + 13 * hold - 21 * snip;
      return { angle, sink };
    }
    const beat = t % 2.1;
    const lead = spread(beat), feet = spread(beat - .07);
    const shiver = .6 * play * pulse(beat, .44, .58, .8) * wave(t, .15);
    const tap = play * (pulse(beat, 1.2, 1.27, 1.37) + .85 * pulse(beat, 1.42, 1.49, 1.6));
    // Then a glance over at the clock before it gathers itself to try again.
    const glance = play * (pulse(beat, 1.62, 1.76, 1.9) - .5 * pulse(beat, 1.9, 2, 2.1));
    const hop = (1 - hold) * pulse(click, .14, .29, .5);
    pose(root, {
      x: .55 * x * look,
      y: .9 * y * look + 1.4 * play * lead.sink + 1.3 * hold - 1.3 * hop,
      turn: 5 * x * look + 3 * tap - 5 * glance,
    });

    function leg(side: number) {
      const top = (45 + lead.angle) * Math.PI / 180, foot = (45 + feet.angle + 17 * tap * side) * Math.PI / 180;
      const reach = length + (.6 * near - .8 * y) * look;
      const step = length - (side > 0 ? 1.6 * tap : 0) + .4 * y * look;
      const jitter = side * shiver;
      return `M${12 - side * Math.sin(top) * reach + jitter} ${12 - Math.cos(top) * reach}L12 12
        L${12 + side * Math.sin(foot) * step} ${12 + Math.cos(foot) * step}`;
    }
    set(legs, { d: leg(1) + leg(-1) });
  };
};

export const Ellipsis: Drawing = root => {
  const dots = [5, 12, 19].map(cx => part(root, "circle", { cx, cy: 12, r: 1 }));

  return ({ near, x, y, over, open, hold, t, click }) => {
    const beat = t % 2.05;
    const reply = (1 - hold) * pulse(click, 0, .28, .94);
    const free = 1 - hold - reply;
    const look = free * (1 - .72 * over) * (1 - open);
    const play = free * over * (1 - open);
    const balance = free * open;
    const sway = 2 * x + over * 2.15 * wave(t, 2.05);
    pose(root, { turn: 90 * open });

    for (let i = 0; i < dots.length; i++) {
      const side = i - 1;
      const edge = Math.abs(side);
      // The middle sister tries to hush the first. The last misses her cue.
      const hop = play * (i === 0 ? pulse(beat, .04, .19, .35)
        : i === 1 ? pulse(beat, .23, .36, .5) : pulse(beat, .64, .82, 1.04));
      const land = play * (i === 0 ? pulse(beat, .29, .36, .46)
        : i === 1 ? pulse(beat, .44, .51, .59) : pulse(beat, .97, 1.06, 1.18));
      // The youngest loads the bench, then sends a wave back down the row.
      const windup = play * pulse(beat, .42, .61, .74);
      const echo = beat + .16 * i;
      const bounce = play * pulse(echo, 1.34, 1.5, 1.68);
      const settle = play * pulse(echo, 1.6, 1.69, 1.83);
      const bob = play * wave(t, 2.05 / 3, .25 - .17 * i);
      // The base stays planted. Each shoulder corrects the lean a little late.
      const rock = balance * over * wave(t, 2.05 / 2, .14 * i);
      const fidget = play * pulse(beat, 1.44, 1.72, 2.05);
      const lean = i === 1 ? -1.35 * play * pulse(beat, .07, .2, .34) : 0;
      const crouch = i === 2 ? hold * hold : hold;

      // In the rotating frame the middle stays put. The youngest swings
      // past vertical and squashes against the floor after the others.
      const phase = click - .09 * i;
      const vault = (1 - open * (1 - edge)) * (1 - hold) * pulse(phase, 0, .24, .55);
      const thump = (1 - open * (1 - edge)) * (1 - hold) * pulse(phase, .43, .54, .72);
      const stretch = (side * x - .5 * near * (1 - edge)) * look;
      const squash = .17 * crouch + .27 * land - .17 * hop - .15 * stretch
        + .18 * settle - .14 * bounce + .075 * bob + .1 * rock + .18 * side * windup
        + (1 - 2 * open) * (.22 * thump - .13 * vault);
      const along = ((1.95 - .48 * edge) * x + .88 * side * Math.abs(x)) * look
        + lean + .65 * side * bounce - .72 * side * windup + (i === 0 ? -1.64 : i === 1 ? .96 : 0) * fidget
        + side * (.95 * vault - .67 * crouch - .42 * thump) + (2 - i) * .48 * y * balance + .68 * (2 - i) * rock;
      const across = ((1.45 + .96 * edge) * Math.min(0, y) - (2.3 - edge) * Math.max(0, y)
        - 2.35 * Math.max(0, side * x) - .85 * Math.max(0, -side * x)) * look
        + (2.5 - edge) * crouch + .96 * land - (i === 0 ? 3.8 : i === 1 ? 3.15 : 5.35) * hop
        - (i === 0 ? 1.7 * play * pulse(beat, 1.55, 1.83, 2.05) : 0)
        + .66 * bob + 1.22 * side * windup - (3.25 - .7 * i) * bounce + .82 * settle
        - .5 * (2 - i) * (sway * balance + 1.35 * rock)
        + mix(-3.4 * vault + 1.12 * thump, side * (1.65 * vault - .6 * thump), open);
      pose(dots[i], { cx: 5 + i * 7, x: along, y: across, sx: 1 + .74 * squash, sy: 1 - squash });
    }
  };
};

export const Menu: Drawing = root => {
  const bars = path(root, "");

  return ({ near, x, y, over, open, hold, t, click }) => {
    const free = (1 - hold) * (1 - pulse(click, 0, .3, .86));
    const look = free * (1 - .6 * over);
    // An open stack stays spread wide, with a breath travelling down the edges.
    const play = over * free * (1 - open);
    const dx = x * look, dy = y * look;

    // Ever since the Great Spill it opens with care: a short squeeze, a deep
    // breath with top and bottom bowed apart, then a long sigh. The middle
    // strip anchors, the top leads and the bottom follows a beat late. A
    // crease runs down the stack as the paper settles.
    function strip(row: number) {
      const beat = (t + 2.24 - .07 * (row + 1)) % 2.24;
      const squeeze = play * pulse(beat, 0, .13, .28);
      const inhale = play * (ramp(beat, .18, .64) - ramp(beat, 1.06, 1.5));
      const sigh = play * (ramp(beat, 1.08, 1.52) - ramp(beat, 1.76, 2.22));
      const fold = (beat + 2.24 - .1 * (row + 1)) % 2.24;
      const roll = play * (pulse(fold, 1.18, 1.4, 1.64) - .8 * pulse(fold, 1.64, 1.86, 2.16) + .45 * pulse(fold, .2, .36, .56));
      const quiver = play * (row ? .5 : .2) * pulse(beat, .58, .8, 1.12) * wave(t, .17, .3 * row);
      const sway = play * wave(t, 1.36, -.2 * row);
      const release = click - .065 * (row + 1);
      const fan = (1 - hold) * (pulse(release, 0, .22, .47) - .55 * pulse(release, .47, .61, .85));
      const crease = 1.86 * hold - 1.9 * fan + 1.2 * roll - .92 * dy;
      const breath = free * over * open * wave(beat, 1.12, -.13 * row);
      const belly = row * (.9 * breath - 1.5 * inhale) - 1.2 * sigh + quiver;
      const gap = 7 + .5 * near * look - .8 * squeeze + .95 * inhale - .8 * sigh + open * free + .4 * breath - 1.65 * hold
        + (1 - hold) * (2 * pulse(release, 0, .2, .47) - .45 * pulse(release, .47, .61, .85));
      const cx = 12 + (2 * row * row - .3) * dx + 1.1 * dx * (1 - row * row) + 2.1 * roll + .82 * sway + 1.2 * row * (hold - fan);
      const cy = 12 + row * gap + .5 * crease + 1.6 * dy;
      const w = 8 - 1.35 * hold + .56 * fan + 1.15 * row * dy - .7 * roll + .35 * inhale - .25 * sigh;
      const slope = .9 * dx + .65 * sway - 1.18 * (roll + hold) + .8 * fan + .74 * breath;
      const ripple = 2.55 * roll + .5 * hold - 1.25 * fan;
      // The crease folds to a point. The breath swells into a smooth belly.
      return `M${cx - w} ${cy + slope}q${w / 2} ${ripple - crease / 2 - belly} ${w} ${-crease - belly - slope}
        q${w / 2} ${crease / 2 - ripple - slope} ${w} ${crease + belly - slope}`;
    }
    set(bars, { d: strip(-1) + strip(0) + strip(1) });
  };
};

export const Settings: Drawing = root => {
  const wheel = path(root, "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915");
  const iris = part(root, "ellipse");

  return ({ near, x, y, over, hold, t, click }) => {
    const free = (1 - hold) * (1 - pulse(click, 0, .3, .85));
    const play = over * free;
    const look = (1 - .7 * over) * free;

    // The dial on the office safe knows two numbers of three. A nudge back,
    // two clicks one way, a long turn back, then a hopeful push at the hub
    // and an ear to the door. Every turn shifts the hub against it a beat late.
    const beat = t % 2.4;
    const knock = pulse(beat, .15, .23, .37) + pulse(beat, .45, .53, .67);
    const sweep = pulse(beat, .8, 1.04, 1.36);
    const push = pulse(beat, 1.34, 1.44, 1.56) + .8 * pulse(beat, 1.6, 1.7, 1.84);
    const listen = pulse(beat, 1.86, 2.08, 2.4);
    const dial = 30 * (ramp(beat, .15, .27) + ramp(beat, .45, .57)) - 60 * ramp(beat, .8, 1.3)
      - 7 * pulse(beat, 0, .08, .16) + 5 * (pulse(beat, .25, .3, .4) + pulse(beat, .55, .6, .7))
      - 4 * pulse(beat, 1.28, 1.34, 1.44) + 2.5 * push * wave(t, .1) + 5 * listen * wave(t, .52);

    // Release cranks a whole notch. Sixty degrees looks like rest, so the
    // turn can start one notch back and arrive exactly at the rest pose.
    const crank = 60 * (ramp(click, 0, .27) - 1) + (1 - hold) * (8 * pulse(click, .2, .3, .5) - 3 * pulse(click, .5, .6, .78));
    const lock = (1 - hold) * pulse(click, .25, .4, .7);
    const hop = (1 - hold) * pulse(click, .1, .24, .44);
    pose(wheel, {
      turn: (16 * near + 4 * x - 4 * y) * look + play * dial - 20 * hold + crank,
      x: .8 * play * knock - .9 * play * sweep,
      y: play * (.85 * push - .6 * knock) - 1.1 * hop,
    });

    // Keep the hub's offset plus radius under four units, clear of the teeth.
    const r = 3 - .65 * near * look - play * (.2 * sweep + .45 * knock + .35 * push) - .8 * hold + .8 * lock;
    set(iris, {
      cx: 12 + 1.67 * x * look + play * (1.1 * sweep - 1.2 * knock + listen),
      cy: 12 + 1.67 * y * look + play * (1.45 * push - .3 * sweep) + .4 * hold - 1.3 * hop,
      rx: r + .45 * play * push, ry: r - .55 * play * push,
    });
  };
};

export const Hash: Drawing = root => {
  const strings = path(root, "");

  return ({ x, y, over, hold, t, click }) => {
    const free = (1 - hold) * (1 - pulse(click, 0, .23, .92));
    const play = over * free;
    const look = free * (1 - .76 * over);
    const beat = t % 2.1;

    function pluck(time: number) {
      return pulse(time, 0, .16, .28) - .65 * pulse(time, .28, .37, .47)
        + .36 * pulse(time, .47, .57, .67) - .16 * pulse(time, .67, .75, .86);
    }
    // A sign painted in a hurry tries to stand up straight. It gathers itself,
    // rises tall and square on tiptoe, then slumps further over than before.
    // The crossbars follow the uprights a beat late and the strum keeps going.
    function posture(time: number) {
      const stand = ramp(time, .18, .48) - ramp(time, .86, 1.12);
      const slump = ramp(time, .9, 1.24) - ramp(time, 1.62, 2.02);
      // Recovering from the slump it overshoots towards upright, a hopeful half try.
      return { stand, slump, crouch: pulse(time, 0, .12, .26), rebound: pulse(time, 1.66, 1.88, 2.1) };
    }
    const lead = posture(beat), late = posture((beat + 2.02) % 2.1);
    const square = (1 - hold) * pulse(click, 0, .16, .62);
    const lean = 1 + play * (.5 * lead.crouch - lead.stand + .95 * lead.slump - 1.05 * lead.rebound) - square + .55 * x * look;
    const tiptoe = play * lead.stand;
    const shiver = .6 * play * pulse(beat, .44, .62, .9) * wave(t, .17);
    // The lower bar slips on the slump and plucks itself. The upper hums back.
    const slip = play * pulse(beat, 1.3, 1.46, 1.7);

    function bend(aim: number, side: number, flick: number, hum: number, time: number) {
      const bow = aim * look * (2.28 + .4 * aim * side);
      const twang = pluck((click - .1 - time - (side + 1) * .027) / .88);
      return 2 * (bow + 1.3 * side * hold + play * (.78 * hum * (1 - Math.abs(flick)) + 2.3 * flick) - 2.34 * (1 - hold) * twang);
    }
    function upright(foot: number, side: number) {
      const flick = pluck(beat - (side + 1) * .027);
      const top = 3 - 1.6 * tiptoe + play * (.8 * lead.slump - .7 * lead.rebound);
      const base = 21 - .5 * tiptoe;
      const dx = 2 * lean + (side < 0 ? shiver : -shiver);
      const b = bend(x, side, flick, wave(t, 1.12, -(side + 1) * .027), 0);
      return `M${foot + dx / 2} ${top}q${b - dx / 2} ${(base - top) / 2} ${-dx} ${base - top}`;
    }
    function bar(row: number, side: number) {
      const time = beat - .48 - (side + 1) * .027;
      const struck = pluck(time) + (side > 0 ? 1 : .45) * pluck((beat + 2.1 - 1.38) % 2.1)
        + (side < 0 ? .7 : .3) * pluck((beat + 2.1 - 1.78) % 2.1);
      const sag = 1.5 * late.slump - .7 * late.rebound - .5 * side * late.stand;
      const shift = side > 0 ? -1.4 * slip : 0;
      const b = bend(y, side, struck, wave(t, 1.12, -.34 - (side + 1) * .027), .08) + 2 * play * sag;
      return `M${4 + shift} ${row + side * .5 * play * late.stand}q8 ${b} 16 0`;
    }
    set(strings, { d: bar(9, -1) + bar(15, 1) + upright(9, -1) + upright(15, 1) });
  };
};
