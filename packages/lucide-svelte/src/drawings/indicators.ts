import { part, path, pose, pulse, set, wave, type Drawing } from "../runtime/art.js";

// The inspector compares the two ruled strokes while the bottom of the file gives way.
export const FolderX: Drawing = root => {
  const folder = path(root, "");
  const falling = path(root, "");
  const rising = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.1;
    const strike = pulse(click, 0, .17, .54);
    const rebound = pulse(click, .34, .58, 1);
    const free = 1 - hold;
    const check = free * over * (1 - strike);
    const brow = check * (pulse(beat, 0, .27, .91) - .45 * pulse(beat, .82, 1.18, 1.86));
    const sag = check * (1.45 * wave(t, 2.1, -.38) + .55 * wave(t, 1.05, .12)) + free * rebound;
    const lean = check * .94 * wave(t, 1.05, -.18);
    const top = 6 + 2.7 * hold + .56 * sag + free * (.58 * y - .5 * near - .65 * strike);
    const bottom = 20 + sag + free * (.5 * y + .4 * near);
    const tab = 3 - 2.15 * hold + free * (.52 * near - .35 * y + .85 * strike - .65 * rebound) + brow;
    const shoulder = 12.1 + free * (1.65 * x + .7 * near) + brow;
    set(folder, { d: `M20 ${bottom}a2 2 0 0 0 2-2L${22 + lean} ${top + 2}a2 2 0 0 0-2-2H${shoulder + lean}
      a2 ${2 * tab / 3} 0 0 1-1.69 ${-.3 * tab}l-.81 ${-.4 * tab}a2 ${2 * tab / 3} 0 0 0-1.67 ${-.3 * tab}
      H${4 + lean}a2 2 0 0 0-2 2L2 ${bottom - 2}a2 2 0 0 0 2 2Z` });

    const snip = check * (pulse(beat, .14, .54, .95) - .9 * pulse(beat, .73, 1, 1.63) + .35 * wave(t, 1.05, .27));
    const reach = 2.5 - .55 * hold + free * (.3 * near + .93 * strike - .28 * rebound);
    const dx = reach - .94 * snip, dy = reach + .47 * snip;
    const cx = 12 + free * 1.5 * x + lean;
    const cy = (top + bottom) / 2 + free * .56 * y - .33 * sag;
    const weight = 2 + .36 * hold;
    set(falling, { d: `M${cx - dx} ${cy - dy}l${2 * dx} ${2 * dy}`, "stroke-width": weight });
    set(rising, { d: `M${cx + dx} ${cy - dy}l${-2 * dx} ${2 * dy}`, "stroke-width": weight });
  };
};

// The biscuit taps the corner. The seam hinges at its far end in answer.
export const PackagePlus: Drawing = root => {
  const box = part(root, "g");
  path(box, "M12 22V12");
  const carton = path(box, "");
  path(box, "M3.29 7 12 12l8.71-5");
  const seam = path(box, "");
  const plus = path(root, "M16 17h6M19 14v6");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.8;
    const pop = pulse(click, 0, .18, .52);
    const landing = pulse(click, .33, .57, 1);
    const free = 1 - hold;
    const loop = over * (1 - pop);
    const tap = loop * pulse(beat, .04, .48, 1.24);
    const hop = loop * (pulse(beat, 0, .26, .5) + .85 * pulse(beat, .49, .79, 1.19) + .51 * pulse(beat, 1.25, 1.51, 1.79));
    const lid = loop * (pulse(beat, .44, .72, 1.28) - .35 * pulse(beat, 1.16, 1.5, 1.78));
    const squash = .24 * hold + free * (.069 * near + .039 * y + .105 * tap - .11 * lid - .105 * pop + .06 * landing);
    pose(box, { cy: 17, sx: 1 + .04 * hold, sy: 1 - squash,
      x: free * (.69 * x - .52 * tap), y: free * (-.97 * hop + .54 * loop * wave(t, .9, .02)),
      turn: free * (2.4 * x + loop * 4.7 * wave(t, 1.8, .36)) });
    // Fold the side away as the biscuit rises into the notch.
    const tuck = .76 * hold + free * (.31 * near + .68 * tap + .54 * landing + .34 * hop);
    const notch = .96 * hold + free * (.28 * near + 1.41 * hop + .7 * tap + 1.21 * pop);
    set(carton, { d: `M21 ${10.535 - notch}V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4
      A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l${1.675 - tuck} ${-.955 + .57 * tuck}` });
    const lift = free * (.61 * near + .32 * x + 1.07 * lid + 1.19 * pop - .63 * landing);
    set(seam, { d: `M7.5 4.27q4.5 ${2.574 - 2 * lift} 8.997 5.148` });
    pose(plus, { cx: 19, cy: 17, x: -1.18 * hold + free * (-.54 * near + .43 * x - .82 * tap + .63 * hop + .93 * pop + .38 * landing),
      y: .04 * hold + free * (.38 * y - 1.51 * hop - 1.9 * pop + .16 * landing - .21 * tap),
      sx: 1 - .11 * hold - free * .065 * tap, sy: 1 - .12 * hold + free * (.08 * hop - .14 * tap + .08 * pop) });
  };
};

// The lip stays pinned to the diagonal. Even the loudest breath gets only two scraps of sound.
export const VolumeOff: Drawing = root => {
  const inner = path(root, "M16 9a5 5 0 0 1 .95 2.293");
  const outer = path(root, "M19.364 5.636a9 9 0 0 1 1.889 9.96");
  const cone = path(root, "");
  const tip = path(root, "M9.828 4.172A.686.686 0 0 1 11 4.657v.686");
  path(root, "m2 2 20 20");

  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2.4;
    const puff = pulse(click, 0, .18, .55);
    const free = 1 - hold;
    const loop = over * (1 - puff);
    const swell = free * (.55 * near + loop * (.93 * wave(t, 2.4, -.09) + .31 * wave(t, 1.2, .1))
      + 1.2 * puff - .54 * pulse(click, .36, .61, 1)) - 1.47 * hold;
    const twitch = free * (loop * (pulse(beat, .61, .79, 1.1) - .56 * pulse(beat, 1, 1.22, 1.62))
      + pulse(click, .09, .29, .62) - .36 * pulse(click, .54, .72, 1));
    const breath = free * loop * wave(t, 1.2, -.19);
    const lip = 11 + 1.34 * swell + .84 * breath + free * (1.07 * x + .43 * y);
    const end = 19.298 + 1.34 * swell - .86 * breath + free * 1.31 * y;
    const back = 2 - .45 * swell + .84 * breath + free * (.75 * x + .67 * near);
    const base = 16 + .94 * swell + free * (.88 * y + 1.34 * loop * wave(t, 1.2, -.28));
    set(cone, { d: `M7 7l-.587.587A1.4 1.4 0 0 1 5.416 8H${back + 1}a1 1 0 0 0-1 1V${base - 1}
      a1 1 0 0 0 1 1H${Math.max(back + 1.25, 5.416 + .47 * (lip - 11))}a1.4 1.4 0 0 1 .997.413L${lip - 1.204} ${end + .499}
      A.705.705 0 0 0 ${lip} ${end}V${lip}` });
    pose(tip, { x: lip - 11, y: Math.min(lip - 11, -.55 * swell + free * .73 * y) });
    const drift = free * (.53 * x + .94 * loop * wave(t, 1.2, .08)) + .48 * twitch;
    const pitch = free * (.73 * y - 1.17 * loop * wave(t, 2.4, -.32));
    const height = 1 + .12 * swell - .15 * twitch;
    pose(inner, { cx: 16, cy: 9, x: .7 * drift + .36 * twitch,
      y: Math.min(.94 + .66 * drift, -.96 * twitch + .66 * pitch), sy: 1 + .32 * twitch });
    pose(outer, { cx: 20, cy: 10, x: drift,
      y: Math.min(pitch, .65 + drift - 5.596 * (height - 1)), sy: height });
  };
};

// Equal travel on a single cord. The heads fan out just after each stop.
export const ArrowUpDown: Drawing = root => {
  const down = path(root, "");
  const rightShaft = path(root, "");
  const up = path(root, "");
  const leftShaft = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const shoot = pulse(click, 0, .17, .47);
    const recoil = pulse(click, .32, .54, .94);
    const loop = over * (1 - shoot);
    const travel = free * (loop * (2.22 * wave(t, 1.9) + .27 * wave(t, 1.9 / 3))
      + 1.74 * shoot - 1.09 * recoil);
    const flare = free * (loop * wave(t, .95, -.34) + 1.13 * pulse(click, .04, .24, .6) - .44 * pulse(click, .48, .72, 1));
    const bias = free * (1.61 * x + .82 * y) * (1 - .65 * over) * (1 - .67 * shoot);
    const spread = free * (.76 * near - .46 * flare + .45 * loop * wave(t, .95, .09)) - .9 * hold;
    const reach = 8 + travel - 4 * hold;
    const width = 4 + .99 * flare - 1.22 * hold;
    const depth = 4 - .58 * flare - .5 * hold;
    const tail = 8 - 3.75 * hold - .93 * travel + free * .82 * loop * wave(t, 1.9, -.19);
    const right = 17 + spread, left = 7 - spread;
    set(down, { d: `M${right - width} ${12 + reach + bias - depth}l${width} ${depth}l${width} ${-depth}` });
    set(rightShaft, { d: `M${right} ${12 + reach + bias}V${12 - tail - .64 * bias}` });
    set(up, { d: `M${left - width} ${12 - reach + bias + depth}l${width} ${-depth}l${width} ${depth}` });
    set(leftShaft, { d: `M${left} ${12 - reach + bias}V${12 + tail - .64 * bias}` });
  };
};

// A nudge from below buckles the rule, then unseats the rings in succession.
export const CalendarArrowUp: Drawing = root => {
  const page = path(root, "");
  const rule = path(root, "");
  const rings = path(root, "");
  const arrow = path(root, "");
  const shaft = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.7;
    const jump = pulse(click, 0, .16, .5);
    const free = 1 - hold;
    const loop = over * (1 - jump);
    const rise = free * (.85 * near - .57 * y + loop * (1.84 * pulse(beat, 0, .4, .83)
      - 1.19 * pulse(beat, .68, 1.03, 1.56)) + 1.65 * jump - .92 * pulse(click, .36, .57, 1));
    const flip = free * (loop * (pulse(beat, .28, .55, 1) - .69 * pulse(beat, .86, 1.3, 1.7))
      + pulse(click, .06, .24, .61) - .49 * pulse(click, .48, .7, 1));
    const sway = free * (.72 * x + loop * .75 * wave(t, 1.7, -.08));
    const top = 3 + 2.49 * hold + free * (.41 * near + .42 * y - .68 * flip + .79 * loop * wave(t, .85, .31));
    const header = top + 6 - hold - .7 * flip;
    const bottom = 21 - .47 * hold + free * (.45 * y + loop * .94 * wave(t, 1.7, .34));
    const left = 3 + sway, right = 21 + sway;
    set(page, { d: `M${right} ${Math.max(header + 1.32, 12.343 - .91 * rise + 1.31 * hold)}V${top + 2}
      a2 2 0 0 0-2-2H${left + 2}a2 2 0 0 0-2 2V${bottom - 2}a2 2 0 0 0 2 2H${12 + .48 * sway - 1.31 * hold}` });
    set(rule, { d: `M${left} ${header}q11 ${-2.14 * flip} 18 0` });
    const first = free * (loop * pulse(beat, .45, .68, .98) + pulse(click, .11, .33, .68));
    const second = free * (loop * pulse(beat, .62, .86, 1.22) + pulse(click, .23, .47, .91));
    const ringY = top - 1 - free * .57 * near + .6 * hold;
    set(rings, { d: `M${8 + sway - .59 * second} ${ringY + free * .53 * x - 1.12 * second}v${3 + .68 * second}
      M${16 + sway + .59 * first} ${ringY - free * .53 * x - 1.12 * first}v${3 + .68 * first}` });
    const cx = 18 + free * .63 * x;
    const tip = Math.max(header + 3.52 - .47 * flip, 15 - rise + 1.9 * hold);
    const barb = 3 + .84 * hold + .26 * flip;
    set(arrow, { d: `M${cx - barb} ${tip + 3 - hold}l${barb} ${hold - 3}l${barb} ${3 - hold}` });
    set(shaft, { d: `M${cx} ${tip}v${6 - 1.62 * hold + .29 * rise}` });
  };
};

// The long hand winds forward in a hurry, dragging its short companion a little way along.
export const ClockExclamationPoint: Drawing = root => {
  const rim = path(root, "M21.25 8.2A10 10 0 1 0 16 21.16");
  const hands = path(root, "");
  const bar = path(root, "");
  const dot = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.5;
    const free = 1 - hold;
    const jump = pulse(click, 0, .17, .52);
    const loop = over * (1 - jump);
    const catchUp = loop * (pulse(beat, .03, .24, .83) - .62 * pulse(beat, .66, .95, 1.42));
    const worry = loop * wave(t, .75, .12);
    const minute = (43 * hold + free * (16 * near + 10 * x + 7 * y + 38 * catchUp + 5 * worry
      - 20 * jump + 18 * pulse(click, .31, .52, .97))) * Math.PI / 180;
    const hour = (116.565 - 14 * hold + free * (14 * catchUp - 6 * worry - 6 * jump)) * Math.PI / 180;
    const long = 6 - 1.75 * hold - free * .79 * Math.max(0, catchUp), short = Math.sqrt(20) - .99 * hold;
    const cx = 12 + free * (.69 * x + .56 * worry);
    const cy = 12 + .86 * hold + free * (.65 * y - .74 * catchUp);
    pose(rim, { x: cx - 12, y: cy - 12, sy: 1 - .14 * hold + .046 * free * worry, sx: 1 - .04 * hold });
    set(hands, { d: `M${cx + long * Math.sin(minute)} ${cy - long * Math.cos(minute)}
      L${cx} ${cy}l${short * Math.sin(hour)} ${-short * Math.cos(hour)}` });
    const lift = free * (loop * (pulse(beat, .22, .44, .8) - .49 * pulse(beat, .76, 1.01, 1.4))
      + jump - .46 * pulse(click, .37, .57, .97));
    const bounce = free * (loop * pulse(beat, .39, .63, 1.04) + pulse(click, .13, .34, .68) + .32 * pulse(click, .59, .76, 1));
    const markX = 20 + free * (.63 * x + .51 * lift + .61 * Math.max(0, catchUp) + .4 * worry);
    const base = 17 + .56 * hold - .97 * lift - .64 * bounce;
    set(bar, { d: `M${markX} ${Math.max(11.44 + cy - 12, 12 - free * near - 1.58 * lift + 2.58 * hold)}V${base}` });
    set(dot, { d: `M${markX} ${Math.max(base + 3.39, 21 - 1.79 * bounce + .39 * lift)}h.01` });
  };
};

// A telegram in block capitals. The stamp throws the dot, then the corner, off the desk.
export const MessageSquareExclamationPoint: Drawing = root => {
  const bubble = path(root, "");
  const bar = path(root, "");
  const dot = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 1.6;
    const free = 1 - hold;
    const pop = pulse(click, 0, .16, .49);
    const loop = over * (1 - pop);
    const stretch = free * (loop * pulse(beat, 0, .38, .63) + pop);
    const stamp = free * (loop * (pulse(beat, .43, .62, .91) - .4 * pulse(beat, .83, 1.04, 1.47))
      + .58 * pulse(click, .32, .52, .91));
    const bounce = free * (loop * (pulse(beat, .62, .82, 1.08) + .43 * pulse(beat, 1.05, 1.24, 1.54))
      + pulse(click, .1, .32, .61) + .33 * pulse(click, .53, .74, 1));
    const kick = free * (loop * wave(t, .8, .23) * (.44 + .73 * pulse(beat, .54, .79, 1.17))
      + pulse(click, .16, .35, .61) - .55 * pulse(click, .48, .7, 1));
    const top = 3 + 3.05 * hold + 1.48 * stamp - 1.42 * stretch + free * (.6 * y - .52 * near);
    const bottom = 19 - .57 * hold + 1.2 * stamp - .67 * bounce + free * (.62 * y + .4 * near + .67 * loop * wave(t, .8, .06));
    const inset = free * (.86 * stretch - .4 * stamp + .64 * x);
    const tail = Math.max(2.21, 2.788 - .41 * hold - free * .32 * near + 1.94 * kick);
    const corner = 2 + inset + free * (.76 * near + .78 * x) - 1.09 * kick;
    set(bubble, { d: `M${22 - inset + free * 1.28 * x} ${bottom - 2}a2 2 0 0 1-2 2H${corner + 4.828}
      a2 2 0 0 0-1.414 .586L${corner + 1.212} ${bottom + tail}a.71.71 0 0 1-1.212-.502
      L${2 + inset} ${top + 2}a2 2 0 0 1 2-2H${20 - inset + free * 1.28 * x}a2 2 0 0 1 2 2Z` });
    const lean = free * (1.87 * x + loop * 1.26 * wave(t, 1.6, -.12));
    const baseline = bottom - 4 + .41 * hold - 1.09 * bounce;
    const end = baseline - 4 + .46 * hold + .41 * stamp;
    const height = 4 - 1.47 * hold + 1.68 * stretch - 1.17 * stamp + free * .48 * near;
    set(bar, { d: `M${12 + 1.39 * lean} ${Math.max(top + 3.25, end - height)}L${12 + .64 * lean} ${end}`,
      "stroke-width": 2 + .47 * hold + .21 * stamp });
    set(dot, { d: `M${12 + .3 * lean} ${baseline}h.01`, "stroke-width": 2 + .25 * hold });
  };
};

// The shut window has two free corners. The cut ends slide on the diagonal rails.
export const MessageSquareOff: Drawing = root => {
  const lower = path(root, "");
  const upper = path(root, "");
  path(root, "m2 2 20 20");

  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const step = pulse(click, 0, .18, .54);
    const loop = free * over * (1 - step);
    const air = loop * (1.24 * wave(t, 2.5, -.04) + .47 * wave(t, 1.25, .04))
      - free * (1.61 * step - .67 * pulse(click, .36, .61, 1));
    const slide = 2.3 * loop * wave(t, 1.25, .13);
    const wag = loop * (wave(t, 1.25, -.17) + .59 * pulse(t % 2.5, 1.42, 1.69, 2.04))
      + free * (pulse(click, .07, .28, .62) - .58 * pulse(click, .49, .71, 1));
    const left = Math.max(1.65, 2 + free * (.89 * near + .94 * x + .52 * y) - .71 * air + .38 * slide + 1.47 * hold);
    const retreat = 1.85 * hold;
    const top = left + 1 + retreat;
    const floor = Math.min(20.3, 19 + free * (.78 * y - .36 * near) + .87 * air + .68 * slide - .72 * hold);
    const tip = Math.max(1.3, left + .86 * wag + .53 * hold);
    const cut = Math.min(22.7 - floor, Math.max(2, 2.788 - .58 * wag - .58 * hold));
    set(lower, { d: `M${floor - retreat} ${floor}H${left + 4.828}a2 2 0 0 0-1.414 .586
      L${tip + 1.212} ${floor + cut}a.7.7 0 0 1-1.212-.502Q${left} ${floor + 1} ${left} ${floor}
      V${top + 2}a2 2 0 0 1 1.184-1.826` });
    const right = Math.min(22.9, 22 + free * (.89 * x - 1.08 * near) + .93 * air - .55 * slide - .36 * hold);
    const gap = 5.656 + 2.48 * hold + .39 * air;
    set(upper, { d: `M${top + gap} ${top}H${right - 2}a2 2 0 0 1 2 2V${right - gap}` });
  };
};

// The single foot shuffles under the weight of the clock. Only the far bell can twitch.
export const AlarmClockOff: Drawing = root => {
  const clock = part(root, "g");
  path(clock, "M6.87 6.87a8 8 0 1 0 11.26 11.26");
  const crown = part(root, "g");
  path(crown, "M19.9 14.25a8 8 0 0 0-9.15-9.15");
  const foot = path(clock, "M6.26 18.67 4 21");
  const bell = path(crown, "m22 6-3-3");
  path(root, "M2 2 22 22");
  path(root, "M4 4 2 6");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.6;
    const free = 1 - hold;
    const hop = pulse(click, 0, .18, .53);
    const drop = pulse(click, .32, .55, 1);
    const loop = free * over * (1 - hop);
    const twitch = loop * (pulse(beat, .02, .19, .42) - .69 * pulse(beat, .32, .49, .75))
      + free * (pulse(click, .05, .23, .48) - .41 * pulse(click, .36, .58, .93));
    const rock = loop * (wave(t, 2.6, -.06) + .38 * wave(t, 1.3, .26));
    const shuffle = loop * (pulse(beat, 1.28, 1.62, 1.94) - .75 * pulse(beat, 1.85, 2.08, 2.49));
    const settle = loop * wave(t, 1.3, -.32) - .62 * shuffle - .93 * loop * pulse((beat + .27) % 2.6, 0, .32, .69);
    const dx = .92 * shuffle - .74 * twitch + free * (.8 * x + .39 * y - .83 * hop + .38 * drop) + 1.14 * rock + .78 * settle;
    const dy = free * (.79 * y + .41 * x - 1.51 * hop + .81 * drop + .56 * near) + .81 * rock + .93 * settle;
    const squat = .22 * hold + .069 * settle + free * (.071 * drop - .044 * hop);
    const slide = .5 * (dx + dy) + loop * (.86 * pulse(beat, .47, .76, 1.18) - .86 * pulse(beat, 1.17, 1.43, 1.74));
    // Scale along the diagonal so both ends ride the slash through the whole rock.
    pose(clock, { x: slide, y: slide + .68 * hold, sx: 1 - squat });
    // Slide parallel to the slash so neither end of the upper arc can close the gap.
    const chase = .46 * slide - .6 * settle - .47 * free * near + .3 * shuffle;
    pose(crown, { cx: 15, cy: 9, x: chase + .51 * hold, y: chase - .51 * hold, sx: 1 - .16 * hold });
    pose(foot, { cx: 6.26, cy: 18.67, turn: 39 * shuffle - 14 * hold + 19 * free * drop, sy: 1 - .1 * hold });
    pose(bell, { cx: 20.5, cy: 4.5, turn: 9 * twitch - 2 * rock, x: .19 * twitch, y: -.23 * Math.abs(twitch) });
  };
};

// The two banks slip past each other. Inflate the high lobe before the little one catches up.
export const CloudOff: Drawing = root => {
  const top = path(root, "");
  const base = path(root, "");
  path(root, "m2 2 20 20");

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const swell = pulse(click, 0, .18, .56);
    const sigh = pulse(click, .37, .64, 1);
    const loop = over * (1 - swell);
    const puff = free * (.47 * near + loop * (1.22 * wave(t, 2.6, .01) + .45 * wave(t, 1.3, -.07))
      + 1.31 * swell - .68 * sigh);
    const slip = free * (loop * (1.58 * wave(t, 2.6, -.21) + 1.12 * wave(t, 1.3, .22)) - .67 * swell + .47 * sigh);
    const trail = free * (loop * 1.51 * wave(t, 1.3, -.17) + pulse(click, .11, .34, .7) - .4 * pulse(click, .52, .76, 1));
    const drift = free * .63 * (x + y);
    const ridge = 10 + .76 * slip + drift - .64 * puff - 1.67 * hold;
    const high = ridge - 4.726 - 1.16 * puff + 1.08 * hold + free * .44 * y;
    const lip = 15.71 + .58 * slip + drift + free * .58 * x + .9 * hold;
    const start = Math.max(high + 5.666 + 2 * hold, lip - 4.77 - .65 * puff + 1.42 * hold);
    const radius = 4.5 - 1.09 * hold + .52 * trail;
    const nose = 17.5 + .53 * slip + drift + free * .51 * x + .83 * hold;
    const edge = nose + .938222 * radius;
    const end = Math.min(edge - 5.665 - 1.99 * hold, ridge + 1.346 * radius);
    set(top, { d: `M${start} ${high}A7 ${7 + 1.26 * puff} 0 0 1 ${lip} ${ridge}H${nose}
      A${radius} ${radius} 0 0 1 ${edge} ${end}` });

    const floor = 19 - .73 * slip + drift + .72 * trail + free * .64 * y + 1.34 * hold;
    const cut = 5.79 - .72 * slip + drift - .73 * puff;
    const heel = 9 - .7 * slip + drift + free * .65 * x + .51 * trail + .61 * hold;
    const width = 7 + .43 * puff + .27 * trail - 1.35 * hold;
    set(base, { d: `M${floor - .204 - 3.36 * hold} ${floor - .19}a4.5 4.5 0 0 1-1.296 .19H${heel}
      A${width} ${(floor - cut + .01 - 3.36 * hold) * 7 / 13.22} 0 0 1 ${cut} ${cut - .01 + 3.36 * hold}` });
  };
};
