import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function looping(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// The broad eastbound arrow with rounded corners that travel with their own
// section, so a stretched shaft or a crouched tail keeps every notch.
function broad(root: SVGGElement) {
  const body = path(root, "");
  return (nose: number, shoulder: number, tail: number, span: number, aim: number, drag: number, thickness = 3) => {
    const bottom = 12 + span, top = 12 - span;
    const low = 12 + thickness, high = 12 - thickness;
    set(body, { d: `M${shoulder + 1.207} ${bottom - .207}a.707.707 0 0 1-1.207-.5
      V${low + 1}a1 1 0 0 0-1-1L${tail + 1} ${low + drag}a1 1 0 0 1-1-1
      v${2 - 2 * thickness}a1 1 0 0 1 1-1L${shoulder - 1} ${high}a1 1 0 0 0 1-1
      V${top + .707}a.707.707 0 0 1 1.207-.5L${nose - .353} ${11.147 + aim}
      a1.207 1.207 0 0 1 0 1.707z` });
  };
}

export const ArrowBigRightDash: Drawing = root => {
  const body = part(root, "g");
  const draw = broad(body);
  const dash = path(root, "M4 9v6");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.1;
    // He tips his nose back toward the lunchbox, then bolts east.
    const glance = h * pulse(beat, 0, .3, .68);
    const lunge = h * pulse(beat, .48, .84, 1.6);
    const scurry = h * pulse(beat, .7, 1.16, 2.1);
    const trot = h * wave(t, .525);
    const ram = free * pulse(click, 0, .13, .4);
    const surge = free * pulse(click, .07, .29, .68);
    const settle = free * pulse(click, .5, .72, 1);
    pose(body, { x: .62 * x, y: .7 * y + .3 * trot, turn: -8 * glance + 3 * lunge - 3 * surge, cx: 8, cy: 12 });
    draw(20.5 + .8 * near + .3 * x - 1.3 * glance + 2.1 * lunge - 2 * hold + 2.3 * surge - .5 * settle,
      12 + .3 * near - .5 * glance + 1.5 * lunge - 1.1 * hold + 1.9 * surge,
      8 + .2 * near + .9 * lunge + .6 * scurry - 1.4 * hold + 1.3 * surge + .5 * ram,
      8 + .5 * glance - .5 * lunge + .9 * hold - .6 * surge + .4 * settle,
      -.6 * y + .7 * glance, .4 * trot, 3 + .45 * hold - .3 * lunge + .3 * ram);
    pose(dash, { x: -1.1 * near + .3 * x - .6 * glance + 2.1 * scurry + .3 * hold + 2.5 * ram + .8 * surge,
      y: .35 * y, turn: 14 * scurry * wave(t, .35) - 18 * ram + 8 * settle, cx: 4, cy: 12 });
  };
};

// A horizontal arrow pointing left: chevron at the tip, shaft curling back to its end.
function swimmer(root: SVGGElement) {
  const head = path(root, "");
  const shaft = path(root, "");
  return (tip: number, ty: number, end: number, ey: number, reach: number, spread: number, coil: number) => {
    const third = (end - tip) / 3;
    set(head, { d: `M${tip + reach} ${ty - spread}L${tip} ${ty}l${reach} ${spread}` });
    set(shaft, { d: `M${tip} ${ty}C${tip + third} ${ty - coil} ${end - third} ${ey + coil} ${end} ${ey}` });
  };
}

function rail(root: SVGGElement) {
  const line = path(root, "");
  return (x: number, top: number, middle: number, bottom: number) =>
    set(line, { d: `M${x + bottom} 19Q${x + middle} 12 ${x + top} 5` });
}

export const ArrowLeftFromLine: Drawing = root => {
  const arrow = swimmer(root);
  const wall = rail(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // Feet on the wall, a long glide, then four counted strokes back for the turn.
    const push = h * pulse(beat, 0, .2, .52);
    const glide = h * pulse(beat, .14, .64, 1.8);
    const trail = h * pulse(beat, .32, .92, 2.05);
    const stroke = h * wave(t, .55);
    const quiver = h * pulse(beat, .08, .28, 1.2) * wave(t, .1375);
    const kick = free * pulse(click, 0, .17, .52);
    const follow = free * pulse(click, .1, .36, .8);
    const twang = free * pulse(click, 0, .1, .9) * wave(click, .2, .25);
    const tip = 3 + .7 * x - .4 * near + .7 * push - 1.6 * glide + 3.1 * hold - 2.2 * kick;
    arrow(tip, 12 + .7 * y + .35 * stroke, 17 + .7 * x - .2 * near + .9 * push - 1.6 * trail + .4 * hold - 2 * follow,
      12 + .3 * y, 6 - .45 * stroke + .3 * glide - .6 * hold + .6 * kick, 6 + 1 * stroke - .8 * hold - 1.1 * kick,
      2.4 * hold - .6 * trail * stroke + 1.2 * follow);
    wall(21 + .3 * x, 1.4 * near + .3 * y + .7 * push, 1.8 * quiver + 1.4 * push + 1.6 * hold + 2 * twang, .3 * x * near);
  };
};

export const ArrowLeftToLine: Drawing = root => {
  const bar = rail(root);
  const arrow = swimmer(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // Two timid knocks, a shiver from the frame, then a step back to rehearse.
    const tap = h * (pulse(beat, .16, .32, .5) + .85 * pulse(beat, .5, .64, .82));
    const shiver = h * (pulse(beat, .26, .38, .9) + pulse(beat, .58, .7, 1.4)) * wave(t, .125);
    const rehearse = h * pulse(beat, .78, 1.3, 2);
    const fidget = h * wave(t, .5, .1);
    const ring = free * pulse(click, 0, .08, .95) * wave(click, .19, .25);
    const bounce = free * pulse(click, .04, .24, .7);
    const settle = free * pulse(click, .55, .78, 1);
    const tip = 7 + .55 * x - .5 * near - 1.3 * tap + 1.3 * rehearse - 2.3 * hold + 1.8 * bounce - .4 * settle;
    arrow(tip, 12 + .65 * y + .45 * fidget - .3 * rehearse,
      21 + .4 * x - .4 * near - .7 * tap + .8 * rehearse - 1 * hold + 1.1 * bounce, 12 + .3 * y,
      6 + .4 * near + .5 * tap - .8 * hold - .6 * bounce, 6 - .7 * near - .4 * rehearse + .8 * hold + .7 * bounce,
      .5 * rehearse * fidget + .6 * hold);
    bar(3 + .5 * x, -.25 * y, -1.6 * shiver - 2.7 * hold + 2.2 * ring - .6 * near, .25 * y);
  };
};

export const ArrowRightFromLine: Drawing = root => {
  const board = rail(root);
  const shaft = path(root, "");
  const head = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.3;
    // A small bounce, then a higher one worth a mark in the tally.
    const load = h * (pulse(beat, 0, .22, .44) + 1.25 * pulse(beat, .96, 1.24, 1.5));
    const fling = h * (pulse(beat, .3, .58, 1.05) + 1.35 * pulse(beat, 1.36, 1.7, 2.3));
    const twang = h * wave(t, .2875) * (pulse(beat, .3, .45, 1) + pulse(beat, 1.36, 1.5, 2.2));
    const wobble = h * wave(t, .23);
    const soar = free * pulse(click, .02, .26, .7);
    const land = free * pulse(click, .5, .74, 1);
    const ring = free * pulse(click, 0, .08, 1) * wave(click, .2, .25);
    const dx = .85 * x - .3 * near - 1.1 * load + 1.6 * fling - 2.2 * hold + 2.6 * soar - .4 * land;
    const lift = -1.1 * fling - 1.7 * soar + .4 * land;
    const tip = 21 + dx, ty = 12 + .75 * y - .6 * near + lift - .3 * load;
    const tail = 7 + .75 * dx, sy = 12 + .3 * y + .55 * lift;
    const sag = .9 * wobble * (.4 + .6 * fling) + .8 * free * pulse(click, .1, .3, .9) * wave(click, .25);
    set(shaft, { d: `M${tip} ${ty}Q${(tip + tail) / 2} ${(ty + sy) / 2 + sag} ${tail} ${sy}` });
    set(head, { d: `M${tip - 6 + .5 * hold} ${ty + 6 - .6 * hold}L${tip} ${ty}l${-6 + .5 * hold} ${-6 + .6 * hold}` });
    board(3 + .25 * x, .25 * y, -1.6 * near - 2.4 * load + 1.6 * twang - 3.4 * hold + 2.4 * ring, -.25 * y);
  };
};

export const ArrowUpFromDot: Drawing = root => {
  const head = path(root, "");
  const shaft = path(root, "");
  const seed = part(root, "circle", { cx: 12, cy: 21, r: 1 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // The shoot reaches for the skylight while the seed hums underneath.
    const sprout = h * pulse(beat, .1, .72, 1.55);
    const unfurl = h * pulse(beat, .36, .92, 1.75);
    const dip = h * pulse(beat, 1.5, 1.98, 2.4);
    const hum = h * wave(t, .3);
    const sway = h * (wave(t, 2.4, .1) + .45 * wave(t, .8, .3));
    const pop = free * pulse(click, 0, .2, .55);
    const settle = free * pulse(click, .42, .66, 1);
    const tx = 12 + .9 * x + .9 * sway, ty = 2 + .9 * y - 1.5 * sprout + 1 * dip + 4 * hold - 1.8 * pop + .5 * settle;
    const bx = 12 + .3 * x, by = 16 + .6 * y - .3 * sprout + .5 * dip + .2 * hold;
    const reach = 7 + .3 * near + 1.1 * unfurl - 1.5 * dip - 2.2 * hold + 1.6 * pop;
    const depth = 7 - .3 * near - 1.2 * unfurl + .4 * dip - .4 * hold - 1.6 * pop;
    const tilt = .7 * x + .5 * sway;
    set(head, { d: `M${tx - reach} ${ty + depth + tilt}L${tx} ${ty}L${tx + reach} ${ty + depth - tilt}` });
    set(shaft, { d: `M${bx} ${by}Q${(tx + bx) / 2 - .6 * sway} ${(ty + by) / 2} ${tx} ${ty}` });
    set(seed, { cx: 12 + .3 * x, cy: 21 + .45 * y, r: 1 + .45 * near + .35 * sprout + .2 * hum * (1 - sprout) + .6 * hold + .4 * pop });
  };
};

export const BookOpenCheck: Drawing = root => {
  const spine = path(root, "");
  const check = path(root, "");
  const left = path(root, "");
  const right = path(root, "");
  // Lift and narrow one leaf about the spine. The top edge curls more than the bottom.
  const leaf = (side: number, lift: number, wide: number, curl: number) => (px: number, py: number) => {
    const d = Math.abs(px - 12) / 10;
    return `${12 + (px - 12) * wide - side * curl * d * (21 - py) / 18} ${py - lift * d}`;
  };
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // The tick is redrawn with a flourish while the left page sneaks a look.
    const pen = (t + .3) % 2.4;
    const redraw = h * pulse(pen, 0, .3, .8);
    const flourish = h * pulse(pen, .66, .88, 1.25);
    const peek = h * (pulse(beat, .3, .9, 1.85) + .55 * pulse(beat, 1.75, 2.08, 2.4));
    const flex = h * (wave(t, 1.2, .1) + .5 * wave(t, .4));
    const admire = h * wave(t, .6, .2);
    const proud = h * pulse(beat, .8, 1.08, 1.6);
    const flick = free * pulse(click, 0, .18, .5);
    const flutter = free * pulse(click, .1, .45, 1) * wave(click, .3);
    const L = leaf(-1, 1.2 * near - .5 * x + 2 * peek + .5 * h * wave(t, .8, .15) + 2.4 * hold + 1.4 * flutter, 1 - .08 * peek - .16 * hold, 1 * peek + hold);
    const R = leaf(1, .9 * x + .2 * near + 1 * proud + .3 * admire + 2.4 * hold - 1 * flutter, 1 - .16 * hold, hold);
    set(left, { d: `M${L(12, 5)}A5 5 0 0 0 ${L(8, 3)}L${L(4, 3)}A2 2 0 0 0 ${L(2, 5)}L${L(2, 17)}A2 2 0 0 0 ${L(3.999, 19)}L${L(8, 19)}A5 5 0 0 1 ${L(12, 21)}` });
    set(right, { d: `M${R(22, 6)}L${R(22, 5)}A2 2 0 0 0 ${R(20.001, 3)}L${R(16, 3.002)}A5 5 0 0 0 ${R(12, 5)}M${R(12, 21)}A5 5 0 0 1 ${R(16, 19)}L${R(20.001, 19)}A2 2 0 0 0 ${R(22, 17)}L${R(22, 15.656)}` });
    set(spine, { d: `M12 5Q${12 + 1.6 * flex + .6 * peek + .5 * x} 13 12 21` });
    const k = 1 - .62 * redraw + .1 * flourish - .1 * hold + .12 * flick, dip = .8 * flick, cy = 14 + .5 * y;
    set(check, { d: `M${R(16, cy - 2)}L${R(18, cy + dip)}L${R(18 + 4 * k, cy - 4 * k)}` });
    pose(check, { x: .5 * x - .5 * flick, turn: 7 * admire - 4 * flick, cx: 18, cy: 14 });
  };
};

export const BoomBox: Drawing = root => {
  const handle = path(root, "");
  const keys = [8, 12, 16].map(k => path(root, `M${k} 8v1`));
  const box = part(root, "rect", { width: 20, height: 12, x: 2, y: 9, rx: 2 });
  const speakers = [8, 16].map(cx => part(root, "circle", { cx, cy: 15, r: 2 }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = (t + .12) % 1.9;
    // The night bus, left wheel then right, with the bell buttons along for the ride.
    const left = h * (pulse(beat, 0, .1, .48) + .7 * pulse(beat, .48, .56, .9));
    const rightBeat = h * (pulse(beat, .95, 1.05, 1.43) + .7 * pulse(beat, 1.43, 1.51, 1.85));
    const sway = h * wave(t, 1.9, .05);
    const jump = free * pulse(click, 0, .2, .52);
    const land = free * pulse(click, .4, .58, .82);
    const thump = free * pulse(click, .38, .5, .8);
    const squash = hold - .35 * jump + .45 * land + .25 * (left + rightBeat) + .12 * h * wave(t, .475, .2);
    const top = 9 + 1.6 * squash;
    set(box, { x: 2 - .5 * squash, y: top, width: 20 + squash, height: 21 - top });
    const crown = 3 - 1.1 * near + .3 * y + 1.1 * hold - 2.3 * jump + .5 * land - .7 * (left + rightBeat);
    const lean = .8 * x + 1.1 * sway + .4 * h * wave(t, .475, .1);
    set(handle, { d: `M4 ${top}L${4 + lean} ${crown + 2}a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2L20 ${top}` });
    keys.forEach((key, i) => {
      const hop = h * (pulse(beat, .12 + .16 * i, .22 + .16 * i, .42 + .16 * i) + pulse(beat, 1.07 + .16 * i, 1.17 + .16 * i, 1.37 + .16 * i));
      pose(key, { x: .45 * lean, y: 1.6 * squash - .4 * near - 1.3 * hop });
    });
    speakers.forEach((speaker, i) => {
      const kick = i ? rightBeat : left;
      set(speaker, { cx: 8 + 8 * i + .55 * x, cy: 15 + .9 * squash + .45 * y * (1 - .5 * hold),
        r: 2 + .7 * kick + .35 * hold + .4 * thump });
    });
  };
};

type Face = {
  x: number; y: number; turn: number;
  mast: number; lean: number; flag: number; zap: number;
  ear: number; gx: number; gy: number; open: number;
};

// The shared clerk head. Each bot performs it differently: the antenna flag
// droops, wiggles or zaps, and the eyes glance, widen or stay shut.
function bot(root: SVGGElement, shell: string, rightEye: number) {
  const head = part(root, "g");
  const antenna = path(head, "");
  const ear = path(head, "M2 14h2");
  path(head, shell);
  const eyes = [path(head, ""), path(head, "")];
  const lengths = [2, rightEye];
  return (f: Face) => {
    pose(head, { x: f.x, y: f.y, turn: f.turn, cx: 12, cy: 20 });
    const top = 4 + f.mast, px = 12 + f.lean, a = f.flag * Math.PI / 180;
    const dx = -4 * Math.cos(a), dy = 4 * Math.sin(a), nx = -dy / 4 * f.zap, ny = dx / 4 * f.zap;
    set(antenna, { d: `M12 8L${px} ${top}L${px + dx / 3 + nx} ${top + dy / 3 + ny}L${px + 2 * dx / 3 - nx} ${top + 2 * dy / 3 - ny}L${px + dx} ${top + dy}` });
    pose(ear, { turn: f.ear, cx: 4, cy: 14 });
    eyes.forEach((eye, i) => {
      const len = Math.max(.01, lengths[i]! * f.open);
      set(eye, { d: `M${9 + 6 * i + f.gx} ${13 + lengths[i]! / 2 + f.gy - len / 2}v${len}` });
    });
  };
}

export const BotMinus: Drawing = root => {
  const face = bot(root, "M20 15v-5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h6", 2);
  const minus = path(root, "M22 19h-6");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.3;
    // The borrowed clip slides back to its owner, the antenna hangs in apology,
    // then the clerk peeks up hoping it was forgiven.
    const slide = h * pulse(beat, .05, .55, 1.3);
    const droop = h * pulse(beat, .25, .8, 1.55);
    const hope = h * pulse(beat, 1.2, 1.72, 2.3);
    const sigh = h * wave(t, 1.15, .2);
    const fidget = h * wave(t, .575);
    const drop = free * pulse(click, 0, .2, .55);
    const spring = free * pulse(click, .1, .3, 1) * wave(click, .3, .25);
    face({ x: .5 * x - .3 * hope + .35 * h * wave(t, 1.15, .45), y: .4 * y + .4 * sigh + .3 * fidget + .5 * droop + 1.1 * hold - .3 * spring - .4 * hope,
      turn: 3 * droop - 4 * hope + 2 * x - 2 * hold,
      mast: .9 * hold + .4 * droop - .4 * hope, lean: .4 * droop, flag: 8 * near + 30 * droop - 22 * hope + 6 * fidget + 18 * hold - 46 * spring, zap: 0,
      ear: 10 * sigh + 16 * droop + 8 * fidget, gx: .75 * near + .45 * x + .5 * slide - .9 * hope + .25 * drop,
      gy: .4 * y + .5 * droop - .5 * hope + .5 * hold + .7 * drop, open: 1 - .2 * hold + .2 * hope });
    pose(minus, { x: .45 * x + .4 * near + 1.5 * slide - .5 * hope - .3 * hold + .3 * drop,
      y: .3 * y + .6 * slide + .3 * hold + 1.6 * drop, turn: 8 * slide - 6 * hope + 5 * fidget - 10 * drop, cx: 19, cy: 19 });
  };
};

export const BotPlus: Drawing = root => {
  const face = bot(root, "M20 12v-2a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h6", 2);
  const stem = path(root, "");
  const bar = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.8;
    // A new staple hops up to the shelf, she shuffles over and they both settle.
    const hop = h * (pulse(beat, 0, .18, .42) + .7 * pulse(beat, .42, .58, .84));
    const scoot = h * pulse(beat, .18, .6, 1.25);
    const nestle = h * pulse(beat, 1.05, 1.4, 1.8);
    const widen = h * pulse(beat, .28, .56, 1.4);
    const wiggle = h * wave(t, .3);
    const pop = free * pulse(click, 0, .2, .58);
    const flap = free * pulse(click, .05, .2, .95) * wave(click, .22, .25);
    face({ x: .5 * x + .7 * scoot - .4 * nestle, y: .4 * y - .3 * hop + .5 * nestle, turn: -3 * scoot + 3 * nestle - 1.5 * hold,
      mast: -.3 * near, lean: .4 * wiggle, flag: -14 * near + 14 * h * wave(t, .3, .25) - 34 * flap, zap: 0,
      ear: -20 * near + 24 * wiggle + 38 * flap, gx: .5 * x + .5 * scoot + .3 * hold, gy: .4 * y - .2 * hop + .3 * nestle,
      open: 1 + .2 * near + .35 * widen - .3 * nestle + .35 * pop - .2 * hold });
    const cx = 19 + .45 * x + .2 * hop + .4 * nestle - .5 * hold, cy = 19 + .35 * y - 1.1 * hop + .3 * nestle - .6 * hold;
    const arm = 3 + .1 * near - .5 * hold + .9 * pop, spin = 9 * hop - 7 * nestle - 6 * pop;
    set(stem, { d: `M${cx} ${cy - arm}v${2 * arm}` });
    set(bar, { d: `M${cx + arm} ${cy}h${-2 * arm}` });
    pose(stem, { turn: spin, cx, cy });
    pose(bar, { turn: spin, cx, cy });
  };
};

export const BotX: Drawing = root => {
  const face = bot(root, "M20 13.5V10a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h8", 1.5);
  const blades = [path(root, "m18 17 4 4"), path(root, "m22 17-4 4")];
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.6;
    // He scissors his own name off the rota, sinks lower and keeps his eyes shut,
    // then huffs and turns his face away.
    const snip = h * wave(t, .65);
    const slump = h * pulse(beat, .1, .9, 1.8);
    const huff = h * pulse(beat, 1.6, 1.95, 2.6);
    const flicker = h * (pulse(beat, .9, .97, 1.06) + pulse(beat, 1.16, 1.23, 1.32) + .8 * pulse(beat, 2.02, 2.1, 2.2));
    const sulk = h * wave(t, 1.3, .3);
    const mutter = h * wave(t, .65, .25);
    const snap = free * pulse(click, 0, .12, .42) - .4 * free * pulse(click, .38, .58, .86);
    const zap = free * pulse(click, 0, .1, .7) * wave(click, .14, .25);
    const jolt = free * pulse(click, 0, .1, .6);
    face({ x: .5 * x - .4 * slump - .7 * huff, y: .4 * y + 1 * slump + .3 * huff + 1.3 * hold - .5 * jolt + .25 * sulk + .25 * mutter,
      turn: -5 * slump - 6 * huff + 2 * x - 2 * hold,
      mast: .5 * near + .7 * slump + .35 * mutter + .8 * hold - .5 * jolt, lean: -1.1 * x - .3 * near + .3 * sulk - .6 * huff,
      flag: -24 * near + 30 * slump - 18 * huff + 12 * hold - 20 * jolt,
      zap: 1.5 * zap, ear: 8 * sulk + 10 * slump - 14 * huff, gx: -.3 * near + .4 * x - .5 * huff, gy: .3 * y + .3 * slump,
      open: 1 - .2 * near - .78 * h + .7 * flicker - .8 * hold + .5 * jolt });
    // The blades only ever swing about their crossing, so the cross never turns into a plus.
    blades.forEach((blade, i) => pose(blade, { x: .3 * x, y: .3 * y + .3 * hold,
      turn: (i ? -1 : 1) * (12 * snip - 14 * snap), cx: 20, cy: 19 }));
  };
};
