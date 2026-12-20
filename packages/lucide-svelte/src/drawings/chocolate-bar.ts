import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const ChocolateBar: Drawing = root => {
  const bar = part(root, "g");
  const squares = part(bar, "path");
  const foil = part(root, "path");
  const sleeve = part(root, "path");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const pop = (1 - hold) * (pulse(click, 0, .17, .42) - .4 * pulse(click, .34, .53, .8));
    const slide = h * wave(t, 2.1, -.12);
    pose(root, { turn: 6 * x + 3 * near + 5 * slide, x: .8 * x + 1.04 * h * wave(t, 2.1, .13), y: .8 * y });
    const seam = 12 + near + .86 * slide - .7 * hold + .6 * pop;
    const top = 2 + 2.3 * hold - 1.4 * slide - 1.8 * pop;
    const height = seam - top;
    pose(bar, { y: top });
    set(squares, { d: `M17 ${height}V2.4a.4.4 0 0 0-.4-.4A1.6 1.6 0 0 1 15 .4a.4.4 0 0 0-.4-.4H9a2 2 0 0 0-2 2v${height - 2}
      M12 0V${height}M7 ${height / 2}h10` });
    // Pin the sleeve to the two outer scallops as the ripple crosses the foil.
    const ripple = (phase: number) => h * wave(t, 1.05, phase) +
      (1 - hold) * pulse(click, 0, .2, .88) * wave(click, .32, phase);
    const l = seam + 5 + .85 * ripple(0);
    const m = seam + 5 + 1.1 * ripple(-.23);
    const r = seam + 5 + 1.25 * ripple(-.46) - 1.5 * near + .8 * hold;
    const a = .5 * (l + m) - 1 + .55 * ripple(-.1);
    const b = .5 * (m + r) - 1 + .55 * ripple(-.34);
    set(foil, { d: `M5 ${seam + 2}a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2V${r - 1}a1 1 0 0 1-1 1
      C16.74 ${r} 16.26 ${b} 15 ${b}S13.26 ${m} 12 ${m}S10.26 ${a} 9 ${a}S7.26 ${l} 6 ${l}a1 1 0 0 1-1-1Z` });
    set(sleeve, { d: `M7 ${.748 * l + .252 * a}V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V${.748 * r + .252 * b}` });
  };
};

export const CigaretteOff: Drawing = root => {
  const butt = part(root, "path");
  const slash = part(root, "path");
  const tip = path(root, "M21 12a1 1 0 0 1 1 1v2a1 1 0 0 1-.5.866");
  const smoke = [part(root, "path"), part(root, "path")];
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const sweep = (1 - hold) * (pulse(click, 0, .16, .41) - .52 * pulse(click, .31, .52, .84));
    const wag = h * wave(t, .95);
    const drop = 1.65 * hold + .65 * h * wave(t, 1.9) - .65 * sweep;
    pose(root, { x: .78 * x, y: .72 * y });
    const lean = .17 * near + .07 * x - .18 * wag - .31 * hold + .12 * sweep;
    const reach = 10 + lean * 4 - .5 * hold;
    const width = reach * (1 - lean);
    // Both cut ends follow the line, even when the cigarette sinks under it.
    const cut = 12 - .54 * hold;
    set(slash, { d: `M${cut - width} ${12 + drop - reach}l${2 * width} ${2 * reach}` });
    set(butt, { d: `M${cut} ${12 + drop}H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1H${cut + 4 * (1 - lean)}M7 ${12 + drop}v4` });
    pose(tip, { y: drop });
    smoke.forEach((wisp, i) => {
      const drift = h * wave(t, 1.9, .5 * i);
      const gust = (1 - hold) * pulse(click, .08 * i, .22 + .1 * i, .75 + .15 * i);
      const base = 18 + 4 * i + .55 * x + .68 * wag + (i ? .62 : -.62) * near;
      const curl = 2 + .9 * near - .72 * drift + (i ? -2.6 : 2.6) * gust;
      const foot = 8 + drop + .96 * drift - gust;
      set(wisp, { d: `M${base} ${foot}c0-2.5 ${-curl} -2.5 ${-curl} ${-5 - .32 * drift - 1.5 * gust + 1.4 * hold}` });
    });
  };
};

// Work in the outward quadrant. The lip on the retreating side makes room
// for the arrow's feathers when the shaft draws back inside the circle.
function exitParts(root: SVGGElement, dx: number, dy: number) {
  const ring = part(root, "path");
  const arrow = part(root, "path");
  return (gap: number, rock: number, reach: number, tail: number, wing: number, glance: number, bend: number) => {
    const point = (u: number, v: number) => `${12 + dx * u} ${12 + dy * v}`;
    const lip = (angle: number) => point(10 * Math.cos(angle), 10 * Math.sin(angle));
    set(ring, { d: `M${lip(rock - gap)}A10 10 0 1 ${dx === dy ? 0 : 1} ${lip(Math.PI / 2 + gap + rock)}` });
    const u = reach + glance, v = reach - glance;
    const middle = (reach + tail) / 2;
    // Align the two barbs to the tangent at the tip, even as the shaft coils.
    const along = reach - middle, across = bend - glance;
    const scale = wing / Math.hypot(along, across);
    const span = along * scale, offset = across * scale;
    set(arrow, { d: `M${point(tail, tail)}Q${point(middle + bend, middle - bend)} ${point(u, v)}
      M${point(u - span, v - offset)}L${point(u, v)} ${point(u + offset, v - span)}` });
  };
}

export const CircleArrowDownLeftExit: Drawing = root => {
  const draw = exitParts(root, -1, 1);
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const dart = (1 - hold) * (pulse(click, 0, .14, .35) - .52 * pulse(click, .26, .45, .68) + .28 * pulse(click, .57, .71, .91));
    const sneak = h * (wave(t, 2.16) + .46 * wave(t, 1.08, -.12));
    const peek = h * wave(t, 1.08, .19);
    pose(root, { x: .9 * x + .6 * sneak, y: .8 * y - .48 * sneak + .58 * h * wave(t, 1.08, -.1) });
    draw(.27 * near + .1 * hold - .09 * sneak, .074 * (x + y) - .14 * peek,
      10 + 1.38 * near - .7 * h + 1.16 * sneak - 3.65 * hold + 1.26 * dart,
      1.4 * near + 2.75 * sneak - 4.2 * hold + 3.25 * dart,
      6 + .75 * near - 1.42 * hold + .65 * peek, .88 * peek - .55 * (x + y), 1.46 * peek + .6 * near - dart);
  };
};

export const CircleArrowDownRightExit: Drawing = root => {
  const draw = exitParts(root, 1, 1);
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const rush = (1 - hold) * (pulse(click, 0, .24, .55) - .38 * pulse(click, .46, .66, .95));
    const glide = h * wave(t, 1.94, -.17);
    const coast = h * wave(t, 1.94, -.37) + (1 - hold) * pulse(click, .13, .36, .78);
    pose(root, { x: .84 * x - .57 * coast, y: .84 * y + .66 * coast - .8 * rush });
    draw(.36 * near + .13 * glide + .13 * hold + (.12 - .27 * near) * coast, .19 * coast + .09 * (y - x),
      10 - .68 * near + 2.26 * glide - 2.4 * hold + 2.58 * rush,
      -1.36 * near + 3.32 * glide - 2.7 * hold + 4.8 * rush,
      6 + .7 * glide - 1.1 * hold + rush, .5 * (x - y) - .67 * coast, 2.18 * hold - 1.1 * coast + .9 * rush);
  };
};

export const CircleArrowUpRightExit: Drawing = root => {
  const draw = exitParts(root, 1, -1);
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const soar = (1 - hold) * (pulse(click, 0, .19, .52) - .32 * pulse(click, .45, .61, .85));
    const beat = h * wave(t, .62);
    const climb = h * wave(t, 1.86, -.16);
    const flap = 1.65 * near * (1 - h) + 1.85 * beat - 4.08 * hold - .36 * soar;
    pose(root, { x: .78 * x + .35 * beat, y: .79 * y - .86 * climb });
    draw(.36 * near + .1 * hold + .03 * beat + .12 * Math.abs(soar), .23 * climb + .08 * (x + y) - .21 * soar,
      10 + .45 * near + .87 * beat + .88 * climb - 3.04 * hold + 1.8 * soar,
      -.74 * near + 1.8 * beat + 1.54 * climb - 3.54 * hold + 3 * soar,
      6 + flap * .63, .38 * (x + y) + .48 * climb, .26 * climb);
  };
};

export const CircuitBoard: Drawing = root => {
  part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const traces = [part(root, "path"), part(root, "path")];
  const nodes = [part(root, "ellipse"), part(root, "ellipse")];
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const zip = (1 - hold) * (pulse(click, 0, .17, .45) - .48 * pulse(click, .38, .58, .9));
    pose(root, { x: .87 * x, y: .83 * y, turn: -4 * near + 5 * h * wave(t, 1.8) + 7 * hold + 9 * zip });
    traces.forEach((trace, i) => {
      const phase = .5 * i;
      const buzz = h * wave(t, 1.8, phase);
      const send = (1 - hold) * pulse(click, .14 * i, .17 + .14 * i, .56 + .14 * i);
      const blink = Math.max(0, h * wave(t, 1.8, phase + .12)) ** 4;
      const u = 9 + (i ? 0 : near) + 2.05 * buzz - 1.48 * hold + 2.5 * send;
      const v = 9 - .44 * near + .88 * h * wave(t, .9, -.2 * i) + .88 * hold - .48 * send;
      const bend = 17 + .69 * x + 1.04 * h * wave(t, .9, phase) - 1.65 * hold + .92 * send;
      set(trace, { d: `M${u + 2} ${v}H${bend - 2}a2 2 0 0 0 2-2V3` });
      set(nodes[i], { cx: u, cy: v, rx: 2, ry: 2 - 1.55 * blink - (i ? 0 : .54 * near * (1 - h) * (1 - hold)) + .32 * send });
      pose(trace, { turn: i * 180 });
      pose(nodes[i], { turn: i * 180 });
    });
  };
};

export const ConciergeBell: Drawing = root => {
  const base = path(root, "M3 20a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1Z");
  const dome = part(root, "path");
  const stem = part(root, "path");
  const knob = path(root, "M10 4h4");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const strike = (1 - hold) * pulse(click, 0, .16, .5);
    const ring = (1 - hold) * wave(click, .34, -.08) * pulse(click, 0, .16, .96);
    const rock = h * wave(t, 1.68);
    const shake = h * wave(t, .42, -.16);
    pose(root, { x: .7 * x, y: .82 * y });
    const crown = 12 + 2.05 * x + 2.9 * rock + 3.3 * ring;
    const peak = 8 - 1.24 * near + 2.85 * hold - 1.3 * strike + .88 * h * wave(t, .84);
    const lip = .78 * shake - .78 * ring;
    pose(base, { x: lip });
    set(dome, { d: `M${4 + lip} 16C${4 + lip} ${7.16 + .55 * peak} ${crown - 4.42} ${peak} ${crown} ${peak}
      S${20 + lip} ${7.16 + .55 * peak} ${20 + lip} 16` });
    const cap = peak - 4 - .63 * near + 3.25 * hold + 1.38 * h * wave(t, .84, -.12) - .7 * strike;
    const wobble = x + shake + 1.31 * ring;
    set(stem, { d: `M${crown} ${peak}L${crown + wobble} ${cap}` });
    pose(knob, { x: crown - 12 + wobble, y: cap - 4, cy: 4, turn: 16 * near + 14 * x + 21 * shake + 19 * ring - 14 * hold });
  };
};

export const CookingPot: Drawing = root => {
  const rim = part(root, "path");
  const pot = part(root, "path");
  const lid = part(root, "g");
  path(lid, "m4 8 16-4");
  const handle = path(lid, "m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const pop = (1 - hold) * (pulse(click, 0, .2, .49) - .48 * pulse(click, .4, .56, .74) + .23 * pulse(click, .65, .78, .94));
    const clank = h * wave(t, .63);
    const peek = h * wave(t, 1.89);
    const slosh = .84 * h * wave(t, .945, -.14) + .68 * pop;
    pose(root, { x: .73 * x, y: .66 * y, turn: 3.5 * x + 3 * peek });
    const left = 12 + .76 * near + slosh + .58 * hold;
    const right = left - 2 * slosh;
    set(pot, { d: `M20 ${right}V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V${left}` });
    set(rim, { d: `M2 ${left + slosh / 4}L22 ${right - slosh / 4}` });
    const tilt = 21 * near + 4 * x + 10 * clank + 7 * peek - 20 * pop;
    pose(lid, { cy: 6, x: 1.42 * x + .87 * clank, y: .49 * near + .36 * y - .68 * clank + 3.07 * hold - 2.1 * pop - .73 * Math.abs(pop),
      turn: tilt * (1 - hold) + 14 * hold });
    // Slide the handle along the lid so both feet stay planted.
    const shimmy = .97 * h * wave(t, .63, -.18) - 1.26 * pop;
    pose(handle, { x: shimmy, y: -shimmy / 4 });
  };
};

function sheets(root: SVGGElement) {
  const back = part(root, "path");
  const front = part(root, "g");
  part(front, "rect", { x: 8, y: 8, width: 14, height: 14, rx: 2 });
  function fan(left: number, top: number, dx: number, dy: number, turn: number) {
    // Shorten the corners that disappear behind the nearer page.
    set(back, { d: `M${left + 4} ${16 + dy}a2 2 0 0 1-2-2V${4 + top}a2 2 0 0 1 2-2H${14 + dx}a2 2 0 0 1 2 2` });
    pose(front, { x: dx, y: dy, cx: 15, cy: 15, turn });
  }
  return { front, fan };
}

export const CopyCheck: Drawing = root => {
  const { front, fan } = sheets(root);
  const tick = part(front, "path");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const flick = (1 - hold) * (pulse(click, 0, .19, .43) - .42 * pulse(click, .35, .52, .82));
    const peek = h * wave(t, 1.94);
    const scan = h * wave(t, 1.94, -.24);
    pose(root, { x: .76 * x, y: .76 * y, turn: -4 * near + 3 * peek });
    fan(-.72 * near - 1.28 * peek + .6 * hold - .86 * flick, -.82 * scan + .38 * hold,
      .67 * near + .78 * peek - 1.32 * hold + .86 * flick, .65 * scan - .83 * hold - .62 * flick,
      10 * near + 6 * scan - 6 * hold - 17 * flick);
    const draw = .82 * near * (1 - h) + 1.08 * scan - 1.31 * hold + .32 * flick;
    set(tick, { d: `M${12 - .55 * draw} ${15 - .72 * peek}L${14 - .28 * peek} ${17 + .58 * draw}L${18 + .86 * draw} ${13 - 1.17 * draw}` });
  };
};

export const CopySlash: Drawing = root => {
  const { front, fan } = sheets(root);
  const stripe = part(front, "path");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click);
    const swap = (1 - hold) * (pulse(click, 0, .16, .39) - .72 * pulse(click, .28, .5, .76) + .27 * pulse(click, .65, .79, .97));
    const shrug = h * wave(t, 2.08);
    const edge = h * wave(t, 2.08, -.19);
    const sulk = h * wave(t, 1.04, -.12);
    pose(root, { x: .83 * x + .51 * sulk, y: .78 * y, turn: 4 * near - 4 * edge });
    fan(.47 * edge - .72 * swap, -.94 * near - .97 * shrug - .72 * hold + .76 * swap,
      -.59 * edge + .83 * swap, .93 * near + 1.15 * shrug + .75 * hold - .78 * swap,
      -7 * near + 8 * edge + 10 * swap);
    const fall = .67 * near * (1 - h) + .38 * shrug + .63 * hold - .42 * swap;
    const tilt = .76 * near * (1 - h) + 1.19 * sulk + .85 * hold - 1.38 * swap;
    const span = 3 + .62 * tilt;
    set(stripe, { d: `M${15 - span} ${18 + fall - .89 * tilt}L${15 + span} ${12 + fall + .89 * tilt}` });
  };
};
