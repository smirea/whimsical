import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// A press has covered the loop already. Keep it covered through the
// first reply, then hand back to the gesture in its current phase.
function resume(hold: number, click: number) {
  return carryHover(hold, click) + (1 - hold) * ramp(click, .42, 1);
}

export const Loader: Drawing = root => {
  const spokes = Array.from({ length: 8 }, () => path(root, ""));
  return ({ near, x, y, over, open, hold, click, t }) => {
    // The chase keeps moving clockwise while the ring rocks beneath it.
    const lap = t / 1.48;
    const burst = (1 - hold) * pulse(click, 0, .2, .54);
    const free = resume(hold, click);
    const look = free * (1 - .75 * over);
    const spin = ramp(over + open, 0, 1);
    const fire = spin * ramp(t, 0, .18) * free;
    const turn = .042 * spin * wave(lap, 1) + .021 * near * look + .043 * burst;
    const dim = (1 - hold) * pulse(click, .25, .52, .94);
    for (let i = 0; i < 8; i++) {
      const u = i / 8 + turn;
      const dx = Math.sin(2 * Math.PI * u), dy = -Math.cos(2 * Math.PI * u);
      const reach = (dx * x + dy * y) * look;
      const flame = wave(lap, 1, .25 - u);
      const trail = wave(lap, 1, .13 - u);
      const settle = dim * (.5 + .5 * wave(click, .58, -u));
      const inside = 6 - .55 * near * look - .72 * reach - fire * (.92 * flame + .55 * over)
        - .72 * hold - 1.55 * burst + settle;
      const outside = Math.max(inside + 1.6,
        10 + reach + fire * (1.52 * trail - .65) - 2.7 * hold + 1.15 * burst - 1.6 * settle);
      set(spokes[i], { d: `M${12 + dx * inside} ${12 + dy * inside}L${12 + dx * outside} ${12 + dy * outside}` });
    }
  };
};

export const Locate: Drawing = root => {
  const ring = part(root, "circle");
  const pegs = Array.from({ length: 4 }, () => path(root, ""));
  return ({ near, x, y, over, hold, t, click }) => {
    const pop = (1 - hold) * pulse(click, 0, .2, .52);
    const free = resume(hold, click);
    const chase = free * over, look = free * (1 - .75 * over);
    const wobble = (1 - hold) * pulse(click, .21, .42, .94) * wave(click, .45);
    const cx = 12 + 1.76 * x * look - 1.53 * chase * wave(t, 2, .25) + 1.2 * wobble;
    const cy = 12 + 1.76 * y * look - 1.53 * chase * wave(t, 2) - .7 * wobble;
    const r = 7 - .65 * near * look - .64 * chase * (1 + wave(t, .5, .14)) - 2.65 * hold + .72 * pop;
    set(ring, { cx, cy, r });
    for (let i = 0; i < 4; i++) {
      const dx = Math.cos(i * Math.PI / 2), dy = Math.sin(i * Math.PI / 2);
      const push = wave(t, 2, .18 - i / 4);
      const tip = 10 + 1.25 * pop - 2.6 * hold - chase * (1.05 + 1.7 * push) - .55 * wobble;
      set(pegs[i], { d: `M${cx + r * dx} ${cy + r * dy}L${12 + tip * dx + .6 * (cx - 12) * dy * dy} ${12 + tip * dy + .6 * (cy - 12) * dx * dx}` });
    }
  };
};

export const Margin: Drawing = root => {
  const stamp = part(root, "rect", { x: 9, y: 9, width: 6, height: 6, rx: 1 });
  const walls = Array.from({ length: 4 }, () => path(root, ""));
  return ({ x, y, near, over, hold, click, t }) => {
    const leap = (1 - hold) * pulse(click, 0, .18, .51);
    const free = resume(hold, click);
    const lean = free * (1 - .78 * over), measure = over * free;
    const shake = (1 - hold) * pulse(click, .06, .35, .95) * wave(click, .37, -.21);
    pose(stamp, {
      x: 1.7 * x * lean + 2.55 * measure * wave(t, 2.2, .25) + shake,
      y: 1.7 * y * lean + 2.55 * measure * wave(t, 2.2),
      turn: 15 * near * lean + 12 * measure * wave(t, 1.1) + 24 * shake,
      sx: 1 - .16 * hold,
    });
    for (let i = 0; i < 4; i++) {
      const dx = Math.cos(i * Math.PI / 2), dy = Math.sin(i * Math.PI / 2);
      const dist = 9 + lean * (1.28 * (x * dx + y * dy) + .55 * near)
        + 1.88 * measure * wave(t, 2.2, .19 - i / 4) - 3 * hold + 2 * leap - .55 * shake;
      const span = 6 - 2.1 * hold - .92 * measure + .45 * leap;
      set(walls[i], { d: `M${12 + dx * dist - span * dy} ${12 + dy * dist + span * dx}l${2 * span * dy} ${-2 * span * dx}` });
    }
  };
};

export const Megaphone: Drawing = root => {
  const bell = path(root, "");
  const band = path(root, "");
  const grip = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const blare = (1 - hold) * pulse(click, 0, .2, .57);
    const swing = (1 - hold) * pulse(click, .1, .38, .95) * wave(click, .72, -.12);
    const free = resume(hold, click);
    const look = free * (1 - .73 * over);
    const call = over * free, beat = t % 1.82;
    const gulp = pulse(beat, 0, .32, .76) * call;
    const shout = pulse(beat, .37, .78, 1.25) * call;
    const recoil = pulse(beat, .68, 1.03, 1.68) * call;
    const flare = (1.52 * near + .65 * x) * look + 2.55 * shout - 1.4 * recoil - 2.28 * hold + 2.82 * blare;
    const edge = 21 + 1.45 * x * look - 1.7 * gulp + .85 * shout - 1.55 * hold;
    const seam = 8 + 2.8 * call * pulse(beat, .18, .61, 1.21) + 1.6 * blare - .7 * hold;
    pose(root, { cx: 8, cy: 10, x: .65 * x * look - 1.45 * recoil - .82 * blare,
      turn: (14 * y - 5 * near) * look + 6 * gulp - 9 * recoil + 6.4 * call * wave(t, 1.82, .51) - 7 * blare + 4 * swing });
    set(bell, { d: `M11 6Q${edge - 5} 6 ${edge - 1.6} ${3.2 - flare}a1 1 0 0 1 1.6 .8V${16 + flare}a1 1 0 0 1-1.6 .8Q${edge - 5} 14 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z` });
    set(band, { d: `M${seam} 6V14` });
    const curl = 2.6 * gulp - 2.65 * recoil + 3.6 * swing + 1.55 * hold;
    const lift = 2.45 * gulp + 1.93 * hold - .45 * shout;
    set(grip, { d: `M6 14Q6 ${18 - lift} ${8.4 + curl} ${21.2 - lift}a2 2 0 0 0 3.2-2.4Q10 ${16.35 - lift * .55} 10 14` });
  };
};

export const Option: Drawing = root => {
  const rail = path(root, "");
  const lever = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const snap = (1 - hold) * pulse(click, 0, .17, .49);
    const bounce = (1 - hold) * pulse(click, .18, .41, .79);
    const free = resume(hold, click);
    const look = free * (1 - .7 * over), rock = over * free;
    const tilt = wave(t, 2.12);
    const throwX = 3.18 * rock * tilt ** 3 + 3.64 * snap - 1.6 * bounce + 1.7 * x * look;
    const pivot = 3 + 1.3 * near * look + .78 * y * look + 1.3 * rock * wave(t, 2.12, .16) + 2 * hold;
    const foot = 21 - 1.32 * near * look - 1.65 * rock * (1 + wave(t, 2.12, .34)) - 1.2 * hold;
    const end = 21 + 1.55 * rock * wave(t, 2.12, -.11) - .9 * hold + 1.3 * snap;
    set(lever, { d: `M3 ${pivot}h5.28q.72 0 .948 .684Q${12 + throwX * .44 - 3.65 * hold} ${(pivot + foot) / 2 + 3 * hold} ${14.772 + throwX} ${foot - .684}q.228 .684 .949 .684H${end}` });
    const hinge = 14 + 1.3 * x * look - .8 * rock * wave(t, 2.12, -.18);
    const top = 3 + 1.25 * near * look + 1.8 * hold + 1.4 * snap - 1.5 * bounce + 1.22 * rock;
    set(rail, { d: `M${hinge} ${top}L21 ${top + (3 * y - 1.2 * x) * look + 2.83 * rock * wave(t, 1.06, -.15) + 2 * hold - 1.1 * bounce}` });
  };
};

export const Pi: Drawing = root => {
  const top = path(root, "");
  const leg = path(root, "");
  const shoe = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const jump = (1 - hold) * pulse(click, 0, .2, .49);
    const rock = (1 - hold) * pulse(click, .12, .35, .98) * wave(click, .56, -.28);
    const free = resume(hold, click), look = free * (1 - .82 * over), walk = free * over;
    const step = wave(t, 1.55), sweep = wave(t, 1.55, -.19);
    const height = 4 + 1.8 * y * look + 1.18 * near * look + 1.03 * walk * wave(t, .775, .1) + 4.1 * hold - 1.24 * jump;
    const shift = 1.7 * x * look + 1.26 * walk * step;
    const slope = (.28 * x + .13 * near) * look + .07 * walk * sweep + .27 * rock;
    const curl = 3 + 2.1 * walk * sweep + 1.33 * hold - .86 * rock;
    set(top, { d: `M${4 + shift} ${height - 5 * slope + curl}Q${4 + shift} ${height - 8 * slope} ${7 + shift} ${height - 5 * slope}L${20 + shift} ${height + 8 * slope}` });
    const stride = walk * sweep;
    const left = 9 - 1.92 * stride - 4 * hold + 1.56 * jump - 1.2 * near * look;
    const right = 15 + 1.04 * stride + 2.8 * hold - 1.08 * jump + .85 * near * look;
    set(leg, { d: `M${9 + shift} ${height - 3 * slope}L${left} ${20 - 4.8 * walk * Math.max(0, step) - 1.4 * jump}` });
    set(shoe, { d: `M${15 + shift} ${height + 3 * slope}L${right} ${17 + 4.35 * walk * Math.min(0, step) - jump}q0 3 ${3 + 1.38 * stride} 3` });
  };
};

export const Piano: Drawing = root => {
  const lid = path(root, "");
  const rail = path(root, "");
  const keys = Array.from({ length: 4 }, () => path(root, ""));
  return ({ near, x, y, t, over, hold, click }) => {
    const flap = (1 - hold) * pulse(click, 0, .22, .59);
    const free = resume(hold, click);
    const look = free * (1 - .8 * over), tune = over * free;
    const beat = wave(t, .48, -.1);
    const echo = (1 - hold) * pulse(click, .29, .57, .95);
    const shelf = 13 + (1.32 * near + .76 * y) * look + .81 * tune * wave(t, .48, -.32) + 1.51 * hold - 1.34 * flap + .66 * echo;
    const rise = (1.72 * near + .68 * y) * look + (1.19 * beat + .75) * tune + 2.8 * hold - .85 * flap + 1.3 * echo;
    const neck = 18.5 + 2.2 * x * look + 1.65 * tune * wave(t, 1.92) - 2.35 * hold + 1.4 * flap;
    const scale = 1 - rise / 7;
    set(lid, { d: `M22 11.5C22 9.57 ${neck + 1.93} 8 ${neck} 8Q${neck - 2.16} 8 ${15.327 + (neck - 18.5) * .67} ${9 - 3 * scale}C${12.12 + (neck - 18.5) * .67} ${9 - 9.8 * scale} 2 ${9 - 7.55 * scale} 2 9V19a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2Z` });
    set(rail, { d: `M2 ${shelf}H22` });
    for (let i = 0; i < 4; i++) {
      const note = (1 + wave(t, 1.92, .25 - i / 4)) / 2;
      const dip = (1.65 * Math.max(0, near - Math.abs(1.5 * x - i + 1.5)) - 1.05 * near) * look;
      const ripple = (1 - hold) * pulse(click, .08 * i, .17 + .08 * i, .52 + .08 * i);
      const length = 4 + dip + tune * (3.3 * note ** 4 - 1.34) + .3 * hold - 2.35 * ripple;
      set(keys[i], { d: `M${6 + i * 4} ${shelf}v${Math.max(1.55, Math.min(length, 18.08 - shelf))}` });
    }
  };
};

export const Signature: Drawing = root => {
  const ink = path(root, "");
  const line = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const lash = (1 - hold) * pulse(click, 0, .2, .53);
    const free = resume(hold, click);
    const look = free * (1 - .8 * over), write = over * free;
    const whip = wave(t, 1.87), dive = wave(t, 1.87, -.17);
    const high = 3.5 + (.68 * y - .19 * near) * look + (1.68 + 2.1 * dive) * write + 4.75 * hold - .61 * lash;
    const head = 11.208 + 2.55 * x * look + 2.85 * write * whip + 1.85 * hold + 1.2 * lash;
    const radius = 2.5 + .43 * near * look + .4 * write * wave(t, 1.87, .2) - .51 * hold;
    const bow = 12 - 1.6 * near * look + 1.42 * write * wave(t, 1.87, -.37) + 1.2 * hold;
    const curl = 5.5 + 1.27 * x * look + 1.3 * write * dive + 1.6 * hold;
    const tip = (1 + wave(t, 1.87, -.52)) * write;
    const twitch = (1 - hold) * pulse(click, .21, .45, .78);
    // Follow the pen from the tail back through the crossing to the high loop.
    set(ink, { d: `M${21 - 1.2 * tip + 1.6 * lash - 1.4 * hold} ${17 - 2.9 * tip - 6.1 * lash - 1.1 * near * look + .16 * twitch}L18.844 15.132A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1C14 ${bow + 1.455} 10.009 ${bow + .03} ${curl} ${bow}A1 1 0 0 0 ${curl} 17C${curl + 4.153} 17 ${head - .963} ${high + 2.205} ${head} ${high}a${radius} ${radius} 0 1 1 ${radius * 1.324} ${radius * 1.3136}` });
    const twang = (1 - hold) * pulse(click, .11, .37, 1) * wave(click, .47, -.32);
    set(line, { d: `M3 21Q12 ${21 + 2.53 * twang + 1.62 * write * wave(t, 1.87, -.68) + 1.1 * write + 1.42 * twitch + 1.9 * hold} 21 21` });
  };
};

export const Signpost: Drawing = root => {
  const pole = path(root, "");
  const stub = path(root, "");
  const board = path(root, "M2.354 10.354a1.207 1.207 0 0 1 0-1.708l2.06-2.06A2 2 0 0 1 5.828 6h12.344a2 2 0 0 1 1.414.586l2.06 2.06a1.207 1.207 0 0 1 0 1.708l-2.06 2.06a2 2 0 0 1-1.414.586H5.828a2 2 0 0 1-1.414-.586z");
  return ({ x, y, near, over, hold, click, t }) => {
    const spring = (1 - hold) * pulse(click, 0, .2, .54);
    const wag = (1 - hold) * pulse(click, .08, .33, .98) * wave(click, .47, -.17);
    const free = resume(hold, click), look = free * (1 - .76 * over), swivel = free * over;
    const flex = 1.72 * x * look + 1.83 * swivel * wave(t, 1.76, -.14) - .9 * wag;
    const sink = 1.68 * y * look + .78 * swivel * wave(t, .88) + 4.8 * hold - 2.1 * spring;
    const lean = (14 * x + 6 * near) * look + 19 * swivel * wave(t, 1.76) + 14 * wag;
    const width = 1 - .14 * near * look - .24 * swivel * wave(t, 1.76, .18) ** 2 - .12 * hold;
    pose(board, { cy: 9.5, x: flex, y: sink, turn: lean, sx: width, sy: 1 });
    const dx = 3.5 * Math.sin(lean * Math.PI / 180);
    const dy = 3.5 * Math.cos(lean * Math.PI / 180);
    set(stub, { d: `M${12 + flex + dx} ${9.5 + sink - dy}L${12 + flex - dx} ${3 + .53 * sink}` });
    set(pole, { d: `M${12 + flex - dx} ${9.5 + sink + dy}Q${12 + flex * 1.65} ${17 + sink * .5} 12 21` });
  };
};

export const Speaker: Drawing = root => {
  const cabinet = part(root, "rect", { rx: 2 });
  const cone = part(root, "circle");
  const cap = path(root, "M12 14h.01");
  const tweeter = path(root, "M12 6h.01");
  return ({ near, x, y, over, hold, click, t }) => {
    const hit = (1 - hold) * pulse(click, 0, .18, .48);
    const free = resume(hold, click);
    const look = free * (1 - .78 * over), play = free * over;
    const thump = play * (.84 * wave(t, .8, .14) + .31 * wave(t, .4, -.03) + .21 * wave(t, 1.6));
    const rattle = (1 - hold) * pulse(click, .12, .34, .93) * wave(click, .28);
    const width = 8 + .95 * near * look + .85 * play * wave(t, .8, -.01) + 1.28 * hit - 1.05 * hold;
    const bass = 4 + .73 * near * look + thump - .89 * hold + 1.12 * hit - .22 * rattle;
    const cx = 12 + 1.4 * x * look + .48 * play * wave(t, 1.6, -.25);
    const cy = 14 + .62 * y * look + .3 * play * wave(t, .8, -.14) - .04 * hit;
    const blink = play * ((1 + wave(t, .8, -.35)) / 2) ** 3;
    pose(root, { x: .86 * rattle, turn: 4.8 * rattle });
    set(cabinet, { x: 12 - width, width: 2 * width, y: 2 + hold - .68 * hit, height: 20 - 1.2 * hold + 1.38 * hit + .66 * near * look + .58 * play });
    set(cone, { cx, cy, r: bass });
    pose(cap, { cx: 12, cy: 14, x: cx - 12, y: cy - 14 - .53 * thump - .54 * hit, sx: 1 + .21 * thump + .32 * hit - .23 * hold });
    pose(tweeter, { cy: 6, x: 1.22 * x * look, y: .52 * y * look - .39 * near * look + .65 * hold - .56 * hit - .28 * play,
      sx: 1 + .37 * play + .33 * hit + .14 * blink, sy: 1 + .14 * play - .69 * blink });
  };
};
