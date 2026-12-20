import { mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;

// A release may start straight from hover, without a preceding press.
function attention(click: number, resume: number) {
  return 1 - ramp(click, 0, .14) + ramp(click, resume, 1);
}

// The bull ducks first. The second ring catches up just as the rim gets its nerve back.
export const Target: Drawing = root => {
  const rim = part(root, "circle");
  const ring = part(root, "circle");
  const bull = part(root, "circle");

  return ({ near, x, y, t, over, hold, click }) => {
    const go = 1 - hold;
    const free = go * attention(click, .54);
    const play = over * free;
    const look = free * (1 - .82 * over);
    const beat = t % 2.1;
    const duck = pulse(beat, .02, .31, 1.48) - .66 * pulse(beat, 1.18, 1.61, 2.1);
    const catchUp = pulse(beat, .17, .61, 1.27) - .56 * pulse(beat, 1.28, 1.75, 2.1);
    const sway = play * wave(t, 2.1, -.11);
    const drift = play * wave(t, 1.05, .08);
    const cx = 12 + .65 * x * look + .72 * sway;
    const cy = 12 + .65 * y * look + .42 * drift;
    const draw = .48 * near * look + .39 * play * wave(t, 1.05, -.15);
    const radius = 10 + draw - 1.12 * hold + go * (.98 * pulse(click, .19, .43, .72) - .36 * pulse(click, .62, .76, 1));
    set(rim, { cx, cy, r: Math.min(radius, 11 - Math.max(Math.abs(cx - 12), Math.abs(cy - 12))) });
    const mx = cx - .8 * x * look + .95 * catchUp * play;
    const my = cy - .8 * y * look - .45 * drift;
    set(ring, { cx: mx, cy: my, r: 6 + .45 * draw - .5 * hold + .93 * go * pulse(click, .07, .28, .55) });
    set(bull, {
      cx: mx - .88 * x * look + 1.04 * duck * play,
      cy: my - .88 * y * look + .54 * sway,
      r: 2 + .43 * hold + .77 * go * pulse(click, 0, .15, .42),
    });
  };
};

// The tail feeds slack into the corner. The runner spends it on a leap.
export const CornerLeftUp: Drawing = root => {
  const head = path(root, "");
  const run = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * attention(click, .52);
    const play = over * free;
    const look = (1 - .65 * over) * free;
    const beat = t % 1.7;
    const rush = play * (pulse(beat, 0, .35, .98) - .44 * pulse(beat, .94, 1.35, 1.7));
    const wide = play * (pulse(beat, .18, .5, .83) - .75 * pulse(beat, .67, .89, 1.38))
      + go * (pulse(click, .09, .34, .67) - .32 * pulse(click, .58, .76, 1));
    const leap = play * (pulse(beat, .57, .92, 1.29) - .41 * pulse(beat, 1.19, 1.42, 1.7))
      + go * (pulse(click, 0, .19, .48) - .27 * pulse(click, .39, .56, .84));
    const bend = 9 + 1.95 * x * look - 1.85 * wide;
    const tip = bend + .4 * wide + .29 * play * wave(t, 1.7);
    const top = 4 - (1.4 * near - .49 * y) * look + 3.7 * hold - 1.85 * leap + 1.52 * rush;
    const floor = 20 + 1.14 * hold + y * look + .95 * rush - 1.44 * leap + .45 * play * wave(t, .85, .17);
    const radius = 4 + 2.36 * wide - 1.65 * hold;
    const span = Math.min(tip - 1.1, 5 + 1.56 * leap - 1.75 * hold + .52 * near * look);
    const depth = 5 - .94 * leap + .45 * rush;
    set(head, { d: `M${f(tip - span)} ${f(top + depth)}L${f(tip)} ${f(top)}l${f(span)} ${f(depth)}` });
    set(run, { d: `M${f(20 - 3.95 * rush - 3.8 * hold + leap)} ${f(floor)}H${f(bend + radius)}a${f(radius)} ${f(radius)} 0 0 1 ${f(-radius)} ${f(-radius)}L${f(tip)} ${f(top)}` });
  };
};

// Both ends of the bowl slide along the fixed strap. The free surface meets it too.
export const FlaskConicalOff: Drawing = root => {
  const glass = part(root, "g");
  const bowl = path(glass, "");
  const level = path(glass, "");
  const neck = path(root, "");
  path(root, "M2 2 22 22");
  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * attention(click, .49);
    const look = free * (1 - .56 * over);
    const play = over * free;
    const beat = t % 2.5;
    const spill = play * (pulse(beat, 0, .35, .91) - pulse(beat, .69, 1.13, 1.69) + .79 * pulse(beat, 1.57, 1.82, 2.5))
      + go * (pulse(click, 0, .18, .51) - .31 * pulse(click, .41, .63, 1));
    const rock = play * wave(t, 2.5, -.04) + x * look;
    const sniff = play * (wave(t, 2.5, -.15) + .25 * wave(t, 1.25)) + x * look
      - go * .76 * pulse(click, .13, .37, .75);
    const lift = (1.44 * near - .32 * y) * look + .98 * play * wave(t, 1.25, -.06);
    const slide = .96 * play * wave(t, 1.25, .18) + .53 * y * look;
    pose(glass, { x: slide, y: slide });
    const rise = .39 * sniff;
    const lip = Math.max(1.03 + Math.abs(rise), 2 + .94 * hold - .44 * lift + .95 * play * pulse(beat, 1.82, 2.23, 2.5));
    // Leave daylight between the left lip and the strap even on a westward lean.
    const lean = Math.max(1.7 * sniff, lip - rise - 3.72);
    set(neck, { d: `M${f(8.5 + lean)} ${f(lip - rise)}l7 ${f(2 * rise)}M${f(10 + lean)} ${f(lip - rise * 4 / 7)}L10 4.343M${f(14 + lean)} ${f(lip + rise * 4 / 7)}L14 8.343` });
    const join = 9.472 + .94 * rock + .85 * hold;
    const heel = 6 - 1.27 * rock + 1.52 * hold;
    const base = Math.min(22.7 - slide, 22 - lift - 1.31 * hold - .71 * rock);
    const end = Math.min(20.75 - slide, 20 - 1.28 * hold - .36 * lift);
    const wall = heel - 1.755;
    set(bowl, { d: `M${f(end)} ${f(end)}a2 2 0 0 1-2 2L${f(heel)} ${f(base)}a2 2 0 0 1-1.755-2.96L${f(join)} ${f(join + .005)}` });
    const left = 15 - 1.22 * spill - .38 * lift + .32 * hold;
    const right = 15 + 1.31 * spill - .38 * lift + .32 * hold;
    const edge = mix(wall, join, (base - 2.96 - left) / (base - 2.96 - join - .005));
    set(level, { d: `M${f(edge)} ${f(left)}L${f(right)} ${f(right)}` });
  };
};

// The pea goes first. Its little knock at the far wall comes back through the tab.
export const FolderDot: Drawing = root => {
  const folder = part(root, "g");
  const cover = path(folder, "");
  const pea = part(folder, "circle");
  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * attention(click, .54);
    const look = free * (1 - .81 * over);
    const play = over * free;
    const beat = t % 2.2;
    const roll = pulse(beat, 0, .46, 1.08) - pulse(beat, 1.08, 1.49, 2.2);
    const tap = pulse(beat, 1.47, 1.62, 1.79);
    const tilt = play * (wave(t, 2.2, -.075) - .22 * tap);
    const hop = go * (pulse(click, 0, .22, .52) + .32 * pulse(click, .52, .68, .91));
    const flick = go * (pulse(click, .07, .31, .55) - .37 * pulse(click, .48, .7, 1));
    const tab = 3 - 1.43 * flick + .83 * tilt - .91 * play * tap + .82 * hold;
    pose(folder, {
      turn: 6 * x * look + 8.3 * tilt, sy: 1 - .18 * hold + .04 * hop, sx: 1 + .035 * hold - .056 * Math.abs(tilt),
      y: 1.42 * hold + (.68 * y - .44 * near) * look + .59 * play * wave(t, 1.1, -.21),
    });
    set(cover, { d: `M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9L9.59 ${f(tab + .9)}A2 2 0 0 0 7.93 ${f(tab)}H4a2 2 0 0 0-2 2V18c0 1.1.9 2 2 2` });
    set(pea, {
      cx: 12 + 4.3 * x * look + play * (5.13 * roll + .85 * tap),
      cy: 13 + 2.45 * y * look + play * (1.64 + .62 * wave(t, 1.1, -.25) - 1.45 * tap) - 2.75 * hop,
      r: 1 + .34 * hold + .12 * hop,
    });
  };
};

// The globe turns to present a fresh address. The pen bears down on the short leg first.
export const GlobeCheck: Drawing = root => {
  const globe = part(root, "g");
  const world = path(globe, "");
  const tick = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * attention(click, .49);
    const play = over * free;
    const look = free * (1 - .57 * over);
    const beat = t % 2;
    const turn = play * (pulse(beat, 0, .39, 1.06) - .83 * pulse(beat, .88, 1.44, 2))
      + go * (.88 * pulse(click, .06, .29, .56) - .42 * pulse(click, .45, .67, 1));
    const sweep = 1.8 * turn + 1.84 * x * look;
    const pendulum = play * wave(t, 2, -.14);
    pose(globe, {
      sx: 1 - .14 * hold, turn: 7.8 * pendulum + 5 * x * look - 5.2 * turn,
      y: (.81 * y + .17 * near) * look + .6 * play * wave(t, 1, .13) + .95 * hold,
    });
    const west = 14.5 * (1 - sweep / 4);
    const east = 4 + sweep + .71 * pendulum;
    set(world, { d: `M2 12h20A10 10 0 1 1 12 2a${f(west)} 14.5 0 0 0 0 20a${f(east * 14.5 / 4)} 14.5 0 0 0 ${f(east)}-10` });
    const wind = play * (pulse(beat, .03, .48, .99) + .46 * pulse(beat, 1.64, 1.86, 2));
    const short = play * pulse(beat, .43, .7, 1.13);
    const stroke = play * (pulse(beat, .73, 1.06, 1.68) - .28 * pulse(beat, 1.47, 1.68, 1.93))
      + go * (pulse(click, 0, .2, .46) - .31 * pulse(click, .38, .53, .82));
    const elbow = 8 - .93 * wind + .37 * short + .27 * hold - .38 * stroke + .46 * pendulum;
    const leg = 2 - .52 * wind + .37 * short - .47 * hold;
    const arm = 4 + 1.25 * stroke - 1.28 * wind - .96 * hold;
    set(tick, { d: `M${f(17 - leg)} ${f(elbow - leg)}L17 ${f(elbow)}l${f(arm)} ${f(-arm - (1.04 * near - .36 * y) * look)}` });
  };
};

// The button lands on the open corner. The flap answers with two diminishing flutters.
export const MailDot: Drawing = root => {
  const letter = part(root, "g");
  path(letter, "M12.674 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4.675");
  const fold = path(letter, "");
  const button = part(root, "circle");
  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * attention(click, .52);
    const play = over * free;
    const look = free * (1 - .72 * over);
    const beat = t % 1.6;
    const hop = play * (pulse(beat, 0, .27, .56) + .43 * pulse(beat, .56, .69, .9))
      + go * (pulse(click, 0, .19, .47) + .25 * pulse(click, .47, .59, .78));
    const thump = play * pulse(beat, .43, .57, .75) + go * pulse(click, .35, .48, .69);
    const flutter = play * (pulse(beat, .5, .82, 1.08) + .61 * pulse(beat, 1, 1.23, 1.49))
      + go * (pulse(click, .17, .42, .69) - .36 * pulse(click, .61, .78, 1));
    const tip = 12.701 + 1.53 * hold - 1.53 * near * look - 3.69 * flutter + .6 * thump;
    const hinge = 7 + 2.59 * hold - .43 * flutter;
    const corner = 1.084 - .93 * flutter - .46 * near * look;
    pose(letter, {
      turn: 3.4 * x * look + 3.6 * play * wave(t, 1.6, -.18) + 2.7 * thump,
      y: .76 * y * look + .77 * thump - .59 * flutter + .65 * hold,
      sx: 1, sy: 1 - .09 * hold - .047 * thump,
    });
    set(fold, { d: `M2 ${f(hinge)}L11 ${f(tip)}a2 2 0 0 0 2 0l${f(corner)} ${f((hinge - tip) * corner / 9)}` });
    set(button, {
      cx: 19 + (.72 * x + .21 * near) * look + .65 * hop - .87 * hold,
      cy: 7 + (y - 1.24 * near) * look - 2.44 * hop + .68 * thump + 1.13 * hold,
      r: 3 - .73 * hold + .28 * thump - .17 * hop,
    });
  };
};

// The trace crosses the glass in one beat. The foot is still catching up on the return.
export const MonitorActivity: Drawing = root => {
  const stand = path(root, "");
  const screen = part(root, "g");
  part(screen, "rect", { x: 2, y: 3, width: 20, height: 14, rx: 2 });
  const trace = path(screen, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * attention(click, .57);
    const play = over * free;
    const look = free * (1 - .83 * over);
    const beat = t % 1.8;
    const across = play * (2 * pulse(beat, 0, .93, 1.8) - 1);
    const peak = play * pulse(beat, .14, .47, .83) + go * pulse(click, 0, .21, .47);
    const echo = play * pulse(beat, .8, 1.22, 1.68) + go * pulse(click, .36, .55, .87);
    const bob = play * wave(t, .9, -.2) + go * (pulse(click, .09, .32, .59) - .46 * pulse(click, .51, .69, 1));
    const sway = play * wave(t, 1.8, -.38);
    const height = 1 + .26 * peak - .57 * echo - .82 * hold + .09 * near * look;
    const dx = Math.max(-1.8, Math.min(1.8, 1.8 * x * look + 1.69 * across + .82 * go * pulse(click, .14, .34, .65)));
    const foot = 12 - 1.92 * x * look + 1.87 * sway;
    const drift = .33 * across + .35 * x * look;
    const floor = 17 + 1.09 * hold + .52 * y * look - .97 * bob;
    pose(screen, { cx: 12, cy: 17, x: drift, y: floor - 17, turn: 2.2 * across + 1.3 * x * look,
      sx: 1 + .034 * peak, sy: 1 + .044 * peak - .091 * hold });
    set(stand, { d: `M${f(12 + drift)} ${f(floor)}L${f(foot)} 21m-4 0h8` });
    // Flatten the bends instead of scaling the stroke down to a hairline.
    const h = (n: number) => f(n * height);
    set(trace, { d: `M18 10H${f(15.685 + dx)}a1 ${h(1)} 0 0 0-.932 ${h(.64)}l-.787 ${h(2.034)}a.5 ${h(.5)} 0 0 1-.932 0l-2.068 ${h(-5.348)}a.5 ${h(.5)} 0 0 0-.932 0l-.787 ${h(2.035)}a1 ${h(1)} 0 0 1-.932 ${h(.639)}H6` });
  };
};

// The quick turn and slow return both start from a locked wheel. A new
// press can brake even a half-finished turn without re-indexing the teeth.
function brassKnob(root: SVGGElement, cy: number) {
  part(root, "circle", { cx: 18, cy, r: 3 });
  const teeth = path(root, "");
  const axes = Array.from({ length: 8 }, (_, i) => {
    const angle = (i + .5) * Math.PI / 4;
    return { x: Math.cos(angle), y: Math.sin(angle) };
  });
  return (turn: number, length: number, click: number, go: number) => {
    const angle = (turn + 45 * go * pulse(click, 0, .28, .86)) * Math.PI / 180;
    const c = Math.cos(angle), s = Math.sin(angle);
    let d = "";
    for (const axis of axes) {
      const x = axis.x * c - axis.y * s;
      const y = axis.y * c + axis.x * s;
      d += `M${f(18 + 3 * x)} ${f(cy + 3 * y)}l${f(length * x)} ${f(length * y)}`;
    }
    set(teeth, { d });
  };
}

// One notch brighter, another back. The screen and the stand disagree for a beat.
export const MonitorCog: Drawing = root => {
  const leg = path(root, "");
  const tv = part(root, "g");
  path(tv, "M22 13v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7");
  const dial = brassKnob(tv, 6);
  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * attention(click, .52);
    const play = over * free;
    const look = free * (1 - .55 * over);
    const beat = t % 1.9;
    const clickUp = pulse(beat, .07, .24, .46);
    const clickBack = pulse(beat, .88, 1.03, 1.32);
    const notch = play * (ramp(beat, .04, .27) - ramp(beat, .88, 1.11));
    const flare = play * (clickUp + clickBack) + go * pulse(click, .01, .24, .54);
    const lean = play * (pulse(beat, .12, .38, .93) - pulse(beat, .96, 1.25, 1.9));
    const foot = play * wave(t, 1.9, -.103);
    const rock = go * (pulse(click, .04, .29, .57) - .49 * pulse(click, .44, .65, 1));
    // Noticed, the screen tips back to be judged, the same way the first click tips it.
    const tilt = (-1.6 * x - 2.4 * near) * look - 4.4 * lean - 4.6 * rock;
    const dy = 1.06 * hold + (.9 * y + .4 * near) * look + .71 * play * wave(t, .95, -.13) + .74 * rock;
    // Rock about the knob so the outer teeth stay inside the corner.
    const dx = -.16 * tilt - .45 * foot - .5 * x * look;
    pose(tv, { cx: 12, cy: 17, x: dx, y: dy, turn: tilt, sx: 1, sy: 1 - .14 * hold });
    dial(45 * notch + (14 * near + 8 * x + 6 * y) * look + 7 * play * (clickUp - clickBack),
      1 + .42 * near * look - .31 * hold + .28 * flare, click, go);
    const toe = 12 - 1.68 * foot - (.94 * x + .5 * near) * look - 1.23 * rock;
    set(leg, { d: `M${f(12 + dx)} ${f(17 + dy)}L${f(toe)} 21m-4 0h8` });
  };
};

// The pen hesitates twice on the last line, races ahead, then thinks better of it.
export const SquareText: Drawing = root => {
  const card = part(root, "g");
  part(card, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const lines = path(card, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * attention(click, .67);
    const look = free * (1 - .72 * over);
    const play = over * free;
    const beat = t % 2.3;
    const first = ramp(beat, 0, .39) - ramp(beat, 1.69, 2.09);
    const middle = ramp(beat, .31, .76) - ramp(beat, 1.85, 2.23);
    const last = .56 * ramp(beat, .68, .92) - .29 * pulse(beat, .9, 1, 1.16)
      + .44 * ramp(beat, 1.11, 1.37) - ramp(beat, 1.95, 2.3);
    const extra = 4 * play * pulse(beat, 1.14, 1.46, 1.87) + 2.88 * go * pulse(click, .4, .61, .9);
    const tilt = play * (wave(t, 2.3, -.08) + .33 * wave(t, 1.15, .17));
    const settle = go * (pulse(click, 0, .24, .55) - .48 * pulse(click, .46, .67, 1));
    pose(card, { sx: 1 - .13 * hold, sy: 1 - .088 * hold, turn: 3.64 * x * look + 4.78 * tilt - 3.1 * settle,
      y: (.7 * y - .43 * near) * look + .5 * play * wave(t, 2.3 / 3, -.22) - .75 * settle });
    const windup = go * ramp(click, 0, .14);
    const left = Math.min(0, x) * look;
    const right = Math.max(0, x) * look;
    const reach = y * look;
    const top = 15 - 5.25 * (hold + play * (1 - first) + windup * (1 - ramp(click, 0, .23))) + 1.86 * right - .88 * reach;
    const mid = 17 - 6.28 * (hold + play * (1 - middle) + windup * (1 - ramp(click, .12, .4))) + right;
    const bottom = 13 - 3.8 * (hold + play * (1 - last) + windup * (1 - ramp(click, .26, .54))) + 3.87 * right + 1.46 * reach + extra;
    set(lines, { d: `M${f(7 + left)} 8H${f(top)}M${f(7 + 1.24 * left)} 12H${f(mid)}M${f(7 + 1.54 * left)} 16H${f(bottom)}` });
  };
};

// The tailor cranks the shoulder up, waits for a nod and lets the form slide down again.
export const UserCog: Drawing = root => {
  const shoulder = path(root, "");
  const wheel = brassKnob(root, 15);
  const head = part(root, "circle", { r: 4 });
  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * attention(click, .5);
    const play = over * free;
    const look = free * (1 - .52 * over);
    const beat = t % 2;
    const crank = play * (ramp(beat, .08, .39) - ramp(beat, 1.23, 1.83));
    const lift = play * (ramp(beat, .14, .5) - ramp(beat, 1.13, 1.67));
    const nod = play * (pulse(beat, .49, .83, 1.19) + .75 * pulse(beat, 1.48, 1.77, 2));
    const lean = play * wave(t, 2, .044);
    const bounce = go * (pulse(click, 0, .24, .52) - .45 * pulse(click, .44, .63, .94));
    const raise = go * (pulse(click, .06, .31, .59) - .42 * pulse(click, .54, .72, 1));
    const top = 15 + 1.68 * hold - 1.85 * lift - 1.18 * raise + .54 * y * look;
    const edge = Math.max(1.06, 2 + 1.09 * lean + .75 * x * look - .51 * raise);
    const seam = top + .87 * nod + .77 * x * look + .52 * play * wave(t, 1, -.04);
    set(shoulder, { d: `M${f(10 + .28 * lean)} ${f(seam)}L${f(edge + 4)} ${f(top)}a4 4 0 0 0-4 4V${f(21 + .55 * lift + .73 * hold)}` });
    const teeth = 1 + .19 * near * look - .32 * hold + .25 * play * pulse(beat, .13, .34, .61)
      + .33 * go * pulse(click, .03, .21, .46);
    const cy = Math.max(5.08, 7 + (1.17 * y - .59 * near) * look + 2.23 * hold - 1.51 * lift + 1.5 * nod - 1.82 * bounce);
    const cx = 9 + 1.33 * x * look + 1.05 * lean - .66 * near * free - .61 * bounce;
    // Keep daylight even as the nod meets a flared tooth.
    const clearance = 4 + 3 + teeth + 2 + 1.4;
    const limit = 18 - Math.sqrt(Math.max(0, clearance ** 2 - (15 - cy) ** 2));
    set(head, { cx: Math.min(cx, limit), cy });
    wheel((18 * x + 8 * y) * look + 45 * crank + 6 * play * pulse(beat, .27, .41, .63), teeth, click, go);
  };
};
