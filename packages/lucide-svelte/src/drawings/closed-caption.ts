import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Hover weight that survives a click without flashing back to rest.
function looping(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// A caption letter: an arc around (cx, cy) whose mouth faces right.
// gape is the half-angle of the opening, 70.5 degrees at rest.
function letter(node: SVGPathElement, cx: number, cy: number, r: number, gape: number) {
  const a = gape * Math.PI / 180, dx = r * Math.cos(a), dy = r * Math.sin(a);
  set(node, { d: `M${cx + dx} ${cy - dy}A${r} ${r} 0 ${gape < 90 ? 1 : 0} 0 ${cx + dx} ${cy + dy}` });
}

export const ClosedCaption: Drawing = root => {
  const left = path(root, "M10 9.17a3 3 0 1 0 0 5.66");
  const right = path(root, "M17 9.17a3 3 0 1 0 0 5.66");
  const frame = part(root, "rect", { x: 2, y: 5, width: 20, height: 14, rx: 2 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.8;
    // The left letter hears each syllable, the right one mouths it half a beat later.
    const hearL = h * (pulse(beat, 0, .14, .4) + .85 * pulse(beat, .45, .58, .84) + pulse(beat, .9, 1.02, 1.2) + 1.1 * pulse(beat, 1.2, 1.32, 1.56));
    const hearR = h * (pulse(beat, .22, .36, .62) + .85 * pulse(beat, .67, .8, 1.06) + pulse(beat, 1.12, 1.24, 1.42) + 1.1 * pulse(beat, 1.42, 1.54, 1.79));
    const mumble = h * wave(t, .45);
    const sway = h * wave(t, .9, .1);
    const nod = h * (.8 * pulse(beat, .02, .2, .55) + .8 * pulse(beat, .9, 1.1, 1.5) + .25 * sway);
    const pop = free * pulse(click, 0, .13, .48);
    const popR = free * pulse(click, .05, .2, .56);
    const settle = free * pulse(click, .42, .66, 1);
    letter(left, 9 + .75 * x - .3 * nod - .45 * hold, 12 + .7 * y + .35 * nod, 3 + .35 * pop - .3 * hold,
      70.5 + 22 * near + 26 * hearL + 7 * mumble - 36 * hold + 32 * pop - 12 * settle);
    letter(right, 16 + .55 * x - .2 * nod + .45 * hold, 12 + .55 * y + .25 * nod, 3 + .35 * popR - .3 * hold,
      70.5 + 6 * near + 26 * hearR - 7 * mumble - 36 * hold + 32 * popR - 12 * settle);
    // The frame nods along and squeezes the pair while held.
    const lift = .55 * nod - .25 * near + .5 * hold - .45 * pop + .2 * settle;
    set(frame, { x: 2 + .25 * x + .3 * hold - .2 * pop, y: 5 + lift + .1 * y,
      width: 20 - .6 * hold + .4 * pop, height: 14 - .35 * nod - 1.1 * hold + .9 * pop });
  };
};

const CLOUD = "M3 20a5 5 0 1 1 8.9-4H13a3 3 0 0 1 2 5.24";

// A raindrop as a short stroke that can drip, shorten and splash sideways.
function drop(node: SVGPathElement, x: number, top: number, length: number, lean = 0) {
  set(node, { d: `M${x} ${top}l${lean} ${length}` });
}

export const CloudMoonRain: Drawing = root => {
  const back = path(root, "M11 20v2");
  const moon = path(root, "M18.376 14.512a6 6 0 0 0 3.461-4.127c.148-.625-.659-.97-1.248-.714a4 4 0 0 1-5.259-5.26c.255-.589-.09-1.395-.716-1.248a6 6 0 0 0-4.594 5.36");
  const cloud = path(root, CLOUD);
  const front = path(root, "M7 19v2");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // Two drips start, the moon hauls the cloud up over itself and rocks back to sleep.
    const dripA = h * (pulse(beat, 0, .26, .6) + pulse(beat, 1.2, 1.46, 1.8));
    const tailA = h * (pulse(beat, .12, .42, .72) + pulse(beat, 1.32, 1.62, 1.92));
    const dripB = h * (pulse(beat, .3, .56, .9) + pulse(beat, 1.5, 1.76, 2.1));
    const tailB = h * (pulse(beat, .42, .72, 1.02) + pulse(beat, 1.62, 1.92, 2.22));
    const tug = h * (pulse(beat, .2, .52, 1.25) + .8 * pulse(beat, 1.4, 1.72, 2.4));
    const rock = h * wave(t, .8, .1);
    const peek = near * (1 - .5 * h);
    const pop = free * pulse(click, 0, .14, .5);
    const splash = free * pulse(click, .04, .22, .62);
    const settle = free * pulse(click, .45, .7, 1);
    pose(cloud, { x: .4 * x, y: .35 * y - .9 * tug + 1.1 * hold - .4 * pop + .3 * settle,
      turn: -1.2 * tug + 1.5 * hold, sy: 1 - .05 * hold, cx: 9, cy: 21 });
    pose(moon, { x: .8 * x + .6 * peek + .5 * pop, y: .6 * y - 1.1 * peek - .3 * tug + .9 * hold - 1.9 * pop + .5 * settle,
      turn: -7 * peek + 8 * rock - 4 * tug + 10 * pop * wave(click, .5, .1) - 4 * hold, cx: 16, cy: 9 });
    const fall = .5 * x - .4 * tug + .9 * hold;
    drop(front, 7 + fall - .4 * splash, 19 + .3 * y + 1.4 * tailA - .6 * tug + .9 * hold + .7 * splash,
      2 + 1.7 * dripA - 1.4 * tailA - .9 * hold - .8 * splash, -.6 * splash);
    drop(back, 11 + fall + .4 * splash, 20 + .3 * y + 1.4 * tailB - .4 * tug + .7 * hold + .7 * splash,
      2 + 1.7 * dripB - 1.4 * tailB - .9 * hold - .8 * splash, .6 * splash);
  };
};

export const CloudRainWind: Drawing = root => {
  const cloud = path(root, "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242");
  const mid = path(root, "m9.2 22 3-7");
  const west = path(root, "m9 13-3 7");
  const east = path(root, "m17 13-3 7");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.7;
    // He hurries west in lurches and his rain leans harder, one line at a time.
    const lurch = h * (pulse(beat, 0, .14, .5) + .8 * pulse(beat, .85, .99, 1.35));
    const slantW = h * (pulse(beat, .06, .28, .7) + .7 * pulse(beat, .91, 1.13, 1.55));
    const slantM = h * (pulse(beat, .16, .38, .8) + .7 * pulse(beat, 1.01, 1.23, 1.65));
    const slantE = h * (pulse(beat, .26, .48, .9) + .7 * pulse(beat, 1.11, 1.33, 1.7) + .7 * pulse(beat, -.59, -.37, .05));
    const bob = h * wave(t, .425);
    const skid = free * pulse(click, 0, .13, .5);
    const swing = free * pulse(click, .03, .2, .9) * wave(click, .42, .25);
    const settle = free * pulse(click, .45, .68, 1);
    const lean = .7 * near;
    pose(cloud, { x: .45 * x - .5 * lean - 1.2 * lurch + .3 * hold - 1.8 * skid + .5 * settle,
      y: .4 * y + .3 * bob + .7 * hold - .3 * skid, turn: -4 * lean - 3 * lurch + 2 * hold + 6 * skid - 2 * settle, cx: 12, cy: 15 });
    const drift = .45 * x - .7 * lurch + .25 * hold - 1.1 * skid;
    const rain = (node: SVGPathElement, top: number, ty: number, slant: number, out = 0) => {
      // Pressure squashes the streaks along their own slant so neighbours never close up.
      // A swing stands the rain nearly upright and only leans back a little past rest.
      const squash = 1 - .38 * hold;
      const dx = (-3 - .9 * lean - 1.1 * slant + .6 * settle - .4 * x) * squash + 2.6 * Math.max(swing, .35 * swing);
      const dy = (7 - .6 * slant + .3 * y) * squash + .6 * skid;
      set(node, { d: `M${top + drift + out * slant} ${ty + .4 * y + .3 * bob + .6 * hold}l${dx} ${dy}` });
    };
    rain(mid, 12.2, 15, slantM);
    rain(west, 9, 13, slantW);
    // The trailing streak steps outward as it slants so it never crowds the middle one.
    rain(east, 17, 13, slantE, .9);
  };
};

export const CloudSunRain: Drawing = root => {
  const rays = [path(root, "M12 2v2"), path(root, "m4.93 4.93 1.41 1.41"), path(root, "M20 12h2"), path(root, "m19.07 4.93-1.41 1.41")];
  const angles = [-90, -135, 0, -45];
  const sun = path(root, "M15.947 12.65a4 4 0 0 0-5.925-4.128");
  const cloud = path(root, CLOUD);
  const back = path(root, "M11 20v2");
  const front = path(root, "M7 19v2");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // She fans her rays over the cloud's shoulder, flicking them one by one.
    const fan = h * wave(t, 2, -.05);
    const shrug = h * (pulse(beat, .55, .72, 1) + .6 * pulse(beat, 1.55, 1.72, 2));
    const patterA = h * pulse(t % .5, 0, .12, .3);
    const patterB = h * pulse((t + .25) % .5, 0, .12, .3);
    const tuck = hold;
    const burst = free * pulse(click, 0, .12, .5);
    const skip = free * pulse(click, .08, .26, .64);
    const settle = free * pulse(click, .45, .7, 1);
    const sx = 12 + .35 * x, sy = 12 + .35 * y;
    pose(sun, { x: .35 * x, y: .35 * y });
    // Flicks run around the fan from the far side toward the cloud.
    const order = [1, 0, 3, 2];
    rays.forEach((ray, i) => {
      const k = order[i];
      const flick = h * pulse((t + 2 - .2 * k) % 2, 0, .14, .42) + h * .7 * pulse((t + 2 - .2 * k) % 2, 1, 1.14, 1.42);
      const spread = (k - 1.5) * (5 * near + 6 * burst - 4 * tuck);
      const a = (angles[i] + spread + 14 * fan + 8 * x * (1 - .3 * h) - 6 * y * (k - 1.5) / 1.5 * (1 - .3 * h)) * Math.PI / 180;
      const inner = 8 + .3 * near + .4 * flick - 1.4 * tuck + .7 * burst - .2 * settle;
      const outer = 10 + .7 * near + 1.4 * flick - 2.1 * tuck + 1.6 * burst - .3 * settle;
      const c = Math.cos(a), s = Math.sin(a);
      set(ray, { d: `M${sx + inner * c} ${sy + inner * s}L${sx + outer * c} ${sy + outer * s}` });
    });
    pose(cloud, { x: .3 * x, y: .3 * y - 1 * shrug + .9 * hold - .4 * skip, turn: 3 * shrug - 1.5 * skip, sy: 1 - .04 * hold, cx: 9, cy: 21 });
    const hop = -1.2 * skip;
    drop(front, 7 + .4 * x + .7 * skip - .2 * shrug, 19 + .3 * y + .5 * patterA - .7 * shrug + .9 * hold + hop,
      2 + .5 * patterA - .8 * hold, .6 * patterA + .2 * skip);
    drop(back, 11 + .4 * x + .7 * skip - .1 * shrug, 20 + .3 * y + .5 * patterB - .5 * shrug + .7 * hold + hop,
      2 + .5 * patterB - .8 * hold, .6 * patterB + .2 * skip);
  };
};

// Bezier parameter where the diagonal stream meets the lower band's top edge.
const MEET = (() => {
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2, u = 1 - m;
    const px = 21 * u * u * u + 39 * u * u * m + 39 * u * m * m + 3 * m * m * m;
    if (px > 12.02) lo = m; else hi = m;
  }
  const u = 1 - lo;
  return u * u * u + 3 * u * u * lo;
})();

export const DiagramSankey: Drawing = root => {
  const diagonal = path(root, "");
  const lower = path(root, "");
  const upper = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // He splits the flow, then lets the lower channel past the bakery take the bigger share.
    const ripple = h * wave(t, .55);
    const fork = h * (pulse(beat, .1, .5, 1.1) + .8 * pulse(beat, 1.1, 1.4, 1.75));
    const gulp = h * pulse(beat, 1.7, 1.95, 2.2);
    const flickU = h * pulse(beat, .4, .55, .85) + h * .8 * pulse(beat, 1.45, 1.6, 1.9);
    const flickL = h * pulse(beat, .6, .75, 1.05) + h * .8 * pulse(beat, 1.65, 1.8, 2.1);
    const gush = free * pulse(click, 0, .14, .55);
    const curl = free * pulse(click, .15, .38, .95) * wave(click, .5, .1);
    const squeeze = 1.4 * hold - .6 * gush + .9 * gulp;
    const d1 = -.9 * near - .3 * y - 1.5 * fork - .6 * flickU + .4 * hold - 1.2 * gush + .7 * curl;
    const dL = .4 * near + .3 * y + .8 * fork - .4 * flickL - .3 * hold + .5 * gush - .4 * curl;
    const w = 1.3 * near + .5 * fork + .7 * flickL - .4 * hold + 1.1 * gush;
    const e = .3 * x + .8 * flickU + 1.2 * gush - .4 * hold;
    const r = 1.2 * ripple;
    // The diagonal ends on the lower band's top edge and rides it as that edge moves.
    const meet = dL * MEET;
    set(diagonal, { d: `M21 ${12 + dL}C18.466 ${12 + dL} 16.942 ${11.508 + .8 * dL} 15.907 ${10.92 + .5 * dL}
      C14.842 ${10.314 + .35 * dL} 14.084 ${9.495 + .15 * dL} 13.171 8.4C12.321 7.38 11.201 5.928 9.614 4.843
      C7.914 3.68 5.814 3 3 3a1 1 0 0 0-1 1v${3 - squeeze}a1 1 0 0 0 1 1
      C4.935 ${8 - squeeze} 6.023 ${8.444 - squeeze + r} 6.792 ${8.97 - .8 * squeeze + r}
      C7.673 ${9.572 - .6 * squeeze + r} 8.304 ${10.37 - .45 * squeeze - r} 9.329 ${11.6 - .3 * squeeze - .5 * r}
      C10.029 ${12.44 - .15 * squeeze} 10.877 ${13.427 + .5 * meet} 12.02 ${14.318 + meet}` });
    set(lower, { d: `M3 16a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1C${13 + .5 * r} ${21 + .6 * r} 13 ${17 + dL + w - .6 * r} 21 ${17 + dL + w}
      a1 1 0 0 0 1-1v${-3 - w}a1 1 0 0 0-1-1C13 ${12 + dL} 13 16 3 16` });
    set(upper, { d: `M3 3C9 ${3 - .5 * r} 15 ${3 + d1 + .5 * r} ${21 + e} ${3 + d1}a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1
      C${17 + .5 * e} ${8 + d1 + .5 * r} 15 8 12.964 8` });
  };
};

export const EighthNote: Drawing = root => {
  const stem = path(root, "m19 6-5.2-3.9a.5.5 0 0 0-.8.4V18");
  const head = part(root, "ellipse", { cx: 9, cy: 18, rx: 4, ry: 4 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    // He sways with the tune and the knitted scarf streams behind him.
    const sway = h * wave(t, 1.8);
    const lean = h * wave(t, 1.8, -.08);
    const flutter = h * wave(t, .45);
    const curlBeat = h * wave(t, .45, .25);
    const snap = free * pulse(click, 0, .11, .42);
    const whip = free * pulse(click, .05, .2, .9) * wave(click, .38, .25);
    const hop = free * pulse(click, .02, .2, .55);
    const settle = free * pulse(click, .45, .7, 1);
    const ry = 4 - .9 * hold + .3 * hop - .2 * settle;
    const rx = 4 + .6 * hold - .2 * hop + .15 * settle;
    const cx = 9 + .5 * x + .8 * sway, cy = 22 - ry + .35 * y - 1.4 * hop;
    set(head, { cx, cy, rx, ry });
    const tilt = (3 * x + 5 * lean - 2 * hold + 3 * settle) * Math.PI / 180;
    const length = 15.5 + .4 * near - 1.4 * hold + .8 * hop;
    const bx = cx + rx, by = cy;
    const sx = bx + length * Math.sin(tilt), sy = by - length * Math.cos(tilt);
    // The stem bows under pressure like a knee.
    const bow = 1.8 * hold - .5 * hop;
    const mx = (bx + sx) / 2 + bow * Math.cos(tilt), my = (by + sy) / 2 + bow * Math.sin(tilt);
    const flag = tilt + (-18 * near * (1 - .4 * h) + 14 * flutter - 6 * h + 10 * hold + 28 * snap - 16 * whip - 6 * y) * Math.PI / 180;
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const kx = sx + .8 * c + .4 * s, ky = sy + .8 * s - .4 * c;
    const fx = 5.2 + .4 * near + .5 * h - .6 * hold + .5 * snap, fy = 3.9;
    const tx = kx + fx * Math.cos(flag) - fy * Math.sin(flag), ty = ky + fx * Math.sin(flag) + fy * Math.cos(flag);
    const curl = 1.2 * curlBeat + .5 * hold - 1.1 * whip;
    set(stem, { d: `M${tx} ${ty}Q${(tx + kx) / 2 + curl * .6} ${(ty + ky) / 2 - curl * .8} ${kx} ${ky}
      A.5 .5 0 0 0 ${sx} ${sy}Q${mx} ${my} ${bx} ${by}` });
  };
};

export const EighthNotes: Drawing = root => {
  const beam = path(root, "M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19");
  const front = part(root, "circle", { cx: 18, cy: 16, r: 3 });
  const back = part(root, "circle", { cx: 6, cy: 19, r: 3 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.6;
    // The front sister pedals, the back one just rides each bump and the beam creaks.
    const pedal = h * (pulse(beat, 0, .2, .5) + pulse(beat, .8, 1, 1.3));
    const ride = h * (pulse(beat, .35, .58, .85) + pulse(beat, 1.15, 1.38, 1.65) + pulse(beat, -.45, -.22, .05));
    const saw = h * wave(t, .8, .15);
    const creak = h * (pulse(beat, .2, .3, .55) + pulse(beat, 1, 1.1, 1.35)) * wave(t, .1);
    const tilt = 1.2 * near + .5 * x;
    const pop = free * pulse(click, 0, .12, .4);
    const late = free * pulse(click, .16, .36, .72);
    const settle = free * pulse(click, .55, .76, 1);
    const fy = 16 + .15 * y - .9 * near - 1.5 * pedal + 1.2 * hold - 2.2 * late + .4 * settle;
    const by = 19 + .15 * y - .3 * near - 1.3 * ride + 1.1 * hold - 1.1 * pop + .3 * settle;
    const fx = 18 + .4 * x - .2 * pedal, bx = 6 + .4 * x + .15 * ride;
    set(front, { cx: fx, cy: fy });
    set(back, { cx: bx, cy: by });
    const rT = 3 + .3 * y - tilt - .9 * saw + .3 * creak + .5 * hold - .8 * late - .4 * pop;
    const lT = 5.917 + .3 * y + .4 * tilt + .9 * saw - .3 * creak + .5 * hold - .7 * pop + .2 * late;
    const rx = 21 + .3 * x, lx = 9 + .3 * x;
    set(beam, { d: `M${fx + 3} ${fy}L${rx} ${rT}A1 1 0 0 0 ${rx - 1.28} ${rT - .96}L${lx + .72} ${lT - .96}A1 1 0 0 0 ${lx} ${lT}L${bx + 3} ${by}` });
  };
};

export const ExclamationMark: Drawing = root => {
  const stem = path(root, "M12 15V4");
  const dot = path(root, "M12 20h.01");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.5;
    // He stretches tall to keep watch while the lost dot bounces just out of reach.
    const bounce = h * (pulse(beat, 0, .2, .42) + .7 * pulse(beat, .42, .58, .76) + .45 * pulse(beat, .76, .88, 1));
    const stretch = h * (pulse(beat, .05, .3, .7) + .6 * pulse(beat, .8, 1.1, 1.5));
    const shudder = h * pulse(beat, .2, .5, 1.45) * wave(t, .12);
    const roll = h * wave(t, .75, .1);
    const rico = free * pulse(click, 0, .1, .34);
    const rico2 = free * pulse(click, .3, .42, .62);
    const side = free * (pulse(click, 0, .14, .5) - .6 * pulse(click, .35, .55, .9));
    const jolt = free * pulse(click, 0, .12, .45);
    const settle = free * pulse(click, .5, .72, 1);
    const stray = .7 * near + 1.2 * x;
    const dx = 12 + stray + .8 * roll + 1.6 * side, dy = 20 + .7 * y + .3 * near - 1.1 * bounce + .3 * hold - 1.3 * rico - .6 * rico2;
    const squash = .01 + .9 * hold + .6 * rico * (1 - .5 * rico);
    set(dot, { d: `M${dx - squash / 2} ${dy}h${squash}` });
    // The stem leans to keep its foot over the dot.
    const top = 4 + .5 * y - .5 * near - 1.4 * stretch + 1.3 * hold - 2 * jolt + .5 * settle;
    const foot = 15 + .4 * y + .3 * stretch - .3 * bounce + 1.7 * hold - 1.4 * jolt + .3 * settle;
    const tx = 12 + .3 * x + .6 * shudder - .2 * stray, fx = 12 + .55 * stray + .3 * roll + .5 * side;
    set(stem, { d: `M${fx} ${foot}L${tx} ${top}` });
  };
};

// A triangular pennant on a pole. side is -1 for a westward tip and 1 for east.
function pennant(root: SVGGElement, side: number) {
  const cloth = path(root, side < 0 ? "M18 22V2.8a.8.8 0 0 0-1.17-.71L5.45 7.78a.8.8 0 0 0 0 1.44L18 15.5" : "M6 22V2.8a.8.8 0 0 1 1.17-.71l11.38 5.69a.8.8 0 0 1 0 1.44L6 15.5");
  const pole = 12 - 6 * side, sweep = side < 0 ? 0 : 1;
  // base and top move the pole, lean tips it, tip moves the point and bend waves the edges.
  return (base: number, top: number, lean: number, tipX: number, tipY: number, near: number, far: number) => {
    const at = (y: number) => pole + lean * (base - y) / (base - 2.8);
    const px = at(top), lowY = top + 12.7 * (base - top) / 19.2, lx = at(lowY);
    const cx = px + 1.17 * side, cy = top - .71;
    const ux = pole + side * 12.55 + tipX * side, uy = 7.78 + tipY;
    const third = (a: number, b: number, k: number) => a + (b - a) * k;
    set(cloth, { d: `M${pole} ${base}L${px} ${top}A.8 .8 0 0 ${sweep} ${cx} ${cy}
      C${third(cx, ux, 1 / 3)} ${third(cy, uy, 1 / 3) + near} ${third(cx, ux, 2 / 3)} ${third(cy, uy, 2 / 3) + far} ${ux} ${uy}
      a.8 .8 0 0 ${sweep} 0 1.44
      C${third(ux, lx, 1 / 3)} ${third(uy + 1.44, lowY, 1 / 3) + far} ${third(ux, lx, 2 / 3)} ${third(uy + 1.44, lowY, 2 / 3) + near} ${lx} ${lowY}` });
  };
}

export const FlagTriangleLeft: Drawing = root => {
  const draw = pennant(root, -1);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const calm = 1 - hold;
    // She waves west in long ripples toward the window the boats went past.
    const rippleA = h * calm * wave(t, .9);
    const rippleB = h * calm * wave(t, .9, -.22);
    const curl = h * calm * wave(t, 1.8, -.2);
    const counter = h * wave(t, .9, .2);
    const crack = free * pulse(click, 0, .1, .7);
    const whipA = crack * wave(click, .28, .1);
    const whipB = crack * wave(click, .28, -.1);
    const snap = free * pulse(click, .02, .12, .4);
    const settle = free * pulse(click, .5, .74, 1);
    const droop = 1.9 * near * (1 - .6 * h);
    draw(22, 2.8 + .3 * y - .2 * near + .5 * hold, .5 * x - .7 * counter + .7 * hold - .5 * snap,
      -.5 * x - .8 * near + 1.4 * hold + 1.5 * snap - .4 * settle,
      .6 * y + droop + 1.6 * curl - .3 * hold - 1.6 * snap + 1.1 * whipB + .5 * settle,
      1.6 * rippleA + 1.2 * whipA, 2 * rippleB - 1.4 * whipB);
  };
};

export const FlagTriangleRight: Drawing = root => {
  const draw = pennant(root, 1);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.9;
    // He hoists the pole, rams it home with a grunt, stiffens, then sags until the next claim.
    const hoist = 1.3 * h * (ramp(beat, .05, .55) - ramp(beat, .55, .66));
    const thud = h * pulse(beat, .58, .66, .86);
    const stiff = h * pulse(beat, .6, .72, 1.05);
    const sag = h * (pulse(beat, .85, 1.35, 1.9) + pulse(beat, -1.05, -.55, 0) + .5 * pulse(beat, 0, .1, .55));
    const shiver = h * pulse(beat, .6, .7, 1.3) * wave(t, .14);
    const wobble = h * pulse(beat, .8, 1.3, 1.9) * wave(t, .475);
    const proud = free * pulse(click, 0, .13, .5);
    const settle = free * pulse(click, .45, .7, 1);
    const lift = 1.1 * near + 1.4 * hoist - .5 * thud + 1.3 * proud - .3 * settle;
    const sink = 1.8 * hold;
    // The foot leaves the ground only on the hoist, so every thud lands back at 22.
    const foot = .9 * near * (1 - h) + 1.4 * hoist - .3 * thud + .6 * proud;
    draw(22 - foot + .2 * y * (1 - h), 2.8 - lift + sink + .4 * y + .4 * thud, .5 * x + .35 * shiver,
      .3 * x + .9 * stiff - .7 * sag - 1 * hold + 1.3 * proud - .3 * settle,
      -lift + sink + .5 * y - .9 * stiff + 1.5 * sag + .7 * wobble + .6 * hold - 1.6 * proud + .6 * settle,
      .6 * sag + .3 * hold - .4 * stiff, .9 * sag + .4 * hold - .6 * stiff);
  };
};
