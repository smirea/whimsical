import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Hover weight that survives a click without flashing back to rest.
function looping(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function clampY(v: number) {
  return Math.min(21, Math.max(3, v));
}

function plusAt(cx: number, cy: number, s: number) {
  return `M${cx} ${cy - s}v${2 * s}M${cx + s} ${cy}h${-2 * s}`;
}

const PENCIL = "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z";

export const PanelLeftOpen: Drawing = root => {
  const box = part(root, "g");
  part(box, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2 });
  const door = path(box, "M9 3v18");
  const bird = path(root, "m14 9 3 3-3 3");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // The door creaks, the bird bursts out, nods its call twice and backs in.
    const creak = h * pulse(beat, 0, .2, .55);
    const out = h * ramp(beat, .1, .3) * (1 - ramp(beat, 1.35, 2.05));
    const nod = h * ramp(beat, .3, .45) * (1 - ramp(beat, 1.3, 1.6)) * wave(beat, .5, .05);
    const swing = h * wave(t, 2.2, .3);
    const tuck = h * pulse(beat, 1.55, 1.85, 2.2);
    // Release: the bird shoots to the far wall and the frame rattles from the knock.
    const shoot = free * pulse(click, 0, .16, .6);
    const knock = free * pulse(click, .08, .22, .75) * wave(click, .16, .1);
    const peek = (1 - over) * free * (near - .7 * x);
    const bend = 1.3 * near + .9 * x + 1.8 * peek + 2 * creak + 1.6 * swing + 2 * Math.abs(nod) - .8 * tuck + 1.6 * hold + 1.8 * shoot;
    set(door, { d: `M9 3Q${9 + bend} 12 9 21` });
    pose(box, { x: .2 * x + .7 * knock, y: .15 * y - .35 * Math.abs(nod), turn: 1.4 * knock, cx: 12, cy: 21 });
    const tx = 17 + .5 * x + .3 * near + .55 * peek + 1.2 * out - .6 * tuck - 1.4 * hold + 1.3 * shoot - 1.2 * Math.abs(nod);
    const ty = 12 + .7 * y + .7 * nod;
    const s = 3 - .9 * hold + .2 * shoot - .25 * Math.abs(nod) - .2 * out;
    set(bird, { d: `M${tx - s} ${ty - s}L${tx} ${ty}L${tx - s} ${ty + s}` });
    pose(bird, { turn: 15 * nod + 5 * x * y - 8 * knock, cx: tx, cy: ty });
  };
};

const DASHES = [[3, 5], [9, 10], [14, 15], [19, 21]];

export const PanelLeftRightDashed: Drawing = root => {
  const cloth = part(root, "g");
  const left = DASHES.map(([a, b]) => path(cloth, `M9 ${a}V${b}`));
  const right = DASHES.map(([a, b]) => path(cloth, `M15 ${a}V${b}`));
  const frame = part(cloth, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.2;
    let pull = 0;
    // Release: the hems ripple outward from the middle rows.
    const flare = free * pulse(click, 0, .25, .8);
    DASHES.forEach(([a, b], i) => {
      // The needle runs down the left hem while the right hem is stitched upward.
      const down = h * pulse(beat, .25 * i, .25 * i + .15, .25 * i + .45);
      const up = h * pulse(beat, .25 * (3 - i), .25 * (3 - i) + .15, .25 * (3 - i) + .45);
      pull += down + up;
      const hum = .25 * h * wave(t, .6, i * .25);
      const lag = i === 1 || i === 2 ? 0 : .12;
      const ripple = free * pulse(click, lag, lag + .2, lag + .6);
      const squeeze = 1 - .24 * hold;
      const ya = 12 + (a - 12) * squeeze + .5 * y, yb = 12 + (b - 12) * squeeze + .5 * y;
      const lx = 9 + .6 * x + hum - 1.3 * ripple, rx = 15 + .6 * x - hum + 1.3 * ripple;
      set(left[i], { d: `M${lx} ${clampY(ya + 1.1 * down - .3 * down)}V${clampY(yb + 1.1 * down + .25 * down)}` });
      set(right[i], { d: `M${rx} ${clampY(ya - 1.1 * up - .25 * up)}V${clampY(yb - 1.1 * up + .3 * up)}` });
    });
    // Down on the left and up on the right twist the cloth a little.
    const tug = -.6 * pull - 1.2 * h * wave(t, 2.4, .2) + 1.5 * near * x;
    pose(cloth, { x: .25 * x, y: .2 * y, turn: tug - 1.2 * flare * wave(click, .3), cx: 12, cy: 12 });
    set(frame, { x: 3 - .45 * flare + .3 * hold, width: 18 + .9 * flare - .6 * hold });
  };
};

export const PencilLine: Drawing = root => {
  const pen = part(root, "g");
  path(pen, PENCIL);
  path(pen, "m15 5 4 4");
  const line = path(root, "M13 21h8");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // The captain's flourish, the line pulled back and drawn again, then a proud wag.
    const scrawl = h * pulse(beat, 0, .15, .5) * wave(beat, .22);
    const lift = h * pulse(beat, .3, .5, .7);
    const sweep = h * ramp(beat, .55, 1.15) * (1 - ramp(beat, 1.6, 2.2));
    const draw = h * pulse(beat, .3, .55, 1.25);
    const wag = h * pulse(beat, 1.2, 1.6, 2.15) * wave(beat, .34, .1);
    // Release: the pencil lifts off and the underline flicks long.
    const flick = free * pulse(click, 0, .15, .55);
    const pop = free * pulse(click, 0, .2, .7);
    const settle = free * pulse(click, .45, .6, .9);
    const turn = 2.5 * near + 4 * scrawl + 3.5 * wag - 2 * lift + 3.2 * hold - 4 * pop + 1.5 * settle + 1.5 * x * y;
    pose(pen, { x: .5 * x + 1.1 * sweep - .35 * hold + .8 * pop, y: .5 * y + .3 * near - .7 * lift + .45 * hold - 1.1 * pop, turn, cx: 2.5, cy: 21.5 });
    const start = 13 + 2.6 * draw + .5 * hold - .9 * flick + .3 * x;
    const end = 21 - .4 * hold + 1.1 * flick + .3 * x;
    set(line, { d: `M${start} ${21 + .2 * y + .25 * hold}H${end}` });
  };
};

export const PencilOff: Drawing = root => {
  const pen = part(root, "g");
  path(pen, "m10 10-6.157 6.162a2 2 0 0 0-.5.833l-1.322 4.36a.5.5 0 0 0 .622.624l4.358-1.323a2 2 0 0 0 .83-.5L14 13.982");
  const top = part(pen, "g");
  path(top, "m12.829 7.172 4.359-4.346a1 1 0 1 1 3.986 3.986l-4.353 4.353");
  path(top, "m15 5 4 4");
  const slash = path(root, "m2 2 20 20");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.9;
    // She strains for the page, the slash pushes her back, she trembles and tries again.
    const lunge = h * pulse(beat, 0, .3, .55) + .6 * h * pulse(beat, 1, 1.25, 1.5);
    const shove = h * pulse(beat, .4, .55, .9);
    const jitter = h * (.3 + .35 * pulse(beat, .25, .5, 1.2)) * wave(t, .14);
    const twitch = h * (pulse(beat, .7, .8, 1) - pulse(beat, 1.3, 1.45, 1.65) + .7 * pulse(beat, 1.6, 1.72, 1.9));
    // Release: the slash swats across and the pencil flinches tip up.
    const swat = free * pulse(click, 0, .12, .4) - .4 * free * pulse(click, .3, .45, .7);
    const flinch = free * pulse(click, .05, .2, .65);
    const reach = .9 * near + .9 * lunge - .7 * shove + .6 * hold;
    pose(pen, {
      x: .5 * x - .64 * reach + .35 * jitter, y: .5 * y + .64 * reach + .35 * jitter,
      turn: 8 * flinch - 2 * hold + 1.2 * jitter, cx: 20, cy: 4,
    });
    pose(top, { turn: 9 * twitch - 5 * hold + 3 * near * x - 6 * flinch, cx: 17.2, cy: 7 });
    // The slash follows her reach, so it keeps blocking the break in the pencil.
    const block = .9 * near + .9 * lunge - .7 * shove + .6 * hold;
    pose(slash, { x: .3 * x - .64 * block, y: .3 * y + .64 * block, turn: -9 * swat, cx: 12, cy: 12 });
  };
};

export const PencilRuler: Drawing = root => {
  const ruler = part(root, "g");
  const top = path(ruler, "");
  const tickA = path(ruler, "m8 6 2-2");
  const tickB = path(ruler, "m18 16 2-2");
  const bottom = path(ruler, "");
  const pen = part(root, "g");
  path(pen, PENCIL);
  path(pen, "m15 5 4 4");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // She races down the edge, each tick counts her past, the ruler braces and she creeps back.
    const race = h * (ramp(beat, .05, .5) - ramp(beat, .75, 1.95));
    const countA = h * pulse(beat, .1, .22, .5);
    const countB = h * pulse(beat, .35, .5, .8);
    const brace = h * pulse(beat, .35, .6, 1.3);
    const creep = h * wave(t, .5) * pulse(beat, .8, 1.3, 1.95);
    // Release: she skids past and back while the ticks flick in turn.
    const skid = free * (pulse(click, 0, .18, .5) - .35 * pulse(click, .4, .55, .8));
    const flickA = free * pulse(click, .05, .18, .45), flickB = free * pulse(click, .18, .32, .6);
    const slide = -.8 * h + 1.7 * race + .15 * creep + 1.3 * skid - .4 * hold;
    const tilt = -4.5 * near + 1.1 * x - 2.5 * brace - 3.5 * hold + 3 * skid;
    const turn = 3.5 * hold - 2 * brace;
    const dx = .7 * slide + .1 * x, dy = .7 * slide + .1 * y;
    pose(pen, { x: dx + .2 * x, y: dy + .2 * y, turn, cx: 12, cy: 12 });
    pose(ruler, { x: .2 * x, y: .2 * y, turn: tilt, cx: 12, cy: 12 });

    // Intersect each rail (x-y = ±6) with the pencil edges (x+y = 20 or 28)
    // in the ruler's coordinates, accounting for the pencil's slide and relative turn.
    const angle = turn * Math.PI / 180, relative = (turn - tilt) * Math.PI / 180;
    const shift = (dx + dy) * Math.cos(angle) + (dy - dx) * Math.sin(angle);
    const join = (edge: number, rail: number) => {
      const mid = 12 + (edge + shift + rail * Math.sin(relative)) / (2 * Math.cos(relative));
      return `${mid + rail / 2} ${mid - rail / 2}`;
    };
    set(top, { d: `M${join(-4, 6)} 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L${join(-4, -6)}` });
    set(bottom, { d: `M${join(4, 6)} 21.3 15.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L${join(4, -6)}` });
    const a = 1.1 * countA + 1.2 * flickA - .2 * hold, b = 1.1 * countB + 1.2 * flickB - .2 * hold;
    set(tickA, { d: `M${8 - .7 * a} ${6 + .7 * a}L10 4` });
    set(tickB, { d: `M${18 - .7 * b} ${16 + .7 * b}L20 14` });
  };
};

export const PencilSparkles: Drawing = root => {
  const pen = part(root, "g");
  path(pen, "M21.174 6.813a2.82 2.82 0 0 0-3.986-3.987L3.842 16.175a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z");
  path(pen, "m15.007 5.008 3.987 3.986");
  // Big left star, the far star and the little one that is always late.
  const stars = [[4, 7, 2, .15], [20, 17, 2, .55], [9, 3, 1, 1.15]].map(([cx, cy, s, cue]) => ({ node: path(root, plusAt(cx, cy, s)), cx, cy, s, cue }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    const flourish = h * wave(t, 1.2, .1);
    const flick = free * (pulse(click, 0, .12, .4) - .4 * pulse(click, .3, .45, .7));
    pose(pen, { x: .4 * x + .5 * flourish, y: .4 * y - .5 * near - .3 * h * Math.abs(flourish) + .4 * hold, turn: 2.5 * near + 3 * flourish - 1.5 * hold - 5 * flick, cx: 19.5, cy: 4.5 });
    stars.forEach(({ node, cx, cy, s, cue }, i) => {
      const late = i === 2;
      // The little star twinkles late, then tries again and only half lands.
      const twinkle = h * (pulse(beat, cue, cue + .2, cue + .55) + (late ? .6 * pulse(beat, 1.7, 1.85, 2.2) : 0));
      const shimmer = .12 * h * wave(t, .8, i * .3);
      const lagged = late ? .1 : 0;
      const burst = free * pulse(click, lagged, lagged + .18, lagged + .6);
      const ox = (cx - 12) / 10, oy = (cy - 12) / 10;
      const px = cx + .6 * x + .8 * ox * burst, py = cy + .6 * y + .8 * oy * burst;
      set(node, { d: plusAt(px, py, s * (1 + (late ? .5 : .32) * twinkle + shimmer - .38 * hold + .35 * burst)) });
      pose(node, { turn: 14 * twinkle - 12 * burst, cx: px, cy: py });
    });
  };
};

export const PersonEllipse: Drawing = root => {
  const spine = path(root, "M12 7v5.077");
  const legs = path(root, "m14 18-.097-.679A13.6 13.6 0 0 0 12 12.077a13.6 13.6 0 0 0-1.903 5.244L10 18");
  const hoop = path(root, "M6.43 14.678C3.758 15.396 2 16.616 2 18c0 2.21 4.477 4 10 4s10-1.79 10-4c0-1.384-1.758-2.604-4.43-3.322");
  const arms = path(root, "M8 11s1.932-4 4-4 4 4 4 4");
  const head = part(root, "circle", { cx: 12, cy: 3, r: 1, fill: "currentColor" });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const spin = 2 * Math.PI * t / 1.6;
    // Hips swing, the hoop chases a quarter turn behind, arms balance and the head leans against it.
    const hip = h * .7 * Math.sin(spin) + .5 * x;
    const swirl = h * Math.sin(spin - 1.2);
    const bob = h * Math.cos(spin - 1.2);
    // Release: he flings the hoop up with both arms and it falls back around him.
    const fling = free * pulse(click, 0, .2, .7);
    const fall = free * pulse(click, .45, .6, .9);
    const lead = (1 - over) * free * (1 - fling) * (.7 * y - .4 * near);
    pose(hoop, { x: 1.1 * swirl + .4 * x, y: lead + .35 * bob + .3 * y + .4 * near + 1.2 * hold - 2 * fling + .5 * fall, turn: 5 * swirl - 3 * x - 4 * fling * Math.sin(click * 9), cx: 12, cy: 18 });
    const sink = .7 * hold - .5 * fling;
    set(spine, { d: `M12 ${7 + .4 * sink}Q12 ${9.5 + .2 * sink} ${12 + hip} ${12.077 + .5 * sink}` });
    pose(legs, { x: hip, y: .5 * sink, cx: 12, cy: 18 });
    // Positive tip raises the right hand.
    const tip = 1.4 * h * Math.sin(spin + 1.4) - .8 * x;
    const lift = -.8 * near * (1 - h) + 1.1 * hold - 3 * fling + .6 * fall;
    // Both hands hang from the shoulder point at the top of the spine.
    const up = 4 + tip + lift - .4 * sink, down = 4 - tip + lift - .4 * sink;
    set(arms, { d: `M8 ${11 + tip + lift}s1.932 ${-up} 4 ${-up} 4 ${down} 4 ${down}` });
    set(head, { cx: 12 - .55 * hip + .4 * x, cy: 3 + .4 * y + .5 * sink - .4 * fling });
  };
};

export const RadioReceiver: Drawing = root => {
  const set1 = part(root, "g");
  const footL = path(set1, "M5 16v2");
  const footR = path(set1, "M19 16v2");
  const box = part(set1, "rect", { width: 20, height: 8, x: 2, y: 8, rx: 2 });
  const lamp = path(set1, "M18 12h.01");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // The old call sign in dots and dashes: dit dah dit, pause, dah dit.
    const code = [[0, .14, 0], [.24, .58, 1], [.68, .82, 0], [1.25, 1.6, 1], [1.7, 1.84, 0]];
    let lit = 0, dash = 0;
    for (const [a, b, long] of code) {
      const on = ramp(beat, a, a + .05) * (1 - ramp(beat, b, b + .06));
      lit = Math.max(lit, on);
      if (long) dash = Math.max(dash, on);
    }
    lit *= h;
    dash *= h;
    // The feet tap alternately in time with the code, the box humming along.
    const tap = h * wave(t, 1.2);
    const hum = .12 * h * wave(t, .1);
    const flash = free * pulse(click, 0, .1, .45);
    const hop = free * pulse(click, .05, .25, .5);
    const land = free * pulse(click, .45, .55, .75);
    const flat = 1.3 * hold + .6 * land;
    set(box, { y: 8 + flat, height: 8 - flat });
    set(footL, { d: `M5 16v${2 - .3 * hold}` });
    set(footR, { d: `M19 16v${2 - .3 * hold}` });
    const lx = 18 + .6 * x - .3 * near - .6 * lit - .6 * flash, ly = 12 + .6 * y + flat / 2;
    // The glow scales the dot's own weight, so a dash is shortened to keep its length.
    const glow = 1 + .2 * near + .45 * lit + .9 * flash;
    const half = 1.1 * dash / glow;
    set(lamp, { d: `M${lx - half} ${ly}h${.01 + 2 * half}` });
    pose(lamp, { sx: glow, cx: lx, cy: ly });
    const turn = 3 * tap;
    pose(set1, { x: .48 * x, y: .36 * y + hum - 1.6 * hop, turn, cx: turn > 0 ? 19 : 5, cy: 18 });
  };
};

export const RectangleCircle: Drawing = root => {
  const wall = path(root, "M14 4v16H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z");
  const moon = part(root, "ellipse", { cx: 14, cy: 12, rx: 8, ry: 8 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // She rolls along the wall top, peeks past the straight edge and rolls home, the wall rocking after.
    const roll = h * (ramp(beat, .05, .6) - ramp(beat, 1.2, 2.1));
    const peek = h * pulse(beat, .5, .85, 1.3);
    const rock = h * wave(t, 2.4, .85);
    const bounce = h * pulse(beat, 1.85, 2.1, 2.4);
    // Release: she rolls back left and the wall rocks as she leans on it.
    const back = free * (pulse(click, 0, .2, .55) - .3 * pulse(click, .45, .6, .85));
    const shake = free * pulse(click, .1, .3, .9) * wave(click, .3, .05);
    const squash = .9 * hold;
    const ry = 8 - squash + .3 * bounce, rx = 8 + .5 * squash - .2 * bounce;
    const cx = 14 + .9 * x + .3 * near + 1.1 * roll - 1.8 * back;
    const cy = 20 - ry + .6 * y - .6 * near * (1 - h) - .8 * peek + .2 * bounce + .3 * h * wave(t, 1.2, .1);
    set(moon, { cx, cy, rx, ry });
    const lean = 2.2 * near + 1.6 * x + 2.5 * roll + 1.5 * peek - 1.4 * back + hold * 1.2;
    set(wall, { d: `M14 4Q${14 + lean} 12 14 20H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z` });
    pose(wall, { turn: -2.5 * rock * (.4 + roll) - 3 * shake + .3 * x - 1.2 * hold, y: .25 * y + .3 * hold, cx: 2, cy: 20 });
  };
};

export const RemoveFormatting: Drawing = root => {
  const bar = path(root, "M4 7V4h16v3");
  const foot = path(root, "M5 20h6");
  const stem = path(root, "M13 4 8 20");
  const cross = path(root, "M15 15l5 5M20 15l-5 5");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // He tilts the letter upright, levels the bar, then sweeps the trimmings into the cross.
    const upright = h * ramp(beat, .05, .45) * (1 - ramp(beat, 1.1, 1.9));
    const level = h * pulse(beat, .3, .55, 1.1) * wave(beat, .4);
    const sweep = h * pulse(beat, .7, 1, 1.5) + .5 * h * pulse(beat, 1.3, 1.55, 1.95);
    const snip = h * wave(t, .5, .1);
    // Release: the cross flicks away and the stem relaxes back past its slant.
    const flick = free * pulse(click, 0, .15, .5);
    const relax = free * (pulse(click, 0, .2, .55) - .4 * pulse(click, .45, .6, .85));
    const foot0 = 8 + .8 * near + 2.2 * upright - 1.2 * relax + .4 * x + .6 * hold;
    set(stem, { d: `M${13 + .2 * x} ${4 + .2 * y}L${foot0} 20` });
    set(foot, { d: `M${foot0 - 3} 20h${6 - 1.2 * upright}` });
    pose(bar, { turn: 3 * level - 2 * relax + .8 * x, y: .3 * y + .4 * hold, cx: 13, cy: 4 });
    // The arms close like shears on press, never far enough to turn into a plus.
    const cx = 17.5 + .9 * upright + .5 * sweep + .6 * x + 1 * flick, cy = 17.5 + .5 * y - .5 * sweep - .8 * flick;
    const open = 45 - 16 * hold + 6 * snip * (1 - .5 * sweep);
    const r = 3.54 * (1 - .1 * hold + .1 * flick);
    const a = open * Math.PI / 180;
    const dx = r * Math.sin(a), dy = r * Math.cos(a);
    set(cross, { d: `M${cx - dx} ${cy - dy}L${cx + dx} ${cy + dy}M${cx + dx} ${cy - dy}L${cx - dx} ${cy + dy}` });
    pose(cross, { turn: -14 * sweep + 14 * flick * wave(click, .5), cx, cy });
  };
};
