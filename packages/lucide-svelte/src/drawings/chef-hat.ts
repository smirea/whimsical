import { carryHover, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";

export const ChefHat: Drawing = root => {
  const hat = part(root, "g");
  const crown = path(hat, "");
  const band = path(hat, "");
  const pleats = path(hat, "");
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const billow = over * (carryHover(hold, click) + free * ramp(click, .38, 1));
    const pop = (delay: number) => free * (pulse(click, delay, .16 + delay, .47 + delay) - .36 * pulse(click, .43 + delay, .58 + delay, Math.min(1, .87 + delay)));
    const puff = (phase: number) => .17 * near * free + .18 * billow * wave(t, 1.95, phase) + .23 * pop(.12 * phase);
    const left = 1 + puff(.55) - .19 * hold, right = 1 + puff(.09) - .19 * hold;
    const middle = 1 + puff(.32) - .25 * hold;
    const top = 4.034 + 3.22 * hold - 1.23 * near * free + .45 * y - .97 * billow * wave(t, 1.95, .32) - .95 * pop(.04);
    const crease = 1.45 * billow * wave(t, .975) + 1.8 * pop(.14) - 1.12 * pop(.32);
    const edge = 16 + .92 * hold - .35 * crease;
    const bottom = 21 - .85 * hold + .6 * crease;
    // Scale each side arc from its join to the central puff.
    const a = top + 7.575 * left, b = top + 7.575 * right;
    const u = 7.52 - 2.247 * left, v = 16.479 + 2.248 * right;
    set(crown, { d: `M6 ${a + 1.041} C6 ${a + .584} ${u + .411} ${a + .197} ${u} ${a}
      A${4 * left} ${4 * left} 0 0 1 7.52 ${top} a1.53 1.53 0 0 0 1.367 -.547
      a4 ${4 * middle} 0 0 1 6.225 0 a1.53 1.53 0 0 0 1.367 .547
      A${4 * right} ${4 * right} 0 0 1 ${v} ${b} C${v - .411} ${b + .197} 18 ${b + .584} 18 ${b + 1.04}
      V${bottom - 2} a2 2 0 0 1 -2 2 H8 a2 2 0 0 1 -2 -2 Z` });
    set(band, { d: `M6 ${edge} Q12 ${edge + 2 * crease} 18 ${edge}` });
    const hem = edge + 8 * crease / 9;
    set(pleats, { d: `M10 ${top + 6.966 - .9 * (left - 1)} Q${10 - crease * .52} 14 10 ${hem}
      M14 ${top + 6.966 - .9 * (right - 1)} Q${14 + crease * .52} 14 14 ${hem}` });
    pose(hat, { turn: 6 * x + 10 * billow * wave(t, 1.95, -.02) - 7 * pop(.09), cy: 16 });
  };
};

export const ChevronsDownUpOffset: Drawing = root => {
  const left = path(root, ""), right = path(root, "");
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const swing = (1 - hold * hold) * over * (carryHover(hold, click) + free * ramp(click, .47, 1));
    const beat = t / 1.9;
    const ride = (lag: number) => {
      const p = (beat + 1 - lag) % 1;
      return .62 * wave(p, 1, .21) + .6 * pulse(p, .02, .15, .36) - .85 * pulse(p, .25, .55, .72) + .83 * pulse(p, .68, .77, .91) - .59 * pulse(p, .8, .9, 1);
    };
    const trade = free * (1 - hold * hold) * (-4.6 * pulse(click, 0, .19, .41) + 1.7 * pulse(click, .31, .47, .68) - .85 * pulse(click, .56, .71, .95));
    const dip = free * (1.95 * near + .56 * y) + swing * (2.85 * ride(0) - 1.22) + trade;
    const lift = free * (.56 * near - .56 * y) + swing * (2.8 * ride(.044) - .54) + trade * .9;
    // Move the seats out on their rails when the two diagonals pass.
    const lean = .83 * x;
    const depth = 5 - 1.85 * hold + .76 * swing * wave(t, .95);
    const slope = depth / 5;
    const rail = Math.max(0, (dip + lift + 3.65 * Math.hypot(1, slope)) / (2 * slope) - 4) + .95 * hold;
    set(left, { d: `M${3 - rail + lean} ${12 + dip - depth} l5 ${depth} 5 ${-depth}` });
    set(right, { d: `M${11 + rail + lean} ${12 - lift + depth} l5 ${-depth} 5 ${depth}` });
  };
};

export const ChevronsRightLeftOffset: Drawing = root => {
  const upper = path(root, ""), lower = path(root, "");
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const duel = (1 - hold * hold) * over * (carryHover(hold, click) + free * ramp(click, .45, 1));
    const thrust = (lag: number) => {
      const p = (t / 1.8 + 1 - lag) % 1;
      return pulse(p, 0, .078, .24) + .82 * pulse(p, .28, .348, .51) + 1.18 * pulse(p, .54, .635, .92);
    };
    const riposte = free * (1 - hold * hold) * (pulse(click, 0, .155, .44) - .43 * pulse(click, .33, .52, .85));
    const attack = duel * thrust(0), parry = duel * thrust(.144);
    const a = free * (2.25 * near - .72 * x) + 4.6 * attack - 2.95 * parry - duel + 4.5 * riposte - .79 * hold;
    const b = free * (.65 * near + .72 * x) + 4.9 * parry - 2.4 * attack - .48 * duel - 2.65 * riposte - .79 * hold;
    const spread = 5 - 1.55 * hold;
    const high = 8 + .8 * y + 1.88 * hold - .53 * attack, low = 16 + .8 * y - 1.88 * hold + .53 * parry;
    const reach = 5 + 1.57 * attack + 1.8 * riposte - 1.1 * hold;
    const guard = 5 + 1.55 * parry - .83 * riposte - 1.1 * hold;
    // Let the defender yield as soon as the inside edges come close.
    const slope = spread / Math.min(reach, guard);
    const retreat = Math.max(0, a + b - (low - high - 3.65 * Math.hypot(1, slope)) / slope) / 2;
    set(upper, { d: `M${12 - a + retreat + reach} ${high - spread} L${12 - a + retreat} ${high} l${reach} ${spread}` });
    set(lower, { d: `M${12 + b - retreat - guard} ${low - spread} L${12 + b - retreat} ${low} l${-guard} ${spread}` });
  };
};

// Work in distances from the centre line. The inner point rides the
// bow of the line so even the hardest bite leaves daylight.
function axisPair(root: SVGGElement, vertical: boolean, inward: boolean) {
  const line = path(root, ""), first = path(root, ""), second = path(root, "");
  const point = (along: number, across: number) => vertical ? `${across} ${along}` : `${along} ${across}`;
  return (along: number, across: number, span: number, bow: number,
    gapA: number, gapB: number, depth: number, width: number, tilt: number) => {
    const mid = 12 + across;
    set(line, { d: `M${point(12 - span, mid - tilt)} Q${point(12, mid + 2 * bow)} ${point(12 + span, mid + tilt)}` });
    const draw = (node: SVGPathElement, side: number, gap: number) => {
      const centre = 12 + along * side;
      const local = (at: number) => {
        const u = (at - 12) / span;
        return side * u * (tilt - bow * u);
      };
      const edge = inward ? local(centre) : Math.max(local(centre - width), local(centre + width));
      const inner = mid + bow + side * Math.max(gap, 3.52 + edge);
      const base = inner + (inward ? side * depth : 0);
      const tip = inner + (inward ? 0 : side * depth);
      set(node, { d: `M${point(centre - width, base)} L${point(centre, tip)} ${point(centre + width, base)}` });
    };
    draw(first, -1, gapA);
    draw(second, 1, gapB);
  };
}

export const ChevronsFromAxisHorizontal: Drawing = root => {
  const stretch = axisPair(root, false, false);
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const drift = over * (carryHover(hold, click) + free * ramp(click, .43, 1));
    const float = free * (pulse(click, 0, .235, .64) + .35 * pulse(click, .54, .69, .96));
    const tide = (phase: number) => {
      const w = wave(t, 2.52, phase);
      return drift * (1.33 * w - .36 * w ** 3);
    };
    const head = tide(.015), toes = tide(-.094);
    const breath = drift * wave(t, 2.52, -.25);
    const gap = 5 + .78 * near * free - 1.82 * hold + 1.48 * float;
    stretch(1.2 * x + 1.6 * breath, .7 * y, 10 + near - 2.1 * hold + 1.56 * tide(-.19),
      1.65 * near * free + 1.64 * breath - 2.09 * float, gap + 1.51 * head, gap + 1.46 * toes,
      4 - 1.2 * hold - .64 * float, 4 + near * free - 1.17 * toes + 1.54 * hold, .66 * x + breath);
  };
};

export const ChevronsFromAxisVertical: Drawing = root => {
  const ring = axisPair(root, true, false);
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const play = over * (carryHover(hold, click) + free * ramp(click, .45, 1));
    const p = t / 1.53;
    const crash = play * (pulse(p % 1, 0, .135, .73) - .6 * pulse(p % 1, .74, .929, 1)) + free * pulse(click, 0, .145, .58);
    const trill = (phase: number) => play * (1 - .7 * (p % 1)) * wave(p, 1 / 7, phase) * pulse(p % 1, 0, .11, 1)
      + free * pulse(click, .055, .2, .96) * wave(click, .265, phase);
    const hum = play * wave(p, .2) + free * pulse(click, 0, .18, .85) * wave(click, .29);
    const gap = 5 + .64 * near * free - 1.81 * hold + 1.83 * crash;
    ring(1.12 * y + 1.75 * trill(.23) + .78 * play * wave(p, .5), .68 * x, 10 - 1.36 * hold + 1.01 * hum,
      .97 * hum, gap + .95 * trill(0), gap + .94 * trill(-.18), 4 + 1.04 * near * free - 1.34 * hold - .93 * crash,
      4 + 1.34 * near * free + 1.38 * trill(.33) - 1.25 * hold, .86 * y + .78 * hum);
  };
};

export const ChevronsToAxisHorizontal: Drawing = root => {
  const crack = axisPair(root, false, true);
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const work = over * (carryHover(hold, click) + free * ramp(click, .43, 1));
    const p = t / 2.22;
    const bite = (lag: number) => {
      const u = (p + 1 - lag) % 1;
      return .82 * pulse(u, 0, .162, .31) + .91 * pulse(u, .29, .439, .583) + pulse(u, .56, .758, .855);
    };
    const squeeze = work * bite(0);
    const spring = work * pulse(p % 1, .773, .862, 1) + free * (pulse(click, 0, .155, .46) + .4 * pulse(click, .4, .55, .82));
    const gap = 5 - 1.19 * near * free - 1.93 * hold + work + 2.61 * spring;
    crack(.88 * x, .7 * y, 10 - 1.8 * squeeze + 1.37 * spring - 2.3 * hold,
      1.59 * work * wave(p, 1 / 3, -.13) + 1.15 * hold - 1.41 * spring,
      gap - 1.66 * squeeze, gap - 1.67 * work * bite(.038), 4 - .93 * squeeze + .89 * spring - 1.3 * hold,
      4 + 1.25 * near + 1.5 * squeeze - 1.51 * spring + .9 * hold, 1.52 * x + 1.04 * work * wave(p, 1 / 3, .13));
  };
};

export const ChevronsToAxisVertical: Drawing = root => {
  const butt = axisPair(root, true, true);
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const run = over * (carryHover(hold, click) + free * ramp(click, .5, 1));
    const p = t / 1.84;
    const charge = (lag: number) => {
      const u = (p + 1 - lag) % 1;
      return run * (1.82 * pulse(u, 0, .425, .618) - 3.32 * pulse(u, .475, .624, .805) + .97 * pulse(u, .738, .859, 1));
    };
    const knock = free * pulse(click, 0, .134, .365);
    const stagger = free * pulse(click, .135, .356, .79);
    const shake = run * pulse(p % 1, .52, .63, .99) * wave(p, .132)
      + free * pulse(click, .052, .18, .8) * wave(click, .278);
    const gap = 5 + 1.55 * near * free + .85 * hold - (1.83 + 1.55 * near) * knock;
    butt(1.43 * y + 1.87 * run * wave(p, 1, -.12) + 2.8 * stagger, .73 * x,
      10 + 1.72 * shake - 1.7 * hold, 1.51 * shake,
      gap + charge(0) + 1.63 * stagger, gap + charge(.036) + .78 * stagger,
      4 - .96 * near * free + 1.38 * hold + .89 * run * wave(p, 1, -.43) - .92 * stagger,
      4 + 1.59 * hold + 1.38 * knock - 1.02 * run * wave(p, 1, -.08) + .82 * shake,
      1.35 * y + 1.82 * run * wave(p, 1, .16) + 1.44 * stagger);
  };
};

export const CirclePersonArmsSpread: Drawing = root => {
  const rim = part(root, "ellipse", { cx: 12, cy: 12 });
  const keeper = part(root, "g");
  const head = part(keeper, "circle", { r: .5, fill: "currentColor" });
  const arms = path(keeper, ""), legs = path(keeper, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const exercise = over * (carryHover(hold, click) + free * ramp(click, .37, 1));
    const star = free * (pulse(click, 0, .18, .51) + .38 * pulse(click, .44, .62, .91));
    const p = t / 2.16;
    const wind = exercise * wave(p, .5), reach = exercise * wave(p, .5, .25);
    const hop = exercise * wave(p, .25, -.12);
    const bounce = -.73 * hop + 1.68 * hold - .2 * star;
    const shoulders = 11 + bounce, hip = 14 + bounce - 1.18 * hold;
    const lift = 1 + 1.32 * near * free + .96 * star - 2.36 * hold;
    const span = 4 + .96 * near * free + 1.04 * star + 1.12 * hold + .56 * exercise;
    const stride = 3 + 1.5 * star + 1.16 * hold + .82 * hop;
    const feet = 17 - .82 * hop + .45 * hold + .3 * star;
    // Keep the windmill inside the lamp even at the top of a hop.
    const inside = (dx: number, height: number) => {
      const dy = height - 12;
      const scale = Math.min(1, (6.69 + .22 * near) / Math.hypot(dx, dy));
      return `${12 + dx * scale} ${12 + dy * scale}`;
    };
    const left = inside(-span - reach, shoulders - lift - 2.72 * wind);
    const right = inside(span - reach, shoulders - lift + 2.72 * wind);
    const elbow = 2 + 1.55 * near * free + .65 * exercise + .94 * star;
    set(head, { cx: .32 * x + 12, cy: 7 + bounce + .2 * y });
    set(arms, { d: `M${left} C${left} ${12 - elbow} ${shoulders} 12 ${shoulders}
      C${12 + elbow} ${shoulders} ${right} ${right}` });
    set(legs, { d: `M12 ${shoulders} V${hip} M${inside(-stride, feet + .89 * wind)} L12 ${hip} ${inside(stride, feet - .89 * wind)}` });
    pose(keeper, { turn: 10 * x + 9 * reach, y: .19 * y });
    // A slight oval makes the sweep of the lamp visible without adding a mark.
    const oval = .93 * near + .42 * exercise - .65 * star;
    set(rim, { rx: 10 + oval, ry: 10 + .41 * near - .27 * oval });
    pose(rim, { turn: 24 * x + 74 * over * wave(p, 1) });
  };
};

export const CirclesSmall: Drawing = root => {
  const pair = part(root, "g");
  const back = path(pair, "");
  const front = part(pair, "ellipse");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    // Brake the sweep under pressure and let the throw lead the returning orbit.
    const swing = remainingTurn(hold) * (1 - .43 * pulse(click, 0, .04, .48));
    const orbit = over * swing * wave(t, 2.28);
    const rock = over * free * wave(t, 1.14, -.21);
    const throwOut = free * (pulse(click, 0, .188, .48) - .49 * pulse(click, .37, .584, .94));
    const follow = free * (pulse(click, .06, .27, .56) - .42 * pulse(click, .45, .68, 1));
    const peek = near * free;
    const large = 6 + .57 * peek + .46 * rock + .38 * follow;
    const small = 6 - .88 * peek + .86 * throwOut - .63 * hold;
    const squash = 1.65 * hold;
    const centre = 9 + .12 * peek + .38 * follow + .22 * rock + .45 * hold;
    const radiusX = large + .84 * squash, radiusY = large - squash;
    // Reach the cut ends around the smaller hoop as it peeks out.
    const edge = Math.atan2(3.896, 4.563) - .2 * peek - .07 * throwOut;
    const along = Math.cos(edge), across = Math.sin(edge);
    set(back, { d: `M${centre + radiusX * along} ${24 - centre + radiusY * across}
      A${radiusX} ${radiusY} 0 1 1 ${centre - radiusX * across} ${24 - centre - radiusY * along}` });
    set(front, { cx: 15 + .34 * peek + .9 * throwOut, cy: 9 - .34 * peek - .9 * throwOut,
      rx: small + .78 * squash, ry: small - .82 * squash });
    pose(pair, { turn: 69 * orbit + (16 - 10 * hold) * (x + y) + 38 * throwOut - 13 * follow,
      x: .68 * x - 1.04 * orbit, y: .71 * y - .94 * orbit + .48 * rock });
  };
};

export const ClefAlto: Drawing = root => {
  const first = path(root, ""), second = path(root, ""), scroll = path(root, "");
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const music = over * (carryHover(hold, click) + free * ramp(click, .41, 1));
    const p = t / 1.96;
    const pluck = (delay: number) => {
      const u = (p + 1 - delay) % 1;
      return music * (pulse(u, 0, .113, .232) - .59 * pulse(u, .196, .27, .363) + .31 * pulse(u, .34, .4, .54));
    };
    const twang = (delay: number) => free * pulse(click, delay, .14 + delay, .82 + delay) * wave(click - delay, .383, -.04);
    const a = -1.74 * pluck(0) - 1.95 * twang(0);
    const b = -1.56 * pluck(.43) - 1.61 * twang(.078) + .45 * a;
    const offset = .88 * x + .57 * hold;
    const bow = -1.62 * near * free + 1.15 * hold;
    const string = (node: SVGPathElement, at: number, pull: number, height: number) => {
      const edge = at + offset + .42 * pull;
      set(node, { d: `M${edge} ${12 - height} Q${edge + 2 * (bow + .58 * pull)} 12 ${edge} ${12 + height}` });
    };
    string(first, 6, a + .49 * b, 8 + 1.61 * near + a - 2.42 * hold);
    string(second, 10, b, 8 - 1.19 * near - b - 1.83 * hold);
    const joint = 10 + offset + bow + b;
    const clasp = (lag: number) => music * wave(p, .5, lag) + 1.22 * hold - 1.46 * free * pulse(click, .06, .24 + lag, .64 + lag);
    const upper = clasp(.01), lower = clasp(.103);
    const end = 14 + .94 * x + .44 * b + .68 * hold;
    const scrollHalf = (side: number, curl: number) => {
      const drop = 2.909 - .47 * curl;
      const ry = 3 - .45 * curl;
      return `M${joint} 12 a${end - joint} 4 0 0 ${side < 0 ? 0 : 1} ${end - .152 - joint} ${side * drop}
        a${3 + .39 * curl} ${ry} 0 1 ${side < 0 ? 0 : 1} .152 ${side * 4.327 * ry / 3}`;
    };
    set(scroll, { d: scrollHalf(-1, upper) + scrollHalf(1, lower) });
    pose(root, { turn: 5 * y + 4.7 * music * wave(p, 1, .22) + 5.1 * twang(.14) });
  };
};
