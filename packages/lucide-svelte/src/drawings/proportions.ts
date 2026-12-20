import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const Proportions: Drawing = root => {
  const frame = part(root, "rect", { rx: 2 });
  const divider = path(root, "");
  const shelf = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const kick = free * (pulse(click, 0, .18, .43) - .32 * pulse(click, .37, .56, .83));
    const bounce = free * (pulse(click, .06, .29, .56) - .35 * pulse(click, .46, .66, 1));
    const stretch = loop * wave(t, 2);
    const check = loop * wave(t, 2, -.22);
    const breath = loop * wave(t, 1, -.12);
    const left = 2 + .52*x - .65*stretch - .45*bounce;
    const right = 22 + .52*x + .8*stretch + .5*bounce;
    const top = 4 - .72*near + .4*y - .8*breath + 1.9*hold;
    const bottom = 20 + .55*y + .8*breath - .65*hold;
    const height = Math.max(top + 4, 9 + .8*near + 1.4*y + 1.55*check + 3.4*hold - 1.7*bounce);
    const elbow = Math.min(right - 3.8, 17 + .85*x + 1.95*stretch - .85*hold + .65*bounce);
    const mark = Math.min(elbow - 3.7, 12 - 2*near + 1.35*x - 2.45*check + 3.85*kick);
    set(frame, { x: left, y: top, width: right-left, height: bottom-top });
    set(divider, { d: `M${mark} ${height}V${bottom}` });
    set(shelf, { d: `M${left} ${height}H${elbow-2}a2 2 0 0 1 2 2V${bottom}` });
  };
};

export const Ratio: Drawing = root => {
  const portrait = part(root, "rect", { rx: 2 });
  const sea = part(root, "rect", { rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const pop = free * (pulse(click, 0, .18, .42) - .28*pulse(click, .37, .57, .9));
    const rock = free * (pulse(click, .045, .24, .46) - .65*pulse(click, .41, .58, .77) + .23*pulse(click, .72, .83, 1));
    const horizon = loop * wave(t, 1.9);
    const shrug = loop * wave(t, .95, -.16);
    const high = loop * wave(t, 1.9, .36);
    const width = 10 + 1.6*horizon + 1.95*pop - 1.5*hold;
    const height = 10 - 1.45*horizon + .42*shrug - 1.5*hold;
    const shoulder = 6 + .92*horizon - .65*near - 1.3*hold + .65*pop;
    const tide = 6 - .88*horizon - .55*near - 1.3*hold - .66*pop;
    set(portrait, { x: 12-shoulder, y: 12-height, width: 2*shoulder, height: 2*height });
    set(sea, { x: 12-width, y: 12-tide, width: 2*width, height: 2*tide });
    pose(portrait, { turn: free*(5*near + 6*x) + 10*high + 11*rock, y: .5*y - .83*shrug });
    pose(sea, { turn: -3*x*free - 4*shrug - 4*pop, x: .6*x + .64*high, y: .85*y });
  };
};

export const Recycle: Drawing = root => {
  // The gap before each short tail travels with the preceding point.
  const bends = [
    { x: 17.474, y: 10.731, dx: .5, dy: .866, wing: "m-4.096 -1.098 4.096 1.098 1.097-4.096",
      curve: "L10.437 3.919A1.83 1.83 0 0 1 11.985 3a1.78 1.78 0 0 1 1.546.888", tx: 9.344, ty: 5.811 },
    { x: 11, y: 19, dx: -1, dy: 0, wing: "m3 -3-3 3 3 3",
      curve: "L20.759 16.335a1.78 1.78 0 0 1 0 1.775 1.83 1.83 0 0 1-1.556.89", tx: 19.533, ty: 14.215 },
    { x: 7.196, y: 9.5, dx: .5, dy: -.866, wing: "m1.097 4.096-1.097-4.096-4.096 1.098",
      curve: "L4.815 19a1.83 1.83 0 0 1-1.57-.881 1.79 1.79 0 0 1-.004-1.784", tx: 7, ty: 19 },
  ].map(bend => ({ ...bend, shaft: path(root, ""), head: path(root, `M${bend.x} ${bend.y}${bend.wing}`) }));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const fling = free * (pulse(click, 0, .195, .48) - .26*pulse(click, .4, .6, .94));
    const trail = free * (pulse(click, .06, .29, .59) - .23*pulse(click, .5, .7, 1));
    const step = (i: number) => loop*wave(t, 1.8, -i/3);
    const reach = (i: number) => 1.35*step(i) - 1.17*hold + (i === 0 ? .85*near*free : 0);
    pose(root, { x: .52*x, y: .62*y, cy: 13, turn: 5*near + 5*x + 6*loop*wave(t, .6, -.19) + 14*fling - 12*hold, sx: 1 - .13*hold });
    bends.forEach(({ shaft, head, x: px, y: py, dx, dy, tx, ty, curve }, i) => {
      const prev = bends[(i+2)%3];
      const end = reach(i) + 1.49*fling;
      const tail = Math.min(1.53, reach((i+2)%3) + 1.2*trail + .36*fling);
      set(shaft, { d: `M${tx+tail*prev.dx} ${ty+tail*prev.dy}${curve}L${px+end*dx} ${py+end*dy}` });
      pose(head, { cx: px, cy: py, x: end*dx, y: end*dy, turn: 15*step(i) - 9*hold + 10*fling, sx: 1-.14*hold });
    });
  };
};

export const Repeat: Drawing = root => {
  const lanes = [1, -1].map(side => {
    const lane = part(root, "g");
    if (side < 0) pose(lane, { turn: 180 });
    return { shaft: path(lane, ""), tip: path(lane, "") };
  });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const snap = free * (pulse(click, 0, .165, .42) - .34*pulse(click, .36, .54, .83));
    const tug = free * (pulse(click, .055, .27, .59) - .27*pulse(click, .5, .7, 1));
    lanes.forEach(({ shaft, tip }, i) => {
      const shoot = loop*wave(t, 1.65, -.5*i);
      const bob = loop*wave(t, .825, -.24*i - .16);
      const pull = loop*wave(t, 1.65, -.5*i - .13);
      const point = 21 + (i ? -1 : .35)*near + (i ? -x : x)*.85 + 2.2*shoot + 2.45*snap - 3.1*hold;
      const level = 6 - (i ? .2 : 1.2)*near + (i ? -.78 : .78)*y + 2*hold - .84*bob - .75*tug;
      const elbow = 3 + 1.35*pull + 1.3*tug + .55*hold;
      const wing = 4 + .75*bob - 1.1*hold + .55*snap;
      set(shaft, { d: `M${elbow} ${level+5-.65*hold}v${-1+.65*hold}a4 4 0 0 1 4-4H${point}` });
      set(tip, { d: `M${point-wing} ${level-wing}L${point} ${level}l${-wing} ${wing}` });
    });
  };
};

export const Replace: Drawing = root => {
  const ghost = part(root, "g");
  const corners = ["M14 4a1 1 0 0 1 1-1", "M21 4a1 1 0 0 0-1-1",
    "M21 9a1 1 0 0 1-1 1", "M15 10a1 1 0 0 1-1-1"].map(d => path(ghost, d));
  const arrow = path(root, "");
  const square = part(root, "rect", { rx: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const hop = free * (pulse(click, 0, .19, .45) - .33*pulse(click, .39, .58, .86));
    const dip = loop * wave(t, 2.1);
    const brace = loop * wave(t, 2.1, -.12);
    const rock = loop * wave(t, 1.05, -.08);
    const tip = 10 + 1.45*near + .58*y + 1.8*dip + 1.2*hold - 3.15*hop;
    const stem = 6 + x + .8*rock;
    const top = Math.max(tip + 3.65, 14 + .85*near + .5*y + 1.5*brace + 2.3*hold - 2.8*hop);
    const w = 7 + 1.5*hold + .9*brace - .6*hop;
    set(arrow, { d: `M${stem-3} ${tip-3}l3 3 3-3M${stem} ${tip}V${5+.9*dip}a2 2 0 0 1 2-2h${2-.55*x-.5*rock}` });
    set(square, { x: 6.5+.5*x-w/2, y: top, width: w, height: 21+.65*y-2*hop + .6*rock-top });
    pose(ghost, { cx: 17.5, cy: 6.5, x: .65*x + .45*near, y: .9*y - .65*near - .95*brace, turn: 9*rock + 8*x });
    corners.forEach((corner, i) => {
      const blink = ((1 + wave(t, 2.1, -.25*i)) / 2)**5 * loop;
      const waveBack = free*pulse(click, i*.065, .18+i*.065, .58+i*.065);
      const size = 1 - .42*blink - .36*hold + .32*waveBack;
      pose(corner, { cx: i === 0 || i === 3 ? 14.5 : 20.5, cy: i < 2 ? 3.5 : 9.5, sx: size, y: -.92*waveBack + .95*blink });
    });
  };
};

export const Rewind: Drawing = root => {
  const leader = path(root, "M12 6a2 2 0 0 0-3.414-1.414l-6 6a2 2 0 0 0 0 2.828l6 6A2 2 0 0 0 12 18z");
  const sister = path(root, "M22 6a2 2 0 0 0-3.414-1.414l-6 6a2 2 0 0 0 0 2.828l6 6A2 2 0 0 0 22 18z");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const lunge = free*(pulse(click, 0, .17, .43) - .26*pulse(click, .38, .55, .85));
    const follow = free*(pulse(click, .07, .31, .58) - .28*pulse(click, .5, .68, 1));
    const push = loop*wave(t, 1.7);
    const bump = loop*wave(t, 1.7, -.29);
    const step = loop*wave(t, .85, -.14);
    // The second nose rides on the first back throughout both strides.
    const seam = 1.1*near + .83*x - 1.3*push - 1.65*bump - 1.32*lunge - 1.68*follow - 1.1*hold;
    pose(leader, { x: seam, y: 1.18*y - .9*step, sx: 1 - .105*near + .18*push - .2*hold + .21*lunge - .12*follow,
      sy: 1 + .1*near + .11*bump - .25*hold - .13*lunge });
    pose(sister, { x: seam, y: .48*y + .84*step, sx: 1 - .07*near + .13*bump - .2*hold + .14*lunge - .12*follow,
      sy: 1 - .08*near + .15*push - .18*hold + .16*follow });
  };
};

export const Road: Drawing = root => {
  const verge = path(root, "M2.077 18.449A2 2 0 0 0 4 21h16a2 2 0 0 0 1.924-2.55l-4-14A2 2 0 0 0 16 3H8a2 2 0 0 0-1.924 1.45z");
  const stripes = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const pass = (delay: number) => loop*wave(t, .9, -delay) + free*(pulse(click, delay*.41, .16+delay*.41, .41+delay*.41) - .33*pulse(click, .38+delay*.41, .56+delay*.41, .78+delay*.41));
    const far = pass(0), mid = pass(.19), front = pass(.4);
    const bend = 1.35*near + 1.52*x + 2.24*loop*wave(t, 1.8) - 1.6*far;
    const shift = 1.04*x + 1.52*near + 1.14*loop*wave(t, 1.8, -.15) + 1.2*front;
    const end = 5 + 1.55*far + .72*near + 1.85*hold;
    const start = Math.max(9 + 1.73*mid + y + 1.12*hold, end+3.25);
    const stop = start + 3 + .6*mid;
    const lane = Math.max(stop+3.25, 17 + 1.65*front - 1.4*hold);
    set(verge, { transform: `matrix(1 0 ${-bend/18} 1 ${bend*21/18} 0)` });
    set(stripes, { d: `M${12+bend} 3L${12+.84*bend} ${end}M${12+.57*bend} ${start}l${-.21*bend} ${stop-start}M${12+shift} ${lane}L${12+shift*.63} 21` });
    pose(root, { sy: 1 - .19*hold + .05*near + .055*front, y: .54*y, sx: 1 + .06*mid });
  };
};

export const Rose: Drawing = root => {
  const bloom = part(root, "g");
  const lip = path(bloom, "M17 10h-1a4 4 0 1 1 4-4v.534");
  const petal = path(bloom, "M17 6h1a4 4 0 0 1 1.42 7.74l-2.29.87a6 6 0 0 1-5.339-10.68l2.069-1.31");
  part(bloom, "circle", { cx: 17, cy: 8, r: 2 });
  const leaf = path(root, "M4.5 17c2.8-.5 4.4 0 5.5.8s1.8 2.2 2.3 3.7c-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2");
  const stem = path(root, "M9.77 12C4 15 2 22 2 22");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const nod = free*(pulse(click, 0, .185, .44) - .42*pulse(click, .37, .56, .9));
    const flick = free*(pulse(click, .19, .43, .64) - .38*pulse(click, .57, .73, .98));
    const open = loop*wave(t, 2.25) + .88*nod - hold;
    const sway = loop*wave(t, 2.25, -.24);
    const flutter = loop*wave(t, 1.125, -.28);
    const bend = x*1.5 - .7*near + 1.95*sway + 1.25*nod;
    set(stem, { transform: `matrix(1 0 ${-bend/10} 1 ${2.2*bend} 0)` });
    pose(bloom, { cx: 9.77, cy: 12, x: bend, turn: -10*near + 8*x + 8*y + 12*sway + 20*nod + 11*hold,
      sx: 1 + .105*open, sy: 1 + .09*open });
    pose(petal, { cx: 17, cy: 6, sx: 1 + .09*open, sy: 1 + .105*open });
    pose(lip, { cx: 17, cy: 10, turn: 8*open - 6*flutter, sy: 1+.1*open, sx: 1 });
    pose(leaf, { cx: 4.5, cy: 17, x: bend*.5, turn: 1.5*near + 12*flutter + 9*hold + 8*nod - 13*flick + 4*y,
      sx: 1 - .27*hold + .11*flutter - .12*nod, sy: 1 - .28*hold });
  };
};

export const Router: Drawing = root => {
  const box = part(root, "rect", { width: 20, x: 2, rx: 2 });
  const lamps = [6, 10].map(cx => path(root, `M${cx+.01} 18H${cx}`));
  const mast = path(root, "");
  const signal = part(root, "g");
  const inner = path(signal, "M17.84 7.17a4 4 0 0 0-5.66 0");
  const outer = path(signal, "M20.66 4.34a8 8 0 0 0-11.31 0");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const burst = free*(pulse(click, 0, .16, .38) - .28*pulse(click, .34, .52, .8));
    const echo = free*(pulse(click, .07, .29, .58) - .29*pulse(click, .5, .68, 1));
    const ripple = loop*wave(t, .95);
    const swell = loop*wave(t, .95, -.2);
    const lean = 1.6*x - 2.05*near + 2.1*loop*wave(t, 1.9) + 1.55*echo;
    const top = 14 + .51*y - .95*near + 1.72*hold + .52*swell - .6*echo;
    const tip = 10 + .54*y - 1.16*near + 2.8*hold - .74*ripple - .83*burst;
    set(box, { y: top, height: 22-top });
    set(mast, { d: `M${15+lean} ${tip}L15 ${top}` });
    pose(signal, { cx: 15, cy: 10, turn: 5*lean, x: lean, y: tip-10 });
    pose(inner, { cx: 15, cy: 6, sx: 1+.24*ripple+.35*burst-.22*hold, sy: 1-.28*hold, y: -.5*ripple-.85*burst+.5*hold });
    pose(outer, { cx: 15, cy: 3, sx: 1+.18*swell+.24*echo-.25*hold, sy: 1-.42*hold, y: -.56*swell-.19*ripple-1.3*echo+.93*hold-.58*burst });
    lamps.forEach((lamp, i) => {
      const blink = loop*((1+wave(t, 1.9, -.5*i))*.5)**6 + free*pulse(click, .08+i*.15, .23+i*.15, .45+i*.15);
      const size = 1 + .24*near - .49*blink - .31*hold;
      pose(lamp, { cx: 6+4*i, cy: 18, y: (top-14)/2, sx: size });
    });
  };
};

export const Section: Drawing = root => {
  const strokes = [1, -1].map(side => {
    const stroke = path(root, "");
    if (side < 0) pose(stroke, { turn: 180 });
    return stroke;
  });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const spring = free*(pulse(click, 0, .19, .45) - .32*pulse(click, .38, .59, .97));
    const snake = loop*wave(t, 2);
    const knot = 4 + .8*loop*wave(t, 1, -.15) - 1.05*hold + 1.55*spring;
    const rise = 3 + .55*snake - .6*hold + .84*spring;
    pose(root, { x: 1.5*x + 1.35*snake, y: .94*y, turn: -7*near + 9*loop*wave(t, 2, -.23) + 8*spring });
    strokes.forEach((stroke, i) => {
      const coil = loop*wave(t, 2, .23-.5*i);
      const flick = free*(pulse(click, .06+.1*i, .25+.1*i, .52+.1*i) - .45*pulse(click, .49+.1*i, .65+.1*i, .9+.1*i));
      const shift = (i ? -.7 : .92)*near + 1.65*coil + 1.25*flick;
      const depth = 5 - .68*near - .48*coil + .94*hold - .9*spring;
      const width = 4 + .92*coil - .78*hold + 1.05*flick;
      const curl = (i ? .16 : .96)*near + 1.17*coil - .21*hold - 1.06*flick;
      const left = 12+shift-width;
      set(stroke, { d: `M${left+2*width} ${depth+curl}a${width} 3 0 0 0 ${-2*width} ${-curl}C${left} ${depth+4} ${12+knot} 8 ${12+knot} 12a${knot} ${rise} 0 0 1 ${-2*knot} 0` });
    });
  };
};
