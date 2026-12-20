import { mix, part, path, pose, pulse, set, wave, type Drawing } from "../runtime/art.js";

const pt = (x: number, y: number) => `${Math.round(1000 * x) / 1000} ${Math.round(1000 * y) / 1000}`;

// The caller peeks out from behind. Its missing arc stays pointed at the other coin.
export const Coins: Drawing = root => {
  const back = part(root, "g");
  path(back, "M13.744 17.736a6 6 0 1 1-7.48-7.48");
  const call = path(back, "m6.134 14.768.866-.5 2 3.464");
  const front = part(root, "g");
  const rim = part(front, "ellipse", { cx: 16, cy: 8 });
  const answer = path(front, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const jump = free * pulse(click, 0, .17, .38);
    const land = free * pulse(click, .23, .4, .68);
    const jostle = free * (pulse(click, .33, .54, .76) - .5 * pulse(click, .63, .8, 1));
    const play = over * (free - jump - .8 * land);
    const look = (free - jump - .8 * land) * (1 - .67 * over);
    const edge = play * pulse(t % 1.8, .04, .49, 1.04);
    const toss = play * wave(t, 1.8, .03);
    const rock = play * (wave(t, 1.8, -.32) + .42 * wave(t, .9, -.1)) + jostle;
    const peek = near * look;
    pose(back, {
      cx: 8, cy: 16, x: -.85 * peek + .65 * x * look + .57 * rock + .3 * hold,
      y: .65 * y * look - .52 * rock - .3 * hold, turn: 3 * rock - 6 * peek, sx: 1 - .09 * hold,
    });
    pose(call, { cx: 8, cy: 16, turn: 18 * rock - 14 * peek + 12 * hold });
    const catchUp = play * pulse(t % 1.8, 1, 1.37, 1.74);
    const tip = 1.42 * peek + 2.15 * edge + .95 * catchUp + 1.48 * hold + .9 * jump - .5 * land;
    pose(front, {
      cx: 16, cy: 8, x: .92 * x * look - .85 * hold - .8 * edge + .55 * toss,
      y: .85 * y * look - .88 * toss - 1.37 * catchUp + .85 * hold - 1.6 * jump + .62 * land,
      turn: (13 * x + 9 * y) * look + 15 * toss - 12 * jump,
    });
    set(rim, { rx: 6 - tip, ry: 6 - .78 * hold - .8 * land });
    const bounce = free * (pulse(click, .15, .36, .52) - .7 * pulse(click, .47, .63, .95));
    set(answer, { d: `M${15 + 1.65 * edge + .08 * hold} 6H16v4` });
    pose(answer, { cx: 16, cy: 8, y: -1.22 * bounce, turn: -15 * edge + 12 * land, sy: 1 - .18 * land });
  };
};

// A straight spine inside two swinging coat tails. The lower hook is always late.
export const DollarSign: Drawing = root => {
  const spine = path(root, "");
  const curves = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const stand = free * pulse(click, 0, .17, .47);
    const spread = free * pulse(click, .02, .24, .58);
    const wag = free * (pulse(click, .31, .47, .67) - .7 * pulse(click, .56, .75, 1));
    const play = over * (free - spread);
    const look = (free - stand) * (1 - .6 * over);
    const high = play * wave(t, 2, .03) + .8 * wag;
    const low = -play * wave(t, 2, -.15) + .75 * wag;
    const stretch = play * (.55 + .95 * wave(t, 1, -.36)) + 1.7 * stand - .6 * wag - 2.15 * hold;

    const reach = near * look;
    const top = 5 - .9 * reach + .83 * y * look + .95 * high + 1.24 * hold - .52 * spread;
    const bottom = 19 + .86 * low - 1.24 * hold + .52 * spread + .62 * reach;
    // Keep both ends of the upright clear as the hooks pass through it.
    const above = Math.min(3 - stretch, top - 1.33);
    const below = Math.max(21 + stretch, bottom + 1.33);
    set(spine, { d: `M12 ${above}V${below}` });
    const waist = 12 + .78 * play * wave(t, 1, -.1) + .47 * y * look - .6 * wag;
    const left = 9.5 - 1.15 * reach + 1.07 * x * look + 1.37 * high + .65 * hold - 1.65 * spread;
    const right = 14.5 + .81 * reach + 1.36 * low - .65 * hold + 1.65 * spread;
    const topTip = 17 + 2.6 * x * look + 2.53 * high - 2.05 * hold + 2.45 * spread;
    const foot = 6 + 2.4 * low + 2.95 * hold - 2 * spread;
    set(curves, {
      d: `M${topTip} ${top}H${left}A${3.5 - .55 * hold} ${(waist - top) / 2} 0 0 0 ${left} ${waist}`
        + `H${right}A${3.5 - .55 * hold} ${(bottom - waist) / 2} 0 0 1 ${right} ${bottom}H${foot}`,
    });
  };
};

// The clasp catches halfway out. A second pull frees it just as the leather fills.
export const Wallet: Drawing = root => {
  const body = path(root, "");
  const seam = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .16, .42);
    const flap = free * pulse(click, .03, .24, .54);
    const puff = free * (pulse(click, .19, .4, .73) - .46 * pulse(click, .57, .76, 1));
    const play = over * (free - .8 * flap);
    const look = (free - pop) * (1 - .68 * over);
    const beat = t % 2.4;
    const pull = play * (1.3 * pulse(beat, .01, .36, .8) + 1.46 * pulse(beat, .64, .91, 1.54));
    const breathe = play * (wave(t, 2.4, -.22) + .44 * wave(t, 1.2, .06)) + puff;
    const lift = play * wave(t, 2.4, .05);
    const tab = 1.15 * near * look + .58 * x * look + pull - 1.22 * hold + 1.55 * pop - .78 * puff;
    const middle = 14 + y * look - 1.38 * play * wave(t, 1.2, -.31) - .65 * pop;
    const corner = 3 - (1.37 * near + .63 * x - .55 * y) * look - 1.5 * lift - 1.55 * flap + 1.48 * hold;
    const fold = 5 - .9 * (near - x) * look - .87 * play * wave(t, 2.4, .24) + 1.1 * hold;
    const left = 3 - 1.45 * breathe + 1.4 * hold;
    const base = 21 + 1.01 * breathe - 1.22 * hold;
    const lip = Math.max(corner + 3.27, 7 - 1.1 * play * wave(t, 1.2, -.09) + .92 * hold + .4 * y * look);
    const edge = 21 - 1.2 * hold - .55 * pull - .6 * pop;
    set(body, {
      d: `M${edge - 2} ${lip}V${corner + 1}a1 1 0 0 0-1-1L${pt(left + 2, fold - 2)}a2 2 0 0 0 0 4`
        + `L${pt(edge - 1, lip)}a1 1 0 0 1 1 1V${middle - 2}H${edge + tab - 3}a2 2 0 0 0 0 4`
        + `H${edge + tab}a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H${edge}`,
    });
    set(seam, {
      d: `M${pt(left, fold)}V${base - 2}a2 2 0 0 0 2 2H${edge - 1}a1 1 0 0 0 1-1V${middle + 2}h${Math.min(0, tab)}`,
    });
  };
};

// The same ripple that rattles the top teeth reaches the foot after the total stamps.
export const Receipt: Drawing = root => {
  const paper = path(root, "");
  const total = part(root, "g");
  path(total, "M12 17V7");
  path(total, "M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const unroll = free * pulse(click, 0, .18, .5);
    const flap = free * (pulse(click, .17, .37, .6) - .67 * pulse(click, .47, .66, .84) + .36 * pulse(click, .72, .85, 1));
    const play = over * (free - unroll);
    const look = (free - unroll) * (1 - .62 * over);
    const beat = t % 2.1;
    const tap = play * (pulse(beat, .57, .79, 1) - 1.12 * pulse(beat, .86, 1, 1.32));
    const head = 2 + 2.5 * hold - .83 * unroll + .62 * y * look;
    const foot = 22 - 2.5 * hold + .9 * unroll + .8 * y * look;
    const curl = 1.36 * x * look + 1.34 * play * wave(t, 2.1);
    const tail = .62 * x * look + 1.47 * play * wave(t, 2.1, -.41) + 1.46 * flap;
    const bow = 2.15 * near * look + 1.65 * play * wave(t, 2.1, -.22);
    const teeth = (bottom: boolean) => {
      const dir = bottom ? -1 : 1;
      const flutter = (i: number) => {
        const ripple = play * wave(t, 1.05, -.093 * i - (bottom ? .38 : 0));
        const flick = bottom ? flap * wave(i, 5) * Math.sin(Math.PI * i / 7) : 0;
        return (bottom ? foot : head) + .84 * ripple + flick + (i - 3.5) * .27 * x * look;
      };
      const start = bottom ? 19 + tail : 5 + curl;
      let d = `a1 1 0 0 1 ${dir} ${-dir}a1.3 1.3 0 0 1 ${.7 * dir} ${.2 * dir}`;
      for (let i = 1; i < 7; i++) {
        const side = i % 2 ? 1 : -1;
        d += `L${pt(start + dir * (i * 7 / 3 - .7), flutter(i) + dir * (.5 + .3 * side))}`
          + `a1.3 1.3 0 0 ${side > 0 ? 0 : 1} ${1.4 * dir} 0`;
      }
      return d + `L${pt(start + dir * 13.3, flutter(7) + dir * .2)}a1.3 1.3 0 0 1 ${.7 * dir} ${-.2 * dir}a1 1 0 0 1 ${dir} ${dir}`;
    };
    const corner = (bottom: boolean) => (bottom ? foot - 1 : head + 1)
      + .84 * play * wave(t, 1.05, bottom ? -.38 : 0) - .945 * x * look;
    set(paper, {
      d: `M${pt(4 + curl, corner(false))}${teeth(false)}Q${pt(20 + bow, 12)} ${pt(20 + tail, corner(true))}`
        + `${teeth(true)}Q${pt(4 - bow + 2 * x * look, 12)} ${pt(4 + curl, corner(false))}Z`,
    });
    pose(paper, { sx: 1 - .12 * hold, sy: 1 });
    pose(total, {
      x: .74 * x * look + .43 * play * wave(t, 2.1, -.19), y: .72 * y * look - .93 * tap - .42 * flap,
      turn: (10 * x - 7 * near) * look + 8 * play * wave(t, 2.1, -.12),
      sx: 1 - .23 * hold + .12 * unroll, sy: 1 - .19 * hold + .07 * tap + .08 * unroll,
    });
  };
};

// The traders slide along the plank independently, then take turns leaning over it.
export const Percent: Drawing = root => {
  const plank = path(root, "M19 5 5 19");
  const seller = part(root, "circle");
  const buyer = part(root, "circle");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const first = free * pulse(click, 0, .16, .45);
    const second = free * pulse(click, .1, .3, .61);
    const settle = free * (pulse(click, .36, .56, .77) - .48 * pulse(click, .64, .79, 1));
    const play = over * (free - .6 * first - .4 * second);
    const look = (free - .65 * first - .35 * second) * (1 - .58 * over);
    const tip = play * wave(t, 1.6, -.12);
    const along = (x - y) * look;
    const bargain = (x + y) * look;
    const turn = 13 * tip + 7 * bargain - 12 * first + 7 * second - 4 * settle;
    pose(plank, { turn, sx: 1 - .24 * hold, sy: 1 - .24 * hold });
    const trade = (ring: SVGCircleElement, side: number, bounce: number, phase: number) => {
      const offer = side * play * wave(t, 1.6, phase);
      const lean = .5 * near * look + .68 * bargain - 1.12 * offer - 1.94 * hold + 1.56 * bounce - .65 * settle;
      const slide = along * (1.45 + .78 * side * (x + y)) + 1.06 * tip + .63 * side * play * wave(t, .8, phase);
      const r = 2.5 + .55 * offer + .39 * near * look - .24 * hold + .4 * bounce + .27 * settle;
      // Measure clearance perpendicular to the moving slash.
      const offset = side * Math.max(5.5 + lean, (r + 3.13 - .5 * hold) * Math.SQRT1_2);
      const angle = turn * Math.PI / 180;
      const dx = offset + slide, dy = offset - slide;
      set(ring, {
        cx: 12 + dx * Math.cos(angle) - dy * Math.sin(angle),
        cy: 12 + dx * Math.sin(angle) + dy * Math.cos(angle), r,
      });
    };
    trade(seller, -1, first, .08);
    trade(buyer, 1, second, -.02);
  };
};

// A concert stub flexes at the perforation. Even when stretched, the bites stay round.
export const Ticket: Drawing = root => {
  const paper = path(root, "");
  const stitches = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const swing = free * pulse(click, 0, .17, .44);
    const spring = free * pulse(click, .15, .36, .61);
    const tug = free * (pulse(click, .33, .53, .75) - .43 * pulse(click, .61, .78, 1));
    const play = over * (free - swing - .52 * spring);
    const look = (free - swing) * (1 - .6 * over);
    const beat = t % 1.9;
    const pull = play * pulse(beat, .78, 1.21, 1.74) + tug;
    const bend = (2.47 * y - 1.2 * near) * look - 2.98 * play * wave(t, 1.9, -.04) - 3.6 * swing + 1.33 * tug;
    const reach = (1.24 * x + .7 * near) * look + 1.1 * play * wave(t, 1.9, -.18) - 1.25 * pull + 1.27 * swing;
    const seam = 13 - 1.75 * pull + (.6 * x - 1.12 * near) * look + .53 * play * wave(t, .95);
    const end = 22 + reach - 2.35 * hold;
    const start = 2 - .88 * pull + 2.35 * hold;
    const bite = 3 + .58 * near * look - .96 * hold + .64 * spring + .54 * play * wave(t, .95, -.21);
    const depth = 3 + .59 * near * look - .65 * hold + .74 * spring;
    const rise = play * wave(t, 1.9, -.32) + .52 * pull;
    set(paper, {
      d: `M${pt(start, 12 - bite)}a${depth} ${bite} 0 0 1 0 ${2 * bite}V17a2 2 0 0 0 2 2`
        + `L${pt(seam, 19 + rise)}L${pt(end - 2, 19 + bend)}a2 2 0 0 0 2-2V${12 + bend + bite}`
        + `a${depth} ${bite} 0 0 1 0 ${-2 * bite}V${7 + bend}a2 2 0 0 0-2-2`
        + `L${pt(seam, 5 + rise)}H${start + 2}a2 2 0 0 0-2 2Z`,
    });
    const draw = (i: number) => {
      const stretch = play * wave(t, 1.9, -.13 * i) + free * pulse(click, .11 * i, .17 + .11 * i, .53 + .19 * i);
      return 2 - 1.87 * hold + .59 * stretch;
    };
    const middle = 12 + rise + .08 * bend - .22 * pull;
    const length = draw(1);
    const inset = 2.68 * hold;
    set(stitches, {
      d: `M${pt(seam, 5 + rise + inset)}v${draw(0)}M${pt(seam + .27 * reach, middle - length / 2)}v${length}`
        + `M${pt(seam, 19 + rise - inset)}v${-draw(2)}`,
    });
  };
};

// The ends of the bill lead the wave. The two engraved dots are late getting airborne.
export const Banknote: Drawing = root => {
  const note = path(root, "");
  const seal = part(root, "circle");
  const dots = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const flick = free * pulse(click, 0, .16, .44);
    const stamp = free * pulse(click, .08, .28, .61);
    const hop = free * (pulse(click, .2, .4, .61) - .5 * pulse(click, .51, .71, 1));
    const play = over * (free - .65 * flick - .35 * stamp);
    const look = (free - flick) * (1 - .73 * over);
    const crest = (phase: number) => 2.08 * play * wave(t, 2.2, phase) + .53 * play * wave(t, 1.1, phase * 2 + .18);
    const lift = (1.17 * near - .65 * y) * look + .5 * hold + 1.84 * flick - .82 * stamp;
    const left = crest(.16) - lift + 1.67 * x * look;
    const right = crest(-.4) - lift - 1.67 * x * look;
    const centre = .83 * crest(-.12) + 1.12 * hold + .93 * stamp - .72 * hop;
    const slope = 1.66 * play * wave(t, 2.2, .13) - .71 * x * look;
    set(note, {
      d: `M4 ${6 + left}C7 ${6 + left} 9 ${6 + centre - slope} 12 ${6 + centre}`
        + `S17 ${6 + right} 20 ${6 + right}a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2`
        + `C17 ${18 + right} 15 ${18 + centre + slope} 12 ${18 + centre}`
        + `S7 ${18 + left} 4 ${18 + left}a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z`,
    });
    set(seal, {
      cx: 12 + 1.83 * x * look + .88 * play * wave(t, 2.2, .12),
      cy: 12 + centre + 1.1 * y * look, r: 2 - .1 * hold + .69 * stamp + .19 * play * wave(t, 1.1),
    });
    const inset = 1.1 * hold - 1.24 * hop;
    const bob = (end: number, phase: number) => 12 + mix(end, centre, .31) + .91 * play * wave(t, 1.1, phase) - 1.25 * hop;
    set(dots, { d: `M${pt(6 + inset, bob(left, .19))}h.01M${pt(18 - inset, bob(right, -.29))}h.01` });
  };
};

// Each pillar takes the load from its neighbour. Leave daylight under the eaves.
export const Landmark: Drawing = root => {
  const roof = path(root, "M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z");
  const pillars = path(root, "");
  const base = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const hop = free * pulse(click, 0, .2, .44);
    const land = free * pulse(click, .27, .46, .71);
    const settle = free * (pulse(click, .39, .6, .78) - .47 * pulse(click, .68, .82, 1));
    const play = over * (free - hop - .7 * land);
    const look = (free - hop - .65 * land) * (1 - .6 * over);
    const tilt = 1.55 * x * look - 1.58 * play * wave(t, 2.6, -.08) + .68 * land;
    const sink = (1.15 * near + .75 * y) * look + 2.97 * hold - 1.24 * hop + 1.31 * land
      + play * (.59 + 1.15 * wave(t, 1.3, -.08));
    pose(roof, { cy: 7, y: sink, x: .82 * x * look + 1.08 * play * wave(t, 2.6, -.33), turn: 6.35 * tilt });
    let row = "";
    for (let i = 0; i < 4; i++) {
      const column = 6 + 4 * i;
      const side = (column - 12) / 6;
      const brace = play * wave(t, 2.6, .11 - .18 * i);
      const spring = free * pulse(click, .059 * i, .12 + .059 * i, .39 + .059 * i);
      const top = 11 + sink + side * .67 * tilt + 1.28 * brace + .7 * look * (near + side * x) - .87 * spring;
      const bottom = 18 + .67 * brace + .53 * spring - .57 * hold + .55 * settle;
      const bend = side * (1.63 * hold + .99 * brace) + .87 * x * look;
      row += `M${pt(column, bottom)}Q${pt(column + bend, (bottom + top) / 2)} ${pt(column, top)}`;
    }
    set(pillars, { d: row });
    const flex = play * wave(t, 1.3, -.37) + settle;
    const baseY = 22 - .76 * hold - .89 * hop - .36 * look * near;
    set(base, { d: `M3 ${baseY + .72 * flex}Q12 ${baseY - 1.2 * flex} 21 ${baseY + .72 * flex}` });
  };
};

// Roll the light round eight scallops without taking the approval mark with it.
export const BadgeCheck: Drawing = root => {
  const rim = path(root, "");
  const tick = path(root, "");
  const notches = [[3.85, 8.62], [8.63, 3.85], [15.37, 3.85], [20.15, 8.63],
    [20.15, 15.37], [15.38, 20.15], [8.63, 20.15], [3.85, 15.38]];
  return ({ near, x, y, over, hold, open, t, click }) => {
    const free = 1 - hold;
    const rock = free * (pulse(click, 0, .19, .48) - .52 * pulse(click, .34, .57, .82));
    const snap = free * (pulse(click, .04, .24, .5) - .45 * pulse(click, .37, .57, .74) + .29 * pulse(click, .65, .8, 1));
    const look = free * (1 - .64 * over) * (1 - open);
    const play = over * free * (1 - .78 * pulse(click, 0, .23, .7));
    const twist = 42 * play * wave(t, 2.3, -.05);
    const turn = (17 * near + 12 * x - 10 * y) * look + 18 * open * free + twist + 32 * rock;
    const flash = (i: number) => free * pulse(click, .048 * i, .16 + .048 * i, .52 + .066 * i);
    const puff = (i: number) => play * wave(t, 1.15, -.125 * i);
    const corner = (i: number) => {
      const [u, v] = notches[i];
      const scale = 1 - .17 * hold - .071 * near * look + .072 * puff(i) + .11 * flash(i);
      return pt(12 + (u - 12) * scale, 12 + (v - 12) * scale);
    };
    let d = "M" + corner(0);
    for (let i = 0; i < 8; i++) {
      const radius = 4 - .72 * hold - .56 * near * look - .15 * puff(i) + .05 * flash(i);
      d += `A${radius} ${radius} 0 0 1 ${corner((i + 1) % 8)}`;
    }
    set(rim, { d: d + "Z" });
    pose(rim, { turn, x: .92 * x * look, y: .92 * y * look });
    const long = Math.min(1.06, play * pulse(t % 2.3, 1.23, 1.75, 2.28) + snap + .44 * open * free) - 1.55 * hold;
    set(tick, {
      d: `M${pt(8 - .65 * long, 12 - .14 * long)}L${pt(10.5, 14.5 + .58 * long)} ${pt(16 + .96 * long, 9 - .79 * long)}`,
    });
  };
};

// Root the bowl at the stem so its two ears can celebrate before the cup rocks.
export const Trophy: Drawing = root => {
  const stem = path(root, "");
  const base = path(root, "");
  const cup = part(root, "g");
  const handles = path(cup, "");
  path(cup, "M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const leap = free * pulse(click, 0, .17, .41);
    const spread = free * pulse(click, .055, .24, .51);
    const land = free * pulse(click, .23, .42, .65);
    const bounce = free * (pulse(click, .38, .59, .79) - .55 * pulse(click, .67, .83, 1));
    const play = over * (free - .64 * leap - .36 * spread);
    const look = (free - leap - .63 * land) * (1 - .63 * over);
    const beat = t % 2.1;
    const rock = play * (wave(t, 2.1, -.22) + .35 * wave(t, 1.05, .27));
    const sink = 2.1 * hold - 1.48 * leap + 1.47 * land - .61 * bounce + .93 * y * look + .87 * play * wave(t, 1.05, .06);
    const angle = 12 * x * look + 9 * rock + 6 * land - 4 * bounce;
    pose(cup, { cy: 15, y: sink, turn: angle, sy: 1 - .11 * hold });
    const ear = (side: number, up: number) => {
      const raise = 1.54 * (near + side * x) * look + 3.14 * up + 1.87 * spread - 1.24 * land;
      const width = 4 - .72 * hold + .83 * spread + .42 * up;
      const outer = 12 + side * (6 + width);
      const top = 4 - raise + .96 * hold;
      const bottom = 10 - .78 * raise - .55 * hold;
      return `M${pt(12 + side * 5.916, 10 - .16 * raise)}L${pt(outer - 2.5 * side, bottom)}`
        + `a2.5 2.5 0 0 ${side > 0 ? 0 : 1} ${side * 2.5} -2.5V${top + 1}`
        + `a1 1 0 0 ${side > 0 ? 0 : 1} ${-side} -1L${pt(12 + 6 * side, 4 + 1.21 * hold - .29 * raise)}`;
    };
    const left = play * (pulse(beat, 0, .46, 1.34) - .32 * pulse(beat, 1.28, 1.6, 2.1));
    const right = play * (pulse(beat, .17, .67, 1.87) - .22 * pulse(beat, 1.76, 1.91, 2.1));
    set(handles, { d: ear(-1, left) + ear(1, right) });
    const floor = 22 - 1.27 * bounce - .75 * hold - .6 * play * wave(t, 2.1, -.37);
    const neck = 17 + .42 * sink - .34 * bounce;
    set(stem, {
      d: `M10 ${14.66 + sink}V${neck}a1 1 0 0 1-1 1 2 2 0 0 0-2 2V${floor}`
        + `M14 ${14.66 + sink}V${neck}a1 1 0 0 0 1 1 2 2 0 0 1 2 2V${floor}`,
    });
    set(base, { d: `M4 ${floor}h16` });
  };
};
