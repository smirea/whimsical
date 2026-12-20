import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;

// Hover may run straight into a release. Keep the visible pose at click 0 and hand the loop back late.
function weights(hold: number, click: number) {
  const go = 1 - hold;
  return { go, free: carryHover(hold, click) + go * ramp(click, .4, 1) };
}

/** A smooth square wave between -1 and 1 with a small overshoot on each landing. Seamless at the loop. */
function flip(beat: number, up: number, down: number, span: number) {
  return -1 + 2 * (ramp(beat, up, up + span) - ramp(beat, down, down + span))
    + .3 * (pulse(beat, up + span * .7, up + span, up + span * 1.8) - pulse(beat, down + span * .7, down + span, down + span * 1.8));
}

// The case outline, starting at its upper lip. open 0 is the Lucide lip. Toward 1 the lip shortens and its
// end slides back over the crown, centred at (12, 6) with radius 3.
function lip(open: number) {
  if (open <= 0) return "m15.05 5.7-.218-.691a3 3 0 0 0-5.663 0L4.418 19.695A1 1 0 0 0 5.37 21h13.253a1 1 0 0 0 .951-1.31L18.45 16.2";
  const a = (-19.3 - 40 * ramp(open, .3, 1)) * Math.PI / 180, l = .725 * (1 - ramp(open, 0, .5));
  const ex = 12 + 3 * Math.cos(a), ey = 6 + 3 * Math.sin(a);
  return `M${f(ex + .301 * l)} ${f(ey + .954 * l)}L${f(ex)} ${f(ey)}A3 3 0 0 0 9.169 5.009L4.418 19.695A1 1 0 0 0 5.37 21h13.253a1 1 0 0 0 .951-1.31L18.45 16.2`;
}

// The choirmaster. The arm beats time between the case's open side and its peak, the weight slides out at the top and the case sways a breath late.
export const Metronome: Drawing = root => {
  const body = part(root, "g");
  const tick = path(body, "M12 11.4V9.1");
  const shell = path(body, "");
  const arm = part(root, "g");
  const rod = path(arm, "m12 17 6.59-6.59");
  const weight = part(arm, "circle", { cx: 20, cy: 9, r: 2 });
  const P = 1.6;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    const gx = free * x, gy = free * y;
    const lean = free * near * (1 - over);
    // Up toward the peak at a quarter, out past the open side at three quarters.
    const swing = play * (-3.5 - 9 * wave(t, P));
    const bob = play * (.9 * pulse(beat, .18, .42, .72) - .35 * pulse(beat, .98, 1.22, 1.52));
    const flick = go * (pulse(click, 0, .14, .44) - .35 * pulse(click, .4, .6, .9));
    const ring = go * (pulse(click, .1, .22, .5) - .4 * pulse(click, .46, .62, .86));
    // On release the case rocks after the arm, following it up toward the peak.
    const rock = go * (pulse(click, .1, .3, .6) - .3 * pulse(click, .55, .72, .92));
    const turn = swing + 5 * lean + 2.6 * gx + 1.5 * gy + 12 * hold - 8 * flick;
    const out = bob - .5 * gy - 2 * hold + .8 * ring;
    set(rod, { d: `M12 17l${f(6.59 + .707 * out)} ${f(-6.59 - .707 * out)}` });
    set(weight, { cx: f(20 + .707 * out), cy: f(9 - .707 * out), r: f(2 + .3 * ring) });
    pose(arm, { cx: 12, cy: 17, turn, x: .35 * gx, y: .35 * gy });
    // The case follows the arm late and squats onto its base under the thumb.
    const sway = play * -2.4 * wave(t, P, -.1) - 2 * rock + .6 * gx;
    pose(body, { cx: 12, cy: 21, turn: sway, sy: 1 - .1 * hold + .04 * ring, sx: 1 + .04 * hold, x: .3 * gx, y: .3 * gy });
    // As the weight rises past the upper lip, the lip draws back along the crown so a gap always stays open.
    const open = ramp(sway - turn - 1.5 * out, 4, 13);
    set(shell, { d: lip(open) });
    // The scale mark ticks at each end of the swing.
    const tock = play * (pulse(beat, .3, .42, .62) + pulse(beat, 1.1, 1.22, 1.42));
    pose(tick, { y: -.8 * tock });
  };
};

// The riddle keeper. Her star snaps a sixth of a turn and freezes, the box hops under it to catch a match, and the star snaps back.
export const Regex: Drawing = root => {
  const star = part(root, "g");
  const rays = [path(star, "M17 3v10"), path(star, "m12.67 5.5 8.66 5"), path(star, "m12.67 10.5 8.66-5")];
  const box = path(root, "M9 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2z");
  const P = 2.2;
  const twitch = [4, -6, 5];
  const fold = [0, 36, -36];
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    const gx = free * x, gy = free * y;
    const lean = free * near * (1 - over);
    // Thirty degrees one way, then the other. Each snap reads as a full spin of the six-pointed star.
    const spin = play * flip(beat, 0, 1.1, .28);
    const hop = play * (pulse(beat, .42, .62, .86) + .7 * pulse(beat, 1.52, 1.7, 1.94));
    const land = play * (pulse(beat, .84, .92, 1.06) + .7 * pulse(beat, 1.92, 2, 2.14));
    const burst = go * (pulse(click, 0, .14, .44) - .3 * pulse(click, .4, .58, .84));
    const jump = go * (pulse(click, .05, .22, .52) - .25 * pulse(click, .5, .66, .86));
    pose(star, { cx: 17, cy: 8, turn: 30 * spin + 6 * gx + 18 * burst, sx: 1 + .16 * burst - .08 * hold, x: .9 * gx, y: .9 * gy + .4 * hold });
    rays.forEach((ray, i) => {
      // Each ray quivers on its own while the box is in the air and folds toward the stem under pressure.
      const shake = play * 7 * pulse(beat, .5 + .1 * i, .58 + .1 * i, .74 + .1 * i) * (i % 2 ? -1 : 1);
      pose(ray, { cx: 17, cy: 8, turn: twitch[i] * lean + shake + fold[i] * (hold - .2 * burst) });
    });
    pose(box, { cx: 6, cy: 21, y: -1.8 * hop - 2.4 * jump + .45 * gy, x: .45 * gx, sy: 1 - .14 * land - .18 * hold, sx: 1 + .1 * land - .18 * hold });
  };
};

// The crier's apprentice. The dot throbs, the near ring rolls out and the far ring follows wider, like ripples on the duck pond.
export const Rss: Drawing = root => {
  const inner = path(root, "M4 11a9 9 0 0 1 9 9");
  const outer = path(root, "M4 4a16 16 0 0 1 16 16");
  const dot = part(root, "circle", { cx: 5, cy: 19, r: 1 });
  const P = 1.7;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    const gx = free * x, gy = free * y;
    const lean = free * near * (1 - over);
    const throb = play * Math.pow(.5 + .5 * wave(t, P, .25), 4);
    const a = play * (pulse(beat, .06, .34, .86) - .35 * pulse(beat, .8, 1.02, 1.36));
    const b = play * (pulse(beat, .22, .52, 1.1) - .35 * pulse(beat, 1.04, 1.28, 1.62));
    const flingA = go * (pulse(click, 0, .13, .42) - .3 * pulse(click, .38, .54, .78));
    const flingB = go * (pulse(click, .07, .24, .56) - .3 * pulse(click, .52, .7, .94));
    const turn = 4 * (gx - gy);
    pose(inner, { cx: 4, cy: 20, sx: 1 + .15 * a - .28 * hold + .2 * flingA, turn: turn - 4 * a, x: .5 * gx, y: .5 * gy });
    pose(outer, { cx: 4, cy: 20, sx: 1 + .09 * b - .3 * hold + .11 * flingB, turn: .7 * turn + 3 * b, x: .4 * gx, y: .4 * gy });
    set(dot, { cx: f(5 + .8 * gx), cy: f(19 + .8 * gy), r: f(1 + .4 * lean + .45 * throb + .25 * hold + .3 * go * pulse(click, 0, .08, .3)) });
  };
};

/** Scroll outline. top lifts the head, bot lowers the bottom roll, curl winds its tip, tight curls the top, flap bows the sheet's edge. */
function scroll(top: number, bot: number, curl: number, tight: number, flap: number) {
  const r = 2 - tight / 2;
  return [
    `M19 ${f(17 + bot)}Q${f(19 + flap)} ${f(11 + (top + bot) / 2)} 19 ${f(5 + top)}a2 2 0 0 0-2-2L${f(4 + tight / 2)} ${f(3 + top + tight / 2)}`,
    `M8 ${f(21 + bot)}h${f(12 - curl)}a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V${f(5 + top)}a${f(r)} ${f(r)} 0 1 0-${f(4 - tight)} 0v2a1 1 0 0 0 1 1h${f(3 - tight)}`,
  ];
}

// The proclamation. The sheet lets itself down a little, the bottom roll winds after it and the top curl tightens in answer.
export const Scroll: Drawing = root => {
  const g = part(root, "g");
  const sheet = path(g, "");
  const rolls = path(g, "");
  const P = 2.1;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    const gx = free * x, gy = free * y;
    const lean = free * near * (1 - over);
    const drop = play * (ramp(beat, 0, .55) - ramp(beat, .95, 1.55) + .2 * pulse(beat, .45, .6, .85) - .35 * pulse(beat, 1.45, 1.75, 2.1));
    const wind = play * (pulse(beat, .12, .62, 1.2) - .6 * pulse(beat, 1.3, 1.65, 2.05));
    const answer = play * (pulse(beat, .3, .78, 1.4) + .7 * pulse(beat, 1.5, 1.8, 2.1));
    const spring = go * (pulse(click, 0, .14, .46) - .3 * pulse(click, .42, .6, .86));
    const flapping = go * (pulse(click, .04, .16, .34) - .7 * pulse(click, .3, .44, .6) + .3 * pulse(click, .56, .7, .86));
    const top = -.5 * drop - .5 * answer + 1.6 * hold - 1 * spring;
    const bot = 1.15 * drop + .45 * lean - 2.2 * hold + 1.1 * spring;
    const curl = 1.3 * wind - .6 * lean + 1 * hold;
    const tight = .9 * answer + .8 * hold - .4 * spring;
    const flap = .8 * play * wave(t, P / 2, .1) + 1.4 * flapping + .5 * gx;
    const [a, b] = scroll(top, bot, curl, tight, flap);
    set(sheet, { d: a });
    set(rolls, { d: b });
    pose(g, { x: .5 * gx, y: .5 * gy });
  };
};

const STRIPS: [number, number, number][] = [[6, 3, 2], [10, 5, .7], [14, 2, 2.4], [18, 3, 1.6]];

// The secret keeper. She draws the page down in slow bites, five ribbons lengthen unevenly below and the dog-ear flaps as she chews.
export const Shredder: Drawing = root => {
  const page = path(root, "");
  const corner = path(root, "");
  const strips = STRIPS.map(() => path(root, ""));
  const bar = path(root, "M2 13h20");
  const P = 2;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    const gx = free * x, gy = free * y;
    const lean = free * near * (1 - over);
    const feed = play * (ramp(beat, 0, .7) - ramp(beat, 1.2, 1.85) + .15 * pulse(beat, .55, .7, .9));
    const lift = go * (pulse(click, .04, .2, .52) - .3 * pulse(click, .5, .66, .9));
    const fold = play * (pulse(beat, .25, .45, .75) - .6 * pulse(beat, .95, 1.15, 1.45)) + go * pulse(click, .08, .22, .5);
    // The page is anchored in the slot. Its approach is a real bite downward that no upward gaze can cancel.
    const ff = 1.8 * feed + 1.7 * lean + 2.6 * hold - .9 * lift;
    const top = 2 + ff;
    set(page, { d: `M4 13V${f(4 + ff)}a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 ${f(8 + ff)}V13` });
    const g = 1.3 * fold;
    set(corner, { d: `M14 ${f(top)}L${f(14 + .4 * g)} ${f(top + 5 - g)}Q${f(14 + .4 * g)} ${f(top + 6 - g)} ${f(15 + .4 * g)} ${f(top + 6 - g)}L20 ${f(top + 6)}` });
    pose(page, { cx: 12, cy: 13, turn: 2.5 * gx, x: .3 * gx, y: .15 * gy });
    pose(corner, { cx: 12, cy: 13, turn: 2.5 * gx, x: .3 * gx, y: .15 * gy });
    STRIPS.forEach(([sx, base, amp], i) => {
      const chew = play * (pulse(beat, .15 + .09 * i, .7 + .12 * i, 1.5 + .06 * i) + .2 * wave(t, P / 4, .27 * i));
      const shoot = go * (pulse(click, .02 * i, .14 + .03 * i, .48) - .2 * pulse(click, .46, .62, .86));
      // What the approach bites off comes out below, the livelier ribbons most.
      const len = Math.max(1, base * (1 - hold) + hold + amp * chew + 2 * Math.min(amp, 1.3) * shoot + (.2 + .45 * amp) * lean);
      set(strips[i], { d: `M${sx} 17l${f(.7 * gx)} ${f(Math.max(1, len + .4 * gy))}` });
    });
    // The bar hums while the page is in her teeth.
    const hum = play * .35 * wave(t, .16) * (.4 + feed) + .5 * go * pulse(click, 0, .06, .2);
    pose(bar, { y: hum + .2 * hold });
  };
};

// The harbour eel. A swell runs along his body from head to tail, each crest lifting and dipping in turn.
export const AudioWaveform: Drawing = root => {
  const line = path(root, "");
  // Rest height of each feature: tails, crest, trough, crest, trough. Crests lift less than they dip so the stroke stays inside.
  const base = [13, 5, 22, 2, 19, 13];
  const lift = [-1.2, -1, .8, -.6, .9, -1.2];
  const sink = [1.2, 2.6, -2.8, 2.6, -2.6, 1.2];
  // On approach the crests rise on their own and the troughs dip in answer, both inside the frame.
  const reach = [0, -.6, .5, -.8, 1.5, 0];
  const P = 1.5;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const gx = free * x, gy = free * y;
    const lean = free * near * (1 - over);
    const o = base.map((b, i) => {
      const k = play * wave(t, P, -.15 * i);
      const swell = k > 0 ? lift[i] * k : -sink[i] * k;
      // Release snaps from the centre outward.
      const d = .06 * Math.abs(i - 2.5);
      const snap = go * (pulse(click, d, d + .13, d + .42) - .3 * pulse(click, d + .4, d + .56, d + .8));
      return swell + (12.5 - b) * .45 * hold + lift[i] * snap + reach[i] * lean;
    });
    const [s, a, b2, c, d, e] = o;
    set(line, { d: `M2 ${f(13 + s)}a2 2 0 0 0 2-2V${f(7 + a)}a2 2 0 0 1 4 0V${f(20 + b2)}a2 2 0 0 0 4 0V${f(4 + c)}a2 2 0 0 1 4 0V${f(17 + d)}a2 2 0 0 0 4 0V${f(13 + e)}a2 2 0 0 1 2-2` });
    pose(line, { x: .6 * gx, y: .2 * gy });
  };
};

// The bottle cap. It rocks a whole scallop each beat, and its two dots scurry round to stand at the slash's ends.
export const BadgePercent: Drawing = root => {
  const badge = path(root, "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76");
  const slash = path(root, "m15 9-6 6");
  const dots = [path(root, "M9 9h.01"), path(root, "M15 15h.01")];
  const P = 2;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    const gx = free * x, gy = free * y;
    const lean = free * near * (1 - over);
    // Rocking between half notches shows a whole scallop rolling past on every beat.
    const roll = play * flip(beat, .2, 1.2, .3);
    // The dots orbit only part way and the slash turns after them, so each dot stays on its own side of the
    // slash and the sign still reads as a percent at the widest point of the trade.
    const swap = play * 58 * (ramp(beat, .1, .4) - ramp(beat, .6, .9) - ramp(beat, 1.1, 1.4) + ramp(beat, 1.6, 1.9));
    const reach = Math.abs(Math.sin(swap * Math.PI / 180));
    const squeeze = hold;
    const fluff = go * (pulse(click, 0, .14, .44) - .35 * pulse(click, .4, .58, .82));
    const fly = go * (pulse(click, .04, .18, .5) - .3 * pulse(click, .46, .62, .86));
    pose(badge, { turn: 22.5 * roll + 3 * gx, sx: 1 - .1 * squeeze + .08 * fluff, x: .4 * gx, y: .4 * gy + .25 * Math.abs(roll) * play });
    pose(slash, { turn: -12 * lean + 14 * swap / 58 + 4 * gx - 10 * fluff, sx: 1 - .35 * reach - .08 * squeeze, x: .6 * gx, y: .6 * gy });
    dots.forEach((dot, i) => {
      const angle = (225 + 180 * i + swap) * Math.PI / 180;
      const r = 4.24 + 1.1 * reach - 1.2 * squeeze + 1.2 * fly;
      const px = 12 + r * Math.cos(angle), py = 12 + r * Math.sin(angle);
      pose(dot, { x: px - (i ? 15 : 9) + .9 * gx, y: py - (i ? 15 : 9) + .9 * gy });
    });
  };
};

// The reserve cell. The plus swells with each breath of spark, the case halves ease apart around it and the cap pokes out to taste the air.
export const BatteryPlus: Drawing = root => {
  const plus = part(root, "g");
  path(plus, "M10 9v6");
  path(plus, "M7 12h6");
  const right = path(root, "M12.543 6H16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3.605");
  const left = path(root, "M7.606 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3.606");
  const cap = path(root, "M22 14v-4");
  const P = 1.7;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const gx = free * x, gy = free * y;
    const lean = free * near * (1 - over);
    const beat = t % P;
    const grow = play * (pulse(beat, 0, .2, .55) + .7 * pulse(beat, .8, 1, 1.35) + .25 * wave(t, P / 3));
    const breath = play * (pulse(beat, .1, .32, .7) + .7 * pulse(beat, .9, 1.12, 1.5) + .3 * pulse(beat, 1.4, 1.55, P));
    const poke = play * (pulse(beat, .25, .4, .65) + pulse(beat, 1.05, 1.2, 1.45));
    const spring = go * (pulse(click, 0, .14, .44) - .35 * pulse(click, .4, .58, .82));
    const beam = go * (pulse(click, .04, .18, .5) - .25 * pulse(click, .48, .64, .86));
    pose(plus, { cx: 10, cy: 12, sx: 1 + .1 * lean + .24 * grow - .15 * hold + .28 * beam, x: .7 * gx, y: .7 * gy });
    const apart = 1 * breath - 1 * hold + 1 * spring;
    pose(left, { cx: 2, cy: 12, x: -(apart > 0 ? .7 : 1) * apart + .35 * gx, y: .35 * gy, sy: 1 - .06 * hold });
    pose(right, { cx: 18, cy: 12, x: 1.1 * apart + .35 * gx, y: .35 * gy, sy: 1 - .06 * hold });
    pose(cap, { x: .7 * poke + .9 * apart * .5 + .3 * lean + .3 * gx, y: .35 * gy });
  };
};

// The brass sentry. The tick writes itself again with a flourish, the bell leans back to admire it and the clapper swings under.
export const BellCheck: Drawing = root => {
  const bell = part(root, "g");
  path(bell, "M16.86 4.482A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326");
  path(bell, "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673c-.531-.548-1.075-1.109-1.537-1.873");
  const clapper = path(root, "M10.268 21a2 2 0 0 0 3.464 0");
  const check = path(root, "");
  const LEN = 8.49;
  const P = 2.1;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    const gx = free * x, gy = free * y;
    const lean = free * near * (1 - over);
    // The pen lifts the tick back to its short arm and writes it out again with a flourish.
    const erase = play * (beat < 1 ? 1 - ramp(beat, 0, .4) : ramp(beat, 1.4, 1.75));
    // Even fully lifted, the tick keeps a short rising stroke past its corner, so it never reads as a lone diagonal.
    const written = 1 - .42 * erase;
    const flourish = play * (pulse(beat, .3, .45, .7) + .6 * pulse(beat, 1.1, 1.25, 1.5) - .4 * pulse(beat, 1.5, 1.65, 1.85));
    const admire = play * (pulse(beat, .2, .55, 1.2) - .3 * pulse(beat, 1.2, 1.45, 1.75));
    // While the bell admires its work the clapper takes one long extra swing and swings back.
    const swing = play * (.6 * wave(t, P, -.08) + .5 * wave(t, P / 2, .1) + 1.1 * pulse(beat, .4, .58, .76) - .8 * pulse(beat, .68, .84, 1.02));
    const back = go * (pulse(click, 0, .14, .44) - .35 * pulse(click, .4, .58, .84));
    const sprung = go * (pulse(click, .05, .18, .48) - .25 * pulse(click, .46, .6, .82));
    const arm = .9 * lean + 1.1 * flourish + 1.2 * sprung - 1.6 * hold;
    set(check, { d: `M15 8l2 2l${f(4 + .3 * arm)} ${f(-4 - arm)}` });
    if (written > .999) set(check, { "stroke-dasharray": "none" });
    else set(check, { "stroke-dasharray": `${f(LEN * written)} 20` });
    pose(check, { cx: 17, cy: 10, x: .8 * gx, y: .8 * gy, sx: 1 + .12 * sprung });
    const tilt = -10 * admire - 2.5 * play * wave(t, P / 2, .2) + 5 * back + 2 * gx;
    pose(bell, { cx: 12, cy: 17, turn: tilt, sy: 1 - .1 * hold, sx: 1 + .04 * hold, x: .3 * gx, y: .3 * gy });
    pose(clapper, { cx: 12, cy: 17, turn: .6 * tilt + 14 * swing - 10 * back, x: .4 * gx - .5 * admire, y: .4 * gy - .9 * hold });
  };
};

// The door gong. The striker trembles, then raps the dome in a quick burst while it shivers and the sound arc flashes outward.
export const BellElectric: Drawing = root => {
  const dome = part(root, "g");
  part(dome, "circle", { cx: 9, cy: 9, r: 7 });
  path(dome, "M9 9h.01");
  const sound = path(root, "M18.8 4A11 11 0 0 1 20 9");
  const hammer = part(root, "g");
  path(hammer, "M18.518 17.347A7 7 0 0 1 14 19");
  part(hammer, "circle", { cx: 20, cy: 16, r: 2 });
  const box = part(root, "rect", { x: 4, y: 16, width: 10, height: 6, rx: 2 });
  const P = 1.6;
  const RAPS = [.1, .26, .42];
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % P;
    const gx = free * x, gy = free * y;
    const lean = free * near * (1 - over);
    // Cocked across the loop seam, three raps, then a ticklish tremble while it winds up again.
    const cock = play * (beat < .5 ? 1 - ramp(beat, 0, .1) : ramp(beat, 1.1, 1.55));
    const rap = play * RAPS.reduce((sum, s) => sum + pulse(beat, s, s + .06, s + .16), 0);
    const ring = play * (pulse(beat, .1, .2, .9) - .5 * pulse(beat, .8, 1.05, 1.4));
    // The giggle never fully stops. It runs on into the windup and only fades as the striker reaches full cock at the seam.
    const tremble = play * (pulse(beat, .62, .95, 1.4) + .8 * pulse(beat, 1.2, 1.42, P)) * wave(t, .12);
    const recoil = go * (pulse(click, 0, .12, .4) - .3 * pulse(click, .38, .54, .78));
    const leap = go * (pulse(click, .03, .18, .5) - .25 * pulse(click, .46, .62, .86));
    pose(hammer, { cx: 14, cy: 19, turn: 7 * lean + 13 * cock - 33 * rap + 6 * tremble - 24 * hold + 10 * recoil + 3 * gx, x: .5 * gx, y: .5 * gy });
    const shiver = play * pulse(beat, .1, .2, .9) * wave(t, .09) + .6 * leap * wave(click * .56, .09);
    pose(dome, { x: .35 * shiver + .5 * gx, y: .5 * gy, sx: 1 + .03 * hold, cx: 9, cy: 9 });
    pose(sound, { cx: 9, cy: 9, sx: 1 + .1 * ring + .14 * leap - .06 * hold, turn: 3 * ring, x: .5 * gx, y: .5 * gy });
    pose(box, { x: .3 * play * pulse(beat, .14, .4, 1.1) * wave(t, .07, .3) + .25 * gx, y: .25 * gy + .2 * hold });
  };
};
