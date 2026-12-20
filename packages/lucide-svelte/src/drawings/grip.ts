import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// A decaying shake that is zero at both ends of the release.
function ring(click: number, cycles: number) {
  return Math.sin(2 * Math.PI * cycles * click) * (1 - click) * ramp(click, 0, .08);
}

// An early payoff with a smaller recoil, zero at both ends of the release.
function payoff(click: number, peak = .15) {
  return pulse(click, 0, peak, peak * 2.5) - .32 * pulse(click, peak * 2.4, peak * 3.5, peak * 5);
}

const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;

export const Grip: Drawing = root => {
  const dots = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => {
    const u = k % 3 - 1, v = Math.floor(k / 3) - 1;
    return { u, v, node: part(root, "circle", { r: 1 }) };
  });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const fling = free * payoff(click, .14);
    const settle = free * ring(click, 2.2);
    const spread = 1 - .2 * hold + .16 * fling;
    for (const { u, v, node } of dots) {
      const len = Math.hypot(u, v) || 1;
      const facing = Math.max(0, (u * x + v * y) / len);
      const diagonal = (u + v + 2) / 4;
      // A crest runs corner to corner like a rumour passed along the rows.
      const crest = h * Math.max(0, wave(t, 1.9, -.7 * diagonal)) ** 3;
      const shear = .95 * h * v * wave(t, 1.9, .15 - .35 * diagonal);
      // Corners overshoot last and settle after the middle has landed.
      const late = u && v ? .7 * settle : 0;
      // Scale the inherited pen along with the dot, even with absolute stroke width.
      const swell = 1 + .3 * facing + .05 * near + .3 * crest - .08 * hold + .1 * fling;
      pose(node, {
        x: 12 + u * (7 * spread + .55 * facing / len + late) + shear + .45 * x,
        y: 12 + v * (7 * spread + .55 * facing / len + late) + .45 * y,
        cx: 0, cy: 0, sx: swell,
      });
    }
  };
};

export const Groceries: Drawing = root => {
  const crate = part(root, "g");
  const label = path(crate, "M10 15h4");
  path(crate, "M4 12.006A1 1 0 0 1 4.994 11H19a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z");
  const lettuce = path(crate, "M19.424 11.095a2.5 2.5 0 0 0 .471-2.309 2 2 0 0 0 .424-3.286 2 2 0 0 0-2.143-3.322 2 2 0 0 0-.676.502 2 2 0 0 0-3.287.424 2.5 2.5 0 0 0-3.189 2.06A3 3 0 0 0 12 11l4-4");
  const leaf = path(crate, "M7 11a4 4 0 0 1-4-4V5a1 1 0 0 1 1-1h2a4 4 0 0 1 3.584 2.222");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const spring = free * payoff(click, .15);
    const flutter = free * ring(click, 2.5);
    const shimmy = .35 * h * wave(t, .55) * (.6 + .4 * wave(t, 2.2, .1));
    pose(crate, { x: shimmy + .35 * x, y: .3 * y - .4 * spring });
    set(label, { transform: `translate(${1.1 * h * wave(t, 2.2, .1) - 1.2 * shimmy} 0)` });
    // The head fluffs twice a loop from the crate rim, ducks under pressure and springs on release.
    const fluff = .09 * h * (.5 + .5 * wave(t, 1.1, -.05));
    pose(lettuce, { cx: 15.7, cy: 11, sx: 1 + .08 * near + fluff - .2 * hold + .16 * spring, turn: 7 * x - 3 * y + 5 * h * wave(t, 2.2, .3) - 4 * spring, y: -.35 * near * (1 - hold) });
    const nod = 13 * h * wave(t, 2.2, -.12) + 8 * x - 4 * near + 10 * hold - 20 * flutter;
    pose(leaf, { cx: 7, cy: 11, turn: nod, sx: 1 - .15 * hold + .1 * spring });
  };
};

export const Group: Drawing = root => {
  const brackets = ([["M3 7V5c0-1.1.9-2 2-2h2", -1, -1], ["M17 3h2c1.1 0 2 .9 2 2v2", 1, -1], ["M21 17v2c0 1.1-.9 2-2 2h-2", 1, 1], ["M7 21H5c-1.1 0-2-.9-2-2v-2", -1, 1]] as const)
    .map(([d, u, v], i) => ({ u, v, i, node: path(root, d) }));
  const a = part(root, "rect", { width: 7, height: 5, x: 7, y: 7, rx: 1 });
  const b = part(root, "rect", { width: 7, height: 5, x: 10, y: 12, rx: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const apart = free * payoff(click, .15);
    const snap = free * payoff(click, .12);
    const u = phase(t, 2.4);
    // Two steps across and two steps back, like partners trading sides.
    const step = .5 * (ramp(u, 0, .13) + ramp(u, .2, .33) - ramp(u, .5, .63) - ramp(u, .7, .83));
    const s = h * step * (1 - hold);
    const passing = h * Math.sin(Math.PI * step) * (1 - hold);
    const bob = .3 * h * wave(t, .6);
    const stack = hold;
    set(a, { x: 7 + 3 * s + 1.5 * stack - 1.3 * apart + .4 * x, y: 7 - .7 * passing - bob + .5 * stack - 1.3 * apart + .4 * y, height: 5 - .5 * stack });
    set(b, { x: 10 - 3 * s - 1.5 * stack + 1.3 * apart + .4 * x, y: 12 + .7 * passing + bob + 1.3 * apart + .4 * y, height: 5 - .5 * stack });
    for (const { u: bu, v: bv, i, node } of brackets) {
      const facing = Math.max(0, (bu * x + bv * y) / Math.SQRT2);
      // Each corner breathes out in turn around the frame.
      const breathe = .7 * h * Math.max(0, wave(t, 1.2, -i / 4)) ** 2;
      const k = -.6 * near + .5 * facing + breathe - .7 * hold + 1.2 * snap;
      set(node, { transform: `translate(${bu * k} ${bv * k})` });
    }
  };
};

export const Ham: Drawing = root => {
  const ham = part(root, "g");
  const rind = path(ham, "");
  const face = path(ham, "");
  const bone = path(ham, "M16.565 10.435 18.6 8.4a2.501 2.501 0 1 0 1.65-4.65 2.5 2.5 0 1 0-4.66 1.66l-2.024 2.025");
  path(ham, "m8.5 16.5-1-1");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const puff = free * payoff(click, .16);
    const waggle = free * ring(click, 2.6);
    // The rind puffs outward along the ham's long axis while the cut face keeps its ends.
    const swell = 1 + h * (.04 + .08 * wave(t, 2.2)) + .03 * near - .13 * hold + .18 * puff;
    const wide = 1 + .25 * near + .12 * h * wave(t, 2.2, .3) - .12 * hold + .1 * puff;
    set(rind, { d: `M13.144 21.144A7.274 ${10.445 * swell} 45 1 0 2.856 10.856` });
    set(face, { d: `M13.144 21.144A7.274 ${4.365 * wide} 45 0 0 2.856 10.856a7.274 ${4.365 * wide} 45 0 0 10.288 10.288` });
    // The bone rides the rind's tip and nods about where it enters the meat.
    const reach = 7.07 * (swell - 1);
    const nod = 12 * h * wave(t, 1.1, -.1) + 9 * .707 * (x + y) + 18 * waggle;
    set(bone, { transform: `translate(${reach} ${-reach}) rotate(${nod} 15.07 8.93)` });
    const tilt = 5 * h * wave(t, 2.2, .22) + 4 * (x - y) * .707;
    set(ham, { transform: `translate(${.35 * x - .45 * reach} ${.35 * y + .45 * reach}) rotate(${tilt} 8 16)` });
  };
};

export const Hamburger: Drawing = root => {
  const top = path(root, "M5 12a2 2 0 0 1-2-2 9 7 0 0 1 18 0 2 2 0 0 1-2 2");
  const filling = part(root, "g");
  path(filling, "M12 16H4a2 2 0 1 1 0-4h16a2 2 0 1 1 0 4h-4.25");
  const cheese = path(filling, "");
  const bottom = path(root, "M5 16a2 2 0 0 0-2 2 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 2 2 0 0 0-2-2");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const pop = free * payoff(click, .14);
    const flop = free * ring(click, 2.4);
    // A concertina breath: stretch apart, then squeeze back together.
    const squeeze = h * wave(t, 1.8);
    const topY = -.5 * near - .3 * h - .8 * squeeze + .5 * hold - 2 * pop + .6 * y;
    pose(top, { cx: 12, cy: 9, y: topY, x: .3 * x, turn: 4 * x + 3 * h * wave(t, 1.8, .2) + 5 * flop });
    pose(filling, { cx: 12, cy: 14, x: .6 * h * wave(t, 1.8, .3) + .45 * x, y: -.15 * squeeze + .45 * y, sy: 1 - .1 * hold });
    const fx = .7 * h * wave(t, .9, .1) + .4 * x - .6 * flop, fy = .5 * h * wave(t, .9, .35) + .4 * hold + 1.1 * Math.abs(flop) + .6 * pop;
    set(cheese, { d: `M6.67 12L${12.8 + fx} ${16.6 + fy}a2 2 0 0 0 2.8-.4L18.75 12` });
    pose(bottom, { y: .2 * squeeze - .45 * hold + .5 * pop + .3 * y, x: .15 * x });
  };
};

export const Handbag: Drawing = root => {
  const bag = part(root, "g");
  const body = path(bag, "");
  const handle = path(bag, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const flip = free * payoff(click, .13);
    const curtsy = free * (pulse(click, .1, .28, .52) - .3 * pulse(click, .5, .66, .86));
    const whip = free * ring(click, 2);
    // The handle rises proud, arches tall in hover and lies flat under pressure.
    const arch = .5 * near + .75 * h * (.5 + .5 * wave(t, 2.4)) + 1.4 * flip;
    const ry = 4 + arch - 1.7 * hold, top = 6 - .9 * arch + .6 * hold;
    const dy = .9 * curtsy + .35 * hold;
    set(handle, { d: `M8 ${11 + dy}V${top}A4 ${ry} 0 0 1 16 ${top}V${11 + dy}` });
    pose(handle, { cx: 12, cy: 10, turn: 8 * h * wave(t, 2.4, .2) + 6 * x - 12 * whip });
    const bx = 1.1 * h * wave(t, 2.4, -.1) + .6 * x - .5 * whip;
    set(body, { d: `M${2.048 + bx} ${18.566 + dy}A2 2 0 0 0 ${4 + bx} ${21 + dy}H${20 + bx}a2 2 0 0 0 1.952-2.434L19.952 ${9.566 + dy}A2 2 0 0 0 18 ${8 + dy}H6a2 2 0 0 0-1.952 1.566z` });
    pose(bag, { cx: 12, cy: 3, turn: 2.5 * h * wave(t, 2.4, .05) + 2 * x, x: .3 * x, y: .6 * y });
  };
};

export const Handshake: Drawing = root => {
  const left = part(root, "g");
  path(left, "M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3");
  path(left, "M3 4h8");
  const right = part(root, "g");
  path(right, "m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4");
  path(right, "m21 3 1 11h-2");
  const finger = path(root, "m11 17 2 2a1 1 0 1 0 3-3");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const shake = free * ring(click, 3);
    const relax = free * (pulse(click, .25, .45, .75));
    // Two polite pumps a loop. The cuffs lag the clasp and tug apart in between.
    const pump = 1.05 * h * wave(t, .9) + 1.6 * shake;
    const lag = 4 * h * wave(t, .9, -.12) + 6 * shake;
    const tug = .45 * h * wave(t, 1.8, .25);
    const inward = .55 * near + .4 * hold;
    const cy = pump + .35 * y + .2 * hold;
    pose(left, { cx: 12, cy: 14, x: inward - tug + .35 * x, y: cy, turn: lag });
    pose(right, { cx: 12, cy: 14, x: -inward + tug + .35 * x, y: cy, turn: -lag });
    const drum = h * Math.max(0, wave(t, .6, .1)) ** 2;
    pose(finger, { cx: 12, cy: 17.5, x: .35 * x, y: cy, turn: -14 * drum - 10 * hold + 12 * relax });
  };
};

export const Haze: Drawing = root => {
  // Rays from left to right: [outer x, outer y, inner x, inner y].
  const rays = ([[2, 13, 4, 13], [5.2, 6.2, 6.6, 7.6], [12, 2.5, 12, 5], [18.8, 6.2, 17.4, 7.6], [22, 13, 20, 13]] as const).map(([ox, oy, ix, iy], k) => {
    const n = Math.hypot(ox - ix, oy - iy);
    return { ox, oy, ix, iy, k, dx: (ox - ix) / n, dy: (oy - iy) / n, node: path(root, "") };
  });
  const sun = path(root, "");
  const fogA = path(root, "");
  const fogB = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const pop = free * payoff(click, .15);
    const flare = free * pulse(click, .05, .2, .55);
    // The sun creeps up behind the fog and slips back, squashing flat when pressed.
    const rise = h * (1.3 * (.5 - .5 * Math.cos(2 * Math.PI * t / 2.6)) + .3 * wave(t, 1.3, .25) + .3) * (1 - hold) + .25 * near * (1 - hold) + 1.8 * pop;
    const ry = 4 * (1 - .4 * hold);
    pose(sun, { x: .4 * x, y: .4 * y });
    set(sun, { d: rise > .001 ? `M16 13v${-rise}a4 ${ry} 0 0 0-8 0v${rise}` : `M16 13a4 ${ry} 0 0 0-8 0` });
    for (const { ox, oy, ix, iy, k, dx, dy, node } of rays) {
      const facing = Math.max(0, dx * x + dy * y);
      const fan = h * Math.max(0, wave(t, 2.6, -k / 5)) ** 1.5;
      const poke = k === 2 ? .9 * near : .2 * near;
      const ext = 1.3 * fan + .7 * facing + poke + (k === 2 ? .7 : 1.3) * flare - .5 * hold;
      const lift = k === 0 || k === 4 ? .3 * rise : rise;
      set(node, { d: `M${ix + dx * .3 * fan + .4 * x} ${iy + dy * .3 * fan - lift + .4 * y}L${ox + dx * ext + .4 * x} ${oy + dy * ext - lift + .4 * y}` });
    }
    // The fog pretends not to notice by sliding the other way.
    const drift = 1.1 * h * wave(t, 1.3, .1) + .5 * x;
    // Each line drifts along its length and billows a little across it.
    const billow = .45 * h * wave(t, 1.3, .35);
    set(fogA, { d: `M${22 + drift} ${17 - billow + .35 * y}H${2 + drift}` });
    set(fogB, { d: `M${22 - drift} ${21 + .7 * billow + .6 * y}H${2 - drift}` });
  };
};

export const Heater: Drawing = root => {
  const curls = [11, 15.5].map(x0 => ({ x0, node: path(root, "") }));
  path(root, "M6 10h.01");
  path(root, "M6 14h.01");
  const fins = [10, 14, 18].map(fx => ({ fx, node: path(root, "") }));
  path(root, "M20 6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3");
  const feet = [5, 19].map(fx => ({ fx, node: path(root, "") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const billow = free * payoff(click, .16);
    const hop = free * pulse(click, 0, .12, .3);
    const land = free * pulse(click, .26, .36, .56);
    curls.forEach(({ x0, node }, i) => {
      // The two ribbons snake out of step with each other.
      const amp = 1 + .45 * h * wave(t, 2, i / 2) - .3 * hold + .5 * billow;
      const lean = .8 * h * wave(t, 2, .25 - .14 * i) + .6 * x + .4 * near;
      const tall = 1 + .08 * near - .12 * y - .35 * hold + .3 * billow;
      set(node, { d: `M${x0} 8C${x0 + 2 * amp + .5 * lean} ${8 - 3 * tall} ${x0 - 2 * amp + lean} ${8 - 3 * tall} ${x0 + 2 * lean} ${8 - 6 * tall}` });
    });
    fins.forEach(({ fx, node }, i) => {
      const glow = .9 * h * Math.max(0, wave(t, 2, -i / 6)) ** 2 + .4 * billow;
      set(node, { d: `M${fx} 16v${-4 - glow}` });
    });
    feet.forEach(({ fx, node }, i) => {
      const tap = .8 * h * Math.max(0, wave(t, 1, i / 2)) ** 2;
      // A tapping foot lifts at the toe, kicking slightly outward.
      set(node, { d: `M${fx} 20l${(i ? .7 : -.7) * tap} ${2 - tap - .5 * land + .3 * hold}` });
    });
    // It rocks foot to foot, lifting the side whose foot taps.
    const rock = 2.2 * h * wave(t, 1);
    pose(root, { cx: 12, cy: 21, turn: rock, x: .3 * x, y: .5 * y - .9 * hop + .35 * land });
  };
};

export const Helicopter: Drawing = root => {
  const craft = part(root, "g");
  const rotor = path(craft, "");
  path(craft, "M14 3v8a2 2 0 0 0 2 2h5.865");
  path(craft, "M18 17a4 4 0 0 0 4-4 8 6 0 0 0-8-6 6 5 0 0 0-6 5v3a2 2 0 0 0 2 2z");
  const tail = part(craft, "g");
  path(tail, "M8 13H2");
  const tailRotor = path(tail, "");
  const struts = [11, 17].map(sx => ({ sx, node: path(root, "") }));
  const skid = path(root, "M7 21h14");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const lift = free * payoff(click, .15);
    const wag = free * ring(click, 2.2);
    // He hovers an inch above the skids, and the skids follow late.
    const cabin = -.5 * h - .7 * h * wave(t, 2) + .9 * hold - 1.1 * lift + .3 * y;
    const skidY = -.2 * h - .35 * h * wave(t, 2, -.14) + .2 * hold - .3 * lift + .2 * y;
    pose(craft, { cx: 14, cy: 13, x: .4 * x, y: cabin, turn: 3 * x });
    // The rotor whips through a full spin and comes up level.
    const spin = 1 - free * (1 - Math.abs(Math.cos(2 * Math.PI * ramp(click, 0, .55)))) * .85;
    const half = 8 * spin * (1 - .1 * hold);
    set(rotor, { d: `M${14 - half} 3H${14 + half}` });
    const tilt = -9 * near + 8 * x + 8 * h * wave(t, 1, .1) + 3 * hold - 10 * wag;
    // Counter the cabin's bank when the blades come broadside, then resume the seesaw.
    const level = free * ramp(click, .33, .51) * (1 - ramp(click, .61, .96));
    pose(rotor, { cx: 14, cy: 3, turn: tilt - (tilt + 3 * x) * level });
    const u = phase(t, 2);
    const flick = Math.abs(Math.cos(Math.PI * (ramp(u, .2, .32) + ramp(u, .6, .72))));
    const blade = 2.5 * (1 - h * (1 - Math.max(.15, flick)));
    set(tailRotor, { d: `M2 ${12.5 - blade}v${2 * blade}` });
    pose(tail, { cx: 8, cy: 13, turn: 4 * h * wave(t, 2, .3) - 14 * wag - 3 * y });
    for (const { sx, node } of struts) set(node, { d: `M${sx + .4 * x} ${17 + cabin}V${21 + skidY}` });
    pose(skid, { x: .25 * x, y: skidY });
  };
};
