import { mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// The clerk checks the second stroke, then tries to hide the pen behind a shrug.
export const UserPen: Drawing = root => {
  const head = part(root, "circle", { r: 4 });
  const shoulder = path(root, "");
  const pen = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 1.9;
    const free = 1 - hold;
    const flick = free * pulse(click, 0, .2, .61);
    const look = free - flick;
    const play = over * look;
    const stroke = play * (pulse(beat, 0, .23, .43) + 1.16 * pulse(beat, .39, .61, .84));
    const inspect = play * pulse(beat, .69, 1.04, 1.57);
    const nod = free * (pulse(click, .15, .4, .69) - .35 * pulse(click, .62, .76, 1));
    const shrug = play * pulse(beat, 1.1, 1.44, 1.87) + free * pulse(click, .41, .61, .97);
    const watch = look * (1 - .63 * over);
    set(head, {
      cx: 10 + watch * (1.16 * x + .48 * near) + 1.64 * inspect + 1.76 * hold - .52 * shrug,
      cy: 7 + watch * y + .85 * inspect + .96 * nod + .86 * hold - .74 * shrug - .44 * stroke,
    });
    const rise = 1.42 * shrug + .45 * stroke - .62 * hold;
    set(shoulder, { d: `M${11.5 - .53 * shrug} ${15 - rise}H7a4 4 0 0 0-4 4V21` });

    // Shorten along the slant, keeping the point and the rounded cap full width.
    const cut = 1.42 * hold + .61 * stroke + .73 * flick + .35 * near * look;
    set(pen, { d: `M${21.378 - cut} ${16.626 + cut}a1 1 0 0 0-3.004-3.004L14.364 17.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z` });
    pose(pen, {
      cx: 17.5, cy: 17.5,
      x: .76 * stroke + .94 * flick - .87 * hold + .48 * x * watch,
      y: -1.85 * stroke - 2.18 * flick + .32 * hold - .68 * near * look + .44 * y * watch,
      turn: watch * (7 * near - 9 * x - 9 * y) - 12 * stroke + 7 * inspect - 5 * shrug - 12 * flick + 6 * hold,
    });
  };
};

// The bowl and downstroke share a tangent even when the bowl rolls off centre.
export const AtSign: Drawing = root => {
  const bowl = part(root, "circle");
  const tail = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const sweep = free * pulse(click, 0, .21, .64);
    const recoil = free * pulse(click, .46, .64, .98);
    const look = (free - sweep) * (1 - .7 * over);
    const play = over * (free - sweep) * (1 - .72 * recoil);
    const beat = t % 2;
    const unwind = play * (pulse(beat, 0, .64, 1.43) - .14 * pulse(beat, 1.37, 1.62, 2));
    const roll = play * (pulse(beat, .32, .95, 1.59) - .52 * pulse(beat, 1.5, 1.77, 2))
      + free * (pulse(click, .03, .29, .63) - .32 * pulse(click, .57, .73, 1));
    const cx = 12 + .98 * x * look + .88 * roll - .47 * hold;
    const cy = 12 + 1.15 * y * look + 1.42 * roll - .72 * unwind - .4 * hold;
    const r = 4 - .72 * hold - .26 * near * look - .34 * roll + .42 * sweep;
    const stem = cx + r;
    const angle = Math.atan2(8, 6) + .46 * near * look + 1.12 * unwind + 1.24 * sweep - .22 * recoil - .18 * hold;
    const bottom = cy + 1;
    set(bowl, { cx, cy, r });
    set(tail, { d: `M${stem} ${cy - r}v${r + 1}C${stem} ${bottom + 4} 22 17 22 13V12A10 10 0 1 0 ${12 + 10 * Math.cos(angle)} ${12 + 10 * Math.sin(angle)}` });
    const curl = play * (pulse(beat, .64, 1.08, 1.39) - .72 * pulse(beat, 1.36, 1.63, 1.98) + .39 * pulse((beat + .2) % 2, 0, .23, .52));
    pose(root, { turn: 11 * curl, x: .7 * curl, y: -.66 * curl, sx: 1 - .09 * hold + .038 * unwind, sy: 1 - .07 * hold - .045 * unwind + .05 * roll });
  };
};

// Both arms draw in together. The second one flings out late enough to rock the sign.
export const OctagonX: Drawing = root => {
  path(root, "m2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z");
  const arms = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 1.6;
    const free = 1 - hold;
    const snap = free * pulse(click, 0, .18, .58);
    const play = over * (free - snap);
    const gaze = (free - snap) * (1 - .68 * over);
    const brace = play * pulse(beat, 0, .28, .54);
    const reach = 3 + .51 * near * gaze - 1.04 * brace + 1.42 * snap
      - .47 * free * pulse(click, .42, .6, .94);
    const first = reach + 1.62 * play * pulse(beat, .28, .5, .96);
    const last = reach + 1.56 * play * pulse(beat, .49, .72, 1.21);
    const rock = play * (pulse(beat, .39, .68, .94) - pulse(beat, .94, 1.16, 1.42) + .38 * pulse(beat, 1.42, 1.51, 1.6));
    const shake = free * (pulse(click, .1, .28, .45) - .74 * pulse(click, .45, .57, .76) + .25 * pulse(click, .76, .86, 1));
    set(arms, { d: `M${12 + first} ${12 - first}l${-2 * first} ${2 * first}M${12 - last} ${12 - last}l${2 * last} ${2 * last}` });
    pose(arms, { x: 1.72 * x * gaze - .62 * rock, y: 1.72 * y * gaze + .68 * brace,
      turn: 6 * x * gaze - 4 * rock, sx: 1 + .35 * hold, sy: 1 - .12 * hold });
    pose(root, { cy: 22, turn: 6.4 * rock + 5.7 * shake, sx: 1 + .05 * hold,
      sy: 1 - .17 * hold - .069 * brace + .033 * snap - .033 * Math.abs(rock) });
  };
};

// A postcard hits the pocket. Only the receiving corner gives way.
export const SquareArrowDownLeft: Drawing = root => {
  const frame = path(root, "");
  const arrow = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 1.55;
    const free = 1 - hold;
    const land = free * pulse(click, 0, .19, .6);
    const play = over * (free - land);
    const aim = (free - land) * (1 - .79 * over);
    const wind = play * pulse(beat, 0, .39, .61);
    const dart = play * (pulse(beat, .39, .62, 1.26) - .38 * pulse(beat, 1.21, 1.46, 1.55));
    const bump = play * (pulse(beat, .57, .79, 1.04) - .42 * pulse(beat, 1, 1.2, 1.47))
      + free * (pulse(click, .11, .32, .59) - .33 * pulse(click, .55, .71, 1));
    const splay = play * pulse(beat, .55, .78, 1.36) + land;
    const slide = 1.32 * aim * near + 1.97 * dart + 2.06 * land - 1.85 * wind - 1.9 * hold;
    const barb = 6 + 1.67 * splay - 1.34 * hold - .91 * wind;
    const length = 6 + .76 * wind + .92 * dart - 1.35 * hold;
    const tip = 9 - slide;
    set(arrow, { d: `M${tip + barb} ${24 - tip}h${-barb}l${length + 1.87 * x * aim} ${-length + 1.87 * y * aim}M${tip} ${24 - tip}v${-barb}` });
    const inset = 1.26 * hold + .42 * wind - .65 * play * pulse(beat, 1.06, 1.29, 1.53);
    const top = 3 + inset;
    const side = 3 + .76 * inset;
    const give = 1.39 * bump + .4 * dart;
    set(frame, { d: `M${side + 2} ${top}H${22 - side}a2 2 0 0 1 2 2V${22 - top}a2 2 0 0 1-2 2L${side + 2 - give} ${24 - top + give}a2 2 0 0 1-2-2L${side} ${top + 2}a2 2 0 0 1 2-2Z` });
  };
};

// The stack buckles at its inside elbow so the spare never welds to either tray.
export const Blocks: Drawing = root => {
  const base = path(root, "");
  const spare = part(root, "rect", { x: 14, y: 2, width: 8, height: 8, rx: 1 });
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2;
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .23, .55);
    const home = free * pulse(click, .39, .56, .93);
    const play = over * (free - pop) * (1 - .85 * home);
    const look = (free - pop) * (1 - .8 * over) * (1 - home);
    const lift = play * pulse(beat, 0, .47, .86);
    const drop = play * pulse(beat, .65, .91, 1.3);
    const hop = play * pulse(beat, 1.07, 1.39, 1.91);
    const check = play * (pulse(beat, .12, .46, .83) - .8 * pulse(beat, 1.13, 1.59, 2));
    const rattle = play * (pulse(beat, .86, 1, 1.15) - .64 * pulse(beat, 1.15, 1.27, 1.46))
      + free * (pulse(click, .13, .35, .57) - .46 * pulse(click, .57, .74, 1));
    const weight = hold + drop + .45 * home;
    const lean = play * (pulse(beat, .03, .38, .79) - .32 * pulse(beat, 1.26, 1.47, 1.66) + .32 * pulse((beat + .2) % 2, 0, .16, .32));
    pose(base, { cx: 9, cy: 22, turn: -4.3 * lean, sy: 1 + .064 * lean - .108 * hop });
    const joinX = 10 - 1.08 * weight - .47 * rattle - .51 * x * look;
    const joinY = 14 + 1.23 * weight - .62 * rattle - .45 * y * look;
    const top = 6 + 1.9 * weight - .97 * rattle - .56 * lift + .7 * y * look;
    set(base, { d: `M${joinX} 22V${top + 1}a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2V20a2 2 0 0 0 2 2H16a2 2 0 0 0 2-2V${joinY + 1}a1 1 0 0 0-1-1H2` });
    pose(spare, { cx: 18, cy: 6, x: .52 * x * look - 1.81 * weight - .8 * lift + .19 * hop - .54 * pop,
      y: .5 * y * look + 1.84 * weight - .95 * lift - .8 * hop - .87 * pop,
      sx: 1 - .12 * near * look - .16 * lift - .12 * hop - .13 * pop - .07 * weight,
      turn: (14 * near + 11 * x + 6 * y) * look + 28 * check - 21 * pop + 4 * home });
  };
};

// The rail marks time for the two feet as the blind drops between them.
export const Presentation: Drawing = root => {
  const rail = path(root, "");
  const blind = path(root, "");
  const stand = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const snap = free * pulse(click, 0, .19, .57);
    const play = over * (free - snap);
    const beat = t % 2.2;
    const look = (free - snap) * (1 - .67 * over);
    const roll = play * (pulse(beat, 0, .47, .81) - .33 * pulse(beat, .79, .92, 1.18));
    const slide = play * (pulse(beat, .35, .87, 1.33) - .92 * pulse(beat, 1.29, 1.79, 2.2));
    const left = play * pulse(beat, 1.02, 1.31, 1.64);
    const right = play * pulse(beat, 1.52, 1.8, 2.19);
    const hop = free * (pulse(click, .04, .32, .63) - .37 * pulse(click, .57, .74, 1));
    const top = 3 + 2.42 * hold - .98 * snap + .96 * y * look - .62 * roll;
    const bottom = 16 + 1.32 * hold - 3.28 * roll - 1.34 * snap + .8 * y * look - .75 * (left + right);
    const lean = 1.29 * x * look + .78 * slide;
    const offset = .82 * slide;
    set(rail, { d: `M${2 + .67 * lean + offset} ${top}H${22 + .67 * lean + offset}` });
    set(blind, { d: `M${21 + lean} ${top}L21 ${bottom - 2}a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2L${3 + lean} ${top}` });
    const spread = 5 + .79 * near * look + 2.04 * hold - 1.33 * hop + .93 * roll;
    const step = 1.19 * x * look;
    set(stand, { d: `M${12 - spread + step - 1.76 * left} ${21 - 1.46 * left - 1.31 * hop}L12 ${bottom}L${12 + spread + step + 1.76 * right} ${21 - 1.46 * right - 1.31 * hop}` });
  };
};

// An escapement rocks between two detents. Each tick travels one tooth.
export const CalendarCog: Drawing = root => {
  const page = part(root, "g");
  path(page, "M21 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5.5");
  const rule = path(page, "");
  const rings = path(page, "");
  const cog = part(root, "g");
  part(cog, "circle", { cx: 18, cy: 18, r: 3 });
  path(cog, "m15.228 16.852-.923-.383M15.228 19.148l-.923.383M16.47 14.305l.382.923M16.852 20.772l-.383.924M19.148 15.228l.383-.923M19.53 21.696l-.382-.924M20.773 16.852l.924-.383M20.773 19.148l.924.383");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const strike = free * (ramp(click, 0, .17) - ramp(click, .64, 1));
    const play = over * (free - strike);
    const look = (free - strike) * (1 - .85 * over);
    const beat = t % 1.8;
    const tick = play * (ramp(beat, .05, .21) - ramp(beat, .95, 1.11)
      + .16 * pulse(beat, .16, .25, .39) - .16 * pulse(beat, 1.06, 1.15, 1.29));
    const phase = t % .9;
    const hit = play * pulse(phase, .05, .2, .49) + free * pulse(click, 0, .19, .51);
    const bounce = free * (pulse(click, .12, .33, .56) - .44 * pulse(click, .55, .71, 1));
    const nod = play * (pulse(phase, .16, .34, .59) - .67 * pulse(phase, .54, .73, .9));
    const jump = play * (pulse(phase, .31, .51, .72) - .43 * pulse(phase, .7, .81, .9));
    const tilt = 1.22 * x * look + 1.36 * nod - .75 * bounce;
    const top = 2 + 1.19 * hold + .75 * nod - .86 * bounce + .52 * y * look;
    const width = 3 - .45 * hold + .41 * bounce;
    set(rings, { d: `M8 ${top}l${tilt} ${width}M16 ${top - .38 * nod}l${tilt} ${width}` });
    const baseline = Math.max(9 - 1.38 * jump - .87 * bounce + .82 * y * look + .45 * hold,
      top + width + 3.12 + .25 * Math.abs(tilt));
    set(rule, { d: `M3 ${baseline - .51 * tilt}L21 ${baseline + .51 * tilt}` });
    pose(page, { cy: 21, turn: 2.1 * nod + 1.36 * x * look, sy: 1 - .052 * hit + .029 * jump - .062 * hold });
    pose(cog, { cx: 18, cy: 18, turn: 45 * tick + 22.5 * (strike - hold) + (18 * x + 12 * y) * look,
      x: .61 * x * look - .58 * hit, y: .64 * y * look - .61 * hit,
      sx: 1 + .15 * hit + .09 * near * look - .05 * hold });
  };
};

// Draw each tube to the rims, so the holes stay empty as the junctions swell.
export const ChartNetwork: Drawing = root => {
  path(root, "M3 3v16a2 2 0 0 0 2 2h16");
  const links = path(root, "");
  const top = part(root, "circle");
  const middle = part(root, "circle");
  const end = part(root, "circle");
  type Junction = { cx: number; cy: number; r: number };
  function tube(a: Junction, b: Junction) {
    const dx = b.cx - a.cx, dy = b.cy - a.cy;
    const distance = Math.hypot(dx, dy);
    return `M${a.cx + dx * a.r / distance} ${a.cy + dy * a.r / distance}L${b.cx - dx * b.r / distance} ${b.cy - dy * b.r / distance}`;
  }
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2.1;
    const free = 1 - hold;
    const follow = free * (1 - pulse(click, 0, .21, .96));
    const play = over * follow;
    const look = follow - .81 * play;
    const tug = play * (pulse(beat, 0, .34, .77) - .43 * pulse(beat, .72, .93, 1.17))
      + free * (pulse(click, 0, .17, .43) - .35 * pulse(click, .4, .56, .81));
    const swing = play * (pulse(beat, .22, .7, 1.16) - .49 * pulse(beat, 1.09, 1.32, 1.59))
      + free * (pulse(click, .1, .32, .59) - .34 * pulse(click, .56, .71, .89));
    const wobble = play * (pulse(beat, .84, 1.19, 1.45) - .71 * pulse(beat, 1.45, 1.68, 1.9)
      + .4 * pulse(beat, 1.89, 2, 2.1)) + free * (pulse(click, .23, .46, .71) - .46 * pulse(click, .67, .8, 1));
    const echo = play * (pulse(beat, 1.35, 1.66, 1.91) - .83 * pulse((beat + .24) % 2.1, 0, .19, .37));
    const rattle = play * pulse(beat, .91, 1.23, 1.54);
    const upper = look * (.55 * near - .45 * y);
    const right = look * (.55 * near + .45 * x);
    const lower = look * (.55 * near + .32 * (y - x));
    const a = {
      cx: 12 - 2.1 * tug + 1.29 * echo + x * upper,
      cy: 6 - 1.42 * tug - 1.3 * rattle + 1.13 * hold + y * upper,
      r: 2 + .68 * upper + .28 * tug - .12 * hold,
    };
    const b = {
      cx: 16 + 2.82 * swing + 1.19 * echo - .84 * hold + x * right,
      cy: 12 + 1.31 * swing - 1.21 * echo + y * right,
      r: 2 + .68 * right + .47 * swing - .12 * hold,
    };
    const c = {
      cx: 9 - 1.24 * wobble + .61 * hold + x * lower,
      cy: 15 + 1.26 * wobble - .72 * hold + y * lower,
      r: 2 + .68 * lower + .18 * wobble - .12 * hold,
    };
    // The last junction can be tugged by a tap and a returning link at
    // once. Reserve a sliver of daylight at the axes and room for each tube.
    c.cx = Math.max(c.cx, 5.9 + c.r);
    c.cy = Math.min(c.cy, 18.1 - c.r);
    const clearance = (node: Junction) => Math.sqrt(Math.max(0, (node.r + b.r + 2.71) ** 2 - (node.cy - b.cy) ** 2));
    b.cx = Math.max(b.cx, a.cx + clearance(a), c.cx + clearance(c));
    set(top, a);
    set(middle, b);
    set(end, c);
    set(links, { d: tube({ cx: 20 + .84 * tug, cy: 4 - .9 * tug + 1.58 * rattle - 1.44 * echo, r: 0 }, a) + tube(a, b) + tube(b, c) });
  };
};

// The front marble rolls first. Its neighbours catch it as the dish banks.
export const CircleEllipsis: Drawing = root => {
  const dish = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const marbles = [-1, 0, 1].map(i => path(root, `M${12 + i * 5} 12h.01`));
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 1.75;
    const free = 1 - hold;
    const bounce = free * (pulse(click, .02, .27, .55) - .51 * pulse(click, .5, .68, 1));
    const follow = free * (1 - pulse(click, 0, .24, .97));
    const play = over * follow;
    // Let the marbles start rolling before they give up their lean.
    const rock = follow - play * ramp(beat, .1, .55) * (1 - ramp(beat, 1.48, 1.75));
    const look = .17 * follow + .83 * rock;
    const tip = play * (pulse(beat, .26, .73, 1.14) - .69 * pulse(beat, 1.11, 1.41, 1.75));
    const bank = play * wave(t, 1.75);
    pose(dish, { x: .62 * tip, y: .57 * bank, sx: 1 - .095 * hold + .072 * tip + .063 * bounce,
      sy: 1 - .04 * near * rock - .095 * hold - .094 * tip - .047 * bounce });
    for (let i = -1; i <= 1; i++) {
      const lead = .09 * (1 - i);
      const roll = play * pulse(beat, lead, .45 + lead, i === 0 ? 1.55 : 1.25 + lead);
      const hop = free * pulse(click, .105 * (1 + i), .2 + .105 * (1 + i), .56 + .11 * (1 + i));
      const drift = look * (1.6 + .45 * i * x) + rock * (.6 - .3 * Math.abs(x));
      pose(marbles[i + 1], { cx: 12 + 5 * i, x: drift * x - 1.62 * i * hold + (2.42 - 1.29 * i) * roll
        + i * hop - .47 * i * near * look,
        y: drift * y + 1.84 * i * tip + .61 * bank - 2.38 * hop + .66 * bounce,
        sx: 1 + .32 * near * look + .25 * roll + .44 * hop + .15 * hold });
    }
  };
};

// At the lip of the drum the outgoing row foreshortens to nothing. The
// fourth slot then occupies its predecessor's exact position, even mid-press.
export const CircleList: Drawing = root => {
  const rim = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const drum = part(root, "g");
  const rows = Array.from({ length: 4 }, () => ({ dot: path(drum, "M0 0h.01"), line: path(drum, "M0 0h4") }));
  const stopped = part(root, "g");
  const bullets = path(stopped, "M8 8h.01M8 12h.01M8 16h.01");
  const bars = path(stopped, "M12 8h4M12 12h4M12 16h4");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const beat = t % 1.9;
    const reply = ramp(click, 0, .16) - ramp(click, .4, .94);
    const play = over * free * (1 - reply);
    const look = free * (1 - .81 * over) * (1 - reply);
    const tilt = play * (pulse(beat, 0, .31, .71) - pulse(beat, .82, 1.23, 1.69) + .52 * pulse(beat, 1.55, 1.76, 1.9));
    const settle = free * (pulse(click, .26, .46, .67) - .44 * pulse(click, .63, .77, 1));
    const jump = play * (pulse(beat, .45, .8, 1.18) - .64 * pulse(beat, 1.24, 1.55, 1.9));
    const spacing = 4 - .85 * hold + .37 * settle - .35 * tilt;
    const drift = .98 * y * look + .73 * tilt - .51 * settle;
    const bulletX = 1.55 * x * look + .78 * tilt;
    const barX = 1.24 * x * look + .13 * tilt;
    const width = 1 - .12 * near * look - .18 * tilt;
    pose(rim, { x: .64 * tilt, y: -.61 * jump, sx: 1 - .079 * hold - .053 * jump + .045 * settle,
      sy: 1 - .086 * hold + .072 * jump - .048 * settle });
    // Let a complete step pass behind the stationary slots during a press.
    // Scaling the angle itself would snap a half-advanced row at the seam.
    const rolling = ramp(Math.max(play, free * reply), .51, .87);
    set(drum, { opacity: rolling });
    set(stopped, { opacity: 1 - rolling });
    if (rolling < 1) {
      pose(bullets, { cx: 8, x: bulletX, y: drift, sx: 1 + .25 * near * look, sy: spacing / 4 });
      pose(bars, { cx: 14, x: barX, y: drift, sx: width, sy: spacing / 4 });
    }
    if (!rolling) return;
    // Retiming happens behind the stopped rows, where neither roll is visible.
    const index = (delay: number) => mix(ramp(beat, .29 + delay, 1.04 + delay),
      ramp(click, .1 + .43 * delay, .36 + .43 * delay), ramp(reply, .49, .51));
    const dots = index(0), lines = index(.105);
    for (let i = 0; i < rows.length; i++) {
      const d = i - 1 - dots, l = i - 1 - lines;
      const dotSize = 1 - ramp(Math.abs(d), 1.03, 1.87);
      const lineSize = 1 - ramp(Math.abs(l), 1.03, 1.87);
      pose(rows[i].dot, { cx: 0, cy: 0, x: 8 + bulletX + .66 * (1 - dotSize),
        y: 12 + spacing * d + drift, sx: dotSize * (1 + .25 * near * look + .17 * jump) });
      pose(rows[i].line, { cx: 0, cy: 0, x: 14 + barX - 2 * width, y: 12 + spacing * l + drift,
        sx: lineSize * (width + .14 * jump), sy: lineSize });
    }
  };
};
