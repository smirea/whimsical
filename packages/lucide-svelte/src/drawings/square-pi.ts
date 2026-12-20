import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;

// Hover may run straight into a release. Keep the visible pose at click 0 and hand the loop back late.
function weights(hold: number, click: number) {
  const go = 1 - hold;
  return { go, free: carryHover(hold, click) + go * ramp(click, .4, 1) };
}

// Beats that may run over the loop seam.
function beats(t: number, period: number, play: number) {
  const time = t % period;
  return (a: number, b: number, c: number) => play * (pulse(time, a, b, c) + pulse(time + period, a, b, c));
}

const STAR_MINUS = "M17.688 14a2.1 2.1 0 0 1 .416-.568l3.736-3.638a.53.53 0 0 0-.294-.905l-5.166-.755a2.1 2.1 0 0 1-1.595-1.16l-2.31-4.68a.53.53 0 0 0-.95.001L9.216 6.974a2.1 2.1 0 0 1-1.597 1.16l-5.165.755a.53.53 0 0 0-.294.906l3.736 3.637a2.1 2.1 0 0 1 .611 1.879l-.88 5.139a.53.53 0 0 0 .769.56l4.617-2.428.027-.014";

// The booth reciter walks in place on two legs under its hat of a roof bar.
export const SquarePi: Drawing = root => {
  part(root, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2 });
  const roof = path(root, "");
  const left = path(root, "");
  const right = path(root, "");
  const P = 1.6;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const b = beats(t, P, play);
    const liftL = b(0, .16, .44) + .35 * b(.44, .52, .64), liftR = b(.8, .96, 1.24) + .35 * b(1.24, 1.32, 1.44);
    const step = liftL - liftR;
    // The curled foot flicks forward at the top of its own stride.
    const kick = b(.98, 1.2, 1.5);
    const pop = go * (pulse(click, 0, .16, .46) - .35 * pulse(click, .42, .66, .95));
    const spring = go * (pulse(click, .02, .14, .4) - .5 * pulse(click, .36, .56, .86));
    const gx = free * x, gy = free * y;
    // The bar tips like a hat toward the visitor and seesaws a beat behind the stride.
    // On approach the steady tip outweighs the gaze lean, so no direction cancels it.
    const fn = free * near;
    const greet = fn * (1 - over);
    const tilt = -(.5 + .65 * over) * gx + .95 * fn * (1 - .75 * over) + 1.1 * (b(.06, .26, .62) - b(.86, 1.06, 1.42)) - .3 * hold;
    // The approach lifts the hat at least partway whatever the vertical gaze.
    const lift = Math.max(.6 * fn, .85 * fn - .75 * gy) + .5 * greet;
    const roofY = Math.max(5.5 + .3 * greet + Math.abs(tilt), 7 - lift + 1.7 * hold - 1.1 * pop + .45 * (b(.38, .46, .6) + b(1.18, 1.26, 1.4)));
    const rx = .5 * gx + .5 * step;
    const at = (px: number) => roofY - tilt * (12 - px) / 5;
    set(roof, { d: `M${f(7 + rx)} ${f(at(7))}L${f(17 + rx)} ${f(at(17))}` });
    const bow = 1.7 * hold - 1.1 * spring + 2.55 * greet;
    const footY = 17 - .3 * hold + .75 * gy;
    const lx = 10 + .6 * rx, ly = at(10);
    const fl = -1.1 * liftL + .35 * gx, fly = footY - 2.2 * liftL;
    set(left, { d: `M${f(lx)} ${f(ly)}Q${f(lx - bow - .9 * liftL + .2 * gx)} ${f((ly + fly) / 2)} ${f(10 + fl)} ${f(fly)}` });
    const tx = 14 + .6 * rx, ty = at(14);
    const fr = .7 * liftR + .35 * gx, fry = footY - 2 * liftR - 1.9 * greet;
    const knee = fry - 2;
    set(right, {
      d: `M${f(tx)} ${f(ty)}Q${f(tx + bow + .5 * liftR)} ${f((ty + knee) / 2)} ${f(14 + fr)} ${f(knee)}`
        + `Q${f(14 + fr)} ${f(fry)} ${f(16 + fr + 1.6 * kick + .3 * spring)} ${f(fry - 1.4 * kick - .5 * greet)}`,
    });
  };
};

// The bouncer paces his room and the walls flinch at every arrival.
export const SquareStop: Drawing = root => {
  const box = part(root, "g");
  part(box, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2 });
  const inner = part(root, "rect", { x: 9, y: 9, width: 6, height: 6, rx: 1 });
  const P = 2;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const b = beats(t, P, play);
    const tm = t % P;
    const walk = play * (ramp(tm, .05, .36) - 2 * ramp(tm, .55, .96) + ramp(tm, 1.42, 1.82));
    const hitR = b(.3, .38, .64), hitL = b(.9, .98, 1.24);
    const steps = b(.1, .2, .32) + b(.62, .72, .84) + b(.74, .84, .94) + b(1.5, 1.6, 1.72);
    // The room is still settling from the last arrival when he sets off again.
    const settle = b(1.6, 1.86, 2.12) - .55 * b(1.96, 2.16, 2.34);
    const puff = free * near * (1 - .7 * over);
    const spring = go * (pulse(click, 0, .15, .44) - .4 * pulse(click, .4, .62, .9));
    const jolt = go * pulse(click, .08, .2, .52) * wave(click, .24, .05);
    const gx = free * x, gy = free * y;
    const dx = 2.55 * walk + .9 * gx * (1 - .6 * over);
    const s = 1 + .24 * puff;
    pose(inner, {
      cx: 12, cy: 15, x: dx, y: .9 * gy - .5 * puff - .55 * steps - 2.2 * spring,
      sx: s * (1 - .14 * (hitR + hitL) + .22 * hold - .1 * spring + .05 * settle), sy: s * (1 + .08 * (hitR + hitL) - .27 * hold + .16 * spring - .06 * settle),
    });
    // The box leans away from the wall that was struck.
    pose(box, { cx: 12, cy: 21, turn: 2.6 * (hitR - hitL) + 1.7 * settle + 3 * jolt + .9 * gx, sy: 1 - .03 * hold - .02 * settle, y: -.6 * go * pulse(click, .12, .24, .5) });
  };
};

// The keeper dims for a lost compliment. The dash wanders off and the star wilts after it.
export const StarMinus: Drawing = root => {
  const star = part(root, "g");
  path(star, STAR_MINUS);
  const minus = path(root, "M15 18h6");
  const P = 2.2;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const b = beats(t, P, play);
    const tm = t % P;
    // The last sag runs over the seam, and the dash drifts after it into the next wander.
    const sag = b(1.45, 1.88, 2.5);
    const away = play * (ramp(tm, .1, .55) - 1.25 * ramp(tm, .72, 1.02) + .25 * ramp(tm, 1.02, 1.3)) + .5 * b(1.5, 2.02, 2.6);
    const droop = play * (ramp(tm, 0, .5) - 1.5 * ramp(tm, .82, 1.12) + .5 * ramp(tm, 1.4, 1.95)) + .95 * sag;
    const snap = go * (pulse(click, 0, .1, .34) - .3 * pulse(click, .3, .5, .8));
    const flare = go * (pulse(click, .04, .2, .5) - .3 * pulse(click, .48, .7, .96));
    const gx = free * x, gy = free * y;
    const slide = free * near * (1 - .5 * over);
    pose(minus, { cx: 18, cy: 18, x: .85 * slide + 1.35 * away - 1.3 * snap + .35 * gx, y: .45 * away + .35 * sag + .35 * gy + .3 * hold, sx: 1 - .1 * hold });
    // The droop hangs from the left foot, so the right arm sinks toward the empty dash.
    const turn = 6 * droop + 2.5 * gx - 3 * flare;
    const shrink = 1 - .15 * hold + .1 * flare;
    pose(star, { cx: 15, cy: 18, sx: shrink, turn, x: .55 * gx - .5 * slide * (1 - .5 * over), y: .45 * gy + .3 * droop });
  };
};

// The pardoned star strains on both sides of the rod and twinkles in practice.
export const StarOff: Drawing = root => {
  const upper = path(root, "m10.344 4.688 1.181-2.393a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.237 3.152");
  const lower = path(root, "m17.945 17.945.43 2.505a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a8 8 0 0 0 .4-.099");
  const slash = path(root, "");
  const P = 2;
  const n = Math.SQRT1_2;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const b = beats(t, P, play);
    const strainU = b(0, .3, .78), strainL = b(.48, .78, 1.24);
    const twinkU = b(.22, .34, .56) + .6 * b(1.36, 1.46, 1.64), twinkL = b(.7, .82, 1.04) + .6 * b(1.58, 1.68, 1.88);
    const peek = free * near * (1 - .4 * over);
    const splay = go * (pulse(click, .03, .18, .5) - .3 * pulse(click, .46, .68, .94));
    const gx = free * x, gy = free * y;
    const outU = .75 * peek + 1.05 * strainU - 1.15 * hold + 1.2 * splay;
    const outL = .2 * peek + 1.05 * strainL - 1.15 * hold + 1.2 * splay;
    pose(upper, { cx: 17, cy: 7, x: n * outU + .45 * gx, y: -n * outU + .4 * gy, sx: 1 + .13 * twinkU - .1 * hold, turn: -9 * twinkU });
    pose(lower, { cx: 8, cy: 16, x: -n * outL + .45 * gx, y: n * outL + .4 * gy, sx: 1 + .13 * twinkL - .1 * hold, turn: 9 * twinkL });
    // The rod slides along itself and twangs on release.
    const slide = .8 * play * wave(t, P, -.15) + .3 * (gx + gy);
    const twang = 2.2 * go * pulse(click, 0, .06, .9) * Math.cos(click * 24);
    const s = 2 + slide, e = 22 + .5 * slide;
    const m = (s + e) / 2;
    set(slash, { d: `M${f(s)} ${f(s)}Q${f(m + n * twang)} ${f(m - n * twang)} ${f(e)} ${f(e)}` });
  };
};

// The collector brings each new favourite around to the notch to be sewn on.
export const StarPlus: Drawing = root => {
  const star = part(root, "g");
  path(star, "M11.013 18.582 6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16l2.309-4.679a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904L20 11.5");
  const plus = path(root, "");
  const P = 2.1;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const b = beats(t, P, play);
    const tm = t % P;
    const orbit = play * (ramp(tm, 0, .45) - ramp(tm, .85, 1.3));
    const swing = b(0, .22, .5) - b(.8, 1.05, 1.35);
    const greet = b(.25, .5, .9) - .6 * b(.9, 1.15, 1.5);
    const stretchH = b(1.25, 1.45, 1.7) + .5 * b(1.9, 2.0, 2.15), stretchV = b(1.5, 1.7, 1.95) + .5 * b(.0, .08, .25);
    const pulseUp = b(1.35, 1.48, 1.62) + b(1.62, 1.75, 1.92);
    const pop = go * (pulse(click, .02, .17, .48) - .3 * pulse(click, .44, .66, .94));
    const gx = free * x, gy = free * y;
    const along = -1.25 * orbit - 1.1 * hold;
    const cx = 18 + along + .6 * swing + .6 * gx, cy = 18 + along - .6 * swing + .6 * gy;
    // The twirl is a wobble and a trade of arm lengths. A real quarter turn would pass through a cross.
    const twirl = go * (pulse(click, 0, .1, .3) - pulse(click, .2, .32, .56) + .4 * pulse(click, .5, .66, .9));
    // Arms stretch away from the star only, so the notch stays open.
    const h = 3 + .8 * stretchH + .9 * go * pulse(click, 0, .12, .34), v = 3 + .8 * stretchV + .9 * go * pulse(click, .16, .3, .54);
    set(plus, { d: `M${f(cx - 3)} ${f(cy)}H${f(cx + h)}M${f(cx)} ${f(cy - 3)}V${f(cy + v)}` });
    pose(plus, { cx, cy, turn: 16 * free * near * (1 - .5 * over) + 16 * twirl, sx: 1 + .12 * pulseUp - .15 * hold + .1 * pop });
    pose(star, { cx: 11, cy: 13, turn: 4 * greet + 2 * gx - 3 * b(1.3, 1.62, 2.1) + 1.5 * pulseUp, sx: 1 - .04 * hold + .09 * pop, x: .4 * gx, y: .4 * gy + .3 * hold });
  };
};

// The talent judge snips and flinches from her own buzzer.
export const StarX: Drawing = root => {
  const star = part(root, "g");
  path(star, "m20.063 11.525 1.777-1.731a.53.53 0 0 0-.294-.905l-5.166-.755a2.1 2.1 0 0 1-1.595-1.16l-2.31-4.68a.53.53 0 0 0-.95.001L9.216 6.974a2.1 2.1 0 0 1-1.597 1.16l-5.165.755a.53.53 0 0 0-.294.906l3.736 3.637a2.1 2.1 0 0 1 .611 1.879l-.88 5.139a.53.53 0 0 0 .769.56l4.617-2.428a2.1 2.1 0 0 1 .987-.243 2 2 0 0 1 .132.004");
  const cross = part(root, "g");
  const one = path(cross, "m15.5 15.5 5 5");
  const two = path(cross, "m20.5 15.5-5 5");
  const P = 1.8;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const b = beats(t, P, play);
    const snips = b(0, .07, .3) + b(.42, .49, .72) + b(.84, .91, 1.14);
    const wince = b(.03, .13, .42) + b(.45, .55, .84) + b(.87, .97, 1.3);
    const lean = b(1.25, 1.52, 1.8);
    const burst = go * (pulse(click, 0, .12, .42) - .3 * pulse(click, .4, .62, .9));
    const recoil = go * (pulse(click, .02, .16, .46) - .35 * pulse(click, .42, .64, .92));
    // A scissor once across the approach: shut at mid range, open and ready up close.
    const ready = free * (16 * pulse(near, .1, .45, .8) - 10 * ramp(near, .5, 1));
    // Positive closes the blades. The angle stays well short of a plus.
    const shut = ready * (1 - over) + play * -9 + 24 * snips + 17 * hold - 17 * burst;
    const gx = free * x, gy = free * y;
    pose(one, { cx: 18, cy: 18, turn: shut });
    pose(two, { cx: 18, cy: 18, turn: -shut });
    pose(cross, { cx: 18, cy: 18, x: .5 * gx, y: .5 * gy, sx: 1 - .08 * hold + .14 * burst });
    const back = -.85 * wince + .55 * lean - 1.3 * recoil;
    pose(star, { cx: 9, cy: 12, x: back + .5 * gx, y: back + .45 * gy, turn: -4 * wince - 5 * hold + 3 * recoil, sx: 1 - .15 * hold - .03 * wince });
  };
};

// The petty cash purse lifts its flap, checks its one button and pats it shut.
export const WalletMinimal: Drawing = root => {
  const wallet = part(root, "g");
  path(wallet, "M7 7h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5");
  const flap = path(wallet, "M3 5a2 2 0 0 1 2-2h14");
  const dot = path(wallet, "M17 14h.01");
  const P = 2;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const b = beats(t, P, play);
    const tm = t % P;
    const peer = play * (ramp(tm, 0, .32) - ramp(tm, 1.02, 1.26));
    const left = b(.28, .48, .72), right = b(.64, .84, 1.08);
    const slide = .85 * right - 2.4 * left;
    const lifts = b(1.2, 1.3, 1.4) + .8 * b(1.42, 1.52, 1.62);
    const pats = b(1.32, 1.42, 1.56) + .75 * b(1.56, 1.66, 1.84);
    const hop = go * pulse(click, .08, .22, .5) + .45 * pats;
    const pop = go * (pulse(click, 0, .14, .44) - .35 * pulse(click, .4, .62, .9));
    const gx = free * x, gy = free * y;
    const blink = free * near * (1 - .6 * over);
    // The flap hinges at its curled corner and stays inside the frame either way.
    const turn = Math.max(-5.4, -1.2 * blink - 4.4 * peer + 1.4 * (left + right) - 3.6 * lifts + 3.2 * pats + 3.8 * hold - 5 * pop + 1.4 * gy);
    pose(flap, { cx: 3, cy: 5, turn });
    pose(dot, { cx: 17, cy: 14, x: slide + .5 * gx - .4 * Math.max(0, gx) * right, y: .7 * gy - 1.5 * hop + .45 * hold, sx: 1 + .5 * blink + .25 * pats });
    pose(wallet, { cx: 12, cy: 21, sy: 1 - .05 * hold + .03 * pop + .03 * gy - .05 * pats, x: .35 * gx, turn: .8 * gx + 1.3 * slide });
  };
};

// Arc angles about the fan's hub at (12, 20).
function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const a = from * Math.PI / 180, b = to * Math.PI / 180;
  return `M${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}A${f(r)} ${f(r)} 0 0 1 ${f(cx + r * Math.cos(b))} ${f(cy + r * Math.sin(b))}`;
}

// The whispering aerial lets one ring out at a time and clicks her padlock shut after each.
export const WifiLock: Drawing = root => {
  const outer = path(root, "");
  const middle = path(root, "");
  const inner = path(root, "");
  const lock = part(root, "g");
  const shackle = path(lock, "");
  part(lock, "rect", { x: 14, y: 16, width: 8, height: 5, rx: 1 });
  const P = 2.2;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const b = beats(t, P, play);
    const ringI = b(.02, .16, .46), ringM = b(.42, .56, .88), ringO = b(.84, .98, 1.32);
    // The shackle lifts as each ring goes out and clicks down before the next.
    // The middle ring ends under the shackle, so that lift is shallower.
    const lift = b(0, .1, .3) + .65 * b(.42, .52, .72) + b(.84, .94, 1.14);
    const hop = b(.28, .34, .46) + b(.7, .76, .88) + b(1.12, 1.18, 1.3);
    const rattle = (b(.26, .32, .46) - b(.32, .38, .52)) + (b(.68, .74, .88) - b(.74, .8, .94)) + (b(1.1, 1.16, 1.3) - b(1.16, 1.22, 1.36));
    // Then the secret knock, twice, with the fan leaning in to listen.
    const knock = b(1.44, 1.52, 1.64) + b(1.68, 1.76, 1.9);
    const listen = b(1.36, 1.7, 2.2);
    const jump = go * (pulse(click, 0, .12, .36) - .3 * pulse(click, .34, .5, .7));
    const shake = go * pulse(click, .3, .42, .7) * wave(click, .14);
    const fanI = go * pulse(click, .06, .2, .5), fanM = go * pulse(click, .12, .28, .6), fanO = go * pulse(click, .18, .36, .72);
    const peek = free * near * (1 - .55 * over);
    const gx = free * x, gy = free * y;
    const hx = 12 + .55 * gx + .45 * listen, hy = 20 + .45 * gy + .8 * hold;
    const fold = hold;
    set(inner, { d: arc(hx, hy - .8 * ringI - .4 * fanI, 5 + 1.15 * ringI + .7 * fanI - .7 * fold, -134.4, -110 + 3 * fold) });
    set(middle, { d: arc(hx, hy - .7 * ringM - .4 * fanM, 10 + 1.1 * ringM + .45 * fanM - 1.1 * fold, -134.4, -81.7) });
    // The outer ring flinches up with the release jump so the raised crown keeps clear of it.
    set(outer, { d: arc(hx, hy - .6 * ringO - .4 * fanO - .55 * jump, 15 + .5 * ringO + .45 * fanO + .3 * jump - 1.4 * fold, -131.8, -48.2 - 2 * fold) });
    // The crown rises on lengthening legs that never leave the case, so the lock always reads shut.
    // The tip raises the free left leg's top more than the hinge side, and the raised crown leans
    // toward the hinge so the left leg keeps clear of the middle ring's tip.
    const rise = .9 * peek + 1.7 * lift + 1.25 * jump, tip = .4 * peek + .2 * lift + .12 * jump, lean = .3 * rise;
    set(shackle, { d: `M20 16L${f(20 + lean)} ${f(14 - rise + tip)}A2 2 0 0 0 ${f(16 + lean)} ${f(14 - rise - tip)}L16 16` });
    pose(lock, {
      cx: 18, cy: 21, x: .35 * gx, y: .3 * gy - .7 * knock - .5 * hop,
      turn: 7 * rattle + 5 * knock * wave(t, .24) + 6 * shake - 2 * gx, sy: 1 - .15 * hold + .05 * jump, sx: 1 + .06 * hold,
    });
  };
};

// The fitter on strike rocks his jaw at a loose nut while the handle tugs the other way.
export const WrenchOff: Drawing = root => {
  const head = path(root, "M10.747 5.093a6 6 0 0 1 6.841-2.882c.438.12.54.662.219.984L14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-2.882 6.842");
  const handle = path(root, "m13.5 13.5-7.88 7.88a1 1 0 0 1-2.999-3l7.88-7.88");
  const slash = path(root, "");
  const P = 1.8;
  const n = Math.SQRT1_2;
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const b = beats(t, P, play);
    const rock = .5 * play * wave(t, P) + b(0, .12, .36) - b(.9, 1.02, 1.26);
    const tug = .4 * play * wave(t, P, -.1) + b(.08, .2, .46) - b(.98, 1.1, 1.36);
    const saw = .5 * play * wave(t, P, -.22) + b(.18, .3, .58) - b(1.08, 1.2, 1.48);
    // Clockwise brings the lower jaw toward the slash, so that way turns half as far.
    const gape = b(.62, .8, 1.06) + .6 * b(1.5, 1.64, 1.8);
    const flex = free * near * (1 - .5 * over);
    const whip = go * pulse(click, 0, .05, .8) * Math.sin(click * 26);
    const nudge = go * (pulse(click, .08, .24, .55) - .3 * pulse(click, .5, .72, .96));
    const gx = free * x, gy = free * y;
    const apart = .75 * hold - .45 * nudge;
    pose(head, { cx: 16.5, cy: 7.5, x: n * apart + .45 * gx, y: -n * apart + .4 * gy, turn: rock * (rock > 0 ? 5 : 10) - 5 * flex - 5 * gx, sx: 1 + .07 * flex + .06 * gape });
    pose(handle, { cx: 8, cy: 16, x: -n * apart + .3 * gx, y: n * apart + .35 * gy, turn: -6 * tug + 2 * gx });
    const turn = 3.5 * saw * Math.PI / 180;
    const c = Math.cos(turn), s = Math.sin(turn);
    const end = (d: number) => `${f(12 + d * (c - s))} ${f(12 + d * (s + c))}`;
    const bend = 2 * whip;
    set(slash, { d: `M${end(-10)}Q${f(12 + n * bend)} ${f(12 - n * bend)} ${end(10)}` });
  };
};

// The dumbwaiter sends trays down one after another and fills the top hatch after each.
export const CircleChevronsDown: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const trays = [0, 1, 2].map(() => path(root, "M-3-1.5l3 3 3-3"));
  const P = 2.1;
  // Two fixed hatches trade a tray. Keep the moving tray separate so a
  // release can blend to two clean chevrons at any point in the exchange.
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = (t % P) * 3 / P;
    const u = beat - Math.floor(beat);
    const arrive = play * pulse(u, .08, .52, .98);
    const sink = play * pulse(u, 0, .34, .81);
    const lift = play * pulse(u, .21, .57, 1);
    const bob = play * (pulse(u, .1, .42, .8) - .4 * pulse(u, .71, .89, 1));
    const pop = go * (pulse(click, 0, .15, .44) - .35 * pulse(click, .4, .62, .9));
    const dip = free * near * (1 - over);
    const cx = 12 + .85 * free * x;
    const cy = 12.5 + .4 * free * y;
    pose(trays[0], { cx: 0, cy: 0, x: cx, y: cy - 3 - 2 * lift + .9 * dip + 3 * hold - 2.1 * pop,
      sx: 1 + .06 * hold - .52 * lift + .24 * dip });
    pose(trays[1], { cx: 0, cy: 0, x: cx, y: cy + 3 + 1.85 * sink + 1.8 * dip + 1.6 * hold - .8 * pop,
      sx: 1 + .06 * hold - .59 * sink - .22 * dip });
    pose(trays[2], { cx: 0, cy: 0, x: cx, y: cy + 2.25 * (ramp(u, .2, .82) - .5) + 2.3 * hold - 1.45 * pop, sx: arrive });
    set(ring, { cy: 12 + .77 * bob + .25 * hold - .3 * go * pulse(click, .1, .24, .5) });
  };
};
