import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// Build the three closed sides from the mouth round to the far wall.
// Flex the ends independently of the bow in that wall.
function doorway(root: SVGGElement, turn: number) {
  const frame = path(root, "");
  return (gap: number, lip: number, bow: number, tilt: number, shift = 0) => {
    pose(frame, { turn: turn + tilt, y: shift });
    set(frame, { d: `M${12-gap} ${3+lip} L5 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2
      Q12 ${21+2*bow} 19 21a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2L${12+gap} ${3+lip}` });
  };
}

export const SquareArrowDownEnter: Drawing = root => {
  const well = doorway(root, 0);
  const coin = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = t / 1.8 % 1;
    const plunge = h * (pulse(u, .05, .24, .54) + .8 * pulse(u, .54, .77, .99));
    const impact = h * (pulse(u, .18, .32, .5) + pulse(u, .7, .84, 1));
    const splash = (1-hold) * (pulse(click, 0, .18, .43) - .52 * pulse(click, .43, .59, .95));
    const ripple = (1-hold) * pulse(click, .06, .29, .89) * wave(click, .38, -.43);
    const depth = 1.9*near + .65*y - 1.8*h + 4.6*plunge + 2.4*hold - 3.2*splash;
    const cx = 12 + 1.1*x + .32*h*wave(t, 1.8);
    const tip = 13 + depth;
    const spread = 4 + .64*impact + .75*hold + .8*splash;
    set(coin, { d: `M${cx} ${3+depth*.78+hold}V${tip} m${-spread} -4l${spread} 4 ${spread} -4` });
    well(4 + near + 1.35*plunge + .7*splash, -.65*near + .95*impact + ripple,
      .55*near + 1.6*impact + hold + 1.6*ripple, 3*x + 3*h*wave(t, .9, -.17) + 4*ripple);
  };
};

export const SquareArrowDownRight: Drawing = root => {
  const slope = path(root, "");
  const sled = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = t / 1.65 % 1;
    const slide = h * pulse(u, .02, .54, .96);
    const brake = h * pulse(u, .44, .61, .84);
    const skid = (1-hold)*(pulse(click, 0, .2, .53) - .42*pulse(click, .51, .69, .97));
    const jolt = (1-hold)*(pulse(click, .07, .29, .52) - .62*pulse(click, .52, .65, .95));
    const run = -1.25*near - .8*h + 4.24*slide + 3.36*hold + 3.42*skid;
    const px = 15 + run + 1.15*x;
    const py = 15 + run + 1.15*y;
    const tuck = 1.65*near - 2.45*brake - 2.15*hold - 2*skid;
    const lean = .67*h*wave(t, 1.65) + .45*skid;
    set(sled, { d: `M${px-6+tuck*.45-lean} ${py-6+tuck*.45+lean}L${px} ${py}
      m${tuck-6} ${-lean}L${px} ${py}l${lean} ${tuck-6}` });
    const give = .62*near + 1.35*brake + hold + 1.5*jolt;
    set(slope, { d: `M5 3h14a2 2 0 0 1 2 2l${give} ${14+give}a2 2 0 0 1-2 2L5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2` });
    pose(slope, { turn: -3*(x-y) + 3.6*h*wave(t, .825, .04) - 2.2*jolt });
  };
};

export const SquareArrowRightEnter: Drawing = root => {
  const flap = doorway(root, -90);
  const cat = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const pounce = (1-hold)*(pulse(click, 0, .17, .49) - .38*pulse(click, .5, .67, 1));
    const bounce = (1-hold)*(pulse(click, .07, .31, .55) - .7*pulse(click, .55, .68, .95));
    const sneak = h*wave(t, 1.9);
    const swish = h*wave(t, .95, -.13);
    const nose = 13 + 2.1*near + x + 2.15*sneak - 2.8*hold + 3*pounce;
    const cy = 12 + 1.12*y + 1.16*swish - .8*pounce;
    const tail = 3 + near + 2.2*h*wave(t, 1.9, -.12) + .5*hold + 4.5*pounce;
    const curl = 2.65*hold - 2.45*swish + .75*y;
    set(cat, { d: `M${tail} ${12+curl*.55}C${tail+2} ${12+curl*1.32} ${nose-6} ${cy} ${nose} ${cy}
      m-4 -4l4 4 -4 4` });
    flap(4 + 1.95*near - swish*.42 + .45*hold, .7*near - .84*swish,
      .68*near + 1.25*h*wave(t, 1.9, -.1) + 1.65*bounce, -2.6*y - 2.8*swish);
  };
};

export const SquareArrowRightExit: Drawing = root => {
  const door = doorway(root, 90);
  const commuter = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = t / 2.05 % 1;
    const creep = h * pulse(u, 0, .64, 1);
    const dart = h * pulse(u, .52, .69, .88);
    const bolt = (1-hold) * (pulse(click, 0, .14, .47) - .55*pulse(click, .47, .62, .94));
    const recoil = (1-hold) * (pulse(click, .03, .25, .49) - .65*pulse(click, .49, .63, .97));
    const run = 1.35*near + .64*x - 4.5*h + 2.7*creep + 3*dart - 5*hold + 1.35*bolt;
    const cy = 12 + 1.1*y + 1.24*h*wave(t, 1.025, .05) - .6*bolt;
    const back = 11 + run - near + h*(1.14 + 1.35*wave(t, 2.05, .4)) + 3*hold + 1.6*bolt;
    const spread = 4 - .55*near + .85*hold - .68*dart - .45*bolt;
    set(commuter, { d: `M${back} ${12-1.15*hold}Q${14+run} ${12+3*hold} ${21+run} ${cy}
      m-4 ${-spread}l4 ${spread} -4 ${spread}` });
    door(5.67 + 1.02*near + .32*dart + .29*bolt, -.43*near + 1.15*dart + 1.48*recoil,
      .73*near + 1.48*h*wave(t, 2.05, .46) + 1.3*recoil, 5*y + 5.8*h*wave(t, 1.025) - 4*recoil);
  };
};

export const SquareArrowUpExit: Drawing = root => {
  const toaster = doorway(root, 0);
  const toast = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = t / 2.2 % 1;
    const rise = h * (1.6*ramp(u, .04, .21) + 1.45*ramp(u, .32, .48)
      + 2.2*ramp(u, .58, .69) - 5.25*ramp(u, .73, .97));
    const spring = h*wave(t, 2.2/3, -.18);
    const pop = (1-hold)*(pulse(click, 0, .19, .42) - .95*pulse(click, .4, .56, .76) + .35*pulse(click, .76, .84, 1));
    const hop = (1-hold)*(pulse(click, .1, .34, .55) - .5*pulse(click, .55, .68, .98));
    const top = 3 - 1.22*near + .58*y + 4.4*h - rise + 5.5*hold - 1.46*pop;
    const cx = 12 + 1.06*x + .63*spring;
    const width = 4 - .35*near - .45*pop + .9*hold;
    set(toast, { d: `M${12+.7*x} ${top+10-2*hold+spring+pop}L${cx} ${top}
      m${-width} 4l${width} -4 ${width} 4` });
    toaster(5.67 + .91*near + .089*rise + .4*pop, -.48*near + .61*spring - .25*pop,
      .8*near + 1.2*hold + .92*spring - .7*hop, 5.7*x + 3.9*spring, -1.72*hop + .4*spring);
  };
};

export const SquareArrowUpLeft: Drawing = root => {
  const attic = part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const kite = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const gust = h * wave(t, 1.75);
    const flutter = h * wave(t, 1.75/3, -.12);
    const yank = (1-hold)*(pulse(click, 0, .16, .39) - .7*pulse(click, .38, .54, .83));
    const snap = (1-hold)*pulse(click, .18, .41, .85);
    const back = -1.69*near + 1.46*h - 1.26*gust + 2.6*hold - .84*yank;
    const px = 9 + back + .91*x + .91*flutter;
    const py = 9 + back + .91*y - .91*flutter;
    const string = 1.36*near + 1.75*h*wave(t, 1.75, -.21) + 1.15*hold - 1.35*yank - 2*snap;
    const tail = 15 - .74*gust + 1.5*hold - 1.9*snap;
    set(kite, { d: `M${tail-.85*flutter} ${tail+flutter}C${tail-2+string} ${tail-2-string} ${px+2} ${py+2} ${px} ${py}
      m${6+.39*flutter} ${.7*flutter}L${px} ${py}l${-.7*flutter} ${6-.39*flutter}` });
    pose(attic, { turn: 3.4*(x-y) + 5.3*h*wave(t, 1.75, -.14) + 4*hold - 5*snap });
  };
};

export const SquareDashedBottom: Drawing = root => {
  const bath = path(root, "");
  const links = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = t / 1.6 % 1;
    const plop = (1-hold)*pulse(click, 0, .15, .51);
    const left = h * pulse(u, .01, .16, .47) + plop;
    const right = h * pulse(u, .48, .69, 1) + (1-hold)*pulse(click, .08, .31, .67);
    const shake = h*wave(t, .8, -.1) + (1-hold)*pulse(click, 0, .33, 1)*wave(click, .34);
    const sag = .84*near + 1.4*h*wave(t, .8, .28) + .63*hold + 2*shake;
    const foot = .45*near + .56*shake + .72*(left+right);
    const bottom = 21 + .68*y - 1.17*hold - .53*shake;
    set(bath, { d: `M${5-foot} ${bottom}a2 2 0 0 1-2-2L${3+x} 5a2 2 0 0 1 2-2
      q7 ${sag*2} 14 0a2 2 0 0 1 2 2L${21+foot} ${bottom-2}a2 2 0 0 1-2 2` });
    const line = 21 + .75*y - 1.55*h - 2.12*hold;
    const dangle = near*(1-hold);
    set(links, { d: `M${9+.74*x} ${line+1.42*dangle+2.45*left-1.5*h-1.33*plop}h1
      M${14+.74*x} ${line-.52*dangle+4.1*right}h1` });
  };
};

// The two open fences share three corners. The loose posts by the
// missing corner can lean without stealing a gap from the next pair.
function fence(root: SVGGElement) {
  const rails = path(root, "");
  return (inset: number, tilt: number, shuffle: number, right: number, bottom: number) => {
    pose(rails, { turn: tilt });
    const a = 3 + inset, b = 21 - inset;
    set(rails, { d: `M${a+2} ${a}a2 2 0 0 0-2 2 M${b-2} ${a}a2 2 0 0 1 2 2 M${a} ${b-2}a2 2 0 0 0 2 2
      M9 ${a+shuffle}h1 M14 ${a-shuffle}h1 M${a-shuffle} 9v1 M${a+shuffle} 14v1
      M${b-right*.54} 9l${-right*.46} 1 M9 ${b-bottom*.54}l1 ${-bottom*.46}` });
  };
}

export const SquareDashedPlus: Drawing = root => {
  const sides = Array.from({ length: 4 }, (_, i) => {
    const side = path(root, "");
    pose(side, { turn: i*90 });
    return side;
  });
  const plus = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const pop = (1-hold)*(pulse(click, 0, .18, .49) - .36*pulse(click, .47, .66, .94));
    const scatter = (1-hold)*pulse(click, .05, .31, .78);
    const cx = 12 + .65*x*(1-hold);
    const cy = 12 + .65*y*(1-hold);
    const reach = 4 + .8*near - 1.45*hold + 1.35*pop;
    const beckon = 1.31*h*wave(t, .9);
    set(plus, { d: `M${cx-reach-beckon} ${cy}h${2*(reach+beckon)}
      M${cx} ${cy-reach+beckon}v${2*(reach-beckon)}` });
    for (let i = 0; i < 4; i++) {
      const hop = h * wave(t, 1.8, -i/4);
      const chase = h * wave(t, 1.8, -i/4-.15);
      const edge = 3 - .7*near + (1 + .31*near)*hold - 1.16*scatter;
      const corner = edge + .78*hop;
      set(sides[i], { d: `M${corner+2} ${corner}a2 2 0 0 0-2 2
        M${9+.68*chase} ${edge-.6*hop}h1 M${14+.68*chase} ${edge-.6*chase}h1` });
    }
    pose(root, { x: .73*x, y: .73*y, turn: 3.6*(x-y) + 4*h*wave(t, 1.8) - 4*hold + 5*pop });
  };
};

export const SquareDashedSearch: Drawing = root => {
  const garden = fence(root);
  const lens = part(root, "circle");
  const handle = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const leap = (1-hold)*(pulse(click, 0, .19, .48) - .38*pulse(click, .46, .62, .96));
    const glance = (1-hold)*pulse(click, .09, .33, .8);
    const dx = h*wave(t, 1.72), dy = h*wave(t, 1.72, .25);
    // Sweep along the diagonal so the handle can trail between the loose posts.
    const cx = 17 - 1.6*near + .9*x + 1.96*dx + .94*dy + .99*hold - 2.05*leap;
    const cy = 17 - 1.6*near + .9*y + 1.96*dx - .94*dy + .99*hold - 1.95*leap;
    const r = 3 + .35*near + .49*hold + .37*leap;
    const angle = Math.PI/4 + .34*dy + .13*(x-y) - .29*glance;
    const length = r + 2.657 + .54*near - .7*hold;
    set(lens, { cx, cy, r });
    set(handle, { d: `M${cx+r*Math.cos(angle)} ${cy+r*Math.sin(angle)}L${cx+length*Math.cos(angle)} ${cy+length*Math.sin(angle)}` });
    const crane = .56*near - .67*glance - .54*hold;
    garden(-.78*near + .41*dx, -2.4*(x-y) - 2*dy - 1.5*glance, 1.18*dy + glance,
      crane - 1.38*dy - .78*(x-y), crane + 1.38*dy + .78*(x-y));
  };
};

export const SquareDashedXCorner: Drawing = root => {
  const rope = fence(root);
  const arms = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const flex = (1-hold)*(pulse(click, 0, .16, .46) - .45*pulse(click, .44, .58, .9));
    const flinch = (1-hold)*pulse(click, .065, .27, .75);
    const snip = h*wave(t, .96);
    const shrug = h*wave(t, 1.92, -.18);
    const clamp = .07*near + .095*snip + .09*hold - (flex > 0 ? .39 : .14)*flex;
    const width = 2.5*(1-clamp), height = 2.5*(1+.84*clamp+.45*flex);
    set(arms, { d: `M${18.5-width} ${18.5-height}l${2*width} ${2*height}m0 ${-2*height}l${-2*width} ${2*height}` });
    pose(arms, { cx: 18.5, cy: 18.5, x: 1.17*x - 1.12*near + 1.04*shrug - .87*flex,
      y: 1.17*y - 1.12*near - .9*snip - 1.35*hold - .66*flex,
      turn: 5*(x-y) + 7*shrug });
    const recoil = -.98*near - 1.23*flinch - .56*hold;
    rope(-.42*near - .68*shrug + .97*hold, -3*(x-y) - 3.6*snip + 3*flinch,
      1.25*h*wave(t, .96, -.21) + flinch, recoil - snip, recoil + shrug);
  };
};
