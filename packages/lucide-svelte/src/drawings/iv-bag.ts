import { carryHover, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";

export const IvBag: Drawing = root => {
  const bag = part(root, "g");
  path(bag, "M9.293 3c.453 0 .887-.18 1.207-.5s.754-.5 1.207-.5h.586c.453 0 .887.18 1.207.5s.754.5 1.207.5H16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z");
  const liquid = path(bag, "");
  const tube = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * (carryHover(hold, click) + free * ramp(click, .38, 1));
    const gulp = free * (pulse(click, 0, .18, .45) - .4 * pulse(click, .4, .59, .91));
    const slosh = (1.65 * x + .92 * near) * free + 2.65 * loop * wave(t, 1.7);
    const level = 11 + (.65 * y - 1.9 * near) * free + loop * (1.35 + 1.16 * wave(t, .85, -.18)) + 2.9 * hold - 1.45 * gulp;
    // Leave room for the crest and trough at both rounded corners.
    const rock = 3.2 * Math.tanh(slosh / 3.2);
    const drift = (.96 * x + .56 * y) * free + loop * wave(t, 1.7, -.09);
    pose(bag, { x: drift, sx: 1 - .25 * hold + .12 * gulp, sy: 1, cy: 2 });
    set(liquid, { d: `M6 ${level - rock}c.72 .5 1.44 1 3 1C12 ${level + 1 - rock} 12 ${level - 1 + rock} 15 ${level - 1 + rock}c1.56 0 2.28 .5 3 1` });
    const bend = 2.3 * loop * wave(t, .85, -.31) - 2.9 * gulp + hold;
    const tip = 22 + 1.25 * loop * wave(t, .85, -.47) - 1.55 * free * pulse(click, .12, .31, .58);
    set(tube, { d: `M${12 + drift} 18v2q0 2 2 2C${16 + drift} 22 ${18 + bend} ${tip} ${20 + bend} ${tip}` });
  };
};

export const LampCeiling: Drawing = root => {
  const cord = path(root, "");
  const swing = part(root, "g");
  const bulb = path(swing, "M14.829 15.998a3 3 0 1 1-5.658 0");
  path(swing, "M20.92 14.606A1 1 0 0 1 20 16H4a1 1 0 0 1-.92-1.394l3-7A1 1 0 0 1 7 7h10a1 1 0 0 1 .92.606z");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const play = carryHover(hold, click) + free * ramp(click, .44, 1);
    const loop = play * over;
    const kick = remainingTurn(hold) * (pulse(click, 0, .17, .45) - .58 * pulse(click, .4, .6, .93));
    const reach = play * (1 - .76 * over) * (1.65 * near + 2.85 * x);
    const dx = reach + 3.7 * loop * wave(t, 1.95) - 2.8 * kick;
    const dy = y * free * 1.35 + 1.55 * hold - .094 * dx * dx;
    set(cord, { d: `M12 2L${12 + dx} ${7 + dy}` });
    pose(swing, { x: dx, y: dy, cy: 7, turn: -3.8 * reach - 17 * loop * wave(t, 1.95, -.07) + 13 * kick });
    const trail = remainingTurn(hold) * (pulse(click, .04, .24, .52) - .68 * pulse(click, .45, .67, 1));
    pose(bulb, { x: 3.9 * loop * wave(t, 1.95, -.24) - 4.7 * trail - .5 * reach });
  };
};

export const LampDesk: Drawing = root => {
  const head = part(root, "g");
  path(head, "M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z");
  path(head, "m14.207 4.793-3.414 3.414");
  path(root, "M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z");
  const arm = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
    const loop = over * play;
    const spring = remainingTurn(hold) * (pulse(click, 0, .18, .43) - .35 * pulse(click, .38, .56, .85));
    const read = play * (1 - .75 * over) * near;
    const nod = loop * (1.25 + 1.65 * wave(t, 1.8) + .48 * wave(t, .9, -.2));
    const turn = 14 * read + play * (7 * y - 4 * x) + 16 * loop * wave(t, .9, -.08) + 8 * hold - 24 * spring;
    // Swing the elbow about the foot. Each rigid link meets its own tangent on the rounded joint.
    const lower = (5 * read + 4 * x * play + 5 * loop + 9 * loop * wave(t, 1.8, -.16)
      + 1.22 * Math.max(0, turn) + 7 * hold + 14 * spring) * Math.PI / 180;
    const upper = (12 * read + 7 * y * play + 8 * nod + 40 * hold - 30 * spring) * Math.PI / 180;
    const c = Math.cos(lower), s = Math.sin(lower);
    const u = Math.cos(upper), v = Math.sin(upper);
    const ex = 7 - 2 * c + 6 * s, ey = 18 - 2 * s - 6 * c;
    const hx = ex + 4.086 * u + 5.5 * v, hy = ey + 4.086 * v - 5.5 * u;
    set(arm, { d: `M${hx} ${hy}L${ex - .707 * (u - v)} ${ey - .707 * (u + v)}A1 1 0 0 0 ${ex - .887 * c - .463 * s} ${ey - .887 * s + .463 * c}L7 18` });
    pose(head, { x: hx - 9.086, y: hy - 6.5, cx: 9.086, cy: 6.5, turn });
  };
};

export const LampFloor: Drawing = root => {
  const pole = path(root, "");
  const shade = path(root, "M17.929 7.629A1 1 0 0 1 17 9H7a1 1 0 0 1-.928-1.371l2-5A1 1 0 0 1 9 2h6a1 1 0 0 1 .928.629z");
  const foot = path(root, "M9 22h6");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = carryHover(hold, click) + (1 - hold) * ramp(click, .45, 1);
    const loop = play * over;
    const perk = (1 - hold) * (pulse(click, 0, .16, .41) - .45 * pulse(click, .34, .54, .88));
    const step = loop * wave(t, 2.2, -.17);
    const toe = 2.2 * step - 1.6 * hold + 1.25 * perk;
    const lean = 2.7 * x * play + 3.3 * loop * wave(t, 2.2) + 3 * hold - 2 * perk;
    const drop = play * (1.2 * y + .85 * near) + 1.3 * loop * wave(t, 1.1, .15) + 4.4 * hold - 1.85 * perk;
    const turn = play * (16 * near * (1 - over) + 6 * x) + 26 * loop * wave(t, 2.2, .12) + 25 * hold - 23 * perk;
    pose(shade, { x: lean, y: drop, cy: 9, turn });
    pose(foot, { x: toe, cy: 22, turn: -15 * step + 11 * perk });
    set(pole, { d: `M${12 + lean} ${10 + drop - .8 * near}Q${12 + toe - 2 * step - 2 * hold} ${16 + drop * .5} ${12 + toe} 22` });
  };
};

export const LandPlot: Drawing = root => {
  const ground = part(root, "g");
  path(ground, "m8 11.99-5.5 3.14a1 1 0 0 0 0 1.74l8.5 4.86a2 2 0 0 0 2 0l8.5-4.86a1 1 0 0 0 0-1.74L16 12");
  const left = path(ground, "");
  const right = path(ground, "");
  const flag = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = carryHover(hold, click) + (1 - hold) * ramp(click, .43, 1);
    const loop = over * play;
    const snap = (1 - hold) * (pulse(click, 0, .15, .4) - .49 * pulse(click, .35, .55, .88));
    const rise = 2.1 * hold - .8 * snap + .88 * loop * wave(t, .9, -.08);
    const tilt = play * (5.6 * near + 2 * y) * (1 - over) + 7.5 * loop * wave(t, 1.8, -.12) - 4 * snap;
    pose(ground, { y: rise, turn: tilt, cy: 12, sy: 1 - .27 * hold + .08 * snap, sx: 1 + .08 * hold });
    const slide = .48 * loop * wave(t, 1.8, -.18) + .12 * x * play - .7 * snap;
    set(left, { d: `M${6.49 + slide} ${12.85 - .57 * slide}L${17.51 + slide} ${19.15 - .57 * slide}` });
    set(right, { d: `M${17.51 + slide} ${12.85 + .57 * slide}L${6.5 + slide} ${19.15 + .57 * slide}` });
    const lean = play * (1.25 * x - 1.25 * near * (1 - over)) + 2.25 * loop * wave(t, 1.8) - hold + 2 * snap;
    const flutter = play * (1.5 * near * (1 - over) + .72 * y) + 2.1 * loop * wave(t, .9, .07) - 2.4 * snap;
    const tip = 18 + lean * .7 + 1.1 * loop * wave(t, .9, -.16) + 1.85 * snap - hold;
    set(flag, { d: `M${12 + lean * .4} 8Q${15 + .56 * lean} ${6.5 - flutter * .27 + .52 * loop} ${tip} ${5 + flutter}Q${15 + .64 * lean} ${3.5 - flutter * .27 - .52 * loop} ${12 + lean} 2L12 12` });
    pose(flag, { y: rise, cy: 12, sy: 1 - .12 * hold + .09 * snap });
  };
};

export const LassoSelect: Drawing = root => {
  const rope = part(root, "g");
  const loop = path(rope, "");
  const knot = part(rope, "g");
  path(knot, "M7 22a5 5 0 0 1-2-4");
  path(knot, "M7 16.93c.96.43 1.96.74 2.99.91");
  path(knot, "M5 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4");
  const arrow = path(root, "M14.33 22h-.09a.35.35 0 0 1-.24-.32v-10a.34.34 0 0 1 .33-.34c.08 0 .15.03.21.08l7.34 6a.33.33 0 0 1-.21.59h-4.49l-2.57 3.85a.35.35 0 0 1-.28.14");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
    const whirl = play * over;
    const hop = (1 - hold) * (pulse(click, 0, .18, .43) - .34 * pulse(click, .41, .59, .89));
    const dx = x * play * .95 + whirl * 1.25 * wave(t, 1.65);
    const dy = y * play * .78 + whirl * 1.2 * wave(t, 1.65, .25);
    const tug = 2.35 * hold - .75 * hop;
    const lift = 2.15 * hop + 1.35 * whirl;
    const top = 2 + tug + 1.32 * whirl * wave(t, .825, .08);
    pose(rope, { x: dx, y: dy, turn: -6 * near * play + 8 * whirl * wave(t, 1.65, .09), cy: 10 });
    set(loop, { d: `M3.34 14A6.8 6.8 0 0 1 2 10C2 ${10 + .5525 * (top - 10)} 6.48 ${top} 12 ${top}S${22 - tug} ${5.58 - lift * .5} ${22 - tug} ${10 - lift}a7.2 7.2 0 0 1-.33 2` });
    pose(knot, { cx: 5, cy: 16, turn: 19 * near * play + 22 * whirl * wave(t, 1.65, -.14) - 18 * hold - 7 * hop });
    pose(arrow, { x: dx * .56 + .55 * hold - .34 * hop + .65 * whirl, y: dy * .65 - 2.55 * hop + hold + .73 * whirl * wave(t, .825, -.16), cx: 14, cy: 12, turn: 6 * whirl * wave(t, 1.65, -.2) + 4 * hop });
  };
};

export const LeafyGreen: Drawing = root => {
  const leaf = path(root, "");
  const vein = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = carryHover(hold, click) + (1 - hold) * ramp(click, .36, 1);
    const loop = over * play;
    const spring = (1 - hold) * (pulse(click, 0, .17, .43) - .4 * pulse(click, .4, .58, .92));
    const puff = 1.18 * near * play - 1.65 * hold + 1.65 * spring;
    const bottom = puff + 1.65 * loop * wave(t, 1.8);
    const side = puff + 1.65 * loop * wave(t, 1.8, -.2);
    const crown = puff * .62 + 1.65 * loop * wave(t, 1.8, -.4);
    const top = puff + 1.65 * loop * wave(t, 1.8, -.6);
    const left = puff + 1.65 * loop * wave(t, 1.8, -.8);
    // Each lobe shares its endpoints with the next. The crown is a half circle.
    const radius = (4.95 + crown) / Math.SQRT2;
    set(leaf, { d: `M2 22c1.25-.987 2.27-1.975 3.9-2.2a5.56 5.56 0 0 1 3.8 1.5A4 4 0 0 0 15.887 ${18.947 + bottom}A3.5 3.5 0 0 0 ${19.577 + side} 13.831A3.5 3.5 0 0 0 ${20.95 + crown} 8A${radius} ${radius} 0 1 0 16 ${3.05 - crown}A3.5 3.5 0 0 0 10.169 ${4.423 - top}A3.5 3.5 0 0 0 ${5.053 - left} 8.113A4 4 0 0 0 2.705 14.268C3.499 15.42 4.409 16.712 4.2 18.1 3.926 19.743 3.014 20.732 2 22` });
    const sway = loop * 2.5 * wave(t, 1.8, -.55) + 2.8 * hold - 1.75 * spring;
    set(vein, { d: `M2 22Q${9.5 + sway} ${14.5 + sway} 17 ${7 + 2.5 * hold - spring}` });
    pose(root, { x: x * play, y: y * play + 1.35 * hold, turn: (x + y) * play * 4 + 4 * loop * wave(t, 1.8) + 14 * hold - 7 * spring, sx: 1 - .08 * hold, sy: 1 - .19 * hold });
  };
};

// Specify each lens by its half chord and the desired depth of its bow.
function bowRadius(half: number, depth: number) {
  return (half * half + depth * depth) / (2 * depth);
}

export const LensConcave: Drawing = root => {
  const glass = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = carryHover(hold, click) + (1 - hold) * ramp(click, .43, 1);
    const loop = play * over;
    const pop = (1 - hold) * (pulse(click, 0, .19, .45) - .42 * pulse(click, .4, .61, .94));
    const pinch = .83 * play * near + .63 * loop * wave(t, 1.9) + 1.23 * hold - 1.42 * pop;
    const tuck = .96 * play * near + 1.56 * loop * wave(t, 1.9, -.16) + 3.1 * hold - 1.53 * pop;
    const spread = .74 * loop * wave(t, .95, -.18) + .95 * pop;
    const half = 8.4 - tuck;
    const radius = bowRadius(half, 2.8 + pinch + spread);
    const cap = 10 + 2 * spread;
    set(glass, { d: `M${7 - spread} ${2 + tuck}a1 1 0 0 0-.8 1.6a${radius} ${radius} 0 0 1 0 ${2 * half}a1 1 0 0 0 .8 1.6h${cap}a1 1 0 0 0 .8-1.6a${radius} ${radius} 0 0 1 0 ${-2 * half}a1 1 0 0 0-.8-1.6z` });
    pose(glass, { x: 1.45 * x * play, y: y * play, turn: 5 * x * play + 7 * loop * wave(t, 1.9, -.28) });
  };
};

export const LensConvex: Drawing = root => {
  const glass = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1);
    const loop = over * play;
    const swell = (1 - hold) * (pulse(click, 0, .16, .43) - .35 * pulse(click, .37, .56, .89));
    const depth = 18 - Math.sqrt(18 ** 2 - 9.552 ** 2) + 1.04 * near * play + 1.56 * swell - .38 * hold;
    const lean = 1.21 * loop * wave(t, 1.6) + .43 * x * play;
    const squat = 1.73 * hold + .86 * loop * wave(t, .8, -.16) - 1.03 * swell;
    const half = 9.552 - squat;
    const right = bowRadius(half, depth + lean);
    const left = bowRadius(half, depth - lean);
    const width = 2.866 + .94 * hold + .34 * swell;
    set(glass, { d: `M${12 + width / 2} ${2 + squat}a1 1 0 0 1 .824 .448a${right} ${right} 0 0 1 0 ${2 * half}a1 1 0 0 1-.824 .448h${-width}a1 1 0 0 1-.824-.448a${left} ${left} 0 0 1 0 ${-2 * half}a1 1 0 0 1 .824-.448z` });
    pose(glass, { x: x * play, y: y * play + 1.13 * loop * wave(t, 1.6, -.2) + 1.64 * hold - .84 * swell, turn: -6 * x * play - 8 * loop * wave(t, 1.6, -.12) });
  };
};

export const LifeBuoy: Drawing = root => {
  const rim = part(root, "ellipse", { cx: 12, cy: 12 });
  const hub = part(root, "ellipse", { cx: 12, cy: 12 });
  const spokes = Array.from({ length: 4 }, () => part(root, "line"));
  return ({ near, x, y, over, t, hold, click }) => {
    const play = carryHover(hold, click) + (1 - hold) * ramp(click, .45, 1);
    const loop = play * over;
    const spin = remainingTurn(hold) * (72 * pulse(click, 0, .29, .74) - 13 * pulse(click, .69, .81, 1));
    const bounce = (1 - hold) * (pulse(click, 0, .19, .45) - .5 * pulse(click, .38, .6, .91));
    const angle = 45 + play * (24 * near + 9 * x) + loop * (46 * wave(t, 1.95) + 9 * wave(t, .975, -.08)) + spin;
    const strain = 24 * loop * wave(t, 1.95, .22) + 27 * hold - 21 * bounce;
    const squeeze = 2.55 * hold + .9 * loop * wave(t, .975) - .92 * bounce;
    const rx = 10 + .46 * squeeze, ry = 10 - squeeze;
    const innerX = 4 + .4 * squeeze, innerY = 4 - .36 * squeeze;
    set(rim, { rx, ry });
    set(hub, { rx: innerX, ry: innerY });
    for (let i = 0; i < spokes.length; i++) {
      const outer = (angle + 90 * i) * Math.PI / 180;
      const inner = outer - strain * Math.PI / 180;
      set(spokes[i], { x1: 12 + rx * Math.cos(outer), y1: 12 + ry * Math.sin(outer),
        x2: 12 + innerX * Math.cos(inner), y2: 12 + innerY * Math.sin(inner) });
    }
    pose(root, { x: play * x, y: play * 1.3 * y - bounce });
  };
};
