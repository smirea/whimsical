import { carryHover, clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Hover weight that survives a click without flashing the loop back in.
function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// Early payoff with a smaller settling beat, zero at both ends of the release.
function pop(click: number) {
  return pulse(click, 0, .13, .34) - .35 * pulse(click, .34, .48, .7);
}

// The same reply starting a little later, for the part that answers the leader.
const late = (click: number, delay: number) => pop(clamp((click - delay) / (1 - delay)));

// A decaying shake that is zero at both ends of the release.
function ring(click: number, cycles: number) {
  return Math.sin(2 * Math.PI * cycles * click) * (1 - click) * ramp(click, 0, .08);
}

// A smooth periodic bump that peaks at `at` and is seamless across the loop seam.
function bump(ph: number, at: number, sharp = 2) {
  return ((1 + Math.cos(2 * Math.PI * (ph - at))) / 2) ** sharp;
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pt = (px: number, py: number) => `${r3(px)} ${r3(py)}`;
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;
const S = Math.SQRT1_2;

// Linear up to `knee`, then eases smoothly toward `max`, so a part near its limit still moves.
function softCap(n: number, knee: number, max: number) {
  return n <= knee ? n : knee + (max - knee) * Math.tanh((n - knee) / (max - knee));
}

export const Warehouse: Drawing = root => {
  const all = part(root, "g");
  path(all, "M18 21V10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v11");
  const shell = path(all, "");
  const top = path(all, "M6 13h12");
  const low = path(all, "M6 17h12");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4, ph = phase(t, P);
    // A yawn: the top slat rolls up first, the bottom one follows, both hang, then drop with a clatter.
    const yawn1 = ramp(ph, .06, .32) * (1 - ramp(ph, .62, .72));
    const yawn2 = ramp(ph, .16, .42) * (1 - ramp(ph, .66, .76));
    const clatter = pulse(ph, .74, .8, .92), stir = pulse(ph, .84, .91, .98) - .6 * pulse(ph, .93, .99, 1.06) - .6 * pulse(ph, -.07, -.01, .06);
    // The top slat sinks a little before it rolls up, wrapping smoothly across the loop seam.
    const dip = h * pulse(ph < .5 ? ph + 1 : ph, .95, 1.03, 1.1);
    const rattle = free * ring(click, 3);
    // Hover takes over the gaze lift so an upward look cannot pin the slat at its cap before the yawn.
    const reach = (.9 * near - .5 * y) * (1 - .6 * h);
    const lift1 = softCap(2.3 * h * yawn1 + reach - .8 * dip - .5 * hold + 2.4 * free * pop(click) - .5 * h * clatter - .9 * h * stir, .8, 1.4);
    const lift2 = Math.min(3.4, 2.6 * h * yawn2 + .3 * near - .4 * y - .5 * hold + 2.8 * free * late(click, .07) - .6 * h * clatter);
    const y1 = 13 - lift1 + .25 * rattle, y2 = Math.max(y1 + 2.6, 17 - lift2 - .3 * rattle);
    // Slats tilt toward the visitor and sway while they hang half open.
    const tilt = .6 * x + .35 * h * wave(t, P / 2, .1) * (yawn1 + clatter) + .4 * h * stir;
    set(top, { d: `M${pt(6, y1 + tilt)}L${pt(18, y1 - tilt)}` });
    set(low, { d: `M${pt(6, y2 + .7 * tilt)}L${pt(18, y2 - .7 * tilt)}` });
    // The roof shrugs while the shutter hangs open and leans on the slats under pressure.
    const s = 1.1 * h * pulse(ph, .34, .5, .7) - .9 * h * stir + .3 * near - 1.1 * hold + 1.2 * free * late(click, .12);
    const a = .5 * h * pulse(ph, .4, .56, .76) - .3 * hold + .6 * free * late(click, .18);
    set(shell, { d: `M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V${r3(8 - s)}a2 2 0 0 1 1.132-1.803l7.95 ${r3(-3.974 - a)}a2 2 0 0 1 1.837 0l7.948 ${r3(3.974 + a)}A2 2 0 0 1 22 ${r3(8 - s)}z` });
    pose(all, { x: .5 * x, y: .4 * y + .3 * hold });
  };
};

export const Webcam: Drawing = root => {
  const all = part(root, "g");
  const head = part(all, "g");
  const face = part(head, "ellipse", { cx: 12, cy: 10, rx: 8, ry: 8 });
  const lens = part(head, "ellipse", { cx: 12, cy: 10, rx: 3, ry: 3 });
  const base = path(all, "M7 22h10");
  const neck = path(all, "M12 22v-4");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4, ph = phase(t, P);
    // She swivels to her good side and holds it, then sneaks a quick look the other way.
    const swivel = h * (-bump(ph, .28, 1.6) + .45 * bump(ph, .78, 3));
    const turn = Math.tanh(.9 * x + 1.4 * swivel);
    // The dramatic dilation lands just after she reaches her good side.
    const r = 3 + .7 * h * bump(ph, .38, 3) + .25 * near - .9 * hold + .8 * free * pop(click) + .3 * free * ring(click, 2);
    // The pupil darts ahead into the glance back, outside the turn's saturation, so it reads at any gaze.
    const dart = .85 * h * bump(ph, .75, 3);
    set(lens, { cx: r3(12 + 1.3 * turn + dart), cy: r3(10 + .9 * Math.tanh(y)), rx: r3(r * (1 - .22 * turn * turn)), ry: r3(r) });
    set(face, { rx: r3(8 - .45 * turn * turn) });
    // The stand leans opposite her turn so she stays balanced, catching up with the glance only later.
    const dx = .5 * x + .8 * h * bump(ph, .28, 1.6) - .25 * h * bump(ph, .9, 3), dy = .4 * y + .7 * hold - 1.3 * free * pop(click) + .4 * free * late(click, .25);
    pose(head, { x: dx, y: dy });
    set(neck, { d: `M12 22L${pt(12 + dx, 18 + dy)}` });
    const foot = .5 * swivel - .2 * x;
    set(base, { d: `M${pt(7, 22 - foot)}L${pt(17, 22 + foot)}` });
  };
};

export const Weight: Drawing = root => {
  const all = part(root, "g");
  const body = path(all, "");
  const loopRing = part(all, "circle", { cx: 12, cy: 5, r: 3 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.2, ph = phase(t, P);
    // He hauls himself up by the ring, the body stretches after, trembles at the top and thuds down.
    const haul = ramp(ph, .02, .3) * (1 - ramp(ph, .58, .64));
    const rise = ramp(ph, .06, .33), follow = rise * (1 - ramp(ph, .6, .66));
    const shake = Math.sin(2 * Math.PI * 13 * ph) * pulse(ph, .3, .45, .6);
    const thud = pulse(ph, .62, .67, .86), crouch = pulse(ph, .78, .91, 1), bounce = pulse(ph, .7, .77, .86);
    // Keep tension in the shoulders until the body catches up with the ring.
    const strain = near * free * (1 - over * rise * (1 - ramp(ph, .91, 1))) * (1 - pulse(click, 0, .13, .7));
    const lift = .55 * strain + 1.7 * h * haul + .8 * near - .4 * y - 1.1 * hold - .9 * h * thud + .9 * h * bounce - 1.1 * h * crouch + .9 * free * late(click, .1);
    const s = .65 * strain + 1.6 * h * follow + .5 * near - 1.1 * hold - .8 * h * thud - .9 * h * crouch + .6 * free * pop(click);
    const w = -.5 * strain + 1.1 * hold + .7 * h * thud + .6 * h * crouch - .4 * free * pop(click);
    const tx = .5 * x + .25 * h * shake;
    set(body, { d: `M${pt(6.5 - w + tx, 8 - s)}a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L${pt(19.4 + w + tx, 9.5 - s)}A2 2 0 0 0 ${pt(17.48 + w + tx, 8 - s)}Z` });
    // The ring jingles on its own a little after the body.
    const jingle = .7 * free * ring(click, 3), lead = .3 * Math.tanh((lift - s) / .3);
    set(loopRing, { cx: r3(12 + (.8 + 1.2 * strain) * x + .4 * h * shake + jingle), cy: r3(5 - s - lead) });
    pose(all, { x: .3 * x, y: .3 * y - 1.6 * free * pop(click) });
  };
};

// Wheat nodes along the stalk and their fraction of the way from root to tip.
const NODES: [number, number][] = [[5, 19], [9, 15], [13, 11]];

export const Wheat: Drawing = root => {
  const all = part(root, "g");
  const stalk = path(all, "M2 22 16 8");
  const grain = (d: string) => {
    const g = part(all, "g");
    path(g, d);
    return g;
  };
  const lefts = NODES.map(([nx, ny]) => grain(`M${nx - 1.53} ${ny - 6.47} ${nx} ${ny - 8}l1.53 1.53a3.5 3.5 0 0 1 0 4.94L${nx} ${ny}l-1.53-1.53a3.5 3.5 0 0 1 0-4.94`));
  const tip = part(all, "g");
  path(tip, "M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4");
  const rights = NODES.map(([nx, ny]) => grain(`M${nx + 6.47} ${ny - 1.53} ${nx + 8} ${ny}l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L${nx} ${ny}l1.53-1.53a3.5 3.5 0 0 1 4.94 0`));
  const rest = Math.atan2(-14, 14);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.3;
    // The stalk bows down and right as a quadratic, so every node rides the same curve.
    const b = 1.4 * (x + y) * S + .9 * near + 1.3 * h * wave(t, P, -.32) + .4 * hold - 1.3 * free * late(click, .2);
    set(stalk, { d: `M2 22Q9 15 ${pt(16 + b * S, 8 + b * S)}` });
    const at = (s: number) => ({ dx: s * s * b * S, dy: s * s * b * S, bend: (Math.atan2(-14 + 2 * s * b * S, 14 + 2 * s * b * S) - rest) * 180 / Math.PI });
    NODES.forEach(([nx, ny], i) => {
      const { dx, dy, bend } = at((nx - 2) / 14);
      // Pairs fan and fold in a wave that climbs from root to tip.
      const fan = 11 * h * wave(t, P, -.12 * i) - 17 * hold + 20 * free * late(click, .05 * i);
      const sway = 6 * h * wave(t, P, -.12 * i - .2);
      pose(lefts[i], { x: dx, y: dy, turn: bend + sway - fan, cx: nx, cy: ny });
      pose(rights[i], { x: dx, y: dy, turn: bend + sway + fan, cx: nx, cy: ny });
    });
    const { bend } = at(1);
    const nod = 10 * h * wave(t, P, -.45) + 14 * (x - y) * S - 10 * hold + 16 * free * ring(click, 1.5);
    pose(tip, { x: b * S, y: b * S, turn: bend + nod, cx: 16, cy: 8 });
    pose(all, { x: .3 * x, y: .3 * y });
  };
};

// Half width of the wine glass bowl at height y, used to keep the wine line touching the glass.
function bowlHalf(y: number) {
  return y >= 10 ? Math.sqrt(Math.max(0, 25 - (y - 10) ** 2)) : 5 - .04 * (10 - y) ** 2;
}

export const Wine: Drawing = root => {
  const all = part(root, "g");
  const foot = path(all, "M8 22h8");
  const bowl = part(all, "g");
  const wine = path(bowl, "M7 10h10");
  const stem = path(all, "M12 15v7");
  path(bowl, "M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.2;
    // She swirls on her stem. The bowl leads and the wine lags behind it.
    const tilt = 8 * x - 3 * y * x + 7 * h * wave(t, P) + 3 * free * ring(click, 4) + 2 * near * x;
    const lean = .5 * x + .7 * h * wave(t, P, .25) - .4 * free * ring(click, 2);
    const sink = 1.7 * hold + .9 * y - .9 * free * pop(click) + .3 * near;
    pose(bowl, { turn: tilt, cx: 12, cy: 15, x: lean, y: sink });
    set(stem, { d: `M${pt(12 + lean, 15 + sink)}L12 22` });
    // The wine stays almost level, overshoots behind the swirl and sloshes on release.
    const slosh = Math.max(-1.7, Math.min(1.7, 5 * Math.tan(tilt * Math.PI / 180) * .8 + 1.1 * h * wave(t, P, -.18) + .4 * h * wave(t, P / 2, .1) + 1.5 * free * ring(click, 2.5)));
    const level = .5 * hold - .3 * free * pop(click);
    const yl = 10 + slosh + level, yr = 10 - slosh + level;
    set(wine, { d: `M${pt(12 - bowlHalf(yl), yl)}L${pt(12 + bowlHalf(yr), yr)}` });
    // The foot steadies, sliding a hair against the lean.
    pose(foot, { x: -.2 * lean });
  };
};

// Upper and lower humps of the worm as cubic halves of the original arcs.
type Hump = { pts: [number, number][]; mx: number; my: number; ux: number; uy: number };
function hump(start: [number, number], c: number[][][]): Hump {
  const pts = c.flat() as [number, number][], end = pts[pts.length - 1];
  const mx = (start[0] + end[0]) / 2, my = (start[1] + end[1]) / 2;
  let ux = -(end[1] - start[1]), uy = end[0] - start[0];
  const len = Math.hypot(ux, uy), apex = pts[2];
  ux /= len; uy /= len;
  if ((apex[0] - mx) * ux + (apex[1] - my) * uy < 0) { ux = -ux; uy = -uy; }
  return { pts, mx, my, ux, uy };
}
const UPPER = hump([13.71, 11.63], [[[14.549, 8.991], [13.667, 6.108], [11.495, 4.39]], [[9.324, 2.672], [6.315, 2.477], [3.94, 3.9]]]);
const LOWER = hump([8.27, 12.24], [[[7.418, 14.965], [8.37, 17.933], [10.649, 19.653]], [[12.928, 21.374], [16.042, 21.476], [18.43, 19.91]]]);

// Stretch a hump away from its chord, keeping the ends in place, and blend its ends toward their moved neighbours.
function curve({ pts, mx, my, ux, uy }: Hump, k: number, a: [number, number], b: [number, number]) {
  const w = [.4, .2, 0, .2, .7, 1];
  const q = pts.map(([px, py], i) => {
    const d = (k - 1) * ((px - mx) * ux + (py - my) * uy);
    const from = i < 3 ? a : b, m = i < 3 ? (i === 0 ? w[0] : w[i]) : w[i];
    return pt(px + d * ux + from[0] * m, py + d * uy + from[1] * m);
  });
  return `C${q[0]} ${q[1]} ${q[2]}C${q[3]} ${q[4]} ${q[5]}`;
}

export const Worm: Drawing = root => {
  const all = part(root, "g");
  const rays = part(all, "g");
  path(rays, "m19 12-1.5 3");
  path(rays, "M19.63 18.81 22 20");
  const body = path(all, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4, ph = phase(t, P);
    // A hump travels tail to head: the tail gathers, each hump swells in turn, then the head reaches.
    const gather = 1.3 * h * bump(ph, .04, 2), k1 = 1 + .3 * h * bump(ph, .26, 2) + .15 * hold, k2 = 1 + .28 * h * bump(ph, .48, 2) + .15 * hold;
    const reach = 1.6 * h * bump(ph, .7, 2) + 1.8 * free * pop(click) - .3 * free * late(click, .3);
    const whip = 1.3 * free * ring(click, 2.5);
    const T: [number, number] = [.9 * gather + .9 * hold + .5 * whip, .6 * gather + .5 * hold - .8 * whip];
    const H: [number, number] = [reach + .7 * x - .8 * hold, -.2 * reach + .7 * y - .8 * near - .5 * hold + .4 * h * wave(t, P / 2, .1)];
    const tail = (px: number, py: number, m = 1) => pt(px + T[0] * m, py + T[1] * m);
    const head = (px: number, py: number, m = 1) => pt(px + H[0] * m, py + H[1] * m);
    const mid = (px: number, py: number) => pt(px + .3 * T[0] + .35 * H[0], py + .3 * T[1] + .35 * H[1]);
    set(body, {
      d: `M${tail(6.47, 8.23)}A1.68 1.68 0 0 1 ${tail(8.91, 10.16, .5)}L${tail(8.27, 12.24, .3)}`
        + curve(LOWER, k2, [T[0] * .3, T[1] * .3], H)
        + `L${head(18.85, 19.64)}A1 1 0 1 0 ${head(16.12, 15.43)}L${head(15.7, 15.7)}A1.76 1.76 0 0 1 ${mid(13.07, 13.71)}L${mid(13.71, 11.63)}`
        + curve(UPPER, k1, [.3 * T[0] + .35 * H[0], .3 * T[1] + .35 * H[1]], T)
        + `L${tail(3.24, 4.3)}A1 1 0 1 0 ${tail(5.79, 8.64)}z`,
    });
    // The sniffing lines ride with the head and flick as it springs.
    pose(rays, { x: H[0], y: H[1], turn: 8 * h * wave(t, P / 2, .2) - 14 * free * ring(click, 2), cx: 18, cy: 17 });
    pose(all, { x: .3 * x + .4 * h * wave(t, P, -.2), y: .3 * y });
  };
};

// Shared calendar page. Each calendar gets the same rings and header but plays its own sign.
function rings(root: SVGGElement) {
  return [path(root, "M8 2v3"), path(root, "M16 2v3")];
}
// Ring at x, dropped by dy, tilted by turn degrees about the page edge so it stays hooked through it.
function hang(node: SVGPathElement, rx: number, dy: number, turn: number) {
  pose(node, { y: dy, turn, cx: rx, cy: 3 });
}

export const CalendarMinus2: Drawing = root => {
  const all = part(root, "g");
  const [r1, r2] = rings(all);
  part(all, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const header = path(all, "M3 9h18");
  const dash = path(all, "M10 15h4");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.6, ph = phase(t, P);
    // A drawer pulled out slow and long, slammed shut, then a tiny nudge before the next pull.
    const drag = .38 * ramp(ph, 0, .17) + .34 * ramp(ph, .22, .39) + .28 * ramp(ph, .46, .64);
    // The page takes the strain at two sticky spots, then the drawer slips free.
    const catchPull = h * (pulse(ph, .12, .22, .28) + pulse(ph, .36, .46, .52));
    const pull = h * drag * (1 - ramp(ph, .66, .72));
    const slam = h * (pulse(ph, .68, .73, .86) - .5 * pulse(ph, .84, .9, .98)), nudge = h * pulse(ph, .87, .96, 1);
    const reach = free * (1 - over * drag * (1 - ramp(ph, .74, 1))) * (1 - pulse(click, 0, .13, .7));
    const cx = 12 + (.6 + 1.65 * reach) * x - 2.8 * pull + .8 * slam + 1.35 * nudge;
    // The dash shrinks under pressure but never closes into a dot.
    const half = Math.max(1.25, 2 - .3 * near + 1.3 * pull - .3 * nudge - .6 * hold + 3 * free * pop(click) + .4 * free * ring(click, 2));
    // A stiff drawer: the pulled end sags and the runner judders as it comes out.
    const dy = (.8 + 1.15 * reach) * y + .6 * hold + .3 * pull * Math.sin(12 * Math.PI * ph), sag = .7 * pull + .55 * catchPull - .3 * nudge;
    set(dash, { d: `M${pt(cx - half, 15 + dy + sag)}L${pt(cx + half, 15 + dy - .3 * sag)}` });
    // The rings wince at the slam and at the stretch.
    const wince = slam + .6 * free * late(click, .1);
    // They strain after the drawer while it is pulled.
    const strain = (4 + 20 * reach) * x - 20 * pull - 15 * catchPull + 12 * nudge;
    hang(r1, 8, .5 * wince + .4 * hold, 14 * wince + strain);
    hang(r2, 16, .5 * wince + .4 * hold, -14 * wince + strain);
    const rail = 9 + .5 * slam + .3 * hold + 1.15 * reach * y;
    const tilt = .8 * reach * x;
    set(header, { d: `M3 ${r3(rail + tilt)}L21 ${r3(rail - tilt)}` });
    // The page braces against the pull and rocks back when the drawer slams.
    pose(all, { x: .3 * x, y: .3 * y, turn: 6 * pull + 2.5 * catchPull - 4 * slam - 2 * nudge, cx: 12, cy: 21 });
  };
};

export const CalendarPlus2: Drawing = root => {
  const all = part(root, "g");
  const [r1, r2] = rings(all);
  part(all, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const header = path(all, "M3 9h18");
  const plus = part(all, "g");
  const bar = path(plus, "M10 15h4");
  const post = path(plus, "M12 13v4");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 1.7, ph = phase(t, P);
    // Two quick knuckle raps, then the rings clap twice and the header bounces.
    const knock = h * (pulse(ph, .02, .07, .15) + pulse(ph, .17, .22, .32));
    const clap = h * (pulse(ph, .3, .36, .46) + .8 * pulse(ph, .46, .52, .64));
    const bounce = h * (pulse(ph, .34, .42, .56) - .5 * pulse(ph, .56, .66, .8));
    const a = 2 + .2 * near - .7 * hold + .8 * free * pop(click) - .3 * knock;
    set(bar, { d: `M${pt(12 - a, 15)}h${r3(2 * a)}` });
    set(post, { d: `M${pt(12, 15 - a)}v${r3(2 * a)}` });
    // Between rounds the knuckles draw back, winding up for the next pair of raps.
    const windup = h * bump(ph, .88, 4);
    const sway = 5 * h * wave(t, P, .6) - 12 * windup;
    // Gaze, windup and page tilt add up on screen. Cap their sum well short of an X; the draw-back carries the rest.
    const page = -3 * windup + 2 * knock, tilt = 13 * Math.tanh((9 * x + sway + page) / 13) - page;
    pose(plus, { turn: tilt, cx: 12, cy: 15, x: .8 * x + .3 * knock - .8 * windup, y: .4 * y - 1 * knock + .4 * hold + .8 * windup });
    const clink = 12 * free * ring(click, 3);
    hang(r1, 8, .4 * hold - .3 * clap, 16 * clap + clink + 3 * x);
    hang(r2, 16, .4 * hold - .3 * clap, -16 * clap + clink + 3 * x);
    set(header, { d: `M3 ${r3(9 + 1.1 * bounce + .3 * hold + .5 * free * late(click, .12))}h18` });
    // The whole page jolts at each rap like a door in its frame.
    pose(all, { x: .3 * x, y: .3 * y + .6 * knock - .3 * windup, turn: page, cx: 12, cy: 21 });
  };
};

export const CalendarX2: Drawing = root => {
  const all = part(root, "g");
  const [r1, r2] = rings(all);
  const page = path(all, "");
  const header = path(all, "M3 9h18");
  const legA = path(all, "m17 16 5 5");
  const legB = path(all, "m17 21 5-5");
  const L = 2.5 * Math.SQRT2;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 1.9, ph = phase(t, P);
    // Nervous scissoring: one leg crosses in, then the other, twice a loop.
    const beatA = pulse(ph, 0, .1, .24) + pulse(ph, .5, .6, .74);
    const beatB = pulse(ph, .25, .35, .49) + pulse(ph, .75, .85, .99);
    const snap = free * pop(click), shiver = free * ring(click, 3);
    const lean = 10 * (x + y) * S;
    const a = 45 + lean + 32 * h * beatA + 22 * hold - 16 * snap + 6 * shiver;
    const b = 45 + lean + 32 * h * beatB + 22 * hold - 16 * snap - 6 * shiver;
    // The cross edges out over the missing corner toward the visitor.
    const out = .7 * near + .3 * h * wave(t, P / 2, .1) - .4 * hold + .6 * snap;
    const cx = 19.5 + out * S + .5 * x, cy = 18.5 + out * S + .5 * y;
    // However the legs stack up they stay a cross, never closing to a bar or opening flat.
    const ra = (45 + 26 * Math.tanh((a - 45) / 26)) * Math.PI / 180, rb = (45 + 26 * Math.tanh((b - 45) / 26)) * Math.PI / 180;
    set(legA, { d: `M${pt(cx - L * Math.cos(ra), cy - L * Math.sin(ra))}L${pt(cx + L * Math.cos(ra), cy + L * Math.sin(ra))}` });
    set(legB, { d: `M${pt(cx - L * Math.cos(rb), cy + L * Math.sin(rb))}L${pt(cx + L * Math.cos(rb), cy - L * Math.sin(rb))}` });
    // The page corner flinches back a beat after each leg moves.
    const flinch = .9 * h * (pulse(ph, .06, .14, .3) + pulse(ph, .31, .39, .55) + pulse(ph, .56, .64, .8) + pulse(ph, .81, .89, 1.05) + pulse(ph, -.2, -.11, .05)) + .5 * hold + .8 * free * late(click, .08);
    set(page, { d: `M21 ${r3(12 + flinch)}V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h${r3(8 - flinch)}` });
    const tilt = 9 * h * wave(t, P / 2, .3) + 4 * x - 10 * free * late(click, .15);
    hang(r1, 8, .3 * hold, tilt);
    hang(r2, 16, .3 * hold, tilt);
    set(header, { d: `M3 ${r3(9 + .2 * hold)}h18` });
    pose(all, { x: .5 * x, y: .5 * y, turn: 3 * x, cx: 12, cy: 21 });
  };
};

export const FolderSearch2: Drawing = root => {
  const all = part(root, "g");
  const lens = part(all, "circle", { cx: 11.5, cy: 12.5, r: 2.5 });
  const folder = path(all, "");
  const handle = path(all, "M13.3 14.3 15 16");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4, ph = phase(t, P);
    // Two widening rounds per loop. The angle keeps its own clock and only the reach follows hover.
    const phi = 4 * Math.PI * ph;
    const rho = h * (.7 + .75 * ramp(ph, 0, .82) * (1 - ramp(ph, .84, 1)));
    const dart = free * pop(click);
    const lx = 11.5 + .9 * x + 1.2 * rho * Math.cos(phi) - 1.3 * dart, ly = 12.5 + .45 * y + .5 * rho * Math.sin(phi) + .6 * hold - .6 * dart;
    const r = 2.5 - .3 * hold + .3 * dart;
    set(lens, { cx: r3(lx), cy: r3(ly), r: r3(r) });
    // The handle trails behind the circling lens and taps twice on release.
    const th = (45 + 18 * (rho / 1.45) * Math.sin(phi - 1) + 24 * free * ring(click, 2.5) - 8 * hold) * Math.PI / 180;
    const c = Math.cos(th), s = Math.sin(th);
    set(handle, { d: `M${pt(lx + (r - .14) * c, ly + (r - .14) * s)}L${pt(lx + (r + 2.27) * c, ly + (r + 2.27) * s)}` });
    // The folder tab lifts to peek during the widest rounds.
    const lift = .9 * h * ramp(ph, .4, .7) * (1 - ramp(ph, .82, .98)) + .4 * near - .4 * hold + .7 * free * late(click, .1);
    set(folder, { d: `M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L${pt(9.6, 3.9 - lift)}A2 2 0 0 0 ${pt(7.93, 3 - lift)}H4a2 2 0 0 0-2 2v${r3(13 + lift)}a2 2 0 0 0 2 2Z` });
    pose(all, { x: .2 * x, y: .2 * y });
  };
};
