import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;

// Hover play hands over to the reply and returns late, so click 0 paints the same pose as click 1.
function cue({ near, over, hold, click }: Pose) {
  const go = 1 - hold;
  const live = over * (carryHover(hold, click) + go * ramp(click, .4, 1));
  const look = go * (1 - .55 * over);
  return { go, live, look, lean: near * look };
}

// An envelope flap from hinge height to point depth. The rounded point flips smoothly when the flap opens above its hinge.
function flap(node: SVGElement, hinge: number, apex: number, mid = 12, half = 1.03, sag = .296) {
  const s = sag * Math.max(-1, Math.min(1, (apex - hinge) / 3));
  set(node, { d: `M22 ${f(hinge)}L${f(mid + half)} ${f(apex)}Q${mid} ${f(apex + 2 * s)} ${f(mid - half)} ${f(apex)}L2 ${f(hinge)}` });
}

// A beat that may run past the loop seam and finish at the start of the next lap.
const cyc = (beat: number, P: number, a: number, b: number, c: number) => pulse(beat, a, b, c) + pulse(beat + P, a, b, c);

// Approach a limit with matching slope, so a bounded extreme eases in instead of parking.
function soft(v: number, knee: number, floor: number) {
  const room = knee - floor;
  return (v - knee) * room >= 0 ? v : knee - room * Math.tanh((knee - v) / room);
}

const dir = (deg: number) => [Math.sin(deg * Math.PI / 180), -Math.cos(deg * Math.PI / 180)];

// The minute hand whips round once, the hour hand drags after it, the flap lines tap like boots.
export const MailClock: Drawing = root => {
  const body = part(root, "g");
  path(body, "M22 9.516V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4.512");
  const stub = path(body, "");
  const wing = path(body, "");
  const watch = part(root, "g");
  const ring = part(watch, "circle", { cx: 17, cy: 17 });
  const hands = path(watch, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.8, beat = t % P, u = beat / P;
    // Hands blend as vectors, so an interrupted sweep folds through the pivot instead of spinning backwards.
    const sweep = 360 * (u - .11 * Math.sin(2 * Math.PI * u));
    const spin = 360 * ramp(click, 0, .44), spinH = 360 * ramp(click, .08, .62);
    const creep = live * (.5 - .5 * Math.cos(2 * Math.PI * (u - .24)));
    const m0 = dir(34 * x * look + 22 * lean), h0 = dir(122 - 26 * lean + 20 * y * look);
    const mSweep = dir(sweep), mSpin = dir(spin), hCreep = dir(122 + 70 * creep), hSpin = dir(122 + spinH);
    const up = [0, -1], hr = dir(122);
    const lm = 1.7 + .9 * live + .5 * go * pulse(click, 0, .2, .6) - .2 * hold;
    const lh = 1.18 + .3 * live;
    const mv = [0, 1].map(i => m0[i] + live * (mSweep[i] - up[i]) + go * (mSpin[i] - up[i]) + hold * (up[i] - m0[i]));
    const hv = [0, 1].map(i => h0[i] + (hCreep[i] - hr[i]) + go * (hSpin[i] - hr[i]) + hold * (up[i] - h0[i]));
    const jx = 17, jy = 17.2;
    const bounce = go * (pulse(click, .04, .2, .42) - .45 * pulse(click, .4, .58, .8));
    const r = 5 - .55 * hold + .75 * bounce;
    // Blended vectors can outgrow a hand, so cap the drawn length to leave daylight inside the rim.
    const cap = r - 2.77;
    const fit = (v: number[], l: number) => {
      const m = Math.hypot(v[0], v[1]) || 1, len = soft(l * m, cap - .5, cap);
      return [len * v[0] / m, len * v[1] / m];
    };
    const mh = fit(mv, lm), hh = fit(hv, lh);
    set(hands, { d: `M${f(jx + mh[0])} ${f(jy + mh[1])}L${jx} ${jy}l${f(hh[0])} ${f(hh[1])}` });
    set(ring, { r });
    pose(watch, { cx: 17, cy: 17, x: .75 * x * look - .4 * hold, y: .7 * y * look - .4 * hold + .3 * bounce + .45 * live * wave(t, P / 3, .3),
      turn: 9 * x * look + 8 * live * wave(t, P / 2, .1) });
    // Two boots tapping in turn.
    const tapL = live * (cyc(beat, P, 0, .12, .32) + cyc(beat, P, .9, 1.02, 1.22));
    const tapR = live * (cyc(beat, P, .45, .57, .77) + cyc(beat, P, 1.35, 1.47, 1.67));
    const press = .6 * hold;
    set(wing, { d: `M${f(9.62)} ${f(11.848 + 1.5 * tapL + press - .4 * bounce)}L2 7` });
    set(stub, { d: `M22 7L${f(19.756 + .65 * tapR)} ${f(8.43 + 1.1 * tapR + .4 * press - .4 * bounce)}` });
    pose(body, { x: .45 * x * look, y: .45 * y * look + .3 * hold, turn: -1.5 * x * look + 2.6 * (tapL - tapR) });
  };
};

// The dash takes the long walk out and comes home thin. Only then does the flap nod.
export const MailMinus: Drawing = root => {
  const body = part(root, "g");
  path(body, "M22 15V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8");
  const lid = path(body, "");
  const dash = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.4, beat = t % P;
    const drift = live * (cyc(beat, P, 0, .72, 1.44) - .2 * cyc(beat, P, 1.3, 1.55, 1.85));
    const nod = live * (cyc(beat, P, .95, 1.6, 2.55) + .35 * cyc(beat, P, .3, .55, .85));
    const bob = live * wave(t, P / 4, .1);
    const slip = go * (ramp(click, .02, .3) - ramp(click, .34, .86));
    const lift = go * (pulse(click, .12, .36, .64) - .35 * pulse(click, .6, .76, .95));
    const left = 16 + .9 * lean + 3 * drift - 1 * hold + 3.8 * slip;
    const right = 22 + .3 * lean + .8 * drift - 1.2 * hold + 1.4 * slip;
    set(dash, { d: `M${f(left)} 19H${f(right)}` });
    pose(dash, { x: .8 * x * look, y: .7 * y * look + .5 * drift + .35 * bob - .4 * hold });
    flap(lid, 7 + .5 * hold - .3 * lift, 12.7 + 2.1 * nod + 1.4 * hold - 2.6 * lift + .3 * bob, 12, 1.03, .296);
    pose(body, { cx: 12, cy: 20, x: .5 * x * look, y: .5 * y * look + .4 * nod, turn: -3.4 * nod + 1.4 * x * look + 1.2 * bob,
      sx: 1, sy: 1 - .06 * hold + .02 * lift });
  };
};

// The flap gapes like a greedy mouth. The plus below keeps waving the next postcard in.
export const MailPlus: Drawing = root => {
  const body = part(root, "g");
  path(body, "M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8");
  const lid = path(body, "");
  const plus = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.7, beat = t % P;
    const pop = live * pulse(beat, .02, .3, .82) + go * pulse(click, .2, .36, .62);
    const swell = live * pulse(beat, .14, .44, 1.02);
    const gulp = go * pulse(click, .6, .72, .9);
    // The upright swings like a waving hand while the crossbar stays level, so it never reads as a cross.
    const waving = live * wave(t, P / 3, -.05) * (.55 + .45 * cyc(beat, P, .7, 1.1, 1.75));
    const hello = .9 * x * look + .5 * lean;
    const jump = go * (pulse(click, 0, .17, .44) + .3 * pulse(click, .44, .56, .72));
    const arm = 3 - .55 * hold + .25 * jump;
    const lift = .7 * lean + .7 * live * (1 + wave(t, P / 3, .2)) / 2 + 1.1 * live * cyc(beat, P, 1.1, 1.32, 1.62) + 1.15 * hold + 3.2 * jump - .75 * y * look;
    // Keep the waving top clear of the end of the envelope's right edge at (22, 13), however high it rises.
    const reach = 1.5 * waving + hello, drift = .6 * x * look + .25 * waving;
    const above = Math.max(0, 19 - arm - lift - 13), limit = 3 - Math.sqrt(Math.max(0, 7.84 - above * above));
    const swing = soft(reach + drift, limit - .5, limit) - drift;
    set(plus, { d: `M${f(19 + swing)} ${f(19 - arm)}L${f(19 - .35 * swing)} ${f(19 + arm)}M${f(19 - arm)} 19h${f(2 * arm)}` });
    pose(plus, { cx: 19, cy: 19, turn: 4 * x * look, x: .6 * x * look + .25 * waving - 1.15 * hold, y: -lift });
    // The gaping flap swings up from lowered hinges into an open beak, staying clear below the rim.
    flap(lid, 7 + .3 * hold + 3.4 * pop, soft(12.7 - 10 * pop + 1 * hold + .8 * gulp, 8.8, 7.8));
    pose(body, { cx: 12, cy: 12, x: .5 * x * look, y: .5 * y * look + .4 * hold - .5 * live * wave(t, P / 2, .4), sx: 1 + .06 * swell, sy: 1 + .05 * swell - .05 * hold,
      turn: -1.2 * x * look - 1.6 * waving });
  };
};

// The monocle crawls up the flap and back, its string dangling behind. The flap point flinches as it passes.
export const MailSearch: Drawing = root => {
  const body = part(root, "g");
  const edge = path(body, "");
  const lid = path(body, "");
  // Lucide draws the lens twice, which darkens its antialiasing. Keep both.
  const glass = part(root, "circle");
  const rim = path(root, "");
  const handle = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    // Out along the flap, home again, then a squint at whoever is watching.
    const sweep = live * cyc(beat, P, 0, .7, 1.45);
    const swing = live * (cyc(beat, P, .05, .4, .8) - cyc(beat, P, .75, 1.1, 1.5) + cyc(beat, P, 1.42, 1.66, 1.92) - cyc(beat, P, 1.82, 2.04, 2.32));
    const sniff = live * cyc(beat, P, .35, .85, 1.5);
    const squint = live * (cyc(beat, P, 1.4, 1.62, 1.86) + cyc(beat, P, 1.86, 2.06, 2.36));
    const sniffs = live * (cyc(beat, P, .02, .16, .32) + cyc(beat, P, .3, .44, .6) + cyc(beat, P, .58, .72, .9));
    const hop = go * (pulse(click, 0, .15, .4) + .25 * pulse(click, .4, .52, .68));
    const wag = go * (pulse(click, .1, .24, .4) - pulse(click, .36, .52, .7) + .45 * pulse(click, .66, .8, .96));
    const cx = 18 + .95 * x * look - .4 * lean - 3.3 * sweep - .5 * hold + .9 * squint;
    const cy = 18 + .85 * y * look - .3 * lean - 1.6 * sweep - .5 * hold - 2.2 * hop - 1.3 * squint;
    const r = 3 + .55 * hold + .15 * hop - .55 * squint;
    set(glass, { cx, cy, r });
    set(rim, { d: `M${f(cx)} ${f(cy + r)}a${f(r)} ${f(r)} 0 1 0 0-${f(2 * r)} ${f(r)} ${f(r)} 0 0 0 0 ${f(2 * r)}` });
    const a = (45 + 13 * x * look - 13 * y * look - 26 * swing + 34 * wag) * Math.PI / 180;
    const from = r + .54, to = r + 2.66 - .5 * hold;
    set(handle, { d: `M${f(cx + to * Math.cos(a))} ${f(cy + to * Math.sin(a))}L${f(cx + from * Math.cos(a))} ${f(cy + from * Math.sin(a))}` });
    flap(lid, 7, 12.7 - 1.7 * sniff - 1.35 * sweep - .45 * hold - 1.55 * hop, 12, 1.03, .296);
    // The bottom stroke draws back from the passing lens, keeping a sliver of daylight.
    const bx = .45 * x * look - .4 * sweep, by = .45 * y * look + .3 * hold - .55 * sniffs;
    const gap = r + 2.7, dy = 20 - (cy - by), reachX = cx - bx - Math.sqrt(Math.max(0, gap * gap - dy * dy));
    const end = Math.max(5, Math.min(11.5, reachX));
    set(edge, { d: `M22 ${f(12.5 - 1.25 * hop - .7 * squint)}V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h${f(end - 4)}` });
    pose(body, { cx: 12, cy: 20, x: bx, y: by, turn: -1.3 * x * look + 2.2 * sniff - 1.5 * squint,
      sx: 1, sy: 1 + .03 * sniffs });
  };
};

const DART = "M21.317 14.035a.5.5 0 0 1 .649.647l-2.75 7a.5.5 0 0 1-.928.01l-1.012-2.428a1 1 0 0 0-.54-.54l-2.427-1.008a.5.5 0 0 1 .008-.927z";

// Every throw starts with a draw back to the corner. The flap catches the draught a moment later.
export const MailSend: Drawing = root => {
  const body = part(root, "g");
  const edge = path(body, "");
  const lid = path(body, "");
  const dart = path(root, DART);
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.9, beat = t % P;
    // The next draw back starts while the last glide is still coming home.
    const back = live * cyc(beat, P, 1.62, 2.05, 2.4);
    const glide = live * cyc(beat, P, .42, .9, 1.8);
    const wake = live * cyc(beat, P, .66, 1.02, 1.5);
    const flutter = live * wave(t, P / 4, .15);
    const shot = go * (ramp(click, 0, .2) - ramp(click, .42, .88));
    const recoil = go * (pulse(click, .02, .14, .46) - .3 * pulse(click, .42, .6, .82));
    const along = 1.7 * glide - 1.5 * back - 1.5 * hold + 3.2 * shot;
    set(edge, { d: `M22 ${f(10 - Math.max(0, along))}V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h${f(6.93 + Math.min(0, along))}` });
    const gx = Math.max(-1, Math.min(1, x * look)), gy = Math.max(-1, Math.min(1, y * look));
    pose(dart, { cx: 18.4, cy: 18.4, x: along + .8 * gx + .3 * lean, y: -along + .8 * gy - .3 * lean + .5 * hold + .45 * live * wave(t, P / 3, .25),
      turn: -12 * lean - 9 * back + 7 * glide - 14 * hold + 10 * shot + 6 * live * wave(t, P / 2, .32), sx: 1 - .45 * shot - .07 * hold });
    flap(lid, 7 + .5 * flutter, 12.7 - 2.4 * wake + .9 * flutter + .6 * hold - 1.8 * recoil, 12, 1.03, .286);
    pose(body, { cx: 12, cy: 20, x: .45 * x * look - .9 * recoil - .5 * back + .3 * glide, y: .45 * y * look + .5 * recoil,
      turn: -1.2 * x * look - 3 * recoil - 2.4 * back + 2 * glide });
  };
};

// The cross shakes no with its whole head. The flap sulks, then peeks to see who minds.
export const MailX: Drawing = root => {
  const body = part(root, "g");
  path(body, "M22 12.532V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8.792");
  const lid = path(body, "");
  const cross = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2, beat = t % P;
    const shake = live * wave(t, P / 4) * (.5 + .5 * cyc(beat, P, 1.5, 2.05, 3.05));
    const sink = live * pulse(beat, .7, 1.02, 1.36);
    const peek = live * pulse(beat, 1.24, 1.55, 1.98);
    const fling = go * pulse(click, 0, .16, .44);
    const snap = go * (pulse(click, .36, .46, .58) - .5 * pulse(click, .56, .66, .8) + .25 * pulse(click, .78, .86, .96));
    const w = 2.5 - .4 * lean + .4 * hold + 1.1 * fling, h = 2.5 - .4 * lean + .4 * hold - .6 * fling;
    const sx = 1 - .42 * shake * shake;
    const cx = 19 + .8 * x * look + 1.3 * shake + .5 * snap, cy = 19 + .8 * y * look + .9 * hold - .4 * fling;
    set(cross, { d: `M${f(cx - w * sx)} ${f(cy - h)}L${f(cx + w * sx)} ${f(cy + h)}M${f(cx + w * sx)} ${f(cy - h)}L${f(cx - w * sx)} ${f(cy + h)}` });
    flap(lid, 7 - .5 * peek + .3 * hold, 12.727 + 1.8 * sink - 2.4 * peek + 1.2 * hold - .8 * fling, 12.0045, 1.0045, .27);
    pose(body, { cx: 12, cy: 20, x: .45 * x * look, y: .45 * y * look + .4 * sink - .3 * peek, turn: -1.3 * x * look + 3 * peek - 1.6 * shake,
      sx: 1, sy: 1 - .08 * hold });
  };
};

// Three panels of an old folded map. Each panel stretches from the crease on its west side, so every
// crease stays joined. The creases bow as quadratic curves so they can follow a fold late.
function foldedMap(root: SVGGElement, end: number) {
  const sheet = part(root, "g");
  const left = path(sheet, "M9 18.237A2 2 0 0 0 8.106 18.448l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277A2 2 0 0 1 9 3.236");
  const middle = path(sheet, "M11 19l-1.106-.552A2 2 0 0 0 9 18.237M9 3.236A2 2 0 0 1 9.894 3.447l4.212 2.106A2 2 0 0 0 15 5.764");
  const right = path(sheet, `M15 5.764A2 2 0 0 0 15.894 5.553l3.659-1.83A1 1 0 0 1 21 4.619V${end}`);
  const west = path(sheet, "");
  const east = path(sheet, "");
  return { sheet, panels(a: number, b: number, c: number, b9: number, b15: number) {
    const x9 = 3 + 6 * a, x15 = x9 + 6 * b;
    pose(left, { cx: 3, sx: a, sy: 1 });
    pose(middle, { cx: 9, x: x9 - 9, sx: b, sy: 1 });
    pose(right, { cx: 15, x: x15 - 15, sx: c, sy: 1 });
    set(west, { d: `M${f(x9)} 3.236Q${f(x9 + 2 * b9)} 10.736 ${f(x9)} 18.236` });
    set(east, { d: `M${f(x15)} 5.764Q${f(x15 + 2 * b15)} ${f((5.764 + end) / 2)} ${f(x15)} ${end}` });
    return { x15, width: 6 * (a + b + c) };
  } };
}

// The east panel folds in first and the lane shrinks to fit. The creases follow one after the other.
export const MapMinus: Drawing = root => {
  const map = foldedMap(root, 14);
  const dash = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.4, beat = t % P;
    const fold = live * (cyc(beat, P, 0, .55, 1.25) + .65 * cyc(beat, P, 1.6, 1.95, 2.45));
    const thin = live * (cyc(beat, P, .12, .68, 1.42) + .4 * cyc(beat, P, 1.7, 2.05, 2.6));
    const b15 = live * (cyc(beat, P, .3, .68, 1.1) - .7 * cyc(beat, P, 1, 1.32, 1.7));
    const b9 = live * (cyc(beat, P, .55, .92, 1.35) - .7 * cyc(beat, P, 1.28, 1.6, 1.98) + .8 * cyc(beat, P, 1.86, 2.04, 2.28));
    // Between folds he hunches the whole sheet narrower.
    const shrug = live * cyc(beat, P, 1.05, 1.4, 1.8);
    const fanL = go * pulse(click, .02, .2, .5), fanM = go * pulse(click, .1, .28, .6), fanR = go * pulse(click, .18, .38, .72);
    const slide = go * (pulse(click, .26, .46, .76) - .3 * pulse(click, .7, .82, .96));
    const sheet = map.panels(1 - .08 * hold - .2 * shrug + .1 * fanL, 1 - .2 * thin - .12 * hold - .16 * shrug + .12 * fanM,
      1 - .32 * fold - .25 * hold + .15 * fanR, -1.4 * b9 - .4 * hold + .9 * fanM, -1.4 * b15 - .4 * hold - .9 * fanR);
    // Keep the narrower sheet centred where the full one stood.
    const shift = (18 - sheet.width) / 2;
    pose(map.sheet, { cx: 12, cy: 12, x: .55 * x * look + shift, y: .55 * y * look, turn: 2.5 * x * look - 1.5 * b15 + 1.6 * live * wave(t, P / 3, .05), sx: 1, sy: 1 - .04 * hold });
    // The lane shortens only a little as the sheet folds. It slides west and stops short of the folded edge,
    // so a short dash never sits alone under that edge like an exclamation mark.
    const length = 6 * (1 - .14 * thin) - .9 * lean - 1.8 * hold + 1.3 * live * cyc(beat, P, 1.12, 1.38, 1.7);
    const left = sheet.x15 + shift + .9 * lean + .4 * hold - 1.4 * slide - .8 * thin;
    set(dash, { d: `M${f(left)} 18h${f(length)}` });
    pose(dash, { x: .75 * x * look + 2 * slide, y: .7 * y * look + .4 * hold });
  };
};

// A ripple runs through the panels from west to east. At the corner the plus flips like a coin.
export const MapPlus: Drawing = root => {
  const map = foldedMap(root, 12);
  const plus = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    // West, middle, east. Each panel breathes out as the one before it settles.
    const wl = live * cyc(beat, P, 0, .3, .66), wm = live * cyc(beat, P, .26, .56, .94), wr = live * cyc(beat, P, .52, .84, 1.24);
    const flip = live * cyc(beat, P, 1.02, 1.46, 1.96);
    const land = live * cyc(beat, P, 1.7, 1.94, 2.3);
    const sway = live * wave(t, P / 2, .3);
    const pop = go * (pulse(click, 0, .14, .42) + .2 * pulse(click, .42, .54, .7));
    const crest = go * pulse(click, .14, .34, .62), crest2 = go * pulse(click, .3, .5, .8);
    const sheet = map.panels(1 + .3 * wl - .1 * wm + .05 * hold, 1 + .3 * wm - .1 * wr + .05 * hold, 1 + .3 * wr - .12 * flip + .05 * hold,
      -1.1 * wl + .9 * wm + .35 * sway + .3 * hold + 1.2 * crest, -1.1 * wm + .9 * wr - .35 * sway - .3 * hold - 1.2 * crest2);
    // A wider sheet slides back a little to stay on the page.
    const shift = (18 - sheet.width) * .3;
    pose(map.sheet, { cx: 12, cy: 21, x: .5 * x * look + shift + .5 * flip, y: .5 * y * look - .7 * wl + .3 * hold,
      turn: 2 * x * look - 2 * wl + 1.5 * wr + 1.5 * flip - 1.8 * land + 1.2 * sway, sx: 1, sy: 1 - .1 * hold });
    // The coin is never edge-on for long, so a held partial flip still reads as add.
    const s = Math.sin(Math.PI * flip);
    const across = 3 * (1 - .4 * s * s) - .3 * hold, tall = 3 - .4 * hold + .2 * pop;
    set(plus, { d: `M18 ${f(18 - tall)}v${f(2 * tall)}M${f(18 - across)} 18h${f(2 * across)}` });
    pose(plus, { cx: 18, cy: 18, x: .85 * x * look + .3 * lean + .48 * wl + .5 * sway + .5 * live * wave(t, P / 4, .1), y: .85 * y * look - .6 * lean - .95 * flip + .9 * land + hold - .65 * pop + .65 * live,
      turn: 10 * x * look, sx: 1 + .3 * pop });
  };
};

// The firefly circles its corner. Every glow tips the screen, and the stand sways after.
export const MonitorDot: Drawing = root => {
  const stand = path(root, "");
  const screen = part(root, "g");
  path(screen, "M22 12.307V15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8.693");
  const dot = part(screen, "circle");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.6, beat = t % P, u = beat / P;
    const glow = live * (.5 + .5 * wave(t, P / 2, -.25));
    const rock = live * wave(t, P / 2, -.37);
    const sway = live * wave(t, P / 2, -.5);
    const flare = go * (pulse(click, 0, .13, .42) + .25 * pulse(click, .42, .55, .72));
    const nod = go * (pulse(click, .12, .32, .6) - .35 * pulse(click, .56, .72, .92));
    // A tight orbit keeps the firefly in its notch.
    const ox = .75 * live * Math.cos(2 * Math.PI * u), oy = .6 * live * Math.sin(2 * Math.PI * u);
    set(dot, { cx: 19 + ox + .45 * x * look + .2 * lean, cy: 6 + oy + .45 * y * look - .2 * lean,
      r: 3 + .4 * lean + .45 * glow + 1.1 * flare - .15 * hold });
    const turn = 3.5 * x * look + 3.2 * rock + 1.5 * live - 2 * nod;
    const dx = .55 * x * look, dy = .5 * y * look + 1.2 * hold + .9 * nod;
    pose(screen, { cx: 12, cy: 21, x: dx, y: dy, turn, sx: 1, sy: 1 - .07 * hold });
    const a = turn * Math.PI / 180;
    const top = [12 + dx + 4 * Math.sin(a), 21 + dy - 4 * Math.cos(a)];
    const foot = 12 + .9 * sway + .25 * dx;
    set(stand, { d: `M${f(top[0])} ${f(top[1])}L${f(foot)} 21M${f(foot - 4)} 21h8` });
  };
};

const HANDSET = "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384";

// The receiver rocks while reciting. Both lines rewind together and write out again, top first.
export const PhoneLog: Drawing = root => {
  const handset = path(root, HANDSET);
  const first = path(root, "");
  const second = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    const rock = live * wave(t, P / 2, .05);
    const w1 = 1 - .68 * live * (ramp(beat, .1, .5) - ramp(beat, .52, 1.02));
    const w2 = 1 - .55 * live * (ramp(beat, .04, .4) - ramp(beat, .96, 1.46));
    const ring = go * Math.sin(2 * Math.PI * click / .13) * pulse(click, 0, .08, .78);
    const tip = go * (pulse(click, .02, .2, .55));
    const dash1 = go * pulse(click, .08, .26, .62), dash2 = go * pulse(click, .18, .36, .74);
    const hx = .6 * x * look + .4 * hold, hy = .6 * y * look + .4 * hold;
    const turn = 7 * rock - 9 * hold + 7 * ring + 4 * tip - 3 * x * look;
    pose(handset, { cx: 12, cy: 12, x: hx, y: hy, turn });
    // Where the earpiece's right edge stands after the rock, at the upper line's height.
    const a = turn * Math.PI / 180;
    const ear = Math.max(...[[9, 2], [9, 7]].map(([px, py]) => 12 + hx + (px - 12) * Math.cos(a) - (py - 12) * Math.sin(a)));
    const gx = .9 * x * look, gy = .8 * y * look - .45 * live * wave(t, P / 3, .2);
    const a1 = 14.396 - 1.7 * lean + 2.6 * hold - 2.2 * dash1, a2 = 17.343 - .5 * lean + 1.5 * hold - 2 * dash2;
    // The upper line never reaches back into the earpiece.
    const s1 = soft(a1 + gx, ear + 3.2, ear + 2.7);
    set(first, { d: `M${f(s1)} ${f(4.171 + gy)}H${f(Math.max(s1 + .5, a1 + (21.567 - a1) * w1 + gx))}` });
    set(second, { d: `M${f(a2 + gx)} ${f(8.17 + gy)}H${f(a2 + (21.567 - a2) * w2 + gx)}` });
  };
};
