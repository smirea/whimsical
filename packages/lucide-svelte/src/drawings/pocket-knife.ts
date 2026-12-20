import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const PocketKnife: Drawing = root => {
  const saw = path(root, "");
  path(root, "M18 6h.01M6 18h.01");
  path(root, "M20.83 8.83a4 4 0 0 0-5.66-5.66l-12 12a4 4 0 1 0 5.66 5.66Z");
  const blade = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const work = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const flick = free * (pulse(click, 0, .19, .45) - .45 * pulse(click, .36, .56, .8) + .22 * pulse(click, .68, .8, 1));
    const rock = work * wave(t, 1.68);
    const open = work * wave(t, .84, -.15);
    const angle = -10 * near + 4 * x + 3 * y + 11 * open + 36 * hold - 13 * flick;
    pose(root, { turn: 4 * near + 10 * rock - 8 * hold + 6 * flick, x: .82 * x - near - .95 * flick, y: .78 * y });
    // Intersect the rotating inner edge with the straight side of the handle.
    const a = angle * Math.PI / 180;
    const joint = 5.66 / Math.max(.35, Math.cos(a) - Math.sin(a));
    set(blade, { d: `M18 ${6 + Math.min(12, joint)}V22a4 4 0 0 0 4-4V6` });
    pose(blade, { cx: 18, cy: 6, turn: angle });
    let previous = 3;
    let teeth = "M3 2v1";
    for (let i = 0; i < 5; i++) {
      const tip = (i % 2 ? 3 : 5) + (i === 4 ? 0 : work * wave(t, .84, -.13 * i));
      teeth += `C${previous} ${4 + i * 2} ${tip} ${4 + i * 2} ${tip} ${5 + i * 2}`;
      previous = tip;
    }
    set(saw, { d: teeth });
    pose(saw, { cx: 5, cy: 13, turn: 5 * near - 7 * rock + 21 * hold + 8 * flick });
  };
};

export const PointerOff: Drawing = root => {
  const tip = path(root, "M10 4.5V4a2 2 0 0 0-2.41-1.957");
  const knuckle = path(root, "M13.9 8.4a2 2 0 0 0-1.26-1.295");
  const fingers = path(root, "");
  path(root, "m7 15-1.8-1.8a2 2 0 0 0-2.79 2.86L6 19.7a7.74 7.74 0 0 0 6 2.3h2a8 8 0 0 0 5.657-2.343");
  const index = path(root, "");
  const slash = path(root, "M2 2 22 22");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const itch = over * (carryHover(hold, click) + free * ramp(click, .38, 1));
    const back = free * (pulse(click, 0, .21, .58) - .32 * pulse(click, .47, .68, 1));
    const float = itch * wave(t, 1.64);
    const wag = itch * wave(t, .82, .1);
    const creep = 1.15 * near + .65 * x - .33 * y + .85 * float;
    const wagAngle = 6 * wag - 4 * hold + 4 * back;
    pose(root, { x: .72 * x + .65 * wag - 1.6 * back, y: .88 * y - .32 * near - 1.1 * float + 1.9 * back + hold, turn: -4 * near + 2 * x });
    pose(slash, { turn: wagAngle });
    pose(tip, { x: .85 * creep + .45 * hold, y: -.58 * creep + .98 * hold, turn: 36 * hold + 12 * wag, cx: 9, cy: 4 });
    pose(knuckle, { x: .42 * wag + .85 * hold, y: -.45 * wag + .75 * hold });
    const reach = itch * wave(t, .82, -.11);
    const little = itch * wave(t, .82, -.31);
    set(fingers, { d: `M21.7 16.2A8 8 0 0 0 22 14V${11 - little}a2 2 0 1 0-4 0V${10 - reach - .7 * near}a2 2 0 0 0-3.63-1.158` });
    const stop = 6 + .58 * creep + 2 * hold;
    const offset = (12 - stop) * Math.tan(wagAngle * Math.PI / 180);
    set(index, { d: `M6 14Q${6 - creep - 2 * hold} 10 ${stop + offset} ${stop - offset}` });
  };
};

export const QuestionMark: Drawing = root => {
  const curl = path(root, "");
  const dot = path(root, "M12 20h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const fish = over * (carryHover(hold, click) + free * ramp(click, .35, 1));
    const hop = free * (pulse(click, 0, .2, .49) + .4 * pulse(click, .48, .65, .93));
    const tug = free * (pulse(click, 0, .15, .45) + .34 * pulse(click, .38, .58, .84));
    const sway = fish * wave(t, 1.92);
    const bob = fish * wave(t, .96, -.12);
    const bend = 1.3 * near + 1.45 * fish * wave(t, .96, .09) - 3.35 * hold + .8 * tug;
    // Leave a bend between the stem and the outside of the hook, even looking right.
    const tail = Math.min(12 + 1.35 * x + 1.7 * sway + .6 * hold, 14.1 + bend);
    const end = 15 + .7 * y - 2 * hold - 2.7 * tug;
    set(curl, { d: `M${tail} ${end}c0 -2.48 ${17 + bend - tail} ${12.01 - end} ${17 + bend - tail} ${8.5 - end}a${5 + bend} ${4.5 + .7 * near - 1.3 * hold} 0 0 0 ${-10 - 2 * bend} 0` });
    pose(curl, { cx: 12, cy: 8.5, turn: -8 * x - 12 * sway + 19 * hold, y: .72 * y - .72 * tug + 1.4 * hold });
    pose(dot, { x: 2.24 * x + 3.05 * fish * wave(t, 1.92, -.105), y: 1.25 * y + 1.22 * bob - 3.5 * hop - .8 * hold, sx: 1 + .28 * near + .45 * hop, cx: 12, cy: 20 });
  };
};

export const RadioOff: Drawing = root => {
  const mast = path(root, "M13.414 13.414a2 2 0 1 1-2.828-2.828");
  const inner = path(root, "");
  const outer = path(root, "");
  // Cut the left waves exactly at the mute line as their radii change.
  function arcs(node: SVGPathElement, radius: number, start: number, end: number, sweep: number) {
    const point = (angle: number) => {
      const radians = angle * Math.PI / 180;
      return `${12 + radius * Math.cos(radians)} ${12 + radius * Math.sin(radians)}`;
    };
    const arc = `A${radius} ${radius} 0 0 1`;
    set(node, { d: `M${point(start)}${arc} ${point(end)}M${point(sweep)}${arc} ${point(225)}` });
  }
  path(root, "M2 2 22 22");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const hum = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const peep = free * (pulse(click, 0, .19, .46) + .37 * pulse(click, .43, .61, .87));
    const echo = free * (pulse(click, .08, .31, .59) + .27 * pulse(click, .56, .72, 1));
    const beat = hum * wave(t, .57) * (.73 + .27 * wave(t, 1.71));
    const swell = hum * wave(t, .855, -.15);
    pose(root, { x: .8 * x, y: .8 * y, turn: 3 * x - 2 * y });
    pose(mast, { x: .63 * beat + .29 * near, y: .63 * beat + .29 * near, sx: 1 + .2 * beat - .2 * hold });
    const radius = 6 + .62 * near + .63 * beat - 1.63 * hold + .82 * peep;
    arcs(inner, radius, -44.94 - 9 * near + 11 * beat + 14 * hold, 3.18 + 10 * beat + 8 * peep - 12 * hold, 135.06 - 14 * beat + 17 * hold - 12 * peep);
    arcs(outer, 10 + .92 * near + .81 * swell - 1.98 * hold + 1.25 * echo, -44.96 + 12 * swell + 8 * hold - 12 * echo, 21.43 + 6 * swell - 15 * hold, 135.04 + 13 * swell + 21 * hold - 12 * echo);
  };
};

// Walk each torn edge in its own direction. Offset the corners as well as
// the teeth so the side seams follow the billowing paper.
function paper(root: SVGGElement) {
  const sheet = path(root, "");
  return (top: number, bottom: number, curl: number, flutter: number, phase: number) => {
    let d = "";
    for (const sign of [1, -1]) {
      const start = sign === 1 ? top : bottom;
      const line = 12 - 9 * sign;
      const lift = (i: number) => flutter * (sign === 1 ? .46 : 1) * Math.sin(phase - i * .83);
      const left = 12 - 8 * sign + start;
      d += `${sign === 1 ? "M" : "Q" + (20 - curl) + " 12 "}${left} ${line + lift(0)}a1 1 0 0 1 ${sign} ${-sign}q${.39 * sign} 0 ${.7 * sign} ${.2 * sign}`;
      for (let i = 1; i <= 6; i++) {
        const rise = (i % 2 ? 1 : -1) * sign;
        d += `l${sign * (14 / 6 - 1.4)} ${.6 * rise + lift(i) - lift(i - 1)}`;
        d += i === 6 ? `q${.31 * sign} ${.2 * rise} ${.7 * sign} ${.2 * rise}` : `q${.7 * sign} ${.45 * rise} ${1.4 * sign} 0`;
      }
      d += `a1 1 0 0 1 ${sign} ${sign}`;
    }
    set(sheet, { d: d + `Q${4 - curl} 12 ${4 + top} ${3 + .46 * flutter * Math.sin(phase)}Z` });
  };
}

export const ReceiptCent: Drawing = root => {
  const coin = part(root, "g");
  const bar = path(coin, "M12 7v10");
  const crescent = path(coin, "M14.828 14.829a4 4 0 0 1-5.656 0 4 4 0 0 1 0-5.657 4 4 0 0 1 5.656 0");
  const edge = paper(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const watch = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const spin = free * (pulse(click, 0, .23, .53) - .33 * pulse(click, .45, .66, 1));
    const roll = watch * wave(t, 1.96);
    const tick = watch * wave(t, .98, -.15);
    const drift = watch * wave(t, 1.96, .25);
    pose(root, { x: .76 * x, y: .82 * y + .64 * tick, turn: -5 * near + 4 * x + 7 * roll + 10 * hold + 8 * spin });
    edge(1.8 * hold + .8 * roll, 1.8 * hold - .8 * roll, 2 * hold, 1.12 * watch, t * Math.PI / .49 + Math.PI);
    pose(coin, { x: .43 * x + .74 * roll, y: .26 * y + .35 * drift, turn: 7 * near + 9 * drift + 33 * spin - 18 * hold });
    pose(crescent, { turn: 4 * near + 4 * y + 6 * roll - 8 * hold });
    pose(bar, { turn: 11 * tick - 6 * hold, sx: 1, sy: 1 + .055 * tick + .025 * near - .07 * spin });
  };
};

export const ReceiptEuro: Drawing = root => {
  const euro = part(root, "g");
  path(euro, "M15.828 14.829a4 4 0 0 1-5.656 0 4 4 0 0 1 0-5.657 4 4 0 0 1 5.656 0");
  const bar = path(euro, "");
  const edge = paper(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const wind = over * (carryHover(hold, click) + free * ramp(click, .34, 1));
    const snap = free * (pulse(click, 0, .18, .39) - .58 * pulse(click, .32, .52, .72) + .24 * pulse(click, .63, .76, 1));
    const flap = wind * wave(t, .88);
    const sway = wind * wave(t, 1.76, -.13);
    const hem = free * (1.55 * near + .85 * x) + 2.3 * flap - 4 * snap;
    pose(root, { x: .83 * x, y: .9 * y + .7 * sway, turn: -4 * x + 4 * sway - 5 * snap, sx: 1 + .1 * hold, sy: 1 + .08 * hold });
    edge(-.25 * hem, hem, .46 * flap, .74 * free * near + 1.1 * wind + .95 * snap, 2.4 + 2.6 * sway - 3 * snap);
    pose(euro, { x: .19 * hem + .57 * sway, y: .42 * y + .45 * flap, turn: 11 * sway - 8 * hold + 11 * snap });
    const slide = wind * wave(t, .88, .21);
    set(bar, { d: `M${8 + .68 * slide - .55 * hold} 12H${13 + 1.5 * slide + .85 * near + hold + snap}` });
  };
};

export const RectangleGoggles: Drawing = root => {
  const mask = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const peer = over * (carryHover(hold, click) + free * ramp(click, .38, 1));
    const clear = free * (pulse(click, 0, .2, .48) + .31 * pulse(click, .46, .64, .96));
    const tilt = peer * wave(t, 1.8);
    const wrinkle = peer * wave(t, .9, -.14);
    const half = 6 + .8 * near + .9 * wrinkle - 3.05 * hold + 1.96 * clear;
    const bridge = 12 + 1.7 * x + 1.95 * peer * wave(t, 1.8, -.1);
    const nose = 12 + half - 2.93 - 2 * near + (1.12 + 2 * near) * hold - 1.45 * wrinkle - clear;
    const w = 10 - .85 * near + 1.25 * hold + 2.25 * clear;
    pose(root, { x: .95 * x, y: .86 * y + .62 * wrinkle, turn: 6 * x + 15 * tilt - 6 * clear });
    set(mask, { d: `M${10 + w} ${12 - half}a2 2 0 0 1 2 2v${2 * half - 4}a2 2 0 0 1-2 2H${bridge + 4}a2 2 0 0 1-1.6-.8L${bridge + .8} ${nose}a1 1 0 0 0-1.6 0L${bridge - 2.4} ${11.2 + half}a2 2 0 0 1-1.6.8H${14 - w}a2 2 0 0 1-2-2V${14 - half}a2 2 0 0 1 2-2Z` });
  };
};

export const RectangleVertical: Drawing = root => {
  const door = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const creak = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const swing = free * (1 - .48 * hold) * (pulse(click, 0, .23, .57) - .38 * pulse(click, .48, .68, 1));
    const arc = creak * wave(t, 2.12, -.12);
    const drag = creak * wave(t, 2.12, -.29);
    const latch = 19 - 3.1 * near + 1.55 * x - 4.1 * arc - 4.78 * hold + 4.65 * swing;
    const skew = 1.55 * near + 1.35 * y + 2.35 * drag - 2.5 * swing;
    const inset = 1.5 * hold + .75 * arc;
    pose(root, { x: .68 * x + .94 * near + .78 * arc + 1.5 * hold - 1.88 * swing, y: .6 * y - .55 * skew });
    const top = (skew + inset) / (latch - 5);
    const bottom = (skew - inset) / (latch - 5);
    set(door, { d: `M5 4Q5 2 7 ${2 + 2 * top}L${latch - 2} ${2 + skew + inset - 2 * top}q2 ${2 * top} 2 ${2 + 2 * top}V${20 + skew - inset}q0 2-2 ${2 - 2 * bottom}L7 ${22 + 2 * bottom}Q5 22 5 20Z` });
  };
};

export const RobotArm: Drawing = root => {
  const supports = path(root, "");
  const boom = part(root, "g");
  const upper = path(boom, "m14 7 1.75-3.767a.5.5 0 0 1 .662-.172L20 5.005");
  const lower = path(boom, "m20 8.998-3.588 1.944a.5.5 0 0 1-.662-.172L14 7");
  const reach = path(boom, "");
  path(root, "M3.486 21h10");
  const joint = part(root, "circle", { cx: 6, cy: 7, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const tend = over * (carryHover(hold, click) + free * ramp(click, .37, 1));
    const snap = free * (pulse(click, 0, .16, .47) + .36 * pulse(click, .45, .61, .89));
    const lift = free * (pulse(click, 0, .24, .56) - .25 * pulse(click, .48, .68, 1));
    const fold = tend * wave(t, 1.86);
    const extend = tend * wave(t, 1.86, -.23);
    const pinch = tend * wave(t, .93, -.09);
    const dx = 1.65 * near + .98 * x * (1 - .68 * hold) + 2.15 * fold - 1.42 * hold + 1.5 * lift;
    const dy = 1.13 * near + .8 * y * (1 - .66 * hold) + 1.55 * extend + 1.12 * hold - 1.3 * lift;
    const slide = .6 * x + 1.55 * extend - 1.04 * hold + .64 * lift;
    const bite = 8 * near + 6 * pinch + 4 * hold - 22 * snap;
    pose(joint, { x: dx, y: dy });
    // Both struts stop on the elbow bearing, leaving its centre clear.
    const left = Math.atan2(1 + dx, 14 - dy) - Math.atan2(1, 14) + Math.PI / 6;
    const right = Math.atan2(6 - dx, 14 - dy) - Math.atan2(6, 14) + Math.asin(.75);
    set(supports, { d: `M5 21L${6 + dx - 2 * Math.sin(left)} ${7 + dy + 2 * Math.cos(left)}M12 21L${6 + dx + 2 * Math.sin(right)} ${7 + dy + 2 * Math.cos(right)}` });
    pose(boom, { cx: 6, cy: 7, x: dx, y: dy, turn: 8 * near + 9 * y * (1 - .8 * hold) + 17 * fold + 19 * hold - 12 * lift });
    set(reach, { d: `M8 7H${14 + slide}` });
    pose(upper, { cx: 14, cy: 7, x: slide, turn: bite });
    pose(lower, { cx: 14, cy: 7, x: slide, turn: -bite });
  };
};

export const RockingChair: Drawing = root => {
  path(root, "m15 13 3.708 7.416M3 19a15 15 0 0 0 18 0M9 13l-3.708 7.416");
  const seat = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const lull = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const roll = free * (pulse(click, 0, .24, .58) - .46 * pulse(click, .47, .71, 1));
    const flex = free * (pulse(click, .06, .32, .63) - .38 * pulse(click, .55, .77, 1));
    const rock = lull * (wave(t, 2.08) + .065 * wave(t, 1.04));
    const sway = lull * wave(t, 2.08, -.115);
    const angle = -7 * near + 4 * x + 13 * rock + 24 * hold - 10 * roll;
    // The runner is a circular arc of radius 15. Its centre travels with the roll.
    pose(root, { cx: 12, cy: 7, turn: angle, x: Math.PI / 12 * angle + .38 * x + 1.6 * near, y: .73 * y });
    const give = 2.35 * near + 3.8 * (sway - rock) - .78 * hold + 2.4 * roll - 1.7 * flex;
    set(seat, { d: `M${3 + give} ${2 + .72 * y + 1.35 * sway + 1.4 * hold}L6.21 11.633A2 2 0 0 0 8.109 13H${18 + .85 * sway + .7 * roll}` });
  };
};
