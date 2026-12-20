import { mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;

// A draught catches the open flap. The fold takes a moment to fill with air.
export const MailOpen: Drawing = root => {
  const envelope = path(root, "");
  const crease = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const pop = pulse(click, 0, .16, .48);
    const rebound = pulse(click, .3, .53, .94);
    const billow = pulse(click, .1, .32, .64) - .38 * pulse(click, .5, .71, 1);
    const play = over * (1 - pop);
    const drift = play * wave(t, 2.2);
    const drag = play * wave(t, 2.2, -.12);
    const air = play * wave(t, 1.1, -.18);
    const peak = 12 + free * (2.6 * x - 3.8 * drift);
    const top = 2.4 + 5.9 * hold + free * (.9 * y + .75 * near + 1.25 * play * wave(t, 1.1) - 2.35 * pop + 1.05 * rebound);
    const shoulder = 10 + 1.5 * hold + free * (.65 * y + .8 * play * wave(t, 1.1, -.29) - .9 * billow);
    const spread = .85 * hold + free * (.68 * air + .35 * near - .58 * pop);
    const left = 2 - spread, right = 22 + spread;
    const bow = free * (.8 * x - 1.5 * play * wave(t, 2.2, -.2));
    const fold = 12 + free * (1.3 * x - 2.4 * drag);
    const depth = Math.min(18.16, 15.7 - .95 * hold + free * (1.12 * near + 1.2 * air - 2.65 * billow));
    set(envelope, { d: `M${f(right - .8)} ${f(shoulder - 1.6)}c.5.38.8.97.8 1.6`
      + `Q${f(right + bow)} 15 22 20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2`
      + `Q${f(left + bow)} 15 ${f(left)} ${f(shoulder)}a2 2 0 0 1 .8-1.6L${f(peak - 1.2)} ${f(top)}a2 2 0 0 1 2.4 0z` });
    set(crease, { d: `M${f(right)} ${f(shoulder)}L${f(fold + 1.03)} ${f(depth)}a1.94 1.94 0 0 1-2.06 0L${f(left)} ${f(shoulder)}` });
  };
};

// Three tuning pegs hunt for unison. Keep the open break on each wire as it bends.
export const SlidersVertical: Drawing = root => {
  const wires = [-1, 0, 1].map(side => ({ side, wire: path(root, ""), handle: path(root, "") }));
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2.3;
    const agree = pulse(beat, 1.05, 1.72, 2.3);
    for (const { side, wire, handle } of wires) {
      const cx = 12 + 7 * side;
      const home = side === 0 ? 8 : 15 + side;
      const attention = Math.max(0, near - Math.abs(x - .8 * near * side));
      const hunt = side === 0 ? -3.25 * pulse(beat, 0, .36, 1.06) + 2 * pulse(beat, .68, 1.12, 1.7)
        : side < 0 ? 4 * pulse(beat, .21, .8, 1.42) : -6.7 * pulse(beat, .5, 1.06, 1.94);
      const delay = side === 0 ? 0 : side < 0 ? .09 : .18;
      const strike = pulse(click, delay, .19 + delay, .53 + delay);
      const echo = pulse(click, .36 + delay, .57 + delay, .82 + delay);
      const listen = 1 - strike;
      const guess = home + (12 - home) * (.27 * near + .23 * attention) + y * (1.25 + 3 * attention);
      const tune = mix(guess + over * hunt, 12 + .7 * y, agree * over);
      const level = mix(tune, home + (home - 12) * .39, strike) + (12 - home) * .17 * echo;
      const h = f(mix(Math.max(side ? 7.5 : 4.4, Math.min(side ? 19.6 : 16.5, level)), 12, hold));
      const bend = hold * side * 1.22 + (1 - hold) * (.66 * x + .55 * side * near
        + over * listen * .84 * wave(t, 1.15, -.13 * side) - side * strike);
      const knob = f(cx + bend);
      const start = f(cx + .68 * bend);
      const above = side === 0 ? h : f(h - 4);
      const below = side === 0 ? f(h + 4) : h;
      set(wire, { d: `M${cx} 3Q${start} 5 ${knob} ${above}M${knob} ${below}Q${start} 19 ${cx} 21` });
      set(handle, { d: `M${f(knob - 2)} ${h}h4` });
    }
  };
};

// The cabinet rocks back on its heels as each drawer reaches the stop.
export const SquareMenu: Drawing = root => {
  const frame = part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const drawers = [8, 12, 16].map(height => path(root, `M7 ${height}h10`));
  return ({ near, x, y, over, open, hold, t, click }) => {
    const free = 1 - hold;
    const loose = free * (1 - open);
    const snap = free * pulse(click, 0, .18, .51);
    const rock = over * loose * (wave(t, 1.9, -.14) + .85 * wave(t, 1.9 / 3, -.18));
    pose(root, { turn: 3.7 * x * loose + 5.6 * rock - 3 * snap, y: .52 * y * loose });
    pose(frame, { sy: 1 - .13 * hold + .055 * snap, sx: 1 + .049 * hold - .025 * snap });
    for (const [i, drawer] of drawers.entries()) {
      const lap = (t + 1.9 - i * 1.9 / 3) % 1.9;
      const pull = over * (pulse(lap, 0, .39, .98) - .35 * pulse(lap, .87, 1.14, 1.66));
      const delay = .095 * i;
      const shoot = pulse(click, delay, .18 + delay, .48 + delay);
      const tuck = pulse(click, .34 + delay, .53 + delay, .81 + delay);
      const reach = (1 - .22 * i) * x * 1.27 * (1 - .64 * pull) + 2.95 * pull;
      const width = 1 - .46 * hold + loose * (.085 * near - .21 * pull)
        + free * (.18 * shoot - .165 * tuck - .09 * open);
      const slide = loose * reach * (1 - shoot) + free * open * (1.6 - .79 * i);
      pose(drawer, { x: slide, y: loose * (.65 * y - .34 * pull), sx: Math.min(width, (6.05 - Math.abs(slide)) / 5), sy: 1 });
    }
  };
};

// The glass reads slowly to the left, then skips back. Its heel lags behind the hop.
export const TextSearch: Drawing = root => {
  const heading = path(root, "M21 5H3");
  const middle = path(root, "");
  const last = path(root, "");
  const glass = part(root, "circle");
  const heel = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2.1;
    const jump = pulse(click, 0, .2, .57);
    const land = pulse(click, .37, .59, .94);
    const play = over * (1 - jump);
    const read = play * pulse(beat, 0, 1.28, 1.92);
    const dip = play * pulse(beat, .72, 1.13, 1.5);
    const skip = play * pulse(beat, 1.23, 1.62, 2.1);
    const swing = play * wave(t, 2.1, -.12);
    const sweep = mix(17 + 1.9 * x * (1 - .76 * read) - .65 * near - 3.56 * read + .65 * skip, 16.4, hold);
    const headingY = (1 - hold) * (-.62 * near - .62 * read + .42 * y - .9 * skip);
    const cy = mix(Math.max(11.55 + headingY, 15 + 1.86 * y - 2.65 * read + 1.95 * dip - 4.1 * skip - 3.5 * jump + 1.15 * land), 18.25, hold);
    const r = mix(3 + .35 * near + .33 * swing - .28 * jump, 3.42, hold);
    // The heel trails the skip, then kicks outward and settles on the landing.
    const kick = pulse(click, .06, .33, .71);
    const trail = .7854 - .14 * x + .24 * skip - .12 * swing;
    const heelAngle = mix(trail, .53, kick) + .22 * pulse(click, .53, .75, 1);
    const angle = mix(Math.max(.53, Math.min(1.22, heelAngle)), .64, hold);
    const reach = mix(2.687 + .61 * jump, 2.23, hold);
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const cx = Math.min(sweep, 23 - dx * (r + reach));
    set(glass, { cx, cy, r });
    set(heel, { d: `M${f(cx + dx * (r - .03))} ${f(cy + dy * (r - .03))}l${f(dx * reach)} ${f(dy * reach)}` });
    // Keep the text outside the lens, even when a press catches the return jump.
    const lift = (1 - hold) * (near + 1.6 * read + .8 * jump);
    const line = (node: SVGPathElement, row: number, stretch: number) => {
      const end = Math.min(10 + stretch, cx - r - 3.6 + Math.min(3.2, Math.abs(row - cy) ** 2 / 14));
      set(node, { d: `M3 ${f(row)}H${f(end)}` });
    };
    line(middle, 12 - lift, (1 - hold) * (.85 * near + 1.55 * read - 1.45 * land));
    line(last, 19 - .7 * lift, (1 - hold) * (near + 1.7 * play * pulse(beat, .46, 1.31, 2.1) - 1.45 * jump));
    pose(heading, { y: headingY, sx: 1 - .09 * hold, sy: 1 });
  };
};

// The clerk recoils before crossing out the name. Both strokes always span the crossing.
export const UserRoundX: Drawing = root => {
  const head = part(root, "circle");
  const shoulder = path(root, "M2 21a8 8 0 0 1 11.531-7.18");
  const cross = part(root, "g");
  const first = path(cross, "M16.5 16.5l5 5");
  const second = path(cross, "M21.5 16.5l-5 5");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2.4;
    const strike = pulse(click, 0, .16, .48);
    const dip = pulse(click, .08, .32, .73) - .38 * pulse(click, .54, .72, 1);
    const play = over * (1 - strike);
    const recoil = play * pulse(beat, 0, .61, 1.52);
    const shrug = play * (pulse(beat, .28, .86, 1.55) - .43 * pulse(beat, 1.42, 1.84, 2.4));
    const lean = play * wave(t, 2.4, -.08);
    const nod = play * pulse(beat, 1.41, 1.95, 2.4);
    const cx = mix(10 - 1.14 * near + .87 * x - 1.48 * recoil - .59 * lean - .36 * nod - 1.17 * dip, 7.15, hold);
    const cy = mix(8 + .91 * y - 1.28 * shrug + 1.24 * dip + 1.72 * nod - .74 * play * wave(t, 1.2, -.2), 5.9, hold);
    const r = mix(5 - .28 * recoil - .35 * dip, 4.05, hold);
    const neck = 10 + (cx - 10) * .83;
    const crest = cy + r - .06 * near;
    set(head, { cx, cy, r });
    pose(shoulder, { cx: 10, cy: 13, x: neck - 10, y: crest - 13,
      sx: mix(1 - .16 * shrug - .11 * near - .17 * strike - .18 * nod, .79, hold),
      sy: (21 - hold + (1 - hold) * lean - crest) / 8 });
    const down = play * pulse(beat, .15, .64, 1.24);
    const lift = play * pulse(beat, .64, 1.17, 1.64);
    const redraw = play * pulse(beat, 1.37, 1.65, 2.33);
    pose(cross, { cx: 19, cy: 19, x: mix(-.47 * near + .4 * x - .06 * lean + .93 * nod, -1.33, hold),
      y: mix(-.37 * near + .48 * y + .65 * down - .47 * redraw + 1.02 * strike + .55 * nod, -1.72, hold),
      sx: mix(1 + .07 * near + .25 * strike - .1 * dip, 1.1, hold), turn: (1 - hold) * (9 * lean - 12 * strike + 5 * dip) });
    const weight = 1 + .275 * hold;
    const extent = 2.5 / weight;
    set(first, { d: `M${19 - extent} ${19 - extent}l${2 * extent} ${2 * extent}` });
    set(second, { d: `M${19 + extent} ${19 - extent}l${-2 * extent} ${2 * extent}` });
    const free = 1 - hold;
    pose(first, { cx: 19, cy: 19, sx: weight * (1 + free * .25 * down) });
    pose(second, { cx: 19, cy: 19, sx: weight * (1 + free * (.24 * redraw - .21 * lift)), turn: free * (11 * lift - 5 * redraw) });
  };
};

// The kettle's rattle travels from crest to trough and escapes through the flat ends.
export const Activity: Drawing = root => {
  const trace = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 1.5;
    const kick = pulse(click, 0, .16, .45);
    const hiss = pulse(click, .09, .32, .64);
    const play = over * (1 - Math.max(kick, hiss));
    const rise = play * pulse(beat, 0, .29, .75);
    const fall = play * pulse(beat, .35, .83, 1.48);
    const left = (1 - hold) * (1.05 * near - .53 * y + 1.55 * play * wave(t, .75, -.24) + 1.6 * pulse(click, .22, .46, .78));
    const right = (1 - hold) * (1.05 * near - .53 * y - 1.65 * play * wave(t, .75, -.43) - 1.5 * pulse(click, .39, .64, 1));
    const top = mix(2.18 - .86 * near + .61 * y + 6.2 * fall - 1.2 * rise - 1.75 * kick + 3.2 * hiss, 8.85, hold);
    const bottom = mix(21.82 + .75 * y - 6.3 * rise + .92 * fall - 4.3 * kick + 1.65 * hiss, 15.15, hold);
    const a = mix(9 + 2.46 * x - 1.57 * fall + .87 * rise, 8.15, hold);
    const b = mix(15 + 1.1 * x + 1.45 * play * wave(t, 1.5, -.2) + 1.25 * hiss, 15.85, hold);
    set(trace, { d: `M22 ${f(12 - right)}H${f(19.52 + (b - 15) * .47)}a2 2 0 0 0-1.93 1.46`
      + `L${f(b + .24)} ${f(bottom)}a.25.25 0 0 1-.48 0L${f(a + .24)} ${f(top)}a.25.25 0 0 0-.48 0`
      + `L${f(6.41 + (a - 9) * .54)} ${f(10.54 - left)}a2 2 0 0 1-1.92 1.46H2` });
  };
};

// The violet lifts the far edge. The leaves sag after the cover, hinged at the binding.
export const Book: Drawing = root => {
  const book = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2.5;
    const flip = pulse(click, 0, .17, .53);
    const fall = pulse(click, .27, .5, .86);
    const play = over * (1 - flip);
    const open = play * (pulse(beat, 0, .87, 1.52) + .49 * pulse(beat, 1.42, 1.76, 2.36));
    const fan = play * (pulse(beat, .29, 1.19, 1.8) + .58 * pulse(beat, 1.66, 2.1, 2.5));
    const rustle = play * wave(t, 1.25, -.08);
    const lift = (1 - hold) * Math.max(0, 1.94 * near + .79 * x - .68 * y + 4.26 * open + 4.6 * flip - 1.25 * fall);
    const edge = 20 - .56 * lift + (1 - hold) * (.67 * x + 1.07 * rustle);
    const rock = play * wave(t, 1.25, -.26);
    pose(book, { cx: 4, cy: 19.5, turn: (1 - hold) * (4.6 * rock - 2 * fan - 2.6 * flip + 2.3 * fall) });
    const top = 2 - .13 * lift + (1 - hold) * (.68 * y + .52 * rustle) + 1.75 * hold;
    const band = 17 + 1.56 * hold + (1 - hold) * (1.4 * fan + 1.25 * pulse(click, .12, .34, .7) - .58 * pulse(click, .49, .72, 1));
    const base = 22 + .53 * (band - 17) - .59 * hold;
    const rim = 17 + 1.56 * hold - lift;
    const spine = 4 - 2.52 * hold + (1 - hold) * (.79 * rustle - .52 * fan + .59 * x);
    set(book, { d: `M4 ${f((base + band) / 2)}Q${f(spine)} 12 4 4.5A2.5 2.5 0 0 1 6.5 2`
      + `L${f(edge - 1)} ${f(top)}a1 1 0 0 1 1 1V${f(rim)}L20 ${f(band)}V${f(base - 1)}a1 1 0 0 1-1 1H6.5`
      + `a2.5 ${f((base - band) / 2)} 0 0 1 0 ${f(band - base)}H20`
      + `M${f(edge)} ${f(rim)}Q13 ${f(17 + 1.56 * hold - lift * .27)} 6.5 ${f(band)}` });
  };
};

// Each petal opens from the two shared notches. Its little vein reaches after it.
export const Flower: Drawing = root => {
  const eye = part(root, "circle", { cx: 12, cy: 12 });
  const outline = path(root, "");
  const petals = [0, 1, 2, 3].map(i => {
    const quadrant = part(root, "g", { transform: `translate(12 12) rotate(${i * 90})` });
    return { i, tick: path(quadrant, ""), vein: path(quadrant, "") };
  });
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const flash = pulse(click, .06, .31, .7);
    const play = over * (1 - flash);
    const nod = play * wave(t, 1.3, -.16);
    const r = 3 - .31 * hold + free * (.25 * nod + .35 * flash);
    const notch = 4.5 - .69 * hold + free * (.12 * near + .22 * nod + .18 * flash);
    set(eye, { r });
    pose(root, { x: free * (.86 * x + .73 * play * wave(t, 2.6)),
      y: free * (.78 * y + .83 * nod - .69 * flash + .39 * pulse(click, .46, .72, 1)),
      turn: free * (6 * x + 8.5 * play * wave(t, 2.6, -.15) + 8 * flash - 4 * pulse(click, .4, .67, .99)) });
    let contour = `M12 ${f(12 - notch)}`;
    for (const { i, tick, vein } of petals) {
      const gaze = ((i < 2 ? x : -x) + (i === 0 || i === 3 ? -y : y)) / Math.SQRT2;
      const lap = (t + 2.6 - i * .65) % 2.6;
      const bloom = play * pulse(lap, 0, .54, 1.61);
      const flick = play * pulse(lap, .16, .74, 1.74);
      const delay = .061 * i;
      const spring = pulse(click, delay, .18 + delay, .56 + delay);
      const tip = pulse(click, .1 + delay, .31 + delay, .81 + delay);
      const reach = Math.max(0, .54 * near + gaze);
      const radius = f(notch + .34 * free * (.89 * reach + 2.26 * bloom + 1.5 * spring - .47 * flick));
      const length = 4 - .94 * hold + free * (.41 * reach + 1.53 * flick + 1.16 * tip);
      const endX = i % 2 ? 0 : i === 0 ? notch : -notch;
      const endY = i % 2 ? (i === 1 ? notch : -notch) : 0;
      contour += `A${radius} ${radius} 0 1 1 ${f(12 + endX)} ${f(12 + endY)}`;
      const inner = f(r * Math.SQRT1_2);
      set(tick, { d: `M0 -${f(notch)}V-${f(r)}` });
      set(vein, { d: `M${inner} -${inner}L${f(length)} -${f(length)}` });
    }
    set(outline, { d: contour });
  };
};

// The diagonal pairs squint in succession. The lens waits for both before it contracts.
export const Focus: Drawing = root => {
  const lens = part(root, "circle");
  const corners = [-1, 1].flatMap(dx => [-1, 1].map(dy => {
    const bracket = path(root, "M3 7V5a2 2 0 0 1 2-2h2");
    return { dx, dy, bracket };
  }));
  return ({ near, x, y, t, over, hold, click }) => {
    const beat = t % 2;
    const spread = pulse(click, 0, .16, .47);
    const blink = pulse(click, .11, .34, .67);
    const play = over * (1 - spread);
    const squint = play * pulse(beat, .47, 1.03, 1.72);
    const doubt = play * pulse(beat, 1.3, 1.74, 2);
    const glance = play * wave(t, 2, -.12);
    const mx = mix(1.52 * x + 1.16 * glance, 0, hold);
    const my = mix(1.52 * y + .82 * play * wave(t, 1, .16), 0, hold);
    const r = Math.max(1.72, mix(3 + .31 * near - 1.47 * squint + .61 * doubt + 1.16 * blink - .74 * pulse(click, .5, .72, 1), 1.84, hold));
    set(lens, { cx: 12 + mx, cy: 12 + my, r });
    for (const { dx, dy, bracket } of corners) {
      const pinch = dx === dy ? pulse(beat, 0, .52, 1.55) : pulse(beat, .35, .89, 1.79);
      const look = Math.max(0, near + dx * x + dy * y);
      const step = mix(.85 * look * (1 - spread) + play * 2.29 * pinch - .96 * doubt
        - 1.2 * spread + .82 * pulse(click, .32, .53, .92), 3.34, hold);
      // The diagonal through both tips must clear the rim, even midway through a blink.
      const inset = Math.min(step, 7 - (r + 2.83) * Math.SQRT1_2 - (dx * mx + dy * my) / 2);
      pose(bracket, { x: -dx * inset, y: -dy * inset, sx: -dx, sy: -dy });
    }
  };
};

// Turn the bit through the shaft, drawing its full-weight edge even when it is edge-on.
// The bow swings about the tip after the teeth catch.
export const Key: Drawing = root => {
  const shaft = path(root, "");
  const bit = path(root, "");
  const ring = part(root, "circle", { cx: 15.5, cy: 7.5, r: 5.5 });
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2.2;
    const flick = pulse(click, 0, .23, .56);
    const rock = pulse(click, .11, .36, .73) - .35 * pulse(click, .58, .78, 1);
    const play = over * (1 - flick);
    const push = play * pulse(beat, 0, .52, 1.56);
    const turn = play * (ramp(beat, .36, .66) - ramp(beat, 1.54, 1.86));
    const swing = play * (pulse(beat, .47, 1.09, 1.66) - .68 * pulse(beat, 1.44, 1.94, 2.2));
    const slide = mix(.88 * (y - x) + .54 * near + 1.34 * push - .84 * flick + .5 * rock, 1.06, hold);
    const angle = mix(4.3 * (x + y) + 2.8 * near - 3.8 * push + 9.1 * swing - 11 * rock, -3.5, hold);
    pose(root, { cx: 2, cy: 21, x: -slide, y: slide, turn: angle });
    const depth = mix(1 + .17 * near - 2.42 * turn - 2.41 * flick
      + .21 * pulse(click, .44, .64, .92), 1.46, hold);
    const corner = .7 * depth;
    const d = 2.3 * depth;
    set(bit, { d: `M7.5 15.5l${f(d)} ${f(d)}q${f(corner)} ${f(corner)} ${f(corner - .7)} ${f(corner + .7)}`
      + `l-2.1 2.1q-.7.7 ${f(-.7 - corner)} ${f(.7 - corner)}L4 19` });
    const squeeze = mix(.46 * near + .78 * turn + .53 * rock, 1.21, hold);
    // Stretch along the shaft and narrow across it, keeping the centre pinned.
    const scale = 1 - .04 * squeeze, shear = -.78 * squeeze / 5.5;
    set(ring, { transform: `matrix(${f(scale)} ${f(shear)} ${f(shear)} ${f(scale)} ${f(15.5 * (1 - scale) - 7.5 * shear)} ${f(7.5 * (1 - scale) - 15.5 * shear)})` });
    // Terminate on the inside edge of the rotating bow.
    set(shaft, { d: `M2 21L${f(11.6 - .396 * squeeze)} ${f(11.4 + .396 * squeeze)}` });
  };
};
