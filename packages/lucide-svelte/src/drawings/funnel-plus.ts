import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Hover weight that survives a click without flashing back to rest.
function looping(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// The shared funnel. A swelling travels the neck at `at`, and the rim's right lip can shorten.
function funnel(rim: number, tail: string, bulge: number, at: number) {
  return `M${rim} 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14Q${10 - bulge} ${at} 10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21Q${14 + bulge} ${at} 14 14a2 2 0 0 1 .517-1.341${tail}`;
}

function plusAt(cx: number, cy: number, s: number) {
  return `M${cx - s} ${cy}h${2 * s}M${cx} ${cy - s}v${2 * s}`;
}

export const FunnelPlus: Drawing = root => {
  const body = path(root, funnel(13.354, "l1.218-1.348", 0, 17));
  const drip = path(root, "M12.6 22.4h.01");
  const plus = path(root, "M16 6h6M19 3v6");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // She leans her rim over, the berry hops onto the lip, sinks in and the gulp runs down the neck.
    const reach = h * ramp(beat, .15, .45) * (1 - ramp(beat, .8, 1.45));
    const hop = h * pulse(beat, 0, .22, .45);
    const sink = h * pulse(beat, .35, .58, .9);
    const gulp = h * pulse(beat, .5, .75, 1.6);
    const along = ramp(beat, .5, 1.55);
    const drop = h * pulse(beat, 1.35, 1.55, 2.05);
    const sway = h * wave(t, 1.1, .1);
    const bob = h * wave(t, .55, .2);
    const smack = h * pulse(beat, 1.55, 1.8, 2.2);
    // Release: the plus jumps, lands on the lip, bounces once more and the rim answers each landing.
    const jump = free * pulse(click, 0, .18, .42);
    const hop2 = free * pulse(click, .42, .56, .72);
    const landA = free * pulse(click, .34, .46, .64), landB = free * pulse(click, .66, .76, .92);
    const across = free * pulse(click, .14, .42, 1);
    const tilt = 2 * near + 1.8 * x + 3 * h * pulse(beat, .05, .45, .95) + 2.2 * sway - 4 * smack - 2 * hold + 6 * landA + 3 * landB - 2 * jump;
    pose(body, { x: .3 * x, y: .3 * y + .4 * hold + .6 * gulp - .3 * smack, turn: tilt, cx: 13.4, cy: 3 });
    // She tips about her own lip, so the rim leans to the berry without knocking into it.
    set(body, { d: funnel(13.354 - .7 * hold, "l1.218-1.348", .9 * gulp + .5 * smack - .75 * hold + .5 * landA, 14.5 + 5 * along - 2 * hold) });
    const k = Math.max(reach, across);
    // It hops up and away first, then drops onto the lip.
    const px = 19 + .7 * x + .8 * hop + .7 * jump - 2.1 * k + .6 * hold;
    const py = 6 + .7 * y - .4 * near - 1.6 * k - 1.6 * hop + 1.2 * sink + .9 * hold - 1.7 * jump - .9 * hop2 + .5 * bob;
    set(plus, { d: plusAt(px, py, 3 - .4 * k - .5 * sink - .35 * hold + .3 * jump) });
    pose(plus, { turn: 6 * sway - 8 * landA, cx: px, cy: py });
    // One drop escapes the spout after each swallow.
    pose(drip, { y: 1.4 * ramp(beat, 1.35, 2.05) * h, sx: drop, cx: 12.6, cy: 22.4 });
  };
};

export const FunnelX: Drawing = root => {
  const body = path(root, funnel(12.531, "l.427-.473", 0, 17));
  const cross = path(root, "m16.5 3.5 5 5M21.5 3.5l-5 5");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // A cough climbs the neck and spits the pip out, the rim shudders, then the pip creeps back.
    const cough = h * pulse(beat, 0, .3, .55);
    const climb = ramp(beat, 0, .5);
    const fling = h * (ramp(beat, .3, .5) * (1 - ramp(beat, .7, 1.9)));
    const shake = h * pulse(beat, .4, .6, 1.2) * wave(t, .2);
    const hack = h * pulse(beat, 1.3, 1.45, 1.7);
    const fret = h * wave(t, 1, .3);
    const grumble = h * pulse(beat, 1.2, 1.6, 2) * wave(t, .4);
    // Release: the pip tumbles down off the right, the funnel lets out a long breath.
    const tumble = free * pulse(click, 0, .35, 1);
    const fall = free * ramp(click, 0, .35) * (1 - ramp(click, .5, 1));
    const exhale = free * pulse(click, .15, .45, .9);
    const jolt = free * pulse(click, 0, .1, .3);
    const turn = -2.8 * near + 2 * x - 3 * cough + 3.5 * shake - 2.5 * hack + 1.6 * fret + 3 * grumble + 2 * hold - 4 * jolt + 2.5 * exhale;
    pose(body, { x: -.5 * near + .3 * x - .4 * cough, y: .3 * y + .5 * hold - .5 * cough, turn, cx: 12, cy: 15 });
    const bulge = .9 * cough + .8 * hack + .4 * grumble - 1.05 * hold + .7 * exhale;
    const at = 19.5 - 5 * climb * (1 - hold) + 1.5 * hold - 4 * exhale;
    set(body, { d: funnel(12.531 - .9 * hold + .7 * exhale, "l.427-.473", bulge, at) });
    const cx = 19 + .6 * x + .5 * near + 1.5 * fling + .7 * hack + .3 * fret + 1.2 * tumble - .3 * hold;
    const cy = 6 + .6 * y - .3 * near - 1.4 * fling - .6 * hack - .4 * grumble + 3.2 * fall - .4 * jolt + .3 * hold;
    const s = 2.5 - .45 * hold + .2 * fling;
    set(cross, { d: `M${cx - s} ${cy - s}l${2 * s} ${2 * s}M${cx + s} ${cy - s}l${-2 * s} ${2 * s}` });
    // A tumble never reaches 45 degrees, so the cross never passes for a plus.
    pose(cross, { turn: 16 * fling + 5 * shake + 24 * tumble * wave(click, .9, .05), cx, cy });
  };
};

export const GamepadDirectional: Drawing = root => {
  const pads = [
    path(root, "M11.146 15.854a1.207 1.207 0 0 1 1.708 0l1.56 1.56A2 2 0 0 1 15 18.828V21a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-2.172a2 2 0 0 1 .586-1.414z"),
    path(root, "M18.828 15a2 2 0 0 1-1.414-.586l-1.56-1.56a1.207 1.207 0 0 1 0-1.708l1.56-1.56A2 2 0 0 1 18.828 9H21a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1z"),
    path(root, "M6.586 14.414A2 2 0 0 1 5.172 15H3a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h2.172a2 2 0 0 1 1.414.586l1.56 1.56a1.207 1.207 0 0 1 0 1.708z"),
    path(root, "M9 3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2.172a2 2 0 0 1-.586 1.414l-1.56 1.56a1.207 1.207 0 0 1-1.708 0l-1.56-1.56A2 2 0 0 1 9 5.172z"),
  ];
  // South, east, west, north, each with its clockwise turn in the shuffle and its own lag.
  const cast = [
    { dx: 0, dy: 1, cx: 12, cy: 18.5, order: 2, lag: .16 },
    { dx: 1, dy: 0, cx: 18.5, cy: 12, order: 1, lag: 0 },
    { dx: -1, dy: 0, cx: 5.5, cy: 12, order: 3, lag: .1 },
    { dx: 0, dy: -1, cx: 12, cy: 5.5, order: 0, lag: 0 },
  ];
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const kick = free * pulse(click, 0, .14, .46);
    const settle = free * pulse(click, .35, .6, 1) * wave(click, .32);
    cast.forEach((pad, i) => {
      const beat = ((t - .5 * pad.order - pad.lag) % 2 + 2) % 2;
      // Step out, slide a half step clockwise, and land back on the mark.
      const step = h * pulse(beat, 0, .16, .46);
      const slide = h * pulse(beat, .08, .26, .56);
      const lean = Math.max(0, pad.dx * x + pad.dy * y);
      const tap = h * .25 * wave(t, .5, pad.order * .25);
      const out = 1.1 * step + 1.3 * lean + .25 * near + tap - .85 * hold + 1.3 * kick + .45 * settle * (i % 2 ? 1 : -1);
      const side = .7 * slide;
      pose(pads[i], {
        x: pad.dx * out - pad.dy * side + .3 * x,
        y: pad.dy * out + pad.dx * side + .3 * y,
        turn: 10 * slide - 6 * step + 7 * settle * (i % 2 ? -1 : 1),
        cx: pad.cx, cy: pad.cy,
      });
    });
  };
};

export const GitPullRequestCreateArrow: Drawing = root => {
  const node = part(root, "circle", { cx: 5, cy: 6, r: 3 });
  const trunk = path(root, "M5 9v12");
  const head = path(root, "m15 9-3-3 3-3");
  const branch = path(root, "M12 6h5a2 2 0 0 1 2 2v3");
  const plus = path(root, "M19 15v6M22 18h-6");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // He curls the cutting toward the old trunk, the trunk nods, and only then the bud swells.
    const curl = h * pulse(beat, 0, .5, 1.15);
    const nod = h * pulse(beat, .35, .6, 1);
    const bud = h * (pulse(beat, .85, 1.15, 1.6) + .8 * pulse(beat, 1.5, 1.75, 2.15));
    // Proud of the graft, the branch straightens up and admires it before bowing again.
    const proud = h * pulse(beat, 1.2, 1.65, 2.2);
    const breeze = h * wave(t, 1.1, .2);
    const tree = h * wave(t, 2.2, .4), bob = h * wave(t, .55, .1);
    // Release: the bud pops first, the arrow springs to the trunk and back, and the trunk bows thanks.
    const pop = free * pulse(click, 0, .14, .42);
    const spring = free * pulse(click, .04, .2, .5);
    const recoil = free * pulse(click, .4, .58, .85);
    const thanks = free * pulse(click, .4, .65, .95);
    const ax = -1.6 * curl + 1 * proud + .5 * x + .9 * hold - 1.3 * spring + .6 * recoil;
    const ay = .9 * near + .5 * y + .9 * curl - 1.1 * proud + .3 * breeze - .4 * hold + .5 * spring;
    const sag = 1 * near + 1.4 * curl - 1.2 * proud + .4 * breeze - .5 * hold + .8 * spring;
    const sx = 12 + ax, sy = 6 + ay;
    const qx = (sx + 17) / 2, qy = 6 + sag;
    set(branch, { d: `M${sx} ${sy}Q${qx} ${qy} 17 6a2 2 0 0 1 2 2v${3 + .5 * bud}` });
    // The arrowhead follows the tangent of the bent branch so it stays fixed to its tip.
    const angle = Math.atan2(qy - sy, qx - sx) * 180 / Math.PI;
    pose(head, { x: ax, y: ay, turn: angle, cx: 12, cy: 6 });
    const nx = .4 * x + .5 * nod + .8 * tree + .6 * thanks, ny = .4 * y + 1.3 * nod + .3 * bob - .5 * hold + 1 * thanks - .3 * spring;
    set(node, { cx: 5 + nx, cy: 6 + ny });
    set(trunk, { d: `M${5 + nx} ${9 + ny}L5 21` });
    const s = 3 + .45 * bud - .35 * hold + .8 * pop + .2 * near;
    const px = 19 + .35 * x + .3 * tree, py = 18 + .35 * y + .3 * hold + .45 * bob + .6 * pop + .3 * bud;
    set(plus, { d: `M${px} ${py - s}v${2 * s}M${px + s} ${py}h${-2 * s}` });
  };
};

export const GraphHub: Drawing = root => {
  const hub = part(root, "circle", { cx: 12, cy: 7, r: 4 });
  const chicks = [4, 12, 20].map(cx => part(root, "circle", { cx, cy: 19, r: 2 }));
  const strings = [path(root, "M8 7a4 4 0 0 0-4 4v6"), path(root, "M12 11v6"), path(root, "M16 7a4 4 0 0 1 4 4v6")];
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // She looks left, clucks, looks right, clucks. The chicks swing on their strings in turn.
    const count = -h * wave(t, 2);
    const cluck = h * (pulse(beat, .3, .45, .7) + pulse(beat, 1.3, 1.45, 1.7));
    const answer = (phase: number) => h * (1.5 * pulse(phase, .32, .61, .9) - .82 * pulse(phase, .9, 1.08, 1.44));
    const slack = h * (.5 + .5 * wave(t, 1, .1));
    // Release: chicks jump left to right, the strings twang and the hen pops up.
    const jumps = [0, .07, .14].map(d => free * pulse(click, d, .18 + d, .5 + d));
    const twang = free * pulse(click, .1, .22, 1) * wave(click, .2);
    const pop = free * pulse(click, 0, .14, .42);
    const hx = 1 * x + .9 * count;
    const hy = .8 * y - .3 * near + 1 * cluck + 1.4 * hold - 1.1 * pop;
    const r = 4 + .25 * near - .35 * hold + .2 * cluck + .3 * pop;
    const cx = 12 + hx, cy = 7 + hy;
    set(hub, { cx, cy, r });
    const lean = .6 * x;
    const sway = [answer(beat), .3 * count, -answer((beat + 1) % 2)];
    const bend = .9 * slack + .9 * hold + 1.4 * twang;
    chicks.forEach((chick, i) => {
      const nx = [4, 12, 20][i] + lean + sway[i];
      const ny = 19 + .6 * y - .35 * Math.abs(sway[i]) - (i === 1 ? .7 * cluck : .3 * h * wave(t, .5, i * .25)) - 1.7 * jumps[i] + .15 * hold;
      set(chick, { cx: nx, cy: ny });
      const top = ny - 2;
      if (i === 1) {
        const qx = (cx + nx) / 2 + .8 * bend * wave(t, 1, .4) * h + .6 * twang;
        set(strings[1], { d: `M${cx} ${cy + r}Q${qx} ${(cy + r + top) / 2} ${nx} ${top}` });
        return;
      }
      // Side strings leave the hub as a quarter turn and drop to the chick, bowing out when slack.
      const side = i === 0 ? -1 : 1;
      const ax = cx + side * r, ay = cy;
      const bx = [4, 12, 20][i] + .6 * lean, k = Math.abs(ax - bx), by = ay + k;
      const mid = (by + top) / 2;
      set(strings[i], { d: `M${ax} ${ay}C${ax + side * .552 * k} ${ay} ${bx} ${by - .552 * k} ${bx} ${by}Q${(bx + nx) / 2 + side * bend} ${mid} ${nx} ${top}` });
    });
  };
};

// Ring centre and the base angles of the three monks.
const RING = { cx: 12, cy: 13 };
const MONKS = [{ x: 12, y: 5.001, a: -90 }, { x: 19, y: 17, a: 29.745 }, { x: 5, y: 17, a: 150.255 }];

function onRing(r: number, deg: number) {
  const a = deg * Math.PI / 180;
  return [RING.cx + r * Math.cos(a), RING.cy + r * Math.sin(a)];
}

export const GraphRing: Drawing = root => {
  const arcs = [path(root, ""), path(root, ""), path(root, "")];
  const nodes = MONKS.map(m => part(root, "circle", { cx: m.x, cy: m.y, r: 3 }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    // The top monk sets the pace, the others follow a step behind. Steps bob them outward.
    const lags = [0, .1, .2];
    const rebound = free * (pulse(click, 0, .18, .55) - .35 * pulse(click, .45, .65, .95));
    const R = 8 - .95 * hold + .9 * rebound;
    const at = MONKS.map((m, i) => {
      const walk = 11 * h * wave(t, 2.4, -lags[i]);
      const nudge = i === 0 ? 9 * x : 2.5 * x;
      const skip = free * pulse(click, .08 + .08 * i, .24 + .08 * i, .5 + .08 * i);
      const tread = h * .45 * Math.abs(wave(t, 1.2, -lags[i]));
      const lift = (i === 0 ? -.8 * y + .5 * near : .2 * near) + tread + .8 * skip;
      return { deg: m.a + walk + nudge + 6 * skip, lift };
    });
    at.forEach((n, i) => {
      // Offset from the drawn rest centre so the rest pose matches the source exactly.
      const [bx, by] = onRing(8, MONKS[i].a), [px, py] = onRing(R + n.lift, n.deg);
      set(nodes[i], { cx: MONKS[i].x + px - bx + .3 * x, cy: MONKS[i].y + py - by + .3 * y });
    });
    const half = 2 * Math.asin(1.5 / R) * 180 / Math.PI;
    arcs.forEach((arc, i) => {
      // Each arc runs clockwise from monk i to the next. When it is shortened it buckles outward.
      const a = at[i], b = at[(i + 1) % 3];
      const from = a.deg + half, to = b.deg + (i === 2 ? 360 : 0) - half;
      const rr = R + .5 * (a.lift + b.lift);
      const squeeze = Math.max(0, (120 - (b.deg + (i === 2 ? 360 : 0) - a.deg)) / 12);
      const bow = 1 + .35 * squeeze + .15 * hold;
      const [fx, fy] = onRing(rr, from), [tx, ty] = onRing(rr, to);
      const chord = Math.hypot(tx - fx, ty - fy);
      const r = Math.max(chord / 2 + .01, rr / bow);
      set(arc, { d: `M${fx + .3 * x} ${fy + .3 * y}A${r} ${r} 0 0 1 ${tx + .3 * x} ${ty + .3 * y}` });
    });
  };
};

const SEEDS = [[15, 4], [16, 20], [20, 13], [4, 19], [4, 4]].map(([nx, ny]) => {
  const len = Math.hypot(nx - 11, ny - 12);
  return { nx, ny, dx: (nx - 11) / len, dy: (ny - 12) / len };
});
// Clockwise order around the core, so the seeds drift one after another.
const SEED_ORDER = [0, 2, 1, 3, 4];

export const GraphStar: Drawing = root => {
  const spokes = SEEDS.map(() => path(root, ""));
  const core = part(root, "circle", { cx: 11, cy: 12, r: 3 });
  const seeds = SEEDS.map(s => part(root, "circle", { cx: s.nx, cy: s.ny, r: 2 }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const swell = h * (.5 + .5 * wave(t, .5, .25));
    const pop = free * pulse(click, 0, .12, .4);
    const rc = 3 + .35 * swell - .3 * hold + .55 * pop;
    const ox = .3 * x + .5 * h * wave(t, 1.25), oy = .3 * y + .4 * h * wave(t, 1.25, .25);
    set(core, { cx: 11 + ox, cy: 12 + oy, r: rc });
    SEEDS.forEach((s, i) => {
      const k = SEED_ORDER[i];
      const beat = ((t - .5 * k) % 2.5 + 2.5) % 2.5;
      // Each seed drifts out on its thread, wanders a little sideways, then gets reeled home.
      const drift = h * pulse(beat, 0, .6, 1.3);
      const wander = h * .9 * pulse(beat, .1, .5, 1.1) * wave(t, 1.1, k * .2);
      const reach = Math.max(0, s.dx * x + s.dy * y);
      const burst = free * pulse(click, .03 * k, .17 + .03 * k, .6 + .05 * k);
      const out = 1.4 * drift + 1.4 * reach * reach + .25 * near - 1.25 * hold + 1.7 * burst;
      const px = s.nx + s.dx * out - s.dy * wander + ox, py = s.ny + s.dy * out + s.dx * wander + oy;
      set(seeds[i], { cx: px, cy: py });
      // Threads stay tied to both rims.
      const ux = px - 11 - ox, uy = py - 12 - oy, len = Math.hypot(ux, uy);
      const ex = ux / len, ey = uy / len;
      set(spokes[i], { d: `M${11 + ox + ex * rc} ${12 + oy + ey * rc}L${px - ex * 2} ${py - ey * 2}` });
    });
  };
};

export const Grid3X3Off: Drawing = root => {
  // The far side of the grid sits beyond the pencil and flinches away from it as one sheet.
  const far = part(root, "g");
  const farLines = [
    path(far, "M15 9.344V3"), path(far, "M20.656 15H21"), path(far, "M21 9h-6.344"),
    path(far, "M8.656 3H19a2 2 0 0 1 2 2v10.343"), path(far, "M9 3v.344"),
  ];
  // The near side is tied to the pencil where its lines meet it, so it only slides along it.
  const close = part(root, "g");
  const closeLines = [
    path(close, "M20.414 20.414A2 2 0 0 1 19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 .586-1.414"),
    path(close, "M3 15h12v6"), path(close, "M3 9h6v12"),
  ];
  const slash = path(root, "m2 2 20 20");
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.8;
    // Lift, tap tap, and a shrug from the grid between the taps.
    const tapA = pulse(beat, .1, .2, .4), tapB = pulse(beat, .42, .52, .74);
    const lift = h * (1.3 - 2 * tapA - 1.8 * tapB);
    const flinch = h * (pulse(beat, .16, .26, .6) + .8 * pulse(beat, .48, .58, .95));
    const shrug = h * pulse(beat, .9, 1.2, 1.65);
    const idle = h * .25 * wave(t, .9);
    // He wiggles the pencil while he thinks of the next clue.
    const think = h * pulse(beat, 1.25, 1.5, 1.8) * wave(t, .3);
    // Release: the pencil bounces off the paper and every line jitters on its own.
    const bounce = free * pulse(click, 0, .14, .4) - .5 * free * pulse(click, .36, .48, .66);
    const jit = (i: number) => free * pulse(click, .02 + .03 * i, .16 + .03 * i, .9) * wave(click, .16, i * .29);
    const gx = .5 * x, gy = .5 * y + .3 * hold;
    const tip = .6 * near + lift + idle + 1.1 * think - .55 * hold + 1.6 * bounce;
    const tail = .3 * near + .3 * lift - .4 * think - .45 * hold + .5 * bounce;
        const t0 = [2 + ux * tip + .6 * x + gx, 2 + uy * tip + .6 * y + gy];
    const t1 = [22 + ux * tail + gx, 22 + uy * tail + gy];
    set(slash, { d: `M${t0[0]} ${t0[1]}L${9 + gx} ${9 + gy}L${15 + gx} ${15 + gy}L${t1[0]} ${t1[1]}` });
    const away = .35 * near + .6 * Math.max(0, -(x * ux + y * uy)) + .9 * flinch + .35 * hold + .3 * bounce - .2 * shrug;
    const slide = -1.1 * shrug + .35 * idle - .25 * hold;
    pose(far, { x: gx + ux * away + slide * Math.SQRT1_2, y: gy + uy * away + slide * Math.SQRT1_2 });
    pose(close, { x: gx + slide * Math.SQRT1_2, y: gy + slide * Math.SQRT1_2 });
    farLines.forEach((line, i) => pose(line, { x: .45 * ux * jit(i), y: .45 * uy * jit(i) }));
    closeLines.forEach((line, i) => pose(line, { x: .5 * Math.SQRT1_2 * jit(i + 5), y: .5 * Math.SQRT1_2 * jit(i + 5) }));
  };
};

export const GuitarElectric: Drawing = root => {
  const guitar = part(root, "g");
  const neck = part(guitar, "g");
  path(neck, "m12.172 11.828 4.242-4.242");
  const headstock = path(neck, "M16.414 7.586A2 2 0 0 0 17 6.172V5a2 2 0 0 1 1.177-1.823L20.59 2.09a1 1 0 0 1 1.32 1.32l-1.088 2.412A2 2 0 0 1 19 7h-1a2 2 0 0 0-1.586.586");
  path(guitar, "m6 16 2 2");
  path(guitar, "M8.23 9.85a3 3 0 0 1 1.28-1.454 1 1 0 0 1 1.496.815 4 4 0 0 0 3.783 3.783 1 1 0 0 1 .815 1.496 3 3 0 0 1-1.454 1.28l-.92.38A2 2 0 0 0 12 18a4 4 0 0 1-4 4 6 6 0 0 1-6-6 4 4 0 0 1 4-4 2 2 0 0 0 1.85-1.23z");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // The long bend up, a shaking vibrato at the top, and the hips swinging under it.
    const bend = h * ramp(beat, 0, .7) * (1 - ramp(beat, 1.35, 1.9));
    const vibrato = h * pulse(beat, .55, .95, 1.45) * wave(t, .16);
    const hips = h * wave(t, 2, .15);
    // Release: the neck whips up then snaps back, the body kicks a beat after.
    const whip = free * pulse(click, 0, .14, .42);
    const snap = free * pulse(click, .34, .5, .74);
    const kick = free * pulse(click, .08, .24, .6);
    const neckTurn = -4 * near - 3 * y + 2 * x - 13 * bend + 2 * vibrato + 5 * hold - 17 * whip + 7 * snap;
    pose(neck, { turn: neckTurn, cx: 12.172, cy: 11.828 });
    pose(headstock, { turn: 7 * vibrato + 4 * h * wave(t, .5) * (1 - bend) + 10 * snap * wave(click, .2), cx: 16.414, cy: 7.586 });
    pose(guitar, {
      x: .4 * x - .6 * kick, y: .4 * y + .8 * hold - .3 * whip,
      turn: 5 * hips + 1.5 * x * near + 3 * hold - 6 * kick, cx: 8, cy: 16,
    });
  };
};

export const HalfNote: Drawing = root => {
  const head = part(root, "ellipse", { cx: 12, cy: 18, rx: 4, ry: 4 });
  const stem = path(root, "M16 18V2");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.6;
    // One long breath in, the head swelling, then it all comes out at once.
    // The breath is drawn in quickly at first, then more and more slowly.
    const inhale = Math.min(1, beat / 1.6);
    const breath = h * (1 - (1 - inhale) ** 2) * (1 - ramp(beat, 1.7, 2.2));
    const out = h * pulse(beat, 1.75, 2, 2.5);
    const strain = 1.6 * h * pulse(beat, .2, 1.4, 1.8) * wave(t, .3);
    const settle = 1.6 * h * pulse(beat, 2, 2.25, 2.6) * wave(t, .26);
    const sway = h * wave(t, 1.3, .3);
    // Release: the head rings wide, then the stem quivers after it.
    const ring = free * pulse(click, 0, .1, 1) * wave(click, .3, .25);
    const swell = free * pulse(click, 0, .14, .45);
    const quiver = free * pulse(click, .12, .3, .9) * wave(click, .22);
    const grow = .45 * near + 1.25 * breath + .2 * strain + .6 * swell;
    const rx = 4 + grow - .3 * out + .35 * settle + .5 * hold + .9 * ring;
    const ry = 4 + grow + .2 * out - .3 * settle - .85 * hold - .7 * ring;
    // The stem stays planted on the right side of the head however it swells or flattens.
    const cy = 18 + .3 * y + .85 * hold + .2 * grow;
    const cx = 16 - rx + .35 * x;
    set(head, { cx, cy, rx, ry });
    const bx = cx + rx, top = 2 - .6 * near * Math.max(0, -y) + 1.7 * hold - .6 * swell;
    set(stem, { d: `M${bx} ${cy}L${bx} ${top + (cy - 18)}` });
    pose(stem, { turn: 4 * x + 9 * breath - 4 * out + 1.5 * strain + 2.5 * sway + 6 * quiver - 1.5 * hold, cx: bx, cy });
  };
};
