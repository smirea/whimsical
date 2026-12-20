import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function attention(hold: number, click: number) {
  return carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
}

export const ShieldX: Drawing = root => {
  const shield = path(root, "");
  const arms = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const watch = attention(hold, click);
    const block = over * watch;
    const step = block * wave(t, 1.7);
    const shove = (1 - hold) * pulse(click, 0, .21, .54);
    const recross = (1 - hold) * (pulse(click, .27, .49, .82) - .36 * pulse(click, .64, .77, 1));
    const crest = .85 * near * watch + block * wave(t, .85, .15) + 1.4 * shove - .9 * hold;
    const fold = .8 * near * watch + 1.05 * block * wave(t, .85, -.08) + 1.62 * hold - 1.8 * shove + recross;
    const width = 2.5 + .43 * fold, height = 2.5 - (fold < 0 ? .57 : .23) * fold;
    pose(root, { x: .85 * x * watch + 1.52 * step, y: .92 * y * watch + 1.25 * hold - shove,
      turn: 6 * x * watch + 10 * step - 4 * recross, sx: 1 + .06 * hold + .12 * shove, sy: 1 - .11 * hold });
    set(shield, { d: `M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24 ${-2.72-crest}a1.17 1.17 0 0 1 1.52 0C14.51 ${3.81-crest} 17 5 19 5a1 1 0 0 1 1 1z` });
    set(arms, { d: `M${12-width} ${12-height}l${2*width} ${2*height}M${12-width} ${12+height}l${2*width} ${-2*height}` });
    pose(arms, { x: .62 * block * wave(t, 1.7, .22), y: (.44 * y - .58 * near) * watch + .65 * recross });
  };
};

export const ShoppingBag: Drawing = root => {
  const bag = part(root, "g");
  path(bag, "M3.103 6.034h17.794M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z");
  const handle = path(bag, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const watch = attention(hold, click), swing = over * watch;
    const tall = (1 - hold) * (pulse(click, 0, .18, .44) - .35 * pulse(click, .35, .55, .83));
    const skip = (1 - hold) * (pulse(click, .09, .31, .56) - .62 * pulse(click, .44, .63, .97));
    const tilt = 6 * x * watch + 8 * swing * wave(t, 1.85);
    const trailing = .16 * swing * wave(t, 1.85, -.14) + .075 * skip;
    pose(root, { turn: tilt, y: .72 * y * watch + 2 * hold - .9 * tall,
      sx: 1 + .075 * hold - .06 * tall, sy: 1 - .26 * hold + .12 * tall });
    set(bag, { transform: `matrix(1 0 ${trailing} 1 ${-6*trailing} 0)` });
    const depth = 4 + 2.15 * Math.max(near, over) * watch + 3.35 * hold - 2.25 * skip
      - swing * (1.7 + 2.22 * wave(t, .925, -.21));
    const sway = 1.55 * x * watch + 3.05 * swing * wave(t, 1.85, -.32) - 1.7 * skip;
    set(handle, { d: `M8 10c0 ${depth*.552} ${1.79+sway} ${depth} ${4+sway} ${depth}S16 ${10+depth*.552} 16 10` });
  };
};

export const ShoppingBasket: Drawing = root => {
  const handles = path(root, "");
  const wicker = part(root, "g");
  path(wicker, "M2 11H22M3.5 11l1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4");
  const band = path(wicker, "");
  const ribs = path(wicker, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const watch = attention(hold, click), walk = over * watch;
    const lift = (1 - hold) * pulse(click, 0, .2, .54);
    const snap = (1 - hold) * (pulse(click, .12, .34, .57) - .5 * pulse(click, .49, .66, .95));
    const sway = walk * wave(t, 2.1), rise = 1.85 * near * watch + 2.25 * lift - 1.24 * hold;
    const lean = x * watch + 1.4 * sway;
    pose(root, { turn: 4 * x * watch + 8 * sway, x: .65 * x * watch,
      y: .7 * y * watch + 2.3 * hold - 1.42 * lift + .65 * walk * wave(t, 1.05) });
    set(handles, { d: `M5 11L${9-.95*rise+lean} ${4-rise+sway}M19 11L${15+.95*rise+lean} ${4-rise-sway}` });
    const drag = .26 * walk * wave(t, 2.1, -.18);
    const height = 1 - .16 * hold + .1 * snap;
    set(wicker, { transform: `matrix(1 0 ${drag} ${height} ${-11*drag} ${11*(1-height)})` });
    const sag = 2.14 * walk * wave(t, 1.05, -.25) + 1.25 * hold - 1.4 * snap;
    const bow = 2.28 * hold + .5 * snap;
    const left = bow + 2.65 * walk * wave(t, 1.05);
    const right = bow + 2.65 * walk * wave(t, 1.05, -.21);
    set(band, { d: `M4.5 15.5q7.5 ${sag} 15 0` });
    set(ribs, { d: `M9 11Q${9.5-left} 15.5 ${10-snap} 20M15 11Q${14.5+right} 15.5 ${14+snap} 20` });
  };
};

function frame(root: SVGGElement) {
  return part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
}

export const SquareLibrary: Drawing = root => {
  frame(root);
  const books = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const watch = attention(hold, click), shuffle = over * watch;
    const spread = (1 - hold) * pulse(click, 0, .23, .52);
    const rock = (1 - hold) * (pulse(click, .12, .38, .66) - .67 * pulse(click, .52, .71, 1));
    const look = near * watch * (1 - over);
    pose(root, { turn: (4.5 * near + 3 * x) * watch, y: .6 * y * watch });
    const slide = (delay: number) => Math.tanh(1.45 * wave(t, 1.8, -delay)) / Math.tanh(1.45);
    const first = 7 + .45 * look - .52 * hold - .55 * spread + shuffle * (.65 - 1.18 * slide(0));
    const second = 11 + .5 * look - 1.22 * hold + .8 * spread + shuffle * (.73 - 1.04 * slide(.068));
    const last = 16 + .3 * look - 2.65 * hold + 1.02 * spread - .85 * shuffle * slide(.13);
    const lean = 1 - 2.15 * look - .82 * hold - spread - 1.15 * rock
      - shuffle * (1 + 1.09 * wave(t, 1.8, .12));
    const hop = .94 * shuffle;
    set(books, { d: `M${first} ${7+hop*wave(t, .9)}v10M${second} ${7+hop*wave(t, .9, -.23)}v10M${last-lean} ${7+hop*wave(t, .9, -.46)}L${last+lean} 17` });
  };
};

export const SquarePilcrow: Drawing = root => {
  frame(root);
  const mark = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const watch = attention(hold, click), march = over * watch;
    const kick = (1 - hold) * pulse(click, 0, .19, .45);
    const pop = (1 - hold) * pulse(click, .09, .31, .63);
    const echo = (1 - hold) * pulse(click, .34, .55, .91);
    const beat = march * wave(t, 1.6);
    const nod = near * watch * (1 - over) + march * wave(t, .8, -.17);
    pose(root, { x: .85 * x * watch, turn: (4 * near + 3 * x) * watch + 3.5 * beat,
      y: .55 * y * watch + .55 * march * wave(t, .8, .25) + .6 * hold - .6 * kick });
    const cap = 7 + 1.95 * hold + .67 * nod - .59 * pop;
    const depth = 5 - 1.32 * hold + 1.1 * nod + 1.59 * pop;
    const spine = 12 + .42 * beat + .7 * pop + .35 * nod;
    const width = 5 + 1.05 * nod + 1.36 * pop - .75 * hold;
    const left = 17 - 1.41 * (march + beat) - 3.5 * kick + .45 * hold;
    const right = 17 - 1.55 * (march - beat) - 3.3 * echo + .45 * hold;
    set(mark, { d: `M${spine} ${cap+depth}h${-width/2}a${width/2} ${depth/2} 0 0 1 0 ${-depth}H17M${spine} ${cap}v${depth}L${spine-.46*beat-.87*kick} ${Math.max(left,cap+depth+.76)}M16 ${cap}L${16+.85*beat+echo} ${right}` });
    pose(mark, { turn: -5 * nod, cx: 13, cy: 10 });
  };
};

export const SquareScissors: Drawing = root => {
  frame(root);
  const blades = path(root, "");
  const upper = part(root, "circle", { r: 1.5 });
  const lower = part(root, "circle", { r: 1.5 });
  return ({ near, x, y, over, t, hold, click }) => {
    const watch = attention(hold, click), cutting = over * watch;
    const spring = (1 - hold) * pulse(click, 0, .24, .53);
    const wobble = (1 - hold) * (pulse(click, .21, .4, .65) - .6 * pulse(click, .53, .73, 1));
    const bite = wave(t + .055 * wave(t, 1.65), .825, -.18);
    const shut = hold + cutting * (.5 + .5 * bite);
    const open = near * watch * (1 - over) + cutting * (.5 - .5 * bite) + spring;
    const roll = .62 * cutting * wave(t, .825, -.4) + .6 * wobble;
    pose(root, { turn: (4.6 * near + 3 * x) * watch + 3.6 * cutting * wave(t, 1.65) - 4 * wobble,
      y: .62 * y * watch, sx: 1 + .04 * shut, sy: 1 - .065 * shut + .04 * spring });
    const tip = 17 + .52 * shut - 1.78 * open;
    const gape = 5 - 4.35 * shut + .71 * open;
    const gap = 3.5 - .56 * shut + .45 * open;
    const palm = 8.5 - .33 * shut + .75 * open;
    const hinge = 12 - .44 * shut + .73 * open;
    set(upper, { cx: palm + roll, cy: 12-gap });
    set(lower, { cx: palm - roll, cy: 12+gap });
    // Start both shanks on the ring, leaving the break behind the far blade.
    const edge = (side: number) => {
      const cx = palm - side * roll;
      const fraction = 1.5 / Math.hypot(hinge - cx, gap);
      return `M${cx+(hinge-cx)*fraction} ${12+side*gap*(1-fraction)}L${hinge} 12`;
    };
    const start = .564 + .14 * shut;
    set(blades, { d: `${edge(1)}L${tip} ${12-gape}${edge(-1)}M${hinge+(tip-hinge)*start} ${12+gape*start}L${tip} ${12+gape}` });
  };
};

export const SquareSigma: Drawing = root => {
  frame(root);
  const sum = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const watch = attention(hold, click), count = over * watch;
    const stretch = (1 - hold) * pulse(click, 0, .2, .52);
    const top = (1 - hold) * pulse(click, .08, .29, .54);
    const bottom = (1 - hold) * pulse(click, .24, .47, .82);
    const fold = near * watch * (1 - over) + count * wave(t, .95) + 1.34 * hold - stretch;
    const arm = count * wave(t, 1.9, -.06);
    pose(root, { x: .92 * x * watch, turn: (4 * near + 3 * x) * watch + 7.3 * arm - 4 * bottom,
      y: .7 * y * watch + .5 * hold + .51 * count * wave(t, .95, -.25), sy: 1 - .1 * hold + .05 * stretch });
    const height = 4 - .79 * fold;
    const joint = 10.857 + 1.54 * fold + .51 * count + .8 * stretch;
    const elbow = 9.499 - .86 * near * watch - 1.65 * stretch - .8 * hold;
    const reach = 15 + .82 * Math.max(near, over) * watch + 1.45 * hold + .48 * count * wave(t, .95);
    const upper = reach + 1.27 * arm + 2.35 * top;
    const lower = reach - 1.27 * arm + 2.35 * bottom;
    set(sum, { d: `M${upper} ${13-height}a1 1 0 0 0-.999-1H${elbow}a.5.5 0 0 0-.416.777L${joint} 11.447a1 1 0 0 1 0 1.107L${elbow-.416} ${12+height-.776}a.5.5 0 0 0 .416.776H${lower-.899}a.9.9 0 0 0 .9-.9` });
  };
};

export const SquareStar: Drawing = root => {
  frame(root);
  const medal = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const watch = attention(hold, click), turn = over * watch;
    const dip = near * watch * (1 - over);
    const bloom = (1 - hold) * pulse(click, 0, .21, .51);
    const rattle = (1 - hold) * pulse(click, .09, .36, .94) * wave(click, .35, .44);
    const spin = turn * wave(t, 2.2);
    pose(root, { x: .8 * x * watch, turn: (4.5 * near + 3 * x) * watch - 8.4 * spin + 7 * rattle,
      y: .6 * y * watch + .59 * turn * wave(t, 1.1) });
    pose(medal, { turn: 72 * spin + 15 * dip - 12 * bloom, sx: 1 - .26 * hold + .1 * bloom - .047 * turn, y: .36 * dip - .28 * turn });
    // Move each rounded tip as a unit. The notches stay deep enough to read on the turn.
    const puff = (i: number) => turn * (.26 + .58 * wave(t, 1.1, -.2*i)) + .28 * bloom;
    const crown = puff(0) - 1.22 * dip;
    const right = puff(1), foot = puff(2), heel = puff(3), left = puff(4);
    set(medal, { d: `M11.035 ${7.69-crown}a1 1 0 0 1 1.909.024L13.681 9.166a1 1 0 0 0 .737.535
      L${16.052+right} ${9.957-.32*right}a1 1 0 0 1 .588 1.806L15.468 12.931a1 1 0 0 0-.282.866
      L${15.445+.59*foot} ${15.41+.81*foot}a1 1 0 0 1-1.541 1.134L12.439 15.794a1 1 0 0 0-.912 0
      L${10.062-.59*heel} ${16.544+.81*heel}a1 1 0 0 1-1.539-1.133L8.781 13.798a1 1 0 0 0-.282-.866
      L${7.343-left} ${11.779-.32*left}a1 1 0 0 1 .572-1.822L9.548 9.701a1 1 0 0 0 .737-.535z` });
  };
};

export const StarCheck: Drawing = root => {
  const star = path(root, "");
  const tick = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const watch = attention(hold, click), shine = over * watch;
    const flick = (1 - hold) * pulse(click, 0, .17, .46);
    const fling = (1 - hold) * (pulse(click, .1, .32, .62) - .34 * pulse(click, .53, .7, .97));
    const tuck = shine * (.5 + .5 * wave(t, 1.95, .08));
    const reach = Math.max(near, over) * watch - 1.8 * tuck + 1.44 * flick - .86 * hold;
    pose(root, { turn: -4.4 * near * watch + 4 * x * watch + 5 * shine * wave(t, 1.95, -.21),
      x: .58 * x * watch, y: .72 * y * watch + .57 * hold - .85 * shine * wave(t, .975, -.11) });
    pose(star, { sx: 1 - .16 * hold + .05 * fling, x: -.4 * flick, y: -.47 * flick });
    const stretch = (phase: number) => shine * (1.42 * wave(t, 1.95, phase) - .36) + 1.22 * fling;
    const right = stretch(-.11), top = stretch(-.3), left = stretch(-.49), boot = stretch(-.68);
    const hug = tuck + .5 * hold - .85 * flick;
    set(star, { d: `M${19.06-.93*hug} ${12.501+.94*hug}L${21.84+right} ${9.794-.32*right}a.53.53 0 0 0-.294-.905
      L16.38 8.134a2.1 2.1 0 0 1-1.595-1.16L12.475 ${2.294-top}a.53.53 0 0 0-.95.001
      L9.216 6.974a2.1 2.1 0 0 1-1.597 1.16L${2.454-left} ${8.889-.32*left}a.53.53 0 0 0-.294.906
      L5.896 13.432a2.1 2.1 0 0 1 .611 1.879L${5.627-.6*boot} ${20.45+.8*boot}a.53.53 0 0 0 .769.56
      L${11.04+.99*hug} ${18.568+.86*hug}` });
    set(tick, { d: `M${15-.58*reach} ${18-.12*reach}L17 ${20+.46*reach}L${21+.91*reach} ${16-1.65*reach}` });
  };
};

export const StarHalf: Drawing = root => {
  const medal = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = (1 - hold) ** 2;
    const watch = attention(hold, click) * (1 - hold), rock = over * watch;
    const out = free * pulse(click, 0, .23, .52);
    const flutter = free * pulse(click, .15, .47, .97) * wave(click, .45, -.41);
    const lean = 10 * near * watch + 4 * x * watch + 18 * rock * wave(t, 1.8) - 22 * out + 8 * flutter;
    const toe = rock * wave(t, 1.8, -.16) + .8 * out - flutter;
    const curl = 1.5 * near * watch + 2.1 * rock * wave(t, .9, -.11) + 2.6 * flutter;
    pose(medal, { turn: lean, cy: 15, x: .8 * x * watch + 1.35 * hold, y: .85 * y * watch + .73 * out,
      sx: 1 - .32 * hold + .11 * out, sy: 1 - .12 * hold });
    set(medal, { d: `M12 18.338a2.1 2.1 0 0 0-.987.244L${6.396-2.22*toe} ${21.01-.8*toe}a.53.53 0 0 1-.77-.56
      L6.507 15.311a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906
      L7.619 8.134a2.12 2.12 0 0 0 1.597-1.16Q10.37 ${4.634-.27*curl} ${11.525+curl} ${2.295+.4*curl}a.53.53 0 0 1 .475-.295` });
  };
};
