import { part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// The bar rereads the label on its short return stroke. The lower jaws catch it first.
export const ScanLine: Drawing = root => {
  const jaws = [path(root, "M3 7V5a2 2 0 0 1 2-2h2"), path(root, "M17 3h2a2 2 0 0 1 2 2v2"),
    path(root, "M21 17v2a2 2 0 0 1-2 2h-2"), path(root, "M7 21H5a2 2 0 0 1-2-2v-2")];
  const bar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const fire = pulse(click, 0, .18, .48);
    const scan = pulse(click, .16, .46, .9);
    const follow = pulse(click, .55, .76, 1);
    const play = over * (1 - fire) * (1 - scan) * free;
    const look = free * (1 - .85 * over) * (1 - fire) * (1 - scan);
    const beat = t % 2.3;
    const rise = pulse(beat, 0, .32, .95);
    const fall = pulse(beat, .95, 1.63, 2.3);
    const brace = play * pulse(beat, 1.23, 1.7, 2.08);
    const reach = play * wave(t, 2.3, -.18);
    const row = 12 + (3.8 * y - .8 * near) * look + play * (5.65 * fall - 5.4 * rise)
      + free * (5 * scan - 4.7 * fire - follow);
    const centre = 12 + 1.65 * x * look;
    const width = 5 - 2.6 * hold + 2.3 * reach + free * (1.67 * fire + 1.3 * scan - follow) - 1.04 * near * look;
    let left = centre - width, right = centre + width;
    for (let i = 0; i < 4; i++) {
      const side = i === 0 || i === 3 ? -1 : 1;
      const end = i < 2 ? -1 : 1;
      const grip = (.65 * near + .78 * (x * side + y * end)) * look;
      const kick = free * pulse(click, 0, .2, i < 2 ? 1 : .63);
      const catchBar = i < 2 ? play * rise : brace;
      const squeeze = grip + 2 * hold - .98 * kick + .85 * catchBar;
      // The bar retracts on the side where a jaw is closing.
      if (side < 0) left = Math.max(left, 6.25 + squeeze);
      else right = Math.min(right, 17.75 - squeeze);
      pose(jaws[i]!, { x: -side * squeeze, y: end * (1.05 * catchBar - grip - 2.4 * hold + kick + .48 * reach) });
    }
    set(bar, { d: `M${left} ${row}H${right}` });
  };
};

// The shaft makes a run for the gap. The two ends of the frame yield a beat later.
export const SquareArrowUpRightExit: Drawing = root => {
  const frame = path(root, "");
  const shaft = path(root, ""), head = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 1.7;
    const shoot = pulse(click, 0, .17, .53);
    const recoil = pulse(click, .34, .56, .95);
    const free = 1 - hold;
    const play = over * free * (1 - shoot) * (1 - recoil);
    const look = free * (1 - .7 * over) * (1 - shoot);
    const back = play * pulse(beat, 0, .4, .66);
    const leap = play * (pulse(beat, .37, .72, 1.18) - .58 * pulse(beat, 1, 1.26, 1.61));
    const flare = play * pulse(beat, .61, .88, 1.34) + free * pulse(click, .04, .27, .56);
    const bend = play * wave(t, 1.7, -.31) + free * (pulse(click, .12, .38, .74) - .5 * pulse(click, .58, .79, 1));
    const thrust = 1.12 * near * look - 3.7 * back + 1.2 * leap - 5 * hold + free * (1.25 * shoot - 1.7 * recoil);
    const tx = 21 + thrust + .42 * x * look, ty = 3 - thrust + .42 * y * look;
    const length = 9 + 1.5 * leap + 2 * shoot * free - 2 * hold - back;
    const span = 6 + .74 * flare - 1.45 * back - 2.1 * hold - .65 * free * recoil;
    set(shaft, { d: `M${tx} ${ty}l${-length} ${length}` });
    set(head, { d: `M${tx - span} ${ty}h${span}v${span}` });
    const gap = 1.35 * play + 1.46 * bend + 1.1 * back + 1.1 * hold + near * look;
    const spring = play * wave(t, .85, .1) + free * (shoot - .6 * recoil);
    pose(frame, { sx: 1 + .075 * spring, sy: 1 - .075 * spring, cx: 18, cy: 6 });
    const curl = 1.3 * hold + .9 * back - .7 * bend;
    const right = 21 - curl + 1.45 * x * look, top = 3 + curl + 1.45 * y * look;
    set(frame, { d: `M${right} ${13 + gap + y * look}Q21 17 21 19a2 2 0 0 1-2 2H5`
      + `a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Q7 3 ${11 - gap + x * look} ${top}` });
  };
};

// Two key strokes, each followed by a dip in the desk beneath the cursor.
export const SquareTerminal: Drawing = root => {
  const prompt = path(root, ""), cursor = path(root, ""), frame = path(root, "");
  return ({ near, x, y, over, t, open, hold, click }) => {
    const beat = t % 1.8;
    const free = 1 - hold;
    const jab = pulse(click, 0, .17, .48);
    const write = pulse(click, .08, .3, .78);
    const trim = pulse(click, .5, .72, 1);
    const play = over * free * (1 - jab) * (1 - write);
    const look = free * (1 - .65 * over) * (1 - jab) * (1 - write);
    const step = play * (ramp(beat, .04, .31) + ramp(beat, .52, .79) - ramp(beat, .96, 1.25) - ramp(beat, 1.39, 1.8));
    const spread = play * (pulse(beat, 0, .46, .72) + .7 * pulse(beat, .92, 1.26, 1.58));
    const point = play * (pulse(beat, .46, .77, 1.19) + .6 * pulse(beat, 1.38, 1.63, 1.8));
    const active = open * (1 - over) * (1 - write) * (1 - jab);
    const sharp = point + free * (jab + .45 * active);
    const key = play * wave(t, .9, -.08);
    const left = 7 + .85 * x * look - .55 * hold;
    const height = 2 + 1.21 * spread + .5 * near * look - .15 * hold;
    const tip = left + 2 + 2.4 * sharp - .22 * hold - .26 * free * trim + .8 * near * look;
    set(prompt, { d: `M${left} ${9 - height}L${tip} ${9 + 1.7 * y * look - key}L${left} ${9 + height}` });
    const start = 11 + (1.36 * x - .43 * near) * look + 1.43 * step + free * (1.52 * active - 1.58 * write + .85 * trim) - 1.24 * hold;
    const width = Math.min(17.92 - start, 4 - 1.06 * hold + free * (5.04 * write - trim) + .75 * key);
    const baseline = 13 + (near + 1.1 * y) * look + 1.65 * hold + .87 * key + .69 * play + free * write;
    set(cursor, { d: `M${start} ${baseline}h${width}` });
    const dip = 1.53 * key + free * (1.35 * write - trim) + hold;
    const roof = -near * look + .57 * key - .61 * spread + .34 * hold - jab * free;
    set(frame, { d: `M5 ${3 + roof}h14a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2Q12 ${21 + 2 * dip} 5 21`
      + `a2 2 0 0 1-2-2V${5 + roof}a2 2 0 0 1 2-2Z` });
  };
};

// The crease stays attached at both ends. Bow the long edges as the paper takes weight.
function sheet(root: SVGGElement, folded = true) {
  const outline = path(root, ""), corner = folded && path(root, "M14 2v5a1 1 0 0 0 1 1h5");
  return (fold: number, bow: number) => {
    set(outline, { d: `M6 22a2 2 0 0 1-2-2Q${4 - 2 * bow} 12 4 4a2 2 0 0 1 2-2h8`
      + `a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8Q${20 + 2 * bow} 14 20 20a2 2 0 0 1-2 2Z` });
    if (corner) set(corner, { transform: `matrix(${1 - fold} ${fold} ${fold} ${1 - fold} ${12 * fold} ${-12 * fold})` });
  };
}

function glass(root: SVGGElement) {
  const lens = part(root, "circle");
  const handle = path(root, "");
  return (cx: number, cy: number, r: number, angle: number, length: number) => {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    set(lens, { cx, cy, r });
    set(handle, { d: `M${cx + r * dx} ${cy + r * dy}l${length * dx} ${length * dy}` });
  };
}

// The glass rounds the foot of the margin, hesitates over one word and shakes its head.
export const FileSearch: Drawing = root => {
  const page = sheet(root), read = glass(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.4;
    const pop = pulse(click, 0, .18, .53);
    const drop = pulse(click, .36, .61, .93);
    const free = 1 - hold;
    const play = free * over * (1 - pop) * (1 - drop);
    const look = free * (1 - .82 * over) * (1 - pop) * (1 - drop);
    const margin = play * pulse(beat, 0, .43, 1.17);
    const across = play * pulse(beat, .7, 1.27, 1.96);
    const stop = play * pulse(beat, 1.08, 1.49, 2.06);
    const wag = play * (pulse(beat, 1.45, 1.73, 2.02) - pulse(beat, 1.87, 2.13, 2.4));
    const rock = play * wave(t, 2.4, .26);
    const hope = play * pulse(beat, 1.26, 1.68, 2.29) + free * (pulse(click, .06, .32, .72) - .4 * pulse(click, .51, .75, 1));
    pose(root, { turn: 3 * x * look - 4.5 * margin + 4 * across - 3 * wag + 3 * drop * free,
      y: -.62 * near * look + .48 * rock + .77 * play * wave(t, 1.2, -.1) + .8 * hold, sy: 1 - .07 * hold, sx: 1 });
    page(.26 * hope + .08 * rock + .08 * near * look - .12 * hold, .64 * stop - .44 * wag + .53 * pop * free);
    const column = 11.5 + 1.38 * x * look - 1.76 * margin + 1.5 * across - 1.35 * pop * free;
    const row = 14.5 + 1.22 * y * look - 1.8 * rock - .62 * stop + .24 * hold + free * (drop - 2.5 * pop);
    const radius = 2.5 + .26 * near * look + .77 * stop + .86 * pop * free - .18 * hold;
    const swing = .17 * (x - y) * look + .26 * margin - .21 * across + .23 * wag
      + .15 * hold + free * (.24 * pop - .19 * drop);
    const angle = Math.PI / 4 + Math.max(-.17, Math.min(.26, swing));
    const length = 2.45 + .42 * near * look + .55 * margin - .22 * hold + 1.04 * pop * free + .34 * wag;
    // Leave a clear strip of paper beyond the handle, even when the gaze pulls it downhill.
    const cx = Math.min(column, 16.72 - (radius + length) * Math.cos(angle));
    const cy = Math.min(row, 18.66 - (radius + length) * Math.sin(angle));
    read(cx, cy, radius, angle, length);
  };
};

// The stamp lands on the short arm, then rolls the long arm into the paper.
export const FileCheck: Drawing = root => {
  const page = sheet(root), tick = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.1;
    const spring = pulse(click, 0, .18, .52);
    const land = pulse(click, .36, .57, .91);
    const free = 1 - hold;
    const play = free * over * (1 - spring) * (1 - land);
    const look = free * (1 - .7 * over) * (1 - spring) * (1 - land);
    const lift = play * pulse(beat, 0, .5, .82);
    const heel = play * pulse(beat, .5, .81, 1.16);
    const roll = play * pulse(beat, .79, 1.12, 1.57);
    const bounce = play * pulse(beat, 1.22, 1.56, 1.94);
    const salute = play * (pulse(beat, 1.1, 1.51, 1.85) - .54 * pulse(beat, 1.7, 1.92, 2.1))
      + free * (pulse(click, .12, .38, .73) - .45 * pulse(click, .53, .76, 1));
    const reset = play * wave(t, 1.05, .04) * (1 - heel) * (1 - roll);
    const weight = .82 * heel + roll + 1.12 * hold + .78 * land * free;
    const air = lift + .56 * bounce + spring * free;
    pose(root, { x: .52 * x * look, y: .65 * weight - .55 * air - .76 * reset - .57 * near * look,
      turn: 3.2 * x * look - 3.5 * heel + 3.2 * roll + 4.3 * play * wave(t, 2.1, .04), sx: 1, sy: 1 - .06 * weight });
    page(.17 * lift + .25 * salute + (.12 * near - .07 * y) * look - .09 * weight, .56 * weight - .42 * air);
    const mid = 11 + 1.15 * x * look - .52 * air - .72 * heel + .88 * roll;
    const bottom = Math.min(17.6, 17 - (1.45 * near - 1.2 * y) * look - 1.86 * lift + 1.15 * heel + .69 * roll
      - 1.4 * bounce + .59 * hold + free * (.74 * land + .2 * spring));
    const toe = 4 + .78 * weight + 1.04 * air;
    const height = Math.max(3.46, Math.min(bottom - 11.04 + .72 * lift + .68 * salute,
      4 + 2.3 * heel - .41 * roll + .75 * lift + 2.13 * spring * free - .42 * hold));
    set(tick, { d: `M${mid - 2 - .61 * weight - .63 * air} ${bottom - 2 - roll - air + .38 * heel - .12 * hold}L${mid} ${bottom}l${toe} ${-height}` });
  };
};

// The head checks both shoulders. The dot and then the sheet scramble to catch up.
export const FileQuestionMark: Drawing = root => {
  const page = sheet(root, false), hook = path(root, ""), dot = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const tall = pulse(click, 0, .17, .57);
    const hop = pulse(click, .09, .27, .51) + .67 * pulse(click, .51, .68, .93);
    const play = free * over * (1 - tall) * (1 - .78 * hop);
    const look = free * (1 - .74 * over) * (1 - tall);
    const glance = -play * wave(t, 2.2);
    const chase = -play * wave(t, 2.2, -.105);
    const lean = -play * wave(t, 2.2, -.17);
    const crane = play * wave(t, 1.1, .05);
    const rock = free * (pulse(click, .15, .38, .68) - .55 * pulse(click, .53, .75, 1));
    pose(root, { turn: 5.65 * lean + 3.5 * x * look + 4.2 * rock, y: -.55 * near * look + .76 * hold + .42 * crane,
      sx: 1, sy: 1 - .074 * hold - .035 * crane });
    page(0, .41 * crane + .44 * hold - .38 * rock);
    const cx = 12 + 1.68 * glance + 1.42 * x * look;
    const cy = 9.5 + 1.08 * y * look + .72 * crane + 1.08 * hold - 1.1 * tall * free;
    const width = 3 + .38 * near * look + .38 * crane - .46 * hold;
    const height = 2.5 - .26 * hold + .53 * tall * free;
    const neck = 12 + 1.37 * glance + x * look;
    const end = 13 + .6 * crane + .7 * y * look + 1.05 * hold + .6 * tall * free;
    const shoulder = cy + (end - cy) * 4 / 7;
    set(hook, { d: `M${cx - width} ${cy}a${width} ${height} 0 0 1 ${2 * width} 0C${cx + width} ${shoulder} ${neck + 1} ${shoulder} ${neck} ${end}` });
    const dotY = Math.max(end + 3.45, 17 + .48 * y * look + .7 * hold - .93 * crane + free * (1.52 * tall - 1.48 * hop + .55 * rock));
    set(dot, { d: `M${12 + 2.52 * chase + .5 * x * look - .95 * rock} ${dotY}h.01` });
  };
};

// The carbon copy jumps second, then gets ahead of its original and trips.
export const Files: Drawing = root => {
  const front = part(root, "g");
  path(front, "M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8");
  const corner = path(front, "");
  const back = path(root, "M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2;
    const spring = pulse(click, 0, .18, .52);
    const rebound = pulse(click, .12, .38, .79);
    const settle = pulse(click, .48, .71, 1);
    const free = 1 - hold;
    const play = over * free * (1 - spring) * (1 - rebound);
    const look = free * (1 - .69 * over) * (1 - spring) * (1 - rebound);
    const flick = play * (pulse(beat, 0, .21, .5) - .56 * pulse(beat, .45, .72, 1.1)
      + pulse(beat, 1.27, 1.49, 1.86)) + free * (spring - .6 * rebound);
    const jump = play * (pulse(beat, .16, .45, .84) + .72 * pulse(beat, 1.31, 1.63, 2));
    const echo = play * (.8 * pulse(beat, .39, .68, .98) + pulse(beat, .98, 1.24, 1.52));
    const trip = play * (pulse(beat, 1.24, 1.5, 1.78) - .57 * pulse(beat, 1.63, 1.86, 2));
    const wind = play * wave(t, 2, -.08);
    const lean = (6.2 * x + 2.8 * near) * look;
    // Pull the crease toward its hinge without moving the outside corners.
    const fold = 1.42 * flick - .84 * hold + .6 * near * look;
    set(corner, { d: `M16.706 2.706A2.4 2.4 0 0 0 15 2L${15 + fold} ${7 - fold}q0 1 1 1L21 8a2.4 2.4 0 0 0-.706-1.706Z` });
    pose(front, { cx: 15, cy: 9.5, turn: lean + 5.3 * wind + 4.1 * free * (spring - .68 * settle),
      x: (.78 * near + .78 * x) * look + .76 * wind - 1.06 * hold + 1.16 * free * spring,
      y: (.94 * y - .47 * near) * look - 1.23 * jump + .96 * hold + free * (.26 * settle - 1.36 * spring),
      sx: 1, sy: 1 - .09 * jump - .1 * echo - .07 * spring * free });
    pose(back, { cx: 9, cy: 15, turn: .53 * lean + 5.6 * echo - 6.35 * trip - 4 * free * rebound,
      x: (.51 * x - .58 * near) * look - .69 * echo + .16 * trip - free * (1.34 * rebound - .22 * settle),
      y: .56 * y * look - 1.18 * echo + .43 * trip + free * (.52 * rebound - .36 * settle) + .32 * hold,
      sx: 1, sy: 1 - .054 * trip });
  };
};

// The sheet draws itself up indignantly while the cross slips down its front.
export const FileX: Drawing = root => {
  const page = sheet(root), slash = path(root, ""), backslash = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.3;
    const snap = pulse(click, 0, .16, .49);
    const jolt = pulse(click, .11, .35, .66);
    const flutter = pulse(click, .47, .7, 1);
    const free = 1 - hold;
    const play = over * free * (1 - snap) * (1 - jolt);
    const look = free * (1 - .73 * over) * (1 - snap) * (1 - jolt);
    const puff = play * pulse(beat, 0, .48, 1.18);
    const slip = play * pulse(beat, .27, .96, 1.61);
    const droop = play * pulse(beat, .78, 1.25, 1.68);
    const climb = play * pulse(beat, 1.27, 1.65, 1.89);
    const thump = play * pulse(beat, 1.66, 1.93, 2.3);
    const sway = play * wave(t, 2.3, -.08);
    const shrug = play * wave(t, 1.15, -.03);
    const squash = thump + 1.1 * hold + jolt * free;
    const flap = play * pulse(beat, 1.85, 2.1, 2.3) + flutter * free;
    pose(root, { x: -.93 * x * look, y: (.48 * near - .73 * y) * look + .69 * squash - .4 * puff + .76 * shrug,
      turn: -4.6 * x * look + 4.7 * sway - 3 * thump + free * (3.6 * jolt - 2.1 * flutter),
      sx: 1, sy: 1 + .065 * puff - .07 * squash });
    page(.13 * puff - .23 * droop + .15 * climb - .16 * hold + .19 * jolt * free - .21 * flap,
      Math.min(.64, .52 * near * look - .62 * puff + .58 * droop + .57 * squash - .42 * flap));
    const cx = 12 - 1.08 * x * look + .91 * sway;
    const cy = 15 - 1.02 * y * look + 1.69 * slip - 1.63 * climb + .51 * thump + .76 * hold + .42 * jolt * free;
    const width = 2.5 + .49 * hold + .47 * thump + 1.06 * snap * free;
    const height = 2.5 - .29 * hold - .39 * slip - .34 * thump + 1.06 * snap * free;
    const slant = .72 * x * look + .68 * droop - .54 * puff;
    set(slash, { d: `M${cx + width + slant} ${cy - height}L${cx - width - slant} ${cy + height}` });
    set(backslash, { d: `M${cx - width + slant} ${cy - height}L${cx + width - slant} ${cy + height}` });
  };
};

// The tape strains against a full folder. Its snap travels down into the floor.
export const FolderClosed: Drawing = root => {
  const folder = path(root, ""), tape = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.4;
    const twang = pulse(click, 0, .15, .44);
    const hop = pulse(click, .09, .31, .66);
    const ripple = wave(click, .4) * pulse(click, .16, .45, 1);
    const free = 1 - hold;
    const play = over * free * (1 - twang) * (1 - hop);
    const look = free * (1 - .66 * over) * (1 - hop) * (1 - twang);
    const swell = play * pulse(beat, 0, 1.1, 1.42);
    const lift = play * pulse(beat, .24, 1.26, 1.66);
    const snap = play * pulse(beat, 1.19, 1.49, 1.84);
    const shudder = play * wave(t, .6, -.12) * pulse(beat, 1.39, 1.85, 2.4);
    const belly = play * wave(t, 2.4, -.19);
    const strain = swell + free * twang;
    const top = 6 - 1.29 * strain + 1.57 * hold - .66 * near * look + .81 * snap;
    const tab = Math.min(top - 2.38, 3 - 1.65 * lift + 1.8 * hold + (.86 * y - .52 * near) * look - 1.64 * hop * free + .5 * shudder);
    const shift = 2.42 * x * look + 1.65 * belly - .87 * hold + free * ripple;
    const cinch = 1.1 * hold - .57 * strain + .7 * snap;
    const mid = 10 + 2.84 * hold + 2.15 * strain + 1.21 * snap + (1.33 * y + .65 * near) * look;
    const tilt = 1.45 * x * look + 1.09 * shudder + free * ripple + 1.23 * play * pulse(beat, .77, 1.01, 1.31);
    const left = 2 + cinch, right = 22 - cinch;
    const pull = play * wave(t, 1.2, -.07);
    pose(root, { turn: 3.8 * pull - 2.4 * shudder, y: -.8 * pull, sx: 1 + .028 * belly, sy: 1 });
    const floor = 20 + .99 * belly + 1.4 * shudder + .8 * free * ripple;
    set(folder, { d: `M20 20a2 2 0 0 0 2-2L${right} ${mid + tilt}L22 ${top + 2}a2 2 0 0 0-2-2H${12.1 + shift}`
      + `a2 2 0 0 1-1.69-.9L${9.6 + shift} ${tab + .9}A2 2 0 0 0 ${7.93 + shift} ${tab}H4`
      + `a2 2 0 0 0-2 2L${left} ${mid - tilt}L2 18a2 2 0 0 0 2 2Q12 ${2 * floor - 20} 20 20Z` });
    const bow = -3.84 * strain + 1.51 * snap + free * ripple + 1.02 * y * look;
    set(tape, { d: `M${left} ${mid - tilt}Q${12 + 4 * x * look} ${mid + 2 * bow} ${right} ${mid + tilt}` });
  };
};

// The glass gets its nose inside first. Both loose edges trail it on the way out.
export const FolderSearch: Drawing = root => {
  const folder = path(root, ""), search = glass(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.2;
    const pop = pulse(click, 0, .17, .5);
    const shut = pulse(click, .14, .36, .68);
    const rebound = pulse(click, .49, .7, 1);
    const free = 1 - hold;
    const play = over * free * (1 - pop) * (1 - shut);
    const look = free * (1 - .75 * over) * (1 - pop) * (1 - shut);
    const dive = play * pulse(beat, 0, .78, 2.2);
    const parting = play * pulse(beat, .24, 1.07, 2.2);
    const rummage = play * wave(t, 1.1, .07);
    const wag = play * wave(t, .55, -.24) * pulse(beat, .44, 1.17, 1.94);
    const kick = free * (pop - .44 * shut + .29 * rebound);
    const cx = 17 + (.55 * near + 1.05 * x) * look - 4.73 * dive + .86 * rummage - 2.5 * hold + 1.19 * kick;
    const cy = 17 + (.55 * near + 1.05 * y) * look - 4.59 * dive - .9 * rummage - 2.2 * hold + 1.14 * kick;
    const radius = 3 + .25 * near * look + .51 * parting - .56 * hold + .63 * pop * free;
    const swing = .24 * (y - x) * look + .37 * wag - .15 * rummage + .12 * hold - .28 * shut * free;
    const angle = Math.PI / 4 + Math.max(-.37, Math.min(.37, swing));
    const length = 2.657 + .82 * dive - .32 * hold + .33 * kick;
    const reach = radius + length;
    search(Math.min(cx, 23 - reach * Math.cos(angle)), Math.min(cy, 23 - reach * Math.sin(angle)), radius, angle, length);
    const split = 1.96 * parting + 1.26 * hold - .54 * shut * free + .73 * rebound * free;
    const top = 6 - .76 * near * look - 1.19 * dive - .6 * hold + .52 * shut * free;
    const tab = Math.min(top - 2.46, 3 + .83 * y * look - .91 * dive + .75 * hold + .72 * rummage);
    const shift = 1.83 * x * look + 1.72 * rummage + 1.64 * hold + 1.35 * shut * free - .86 * rebound * free;
    const edge = 20 + .32 * parting + .48 * hold + .36 * near * look - .51 * shut * free;
    const side = 22 + .72 * parting - .22 * near * look - .54 * shut * free;
    const lip = Math.max(8.7, 10.7 - split + .54 * rummage);
    const wall = Math.max(10.1, 12.1 - split + .74 * wag - .78 * near * look - .64 * rummage);
    set(folder, { d: `M${lip} ${edge}L4 20a2 2 0 0 1-2-2V${tab + 2}a2 2 0 0 1 2-2H${7.9 + shift}`
      + `a2 2 0 0 1 1.69.9L${10.4 + shift} ${top - .9}a2 2 0 0 0 1.67.9H20`
      + `a2 2 0 0 1 2 2L${side} ${wall}` });
  };
};
