import { part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Keep the gaze and looping performance out of the way of the first click beat.
function reply(hold: number, click: number) {
  const up = 1 - hold;
  const free = up * (1 - ramp(click, 0, .065) + ramp(click, .24, .88));
  const pop = up * (pulse(click, 0, .21, .52) - .32 * pulse(click, .52, .68, .96));
  const follow = up * (pulse(click, .07, .36, .68) - .27 * pulse(click, .68, .8, 1));
  return { free, pop, follow };
}

// The two rings take turns carrying the weight of the swinging page.
export const Contact: Drawing = root => {
  const page = part(root, "g");
  part(page, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const rings = part(page, "path");
  const head = part(page, "circle", { r: 3 });
  const collar = part(page, "path");
  return ({ near, x, y, over, hold, click, t }) => {
    const { free, pop, follow } = reply(hold, click);
    const live = over * free;
    const beat = t % 2.2;
    const sway = live * wave(t, 2.2);
    const nod = live * (pulse(beat, .08, .38, .67) - .72 * pulse(beat, .67, .93, 1.45) + .86 * pulse(beat, 1.4, 1.67, 1.93));
    const lift = live * (pulse(beat, .45, .78, 1.33) + .68 * pulse(beat, 1.65, 1.9, 2.2));
    const tug = live * wave(t, .55, -.12);
    pose(page, {
      cy: 3, y: .56 * hold, turn: -free * (2 * near + 3 * x) + 6.4 * sway - 6 * pop + 3 * follow,
      sy: 1 - free * (.065 * near - .036 * y) - .08 * live * wave(t, 1.1, -.13) - .11 * pop,
    });
    const length = 1 + .38 * near * free + .23 * hold + .48 * pop;
    const foot = 4 - .37 * hold - .43 * near * free - .4 * pop;
    set(rings, { d: `M8 ${3 - length - .52 * tug}L${8 + .6 * sway} ${foot} M16 ${3 - length + .52 * tug}L${16 - .6 * sway} ${foot}` });
    set(head, {
      cx: 12 + free * (1.12 * x + .14 * near) + 1.25 * live * wave(t, 2.2, .04) - .65 * follow,
      cy: 10 + free * (.53 * y - .12 * near) + .93 * nod + 1.32 * hold - .71 * pop,
    });
    const top = 17 - 1.02 * lift - 1.11 * follow + .6 * hold;
    const left = 7 + free * .86 * x + 1.08 * live * wave(t, 2.2, -.04);
    set(collar, { d: `M${left} 21V${top + 2}a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2V21` });
  };
};

// The mouthpiece takes the knocks. The far end keeps ringing after the second one.
export const PhoneIncoming: Drawing = root => {
  const arrow = part(root, "g");
  path(arrow, "M16 2v6h6");
  path(arrow, "M22 2l-6 6");
  const phone = part(root, "path");
  return ({ near, x, y, over, hold, click, t }) => {
    const { free, pop, follow } = reply(hold, click);
    const beat = t % 1.5;
    const live = over * free;
    const dart = live * (pulse(beat, 0, .16, .35) + pulse(beat, .36, .49, .73) - .36 * pulse(beat, .75, .97, 1.5));
    const knock = live * (pulse(beat, .13, .24, .4) + pulse(beat, .47, .59, .81));
    const rattle = live * wave(t, .15, -.17) * (.37 + .63 * knock);
    const travel = Math.min(3.03, free * (1.16 * near - .42 * x + .4 * y) + 2.03 * dart + 2.94 * hold - .78 * pop + .65 * follow);
    pose(arrow, { cx: 16, cy: 8, x: -travel, y: travel, turn: free * 3.8 * (x + y) + 2 * knock, sx: 1 - .14 * hold - .13 * dart });
    pose(phone, {
      turn: free * (3.72 * near + 2.9 * x) - 8 * knock + 4 * rattle - 5 * pop + 3 * follow,
      y: free * (.58 * y - .63 * near) + .78 * knock - 1.55 * pop + .52 * follow,
    });
    const curl = 1.13 * hold - .72 * pop;
    const ear = curl + 1.12 * rattle + (1 - hold) * wave(click, .26) * pulse(click, .15, .37, 1);
    // Move both ends of the outside arc and let the shorter inside arc take up the slack.
    set(phone, { d: `M13.832 ${16.568 - curl}a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 ${15 - curl}h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2
      A18 18 0 0 1 ${2 + ear} 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233
      A14 14 0 0 0 13.832 ${16.568 - curl}` });
  };
};

// The four square-shouldered portraits share a jacket. Keep the hem planted
// while the shoulders rise, roll or draw together around the neck.
function jacket(node: SVGPathElement, cx: number, top: number, width: number, roll: number) {
  const radius = Math.min(4, 20 - top - Math.abs(roll));
  set(node, { d: `M${cx + width} 21V${top + radius + roll}a4 ${radius} 0 0 0-4 ${-radius}
    l${8 - 2 * width} ${-2 * roll}a4 ${radius} 0 0 0-4 ${radius}V21` });
}

// A two-handed wave, with the crossbar always a fraction late.
export const UserPlus: Drawing = root => {
  const shoulders = part(root, "path");
  const head = part(root, "circle", { r: 4 });
  const upright = path(root, "M19 8V14");
  const bar = path(root, "M22 11H16");
  return ({ near, over, x, y, t, hold, click }) => {
    const { free, pop, follow } = reply(hold, click);
    const live = over * free;
    const beat = t % 1.9;
    const greet = (at: number) => live * (wave(at, .95) * (.68 + .32 * wave(at, 1.9, -.12)));
    const hand = greet(t);
    const wrist = greet(t - .105);
    const nod = live * (pulse(beat, .29, .54, .87) - .88 * pulse(beat, .86, 1.18, 1.5));
    const shuffle = live * (pulse(beat, .44, .84, 1.12) + 1.36 * pulse(beat, 1, 1.4, 1.9));
    const lean = free * (1.16 * near + .6 * x);
    const turn = free * (4 * x - near) + 5 * pop * (1 - free);
    const face = 9 + .84 * lean + .47 * live * wave(t, 1.9) - .85 * shuffle + .67 * hold;
    const cx = Math.max(face + 9.57 - 1.12 * hold, 19 + .28 * lean + 1.17 * wrist - .76 * hold + .74 * pop);
    const cy = 11 + free * .95 * y - .64 * near * free - 1.88 * hand + 1.05 * hold - 1.15 * pop + .56 * follow;
    const size = 1 - .1 * hold + .26 * Math.max(0, pop);
    pose(upright, { cx: 19, cy: 11, x: cx - 19, y: cy - 11, turn: turn + 10 * hand, sx: 1, sy: size + .15 * wrist });
    pose(bar, { cx: 19, cy: 11, x: cx - 19, y: cy - 11, turn: turn + 9 * wrist, sx: size - .12 * hand, sy: 1 });
    set(head, {
      cx: face,
      cy: 7 + free * (.49 * y - .26 * near) + 1.31 * nod + .82 * hold - 1.55 * pop + .5 * follow,
    });
    jacket(shoulders, 9 + .31 * lean - shuffle + .63 * hold - .82 * pop + .74 * follow,
      15 - .5 * wrist - .44 * hold + .72 * nod - .77 * follow, 7 - .86 * hold - .4 * shuffle, -.23 * lean - .48 * wrist);
  };
};

// He draws the latch back before bowing and stays bowed until the door closes.
export const UserMinus: Drawing = root => {
  const shoulders = part(root, "path");
  const head = part(root, "circle", { r: 4 });
  const dash = part(root, "path");
  return ({ near, over, x, y, t, hold, click }) => {
    const { free, pop, follow } = reply(hold, click);
    const live = over * free;
    const beat = t % 2.5;
    const withdraw = live * (ramp(beat, .04, .56) - ramp(beat, 1.23, 2.04));
    const bow = live * (ramp(beat, .35, 1.07) - ramp(beat, 1.49, 2.28));
    const sink = live * (ramp(beat, .62, 1.27) - ramp(beat, 1.79, 2.5));
    const breath = live * wave(t, 1.25, .245);
    const step = live * wave(t, 1.25, -.18);
    const glance = free * (.89 * near + .61 * x);
    const right = 22 + free * (.36 * near - .36 * x) + .77 * withdraw - 2.18 * hold + 1.18 * pop;
    const face = 9 + glance + .84 * bow - .58 * breath + .48 * hold - .63 * follow;
    const latch = 16 + free * (1.08 * near - .5 * x) + 2.25 * withdraw - .88 * hold - 1.28 * pop + .52 * follow;
    // When the latch runs out of travel, slide the whole dash clear of the bow.
    const left = Math.max(face + 6.72 - .72 * hold, Math.min(right - 4.6, latch));
    const height = 11 - free * (.81 * near + .74 * y) + 1.62 * bow - .76 * breath + .93 * hold + .87 * pop;
    set(dash, { d: `M${Math.max(right, left + 4.6)} ${height}H${left}` });
    set(head, {
      cx: face,
      cy: 7 + free * (.74 * near + .42 * y) + 1.27 * bow - .31 * breath + 1.16 * hold + .46 * pop - 1.46 * follow,
    });
    jacket(shoulders, 9 + .45 * glance + .84 * bow - .54 * sink - 1.02 * step,
      15 + .67 * near * free + .46 * bow + 1.12 * sink + .44 * hold - .4 * follow,
      7 - 1.56 * hold - .45 * bow + (1 - hold) * pulse(click, .21, .56, .97), .26 * bow + .23 * breath);
  };
};

// The short downstroke sets the stamp. The long upstroke gets the flourish.
export const UserCheck: Drawing = root => {
  const tick = part(root, "path");
  const shoulders = part(root, "path");
  const head = part(root, "circle", { r: 4 });
  return ({ near, over, x, y, t, hold, click }) => {
    const { free, pop, follow } = reply(hold, click);
    const live = over * free;
    const beat = t % 1.8;
    const glance = live * (pulse(beat, .03, .32, .78) - .71 * pulse(beat, .91, 1.3, 1.79));
    const fold = live * pulse(beat, .22, .53, .8);
    const flourish = live * (pulse(beat, .53, .88, 1.24) + .52 * pulse(beat, 1.23, 1.45, 1.8));
    const square = live * (ramp(beat, .74, 1.12) - ramp(beat, 1.29, 1.8));
    const look = free * (1.1 * near + .58 * x);
    const face = 9 + look + 1.04 * glance - .45 * square + .5 * hold;
    const elbow = Math.max(face + 8.54, 18 + .52 * x * free - .36 * hold + .76 * fold + .61 * square);
    const base = 13 + .67 * y * free + 1.18 * fold - .84 * flourish + .39 * hold - .64 * pop + .68 * follow - .68 * square;
    const length = 4 - .78 * fold - 1.21 * hold + .86 * flourish + 1.05 * pop;
    const rise = length + free * (1.59 * near - .93 * y) + 1.52 * flourish + 2.47 * pop - .52 * follow;
    set(tick, { d: `M${elbow - 2 + .32 * fold + .4 * hold} ${base - 2 + .18 * fold + .46 * hold}L${elbow} ${base}l${length} ${-rise}` });
    set(head, {
      cx: face,
      cy: 7 + free * (.6 * y - .33 * near) + .85 * glance - 1.22 * square + .53 * hold + 1.28 * pop - 1.08 * follow,
    });
    jacket(shoulders, 9 + .42 * look + .66 * glance, 15 - 1.16 * square - .63 * hold + .87 * follow,
      7 + .87 * square - 1.25 * hold, live * .74 * wave(t, 1.8, -.04) + .36 * look + .16 * square);
  };
};

// A scissoring veto followed by one firm shake and a pair of locked shoulders.
export const UserX: Drawing = root => {
  const shoulders = part(root, "path");
  const head = part(root, "circle", { r: 4 });
  const falling = part(root, "line");
  const rising = part(root, "line");
  return ({ near, over, x, y, t, hold, click }) => {
    const { free, pop, follow } = reply(hold, click);
    const live = over * free;
    const beat = t % 2;
    const close = live * (pulse(beat, 0, .26, .51) - pulse(beat, .49, .69, 1.12));
    const shake = live * (pulse(beat, .48, .7, .92) - pulse(beat, .92, 1.12, 1.36) + .4 * pulse(beat, 1.36, 1.54, 1.79));
    const brace = live * (ramp(beat, 1.03, 1.41) - ramp(beat, 1.64, 2));
    const refuse = free * (1.28 * near - .64 * x);
    const cx = 19.5 + .71 * x * free + .69 * brace + .23 * close - .14 * shake - .61 * hold + .29 * pop;
    const cy = 10.5 + free * (1.16 * y - .35 * near) - 1.4 * brace + 1.28 * close + .74 * hold - .95 * pop;
    const dx = Math.max(1.98, 2.5 - .21 * near * free - .31 * close - .5 * hold + .85 * pop - .34 * follow);
    const dy = Math.min(3.08, 2.5 + .18 * near * free + .4 * close + .36 * hold - .46 * pop);
    set(falling, { x1: cx - dx, y1: cy - dy, x2: cx + dx, y2: cy + dy });
    set(rising, { x1: cx + dx, y1: cy - dy, x2: cx - dx, y2: cy + dy });
    set(head, {
      cx: 9 - refuse + 1.45 * shake - 2.24 * hold + .51 * pop - .82 * follow,
      cy: 7 + .71 * y * free - .9 * close - 1.05 * brace + .53 * hold + .61 * follow,
    });
    jacket(shoulders, 9 - .42 * refuse + .51 * shake - .49 * close - .26 * brace - 1.05 * hold, 15 - 1.48 * brace + .16 * close - .67 * hold + 1.27 * follow,
      7 + .55 * brace - .54 * hold, -.4 * refuse + .74 * shake - .9 * hold + .79 * pop);
  };
};

// The round head rolls along the crest of the shoulder, peeks and rocks back.
export const UserRoundCheck: Drawing = root => {
  const shoulder = part(root, "path");
  const head = part(root, "ellipse");
  const tick = part(root, "path");
  return ({ near, x, y, over, hold, click, t }) => {
    const { free, pop, follow } = reply(hold, click);
    const live = over * free;
    const beat = t % 2.3;
    const peek = live * (pulse(beat, 0, .47, 1.09) - pulse(beat, 1.03, 1.57, 2.3));
    const bounce = live * (pulse(beat, .36, .63, .9) - .59 * pulse(beat, .9, 1.06, 1.22) + .63 * pulse(beat, 1.22, 1.44, 1.71) - .38 * pulse(beat, 1.87, 2.09, 2.3));
    const swell = live * (pulse(beat, .74, 1.2, 1.86) - .42 * pulse(beat, 1.86, 2.1, 2.3));
    const glance = free * (1.37 * near + .85 * x) + 1.52 * peek + .49 * live * wave(t, 2.3) + .76 * hold - 2.02 * pop;
    const top = 13 + free * (.66 * near + .52 * y) + .54 * peek - .87 * swell + 1.64 * hold - 1.13 * follow;
    const centre = 10 + .37 * glance + .63 * live * wave(t, 2.3, -.12) + .48 * follow;
    const rx = 8 + .68 * swell + .48 * hold;
    const span = .6615 - .17 * near * free - .16 * hold - .13 * bounce;
    const ry = 21 - top;
    const roll = glance - (centre - 10);
    const height = 5 - .8 * hold - .34 * peek + .51 * pop;
    set(head, { cx: 10 + glance, cy: top - height + roll * roll / 24, rx: 5 + .45 * hold, ry: height });
    // End the ellipse above the tick, even as the right shoulder expands.
    set(shoulder, { d: `M${centre - rx} 21a${rx} ${ry} 0 0 1 ${rx * (1 + span)} ${-Math.sqrt(1 - span * span) * ry}` });
    const corner = 18 + .36 * x * free + .91 * bounce + .78 * hold + .32 * near * free;
    const bottom = 21 - 1.42 * bounce + .51 * hold - 1.31 * pop + .65 * follow;
    const arm = 4 - 1.34 * hold + .67 * bounce + 1.17 * pop;
    set(tick, { d: `M${corner - 2 + .46 * hold} ${bottom - 2 + .44 * hold}L${corner} ${bottom}l${arm} ${-arm - .63 * pop}` });
  };
};

// The photograph tries to hide behind the frame. The print obligingly fills in.
export const IdCard: Drawing = root => {
  const frame = part(root, "rect", { rx: 2 });
  const head = part(root, "circle");
  const bust = part(root, "path");
  const lines = part(root, "path");
  return ({ near, x, y, over, t, hold, click }) => {
    const { free, pop, follow } = reply(hold, click);
    const live = over * free;
    const beat = t % 2.4;
    const shy = live * (ramp(beat, .02, .56) - ramp(beat, 1.46, 2.32));
    const drag = live * (ramp(beat, .29, .89) - ramp(beat, 1.79, 2.4));
    const first = live * (pulse(beat, .4, .9, 1.56) + .47 * pulse(beat, 1.62, 1.91, 2.26));
    const second = live * (pulse(beat, .87, 1.38, 2.22) + .38 * pulse(beat, .07, .24, .5));
    const retreat = free * (.21 * near + 1.4 * x) * (1 - .64 * over);
    pose(root, { turn: free * (4.42 * near + 1.27 * x) - 5.1 * shy + 4.33 * second - 3.1 * pop + 2.5 * follow,
      y: .72 * live * wave(t, 1.2, -.16) + .37 * y * free });
    const inset = .72 * hold - .89 * pop;
    const base = 19 - .78 * hold + .39 * pop;
    set(frame, { x: 2 + inset, y: 24 - base, width: 20 - 2 * inset, height: 2 * base - 24 });
    const cx = 9 - .52 * retreat - 1.03 * drag + .53 * hold;
    const offset = -.48 * retreat - 1.15 * shy + 1.03 * drag + .39 * live * wave(t, 1.2, -.15);
    const radius = 3 - .28 * hold + .29 * follow;
    const height = 4 + .66 * y * free - .54 * shy + .48 * live * wave(t, 1.2, .17) - .56 * hold + .76 * follow;
    const width = 4 - .57 * drag - .42 * hold;
    set(head, { cx: Math.max(7.22, cx + offset), cy: base - height - radius + offset * offset / 10, r: radius });
    set(bust, { d: `M${cx + width} ${base}a${width} ${height} 0 0 0 ${-2 * width} 0` });
    const left = 16 + free * (.86 * x - .53 * near) - .34 * hold;
    const rise = .81 * y * free + .33 * live * wave(t, 2.4);
    const end = 18 + free * (.42 * x + .81 * near) - .2 * hold;
    const margin = 19.28 - inset;
    const start = Math.max(cx + offset + radius + 2.77, 14.09 - 1.21 * shy);
    const line = (height: number, from: number, to: number) => {
      const a = Math.max(start, from);
      const b = Math.min(margin, Math.max(a + 2, to));
      return `M${a} ${height + rise}L${b} ${height + 1.33 * rise}`;
    };
    set(lines, {
      d: line(10 + .48 * hold, left - 2.09 * first - 2.18 * pop, end + first + 1.75 * pop)
        + line(14 - .48 * hold, left - 1.77 * second - 1.72 * follow, end + 1.25 * second + 1.55 * follow),
    });
  };
};

// The middle line is rubbed out, rewritten past the margin and trimmed twice.
export const MessageSquareText: Drawing = root => {
  const bubble = part(root, "path");
  const lines = part(root, "path");
  return ({ near, x, y, over, hold, click, t }) => {
    const { free, pop, follow } = reply(hold, click);
    const live = over * free;
    const beat = t % 2.1;
    const erase = live * (ramp(beat, .04, .51) - ramp(beat, .58, 1.09));
    const extra = live * (ramp(beat, 1.06, 1.24) - .7 * ramp(beat, 1.34, 1.55) - .3 * ramp(beat, 1.68, 1.83));
    const shuffle = live * wave(t, 1.05, -.09);
    const trim = live * (pulse(beat, 1.24, 1.49, 1.67) + pulse(beat, 1.68, 1.81, 2.1));
    const kick = 1.04 * shuffle - 1.28 * trim - .42 * hold - 1.46 * follow;
    pose(root, { cy: 11, sy: 1 - .16 * hold + .09 * pop - .04 * follow, sx: 1 + .04 * hold - .063 * erase + .056 * extra,
      turn: 2.86 * free * x + 3.34 * erase - 3.95 * extra + 2.51 * trim, y: .52 * shuffle - .53 * trim });
    set(bubble, { d: `M22 17a2 2 0 0 1-2 2H${6.828 - .52 * kick}a2 2 0 0 0-1.414.586
      L${3.212 + .39 * kick} ${21.788 - .73 * kick}a.71.71 0 0 1-1.212-.502L2 5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z` });
    const lean = free * (1.02 * x - .34 * near);
    const shift = .73 * free * y - .21 * free * near;
    const last = (1 - hold) * (pulse(click, .16, .45, .73) - .25 * pulse(click, .73, .84, 1));
    const firstLeft = 7 + lean + .73 * shuffle - .78 * hold;
    const middleLeft = 7 + 1.37 * lean + .7 * trim - .78 * hold;
    const lastLeft = 7 + lean + .73 * live * wave(t, 1.05, -.39) - .78 * hold;
    const middle = Math.min(19.25 - middleLeft, 10 + 1.21 * near * free - 8.27 * erase + 1.91 * extra - 5.86 * hold + 2.58 * follow);
    set(lines, { d: `M${firstLeft} ${7 + shift}l${8 + .87 * near * free - 4.56 * hold + 3.77 * pop - .73 * shuffle} ${.43 * shift}
      M${middleLeft} ${11 + 1.28 * shift}l${middle} ${.61 * shift}
      M${lastLeft} ${15 + shift}l${6 + .81 * near * free - 3.11 * hold + 4.09 * last + 1.29 * trim} ${.43 * shift}` });
  };
};

// The hook reaches out to ask, the dot catches up in two hops, then a hand goes up.
export const MessageCircleQuestionMark: Drawing = root => {
  const bubble = part(root, "path");
  const hook = part(root, "path");
  const dot = part(root, "path");
  return ({ near, x, y, over, t, hold, click }) => {
    const { free, pop, follow } = reply(hold, click);
    const live = over * free;
    const beat = t % 1.7;
    const crane = live * (pulse(beat, 0, .42, .97) - .64 * pulse(beat, .93, 1.26, 1.7));
    const hops = live * (pulse(beat, .31, .53, .76) + .74 * pulse(beat, .76, .93, 1.11));
    const hand = live * (pulse(beat, .87, 1.27, 1.7) - .34 * pulse(beat, .09, .26, .51));
    const lift = 3.22 * hand + .32 * hold + 2.54 * follow;
    const reach = 1.21 * hand + .54 * hold + 1.18 * pop + .86 * follow;
    pose(root, { x: -.77 * hand + .57 * crane + .29 * free * x,
      y: -.91 * hops + .56 * hand - .54 * near * free + .49 * follow });
    pose(bubble, { sx: 1 - .105 * hold + .052 * pop, turn: -3.74 * free * x + 5 * crane });
    set(bubble, { d: `M2.992 16.342a2 2 0 0 1 .094 1.167L${2.021 - reach} ${20.799 - lift}
      a1 1 0 0 0 1.236 1.168L6.67 20.969a2 2 0 0 1 1.099 .092a10 10 0 1 0-4.777-4.719` });
    const lean = free * (.81 * near + 1.56 * x) * (1 - .66 * Math.abs(crane)) + 1.69 * crane - .68 * pop;
    const high = free * (.61 * near - .91 * y) * (1 - .71 * Math.abs(crane)) + .72 * crane - 1.51 * hold + 1.42 * pop - .79 * follow;
    const width = 3 + .42 * crane - .65 * hold + .36 * pop;
    const base = 13 - .36 * high - .35 * hops + .27 * hold;
    const tip = 12 + .41 * lean - .7 * crane;
    set(hook, { d: `M${12 + lean - width} ${9.5 - high}a${width} ${2.5 + .39 * pop - .57 * hold} 0 0 1 ${2 * width} 0
      C${12 + lean + width} ${11.5 - high} ${tip + 1 + 1.33 * crane} ${base - 1.5 - .48 * high} ${tip} ${base}` });
    const dx = 12 + free * (.52 * near + 1.12 * x) + 1.43 * live * wave(t, 1.7, -.14) + .62 * follow;
    const dy = 17 + .68 * free * y - 1.43 * hops + .79 * pop - .66 * follow;
    set(dot, { d: `M${dx} ${dy}h.01` });
  };
};
