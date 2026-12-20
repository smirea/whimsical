import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Carry the visible pose through the click reset, then let the reply lead.
function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .36, .98));
}

export const HeartCrack: Drawing = root => {
  const shell = path(root, "");
  const seam = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const snap = (1 - hold) * (pulse(click, 0, .16, .39) + .5 * pulse(click, .39, .54, .86));
    const shake = h * wave(t, .42) + (1 - hold) * wave(click, .26) * pulse(click, .08, .32, .9);
    const split = h * wave(t, 2.1, -.04) + snap;
    const sag = 1.45 * h * wave(t, 2.1, -.28) + .7 * snap + 1.3 * hold;
    // Ease the closing half of the tremor so the squeezed seam still zigzags.
    const gap = Math.max(-.1, .65 * near + split * (1 + .35 * split) - .7 * hold);
    const shift = .78 * x + .48 * shake;
    const length = .8 * y + .8 * split - hold;
    pose(root, {
      x: .48 * x, y: .53 * y,
      turn: 4 * x + 2.7 * shake,
      sx: 1 + .064 * near + .095 * h * wave(t, 2.1, -.15) - .21 * hold + .075 * snap, sy: 1
    });
    set(shell, {
      d: `M13.508 20.313a2 2 0 0 1-3 .019L5 15C3.5 13.5 2 ${11.8 + sag} 2 ${9.5 + sag}` +
        `a5.5 5.5 0 0 1 9.591-3.677a.6.6 0 0 0 .818.001` +
        `a5.5 5.5 0 0 1 9.591 3.676C22 ${11.79 + sag} 20.5 13.5 19 15Z`
    });
    set(seam, {
      d: `M12.409 ${5.824 + sag}Q${11.4 + shift} ${6.95 + sag} ${10.994 - gap + shift} ${7.99 + .7 * sag}` +
        `L${13.147 + gap + shift} ${10.146 + .4 * sag}a.5.5 0 0 1 0 .707` +
        `L${10.854 - gap + shift} ${13.146 + .45 * length}a.5.5 0 0 0 0 .707L${12 + shift} ${15 + length}`
    });
  };
};

export const HeartHandshake: Drawing = root => {
  const hands = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const pump = h * (wave(t, .9) + .32 * wave(t, 1.8))
      + (1 - hold) * (1.2 * pulse(click, 0, .17, .36) - .78 * pulse(click, .3, .47, .7) + .32 * pulse(click, .6, .73, 1));
    const swell = h * wave(t, .9, -.16) + (1 - hold) * (pulse(click, .1, .28, .52) - .56 * pulse(click, .48, .61, .97));
    const grip = .58 * near + .52 * hold;
    const roll = .49 * h * wave(t, .9, -.09) + .32 * pump;
    const dy = -1.28 * pump + .45 * y + .55 * hold;
    const dx = .66 * x - .55 * pump;
    // The outer hand shares its endpoint with the last knuckle.
    const endX = 19.414 + dx - grip;
    const endY = 14.414 + dy;
    pose(root, {
      x: .42 * x, y: .5 * y - .46 * swell,
      turn: 4 * x - 3.6 * pump,
      sx: 1 - .075 * near + .087 * swell - .07 * hold, sy: 1 + .035 * swell - .14 * hold
    });
    set(hands, {
      d: `M${endX} ${endY}C21 ${12.828 + dy * .75} 22 ${11.5 + dy * .25} 22 9.5` +
        `a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001` +
        `A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5` +
        `L${10.535 + dx} ${20.362 + dy * .62}a2 2 0 0 0 2.879 .052` +
        `Q${14.68 + dx + roll} ${18.9 + dy} ${13.41 + dx} ${17.414 + dy}` +
        `c${2 + roll} ${2 + roll} ${5 + roll} ${-1 + roll} 3-3` +
        `Q${17.9 + dx - grip * .5} ${15.66 + dy - roll} ${endX} ${endY}` +
        `a2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0` +
        `L${12.414 + dx} ${11.414 + dy * .83 - grip * .35}a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828L12.409 5.824`
    });
  };
};

export const HeartOff: Drawing = root => {
  const top = path(root, "M10.5 4.893a5.5 5.5 0 0 1 1.091.931.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 1.872-1.002 3.356-2.187 4.655");
  const tip = path(root, "m16.967 16.967-3.459 3.346a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5a5.5 5.5 0 0 1 2.747-4.761");
  const ruler = path(root, "M2 2 22 22");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const thump = h * (.78 * wave(t, .96) + .35 * wave(t, 1.92) + .2 * wave(t, .48, -.2)) - (1 - hold) * pulse(click, .06, .23, .54);
    const drop = h * wave(t, .96, -.22) + (1 - hold) * pulse(click, .28, .49, .88);
    const rattle = h * wave(t, .48) * (.55 + .45 * wave(t, 1.92, -.3))
      + (1 - hold) * wave(click, .33, -.12) * pulse(click, 0, .17, .85);
    pose(root, { x: .52 * x, y: .53 * y, turn: 5 * x - 3.6 * near + 2.8 * drop });
    pose(top, {
      sx: 1 + .1 * thump - .21 * hold, cy: 14, cx: 13, x: .19 * near - .36 * rattle, y: -.36 * thump + .33 * rattle - .19 * near
    });
    pose(tip, { turn: 4.1 * rattle, sx: 1 + .085 * thump - .2 * hold, sy: 1 + .11 * drop - .2 * hold, cy: 8, cx: 8 });
    pose(ruler, { turn: 6.5 * rattle, sx: 1 + .09 * near - .045 * hold + .05 * rattle });
  };
};

export const HeartPulse: Drawing = root => {
  path(root, "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5");
  const trace = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const leap = (1 - hold) * (pulse(click, 0, .14, .34) + .62 * pulse(click, .33, .46, .7));
    const beat = h * (.82 * wave(t, .8, -.18) + .28 * wave(t, 1.6))
      + (1 - hold) * (pulse(click, .08, .24, .43) + .64 * pulse(click, .43, .57, .91));
    const rush = 1.95 * h * wave(t, 1.6, -.21) + 1.15 * x + leap;
    const height = (1 - hold) * (1 + .39 * near + .61 * leap) + .64 * h * wave(t, .8) + .65 * hold;
    const line = 13 + .5 * y + .55 * h * wave(t, .8, -.24);
    // Keep the peaks inside the narrowing lobes and point as the trace travels.
    const high = Math.max(8.35 - .32 * rush, line - 3.5 * height);
    const low = Math.min(17.65 - .89 * Math.abs(rush), line + 3.5 * (1 - .45 * hold) + .42 * beat);
    pose(root, { x: .54 * x, y: .55 * y, turn: 3 * x, sx: 1 + .053 * near + .09 * beat - .12 * hold, sy: 1 + .098 * beat - .085 * hold });
    set(trace, {
      d: `M${3.22 + .62 * (line - 13)} ${line}H${9.5 + rush}` +
        `l.5 ${-height} 2 ${height + low - line}` +
        `L${14 + rush} ${high}l1.5 ${line - high}H${20.77 - .62 * (line - 13)}`
    });
  };
};

export const HousePlug: Drawing = root => {
  const house = path(root, "");
  const plug = part(root, "g");
  const pins = path(plug, "");
  path(plug, "M15 12a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2a1 1 0 0 1 1-1z");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const seat = (1 - hold) * (pulse(click, 0, .17, .39) - .47 * pulse(click, .35, .48, .71) + .2 * pulse(click, .64, .75, 1));
    const lift = h * (1.26 * wave(t, .92) + .43 * wave(t, 1.84)) + 1.65 * seat - 1.42 * hold;
    const swing = h * wave(t, .92, -.21) + (1 - hold) * wave(click, .5) * pulse(click, .03, .31, .93);
    const sway = .72 * x + 1.35 * swing;
    const reach = .55 * near + 1.18 * h * wave(t, .46) + .38 * y;
    const roof = .56 * lift + .59 * h * wave(t, .92, -.15)
      + (1 - hold) * pulse(click, .08, .28, .65);
    const lean = .68 * x + .8 * swing;
    // Shorten the outside prong as it passes under the sloping eave.
    const clearance = 7.1 + roof - lift;
    const left = Math.min(3.036 + reach - .99 * hold, clearance - .9 * Math.abs(2 + .32 * near - sway));
    const right = Math.min(3.036 - reach - .49 * hold, clearance - .9 * Math.abs(2 + .32 * near + sway));
    pose(root, { x: .53 * x, y: .58 * y, turn: 3 * x, sy: 1 + .046 * near - .09 * hold });
    pose(plug, { x: sway, y: -lift });
    set(pins, { d: `M10 12l${lean - .32 * near} ${-left}M14 12l${lean + .32 * near} ${-right}` });
    set(house, {
      d: `M8.5 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.528` +
        `L${10.709 + lean} ${2.472 - roof}a2 2 0 0 1 2.582 0` +
        `L20.291 8.472A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2` +
        `H14Q12 21 ${12 + .38 * sway} ${19 - .25 * lift}L${12 + sway} ${17 - lift}`
    });
  };
};

export const ImageOff: Drawing = root => {
  const frame = path(root, "");
  const sun = path(root, "M10.41 10.41a2 2 0 1 1-2.83-2.83");
  const hills = path(root, "");
  const bar = path(root, "M2 2L22 22");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const peek = h * wave(t, 1.08) + (1 - hold) * (pulse(click, .05, .23, .44) + .48 * pulse(click, .42, .6, .88));
    const shrug = h * wave(t, 1.08, -.28) + .76 * (1 - hold) * wave(click, .48) * pulse(click, 0, .21, .8);
    const shove = h * wave(t, .54) * (.58 + .42 * wave(t, 2.16))
      + (1 - hold) * wave(click, .32) * pulse(click, 0, .14, .78);
    const rise = Math.max(-1.02, 1.76 * h * wave(t, 1.08, -.14) + .94 * peek);
    // Slide along the diagonal so both ends of the sun stay on the bar.
    const slide = .4 * x + .42 * y - .52 * peek;
    pose(root, { x: .55 * x, y: .55 * y, turn: 6 * near + 3 * x + 4.7 * shove, sx: 1 - .12 * hold });
    pose(sun, { x: slide, y: slide, cx: 9, cy: 9, sx: 1 + .26 * peek - .49 * hold });
    pose(bar, { sx: 1 + .052 * near + .085 * shove + .13 * hold });
    set(frame, { d: `M3.59 3.59A2 2 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59M21 ${15 - rise}V${5 - shrug}a2 2 0 0 0-2-2H${9 + .62 * shrug}` });
    set(hills, { d: `M${13.5 - .42 * rise} ${13.5 - .42 * rise}L${6 + 4 * hold + .93 * shrug} 21M${18 + 1.8 * hold} ${12 - rise + 1.8 * hold}L21 ${15 - rise}` });
  };
};

export const ImagePlay: Drawing = root => {
  const frame = path(root, "");
  const sun = part(root, "circle", { cx: 9, cy: 9, r: 2 });
  const hill = path(root, "");
  const play = path(root, "M15 15.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997a1 1 0 0 1-1.517-.86z");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const kick = h * wave(t, .88) + (1 - hold) * (pulse(click, 0, .14, .35) - .48 * pulse(click, .32, .48, .75));
    const bob = h * wave(t, .88, -.16) + (1 - hold) * (1.22 * pulse(click, .07, .26, .51) + .52 * pulse(click, .48, .64, .96));
    const slide = h * wave(t, 1.76, -.22) + .51 * kick;
    const flicker = h * wave(t, .44) + .57 * kick;
    pose(root, { x: .48 * x, y: .62 * y, turn: 3.8 * x - 2 * near + 2.8 * slide });
    pose(play, {
      x: .91 * near + .42 * x + 1.36 * kick - 1.86 * hold, y: .57 * y - .59 * bob,
      turn: 6 * y - 6.5 * kick,
      sx: 1 + .16 * kick - .22 * hold, sy: 1 + .12 * kick - .14 * hold, cx: 18, cy: 18
    });
    pose(sun, { x: .58 * x + .95 * slide + .79 * near, y: .39 * y - 1.48 * bob + .92 * near, cx: 9, cy: 9, sx: 1 - .09 * bob });
    set(frame, { d: `M${21 + .67 * flicker} ${12.17 - .74 * near - .6 * kick - .56 * flicker - .85 * bob}L21 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2H${11 + .55 * kick - .9 * hold}` });
    set(hill, { d: `M${6 + slide} 21l${5 - .78 * hold - .32 * slide} ${-5 - .78 * bob}` });
  };
};

export const ImageSparkles: Drawing = root => {
  const small = path(root, "");
  const big = path(root, "");
  const frame = path(root, "");
  const hill = path(root, "");
  const sun = part(root, "circle", { cx: 9, cy: 9, r: 2 });
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const flash = h * wave(t, 1) + (1 - hold) * (pulse(click, 0, .16, .41) + .43 * pulse(click, .42, .58, .79));
    const echo = h * wave(t, 1, -.19) + (1 - hold) * (pulse(click, .09, .28, .56) + .4 * pulse(click, .5, .67, .93));
    const spin = h * wave(t, 2, -.18) + (1 - hold) * (pulse(click, 0, .22, .5) - .4 * pulse(click, .44, .63, .96));
    const rise = h * wave(t, 1, -.36) + (1 - hold) * (pulse(click, .14, .33, .56) + .32 * pulse(click, .54, .7, .92));
    const a = 1 + .62 * near + .58 * echo - .53 * hold;
    const b = 2 + .27 * near + .89 * flash - .76 * hold;
    const crest = .85 * rise + .57 * spin;
    set(frame, { d: `M21 ${11.873 + .61 * near}V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h${4 - .91 * near - .55 * echo}` });
    pose(root, { x: .55 * x, y: .61 * y, turn: 3 * x + 2.75 * rise - 2.2 * near });
    set(small, { d: `M${14 - a} 3h${2 * a}M14 ${3 - a}v${2 * a}` });
    set(big, { d: `M${20 - b} 6h${2 * b}M20 ${6 - b}v${2 * b}` });
    pose(small, { x: .43 * x - .25 * echo - .36 * near, y: .32 * near + .39 * y - .25 * echo, turn: -23 * echo, cx: 14, cy: 3 });
    pose(big, {
      x: .52 * x + .35 * flash + .52 * near, y: .34 * y - .58 * flash - .35 * near,
      turn: 59 * spin + 11 * near, cx: 20, cy: 6
    });
    pose(sun, { x: .4 * x - .48 * echo - .18 * near, y: .32 * y - 1.25 * rise + .58 * near, cx: 9, cy: 9 });
    set(hill, { d: `M6 21L${15.086 + spin} ${11.914 - crest}a2 2 0 0 1 2.828 0L21 15` });
  };
};

export const ImageUpscale: Drawing = root => {
  const arrow = path(root, "");
  const upper = path(root, "M3 7V5a2 2 0 0 1 2-2");
  const lower = path(root, "M17 21h2a2 2 0 0 0 2-2");
  const edges = path(root, "M21 12v3M9 3h3");
  const picture = part(root, "g");
  const hill = path(picture, "");
  part(picture, "rect", { x: 3, y: 11, width: 10, height: 10, rx: 1 });
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const reach = h * (wave(t, 2.04) + .37 * wave(t, 1.02, -.21))
      + (1 - hold) * (pulse(click, 0, .15, .36) - .58 * pulse(click, .33, .47, .68) + .27 * pulse(click, .61, .74, 1));
    const spread = h * wave(t, 2.04, -.12) + (1 - hold) * (pulse(click, .05, .23, .46) - .49 * pulse(click, .42, .58, .89));
    const grow = h * wave(t, 2.04, -.24) + (1 - hold) * (pulse(click, .13, .33, .59) - .38 * pulse(click, .56, .72, .96));
    const wobble = h * wave(t, .68) + (1 - hold) * wave(click, .35) * pulse(click, .1, .37, .91);
    const tip = 1.02 * near + 1.4 * reach - 2.53 * hold;
    const tail = .39 * near + .65 * grow + 1.09 * hold;
    const arm = 5 + .45 * near + .76 * reach - 1.6 * hold;
    const out = .55 * near + 1.14 * spread + .36 * wobble - .9 * hold;
    pose(root, { x: .56 * x, y: .56 * y, turn: 2.6 * (x + y) });
    set(arrow, { d: `M${21 + tip - arm} ${3 - tip}h${arm}v${arm}M${21 + tip} ${3 - tip}L${16 + tail} ${8 - tail}` });
    pose(upper, { x: -out, y: -out });
    pose(lower, { x: out, y: out });
    pose(edges, { sx: 1 + .09 * out, sy: 1 + .09 * out });
    pose(picture, { sx: 1 + .066 * near + .157 * grow - .24 * hold, cx: 8, cy: 16 });
    set(hill, { d: `M5 21L${9.144 + .65 * wobble} ${16.856 - .42 * near - 1.03 * wobble}a1.21 1.21 0 0 1 1.712 0L13 19` });
  };
};

export const KeySquare: Drawing = root => {
  const head = part(root, "g");
  path(head, "M12.4 2.7a2.5 2.5 0 0 1 3.4 0l5.5 5.5a2.5 2.5 0 0 1 0 3.4l-3.7 3.7a2.5 2.5 0 0 1-3.4 0L8.7 9.8a2.5 2.5 0 0 1 0-3.4z");
  const notch = path(head, "");
  const shaft = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const twist = h * (wave(t, 1.92) + .3 * wave(t, .96))
      + (1 - hold) * (pulse(click, 0, .17, .42) - .56 * pulse(click, .38, .52, .83));
    const swing = h * wave(t, 1.92, -.11) + (1 - hold) * (pulse(click, .04, .24, .45) - .48 * pulse(click, .41, .59, .94));
    const bite = h * wave(t, .48, -.18) + (1 - hold) * (pulse(click, .12, .28, .41) + .81 * pulse(click, .42, .56, .77));
    // Only the outer tooth chatters. The inner step stays fixed on the shaft.
    const tip = .66 * bite - .75 * hold;
    const angle = 12 * near + 19 * twist - 15 * hold;
    const radians = angle * Math.PI / 180;
    const dx = 2 * (Math.cos(radians) - Math.sin(radians));
    const dy = 2 * (Math.cos(radians) + Math.sin(radians));
    pose(root, { x: .55 * x - 1.23 * hold, y: .58 * y + 1.23 * hold, sx: 1 - .106 * hold, turn: 2.5 * x + 1.7 * y + 12 * swing });
    // Twist about the shoulder, keeping the shaft seated under the square.
    pose(head, { cx: 11.4, cy: 12.6, turn: angle });
    const wink = 1.5 - 1.12 * Math.abs(twist);
    set(notch, { d: `M${15.5 - wink} ${8.5 - wink}l${2 * wink} ${2 * wink}` });
    pose(notch, { cx: 15.5, cy: 8.5, turn: 15 * twist });
    set(shaft, {
      d: `M${11.4 - dx} ${12.6 - dy}L2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1` +
        `H${6 + tip}a1 1 0 0 0 1-1V${20 + tip}a1 1 0 0 1 1-1` +
        `H9a1 1 0 0 0 1-1V17a1 1 0 0 1 1-1h.172Q${Math.min(12, 11.4 + dx)} 16 ${11.4 + dx} ${12.6 + dy}`
    });
  };
};
