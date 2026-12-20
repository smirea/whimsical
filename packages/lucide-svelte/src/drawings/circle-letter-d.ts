import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function badge(root: SVGGElement) {
  const rim = part(root, "ellipse");
  const ink = part(root, "g");
  return {
    ink,
    frame(x: number, y: number, width: number, height: number, dx = 0, dy = 0, turn = 0) {
      pose(root, { x: .46 * x, y: .46 * y });
      set(rim, { cx: 12 + dx, cy: 12 + dy, rx: 10 + width, ry: 10 + height });
      pose(rim, { turn });
    },
  };
}

// Ease both the greeting and the loop out of the way of a release.
function loop(weight: number, hold: number, click: number) {
  return weight * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function spring(hold: number, click: number, delay = 0) {
  const u = click - delay;
  return (1 - hold) * (pulse(u, 0, .17, .39) - .38 * pulse(u, .33, .48, .66) + .16 * pulse(u, .6, .7, .86));
}

export const CircleLetterD: Drawing = root => {
  const { ink, frame } = badge(root);
  const drum = path(ink, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const march = loop(over, hold, click);
    const step = wave(t, .48) * march;
    const stamp = pulse(t % 1.92, 1.32, 1.57, 1.83) * march;
    const boom = spring(hold, click);
    const shake = spring(hold, click, .1);
    const bow = .95 * loop(near * (1 - over), hold, click) + .7 * step + 1.3 * stamp - 1.6 * hold + 2.1 * boom;
    const rise = -.85 * step + .55 * shake;
    const left = 9 + .55 * march * wave(t, .96) + .32 * hold - .5 * boom;
    set(drum, { d: `M12 8a${4 + bow} 4 0 0 1 0 8L${left + .412} ${16 + rise}` +
      `a.41.41 0 0 1-.412-.412v-7.176a.41.41 0 0 1 .412-.412Z` });
    pose(ink, { x: .44 * x, y: .44 * y - .3 * step, turn: 5 * x + 6 * wave(t, .96) * march });
    const beat = .46 * wave(t, .48, -.16) * march;
    frame(x, y, beat - 1.5 * hold + .53 * shake, -.65 * beat + .36 * hold - .8 * shake,
      .28 * stamp + .54 * shake, .34 * step);
  };
};

export const CircleLetterE: Drawing = root => {
  const { ink, frame } = badge(root);
  const comb = path(ink, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const pass = loop(over, hold, click);
    const first = pass * wave(t, .9);
    const middle = pass * wave(t, .9, -.2);
    const last = pass * wave(t, .9, -.4);
    const tilt = pass * wave(t, .9, -.31);
    const flick = spring(hold, click);
    const spread = spring(hold, click, .105);
    const twitch = loop(near * (1 - over), hold, click);
    const top = 15 + 1.24 * first - 1.85 * hold + .65 * spread;
    const tooth = 13 + 1.55 * twitch + 1.5 * middle - 1.05 * hold + 2.8 * flick;
    const bottom = 15 + 1.24 * last - 1.85 * hold + .65 * spread;
    set(comb, { d: `M${top} ${8 - .93 * spread - .48 * first}` +
      `L9.5 8a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5L${bottom} ${16 + .93 * spread + .48 * last}` +
      `M9 12L${tooth} ${12 - .71 * twitch + .46 * middle - .5 * flick}` });
    pose(ink, { x: .43 * x + .63 * hold, y: .43 * y, turn: 6 * x + 12 * tilt - 6 * spread });
    const rock = pass * wave(t, 1.8);
    frame(x, y, -.34 * pass * wave(t, .9, -.45) - 1.48 * hold - .55 * spread, .36 * pass * wave(t, .9, -.45) + .35 * spread,
      .53 * rock - .29 * flick, .35 * pass * wave(t, .9, -.1), 18 * rock);
  };
};

export const CircleLetterF: Drawing = root => {
  const { ink, frame } = badge(root);
  const flags = path(ink, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const wind = loop(over, hold, click);
    const gust = wind * wave(t, .825);
    const flap = wind * wave(t, .33, -.12);
    const sway = wind * wave(t, 1.65);
    const snap = spring(hold, click);
    const tail = spring(hold, click, .07);
    const lift = loop(near * (1 - over), hold, click);
    const top = 8 + 1.03 * gust + 1.86 * hold - 1.48 * snap;
    const tip = 12 + .55 * gust + 1.05 * flap - 1.25 * lift + 2.05 * hold - 1.4 * tail;
    set(flags, { d: `M9 16V8.5a.5.5 0 0 1 .5-.5C11 ${8 - gust} 13 ${top - .85 * gust} ${15 - 1.1 * hold} ${top}` +
      `M9 12Q11 ${12 - .96 * flap + .54 * hold} ${13 + .96 * lift + .82 * gust + .7 * tail} ${tip}` });
    pose(ink, { x: .46 * x, y: .46 * y + .55 * sway, turn: (8 * x + 5 * near) * (1 - tail) + 11 * sway - 9 * hold });
    frame(x, y, .4 * gust + .25 * hold - .45 * tail, -.48 * gust - 1.23 * hold + .38 * tail,
      -.38 * sway, .53 * hold - .42 * tail + .29 * flap, -18 * sway);
  };
};

export const CircleLetterG: Drawing = root => {
  const { ink, frame } = badge(root);
  const shell = path(ink, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const roll = loop(over, hold, click);
    const lean = roll * wave(t, 2.1);
    const tuck = roll * wave(t, 1.05);
    const pop = spring(hold, click);
    const open = spring(hold, click, .11);
    const slide = loop(near * (1 - over), hold, click) + 1.22 * roll * wave(t, 1.05, -.22) + 1.52 * pop;
    const curl = .55 * tuck + .72 * hold - .7 * open;
    const rx = 4 - curl + .45 * slide;
    const ry = 4 - .68 * curl;
    const edge = 15 - curl + slide;
    const shelf = 12 + .42 * tuck + .38 * hold - .28 * pop;
    // Keep the join at the same angle on the changing ellipse.
    const centre = edge - .263 - .68425 * rx;
    set(shell, { d: `M${12.5 + .61 * slide - .63 * curl} ${shelf}` +
      `H${edge}V${12 + .567 * ry}Q${edge} ${12 + .69 * ry} ${edge - .263} ${12 + .7295 * ry}` +
      `A${rx} ${ry} 0 1 1 ${centre} ${12 - ry}H${14.5 - .66 * curl + .4 * open}` });
    pose(ink, { x: .52 * x, y: .52 * y + .42 * tuck, turn: 5 * x + 17 * lean - 8 * hold + 8 * open });
    frame(x, y, -.42 * tuck - 1.18 * hold + .49 * open, .36 * tuck - .68 * hold - .53 * open,
      .68 * lean, .54 * roll * wave(t, 2.1, -.25), 45 * lean);
  };
};

export const CircleLetterI: Drawing = root => {
  const { ink, frame } = badge(root);
  const pole = path(ink, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const balance = loop(over, hold, click);
    const lean = balance * wave(t, 1.72);
    const reach = balance * wave(t, .86, .18);
    const jump = spring(hold, click);
    const wobble = spring(hold, click, .12);
    const tip = loop(near * (1 - over), hold, click);
    const length = 4 + .61 * tip + 1.16 * reach - 1.62 * hold + 2.22 * jump;
    set(pole, { d: `M12 ${12 + length}V${12 - length}` });
    pose(ink, { x: .78 * x + 1.03 * lean, y: .72 * y - .56 * reach,
      turn: 19 * x * (1 - .6 * over) + 11 * tip + 44 * lean - 12 * wobble });
    frame(x, y, .52 * hold - .66 * jump - .52 * reach, -1.98 * hold + .44 * jump + .37 * reach,
      -.74 * balance * wave(t, 1.72, -.07) + .82 * wobble, .36 * reach, -37 * lean + 32 * wobble);
  };
};

export const CircleLetterK: Drawing = root => {
  const { ink, frame } = badge(root);
  const post = path(ink, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const drill = loop(over, hold, click);
    const jab = drill * wave(t, .8, .07);
    const sweep = drill * wave(t, .8, -.24);
    const brace = drill * wave(t, 1.6);
    const kick = spring(hold, click);
    const recoil = spring(hold, click, .1);
    const high = loop(near * (1 - over), hold, click) + jab;
    const hand = 15 + 1.56 * high - 1.16 * hold;
    const shoulder = 8 + .89 * high + .61 * hold;
    const heel = 15 + 1.38 * sweep - 1.13 * hold + 1.98 * kick;
    const low = 16 - .94 * sweep - .52 * hold - 1.41 * kick;
    // Keep the kicking leg rooted one third of the way along the upper stroke.
    const hip = 14 - .68 * jab + .58 * recoil;
    set(post, { d: `M9 16V8M9 ${hip}L${hand} ${shoulder}` +
      `M${9 + (hand - 9) / 3} ${hip + (shoulder - hip) / 3}L${heel} ${low}` });
    pose(ink, { x: .47 * x + .38 * hold - .85 * recoil - .45 * jab, y: .47 * y + .55 * brace, turn: 5 * x + 9 * brace - 9 * recoil });
    frame(x, y, .47 * sweep - 1.44 * hold + .44 * kick, -.5 * sweep + .28 * hold - .73 * kick,
      .41 * jab - .61 * recoil, -.36 * brace, 24 * brace);
  };
};

export const CircleLetterL: Drawing = root => {
  const { ink, frame } = badge(root);
  const seat = path(ink, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const rest = loop(over, hold, click);
    const sigh = wave(t, 2.4, -.15) * rest;
    const notch = wave(t, .8, .35) * rest;
    const wag = wave(t, .48) * rest;
    const rise = spring(hold, click);
    const kick = spring(hold, click, .125);
    const tap = loop(near * (1 - over), hold, click);
    const back = 9 - rest - 1.63 * sigh - .48 * notch + 1.08 * rise;
    const toe = 15 + .62 * tap + .42 * rest + 1.28 * sigh - 2.37 * hold + 1.24 * kick;
    const height = 16 - 1.48 * tap - .79 * wag - .68 * sigh - 2.65 * kick;
    set(seat, { d: `M${back} ${8 + .78 * sigh - 1.35 * rise}L9 15.5a.5.5 0 0 0 .5.5L${toe} ${height}` });
    pose(ink, { x: .51 * x + .82 * hold, y: .47 * y - .42 * notch, turn: 5 * x + 5 * notch - 6 * rise });
    frame(x, y, .53 * sigh - .69 * hold - .53 * rise, -.58 * sigh - 1.22 * hold + .48 * rise,
      -.45 * notch, .54 * hold - .52 * kick + .38 * wag, 32 * sigh - 16 * notch);
  };
};

export const CircleLetterM: Drawing = root => {
  const { ink, frame } = badge(root);
  const peaks = path(ink, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const pass = loop(over, hold, click);
    const shrug = pass * wave(t, 1.84);
    const trot = pass * wave(t, .92, -.13);
    const hop = spring(hold, click);
    const up = spring(hold, click, .095);
    const dip = loop(near * (1 - over), hold, click);
    const ridge = 8.201 + 1.56 * hold - .84 * up - .32 * trot;
    const left = ridge - 1.11 * shrug;
    const right = ridge + 1.11 * shrug;
    const goat = 12 + .49 * x + .94 * pass * wave(t, 1.84, -.18);
    const valley = 11.8 + 1.38 * dip + .76 * hold - .92 * hop + .86 * trot;
    set(peaks, { d: `M8 16.001V${left + .3}a.5.5 0 0 1 .9-.3L${goat - .4} ${valley}` +
      `a.5.5 0 0 0 .8 0L15.1 ${right}a.5.5 0 0 1 .9.3V16.001` });
    pose(ink, { x: .28 * x, y: .38 * y - .36 * hold });
    frame(x, y, .41 * trot + .34 * hold - .43 * up, -.37 * trot - 1.29 * hold + .46 * up,
      -.56 * shrug, .52 * hold - .53 * hop + .46 * pass * wave(t, .92, .29), -23 * shrug);
  };
};

export const CircleLetterN: Drawing = root => {
  const { ink, frame } = badge(root);
  const slope = path(ink, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const run = loop(over, hold, click);
    const carve = run * wave(t, 1.68);
    const left = run * wave(t, .84);
    const right = run * wave(t, .84, -.28);
    const whip = spring(hold, click);
    const spread = spring(hold, click, .11);
    const lean = loop(near * (1 - over), hold, click);
    // The free ends counter the tips so the diagonal keeps daylight on both sides.
    const pinch = .31 * hold - .69 * spread;
    const track = .77 * carve + .23 * x;
    const start = 9 + pinch + track + .51 * left;
    const end = 15 - pinch + track + .51 * right;
    const bend = 12 + track + 1.38 * lean + .55 * carve - 1.66 * whip;
    set(slope, { d: `M${9 + pinch + .5 * track - .74 * left} 16` +
      `L${start} 8.576a.496.496 0 0 1 .937-.243Q${bend} 12 ${end - .937} 15.763` +
      `a.496.496 0 0 0 .937-.243L${15 - pinch + .5 * track - .74 * right} 8` });
    pose(ink, { x: .42 * x + .17 * carve, y: .42 * y + .31 * right, turn: 8 * x + 9 * carve - 7 * whip });
    frame(x, y, -.37 * right - 1.42 * hold + .39 * spread, .39 * right + .27 * hold - .52 * spread,
      .72 * run * wave(t, 1.68, .14) - .53 * whip, .59 * left, 32 * carve);
  };
};

export const CircleLetterO: Drawing = root => {
  const { ink, frame } = badge(root);
  const bowl = part(ink, "ellipse");
  return ({ near, x, y, over, t, hold, click }) => {
    const swirl = loop(over, hold, click);
    const tide = swirl * wave(t, 2.16, .25);
    const swell = swirl * wave(t, 1.08, -.25);
    const bob = swirl * wave(t, 2.16);
    const gulp = spring(hold, click);
    const ripple = spring(hold, click, .12);
    const r = 4 + .48 * loop(near * (1 - over), hold, click) + .69 * swell - 1.44 * hold + 1.95 * gulp;
    const drift = .46 + .99 * loop(1 - over, hold, click) - .29 * gulp;
    // A full bowl follows a tighter orbit to leave a gap at the glass.
    const orbit = 1.46 - .57 * swell;
    set(bowl, { cx: 12 + drift * x + orbit * tide, cy: 12 + drift * y + orbit * bob - .46 * ripple,
      rx: r - .34 * bob, ry: r + .34 * bob });
    const crest = swirl * wave(t, .72);
    frame(x, y, .42 * crest + .44 * hold - .88 * ripple, -.42 * crest - 1.68 * hold + .51 * ripple,
      -.56 * tide, -.56 * bob + .57 * hold + .44 * ripple, 42 * swell + 48 * ripple);
  };
};
