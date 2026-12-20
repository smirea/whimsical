import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const SquareSquare: Drawing = root => {
  const tray = part(root, "rect", { rx: 2 });
  const well = part(root, "rect", { rx: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const breathe = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const pop = free * pulse(click, 0, .19, .44);
    const rebound = free * pulse(click, .14, .39, .76);
    const swell = wave(t, 1.65);
    const inside = 4 + 1.25 * near * free + (1.42 * swell - 1.35) * breathe
      - 1.3 * hold + .55 * pop - 1.45 * rebound;
    const outside = 9 - .13 * near * free + (1.13 - .93 * wave(t, 1.65, -.085)) * breathe
      - 2 * hold + .65 * pop + 1.85 * rebound;
    set(tray, { x: 12 - outside, y: 12 - outside, width: 2 * outside, height: 2 * outside });
    set(well, { x: 12 - inside, y: 12 - inside, width: 2 * inside, height: 2 * inside });
    pose(tray, { x: .65 * x, y: .65 * y, turn: -4 * x - 5 * breathe * swell + 5 * rebound });
    pose(well, { x: .88 * x, y: .88 * y, turn: -2 * x + 18 * breathe * wave(t, 1.65, .25) - 7 * rebound });
  };
};

export const SquareStack: Drawing = root => {
  const coasters = [
    part(root, "rect", { x: 14, y: 14, width: 8, height: 8, rx: 2 }),
    path(root, "M10 16c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2"),
    path(root, "M4 10c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2"),
  ];
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const walk = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    coasters.forEach((square, i) => {
      const layer = 1 - i;
      const centre = 12 + 6 * layer;
      const stride = wave(t, 1.55, -.16 * i);
      const hop = wave(t, 1.55, .25 - .16 * i);
      const skip = free * (pulse(click, .07 * i, .16 + .09 * i, .48 + .1 * i)
        - .48 * pulse(click, .45 + .08 * i, .6 + .08 * i, .86 + .06 * i));
      const step = layer * (.81 * near * free - hold) + walk * (1.12 * stride + .29 * layer)
        + skip * (1.15 * layer + .44);
      const reach = (1.15 - .33 * i) * free;
      pose(square, {
        cx: centre, cy: centre, x: step + reach * x + .85 * walk * hop,
        y: step + reach * y - 1.13 * walk * hop - 1.28 * skip,
        sx: 1 - .07 * walk - .21 * hold, turn: (7 - 4 * i) * near * free + walk * (11 * hop - 5) - 11 * skip,
      });
    });
  };
};

export const SunDim: Drawing = root => {
  const core = part(root, "circle", { cx: 12, cy: 12 });
  const motes = Array.from({ length: 8 }, () => path(root, "M12 12h.01"));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const drift = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const puff = free * pulse(click, 0, .22, .53);
    const glow = free * pulse(click, .13, .35, .68);
    pose(root, { x: x * .93, y: y * .93 });
    set(core, { r: 4 - .48 * near * free + .58 * drift * wave(t, 1.05) - 1.45 * hold + 1.04 * glow });
    motes.forEach((dot, i) => {
      const blink = wave(t, 2.1, -i / 8);
      const angle = i * Math.PI / 4 + .15 * near * free + drift * .32 * wave(t, 2.1, -.14) - .23 * hold + .28 * puff;
      const radius = 8 + .67 * near * free + 1.49 * drift * blink - 2.03 * hold + 2.55 * puff - .72 * glow;
      pose(dot, {
        x: radius * Math.cos(angle), y: radius * Math.sin(angle),
        sx: 1 + .22 * near * free * (i % 2 ? -1 : 1) * (1 - drift) + drift * (.16 + .36 * blink) + .38 * puff,
      });
    });
  };
};

export const SunMedium: Drawing = root => {
  const disc = part(root, "ellipse", { cx: 12, cy: 12 });
  const rays = Array.from({ length: 8 }, () => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const stretch = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const snap = free * pulse(click, 0, .17, .4);
    const bask = free * pulse(click, .11, .34, .7);
    const turn = stretch * wave(t, 2.35, -.12);
    pose(root, { x: .8 * x, y: .8 * y, turn: 6 * x + 22 * turn - 11 * snap + 6 * bask });
    const r = 4 + .32 * near * free - 1.25 * hold + .84 * bask;
    set(disc, { rx: r + .57 * stretch, ry: r - .63 * stretch });
    pose(disc, { turn: 36 * turn + 25 * stretch });
    rays.forEach((ray, i) => {
      const reach = .5 + .5 * wave(t, 2.35, -i / 8);
      const start = 8 - 1.81 * hold + .45 * bask + .36 * stretch * (1 - reach);
      const end = 9 + 1.57 * near * free + stretch * (3.21 * reach ** 2 - .97 * near) - 2.06 * hold + 2.02 * snap;
      set(ray, { d: `M12 ${12 - start}V${12 - end}`, transform: `rotate(${i * 45} 12 12)` });
    });
  };
};

export const SunMoon: Drawing = root => {
  const moon = path(root, "M14.837 16.385a6 6 0 1 1-7.223-7.222c.624-.147.97.66.715 1.248a4 4 0 0 0 5.26 5.259c.589-.255 1.396.09 1.248.715");
  const sun = part(root, "g");
  const brow = path(sun, "");
  const beams = Array.from({ length: 3 }, () => path(sun, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const peep = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const wake = free * pulse(click, 0, .18, .45);
    const fan = free * pulse(click, .1, .31, .67);
    const rock = peep * wave(t, 1.95);
    const rise = peep * wave(t, 1.95, -.13);
    pose(root, { x: .76 * x, y: .76 * y, turn: 6 * (x + y) });
    const lean = .53 * near * free + .33 * peep + .81 * rock - .22 * hold + .82 * wake;
    pose(moon, { cx: 9, cy: 15, x: -lean, y: lean, turn: -15 * rock + 2 * hold + 9 * fan });
    const lift = .58 * near * free + .97 * rise - .39 * hold + .98 * wake;
    pose(sun, { x: lift, y: -lift, turn: -6 * rock + 8 * peep * wave(t, 1.95, .25) - 6 * wake });
    const r = 4 + .47 * rise - .96 * hold + .83 * wake;
    set(brow, { d: `M${12 + r} 12a${r} ${r} 0 0 0 ${-r} ${-r}` });
    beams.forEach((beam, i) => {
      const flick = peep * (.5 + .5 * wave(t, 1.95, -.21 * i)) ** 3;
      const length = (i === 1 ? 1.776 : 2) + near * free + 2.33 * flick - 1.36 * peep - .73 * hold + .91 * fan;
      const angle = 45 * i + (i - 1) * (7 * near * free + 9 * fan - 11 * hold + 6 * rise);
      set(beam, { d: `M12 ${8 - r - (i === 1 ? .123 : 0)}v${-length}`, transform: `rotate(${angle} 12 12)` });
    });
  };
};

export const SunSnow: Drawing = root => {
  const sun = part(root, "g");
  const arc = path(sun, "");
  const rays = Array.from({ length: 5 }, () => path(sun, ""));
  const crystal = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const twitch = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const crack = free * pulse(click, 0, .17, .41);
    const flash = free * pulse(click, .08, .29, .56);
    const shake = free * pulse(click, .35, .52, .8);
    const heat = wave(t, 1.8) * twitch;
    const frost = wave(t, 1.8, -.18) * twitch;
    const sneeze = twitch * (.5 + .5 * wave(t, 1.8, -.4)) ** 5;
    pose(root, { x: .76 * x, y: .7 * y - 1.14 * sneeze + .64 * shake, turn: 4 * x + 6 * sneeze - 4 * crack });
    const spread = .84 * near * free - .24 * hold;
    pose(sun, { cx: 10, x: -spread - .62 * heat - .73 * flash, turn: -7 * heat + 8 * flash });
    const r = 3 + .79 * heat + .6 * flash - .86 * hold;
    set(arc, { d: `M10 ${12 - r}a${r} ${r} 0 0 0 0 ${2 * r}` });
    rays.forEach((ray, i) => {
      const reach = .61 * near * free + twitch * (.75 + wave(t, .9, -i * .16)) + 1.87 * flash - .22 * hold;
      const radius = (i === 2 ? 4 : 5) + r;
      set(ray, { d: `M10 ${12 - radius}v${-1 - reach}`, transform: `rotate(${-45 * i} 10 12)` });
    });

    const joint = 14 + spread + .65 * frost - .76 * sneeze + .52 * crack;
    const fork = joint + 1.5 - .5 * frost + .6 * sneeze;
    const arm = 6.5 + 1.03 * frost - 1.57 * hold + 1.1 * crack;
    let d = `M${fork} 12h${arm}M${fork + arm * 6 / 13 + 1.5} ${10 - frost * .58}l-1.5 ${2 + frost * .58}l1.5 ${2 + frost * .58}`;
    for (const side of [-1, 1]) {
      const fan = .82 * near * free + 1.36 * frost + side * (.64 * y + twitch * .44 * wave(t, .45)) + 2.1 * crack - 1.56 * hold - .63 * shake;
      const dx = 3 + fan;
      const dy = side * (6 - .31 * fan - 1.43 * hold);
      const elbow = 12 + side * (3 - .62 * hold);
      const branch = joint + dx * 5 / 12;
      const level = elbow + dy * 5 / 12;
      d += `M${fork} 12L${joint} ${elbow}l${dx} ${dy}M${branch - 1.25 + .09 * fan + .64 * hold} ${level + side * 2.5}L${branch} ${level}l${2.75 + .18 * fan} ${side * (.5 - .28 * fan)}`;
    }
    set(crystal, { d });
  };
};

function ledger(root: SVGGElement) {
  part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const column = path(root, "");
  const rows = [path(root, ""), path(root, "")];
  return (edge: number, bend: number, top: number, bottom: number) => {
    set(column, { d: `M${edge} 3q${2 * bend} 9 0 18` });
    rows.forEach((row, i) => {
      const shift = i ? bottom : top;
      const level = 9 + i * 6 + .65 * shift;
      set(row, { d: `M3 ${level}q9 ${shift} 18 0` });
    });
  };
}

export const TableDictionary: Drawing = root => {
  const rule = ledger(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const read = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const spring = free * pulse(click, 0, .16, .4);
    const twang = free * (pulse(click, .06, .26, .46) - .62 * pulse(click, .38, .53, .79));
    const scan = wave(t, 1.85);
    pose(root, { x: .74 * x, y: .74 * y + 1.03 * read * wave(t, .925, -.02), turn: -3.5 * near * free + 7.35 * read * wave(t, 1.85, -.12) + 4 * spring });
    const edge = 9 + 1.02 * near * (free - read) + .32 * x + read * (1.97 * scan - .35) - 1.28 * hold - .46 * twang;
    const dip = (delay: number) => read * (2.8 * (.5 + .5 * wave(t, 1.85, -delay)) ** 3 - .76);
    rule(edge, .19 * x + 1.1 * twang, dip(.05) - 1.26 * hold + 1.52 * spring,
      dip(.27) - 1.61 * hold + 1.92 * free * pulse(click, .07, .24, .51));
  };
};

export const TableProperties: Drawing = root => {
  const rule = ledger(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const count = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const bounce = free * (pulse(click, 0, .17, .4) - .48 * pulse(click, .32, .47, .73));
    const phase = (t / 2.16) % 1;
    const creep = count * (ramp(phase, 0, .74) - ramp(phase, .74, .96));
    const shove = count * pulse(phase, .74, .93, 1);
    pose(root, { x: .88 * x - .93 * creep + .62 * shove, y: .79 * y + .72 * count * wave(t, 1.08),
      turn: 3.4 * near * free - 6 * creep + 4 * shove - 5 * bounce });
    const edge = 15 - .94 * near * (free - count) + .3 * x + 1.1 * count - 2.4 * creep + 1.25 * hold - .32 * bounce;
    const ripple = (delay: number) => count * (1.49 * wave(t, 1.08, delay) - .35)
      + free * (1.16 * pulse(click, .06, .24, .44) - .88 * pulse(click, .36, .49, .72));
    rule(edge, -.2 * near * free - .36 * creep + 1.06 * shove - .4 * bounce, ripple(.01), ripple(.23));
  };
};

export const TableTennis: Drawing = root => {
  const bat = part(root, "g");
  path(bat, "M20.925 15.271A9 9 0 0 0 6.636 4.636L4.775 6.497a6 6 0 0 0 0 8.486l.267.267a.5.5 0 0 1 0 .707l-2.416 2.416a1 1 0 1 0 3.001 3l2.42-2.422a.5.5 0 0 1 .708 0l.267.267a6 6 0 0 0 6.03 1.487");
  const rim = path(bat, "");
  const edge = path(bat, "");
  const toss = part(root, "g");
  const ball = part(toss, "circle");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const rally = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const swat = free * pulse(click, 0, .16, .42);
    const ping = free * pulse(click, .05, .29, .59);
    const spin = free * pulse(click, .35, .52, .78);
    const bounce = wave(t, 1.6, -.12);
    const flight = .68 * near * (free - rally) + rally * (.5 + .5 * bounce) + (1.05 - .61 * near) * ping - .41 * near * spin;
    const wrist = wave(t, 1.6, .17) * rally;
    pose(root, { x: .67 * x, y: .67 * y, turn: 5 * x - 4 * y });
    const size = 1 - .134 * flight - .08 * hold;
    const step = -2.36 * flight - 1.25 * hold + .56 * swat - 1.15 * ping;
    const swing = 13 * wrist - 14 * hold + 16 * swat - 6 * spin;
    pose(bat, { x: step, y: step, turn: swing, sx: size });
    // The ball hides the far edge at rest. Uncurl that edge as the ball lifts off.
    const curl = ramp(flight, 0, .67);
    const corner = 15.172 + 3.16 * curl;
    set(rim, { opacity: ramp(flight, 0, .15), d: `M15.052 20.705C${13.6 + 2.78 * curl} 19.1 ${corner - 1.6} ${corner + 1.6} ${corner} ${corner}S19.34 ${13.56 + 2.89 * curl} 20.925 15.271` });
    const flex = .92 * near * free + 2.67 * wrist - 2.54 * hold + 2.22 * swat;
    set(edge, { d: `M3.79 7.79q${5.105 + flex} ${5.105 - flex} ${10.21 + 2 * curl} ${10.21 + 2 * curl}` });
    const turn = swing * (1 - flight) + flight * (13 * wave(t, 1.6, .13) * rally - 8 * ping);
    pose(toss, { x: step, y: step, turn });
    const lift = 5.26 * flight - .48 * hold;
    set(ball, { r: 4 - .84 * flight - .32 * hold, cx: 18 + lift, cy: 18 + lift });
  };
};

export const ToolCase: Drawing = root => {
  const hammer = path(root, "");
  const wrench = path(root, "M15.634 11a2 2 0 0 0-.186-.34l-1.17-1.757 1.31-1.656a2 2 0 0 0-2.109-3.165l-2.032.57-1.17-1.758a2 2 0 0 0-3.664 1.028l-.086 2.11-2.032.568a2 2 0 0 0-.155 3.8l1.617.6");
  const box = path(root, "");
  const latch = path(root, "M10 15h4");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const peek = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const spring = free * pulse(click, 0, .2, .44);
    const catchUp = free * pulse(click, .08, .31, .57);
    const clickIn = free * pulse(click, .27, .46, .69);
    const dog = peek * wave(t, 2.08);
    const follow = peek * wave(t, 2.08, -.19);
    const lid = 11 + 1.42 * hold - .72 * peek * wave(t, 1.04, -.12) - .82 * spring + .49 * clickIn;
    pose(root, { x: .73 * x, y: .72 * y, turn: -3.75 * near * free - 4 * dog + 5 * catchUp });
    set(box, { d: `M4 ${lid + 1}a1 1 0 0 1 1-1H19a1 1 0 0 1 1 1v${18 - lid}a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z` });
    pose(latch, { x: 1.72 * near * free + .7 * x - 1.65 * peek + 2.35 * follow - 2.78 * catchUp,
      y: .65 * (lid - 11) + .73 * clickIn, turn: 9 * x + 7 * dog - 12 * clickIn });
    const height = 1 + .22 * dog - .29 * hold + .2 * spring;
    const skew = .1 * near * free - .08 * x + .17 * dog - .085 * follow + .12 * spring;
    set(wrench, { transform: `matrix(1 0 ${skew} ${height} ${-11 * skew} ${lid - 11 * height})` });
    // The handle starts behind the wrench and disappears into the moving lid.
    const left = 14.5 - 6.942 * skew;
    const top = lid - 6.942 * height;
    const lean = 1.58 * follow + 1.18 * catchUp + .62 * x;
    set(hammer, { d: `M${left} ${top}l.571-1.429a1 1 0 0 1 1.3-.558l${5 + .41 * lean} ${2 - lean}a1 1 0 0 1 .549.534.88.88 0 0 1 .01.765L19.6 ${lid + .2}` });
  };
};
