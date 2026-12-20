import { carryHover, remainingTurn, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Loops come back only after the release has had its say. carryHover keeps
// the visible pose through the first frames of an instant tap.
function resume(hold: number, click: number) {
  return carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
}

function phase(t: number, period: number) {
  const u = t / period;
  return u - Math.floor(u);
}

// A gentle bounded decay for release wobbles.
function settle(hold: number, click: number, start: number, cycle: number) {
  return (1 - hold) * pulse(click, start, start + .2, .96) * wave(click, cycle, -start);
}

export const LetterT: Drawing = root => {
  const stem = path(root, "");
  const bar = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = resume(hold, click), look = free * (1 - .72 * over), act = over * free;
    const level = (1 - hold) * pulse(click, 0, .17, .5);
    const flutter = settle(hold, click, .14, .19);
    // The pole teeters slowly and the stem shifts its weight against it.
    const teeter = wave(t, 2.3), counter = wave(t, 2.3, -.07);
    const tilt = (13 * x - 3 * near) * look + 15 * act * teeter;
    const lean = -.95 * x * look - 1.7 * act * counter;
    const top = 4 + (1.2 * y - .45 * near) * look + .5 * act * wave(t, 1.15, .2) + 1.7 * hold - 1.05 * level;
    const droop = 1.5 * act * teeter * teeter + .6 * act * wave(t, .575, .1) + .45 * near * look + 2.5 * hold - 1.5 * level + 1.2 * flutter;
    const px = 12 + lean, a = tilt * Math.PI / 180;
    const dx = 7 * Math.cos(a), dy = 7 * Math.sin(a);
    set(stem, { d: `M12 20Q${12 + .2 * lean} 12 ${px} ${top}` });
    // A quadratic through the pivot bows both ends by the same droop.
    set(bar, { d: `M${px - dx} ${top - dy + droop}Q${px} ${top - droop} ${px + dx} ${top + dy + droop}` });
  };
};

export const LetterV: Drawing = root => {
  const body = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = resume(hold, click), look = free * (1 - .7 * over), act = over * free;
    const u = phase(t, 2.2);
    // Two flaps in the first half, then a wide glide that returns to rest.
    const beat = u < .5 ? Math.sin(8 * Math.PI * u) * Math.sin(2 * Math.PI * u) : 0;
    const glide = pulse(u, .42, .7, 1);
    const kick = (1 - hold) * pulse(click, 0, .13, .4);
    const flare = (1 - hold) * pulse(click, .08, .3, .62);
    const wobble = settle(hold, click, .3, .2);
    const spread = 1.9 * act * glide - 2.2 * hold + 1.8 * flare + .5 * wobble;
    const lift = 1.25 * near * look - .55 * y * look + 2.3 * act * beat + .5 * act * glide - 1.1 * act * pulse(u, .8, .92, 1) - 1.5 * hold + 1.5 * flare;
    const sx = 1.35 * x * look;
    const lx = 6 - spread + sx, rx = 18 + spread + sx;
    const ly = 4 - lift + .8 * x * look, ry = 4 - lift - .8 * x * look;
    const px = 11.765 + .55 * x * look + .7 * kick;
    const py = 19.835 + .75 * y * look + 1.1 * act * beat - .5 * act * glide + .7 * act * wave(t, 1.1, .3) - .8 * hold + 1.5 * kick;
    // Wings sag as the tips rise and bow outward as they fold.
    const sag = 1.5 * act * beat + .6 * hold - .5 * flare;
    const bow = .9 * hold;
    set(body, {
      d: `M${lx} ${ly}Q${(lx + px) / 2 - bow} ${(ly + py) / 2 + sag} ${px} ${py}a.25.25 0 0 0 .47 0Q${(rx + px + .47) / 2 + bow} ${(ry + py) / 2 + sag} ${rx} ${ry}`,
    });
  };
};

export const LetterY: Drawing = root => {
  const stem = path(root, "");
  const fork = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = resume(hold, click), look = free * (1 - .72 * over), act = over * free;
    const spring = (1 - hold) * pulse(click, 0, .16, .5);
    const twang = settle(hold, click, .2, .17);
    const dip = (1 + wave(t, 1.9)) / 2;
    const pinch = 1.35 * act * (1 + wave(t, 1.9, -.12)) / 2;
    // The janitor's hands shiver while the rod pulls toward the floor.
    const quiver = .75 * act * wave(t, .19), echo = .75 * act * wave(t, .19, .4);
    const jx = 12 + .9 * x * look + 1.2 * act * (dip - .5);
    const jy = 12 + .8 * y * look + .4 * near * look + 1.1 * act * dip + 2.3 * hold - 1.2 * spring;
    const bx = 12 + .4 * x * look + 2.5 * act * (dip - .5) + .5 * twang;
    const by = 20 + .4 * y * look + .6 * act * dip + 1.2 * hold - .3 * spring;
    const open = 1.75 * spring + .75 * twang - pinch;
    const lx = 6 + 1.25 * x * look - open + .5 * quiver;
    const rx = 18 + 1.25 * x * look + open + .5 * echo;
    const ly = 4 - 1.1 * near * look + .8 * x * look + .5 * y * look + quiver - .4 * hold - 1.3 * spring;
    const ry = 4 - 1.1 * near * look - .8 * x * look + .5 * y * look + echo - .4 * hold - 1.3 * spring;
    set(stem, { d: `M${jx} ${jy}L${bx} ${by}` });
    set(fork, { d: `M${lx} ${ly}L${jx} ${jy}L${rx} ${ry}` });
  };
};

export const LineHeight: Drawing = root => {
  const cross = path(root, "");
  const floor = path(root, "");
  const ceiling = path(root, "");
  const letter = path(root, "");
  const line = (node: SVGElement, y: number, ends: number, mid: number) =>
    set(node, { d: `M21 ${y + ends}Q12 ${2 * mid - y} 3 ${y - ends}` });
  return ({ near, x, y, over, hold, click, t }) => {
    const free = resume(hold, click), look = free * (1 - .72 * over), act = over * free;
    const spring = (1 - hold) * pulse(click, 0, .18, .52);
    const wobble = settle(hold, click, .22, .2);
    // A breath opens the rails first, the letter stretches after, then the rails sag back.
    const breath = act * (1 + wave(t, 2.1, -.25)) / 2;
    const stretch = act * (1 + wave(t, 2.1, -.34)) / 2;
    const sag = act * ((1 + wave(t, 2.1, -.62)) / 2) ** 2;
    const top = 3 - (1.25 * near - .7 * y) * look - 1.35 * breath + 3.1 * hold - 2 * spring - .6 * wobble;
    const bottom = 21 + .6 * y * look + .85 * breath + .35 * act * wave(t, .7) - 2.5 * hold + 1.35 * spring + .4 * wobble;
    line(ceiling, top, -.9 * x * look, top + 1.3 * sag + .5 * hold);
    line(floor, bottom, .45 * x * look, bottom - 1.05 * sag - .4 * hold);
    const shift = .75 * x * look + .65 * act * wave(t, 1.05, .1);
    const apex = 8.352 + (.45 * y - .3 * near) * look - 1.3 * stretch + 1.75 * hold - 1.2 * spring + .5 * wobble;
    const feet = 16 + .3 * y * look + .5 * stretch - .95 * hold + .4 * spring;
    // The crossbar keeps its share of the height so its ends stay on the legs.
    const bar = feet - .2615 * (feet - apex);
    set(letter, { d: `M${8 + shift} ${feet}L${11.453 + shift} ${apex}a.6.6 0 0 1 1.094.001L${16 + shift} ${feet}` });
    set(cross, { d: `M${15 + shift} ${bar}H${9 + shift}` });
  };
};

export const LoaderPinwheel: Drawing = root => {
  const blades = [[5, -8.66], [10, 0], [-5, -8.66]].map(([bx, by]) => ({ bx, by, node: path(root, "") }));
  const rim = part(root, "circle");
  return ({ near, x, y, over, open, hold, click, t }) => {
    // Busy and hover share one clock. The wheel turns continuously in the
    // picture plane and its sixfold symmetry hides each 60 degree wrap.
    // The player only advances t above over .45, so a partial weight never meets the wrap.
    const spin = ramp(over + open, 0, .3);
    const u = phase(t, 2.4);
    const whirl = 360 * u + 20 * Math.sin(2 * Math.PI * u);
    const free = resume(hold, click), look = free * (1 - .75 * spin), act = spin * free;
    // Shed the launch over the slower tail of the click so the wheel keeps turning forward.
    const fling = remainingTurn(hold) * 23 * pulse(click, 0, .23, 1);
    const pop = (1 - hold) * pulse(click, 0, .14, .5);
    const wobble = settle(hold, click, .2, .25);
    const angle = spin * (whirl % 60) + (10 * x - 4 * y) * look - 30 * hold + fling;
    // Blades trail with more curve as the wind picks up.
    const curl = 5 + .45 * near * look + .95 * act * Math.cos(2 * Math.PI * u) + 1.25 * hold - 1.6 * pop;
    const size = 1 - .1 * hold + .05 * pop;
    const cx = 12 + .85 * x * look + .5 * act * wave(t, .8) + .7 * wobble;
    const cy = 12 + .85 * y * look + .4 * act * wave(t, 1.2, .25) - .4 * wobble;
    const radius = 5 * size, bulge = curl * size;
    const arc = (bulge * bulge + radius * radius) / (2 * bulge);
    const large = curl >= 5 ? 1 : 0;
    const a = angle * Math.PI / 180;
    const cos = size * Math.cos(a), sin = size * Math.sin(a);
    for (const { bx, by, node } of blades) {
      const dx = bx * cos - by * sin, dy = bx * sin + by * cos;
      set(node, { d: `M${cx + dx} ${cy + dy}A${arc} ${arc} 0 ${large} 1 ${cx} ${cy}A${arc} ${arc} 0 ${large} 0 ${cx - dx} ${cy - dy}` });
    }
    set(rim, { cx, cy, r: 10 * size });
  };
};

export const LocateFixed: Drawing = root => {
  // i is the creeping order, clockwise from the top.
  const ticks = [[-1, 0, 3], [1, 0, 1], [0, -1, 0], [0, 1, 2]].map(([dx, dy, i]) => ({ dx, dy, i, node: part(root, "line") }));
  const ring = part(root, "circle");
  const dot = part(root, "circle");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = resume(hold, click), look = free * (1 - .72 * over), act = over * free;
    const ping = (1 - hold) * pulse(click, 0, .15, .46);
    const wobble = settle(hold, click, .2, .22);
    const beat = (1 + wave(t, .5)) / 2;
    const cx = 12 + .75 * x * look + .3 * wobble, cy = 12 + .75 * y * look;
    const r = 7 - .3 * near * look - .2 * act - .75 * act * beat - 2.05 * hold + .7 * ping;
    const dr = 3 - .35 * act + .8 * act * (1 - beat) - .8 * hold - .3 * ping;
    set(ring, { cx, cy, r });
    set(dot, { cx: cx + .75 * x * look, cy: cy + .75 * y * look, r: dr });
    for (const { dx, dy, i, node } of ticks) {
      const creep = ((1 + wave(t, 2, .25 - i / 4)) / 2) ** 3;
      const twitch = Math.max(0, dx * x + dy * y) * look;
      const out = 10 - 1.3 * twitch - .4 * near * look - 2.3 * act * creep - 2 * hold + 2.2 * ping + .6 * wobble;
      const ox = 12 + out * dx, oy = 12 + out * dy;
      const ix = cx + r * dx, iy = cy + r * dy;
      set(node, dx + dy < 0 ? { x1: ox, y1: oy, x2: ix, y2: iy } : { x1: ix, y1: iy, x2: ox, y2: oy });
    }
  };
};

export const LocateOff: Drawing = root => {
  const s2 = Math.SQRT1_2;
  const bottom = path(root, "");
  const top = path(root, "");
  const upper = path(root, "");
  const right = path(root, "");
  const left = path(root, "");
  const slash = path(root, "");
  const lower = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = resume(hold, click), look = free * (1 - .72 * over), act = over * free;
    const scatter = (1 - hold) * pulse(click, 0, .16, .5);
    const wobble = settle(hold, click, .2, .21);
    // Drift along the slash keeps its clearance. Across it, the slash follows a beat late.
    const along = 1.05 * (x + y) * look + 1.7 * act * wave(t, 2.3) + .8 * hold + .6 * wobble;
    const across = .8 * (x - y) * s2 * look + 1.05 * act * wave(t, 2.3, .25);
    const slide = .8 * (x - y) * s2 * look + 1.05 * act * wave(t, 2.3, .2) - .5 * wobble;
    const size = 1 - .03 * near * look - .3 * hold + .07 * scatter;
    const cx = 12 + (along + across) * s2, cy = 12 + (along - across) * s2;
    const at = (s: number, d: number) => `${cx + (s + d) * s2 * size} ${cy + (s - d) * s2 * size}`;
    const r = 7 * size;
    set(upper, { d: `M${at(5.745, 4)}A${r} ${r} 0 0 0 ${at(-5.745, 4)}` });
    set(lower, { d: `M${at(-7, 0)}A${r} ${r} 0 0 0 ${at(7, 0)}` });
    set(slash, { d: `M${2 + slide * s2} ${2 - slide * s2}L${22 + slide * s2} ${22 - slide * s2}` });
    // Each tick keeps a foot on the ring and wanders at its outer end.
    const tick = (node: SVGElement, dx: number, dy: number, i: number, inward: boolean) => {
      const wander = 1.2 * act * wave(t, 1.15, i / 4) + 1.7 * scatter * (i % 2 ? 1 : -1);
      const out = 10 - .6 * near * look + .25 * hold + 2.3 * scatter + .5 * wobble;
      const ox = 12 + out * dx - wander * dy, oy = 12 + out * dy + wander * dx;
      const ix = cx + r * dx, iy = cy + r * dy;
      set(node, { d: inward ? `M${ix} ${iy}L${ox} ${oy}` : `M${ox} ${oy}L${ix} ${iy}` });
    };
    tick(bottom, 0, 1, 0, true);
    tick(top, 0, -1, 1, false);
    tick(right, 1, 0, 2, true);
    tick(left, -1, 0, 3, false);
  };
};

export const MapPinCheckInside: Drawing = root => {
  path(root, "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0");
  const check = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = resume(hold, click), look = free * (1 - .72 * over), act = over * free;
    const u = phase(t, 2.2);
    // Redraw the long stroke, tap twice for luck, then swell with pride.
    const redraw = act * pulse(u, 0, .06, .26);
    const taps = act * (pulse(u, .28, .35, .43) + pulse(u, .44, .51, .59));
    const swell = act * pulse(u, .56, .78, 1);
    const hop = (1 - hold) * pulse(click, .04, .24, .52);
    const flick = (1 - hold) * pulse(click, 0, .14, .42);
    const land = (1 - hold) * pulse(click, .44, .56, .78);
    const wobble = settle(hold, click, .5, .2);
    pose(root, {
      cx: 12, cy: 21.8,
      x: .6 * x * look,
      y: (.7 * y - .4 * near) * look - 1.5 * taps + 1.25 * hold - 1.8 * hop + .4 * land,
      turn: 9 * x * look + 7 * act * wave(t, 2.2, .1) + 6 * wobble,
      sx: 1 + .03 * near * look + .09 * swell + .07 * hold - .05 * hop + .08 * land,
      sy: 1 + (.05 * near - .04 * y) * look + .09 * swell - .1 * hold + .04 * hop - .09 * land,
    });
    const reach = 1 - .55 * redraw + .32 * flick;
    const elbow = .5 * redraw - .6 * flick + .35 * hold;
    set(check, { d: `M9 ${10 + .3 * redraw}l2 ${2 + elbow}l${4 * reach} ${-4 * reach - elbow}` });
  };
};

export const MarginBottom: Drawing = root => {
  const box = part(root, "rect", { rx: 1 });
  const sill = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = resume(hold, click), look = free * (1 - .72 * over), act = over * free;
    const u = phase(t, 2.4);
    // She sinks slowly, the sill bows a beat late, then she floats back.
    const sink = act * (1 - Math.cos(2 * Math.PI * u)) / 2;
    const bend = act * (1 - Math.cos(2 * Math.PI * (u - .13))) / 2;
    const breathe = act * wave(t, .8, .1);
    const bob = act * pulse(u, .76, .9, 1);
    const toss = (1 - hold) * pulse(click, .03, .22, .55);
    const flick = (1 - hold) * pulse(click, 0, .09, .28);
    const twang = settle(hold, click, .26, .2);
    const width = 6 + .5 * near * look + .5 * breathe + .4 * sink + 1.4 * hold - .5 * toss;
    const height = 6 - .45 * near * look - .25 * breathe - .3 * sink + .35 * bob - 1 * hold + .5 * toss;
    const base = 15 + (.9 * near + .8 * y) * look + 2.8 * sink - 1.1 * bob + 3.8 * hold - 4.4 * toss;
    set(box, { x: 12 + 1.2 * x * look + .7 * act * wave(t, 2.4, .1) - width / 2, y: base - height, width, height });
    const bow = .35 * near * look + 1.1 * bend + .8 * hold - 1.2 * flick + .7 * twang;
    set(sill, { d: `M3 21Q12 ${21 + 2 * bow} 21 21` });
  };
};

export const MarginHorizontal: Drawing = root => {
  const box = part(root, "rect", { x: 9, y: 9, width: 6, height: 6, rx: 1 });
  const right = path(root, "");
  const left = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = resume(hold, click), look = free * (1 - .72 * over), act = over * free;
    const u = phase(t, 2.2);
    // Left steps out, right answers, then both creep back in.
    const stepL = act * pulse(u, 0, .16, .44), footL = act * pulse(u, .05, .22, .5);
    const stepR = act * pulse(u, .24, .4, .68), footR = act * pulse(u, .29, .46, .74);
    const creep = act * pulse(u, .66, .84, 1);
    const fling = (1 - hold) * pulse(click, 0, .17, .5);
    const wobble = settle(hold, click, .22, .21);
    const glance = .95 * near * look;
    const shift = .7 * x * look, lift = .8 * y * look;
    const pinch = 3.4 * hold - 2.3 * fling - .6 * wobble + .7 * creep;
    const lt = 3 + shift - glance - 1.8 * stepL + pinch, lb = 3 + shift - 1.8 * footL + pinch;
    const rt = 21 + shift + glance + 1.8 * stepR - pinch, rb = 21 + shift + 1.8 * footR - pinch;
    set(left, { d: `M${lt} ${3 + lift}L${lb} ${21 + .4 * lift}` });
    set(right, { d: `M${rt} ${3 + lift}L${rb} ${21 + .4 * lift}` });
    const sway = 1.15 * (stepR + footR - stepL - footL) / 2 + .5 * act * wave(t, 2.2, .1);
    const narrow = 1.2 * hold - .5 * fling;
    set(box, { x: 9 + narrow / 2, width: 6 - narrow, y: 9 - .4 * hold - .25 * fling, height: 6 + .8 * hold + .5 * fling });
    pose(box, { x: 1.1 * x * look + sway + .6 * wobble, y: 1.1 * y * look, turn: 10 * sway - 5 * x * look });
  };
};
