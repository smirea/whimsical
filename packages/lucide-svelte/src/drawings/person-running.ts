import { carryHover, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function head(root: SVGGElement, cx: number, cy = 4) {
  return part(root, "circle", { cx, cy, r: 1, fill: "currentColor" });
}

export const PersonRunning: Drawing = root => {
  const stride = path(root, "");
  const arms = path(root, "");
  const heel = path(root, "M4 19h2.354a2 2 0 0 0 1.725-.988l.58-.988");
  const face = head(root, 13);
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const lap = over * (carryHover(hold, click) + free * ramp(click, .35, 1));
    const kick = free * (pulse(click, 0, .21, .56) + .32 * pulse(click, .5, .69, 1));
    const reach = lap * wave(t, .74) * (.93 + .16 * wave(t, 1.48));
    const pump = lap * wave(t, .74, -.12);
    const spring = lap * wave(t, .37, -.2);
    const lead = .9 * near + 1.6 * reach + 1.4 * kick - 2 * hold;
    const lean = .75 * near + .67 * x + .6 * pump + .65 * kick;
    const rise = .8 * spring + .75 * kick - 1.45 * hold;
    pose(root, { x: .72 * x, y: .64 * y - rise });
    const shoulder = 12 + lean;
    const knee = 14 + lead;
    set(stride, { d: `M${knee + .85 * reach + .75 * x} ${21 - .8 * near - 1.1 * reach - .9 * kick - .81 * hold}L${knee} ${17.401 - .54 * lead}q0 -1.04 -.857 -1.64L11.257 14.447a2 2 0 0 1-.74-2.317L${shoulder} 8` });
    set(arms, { d: `M${shoulder + 7 - 1.5 * pump} ${11 + 2.15 * pump - near - 1.45 * kick}L${shoulder + 4.827 - pump} ${11 + pump}q-.55 0 -.835 -.45L${shoulder + 2.904} 8.9a2 2 0 0 0-1.67-.9h-3.637a2 2 0 0 0-1.485.66L${shoulder - 6 - 1.35 * pump - kick} ${11 - 2 * pump + near + hold}` });
    pose(heel, { cx: 8.659, cy: 17.024, turn: 26 * reach + 38 * kick - 24 * hold, x: .64 * hold, y: -.35 * spring - .76 * kick });
    pose(face, { x: lean + .75 * near + .45 * reach, y: .24 * y + .22 * pump + .2 * hold });
  };
};

export const PersonSitting: Drawing = root => {
  const chair = path(root, "");
  const sitter = path(root, "");
  const face = head(root, 10);
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const hum = over * (carryHover(hold, click) + free * ramp(click, .34, 1));
    const kick = free * (pulse(click, 0, .2, .53) - .31 * pulse(click, .46, .65, 1));
    const nod = hum * wave(t, .92, -.17);
    const tap = hum * wave(t, .46) * (.83 + .28 * wave(t, 1.84));
    const back = hum * wave(t, 1.84, -.25);
    const lean = .9 * near + 1.2 * x + 1.5 * nod + 3 * hold - 1.4 * kick;
    const drop = .8 * y + .52 * nod + 1.61 * hold - .65 * kick;
    const angle = .25 * near + .16 * x + .33 * tap - .39 * hold + .88 * kick;
    pose(root, { x: .6 * x, y: .38 * y });
    set(chair, { d: `M13 18h-2.959a3 3 0 0 1-2.959-2.507L${6 + .97 * back - 1.15 * hold + .62 * x + .54 * nod - kick} ${9 + .75 * back + hold}` });
    set(sitter, { d: `M${17 + 6 * Math.sin(angle)} ${15 + 6 * Math.cos(angle) - .68 * tap}L17 15a1 1 0 0 0-1-1h-4.153a1 1 0 0 1-.986-.836L${10 + lean} ${8 + drop}` });
    pose(face, { x: lean + .55 * nod + hold, y: drop + .32 * nod + .19 * hold });
  };
};

export const PersonSwimming: Drawing = root => {
  const back = path(root, "");
  const swell = path(root, "");
  const wake = path(root, "");
  const arm = path(root, "");
  const face = head(root, 14.914, 6.414);
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const swim = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const splash = free * pulse(click, 0, .2, .55);
    const ripple = free * pulse(click, .2, .43, .92);
    const roll = swim * wave(t, 1.72);
    const reach = swim * wave(t, 1.72, .25);
    const bob = swim * wave(t, .86, -.14);
    const water = (line: SVGPathElement, level: number, delay: number) => {
      const lift = .96 * swim * wave(t, .86, delay) + .54 * ripple;
      const crest = 2 + 1.17 * swim * wave(t, .86, delay + .25) + splash;
      const base = level + .64 * y + .46 * near;
      // Opposing slopes meet at every join, including the two shoulders.
      const a = base + lift, b = base - lift;
      const slope = crest * 2 / 3;
      const pair = `c1.667 ${slope} 3.333 ${b - a + slope} 5 ${b - a}s3.333 ${a - b - slope} 5 ${a - b}`;
      set(line, { d: `M2 ${a}${pair}${pair}` });
      return b;
    };
    const surface = water(swell, 15, 0);
    water(wake, 20, -.19);
    const sx = 11 + 1.05 * x + .62 * roll;
    const sy = 10 + .72 * y + .55 * bob + 1.44 * hold - .74 * splash + .32 * (surface - 15);
    const hand = 6 + 2.99 * near + 3.15 * reach + .85 * x - 3 * hold - 3.9 * splash + 1.6 * ripple;
    const high = 4 - 1.48 * near + y + 1.13 * roll + 3.8 * hold + 4.6 * splash;
    set(back, { d: `M${sx} ${sy}L7 ${surface}` });
    set(arm, { d: `M${hand} ${high}C${hand} ${high} ${sx - 4.83 - 1.9 * near} ${sy - 1.294 - 2.6 * near - roll} ${sx} ${sy}c.978.262 2.092.617 2.745 1Q16.48 ${sy + 2} 17 ${surface}` });
    pose(face, { x: sx - 11 + .88 * near, y: sy - 10 + .48 * bob + .13 * hold - .42 * near - .44 * ripple });
  };
};

export const PersonWalking: Drawing = root => {
  const step = path(root, "");
  const boot = path(root, "");
  const coat = path(root, "");
  const face = head(root, 14);
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const walk = over * (carryHover(hold, click) + free * ramp(click, .38, 1));
    const scuff = free * (pulse(click, 0, .24, .56) + .33 * pulse(click, .53, .7, 1));
    const stride = walk * wave(t, 1.98);
    const swing = walk * wave(t, 1.98, -.14);
    const nod = walk * wave(t, .99, .18);
    const dx = .82 * x + .51 * stride;
    const dy = .66 * y + .59 * nod + .93 * hold;
    const knee = .8 * near + .97 * stride - 1.45 * hold;
    const heel = 6 + 2.05 * stride + 1.4 * hold - 2.4 * scuff;
    // At least one sole stays on the pavement through the passing step.
    const lift = walk * wave(t, 1.98, -.25) - 1.43 * scuff;
    const shoulder = 13 + dx + .3 * near + .67 * scuff;
    set(step, { d: `M${17 + 1.38 * near + 2.35 * stride - 2.65 * hold} ${21 - 1.36 * Math.max(0, lift)}L${15.226 + knee} ${16.881 + .52 * dy}a2 2 0 0 0-.694-.85L${12.257 + dx} ${14.447 + dy}a2 2 0 0 1-.74-2.317L${shoulder} ${8 + dy}` });
    set(boot, { d: `M${heel} ${21 - 1.4 * Math.max(0, -lift)}L${8.429 + .93 * stride - .9 * scuff} ${19.38 + .2 * dy - scuff}q.59-.39.788-1.031L${9.659 + .62 * dx} ${17.025 + .58 * dy}` });
    set(coat, { d: `M${7 - 1.76 * swing - scuff} ${12 - 1.31 * swing + .6 * near + hold}L8.16 9.68a2 2 0 0 1 1.046-.962l1.436-.575A2 2 0 0 1 11.385 8h2.174a2 2 0 0 1 1.897 1.367l.282.847a2 2 0 0 0 1.003 1.156L${18 - 1.4 * swing + near + scuff} ${12 + 1.93 * swing + 1.65 * hold}` });
    pose(coat, { x: shoulder - 13, y: dy });
    pose(face, { x: shoulder - 13 + .66 * x + .55 * swing, y: dy + .28 * nod - .55 * scuff });
  };
};

export const PersonWheelchair: Drawing = root => {
  const wheel = path(root, "");
  const seat = path(root, "");
  const arm = path(root, "");
  const face = head(root, 9);
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const roll = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const pop = free * (pulse(click, 0, .21, .56) + .36 * pulse(click, .51, .68, 1));
    const push = roll * wave(t, .91);
    const rock = roll * wave(t, 1.82, -.08);
    const reach = roll * wave(t, .91, -.2);
    const lean = .87 * x - .63 * near + 1.39 * push + 1.46 * hold - .75 * pop;
    const dip = .56 * y + .4 * reach + .82 * hold;
    const tilt = -22 * pop - 4 * rock + 2.4 * reach;
    pose(root, { x: .7 * x + .39 * rock, y: .45 * y, turn: tilt, cx: 9, cy: 16 });
    set(seat, { d: `M${9 + lean} ${8 + dip}L9 14a1 1 0 0 0 1 1h5.256a1 1 0 0 1 .958.713l1.072 3.574a1 1 0 0 0 .958.713H19` });
    pose(face, { x: lean + .7 * push - 1.3 * rock - .85 * pop, y: dip + .21 * rock - .54 * near });
    // Her palm follows the hidden top of the rim. Only draw the lower
    // half of the wheel so it never crosses her torso.
    const sweep = -.91 + .35 * push + .08 * y + .09 * hold;
    const axle = 9 - .16 * near;
    const hub = 16 + .38 * near;
    const palmX = axle + 5 * Math.cos(sweep);
    const palmY = hub + 5 * Math.sin(sweep);
    const elbowY = 11 - 1.1 * near + dip;
    const elbow = 9 + lean * (14 - elbowY) / (6 - dip);
    const hand = mix(13, palmX + 1.4, near);
    const height = mix(11, palmY, near);
    const bend = 11 - 2.3 * near + .74 * dip - .55 * reach;
    set(arm, { d: `M${elbow} ${elbowY}C${elbow + 2} ${bend} ${hand} ${bend} ${hand} ${height}` });
    const turn = -.15 * near + .23 * push + .1 * hold + .18 * pop;
    const end = Math.atan2(3, 4) + turn;
    const dx = 5 * Math.cos(end);
    const dy = 5 * Math.sin(end);
    set(wheel, { d: `M${axle - dx} ${hub - dy}A5 5 0 0 0 ${axle + dx} ${hub + dy}` });
  };
};

export const PillBottle: Drawing = root => {
  const label = path(root, "");
  const jar = path(root, "");
  const cap = part(root, "rect", { x: 4, y: 2, width: 16, height: 5, rx: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const beat = over * (carryHover(hold, click) + free * ramp(click, .39, 1));
    const pop = free * pulse(click, 0, .19, .51);
    const clink = free * pulse(click, .32, .54, .9);
    const shake = beat * wave(t, .56) * (.8 + .29 * wave(t, 1.68));
    const slide = beat * wave(t, .56, -.15);
    const twist = 6 * near + 5 * x + 4 * slide - 7 * hold + 7 * pop - 6 * clink;
    const top = 7 + .6 * y + 2.45 * hold + 1.13 * pop + .58 * clink;
    const spin = 1.2 * near + .8 * x + .72 * slide - 1.7 * hold;
    pose(root, { x: .68 * x + .68 * shake, turn: 8 * shake + 3 * x - 5 * pop + 4 * clink, cy: 15 });
    pose(cap, { cx: 12, cy: 7, turn: twist, y: top - 7 - 3.37 * pop, x: .45 * spin });
    const slope = Math.tan(twist * Math.PI / 180);
    const neck = top - .45 * spin * slope;
    set(jar, { d: `M6 ${neck - 6 * slope}V20a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V${neck + 6 * slope}` });
    const edge = 13 - spin - 1.31 * slide - 1.37 * clink;
    const high = 11 + 1.49 * hold + .58 * shake + .72 * pop;
    set(label, { d: `M18 ${high}H${edge + 1}q-1 0 -1 1V17q0 1 1 1H18` });
  };
};

export const PlantPot: Drawing = root => {
  const pot = part(root, "g");
  path(pot, "m18 17-1.085 3.58A2 2 0 0 1 15 22H9.002a2 2 0 0 1-1.913-1.418L6 17");
  path(pot, "M5 17h14");
  const stem = path(root, "");
  const small = path(root, "M14 8.536V6a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V4a4 4 0 0 1-4 4 4 4 0 0 0-4 4");
  const big = path(root, "M12 12a5 5 0 0 1-8-4 5 5 0 0 1 8 4");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const grow = over * (carryHover(hold, click) + free * ramp(click, .38, 1));
    const hop = free * (pulse(click, 0, .23, .53) + .34 * pulse(click, .5, .67, .93));
    const flutter = free * pulse(click, .2, .46, .85);
    const lean = grow * wave(t, 2.36);
    const flap = grow * wave(t, 1.18, -.12);
    const soil = 17 - 3.1 * hop;
    const fork = 12 + 1.4 * x + 1.79 * lean - .8 * hop;
    const height = 12 + .9 * y + .54 * flap + 1.39 * hold - 1.33 * hop - 1.19 * flutter;
    pose(pot, { y: soil - 17, turn: -7 * hop + 4 * flutter, cx: 13, cy: 17 });
    set(stem, { d: `M${fork} ${height}C${fork} ${height + 2} 13 ${soil - 2} 13 ${soil}` });
    const pivot = { cx: 12, cy: 12, x: fork - 12, y: height - 12 };
    pose(big, { ...pivot, turn: 14 * near - 6 * y + 9 * lean - 48 * hold - 17 * hop + 9 * flutter, sx: 1 + .14 * near - .22 * hold });
    pose(small, { ...pivot, turn: 8 * x + 13 * flap + 6 * lean + 28 * hold + 18 * hop - 10 * flutter });
  };
};

const diamond = "M12.832 8.445a1 1 0 0 0-1.589-.098l-2.075 3.098a1 1 0 0 0 0 1.11l2 3a1 1 0 0 0 1.664 0l2-3a1 1 0 0 0 0-1.11z";

export const PlayingCard: Drawing = root => {
  const pip = path(root, diamond);
  const border = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const show = over * (carryHover(hold, click) + free * ramp(click, .39, 1));
    const wink = free * pulse(click, 0, .2, .49);
    const reveal = free * pulse(click, .22, .5, .89);
    const flip = show * wave(t, 1.9, -.18);
    const spin = over * free * wave(t, 1.9, -.4);
    const edge = .77 * near * free + .14 * x - .64 * flip - .56 * wink - .76 * reveal;
    const left = 5 + 1.42 * edge;
    const right = 24 - left;
    const top = 2 + 1.48 * hold + .7 * flip;
    const bottom = 24 - top;
    const bow = 3.15 * hold - 1.8 * reveal + y;
    pose(root, { x: .87 * x, y: .6 * y, turn: 6 * x + 7 * spin - 8 * wink + 4 * reveal });
    set(border, { d: `M${left + 2} ${top}Q12 ${top + bow} ${right - 2} ${top}a2 2 0 0 1 2 2V${bottom - 2}a2 2 0 0 1-2 2Q12 ${bottom + bow} ${left + 2} ${bottom}a2 2 0 0 1-2-2V${top + 2}a2 2 0 0 1 2-2Z` });
    const size = 1 - .22 * edge;
    pose(pip, { sx: size, sy: size * (1 - .62 * wink), turn: 67 * spin + 13 * x + 17 * reveal, y: .49 * bow });
  };
};

export const PlayingCards: Drawing = root => {
  const back = path(root, "");
  const front = part(root, "g");
  const pip = path(front, diamond);
  part(front, "rect", { x: 7, y: 2, width: 14, height: 20, rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const deal = over * (carryHover(hold, click) + free * ramp(click, .38, 1));
    const cut = free * pulse(click, 0, .2, .53);
    const slip = free * pulse(click, .22, .47, .88);
    const slide = deal * wave(t, 2.12);
    const chase = deal * wave(t, 2.12, -.2);
    const dx = .72 * x + .82 * near + 1.12 * slide - 1.25 * hold + .9 * cut - slip;
    const dy = .66 * y - 1.05 * chase + .65 * hold + .7 * cut - .58 * slip;
    pose(front, { x: dx, y: dy });
    pose(pip, { x: 2, turn: 11 * near + 31 * chase - 13 * hold - 29 * cut + 15 * slip });
    // Trim the fan at the moving left edge of the face card.
    const angle = Math.atan2(5, 11) + .137 * near - .071 * x - .135 * chase - .223 * hold + .136 * cut - .13 * slip;
    const c = Math.cos(angle), s = Math.sin(angle);
    const length = Math.min(Math.hypot(5, 11) + .82 * slide + 1.4 * cut - .56 * hold, 16.66 * c - 2);
    const left = 7 + dx, foot = 20.827 + dy;
    const cornerX = left + .18 - (length + 2) * s + 2 * c;
    const cornerY = foot - (length + 2) * c - 2 * s;
    set(back, { d: `M${left + .18} ${foot}l${-length * s} ${-length * c}A2 2 0 0 1 ${cornerX} ${cornerY}L${left} ${cornerY - (left - cornerX) * s / c}` });
  };
};

export const PlugZap: Drawing = root => {
  const plug = part(root, "g");
  path(plug, "M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z");
  const cord = path(plug, "");
  const pins = path(plug, "");
  const bolt = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const fizz = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const zap = free * pulse(click, 0, .18, .47);
    const echo = free * pulse(click, .23, .42, .8);
    const wag = fizz * wave(t, 1.6);
    const spark = fizz * wave(t, .4);
    const twitch = fizz * wave(t, .32, -.2);
    const leap = .72 * near + .22 * wag - 1.95 * hold + .65 * zap;
    const reach = 2.5 + .9 * near + .22 * twitch - 1.36 * hold - .68 * echo;
    pose(plug, { x: leap + .8 * x, y: -leap + .8 * y, turn: 5 * x + 4 * y + 4 * wag, cx: 9, cy: 15 });
    set(pins, { d: `M7.5 13.5l${reach} ${-reach}M10.5 16.5l${reach} ${-reach}` });
    const tail = 2.26 * wag + .9 * x + 1.18 * echo;
    set(cord, { d: `M5 19q-1.5 1.5 ${-3 + tail + hold} ${3 + tail - hold}` });
    pose(bolt, { x: .81 * x + 1.77 * near + .47 * spark + 1.56 * zap, y: .77 * y - 1.36 * near - .41 * twitch - 1.35 * zap + echo, turn: 9 * spark - 15 * hold + 13 * zap, cx: 17, cy: 7 });
    set(bolt, { d: `M${18 + 1.68 * twitch - 1.4 * echo} ${3 + hold}L14 7H20L${16 - .95 * spark + echo} ${11 - hold + .58 * twitch}` });
  };
};
