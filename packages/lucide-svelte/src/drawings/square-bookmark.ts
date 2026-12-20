import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function attention(hold: number, click: number) {
  return carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
}

// The four walls can yield independently. Each bend is the travel at midspan.
function booth(root: SVGGElement) {
  const wall = path(root, "");
  return (left = 0, right = 0, top = 0, bottom = 0) => {
    set(wall, { d: `M5 3Q12 ${3-2*top} 19 3a2 2 0 0 1 2 2Q${21+2*right} 12 21 19a2 2 0 0 1-2 2Q12 ${21+2*bottom} 5 21a2 2 0 0 1-2-2Q${3-2*left} 12 3 5a2 2 0 0 1 2-2Z` });
    return wall;
  };
}

export const SquareBookmark: Drawing = root => {
  const frame = path(root, "");
  const ribbon = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = attention(hold, click);
    const h = over * free;
    const n = near * (free - h);
    const drop = (1-hold) * (pulse(click, 0, .22, .52) + .46*pulse(click, .46, .65, 1));
    const kick = (1-hold) * (pulse(click, .08, .29, .54) - .36*pulse(click, .47, .65, .94));
    const swish = h*wave(t, 1.8);
    const draw = h*wave(t, .9, -.18);
    const dip = .8*n + .65*h + .65*draw - .7*hold + 1.1*drop;
    const end = 10.75 + 3*n + 3.07*h + 2*draw + y*(free-.55*h) - 3*hold + 4.56*drop;
    const sway = -1.55*n + .72*x*(free-.65*h) - 2.5*h + 2.12*swish - 2.4*kick;
    const spread = .55*n + .5*h + .77*drop;
    const tilt = .72*n + 1.18*swish + 1.35*kick;
    const l = 11+sway-spread+.26*swish, r = 17+sway+spread+.26*swish;
    pose(root, { x: .4*x, y: .4*y });
    set(frame, { d: `M5 3C8 3 9 ${3+dip} 11 ${3+dip}h6Q18 ${3+dip} 19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z` });
    set(ribbon, { d: `M11 ${3+dip}Q11 ${(end+3)/2} ${l} ${end+tilt}l.407 .195L${13.687+sway} ${end-1.64}q.313-.25 .627 0L${r-.406} ${end-tilt+.195}l.406-.195Q17 ${(end+3)/2} 17 ${3+dip}` });
  };
};

export const SquareCode: Drawing = root => {
  const frame = booth(root);
  const left = path(root, ""), right = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = attention(hold, click);
    const h = over*free, n = near*(free-h);
    const u = t / 1.65 % 1;
    const snap = h*pulse(u, .45, .61, .82);
    const fling = (1-hold)*(pulse(click, 0, .19, .43) - .42*pulse(click, .36, .55, .88));
    const a = 1.3*n + h*(.35 + 1.25*pulse(u, 0, .2, .48)) - .85*snap + 1.78*fling - .54*hold;
    const b = 1.3*n + h*(.35 + 1.62*pulse(u, .18, .39, .58)) - .85*snap + 2*fling - .54*hold;
    const creak = (1-hold)*(pulse(click, .06, .28, .51) - .45*pulse(click, .49, .64, 1));
    const lean = h*wave(t, 1.65, .3);
    pose(root, { x: .4*x, y: .45*y, turn: 3.5*lean + 4*creak });
    frame(.67*a + .42*creak, .67*b + .42*creak, -.54*lean, .54*lean);
    const dx = .47*x*free, dy = 1.1*y*free + 1.15*lean;
    const reach = 3 - .36*hold;
    const height = 3 + .98*hold + .8*fling + .87*h*wave(t, .825, .13);
    set(left, { d: `M${7-a+dx+reach} ${12+dy-height}l${-reach} ${height}l${reach} ${height}` });
    set(right, { d: `M${17+b+dx-reach} ${12-dy-height}l${reach} ${height}l${-reach} ${height}` });
  };
};

export const SquareDimensions: Drawing = root => {
  const parcel = part(root, "g");
  part(parcel, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const first = path(parcel, ""), second = path(parcel, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = attention(hold, click);
    const h = over*free, n = near*(free-h);
    const u = t / 1.95 % 1;
    const measure = h*(pulse(u, 0, .61, .76) - .93*pulse(u, .7, .8, 1));
    const fly = (1-hold)*(pulse(click, 0, .21, .45) - .58*pulse(click, .38, .56, .93));
    const flex = (1-hold)*(pulse(click, .06, .27, .51) - .45*pulse(click, .44, .63, 1));
    const span = 5 + .64*n + .82*measure - 1.12*hold + .88*fly;
    const stretch = .085*n + .14*flex - .06*hold;
    const width = stretch + .161*h*wave(t, 1.95, -.12);
    const height = stretch + .161*h*wave(t, 1.95, -.36);
    // The parcel gives along the diagonal, its sides catching up after its ends.
    set(parcel, { transform: `matrix(1 ${height} ${width} 1 ${-12*width} ${-12*height})` });
    pose(root, { x: .52*x, y: .52*y });
    const a = 5 + 1.6*n + h*(3*pulse(u, 0, .31, .72) - 1.62*pulse(u, .66, .8, 1)) - 1.55*hold + 2*fly;
    const b = 5 + 1.6*n + h*(3.3*pulse(u, .29, .59, .81) - 1.45*pulse(u, .78, .92, 1)) - 1.55*hold + 2*fly;
    const cx = 12+.22*x*free, cy = 12+.22*y*free;
    set(first, { d: `M${cx-span+a} ${cy-span}h${-a}v${a}` });
    set(second, { d: `M${cx+span-b} ${cy+span}h${b}v${-b}` });
  };
};

export const SquareDivide: Drawing = root => {
  const frame = booth(root);
  const scales = part(root, "g");
  const ruler = path(scales, "");
  const top = part(scales, "line"), bottom = part(scales, "line");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = attention(hold, click);
    const h = over*free, n = near*(free-h);
    const tilt = h*wave(t, 1.6);
    const hop = h*wave(t, 1.6, -.17);
    const ping = (1-hold)*(pulse(click, 0, .18, .39) + .53*pulse(click, .39, .56, .86));
    const wobble = (1-hold)*(pulse(click, .03, .21, .42) - .72*pulse(click, .35, .54, .8) + .24*pulse(click, .68, .8, 1));
    const gap = 4 + 1.5*n + .82*h - .58*hold + 2.29*ping;
    const drift = .85*x*free + 1.12*tilt;
    pose(root, { x: .43*x, y: .43*y });
    frame(0, 0, .62*n + .84*hop + .78*ping, .62*n - .84*hop + .78*ping);
    pose(scales, { turn: 15*n + 7*x*free + 24*tilt + 19*wobble, y: .5*y*free });
    const width = 4 + .95*n + .82*h*wave(t, .8) + 1.4*hold;
    set(ruler, { d: `M${12-width} 12h${2*width}` });
    const high = 12-gap-1.36*hop, low = 12+gap-1.36*hop;
    set(top, { x1: 12+drift, x2: 12+drift, y1: high, y2: high });
    set(bottom, { x1: 12-drift, x2: 12-drift, y1: low, y2: low });
  };
};

export const SquareDot: Drawing = root => {
  const frame = booth(root);
  const stop = part(root, "circle", { cx: 12, cy: 12, r: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = attention(hold, click);
    const h = over*free, n = near*(free-h);
    const u = t / 2.2 % 1;
    const roll = h*(ramp(u, 0, .15) - ramp(u, .81, 1));
    const angle = (u-.15)*Math.PI*2/.88;
    const bounce = (1-hold)*(pulse(click, 0, .19, .43) - .73*pulse(click, .36, .55, .79) + .26*pulse(click, .71, .82, 1));
    const echo = (1-hold)*(pulse(click, .09, .27, .48) - .61*pulse(click, .46, .64, .91));
    const dx = 5.8*roll*Math.cos(angle), dy = 5.8*roll*Math.sin(angle);
    pose(root, { x: .51*x, y: .51*y });
    const ripple = .53*h*wave(t, 1.1, -.12);
    frame(Math.max(0,-dx*.26-.8*x*free)+ripple, Math.max(0,dx*.26+.8*x*free)+ripple,
      Math.max(0,-dy*.26-.8*y*free)+echo-ripple, Math.max(0,dy*.26+.8*y*free)-echo-ripple);
    pose(stop, {
      x: dx + x*(4.15*(free-h)+.46*h) + 2.4*bounce,
      y: dy + y*(4.15*(free-h)+.46*h) - 5.08*bounce,
      sx: 1 + .225*n + .12*h - .35*hold + .13*Math.abs(bounce),
    });
  };
};

export const SquareEqual: Drawing = root => {
  const frame = booth(root);
  const top = path(root, ""), bottom = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = attention(hold, click);
    const h = over*free, n = near*(free-h);
    const u = t / 1.8 % 1;
    const slip = h*(pulse(u, 0, .21, .46) - pulse(u, .4, .61, .85));
    const chase = h*(pulse(u, .18, .4, .62) - pulse(u, .58, .77, 1));
    const spread = (1-hold)*(pulse(click, 0, .23, .51) + .39*pulse(click, .48, .65, .92));
    const rock = (1-hold)*(pulse(click, 0, .16, .4) - .56*pulse(click, .29, .52, .86));
    const balance = h*wave(t, 1.8, .06);
    pose(root, { x: .43*x, y: .43*y });
    const bow = .65*spread - .86*hold;
    const wall = frame(.8*n + .73*Math.max(0,-slip,-chase), .8*n + .73*Math.max(0,slip,chase), bow, bow);
    pose(wall, { turn: 4.5*balance + 3*n + 5*rock });
    const half = 5 - .82*n - 1.14*h + .93*hold;
    const gap = 2 + .45*n + 2.15*spread + .49*h*(1+wave(t, .9, -.25));
    const cx = 12+.43*x*free, cy = 12+.8*y*free;
    set(top, { d: `M${cx-half+2.12*n+2.21*slip+rock} ${cy-gap}h${half*2}` });
    set(bottom, { d: `M${cx-half-.65*n+2.21*chase-rock} ${cy+gap}h${half*2}` });
  };
};

export const SquarePercent: Drawing = root => {
  const frame = booth(root);
  const rule = part(root, "g");
  const slash = path(rule, "");
  const first = path(rule, ""), second = path(rule, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = attention(hold, click);
    const h = over*free, n = near*(free-h);
    const slide = h*wave(t, 1.75);
    const orbit = h*wave(t, 1.75, .25);
    const toss = (1-hold)*(pulse(click, 0, .2, .44) + .38*pulse(click, .4, .57, .9));
    const quiver = (1-hold)*wave(click, .33)*pulse(click, 0, .22, .88);
    pose(root, { x: .48*x, y: .48*y });
    const wall = frame(0, 0, .72*n + .7*orbit, .72*n - .7*orbit);
    pose(wall, { turn: 3.6*h*wave(t, .875, -.17) + 3*quiver });
    pose(rule, { turn: 15*n + 7*x*free + 17*slide + 14*quiver, x: .54*x*free, y: .54*y*free });
    // In the ruler's coordinates the peas juggle along it without crossing its edge.
    const gap = 3 + .68*n + .28*h + .82*orbit - .22*hold + 1.36*toss;
    const along = 1.17*n + 1.92*slide;
    const span = 3 + .85*n + .6*h + .84*orbit + .8*hold + 1.13*toss;
    set(slash, { d: `M${12+span} ${12-span}l${-2*span} ${2*span}` });
    set(first, { d: `M${12-gap-along} ${12-gap+along}h.01` });
    set(second, { d: `M${12+gap+along} ${12+gap-along}h.01` });
  };
};

export const SquareRadical: Drawing = root => {
  const frame = booth(root);
  const spade = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = attention(hold, click);
    const h = over*free, n = near*(free-h);
    const u = t / 1.65 % 1;
    const dig = h*(pulse(u, .07, .24, .54) + .69*pulse(u, .5, .65, .87));
    const lean = h*wave(t, 1.65, -.18);
    const tremble = h*wave(t, .55, -.12);
    const spring = (1-hold)*(pulse(click, 0, .19, .45) - .29*pulse(click, .39, .57, .88));
    const whip = (1-hold)*(pulse(click, .09, .26, .46) - .59*pulse(click, .38, .54, .79) + .24*pulse(click, .7, .81, 1));
    pose(root, { x: .44*x, y: .44*y });
    frame(0, .55*n + .68*dig + .78*tremble, .74*spring - .62*lean, 1.25*n + 1.28*dig - .8*spring + .49*hold);
    const start = 7 - .56*n + .54*x*free;
    const lip = 12 + 1.86*n + .85*y*free + 1.6*dig - 1.02*lean + 2.12*hold - 2*spring;
    const valley = 17 + 1.46*n - 1.9*h + 3.4*dig + .4*y*free + .84*hold - 3.1*spring;
    const peak = 13 + 1.05*lean + .6*x*free - .76*n + 1.32*hold;
    const top = 7 + 1.4*n + .85*h + .8*dig + 4*hold - .6*spring;
    const end = 17 + 1.1*n + 1.22*dig + .65*tremble + .94*whip;
    set(spade, { d: `M${start} ${lip}h2L${11-.5*lean+.24*x*free} ${valley}L${peak} ${top}L${end} ${top+1.04*tremble-1.19*whip-.8*n}` });
  };
};

export const SquareSlash: Drawing = root => {
  const frame = path(root, "");
  const broom = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = attention(hold, click);
    const h = over*free, n = near*(free-h);
    const u = t / 2 % 1;
    const slip = h*(.68*pulse(u, 0, .22, .38) + pulse(u, .26, .64, .82));
    const prop = h*pulse(u, .6, .79, 1);
    const flip = (1-hold)*(pulse(click, 0, .2, .44) - .42*pulse(click, .37, .55, .89));
    const rattle = (1-hold)*wave(click, .42, -.27)*pulse(click, 0, .25, .94);
    const heel = 1.25*n + 1.72*slip - .68*prop;
    const catchUp = h * wave(t, 1, -.18);
    const push = 1.17*prop - 1.1*slip - .65*n + .86*rattle;
    pose(root, { x: .46*x, y: .46*y });
    set(frame, { d: `M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2L${5+push} ${21-push}a2 2 0 0 1-2-2L3 5a2 2 0 0 1 2-2Z` });
    pose(frame, { turn: 4.7*rattle - 3*n + 3.6*h*wave(t, 2, -.15) + 4.3*catchUp });
    const dx = 3 + 1.12*n + 1.36*slip - 1.43*prop + 1.92*hold - 1.57*flip;
    const dy = 3 - .9*n - 1.43*slip - .88*catchUp + 2.13*prop - 1.07*hold + 1.8*flip;
    const cx = 12 - heel + .68*x*free, cy = 12 + heel + 1.08*y*free - .32*flip;
    set(broom, { d: `M${cx-dx} ${cy+dy}L${cx+dx} ${cy-dy}` });
  };
};

export const SquareSparkles: Drawing = root => {
  const frame = path(root, "");
  const star = path(root, "M15.41 2.49a.6.6 0 0 1 1.18 0l.63 3.334a1.2 1.2 0 0 0 .956.955l3.334.631a.6.6 0 0 1 0 1.18l-3.334.63a1.2 1.2 0 0 0-.955.956l-.631 3.334a.6.6 0 0 1-1.18 0l-.63-3.334a1.2 1.2 0 0 0-.956-.955L10.49 8.59a.6.6 0 0 1 0-1.18l3.334-.63a1.2 1.2 0 0 0 .955-.956z");
  const cross = path(root, "M11 15H7M9 13v4");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = attention(hold, click);
    const h = over*free, n = near*(free-h);
    const flare = h*wave(t, 1.6);
    const turn = h*wave(t, 1.6, -.22);
    const wink = h*wave(t, 1.6, -.36);
    const burst = (1-hold)*(pulse(click, 0, .2, .48) + .36*pulse(click, .47, .62, .91));
    const spin = (1-hold)*(pulse(click, .04, .42, .96) + .24*pulse(click, .44, .63, .84));
    // As one point turns toward a wall, the other wall can reach further.
    const reach = -.65*h - 1.1*flare + .86*hold - .84*burst;
    const sweep = 1.04*n + 2.58*turn + 1.34*burst;
    pose(root, { x: .35*x, y: .35*y });
    const bounce = h*wave(t, .8, -.23);
    set(frame, { d: `M21 ${13-reach+sweep}V19a2 2 0 0 1-2 2Q12 ${21+1.7*h+1.4*bounce-1.2*turn} 5 21a2 2 0 0 1-2-2Q${3-1.7*h-1.4*turn} 12 3 5a2 2 0 0 1 2-2H${11+reach+sweep}` });
    const shift = .49*n + .54*h + .66*flare + .68*burst;
    pose(star, { cx: 16, cy: 8, x: -shift+.25*x*free, y: shift+.25*y*free,
      turn: 14*n + 16.8*turn + 14*burst, sx: 1 + .1*n + .19*flare - .13*hold + .13*burst });
    pose(cross, { cx: 9, cy: 15, x: -.73*n-.9*h-.67*flare-.55*turn-.84*burst, y: .73*n+.9*h+.67*flare-.55*turn+.84*burst,
      sx: 1-.18*n-.05*h+.2*wink-.16*hold+.09*spin, turn: 12*n - 18*turn + 79*spin });
  };
};
