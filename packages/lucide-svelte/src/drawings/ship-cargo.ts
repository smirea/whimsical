import { carryHover, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .36, 1));
}

export const ShipCargo: Drawing = root => {
  const stack = part(root, "path");
  const steam = part(root, "path");
  path(root, "M12 15v-3");
  path(root, "M19.38 19c1.076-1.815 1.636-4.89 1.628-6.008a1 1 0 0 0-1-.992H3.984a1 1 0 0 0-1 .984c-.03 1.86.97 5.621 2.826 7.776");
  const swell = part(root, "path");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const roll = h * wave(t, 2.16);
    const bob = h * wave(t, 1.08, -.18);
    const hop = (1 - hold) * (pulse(click, 0, .2, .48) + .36 * pulse(click, .46, .6, .85));
    const curl = h * wave(t, 1.08, .09) + (1 - hold) * pulse(click, .12, .35, .68);
    pose(root, { x: .87 * x, y: .74 * y - near + 2.5 * hold - .68 * bob + .78 * hop, turn: 6 * x - 4 * near + 8 * roll + 6 * hop });
    const slide = .65 * x + 1.54 * h * wave(t, 2.16, -.13) - 1.3 * hop;
    const top = 4 + 1.6 * hold - 2.45 * hop - .68 * bob;
    set(stack, { d: `M16.5 12L${16.5 + slide} ${top + 5}a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-13a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h1a1 1 0 0 1 1 1L7.5 12` });
    set(steam, { d: `M${12 + slide} ${top}q${-1.65 * curl} -1 ${-1.9 * near - roll} ${-2 - .18 * hold - .5 * curl}` });
    set(swell, { d: `M2 20c.6 .5 1.2 1 2.5 1C${7 + curl} 21 ${7 - curl} ${19 - curl} 9.5 ${19 - curl}c1.3 0 1.9 ${.5 + curl} 2.5 ${1 + curl}s1.2 1 2.5 1C${17 + 1.6 * curl} 21 ${17 - 1.6 * curl} 19 19.5 19c1.3 0 1.9 .5 2.5 1` });
  };
};

export const ShipWheel: Drawing = root => {
  const rim = part(root, "circle", { cx: 12, cy: 12 });
  const hub = part(root, "circle", { cx: 12, cy: 12 });
  const spokes = part(root, "path");
  const axes = Array.from({ length: 8 }, (_, i) => {
    const a = i * Math.PI / 4;
    return [Math.cos(a), Math.sin(a), i % 2 ? 7 * Math.SQRT2 : 10];
  });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const rush = (1 - hold) * (pulse(click, 0, .21, .53) - .32 * pulse(click, .5, .66, .9));
    const swing = h * (31 * wave(t, 2.2) + 8 * wave(t, 1.1, -.16));
    const drag = h * wave(t, 2.2, .25) + rush;
    const radius = 8 - 1.28 * hold + .64 * rush + .47 * h * wave(t, 1.1, .18);
    const center = 2.5 + .62 * hold - .34 * rush;
    pose(root, { x, y, turn: 16 * near + 9 * x - 6 * y });
    set(rim, { r: radius });
    set(hub, { r: center });
    let d = "";
    for (const [u, v, r] of axes) {
      const end = r + radius - 8 - .97 * hold + 1.36 * rush + .62 * near;
      d += `M${12 + u * center} ${12 + v * center}L${12 + u * radius} ${12 + v * radius}l${u * (end - radius) + 1.57 * v * drag} ${v * (end - radius) - 1.57 * u * drag}`;
    }
    // One set of handles all the way through the catch and the backswing.
    const spin = remainingTurn(hold) * (109 * pulse(click, .035, .4, .83) - 14 * pulse(click, .73, .86, 1));
    set(spokes, { d });
    pose(spokes, { turn: swing + spin });
  };
};

export const ShowerHead: Drawing = root => {
  path(root, "m4 4 2.5 2.5M13.5 6.5a4.95 4.95 0 0 0-7 7M15 5 5 15");
  const drops = [[11, 20], [10, 16], [14, 17], [13, 13], [17, 14], [16, 10], [20, 11]].map(([a, b]) => ({
    a, b, dot: part(root, "path"),
  }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const sing = h * wave(t, 1.96);
    const spray = (1 - hold) * (pulse(click, 0, .18, .47) + .34 * pulse(click, .42, .6, .84));
    pose(root, { x: .83 * x - 1.06 * spray, y: .83 * y - 1.06 * spray, turn: 8 * near + 7 * (y - x) + 12 * sing - 14 * hold - 7 * spray, cx: 8, cy: 8 });
    drops.forEach(({ a, b, dot }, i) => {
      const note = h * wave(t, .98, -.082 * i);
      const outer = a + b > 28;
      const step = .72 * near + 1.52 * note + (outer ? .46 * h : 0) - (outer ? 1.81 : 1.47) * hold + (outer ? 3.14 : 2.67) * spray;
      const fan = (a - b) * (.07 * near + .05 * sing + .06 * spray - .082 * hold);
      const streak = .01 + .77 * spray + .31 * (note + h);
      set(dot, { d: `M${a + step + fan} ${b + step - fan}l${streak - .01} ${streak}` });
    });
  };
};

export const ShrimpOff: Drawing = root => {
  const head = part(root, "g");
  const body = part(root, "g");
  const whisker = part(head, "path");
  path(head, "M18.04 12.54A7 7 0 0 0 19 9V8");
  path(root, "M2 2l20 20");
  const shell = part(body, "path");
  const tail = part(body, "path");
  path(body, "M8 16c-2 0-4.5-4-4-6M9.43 9.33A8.5 8.5 0 0 0 10 16");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const curl = h * wave(t, 1.84);
    const flick = h * wave(t, .92, .14);
    const snap = (1 - hold) * (pulse(click, 0, .16, .38) - .59 * pulse(click, .31, .49, .69) + .28 * pulse(click, .64, .76, .93));
    const scull = h * wave(t, .92, -.18);
    // Both ends of the shell slide on the fixed cordon.
    const drift = .72 * x + .46 * y + 1.18 * scull - .93 * near + .47 * snap;
    pose(body, { x: drift, y: drift, turn: 2.9 * x + 4.25 * flick - 3.7 * snap, cx: 11.5, cy: 11.5 });
    pose(head, { x: .79 * x + .92 * near - .87 * flick, y: .79 * y - .67 * near + .68 * scull });
    const tip = 8.5 + .74 * x + 1.32 * near + 1.45 * curl - 1.63 * hold + 2.16 * snap;
    const bottom = 21 + .24 * y - .34 * near + .65 * h * wave(t, 1.84, -.24) - .54 * hold + .68 * snap;
    const angle = .14 * y - .36 * near - .19 * curl + .18 * flick - .55 * hold + .89 * snap;
    const fork = (u: number, v: number) => `${tip + u * Math.cos(angle) - v * Math.sin(angle)} ${bottom + u * Math.sin(angle) + v * Math.cos(angle)}`;
    set(tail, { d: `M${fork(2.5, -1)}C${fork(2, -.5)} ${fork(1.38, 0)} ${tip} ${bottom}C${fork(1.38, 0)} ${fork(2, .5)} ${fork(2.5, 1)}` });
    set(shell, { d: `M${tip} ${bottom}C${tip - 2.38} ${bottom} 4.03 19.76 2.87 17.75A6.44 6.44 0 0 1 8.106 8.006
      M${tip} ${bottom}C${tip - 3.33} ${bottom} 5.167 16 8.5 16H12a7 7 0 0 0 3.283-.817` });
    const lift = .51 * y - .91 * near + 1.76 * flick + 1.32 * hold - snap;
    const reach = Math.max(7.63 + lift, 10 + 1.25 * x - 1.46 * near + 1.19 * curl + 3 * hold);
    set(whisker, { d: `M${reach} ${2 + lift}Q${reach + 1} ${4.03 + lift} 13.227 3.798L19.397 3.237A1 1 0 1 1 19.614 8H13.5` });
  };
};

export const SplinePointer: Drawing = root => {
  const rope = part(root, "path");
  const right = part(root, "circle", { r: 2 });
  const left = part(root, "circle", { r: 2 });
  const pen = path(root, "M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const bow = h * wave(t, 2.32);
    const sway = h * wave(t, 1.16, -.14);
    const dart = (1 - hold) * (pulse(click, 0, .165, .4) - .39 * pulse(click, .35, .49, .73));
    const tug = (1 - hold) * pulse(click, .09, .31, .72);
    const a = 5 + 1.17 * x - 1.14 * near + 1.86 * sway + 1.64 * hold - 1.84 * tug;
    const b = 19 + .73 * y + 1.91 * bow - 1.3 * hold;
    const c = 19 + .78 * x - 1.6 * sway + 2.43 * tug;
    const d = 5 + 1.13 * y - 1.14 * near + 2.21 * h * wave(t, 2.32, -.21) + 1.64 * hold - 2.1 * tug;
    const bend = 1.35 * near + 2.9 * bow - 3.58 * hold + 2.46 * dart;
    set(left, { cx: a, cy: b });
    set(right, { cx: c, cy: d });
    set(rope, { d: `M${a} ${b - 2}C${a - bend} ${b - 8.627 - bend} ${c - 8.627 - bend} ${d - bend} ${c - 2} ${d}` });
    pose(pen, { x: 1.35 * x - near + 1.64 * hold - 2.46 * dart - .93 * bow, y: 1.35 * y - near + 1.64 * hold - 2.46 * dart + .81 * sway, turn: 8 * (x - y) + 14 * sway - 11 * dart, cx: 16, cy: 16 });
  };
};

export const SportShoe: Drawing = root => {
  const shoe = path(root, "m15 10.42 4.8-5.07M9.5 22 21.414 9.415A2 2 0 0 0 21.2 6.4l-5.61-4.208A1 1 0 0 0 14 3v2a2 2 0 0 1-1.394 1.906L8.677 8.053A1 1 0 0 0 8 9c-.155 6.393-2.082 9-4 9a2 2 0 0 0 0 4h5.5");
  const track = part(root, "path");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const step = h * wave(t, .84);
    const stride = h * wave(t, 1.68, -.21);
    const kick = remainingTurn(hold) * (pulse(click, 0, .19, .42) + .41 * pulse(click, .43, .59, .83));
    const skid = h * wave(t, .84, -.2) + (1 - hold) * pulse(click, .12, .34, .66);
    const tilt = -5.5 * near + 3.6 * y + 3.4 * x + 9 * step - 4 * stride + 21 * hold - 15.5 * kick;
    const foot = .92 * x + 1.3 * stride + 1.36 * kick - 2.13 * hold;
    const floor = .71 * y - .47 * near + .72 * kick;
    // Rock on the toe when lifting and on the heel end of the flat
    // sole when landing. Let the short streak clear the sloping heel.
    const pivot = 4 + 5.5 * ramp(tilt, -3, 3);
    pose(shoe, { cx: pivot, cy: 22, x: foot, y: floor, turn: tilt });
    const slope = (46.57 - tilt) * Math.PI / 180;
    const clear = (2.94 + (4 - .8 * hold) * Math.cos(slope)) / Math.sin(slope);
    const line = foot + Math.max(9.5 + clear, 19 + 3.1 * hold - 2.31 * skid);
    set(track, { d: `M${pivot + foot} ${22 + floor}H${18 + 1.46 * near + 3.45 * skid + .68 * hold}M${line} ${18 + floor + .8 * hold}h${3 + 1.1 * skid + .4 * near}` });
  };
};

export const SprayCan: Drawing = root => {
  const cap = path(root, "M14 6h-2M18 8.172V5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3.172");
  path(root, "M12 19l8-3M20 11l-8 3M20 20a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-9a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3z");
  const mist = [[4, 2], [4, 6], [4, 10], [8, 4], [8, 8]].map(([a, b]) => ({ a, b, dot: part(root, "path") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const shake = h * (wave(t, 1.04) + .46 * wave(t, .52, -.1));
    const dip = h * wave(t, 1.04, -.15);
    const puff = (1 - hold) * (pulse(click, 0, .2, .48) + .38 * pulse(click, .39, .56, .85));
    const down = .94 * hold + .59 * dip - .31 * puff;
    pose(root, { x: .85 * x + .63 * shake + 1.9 * puff, y: .84 * y + .91 * dip + 1.67 * puff, cx: 16, cy: 13, turn: 6 * x - 7 * near + 7.8 * shake + 8 * puff + 12 * hold });
    pose(cap, { y: down });
    mist.forEach(({ a, b, dot }, i) => {
      const drift = h * wave(t, 2.08, -.08 * i);
      const push = (a === 4 ? 3.34 : 2.44) * puff + .94 * near + 1.07 * drift - (a === 4 ? 3.34 : 2.35) * hold;
      const fan = 1 + .17 * near + .19 * drift + .26 * puff - .26 * hold;
      set(dot, { d: `M${a - push} ${6 + down + (b - 6) * fan}h${.01 + .95 * puff}` });
    });
  };
};

// In local coordinates the open corner is always at (9, 9).
function squareExit(root: SVGGElement, dx: number, dy: number) {
  const frame = part(root, "path");
  const arrow = part(root, "path");
  const point = (u: number, v: number) => `${12 + dx * u} ${12 + dy * v}`;
  const arc = `A2 2 0 0 ${dx === dy ? 1 : 0} `;
  return (gap: number, tilt: number, reach: number, tail: number, glance: number, bend: number, wing: number) => {
    set(frame, { d: `M${point(-1 - gap, 9 + tilt)}L${point(-7, 9)}${arc}${point(-9, 7)}L${point(-9, -7)}${arc}${point(-7, -9)}L${point(7, -9)}${arc}${point(9, -7)}L${point(9 - tilt, -1 - gap)}` });
    const u = reach + glance, v = reach - glance;
    const mid = (reach + tail) / 2;
    // Rotate both barbs with the final tangent of the bent shaft.
    const along = reach - mid, across = bend - glance;
    const scale = wing / Math.hypot(along, across);
    const span = along * scale, offset = across * scale;
    set(arrow, { d: `M${point(tail, tail)}Q${point(mid + bend, mid - bend)} ${point(u, v)}M${point(u - span, v - offset)}L${point(u, v)} ${point(u + offset, v - span)}` });
  };
}

export const SquareArrowDownLeftExit: Drawing = root => {
  const draw = squareExit(root, -1, 1);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const peek = h * wave(t, 2.16, -.22);
    const sneak = h * (wave(t, 2.16) + .44 * wave(t, 1.08, .12));
    const feet = h * wave(t, .72, .16);
    const run = (1 - hold) * (pulse(click, 0, .13, .31) + .81 * pulse(click, .25, .41, .65) - .32 * pulse(click, .61, .75, .96));
    pose(root, { x: .92 * x + .58 * peek, y: .86 * y + .46 * feet, turn: 3 * peek + 2 * x });
    draw(2.74 * near + 1.27 * peek + 1.63 * run, .67 * (x + y) + 1.6 * feet,
      9 + 1.47 * near - 1.29 * h + 1.55 * sneak - 4.78 * hold + 1.46 * run,
      1.2 * near + 2.64 * sneak - 4.1 * hold + 3.84 * run,
      -.54 * (x + y) + 1.16 * peek, .62 * near - 1.54 * peek - .85 * run, 6 + .67 * feet - 1.54 * hold);
  };
};

export const SquareArrowDownRightExit: Drawing = root => {
  const draw = squareExit(root, 1, 1);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const dive = h * wave(t, 1.92, -.16);
    const roll = h * wave(t, .96);
    const twist = h * wave(t, .96, .25);
    const plunge = (1 - hold) * (pulse(click, 0, .21, .51) - .44 * pulse(click, .43, .61, .9));
    const splash = (1 - hold) * pulse(click, .08, .3, .58);
    pose(root, { x: .81 * x - .76 * dive - plunge, y: .86 * y - .84 * dive - 1.13 * plunge, turn: 4 * twist - 3.6 * plunge });
    draw(3.69 * near + .32 * roll + 1.2 * hold + 1.8 * splash, 1.42 * twist + .64 * (x - y),
      9 + 1.62 * near - 1.69 * h + 1.87 * dive + 1.13 * roll - 4.16 * hold + 2.19 * plunge,
      1.69 * near + 2.12 * dive - 1.81 * h - 4.65 * hold + 4.34 * plunge,
      .62 * (x - y) + 1.36 * twist, 2.29 * hold - 1.39 * roll + .66 * near - 1.26 * plunge,
      6 + .58 * near + .81 * roll - 1.74 * hold + 1.59 * splash);
  };
};

export const SquareArrowUpLeftExit: Drawing = root => {
  const draw = squareExit(root, -1, -1);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const sweep = h * wave(t, .62);
    const shake = h * wave(t, .62, -.24);
    const lean = h * wave(t, 1.86, .1);
    const pop = (1 - hold) * (pulse(click, 0, .15, .39) + .46 * pulse(click, .38, .54, .77));
    const flare = (1 - hold) * pulse(click, .06, .24, .49);
    pose(root, { x: .84 * x + .62 * shake + .73 * pop, y: .83 * y + .51 * lean + .83 * pop, turn: 3.9 * shake + 2.3 * lean });
    draw(3.12 * near + .79 * sweep + 1.23 * flare, .69 * (y - x) + 1.52 * shake,
      9 + 1.83 * near - 1.55 * h + 1.37 * sweep + .62 * lean - 4.17 * hold + 1.87 * pop,
      -.88 * near + 2.86 * sweep - 3.98 * hold + 4.26 * pop,
      .58 * (y - x) - .85 * lean, -.68 * near + 1.04 * shake, 6 + .94 * near + 1.25 * sweep - 2.53 * hold + 1.45 * flare);
  };
};
