import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;

// Hover play hands over to the reply and returns late, so click 0 paints the same pose as click 1.
function cue({ near, over, hold, click }: Pose) {
  const go = 1 - hold;
  const live = over * (carryHover(hold, click) + go * ramp(click, .4, 1));
  const look = go * (1 - .5 * over);
  return { go, live, look, lean: near * look };
}

// A beat that may run past the loop seam and finish at the start of the next lap.
const cyc = (beat: number, P: number, a: number, b: number, c: number) => pulse(beat, a, b, c) + pulse(beat + P, a, b, c);

// A round head on the shoulder arc touches it at the top of the arc. Squash or stretch the
// shoulders about their base so that neck contact holds while the head bobs.
function seat(shoulder: SVGElement, cx: number, hx: number, hy: number, wide = 0) {
  pose(shoulder, { cx, cy: 21, x: .7 * hx, sx: 1 + wide, sy: 1 - hy / 8 });
}

// An open head arc whose start joins the shoulder line. The shoulder end is rebuilt from the
// moved head so the hinge never opens, and a smaller radius hunches the shoulder.
function neck(head: SVGElement, shoulder: SVGElement, start: number[], hx: number, hy: number, turn: number, hunch: number) {
  pose(head, { cx: 10, cy: 8, x: hx, y: hy, turn });
  const a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const [ux, uy, jx, jy] = start;
  const r = 8 - hunch;
  set(shoulder, { d: `M2 21A${f(r)} ${f(r)} 0 0 1 ${f(10 + ux * c - uy * s + hx + jx)} ${f(8 + ux * s + uy * c + hy + jy)}` });
}

const HEART = "M7.5 9.5c0 .687.265 1.383.697 1.844l3.009 3.264a1.14 1.14 0 0 0 .407.314 1 1 0 0 0 .783-.004 1.14 1.14 0 0 0 .398-.31l3.008-3.264A2.77 2.77 0 0 0 16.5 9.5 2.5 2.5 0 0 0 12 8a2.5 2.5 0 0 0-4.5 1.5";

// The valentine sways from its top like a locket while the bubble sighs after it and the tail swishes.
export const MessageSquareHeart: Drawing = root => {
  const bubble = path(root, "");
  const heart = path(root, HEART);
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    const sway = live * wave(t, P / 2);
    const sigh = live * wave(t, P / 2, -.25);
    const swish = live * wave(t, P / 2, -.4);
    const bob = live * wave(t, P / 4, .1);
    const thump = live * (cyc(beat, P, .45, .52, .66) + .7 * cyc(beat, P, .66, .73, .9) + cyc(beat, P, 1.55, 1.62, 1.76) + .7 * cyc(beat, P, 1.76, 1.83, 2));
    const float = go * (pulse(click, 0, .17, .46) - .3 * pulse(click, .4, .6, .86));
    const puff = go * (pulse(click, .04, .22, .52) - .35 * pulse(click, .46, .64, .9));
    const a = .9 * swish - .3 * x * look, b = .25 * puff + .15 * hold;
    set(bubble, { d: `M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586L${f(3.212 + a)} ${f(21.788 + b)}A.71.71 0 0 1 ${f(2 + .4 * a)} ${f(21.286 + b)}L2 5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z` });
    pose(bubble, { cx: 12, cy: 11, x: .25 * x * look, y: .25 * y * look,
      sx: 1 + .055 * sigh + .05 * puff - .015 * hold, sy: 1 - .045 * sigh + .045 * puff - .015 * hold });
    // Hung from the dip between the lobes, so the point swings widest. Shyly it tilts away as it looks your way.
    pose(heart, { cx: 12, cy: 7.5, x: .75 * x * look + .45 * sway, y: .6 * y * look + .3 * bob + 1.9 * hold - 1.1 * float,
      turn: -8 * lean + 5 * x * look + 13 * sway, sx: 1 + .04 * lean + .05 * hold + .1 * float + .11 * thump, sy: 1 + .04 * lean - .1 * hold + .1 * float + .11 * thump });
  };
};

// The mast throbs, sends rings outward inner pair first, and rises on tiptoe to carry them further.
export const RadioTower: Drawing = root => {
  const [outerL, innerL] = ["M4.9 16.1C1 12.2 1 5.8 4.9 1.9", "M7.8 4.7a6.14 6.14 0 0 0-.8 7.5"].map(d => path(root, d));
  const bulb = part(root, "circle", { cx: 12, cy: 9, r: 2 });
  const [innerR, outerR] = ["M16.2 4.8c2 2 2.26 5.11.8 7.47", "M19.1 1.9a9.96 9.96 0 0 1 0 14.1"].map(d => path(root, d));
  const bar = path(root, "");
  const legs = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.8, beat = t % P;
    // Three waves a lap, each throb answered by the near rings and then the far ones.
    let throb = 0, inner = 0, outer = 0;
    for (const [at, gain] of [[0, 1], [.6, .85], [1.2, .9]]) {
      throb += gain * cyc(beat, P, at, at + .08, at + .3);
      inner += gain * cyc(beat, P, at + .02, at + .16, at + .44);
      outer += gain * cyc(beat, P, at + .14, at + .3, at + .62);
    }
    throb *= live; inner *= live; outer *= live;
    const tiptoe = live * (.5 - .5 * wave(t, P, .2) + .3 * wave(t, P / 3, .05));
    const burst = go * (pulse(click, 0, .14, .4) - .3 * pulse(click, .36, .56, .82));
    const squat = go * pulse(click, 0, .07, .2);
    const spring = go * (pulse(click, .1, .28, .58) - .3 * pulse(click, .52, .7, .92));
    const ax = 12 + .55 * x * look, ay = 11 + .5 * y * look - 1.1 * tiptoe + .6 * hold + .7 * squat - 1.1 * spring;
    const n = .55 * tiptoe - .35 * hold - .6 * squat + .25 * spring;
    const fy = 22 - .45 * tiptoe - .3 * spring;
    set(legs, { d: `M${f(8 + n)} ${f(fy)}L${f(ax)} ${f(ay)}L${f(16 - n)} ${f(fy)}` });
    // The bar stays where it crossed the legs, 7/11 of the way down from the apex.
    const k = 7 / 11, by = ay + (fy - ay) * k, bx = ax + (12 - ax) * k, half = (4 - n) * k - .045;
    set(bar, { d: `M${f(bx - half)} ${f(by)}H${f(bx + half)}` });
    const hx = ax + .25 * x * look, hy = ay - 2;
    set(bulb, { cx: hx, cy: hy, r: 2 + .45 * throb - .15 * hold + .3 * burst });
    // Rings scale about the bulb. The outer pair has little room before the edge, so it mostly stretches tall.
    const si = 1 + .17 * inner + .1 * lean - .2 * hold + .22 * burst;
    const so = 1 + .05 * outer + .03 * lean - .14 * hold + .04 * burst;
    const tall = 1 + .04 * outer - .1 * hold + .06 * burst;
    for (const arc of [innerL, innerR]) pose(arc, { cx: 12, cy: 9, x: hx - 12, y: hy - 9, sx: si, sy: si });
    for (const arc of [outerL, outerR]) pose(arc, { cx: 12, cy: 9, x: .55 * (hx - 12), y: hy - 9, sx: so, sy: tall });
  };
};

// The kiosk clerk darts his chevron to the wall and back, and the box skids along a beat behind.
export const SquareChevronRight: Drawing = root => {
  const frame = part(root, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2 });
  const chevron = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.6, beat = t % P;
    // A big wave-through, then two smaller ones, the box always arriving a beat late.
    const dart = live * (cyc(beat, P, 0, .2, .5) + .5 * cyc(beat, P, .58, .7, .94) + .65 * cyc(beat, P, 1.06, 1.18, 1.46));
    const skid = live * (cyc(beat, P, .1, .3, .62) + .5 * cyc(beat, P, .66, .8, 1.06) + .65 * cyc(beat, P, 1.14, 1.28, 1.64));
    const sharp = live * (cyc(beat, P, .02, .18, .5) + .5 * cyc(beat, P, .6, .7, .94) + .65 * cyc(beat, P, 1.08, 1.18, 1.46));
    const brow = live * wave(t, P / 2, .3);
    const shoot = go * (pulse(click, 0, .13, .38) - .3 * pulse(click, .34, .52, .76));
    const nudge = go * (pulse(click, .08, .24, .5) - .35 * pulse(click, .44, .62, .86));
    // The nose always points onward, so its own rightward lean outweighs a westward gaze and the frame's drift.
    const tip = 14 + .5 * x * look + 1.5 * lean + 3.4 * dart - 4.4 * hold + 3.2 * shoot + .25 * brow;
    const depth = 4 + 1.1 * sharp - 1.3 * hold + .6 * shoot;
    const half = 4 - .7 * sharp + .4 * hold - .4 * shoot - .15 * brow;
    const cy = 12 + .9 * y * look + .3 * brow;
    set(chevron, { d: `M${f(tip - depth)} ${f(cy - half)}L${f(tip)} ${f(cy)}L${f(tip - depth)} ${f(cy + half)}` });
    pose(frame, { x: .3 * x * look + .7 * skid + .6 * nudge, y: .3 * y * look, turn: 1.5 * skid - 1.2 * nudge, cx: 12, cy: 21 });
  };
};

// Two hatboxes ride the hoist in relay. The top one squeezes up under the ceiling and the lower one climbs into the room it left.
export const SquareChevronsUp: Drawing = root => {
  const chevrons = [path(root, ""), path(root, "")];
  const frame = part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2, beat = t % P;
    // Each lift snaps up and sinks back slowly, twice a lap, the lower box a beat behind the upper.
    const lift = (at: number) => live * (cyc(beat, P, at, at + .2, at + .9) + .85 * cyc(beat, P, at + 1, at + 1.2, at + 1.9));
    const climb = [lift(0), lift(.12)];
    const stretch = live * (cyc(beat, P, .02, .22, .6) + cyc(beat, P, 1.02, 1.22, 1.6));
    const hum = live * wave(t, P / 2, .3);
    const vault = go * (pulse(click, 0, .15, .42) - .3 * pulse(click, .38, .58, .82));
    const hop = go * (pulse(click, .08, .26, .54) - .3 * pulse(click, .5, .68, .9));
    pose(frame, { cx: 12, cy: 21, x: .25 * x * look, y: .25 * y * look - .8 * hop, sy: 1 + .05 * stretch - .03 * hold, turn: 1.2 * hum });
    chevrons.forEach((node, i) => {
      const rest = 7 + 6 * i;
      // The top box folds narrower against the ceiling. The lower one rises further into the gap.
      const up = i ? 2.1 * climb[1] : 1.6 * climb[0] + .9 * lean;
      // The ceiling stops the upper box, so it squeezes rather than touching the frame.
      const top = Math.max(5.8, rest - up + (20.2 - (20.2 - rest) * .55 - rest) * hold + .8 * y * look - 1.6 * vault);
      const k = 1 - (i ? .1 : .35) * climb[i];
      const w = 3 * k * (1 + .12 * hold), d = 3 * (1 - .35 * hold) * (i ? 1 : .55 + .45 * k);
      const cx = 12 + .8 * x * look + .45 * hum * (i ? -1 : 1);
      set(node, { d: `M${f(cx + w)} ${f(top + d)}L${f(cx)} ${f(top)}L${f(cx - w)} ${f(top + d)}` });
    });
  };
};

// The torn corner of the blotter. The plus slips out of its nook and the frame ends curl open to let it back.
export const SquarePlusCorner: Drawing = root => {
  const frame = path(root, "");
  const plus = part(root, "g");
  path(plus, "M15 18h6");
  path(plus, "M18 15v6");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2, beat = t % P;
    const out = live * (cyc(beat, P, 0, .42, 1.25) + .45 * cyc(beat, P, 1.42, 1.66, 2.06));
    const pivot = live * wave(t, P / 2, .1);
    const curl = live * (cyc(beat, P, .75, 1.05, 1.5) + .45 * cyc(beat, P, 1.72, 1.92, 2.3));
    const pop = go * (pulse(click, 0, .14, .4) - .35 * pulse(click, .36, .56, .82));
    const flick = go * pulse(click, .04, .14, 1) * wave(click, .34, .1);
    const c = 1.1 * curl - .8 * hold + .9 * flick + .2 * lean;
    set(frame, { d: `M${f(12.354 - .25 * c)} ${f(21 + c)}Q${f(11.354 - .1 * c)} 21 10.354 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V10.354Q21 ${f(11.354 - .1 * c)} ${f(21 + c)} ${f(12.354 - .25 * c)}` });
    // The blotter bows to its guest, rocking on its far corner as the plus comes and goes.
    const bow = live * wave(t, P / 2, .45);
    pose(frame, { cx: 3, cy: 3, x: .25 * x * look, y: .25 * y * look, turn: 2.2 * bow, sx: 1 + .03 * out - .02 * hold, sy: 1 + .03 * out - .02 * hold });
    // A small pivot only, so the plus never reads as a cross.
    const slide = 1.3 * out - 1 * hold + .7 * pop;
    pose(plus, { cx: 18, cy: 18, x: .7 * x * look + slide, y: .7 * y * look + slide,
      turn: 9 * lean + 3 * x * look + 10 * pivot, sx: 1 - .15 * hold + .25 * pop, sy: 1 - .15 * hold + .25 * pop });
  };
};

// Unit vector for a clock angle in degrees, clockwise from twelve.
const dir = (deg: number) => [Math.sin(deg * Math.PI / 180), -Math.cos(deg * Math.PI / 180)];

// The relief clerk checks his watch twice and shrugs while the minute hand sweeps a full lap.
const CLOCK_HEAD = [-1.013, 4.897, -.089, .179];
export const UserRoundClock: Drawing = root => {
  const shoulder = path(root, "");
  const head = path(root, "M8.987 12.897a5 5 0 1 1 6.008-4.673");
  const clock = part(root, "g");
  part(clock, "circle", { cx: 17, cy: 17, r: 5 });
  const hands = path(clock, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2, beat = t % P, u = beat / P;
    // Hands blend as vectors, so a partial lap folds through the pivot instead of jumping at the seam.
    const sweep = 360 * (u - .1 * Math.sin(2 * Math.PI * u));
    const spin = dir(360 * ramp(click, 0, .62)), sweepM = dir(sweep), up = [0, -1];
    const creep = .5 - .5 * Math.cos(2 * Math.PI * (u - .2));
    const m0 = dir(28 * lean + 10 * x * look), h0 = dir(122 + 8 * lean + 10 * y * look), hr = dir(122), hc = dir(122 + 45 * creep);
    const mv = [0, 1].map(i => m0[i] + live * (sweepM[i] - up[i]) + go * (spin[i] - up[i]));
    const hv = [0, 1].map(i => h0[i] + live * (hc[i] - hr[i]));
    const fit = (v: number[], l: number) => {
      const m = Math.hypot(v[0], v[1]) || 1, len = l * Math.min(m, 1.3);
      return [len * v[0] / m, len * v[1] / m];
    };
    const mh = fit(mv, 1.7), hh = fit(hv, 1.18);
    set(hands, { d: `M${f(17 + mh[0])} ${f(17.2 + mh[1])}L17 17.2l${f(hh[0])} ${f(hh[1])}` });
    const bob = live * wave(t, P / 2, .2);
    const glance = live * (cyc(beat, P, .3, .42, .8) + .7 * cyc(beat, P, 1.2, 1.32, 1.7));
    // He rocks on his heels between checks, quarter of a lap out of step with the watch's bob.
    const fidget = live * wave(t, P / 2, -.05);
    // Just before the lap closes he lifts the watch for one more look.
    const peek = live * cyc(beat, P, 1.74, 1.86, 2.2);
    const shrug = live * (cyc(beat, P, .55, .72, 1.08) + .6 * cyc(beat, P, 1.45, 1.6, 1.95));
    const lift = go * (pulse(click, .04, .22, .54) - .3 * pulse(click, .48, .68, .9));
    pose(clock, { cx: 17, cy: 17, x: .35 * x * look - .6 * hold + .2 * peek, y: .35 * y * look - .45 * bob - .6 * hold - .5 * lift - .7 * peek,
      sx: 1 - .07 * hold, sy: 1 - .07 * hold });
    const hx = .55 * x * look + .45 * glance - .3 * hold + .15 * shrug + .3 * fidget;
    const hy = .45 * y * look + .35 * glance - .55 * shrug + .7 * hold - 1.1 * lift - .35 * fidget - .3 * peek;
    neck(head, shoulder, CLOCK_HEAD, hx, hy, 7 * glance - 4 * peek - 4 * hold + 3 * x * look, 1.4 * shrug + .5 * hold);
  };
};

// The courier hears the whistle first. The mark hops, her head snaps toward it and her shoulders pull tight.
export const UserRoundExclamationPoint: Drawing = root => {
  const stem = path(root, "");
  const dot = path(root, "");
  const shoulder = path(root, "M4 21a8 8 0 0 1 11.99-6.934");
  const head = part(root, "circle", { cx: 12, cy: 8, r: 5 });
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.5, beat = t % P;
    // Three blasts on the whistle, and her head snaps round at each one.
    let hop = 0, land = 0, jerk = 0;
    for (const [at, gain] of [[0, 1], [.5, .7], [1, .85]]) {
      hop += gain * cyc(beat, P, at, at + .15, at + .34);
      land += gain * cyc(beat, P, at + .3, at + .37, at + .5);
      jerk += gain * cyc(beat, P, at + .08, at + .13, at + .42);
    }
    hop *= live; land *= live; jerk *= live;
    const tense = live * cyc(beat, P, .08, .22, 1);
    const scan = live * wave(t, P, .55);
    const leap = go * (pulse(click, 0, .13, .36) - .3 * pulse(click, .32, .5, .74));
    const snap = go * (pulse(click, .02, .11, .38) - .3 * pulse(click, .34, .54, .8));
    const mx = 19.99 + .7 * x * look + .2 * jerk + .15 * scan;
    const my = .6 * y * look - 1.5 * hop + .3 * land;
    const top = 13 + my - 1.2 * lean - .6 * hop + .5 * land + 1.9 * hold - 2.3 * leap;
    const dy = 21 + .5 * y * look + .45 * my - .2 * hold - .7 * leap * leap;
    // The dot keeps its own gap below the stem, even when the stem slumps onto it.
    const foot = Math.min(dy - 2.8, 17 + my + .25 * land + 1.1 * hold - 1.6 * leap);
    set(stem, { d: `M${f(mx)} ${f(Math.min(top, foot - 2.6))}V${f(foot)}` });
    const w = .4 * land + .3 * hold;
    set(dot, { d: `M${f(mx - w)} ${f(dy)}H${f(mx + .01 + w)}` });
    const hx = .55 * x * look + .75 * jerk - .3 * scan + .3 * hold;
    const hy = .45 * y * look - .45 * tense + .7 * hold - 1 * snap;
    set(head, { cx: 12 + hx, cy: 8 + hy });
    seat(shoulder, 12, hx, hy, -.05 * tense - .03 * hold);
  };
};

// The temp nods goodbye twice, slumps and straightens, while the minus slips off and inches back.
export const UserRoundMinus: Drawing = root => {
  const figure = part(root, "g");
  const shoulder = path(figure, "M2 21a8 8 0 0 1 13.292-6");
  const head = part(figure, "circle", { cx: 10, cy: 8, r: 5 });
  const minus = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.6, beat = t % P;
    const away = live * cyc(beat, P, 0, .42, 2.1);
    const inch = live * pulse(beat, .3, 1, 2.4) * wave(t, P / 6, .1);
    const nod = live * (cyc(beat, P, .25, .6, 1) + .6 * cyc(beat, P, .95, 1.25, 1.62));
    const slump = live * cyc(beat, P, .45, 1.15, 2.05);
    // He lifts his cap twice on the way out, looking back each time.
    const straighten = live * (cyc(beat, P, 1.65, 1.9, 2.2) + .8 * cyc(beat, P, 2.15, 2.4, 2.85));
    const linger = live * wave(t, P / 2, .1);
    const rebound = go * (pulse(click, 0, .14, .4) - .35 * pulse(click, .36, .56, .82));
    const tip = go * (pulse(click, .06, .26, .6) - .3 * pulse(click, .54, .74, .95));
    const my = 19 + .6 * y * look + .2 * inch;
    const left = 16 + .9 * lean + .7 * x * look + 2.5 * away - .5 * inch - 1.7 * rebound;
    const right = 22 + .45 * lean + .5 * x * look + .5 * away + .3 * rebound;
    set(minus, { d: `M${f(right)} ${f(my)}H${f(left)}` });
    const hx = .5 * x * look + .6 * nod + .15 * slump - .45 * tip - .35 * straighten + .3 * linger;
    const lift = live * pulse(t, 0, .17, .35);
    const hy = .45 * y * look - .8 * lift + 1.05 * nod + .6 * slump - .9 * straighten + .25 * hold - .8 * tip;
    set(head, { cx: 10 + hx, cy: 8 + hy });
    // The nod tips the head a little past the shoulders. The slump settles both.
    seat(shoulder, 10, hx, hy - .3 * nod, .05 * slump - .02 * straighten);
    pose(figure, { cx: 2, cy: 21, x: -.5 * hold, sx: 1 - .09 * hold, sy: 1 - .09 * hold });
  };
};

// The archivist's glass loops up beside her and past her head, her head tracking it and the handle wagging.
export const UserRoundSearch: Drawing = root => {
  const head = part(root, "circle", { cx: 10, cy: 8, r: 5 });
  const shoulder = path(root, "M2 21a8 8 0 0 1 10.434-7.62");
  const lens = part(root, "circle", { cx: 18, cy: 18, r: 3 });
  const handle = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.4;
    const a = 2 * Math.PI * t / P;
    // One loop of the glass, a little left along the shoulder, up past the head and back down the right.
    const lx = live * (-.6 * Math.sin(a) + .7 * (1 - Math.cos(a)));
    const ly = live * -2.7 * (1 - Math.cos(a));
    const b = a - .7;
    const fx = live * (-.6 * Math.sin(b) + .7 * (1 - Math.cos(b)));
    const fy = live * -2.7 * (1 - Math.cos(b));
    const wag = live * wave(t, P / 4, .15);
    const hop = go * (pulse(click, 0, .15, .42) - .3 * pulse(click, .38, .58, .84));
    const bob = go * (pulse(click, .08, .24, .5) - .45 * pulse(click, .44, .62, .86));
    const cx = 18 + .7 * x * look - .5 * lean + lx - 1.2 * hold;
    const cy = 18 + .7 * y * look - 1.1 * lean + ly + .35 * hold - 1.8 * hop;
    const r = 3 + .2 * ly / 2.7 - .2 * hold + .15 * hop;
    set(lens, { cx, cy, r });
    // The handle hangs lower as the glass climbs, and stiffens under pressure.
    const ang = (45 + 6 * -ly + 22 * wag + 12 * hold - 10 * hop) * Math.PI / 180;
    const ux = Math.cos(ang), uy = Math.sin(ang), r0 = r * .99, r1 = r + 2.657;
    set(handle, { d: `M${f(cx + r1 * ux)} ${f(cy + r1 * uy)}L${f(cx + r0 * ux)} ${f(cy + r0 * uy)}` });
    // She tips her head back to watch the glass climb, so it drifts away from the lens rather than into it.
    const hx = .5 * x * look + .25 * lean + .25 * fx + .14 * fy + .4 * hold;
    const hy = .45 * y * look + .16 * fy + .4 * hold - .7 * bob;
    set(head, { cx: 10 + hx, cy: 8 + hy });
    seat(shoulder, 10, hx, hy);
  };
};

// Employee of the month. The medal twirls and swells at his hip while he dips his head and turns pink.
const STAR_HEAD = [-1.073, 4.885, -.149, .21];
export const UserRoundStar: Drawing = root => {
  const star = path(root, "M16.051 12.616a1 1 0 0 1 1.909.024l.737 1.452a1 1 0 0 0 .737.535l1.634.256a1 1 0 0 1 .588 1.806l-1.172 1.168a1 1 0 0 0-.282.866l.259 1.613a1 1 0 0 1-1.541 1.134l-1.465-.75a1 1 0 0 0-.912 0l-1.465.75a1 1 0 0 1-1.539-1.133l.258-1.613a1 1 0 0 0-.282-.867l-1.156-1.152a1 1 0 0 1 .572-1.822l1.633-.256a1 1 0 0 0 .737-.535z");
  const shoulder = path(root, "");
  const head = path(root, "M8.927 12.885a5 5 0 1 1 6.061-4.535");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.4, beat = t % P;
    const twirl = live * wave(t, P);
    // Turning about its upright, the star narrows twice a lap like a medal on a ribbon.
    const edge = live * (.5 - .5 * wave(t, P / 2, .25));
    const swell = live * (.5 - .5 * wave(t, P, .1));
    const shy = live * (cyc(beat, P, .3, .75, 1.45) + .65 * cyc(beat, P, 1.75, 2.1, 2.7));
    const reach = live * wave(t, P, -.05);
    // It catches the lamp once more as he looks away, a quick twist and a flash bigger.
    const glint = live * cyc(beat, P, 1.5, 1.72, 2.2);
    const flip = ramp(click, 0, .5);
    const proud = go * (pulse(click, .08, .3, .62) - .3 * pulse(click, .56, .76, .96));
    pose(star, { cx: 17, cy: 17.2, x: .7 * x * look - 1.6 * hold + .3 * reach + .3 * swell, y: .7 * y * look - .3 * lean + .3 * hold,
      turn: 14 * lean + 6 * x * look + 24 * twirl - 10 * hold + 14 * glint + 26 * go * Math.sin(Math.PI * flip),
      sx: (1 + .05 * lean + .08 * swell - .15 * hold + .05 * glint) * (1 - .3 * edge),
      sy: (1 + .05 * lean + .08 * swell - .15 * hold + .05 * glint) * (1 - .38 * go * Math.sin(Math.PI * flip)) });
    const hx = .5 * x * look - .6 * shy - .2 * hold;
    const hy = .45 * y * look + .45 * shy + .55 * hold - 1.1 * proud + .35 * glint;
    neck(head, shoulder, STAR_HEAD, hx, hy, -9 * shy - 3 * hold + 3 * x * look + 4 * proud, 1.5 * Math.max(0, reach) + .5 * swell + .8 * proud);
  };
};
