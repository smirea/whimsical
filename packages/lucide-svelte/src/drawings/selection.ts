import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Allow a trailing beat to finish in the next lap.
function beat(t: number, period: number, start: number, peak: number, end: number) {
  return pulse(((t - start) % period + period) % period, 0, peak - start, end - start);
}

function frame(box: SVGRectElement, w: number, h: number, radius: number) {
  set(box, { x: 12 - w, y: 12 - h, width: 2 * w, height: 2 * h, rx: radius });
}

// Carry the current loop into a quick click until the reply takes over.
function loop(hold: number, click: number, resume: number) {
  return carryHover(hold, click) + (1 - hold) * ramp(click, resume, 1);
}

// Keep both slopes even when the short arm dips and the long arm is tucked in.
function tick(mark: SVGPathElement, x: number, y: number, down: number, up: number) {
  set(mark, { d: `M${x - down} ${y - down}L${x} ${y}l${up} ${-up}` });
}

// A very deliberate downstroke, then the box snaps to attention.
export const SquareCheck: Drawing = root => {
  const box = part(root, "rect");
  const mark = path(root, "");
  return ({ near, x, y, t, over, hold, click, open }) => {
    const free = 1 - hold;
    const play = loop(hold, click, .38);
    const selected = open * play;
    const live = over * (1 - open) * play;
    const look = play * (1 - open) * (1 - .72 * over);
    const tuck = live * beat(t, 2, -.36, .32, .84);
    const dip = live * beat(t, 2, .08, .69, 1.12);
    const lash = live * beat(t, 2, .68, .93, 1.56) + free * pulse(click, 0, .19, .68);
    const square = live * beat(t, 2, .83, 1.2, 1.79) + free * pulse(click, .07, .28, .54);
    const recoil = live * beat(t, 2, 1.27, 1.61, 2.17) + free * pulse(click, .41, .64, .97);
    const w = 9 - 1.35 * hold - .85 * tuck + .78 * square;
    const h = 9 - 1.55 * hold + .65 * selected - .67 * dip + .93 * square - .6 * recoil;
    frame(box, w, h, 2 + 1.4 * tuck - 1.24 * square - .7 * selected);
    pose(root, { x: .5 * x * look, y: .6 * y * look, turn: 6 * x * look - 6 * dip + 4 * recoil });
    const up = 5.5 + .84 * selected + (.58 * near + .42 * (x - y)) * look
      - 2.9 * tuck - 2.35 * hold + 1.6 * lash - .65 * recoil;
    tick(mark, 10.5 + x * look + .5 * tuck, 14.5 + y * look + 1.24 * dip - .82 * lash - .75 * tuck,
      2.5 - .78 * tuck + .6 * dip - .62 * hold + .37 * lash, up);
  };
};

// The upright measures first. Its partner checks the width while it retracts.
export const SquarePlus: Drawing = root => {
  const box = part(root, "rect");
  const horizontal = path(root, "");
  const vertical = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const play = loop(hold, click, .42);
    const live = play * over;
    const look = play * (1 - .68 * over);
    const tall = live * beat(t, 1.7, -.18, .32, .88) + free * pulse(click, .11, .34, .66);
    const wide = live * beat(t, 1.7, .39, .87, 1.48) + free * pulse(click, 0, .17, .5);
    const lift = live * beat(t, 1.7, -.01, .43, 1.05);
    const spread = live * beat(t, 1.7, .54, 1.03, 1.72);
    const brace = live * beat(t, 1.7, 1.16, 1.5, 1.94) + free * pulse(click, .47, .63, .99);
    const pop = free * pulse(click, .04, .22, .51);
    const follow = free * pulse(click, .16, .36, .66);
    const size = 9 + .46 * near * look - hold - .6 * brace;
    frame(box, size + 1.2 * spread - .55 * lift + .95 * pop, size + 1.4 * lift - .45 * spread + 1.08 * follow, 2 + lift + spread);
    const cx = 12 + 1.7 * x * look + .75 * live * wave(t, 1.7, -.35);
    const cy = 12 + 1.42 * y * look - .58 * tall + .65 * brace;
    const width = 4 + 1.68 * wide - .18 * tall - 1.25 * hold - .45 * brace;
    const height = 4 + 1.32 * tall - .3 * wide - 1.25 * hold - .45 * brace;
    const lead = .22 * y * look;
    set(horizontal, { d: `M${cx - width - .25 * x * look} ${cy}h${2 * width}` });
    set(vertical, { d: `M${cx} ${cy + lead - height}v${2 * height}` });
  };
};

// The bar packs first. The lid sinks onto it, rebounds, then seats itself.
export const SquareMinus: Drawing = root => {
  const box = part(root, "rect");
  const bar = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const play = loop(hold, click, .4);
    const live = over * play;
    const look = play * (1 - .57 * over);
    const pack = live * beat(t, 2.2, -.25, .64, 1.53);
    const lid = live * beat(t, 2.2, .25, .99, 1.62);
    const catchLid = live * beat(t, 2.2, .89, 1.24, 1.51);
    const spring = live * beat(t, 2.2, 1.28, 1.66, 2.16) + free * pulse(click, 0, .18, .51);
    const fold = live * beat(t, 2.2, 1.65, 1.99, 2.41) + free * pulse(click, .36, .55, .91);
    const extend = live * beat(t, 2.2, 1.1, 1.52, 2.03) + free * pulse(click, .07, .34, .78);
    frame(box, 9 + .77 * lid - .72 * spring - .6 * pack,
      9 - .64 * near * look - 3.1 * lid + .85 * catchLid - 3.3 * hold + 1.33 * spring - .94 * fold, 2 + lid + .55 * hold);
    const width = 4 - 1.2 * near * look - 2.05 * pack - 1.95 * hold + 1.76 * extend - .77 * free * pulse(click, .61, .77, 1);
    const cx = 12 + 2.1 * x * look;
    const cy = 12 + 1.85 * y * look + 1.25 * lid - .86 * spring + .6 * fold;
    set(bar, { d: `M${cx - width} ${cy}h${2 * width}` });
  };
};

// The shutters nearly close, peek down the street, then click together.
export const SquareX: Drawing = root => {
  const box = part(root, "rect");
  const left = path(root, "");
  const right = path(root, "");
  return ({ x, y, near, t, over, hold, click }) => {
    const free = 1 - hold;
    const play = loop(hold, click, .45);
    const live = play * over;
    const look = play * (1 - .8 * over);
    const close = live * (ramp(t % 1.9, 0, .39) - ramp(t % 1.9, .85, 1.06));
    const peek = live * beat(t, 1.9, .21, .74, 1.21);
    const snap = live * beat(t, 1.9, .89, 1.14, 1.48) + free * pulse(click, 0, .16, .52);
    const shake = live * beat(t, 1.9, 1.12, 1.42, 1.85) + free * pulse(click, .31, .54, .82);
    const ease = live * beat(t, 1.9, 1.44, 1.76, 2.09) + free * pulse(click, .58, .76, 1);
    frame(box, 9 - 1.28 * hold - .85 * close + snap, 9 - 1.1 * hold + .45 * close - .68 * shake, 2 + peek - .82 * snap);
    pose(root, { turn: 7 * x * look + 10 * peek - 6 * shake + 3.8 * ease, y: .75 * y * look - .54 * peek + .46 * shake });
    const cx = 12 + 1.45 * x * look + 1.49 * peek - .9 * shake;
    const cy = 12 + .8 * y * look - .62 * snap;
    const span = 3 - .87 * near * look - 1.04 * close - 1.22 * hold + 1.11 * snap;
    const rise = 3 + .87 * close + .48 * near * look + .48 * hold - .27 * snap;
    const a = span - .73 * shake + .4 * ease;
    const b = span + .49 * shake - .57 * ease;
    set(left, { d: `M${cx - a} ${cy - rise}l${2 * a} ${2 * rise}` });
    set(right, { d: `M${cx + b} ${cy - rise}l${-2 * b} ${2 * rise}` });
  };
};

// The little sister follows the big sweep, then shuffles closer. Keep her
// first stroke clear of the long diagonal even as both elbows come together.
export const CheckCheck: Drawing = root => {
  const big = path(root, "");
  const small = path(root, "");
  return ({ x, y, near, t, over, hold, click }) => {
    const free = 1 - hold;
    const play = loop(hold, click, .41);
    const live = play * over;
    const look = play * (1 - .55 * over);
    const fold = live * beat(t, 1.6, -.14, .23, .55);
    const follow = live * beat(t, 1.6, .13, .49, .86);
    const sweep = live * beat(t, 1.6, .31, .58, 1.13) + free * pulse(click, 0, .17, .56);
    const chase = live * beat(t, 1.6, .61, .91, 1.37) + free * pulse(click, .08, .35, .73);
    const tuck = live * beat(t, 1.6, .95, 1.32, 1.75) + free * pulse(click, .51, .71, 1);
    const spread = free * pulse(click, .22, .44, .7);
    const bx = 7 + 1.15 * hold + 1.38 * fold + .71 * x * look - .56 * spread + .53 * tuck;
    const by = 17 + 1.43 * y * look - 1.44 * fold - 1.03 * sweep + .88 * chase - .83 * tuck;
    const gap = 7.5 - 1.12 * hold - .92 * near * look - .88 * tuck - 1.03 * fold + .72 * spread;
    tick(big, bx, by, 5 - 1.73 * hold - 2.1 * fold + .32 * sweep - .53 * tuck,
      11 - 5.33 * hold - 6.3 * fold + 1.78 * sweep - 1.34 * chase + .65 * (x - y) * look);
    tick(small, bx + gap, by + .5 + 1.34 * (fold + tuck) + .88 * near * look + .57 * chase + .22 * follow,
      1.5 + .55 * chase + .26 * follow + .22 * spread, 7.5 - 3.37 * hold - 4.03 * follow + .79 * chase - .57 * tuck);
    pose(root, { turn: 6 * x * look - 4.5 * sweep + 4 * chase - 3.8 * tuck });
  };
};

// Two quick signatures. The blank line reaches back across the page for its turn.
export const ListChecks: Drawing = root => {
  const checks = [path(root, ""), path(root, "")];
  const lines = [path(root, ""), path(root, "")];
  const blank = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const play = loop(hold, click, .5);
    const live = over * play;
    const look = play * (1 - .6 * over);
    const makeRoom = live * beat(t, 2.1, 1.24, 1.58, 1.96);
    for (let i = 0; i < 2; i++) {
      const time = t - .57 * i;
      const release = click - .14 * i;
      const wind = live * beat(time, 2.1, -.21, .15, .38);
      const flick = live * beat(time, 2.1, .14, .38, .76) + free * pulse(release, 0, .14, .41);
      const reach = live * beat(time, 2.1, .27, .55, 1.04) + free * pulse(release, .06, .24, .54);
      const settle = live * beat(time, 2.1, .56, .87, 1.31) + free * pulse(release, .36, .56, .82);
      const cy = 9 + 10 * i + .54 * wind - .67 * flick + .43 * settle + (i ? .78 : -.57) * makeRoom;
      tick(checks[i], 5, cy, 2 + .49 * flick - .31 * hold, 4 - 1.18 * wind - 1.35 * hold + 1.21 * flick);
      pose(checks[i], { cx: 5, cy, turn: 10 * x * look + 11 * wind - 7 * flick, y: 1.21 * y * look, x: .54 * x * look });
      const left = 13 - 1.3 * hold + .42 * reach - .59 * settle;
      const row = 5 + 14 * i - .78 * reach + .66 * settle + .5 * y * look + (i ? 1 : -1) * live * beat(t, 2.1, 1.31, 1.72, 2.11);
      set(lines[i], { d: `M${left} ${row}h${8 - 3.82 * hold - 2.82 * wind + 1.28 * reach - .94 * settle}` });
    }
    const ask = live * beat(t, 2.1, 1.04, 1.67, 2.23);
    const last = free * pulse(click, .29, .51, .81);
    const sigh = live * beat(t, 2.1, 1.64, 1.99, 2.45) + free * pulse(click, .65, .82, 1);
    const left = 13 + 1.06 * live * beat(t, 2.1, .59, .93, 1.3) - 1.3 * hold - 6.56 * ask - 4.6 * last + 1.84 * sigh + (2 * x - 2.14 * near) * look;
    const right = 21 - 5.12 * hold + 1.38 * (ask + last) - 1.51 * sigh + (1.21 * x + .34 * near) * look;
    set(blank, { d: `M${left} ${12 + 1.46 * y * look - 1.38 * last - .23 * makeRoom - .88 * sigh}H${right}` });
  };
};

// Each coat gets a pat. A neighbour starts to move before the gap opens.
// Divide the circle into eight sectors and leave room for both round caps.
export const CircleDashed: Drawing = root => {
  const dashes = Array.from({ length: 8 }, (_, i) => {
    const angle = i * Math.PI / 4 - Math.PI / 2;
    // Lucide's diagonal arc has a slightly different centre and span.
    const offset = i % 2 ? Math.atan2(5.609, 8.279) - Math.PI / 4 : Math.atan2(-1.9, 9.818);
    const limit = i % 2 ? Math.atan2(8.299, 5.579) - Math.PI / 4 : -offset;
    return { dash: path(root, ""), angle, offset, limit, dx: Math.cos(angle), dy: Math.sin(angle) };
  });
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const play = loop(hold, click, .51);
    const live = play * over;
    const look = play * (1 - .76 * over);
    const sweep = .12 * live * wave(t, 2.3, -.1);
    for (const [i, { dash, angle, offset, limit, dx, dy }] of dashes.entries()) {
      const facing = look * Math.max(0, x * dx + y * dy);
      const time = t - i * 2.3 / 8;
      const pat = live * beat(time, 2.3, -.38, .1, .62);
      const step = live * beat(time, 2.3, -.18, .26, .86);
      const trail = live * beat(time, 2.3, .36, .73, 1.22);
      const stretch = free * pulse(click, .038 * i, .15 + .038 * i, .52 + .03 * i);
      const recoil = free * pulse(click, .34 + .03 * i, .55 + .03 * i, .79 + .03 * i);
      const radius = 10 - 1.64 * hold + 1.25 * facing - .43 * near * look
        + 1.12 * pat - 1.36 * trail + .49 * stretch - .96 * recoil;
      const center = angle + sweep + .067 * step - .035 * trail + .04 * stretch;
      const lengthen = -.064 * hold + .043 * facing + .04 * pat - .052 * trail + .051 * stretch - .027 * recoil;
      const start = center + offset - lengthen, end = center + limit + lengthen;
      set(dash, { d: `M${12 + radius * Math.cos(start)} ${12 + radius * Math.sin(start)}A${radius} ${radius} 0 0 1 ${12 + radius * Math.cos(end)} ${12 + radius * Math.sin(end)}` });
    }
  };
};

// The corners pace off opposite diagonals. Their chalk marks lag behind,
// shuffling along the edge with a shorter stride on the compressed outline.
export const SquareDashed: Drawing = root => {
  const corners = Array.from({ length: 4 }, (_, i) => ({
    dx: i === 0 || i === 3 ? -1 : 1, dy: i < 2 ? -1 : 1,
    corner: path(root, ""), edge: path(root, ""), extent: 7,
  }));
  return ({ near, x, y, t, over, hold, click, open }) => {
    const free = 1 - hold;
    const play = loop(hold, click, .55);
    const live = play * over * (1 - open);
    const look = play * (1 - .69 * over) * (1 - open);
    for (const [i, { dx, dy, corner }] of corners.entries()) {
      const time = t - (i % 2) * .71;
      const step = live * beat(time, 2, -.21, .39, 1.16);
      const back = live * beat(time, 2, .84, 1.29, 2);
      const spring = free * pulse(click, 0, .16 + .045 * i, .46 + .056 * i);
      const settle = free * pulse(click, .31 + .055 * i, .52 + .066 * i, .79 + .07 * i);
      const reach = look * (.28 * near + .89 * (dx * x + dy * y));
      const r = 9 + reach + 1.54 * step - 1.08 * back - 1.57 * hold + 1.18 * spring - .72 * settle;
      const radius = 2 - .58 * hold + .68 * step;
      set(corner, { d: `M${12 + dx * (r - radius)} ${12 + dy * r}a${radius} ${radius} 0 0 ${dx === dy ? 0 : 1} ${dx * radius} ${-dy * radius}` });

      corners[i].extent = r - radius;
    }
    for (const [i, { dx, dy, edge, extent }] of corners.entries()) {
      const time = t - (i % 2) * .71;
      const shift = live * beat(time, 2, .06, .67, 1.41);
      const back = live * beat(time, 2, .84, 1.29, 2);
      const spring = free * pulse(click, .05, .26 + .045 * i, .55 + .056 * i);
      const settle = free * pulse(click, .31 + .055 * i, .52 + .066 * i, .79 + .07 * i);

      // Work clockwise in local coordinates, each side beginning at its corner.
      const along = dx === dy ? -dx * x : -dy * y;
      const normal = dx === dy ? dy * y : dx * x;
      const offset = 9 + look * (.28 * near + .85 * normal) - 1.57 * hold + .94 * shift - .78 * back + spring - .76 * settle;
      const stride = .6 * look * along + .87 * (shift - back) + .86 * (spring - settle)
        + .93 * open * play * wave(t, 2, -.25 * i);
      const next = corners[(i + 1) % 4].extent;
      const length = 1 - .22 * hold + .36 * spring;
      const gap = (extent + next - 2 * length) / 3;
      const shuffle = (gap - 2.98) * Math.tanh(1.5 * stride);
      const a = -extent + gap + shuffle, b = next - gap - length + shuffle;
      set(edge, { d: dx === dy
        ? `M${12 - dx * a} ${12 + dy * offset}h${-dx * length}M${12 - dx * b} ${12 + dy * offset}h${-dx * length}`
        : `M${12 + dx * offset} ${12 - dy * a}v${-dy * length}M${12 + dx * offset} ${12 - dy * b}v${-dy * length}` });
    }
  };
};

// The peak tests each foot in turn. The foot under load spreads out and digs in.
export const Triangle: Drawing = root => {
  const wedge = path(root, "");
  return ({ x, y, near, over, t, hold, click }) => {
    const free = 1 - hold;
    const play = loop(hold, click, .41);
    const live = play * over;
    const look = play * (1 - .72 * over);
    const left = live * beat(t, 2.2, -.23, .39, .95);
    const right = live * beat(t, 2.2, .64, 1.14, 1.69);
    const digLeft = live * beat(t, 2.2, .11, .54, .97);
    const digRight = live * beat(t, 2.2, .87, 1.29, 1.82);
    const jump = free * pulse(click, 0, .19, .53);
    const wag = live * (beat(t, 2.2, 1.38, 1.7, 2.01) - .57 * beat(t, 2.2, 1.82, 2.03, 2.39))
      + free * (pulse(click, .12, .34, .66) - .62 * pulse(click, .49, .71, 1));
    const lean = 4.6 * (right - left) + 3.44 * x * look - 2.44 * wag;
    const top = 4 + (2.55 * y - .63 * near) * look + 4.3 * hold - 1.59 * jump
      + 2.05 * (digLeft + digRight) - 1.18 * live * beat(t, 2.2, .57, .87, 1.1)
      + 1.37 * free * pulse(click, .35, .52, .91) - 1.25 * live * beat(t, 2.2, 1.52, 1.84, 2.18);
    const inset = 1.47 * jump - .83 * hold + .68 * wag;
    const lx = 4 + inset - .94 * digLeft + .74 * digRight;
    const rx = 20 - inset + .94 * digRight - .74 * digLeft;
    const ly = 21 + .82 * digLeft - 1.29 * digRight - .72 * wag;
    const ry = 21 + .82 * digRight - 1.29 * digLeft + .72 * wag;
    const foot = 2 + .4 * hold + .3 * (digLeft + digRight);
    set(wedge, { d: `M${13.73 + lean} ${top}a2 2 0 0 0-3.46 0L${lx - 1.73} ${ly - 3}A${foot} ${foot} 0 0 0 ${lx} ${ly}L${rx} ${ry}a${foot} ${foot} 0 0 0 1.73-3Z` });
  };
};

// The warning stamps its foot, then draws its shoulders up apologetically.
export const OctagonExclamationPoint: Drawing = root => {
  const rim = path(root, "");
  const stem = path(root, "");
  const dot = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const play = loop(hold, click, .43);
    const live = play * over;
    const look = play * (1 - .69 * over);
    const brace = live * beat(t, 1.75, -.27, .03, .28);
    const shout = live * beat(t, 1.75, .04, .29, .89) + free * pulse(click, 0, .15, .52);
    const stamp = live * beat(t, 1.75, .22, .49, .75) + free * pulse(click, .05, .24, .47);
    const bounce = live * beat(t, 1.75, .48, .72, 1.13) + free * pulse(click, .24, .46, .79);
    const shrug = live * beat(t, 1.75, .61, 1.01, 1.47) + free * pulse(click, .39, .61, .94);
    const sigh = live * beat(t, 1.75, 1.08, 1.38, 1.77) + free * pulse(click, .63, .78, 1);
    const width = 10 - .61 * near * look - 1.45 * hold + .83 * stamp - 1.3 * shrug + .46 * sigh;
    const height = 10 + .52 * near * look - .8 * brace + .58 * shout - .88 * stamp + .72 * shrug - .79 * sigh;
    const shoulder = 3.312 + 1.37 * shrug - .9 * shout - .61 * hold;
    const side = 3.312 - 1.23 * shrug + .9 * stamp - .69 * brace;
    const w = width - shoulder - 2, h = height - side - 2;
    set(rim, { d: `M${12 + shoulder} ${12 - height}a2 2 0 0 1 1.414 .586l${w} ${h}a2 2 0 0 1 .586 1.414v${2 * side}a2 2 0 0 1-.586 1.414l${-w} ${h}a2 2 0 0 1-1.414 .586h${-2 * shoulder}a2 2 0 0 1-1.414-.586l${-w} ${-h}a2 2 0 0 1-.586-1.414v${-2 * side}a2 2 0 0 1 .586-1.414l${w} ${-h}a2 2 0 0 1 1.414-.586Z` });
    const cx = 12 + 1.77 * x * look + 1.07 * shrug - .73 * sigh;
    const top = 8 + (1.68 * y - .92 * near) * look + 2.26 * hold + 1.35 * brace - 2.94 * shout + 1.14 * sigh;
    const end = 12 + 1.14 * y * look + 1.08 * hold + .76 * brace - .68 * bounce + .65 * stamp;
    const foot = 16 + .65 * y * look + 1.81 * stamp - .88 * bounce + .69 * sigh + .48 * hold;
    set(stem, { d: `M${cx} ${top}V${end}` });
    set(dot, { d: `M${12 - .38 * x * look + .48 * shrug} ${foot}h.01` });
  };
};
