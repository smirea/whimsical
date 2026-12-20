import { carryHover, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";

// Two matching fences, with a break on either side of the disputed patch.
export const SquaresExclude: Drawing = root => {
  const front = path(root, "");
  const back = path(root, "");
  pose(back, { turn: 180 });
  function fence(node: SVGPathElement, edge: number, reach: number, across: number, along: number) {
    const inset = 24 - across;
    set(node, { d: `M${edge + 2} ${along}a2 2 0 0 1-2-2V${edge + 2}a2 2 0 0 1 2-2H${across - 2}a2 2 0 0 1 2 2V${23 - along}a1 1 0 0 1-1 1H${inset + 2}a2 2 0 0 0-2 2V${reach}` });
  }
  return ({ near, x, y, over, t, hold, click }) => {
    const play = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .36, 1));
    const tug = (1 - hold) * (pulse(click, 0, .2, .49) + .45 * pulse(click, .43, .61, .95));
    const nudge = play * wave(t, 1.65);
    const blink = play * wave(t, .825, -.17);
    const pull = near * (1 - hold) + 1.4 * tug;
    const across = 16 - .5 * pull + .78 * nudge + .65 * hold;
    const along = 16 - .5 * pull - .78 * nudge + .65 * hold;
    const edge = 2 - .8 * pull + .46 * hold;
    const reach = 12 + .62 * blink + .85 * hold - .27 * pull - .46 * nudge;
    fence(front, edge + .51 * nudge, reach, across, along);
    fence(back, edge - .51 * nudge, reach, across, along);
    pose(root, { x: .85 * x, y: .85 * y, turn: 3 * (x - y) + 4 * blink });
  };
};

// The three corners and two travelling dashes of a ghost square.
function sleeve(root: SVGGElement, opposite: boolean) {
  const group = part(root, "g");
  if (opposite) pose(group, { turn: 180 });
  const corners = path(group, "");
  const steps = path(group, "");
  return (edge: number, end: number, march: number, opacity = 1) => {
    const mid = (edge + end) / 2;
    set(corners, { d: `M${edge + 2} ${end}a2 2 0 0 1-2-2M${edge} ${edge + 2}a2 2 0 0 1 2-2M${end - 2} ${edge}a2 2 0 0 1 2 2` });
    set(steps, { d: `M${mid + march - 1} ${edge}h2M${edge} ${mid - march + 1}v-2` });
    set(group, { opacity });
  };
}

export const SquaresIntersect: Drawing = root => {
  const left = sleeve(root, false);
  const right = sleeve(root, true);
  const clasp = path(root, "M8 10a2 2 0 0 1 2-2h5a1 1 0 0 1 1 1v5a2 2 0 0 1-2 2H9a1 1 0 0 1-1-1z");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1));
    const flash = (1 - hold) * (pulse(click, 0, .18, .47) + .46 * pulse(click, .42, .61, .93));
    const meet = play * wave(t, 1.84);
    const glow = play * wave(t, 1.84, -.17);
    const step = .95 * near * (1 - hold - play) + 1.04 * play * wave(t, .92);
    const edge = 2 + .69 * meet + .17 * near - .94 * flash;
    const size = 1 + .14 * glow + .26 * flash - .2 * hold;
    const fade = 1 - .47 * hold - .19 * (play + glow);
    left(edge, 12 + 4 * size, step, fade);
    right(edge, 12 + 4 * size, step - .26 * meet, fade);
    pose(clasp, { sx: size });
    pose(root, { x: x + .6 * meet, y: y - .6 * meet, turn: 3 * (x + y) });
  };
};

export const SquaresSubtract: Drawing = root => {
  const ghost = sleeve(root, true);
  const biscuit = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
    const shrug = (1 - hold) * (pulse(click, 0, .19, .5) - .34 * pulse(click, .4, .6, .95));
    const bite = play * wave(t, 1.56);
    const flinch = play * wave(t, 1.56, -.17);
    const notch = 8 - 1.22 * near - 1.05 * bite - .95 * hold + 1.4 * shrug;
    const top = 2 - .87 * flinch - 1.55 * shrug + .65 * hold;
    const end = 16 - .92 * flinch - .6 * hold;
    const edge = 2 + .37 * near + .5 * bite + 1.4 * hold;
    ghost(edge, 24 - notch, 1.12 * play * wave(t, .78) + .35 * x);
    set(biscuit, { d: `M${end} ${top + 2}a2 2 0 0 0-2-2H${top + 2}a2 2 0 0 0-2 2V${end - 2}a2 2 0 0 0 2 2H${notch - 1}a1 1 0 0 0 1-1V${notch + 2}a2 2 0 0 1 2-2H${end - 1}a1 1 0 0 0 1-1Z` });
    pose(root, { x: .9 * x, y: .9 * y, turn: 3 * (x - y) + 4 * flinch - 7 * shrug });
  };
};

export const SquaresUnite: Drawing = root => {
  const wax = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .35, 1));
    const plump = (1 - hold) * (pulse(click, 0, .2, .51) + .4 * pulse(click, .43, .63, .98));
    const swell = play * wave(t, 2.15);
    const melt = play * wave(t, 2.15, -.22);
    const edge = 2 - near - .82 * swell + 2.5 * hold - .85 * plump;
    const shoulder = 16 + .67 * near + 1.06 * melt - 1.5 * hold;
    const notch = 24 - shoulder;
    const radius = 2 + .97 * near + .87 * swell + 1.28 * plump;
    const soft = 1 + .6 * near + .51 * melt + .5 * hold;
    const r = Math.min(radius, notch - edge - soft);
    const half = `a${r} ${r} 0 0 1 ${-r} ${-r}V${edge + radius}a${radius} ${radius} 0 0 1 ${radius} ${-radius}H${shoulder - r}a${r} ${r} 0 0 1 ${r} ${r}V${notch - soft}a${soft} ${soft} 0 0 0 ${soft} ${soft}`;
    set(wax, { d: `M${edge + r} ${shoulder}${half}H${24 - edge - r}a${r} ${r} 0 0 1 ${r} ${r}V${24 - edge - radius}a${radius} ${radius} 0 0 1 ${-radius} ${radius}H${notch + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${shoulder + soft}a${soft} ${soft} 0 0 0 ${-soft} ${-soft}Z` });
    pose(root, { x: .85 * x, y: .85 * y, turn: 4 * (x - y) + 6 * melt });
  };
};

export const SteeringWheel: Drawing = root => {
  const rim = part(root, "circle", { cx: 12, cy: 12 });
  const spokes = [-165, -15, 90].map(angle => ({ angle, line: path(root, "") }));
  const hub = part(root, "circle");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1));
    const swing = pulse(click, 0, .24, .59) - .24 * pulse(click, .49, .68, .99);
    const bend = over * wave(t, 2.08, -.08);
    const lag = play * wave(t, 1.04, -.19);
    const turn = -24 * near + 10 * x + 39 * bend + 9 * lag + 76 * remainingTurn(hold) * swing;
    const radius = 10 + .48 * lag - 1.55 * hold + .75 * (1 - hold) * swing;
    const grip = 2 + 1.1 * hold + .21 * (play + lag);
    const hx = 12 - .88 * bend + .65 * x;
    const hy = 12 + .72 * lag + .7 * y;
    set(rim, { r: radius });
    set(hub, { cx: hx, cy: hy, r: grip });
    for (const { angle, line } of spokes) {
      const a = (turn + angle) * Math.PI / 180;
      const dx = 12 + radius * Math.cos(a) - hx;
      const dy = 12 + radius * Math.sin(a) - hy;
      const k = grip / Math.hypot(dx, dy);
      set(line, { d: `M${hx + k * dx} ${hy + k * dy}L${hx + dx} ${hy + dy}` });
    }
    pose(root, { x: .95 * x - .76 * near + .95 * bend, y: .88 * y - .58 * lag });
  };
};

export const StretchHorizontal: Drawing = root => {
  const top = part(root, "rect", { rx: 2 });
  const bottom = part(root, "rect", { rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const play = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
    const bounce = (1 - hold) * (pulse(click, 0, .18, .44) + .48 * pulse(click, .4, .61, .95));
    const sigh = play * wave(t, 1.92);
    const roll = play * wave(t, 1.92, -.24);
    const wide = 10 + 1.84 * near - play + 1.63 * sigh - 4.5 * hold + .97 * bounce;
    const low = 10 - .83 * near + 2.24 * roll - 2 * hold + .82 * (1 - hold) * pulse(click, .1, .32, .71);
    set(top, { x: 12 - wide + .98 * x, y: 4 + .8 * y - .62 * sigh - 1.85 * bounce + hold, width: 2 * wide, height: 6 - .52 * sigh + hold });
    set(bottom, { x: 12 - low + .58 * x + 1.18 * sigh, y: 14 + .8 * y + .37 * roll + hold, width: 2 * low, height: 6 - .6 * roll + .65 * hold });
  };
};

export const StretchVertical: Drawing = root => {
  const left = part(root, "rect", { rx: 2, width: 6 });
  const right = part(root, "rect", { rx: 2, width: 6 });
  return ({ near, x, y, over, t, hold, click }) => {
    const play = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .39, 1));
    const sing = (1 - hold) * (pulse(click, 0, .19, .46) + .41 * pulse(click, .43, .62, .92));
    const breath = wave(t, 1.74);
    const note = play * Math.sin(1.56 * breath);
    const sway = play * wave(t, 1.74, .25);
    const base = 22 + .85 * y - .66 * play - .7 * hold;
    const high = 2 - 2.16 * near + 2.16 * play - 2.62 * note + 6 * hold + 1.67 * sing;
    const answer = 2 + near + 2.82 * note + 3.88 * hold - 4.65 * sing;
    set(left, { x: 4 + .88 * x - .39 * sway, y: high + .93 * y, height: base - high - .93 * y });
    set(right, { x: 14 + .88 * x + .48 * sway, y: answer + .7 * y, height: base - answer - .7 * y });
  };
};

export const SwatchBook: Drawing = root => {
  const pivot = { cx: 7, cy: 17 };
  const top = path(root, "M11 17a4 4 0 0 1-8 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2Z");
  const middle = path(root, "");
  const bottom = path(root, "");
  const dot = path(root, "M7 17h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1));
    const plead = (1 - hold) * (pulse(click, 0, .2, .55) + .36 * pulse(click, .49, .68, .96));
    const lead = play * wave(t, 1.88);
    const follow = play * wave(t, 1.88, -.19);
    const spread = (near + over * (1 - near)) * (1 - hold);
    const a = -14 * spread - 11 * lead + 6 * hold - 11 * plead;
    const b = -4 * spread - 9 * follow;
    const c = 3 * spread + 6 * lead - 6 * hold + 12 * plead;
    // Trim each exposed edge at its intersection with the card above it.
    const u = (b - a) * Math.PI / 180;
    const v = (b - c) * Math.PI / 180;
    const s = (4 - 4 * Math.cos(u) - 9 * Math.sin(u)) / (Math.cos(u) + Math.sin(u));
    const run = (5.7 + 4 * (Math.cos(v) + Math.sin(v))) / (Math.cos(v) - Math.sin(v));
    set(middle, { d: `M${11 + s} ${8 - s}L13.3 5.7a2.4 2.4 0 0 1 3.404.004L18.6 7.6a2.4 2.4 0 0 1 .026 3.434L9.9 19.8` });
    set(bottom, { d: `M${7 + run} 13H19a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7` });
    pose(top, { ...pivot, turn: a });
    pose(middle, { ...pivot, turn: b });
    pose(bottom, { ...pivot, turn: c });
    pose(dot, { x: .83 * follow, y: .73 * lead });
    pose(root, { x: 1.05 * x + 1.5 * near + 1.25 * plead - .84 * follow, y: .94 * y - .82 * plead + .74 * follow, turn: 4 * (x - y) });
  };
};

export const SwitchCamera: Drawing = root => {
  const upper = path(root, "");
  const lower = path(root, "");
  const lens = part(root, "ellipse", { rx: 3 });
  pose(lower, { turn: 180 });
  return ({ near, x, y, over, t, hold, click }) => {
    const play = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
    const reverse = (1 - hold) * (pulse(click, 0, .2, .48) + .42 * pulse(click, .43, .62, .96));
    const swivel = play * wave(t, 1.68);
    const tilt = play * wave(t, 1.68, -.18);
    const tip = 9 + 2.84 * near + 1.65 * tilt - (1.3 + 3 * near) * reverse - 2.8 * near * hold;
    // Lift the rail as the arrow crosses above the swivelling lens.
    const lift = 1.48 * (near + over * (1 - near)) * (1 - hold);
    const wing = 3 - .34 * lift;
    const d = `M${20 - tip} ${19 + lift}H4a2 2 0 0 1-2-2V${7 - lift}a2 2 0 0 1 2-2H${tip}m-3 ${-wing} 3 ${wing}-3 ${wing}`;
    set(upper, { d });
    set(lower, { d });
    set(lens, { cx: 12 + 1.32 * swivel + .74 * x, cy: 12 + .32 * y, ry: 3 * (1 - hold) + .08 * hold + .32 * reverse - .17 * lift });
    pose(root, { x: .68 * x, y: .72 * y, turn: 6 * near + 3 * x + 8 * tilt - 19 * reverse });
  };
};

export const TennisBall: Drawing = root => {
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const seams = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1));
    const roll = over * wave(t, 2.22);
    const cross = play * wave(t, 1.11, -.17);
    const swap = pulse(click, 0, .35, .81) - .07 * pulse(click, .77, .89, 1);
    const r = 10 - 2.69 * hold + 2.15 * cross + 2.8 * swap * (1 - hold);
    set(seams, { d: `M2 12A${r} ${r} 0 0 0 12 2M22 12A${r} ${r} 0 0 0 12 22` });
    pose(seams, { turn: 33 * near + 16 * x - 7 * y + 79 * roll + 137 * remainingTurn(hold) * swap });
    pose(root, { x: x + 1.35 * roll, y: y + .87 * cross + .96 * hold - 1.46 * swap * (1 - hold) });
  };
};
