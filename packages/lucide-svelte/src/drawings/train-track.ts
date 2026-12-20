import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const TrainTrack: Drawing = root => {
  const rails = [path(root, ""), path(root, "")];
  const sleepers = Array.from({ length: 5 }, () => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t / 1.8;
    const kick = h * pulse(u % 1, .51, .73, .98) + (1 - hold) * pulse(click, .2, .38, .68);
    pose(root, { x: .88*x, y: .88*y, turn: 4.8*near + 1.35*x });
    const spread = 1.65*near*(1-hold) - .62*hold;
    const left = -spread + 2*h*wave(u, .5);
    const right = spread + 2*h*wave(u, .5, .28);
    rails.forEach((rail, i) => {
      const a = i ? 7 : 2;
      const b = a + 15;
      const bow = i ? right : left;
      set(rail, { d: `M${a-kick} ${b-kick} Q${a+7.5+bow} ${a+7.5+bow} ${b} ${a}` });
    });
    sleepers.forEach((tie, i) => {
      const j = 2 - i;
      const beat = h * wave(u, .5, -.105*i);
      const pop = (1-hold) * pulse(click, .038*i, .14+.045*i, .49+.062*i);
      const slide = j*(3 - .32*hold + .29*pop) + .79*beat;
      // The heel kicks along the sleeper, so both rails meet it at the same curve parameter.
      const p = .5 + slide/15;
      const flex = 2*p*(1-p);
      const lift = kick*(1-p)**2 + .36*h*wave(u, .5, .23-.105*i);
      const reach = .26*beat + .55*pop;
      const start = 8 + flex*left - reach - lift;
      const end = 16 + flex*right + reach - lift;
      set(tie, { d: `M${start+slide} ${start-slide} L${end+slide} ${end-slide}` });
    });
  };
};

export const TreeDeciduous: Drawing = root => {
  const leaves = path(root, "");
  const trunk = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t / 2.1;
    const laugh = (1-hold) * (pulse(click, 0, .18, .48) - .4*pulse(click, .45, .61, .91));
    const sway = h*wave(u, 1) + (1-hold)*wave(click, .42)*pulse(click, .1, .34, .96);
    const left = .65*near + 1.52*h*wave(u, 1, .08) + laugh + .9*hold;
    const right = .65*near + 1.52*h*wave(u, 1, -.49) + laugh + .9*hold;
    const puff = .9*near + h*(1.35*wave(u, 1, -.21) + .43*wave(u, .5)) + 1.32*laugh;
    const base = 19 + .48*y + .75*hold + .93*h*wave(u, .5, .15) - .86*laugh;
    const bend = .85*x - 1.46*sway;
    const bottom = base - .68*h*wave(u, .5);
    // Each cheek has its own outer arc. Keep the stem on the flexing lower edge.
    const l = 1 + left/5, r = 1 + right/5;
    set(leaves, { d: `M${9-l} ${bottom}
      A${4*l} ${4*(bottom-11.68)/7.32} 0 0 1 ${9-3.24*l} 11.68
      A${3.5*l} 3.5 0 0 1 9 6.03 V6 A3 ${3+puff} 0 0 1 15 6 V6.04
      A${3.5*r} 3.5 0 0 1 ${15+3.24*r} 11.69
      A${4*r} ${4*(bottom-11.69)/7.31} 0 0 1 ${15+r} ${bottom}
      Q${12+(l-r)*.5} ${2*base-bottom} ${9-l} ${bottom}Z` });
    pose(leaves, { cx: 12, cy: base, x: bend, turn: 3*x + 9*sway, sy: 1 - .25*hold });
    set(trunk, { d: `M${12+bend} ${base} Q${12+bend*.85} 21 12 22` });
  };
};

export const TreePalm: Drawing = root => {
  const trunk = path(root, "");
  const fans = part(root, "g");
  const left = path(fans, "M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4");
  const right = path(fans, "M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3");
  const paddle = path(fans, "M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l7.77-7.78c-1.95-1.96-5.27-1.8-7.42.35");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t / 2.4;
    const fling = (1-hold)*(pulse(click, 0, .16, .44) - .43*pulse(click, .38, .56, .86));
    const breeze = h*wave(u, 1, -.17) + (1-hold)*(pulse(click, .05, .24, .46) - .65*pulse(click, .42, .61, .95));
    const bend = .91*x + 2.06*breeze - 1.65*hold;
    const sink = .45*y + 1.68*hold + .68*h*wave(u, .5, -.1);
    const lift = 8*near - 20*hold + 9*fling;
    const fan = 12*h*wave(u, 1) + 2*x;
    pose(fans, { x: bend, y: sink });
    pose(left, { cx: 13, cy: 8, turn: lift-fan });
    pose(right, { cx: 13, cy: 8, turn: -lift-1.46*fan });
    pose(paddle, { cx: 13.31, cy: 9.36, turn: -5*near - 7*hold - 7*fling - .62*fan + 10*h*wave(u, .5, -.12) });
    set(trunk, { d: `M${11+.54*bend} ${15.5+.55*sink} C${11.5+.65*bend} 18 10.83 20 10 22 H14
      C16 16.5 ${13.5+bend} ${10+sink} ${13+bend} ${8+sink}` });
  };
};

export const TreePine: Drawing = root => {
  const skirts = path(root, "");
  const stem = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t / 1.95;
    const snap = (1-hold) * (pulse(click, 0, .2, .5) - .35*pulse(click, .47, .62, .95));
    const shrug = (delay: number) => {
      const p = (u + 1 - delay) % 1;
      return h * (pulse(p, 0, .16, .42) - .48*pulse(p, .36, .56, .87));
    };
    const a = shrug(0), b = shrug(.21), c = shrug(.42);
    const nod = h*pulse(u%1, .61, .8, 1);
    const tip = 12 + 1.42*x + 1.27*a - .92*b + 1.51*snap;
    const top = 3 - 1.04*near + .4*y + 4.65*hold - 1.08*a - 1.23*snap;
    const y1 = 9 - .81*near + 3.38*hold - a - snap;
    const y2 = 14 - .65*near + 2.1*hold - b - .79*snap;
    const y3 = 19 - .42*near + .82*hold - c - .68*snap + .84*nod;
    const r1 = 3 + .5*near + 1.24*a + .61*hold;
    const r2 = 5 + .62*near + 1.45*b + .87*hold;
    const r3 = 7.3 + .8*near + 1.6*c + hold;
    set(skirts, { d: `M${12+r2} ${y2} L${12.7+r3} ${y3-1.7} a1 1 0 0 1-.7 1.7 H${12-r3} a1 1 0 0 1-.7-1.7
      L${12-r2} ${y2} h-.3 a1 1 0 0 1-.7-1.7 L${12-r1} ${y1} h-.2 a1 1 0 0 1-.8-1.7
      L${tip} ${top} L${13+r1} ${y1-1.7} a1 1 0 0 1-.8 1.7 h-.2
      L${13+r2} ${y2-1.7} a1 1 0 0 1-.7 1.7Z` });
    set(stem, { d: `M12 22V${y3}` });
    pose(root, { cy: 22, turn: 2*x - 4.8*nod });
  };
};

export const UndoDot: Drawing = root => {
  const arc = path(root, "");
  const elbow = path(root, "M3 7v6h6");
  const pebble = part(root, "circle", { r: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t / 1.8;
    const whip = (1-hold)*(pulse(click, 0, .17, .47) - .44*pulse(click, .42, .57, .9));
    const pull = h*wave(u, 1, -.02) + whip;
    const bow = h*wave(u, 1, .14) + whip;
    const dx = -.84*near + .56*x - 1.13*pull + 3.31*hold;
    const dy = .84*near + .73*y + 1.9*pull - 1.3*hold;
    const rim = 21 - 1.64*bow - 1.24*hold + .5*x;
    const high = 8 - .66*near + 1.66*hold - 1.39*bow + .46*y;
    const end = 17 + .74*near + 2.79*pull - .7*hold;
    const radius = .6*(rim-6-dx);
    set(arc, { d: `M${rim} ${end} A${radius} ${end-high} 0 0 0 ${6+dx} ${10.3+dy} L${3+dx} ${13+dy}` });
    pose(elbow, { cx: 3, cy: 13, x: dx, y: dy, turn: -6*near - 14*pull + 12*hold, sx: 1 - .18*hold, sy: 1 });
    const skip = (1-hold)*(pulse(click, .11, .3, .54) + .44*pulse(click, .55, .69, .91));
    set(pebble, {
      cx: 12 + .95*near + .45*x + 2.18*h*wave(u, 1, -.004) - 2*skip + 1.14*hold,
      cy: 17 + .48*y - 1.45*h*wave(u, .5, .28) - 2.6*skip - .68*hold,
    });
  };
};

export const VideoOff: Drawing = root => {
  const camera = part(root, "g");
  const box = path(camera, "");
  const lens = path(camera, "");
  const bar = path(root, "M2 2L22 22");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t / 2.15;
    const flinch = (1-hold)*(pulse(click, 0, .17, .4) - .54*pulse(click, .4, .55, .78));
    const pan = h*wave(u, 1, .03);
    const shift = h*wave(u, 1, -.13);
    const cover = .67*near + 1.23*h*wave(u, 1, -.26) + 1.62*(1-hold)*wave(click, .32)*pulse(click, 0, .19, .87);
    const edge = .59*x - .56*y + cover;
    const top = 6 - .68*near + .48*y + .81*shift;
    const bottom = 18 + .88*near + .39*y + 1.28*shift;
    const side = 2 + .5*x + 1.15*shift;
    const aim = 1.47*near - .72*y + 2.25*pan + 1.94*flinch - 2.6*hold;
    const front = 22 + .52*x + .67*pan - .91*flinch;
    const hinge = 16 + .82*shift + .42*edge;
    const corner = Math.min(10.5-.18*aim, hinge-edge-5);
    // The two broken edges ride on the bar, even as the camera pulls in.
    set(box, { d: `M${hinge} ${hinge-edge} C${hinge} ${bottom-.9} ${hinge-.9} ${bottom} ${hinge-2} ${bottom} H${side+2} a2 2 0 0 1-2-2
      V${top+2} a2 2 0 0 1 2-2 H${top+edge}` });
    set(lens, { d: `M${top+4.66+edge} ${top} H${hinge-2} a2 2 0 0 1 2 2 V${corner}
      L${front-.752} ${7.438-aim} a.5.5 0 0 1 .752.432 V${Math.min(front-edge-5.15,16.066-.67*aim)}` });
    pose(camera, { sx: 1-.21*hold, x: .21*edge*hold });
    pose(bar, { x: .5*edge, y: -.5*edge });
  };
};

export const WandSparkles: Drawing = root => {
  const wand = part(root, "g");
  path(wand, "m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72");
  const cuff = path(wand, "m14 7 3 3");
  const lights = [[5,8], [10,3], [19,16]].map(([x, y]) => ({ light: path(root, ""), x, y }));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t / 2;
    const snap = (1-hold)*(pulse(click, 0, .14, .43) - .45*pulse(click, .4, .57, .91));
    const flick = h*(6.8*wave(u, 1) + 2.14*wave(u, .5, -.15)) + 6.3*snap;
    const angle = -3.4*near + 1.45*(x+y) + flick - 5.6*hold;
    pose(wand, { cx: 4, cy: 20, turn: angle, x: .45*x, y: .45*y });
    const slide = .95*near + 2.25*h*wave(u, 1, -.26) + 1.53*snap - 2.6*hold;
    pose(cuff, { x: slide, y: -slide });
    lights.forEach(({ light, x: homeX, y: homeY }, i) => {
      const flash = h * wave(u, 1, .16 - .3*i) + (1-hold)*pulse(click, .05*i, .18+.095*i, .57+.09*i);
      const size = (i === 1 ? 1 : 2) + .54*near + .94*flash - (i === 1 ? .42 : .96)*hold;
      const side = i === 2 ? 1 : -1;
      const drift = .67*h*wave(u, .5);
      const cx = homeX + .39*x + drift + (i === 1 ? .25*angle : .155*angle + side*(.81*near + .62*flash));
      const cy = homeY + .44*y + (i === 1 ? .035*angle : .047*angle + side*(.3*near + .52*flash));
      set(light, { d: `M${cx-size} ${cy}h${2*size} M${cx} ${cy-size}v${2*size}` });
    });
  };
};

export const ZapOff: Drawing = root => {
  const peak = part(root, "g");
  path(peak, "M10.768 5.111 13.44 2.44a1.5 1.5 0 0 1 2.474 1.561l-1.633 4.625");
  path(peak, "m18.889 13.232.672-.672A1.5 1.5 0 0 0 18.5 10h-2.844");
  const foot = path(root, "");
  const bar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t / 1.65;
    const spark = (1-hold)*pulse(click, 0, .22, .86);
    const upper = h*(wave(u, 1) + .39*wave(u, 1/3, .12)) + 1.4*spark*wave(click, .3);
    const lower = h*(wave(u, 1, -.24) + .36*wave(u, 1/3, -.42)) + 1.6*spark*wave(click, .3, -.27);
    const tension = .65*near + 1.06*h*wave(u, 1, -.11) + 1.35*spark*wave(click, .4) - .84*hold;
    pose(peak, { cx: 15, cy: 8, x: .24*x + 1.29*near + 1.07*upper, y: .57*y - .52*near + 1.18*upper, turn: 6*near + 7*upper, sx: 1-.19*hold });
    const elbow = .86*near - .55*x - 2.29*hold - 1.13*lower;
    const toe = .7*y + 1.14*lower - 2.6*hold;
    const knee = .22*x + 1.02*near - 1.33*lower;
    set(foot, { d: `M${7.94-tension} 7.94 L${4.44-elbow} ${11.439+.5*toe}
      a1.5 1.5 0 0 0 1.06 2.561 H${9.502+knee} a.5.5 0 0 1 .471.666
      L${8.086+knee} ${20+toe} a1.5 1.5 0 0 0 2.475 1.56 L${16.061-tension} 16.061` });
    set(bar, { d: `M2 2 Q${12-2.24*tension} 12 22 22` });
  };
};

export const ArrowBigUpDash: Drawing = root => {
  const arrow = path(root, "");
  const stool = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = (t / 1.85) % 1;
    const launch = (1-hold)*(pulse(click, 0, .17, .5) - .27*pulse(click, .46, .63, .94));
    const jump = h*(pulse(u, .11, .38, .78) - .51*wave(u, 1, .08)) + launch;
    const stretch = h*(pulse(u, .19, .34, .58) - pulse(u, 0, .12, .29) - .58*pulse(u, .58, .77, .98));
    const shoulder = 12 - .82*near + .48*y - 2.22*jump + 1.9*hold;
    const base = 16 - .57*near + .48*y - 1.97*jump + 2.05*hold;
    const point = 3.854 - 1.42*near + .4*y - 1.42*jump - 1.04*stretch + 4.35*hold;
    const width = 7.293 + .53*near - .94*stretch + 1.07*hold;
    set(arrow, { d: `M14 ${base} a1 1 0 0 0 1-1 V${shoulder+1} a1 1 0 0 1 1-1
      H${12+width} a.707.707 0 0 0 .5-1.207 L12.854 ${point} a1.207 1.207 0 0 0-1.708 0
      L${11.5-width} ${shoulder-1.206} a.707.707 0 0 0 .5 1.206 H8 a1 1 0 0 1 1 1 V${base-1} a1 1 0 0 0 1 1Z` });
    pose(arrow, { x, turn: 3*x });
    const hop = h*(pulse(u, .32, .54, .79) + .4*pulse(u, .76, .86, 1))
      + (1-hold)*(pulse(click, .09, .3, .53) + .54*pulse(click, .52, .67, .94));
    const span = 3 + .71*near + 1.61*hop + .73*h*wave(u, 1, -.43) + .89*hold;
    set(stool, { d: `M${12+.62*x-span} ${20+.4*y-1.87*hop+1.49*hold} h${2*span}` });
  };
};

export const ArrowDownAZ: Drawing = root => {
  const shaft = path(root, "");
  const head = path(root, "m3 16 4 4 4-4");
  const a = path(root, "M20 8h-5 M15 10V6.5a2.5 2.5 0 0 1 5 0V10");
  const z = path(root, "M15 14h5l-5 6h5");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = (t / 2.25) % 1;
    const jab = (1-hold)*(pulse(click, 0, .15, .43) - .48*pulse(click, .38, .56, .9));
    const march = h*(1.56*wave(u, 1, -.06) + 1.14*wave(u, .5, .16) - 1.6*pulse(u, .33, .63, .77) + 3.12*pulse(u, .67, .78, .93));
    const dip = 1.29*near + .55*y + march + 1.25*jab - 5*hold;
    const point = 7 + .61*x + .89*h*wave(u, 1, -.49);
    set(shaft, { d: `M${point} ${20+dip} L${7+.51*x+1.31*h*wave(u,.5,-.16)} ${4+.65*dip+.74*hold}` });
    pose(head, { cx: 7, cy: 20, x: point-7, y: dip, sy: 1+.14*near + .08*march - .29*hold });
    const nod = h*wave(u, .5, .04);
    const creep = h*pulse(u, .1, .66, .82);
    const hopA = (1-hold)*pulse(click, .1, .27, .52);
    const hopZ = (1-hold)*pulse(click, .21, .4, .72);
    const lean = .51*x + .47*near;
    // Keep room for Z to hop even when the pointer leaves during release.
    const spread = near*(1-hold) + (1-near)*(h + .65*hopZ);
    pose(a, { cx: 17.5, cy: 7, x: lean, y: .39*y - .89*spread + .84*nod - .26*creep + .45*hold - 1.98*hopA, turn: -6*spread + 12*nod + 11*hopA });
    pose(z, { cx: 17.5, cy: 17, x: lean + .78*h*wave(u, 1), y: .39*y + .81*spread - 1.65*creep - .45*hold - 1.7*hopZ + .96*h*pulse(u, .72, .83, 1), turn: 7*spread - 14*creep - 12*hopZ });
  };
};
