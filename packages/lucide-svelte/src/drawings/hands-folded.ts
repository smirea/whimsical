import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const HandsFolded: Drawing = root => {
  const palms = part(root, "g");
  const fingers = path(palms, "");
  path(palms, "m17.5 21.5-4.328-4.328A4 4 0 0 1 12 14.343a4 4 0 0 1-1.172 2.829L6.5 21.5");
  const cuffs = [path(palms, "m2 17 5 5"), path(palms, "m22 17-5 5")];
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const sway = over * (carryHover(hold, click) + free * ramp(click, .32, .92));
    const flutter = free * (pulse(click, 0, .17, .36) + .64 * pulse(click, .32, .49, .77));
    const tip = 12 + free * 1.7 * x + 2.6 * sway * wave(t, 2.2);
    const top = 4 - 1.44 * near + .36 * y + 3.38 * hold - flutter + .85 * sway * wave(t, 1.1, -.18);
    const a = tip - 1.95 * flutter, b = tip + 1.95 * flutter;
    const width = 4 - .55 * hold;
    // Keep the heels together through both beats of the flutter.
    const left = `M12 14L${a} ${top}a${width / 2} 2 0 0 0 ${-width} 0L${a - width} ${top + 3}C${a - width} ${top + 4.5} 7 10 7 11v1c0 1-.667 1.667-1 2l-3.5 3.5`;
    const right = `M12 14L${b} ${top}a${width / 2} 2 0 0 1 ${width} 0L${b + width} ${top + 3}C${b + width} ${top + 4.5} 17 10 17 11v1c0 1 .667 1.667 1 2l3.5 3.5`;
    set(fingers, { d: left + right });
    pose(palms, { x: .62 * x, y: .86 * y * (1 - .8 * flutter) + .65 * hold, turn: 4 * x + 5 * sway * wave(t, 2.2, -.13) });
    const shift = .56 * sway * wave(t, 2.2, -.24);
    pose(cuffs[0]!, { x: shift, y: -shift });
    pose(cuffs[1]!, { x: shift, y: shift });
  };
};

export const HardHat: Drawing = root => {
  const helmet = part(root, "g");
  const ridge = path(helmet, "");
  const dome = path(helmet, "");
  part(helmet, "rect", { x: 2, y: 15, width: 20, height: 4, rx: 1 });
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const rock = over * (carryHover(hold, click) + free * ramp(click, .45, .92));
    const rebound = free * (pulse(click, 0, .18, .41) - .4 * pulse(click, .34, .49, .7) + .23 * pulse(click, .62, .74, .95));
    const nod = rock * (1.45 * wave(t, .9) + .62 * wave(t, 1.8, -.15));
    const shoulder = 6 - .95 * near + 3.95 * hold + nod - 2.6 * rebound;
    const bump = rock * wave(t, .9, -.17) + free * pulse(click, .11, .3, .59);
    const crest = shoulder - 1 - 1.1 * bump;
    const end = shoulder + 4 - 1.45 * hold - .65 * bump;
    set(ridge, { d: `M10 ${end}V${crest}a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V${end}` });
    const rise = 6 - 2.4 * hold;
    set(dome, { d: `M4 15V${shoulder + rise}a6 ${rise} 0 0 1 6 ${-rise}M14 ${shoulder}a6 ${rise} 0 0 1 6 ${rise}V15` });
    pose(helmet, { x, y: y * (1 - .86 * rebound) + .85 * hold - .4 * rebound, turn: free * (6 * near + 9 * x) + 10 * rock * wave(t, 1.8, -.16) - 11 * rebound });
  };
};

export const HatGlasses: Drawing = root => {
  const detective = part(root, "g");
  const hat = part(detective, "g");
  path(hat, "m19 11-2.11-6.657a2 2 0 0 0-2.752-1.148l-1.276.61A2 2 0 0 1 12 4H8.5a2 2 0 0 0-1.925 1.456L5 11M2 11h20");
  const specs = part(detective, "g");
  const bridge = path(specs, "");
  for (const cx of [7, 17]) part(specs, "circle", { cx, cy: 18, r: 3 });
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const spy = over * (carryHover(hold, click) + free * ramp(click, .45, .98));
    const peek = free * (pulse(click, 0, .19, .42) - .57 * pulse(click, .36, .55, .87));
    const glance = spy * Math.tanh(2.8 * wave(t, 2.1));
    const wrinkle = spy * wave(t, 1.05, -.12);
    const tilt = spy * wave(t, 2.1, -.18);
    pose(detective, { x: .6 * x, y: .8 * y, turn: 6 * x + 7 * tilt - 6 * peek });
    pose(hat, { cy: 11, y: 1.36 * near + 1.55 * hold - 2.75 * Math.abs(peek) + .47 * wrinkle, turn: 3.5 * tilt, x: -.9 * glance });
    pose(specs, { x: free * x + 2.45 * glance + 3.1 * peek, y: .52 * near + 1.23 * hold + .38 * wrinkle - .75 * Math.abs(peek) });
    set(bridge, { d: `M14 18a2 ${2 + .85 * wrinkle + .62 * peek - .6 * hold} 0 0 0-4 0` });
  };
};

export const HikingStick: Drawing = root => {
  const pole = part(root, "g");
  const shaft = path(pole, "");
  const grip = path(pole, "M16.352 11.648a1.205 1.205 0 0 1-1.704 0l-2.296-2.296a1.205 1.205 0 0 1 0-1.704l.72-.72a2 2 0 0 1 1.022-.546l.599-.12a2 2 0 0 0 1.569-1.57l.12-.598a2 2 0 0 1 .546-1.022l.72-.72a1.205 1.205 0 0 1 1.704 0l2.296 2.296a1.205 1.205 0 0 1 0 1.704l-6.02 6.02a1 1 0 1 0 3 3l.201-.201A7.4 7.4 0 0 0 21 9.93V7");
  const basket = path(pole, "m6 21-3-3");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const stride = over * (carryHover(hold, click) + free * ramp(click, .44, .94));
    const tap = stride * Math.max(0, wave(t, .8, -.12));
    const vault = free * (pulse(click, 0, .2, .47) + .32 * pulse(click, .49, .64, .88));
    const swing = stride * wave(t, 1.6);
    const lean = 6 * x + 4 * y + 6 * near + 12 * swing + 17 * hold - 13 * vault;
    // The grip swivels at the same point the pole enters it.
    pose(grip, { cx: 13.5, cy: 10.5, turn: 12 * stride * wave(t, 1.6, -.19) - 12 * hold + 16 * vault });
    const tuck = 3.8 * vault + .96 * tap;
    set(shaft, { d: `M13.5 10.5L${2 + tuck} ${22 - tuck}` });
    pose(basket, { x: tuck, y: -tuck });
    pose(pole, { turn: lean, x: .65 * x - .7 * vault + 1.45 * swing,
      y: .6 * y - .6 * near + .06 * lean + .82 * swing - 1.4 * tap + .75 * vault + .42 * hold });
  };
};

export const HockeyStick: Drawing = root => {
  const stick = part(root, "g");
  const blade = path(stick, "");
  const bands = [path(stick, "m18.59 11.295-3.578-1.789"), path(stick, "m20.79 6.895-3.578-1.789")];
  const tape = path(stick, "");
  const lid = part(root, "g");
  path(lid, "M11 4v4c0 1.1-2.025 2-4.5 2S2 9.1 2 8V4");
  part(lid, "ellipse", { cx: 6.5, cy: 4, rx: 4.5, ry: 2 });
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const play = over * (carryHover(hold, click) + free * ramp(click, .44, .95));
    const flick = free * (pulse(click, 0, .14, .39) - .34 * pulse(click, .35, .54, .83));
    const shot = free * (pulse(click, .06, .26, .69) - .17 * pulse(click, .61, .78, .96));
    const wind = play * wave(t, 1.7, -.12);
    const lift = 1.05 * near + .24 * y + 1.12 * play * wave(t, .85) - 3.4 * hold + 1.45 * flick;
    set(blade, { d: `M18.21 3.106a2 2 0 0 1 3.579 1.789l-6.895 13.789A6 6 0 0 1 9.529 22L4.5 ${22 - lift}a1 1 0 0 1 0-5L10.028 17a2 2 0 0 0 1.788-1.105z` });
    set(tape, { d: `M7 ${17 - lift * 3.028 / 5.528}V${22 - lift * 2.529 / 5.029}` });
    const slip = .85 * play * wave(t, 1.7, -.26) + flick;
    pose(bands[0]!, { x: -.5 * slip, y: slip });
    pose(bands[1]!, { x: .28 * slip, y: -.56 * slip });
    pose(stick, { x: .95 * x + .72 * wind + .95 * hold - .6 * flick, y: .2 * near - 1.1 * hold + .7 * wind, turn: 3 * x - 7 * wind + 6 * hold + 6 * flick });
    pose(lid, { x: .86 * x + 1.5 * play * wave(t, 1.7, .02) - 1.15 * shot - .74 * near, y: .33 * near + .62 * y + 1.18 * hold - 2.64 * shot + .65 * wind - .78 * flick, cx: 6.5, cy: 6, turn: -10 * wind + 14 * shot });
  };
};

export const HopOff: Drawing = root => {
  const cone = part(root, "g");
  const bottom = part(cone, "g");
  path(bottom, "M10.82 16.12c1.69.6 3.91.79 5.18.85.28.01.53-.09.7-.27");
  const lowerTip = path(bottom, "");
  const fringe = path(bottom, "");
  const top = part(cone, "g");
  path(top, "M17.99 5.52a20.8 20.8 0 0 1 3.15 4.5.8.8 0 0 1-.68 1.13c-1.17.1-2.5.02-3.9-.25");
  const upperTip = path(top, "");
  const side = path(bottom, "");
  const middle = path(bottom, "");
  const crown = path(top, "");
  path(cone, "m2 2 20 20");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const rustle = over * (carryHover(hold, click) + free * ramp(click, .39, .94));
    const flare = free * (pulse(click, 0, .16, .34) - .52 * pulse(click, .28, .44, .6) + .36 * pulse(click, .52, .68, .92));
    const row = (phase: number) => rustle * wave(t, .95, -phase) + free * wave(click, .34, -phase) * pulse(click, 0, .16, .89);
    const first = row(0), next = row(.18), last = row(.36);
    // Compress across the slash, keeping all the cut ends on the line.
    const fold = .036 * near + .055 * hold - .105 * flare;
    for (const half of [top, bottom]) {
      const tuck = fold + .056 * (half === top ? first : next);
      set(half, { transform: `matrix(${1 - tuck} ${tuck} ${tuck} ${1 - tuck} 0 0)` });
    }
    set(crown, { d: `M8.35 2.68a10 10 0 0 1 9.98 1.58c.43.35.4.96-.12 1.17-1.5.6-4.3.98-6.07 ${1.05 + first * 1.1}` });
    set(side, { d: `M4.93 4.93a10 10 0 0 0-.67 13.4c.35.43.96.4 1.17-.12C${6.12 + .68 * first} 16.5 6.5 13.14 6.5 11.5c1.34.45 3.1.9 4.88.62a.85.85 0 0 0 .48-.24` });
    set(middle, { d: `M5.52 17.99c1.05.95 2.91 2.42 4.5 3.15a.8.8 0 0 0 1.13-.68c${.2 + .72 * next} -2.34-.33-5.3-1.57-8.28` });
    set(lowerTip, { d: `M11.14 20.57c.52.24 2.44 1.12 4.08 1.37.46.06.86-.25.9-.71c${.12 + .67 * last} -1.52-.3-3.43-.5-4.28` });
    set(fringe, { d: `M16.13 21.05c1.65 ${.63 + last} 3.68.84 4.87.91a.9.9 0 0 0 .7-.26` });
    set(upperTip, { d: `M20.57 11.14c.24.52 ${1.12 + next} 2.44 1.37 4.08.04.3-.08.59-.31.75` });
    pose(cone, { x: .8 * x, y: .85 * y - hold - .9 * flare, turn: 5 * x - 3 * y + 8 * rustle * wave(t, 1.9) - 14 * hold + 7 * flare, sx: 1 - .1 * hold });
  };
};

export const IceSkate: Drawing = root => {
  const skate = part(root, "g");
  const boot = path(skate, "");
  const lace = path(skate, "");
  const runner = path(skate, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const glide = over * (carryHover(hold, click) + free * ramp(click, .39, .94));
    const kick = free * (pulse(click, 0, .18, .4) - .44 * pulse(click, .34, .52, .74) + .15 * pulse(click, .65, .78, .99));
    const edge = glide * wave(t, 2.4, -.21);
    const tug = glide * wave(t, 1.2, -.12);
    const bend = .95 * near + 2.15 * glide * wave(t, 2.4) + 1.55 * hold - 2.75 * kick;
    const low = 1.52 * hold + .74 * tug - .7 * kick;
    const tongue = 12 + bend;
    const ankle = tongue - bend / (9 - low);
    set(boot, { d: `M${ankle} ${3 + low}l${-5.55 - 1.46 * hold} 1.585A2 2 0 0 0 ${ankle - 7 - 1.46 * hold} ${6.51 + low}L5 16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2 3 3 0 0 0-1.8-2.8L12 11l-3 1M${tongue} ${2 + low}L12 11` });
    const knot = 12 + bend * 4 / 9;
    set(lace, { d: `M${knot} ${7 + 4 * low / 9}l${-3 - .58 * tug - .5 * kick + .5 * hold} 1` });
    const rock = .72 * edge - .91 * kick;
    set(runner, { d: `M8 18V${22 - rock * .8}M16 18V${22 + rock * .8}M3 ${22 - rock * 1.8}L17 ${22 + rock}c2.1 0 3.9-1.1 5-2.7` });
    pose(skate, { x: 1.55 * x + .66 * near + 1.8 * edge - 1.93 * hold - 1.3 * kick, y: .8 * y - 1.3 * kick - .58 * tug + 1.25 * hold, turn: -3 * near + 3 * y + 7 * edge - 16 * kick + 9 * hold });
  };
};

export const InspectionPanel: Drawing = root => {
  const panel = part(root, "g");
  const frame = part(panel, "rect", { rx: 2 });
  const screws = [[7, 7], [17, 7], [17, 17], [7, 17]].map(([cx, cy]) => ({
    cx: cx!, cy: cy!, head: path(panel, ""),
  }));
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const spy = over * (carryHover(hold, click) + free * ramp(click, .43, .88));
    const knock = free * (pulse(click, 0, .17, .42) - .28 * pulse(click, .38, .54, .85));
    const inset = 1.75 * hold - .92 * knock;
    set(frame, { x: 3 + inset, y: 3 + inset, width: 18 - inset * 2, height: 18 - inset * 2 });
    screws.forEach(({ cx, cy, head }, i) => {
      const phase = t / 2 - i / 4;
      const lift = spy * ((1 + wave(phase, 1, .25)) / 2) ** 4;
      const delay = .063 * i;
      const pop = free * pulse(click, delay, .17 + delay, .55 + delay);
      const slit = (i === 0 ? .86 * near * Math.max(0, free - spy - pop) : 0) + 1.25 * lift + 1.27 * pop;
      const length = .01 + 2 * slit;
      set(head, { d: `M${cx - slit} ${cy}h${length}` });
      pose(head, { cx, cy, x: (12 - cx) * (inset + .69 * slit) / 5, y: (12 - cy) * (inset + .69 * slit) / 5,
        turn: 45 * near + 88 * lift * wave(phase, 1) + 90 * pop, sx: 1 + .23 * pop });
    });
    pose(panel, { x: x - 1.28 * spy * wave(t, 2, .36), y: y - 1.28 * spy * wave(t, 2, .11) + 1.3 * hold,
      turn: 5 * near + 4 * x + 7 * spy * wave(t, 1.0) - 11 * knock });
  };
};

// The open end can feed in or out independently of the arrow at the tangent.
function iteration(root: SVGGElement, direction: 1 | -1) {
  const curl = part(root, "g");
  const arc = path(curl, "");
  const head = path(curl, "");
  return (radius: number, end: number, feed: number, angle: number, dx: number, dy: number) => {
    const start = 12 - direction * radius * Math.cos(feed);
    const tip = 12 - direction * end;
    const base = 10 + radius;
    set(arc, { d: `M${start} ${10 + radius * Math.sin(feed)}A${radius} ${radius} 0 1 ${direction === 1 ? 1 : 0} 12 ${base}H${tip}` });
    set(head, { d: `M${tip + 4 * direction} ${base - 4}L${tip} ${base}l${4 * direction} 4` });
    pose(curl, { x: dx, y: dy, turn: angle });
  };
}

export const IterationCcw: Drawing = root => {
  const draw = iteration(root, -1);
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const rewind = over * (carryHover(hold, click) + free * ramp(click, .42, .98));
    const jump = free * (pulse(click, 0, .18, .43) - .31 * pulse(click, .37, .54, .77) + .12 * pulse(click, .68, .79, .97));
    const pull = rewind * (.74 * wave(t, .825, -.13) + .42 * wave(t, 1.65));
    const spool = rewind * wave(t, 1.65, -.17);
    draw(8 - 1.98 * hold - .7 * pull, 8 + 1.42 * near + 1.4 * spool - 3.4 * hold + 1.45 * jump,
      -.23 * near + .31 * spool - .24 * hold - .32 * jump,
      -11 * near + 6 * x - 24 * pull + 18 * hold - 42 * jump, x - .75 * jump, y + .75 * spool + hold);
  };
};

export const IterationCw: Drawing = root => {
  const draw = iteration(root, 1);
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const stir = over * (carryHover(hold, click) + free * ramp(click, .48, 1));
    const twirl = free * (pulse(click, 0, .21, .52) - .16 * pulse(click, .45, .62, .79) + .09 * pulse(click, .73, .84, 1));
    const across = stir * wave(t, 2.5);
    const down = stir * wave(t, 2.5, -.25);
    const dip = stir * wave(t, 1.25, -.12);
    draw(8 + .65 * dip - 1.32 * hold, 8 + 1.18 * (stir - down) + 1.4 * Math.abs(twirl),
      -.24 * near - .35 * across - .42 * hold + .25 * twirl,
      free * (14 * near + 5 * y) + 22 * across - 9 * dip - 9 * hold + 29 * twirl,
      x + 1.4 * across + .86 * twirl, y + 1.26 * down - 2.35 * hold + .83 * twirl);
  };
};
