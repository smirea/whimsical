import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Hover weight that survives a click without flashing back to rest.
function looping(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// A decaying shiver for releases, zero at both ends of the click.
function ring(click: number, cycles: number) {
  return Math.sin(click * cycles * 2 * Math.PI) * (1 - ramp(click, 0, 1));
}

// A bar from (x1,y1) to (x2,y2) bowed sideways by b at its middle.
function bowed(x1: number, y1: number, x2: number, y2: number, bx: number, by: number) {
  return `M${x1} ${y1}Q${(x1 + x2) / 2 + 2 * bx} ${(y1 + y2) / 2 + 2 * by} ${x2} ${y2}`;
}

function box(node: SVGElement, cx: number, cy: number, w: number, h: number) {
  set(node, { x: cx - w / 2, y: cy - h / 2, width: w, height: h });
}

export const MarginLeft: Drawing = root => {
  const square = part(root, "rect", { x: 9, y: 9, width: 6, height: 6, rx: 1 });
  const wall = path(root, "M3 3v18");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // A toe creeps toward the wall, the wall flinches, she scurries back to arm's length.
    const toe = h * pulse(beat, 0, .45, 1.05);
    const shy = h * pulse(beat, .3, .6, 1.2);
    const back = h * pulse(beat, .95, 1.3, 2.1);
    // The wall springs back as she rocks onto the other toe, across the loop seam.
    const recoil = h * pulse((beat + .8) % 2.2, .02, .49, 1.08);
    const fidget = h * wave(t, 1.1, .3);
    const shove = free * pulse(click, 0, .1, .42);
    const fly = free * pulse(click, .05, .24, 1);
    const wobble = free * ring(click, 1.5);
    const reach = free * (-1.3 * near + .7 * x) - (4.7 + .25 * near) * hold;
    const dx = reach - 1.4 * toe + 1.5 * back + .3 * fidget + .55 * recoil + 2.6 * fly;
    const lean = free * (7 * near + 3 * x + 8 * toe - 8 * back - 12 * recoil) - 6 * wobble;
    const width = 6 - .9 * hold + .5 * fly;
    box(square, 12 + dx + (width - 6) / 2, 12 + .6 * y + .8 * fidget, width, 6 + .7 * hold - .3 * fly);
    pose(square, { turn: lean, cx: 15 + dx, cy: 9 });
    set(wall, { d: bowed(3, 3, 3, 21, -.25 * near - .9 * shy + 1.15 * recoil + .35 * hold + 1.5 * shove - .5 * wobble, 0) });
  };
};

export const MarginRight: Drawing = root => {
  const square = part(root, "rect", { x: 9, y: 9, width: 6, height: 6, rx: 1 });
  const quay = path(root, "M21 3v18");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // He drifts in on the swell, bumps the fenders and the quay ripples top to bottom.
    const drift = h * (ramp(beat, 0, .8) - ramp(beat, 1.1, 2.3));
    const bump = h * pulse(beat, .7, .85, 1.1);
    const along = ramp(beat, .8, 1.7);
    const ripple = h * pulse(beat, .8, 1, 1.9) * wave(t, .4);
    const swell = h * wave(t, 1.2, .07);
    const rebound = free * pulse(click, 0, .2, 1);
    const kick = free * pulse(click, 0, .08, .3);
    // The ripple travels: the top control leads, the bottom answers late.
    const top = .45 * near + .8 * bump + 1.2 * ripple * (1 - along) + .9 * hold + 1.1 * kick;
    const low = .45 * near + .5 * bump + 1.2 * ripple * along + .9 * hold + .8 * kick - .6 * free * ring(click, 2);
    // On contact the bow rides the bulge, even when a press catches the bump.
    const driftX = 1.1 * near + .7 * x + 2.2 * drift - 3.4 * rebound;
    const contact = hold + bump;
    const dx = driftX + contact * (4.5 + .55 * hold + .75 * (top + low) - driftX);
    const width = 6 - .9 * hold + .4 * kick;
    const bob = 1.25 * swell - .5 * kick;
    box(square, 12 + dx - (width - 6) / 2, 12 + .6 * y + bob, width, 6 + .6 * hold);
    pose(square, { turn: 8 * h * wave(t, 1.2, .3) - 8 * bump + 6 * rebound * free - 3 * free * near * x, cx: 12 + dx, cy: 12 + bob });
    set(quay, { d: `M21 3C${21 + 2 * top} 9 ${21 + 2 * low} 15 21 21` });
  };
};

export const MarginTop: Drawing = root => {
  const square = part(root, "rect", { x: 9, y: 9, width: 6, height: 6, rx: 1 });
  const beam = path(root, "M3 3h18");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    // She swings on her thread, twisting slightly as each arc turns round.
    const swing = h * wave(t, 2);
    const twist = h * wave(t, 1, .3);
    const bounce = free * pulse(click, 0, .18, .7);
    const settle = free * pulse(click, .5, .7, 1);
    const twang = free * ring(click, 3);
    const arc = -6 * x - 13 * swing + 4 * twang;
    const dy = .9 * near + .4 * y + 2.2 * hold - 2.6 * bounce + .7 * settle;
    box(square, 12, 12 + dy, 6 - .5 * hold, 6 + .5 * hold);
    pose(square, { turn: arc + 6 * twist, cx: 12, cy: 3.5 });
    // The beam dips where she hangs and tilts after her swing.
    const tilt = .6 * x + 1 * h * wave(t, 2, -.12);
    const sag = .35 * near + .9 * hold - .4 * bounce + .7 * twang + .25 * h * Math.abs(swing);
    set(beam, { d: `M3 ${3 + tilt}Q${12 - 3 * swing} ${3 + 2 * sag} 21 ${3 - tilt}` });
  };
};

export const MarginVertical: Drawing = root => {
  const square = part(root, "rect", { x: 9, y: 9, width: 6, height: 6, rx: 1 });
  const floor = path(root, "M3 21h18");
  const lid = path(root, "M3 3h18");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // The top slide lifts first, the bottom follows, he breathes in, then both come home and he sighs.
    const upper = h * pulse(beat, 0, .45, 1.5);
    const lower = h * pulse(beat, .2, .65, 1.75);
    const breath = h * pulse(beat, .3, .8, 1.9);
    const sigh = h * pulse(beat, 1.35, 1.75, 2.2);
    // Between breaths the slides keep a slow seesaw, so he is never quite still.
    const sway = h * wave(t, 1.1, .1);
    const pop = free * pulse(click, 0, .14, .5);
    const flutter = free * ring(click, 2.5);
    const tall = 6 + 1.8 * breath - .8 * sigh - 1.7 * hold + 1.6 * pop;
    box(square, 12 + .5 * x + .5 * sway, 12 + .4 * y, 6 - .5 * breath + .6 * sigh + .9 * hold - .6 * pop, tall);
    const part1 = .6 * near + .6 * upper, part2 = .6 * near + .6 * lower;
    set(lid, { d: bowed(3, 3 - .3 * part1 + .3 * flutter + .4 * sway, 21, 3 - .3 * part1 - .3 * flutter - .4 * sway, 0, -part1 + 1.6 * hold - .7 * pop + .5 * flutter - .3 * y) });
    set(floor, { d: bowed(3, 21 + .3 * part2 - .3 * flutter + .4 * sway, 21, 21 + .3 * part2 + .3 * flutter - .4 * sway, 0, part2 - 1.6 * hold + .7 * pop + .5 * flutter - .3 * y) });
  };
};

export const MegaphoneOff: Drawing = root => {
  const lip = path(root, "M11.636 6A13 13 0 0 0 19.4 3.2 1 1 0 0 1 21 4v11.344");
  const barrel = path(root, "M14.378 14.357A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h1");
  const seam = path(root, "M8 8v6");
  const grip = part(root, "g");
  path(grip, "M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14");
  const slash = path(root, "m2 2 20 20");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // Three silent heaves of news, then the slash coughs and the handle sags.
    const heave = h * (pulse(beat, 0, .2, .45) + pulse(beat, .4, .6, .85) + .8 * pulse(beat, .8, 1, 1.3));
    const cough = h * pulse(beat, 1.2, 1.4, 1.9);
    const droop = h * pulse(beat, 1.3, 1.75, 2.4);
    // Between cries he catches his breath, the horn sinking and the handle swinging loose.
    const pant = h * wave(t, 1.2, -.08);
    const swing = h * ramp(beat, 1.3, 1.6) * wave(t, .6);
    const hic = free * (pulse(click, .04, .14, .3) + .6 * pulse(click, .34, .44, .6));
    const twang = free * ring(click, 3.5);
    const lift = 2 * near + .35 * x - .45 * y + 1.55 * heave + .55 * pant - 1.15 * droop - 1.6 * hold + 1.65 * hic;
    const spread = 1.15 * heave - .8 * hold;
    const rim = 21 + spread - .6 * near + .4 * hic;
    set(lip, { d: `M11.636 6A13 13 0 0 0 ${rim - 1.6 - .35 * lift} ${3.2 - .55 * lift}a1 1 0 0 1 1.6 .8L${rim + .35 * lift} ${15.344 - lift + .5 * spread}` });
    pose(grip, { turn: 5 * near * x + 10 * droop + 7 * swing + 4 * hold - 6 * hic - 2 * lift - 5 * heave, cx: 8, cy: 14 });
    const shiver = .7 * cough * wave(t, .16) + 1.4 * twang;
    // The slash deflects by 2u(1-u) at each join. Keep the wedge open as the lip rises.
    const upper = .42 * shiver, lower = .472 * shiver;
    const heel = 8 - .55 * near - .55 * hic + .55 * Math.min(0, shiver);
    set(seam, { d: `M${8 + upper} ${8 - upper}L${heel} 14` });
    set(barrel, { d: `M${14.378 + lower} ${14.357 - lower}A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2H${6 + .32 * shiver}` });
    set(slash, { d: `M2 2Q${12 + shiver} ${12 - shiver} 22 22` });
  };
};

export const MessagesCircle: Drawing = root => {
  const small = path(root, "M19.95 10.05a7 7 0 0 1 1.412 7.872 1 1 0 0 0-.058.787l.675 2.089a1 1 0 0 1-1.236 1.168l-2.155-.631a1 1 0 0 0-.745.06 7 7 0 0 1-7.793-1.445");
  const big = path(root, "M2.696 12.708a1 1 0 0 0-.058-.785 7 7 0 1 1 3.518 3.473 1 1 0 0 0-.744-.061l-2.155.63a1 1 0 0 1-1.236-1.167z");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // She puffs up to make her point and he ducks away, then he bobs back with a word of his own.
    const swell = h * pulse(beat, 0, .4, 1.1);
    const duck = h * pulse(beat, .15, .55, 1.25);
    const retort = h * pulse(beat, 1.15, 1.45, 2);
    const wag = h * wave(t, .5);
    const pop = free * pulse(click, .04, .2, .75);
    const recoil = free * pulse(click, 0, .12, .45);
    const jiggle = free * ring(click, 2);
    const press = .5 * hold;
    pose(big, { x: .5 * x + press - .5 * recoil, y: .5 * y + press - .4 * recoil, turn: -4 * near * (1 + x) + 7 * wag - 5 * retort, sx: 1 + .1 * swell - .04 * hold - .03 * retort, sy: 1 + .1 * swell - .08 * hold - .03 * retort, cx: 9, cy: 9 });
    // He edges out toward the pointer and ducks toward his own far corner.
    const away = .6 * near + .9 * duck + 1 * pop - .2 * retort;
    pose(small, { x: .4 * x + away - press, y: .4 * y + away - press, turn: -6 * wag * (1 - duck) + 8 * jiggle + 6 * retort, sx: 1 - .1 * duck + .08 * retort - .04 * hold, sy: 1 - .1 * duck + .08 * retort - .08 * hold, cx: 19, cy: 19 });
  };
};

export const OctagonPause: Drawing = root => {
  const sign = part(root, "g");
  const left = path(sign, "M10 15V9");
  const right = path(sign, "M14 15V9");
  path(sign, "M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    // Paddles go up one after the other while the whole sign rocks back on its heel.
    const a = h * wave(t, 1), b = h * wave(t, 1, .5);
    const rock = h * wave(t, 2, .15);
    const clap = free * pulse(click, 0, .12, .32);
    const spread = free * pulse(click, .24, .42, .75);
    const shake = free * ring(click, 2);
    pose(sign, { x: .3 * x, y: .2 * y + .3 * hold, turn: -3 * near - 2 * x - 5 * rock - 3 * shake, sx: 1 - .04 * hold, cx: 12, cy: 21.5 });
    const rise = 1 * near - .4 * y;
    const gap = 2 + .9 * hold - .75 * clap + .6 * spread;
    const top = 9 - rise + .9 * hold - .5 * clap, low = 15 - rise - .9 * hold + .3 * clap;
    set(left, { d: `M${12 - gap + .3 * x} ${low - 1.2 * a}V${top - 1.2 * a}` });
    set(right, { d: `M${12 + gap + .3 * x} ${low - 1.2 * b}V${top - 1.2 * b}` });
  };
};

export const PackageQuestionMark: Drawing = root => {
  const crate = part(root, "g");
  path(crate, "M12 22V12l8.71-5");
  const edge = "V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2.33-1.332";
  const side = path(crate, "M21 10.342" + edge);
  path(crate, "M3.29 7 12 12");
  const flap = path(crate, "m7.5 4.27 9 5.15");
  const query = part(root, "g");
  const curl = path(query, "M19 18.5c.5-1 2-1 2-2.5a2 2 0 0 0-2-2 2.5 2.5 0 0 0-2 1");
  const dot = path(query, "M19 22h.01");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // The crate rattles, then the question mark leans over the lid to listen while the flap peeks up.
    // A small test shake leads into the big rattle across the loop seam.
    const rattle = h * (pulse(beat, 0, .15, .8) + .6 * pulse(beat, 1.9, 2.4, 2.41)) * wave(t, .2);
    const listen = h * pulse(beat, .55, 1, 1.9);
    const peek = h * pulse(beat, .9, 1.3, 2);
    const bob = h * wave(t, 1.2, .3);
    // He straightens with a start before the next shake.
    const startle = h * pulse(beat, 1.85, 2.1, 2.4);
    const spring = free * pulse(click, 0, .2, .6);
    const land = free * pulse(click, .45, .6, .85);
    const shiver = free * ring(click, 2.5);
    const tuck = 1.65 * spring + .65 * Math.max(0, shiver) + .85 * startle + .55 * Math.max(0, rattle);
    set(side, { d: `M21 ${10.342 - tuck}${edge}` });
    pose(crate, { x: .3 * x + .4 * rattle, y: .2 * y + .3 * hold, turn: 6 * rattle - 2.5 * bob - 1.5 * near * x + 2 * shiver, sx: 1 - .05 * hold, cx: 12, cy: 13 });
    pose(flap, { turn: -10 * peek - 6 * Math.abs(rattle) - 4 * peek * wave(t, .3) - 5 * near + 3 * hold, cx: 7.5, cy: 4.27 });
    pose(query, { x: .6 * x - .3 * listen + .5 * bob + .7 * spring, y: .4 * y + .5 * hold - 1.1 * spring + .3 * land - 1.2 * startle, turn: -9 * near - 7 * x - 14 * listen + 8 * listen * wave(t, .4) + 8 * bob + 10 * startle + 12 * shiver, cx: 19, cy: 21 });
    pose(curl, { sx: 1 + .15 * spring - .12 * hold, cx: 19, cy: 18.5 });
    pose(dot, { y: 1.2 * spring - .5 * land, cx: 19, cy: 22 });
  };
};

function chevron(cy: number, w: number, depth: number) {
  return `M${12 + w} ${cy}l${-w} ${depth}l${-w} ${-depth}`;
}

function panel(root: SVGGElement, chevronD: string) {
  return {
    frame: part(root, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2 }),
    floor: path(root, "M3 15h18"),
    arrow: path(root, chevronD),
  };
}

export const PanelBottomClose: Drawing = root => {
  const { frame, floor, arrow } = panel(root, "m15 8-3 3-3-3");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // She leans the arrow into the hatch, it drops and thuds, she peers down once more and climbs back.
    const push = h * pulse(beat, 0, .55, 1);
    const thud = h * pulse(beat, .45, .6, 1.05);
    const peer = h * pulse(beat, 1.15, 1.45, 1.95);
    // Satisfied, she hops back up the ladder before leaning in again.
    const climb = h * pulse(beat, 1.7, 1.95, 2.2);
    const sway = h * wave(t, 1.1, .2);
    const rebound = free * pulse(click, 0, .2, .65);
    const spring = free * ring(click, 2);
    const squat = .35 * near + .6 * push + .5 * thud + .4 * peer + .5 * hold;
    set(frame, { y: 3 + squat, height: 18 - squat });
    const cy = 8 + 1.1 * near + .3 * y + 2.3 * push + 1.3 * peer - 1.6 * climb + 2.9 * hold - 2.4 * rebound;
    set(arrow, { d: chevron(cy, 3 + .3 * push - .2 * rebound, 3 - .3 * push - .7 * hold + .5 * rebound) });
    pose(arrow, { x: .6 * x + .5 * sway, turn: 4 * x * near + 6 * sway, cx: 12, cy });
    const level = 15 + .4 * near + .6 * thud + .6 * push + 2.4 * hold - .8 * spring;
    set(floor, { d: bowed(3, level, 21, level, 0, .3 * near + .7 * push + .8 * thud + .5 * peer - .5 * climb - .5 * rebound) });
  };
};

export const PanelBottomOpen: Drawing = root => {
  const { frame, floor, arrow } = panel(root, "m9 10 3-3 3 3");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.9;
    // The drawer twitches, the arrow springs out first and the divider pops up behind it, then a little quiver.
    const crouch = h * pulse(beat, 0, .2, .4);
    const pop = h * pulse(beat, .2, .5, 1.1);
    const follow = h * pulse(beat, .3, .65, 1.3);
    const quiver = h * pulse(beat, 1.1, 1.3, 1.9) * wave(t, .19);
    // He lands too hard and bounces once more on the spring.
    const hop = h * pulse(beat, 1.15, 1.4, 1.75);
    const sway = h * wave(t, .95, .3);
    const vault = free * pulse(click, .03, .22, .6);
    const coil = free * pulse(click, 0, .06, .18);
    const settle = free * ring(click, 2);
    const stretch = .3 * near + .6 * pop + .8 * vault;
    set(frame, { y: 3 - stretch, height: 18 + stretch });
    const cy = 10 - .9 * near + .25 * y + .8 * crouch - 1.2 * pop - .8 * hop + 2.6 * hold - 1.9 * vault + .5 * coil;
    set(arrow, { d: chevron(cy, 3 + .4 * crouch + .4 * hold - .3 * vault, -3 + .7 * crouch + 1.1 * hold + .4 * vault + .5 * coil) });
    pose(arrow, { x: .6 * x + .4 * sway, turn: -4 * x * near - 5 * sway, cx: 12, cy });
    const level = 15 - .5 * near - 1.1 * follow + .6 * hold + .5 * crouch - 1.2 * free * pulse(click, .15, .35, .8) + .4 * settle;
    set(floor, { d: bowed(3, level, 21, level, 0, -.4 * near - .6 * follow + 1 * quiver + .4 * hop + .8 * hold - .5 * settle) });
  };
};
