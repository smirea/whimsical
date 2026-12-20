import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;
const rad = Math.PI / 180;

// Hover play hands over to the reply and returns late, so click 0 paints the same pose as click 1.
function cue({ near, over, hold, click }: Pose) {
  const go = 1 - hold;
  const live = over * (carryHover(hold, click) + go * ramp(click, .4, 1));
  const look = go * (1 - .5 * over);
  return { go, live, look, lean: near * look };
}

// A beat that may run past the loop seam and finish at the start of the next lap.
const cyc = (beat: number, P: number, a: number, b: number, c: number) => pulse(beat, a, b, c) + pulse(beat + P, a, b, c);

// The two calendar rings hang through the top edge and swing from their lower ends.
function rings(root: SVGGElement) {
  return [8, 16].map(x => {
    const node = path(root, `M${x} 2v3`);
    return (turn: number, y = 0) => pose(node, { cx: x, cy: 5, turn, y });
  });
}

// Clock hands from the minute tip through the hub to the hour tip. Angles run clockwise from twelve.
function hands(node: SVGElement, cx: number, cy: number, minute: number, hour: number, short: number) {
  const m = minute * rad, h = hour * rad;
  set(node, { d: `M${f(cx + 6 * Math.sin(m))} ${f(cy - 6 * Math.cos(m))}L${f(cx)} ${f(cy)}l${f(short * Math.sin(h))} ${f(-short * Math.cos(h))}` });
}
// A point on the clock rim, with angles clockwise from three o'clock.
const rim = (a: number) => `${f(12 + 10 * Math.cos(a * rad))} ${f(12 + 10 * Math.sin(a * rad))}`;

// The relief clerk drops the vertical onto the bar like a slip on a hook. The page corner reaches for it and the rings swing in turn.
export const CalendarPlus: Drawing = root => {
  const sheet = part(root, "g");
  const page = path(sheet, "");
  const header = path(sheet, "M3 9h18");
  const [ringL, ringR] = rings(sheet);
  const plus = part(root, "g");
  const across = path(plus, "");
  const upright = path(plus, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2, beat = t % P;
    const lift = live * (cyc(beat, P, 0, .36, .5) + .5 * cyc(beat, P, 1, 1.24, 1.36));
    const thud = live * (cyc(beat, P, .44, .52, .8) + .55 * cyc(beat, P, 1.32, 1.4, 1.66));
    const reach = live * (cyc(beat, P, .06, .42, .9) + .45 * cyc(beat, P, 1.02, 1.3, 1.72));
    const swing = live * wave(t, P, .05);
    // After the second drop the slip bobs on its hook before the next lift.
    const bob = live * cyc(beat, P, 1.5, 1.78, 2.15) * wave(t, .36, .1);
    const spring = go * (pulse(click, 0, .14, .4) - .35 * pulse(click, .34, .54, .8));
    const jangle = go * pulse(click, .06, .16, 1) * wave(click, .22);
    // The open corner flares toward the plus to receive it and tucks in when the slip is pressed home.
    const c = .35 * lean + 1.15 * reach - .45 * hold;
    set(page, { d: `M${f(21 + .4 * c)} ${f(11.5 + 1.1 * c)}L21 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.3L${f(13.3 + 1.1 * c)} ${f(21 + .4 * c)}` });
    pose(header, { y: .3 * y * look + .25 * thud });
    // The planner swings on its wall hook and jolts under each slip.
    pose(sheet, { cx: 12, cy: 2, turn: 2.2 * live * wave(t, P, -.08), x: .45 * x * look, y: .45 * y * look + .35 * thud - .25 * jangle });
    ringL(4 * x * look + 22 * swing + 24 * jangle, -.4 * lean + .45 * hold + .3 * live * wave(t, P / 2, .3));
    ringR(4 * x * look + 22 * live * wave(t, P, .57) - 24 * jangle, -.4 * lean + .45 * hold + .3 * live * wave(t, P / 2, .8));
    // The vertical rises clear, leaning in from its top, then drops onto the bar and squashes it.
    const top = 15 - 2 * lift + .9 * thud, bottom = 21 - 1.4 * lift - .15 * thud;
    set(upright, { d: `M${f(19 - .9 * lean - .5 * lift)} ${f(top)}L19 ${f(bottom)}` });
    const h = 3 + .55 * thud;
    set(across, { d: `M${f(19 - h)} ${f(18 + .45 * thud)}H${f(19 + h)}` });
    pose(plus, { cx: 19, cy: 18, x: .9 * x * look - .7 * lean - .75 * hold, y: .9 * y * look - .55 * lean - .75 * hold - .9 * spring + .55 * bob,
      turn: 4 * bob, sx: 1 - .16 * hold + .26 * spring });
  };
};

// The archivist circles his glass over the corner. The weeks swell beneath it and the rings bend down to peer.
export const CalendarSearch: Drawing = root => {
  const right = path(root, "M16 2v3");
  const page = path(root, "M21 10.69V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.25");
  const handle = path(root, "");
  const header = path(root, "");
  const ring = path(root, "M8 2v3");
  const lens = part(root, "circle", { r: 3 });
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    // He runs the glass round the corner a week at a time, in six quick hops per lap.
    const u = beat / P * 6, hop = Math.floor(u), frac = u - hop;
    const phi = Math.PI / 3 * (hop + ramp(frac, 0, .45));
    const ox = live * Math.sin(phi), oy = -live * Math.cos(phi);
    const trail = live * pulse(frac, 0, .22, .75);
    const hum = live * cyc(beat, P, .9, 1.1, 1.5) * (.5 + .5 * wave(t, .16));
    const peerL = live * cyc(beat, P, .3, .7, 1.2), peerR = live * cyc(beat, P, .65, 1.05, 1.6);
    const dart = go * (pulse(click, 0, .12, .36) - .3 * pulse(click, .3, .5, .75));
    const wag = go * pulse(click, .05, .14, 1) * wave(click, .24);
    const cx = 18 - 1.05 * lean + .7 * x * look + 1.1 * ox - .4 * hold - 1.5 * dart;
    const cy = 17 - .95 * lean + .7 * y * look + .7 * oy - .4 * hold - 1.3 * dart;
    const r = 3 + .3 * hum - .45 * hold;
    set(lens, { cx: f(cx), cy: f(cy), r: f(r) });
    // The handle hangs from the rim and lags behind the circling glass.
    const a = (45 - 28 * trail + 4 * x * look + 34 * wag) * rad, l = 2.65 - .5 * hold;
    const hx = Math.cos(a), hy = Math.sin(a);
    set(handle, { d: `M${f(cx + r * hx)} ${f(cy + r * hy)}l${f(l * hx)} ${f(l * hy)}` });
    // A swelling travels along the header as the weeks slide under the glass.
    const at = 12 + 5.5 * Math.sin(phi - .4), bump = .85 * live + .35 * hold;
    set(header, { d: `M3 9H${f(at - 2.5)}Q${f(at)} ${f(9 - bump)} ${f(at + 2.5)} 9H21` });
    pose(page, { x: .3 * x * look, y: .3 * y * look });
    pose(ring, { cx: 8, cy: 5, turn: 5 * x * look + 13 * peerL + 6 * lean, y: .55 * peerL + .3 * hold });
    pose(right, { cx: 16, cy: 5, turn: 5 * x * look + 13 * peerR + 6 * lean, y: .55 * peerR + .3 * hold });
  };
};

// The cook strikes once, then harder. The header jumps at the second blow and the rings rattle one after the other.
export const CalendarX: Drawing = root => {
  const desk = part(root, "g");
  const [ringL, ringR] = rings(desk);
  part(desk, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const header = path(desk, "");
  const cross = part(desk, "g");
  const first = path(cross, "");
  const second = path(cross, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.8, beat = t % P;
    const strike = live * cyc(beat, P, 0, .09, .34);
    const harder = live * cyc(beat, P, .28, .36, .66);
    const jump = live * (cyc(beat, P, .34, .46, .72) - .3 * cyc(beat, P, .66, .8, 1));
    const rattleL = live * cyc(beat, P, .42, .5, .86) * wave(t, .14);
    const rattleR = live * cyc(beat, P, .64, .72, 1.1) * wave(t, .14, .3);
    const glare = live * cyc(beat, P, .72, 1.2, 1.86) * wave(t, .44, .2);
    const splay = go * (pulse(click, 0, .16, .42) - .3 * pulse(click, .36, .56, .8));
    const sulk = go * pulse(click, .2, .55, 1);
    set(header, { d: `M3 ${f(9 - 1.05 * jump + .3 * hold)}h18` });
    ringL(4 * x * look + 22 * rattleL - 15 * sulk, .45 * hold + .5 * sulk - .4 * jump);
    ringR(4 * x * look + 22 * rattleR + 15 * sulk, .45 * hold + .5 * sulk - .25 * jump);
    // Each stroke streaks on past its tail, the second one further. A clench shortens both and a splay flattens the cross.
    const k = 2 * (1 + .1 * lean - .28 * hold + .12 * splay);
    const ax = k * (1 + .38 * splay), ay = k * (1 - .22 * splay);
    const e1 = .85 * strike, e2 = 1.1 * harder;
    set(first, { d: `M${f(12 + ax + .25 * lean)} ${f(15 - ay - .25 * lean)}L${f(12 - ax - e1)} ${f(15 + ay + e1)}` });
    set(second, { d: `M${f(12 - ax)} ${f(15 - ay)}L${f(12 + ax + e2)} ${f(15 + ay + e2)}` });
    pose(desk, { cx: 12, cy: 21, turn: -2 * strike + 2.6 * harder + 2.2 * glare, x: .45 * x * look, y: .45 * y * look + .35 * strike + .45 * harder });
    pose(cross, { cx: 12, cy: 15, x: .55 * x * look, y: .45 * y * look + .25 * strike + .3 * harder + .3 * hold,
      turn: -6 * lean + 3 * x * look + 6 * glare });
  };
};

// The chip recites its number by pulling its lines out like drawers. The clipped corner flexes in as it frets.
export const CardSim: Drawing = root => {
  const token = part(root, "g");
  const upright = path(token, "");
  const card = path(token, "");
  const across = path(token, "");
  const square = part(token, "rect", { x: 8, y: 10, width: 8, height: 8, rx: 2 });
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    const right = live * cyc(beat, P, 0, .2, .5);
    const down = live * cyc(beat, P, .45, .65, .95);
    const left = live * cyc(beat, P, .9, 1.1, 1.4);
    const tug = live * cyc(beat, P, 1.38, 1.54, 1.82);
    const thump = live * (cyc(beat, P, .4, .5, .68) + cyc(beat, P, .86, .96, 1.14) + cyc(beat, P, 1.32, 1.42, 1.6) + .6 * cyc(beat, P, 1.74, 1.84, 2.04));
    const flex = live * (cyc(beat, P, .1, .5, 1) + .7 * cyc(beat, P, 1.1, 1.5, 2.05));
    const fidget = live * wave(t, P, .3);
    const pop = go * (pulse(click, 0, .12, .36) - .4 * pulse(click, .3, .48, .72));
    const snap = go * (pulse(click, .08, .18, .42) - .35 * pulse(click, .38, .55, .8));
    // The diagonal bows toward the card's middle, or flicks outward when it snaps.
    const k = .5 * lean + 1.9 * flex + .7 * hold - 2.2 * snap;
    set(card, { d: `M14.172 2a2 2 0 0 1 1.414.586q${f(1.914 - k)} ${f(1.914 + k)} 3.828 3.828A2 2 0 0 1 20 7.828V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z` });
    pose(card, { x: .25 * x * look, y: .25 * y * look, cy: 22, sy: 1 - .02 * hold });
    const chip = { cx: 12, cy: 14, x: .7 * x * look, y: .7 * y * look + .4 * hold,
      turn: 8 * x * look + 7 * lean + 3.5 * fidget, sx: 1 + .07 * thump - .16 * hold + .14 * pop };
    pose(square, chip);
    pose(token, { cx: 12, cy: 22, turn: 2.4 * live * wave(t, P / 2, .2) - 1.5 * tug });
    const slide = 1.25 * (right - left);
    set(across, { d: `M${f(8 + slide)} 14h8` });
    pose(across, chip);
    set(upright, { d: `M12 ${f(14 + 1.15 * down + .75 * tug)}v4` });
    pose(upright, chip);
  };
};

const CORNERS = [[7.5, 7.5], [17.5, 5.5], [19.5, 16.5], [7.5, 16.5]];
// Pips leave clockwise from the top right and come back the other way, front pip first,
// so every corner empties well before the next pip lands in it.
const OUT = [.36, 0, .12, .24], BACK = [1.1, 1.46, 1.34, 1.22], HOP = .34;
// Each landing tips the scales toward its side: [time, right?, bottom?].
const LANDINGS = [[.34, 1, 1], [.46, -1, 1], [.58, -1, -1], [.7, 1, -1], [1.44, -1, -1], [1.56, -1, 1], [1.68, 1, 1], [1.8, 1, -1]];

// The night clerks trade corners one at a time while the axes tip like scales under each landing.
export const ChartQuadrant: Drawing = root => {
  const upright = path(root, "");
  const across = path(root, "");
  const frame = path(root, "");
  const dots = CORNERS.map(() => part(root, "circle", { r: .5, fill: "currentColor" }));
  return p => {
    const { x, y, over, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    // On exit the player freezes the clock. Settle towards the nearer arrangement
    // so a completed swap never sends all four pips back across the axes together.
    const w = ramp(over, 0, .3), k = beat >= .35 && beat < 1.45 ? 1 : 0;
    let side = 0, low = 0;
    for (const [at, sx, sy] of LANDINGS) {
      const knock = cyc(beat, P, at - .05, at + .03, at + .32) - .45 * cyc(beat, P, at + .2, at + .32, at + .55);
      side += sx * knock; low += sy * knock;
    }
    // Who moved my pip? Between the waves the pips shuffle in place and the frame corner flexes.
    const fidget = live * (cyc(beat, P, .74, .88, 1.08) + cyc(beat, P, 1.84, 2, 2.26));
    const tip = live * (side + .35 * wave(t, P / 2, .1)), rock = live * (low + .3 * wave(t, P / 2, .35));
    const flex = live * (cyc(beat, P, .76, .92, 1.14) + cyc(beat, P, 1.86, 2.04, 2.38)) + .5 * fidget;
    const scatter = go * (pulse(click, 0, .14, .4) - .35 * pulse(click, .34, .52, .78));
    const cx = 13 + .85 * x * look, cy = 12 + .85 * y * look + .3 * hold;
    const ta = Math.tan((5 * tip + 2 * x * look) * rad), tb = Math.tan((-4 * rock - 2 * x * look) * rad);
    set(across, { d: `M3 ${f(cy - (cx - 3) * ta)}L21 ${f(cy + (21 - cx) * ta)}` });
    set(upright, { d: `M${f(cx - (cy - 3) * tb)} 3L${f(cx + (21 - cy) * tb)} 21` });
    const r = 2 + 1.5 * flex - .5 * hold + .4 * scatter;
    set(frame, { d: `M3 3V${f(21 - r)}a${f(r)} ${f(r)} 0 0 0 ${f(r)} ${f(r)}H21` });
    dots.forEach((dot, i) => {
      const [hx, hy] = CORNERS[i], [nx, ny] = CORNERS[(i + 1) % 4];
      const s = ramp(beat, OUT[i], OUT[i] + HOP) - ramp(beat, BACK[i], BACK[i] + HOP);
      const u = k + w * (s - k);
      // Hop outward over the axis between corners.
      const mx = (hx + nx) / 2 - 13, my = (hy + ny) / 2 - 12, m = Math.hypot(mx, my);
      const arc = 1.6 * Math.sin(Math.PI * u) * (1 - .4 * hold);
      let dx = hx + (nx - hx) * u + arc * mx / m + .7 * x * look;
      let dy = hy + (ny - hy) * u + arc * my / m + .7 * y * look;
      // Each pip bobs on its own count while they wait, so the wait never goes still.
      dy -= .9 * fidget * Math.abs(wave(t + i * .07, .24));
      // Whichever pip sits in the top right corner hops, so a finished lap looks the same as a fresh one.
      dy -= 1.5 * lean * Math.max(0, 1 - Math.hypot(dx - 17.5, dy - 5.5) / 5);
      dx += (dx - 13) * .3 * scatter + .3 * hold * (cx - dx);
      dy += (dy - 12) * .3 * scatter + .3 * hold * (cy - dy);
      set(dot, { cx: f(dx), cy: f(dy) });
    });
  };
};

const BOARD = "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2";
function clipboard(root: SVGGElement) {
  const clip = part(root, "rect", { width: 8, height: 4, x: 8, y: 2, rx: 1, ry: 1 });
  return { clip, board: path(root, BOARD) };
}

// The stocktaker slides her dash left and pares it down. The clip nods twice and the dash creeps back a step at a time.
export const ClipboardMinus: Drawing = root => {
  const body = part(root, "g");
  const { clip, board } = clipboard(body);
  const dash = path(body, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.4, beat = t % P;
    // She rocks as she counts under her breath, two counts to a lap.
    const rock = live * wave(t, P / 2, .05);
    // Out in one movement, back in two careful steps.
    const pare = live * (ramp(beat, 0, .5) - .5 * ramp(beat, 1.2, 1.5) - .5 * ramp(beat, 1.8, 2.15));
    const nod = live * (cyc(beat, P, .4, .56, .8) + .6 * cyc(beat, P, .76, .9, 1.12));
    const narrow = live * (.5 - .5 * wave(t, P, .1));
    const count = live * pulse(beat, .5, .85, 1.2) * wave(t, .3);
    const spring = go * (pulse(click, 0, .14, .38) - .35 * pulse(click, .32, .5, .75));
    const even = go * pulse(click, .1, .2, 1) * wave(click, .3);
    pose(clip, { cx: 12, cy: 6, x: .35 * x * look, y: .3 * y * look + .55 * nod - .9 * spring, turn: 5 * x * look,
      sx: 1 + .1 * hold, sy: 1 - .2 * nod - .38 * hold + .2 * spring });
    pose(board, { cx: 12, cy: 13, x: .3 * x * look, y: .3 * y * look + .2 * hold, sx: 1 - .08 * narrow - .03 * hold, sy: 1 });
    pose(body, { cx: 12, cy: 22, turn: 2.4 * rock, x: .35 * rock });
    // Pressure lifts the dash toward the clip and shortens it as if bitten.
    const left = 9 + .7 * lean - 1.3 * pare + .2 * count + 1 * hold + .8 * even;
    const right = 15 - .7 * lean - 3.6 * pare + .2 * count - 1 * hold + .3 * even;
    const dy = 14 + .9 * y * look - 1.3 * hold;
    set(dash, { d: `M${f(left + .9 * x * look)} ${f(dy)}H${f(right + .9 * x * look)}` });
  };
};

// The junior thrusts his pen out, wags it in offer and scribbles the air. The open edge of the board leans after it.
export const ClipboardPen: Drawing = root => {
  const edge = path(root, "");
  const pen = path(root, "M21.34 15.664a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z");
  const board = path(root, "M8 22H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2");
  const clip = part(root, "rect", { x: 8, y: 2, width: 8, height: 4, rx: 1 });
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2, beat = t % P;
    const poke = live * cyc(beat, P, 0, .2, .5);
    const wag = live * wave(t, P / 2, .15);
    const scribble = live * cyc(beat, P, 1, 1.25, 1.75);
    const perk = live * (cyc(beat, P, .18, .36, .66) + .5 * cyc(beat, P, 1.2, 1.34, 1.6));
    const sway = live * (cyc(beat, P, .26, .66, 1.16) + .45 * cyc(beat, P, 1.3, 1.6, 2.05));
    const twirl = go * (pulse(click, 0, .16, .42) - .3 * pulse(click, .36, .55, .8));
    const clap = go * (pulse(click, .18, .26, .36) + .7 * pulse(click, .36, .44, .56));
    // He holds the pen out from the board, scribbles small loops in the air, and plants the nib under pressure.
    const sx = .45 * scribble * wave(t, .22), sy = .45 * scribble * wave(t, .22, .25);
    pose(pen, { cx: 16.8, cy: 16.8, x: .9 * x * look + .7 * lean + .85 * poke + sx - .35 * hold,
      y: .65 * y * look - .3 * lean - .2 * poke + sy + .4 * hold, turn: -6 * lean + 9 * wag + 7 * hold - 40 * twirl });
    const s = .35 * lean + 1.1 * sway - .3 * hold;
    // Bend more than stretch so the end stays above the pen's cap.
    set(edge, { d: `M16 4h2a2 2 0 0 1 2 2q0 ${f(1 + .35 * s)} ${f(-.9 * s)} ${f(2 + .7 * s)}` });
    pose(edge, { x: .3 * x * look, y: .3 * y * look });
    pose(board, { x: .3 * x * look, y: .3 * y * look + .2 * hold });
    pose(clip, { cx: 12, cy: 4, x: .35 * x * look, y: .3 * y * look - .7 * perk, turn: 4 * x * look,
      sy: 1 + .14 * perk - .3 * hold - .45 * clap, sx: 1 + .1 * hold });
  };
};

// The cook's boy slips the vertical down onto the dash while the clip pointedly looks away, then ducks it out of sight.
export const ClipboardPlus: Drawing = root => {
  const body = part(root, "g");
  const { clip, board } = clipboard(body);
  const plus = part(body, "g");
  const dash = path(plus, "");
  const upright = path(plus, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2.2, beat = t % P;
    const rise = live * cyc(beat, P, 0, .42, .62);
    const land = live * cyc(beat, P, .55, .64, .9);
    const away = live * (cyc(beat, P, .12, .42, .72) - .65 * cyc(beat, P, .66, .88, 1.15));
    const widen = live * cyc(beat, P, .58, .8, 1.25);
    const duck = live * cyc(beat, P, 1.2, 1.5, 1.98);
    const pop = go * (pulse(click, 0, .13, .38) - .35 * pulse(click, .32, .5, .74));
    const wink = go * pulse(click, .2, .3, .46);
    // The board shuffles sideways, whistling, as if nothing was added.
    const shuffle = live * wave(t, P, -.05);
    pose(body, { cx: 12, cy: 22, x: 1.1 * shuffle, turn: -2.5 * shuffle + 2 * away });
    pose(clip, { cx: 12, cy: 6, x: .35 * x * look, y: .3 * y * look, turn: -13 * away + 5 * x * look + 6 * wink,
      sx: 1 + .1 * hold, sy: 1 - .36 * hold - .5 * wink });
    pose(board, { x: .3 * x * look, y: .3 * y * look + .2 * hold });
    // The vertical always crosses the dash, so the plus never reads as a minus.
    const top = 11 + .7 * lean - 1.8 * rise + .7 * land + 1.1 * duck;
    const bottom = 17 + .7 * lean - 1.2 * rise - .2 * land + .3 * duck;
    set(upright, { d: `M12 ${f(bottom)}V${f(top)}` });
    const h = 3 + .9 * widen;
    set(dash, { d: `M${f(12 - h)} ${f(14 + .3 * land)}H${f(12 + h)}` });
    const k = 1 - .24 * hold + .3 * pop;
    pose(plus, { cx: 12, cy: 14, x: .85 * x * look, y: .85 * y * look, sx: k });
  };
};

// The station clock leans its minute hand back while the hour hand tugs ahead. The plus ticks like a pendulum and the rim parts its gap.
export const ClockPlus: Drawing = root => {
  const arms = path(root, "");
  const plus = part(root, "g");
  path(plus, "M16 19h6");
  const upright = path(plus, "");
  const ring = path(root, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 2, beat = t % P;
    const back = live * (cyc(beat, P, 0, .3, .8) + .55 * cyc(beat, P, 1, 1.25, 1.7));
    const tug = live * (cyc(beat, P, .1, .42, .95) + .55 * cyc(beat, P, 1.1, 1.38, 1.85));
    const tick = live * Math.tanh(2.6 * wave(t, P / 4, .1)) / Math.tanh(2.6);
    const gap = live * (cyc(beat, P, .15, .5, 1.1) + .5 * cyc(beat, P, 1.15, 1.45, 1.95));
    const spring = go * (pulse(click, 0, .15, .42) - .35 * pulse(click, .36, .55, .82));
    const beats = go * (pulse(click, .06, .14, .28) + .7 * pulse(click, .3, .38, .54));
    const cx = 12 + .45 * x * look, cy = 12 + .45 * y * look + .25 * hold;
    hands(arms, cx, cy, -10 * lean + 10 * x * look - 24 * back + 36 * hold - 32 * spring,
      116.565 + 20 * tug - 34 * hold + 22 * spring, Math.hypot(3.644, 1.822));
    const g = 3 * lean + 9 * gap - 2.5 * hold;
    set(ring, { d: `M${rim(7.28 - g)}A10 10 0 1 0 ${rim(82.72 + g)}` });
    pose(ring, { x: cx - 12, y: cy - 12 });
    set(upright, { d: `M19 ${f(16 - 1 * tick)}v6` });
    const k = 1 - .15 * hold + .25 * beats;
    pose(plus, { cx: 19, cy: 19, x: .85 * x * look, y: .85 * y * look, sx: k });
  };
};

// Three ticks forward that drop back with a bump, then two more that give up sooner. Every lap ends at rest.
function ratchet(b: number) {
  return (ramp(b, 0, .08) + ramp(b, .2, .28) + ramp(b, .4, .48)) / 3 - ramp(b, .62, .8) - .25 * pulse(b, .75, .86, 1)
    + .5 * ((ramp(b, 1, 1.08) + ramp(b, 1.2, 1.28)) / 2 - ramp(b, 1.42, 1.58));
}

// The chess timekeeper's hands strain for the next move and fall back. The cross scissors shut and the rim end trembles toward it.
export const ClockX: Drawing = root => {
  const arms = path(root, "");
  const ring = path(root, "");
  const cross = part(root, "g");
  const first = path(cross, "");
  const second = path(cross, "");
  return p => {
    const { x, y, hold, click, t } = p;
    const { go, live, look, lean } = cue(p);
    const P = 1.9, beat = t % P;
    const strain = live * ratchet(beat), follow = live * ratchet(beat - .07);
    const scissor = live * Math.tanh(2.2 * wave(t, P / 3, .1)) / Math.tanh(2.2);
    const shiver = live * (cyc(beat, P, .25, .45, .8) + .5 * cyc(beat, P, 1.2, 1.36, 1.62));
    const loosen = go * (pulse(click, 0, .16, .44) - .3 * pulse(click, .38, .58, .84));
    const tremble = go * pulse(click, .08, .18, 1) * wave(click, .1);
    const cx = 12 + .45 * x * look, cy = 12 + .45 * y * look + .2 * hold;
    hands(arms, cx, cy, 8 * x * look + 34 * strain - 6 * hold + 7 * tremble,
      116.565 + 14 * follow - 3 * x * look - 4 * hold - 5 * tremble, Math.hypot(3.034, 1.517));
    // The near end of the rim reaches toward the cross in small shivers, never into it.
    const e = 5 * shiver * (.5 + .5 * wave(t, .1)) + 1.5 * lean - 2 * hold;
    set(ring, { d: `M${rim(84.26)}A10 10 0 1 1 ${rim(5.74 + e)}` });
    pose(ring, { x: cx - 12, y: cy - 12 });
    const k = 2.5 * Math.SQRT2 * (1 + .12 * lean - .24 * hold + .2 * loosen);
    // The blades turn in opposite directions and stay a tall or flat X, never a plus.
    const a = (13 * scissor - 7 * hold + 9 * loosen) * rad;
    const u = [Math.cos(Math.PI / 4 + a), Math.sin(Math.PI / 4 + a)], v = [Math.cos(3 * Math.PI / 4 - a), Math.sin(3 * Math.PI / 4 - a)];
    set(first, { d: `M${f(19.5 - k * u[0])} ${f(19.5 - k * u[1])}L${f(19.5 + k * u[0])} ${f(19.5 + k * u[1])}` });
    set(second, { d: `M${f(19.5 - k * v[0])} ${f(19.5 - k * v[1])}L${f(19.5 + k * v[0])} ${f(19.5 + k * v[1])}` });
    pose(cross, { cx: 19.5, cy: 19.5, x: .9 * x * look, y: .9 * y * look, turn: 3 * x * look });
  };
};
