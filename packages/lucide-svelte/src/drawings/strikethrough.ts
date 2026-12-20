import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Bring the running gesture back under the tail of the reply.
function attention(over: number, hold: number, click: number) {
  const weight = carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
  return { play: weight * over, look: weight * (1 - .78 * over) };
}

export const Strikethrough: Drawing = root => {
  const hook = path(root, "M16 4H9a3 3 0 0 0-2.83 4");
  const bowl = path(root, "");
  const rule = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { play, look } = attention(over, hold, click);
    const slash = (1 - hold) * pulse(click, 0, .17, .4);
    const spring = (1 - hold) * pulse(click, .18, .38, .78);
    const saw = play * wave(t, 1.8);
    const flinch = play * wave(t, .9, -.18);
    const shift = 2.9 * x * look + 3.05 * saw + 3.45 * slash - 1.9 * spring;
    const slope = .105 * x * look + .076 * play * wave(t, .45) - .135 * slash + .08 * spring;
    const level = 12 + 1.6 * y * look + 1.85 * hold + .69 * flinch;
    const half = 8 + near * look + .8 * hold;
    set(rule, { d: `M${12 + shift - half} ${level - half * slope}l${2 * half} ${2 * half * slope}` });
    pose(hook, {
      cx: 7, cy: 8, x: -1.4 * saw - .9 * x * look - 1.7 * slash + spring,
      y: -.69 * near * look - 1.32 * hold - .82 * (play + flinch) - 1.23 * slash + .92 * spring,
      turn: 8 * saw - 6 * hold + 7 * spring,
    });
    // Start the bowl exactly on the moving rule, even when the ends flutter.
    const join = 14 + 1.23 * saw + x * look + slash;
    const top = level + (join - 12 - shift) * slope;
    const base = 20 + 1.42 * hold + .8 * near * look + 1.58 * play * wave(t, .9, -.35) + 1.85 * slash - 1.15 * spring;
    set(bowl, { d: `M${join} ${top}a4 ${(base - top) / 2} 0 0 1 0 ${base - top}H${6 - 1.6 * saw - spring}` });
  };
};

export const Tablet: Drawing = root => {
  const slate = path(root, "");
  const key = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { play, look } = attention(over, hold, click);
    const pop = (1 - hold) * pulse(click, 0, .17, .42);
    const stand = (1 - hold) * pulse(click, .05, .28, .58);
    const settle = (1 - hold) * pulse(click, .32, .54, .93);
    const knock = (delay: number) => {
      const u = (t + 1.95 - delay) % 1.95;
      return play * (pulse(u, 0, .14, .38) + 1.28 * pulse(u, .39, .55, .93));
    };
    const sway = play * wave(t, 1.95);
    const tip = play * pulse(t % 1.95, .68, 1.24, 1.94);
    const top = 2 + 3.9 * hold + 1.48 * tip - .94 * stand + 1.12 * settle - .68 * knock(.42) + .78 * y * look;
    const bottom = 22 - .9 * hold - .84 * knock(.06) + .68 * stand - .54 * settle;
    const lean = 1.36 * x * look + 1.25 * sway;
    const inset = 1.85 * tip - .9 * near * look - .97 * hold;
    const left = 4 + inset + lean, right = 20 - inset + lean;
    const waist = 4 - 2.65 * knock(.19) + 1.33 * knock(.46) - 1.8 * hold + 1.35 * stand - 1.13 * settle;
    const foot = 4 - hold - .94 * knock(.03) + .7 * tip;
    set(slate, { d: `M${left + 2} ${top}H${right - 2}a2 2 0 0 1 2 2C${24 - waist} 10 ${24 - waist} 15 ${24 - foot} ${bottom - 2}a2 2 0 0 1-2 2H${foot + 2}a2 2 0 0 1-2-2C${waist} 15 ${waist} 10 ${left} ${top + 2}a2 2 0 0 1 2-2Z` });
    set(key, { d: `M${12 + 4 * x * look + 3.9 * sway} ${bottom - 4 + y * look - .66 * near * look - 1.92 * play + 1.47 * knock(0) + .87 * hold - 4.1 * pop + .73 * settle}h.01` });
  };
};

export const Variable: Drawing = root => {
  const left = path(root, "M8 21s-4-3-4-9 4-9 4-9");
  const right = path(root, "M16 3s4 3 4 9-4 9-4 9");
  const cross = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { play, look } = attention(over, hold, click);
    const fling = (1 - hold) * pulse(click, 0, .16, .49);
    const back = (1 - hold) * pulse(click, .22, .45, .86);
    const toss = play * wave(t, 1.6);
    const roll = play * wave(t, 1.6, -.1);
    const bow = play * (1.03 + 1.18 * wave(t, .8, -.12)) + 1.96 * fling - .24 * back;
    for (const side of [-1, 1]) {
      const cup = (.18 * near + .93 * side * x) * look;
      pose(side < 0 ? left : right, {
        cx: 12 + side * 8, x: side * (bow - cup - 1.69 * hold) + 1.64 * toss,
        y: (1.68 * y + .68 * side * x) * look - 1.21 * side * toss,
        turn: side * (3 * hold - 9 * fling) - 7 * roll - 4 * y * look,
      });
    }
    const leg = 3 - .88 * hold + .31 * fling;
    const drag = .54 * roll + .31 * back;
    set(cross, { d: `M${12 + leg} ${12 - leg}L12 12l${-leg - drag} ${leg}M${12 - leg} ${12 - leg}L12 12l${leg - drag} ${leg}` });
    pose(cross, { x: 2.02 * toss + .18 * x * look, y: 1.75 * y * look - 1.66 * play * wave(t, .8, .21) - 1.8 * fling + back,
      turn: 22 * toss + 8 * x * look + 27 * fling - 18 * back });
  };
};

export const Voicemail: Drawing = root => {
  const tape = path(root, "");
  const reels = [part(root, "ellipse"), part(root, "ellipse")];
  return ({ near, x, y, over, t, hold, click }) => {
    const { play, look } = attention(over, hold, click);
    const snap = (1 - hold) * pulse(click, 0, .17, .41);
    const jiggle = (1 - hold) * pulse(click, .13, .32, .89) * wave(click, .33, .22);
    const wind = play * wave(t, 2.15);
    const pull = play * wave(t, 1.075, -.14);
    const slack = 4.24 * hold + 2.8 * (play - pull) + 1.48 * near * look - 1.84 * jiggle;
    const gap = 6 - 1.64 * hold + .54 * snap - .48 * pull;
    const level = 12 + 1.86 * y * look - 1.3 * snap + .82 * jiggle;
    let start = "", startY = 0;
    reels.forEach((node, i) => {
      const side = 2 * i - 1;
      const cx = 12 + side * gap + .67 * wind;
      const cy = level + side * (1.32 * play * wave(t, 2.15, -.18) + jiggle);
      const radius = 4 - 1.17 * hold + (.43 * near + 1.13 * side * x) * look + 1.32 * side * wind;
      const rx = radius - .42 * pull, ry = radius + .42 * pull;
      const angle = side * (.61 * wind + .39 * play);
      set(node, { cx, cy, rx, ry });
      pose(node, { cx, cy, turn: angle * 180 / Math.PI });
      // The tape leaves each tilted ellipse at its lowest point.
      const c = Math.cos(angle), s = Math.sin(angle);
      const depth = Math.hypot(rx * s, ry * c);
      const end = `${cx + (rx * rx - ry * ry) * s * c / depth} ${cy + depth}`;
      if (i === 0) {
        start = end;
        startY = cy + depth;
      } else {
        set(tape, { d: `M${start}C10 ${startY + slack * .78} 14 ${cy + depth + slack * .78} ${end}` });
      }
    });
  };
};

export const Waypoints: Drawing = root => {
  const wires = [path(root, ""), path(root, ""), path(root, "")];
  // In route order, starting at the upper post.
  const posts = [[0, -1], [-1, 0], [1, 0], [0, 1]].map(([dx, dy]) => ({
    dx, dy, node: part(root, "circle"), cx: 0, cy: 0, r: 2,
  }));
  return ({ near, x, y, over, t, hold, click }) => {
    const { play, look } = attention(over, hold, click);
    const burst = (1 - hold) * pulse(click, 0, .16, .44);
    const catchUp = (1 - hold) * pulse(click, .21, .41, .78);
    const twang = (1 - hold) * pulse(click, .07, .25, .84) * wave(click, .33, -.2);
    posts.forEach((post, i) => {
      const { dx, dy } = post;
      const u = (t + 2 - i * .5) % 2;
      const reach = play * pulse(u, 0, .36, .7);
      const rock = play * pulse(u, .45, .73, 1.13);
      const toward = (dx * x + dy * y) * look;
      const radius = 8 + 1.58 * toward - 2.12 * hold + 1.4 * burst - .92 * catchUp - 1.94 * reach + 1.17 * rock;
      post.cx = 12 + dx * radius + .53 * x * look + dy * (1.75 * reach - rock);
      post.cy = 12 + dy * radius + .53 * y * look + dx * (1.32 * reach - rock);
      post.r = 2 + .43 * near * look + .66 * reach + .12 * hold + .38 * catchUp;
      set(post.node, { cx: post.cx, cy: post.cy, r: post.r });
    });
    wires.forEach((wire, i) => {
      const a = posts[i], b = posts[i + 1];
      const bend = i === 1 ? 2.74 * play * wave(t, 2, -.24) + 2.4 * twang : 1.52 * twang;
      const mx = (a.cx + b.cx) / 2, my = (a.cy + b.cy) / 2 + bend;
      const end = (p: typeof a) => {
        const angle = Math.atan2(my - p.cy, mx - p.cx);
        return `${p.cx + p.r * Math.cos(angle)} ${p.cy + p.r * Math.sin(angle)}`;
      };
      set(wire, { d: `M${end(a)}Q${mx} ${my} ${end(b)}` });
    });
  };
};

// Keep the four corner radii fixed while the long walls give under load.
function cell(root: SVGGElement, count: number) {
  const casework = path(root, "");
  const cap = path(root, "");
  const bars = Array.from({ length: count }, () => path(root, ""));
  return {
    shell(height: number, bow: number, side: number, capX: number, capY: number, tilt: number) {
      const top = 12 - height, base = 12 + height;
      set(casework, { d: `M4 ${top}Q10 ${top - 2 * bow} 16 ${top}a2 2 0 0 1 2 2Q${18 + 2 * side} 12 18 ${base - 2}a2 2 0 0 1-2 2Q10 ${base + 2 * bow} 4 ${base}a2 2 0 0 1-2-2V${top + 2}a2 2 0 0 1 2-2Z` });
      set(cap, { d: `M${capX + tilt} ${capY - 2}l${-2 * tilt} 4` });
    },
    bar(index: number, cx: number, cy: number, half: number, angle: number) {
      const dx = half * Math.sin(angle), dy = half * Math.cos(angle);
      set(bars[index], { d: `M${cx + dx} ${cy - dy}l${-2 * dx} ${2 * dy}` });
    },
  };
}

export const BatteryFull: Drawing = root => {
  const { shell, bar } = cell(root, 3);
  return ({ near, x, y, over, t, hold, click }) => {
    const { play, look } = attention(over, hold, click);
    const pop = (1 - hold) * pulse(click, 0, .14, .38);
    const exhale = (1 - hold) * pulse(click, .27, .54, .91);
    const breath = play * (wave(t, 2.1, -.09) + .48 * pulse(t % 2.1, 1.68, 1.94, 2.1));
    const puff = play * wave(t, 2.1, -.245);
    const strain = play * pulse(t % 2.1, .48, .84, 1.21);
    const height = 6 + .86 * near * look + .79 * breath - .86 * strain - 1.52 * hold + .97 * pop;
    shell(height, .83 * breath + .46 * play + 1.21 * strain + .58 * exhale, .58 * puff - .38 * hold,
      22 + .95 * puff + .59 * strain + 1.46 * pop - .65 * exhale - .82 * hold, 12 + 1.65 * y * look - 2.12 * play * wave(t, 1.05, -.15) - 1.2 * pop, .4 * puff);
    for (let i = 0; i < 3; i++) {
      const rise = play * wave(t, 2.1, .12 - i * .18);
      const ripple = (1 - hold) * pulse(click, .04 + i * .1, .2 + i * .1, .49 + i * .1);
      const half = 2 + 1.14 * rise + 1.32 * ripple - .96 * hold - .42 * exhale;
      const room = height + .7 * breath - half - 3.05;
      const lift = Math.min(.87, Math.max(0, room)) * play * wave(t, 2.1, -.12 - i * .18);
      bar(i, 6 + 4 * i + .26 * x * look, 12 + 1.1 * y * look - lift, half, .46 * x * look + .31 * rise - .17 * ripple);
    }
  };
};

export const BatteryLow: Drawing = root => {
  const { shell, bar } = cell(root, 1);
  return ({ near, x, y, over, t, hold, click }) => {
    const { play, look } = attention(over, hold, click);
    const jump = (1 - hold) * pulse(click, 0, .18, .43);
    const bounce = (1 - hold) * pulse(click, .24, .45, .82);
    const u = t % 2.45;
    const slide = play * (pulse(u, .05, .66, 1.76) + .34 * pulse(u, 1.72, 2.02, 2.39) - .15 * pulse(u, .66, .83, 1.09));
    const bump = play * (pulse(u, .54, .75, 1.24) - pulse(u, 1.47, 1.83, 2.19));
    const yawn = play * pulse((t + .31) % 2.45, 0, .51, 1.06);
    const rock = play * (wave(t, 2.45, -.19) + .78 * pulse(u, 1.89, 2.14, 2.44) - .63 * pulse(u, .75, 1.04, 1.34));
    pose(root, { cx: 10, turn: 9.3 * rock + 6 * bump + 4.8 * x * look + 9 * hold - 8 * jump + 4.5 * bounce });
    shell(6 - 1.15 * hold + .75 * jump - .48 * bounce, .51 * near * look - .67 * yawn - .22 * hold, .78 * bump,
      22 + .56 * bump - .39 * hold, 12 + 3.19 * yawn + 2.42 * hold + 1.7 * y * look - 3.14 * jump + 1.35 * bounce, .71 * yawn + .85 * hold - .55 * jump);
    bar(0, 6 + (1.82 * near + 3.06 * x) * look + 7.37 * slide + 1.35 * hold + 1.87 * jump + .82 * bounce,
      12 + 1.2 * y * look + .22 * hold + .58 * rock - 1.65 * jump + .99 * bounce, 2 - .22 * hold,
      .59 * hold - .4 * bump - .25 * rock - .4 * jump + .25 * bounce);
  };
};

export const BatteryMedium: Drawing = root => {
  const { shell, bar } = cell(root, 2);
  return ({ near, x, y, over, t, hold, click }) => {
    const { play, look } = attention(over, hold, click);
    const split = (1 - hold) * pulse(click, 0, .18, .48);
    const tick = (1 - hold) * pulse(click, .08, .32, .78) * wave(click, .37, -.06);
    const doubt = (delay: number) => {
      const u = (t + 1.85 - delay) % 1.85;
      return play * (pulse(u, 0, .39, .94) + .67 * pulse(u, .82, 1.07, 1.41) - .25 * pulse(u, 1.32, 1.63, 1.85));
    };
    const second = doubt(0), first = doubt(.19);
    const flex = doubt(.28);
    const nod = play * wave(t, .925, -.31);
    const hunch = play * pulse((t + .43) % 1.85, 0, .24, .49);
    shell(6 - .85 * hold + .61 * near * look - .78 * hunch, -.79 * flex + .66 * split, 1.32 * flex - .8 * split,
      22 + .97 * flex - .4 * hold, 12 + 1.75 * nod + 1.67 * y * look + 2.15 * tick + 1.4 * hold,
      -.64 * nod + .7 * tick);
    const tilt = .55 * x * look, level = 12 + 1.18 * y * look + .42 * hold;
    bar(0, 6 + 1.62 * first - .52 * hold, level + .51 * first - .79 * split, 2 - .4 * hold, tilt + .48 * first - .29 * split);
    bar(1, 10 + 3.22 * second - 1.21 * hold + 3.41 * split, level - .55 * second + .61 * split,
      2 - .4 * hold, tilt + .85 * second + .68 * split - .24 * tick);
  };
};

// The fore edge pivots on the lower page corner. Keep the hill on that edge.
function book(root: SVGGElement) {
  const cover = path(root, "");
  return (top: number, fan: number, fold: number, curl: number) => {
    set(cover, { d: `M${4 - curl} ${(22 + fold) / 2}L4 ${top + 2.5}a2.5 2.5 0 0 1 2.5-2.5H${19 + fan}a1 1 0 0 1 1 1L20 ${fold}V21a1 1 0 0 1-1 1H6.5a${2.5 + curl} ${(22 - fold) / 2} 0 0 1 0 ${fold - 22}H20` });
  };
}

export const BookCheck: Drawing = root => {
  const cover = book(root);
  const tick = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { play, look } = attention(over, hold, click);
    const flourish = (1 - hold) * pulse(click, 0, .17, .42);
    const flap = (1 - hold) * pulse(click, .08, .31, .65);
    const returnFlap = (1 - hold) * pulse(click, .36, .55, .91);
    const u = t % 1.88;
    const short = play * pulse(u, 0, .28, .87);
    const long = play * (pulse(u, .27, .62, 1.35) - .38 * pulse(u, 1.22, 1.56, 1.88));
    const flick = play * wave(t, 1.88, -.18);
    const turn = play * wave(t, 1.88, -.41);
    cover(2 + .77 * y * look + 1.95 * hold - .92 * flick + 1.04 * returnFlap,
      1.86 * x * look + 2.51 * flick - 1.72 * hold + 2.59 * flap - 1.71 * returnFlap,
      17 - .91 * near * look - 1.94 * hold - 1.36 * turn - 1.48 * flap + .76 * returnFlap,
      .91 * turn + .75 * hold + 1.21 * flap);
    const joint = 11 + 1.68 * x * look - .32 * short + .97 * long + .84 * flourish;
    const base = 11.5 + (1.43 * y - 1.11 * near) * look + 1.16 * short - 1.04 * turn + .39 * hold - .27 * flourish;
    const left = 2 + 1.12 * short - .52 * hold + .87 * flourish;
    const right = 4 + 2.13 * long - 1.65 * short - 1.54 * hold + 1.77 * flourish - returnFlap;
    set(tick, { d: `M${joint - left} ${base - left}L${joint} ${base}l${right} ${-right - .67 * long - .47 * flourish}` });
  };
};

export const BookImage: Drawing = root => {
  const ridge = path(root, "");
  const cover = book(root);
  const sun = part(root, "circle", { r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const { play, look } = attention(over, hold, click);
    const hop = (1 - hold) * pulse(click, 0, .19, .46);
    const spring = (1 - hold) * pulse(click, .12, .34, .72);
    const bob = (1 - hold) * pulse(click, .34, .54, .91);
    const travel = play * wave(t, 2.5);
    const rise = play * wave(t, 1.25, .25);
    const follow = play * wave(t, 2.5, -.12);
    const top = 2 + 2.13 * hold - .96 * rise - .95 * hop + .54 * bob + .78 * y * look;
    const fan = 1.86 * x * look + 2.68 * follow - 1.27 * hold + 1.85 * spring;
    const fold = 17 - 1.54 * play * wave(t, 2.5, -.17) - .86 * near * look + 1.14 * hold - 1.16 * spring;
    cover(top, fan, fold, .79 * follow + .89 * spring - .48 * hold);
    const peak = 16.5 + 1.32 * follow + .87 * x * look + .51 * play - .62 * hold + 1.12 * spring;
    const level = 11.6 - 1.24 * play * wave(t, 1.25, .13) + 1.82 * hold - 1.75 * spring + .76 * bob + .76 * y * look;
    const edge = Math.min(fold - 1.2, level + 2.1);
    const foot = 9.7 + 1.72 * follow + .76 * x * look + 1.5 * play + .55 * hold - 1.42 * spring;
    set(ridge, { d: `M${20 + fan * (fold - edge) / (fold - top - 1)} ${edge}L${peak + 1.4} ${level}a2 2 0 0 0-2.8 0L${foot} ${fold}` });
    set(sun, { cx: 10 + 1.11 * x * look + 1.47 * travel + .68 * play - .92 * hold + 1.12 * hop,
      cy: 8 + (1.25 * y - .33 * near) * look - 1.66 * rise - .49 * travel + 3.48 * hold - 2.36 * hop + 1.37 * bob });
  };
};
