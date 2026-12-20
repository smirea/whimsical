import { carryHover, clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";
import { weightedLine } from "../runtime/pen.js";

// Decaying shake for release replies, zero at both ends of the timeline.
const shake = (click: number, start: number, beat: number) =>
  ramp(click, start, start + .08) * (1 - ramp(click, start + .08, 1)) * wave(click - start, beat);

export const Drone: Drawing = root => {
  const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  const arms = corners.map(() => path(root, ""));
  const rotors = ["M4.367 10a4 4 0 1 1 5.438-5.862", "M14.205 4.139a4 4 0 1 1 5.439 5.863",
    "M9.795 19.862a4 4 0 1 1-5.429-5.873", "M19.637 14a4 4 0 1 1-5.432 5.868"].map(d => path(root, d));
  const body = part(root, "rect", { x: 10, y: 8, width: 4, height: 8, rx: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const buzz = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const lift = free * (pulse(click, 0, .18, .46) - .34 * pulse(click, .42, .62, .9));
    // The body circles the room once after release, like the old pigeons taught it.
    const loop = free * pulse(click, .04, .3, .96);
    const lap = 2 * Math.PI * ramp(click, .04, .92);
    const bob = .55 * buzz * wave(t, .95) + .9 * hold;
    pose(body, { x: 1.1 * loop * Math.sin(lap), y: bob - 1.1 * loop * (1 - Math.cos(lap)) - .5 * lift, cy: 16, sy: 1 - .1 * hold });
    pose(root, { turn: 9 * x - 3 * y + 4 * buzz * wave(t, 1.9, .2) - 5 * loop * Math.sin(lap), x: .5 * x, y: .45 * y - .35 * near });
    // Counter-rotating props flutter in turn, fold in on pressure and fling round on release.
    const fling = free * 30 * shake(click, 0, .17);
    corners.forEach(([sx, sy], i) => {
      const flutter = buzz * wave(t, 1.9, -i / 4);
      const tuck = .6 * hold - .65 * lift - .3 * near + .35 * buzz * Math.max(0, flutter);
      const cx = 12 + sx * (5 - tuck), cy = 12 + sy * (5 - tuck);
      pose(rotors[i], { x: -sx * tuck, y: -sy * tuck, cx: 12 + 5 * sx, cy: 12 + 5 * sy,
        turn: sx * sy * (15 * flutter + fling + 5 * near), sx: 1 - .12 * hold, sy: 1 - .12 * hold });
      const flex = .9 * buzz * wave(t, .95, .15 - i / 4) + .4 * (sx * y - sy * x);
      const bx = 12 + 2 * sx + 1.1 * loop * Math.sin(lap), by = 12 + 2 * sy + bob - 1.1 * loop * (1 - Math.cos(lap)) - .5 * lift;
      set(arms[i], { d: `M${bx} ${by}Q${(bx + cx) / 2 - sy * flex} ${(by + cy) / 2 + sx * flex} ${cx} ${cy}` });
    });
  };
};

export const Droplet: Drawing = root => {
  const drop = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const plop = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const spring = free * (pulse(click, 0, .17, .44) - .42 * pulse(click, .4, .6, .86));
    const jiggle = free * shake(click, .2, .2);
    // Swell first, then the stretch rides up the body into the tip.
    const swell = plop * wave(t, 2.2);
    const stretch = plop * wave(t, 2.2, -.24);
    const quiver = .2 * plop * wave(t, .44);
    const w = 7 + .7 * swell + 1.2 * hold - .7 * spring + .5 * jiggle + quiver;
    const cy = 15 + .5 * swell - .5 * stretch + 1.5 * hold - .6 * spring;
    const tx = 2 * x + .3 * near + 1.25 * plop * wave(t, 1.1, .1) - .5 * jiggle;
    const ty = -1.15 * stretch + 2.4 * hold - 1.6 * spring - .5 * near;
    const k = w / 7, h = 22 - cy, R = 12 + w, L = 12 - w;
    const sh = 9.5 + .5 * ty + .5 * (cy - 15);
    set(drop, { d: `M12 22A${w} ${h} 0 0 0 ${R} ${cy}C${R} ${cy - 2} ${R - k} ${cy - 3.9} ${12 + 4 * k + .4 * tx} ${sh}S${12.5 + .8 * tx} ${5.5 + .8 * ty} ${12 + tx} ${3 + ty}C${11.5 + .8 * tx} ${5.5 + .8 * ty} ${10 + .55 * tx} ${7.9 + .6 * ty} ${12 - 4 * k + .4 * tx} ${sh}S${L} ${cy - 2} ${L} ${cy}A${w} ${h} 0 0 0 12 22` });
    pose(root, { x: .35 * x, y: .3 * y, cy: 22, turn: 2.5 * x });
  };
};

export const Drumstick: Drawing = root => {
  const stick = part(root, "g");
  const meat = path(stick, "M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23");
  const bone = path(stick, "m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59");
  // Foreshorten across the shaft in the geometry itself, so the lobes narrow but every stroke keeps its weight.
  const knob = (s: number) => {
    const at = (px: number, py: number) => {
      const dx = px - 9.8, dy = py - 14.2, u = (dy - dx) / 2, v = s * (dx + dy) / 2;
      return `${9.8 - u + v} ${14.2 + u + v}`;
    };
    return `M${at(8.29, 12.71)}L${at(5.69, 15.31)}A2.5 ${2.5 * s} 135 1 0 ${at(4.04, 19.96)}A2.5 ${2.5 * s} 135 1 0 ${at(8.7, 18.3)}L${at(11.29, 15.71)}`;
  };
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const march = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const flick = free * (pulse(click, 0, .16, .42) - .35 * pulse(click, .4, .6, .86));
    const rebound = free * (pulse(click, .3, .5, .72) - .4 * pulse(click, .66, .82, 1));
    // Linger broadside and pass edge-on quickly, like a real baton.
    const turnOf = (u: number) => 2 * Math.PI * u - .4 * Math.sin(4 * Math.PI * u);
    // The baton twirl stays in the picture plane: one full turn about the balance point.
    // Pressure packs the turn around its midpoint, so a squeeze mid-flip settles the
    // stick back to the nearer end of the turn. It tucks in while it lies across the frame.
    const half = .3 * clamp((free - .15) / .85) ** 2;
    const twirl = half > .001 ? 360 * ramp(click, .3 - half, .3 + half) % 360 : 0;
    const across2 = Math.sin(2 * twirl * Math.PI / 180) ** 2;
    const tuck = 1 - .2 * across2;
    const sway = march * wave(t, 2);
    const turn = -13 * near + 5 * x - 5 * y + 9 * sway + 8 * hold - 16 * free * pulse(click, 0, .3, .62);
    set(stick, { transform: `translate(${12.1 + .4 * x} ${11.9 + .4 * y + .6 * hold}) rotate(${turn + twirl}) scale(${tuck}) translate(-12.1 -11.9)` });
    // The knob spins about the shaft, foreshortening to a narrow profile with both lobes intact.
    const spin = turnOf(t / 2 - .07) + turnOf(ramp(click, .3, .7));
    const across = 1 - .42 * (march + free * pulse(click, .3, .5, .7)) * Math.sin(spin) ** 2 * (1 - .35 * hold);
    set(bone, { d: knob(across) });
    const swing = 16 * march * wave(t, 2, -.15) + 4 * near;
    const squash = 1 - .2 * hold + .12 * rebound;
    set(meat, { transform: `translate(9.8 14.2) rotate(${swing}) rotate(-45) scale(${squash} ${1 + .08 * hold - .05 * rebound}) rotate(45) translate(-9.8 -14.2)` });
    pose(root, { y: -.9 * flick });
  };
};

export const Duck: Drawing = root => {
  const eye = path(root, "");
  const upper = path(root, "M17.744 6H20a2 2 0 0 1 2 2");
  const lower = path(root, "M22 8a2 2 0 0 1-2 2h-2.758");
  const body = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const pond = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const quack = free * (pulse(click, 0, .13, .34) + .55 * pulse(click, .3, .42, .6));
    const dry = free * shake(click, .26, .16);
    const dabble = pond * Math.max(0, wave(t, 2.3)) ** 1.5;
    const rock = pond * wave(t, 2.3, -.15);
    const wag = pond * wave(t, .575, .1);
    pose(root, { cx: 11, cy: 20, turn: 5 * dabble + 3 * rock + 6 * hold + 2 * x, x: .45 * x, y: .4 * y + .8 * hold - .6 * quack });
    set(eye, { d: `M${14 + .7 * x + .3 * near + .3 * dabble} ${7.5 + .65 * y + .4 * dabble + .4 * hold}h.01` });
    // The bill dips to dabble, tucks under pressure and quacks open on release.
    const shut = 1 - .14 * hold;
    pose(upper, { cx: 17.6, cy: 6.3, turn: 18 * dabble - 26 * quack - 4 * near, sx: shut, sy: 1 });
    pose(lower, { cx: 17.4, cy: 9.6, turn: 18 * dabble + 20 * quack + 3 * near, sx: shut, sy: 1 });
    const tx = -.4 * wag + .3 * hold, ty = -1.1 * wag + 1.3 * dry - .4 * near;
    set(body, { d: `M9 18H7A5 5 0 0 1 ${2 + tx} ${13 + ty}A1 1 0 0 1 ${3 + tx} ${12 + ty}L10.5 12A.5 .5 0 0 0 10.8 11.1A4.5 4.5 0 1 1 15.917 11.297A4.75 4.75 0 0 1 20 16A8 6 0 0 1 4.13 17.1` });
  };
};

export const Dumbbell: Drawing = root => {
  const top = part(root, "g");
  path(top, "M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z");
  const topCap = path(top, "m20.1 3.9 1.4-1.4");
  const bottom = part(root, "g");
  path(bottom, "M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z");
  const bottomCap = path(bottom, "m2.5 21.5 1.4-1.4");
  const bar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const rep = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const snap = free * (pulse(click, 0, .14, .36) - .45 * pulse(click, .32, .5, .74));
    const ring = free * shake(click, .1, .12);
    // The upper end hoists first, the lower end lags and trembles under the load.
    const hoist = rep * (1 + wave(t, 2.1)) / 2;
    const lag = rep * (1 + wave(t, 2.1, -.17)) / 2;
    const tremble = .32 * lag * wave(t, .175);
    const up = { x: .5 * hoist - .2 * hold + .4 * snap, y: -1.3 * hoist + .5 * hold - .5 * snap };
    const low = { x: .3 * lag + tremble - .4 * snap, y: -.9 * lag + .6 * hold + .5 * snap };
    const bend = .9 * hoist - .5 * lag + 1.35 * hold - 1.1 * snap;
    const droop = Math.atan2(bend, 3.4) * 180 / Math.PI;
    pose(top, { ...up, cx: 14.4, cy: 9.6, turn: .9 * droop });
    pose(bottom, { ...low, cx: 9.6, cy: 14.4, turn: -.9 * droop });
    const ax = 9.6 + low.x, ay = 14.4 + low.y, bx = 14.4 + up.x, by = 9.6 + up.y;
    set(bar, { d: `M${ax} ${ay}Q${(ax + bx) / 2 - .71 * bend} ${(ay + by) / 2 - .71 * bend} ${bx} ${by}` });
    // Caps twitch toward a visitor and ring after the plates snap level.
    const twitch = 14 * near + 10 * (x - y);
    pose(topCap, { cx: 20.1, cy: 3.9, turn: -twitch + 40 * ring });
    pose(bottomCap, { cx: 3.9, cy: 20.1, turn: twitch - 34 * ring });
    pose(root, { x: .4 * x, y: .4 * y, turn: 3 * x });
  };
};

export const Egg: Drawing = root => {
  const shell = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const dream = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const hop = free * (pulse(click, 0, .2, .46) - .25 * pulse(click, .44, .56, .7));
    const wobble = free * shake(click, .3, .26);
    const rock = dream * wave(t, 2.4);
    // Two taps from inside, just after each lean.
    const tap = dream * (pulse((t / 1.2) % 1, .1, .16, .26) + .6 * pulse((t / 1.2) % 1, .3, .35, .44));
    const bulge = .5 * dream * wave(t, 1.2, .3);
    const w = 8 + bulge + 1.1 * hold - .6 * hop;
    const cy = 14 + 1.3 * hold - .5 * hop;
    const ty = -1.1 * tap + 2.6 * hold - .2 * hop - .5 * near;
    const tx = 1.1 * x;
    set(shell, { d: `M${12 + tx} ${2 + ty}C${8 + .5 * tx} ${2 + ty} ${12 - w} ${cy - 6} ${12 - w} ${cy}A${w} ${22 - cy} 0 0 0 ${12 + w} ${cy}C${12 + w} ${cy - 6} ${16 + .5 * tx} ${2 + ty} ${12 + tx} ${2 + ty}` });
    const turn = 9 * rock + 10 * x + 7 * wobble;
    pose(root, { cx: 12, cy: 14, turn, x: -.12 * turn + .2 * x, y: .35 * y - 1.7 * hop });
  };
};

export const Elevator: Drawing = root => {
  const upArrow = path(root, "m18 10 2-2 2 2");
  const downArrow = path(root, "m18 14 2 2 2-2");
  path(root, "M2 19h14");
  const cab = part(root, "g");
  path(cab, "M4 19V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v12");
  const doors = [path(cab, ""), path(cab, "")];
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const hum = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const hopUp = free * (pulse(click, .05, .24, .48) - .3 * pulse(click, .44, .58, .74));
    const ding = free * pulse(click, 0, .14, .4);
    // The doors dither, half open, close, then the cab shudders as they meet.
    const open = hum * ((1 + wave(t, 2.2)) / 2) ** 1.6 * (1 + .25 * wave(t, .55));
    const shudder = hum * pulse((t / 2.2 + .25) % 1, .6, .7, .9) * wave(t, .2);
    const gap = 1.7 * open * (1 - hold);
    // The second door only exists once the seam opens, keeping the rest stroke single.
    doors.forEach((door, i) => set(door, { d: i && gap < .02 ? "" : `M${9 + (i ? gap : -gap)} 5v14` }));
    pose(cab, { cx: 9, cy: 19, x: .55 * shudder + .25 * x, y: -.35 * hum * Math.max(0, -wave(t, 2.2)) - 1.5 * hopUp, sx: 1 + .03 * hold, sy: 1 - .08 * hold });
    const toggle = hum * wave(t, 1.1);
    pose(upArrow, { cx: 20, cy: 8, y: -.8 * near + .5 * y - 1.1 * Math.max(0, toggle) + .9 * hold - 1.5 * ding, sx: 1 + .25 * ding, x: .4 * x });
    pose(downArrow, { cx: 20, cy: 16, y: .8 * near + .5 * y + 1.1 * Math.max(0, -toggle) - .9 * hold + .4 * hopUp, x: .4 * x });
    pose(root, { x: .2 * x, y: .2 * y });
  };
};

export const Ellipse: Drawing = root => {
  const hoop = part(root, "ellipse", { cx: 12, cy: 12, rx: 10, ry: 6 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const hula = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const spring = free * pulse(click, 0, .16, .42);
    const wobble = free * shake(click, .3, .2);
    // The hoop circles a waist, the near edge dipping as it passes in front.
    const phase = 2 * Math.PI * t / 1.8;
    const swing = hula * Math.sin(phase), dip = hula * Math.cos(phase);
    set(hoop, { rx: 10 - .55 * hold - .9 * spring + .3 * wobble - .25 * near,
      ry: 6 + .9 * dip - 2.1 * hold + 2.6 * spring - 1.1 * wobble + .4 * near });
    pose(hoop, { turn: -7 * x * (1 - .5 * hold) + 6 * y + 9 * dip, x: 1.2 * swing + .5 * x, y: .7 * dip + .4 * y });
  };
};

export const Factory: Drawing = root => {
  const shed = path(root, "");
  const dots = [8, 12, 16].map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const shift = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const toot = free * (pulse(click, 0, .15, .4) - .3 * pulse(click, .36, .52, .7));
    // Window dots light one after another, the roof teeth ripple after them.
    const lit = (i: number) => shift * ((1 + wave(t, 2.2, .25 - i / 5)) / 2) ** 4;
    const puff = shift * pulse((t / 2.2) % 1, .5, .62, .82);
    const crane = 1.4 * x - .5 * near + .7 * shift * wave(t, 2.2, .1);
    const stack = 1.1 * near - .4 * y + 1.4 * puff - 1.3 * hold + 2.2 * toot;
    const tooth = (i: number) => 1.3 * shift * wave(t, 1.1, .35 - .2 * i) - 1.3 * hold + .5 * toot;
    const a = 8.5 - tooth(0), b = 8.5 - tooth(1);
    set(shed, { d: `M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V${a}a.5.5 0 0 0-.769-.422L15.769 10.922A.5.5 0 0 1 15 10.5V${b}a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5L${9 + crane} ${5 - stack}a2 2 0 0 0-2-2H${5 + crane}a2 2 0 0 0-2 2z` });
    dots.forEach((dot, i) => {
      const blink = free * pulse(click, .06 + .1 * i, .16 + .1 * i, .34 + .1 * i);
      const glow = lit(i);
      weightedLine(dot, 8 + 4 * i + .3 * x, 16 - 1.1 * glow + .3 * y + .3 * hold, .01, 0, 1 + .55 * glow + .65 * blink - .15 * hold);
    });
    pose(root, { x: .3 * x, y: .3 * y });
  };
};

export const Fan: Drawing = root => {
  // Fold squashes in screen space, so a whole quarter turn of the blades never shows.
  const fold = part(root, "g");
  const blades = path(fold, "M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618z");
  const hub = path(root, "M12 12v.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const gossip = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    // A bounded whip forward. Its slow drift back hides under the returning hover spin.
    const whip = free * free * (75 * pulse(click, 0, .26, 1));
    const wink = free * (pulse(click, .1, .2, .34) - pulse(click, .34, .48, .7));
    // A quarter turn per second with a surge in the middle of each. A partial weight
    // narrows the surge around its midpoint, so a fading hover settles each quarter
    // onto the nearer symmetric pose instead of racing through the rest of the turn.
    const q = t % 1, w = ramp(gossip, .25, 1);
    const u = w > .001 ? Math.min(1, Math.max(0, .5 + (q - .5) / w)) : q < .5 ? 0 : 1;
    const spin = 90 * (Math.floor(t) + u - .8 * Math.sin(2 * Math.PI * u) / (2 * Math.PI));
    // She turns her face toward you; the foreshortening stays fixed while the blades spin inside it.
    pose(root, { sx: 1 - .14 * Math.abs(x), sy: 1 - .14 * Math.abs(y), x: .6 * x, y: .6 * y - .3 * near });
    pose(fold, { sx: 1 - .2 * hold, sy: 1 });
    pose(blades, { turn: spin + whip - 20 * hold + 12 * x - 6 * y });
    const beat = gossip * Math.max(0, wave(t, 1, .1)) ** 2;
    pose(hub, { sx: 1 + .45 * beat + .3 * hold - .4 * wink });
  };
};
