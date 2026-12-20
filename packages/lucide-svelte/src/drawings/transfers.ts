import { part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const rad = Math.PI / 180;
const polar = (angle: number, r: number) => `${f(12 + r * Math.cos(angle * rad))} ${f(12 + r * Math.sin(angle * rad))}`;
const along = (x: number, y: number, angle: number, length: number) =>
  `${f(x + length * Math.cos(angle * rad))} ${f(y + length * Math.sin(angle * rad))}`;

// The corner arrow of the rotate pair, drawn in RotateCcw's frame. The arms
// pinch shut or flare from the corner, and the whole corner can tilt.
function corner(x: number, y: number, pinch: number, tilt: number, length: number) {
  return `M${along(x, y, -90 + pinch + tilt, length)}L${f(x)} ${f(y)}L${along(x, y, -pinch + tilt, length)}`;
}

// The open ring runs the long way from its tail (180° is rest) to the top.
// Curl tucks the tail end towards the hub.
function ring(tail: number, curl: number) {
  return `M${polar(tail - 20, 9 - 1.2 * curl)}Q${polar(tail + 3, 9 - .3 * curl)} ${polar(tail, 9)}`
    + `A9 9 0 1 0 12 3A9.75 9.75 0 0 0 5.26 5.74L3 8`;
}

type Rotor = { turn: number; dx: number; dy: number; sx: number; sy: number; cy: number; tail: number; curl: number; pinch: number; tilt: number; length: number; reach: number };
function rotor(root: SVGGElement, mirror: boolean) {
  const frame = part(root, "g", mirror ? { transform: "matrix(-1 0 0 1 24 0)" } : undefined);
  const body = part(frame, "g");
  const loop = path(body, "");
  const arrow = path(body, "");
  return ({ turn, dx, dy, sx, sy, cy, tail, curl, pinch, tilt, length, reach }: Rotor) => {
    pose(body, { turn, x: dx, y: dy });
    pose(loop, { sx, sy, cy });
    // The corner rides on the scaled end of the ring and leans out along it.
    const cx = 12 - 9 * sx - .83 * reach, cyy = cy + (8 - cy) * sy - .55 * reach;
    set(loop, { d: ring(tail, curl) });
    set(arrow, { d: corner(cx, cyy, pinch, tilt, length) });
  };
}

// Winds the fast wall clock back by hand, a notch at a time. The corner hook
// digs in, the long curve comes round after it, and the spring sometimes slips.
export const RotateCcw: Drawing = root => {
  const draw = rotor(root, false);
  // Two notches back, the spring slips forward past both, then one last tooth.
  const lead = (b: number) => -19 * ramp(b, .12, .34) - 19 * ramp(b, .72, .94) + 50 * ramp(b, 1.34, 1.46) - 12 * ramp(b, 1.72, 1.9);

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const whip = go * pulse(click, 0, .2, .52);
    const swing = go * pulse(click, .28, .52, .82);
    const settle = go * pulse(click, .52, .74, 1);
    const free = go * (1 - pulse(click, 0, .2, .8));
    const look = free * (1 - .55 * over);
    const play = over * free;
    const beat = t % 2.2;
    // The tail follows the hook late, so each haul stretches the ring.
    const now = lead(beat), late = lead((beat + 2.06) % 2.2);
    const stretch = play * Math.max(-16, Math.min(12, .7 * (late - now)));
    const dig = play * (pulse(beat, .06, .2, .4) + pulse(beat, .66, .8, 1) + 1.2 * pulse(beat, 1.66, 1.8, 2.02));
    const slip = play * pulse(beat, 1.32, 1.42, 1.58);
    const strain = play * ramp(beat, .98, 1.1) * (1 - ramp(beat, 1.26, 1.34)) * wave(t, .14);
    const grab = play * pulse(beat, 1.44, 1.54, 1.78);
    const count = play * (pulse(beat, .36, .48, .64) + pulse(beat, .96, 1.08, 1.26) + 1.6 * pulse(beat, 1.9, 2.02, 2.2));
    const cross = .55 * x - .83 * y, toward = -.83 * x - .55 * y;
    // A bounded haul: a re-press restarts the release clock, so a whole turn
    // would skip home. This one winds back hard and springs past rest, and
    // pressure only ever shrinks it towards rest.
    const haul = go * ramp(go, 0, .36) * (-165 * pulse(click, 0, .3, .7) + 18 * pulse(click, .56, .72, .88) - 6 * pulse(click, .8, .9, 1));
    draw({
      turn: play * now - 8 * grab + 15 * cross * look - 14 * hold + haul,
      dx: .5 * x * look, dy: .5 * y * look,
      sx: 1 - .13 * hold - .045 * dig + .06 * whip, sy: 1 - .13 * hold - .045 * dig + .06 * whip, cy: 12,
      tail: 180 + stretch - 10 * near * look + 7 * hold + 5 * whip - 15 * swing + 7 * settle + 4 * count,
      curl: 2.4 * hold + .8 * dig,
      pinch: -7 * near * look - 6 * toward * look + 15 * dig - 15 * slip + 11 * grab + 16 * hold - 22 * whip + 6 * settle + 10 * strain,
      tilt: 8 * cross * look - 9 * count + 6 * strain,
      length: 5 + .6 * near * look - .8 * hold + .9 * whip + .7 * count,
      reach: 1.2 * toward * look + .6 * near * look - .6 * hold + .8 * whip,
    });
  };
};

// The old delivery bicycle's front wheel, hung on a nail. It rocks back for a
// run at it, rolls forward with the arrow out front, coasts and wobbles.
export const RotateCw: Drawing = root => {
  const draw = rotor(root, true);

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const open = go * pulse(click, 0, .18, .5);
    const wobble = go * (pulse(click, .5, .6, .74) - .7 * pulse(click, .7, .82, .98));
    const free = go * (1 - pulse(click, 0, .2, .82));
    const look = free * (1 - .55 * over);
    const play = over * free;
    const beat = t % 1.8;
    // Spin is clockwise as seen. The frame is mirrored, so it turns negative.
    const run = play * (-11 * ramp(beat, 0, .26) + 45 * ramp(beat, .26, .56) + 6 * ramp(beat, .56, 1) - 40 * ramp(beat, 1.3, 1.76));
    const late = play * (-11 * ramp(beat, .1, .36) + 45 * ramp(beat, .36, .72) + 6 * ramp(beat, .72, 1.1) - 40 * ramp(beat, 1.36, 1.8));
    const shake = play * pulse(beat, .62, .92, 1.42) * wave(t, .2);
    const lead = play * pulse(beat, .24, .4, .62);
    const brake = play * pulse(beat, 1.24, 1.42, 1.74);
    // A bounded roll, since a re-press restarts the release clock and a
    // whole turn would skip home. Travel is its own small pulse, not the spin.
    const spin = go * ramp(go, 0, .36) * (170 * pulse(click, 0, .32, .72) - 14 * pulse(click, .62, .76, .9));
    const travel = go * (pulse(click, 0, .26, .64) - .35 * pulse(click, .56, .72, .9));
    const roll = run + 9 * x * look + spin - 7 * wobble;
    const cross = .55 * -x - .83 * y, toward = .83 * x - .55 * y;
    draw({
      turn: -roll + 4 * shake + 14 * cross * look,
      dx: -.032 * (run - 7 * wobble) - 1.3 * travel - .5 * x * look, dy: .4 * y * look + .7 * hold,
      sx: 1 + .05 * hold - .1 * Math.abs(shake) - .08 * Math.abs(wobble), sy: 1 - .1 * hold, cy: 21,
      tail: 180 + Math.max(-14, Math.min(11, .6 * (run - late))) - 8 * near * look + 5 * hold - 10 * open,
      curl: .7 * hold,
      pinch: -6 * near * look - 7 * toward * look - 15 * lead + 12 * brake + 15 * hold - 24 * open + 8 * wobble,
      tilt: 7 * cross * look + 5 * shake,
      length: 5 + .5 * near * look + .6 * lead - .5 * hold + .8 * open,
      reach: 1.2 * toward * look + .5 * near * look + .7 * lead - .3 * hold + .7 * open,
    });
  };
};

// The two halves of Refresh share one desk and one chair and swap on the
// hour. Each seat keeps its own part, so a half-turn hands the parts over.
export const RefreshCcw: Drawing = root => {
  const pair = part(root, "g");
  const halves = [0, 180].map(base => {
    const g = part(pair, "g");
    return { base, g, arc: path(g, ""), arrow: path(g, "") };
  });

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const beat = t % 2.1;
    const play = over * go * (1 - pulse(click, 0, .26, .7));
    const look = go * (1 - pulse(click, 0, .2, .8)) * (1 - .6 * over);
    // The pair repeats under a half-turn, so hover's trade is centred on the
    // nearest seat: it leans -90° towards the next one, and at full strength
    // that equals +90° from it, where the two halves swap roles unseen.
    const trade = ramp(beat, .22, 1.02);
    const across = Math.round(trade);
    const hoverSpin = -180 * (trade - across) * ramp(over, 0, .2);
    const seat = (Math.floor(t / 2.1) + across) % 2;
    // A second tap can reset click anywhere. The springs push the pair back
    // into their seats, so pressure can catch that arc without skipping home.
    const shove = -82 * pulse(click, 0, .23, .59) + 13 * pulse(click, .48, .63, .9);
    const spin = hoverSpin + go * go * shove;
    const wide = go * pulse(click, 0, .14, .42);
    const squeeze = play * pulse(beat, .3, .62, .95);
    const shuffle = play * (pulse(beat, 1.58, 1.7, 1.84) - pulse(beat, 1.78, 1.9, 2.06));
    const stare = play * pulse(beat, 1.22, 1.42, 1.66);
    pose(pair, {
      x: .7 * x * look, y: .7 * y * look, turn: spin + 6 * shuffle + 6 * (.55 * x - .83 * y) * look,
      sx: 1 - .2 * hold - .06 * squeeze + .12 * wide,
    });

    // Roles follow the seat: role 0 is the top half that sets off first, and
    // role 1 follows late and, on a click, lands late with a corner flick.
    const offs = [0, 1].map(role => (role ? 20 * play * pulse(beat, .42, .78, 1.16) : -20 * play * pulse(beat, .02, .4, .82))
      + (role ? 24 * go * pulse(click, .18, .44, .76) : -8 * go * pulse(click, 0, .16, .4)));
    for (const [i, { base, g, arc, arrow }] of halves.entries()) {
      const role = i ^ seat;
      const off = offs[role], other = offs[role ^ 1];
      const flick = (role ? play * pulse(beat, 1.08, 1.17, 1.36) : play * pulse(beat, .92, 1.01, 1.2))
        + (role ? go * pulse(click, .56, .67, .86) : .6 * go * pulse(click, .38, .48, .64));
      pose(g, { turn: base + off });
      // The corner nearest the pointer perks up, wherever the trade has put it.
      const a = (base + spin + off) * rad;
      const cx = -.83 * Math.cos(a) + .55 * Math.sin(a), cy = -.83 * Math.sin(a) - .55 * Math.cos(a);
      const perk = (cx * x + cy * y) * look + .35 * near * look;
      const lift = 1.3 * perk + 1.4 * squeeze - hold;
      // The tail tucks back whenever this half runs ahead into the other's corner.
      const tail = Math.min(-4 * near * look - 5 * hold + 6 * squeeze - 8 * flick, 8 + other - off);
      set(arc, { d: `M${polar(tail, 9)}A9 9 0 0 0 12 3A9.75 9.75 0 0 0 5.26 5.74L3 8` });
      set(arrow, { d: corner(3 - .83 * lift, 8 - .55 * lift, 14 * hold - 12 * perk - 10 * squeeze - 18 * flick, 12 * stare - 6 * shuffle, 5 + .5 * perk + .6 * flick - .6 * hold) });
    }
  };
};

// A chevron with its point at (x, y). The arms reach back along the given
// direction and open by spread degrees either side of it.
function chevron(x: number, y: number, back: number, spread: number, length: number) {
  return `M${along(x, y, back + spread, length)}L${f(x)} ${f(y)}L${along(x, y, back - spread, length)}`;
}

// The undo and redo shaft: a straight run from the point into a U-turn loop
// whose free end comes back under it. Side 1 puts the loop on the right.
function hook(tipX: number, tipY: number, cx: number, rx: number, ry: number, tail: number, side: number) {
  const sweep = side > 0 ? 1 : 0;
  return `M${f(tipX)} ${f(tipY)}L${f(cx)} 9A${f(rx)} ${f(ry)} 0 0 ${sweep} ${f(cx + side * rx)} ${f(9 + ry)}`
    + `A${f(rx)} ${f(ry)} 0 0 ${sweep} ${f(cx)} ${f(9 + 2 * ry)}H${f(tail)}`;
}

// Undo once climbed into a pillar box after a letter. It still tugs left when
// a hand comes near, draws its loop tight like a stitch, then glances back.
export const Undo2: Drawing = root => {
  const head = path(root, "");
  const line = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const dart = go * pulse(click, 0, .2, .5);
    const curl = go * pulse(click, .36, .58, .88);
    const flick = go * pulse(click, .54, .67, .84);
    const free = go * (1 - pulse(click, 0, .2, .8));
    const look = free * (1 - .55 * over);
    const play = over * free;
    const beat = t % 2;
    const tug = play * (ramp(beat, .04, .3) - ramp(beat, 1.46, 1.94));
    const strain = play * ramp(beat, .3, .4) * (1 - ramp(beat, .66, .78)) * wave(t, .16);
    const glance = play * pulse(beat, .7, .9, 1.22);
    const loose = play * (pulse(beat, 1.02, 1.16, 1.36) - .6 * pulse(beat, 1.28, 1.42, 1.62) + .3 * pulse(beat, 1.56, 1.7, 1.9));
    const tipX = 4 + 1.1 * x * look - .4 * near * look - 1.7 * tug + .4 * strain + 3 * hold - 2.6 * dart + .8 * curl;
    const tipY = 9 + .6 * y * look - 1.1 * glance + .7 * hold - .4 * dart;
    const r = 5.5 - 1.3 * tug + 1.1 * loose - 2 * hold + .7 * curl;
    set(head, { d: chevron(tipX, tipY, -28 * y * look + 30 * glance, 45 - 8 * tug - 15 * hold + 18 * flick - 6 * dart, 7.07 - 1.3 * hold + .5 * flick) });
    set(line, {
      d: hook(tipX, tipY, 14.5 - .9 * x * look - .6 * tug - hold + 1.2 * dart + .5 * strain, r + .5 * near * look + 1.6 * dart,
        Math.max(1.4, r - 3.6 * dart - .6 * y * look), 11 - .9 * x * look + 2.4 * tug - .8 * loose + .8 * hold + 1.8 * dart, 1),
    });
  };
};

// Redo keeps a copy of everything and enjoys it. The loop gathers behind,
// the head taps the counter twice, and the loop sways with satisfaction.
export const Redo2: Drawing = root => {
  const head = path(root, "");
  const line = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const shoot = go * pulse(click, 0, .2, .5);
    const spread = go * pulse(click, .4, .58, .86);
    const round = go * pulse(click, .52, .7, .96);
    const free = go * (1 - pulse(click, 0, .2, .8));
    const look = free * (1 - .55 * over);
    const play = over * free;
    const beat = t % 1.6;
    const gather = play * (ramp(beat, 0, .28) - ramp(beat, .86, 1.2));
    const tap = play * (pulse(beat, .3, .38, .5) + pulse(beat, .54, .62, .76));
    const sway = play * (pulse(beat, .38, .52, .7) - pulse(beat, .62, .78, .98) + .8 * pulse(beat, .9, 1.1, 1.32) - .6 * pulse(beat, 1.22, 1.38, 1.6));
    const tipX = 20 + .9 * x * look + .4 * near * look + 1.7 * tap - 3.2 * hold + 2.3 * shoot;
    const tipY = 9 + .6 * y * look;
    const r = 5.5 - 1 * gather + .3 * hold + .8 * round;
    set(head, { d: chevron(tipX, tipY, 180 + 28 * y * look - 8 * tap, 45 + 14 * hold + 18 * spread - 6 * shoot, 7.07 - .3 * hold) });
    set(line, {
      d: hook(tipX, tipY, 9.5 + .9 * x * look + .4 * y * look + 1.1 * gather - 1.2 * sway + hold - .7 * shoot, r + 1.6 * shoot,
        r - 1.9 * shoot, 13 + .9 * x * look - 1.6 * gather + .9 * sway - 1.2 * hold - 2 * shoot, -1),
    });
  };
};

// Share overheard one piece of news in March. The left dot leans in and
// swells, the top pops first, the bottom after, then both lean off to tell.
export const Share2: Drawing = root => {
  const dots = [[18, 5], [6, 12], [18, 19]].map(([cx, cy]) => ({ cx, cy, node: part(root, "circle", { cx, cy, r: 3 }) }));
  const links = path(root, "");
  // Outward directions from the middle of the three, for reaching and leaning.
  const out = [[.55, -.83], [-1, 0], [.55, .83]];

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const fling = go * pulse(click, 0, .16, .42);
    const flingLow = go * (pulse(click, .04, .24, .6) - .5 * pulse(click, .56, .72, .92));
    const recoil = go * pulse(click, .02, .2, .55);
    const free = go * (1 - pulse(click, 0, .2, .8));
    const look = free * (1 - .5 * over);
    const play = over * free;
    const beat = t % 1.9;
    const lean = play * pulse(beat, 0, .3, .72);
    const tighten = play * pulse(beat, .28, .4, .56);
    const popTop = play * pulse(beat, .4, .5, .74);
    const popLow = play * pulse(beat, .58, .68, .92);
    const apart = play * pulse(beat, .92, 1.24, 1.66);
    const breath = play * pulse(beat, 1.46, 1.66, 1.9);
    const spots = dots.map(({ cx, cy }, i) => {
      const [ox, oy] = out[i];
      const reach = 1.4 * Math.max(0, ox * x + oy * y) * look + .5 * near * look;
      const side = i === 1 ? 0 : i === 0 ? popTop : popLow;
      const away = i === 1 ? 0 : 1.5 * apart + (i ? flingLow : fling) * 1.8 - 3.6 * hold - (i ? 0 : 1.1 * tighten);
      // The right dots run along their own line towards or away from the left one.
      const lx = cx - 6, ly = cy - 12, len = Math.hypot(lx, ly);
      return {
        x: cx + ox * reach + .5 * x * look + (i === 1 ? 1.3 * lean - 1.3 * recoil + .5 * breath + .4 * hold : lx / len * away),
        y: cy + oy * reach + .5 * y * look + (i === 1 ? -.3 * breath : ly / len * away - (i ? -.6 : .6) * side),
        r: 3 + (i === 1 ? .7 * lean - .5 * recoil + .35 * breath + .3 * hold : .9 * side - .2 * hold),
      };
    });
    for (const [i, { node }] of dots.entries()) set(node, { cx: spots[i].x, cy: spots[i].y, r: spots[i].r });
    const link = (a: typeof spots[0], b: typeof spots[0]) => {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      return `M${f(a.x + dx / d * a.r)} ${f(a.y + dy / d * a.r)}L${f(b.x - dx / d * b.r)} ${f(b.y - dy / d * b.r)}`;
    };
    set(links, { d: link(spots[1], spots[2]) + link(spots[0], spots[1]) });
  };
};

// LogIn has worked here four years and still knocks. It steps back, taps
// twice on the frame, and waits with a wagging tail to be asked in.
export const LogIn: Drawing = root => {
  const head = path(root, "");
  const shaft = path(root, "");
  const frame = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const dart = go * pulse(click, 0, .18, .44);
    const rattle = go * (pulse(click, .14, .24, .38) - pulse(click, .3, .42, .56) + .5 * pulse(click, .5, .6, .74));
    const out = go * pulse(click, .38, .6, .9);
    const free = go * (1 - pulse(click, 0, .2, .8));
    const look = free * (1 - .55 * over);
    const play = over * free;
    const beat = t % 1.8;
    const back = play * (ramp(beat, 0, .28) - ramp(beat, 1.34, 1.74));
    const knock = play * (pulse(beat, .34, .44, .58) + pulse(beat, .6, .7, .84));
    const bulge = play * (pulse(beat, .4, .5, .68) + pulse(beat, .66, .76, .94));
    const wag = play * ramp(beat, .84, .94) * (1 - ramp(beat, 1.4, 1.62)) * wave(t, .3);
    const hope = play * pulse(beat, .9, 1.15, 1.5);
    const tipX = 15 + .9 * x * look + .4 * near * look - 2.7 * back + 2.6 * knock + 2.3 * hold + 4.2 * dart - 1.3 * out;
    const tipY = 12 + .9 * y * look - .5 * hope;
    const tail = 3 + .6 * x * look - 1.2 * back + .6 * hold + 3.4 * dart - .6 * out;
    set(head, { d: chevron(tipX, tipY, 180 + 26 * y * look + 12 * hope, 45 - 10 * hold - 6 * dart + 6 * knock, 7.07 - .6 * hold) });
    set(shaft, { d: `M${f(tipX)} ${f(tipY)}Q${f((tipX + tail) / 2)} ${f(tipY + .5 * wag)} ${f(tail)} ${f(12 + 1.6 * wag + .5 * y * look)}` });
    // The frame bows out at the hinge side and its arms splay with each knock.
    const b = .9 * bulge + 1.5 * hold + .6 * dart, splay = .7 * bulge + .8 * hold;
    pose(frame, { x: -.6 * x * look + .4 * hold, y: -.5 * y * look, turn: -5 * x * look + 6 * rattle, cx: 21, cy: 12 });
    set(frame, { d: `M${f(15 + .3 * splay)} ${f(3 - splay)}L19 3A2 2 0 0 1 21 5Q${f(21 + 2 * b)} 12 21 19A2 2 0 0 1 19 21L${f(15 + .3 * splay)} ${f(21 + splay)}` });
  };
};

// The cloud lowers the night parcels on a string and lets go a little late
// every time. It hugs the arrow up close, then drops it and floats off lighter.
export const CloudDownload: Drawing = root => {
  const arrow = part(root, "g");
  const shaft = path(arrow, "");
  const cloud = path(root, "M5 16.748A7 7 0 1 1 15.71 9h1.79a4.5 4.5 0 0 1 1.5 8.742");
  const head = path(arrow, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const plunge = go * pulse(click, 0, .2, .48);
    const bounce = go * (pulse(click, .4, .54, .72) - .4 * pulse(click, .66, .8, .96));
    const spring = go * pulse(click, .04, .24, .6);
    const rock = go * pulse(click, .36, .6, 1) * wave(click, .32);
    const free = go * (1 - pulse(click, 0, .2, .8));
    const look = free * (1 - .55 * over);
    const play = over * free;
    const beat = t % 2.3;
    const hug = play * (.7 * ramp(beat, 0, .4) + .3 * ramp(beat, .56, 1) - ramp(beat, 1.04, 1.2));
    const fret = play * ramp(beat, .44, .56) * (1 - ramp(beat, .98, 1.08)) * wave(t, .14);
    const drop = play * pulse(beat, 1.06, 1.3, 1.66);
    const lift = play * pulse(beat, 1.16, 1.42, 2.04);
    const lost = play * pulse(beat, 1.36, 1.62, 2.3) * wave(t, .46);
    const nudge = play * pulse(beat, 1.5, 1.66, 1.86);
    const bob = play * pulse(beat, 1.92, 2.08, 2.3);
    pose(cloud, {
      x: -.5 * x * look, y: -.5 * y * look - .4 * near * look + 1.1 * hug - 1.6 * lift + .7 * bob + 1.8 * hold - 1.9 * spring,
      turn: 6 * x * look + 5 * lost + 5 * rock, sx: 1 + .04 * hold + .04 * near * look, sy: 1 - .06 * hug - .14 * hold + .05 * spring, cx: 12, cy: 17,
    });
    // The arrow hangs from the top of its shaft like a plumb weight. The swing
    // eases off at the extremes so the outer wing never meets the cloud's end.
    const sway = x * (1 - .3 * Math.abs(x));
    pose(arrow, { turn: -16 * sway * look + 3 * fret, x: .4 * fret, cx: 12, cy: 13 });
    const top = 13 - .6 * near * look - 2.6 * hug + .3 * drop + 2.2 * hold + .8 * plunge;
    const tip = 21 + 1.5 * y * look - .5 * near * look - 3.4 * hug + 1.6 * drop - .7 * nudge - 1.2 * bob - .8 * hold + 2.2 * plunge - 1.2 * bounce;
    set(shaft, { d: `M12 ${f(tip)}V${f(Math.min(top, tip - 1))}` });
    set(head, { d: chevron(12, tip, -90, 45 + 9 * near * look - 6 * Math.abs(x) * look + 17 * hold - 8 * plunge + 6 * nudge, 4.243 + .5 * hold) });
  };
};

// KeyRound opens the stamp cabinet and one lock nobody has found. It tries
// itself in the air, twisting one way and back, then holds still to listen.
export const KeyRound: Drawing = root => {
  const key = part(root, "g");
  const body = path(key, "");
  const eye = part(key, "circle", { cx: 16.5, cy: 7.5, r: .5, fill: "currentColor" });
  const twist = (b: number) => 26 * ramp(b, .05, .34) - 46 * ramp(b, .52, .84) + 20 * ramp(b, 1.06, 1.32);

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const snap = go * (pulse(click, 0, .1, .26) - pulse(click, .18, .3, .48));
    const rebound = go * pulse(click, .1, .26, .52);
    const hop = go * (pulse(click, .3, .42, .6) - .4 * pulse(click, .56, .7, .9));
    const free = go * (1 - pulse(click, 0, .2, .8));
    const look = free * (1 - .55 * over);
    const play = over * free;
    const beat = t % 2.4;
    const turn = play * twist(beat);
    const lag = play * twist((beat + 2.27) % 2.4);
    const aside = play * (ramp(beat, 1.28, 1.42) - ramp(beat, 2.12, 2.34));
    const listen = play * (ramp(beat, 1.34, 1.96) - ramp(beat, 2.04, 2.38));
    const probe = play * pulse(beat, 1.66, 1.76, 1.92);
    // Rock about the bow, as if held there between finger and thumb.
    pose(key, { turn: turn - 12 * listen - 9 * (x + y) * look, x: .5 * x * look - 1.3 * hold, y: .5 * y * look + 1.3 * hold, cx: 15.5, cy: 8.5 });
    // The toothed shaft swings about the neck and trails the twist.
    const lean = (10 * near * look + .55 * (lag - turn) + 5 * probe + 30 * snap) * rad;
    const c = Math.cos(lean), s = Math.sin(lean);
    const r = (px: number, py: number) => `${f(11.4 + (px - 11.4) * c - (py - 12.6) * s)} ${f(12.6 + (px - 11.4) * s + (py - 12.6) * c)}`;
    const squash = 1 - .22 * hold + .12 * rebound;
    set(body, {
      d: `M${r(2.586, 17.414)}A2 2 0 0 0 ${r(2, 18.828)}L${r(2, 21)}A1 1 0 0 0 ${r(3, 22)}L${r(6, 22)}A1 1 0 0 0 ${r(7, 21)}`
        + `L${r(7, 20)}A1 1 0 0 1 ${r(8, 19)}L${r(9, 19)}A1 1 0 0 0 ${r(10, 18)}L${r(10, 17)}A1 1 0 0 1 ${r(11, 16)}`
        + `L${r(11.172, 16)}A2 2 0 0 0 ${r(12.586, 15.414)}L13.4 14.6A${f(6.5 * squash)} ${f(6.5 * (1 + .4 * (1 - squash)))} -45 1 0 9.4 10.6z`,
    });
    const back = 3.2 * (1 - squash);
    set(eye, { cx: 16.5 + 2.1 * x * look - 2.2 * aside - .7 * back, cy: 7.5 + 2.1 * y * look + .5 * aside + .7 * back - 1.8 * hop });
  };
};

// Shield stood at the castle gate in a school play and kept the stance. It
// squares up, steps across to block the left, then the right, always late.
export const Shield: Drawing = root => {
  const outline = path(root, "");
  const shift = (b: number) => -2.3 * pulse(b, .34, .6, .94) + 2.3 * pulse(b, .88, 1.16, 1.52);

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const spring = go * pulse(click, 0, .18, .48);
    const puff = go * pulse(click, .08, .3, .62);
    const jiggle = go * pulse(click, .38, .54, .82) * wave(click, .16);
    const free = go * (1 - pulse(click, 0, .2, .8));
    const look = free * (1 - .55 * over);
    const play = over * free;
    const beat = t % 2.2;
    const square = play * (ramp(beat, 0, .3) - ramp(beat, 1.72, 2.14));
    const step = play * shift(beat);
    const trail = play * shift((beat + 2.06) % 2.2);
    const land = play * (pulse(beat, .52, .62, .78) - pulse(beat, 1.06, 1.16, 1.34));
    const cx = 12 + .9 * x * look + step;
    const hw = 8 - .4 * near * look + .5 * square + hold - 1.6 * spring;
    const top = 2.28 + .9 * y * look - .4 * square + 2.6 * hold - 1.3 * spring;
    const left = 5 + 1.3 * x * look - .8 * square + .9 * land + 2.2 * hold - 1.2 * spring + .8 * jiggle;
    const right = 5 - 1.3 * x * look - .8 * square - .9 * land + 2.2 * hold - 1.2 * spring - .8 * jiggle;
    const tipX = 12 + .9 * x * look + trail + .6 * y * x * look;
    const tipY = 21.95 + .5 * y * look + .5 * spring;
    const swell = .4 * near * look + 1.3 * square - .5 * hold + 1.5 * puff;
    const l = cx - hw, r = cx + hw;
    set(outline, {
      d: `M${f(r)} 13C${f(r)} 18 ${f(tipX + 4.5)} ${f(tipY - 1.45)} ${f(tipX + .34)} ${f(tipY)}A1 1 0 0 1 ${f(tipX - .33)} ${f(tipY - .01)}`
        + `C${f(tipX - 4.5)} ${f(tipY - 1.45)} ${f(l)} 18 ${f(l)} 13Q${f(l - swell)} 9.5 ${f(l)} ${f(left + 1)}`
        + `A1 1 0 0 1 ${f(l + 1)} ${f(left)}C${f(l + 3)} ${f(left)} ${f(l + 5.5)} ${f(left - 1.2)} ${f(cx - .76)} ${f(top)}`
        + `A1.17 1.17 0 0 1 ${f(cx + .76)} ${f(top)}C${f(cx + 2.51)} ${f(top + 1.53)} ${f(r - 3)} ${f(right)} ${f(r - 1)} ${f(right)}`
        + `A1 1 0 0 1 ${f(r)} ${f(right + 1)}Q${f(r + swell)} 9.5 ${f(r)} 13z`,
    });
  };
};
