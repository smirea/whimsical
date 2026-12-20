import { carryHover, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function attention(hold: number, click: number) {
  return carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
}

// Keep both roots of the tail on the circle while the point swings free.
function glass(root: SVGGElement) {
  const rim = path(root, "");
  return (x: number, y: number, width: number, height: number, wag: number, lift: number) => {
    set(rim, {
      d: `M2.992 16.342a2 2 0 0 1 .094 1.167L${2.021 + wag} ${20.799 - lift}a1 1 0 0 0 1.236 1.168L6.67 20.969a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719`,
    });
    pose(rim, { x, y, sx: 1 + width / 10, sy: 1 + height / 10 });
  };
}

export const MessageCircleCheck: Drawing = root => {
  const blow = glass(root);
  const tick = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const u = t / 1.8 % 1;
    const look = attention(hold, click);
    const h = over * look;
    const start = near * (1 - over) * look;
    const flick = (1 - hold) * (pulse(click, 0, .18, .45) + .35 * pulse(click, .45, .61, .87));
    const kick = (1 - hold) * pulse(click, .07, .31, .64);
    const dip = h * (ramp(u, 0, .18) - ramp(u, .48, .82));
    const beam = h * (ramp(u, .28, .45) - ramp(u, .72, 1)) + flick;
    const air = h * wave(u, 1, -.38) + .8 * kick;
    const wag = h * wave(u, .5, -.14) + kick;
    blow(.56 * x + .78 * h * wave(u, 1, -.06), .56 * y - .45 * beam, .42 * air + .35 * start + .35 * hold, .65 * air - 1.25 * hold,
      .84 * wag - .49 * h - .34 * hold, -.77 * wag + .42 * start - .46 * hold);
    set(tick, {
      d: `M${8 - dip - start - .56 * hold} ${12 - start - .7 * dip + .83 * hold}` +
        `L${10.5 - .6 * start} ${14.5 + 1.35 * dip - .9 * beam + 1.32 * hold}` +
        `L${16 + .6 * beam - 1.4 * dip + .56 * hold} ${9 - 2 * beam + 1.25 * dip + 1.36 * hold}`,
    });
    pose(tick, { x: x + .68 * h * wave(u, 1), y: y - .65 * start });
  };
};

function brackets(root: SVGGElement, level: number) {
  const left = path(root, ""), right = path(root, "");
  return (x: number, y: number, a: number, b: number, tilt: number, fold: number) => {
    const top = level + y - 3 + fold, bottom = level + y + 3 - fold;
    // Let the tips spread as the elbows fold so the gap survives at 16px.
    const spread = 1.45 * Math.max(0, fold);
    const l = 10 + x - .38 * a - spread, r = 14 + x + .38 * b + spread;
    set(left, { d: `M${l} ${top - tilt}L${7 + x - a} ${level + y - tilt}L${l} ${bottom - tilt}` });
    set(right, { d: `M${r} ${bottom + tilt}L${17 + x + b} ${level + y + tilt}L${r} ${top + tilt}` });
  };
}

export const MessageCircleCode: Drawing = root => {
  const blow = glass(root);
  const whisper = brackets(root, 12);
  return ({ near, x, y, over, hold, click, t }) => {
    const u = t / 2.1 % 1;
    const look = attention(hold, click);
    const h = look * over;
    const peek = look * near * (1 - over);
    const spring = (1 - hold) * (pulse(click, 0, .2, .47) + .35 * pulse(click, .49, .66, .94));
    const curl = h * pulse(u, .49, .74, 1);
    const left = h * pulse(u, 0, .16, .45), right = h * pulse(u, .23, .4, .66);
    const apart = 1.15 * peek + 1.42 * spring - .34 * curl - .38 * hold;
    const glance = right - left;
    const tuck = .4 * curl + .23 * hold - 1.35 * (1 - hold) * pulse(click, .1, .32, .7);
    blow(.56 * x + .96 * glance, .58 * y - .45 * curl - .54 * hold, .5 * peek + .6 * spring - .74 * curl - .84 * hold,
      .56 * h * wave(u, 1, .14) - .64 * hold, tuck + .4 * peek - .68 * left, -.91 * tuck - .65 * glance);
    whisper(x + .94 * glance, y + 1.57 * curl + .75 * hold, apart + 1.26 * left, apart + 1.26 * right,
      .86 * (left - right) + .32 * peek + .92 * curl * wave(u, 1, -.24), .21 * hold + .16 * curl);
  };
};

function chalk(root: SVGGElement) {
  const dashes = [
    "M2.182 13.9a10 10 0 0 1 0-3.8", "M3.721 6.391a10 10 0 0 1 2.7-2.69",
    "M10.1 2.182a10 10 0 0 1 3.8 0", "M17.609 3.72a10 10 0 0 1 2.69 2.7",
    "M21.818 10.1a10 10 0 0 1 0 3.8", "M20.28 17.61a10 10 0 0 1-2.7 2.69",
    "M13.9 21.818a10 10 0 0 1-3.8 0",
  ].map(d => path(root, d));
  const tail = path(root, "");
  return (turn: number, radius: number, h: number, u: number, swing: number, drop: number) => {
    for (const [i, dash] of dashes.entries()) {
      const crest = wave(u, 1, -i / 8);
      const reach = radius + h * crest;
      const angle = Math.PI * (1 + i / 4 + turn / 180);
      pose(dash, { turn, x: reach * Math.cos(angle), y: reach * Math.sin(angle) });
      set(dash, { opacity: 1 - .21 * h * (1 - crest) });
    }
    set(tail, { d: `M6.163 21.117L${3.257 + swing} ${21.967 + drop}a1 1 0 0 1-1.236-1.169L2.986 17.818` });
    pose(tail, { turn, x: -.7 * radius, y: .7 * radius });
  };
}

export const MessageCircleDashed: Drawing = root => {
  const drift = chalk(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const u = t / 2.4;
    const look = attention(hold, click);
    const h = over * look;
    const gather = near * (1 - over) * look;
    const scatter = (1 - hold) * (pulse(click, 0, .2, .48) + .34 * pulse(click, .5, .66, .94));
    const drop = (1 - hold) * pulse(click, .08, .31, .67);
    pose(root, { x: .72 * x, y: .72 * y });
    drift(8 * gather + 9 * h * wave(u, 1) + 5 * scatter - 5.5 * hold, -.4 * gather - .74 * hold + .84 * scatter,
      1.02 * h, u, .95 * h * wave(u, .5, .08) - .52 * hold, .58 * h * wave(u, .5, -.16) + .31 * hold + .65 * drop);
  };
};

export const MessageCircleDashedCheck: Drawing = root => {
  const chalkIn = chalk(root);
  const tick = path(root, "m16 9-5.5 5.5L8 12");
  return ({ near, x, y, over, hold, click, t }) => {
    const u = t / 1.75 % 1;
    const look = attention(hold, click);
    const h = over * look;
    const start = near * (1 - over) * look;
    const hop = (1 - hold) * (pulse(click, 0, .17, .41) + .4 * pulse(click, .42, .59, .9));
    const skip = (1 - hold) * pulse(click, .05, .28, .57);
    const nod = start + h * (pulse(u, 0, .2, .45) - .76 * pulse(u, .32, .6, 1)) - hop;
    const taps = h * (pulse(u, .16, .26, .47) + pulse(u, .59, .71, .9));
    pose(root, { x: .62 * x, y: .55 * y + .54 * nod });
    chalkIn(3 * start + 4 * h * wave(u, 1, -.16), -.85 * hold + .7 * skip, .92 * h, u - .1, .72 * taps, -1.38 * taps);
    pose(tick, { x: .5 * x, y: .42 * y + 1.31 * nod + 1.93 * hold, turn: 14 * nod, sy: 1 - .22 * hold, sx: 1 });
  };
};

function blanks(root: SVGGElement, level: number) {
  const dots = [8, 12, 16].map(x => path(root, `M${x} ${level}h.01`));
  return (x: number, y: number, a: number, b: number, c: number) => {
    pose(dots[0], { x, y: y - a });
    pose(dots[1], { x, y: y - b });
    pose(dots[2], { x, y: y - c });
  };
}

export const MessageCircleMore: Drawing = root => {
  const blow = glass(root);
  const drum = blanks(root, 12);
  return ({ near, x, y, over, hold, click, t }) => {
    const u = t / 1.65 % 1;
    const look = attention(hold, click);
    const h = look * over;
    const start = look * near * (1 - over);
    const leap = (delay: number) => (1 - hold) * (pulse(click, delay, delay + .16, delay + .4) +
      .35 * pulse(click, delay + .4, delay + .53, delay + .71));
    const one = pulse(u, 0, .13, .32);
    const two = pulse(u, .17, .32, .5);
    const three = pulse(u, .64, .76, .99);
    const tap = h * wave(u, 1 / 3, -.13);
    const twitch = h * wave(u, 1 / 3, .17) + leap(.18);
    blow(.6 * x + .48 * h * wave(u, 1), .56 * y + .5 * tap - .64 * leap(.1), .3 * start - .44 * tap,
      .5 * tap - hold + .4 * leap(.16), .85 * twitch - .55 * h - .47 * hold, -.71 * twitch - .41 * h + .33 * start - .52 * hold);
    drum(x, y + 2.75 * hold + .85 * h, 2.5 * start + 3.56 * (h * one + leap(0)), 3.8 * (h * two + leap(.09)),
      4 * (h * three + leap(.18)) - 1.2 * h * pulse(u, .34, .55, .71));
  };
};

export const MessageCircleReply: Drawing = root => {
  const blow = glass(root);
  const neck = path(root, ""), beak = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const u = t / 1.7;
    const look = attention(hold, click);
    const h = over * look;
    const start = near * (1 - over) * look;
    const dart = (delay: number) => h * (pulse((u + 1 - delay) % 1, 0, .12, .37) +
      .76 * pulse((u + 1 - delay) % 1, .43, .56, .88)) + (1 - hold) *
      (pulse(click, delay, .16 + delay, .43 + delay) + .35 * pulse(click, .43 + delay, .6 + delay, .84 + delay));
    const snap = dart(0), whip = dart(.097);
    const wag = h * wave(u, .5, .07) + (1 - hold) * pulse(click, .17, .34, .66);
    blow(.6 * x - .68 * whip, .62 * y + .45 * wag, .33 * start + .45 * whip - .64 * hold,
      .56 * h * wave(u, .5, -.2) - .65 * hold, 1.15 * wag + .7 * hold, .9 * wag + .7 * start);
    const tip = 8 + x + 2 * hold - 1.52 * start - 1.96 * snap;
    const level = 12 + y - 1.14 * start - 1.63 * snap + .94 * whip + .27 * hold;
    const bend = 14 + x - 1.84 * whip + .86 * start + hold;
    const back = 12 + y - 1.24 * whip + .52 * start - 1.08 * hold;
    set(neck, {
      d: `M${tip} ${level}Q${(tip + bend) / 2} ${back + .18 * hold} ${bend} ${back}a2 2 0 0 1 2 2v${1 + 1.85 * whip + 1.62 * hold}`,
    });
    const turn = start + snap - .65 * whip - .92 * hold;
    set(beak, { d: `M${tip + 3 - turn} ${level + 3 + turn}L${tip} ${level}l${3 + turn} ${-3 + turn}` });
  };
};

// The paper's lower left edge can move independently of its three rounded corners.
function paper(root: SVGGElement) {
  const edge = path(root, "");
  return (x: number, y: number, left: number, right: number, rise: number, foot: number, tip: number, r = 2) => {
    const a = 2 - left, b = 22 + right, top = 3 - rise, bottom = 19 + foot;
    const corner = `a${r} ${r} 0 0 1`;
    set(edge, {
      d: `M${b} ${bottom - r}${corner} ${-r} ${r}` +
        `H${a + 4.828 + tip}a2 2 0 0 0-1.414.586L${a + 1.212 + tip} ${21.788 + tip + foot * .4}a.71.71 0 0 1-1.212-.502L${a} ${top + r}${corner} ${r} ${-r}` +
        `H${b - r}${corner} ${r} ${r}Z`,
    });
    pose(edge, { x, y });
  };
}

export const MessageSquareCheck: Drawing = root => {
  const slip = paper(root);
  const tick = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const u = t / 1.9 % 1;
    const look = attention(hold, click);
    const h = over * look;
    const start = near * (1 - over) * look;
    const spring = (1 - hold) * (pulse(click, 0, .16, .44) + .36 * pulse(click, .46, .58, .83));
    const short = h * (ramp(u, 0, .16) - ramp(u, .63, .86)) + spring + .65 * start;
    const long = h * (ramp(u, .24, .44) - ramp(u, .7, 1)) + spring + .86 * start;
    const brace = h * pulse(u, .34, .59, .94) + (1 - hold) * pulse(click, .06, .27, .61);
    const rule = h * wave(u, 1, -.03);
    slip(.63 * x + .91 * rule, .56 * y - .58 * brace + .69 * h * wave(u, 1, -.24), .6 * short + .61 * hold, .67 * long + .61 * hold, .65 * brace - 1.1 * hold,
      .64 * short - .7 * hold, .83 * brace - .62 * hold, 2 - 1.44 * brace + .54 * hold);
    set(tick, {
      d: `M${9 - 1.72 * short - .5 * hold} ${11 - 1.12 * short + .78 * hold}L11 ${13 + short + 1.22 * hold}` +
        `L${15 + 1.84 * long + .5 * hold} ${9 - 1.68 * long + .88 * hold}`,
    });
    pose(tick, { x: x + .96 * rule, y: y + .49 * h * wave(u, 1, -.29) });
  };
};

export const MessageSquareCode: Drawing = root => {
  const booth = paper(root);
  const key = brackets(root, 11);
  return ({ near, x, y, over, hold, click, t }) => {
    const u = t / 1.5;
    const look = attention(hold, click);
    const h = over * look;
    const start = near * (1 - over) * look;
    const jab = (offset: number) => {
      const beat = (u + 1 - offset) % 1;
      return h * (pulse(beat, 0, .1, .24) + .78 * pulse(beat, .49, .58, .73));
    };
    const punch = (1 - hold) * (pulse(click, 0, .16, .4) + .4 * pulse(click, .44, .55, .77));
    const l = jab(0), r = jab(.25);
    const both = 1.15 * start + 1.96 * punch - .39 * hold;
    const rattle = h * wave(u, .25) + (1 - hold) * (pulse(click, .04, .23, .43) - .56 * pulse(click, .43, .56, .8));
    booth(.56 * x, .54 * y + .4 * rattle, 1.1 * jab(.045) + .32 * both, 1.1 * jab(.295) + .32 * both,
      .5 * rattle - 1.16 * hold, -.78 * hold, .72 * rattle - .75 * hold);
    key(.89 * x, y + .66 * rattle + .31 * hold, both + 2 * l, both + 2 * r, .86 * (l - r), .18 * hold - .62 * punch);
  };
};

export const MessageSquareMore: Drawing = root => {
  const form = paper(root);
  const row = blanks(root, 11);
  return ({ near, x, y, over, hold, click, t }) => {
    const u = t / 2.25;
    const look = attention(hold, click);
    const h = over * look;
    const start = near * (1 - over) * look;
    const bob = (delay: number) => (1 - hold) * (pulse(click, delay, .16 + delay, .43 + delay) -
      .33 * pulse(click, .43 + delay, .55 + delay, .77 + delay));
    const breath = h * wave(u, 1, -.16) + bob(.11);
    const pace = h * wave(u, 1, .09);
    form(.6 * x + .58 * pace, .63 * y - .64 * breath, .65 * breath, .65 * breath, .46 * start + .44 * breath - 1.2 * hold,
      .68 * h * wave(u, 1, -.37) + .55 * hold, .86 * pace + .38 * start);
    row(x + .9 * pace, y + 3.88 * hold, 2.95 * h * wave(u, 1) + 3.65 * bob(.2),
      2.8 * start + 2.95 * h * wave(u, 1, -.21) + 3.65 * bob(.1), 2.95 * h * wave(u, 1, -.42) + 3.65 * bob(0));
  };
};

export const MessageSquareQuote: Drawing = root => {
  const board = paper(root);
  const left = path(root, ""), right = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const u = t / 2.05 % 1;
    const look = attention(hold, click);
    const h = over * look;
    const start = near * (1 - over) * look;
    const flick = (1 - hold) * (pulse(click, 0, .17, .44) + .32 * pulse(click, .44, .6, .9));
    const curl = h * pulse(u, .27, .5, .81) + (1 - hold) * pulse(click, .04, .27, .68);
    const straight = h * wave(u, 1, -.37) + .88 * flick;
    const bow = h * wave(u, 1, -.12);
    board(.61 * x + .86 * bow, .54 * y - .77 * straight, -.46 * straight, -.46 * straight,
      .68 * start + .52 * straight + .74 * h - .77 * hold, .54 * straight + .64 * hold + .45 * h, .67 * bow, 2 - .88 * straight);
    const brow = (mark: SVGPathElement, base: number, delay: number) => {
      const arch = h * (ramp(u, delay, delay + .18) - ramp(u, .48 + delay * .5, .95));
      const cap = 8 + .88 * y + 2.13 * hold - 1.62 * start - 1.68 * flick + 1.44 * h - 3.22 * arch - .77 * straight;
      const side = base + x + .92 * bow + (base - 13) * .15 * curl;
      const hook = 2 + .39 * curl;
      set(mark, {
        d: `M${side - hook} ${cap + 6 - .2 * curl}a${hook} 2 0 0 0 ${hook}-2V${cap}l${-2 - .37 * arch} ${-.27 * arch}`,
      });
    };
    brow(left, 10, 0);
    brow(right, 16, .164);
  };
};
