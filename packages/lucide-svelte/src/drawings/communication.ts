import { part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;

// Scale along an axis tilted by `angle` degrees about (cx, cy), then shift.
// Paper darts and chain halves stretch along their own diagonal.
function along(node: SVGElement, angle: number, length: number, width: number, cx: number, cy: number, dx = 0, dy = 0) {
  const r = angle * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  const a = c * c * length + s * s * width, b = c * s * (length - width), d = s * s * length + c * c * width;
  const e = cx - a * cx - b * cy + dx, g = cy - b * cx - d * cy + dy;
  set(node, { transform: `matrix(${f(a)} ${f(b)} ${f(b)} ${f(d)} ${f(e)} ${f(g)})` });
}

// The window notice breathes in from the top, its tail reaching to speak,
// then loses its nerve and the tail curls home after everything else.
export const MessageSquare: Drawing = root => {
  const bubble = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .14, .46);
    const settle = free * pulse(click, .3, .55, .92);
    const play = over * free * (1 - pop);
    const beat = t % 2.4;
    const inhale = play * pulse(beat, 0, .62, 1.25);
    const reach = play * pulse(beat, .25, .82, 1.45);
    const sigh = play * pulse(beat, 1.15, 1.5, 2.05);
    const curl = play * pulse(beat, 1.45, 1.85, 2.4);
    const flutter = play * .5 * wave(t, .8);

    // Gaze eases out under pressure so the tucked tail keeps a small point.
    const gaze = 1 - .6 * hold;
    const top = 3 - 1.1 * inhale + .6 * sigh + 1.6 * hold - 1.8 * pop + .5 * settle - .5 * near + .7 * y * gaze;
    const swell = 3.2 * inhale - 1 * sigh - 1.4 * hold + 2.6 * pop - .8 * settle + .5 * flutter + .9 * near - 1.6 * y * gaze;
    const side = 1.1 * hold - .5 * pop;
    const left = 2 - side, right = 22 + side, bottom = 19 + .4 * hold;
    const tipX = -2.2 * reach + 1.4 * curl + 1.8 * x * gaze - .8 * near + .9 * hold - 2.4 * pop + .8 * settle;
    const tipY = 1.4 * reach - 1.2 * curl + 1.2 * y * gaze + .5 * near - 1.1 * hold + 1.8 * pop - .4 * settle;
    const neck = left + 3.414;
    set(bubble, { d: `M${f(right)} ${f(bottom - 2)}a2 2 0 0 1-2 2H${f(left + 4.828)}a2 2 0 0 0-1.414.586`
      + `L${f(left + 1.212 + tipX)} ${f(bottom + 2.788 + tipY)}A.71.71 0 0 1 ${f(left + tipX)} ${f(bottom + 2.286 + tipY)}`
      + `L${f(left)} ${f(top + 2)}a2 2 0 0 1 2-2Q12 ${f(top - swell)} ${f(right - 2)} ${f(top)}a2 2 0 0 1 2 2z` });
    pose(bubble, { turn: 4 * x * gaze + 3 * reach - 2.5 * curl + 1.2 * flutter, cx: neck, cy: bottom });
  };
};

// The office whisper tips toward your ear on one small foot, rocks back to
// study the ceiling, and the foot stretches a beat behind.
export const MessageCircle: Drawing = root => {
  const body = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .15, .48);
    const snap = free * pulse(click, .32, .56, .9);
    const play = over * free * (1 - pop);
    const beat = t % 1.9;
    const lean = play * (pulse(beat, 0, .45, .95) - .7 * pulse(beat, .85, 1.25, 1.75));
    const drag = play * (pulse(beat, .2, .65, 1.15) - .8 * pulse(beat, 1.05, 1.45, 1.9));
    const bob = play * wave(t, .95);
    const tipX = -1.6 * drag + .4 * bob - .7 * near - 1.4 * hold - .3 * pop + .8 * snap;
    const tipY = 1.2 * Math.abs(drag) - .9 * hold + 1.6 * pop - .9 * snap;
    set(body, { d: `M2.992 16.342a2 2 0 0 1 .094 1.167L${f(2.021 + tipX)} ${f(20.799 + tipY)}`
      + `a1 1 0 0 0 1.236 1.168L6.67 20.969a2 2 0 0 1 1.099.092A10 10 0 1 0 2.992 16.342` });
    // Push off the foot, straightening up as the tail stretches. Otherwise
    // the lean and the launch can carry the rim into the row above.
    const leanIn = (1 - pop) * (1 - .2 * over - .6 * hold);
    pose(body, {
      turn: 9 * x * leanIn + 13 * lean + 2 * bob,
      x: .5 * x,
      y: (.9 * y - .5 * near) * leanIn - 1.6 * pop + .9 * snap,
      sx: 1 + .08 * hold - .045 * pop + .04 * y,
      sy: 1 - .14 * hold + .08 * pop - .04 * snap + (.04 * near - .08 * y) * leanIn,
      cx: 4, cy: 21.5,
    });
  };
};

// A spoiled customs form folded into a dart, drawing back along its crease
// before leaning out wide on the warm air.
export const Send: Drawing = root => {
  const dart = part(root, "g");
  const wings = path(dart, "M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z");
  const crease = path(dart, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .17, .55);
    const drift = free * pulse(click, .35, .62, .95);
    const play = over * free * (1 - pop);
    const beat = t % 1.8;
    const draw = play * pulse(beat, 0, .4, .8);
    const glide = play * pulse(beat, .6, 1.05, 1.6);
    const flutter = play * pulse(beat, 1, 1.4, 1.8) * wave(t, .3);
    const hum = play * .3 * wave(t, .9);
    // Positive travel heads up the crease toward the nose.
    // x - y runs along the crease toward the nose; x + y crosses it.
    const reach = (x - y) * .707, steer = (x + y) * .707;
    const travel = -1.3 * draw + 1.2 * glide - 1.5 * hold + 2.6 * pop - .5 * drift + hum + 1.1 * reach - .5 * near;
    const spread = 1 - .3 * draw + .22 * glide - .38 * hold + .3 * pop + .1 * drift - .12 * near + .1 * Math.abs(steer);
    along(dart, -45, 1 + .05 * glide - .06 * hold + .08 * pop, spread, 12, 12, .707 * travel, -.707 * travel);
    const steering = { turn: 13 * steer - 3 * flutter, cx: 9.5, cy: 14.5 };
    pose(wings, steering);
    pose(crease, steering);
    const tail = 1.6 * flutter - .6 * steer;
    set(crease, { d: `M20.7 3.3Q${f(15 + tail)} ${f(9 + tail)} ${f(9.34 + 1.2 * tail)} ${f(14.66 + 1.2 * tail)}` });
  };
};

// Two rings off the stolen pen chain test their hold, pull the bar taut,
// then slide back closer than they started.
export const Link: Drawing = root => {
  const upper = path(root, "m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13");
  const lower = path(root, "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11");
  const bar = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .14, .42);
    const twang = free * ramp(click, .08, .2) * (1 - ramp(click, .55, 1)) * Math.sin(click * 40);
    const ease = free * pulse(click, .3, .6, 1);
    const play = over * free * (1 - pop);
    const beat = t % 2;
    const pull = play * (pulse(beat, 0, .45, 1.1) - .6 * pulse(beat, 1.05, 1.3, 1.6));
    const tugUp = play * pulse(beat, .45, .58, .72);
    const tugDown = play * pulse(beat, .7, .84, .98);
    const buckle = play * pulse(beat, 1.1, 1.35, 1.75);
    // The buckle snaps straight past centre and the halves test the next pull.
    const brace = play * pulse(beat, 1.55, 1.8, 2);
    // Along the chain diagonal one half reaches; across it both give way.
    const toward = (x - y) * .707, across = (x + y) * .707;
    const reachUp = 1.8 * Math.max(0, toward), reachDown = 1.8 * Math.max(0, -toward);
    const apart = 2 * pull + .9 * tugUp + .9 * tugDown + .9 * brace + .5 * near - 1.5 * hold + 2 * pop + .4 * ease;
    const up = (apart / 2 + 1 * tugUp + reachUp - .3 * reachDown) * .707;
    const down = (apart / 2 + 1 * tugDown + reachDown - .3 * reachUp) * .707;
    const give = .9 * across * .707;
    pose(upper, { x: up + give, y: -up + give, turn: 5 * buckle - 4 * tugUp + 7 * across, cx: 15, cy: 9 });
    pose(lower, { x: -down + give, y: down + give, turn: 5 * buckle - 4 * tugDown + 7 * across, cx: 9, cy: 15 });
    const bow = 2.4 * buckle - 1.2 * brace + .9 * twang - .6 * hold + 1.6 * across;
    const s = .8;
    set(bar, { d: `M${f(9 - s * down + give)} ${f(15 + s * down + give)}Q${f(12 + bow)} ${f(12 + bow)} ${f(15 + s * up + give)} ${f(9 - s * up + give)}` });
  };
};

// Never below `floor`, easing in over `room` with matching slope.
const cushion = (v: number, floor: number, room = 1) => v > floor + room ? v : floor + room * Math.exp((v - floor - room) / room);

// A night carrier's guess at a sunset: the sun keeps climbing for the
// corner and the hill heaves up a moment later to watch it go.
export const Image: Drawing = root => {
  part(root, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2, ry: 2 });
  const sun = part(root, "circle", { r: 2 });
  const hill = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .16, .5);
    const settle = free * pulse(click, .32, .58, .95);
    const play = over * free * (1 - pop);
    const beat = t % 2.6;
    const climb = play * pulse(beat, 0, .8, 1.55);
    const heave = play * pulse(beat, .52, 1.19, 1.86);
    const dip = play * pulse(beat, 1.5, 1.95, 2.6);
    const shimmer = play * wave(t, 1.3);
    // Sideways gaze travels further than vertical, and soft limits keep the
    // sun clear of the top border above and the hill below.
    const rawX = 9 + 2.2 * x + 2.6 * climb - .8 * dip + 1.6 * hold + 1.6 * pop - .4 * settle;
    const rawY = 9 + 1.7 * y - .3 * near - 2.3 * climb + 1.3 * dip + 1.8 * hold - 3 * pop + .6 * settle + .35 * shimmer;
    const r = 2 + .1 * climb - .25 * hold + .12 * pop + .08 * near;
    const sunY = cushion(-cushion(-rawY, -11.2), 6 + r, .55);
    const crest = 1.65 * heave - 1.1 * dip - 1.6 * hold + 1.8 * pop - .7 * settle + .3 * shimmer + .6 * near - 1.1 * y;
    const lean = 1.3 * x + 1.3 * heave + .6 * dip + .85 * pop;
    // Keep the sun a pen width and a little daylight off the moving slope.
    const run = 9.086 + lean, rise = 9.086 + crest;
    const horizon = 6 + (run * (21 - sunY) - (r + 3) * Math.hypot(run, rise)) / rise;
    const sunX = cushion(-cushion(-rawX, -horizon, .6), 6 + r, .5);
    set(sun, { cx: sunX, cy: sunY, r });
    const slope = 15 + 1.75 * heave - 1.55 * climb + 1.6 * dip + .7 * hold - 1.7 * pop;
    // The hanging frame rocks on its nail as the weight shifts.
    pose(root, { turn: 3.8 * (heave - climb) + 2.1 * dip - 2.4 * pop, cy: 3 });
    set(hill, { d: `M21 ${f(slope)}L${f(17.914 + lean)} ${f(11.914 - crest)}a2 2 0 0 0-2.828 0L6 21` });
  };
};

// Told kindly to sit the party out and given a sash so nobody would ask.
// The sash holds still while the lens turns over and the case sags.
export const CameraOff: Drawing = root => {
  const lens = path(root, "M14.564 14.558a3 3 0 1 1-4.122-4.121");
  const sash = path(root, "");
  const body = part(root, "g");
  path(body, "M20 20H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 .819-.175");
  path(body, "M9.695 4.024A2 2 0 0 1 10.004 4h3.993a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v7.344");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const shrug = free * pulse(click, 0, .18, .5);
    const twang = free * ramp(click, 0, .06) * (1 - ramp(click, .2, .75)) * Math.sin(click * 46);
    const settle = free * pulse(click, .4, .65, 1);
    const play = over * free * (1 - shrug);
    const beat = t % 2.6;
    // The lens turns one way and back across the loop, never through a wrap.
    const roll = play * (pulse(beat, 0, .9, 1.7) - .5 * pulse(beat, 1.6, 2.05, 2.6));
    const sag = play * pulse(beat, .05, .95, 1.7);
    const sigh = play * pulse(beat, 1.55, 2.15, 2.6);
    // Can't get comfortable: the lens keeps fidgeting under the sash.
    const fidget = play * wave(t, 1.3);
    const away = -x;
    pose(body, {
      x: 1.1 * away + .5 * fidget, y: -.6 * y, turn: 3 * away - 2.5 * roll,
      sx: 1 + .04 * hold, sy: 1 - .13 * sag + .07 * sigh - .2 * hold + .1 * shrug - .07 * near + .06 * y,
      cy: 20,
    });
    pose(lens, {
      turn: -70 * roll + 25 * away - 20 * y + 30 * settle + 14 * fidget,
      sx: 1 - .25 * hold + .1 * settle, cx: 12, cy: 13,
      y: 1.3 * sag + 1.8 * hold - .7 * shrug - 1.1 * sigh + .6 * near - .8 * y,
    });
    const bow = 1.6 * twang;
    set(sash, { d: `M2 2Q${f(12 + bow)} ${f(12 - bow)} 22 22` });
  };
};

// Caught three times lifting Thursday to peek at Friday. The top line bows
// like a thumbed page, the rings fidget, and the pad jolts back straight.
export const Calendar: Drawing = root => {
  const left = path(root, "M8 2v3");
  const right = path(root, "M16 2v3");
  part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const header = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const flip = free * pulse(click, 0, .15, .48);
    const ringL = free * pulse(click, .1, .26, .48);
    const ringR = free * pulse(click, .22, .38, .6);
    const settle = free * pulse(click, .45, .68, 1);
    const play = over * free * (1 - flip);
    const beat = t % 2;
    const lift = play * pulse(beat, 0, .5, 1.15);
    const fidgetL = play * pulse(beat, .45, .6, .8);
    const fidgetR = play * pulse(beat, .72, .88, 1.08);
    const drop = play * pulse(beat, 1.12, 1.25, 1.5);
    // The impact bounces the page back up into the next lift.
    const rebound = play * pulse(beat, 1.4, 1.62, 2);
    const sway = play * wave(t, 1);
    const peek = free * (1 - over) * (1 - flip);
    const tilt = x * (1 + .35 * peek);
    const ring = (node: SVGPathElement, fidget: number, jump: number, side: number) => pose(node, {
      x: 1.3 * x + 1.2 * side * Math.abs(y) * peek + .6 * sway,
      y: -1.2 * fidget - 1.8 * jump + 1.6 * hold + .5 * drop - .8 * rebound + .9 * y * (1 - jump) - .5 * near - .55 * Math.max(0, y) * peek,
      turn: 18 * tilt + 22 * side * fidget, cx: side < 0 ? 8 : 16, cy: 5,
    });
    ring(left, fidgetL, ringL, -1);
    ring(right, fidgetR, ringR, 1);
    const sink = 1.6 * hold - .6 * settle + (.9 + peek) * y;
    const thumb = 4.2 * lift + 3.6 * flip + 1.6 * rebound + .8 * near;
    // The thumb sits under the right-hand edge, so the page peels from there
    // while the held left edge droops under the weight.
    set(header, { d: `M3 ${f(9 + sink + 1.2 * tilt + 1.1 * lift + .7 * drop)}Q${f(13 + 3 * lift)} ${f(9 + sink - thumb)} 21 ${f(9 + sink - 1.6 * tilt - 1.8 * lift - .5 * rebound)}` });
    pose(root, { y: .9 * drop - .4 * settle, turn: 1.5 * sway - 2 * drop });
  };
};

// Four minutes fast on purpose. The long hand steals two steps, the short
// one shuffles after, then both slip back while the case rocks innocent.
export const Clock: Drawing = root => {
  const face = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const hands = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const spring = free * pulse(click, 0, .15, .5);
    const quiver = free * ramp(click, .1, .2) * (1 - ramp(click, .4, .9)) * Math.sin(click * 50);
    const play = over * free * (1 - spring);
    const beat = t % 1.6;
    const steps = ramp(beat, .05, .17) + ramp(beat, .38, .5);
    const shuffle = ramp(beat, .55, .68) + .6 * ramp(beat, .8, .92);
    const slip = ramp(beat, 1.02, 1.42);
    // A guilty glance back at the long hand between the shuffles.
    const check = pulse(beat, .66, .76, .9);
    const long = play * (17 * steps - 7 * check) * (1 - slip);
    const short = play * 16 * shuffle * (1 - slip);
    const rock = play * (pulse(beat, 1, 1.22, 1.45) - pulse(beat, 1.25, 1.42, 1.6));
    // Continuous gaze: the long hand swings sideways and reaches up or ducks,
    // the short hand drags round toward the pointer's height.
    const look = 32 * x + 6 * near;
    const longDeg = -90 + long + look - 24 * spring + 38 * hold + 9 * quiver;
    let shortDeg = 26.565 + short + .5 * look + 24 * y + 22 * spring - 22 * hold;
    // Keep an elbow: never let the hands open past 145 degrees into one slash.
    const gap = ((shortDeg - longDeg) % 360 + 540) % 360 - 180;
    if (Math.abs(gap) > 145) shortDeg -= Math.sign(gap) * (Math.abs(gap) - 145);
    const a = longDeg * Math.PI / 180, b = shortDeg * Math.PI / 180;
    const reach = 6 - .9 * y;
    set(hands, { d: `M${f(12 + reach * Math.cos(a))} ${f(12 + reach * Math.sin(a))}L12 12L${f(12 + 4.472 * Math.cos(b))} ${f(12 + 4.472 * Math.sin(b))}` });
    pose(face, { sx: 1 - .06 * hold + .03 * spring, sy: 1 + .03 * hold });
    pose(root, { x: .5 * x, y: .4 * y, turn: 7 * rock + 2 * play * wave(t, 1.6) - 3 * near });
  };
};

// Forty years on the foreign counter, it knows the world by postmark. It
// turns, tips its middle line like a hat, then rolls back to its island.
export const Globe: Drawing = root => {
  const rim = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const meridian = path(root, "");
  const equator = path(root, "");
  // Signed bulge s to the right of a vertical chord through the poles.
  const edge = (s: number, down: boolean) => {
    const end = down ? "12 22" : "12 2";
    if (Math.abs(s) < .05) return `L${end}`;
    const r = (100 + s * s) / (2 * Math.abs(s));
    return `A${f(r)} ${f(r)} 0 0 ${(s > 0) === down ? 1 : 0} ${end}`;
  };
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const swell = free * pulse(click, 0, .17, .55);
    const wobble = free * ramp(click, .08, .2) * (1 - ramp(click, .45, 1)) * Math.sin(click * 36);
    const play = over * free * (1 - swell);
    const beat = t % 2.5;
    const turn = play * (pulse(beat, 0, .7, 1.5) - .45 * pulse(beat, 1.35, 1.85, 2.5));
    const hat = play * pulse(beat, .55, .9, 1.35);
    // Soft cap: one meridian arc always stays well inside the rim.
    const spin = 48 * Math.tanh((38 * turn + 26 * x) / 48);
    const width = Math.asin(.4) * (1 - .8 * hold + .55 * swell) * 180 / Math.PI;
    const rad = Math.PI / 180;
    const right = 10 * Math.sin(Math.min(85, width + spin) * rad);
    const left = 10 * Math.sin(Math.max(-85, spin - width) * rad);
    set(meridian, { d: `M12 2${edge(right, true)}${edge(left, false)}` });
    pose(rim, { sy: 1 - .1 * hold + .04 * swell, sx: 1 + .03 * hold, cy: 22 });
    pose(meridian, { sy: 1 - .1 * hold, cy: 22 });
    pose(equator, {
      turn: -9 * hat - 5 * near + 6 * x + 7 * wobble + 2 * play * wave(t, 1.25),
      y: 1.2 * hat + 1.1 * hold + 1.8 * y, sx: 1 + .08 * hold - .1 * Math.abs(y), cx: 12 + 4 * x,
    });
    set(equator, { d: "M2 12h20" });
  };
};

// Stuck at the same crossroads for twenty years, marking a postbox that's
// gone. It pulls up head first, hangs, then drops back into its own hole.
export const MapPin: Drawing = root => {
  const pin = part(root, "g");
  path(pin, "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0");
  const ring = part(pin, "circle", { cx: 12, cy: 10, r: 3 });
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const spring = free * pulse(click, 0, .18, .48);
    const bounce = free * pulse(click, .48, .62, .85);
    const play = over * free * (1 - spring);
    const beat = t % 2.2;
    const stretch = play * pulse(beat, 0, .5, 1.25);
    const hang = play * pulse(beat, .35, .95, 1.4);
    const plant = play * pulse(beat, 1.35, 1.48, 1.75);
    const jolt = play * pulse(beat, 1.45, 1.6, 2.1) + bounce;
    const look = play * pulse(beat, 1.7, 1.95, 2.2) * wave(t, 2.2 / 3);
    // The tip is the pivot, so every bit of stretch travels the full pin.
    // Once airborne, let the spring take over from the directional reach.
    const reach = (.05 * near - .1 * y) * (1 - spring) * (1 - .65 * stretch - .2 * hang) * free;
    pose(pin, {
      y: -2 * hang + .6 * plant - 2.1 * spring,
      turn: 12 * x + 4 * look - 3 * hang, cx: 12, cy: 22,
      sx: 1 - .06 * stretch + .1 * hold - .08 * spring + .05 * y,
      sy: 1 + .12 * stretch - .16 * hold + .065 * spring - .06 * plant + reach,
    });
    set(ring, { cy: 10 + 1.3 * jolt - .6 * stretch + (1.1 * y - .4 * near) * free + .85 * spring, r: 3 - .5 * jolt + .4 * hold });
  };
};
