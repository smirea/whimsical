import { carryHover, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function playing(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// A click fades the loop independently. Only actual approach can load a stroke.
function approach(near: number, over: number, hold: number, click: number) {
  return (near - over) * (1 - hold) * (1 - ramp(click, 0, .14) + ramp(click, .5, 1));
}

// Leave room for the player's zoom at the peak of a reply.
function glance(group: SVGGElement, x: number, y: number, hold: number, click: number) {
  const reach = .66 * (1 - hold) * (1 - pulse(click, 0, .22, .6));
  pose(group, { x: x * reach, y: y * reach });
}

export const SquareArrowUpRight: Drawing = root => {
  const kite = part(root, "g");
  const rim = path(kite, "");
  const arrow = path(kite, "");
  return ({ near, x, y, over, hold, click, t }) => {
    glance(kite, x, y, hold, click);
    const play = playing(over, hold, click);
    const gust = (delay: number) => play * (.48 * wave(t - delay, 1.8) + 1.28 * wave(t - delay, .9, -.09));
    const leap = (1 - hold) * (pulse(click, 0, .18, .49) - .32 * pulse(click, .42, .58, .84));
    const tug = near * (1 - hold) + gust(0) + 1.7 * leap - 2.2 * hold;
    const tail = .92 * gust(.18) - .85 * near * (1 - hold) + .88 * leap - 1.5 * hold;
    const u = 15 + tug + .45 * x, v = 9 - tug + .45 * y;
    const corner = .32 * near + .79 * gust(.15) + (1 - hold) * pulse(click, .08, .34, .64) - .75 * hold;
    pose(rim, { turn: 2.65 * play * wave(t, .9, -.14), cx: 19, cy: 5 });
    set(arrow, { d: `M${u} ${v + 6 - hold}V${v}h${-6 + hold}M${u} ${v}L${9 + tail} ${15 - tail}` });
    set(rim, { d: `M5 3L${19 + corner} ${3 - corner}a2 2 0 0 1 2 2L21 19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z` });
  };
};

// Each side begins with its corner, then the two little straight strokes.
function dashedBox(group: SVGGElement) {
  const sides = [0, 90, 180, 270].map(turn => {
    const side = part(group, "g");
    pose(side, { turn });
    return path(side, "");
  });
  return (lift: (i: number) => number) => {
    for (let i = 0; i < 12; i += 3) {
      const c = lift(i);
      set(sides[i / 3], { d: `M${5 - c} ${3 - c}a2 2 0 0 0-2 2M9 ${3 - lift(i + 1)}h1M14 ${3 - lift(i + 2)}h1` });
    }
  };
}

export const SquareDashedKanban: Drawing = root => {
  const casework = part(root, "g");
  const bellows = dashedBox(casework);
  const stops = [14, 11, 16].map(bottom => ({ bottom, node: path(casework, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    glance(casework, x, y, hold, click);
    const play = playing(over, hold, click);
    const dip = approach(near, over, hold, click);
    const beat = (t / 1.86) % 1;
    for (const [i, { bottom, node }] of stops.entries()) {
      const phase = (beat + 1 - i / 3) % 1;
      const delay = i * .135;
      const rise = (1 - hold) * (pulse(click, delay, .16 + delay, .42 + delay) - .38 * pulse(click, .39 + delay, .54 + delay, .71 + delay));
      const down = (i === 0 ? 1.8 * dip : 0)
        + play * (3.6 * pulse(phase, 0, .18, .51) + .6 * wave(phase, 1, .08)) + 3.2 * hold - 1.28 * rise;
      const left = 8 + 4 * i + .45 * x;
      set(node, { d: `M${left} ${7 + down + .23 * y}V${bottom + .4 * down + .23 * y}` });
    }
    bellows(i => .27 * near - .55 * hold + .8 * play * wave(beat, 1 / 3, -.1 - i / 12)
      + .65 * (1 - hold) * wave(click, .34, -i / 12) * pulse(click, 0, .26, .96));
  };
};

export const SquareDashedText: Drawing = root => {
  const page = part(root, "g");
  const margin = dashedBox(page);
  const lines = [15, 17, 13].map(end => ({ end, node: path(page, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    glance(page, x, y, hold, click);
    const play = playing(over, hold, click);
    const beat = (t / 2.16) % 1;
    const loose = 1 - hold;
    margin(i => .3 * near + play * .86 * wave(beat, .5, -i / 6) - .54 * hold
      + loose * .65 * pulse(click, .025 * i, .22 + .025 * i, .58 + .025 * i));
    for (const [i, { end, node }] of lines.entries()) {
      const phase = (beat + 1 - i * .22) % 1;
      const dash = loose * pulse(click, i * .09, .18 + i * .09, .62 + i * .09);
      const last = i === 2;
      const trail = last ? (near * loose - play) * (1 - pulse(click, .1, .36, .72)) : 0;
      const hitch = last ? play * (pulse(phase, .14, .22, .32) - .32 * pulse(phase, .32, .4, .5))
        + loose * pulse(click, .36, .48, .61) : 0;
      const pen = mix(10, i === 1 ? 17.45 : 16.5, ramp(phase, 0, .22) - ramp(phase, .56, .92));
      const right = end + (pen - end) * play + 2.45 * trail - 2.8 * hitch + (10 - end) * hold + (17.5 - end) * dash;
      const row = 8 + 4 * i + .37 * y;
      set(node, { d: `M${7 + .34 * x} ${row}L${right + .28 * x} ${row + trail + .82 * hitch + play * .38 * wave(phase, .5)}` });
    }
  };
};

export const SquareDashedX: Drawing = root => {
  const lot = part(root, "g");
  const pegs = dashedBox(lot);
  const ribbons = path(lot, "");
  return ({ near, x, y, over, hold, click, t }) => {
    glance(lot, x, y, hold, click);
    const play = playing(over, hold, click);
    const snap = (1 - hold) * (pulse(click, 0, .17, .49) - .28 * pulse(click, .45, .62, .91));
    const wind = approach(near, over, hold, click);
    const span = 3 + .9 * near - 1.02 * hold + 1.7 * snap + .57 * play * wave(t, .8);
    const rise = 3 + .52 * near + 1.05 * hold + .76 * play * wave(t, .8, -.24);
    const a = 12 - span, b = 12 + span, top = 12 - rise, foot = 12 + rise;
    const flutter = (phase: number) => play * wave(t, .8, phase) * (1.2 + .82 * wave(t, 1.6, phase));
    const one = flutter(0), two = flutter(.5);
    const cx = 12 + .88 * x * (1 - hold), cy = 12 + .88 * y * (1 - hold) - 1.68 * wind;
    set(ribbons, { d: `M${a} ${top}Q${cx + one} ${cy - one} ${b} ${foot}M${a} ${foot}Q${cx + two} ${cy + two} ${b} ${top}` });
    pegs(i => .35 * near - .75 * hold + .85 * play * wave(t, .8, -Math.floor(i / 2) / 3)
      + (1 - hold) * (.8 * pulse(click, .09, .32, .56) - .52 * pulse(click, .47, .61, .9)));
  };
};

export const SquareKanbanPlus: Drawing = root => {
  const board = part(root, "g");
  const rim = path(board, "");
  const cards = [14, 11, 11.536].map(bottom => ({ node: path(board, ""), bottom }));
  const pin = path(board, "");
  return ({ near, x, y, over, hold, click, t }) => {
    glance(board, x, y, hold, click);
    const play = playing(over, hold, click);
    const beat = (t / 1.74) % 1;
    const loose = 1 - hold;
    const stamp = play * (pulse(beat, .09, .22, .5) + .72 * pulse(beat, .56, .67, .89));
    const pop = loose * (pulse(click, 0, .18, .46) - .35 * pulse(click, .38, .55, .81));
    const poke = near * loose - play;
    const cx = 18 - 1.15 * poke - .75 * play + .4 * x - .42 * hold + .98 * pop;
    const cy = 18 - .64 * poke + 2.26 * stamp - 1.3 * play + .4 * y + .9 * hold - .8 * pop;
    const width = 3 + .42 * hold + .36 * stamp - .48 * pop;
    const height = 3 - .5 * hold - .46 * stamp + .76 * pop;
    set(pin, { d: `M${cx - width} ${cy}h${2 * width}M${cx} ${cy - height}v${2 * height}` });
    const flinch = 1.36 * near + 1.65 * stamp + .8 * hold + 1.25 * pop;
    set(rim, { d: `M${12.354 - flinch} 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V${12.354 - flinch}` });
    pose(rim, { sx: 1 + .041 * play * wave(beat, .5, -.22), sy: 1 - .036 * stamp, cx: 5, cy: 5 });
    for (const [i, { node, bottom }] of cards.entries()) {
      const delay = (2 - i) * .066;
      const drop = loose * pulse(click, .13 + delay, .34 + delay, .72 + delay);
      const shuffle = play * wave(beat - delay, .5, -.29);
      const left = 8 + 4 * i - .72 * play - .61 * shuffle - .23 * i * poke + .25 * x - .48 * pop;
      const lift = 1.18 * play * wave(beat - delay, 1, .1) + 1.2 * hold + (2.5 - .7 * i) * drop;
      set(node, { d: `M${left} ${7 + lift + .3 * y}V${bottom + lift - (i === 2 ? 1.27 * near + .54 * play + .78 * pop + .61 * drop : 0)}` });
    }
  };
};

function letterBox(group: SVGGElement) {
  return part(group, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
}

export const SquareLetterA: Drawing = root => {
  const sign = part(root, "g");
  const frame = letterBox(sign);
  const ladder = path(sign, "");
  return ({ near, x, y, over, hold, click, t }) => {
    glance(sign, x, y, hold, click);
    const play = playing(over, hold, click);
    const step = (delay: number) => {
      const phase = (t / 1.8 + 1 - delay) % 1;
      return play * (pulse(phase, 0, .14, .48) + .89 * pulse(phase, .46, .64, 1));
    };
    const twang = (1 - hold) * (pulse(click, 0, .15, .35) - .5 * pulse(click, .31, .45, .62) + .24 * pulse(click, .55, .7, .86));
    const load = approach(near, over, hold, click);
    const bow = 1.64 * load + 3.28 * step(0) - 1.34 * play + 2.2 * hold - (1.4 + .8 * near) * twang;
    const brace = .6 * near + 2.04 * step(.12) - .8 * play + 1.34 * hold - .68 * near * twang;
    const apex = 12 + x + .66 * play * wave(t, 1.8);
    const top = 8.352 - .84 * near + .4 * y - 1.46 * step(.06) + .87 * play + .53 * hold - .94 * twang;
    const base = 16 + .62 * near + .38 * step(.12) + .36 * y - .8 * twang;
    const left = 8 - brace, right = 16 + brace;
    const rung = base - 2 - .7 * near - .64 * step(0) - .7 * hold;
    const u = (base - rung) / (base - top);
    const a = mix(left, apex - .547, u), b = mix(right, apex + .547, u);
    set(ladder, { d: `M${left} ${base}L${apex - .547} ${top}a.6.6 0 0 1 1.094 0L${right} ${base}M${a} ${rung}Q12 ${rung + bow} ${b} ${rung}` });
    pose(frame, { sx: 1 + .064 * brace, sy: 1 - .052 * brace });
  };
};

export const SquareLetterH: Drawing = root => {
  const passage = part(root, "g");
  const frame = letterBox(passage);
  const hurdle = path(passage, "");
  return ({ near, x, y, over, hold, click, t }) => {
    glance(passage, x, y, hold, click);
    const play = playing(over, hold, click);
    const beat = (t / 1.56) % 1;
    const loose = 1 - hold;
    const vault = loose * (pulse(click, 0, .2, .46) - .55 * pulse(click, .4, .54, .76) + .18 * pulse(click, .7, .8, .96));
    const hop = (near * loose - play) * (1 - pulse(click, 0, .2, .52));
    const height = -1.24 * hop + play * (.8 + .98 * pulse(beat, .44, .54, .69)
      - 2.64 * pulse(beat, .02, .27, .52) - 1.45 * pulse(beat, .55, .72, .97)) + 1.82 * hold - 1.86 * vault;
    const rattle = play * wave(beat, .25, .12) * (.44 + .74 * pulse(beat, .41, .56, .98))
      + loose * .83 * wave(click, .32) * pulse(click, .23, .5, .95);
    const width = 3 + .67 * near + .76 * rattle + .46 * play * wave(beat, .5);
    const lean = .68 * x + .56 * play * wave(beat, 1);
    const foot = 16 + .82 * near + .56 * y + .43 * rattle;
    const top = 8 - .78 * near + .56 * y + .38 * rattle;
    const tilt = .62 * hop + .55 * play * wave(beat, .5, .14) + .48 * vault;
    const margin = 2.96 + Math.abs(tilt);
    const bar = Math.max(top + margin, Math.min(foot - margin, 12 + height + .56 * y));
    set(hurdle, { d: `M${12 - width + lean} ${top}V${foot}M${12 + width + lean} ${top}V${foot}M${12 - width + lean} ${bar - tilt}l${width * 2} ${2 * tilt}` });
    pose(frame, { x: .51 * rattle, sy: 1 + .013 * height, sx: 1 + .034 * rattle });
  };
};

export const SquareLetterJ: Drawing = root => {
  const cubby = part(root, "g");
  const frame = letterBox(cubby);
  const tail = path(cubby, "");
  return ({ near, x, y, over, hold, click, t }) => {
    glance(cubby, x, y, hold, click);
    const play = playing(over, hold, click);
    const beat = (t / 2.28) % 1;
    const loose = 1 - hold;
    const flick = loose * (pulse(click, 0, .23, .49) - .65 * pulse(click, .38, .57, .85));
    const curl = approach(near, over, hold, click) * .61 + play * (1.6 * pulse(beat, 0, .37, .69)
      - .54 + .55 * pulse(beat, .68, .78, .98)) + 1.14 * hold - .73 * flick;
    const twitch = play * (wave(beat, 1, -.19) + .77 * wave(beat, .25) * pulse(beat, .5, .76, 1))
      + loose * .9 * wave(click, .45) * pulse(click, .15, .38, .97);
    const stem = 14 + .75 * near + .62 * x + twitch + .82 * flick;
    const top = 8 - .62 * near + .58 * y + .54 * twitch;
    const base = 13.5 + .31 * near + .35 * y + .73 * play * wave(beat, 1, .12) - .36 * hold;
    const tip = 9 - 1.25 * near + .52 * x + .52 * twitch + 1.27 * curl - .22 * flick;
    const hook = Math.max(0, curl);
    const depth = 2.5 + .24 * near - .49 * curl;
    const end = Math.max(top + 3.55, Math.min(base, 13 + .68 * y - 1.82 * curl));
    set(tail, { d: `M${stem} ${top}V${base}a${(stem - tip) / 2} ${depth} 0 0 1 ${tip - stem} 0Q${tip - 1.85 * hook} ${(end + base) / 2} ${tip + .68 * hook} ${end}` });
    pose(frame, { turn: -3.85 * twitch, y: -.57 * curl + .64 * play * wave(beat, .5, .09) + .28 * y + .31 * twitch });
  };
};

export const SquareLetterP: Drawing = root => {
  const roof = part(root, "g");
  const frame = letterBox(roof);
  const pennant = path(roof, "");
  return ({ near, x, y, over, hold, click, t }) => {
    glance(roof, x, y, hold, click);
    const play = playing(over, hold, click);
    const beat = (t / 1.92) % 1;
    const loose = 1 - hold;
    const fly = loose * (pulse(click, 0, .21, .48) - .45 * pulse(click, .41, .58, .81));
    const sway = play * wave(beat, .5, -.19) + loose * wave(click, .6, -.31) * pulse(click, .09, .35, .9);
    const lift = play * (2.48 * pulse(beat, .05, .31, .93) - 1.08) - 1.2 * hold + 1.53 * fly;
    const flutter = (near * loose - play) * (-1.42 + .68 * y) * (1 - pulse(click, 0, .23, .58)) + play * 1.12 * wave(beat, 1 / 3) + .48 * fly;
    const pole = 9 - .66 * near + .59 * x + .97 * sway;
    const top = 8 - lift + .36 * y;
    const end = 13 + 1.38 * near + .55 * x + 1.22 * play * wave(beat, .5, .08) + .54 * fly;
    const bottom = Math.max(top + 7.55, 16 + 1.08 * near + .49 * y + .4 * sway);
    const mast = Math.max(top - .82, Math.min(top + .5, 8.5 - .93 * near + .36 * y));
    set(pennant, { d: `M${pole} ${bottom}V${mast}M${pole} ${top + .5}a.5.5 0 0 1 .5-.5Q${end - 2} ${top - .46 * flutter} ${end} ${top + flutter}a2 2 0 0 1 0 4Q${end - 2} ${top + 4 - .46 * flutter} ${pole} ${top + 4}` });
    pose(frame, { turn: 3.38 * sway, y: -.31 * lift });
  };
};

export const SquareLetterT: Drawing = root => {
  const office = part(root, "g");
  const floor = path(office, "");
  const peg = path(office, "");
  return ({ near, x, y, over, hold, click, t }) => {
    glance(office, x, y, hold, click);
    const play = playing(over, hold, click);
    const beat = (t / 2.1) % 1;
    const loose = 1 - hold;
    const knock = (delay: number) => {
      const u = (beat + 1 - delay) % 1;
      return play * (pulse(u, .03, .1, .25) + pulse(u, .24, .31, .48) + 1.46 * pulse(u, .56, .64, .82));
    };
    const spring = loose * (pulse(click, 0, .2, .48) - .44 * pulse(click, .4, .56, .79));
    const depth = play * (-.75 + 1.03 * ramp(beat, .04, .1) + ramp(beat, .26, .31)
      + 1.25 * ramp(beat, .59, .65) - 3.28 * ramp(beat, .71, .99)) + 1.19 * knock(0) + 3.7 * hold - 1.46 * spring;
    const tilt = (near * loose - play) * (1.36 + .54 * x) * (1 - pulse(click, 0, .21, .48)) + 1.16 * play * wave(beat, 1 / 3, .16) - .46 * spring;
    const u = 12 + .84 * x + .45 * tilt;
    const top = 8 + depth + .5 * y;
    const width = 3 + 1.2 * near + .48 * knock(0);
    const thump = knock(.044) + loose * pulse(click, .12, .32, .7);
    const ground = 21 + .92 * thump - .49 * play + .51 * hold;
    set(peg, { d: `M${u - width} ${top - tilt}l${width * 2} ${tilt * 2}M${u} ${top}L${12 + .48 * x} ${16 + .43 * depth + .34 * y}` });
    set(floor, { d: `M5 3H19a2 2 0 0 1 2 2V${ground - 2}a2 2 0 0 1-2 2Q12 ${ground + thump} 5 ${ground}a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z` });
    pose(floor, { y: -.38 * knock(0) - .42 * spring, turn: -2.44 * play * wave(beat, 1 / 3, .42), sx: 1 + .066 * thump - .038 * play, sy: 1 });
  };
};
