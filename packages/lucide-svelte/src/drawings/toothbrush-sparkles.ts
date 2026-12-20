import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .34, .94));
}

export const ToothbrushSparkles: Drawing = root => {
  const brush = part(root, "g");
  path(brush, "M14.586 11.414 22 4M15 11a8 8 0 0 1-.429.4");
  const tuft = path(brush, "");
  const stars = [[4, 7, 2], [9, 3, 1], [20, 17, 2]].map(([cx, cy, r]) =>
    ({ cx, cy, r, ink: path(root, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const w = loop(over, hold, click);
    const flash = (1 - hold) * pulse(click, 0, .19, .51);
    const scrub = 1.45 * near + .5 * x - .45 * y + 1.72 * w * wave(t, .6) - 2.8 * hold - 2.6 * flash;
    const bend = w * wave(t, .3, .12) + .6 * near - 1.4 * hold;
    pose(brush, { x: -.71 * scrub, y: .71 * scrub, turn: -5 * near + 3 * x + 3 * y + 10 * flash + 8 * hold });
    set(tuft, { d: `M2 22l7-7c1.857-1.857 3.714-1.99 5.571-3.6L${12.586 - bend} 9.414
      a2 2 0 0 1 1.414-3.414a2 2 0 0 1 2-2a2 2 0 0 1 3.262-1.552L21.414 4.586` });
    stars.forEach(({ cx, cy, r, ink }, i) => {
      const gleam = w * wave(t, .9, -.29 * i) + (1 - hold) * pulse(click, .1 * (2 - i), .19 + .12 * (2 - i), .72 + .1 * (2 - i));
      const ray = r * (1 + .12 * near - .45 * hold + .38 * gleam) + (i === 2 ? 1.05 * flash : 0);
      set(ink, { d: `M${cx - ray} ${cy}h${2 * ray}M${cx} ${cy - ray}v${2 * ray}` });
      pose(ink, { cx, cy, turn: 16 * near + 19 * gleam,
        x: i === 2 ? .6 * flash : -1.38 * near - .42 * gleam, y: i === 2 ? 1.55 * flash : -.38 * near });
    });
  };
};

export const TouchpadOff: Drawing = root => {
  const pad = part(root, "g");
  const frame = path(pad, "");
  const buttons = path(pad, "");
  path(pad, "M2 2L22 22");
  return ({ near, x, y, over, hold, click, t }) => {
    const w = loop(over, hold, click);
    const tap = (1 - hold) * (pulse(click, 0, .16, .39) + .55 * pulse(click, .38, .54, .85));
    const beat = wave(t, .84) + .5 * wave(t, .42, -.15);
    const lift = 1.6 * near - .55 * y + w * 1.32 * beat - 2.4 * hold + 2 * tap;
    const foot = 12 - 2.6 * near + 1.5 * x + 2.4 * w * wave(t, 1.68) + 3 * hold - 1.8 * tap;
    const corner = 1.25 * near + 1.5 * w * wave(t, .84, -.17) - 2 * hold + 2.8 * tap;
    pose(pad, { turn: 4 * near + 3 * x - 6 * hold - 9 * tap + 3.7 * w * wave(t, .84, -.29), y: .52 * y - .41 * w * beat });
    set(frame, { d: `M20 20Q12 20 4 ${20 - corner}q-2 0-2-2V6a2 2 0 0 1 2-2M9.656 4H20a2 2 0 0 1 2 2v10.344` });
    const pivot = 14 - lift * .32;
    const joint = Math.min(foot + 1.5 * near, pivot - 1.8);
    const jointY = 14 - lift + .68 * lift * (joint - 2) / (pivot - 2);
    set(buttons, { d: `M2 ${14 - lift}L${pivot} ${pivot}M19.656 14H22M${foot} ${20 - corner * ((20 - foot) / 16) ** 2}L${joint} ${jointY}` });
  };
};

export const TowelRack: Drawing = root => {
  const towel = path(root, "");
  const rail = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const w = loop(over, hold, click);
    const flap = (1 - hold) * (pulse(click, 0, .19, .45) - .52 * pulse(click, .41, .62, .94));
    const wind = (1 - hold) * (-2.4 * near + 1.7 * x);
    const bow = wind + 3.5 * w * wave(t, 2.2, .035) + 3 * flap;
    const hem = wind + 3.52 * w * wave(t, 2.2, -.135) + 5 * flap;
    const lift = (1 - hold) * (1.5 * near - .7 * y) + 1.48 * w * wave(t, 1.1, -.095) + 3.7 * Math.abs(flap) - hold;
    const tip = 2.08 * w * wave(t, 2.2, -.265) - 1.4 * flap;
    const bob = 1.95 * w * wave(t, 1.1, .03) + .9 * near + .4 * y - 1.8 * hold;
    // Join the shorter fold to a point on the front fold's cubic.
    const u = .882328;
    const seam = 3 * (1 - u) * u ** 2 * bow + u ** 3 * hem;
    const back = 18 - lift * u ** 3;
    set(rail, { d: `M2 ${7 - bob}L9 7M20 7l2 ${bob}` });
    set(towel, { d: `M6.5 3h11A2.5 2.5 0 0 1 20 5.5V7
      C20 11 ${20 + bow} 14 ${20 + hem} ${20 - lift - tip}
      q0 1-1 1l-9 ${tip}q-1 0-1-1
      C${9 + bow} 14 9 11 9 7V5.5a2.5 2.5 0 0 0-5 0V7
      C4 11 ${4 + bow} 14 ${4 + seam} ${back - 1}
      q0 1 1 1h4` });
  };
};

export const TowerControl: Drawing = root => {
  const legs = path(root, "");
  const cab = part(root, "g");
  path(cab, "M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z");
  const panes = path(cab, "");
  const aerial = path(cab, "M12 6V2M13 2h-2");
  return ({ near, x, y, over, hold, click, t }) => {
    const w = loop(over, hold, click);
    const ping = (1 - hold) * (pulse(click, 0, .17, .4) - .65 * pulse(click, .35, .53, .8));
    const scan = -1.55 * near + 1.15 * x + 2.1 * w * wave(t, 2.36, -.1) + 1.6 * hold + 1.8 * ping;
    const drop = .74 * y + 3.8 * hold - 1.25 * Math.abs(ping) + .8 * w * wave(t, 1.18);
    const brace = 1.45 * near + w * wave(t, 1.18, -.15) + 1.9 * hold + .85 * ping;
    pose(cab, { x: scan, y: drop });
    set(legs, { d: `M${8 - brace} 22L${8 + scan} ${13 + drop}M${16 + brace} 22L${16 + scan} ${13 + drop}` });
    const look = 1.36 * Math.tanh(scan * .65);
    set(panes, { d: `M${9 + look} 6l${1 - look * .42} 7M${15 + look} 6l${-1 - look * .42} 7` });
    pose(aerial, { cy: 6, turn: -11 * near + 8 * x + 34 * w * wave(t, 2.36, .12) + 17 * hold + 53 * ping });
  };
};

export const ToyBrick: Drawing = root => {
  const block = part(root, "rect", { x: 3, width: 18, rx: 1 });
  const studs = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, hold, click, t }) => {
    const w = loop(over, hold, click);
    const pop = (1 - hold) * pulse(click, 0, .2, .5);
    const step = w * wave(t, 1.72);
    const top = 8 + 1.25 * near + .64 * y + 1.55 * hold - 1.35 * pop + .86 * w * wave(t, .86);
    pose(root, { turn: -6 * near + 3 * x + 8 * step + 7 * hold + 10 * pop, x: 1.65 * step + .68 * x,
      y: -1.4 * Math.abs(step) - .82 * pop });
    set(block, { y: top, height: 20 - top });
    studs.forEach((stud, i) => {
      const side = 2 * i - 1;
      const reach = side * w * wave(t, .86, -.21);
      const snap = (1 - hold) * pulse(click, i * .12, .16 + i * .14, .62 + i * .12);
      const h = 3 + (1 - hold) * (1.45 * near + .86 * side * x) + 1.75 * reach - .68 * hold + 2.2 * snap;
      const lean = side * (1.15 * near + .9 * reach - 1.4 * hold - 2.1 * snap);
      set(stud, { d: `M${5 + 9 * i} ${top}l${lean} ${-h}a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1l${-lean} ${h}` });
    });
  };
};

export const TrafficCone: Drawing = root => {
  path(root, "M16.923 14.049 21.403 16.089a1 1 0 0 1 .001 1.831l-8.574 3.9a2 2 0 0 1-1.66 0l-8.574-3.91a1 1 0 0 1 0-1.83l4.484-2.04");
  const cone = path(root, "");
  const bands = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const w = loop(over, hold, click);
    const bow = (1 - hold) * (pulse(click, 0, .21, .48) - .44 * pulse(click, .45, .63, .93));
    const tip = (1 - hold) * (2.65 * near + 1.55 * x) + 3.6 * w * wave(t, 2.04) - 7.8 * bow;
    const squat = 2.65 * hold + 1.35 * Math.abs(bow) + .68 * y + .78 * w * wave(t, 1.02, -.15);
    pose(root, { turn: 5 * near + 2 * x + 8 * w * wave(t, 2.04, -.15) - 8 * hold - 14 * bow });
    set(cone, { d: `M16.949 14.14a5 2.5 0 1 1-9.9 0L${10.063 + tip} ${3.5 + squat}a2 2 0 0 1 3.874 0z` });
    const slide = w * wave(t, 1.02, .14);
    const upper = .7115 + .083 * slide - .03 * hold;
    const lower = .2983 + .09 * slide - .045 * hold;
    const stripe = (u: number, depth: number) => {
      const edge = 4.95 - 3.013 * u;
      return `M${12 + tip * u - edge} ${14.14 - (10.64 - squat) * u}a5 ${depth} 0 0 0 ${edge * 2} 0`;
    };
    set(bands, { d: stripe(upper, 2.5 + .9 * slide) + stripe(lower, 2.5 - .7 * slide) });
  };
};

export const TramFront: Drawing = root => {
  const car = part(root, "g");
  const shell = part(car, "rect", { x: 4, width: 16, rx: 2 });
  const glass = path(car, "");
  const wheels = path(car, "");
  const lights = [8, 16].map(cx => path(car, `M${cx} 15h.01`));
  return ({ near, x, y, over, hold, click, t }) => {
    const w = loop(over, hold, click);
    const flash = (1 - hold) * (pulse(click, 0, .18, .41) + .58 * pulse(click, .36, .53, .85));
    const sway = w * wave(t, 2.16);
    const clack = w * wave(t, .54, -.1);
    const roof = 3 + near + .55 * y + 2.4 * hold - 1.65 * flash;
    const sill = 11 + .24 * near + .4 * y + 1.2 * hold - 1.55 * flash + .68 * w * wave(t, 1.08, .1);
    const floor = 19 + 1.35 * hold - .95 * flash;
    pose(car, { turn: -5.8 * near + 3 * x + 8.4 * sway + 6 * hold + 9 * flash, x: .8 * x + 1.38 * sway, y: -.7 * clack - .65 * near });
    set(shell, { y: roof, height: floor - roof });
    set(glass, { d: `M4 ${sill}H20M${12 + 2.6 * sway + 1.4 * x} ${roof}L${12 + 1.3 * x + 1.85 * near + 1.3 * sway - 2 * hold} ${sill}` });
    set(wheels, { d: `M8 ${floor}L${6 + 1.45 * clack} ${22 + .7 * clack}M16 ${floor}L${18 + 1.45 * clack} ${22 - .7 * clack}` });
    lights.forEach((light, i) => {
      const wink = (2 * i - 1) * (.46 * near * (1 - over) * (1 - hold) + .48 * w * wave(t, 1.08, .2));
      pose(light, { cx: 8 + i * 8, cy: 15, y: (sill + floor) / 2 - 15, sx: 1 + .23 * near + wink + .74 * flash - .39 * hold });
    });
  };
};

export const TriangleDashed: Drawing = root => {
  const swarm = [
    "M10.17 4.193a2 2 0 0 1 3.666.013", "m15.874 7.743 1 1.732", "m18.849 12.952 1 1.732",
    "M21.824 18.18a2 2 0 0 1-1.835 2.824", "M14 21h2", "M8 21h2",
    "M4.024 21a2 2 0 0 1-1.839-2.839", "m5.136 12.952-1 1.732", "m8.102 7.743-1 1.732",
  ].map(d => path(root, d));
  return ({ near, x, y, over, hold, click, t }) => {
    const w = loop(over, hold, click);
    const burst = (1 - hold) * pulse(click, 0, .2, .55);
    pose(root, { turn: 9 * near + 3 * x - 13 * hold - 11 * burst + 7 * w * wave(t, 2.25), cy: 14.8, x: .68 * x, y: .65 * y - burst });
    swarm.forEach((bug, i) => {
      const angle = i * 2 * Math.PI / 9;
      const fly = w * wave(t, 1.125, -i / 9);
      const echo = (1 - hold) * pulse(click, .24 + .025 * i, .43 + .025 * i, .78 + .024 * i);
      const drift = (i % 3 === 0 ? 1 : .74) * (.78 * near + 1.55 * fly - 2.18 * hold + 2 * burst - 1.35 * echo);
      const chase = 1.22 * w * wave(t, 2.25, -i / 9) + .7 * echo;
      set(bug, { transform: `translate(${Math.sin(angle) * drift + Math.cos(angle) * chase} ${-Math.cos(angle) * drift + Math.sin(angle) * chase})` });
    });
  };
};

export const TruckElectric: Drawing = root => {
  const chassis = path(root, "");
  const cab = path(root, "");
  const spark = path(root, "M4 3 2.15 5.15a.495.495 0 0 0 .35.86h2.15a.47.47 0 0 1 .35.86L3 9.02");
  const tires = [7, 17].map(cx => part(root, "circle", { cx, cy: 19, r: 2 }));
  return ({ near, x, y, over, hold, click, t }) => {
    const w = loop(over, hold, click);
    const zip = (1 - hold) * (pulse(click, 0, .17, .39) - .46 * pulse(click, .35, .52, .84));
    const glide = 1.42 * w * wave(t, 2.32, -.07);
    const roll = w * wave(t, .58);
    const sip = w * wave(t, 1.16, .21);
    const bed = .85 * near + .48 * y - .66 * roll + 2.25 * hold - 1.75 * zip;
    const nose = .88 * near + .5 * x + glide - 1.12 * hold + .55 * zip;
    pose(root, { x: .8 * near + .61 * x + glide - 1.6 * hold, y: .5 * y - .6 * near + .43 * roll, turn: -3.6 * near + 2.7 * sip + 4 * hold + 4.2 * zip });
    const frontRoll = w * wave(t, .58, .24);
    const rear = .74 * roll;
    const front = .74 * frontRoll;
    set(chassis, { d: `M14 19V${7 + bed}q0-2-2-2H9M${15 + front} 19H${9 + rear}M2 ${13 + bed * .45}V18a1 1 0 0 0 1 1H${5 + rear}` });
    set(cab, { d: `M${19 + front} 19H${21 + nose * .4}a1 1 0 0 0 1-1V${14.35 + bed * .53}q0-.35-.22-.62L${18.3 + nose} ${9.38 + bed}q-.3-.38-.78-.38H14` });
    pose(spark, { cx: 3.5, cy: 6, x: .78 * near + .45 * sip - .88 * hold - .74 * zip,
      y: 1.05 * near + .55 * sip + .54 * hold - 3.4 * zip, turn: 10 * near - 20 * sip - 20 * hold - 32 * zip });
    tires.forEach((tire, i) => {
      const tread = i ? frontRoll : roll;
      pose(tire, { cx: 7 + i * 10, cy: 19, x: .74 * tread, turn: 32 * tread, sx: 1 + .12 * tread + .09 * hold, sy: 1 - .1 * tread - .1 * hold });
    });
  };
};

export const TubeLotion: Drawing = root => {
  const tube = path(root, "");
  const cream = path(root, "");
  const cap = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const w = loop(over, hold, click);
    const pop = (1 - hold) * pulse(click, 0, .16, .43);
    const bounce = (1 - hold) * pulse(click, .34, .54, .88);
    const roll = 2.35 * near + .65 * y + 1.45 * w * wave(t, 1.96) + 1.25 * hold - 2.3 * pop;
    const belly = 1.22 * near + 1.57 * w * wave(t, 1.96, -.12) - 3.34 * hold + .98 * pop;
    const curl = 1.5 * x + 1.95 * w * wave(t, .98) + 2.5 * pop - 1.2 * bounce;
    const waist = 10 + roll * .51;
    pose(root, { turn: 4 * near + 4 * x - 6 * hold - 7 * pop, y: -1.12 * near - .65 * hold - 1.25 * pop });
    set(tube, { d: `M17 ${2 + roll}a2 2 0 0 1 1.6 3.2
      C${17 + belly} ${7.3 + roll} ${17 + belly} ${waist - 1} ${17 + belly} ${waist}
      Q${17 + belly} 14 17 16a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2
      Q${7 - belly} 14 ${7 - belly} ${waist}
      C${7 - belly} ${waist - 1} ${7 - belly} ${7.3 + roll} 5.4 ${5.2 + roll}A2 2 0 0 1 7 ${2 + roll}Z` });
    const slosh = 1 + 1.68 * w * wave(t, .98, -.23) + 1.25 * pop;
    set(cream, { d: `M${7 - belly} ${waist}q${2.5 + belly * .5} ${-slosh} ${5 + belly} 0t${5 + belly} 0` });
    const depth = 3 + 2.3 * pop - .9 * bounce - .95 * hold;
    set(cap, { d: `M15 18l${curl} ${depth}q0 1-1 1h-4q-1 0-1-1L9 18` });
  };
};
