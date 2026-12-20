import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

const f = (v: number) => Math.round(1000 * v) / 1000;
const rad = Math.PI / 180;

// The hover weight keeps the visible pose through the first frames of a click,
// then hands over to the reply. Beats wrap the seam so late parts finish their move.
function cue({ near, x, y, t, over, hold, click }: Pose, period: number) {
  const free = 1 - hold;
  const live = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
  const time = t % period;
  const beat = (a: number, b: number, c: number) => live * (pulse(time, a, b, c) + pulse(time + period, a, b, c));
  const swing = (n: number, phase = 0) => live * wave(t, period / n, phase);
  const tap = (a: number, b: number, c: number) => free * pulse(click, a, b, c);
  return { free, live, time, beat, swing, tap, gx: x * free, gy: y * free, shy: near * free };
}

// Soft limits keep a moving end clear of the frame without a hard stop.
const floor = (v: number, lo: number, k = .8) => v >= lo + k ? v : lo + k * k / (2 * k - v + lo);
const ceil = (v: number, hi: number, k = .8) => -floor(-v, -hi, k);

const FOLD = "M14 2v5a1 1 0 0 0 1 1h5";
// The dog-ear stays pinned at both ends while its corner flaps.
const fold = (node: SVGPathElement, lift: number) =>
  set(node, { d: Math.abs(lift) < 1e-3 ? FOLD : `M14 2L${f(14 - lift)} ${f(7 - lift)}q0 1 1 1L20 8` });

// Eight teeth round a hub at 18,18. Any multiple of 45 degrees is the rest pose.
function cog(root: SVGGElement, teeth: string[]) {
  const g = part(root, "g");
  for (const d of teeth) path(g, d);
  part(g, "circle", { cx: 18, cy: 18, r: 3 });
  return g;
}

// An arc of a turned ellipse between two parameter angles, with its start point.
function arc(cx: number, cy: number, rx: number, ry: number, rot: number, a0: number, a1: number) {
  const c = Math.cos(rot * rad), s = Math.sin(rot * rad);
  const at = (a: number) => [cx + rx * Math.cos(a) * c - ry * Math.sin(a) * s, cy + rx * Math.cos(a) * s + ry * Math.sin(a) * c];
  const [x0, y0] = at(a0), [x1, y1] = at(a1);
  return { x0, y0, d: `A${f(rx)} ${f(ry)} ${f(rot)} ${Math.abs(a1 - a0) > Math.PI ? 1 : 0} ${a1 > a0 ? 1 : 0} ${f(x1)} ${f(y1)}` };
}
const angle = (x: number, y: number, cy: number) => Math.atan2((y - cy) / 3, (x - 12) / 9);

type Barrel = { lift?: number; tilt?: number; lean?: number; sink?: number; sway?: number; swell?: number; roll?: number; w?: number; wall?: number; trim?: number; flat?: number };

// The Lucide drum. Walls run from the lid ends to the fixed foot, so a tipped,
// sunk or leaning lid keeps every band and wall attached.
function drum(root: SVGGElement, wallEnd: number, bands: number[][], baseEnd: number[]) {
  const lid = part(root, "ellipse", { cx: 12, cy: 5, rx: 9, ry: 3 });
  const wall = path(root, "");
  const rims = bands.map(() => path(root, ""));
  const body = path(root, "");
  const spans = bands.map(([x0, y0, x1, y1]) => [angle(x0, y0, 12), angle(x1, y1, 12)]);
  const foot = angle(baseEnd[0], baseEnd[1], 19);
  return ({ lift = 0, tilt = 0, lean = 0, sink = 0, sway = 0, swell = 0, roll = 0, w = 1, wall: dw = 0, trim = 0, flat = 0 }: Barrel) => {
    const rx = 9 * w, cx = 3 + rx;
    const ly = 5 - lift, lx = cx + lean * (19 - ly) / 14;
    const c = Math.cos(tilt * rad), s = Math.sin(tilt * rad);
    const ax = lx - rx * c, ay = ly - rx * s, bx = lx + rx * c, by = ly + rx * s;
    const leftX = (y: number) => ax + (3 - ax) * (y - ay) / (19 - ay);
    const rightX = (y: number) => bx + (3 + 2 * rx - bx) * (y - by) / (19 - by);
    set(lid, { cx: f(lx), cy: f(ly), rx: f(rx), ry: f(3 + flat) });
    pose(lid, { cx: lx, cy: ly, turn: tilt });
    const ey = wallEnd + dw + .6 * sink;
    set(wall, { d: `M${f(rightX(ey))} ${f(ey)}L${f(bx)} ${f(by)}` });
    const bandY = 12 + sink, bandX = leftX(bandY) + rx;
    rims.forEach((node, i) => {
      const a = arc(bandX, bandY, rx, 3 + swell, sway, spans[i][0], spans[i][1] + trim / rx);
      set(node, { d: `M${f(a.x0)} ${f(a.y0)}${a.d}` });
    });
    const b = arc(cx, 19, rx, 3, roll, Math.PI, foot);
    set(body, { d: `M${f(ax)} ${f(ay)}L${f(b.x0)} ${f(b.y0)}${b.d}` });
  };
}

// The wheel winds the middle column wider two clicks at a time, strains, then
// slips back and the column slams shut. It never wins.
export const Columns3Cog: Drawing = root => {
  path(root, "M10.6 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5.6");
  const left = path(root, ""), mid = path(root, "");
  const gear = cog(root, ["m14.305 19.53.923-.382", "m15.229 16.852-.924-.383", "m16.852 15.228-.383-.923", "m16.852 20.772-.383.924",
    "m19.148 15.228.383-.923", "m19.53 21.696-.382-.924", "m20.773 16.852.922-.383", "m20.773 19.148.922.383"]);
  return state => {
    const { hold, click } = state;
    const { live, time, beat, tap, gx, gy, shy } = cue(state, 2);
    const wind = 45 * live * (ramp(time, .06, .2) + ramp(time, .62, .76) - 2 * ramp(time, 1.3, 1.58));
    const widen = live * (ramp(time, .08, .28) + ramp(time, .64, .84) - 2 * ramp(time, 1.32, 1.62));
    const kick = beat(.06, .16, .42) + beat(.62, .72, .98);
    const strain = beat(.82, 1.04, 1.34), slam = beat(1.48, 1.66, 1.95);
    // Pinch the middle before the wheel kicks the dividers apart.
    const pinch = shy * (1 - state.over) * (1 - ramp(click, 0, .08) + ramp(click, .4, 1));
    const a = .8 * pinch * state.near - .6 * widen - .45 * kick - .25 * strain + .6 * slam - 1.5 * hold + 1.1 * tap(0, .14, .4) - .35 * tap(.34, .52, .8);
    const b = -pinch + .75 * widen + .5 * kick + .35 * strain - .75 * slam - 2.3 * hold + 1.4 * tap(.03, .17, .44) - .45 * tap(.38, .56, .86);
    // The tops lead toward your side and the feet follow.
    set(left, { d: `M${f(9 + a + .5 * gx)} 3L${f(9 + a)} 21` });
    set(mid, { d: `M${f(15 + b + .6 * gx)} 3L${f(15 + b + .2 * gx)} ${f(10.6 + .5 * gy + .6 * strain)}` });
    // A lurch that is zero at both ends, so a retap under pressure has no turn to snap back from.
    const spin = (1 - hold) * (70 * pulse(click, 0, .26, .72) - 8 * pulse(click, .62, .76, .94));
    pose(gear, { cx: 18, cy: 18, turn: wind + 5 * strain * wave(state.t, .12) + 22 * shy + 14 * gx - 10 * gy - 18 * hold + spin,
      x: .75 * gx - .3 * shy - .3 * hold, y: .75 * gy - .3 * shy + .3 * hold,
      sx: 1 + .06 * shy - .1 * hold + .14 * tap(0, .1, .32) });
  };
};

// The cook turns the crank, the bands sway in turn and the lid trails behind.
export const DatabaseCog: Drawing = root => {
  const barrel = drum(root, 10.5, [[3, 12, 10.599, 14.963]], [11.148, 21.987]);
  const gear = cog(root, ["m14.305 19.53.923-.382", "m15.228 16.852-.923-.383", "m16.852 15.228-.383-.923", "m16.852 20.772-.383.924",
    "m19.148 15.228.383-.923", "m19.53 21.696-.382-.924", "m20.772 16.852.924-.383", "m20.772 19.148.924.383"]);
  return state => {
    const { hold, click } = state;
    const { live, time, swing, tap, gx, gy, shy } = cue(state, 2.4);
    const crank = 90 * live * (ramp(time, 0, 1.75) - ramp(time, 1.82, 2.36));
    const catchUp = tap(.15, .32, .6) - .35 * tap(.5, .7, .95);
    barrel({
      lift: .5 * shy - .4 * gy + .35 * swing(2, -.3) + .9 * tap(.1, .28, .55) - .3 * hold,
      tilt: -3 * gx + 5 * swing(2, -.25) - 3 * hold + 7 * catchUp,
      lean: -1.6 * hold + .8 * tap(0, .15, .4),
      sway: 6 * swing(2), roll: 4.5 * swing(2, -.12),
    });
    pose(gear, { cx: 18, cy: 18, turn: crank + 30 * shy + 12 * gx + 8 * gy - 14 * hold + (1 - hold) * (80 * pulse(click, 0, .24, .7) - 9 * pulse(click, .6, .74, .92)),
      x: .6 * gx - .5 * hold, y: .6 * gy - .5 * hold, sx: 1 + .05 * shy - .08 * hold + .12 * tap(0, .1, .3) });
  };
};

// Each night's coin tugs the bar out, the barrel sinks a notch and the lid
// sags after it. Then the whole thing sighs back up through the bung.
export const DatabaseMinus: Drawing = root => {
  const barrel = drum(root, 15, [[3, 12, 21, 12]], [13.318, 21.968]);
  const minus = path(root, "");
  return state => {
    const { hold, near, over, t } = state;
    const { live, time, beat, tap, gx, gy, shy } = cue(state, 2);
    const tug = beat(0, .12, .36) + beat(.8, .92, 1.16);
    const brace = beat(.36, .56, .76) + beat(1.62, 1.84, 2.02);
    const notch = live * (ramp(time, .1, .3) + ramp(time, .9, 1.1) - 2 * ramp(time, 1.4, 1.95));
    const dip = live * (ramp(time, .2, .45) + ramp(time, 1, 1.25) - 2 * ramp(time, 1.5, 2));
    // The lid settles with a small rock after every notch.
    const rock = beat(.36, .52, .74) + beat(1.16, 1.32, 1.54);
    const sigh = tap(.1, .3, .6) - .35 * tap(.5, .7, .95);
    // The first two losses take up the slack already in the lid and band.
    const approach = shy * (1 - over);
    const sag = approach + near * (live - .2 * dip) * (1 - ramp(t, 1.5, 2));
    const slack = approach + near * (live - .5 * notch) * (1 - ramp(t, 1.1, 1.4));
    const reach = approach + near * live * (1 - ramp(t, 0, .12));
    barrel({
      lift: -.55 * dip + .35 * shy - 1.25 * sag - .45 * gy - 1.5 * hold + .8 * sigh,
      tilt: -2.5 * gx + 1.5 * tug - 2.5 * rock,
      sink: .45 * notch + .45 * slack * near + .8 * hold - .4 * sigh, wall: .4 * notch + .5 * hold,
      flat: .25 * hold - .3 * tap(.1, .3, .6),
    });
    const dx = 1.1 * tug - .7 * brace + .6 * shy + .75 * reach + .5 * gx - .6 * hold + 1.1 * tap(0, .1, .32) - .3 * tap(.3, .48, .75);
    const end = ceil(22 + dx, 22.9), y = 19 + .6 * gy + .35 * notch + .25 * hold;
    set(minus, { d: `M${f(end)} ${f(y)}h-6` });
  };
};

// Three drops a loop, each landing a little harder, and the rim lifts higher every time.
export const DatabasePlus: Drawing = root => {
  const barrel = drum(root, 12.536, [[3, 12, 15.182, 14.806]], [13.318, 21.968]);
  const plus = part(root, "g");
  path(plus, "M19 16v6");
  path(plus, "M22 19h-6");
  return state => {
    const { hold } = state;
    const { live, time, tap, gx, gy, shy } = cue(state, 1.8);
    const v = time % .6, amp = live * [.75, .9, 1.15][Math.min(2, Math.floor(time / .6))];
    const hop = amp * pulse(v, 0, .16, .36), land = amp * pulse(v, .3, .38, .5);
    const rim = amp * pulse(v, .32, .42, .6), fill = amp * pulse(v, .34, .47, .6);
    const jump = tap(.06, .2, .45) - .3 * tap(.4, .58, .85);
    const pop = tap(0, .1, .32) - .25 * tap(.3, .45, .7);
    const ready = shy * (1 - state.over);
    const rise = 1.3 * hop - .4 * land - .6 * gy + .4 * shy + .65 * ready + hold + tap(0, .12, .36);
    barrel({
      lift: .9 * rim + .35 * shy + .55 * ready - .3 * gy - .4 * hold + 1.5 * jump,
      tilt: -2.5 * gx + 4 * jump,
      sink: -.6 * fill - .35 * ready * state.near + .2 * hold, swell: .5 * fill + .3 * hold,
      trim: 1.35 * Math.max(0, rise - .55) + 1.25 * pop + .4 * hold,
      wall: -.85 * rise - 1.1 * pop,
    });
    pose(plus, { cx: 19, cy: 19, x: .5 * gx - .4 * shy - .4 * ready - hold, y: -rise,
      sx: 1 + .25 * pop - .15 * hold + .08 * land });
  };
};

// The glass bobs up the staves and peers. Every band it nears shies away.
export const DatabaseSearch: Drawing = root => {
  const barrel = drum(root, 11.693, [[3, 12, 11.697, 14.998]], [12.28, 21.999]);
  const lens = part(root, "g");
  path(lens, "m22 22-1.875-1.875");
  part(lens, "circle", { cx: 18, cy: 18, r: 3 });
  return state => {
    const { hold } = state;
    const { live, time, beat, tap, gx, gy, shy } = cue(state, 2.2);
    // Up fast, peer left and right, half down, up again, peer, home with a dip.
    const bob = live * (ramp(time, 0, .25) - .8 * ramp(time, .6, .85) + .5 * ramp(time, .95, 1.15) - .7 * ramp(time, 1.5, 1.75));
    const peer = beat(.25, .35, .48) - beat(.42, .52, .65) + beat(1.15, 1.25, 1.38) - beat(1.32, 1.42, 1.55);
    const settle = beat(1.7, 1.85, 2.1);
    const sweep = beat(1.55, 1.84, 2.09) - .8 * beat(1.95, 2.14, 2.38);
    const swoop = tap(0, .14, .42);
    const tip = tap(.12, .3, .6) - .35 * tap(.5, .7, .95);
    const peek = shy * (1 - state.over);
    barrel({
      lift: .4 * shy - .3 * gy + .6 * tip, tilt: -2.5 * gx + 6 * tip + 1.5 * peer,
      sway: -5 * bob + 2 * peer + 3 * hold + 4 * sweep, sink: -.4 * bob - .85 * peek + .3 * hold,
      wall: -1.6 * bob - .5 * shy - .65 * peek - 2.3 * swoop - .45 * gx + .65 * settle,
      trim: 1.45 * bob + Math.max(0, peer) + .65 * (shy - gx) + 1.2 * swoop,
    });
    const cy = floor(18 - 2.1 * bob + .5 * settle - .4 * shy - .9 * peek + .6 * gy - 2.2 * hold - 2.6 * swoop + .5 * tap(.36, .55, .85), 14.4);
    pose(lens, { cx: 18, cy: 18, x: -.5 * bob - .9 * peer + .6 * gx - 1.4 * hold - .8 * tap(0, .18, .5), y: cy - 18,
      turn: 16 * peer + 24 * sweep + 8 * gx + 15 * peek * state.near + 25 * tap(0, .2, .5), sx: 1 + .06 * shy - .1 * hold });
  };
};

// The chalk cross snips twice, twice again, and the vat flinches left each time,
// its lid rattling until it remembers to hold its breath.
export const DatabaseX: Drawing = root => {
  const barrel = drum(root, 13.127, [[3, 12, 13.563, 14.954], [19.323, 13.744, 21, 12]], [13, 21.981]);
  const one = path(root, ""), two = path(root, "");
  return state => {
    const { hold, t } = state;
    const { beat, tap, gx, gy, shy } = cue(state, 1.6);
    const shut = beat(0, .06, .16) + beat(.2, .26, .38) + .8 * (beat(.8, .86, .96) + beat(1, 1.06, 1.18));
    const open = beat(1.48, 1.56, 1.64) + beat(.14, .18, .24) + .8 * (beat(.68, .76, .84) + beat(.94, .98, 1.04));
    const cower = beat(.05, .3, .75) + .8 * beat(.85, 1.1, 1.55);
    const rattle = (beat(.12, .2, .55) + .8 * beat(.92, 1, 1.35)) * wave(t, .1);
    const jolt = tap(.04, .13, .32) - .3 * tap(.28, .42, .65);
    barrel({
      lift: .3 * shy - .4 * gy + .25 * rattle - .6 * hold + 1.3 * jolt,
      tilt: -2.5 * gx + 3 * rattle - 5 * jolt,
      lean: -1.0 * cower - .5 * shy - 1.4 * hold, w: 1 - .04 * cower - .05 * hold,
    });
    const s = 15 * shut - 10 * open + 6 * shy + 11 * hold + 22 * tap(0, .07, .2) - 12 * tap(.18, .32, .55) + 4 * tap(.5, .62, .8);
    // Past about 20 degrees the cross starts to read as a bar, so the blades ease into that limit.
    const cut = ceil(s, 20, 5);
    const cx = 19.5 + .5 * gx - .3 * hold, cy = 19.5 + .5 * gy - .3 * hold, h = 3.536 * (1 - .08 * hold);
    const blade = (node: SVGPathElement, deg: number) => {
      const u = Math.cos(deg * rad) * h, v = Math.sin(deg * rad) * h;
      set(node, { d: `M${f(cx - u)} ${f(cy - v)}L${f(cx + u)} ${f(cy + v)}` });
    };
    blade(one, 45 + cut);
    blade(two, 135 - cut);
  };
};

// The pull climbs the teeth and nudges each one aside, checks the top, then
// slides home. Teeth always stay ahead of the pull.
export const FileArchive: Drawing = root => {
  const page = path(root, "");
  const corner = path(root, FOLD);
  const top = path(root, ""), mid = path(root, ""), low = path(root, "");
  const pull = part(root, "ellipse", { cx: 8, cy: 20, rx: 2, ry: 2 });
  return state => {
    const { hold } = state;
    const { live, time, beat, tap, gx, gy, shy } = cue(state, 2);
    const zip = tap(0, .14, .42) - .2 * tap(.36, .55, .85);
    // Three quick button checks up the teeth, a slide home, then one tug to be certain.
    const climb = live * (ramp(time, 0, .12) + ramp(time, .35, .47) + ramp(time, .7, .82) - 3 * ramp(time, 1.05, 1.35));
    const tug = beat(1.38, 1.5, 1.72) - .5 * beat(1.66, 1.8, 2.02);
    const takeUp = .85 * shy * (1 - state.over);
    const py = -1.05 * climb + 1.1 * tug + .45 * gy - .3 * shy - takeUp + .7 * hold - 2.6 * zip;
    const edge = 15.5 + Math.min(0, py) + .45 * gx + .35 * tug;
    const wallX = 4 - takeUp - .3 * climb - .75 * zip - .6 * beat(.33, .42, .6);
    set(page, { d: `M13.659 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2L${f(wallX)} ${f(edge)}` });
    const ry = 2 + .15 * hold + .1 * tug, rx = 2 - .1 * hold;
    set(pull, { cx: f(8 + .9 * gx - .5 * tug), cy: f(ceil(20 + py + ry, 23) - ry), rx: f(rx), ry: f(ry) });
    // Each tooth hops when the pull reaches it and never overlaps the one above.
    const hop = (a: number) => beat(a, a + .07, a + .3);
    const zipUp = (d: number, k: number) => -k * 2.6 * tap(Math.max(0, d / 2), .14 + d / 2, .5 + d / 2);
    const d3 = Math.min(-1.1 * hop(0) + .4 * tug + zipUp(-.04, .95) + .3 * gy + .5 * hold, py + 2 - ry);
    const d2 = Math.min(-.8 * hop(.35) + .25 * tug + zipUp(.1, .6) + .3 * gy + .3 * hold, d3 + 1.4);
    const d1 = Math.min(-.8 * hop(.7) + .15 * tug + zipUp(.2, .35) + .3 * gy + .15 * hold, d2 + 1.4);
    const close = beat(1.08, 1.2, 1.4);
    const split = Math.max(0, -d3) / 3;
    const part3 = .85 * hop(0) + 1.05 * split - .4 * close - .6 * tug;
    const part2 = -.8 * hop(.35) - 1.25 * split + .4 * close + .5 * tug;
    const part1 = .7 * hop(.7) + .95 * split - .35 * close - .4 * tug;
    set(low, { d: `M${f(8 + part3 + .3 * gx)} ${f(18 + d3)}v-2` });
    set(mid, { d: `M${f(8 + part2 + .3 * gx)} ${f(12 + d2)}v-1` });
    set(top, { d: `M${f(8 + part1 + .3 * gx)} ${f(7 + d1)}V${f(6 + d1)}` });
    fold(corner, .4 * shy + takeUp * state.near + 1.4 * tap(.12, .3, .58) - .5 * tap(.5, .68, .95) + .5 * beat(.78, .88, 1.05) + .6 * beat(1.45, 1.55, 1.75));
  };
};

// The rosette swings on its pin and the tails trail behind it, flaring at the bottom of each swing.
export const FileBadge: Drawing = root => {
  const page = path(root, "");
  const corner = path(root, FOLD);
  const badge = part(root, "g");
  const tails = path(badge, "");
  const rosette = part(badge, "ellipse", { cx: 6, cy: 14, rx: 3, ry: 3 });
  return state => {
    const { hold, t, click } = state;
    const { live, swing, tap, gx, gy, shy } = cue(state, 2.2);
    const sway = 10 * swing(2) + 2.5 * swing(4, .1);
    const speed = live * wave(t, 1.1, .25) ** 2;
    const lag = -1.1 * swing(2, -.1) + 1.4 * tap(.04, .14, .34) - .7 * tap(.3, .46, .7);
    const spread = .45 * speed + 1.1 * hold + .9 * tap(0, .1, .3) + .7 * shy;
    const r = lag + spread, l = lag - spread, up = .3 * spread;
    // Half a twirl, edge-on in the middle, round at both ends.
    const twirl = Math.sin(Math.PI * ramp(click, 0, .45)) ** 2 * (1 - hold);
    // Near, the rosette turns its face toward the pointer, slimming to that side.
    const cx = 6 + .7 * gx, cy = 14 + .4 * hold + .25 * gy;
    const rx = 3 + .35 * hold - 1.6 * twirl - .45 * Math.abs(gx) * (1 - twirl), ry = 3 - .7 * hold - .3 * Math.abs(gy);
    set(rosette, { cx: f(cx), cy: f(cy), rx: f(rx), ry: f(ry) });
    // Both roots ride the rosette's rim, so the ribbons stay pinned to it as it
    // narrows edge-on or slides toward the pointer.
    const right = 1.69 / 3 * rx, left = 1.688 / 3 * rx, rootY = f(cy + 2.479 / 3 * ry);
    set(tails, { d: `M${f(cx + right)} ${rootY}L${f(8.98 + r)} ${f(21.359 - up)}a.5.5 0 0 1-.698.591L${f(6.439 + lag)} ${f(21.101 - .6 * up)}`
      + `a1 1 0 0 0-.879.001L${f(3.714 + l)} ${f(21.952 - up)}a.5.5 0 0 1-.692-.593L${f(cx - left)} ${rootY}` });
    const turn = sway + 6 * gx + 8 * tap(.1, .3, .6);
    // Follow the outer ribbon tip in page coordinates, including its pendulum arc.
    const tipX = 6 + .5 * gx + (1 + .05 * shy) * ((2.98 + r) * Math.cos(turn * rad) - (12.359 - up) * Math.sin(turn * rad));
    set(page, { d: `M${f(Math.max(13, tipX + 3.7))} 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v3.3` });
    pose(badge, { cx: 6, cy: 9, turn, x: .5 * gx, y: .5 * gy - .4 * shy + .3 * hold, sx: 1 + .08 * shy });
    fold(corner, .3 * shy + .5 * tap(.2, .35, .6));
  };
};

// The box lifts its flaps to check the page is still there, rocking on its
// corner, and the page's ear flutters back.
export const FileBox: Drawing = root => {
  const corner = path(root, FOLD);
  path(root, "M14.692 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v3.804");
  const box = part(root, "g");
  const seams = path(box, "");
  path(box, "M2.995 13.014A2 2 0 0 0 2 14.744v3.516a2 2 0 0 0 .996 1.73l3 1.74a2 2 0 0 0 2.008 0l3-1.74A2 2 0 0 0 12 18.26v-3.517a2 2 0 0 0-.995-1.73l-3-1.742a2 2 0 0 0-1.892-.064z");
  path(box, "M7 16.5V22");
  return state => {
    const { hold } = state;
    const { beat, tap, gx, gy, shy } = cue(state, 2);
    // A big look, a quick one, then a last peek with the box leaning the other way.
    const open = beat(0, .25, .6) + .75 * beat(.8, 1, 1.3) + .6 * beat(1.5, 1.72, 2.02);
    const rock = beat(.15, .4, .75) - beat(.6, .85, 1.2) + .8 * beat(1.1, 1.35, 1.7) - .8 * beat(1.6, 1.85, 2.15);
    const flap = 18 * open + 20 * shy * (1 - .8 * tap(0, .12, .38)) - 5 * hold + 26 * tap(0, .12, .38) - 7 * tap(.32, .5, .78);
    const c = Math.cos(flap * rad), s = Math.sin(flap * rad);
    set(seams, { d: `M${f(7 - 4.736 * c + 2.748 * s)} ${f(16.5 - 4.736 * s - 2.748 * c)}L7 16.5L${f(7 + 4.737 * c - 2.748 * s)} ${f(16.5 - 4.737 * s - 2.748 * c)}` });
    pose(box, { cx: 7, cy: 21.8, turn: 4 * rock + 4 * gx - gy + 2 * shy + 4 * tap(.2, .38, .65),
      x: .25 * shy + .85 * gx, y: -.15 * shy + .75 * gy - 1.6 * tap(.04, .18, .45) + .3 * tap(.42, .58, .82),
      sx: 1 + .08 * hold, sy: 1 - .16 * hold });
    fold(corner, .7 * beat(.35, .45, .6) - .5 * beat(.55, .65, .82) + .6 * beat(1.35, 1.45, 1.6) - .4 * beat(1.55, 1.65, 1.85)
      + .45 * shy - .2 * gy + .6 * tap(.15, .3, .55));
  };
};

// The brackets take turns. Left jabs twice, right answers, left adds a word,
// right has the last one. The ear twitches at every change of speaker.
export const FileCode: Drawing = root => {
  const page = path(root, "");
  const corner = path(root, FOLD);
  const left = path(root, ""), right = path(root, "");
  return state => {
    const { hold } = state;
    const { beat, tap, gx, gy, shy } = cue(state, 2);
    const L = beat(0, .1, .3) + beat(.25, .35, .55) + beat(1.1, 1.2, 1.4);
    const R = beat(.48, .58, .75) + .7 * beat(.75, .85, 1.05) + beat(1.4, 1.6, 2.05);
    const flingL = tap(0, .12, .38) - .3 * tap(.32, .5, .8), flingR = tap(.03, .15, .42) - .3 * tap(.36, .54, .84);
    const spread = 2.5 + .3 * shy + .3 * hold + .3 * (flingL + flingR);
    const bracket = (node: SVGPathElement, arm: number, tip: number, dy: number) =>
      set(node, { d: `M${f(arm)} ${f(15 + dy - spread)}L${f(tip)} ${f(15 + dy)}L${f(arm)} ${f(15 + dy + spread)}` });
    const sx = .5 * gx, sy = .5 * gy;
    // Pinched, the tips press in harder than the arms, so the pair flattens instead of closing into a diamond.
    const ld = -.5 * shy - 1.4 * flingL, rd = .5 * shy + 1.4 * flingR;
    // Each wall bows away from its speaker, keeping the fold and bottom corners pinned.
    const west = f(4 - 1.35 * Math.max(0, 1.6 * L - sx - ld));
    const east = f(20 + 1.35 * Math.max(0, 1.5 * R + sx + rd));
    set(page, { d: `M6 22a2 2 0 0 1-2-2C${west} 17 ${west} 12 4 9V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8V9C${east} 12 ${east} 17 20 20a2 2 0 0 1-2 2z` });
    bracket(left, 10 + sx + ld + .3 * hold - .6 * L + .3 * R, 8 + sx + ld + 1.1 * hold - 1.6 * L + .45 * R, sy - .7 * L + .3 * R);
    bracket(right, 14 + sx + rd - .3 * hold + .6 * R - .3 * L, 16 + sx + rd - 1.1 * hold + 1.5 * R - .45 * L, sy - .7 * R + .3 * L);
    fold(corner, .5 * beat(.48, .56, .7) - .35 * beat(.62, .7, .85) + .5 * beat(1.38, 1.46, 1.6) - .35 * beat(1.52, 1.6, 1.75)
      + .3 * shy + .8 * tap(.1, .25, .5));
  };
};
