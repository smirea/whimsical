import { carryHover, clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Pressure hands straight over to the release so no frame of the loop slips
// between them. `pop` is the early payoff, `settle` the smaller beat after.
function gesture(pressure: number, click: number) {
  const free = 1 - pressure;
  const pop = free * pulse(click, 0, .16, .48);
  const settle = free * pulse(click, .38, .62, .96);
  const play = carryHover(pressure, click) + free * ramp(click, .16, .48);
  return { hold: clamp(1 - play - pop), pop, settle, play };
}

function lap(t: number, period: number) {
  return ((t % period) + period) % period;
}

// A pulse that may run past the end of the loop and carry on into the next lap.
function across(beat: number, period: number, start: number, peak: number, end: number) {
  return pulse(beat, start, peak, end) + pulse(beat + period, start, peak, end);
}

// The handle swings round behind the glass while it reads along a line, then
// the glass swells close on a find.
export const Search: Drawing = root => {
  const handle = path(root, "");
  const glass = part(root, "ellipse", { cx: 11, cy: 11, rx: 8, ry: 8 });
  const period = 2.1;

  return ({ x, y, over, hold: pressure, t, click }) => {
    const { hold, pop, settle, play } = gesture(pressure, click);
    const live = over * play;
    const beat = lap(t, period);
    // Glide right along the line, hurry back left, bob a little on each word.
    const sweep = -1 + 2 * ramp(beat, .05, 1.3) - 2 * ramp(beat, 1.55, 2.05);
    const find = pulse(beat, .95, 1.25, 1.6);
    const trail = pulse(beat, .05, .5, 1.3) - 1.2 * pulse(beat, 1.5, 1.8, 2.1);
    const look = play * (1 - .6 * over);
    const gx = 11 + 1.6 * x * look + 1.9 * sweep * live;
    const gy = 11 + 1.6 * y * look + live * (.55 * wave(t, period / 3) + .8 * find) - 1.6 * pop + .4 * settle;
    const r = 8 + live * 1.1 * find - 1.1 * pop + .3 * settle;
    set(glass, { cx: gx, cy: gy, rx: r + .6 * hold, ry: r - .5 * hold });

    // Swing the tail behind the movement, the way a kite tail follows.
    // Bounded softly to 24–66° so a diagonal approach never stands it up like a pin.
    const swing = 22 * (x - y) * look + live * (14 * trail) - 18 * settle;
    const angle = (45 + 21 * Math.tanh(swing / 21)) * Math.PI / 180;
    const length = 6.14 * (1 - .22 * hold + .4 * pop - .1 * settle);
    const start = r - .3 * hold;
    const c = Math.cos(angle), s = Math.sin(angle);
    set(handle, { d: `M${gx + c * (start + length)} ${gy + s * (start + length)}L${gx + c * start} ${gy + s * start}` });
  };
};

// The door swings on its left post and the roof lifts to see who is coming.
export const House: Drawing = root => {
  const door = path(root, "");
  const walls = path(root, "");
  const period = 2.2;

  return ({ near, x, y, over, hold: pressure, t, click }) => {
    const { hold, pop, settle, play } = gesture(pressure, click);
    const live = over * play;
    const beat = lap(t, period);
    const look = play * (1 - .5 * over);
    const swing = live * (pulse(beat, 0, .4, .95) - .45 * pulse(beat, .8, 1.15, 1.6) + .3 * pulse(beat, 1.6, 1.9, 2.2));
    const rise = live * pulse(beat, .25, .7, 1.35);
    const eave = live * (pulse(beat, .7, 1.05, 1.55) - .7 * pulse(beat, 1.3, 1.65, 2.2));
    const hop = pulse(click, .14, .3, .58) * (1 - pressure);

    const peakX = 1.8 * x * look + .6 * live * wave(t, period, .1);
    const peakY = (-1.5 * near + .7 * y) * look - 1.9 * rise + 2 * hold - 2.2 * hop + .6 * settle;
    const eaveY = 1.3 * hold + 1.1 * eave - .9 * hop + .5 * settle;
    const spread = .55 * hold;
    set(walls, {
      d: `M${3 - spread} ${10 + eaveY}a2 2 0 0 1 .709-1.528L${10.709 + peakX} ${2.472 + peakY}a2 2 0 0 1 2.582 0`
        + `L${20.291 + spread} ${8.472 + eaveY}a2 2 0 0 1 .709 1.528V19a2 2 0 0 1-2 2H${5 - spread}a2 2 0 0 1-2-2z`,
    });

    // The left post is the hinge. The right post edges ajar, then flies wide.
    const width = 6 - 2.2 * near * look - 2.6 * swing - 1.8 * hold + 1.3 * pop;
    const top = 12 + .5 * near * look + 2.4 * hold - 1.8 * pop + .5 * settle;
    set(door, { d: `M${9 + width} 21V${top + 1}a1 1 0 0 0-1-1H10a1 1 0 0 0-1 1V21` });
  };
};

// Heart lobes leap one after the other. The point tucks up so it never hopes
// too loudly, and a liked message rests plump and still.
export const Heart: Drawing = root => {
  const outline = path(root, "");
  const period = 1.5;

  return ({ near, x, y, over, open, hold: pressure, t, click }) => {
    const { hold, pop, settle, play } = gesture(pressure, click);
    const live = over * play * (1 - open);
    const beat = lap(t, period);
    const look = play * (1 - .5 * over);
    const burstR = (1 - pressure) * pulse(click, .08, .25, .6);
    const leftLeap = live * pulse(beat, 0, .2, .6) + .2 * live * wave(t, period / 2, .25);
    const rightLeap = live * pulse(beat, .2, .42, .85);
    const tuck = live * pulse(beat, .55, .9, 1.5);
    const left = .22 * near * Math.max(0, -x) * look + .2 * leftLeap - .14 * hold + .2 * pop + .07 * open - .05 * settle;
    const right = .22 * near * Math.max(0, x) * look + .2 * rightLeap - .14 * hold + .2 * burstR + .07 * open - .05 * settle;
    const liftL = 1.4 * leftLeap, liftR = 1.4 * rightLeap;
    const cleft = 1.6 * hold + .5 * live * pulse(beat, .1, .3, .55);
    const tipX = 1.4 * x * near * look;
    const tipY = -1.6 * tuck - 1.8 * hold + 1.1 * burstR - .5 * open + 1.2 * y * look;

    // Lobes lift from their outer shoulders so the cleft stays one smooth dip.
    const L = (px: number, py: number) => `${12 + (px - 12) * (1 + .6 * left)} ${15 + (py - 15) * (1 + left) - liftL * clamp((12 - px) / 5)}`;
    const R = (px: number, py: number) => `${12 + (px - 12) * (1 + .6 * right)} ${15 + (py - 15) * (1 + right) - liftR * clamp((px - 12) / 5)}`;
    const T = (px: number, py: number) => `${px + tipX} ${py + tipY}`;
    const lc = L(11.591, 5.824).split(" "), rc = R(12.409, 5.824).split(" ");
    set(outline, {
      d: `M${L(2, 9.5)}A${5.5 * (1 + left)} ${5.5 * (1 + left)} 0 0 1 ${lc[0]} ${+lc[1] + cleft}`
        + `A.56 .56 0 0 0 ${rc[0]} ${+rc[1] + cleft}A${5.49 * (1 + right)} ${5.49 * (1 + right)} 0 0 1 ${R(22, 9.5)}`
        + `C${R(22, 11.79)} ${R(20.5, 13.5)} ${R(19, 15)}L${T(13.508, 20.313)}A2 2 0 0 1 ${T(10.508, 20.332)}`
        + `L${L(5, 15)}C${L(3.5, 13.5)} ${L(2, 11.8)} ${L(2, 9.5)}`,
    });
  };
};

// Unit directions of the five tips and the five inner corners, clockwise from the top.
const tipDirections = [0, 1, 2, 3, 4].map(i => [Math.sin(i * 1.2566), -Math.cos(i * 1.2566)]);
const cornerDirections = [0, 1, 2, 3, 4].map(i => [Math.sin(i * 1.2566 + .6283), -Math.cos(i * 1.2566 + .6283)]);
// Each rounded tip and corner keeps its own arc while the group moves.
const starTips = [[11.525, 2.295, 12.475, 2.295], [21.546, 8.89, 21.84, 9.794], [18.375, 20.45, 17.604, 21.01],
  [6.396, 21.01, 5.626, 20.45], [2.16, 9.795, 2.454, 8.889]];
const starCorners = [[14.785, 6.974, 16.38, 8.134], [18.104, 13.432, 17.493, 15.31], [12.986, 18.582, 11.013, 18.582],
  [6.507, 15.311, 5.896, 13.432], [7.619, 8.134, 9.216, 6.974]];

// Star stands up very straight to be picked: top point first, arms late,
// then it drops back onto splayed heels.
export const Star: Drawing = root => {
  const outline = path(root, "");
  const period = 1.9;

  return ({ x, y, over, open, hold: pressure, t, click }) => {
    const { hold, pop, settle, play } = gesture(pressure, click);
    const live = over * play * (1 - open);
    const beat = lap(t, period);
    const look = play * (1 - .5 * over);
    const tall = live * (pulse(beat, 0, .35, .95) + .25 * wave(t, period / 2, .75) + .25);
    const arms = live * pulse(beat, .25, .6, 1.25);
    const drop = live * pulse(beat, .9, 1.25, 1.9);
    const reach = (1 - pressure) * pulse(click, .1, .3, .7);
    const lean = [x * look, y * look];

    const offsets = tipDirections.map(([dx, dy], i) => {
      const toward = 2.6 * (dx * lean[0] + dy * lean[1]);
      let extend = Math.max(-1, toward) - 1.05 * hold + (i === 0 ? 1.8 * tall + 2 * pop + 1.1 * open : 1.1 * reach);
      if (i === 0) extend -= .5 * settle;
      let ox = dx * extend, oy = dy * extend;
      if (i === 1 || i === 4) oy -= 1.6 * arms + .8 * open + .7 * reach;
      if (i === 2 || i === 3) ox += dx * 1.6 * drop;
      return [ox, oy + .8 * drop + .7 * tall - .5 * hold];
    });
    // Corners push out only a little and sink with the tips, so every valley stays open.
    const corners = cornerDirections.map(([dx, dy]) => [dx * (.3 * hold - .3 * pop), dy * (.3 * hold - .3 * pop) + .4 * drop + .5 * tall - .5 * hold]);
    const at = (p: number[], o: number[], k: number) => `${p[k] + o[0]} ${p[k + 1] + o[1]}`;
    let d = "";
    for (let i = 0; i < 5; i++) {
      d += `${i ? "L" : "M"}${at(starTips[i], offsets[i], 0)}A.53 .53 0 0 1 ${at(starTips[i], offsets[i], 2)}`;
      d += `L${at(starCorners[i], corners[i], 0)}A2.12 2.12 0 0 0 ${at(starCorners[i], corners[i], 2)}`;
    }
    set(outline, { d: d + "z" });
  };
};

// The ribbon slips down to check its place, tails kicking apart behind it,
// then hitches up past its place and is still settling as the next slip starts.
export const Bookmark: Drawing = root => {
  const ribbon = path(root, "");
  const period = 2.3;

  return ({ near, x, y, over, open, hold: pressure, t, click }) => {
    const { hold, pop, settle, play } = gesture(pressure, click);
    const live = over * play * (1 - open);
    const beat = lap(t, period);
    const look = play * (1 - .5 * over);
    const slip = live * (ramp(beat, 0, .45) - ramp(beat, 1.2, 1.8));
    const kick = live * pulse(beat, .3, .6, 1.05);
    const close = live * pulse(beat, .85, 1.3, 1.9);
    // Both run over the seam, so the tails are still closing when the hem drops again.
    const hitch = live * across(beat, period, 1.6, 2.05, 2.55);
    const flutter = live * across(beat, period, 1.8, 2.2, 2.65);
    const flick = (1 - pressure) * pulse(click, .06, .24, .62);
    const lift = -1.6 * pop + .4 * settle;
    // From above, the hem hitches up toward the pointer and the fork draws tight.
    const above = Math.max(0, -y) * look;
    const curious = near * look;
    const sway = 2.2 * x * look;
    const drop = 1.6 * slip - 1.2 * hitch + 1.3 * hold + .8 * open + lift + .6 * Math.max(0, y) * look - 1.7 * above + .3 * curious;
    const spread = 1.3 * kick - .7 * close + .9 * flutter + 1.4 * flick - .5 * open - .5 * above + .3 * curious;
    const notch = -1.3 * kick + .7 * close - .7 * flutter - 2.6 * hold - 1.5 * open + .8 * settle - 1.1 * above;
    const rx = sway + spread, lx = sway - spread;
    set(ribbon, {
      d: `M17 ${3 + lift}A2 2 0 0 1 19 ${5 + lift}L${19 + rx} ${20 + drop}A1 1 0 0 1 ${17.504 + rx} ${20.868 + drop}`
        + `L${12.992 + sway} ${18.29 + drop + notch}A2 2 0 0 0 ${11.008 + sway} ${18.29 + drop + notch}`
        + `L${6.496 + lx} ${20.868 + drop}A1 1 0 0 1 ${5 + lx} ${20 + drop}L5 ${5 + lift}A2 2 0 0 1 7 ${3 + lift}z`,
    });
  };
};

function shoulders(base: number, left: number, right: number, width = 0) {
  return `M${base + 7 + width} 21V${19 - right}A4 4 0 0 0 ${base + 3 + width} ${15 - right}L${base - 3 - width} ${15 - left}`
    + `A4 4 0 0 0 ${base - 7 - width} ${19 - left}V21`;
}

// The clerk tips its head one way, then the other, shoulders rising late on
// the far side while the name comes, then one crisp nod.
export const User: Drawing = root => {
  const body = path(root, "");
  const head = part(root, "circle", { cx: 12, cy: 7, r: 4 });
  const period = 2;

  return ({ near, x, y, over, hold: pressure, t, click }) => {
    const { hold, pop, settle, play } = gesture(pressure, click);
    const live = over * play;
    const look = play * (1 - .5 * over);
    const tip = live * wave(t, period);
    const late = live * wave(t, period, -.1);
    const nod = (1 - pressure) * pulse(click, .45, .62, .9);
    set(head, {
      cx: 12 + 2 * x * near * look - 1.6 * tip,
      cy: 7 + 1.3 * y * near * look + .5 * live * Math.abs(tip) + 2.3 * hold - 2 * pop + 1.2 * nod,
    });
    const right = 1.4 * Math.max(0, late) + 1.6 * hold - .8 * pop;
    const left = 1.4 * Math.max(0, -late) + 1.6 * hold - .8 * pop;
    set(body, { d: shoulders(12, left, right, .7 * pop + .2 * settle) });
  };
};

// The clerk behind leans out to see the door and the one in front leans the
// same way by accident. Both slide back, the back one always a moment late.
export const Users: Drawing = root => {
  const front = path(root, "");
  const backHead = path(root, "");
  const backBody = path(root, "");
  const head = part(root, "circle", { cx: 9, cy: 7, r: 4 });
  const period = 2.4;

  return ({ near, x, y, over, hold: pressure, t, click }) => {
    const { hold, pop, settle, play } = gesture(pressure, click);
    const live = over * play;
    const beat = lap(t, period);
    const look = play * (1 - .5 * over);
    const peek = live * (pulse(beat, 0, .45, 1.6) + .4 * pulse(beat, 1.5, 1.9, 2.4));
    const cover = live * (pulse(beat, .3, .7, 1.4) - .4 * pulse(beat, 1.3, 1.65, 2.1));
    const step = (1 - pressure) * pulse(click, .04, .22, .64);
    const backX = (1.8 * x + .5 * near * (1 - over)) * look + 1.8 * peek - 1.3 * hold + 2 * step - .5 * settle;
    const backY = .8 * y * look - .7 * peek + .5 * hold - .4 * step;
    set(backHead, { d: `M${16 + backX} ${3.128 + backY}a4 4 0 0 1 0 7.744` });
    set(backBody, { d: `M${22 + .6 * backX} 21V${19 + backY}a4 4 0 0 0-3-3.87` });
    const lean = .9 * x * look + 1.3 * cover - 1.2 * pop + .3 * settle;
    set(head, { cx: 9 + lean, cy: 7 + .6 * y * look + .9 * hold - .4 * peek });
    // The shoulders lean with the head, feet stay planted on the stool.
    set(front, {
      d: `M16 21L${16 + .5 * lean} ${19 - .6 * hold}A4 4 0 0 0 ${12 + .5 * lean} ${15 - .6 * hold}H${6 + .5 * lean}`
        + `A4 4 0 0 0 ${2 + .5 * lean} ${19 - .6 * hold}L2 21`,
    });
  };
};

// Radius of a lid arc across the 19.876-wide eye for a given bulge.
function lid(bulge: number) {
  const b = Math.max(.08, bulge);
  return (b * b + 98.765) / (2 * b);
}

// Eye reads a postcard along a line, lids narrowing as the writing shrinks,
// then one slow blink and it looks straight back at you.
export const Eye: Drawing = root => {
  const lids = path(root, "");
  const pupil = part(root, "circle", { cx: 12, cy: 12, r: 3 });
  const period = 2.5;

  return ({ near, x, y, over, hold: pressure, t, click }) => {
    const { hold, pop, settle, play } = gesture(pressure, click);
    const live = over * play;
    const beat = lap(t, period);
    const look = play * (1 - .5 * over);
    // After the blink it looks straight at you, wide open, and is still turning
    // back to the start of the line when the next one begins.
    const glance = across(beat, period, 1.9, 2.3, 2.85);
    const read = -2 + 4 * ramp(beat, .05, 1.45) - 4 * ramp(beat, 1.65, 2.2) + 2 * glance;
    const narrow = ramp(beat, .1, 1.2) - ramp(beat, 1.55, 2.3);
    const blink = pulse(beat, 1.45, 1.7, 2);
    const lower = pulse(beat, 1.55, 1.85, 2.2);
    const shut = live * blink;
    const top = 6.65 + .9 * look * Math.max(0, -y) + .7 * near * look - live * (2.2 * narrow + 4.8 * blink - 1 * glance) - 4.3 * hold + 1.1 * pop - .4 * settle;
    const bottom = 6.65 - live * (1.6 * narrow + 3 * lower - .7 * glance) - 4.6 * hold + .8 * pop;
    const upper = lid(top), under = lid(bottom);
    set(lids, {
      d: `M2.062 12.348A1 1 0 0 1 2.062 11.652A${upper} ${upper} 0 0 1 21.938 11.652A1 1 0 0 1 21.938 12.348A${under} ${under} 0 0 1 2.062 12.348`,
    });
    const r = 3 - 1.5 * hold + .8 * pop - 2 * shut - .6 * live * narrow + .4 * live * glance;
    // The narrower the lids, the less room the pupil has to travel sideways.
    const room = 9.94 * Math.sqrt(clamp(1 - (r + 1.2) / Math.max(.1, Math.min(top, bottom))));
    const travel = 2.6 * x * look + 1.9 * read * live;
    set(pupil, {
      cx: 12 + room * Math.tanh(travel / Math.max(.1, room)),
      cy: 12 + 1.5 * y * look - 1.2 * pop + .3 * settle + .4 * live * (top - bottom) / 6,
      r,
    });
  };
};

// The slash stays across the eye. Behind it the pupil creeps along for a peek, ducks
// back, and the lids droop after it.
export const EyeOff: Drawing = root => {
  const upper = path(root, "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49");
  const pupil = path(root, "");
  const lower = path(root, "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143");
  const slash = path(root, "");
  const period = 2.4;

  return ({ near, x, y, over, hold: pressure, t, click }) => {
    const { hold, settle, play } = gesture(pressure, click);
    const live = over * play;
    const beat = lap(t, period);
    const look = play * (1 - .5 * over);
    // The next peek starts while the lids are still recovering from the last.
    const creep = live * across(beat, period, 1.75, 3.1, 3.75);
    const duck = live * pulse(beat, .95, 1.25, 1.75);
    // Lift the top lid cautiously on the way out, then blink a second
    // time as the pupil makes another attempt along the bar.
    const droop = live * (pulse(beat, 1.15, 1.52, 2.04) + .7 * across(beat, period, 1.99, 2.21, 2.55) - .75 * pulse(beat, .08, .54, 1.14));
    const bounce = (1 - pressure) * pulse(click, .05, .22, .6);
    // From the far side of the bar it cannot follow, so it slides up the slash
    // looking for a gap while the top lid lifts toward the pointer.
    const beyond = Math.max(0, (x - y) * .707) * look;
    // Along the slash toward the pointer, but never across it.
    const along = 1.9 * (x + y) * .707 * look - 1.6 * beyond - .5 * near * look - 3.2 * creep;
    const away = Math.max(0, (y - x) * .707) * 1.4 * look + 1.6 * duck;
    const size = 1 - .45 * hold + .12 * near * look;
    const cx = 12 + .707 * (along - away), cy = 12 + .707 * (along + away);
    set(pupil, { d: `M${cx + 2.084 * size} ${cy + 2.158 * size}A${3 * size} ${3 * size} 0 0 1 ${cx - 2.158 * size} ${cy - 2.084 * size}` });

    const pinch = 1.3 * hold - 1.2 * bounce + .3 * settle;
    pose(upper, { x: -.707 * pinch + .9 * beyond, y: .707 * pinch + 1.55 * droop + .5 * near * look - .9 * beyond });
    pose(lower, { x: .707 * pinch - .6 * droop, y: -.707 * pinch + .9 * droop });
    // One twang along the bar, fading in two swings.
    const twang = (1 - pressure) * Math.sin(click * Math.PI * 5) * (1 - ramp(click, .05, .8)) * ramp(click, 0, .04);
    const bow = 2.2 * twang;
    set(slash, { d: `M2 2Q${12 + bow} ${12 - bow} 22 22` });
  };
};

// The loop tugs up twice against its held feet, and the case gives a little
// rattle of relief after each tug.
export const Lock: Drawing = root => {
  const body = part(root, "rect", { width: 18, height: 11, x: 3, y: 11, rx: 2, ry: 2 });
  const loop = path(root, "");
  const period = 1.7;

  return ({ near, x, y, over, hold: pressure, t, click }) => {
    const { hold, pop, settle, play } = gesture(pressure, click);
    const live = over * play;
    const beat = lap(t, period);
    const look = play * (1 - .5 * over);
    const tug = live * (pulse(beat, 0, .18, .42) + pulse(beat, .55, .73, 1));
    const shake = live * (pulse(beat, .28, .38, .6) + pulse(beat, .85, .95, 1.2)) * Math.sin(beat * 2 * Math.PI / .16);
    const relief = live * pulse(beat, 1.1, 1.4, 1.7);
    const proud = (1 - pressure) * Math.sin((click - .3) * 2 * Math.PI / .2) * pulse(click, .3, .45, .85);
    const shift = 1.5 * x * look + 1.1 * shake + .9 * proud + .5 * live * wave(t, period / 2);
    const spread = .9 * hold;
    set(body, { x: 3 + shift - spread, width: 18 + 2 * spread, y: 11 + .9 * relief });
    const stretch = 2.2 * tug - (1.4 * near + .7 * y) * look - 2.4 * hold + 2.3 * pop - .5 * settle - 1.2 * relief;
    const arch = 5 * (1 - .4 * hold - .15 * near * look) + .6 * pop;
    const foot = 11 + .9 * relief;
    set(loop, { d: `M${7 + shift} ${foot}V${7 - stretch + .9 * relief}a5 ${arch} 0 0 1 10 0V${foot}` });
  };
};
