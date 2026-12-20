import { clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;

/** A pulse that may run past the loop end and finish at the start of the next lap. */
function lap(beat: number, period: number, start: number, peak: number, end: number) {
  return pulse(beat, start, peak, end) + pulse(beat + period, start, peak, end);
}

/** Identity in the middle, easing smoothly toward lo and hi within `margin` of either bound. */
function within(n: number, lo: number, hi: number, margin = 1.5) {
  if (n < lo + margin) return lo + margin * Math.exp((n - lo - margin) / margin);
  if (n > hi - margin) return hi - margin * Math.exp((hi - margin - n) / margin);
  return n;
}

// The picnic pin still shows how it is done. It climbs its needle, tips to
// aim, drives home short, and the wide collar keeps trembling afterwards.
export const Pin: Drawing = root => {
  const tilt = part(root, "g");
  const needle = path(tilt, "");
  const body = part(tilt, "g");
  const head = path(body, "");

  return ({ x, y, over, open, hold, t, click }) => {
    const go = 1 - hold;
    const pop = go * pulse(click, 0, .18, .44);
    const tip = go * pulse(click, .3, .5, .74);
    const steady = go * pulse(click, .6, .78, .98);
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free * (1 - .85 * open);
    const beat = t % 2;
    const rise = play * (ramp(beat, 0, .38) - ramp(beat, .66, .8));
    const aim = play * pulse(beat, .28, .52, .86);
    const drive = play * (ramp(beat, .68, .8) - ramp(beat, 1.3, 1.95));
    const quiver = play * pulse(beat, .76, .95, 1.7) * wave(t, .2);
    const sway = play * wave(t, 1);

    // The needle point is the pivot, so the head can lean without the pin coming loose.
    pose(tilt, {
      turn: 17 * x * look + 4 * (1 - Math.abs(x)) * y * look - 13 * aim + 4 * sway + 11 * tip - 4 * steady + 13 * open,
      cx: 12, cy: 22,
    });
    // Open and pressed depths blend rather than add, so a selected re-press keeps a short needle.
    const depth = 2.4 * hold + 1.9 * open * (1 - hold) - .4 * hold * open;
    const lift = -1.6 * clamp(-y) * look + 1.1 * clamp(y) * look
      - 3 * rise + 2.2 * drive + depth - 3.2 * pop + .6 * tip;
    pose(body, { y: lift, sy: 1 - .16 * hold + .1 * pop, cy: 17 + lift });
    set(needle, { d: `M12 ${f(17 + lift)}V22` });

    // The collar flares and rocks around the head while the cap keeps its shape.
    const flare = .9 * quiver + .5 * hold - .3 * pop + .4 * steady * wave(click, .16);
    const rock = .7 * quiver * wave(t, .4, .25);
    const l = -flare, r = flare;
    const ly = rock, ry = -rock;
    set(head, {
      d: `M9 10.76A2 2 0 0 1 ${f(7.89 + l / 2)} ${f(12.55 + ly / 2)}L${f(6.11 + l)} ${f(13.45 + ly)}`
        + `A2 2 0 0 0 ${f(5 + l)} ${f(15.24 + ly)}V${f(16 + ly)}A1 1 0 0 0 ${f(6 + l)} ${f(17 + ly)}`
        + `L${f(18 + r)} ${f(17 + ry)}A1 1 0 0 0 ${f(19 + r)} ${f(16 + ry)}V${f(15.24 + ry)}`
        + `A2 2 0 0 0 ${f(17.89 + r)} ${f(13.45 + ry)}L${f(16.11 + r / 2)} ${f(12.55 + ry / 2)}`
        + `A2 2 0 0 1 15 10.76V7A1 1 0 0 1 16 6A2 2 0 0 0 16 2H8A2 2 0 0 0 8 6A1 1 0 0 1 9 7z`,
    });
  };
};

// Pulled out in the spring clean, PinOff swings its loose needle like a leg
// off a chair while the two halves of its head shuffle along the bar.
export const PinOff: Drawing = root => {
  const leg = path(root, "M12 17v5");
  const upper = path(root, "M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89");
  const slash = path(root, "");
  const lower = path(root, "M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11");
  const diagonal = Math.SQRT1_2;

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const burst = go * pulse(click, 0, .18, .48);
    const kick = go * pulse(click, .08, .3, .62);
    const settle = go * pulse(click, .45, .7, .98);
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.5;
    const swingLeft = play * pulse(beat, 0, .3, .7);
    const swingRight = play * pulse(beat, .5, .85, 1.25);
    const shuffle = play * (pulse(beat, .2, .55, .95) - pulse(beat, .8, 1.15, 1.55));
    const drop = play * pulse(beat, 1.45, 1.75, 2.1);
    const dangle = play * wave(t, .625) * (1 - .6 * drop);
    // Dropped back, the needle gives one more loose swing across the seam.
    const loose = play * (lap(beat, 2.5, 2.1, 2.3, 2.55) - .6 * lap(beat, 2.5, 2.35, 2.55, 2.75));
    const tap = play * pulse(beat, 1.95, 2.2, 2.5);

    // Head pieces slide along the slash and jump off it on release.
    const slide = 1.6 * shuffle - .8 * tap + 1.6 * y * look - 1.2 * x * look;
    const off = 1.6 * burst - .7 * hold - .4 * drop;
    const lowerX = diagonal * (-slide - off), lowerY = diagonal * (-slide + off) + .6 * drop;
    pose(upper, { x: diagonal * (slide + off), y: diagonal * (slide - off) + .6 * drop });
    pose(lower, { x: lowerX, y: lowerY });

    // The needle hangs from the sliding collar and reaches for the pointer like a
    // foot feeling for the floor. A pointer above makes it kick out, one below stretches it.
    const reach = -34 * x * look + 16 * clamp(-y) * look;
    pose(leg, {
      x: lowerX, y: lowerY,
      sy: 1 - .5 * hold + .16 * clamp(y) * look + .1 * near * look, cy: 17,
      turn: reach + 26 * swingLeft - 26 * swingRight + 9 * dangle - 22 * tap + 18 * loose - 34 * kick + 10 * settle * wave(click, .25),
      cx: 12,
    });

    // The bar stays whole. Only pressure bows it down onto the pin.
    const bow = 3.2 * hold;
    set(slash, { d: `M2 2Q${f(12 - diagonal * bow)} ${f(12 + diagonal * bow)} 22 22` });
  };
};

// The seaside tag swings from its hole with its blank point dragging, then
// turns face up at the top of the swing in case somebody has a pencil.
export const Tag: Drawing = root => {
  const swing = part(root, "g");
  const card = path(swing, "");
  part(swing, "circle", { cx: 7.5, cy: 7.5, r: .5, fill: "currentColor" });

  return ({ x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const recoil = go * pulse(click, 0, .18, .46);
    const flap = go * pulse(click, .25, .55, .98) * wave(click, .3);
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.2;
    const out = play * pulse(beat, 0, .32, .72);
    const back = play * pulse(beat, .5, .85, 1.25);
    const hope = play * pulse(beat, 1.15, 1.45, 1.85);
    const flick = play * pulse(beat, 1.4, 1.65, 2.2) * wave(t, .275);
    const sway = play * wave(t, 1.1);

    // Positive turns carry the point toward the lower left. The card swings
    // along its diagonal and leans across it for pointers on the other axis.
    const along = (y - x) * look, across = (x + y) * look;
    pose(swing, {
      turn: 15 * along + 22 * out - 18 * back - 16 * hope + 4 * sway - 5 * hold - 9 * recoil,
      cx: 7.5, cy: 7.5,
    });

    // The far edge trails the swing and stretches when pulled.
    const trail = -.5 * (22 * out - 18 * back) - 9 * along + 14 * flap + 16 * flick - 10 * hope;
    const reach = 1.9 * hold - 2.3 * recoil + 1.1 * across;
    const angle = trail * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
    const far = (px: number, py: number) => {
      const dx = px - 18, dy = py - 18;
      return `${f(18 + reach * .7 + dx * c - dy * s)} ${f(18 + reach * .7 + dx * s + dy * c)}`;
    };
    set(card, {
      d: `M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414`
        + `L${far(11.29, 21.29)}A2.426 2.426 0 0 0 ${far(14.71, 21.29)}`
        + `L${far(21.29, 14.71)}A2.426 2.426 0 0 0 ${far(21.29, 11.29)}z`,
    });
  };
};

// List calls the register. Each dot hops as its name is read, its line tugs
// a beat later to say present, and the bottom row always answers twice.
export const List: Drawing = root => {
  const rows = [5, 12, 19].map(row => ({ row, dot: path(root, ""), line: path(root, "") }));

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.8;
    const hops = [
      pulse(beat, 0, .14, .32),
      pulse(beat, .3, .44, .62),
      pulse(beat, .7, .84, 1) + pulse(beat, 1.08, 1.22, 1.4),
    ];
    const tugs = [
      pulse(beat, .1, .26, .5),
      pulse(beat, .4, .56, .8),
      pulse(beat, .82, .98, 1.18) + pulse(beat, 1.2, 1.36, 1.58) - .6 * lap(beat, 1.8, 1.52, 1.68, 1.9),
    ];
    // The bottom line's last tug overshoots out, and the top dot crouches to answer the next call.
    const crouch = play * lap(beat, 1.8, 1.6, 1.74, 1.86);
    // While the bottom row answers twice, the rows above turn their lines to look.
    const glance = play * (pulse(beat, 1.0, 1.16, 1.32) + pulse(beat, 1.3, 1.46, 1.66));
    const ripple = play * wave(t, .9);

    rows.forEach(({ row, dot, line }, i) => {
      // The row nearest the pointer reaches furthest, the others less with distance.
      const turn = look * (1 - .28 * Math.abs(i - 1 - y));
      const shoot = go * pulse(click, .04 + .1 * i, .2 + .1 * i, .48 + .1 * i);
      const bounce = go * pulse(click, .2 + .1 * i, .32 + .1 * i, .5 + .1 * i);
      const squeeze = (1 - i) * 2.2 * hold;
      const rowY = row + squeeze + 1.1 * y * turn;
      const dotX = 3 + 2.4 * x * turn - .3 * hold;
      const dotY = rowY + 2 * y * turn - .6 * near * look - 2.6 * play * hops[i] - 2 * bounce + (i === 0 ? 1.1 * crouch : 0);
      set(dot, { d: `M${f(dotX)} ${f(dotY)}h.01` });
      const look2 = i < 2 ? glance * (i ? 1 : .6) : 0;
      const start = 8 + 2 * x * turn - 3 * play * tugs[i] - 2.4 * hold + 1.6 * shoot + 1.2 * look2;
      const end = 21 + 1.2 * x * turn - 1.8 * play * tugs[i] - 2.4 * hold + 2.2 * shoot + .7 * ripple * (i === 1 ? -1 : 1) - 1.4 * look2;
      set(line, { d: `M${f(start)} ${f(rowY)}H${f(end)}` });
    });
  };
};

// The former tailor's apprentice trims each line to the width of the one
// below from the top down, then lets them back out bottom first.
export const ListFilter: Drawing = root => {
  const rows = [{ y: 5, half: 10 }, { y: 12, half: 6 }, { y: 19, half: 3 }].map(row => ({ ...row, line: path(root, "") }));

  return ({ x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.1;

    rows.forEach(({ y: row, half, line }, i) => {
      // Cut in from the top down. The bottom is let out the moment its cut lands,
      // then the middle, and the top's return overshoots wide through the loop seam.
      const out = [1.45, 1.15, .86][i];
      const trim = play * (ramp(beat, .1 + .27 * i, .28 + .27 * i) - ramp(beat, out, out + .3));
      const snip = play * pulse(beat, .26 + .27 * i, .32 + .27 * i, .46 + .27 * i);
      const flare = play * lap(beat, 2.1, out + .24, out + .4, out + .7);
      const target = [6, 3, 1][i];
      const fan = go * pulse(click, .06 + .1 * i, .24 + .1 * i, .5 + .12 * i);
      const pull = 1 - .3 * i;
      const width = half - trim * (half - target) - hold * half * .5 + 1.6 * fan - .7 * snip + [1.3, 1.1, .9][i] * flare;
      // Near ends lean toward the pointer, the widest line most.
      const lean = 3 * x * look * pull;
      const left = 12 - width + lean + 2 * clamp(-x) * look * pull;
      const right = 12 + width + lean - 2 * clamp(x) * look * pull;
      const lift = 2.6 * y * look * pull;
      const lowY = row + .9 * hold * (1 - i) + .5 * y * look * pull;
      set(line, { d: `M${f(left)} ${f(lowY + lift * clamp(-x * 3 + .5))}L${f(right)} ${f(lowY + lift * clamp(x * 3 + .5))}` });
    });
  };
};

// Funnel fills the inkwells before the clerks arrive. Its rim chases the
// drips, the neck swallows, and the spout kicks off the last drop.
export const Funnel: Drawing = root => {
  const body = path(root, "");

  return ({ x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const spring = go * pulse(click, 0, .18, .46);
    const waggle = go * pulse(click, .35, .62, .98) * wave(click, .22);
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.3;
    const tip = play * (pulse(beat, 0, .28, .58) - pulse(beat, .4, .7, 1.05) + .3 * wave(t, 1.15));
    const swallow = play * pulse(beat, .85, 1.05, 1.6);
    const gulp = ramp(beat, .85, 1.6);
    const stretch = play * pulse(beat, 1.45, 1.7, 2.1);
    const kick = play * pulse(beat, 1.6, 1.85, 2.3) * wave(t, .23);

    // The rim turns toward the pointer and opens up for a bottle above.
    const angle = (14 * x * look + 16 * tip) * Math.PI / 180;
    const widen = 1.1 * clamp(-y) * look - .8 * clamp(y) * look - 2.4 * hold + 1.6 * spring;
    const rimY = 3.8 + .8 * y * look;
    const c = Math.cos(angle), s = Math.sin(angle);
    const rim = (px: number, py: number) => {
      const wx = px + Math.sign(px - 12) * widen - 12, wy = py - 3.8;
      return `${f(12 + wx * c - wy * s)} ${f(rimY + wx * s + wy * c)}`;
    };
    // The spout follows the rim a little later and kicks on its own.
    const drop = 1.4 * stretch + 1.6 * hold - 1.8 * spring + .5 * clamp(y) * look;
    const sideways = .9 * kick + .6 * waggle - .9 * x * look;
    const bottom = (px: number, py: number) => `${f(px + sideways)} ${f(py + drop)}`;
    const bulge = .9 * swallow, at = 14.6 + 4.4 * gulp;
    // Points on a spout side between its shoulder (y 14) and its tip.
    const side = (px: number, py: number) => {
      const u = (py - 14) / (21 - 14);
      return `${f(px + sideways * u)} ${f(py + drop * u)}`;
    };

    set(body, {
      d: `M${bottom(10, 20)}A1 1 0 0 0 ${bottom(10.553, 20.895)}L${bottom(12.553, 21.895)}A1 1 0 0 0 ${bottom(14, 21)}`
        + `L${side(14, at + .6)}Q${f(14 + bulge + sideways * (at - 14) / 7)} ${f(at + drop * (at - 14) / 7)} ${side(14, at - .6)}L14 14`
        + `A2 2 0 0 1 14.517 12.659L${rim(21.74, 4.67)}A1 1 0 0 0 ${rim(21, 3)}L${rim(3, 3)}A1 1 0 0 0 ${rim(2.258, 4.67)}`
        + `L9.483 12.659A2 2 0 0 1 10 14L${side(10, at - .6)}Q${f(10 - bulge + sideways * (at - 14) / 7)} ${f(at + drop * (at - 14) / 7)} ${side(10, at + .6)}z`,
    });
  };
};

// The lamplighter sets three gas lamps at dusk and never gets them right.
// Top goes across, middle balances it, bottom nudges, top fusses back twice.
export const SlidersHorizontal: Drawing = root => {
  const rows = [
    { row: 5, knob: 14, gap: -4 },
    { row: 12, knob: 8, gap: 4 },
    { row: 19, knob: 16, gap: -4 },
  ].map(row => ({ ...row, left: path(root, ""), right: path(root, ""), handle: path(root, "") }));

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const play = over * free;
    const beat = t % 2.6;
    const moves = [
      3.2 * ramp(beat, 0, .4) - 1.9 * ramp(beat, 1.3, 1.46) + .3 * ramp(beat, 1.46, 1.6) - 1.6 * ramp(beat, 1.78, 1.94),
      -3.4 * ramp(beat, .3, .7) + 3.4 * ramp(beat, 2.05, 2.5),
      2.4 * pulse(beat, .65, .82, 1.05) + 1.8 * pulse(beat, 1.0, 1.18, 1.4) - 1.6 * pulse(beat, 2, 2.22, 2.6),
    ];
    const jitter = play * wave(t, .65) * .5;

    rows.forEach(({ row, knob, gap, left, right, handle }, i) => {
      // The row nearest the pointer answers it most, sliding and lifting.
      const weight = [clamp(-y * 1.4), 1 - Math.abs(y), clamp(y * 1.4)][i];
      const take = over * pulse(beat, [0, .3, .65][i], [.4, .7, .82][i], 2.6);
      const look = free * (1 - .3 * take);
      const toward = look * (.45 + .55 * weight);
      const scatter = go * pulse(click, .04 + .1 * i, .2 + .1 * i, .5 + .1 * i);
      const back = go * pulse(click, .3 + .1 * i, .44 + .1 * i, .66 + .1 * i);
      // From above or below the knobs start balancing each other along their tracks.
      const trim = (i === 1 ? -2 : 1.9) * Math.abs(y) * (1 - Math.abs(x)) * (1 - take);
      const home = within(knob + (4 * x + trim) * toward + play * moves[i] + (i === 1 ? -jitter : jitter)
        + hold * (12 - knob) + (knob - 12) * (.35 * scatter - .12 * back), gap < 0 ? 8 : 4, gap < 0 ? 20 : 16);
      const lift = (1.6 * toward + .5 * near * look * weight) * y;
      const knobY = row + lift;
      // Gathered handles shorten so the three rows keep daylight between them.
      const reachUp = 2 - .7 * hold + .5 * near * look * weight, reachDown = 2 - .7 * hold + .3 * near * look * weight;
      const edge = home + gap;
      const [a, b] = gap < 0 ? [edge, home] : [home, edge];
      set(left, { d: `M3 ${row}H${f(a)}` });
      set(right, { d: `M${f(b)} ${row}H21` });
      set(handle, { d: `M${f(home)} ${f(knobY - reachUp)}V${f(knobY + reachDown)}` });
    });
  };
};

// Four pigeonholes by the door. The hotel's box swells with post and
// shoulders its neighbours, and the swell goes round the four like gossip.
export const LayoutGrid: Drawing = root => {
  const tiles = [
    { x: 3, y: 3, dx: -1, dy: -1 },
    { x: 14, y: 3, dx: 1, dy: -1 },
    { x: 14, y: 14, dx: 1, dy: 1 },
    { x: 3, y: 14, dx: -1, dy: 1 },
  ].map(tile => ({ ...tile, box: part(root, "rect", { width: 7, height: 7, x: tile.x, y: tile.y, rx: 1 }) }));

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const burst = go * pulse(click, 0, .18, .42);
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.4;
    const swell = tiles.map((_, i) => play * pulse(beat, .55 * i, .55 * i + .28, .55 * i + .6));
    const reach = tiles.map(({ dx, dy }) => look * clamp(.35 * near + .9 * (dx * x + dy * y)));

    tiles.forEach(({ x: left, y: top, dx, dy, box }, i) => {
      const next = (i + 1) % 4, prev = (i + 3) % 4;
      // Neighbours give way a beat late and grow back when it is their turn.
      const giveWay = play * (pulse(beat, .55 * prev + .08, .55 * prev + .36, .55 * prev + .68)
        + pulse(beat, .55 * next + .08, .55 * next + .36, .55 * next + .68)) * .5;
      const others = reach.reduce((sum, r, j) => sum + (j === i ? 0 : r), 0) / 3;
      // Pressed tiles shrink as they huddle so daylight stays between them on both axes.
      const grow = 1.6 * swell[i] - .9 * giveWay + 1.5 * reach[i] - .7 * others - 1.1 * hold;
      const step = go * pulse(click, .3 + .12 * i, .45 + .12 * i, .64 + .12 * i);
      const shift = -.8 * hold + 1.8 * burst - .6 * step + .9 * reach[i];
      set(box, {
        x: left - grow / 2 + dx * shift + .8 * x * look, y: top - grow / 2 + dy * shift + .8 * y * look,
        width: 7 + grow, height: 7 + grow,
      });
    });
  };
};

// The top copy and its two carbons. The top sheet lifts to see the
// customer, the carbons crane up after it, then stack down bottom first.
export const Layers: Drawing = root => {
  const sheets = [
    "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
    "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
    "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
  ].map(d => path(root, d));

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2;
    const bob = play * wave(t, 1);

    sheets.forEach((sheet, i) => {
      // Each sheet rises after the one above and comes down before it.
      const rise = play * (ramp(beat, .14 * i, .34 + .14 * i) - ramp(beat, 1.3 - .16 * i, 1.55 - .16 * i));
      const bounce = i === 0 ? play * pulse(beat, 1.55, 1.75, 2) : 0;
      const follow = look * [1, .62, .36][i];
      const spring = go * pulse(click, .02 + .08 * i, .18 + .08 * i, .46 + .08 * i);
      const land = go * pulse(click, .4 + .12 * i, .55 + .12 * i, .74 + .12 * i);
      pose(sheet, {
        x: 1.5 * x * follow,
        y: 1.4 * y * follow - .8 * near * follow - [2.4, 1.6, 1][i] * rise + 1.2 * bounce + .3 * bob * (i - 1)
          + [1.7, 0, -1.6][i] * hold - [2.6, 1, -.6][i] * spring + .5 * land,
        turn: (10 * x - 4 * y * x) * follow + [-9, -5, -2][i] * rise + 2 * bob * (1 - i),
        cy: [7, 15, 20][i],
      });
    });
  };
};

// The hatch between counter and back room slides too easily now. The
// divider glides out wide, the wall bows after it, and it overshoots home.
export const PanelLeft: Drawing = root => {
  const frame = path(root, "");
  const divider = path(root, "");

  return ({ x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const swing = go * pulse(click, 0, .2, .5);
    const glide = go * pulse(click, .38, .62, .98);
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.9;
    const out = play * (ramp(beat, 0, .45) - ramp(beat, .55, 1.05));
    const past = play * pulse(beat, .85, 1.08, 1.35);
    const correct = play * pulse(beat, 1.25, 1.45, 1.75);
    const follow = play * pulse(beat, .15, .5, .95);
    const shuffle = play * wave(t, .95) * .5;

    // The frame leans toward the pointer and its nearest wall bows out to meet it.
    const lean = 1.2 * x * look;
    const tug = y * (1 - over) * free;
    const reach = 2.4 * look;
    const left = 3 - reach * clamp(-x * 1.5) + 2.2 * follow - .8 * hold;
    const right = 21 + reach * clamp(x * 1.5);
    const top = 3 - reach * clamp(-y * 1.5);
    const bottom = 21 + reach * clamp(y * 1.5);
    set(frame, {
      d: `M${f(5 + lean)} 3Q12 ${f(top)} ${f(19 + lean)} 3A2 2 0 0 1 ${f(21 + lean)} 5Q${f(right)} 12 21 19`
        + `A2 2 0 0 1 19 21Q12 ${f(bottom)} 5 21A2 2 0 0 1 3 19Q${f(left)} 12 ${f(3 + lean)} 5A2 2 0 0 1 ${f(5 + lean)} 3z`,
    });
    // The whole divider, bow and lean included, eases up to the frame's middle
    // and never past it, so it can't read as a right-hand panel.
    const slide = 2.4 * x * look + 3.4 * out - 1.8 * past + .9 * correct + shuffle - 2.8 * hold + 3.8 * swing - 1.2 * glide;
    const at = (n: number) => f(within(n, 4.5, 12, 2.4));
    // A pull from above or below opens the near end first. Ride both bowed rails.
    const upper = at(9 + slide + lean * .33 + 3.2 * Math.max(0, -tug));
    const lower = at(9 + slide + 3.2 * Math.max(0, tug));
    const rail = (u: number, bow: number) => 2 * clamp(u) * (1 - clamp(u)) * bow;
    const start = 3 + rail((upper - 5 - lean) / 14, top - 3);
    const end = 21 + rail((lower - 5) / 14, bottom - 21);
    set(divider, { d: `M${upper} ${f(start)}Q${at(9 + slide + 2.4 * Math.abs(tug) + 1.6 * follow)} 12 ${lower} ${f(end)}` });
  };
};
