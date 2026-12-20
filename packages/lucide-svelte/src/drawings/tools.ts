import { clamp, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const pt = (x: number, y: number) => `${f(x)} ${f(y)}`;
// Eases into a limit instead of pinning against it.
const soft = (n: number, limit: number, knee = .6) => n < limit - knee ? n : limit - knee * Math.exp((limit - knee - n) / knee);

// Settings2 tunes the office wireless and never leaves it where it found it.
// The top knob creeps right, the bottom one makes up for it the other way,
// and both shiver when the hum sounds right.
export const Settings2: Drawing = root => {
  const lowRail = path(root, "M14 17H5");
  const highRail = path(root, "M19 7h-9");
  const lowKnob = part(root, "circle", { cx: 17, cy: 17, r: 3 });
  const highKnob = part(root, "circle", { cx: 7, cy: 7, r: 3 });

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.2;

    const glide = ramp(beat, .08, .62) - ramp(beat, 1.42, 2.02);
    const counter = ramp(beat, .28, .85) - ramp(beat, 1.55, 2);
    const shiver = pulse(beat, .78, 1, 1.45) * wave(t, .14);
    const highHover = 4 * glide + .8 * pulse(beat, .5, .66, .9) + .4 * shiver - .7 * pulse(beat, 1.9, 2.04, 2.2);
    const lowHover = 3.4 * counter + .7 * pulse(beat, .7, .88, 1.1) - .4 * shiver - .6 * pulse(beat, 1.86, 2.02, 2.2);
    // The knob on the pointer's side reaches toward it while its partner drifts the other way.
    const highGaze = 1.6 * x * look * (.4 - .6 * y), lowGaze = 1.6 * x * look * (.4 + .6 * y);
    // Release: bottom flies home first, both bounce once against the ends of their rails.
    const highFly = go * (-1.7 * pulse(click, .1, .24, .46) + .55 * pulse(click, .42, .58, .78) - .2 * pulse(click, .74, .86, 1));
    const lowFly = go * (1.7 * pulse(click, 0, .14, .36) - .55 * pulse(click, .32, .48, .68) + .2 * pulse(click, .64, .78, .94));

    const hx = Math.min(15, 7 + mix(play * highHover + highGaze, 3.5, hold) + highFly);
    const lx = Math.max(9, 17 + mix(-play * lowHover + lowGaze, -3.5, hold) + lowFly);
    const lift = .8 * y * look;
    const r = 3 + .3 * near * look - .6 * hold + .25 * go * pulse(click, .06, .2, .5);
    set(highKnob, { cx: hx, cy: 7 + lift, r });
    set(lowKnob, { cx: lx, cy: 17 + lift, r });
    set(highRail, { d: `M19 7L${pt(hx + r, 7 + lift)}` });
    set(lowRail, { d: `M${pt(lx - r, 17 + lift)}L5 17` });
  };
};

// Palette tests every stamp-pad batch with a fingertip: four dabs pressed in
// order around the rim, the fourth twice, then the thumb hole curls shyly.
export const Palette: Drawing = root => {
  const board = part(root, "g");
  const body = path(board, "");
  // Lucide order, with the order each dab gets tested and how far it may
  // travel outward before its ink comes too near the rim.
  const dabs = ([[13.5, 6.5, 2, .9], [17.5, 10.5, 3, 1], [6.5, 12.5, 0, 1.15], [8.5, 7.5, 1, .8]] as const).map(([cx, cy, turn, room]) => {
    const length = Math.hypot(cx - 12, cy - 11);
    return { cx, cy, turn, room, ux: (cx - 12) / length, uy: (cy - 11) / length, node: part(board, "circle", { cx, cy, r: .5, fill: "currentColor" }) };
  });

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.4;

    const press = (start: number) => pulse(beat, start, start + .12, start + .3) - .6 * pulse(beat, start + .22, start + .36, start + .58);
    const curl = play * (pulse(beat, 1.72, 2, 2.4) + .3 * pulse(beat, .1, .3, .5)) + .7 * clamp(y) * look;
    let lean = 0;
    for (const dab of dabs) {
      // The fourth dab's second rebound lingers into the notch curl.
      const dip = play * (press(.38 * dab.turn) + (dab.turn === 3 ? press(1.5) - 1.1 * pulse(beat, 1.86, 2.08, 2.4) : 0));
      const reach = look * (.35 * near + 1.9 * clamp(dab.ux * x + dab.uy * y) ** 2);
      const fan = go * (1.3 * pulse(click, .05 * dab.turn, .14 + .05 * dab.turn, .42 + .05 * dab.turn)
        + (dab.turn === 3 ? .7 * pulse(click, .5, .6, .72) + .4 * pulse(click, .74, .84, .96) : 0));
      // However gaze, fan and rebound stack, a dab and its swelling ink stay
      // a visible gap inside the rim.
      const out = soft(reach + fan - 1.4 * dip, dab.room - .2 * clamp(-dip), .45);
      lean += dip * Math.sign(dab.ux);
      set(dab.node, {
        cx: mix(dab.cx + dab.ux * out, 12, .2 * hold),
        cy: mix(dab.cy + dab.uy * out, 10.5, .2 * hold),
        r: .5 - .25 * clamp(dip) + .2 * clamp(-dip),
      });
    }
    set(body, {
      d: `M12 22A1 1 0 0 1 12 2A10 9 0 0 1 22 11A5 5 0 0 1 17 16H14.75A1.75 1.75 0 0 0 ${pt(13.35 - 1.4 * curl, 18.8 - 1.2 * curl)}`
        + `L${pt(13.65 - 1.4 * curl, 19.2 - 1.2 * curl)}A1.75 1.75 0 0 1 12.25 22Z`,
    });
    const rock = go * (-5 * pulse(click, 0, .14, .38) + 2.5 * pulse(click, .32, .52, .74) - .8 * pulse(click, .7, .84, 1));
    pose(board, {
      turn: 7 * x * look + 3.5 * lean + rock - 3 * play * pulse(beat, 1.8, 2.06, 2.4), x: .5 * x * look, y: .5 * y * look,
      sx: 1 + .05 * hold, sy: 1 - .09 * hold, cx: 12, cy: 20,
    });
  };
};

// Laptop takes the midnight shift and swears it never sleeps on it. The lid
// sinks in two stages, snaps up past straight, and the hinge shimmies guiltily.
export const Laptop: Drawing = root => {
  const shell = path(root, "");
  const hinge = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.6;

    const doze = 1.7 * ramp(beat, .05, .3) - .6 * pulse(beat, .3, .4, .52) + .8 * pulse(beat, .5, .62, .76) + 1.9 * ramp(beat, .76, 1.16)
      - 5.2 * ramp(beat, 1.3, 1.44) + 1.6 * ramp(beat, 1.44, 1.7) + .9 * pulse(beat, 1.86, 2.02, 2.2) + 1.1 * pulse(beat, 2.24, 2.42, 2.6);
    const shimmy = pulse(beat, 1.44, 1.6, 2.1) * wave(beat - 1.44, .2);
    const flex = pulse(beat, 1.52, 1.72, 1.98) - .4 * pulse(beat, 1.9, 2.04, 2.2);
    const flip = go * (-2 * pulse(click, 0, .14, .42) + .7 * pulse(click, .36, .52, .72) - .2 * pulse(click, .68, .82, .96));
    const kick = go * (pulse(click, .12, .28, .5) - .3 * pulse(click, .44, .58, .74));
    const settle = go * (.6 * pulse(click, .36, .5, .68) - .35 * pulse(click, .6, .76, .92) + .15 * pulse(click, .84, .92, 1));

    // Pointer above: the screen tips back up to look. Below: it leans down toward it.
    const top = Math.min(11.2, Math.max(3, 5 + mix(play * doze + look * (1.3 * y - .6 * near), 5.6, hold) + flip));
    const shear = 1.4 * x * look + .25 * play * shimmy;
    const feet = .6 * play * flex + kick - .3 * hold;
    const slide = .4 * x * look + .35 * play * shimmy;
    const bow = .9 * hold + .5 * play * pulse(beat, 1.5, 1.66, 1.9) + settle + .3 * near * look;
    set(shell, {
      d: `M${pt(18 + shear, top)}A2 2 0 0 1 ${pt(20 + shear, top + 2)}L20 15.526A2 2 0 0 0 20.212 16.423`
        + `L${pt(21.28 + feet, 18.55)}A1 1 0 0 1 ${pt(20.38 + feet, 20)}H${f(3.62 - feet)}A1 1 0 0 1 ${pt(2.72 - feet, 18.55)}`
        + `L3.788 16.423A2 2 0 0 0 4 15.526L${pt(4 + shear, top + 2)}A2 2 0 0 1 ${pt(6 + shear, top)}Z`,
    });
    set(hinge, { d: `M${pt(20.054 + slide, 15.987)}Q${pt(12 + slide, 15.987 + 2 * bow)} ${pt(3.946 + slide, 15.987)}` });
  };
};

// PanelRight was a ticket window and still keeps its shutter a proud width
// open. It slides nearly shut to see who is there, then opens wider in welcome.
export const PanelRight: Drawing = root => {
  const frame = path(root, "");
  const divider = path(root, "M15 3v18");

  return ({ near, x, y, over, open, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over) * (1 - .5 * open);
    // An open sidebar holds its wider pose and only breathes with the loop.
    const play = over * free * (1 - .65 * open);
    const beat = t % 2;

    const peek = 2 * ramp(beat, .04, .2) + 1.5 * ramp(beat, .3, .44) + .9 * pulse(beat, .5, .6, .7) - .7 * pulse(beat, .64, .72, .8) - 6 * ramp(beat, .78, 1.22)
      + 2.5 * ramp(beat, 1.28, 1.62) - .8 * pulse(beat, 1.58, 1.72, 1.86) + .3 * pulse(beat, 1.84, 1.92, 2);
    const welcome = go * (-4 * pulse(click, 0, .14, .42) + .9 * pulse(click, .38, .56, .78) - .3 * pulse(click, .7, .84, 1));
    const home = 15 - 2.2 * open;
    // Gaze and the peek share the room left of the wall, easing in rather
    // than parking against it, so the peek always has travel left.
    const travel = play * peek + 1.3 * x * look * (1 - .5 * clamp(play * peek / 3));
    const slot = Math.min(18.2, Math.max(6, mix(home + soft(travel, 18.2 - home, 1.4), 18.2, hold) + welcome));
    // The right wall recoils as soon as the shutter nears it, then settles.
    const edge = go * (.5 * x * look + .7 * open) + play * (.8 * pulse(beat, .2, .36, .56) - .45 * pulse(beat, .5, .64, .8));
    const puff = go * (.7 * near * look + play * (1.1 * pulse(beat, 1, 1.22, 1.46) + .9 * pulse(beat, .22, .38, .62) - .4 * pulse(beat, .56, .68, .82) + .5 * pulse(beat, 1.66, 1.8, 1.98)) + .4 * open)
      + go * 1.3 * pulse(click, .18, .36, .62);
    const right = 21 + edge, bulge = right + 2 * puff;
    set(frame, {
      d: `M5 3H${f(right - 2)}A2 2 0 0 1 ${pt(right, 5)}Q${pt(bulge, 12 + 5 * y * look)} ${pt(right, 19)}`
        + `A2 2 0 0 1 ${pt(right - 2, 21)}H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z`,
    });
    // The shutter tilts its nearer end toward a pointer above or below.
    const tilt = 1.1 * y * look;
    set(divider, { d: `M${pt(Math.max(6, Math.min(18.4, slot - tilt)), 3)}L${pt(Math.max(6, Math.min(18.4, slot + tilt)), 21)}` });
  };
};

// FolderTree draws every clerk on the wall chart as a folder on a twig and
// checks them nightly: a tug on the trunk, each folder swings out and back.
export const FolderTree: Drawing = root => {
  const highFolder = path(root, "M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z");
  const lowFolder = path(root, "M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z");
  const twig = path(root, "M3 5a2 2 0 0 0 2 2h3");
  const trunk = path(root, "M3 3v13a2 2 0 0 0 2 2h3");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.1;

    const tug = play * (pulse(beat, 0, .12, .32) + .6 * pulse(beat, 1.42, 1.52, 1.7));
    const bend = .7 * x * look - .6 * play * pulse(beat, .55, .7, .9);
    // The folder on the pointer's side swings further.
    const highPull = 1 - .5 * y, lowPull = 1 + .5 * y;
    const reach = .3 * near * look;
    const highHover = {
      ext: .9 * pulse(beat, .28, .42, .6) - .5 * pulse(beat, .55, .7, .9),
      drop: 1.1 * pulse(beat, .08, .25, .48) - .45 * pulse(beat, .4, .55, .75) + .9 * pulse(beat, 1.45, 1.58, 1.76),
      turn: -10 * pulse(beat, .15, .32, .55) + 6 * pulse(beat, .45, .62, .85) - 2.5 * pulse(beat, .78, .9, 1.05)
        - 9 * pulse(beat, 1.5, 1.64, 1.82) + 4 * pulse(beat, 1.76, 1.9, 2.06),
    };
    const lowHover = {
      ext: .9 * pulse(beat, .7, .85, 1.05) - .5 * pulse(beat, .98, 1.12, 1.32),
      drop: .8 * pulse(beat, .5, .66, .88) - .35 * pulse(beat, .8, .95, 1.15) + .7 * pulse(beat, 1.66, 1.8, 2),
      turn: -10 * pulse(beat, .55, .72, .95) + 7 * pulse(beat, .85, 1.02, 1.25) - 3 * pulse(beat, 1.15, 1.28, 1.45)
        - 8 * pulse(beat, 1.7, 1.86, 2.02) + 3 * pulse(beat, 1.96, 2.04, 2.1) + 4 * pulse(beat, 1.3, 1.42, 1.56),
    };
    const whip = (delay: number) => go * (1.8 * pulse(click, delay, delay + .14, delay + .4) - .5 * pulse(click, delay + .35, delay + .5, delay + .7));
    const rock = (delay: number) => go * (-8 * pulse(click, delay + .1, delay + .25, delay + .45) + 4 * pulse(click, delay + .38, delay + .55, delay + .75)
      - 1.5 * pulse(click, delay + .7, delay + .82, delay + .95));

    const swing = (hover: typeof highHover, pull: number, delay: number) => ({
      ext: Math.min(1.6, Math.max(-2, mix(play * hover.ext + 1.1 * x * look * pull + reach, -1.6, hold) + whip(delay))),
      drop: mix(play * hover.drop + .8 * y * look * pull, 0, hold),
      turn: Math.min(9, Math.max(-12, mix(play * hover.turn + 8 * y * look * pull, 6, hold) + rock(delay))),
    });
    const high = swing(highHover, highPull, 0), low = swing(lowHover, lowPull, .1);
    pose(highFolder, { x: high.ext, y: high.drop, turn: high.turn, cx: 12, cy: 6.5 });
    pose(lowFolder, { x: low.ext, y: low.drop, turn: low.turn, cx: 12, cy: 17.5 });
    set(twig, { d: `M${pt(3 + .85 * bend, 5 + .6 * tug)}A2 2 0 0 0 ${pt(5 + .7 * bend, 7 + .6 * tug)}L${pt(8 + high.ext, 7 + .7 * high.drop)}` });
    set(trunk, { d: `M${pt(3 + bend, 3 + tug)}L3 16A2 2 0 0 0 5 18L${pt(8 + low.ext, 18 + .7 * low.drop)}` });
  };
};

// ListTree walks the junior clerks to the canteen in a line, biggest in front.
// The parent sets off, the hooked arm reels the next along, the last skips after.
export const ListTree: Drawing = root => {
  const parent = path(root, "M8 5h13");
  const first = path(root, "M13 12h8");
  const last = path(root, "M13 19h8");
  const hook = path(root, "M3 10a2 2 0 0 0 2 2h3");
  const rope = path(root, "M3 5v12a2 2 0 0 0 2 2h3");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.8;

    const step = (start: number) => 1.8 * (ramp(beat, start, start + .3) - ramp(beat, start + .85, start + 1.15))
      - .35 * pulse(beat, start + 1.1, start + 1.2, start + 1.38);
    const hop = (start: number) => -.7 * pulse(beat, start, start + .1, start + .24) - .7 * pulse(beat, start + .85, start + .95, start + 1.1);
    const lead = play * step(0);
    const follow = play * step(.12), trail = play * step(.24);
    const stretch1 = play * (.8 * step(.2) + .4 * pulse(beat, .42, .52, .7));
    const stretch2 = play * (.8 * step(.32) + .5 * pulse(beat, .55, .66, .86));
    // Halfway it glances back down the line to count them, and the first child hops to attention.
    const glance = play * pulse(beat, .46, .64, .86);
    const skip1 = play * (-.9 * pulse(beat, 1.34, 1.44, 1.6) - .8 * pulse(beat, .6, .7, .86)), skip2 = play * -1.1 * pulse(beat, 1.5, 1.62, 1.8);

    // Release: the parent snaps home, the children spring out in order, the last swinging longest.
    const snap = go * -1.1 * pulse(click, 0, .1, .3);
    const out1 = go * (1.6 * pulse(click, .08, .24, .5) - .4 * pulse(click, .45, .6, .78));
    const out2 = go * (2 * pulse(click, .18, .36, .62) - .8 * pulse(click, .55, .72, .9) + .3 * pulse(click, .84, .93, 1));
    const swing2 = go * (.9 * pulse(click, .3, .48, .7) - .4 * pulse(click, .65, .8, .96));

    const gaze = 1.2 * x * look, rise = (1 - .4 * over) * y * look;
    // The leader starts up on tiptoe while the long tether still hangs slack.
    const start = near * look * (1 - over);
    const x0 = mix(lead + gaze, .6, hold) + snap;
    const x1 = mix(follow + .8 * gaze, -2, hold) + out1, x2 = mix(trail + .65 * gaze, -2, hold) + out2;
    const y1 = mix(skip1 + play * hop(.12) + .8 * rise - .5 * start, -2, hold), y2 = mix(skip2 + play * hop(.24) + rise + .35 * start, -4, hold) + swing2;
    const c1 = mix(stretch1 + .7 * gaze + .35 * near * look, -1.5, hold) + .7 * out1;
    const c2 = mix(stretch2 + .6 * gaze + .35 * near * look, -1.5, hold) + .7 * out2;
    const y0 = play * hop(0) - .35 * start;
    set(parent, { d: `M${pt(8 + x0, 5 + y0 + .5 * rise + 1.4 * glance)}L${pt(21 + x0, 5 + y0 + rise - .8 * start)}` });
    set(first, { d: `M${pt(13 + x1, 12 + y1)}h8` });
    set(last, { d: `M${pt(13 + x2, 19 + y2)}h8` });
    set(hook, { d: `M${pt(3, 10 + y1)}A2 2 0 0 0 ${pt(5, 12 + y1)}H${f(8 + c1)}` });
    set(rope, { d: `M3 5V${f(17 + y2)}A2 2 0 0 0 ${pt(5, 19 + y2)}H${f(8 + c2)}` });
  };
};

// FileDiff proofread telegrams where every word cost money. The plus rises
// proud, the minus sinks in grief, then they swap moods while the corner twitches.
export const FileDiff: Drawing = root => {
  const page = path(root, "");
  const bar = path(root, "M9 10h6");
  const post = path(root, "M12 13V7");
  const minus = path(root, "M9 17h6");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2.3;

    const mood = play * (ramp(beat, .05, .3) + .3 * pulse(beat, .28, .38, .52) - .25 * pulse(beat, .48, .58, .7)
      - 1.75 * ramp(beat, .85, 1.1) - .3 * pulse(beat, 1.08, 1.18, 1.32) + .75 * ramp(beat, 1.9, 2.15));
    // Weighing the swap: the marks teeter against each other like a balance.
    const teeter = play * (pulse(beat, .62, .74, .86) - pulse(beat, .76, .88, 1) + pulse(beat, 1.32, 1.44, 1.56) - pulse(beat, 1.48, 1.6, 1.72)
      + .6 * pulse(beat, 1.66, 1.78, 1.92));
    const twitch = play * (pulse(beat, .3, .42, .56) - .6 * pulse(beat, 2.12, 2.2, 2.3) + .7 * pulse(beat, 0, .1, .22) + pulse(beat, .56, .68, .82) + pulse(beat, 1.2, 1.35, 1.6) + .5 * pulse(beat, 1.62, 1.7, 1.8) + .6 * pulse(beat, 2.02, 2.16, 2.3));
    const pop = go * (pulse(click, 0, .12, .34) - .3 * pulse(click, .3, .44, .6));
    const widen = go * (pulse(click, .14, .3, .52) - .3 * pulse(click, .48, .62, .8));
    const flap = go * (1.1 * pulse(click, .38, .54, .76) - .4 * pulse(click, .7, .84, 1));

    // Pressed, the two marks meet at mid page without touching and the sides draw in.
    const plusY = mix(10 - 1.2 * mood + .9 * y * look - .8 * teeter, 10.7, hold) - 1.6 * pop;
    let minusY = mix(17 + .8 * mood - .7 * y * look + .8 * teeter, 16.2, hold);
    const plusX = mix(12 + .9 * x * look, 12, hold), minusX = mix(12 - .7 * x * look, 12, hold);
    let arm = mix(3 * (1 + .22 * mood) + .2 * near * look, 2.4, hold) + .5 * pop;
    const half = mix(3 * (1 - .28 * mood), 2.8, hold) + 1.2 * widen;
    const side = .8 * hold;
    let lift = .5 * near * look + .5 * clamp(x - y) * look + 1.3 * twitch + flap;

    // The plus keeps clear of the folded corner: the flap gives way first,
    // then the arms shorten. Its post then stops a full gap above the minus,
    // which sinks out of the way if the arms alone cannot make room.
    const fold = () => {
      const ax = 15.704 - lift + side, ay = 2.706 + lift, ex = 19.292 - lift - side, ey = 6.294 + lift;
      return Math.min(...[[plusX + arm, plusY], [plusX, plusY - arm]].map(([px, py]) => {
        const u = clamp(((px - ax) * (ex - ax) + (py - ay) * (ey - ay)) / ((ex - ax) ** 2 + (ey - ay) ** 2));
        return Math.hypot(px - ax - u * (ex - ax), py - ay - u * (ey - ay));
      }));
    };
    const corner = 3.2 - fold();
    if (corner > 0) lift = Math.max(0, lift - .6 * corner / 1.414);
    // The post also stops a gap below the page's top edge, even mid-pop.
    arm = Math.max(1.6, Math.min(arm - Math.max(0, 3.2 - fold()) / .707, plusY - 5.2, minusY - plusY - 3));
    minusY = Math.max(minusY, plusY + arm + 3);
    const left = 4 + side, right = 20 - side;
    set(page, {
      d: `M6 22A2 2 0 0 1 ${f(left)} 20V4A2 2 0 0 1 6 2H${f(14 - 1.4 * lift + side)}A2.4 2.4 0 0 1 ${pt(15.704 - lift + side, 2.706 + lift)}`
        + `L${pt(19.292 - lift - side, 6.294 + lift)}A2.4 2.4 0 0 1 ${pt(right, 8 + 1.4 * lift)}V20A2 2 0 0 1 18 22Z`,
    });
    set(bar, { d: `M${pt(plusX - arm, plusY)}h${f(2 * arm)}` });
    set(post, { d: `M${pt(plusX, plusY + arm)}V${f(plusY - arm)}` });
    set(minus, { d: `M${pt(minusX - half, minusY)}h${f(2 * half)}` });
  };
};

// FileCodeCorner was the cipher clerk with the code book under the blotter.
// The brackets open like cupped hands and clap shut before the page can peek.
export const FileCodeCorner: Drawing = root => {
  const sheet = part(root, "g");
  path(sheet, "M4 12.15V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-3.35");
  const fold = path(sheet, "M14 2v5a1 1 0 0 0 1 1h5");
  const open = path(root, "m5 16-3 3 3 3");
  const close = path(root, "m9 22 3-3-3-3");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.9;

    const leftHover = -.8 * ramp(beat, .05, .3) + 1.4 * ramp(beat, .7, .88) - .6 * ramp(beat, 1.2, 1.6) - .3 * pulse(beat, .88, 1, 1.15);
    const rightHover = 1.4 * ramp(beat, .15, .4) - 2 * ramp(beat, .72, .9) + .6 * ramp(beat, 1.25, 1.65) + .3 * pulse(beat, .9, 1.02, 1.17);
    const cup = pulse(beat, .1, .4, .8) + .8 * pulse(beat, 1.5, 1.62, 1.78) - .5 * pulse(beat, 1.72, 1.82, 1.9);
    const tap = pulse(beat, 1.44, 1.56, 1.7) - .5 * pulse(beat, 1.64, 1.76, 1.9);
    const peer = pulse(beat, .35, 1.05, 1.45) + .6 * pulse(beat, 1.55, 1.7, 1.9) - .3 * pulse(beat, 0, .1, .25);
    const burstL = go * (-1 * pulse(click, 0, .12, .4) + .2 * pulse(click, .38, .55, .75));
    const burstR = go * (2 * pulse(click, .06, .2, .5) - .4 * pulse(click, .46, .62, .82));
    const flip = go * (pulse(click, .35, .5, .75) - .3 * pulse(click, .7, .84, 1));

    const spread = .4 * near * look;
    let dl = mix(play * (leftHover + .7 * tap) + .6 * x * look - spread, 0, hold) + burstL;
    let dr = mix(play * (rightHover - .7 * tap) + .6 * x * look + spread, 0, hold) + burstR;
    // Clapping hands never touch: keep the open sides of the brackets apart.
    const short = Math.max(0, 3.3 - (4 + dr - dl));
    dl -= short / 2;
    dr += short / 2;
    const depth = 3 - 1.2 * hold, span = 3 + .5 * play * cup - .5 * hold;
    const dy = .5 * y * look;
    set(open, { d: `M${pt(5 + dl, 19 + dy - span)}L${pt(5 + dl - depth, 19 + dy)}L${pt(5 + dl, 19 + dy + span)}` });
    set(close, { d: `M${pt(9 + dr, 19 + dy + span)}L${pt(9 + dr + depth, 19 + dy)}L${pt(9 + dr, 19 + dy - span)}` });
    const dip = mix(play * peer + .6 * near * look, 1.2, hold) - flip;
    set(fold, { d: `M14 2L${pt(14 - .7 * dip, 7 + .8 * dip)}A1 1 0 0 0 ${pt(15 - .7 * dip, 8 + .8 * dip)}L20 8` });
    pose(sheet, { turn: mix(-4 * play * peer - 2 * near * look - 2 * y * look + 1.5 * x * look, -5, hold) + 2 * flip, cx: 18, cy: 22 });
  };
};

// Hammer hung every shelf in the office level. Two soft taps to find the spot,
// head up listening, then the real swing with the handle humming afterwards.
export const Hammer: Drawing = root => {
  const tool = part(root, "g");
  const handle = path(tool, "m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9");
  const face = path(tool, "m18 15 4-4");
  path(tool, "m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 1.7;

    const tap = (start: number) => -7 * pulse(beat, start, start + .1, start + .2) + 3 * pulse(beat, start + .17, start + .22, start + .32);
    const swing = tap(0) + tap(.3) - 20 * ramp(beat, .62, .95) + 27 * ramp(beat, .95, 1.06) - 7 * ramp(beat, 1.06, 1.48)
      - 3 * pulse(beat, 1.06, 1.14, 1.27) - 3 * pulse(beat, 1.46, 1.58, 1.7);
    const hum = ramp(beat, 1.02, 1.1) * (1 - ramp(beat, 1.1, 1.62)) * Math.sin(2 * Math.PI * (beat - 1.06) / .13);
    const listen = pulse(beat, .5, .58, .7);
    const slam = go * (8 * pulse(click, 0, .1, .28) - 3 * pulse(click, .24, .38, .56) + pulse(click, .5, .64, .8));
    const follow = go * (6 * pulse(click, .08, .2, .4) - 2.5 * pulse(click, .34, .5, .7));
    const rattle = go * pulse(click, .16, .26, .76) * Math.sin(2 * Math.PI * click / .1);

    // The head draws back from the pointer, cocked and ready.
    const ready = -5 * near * look - 5 * (x - y) * look;
    const turn = mix(play * swing + ready, -18, hold) + slam;
    pose(tool, { turn, x: -.5 * x * look, y: -.5 * y * look, cx: 4.5, cy: 19.5 });
    pose(handle, { turn: 6 * play * hum - 2 * play * listen + follow, cx: 13.5, cy: 10.5 });
    const snug = .45 * hold - .7 * play * pulse(beat, 1.06, 1.12, 1.3) * Math.cos(2 * Math.PI * (beat - 1.06) / .1) - .5 * rattle;
    pose(face, { x: -.707 * snug, y: -.707 * snug });
  };
};

// Plug spent a year in the drawer with the odd keys. Its prongs feel the air
// like a snail's horns, then the body leans in and the cord wags happily.
export const Plug: Drawing = root => {
  const cord = path(root, "M12 22v-5");
  const body = part(root, "g");
  const rightProng = path(body, "M15 8V2");
  path(body, "M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z");
  const leftProng = path(body, "M9 8V2");

  return ({ near, x, y, over, hold, t, click }) => {
    const go = 1 - hold;
    const free = go * (1 - .8 * pulse(click, 0, .22, .7));
    const look = free * (1 - .3 * over);
    const play = over * free;
    const beat = t % 2;

    const feel = (start: number) => 2.2 * pulse(beat, start, start + .1, start + .24) - 1 * pulse(beat, start + .18, start + .3, start + .46);
    const sway = 5 * pulse(beat, .55, .72, .9) - 4 * pulse(beat, .82, .98, 1.14) + 1.5 * pulse(beat, 1.08, 1.18, 1.3);
    const wag = pulse(beat, .78, 1.0, 1.6) * Math.sin(2 * Math.PI * (beat - .78) / .4) + .6 * pulse(beat, 1.55, 1.75, 2) * Math.sin(2 * Math.PI * (beat - 1.55) / .3) - .5 * pulse(beat, 0, .16, .4);
    const lean = pulse(beat, 1.2, 1.45, 1.75);
    const jump = go * (-.8 * pulse(click, .04, .16, .34) + .3 * pulse(click, .3, .44, .6));
    const whip = go * pulse(click, .1, .3, .9) * Math.sin(2 * Math.PI * (click - .1) / .32);
    const settle = go * (3 * pulse(click, .2, .36, .56) - 1.5 * pulse(click, .5, .66, .84));

    // The prong on the pointer's side reaches further and the cord swings away.
    const reachL = clamp(-.6 * x - .8 * y), reachR = clamp(.6 * x - .8 * y);
    const prong = (hover: number, reach: number, splay: number) => ({
      tip: Math.min(4, mix(play * hover - .7 * reach * look - .3 * near * look - .8 * play * lean, 2.5, hold)) + .5 * clamp(-jump),
      lean: mix(splay + 1.1 * x * look, 0, hold),
    });
    const left = prong(feel(0), reachL, -.4 * near * look - 1.4 * play * pulse(beat, .16, .3, .5));
    const right = prong(feel(.25), reachR, .4 * near * look + 1.4 * play * pulse(beat, .41, .55, .75));
    const squat = mix(.5 * y * look - .6 * play * lean + .35 * play * (feel(0) + feel(.25)), 1.6, hold) + jump;
    pose(body, { turn: mix(play * sway + 4 * x * look, 0, hold) + settle, y: squat, cx: 12, cy: 17 });
    set(leftProng, { d: `M9 8L${pt(9 + left.lean, 2 + left.tip)}` });
    set(rightProng, { d: `M15 8L${pt(15 + right.lean, 2 + right.tip)}` });
    const tail = -1.1 * x * look + 1.3 * play * wag + 1.6 * whip;
    set(cord, { d: `M${pt(12 + tail, 22)}Q${pt(12 - .3 * tail, 19.5 + .5 * squat)} ${pt(12, 17 + squat)}` });
  };
};
