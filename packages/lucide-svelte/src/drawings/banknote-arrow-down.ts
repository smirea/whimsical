import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function playing(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .36, .97));
}

function bill(root: SVGGElement) {
  const paper = path(root, "");
  const coin = part(root, "circle");
  const left = path(root, "M6 12h.01");
  const right = path(root, "M18 12h.01");
  const shaft = path(root, "");
  const head = path(root, "");
  return (top: number, corner: number, sag: number, sink: number, radius: number,
    wink: number, blink: number, ax: number, base: number, tip: number) => {
    set(paper, { d: `M12 ${18+sag}Q8 18 4 18a2 2 0 0 1-2-2V${8+top}a2 2 0 0 1 2-2Q12 ${6+top} 20 ${6+top+corner}a2 2 0 0 1 2 2V${13+corner}` });
    set(coin, { cx: 12, cy: 12+sink, r: radius });
    pose(left, { cx: 6, y: .38*top, sx: wink });
    pose(right, { cx: 18, y: .5*(top+corner), sx: blink });
    const wing = tip + (tip > base ? -3 : 3);
    set(shaft, { d: `M${ax} ${base}V${tip}` });
    set(head, { d: `M${ax-3} ${wing}L${ax} ${tip}L${ax+3} ${wing}` });
  };
}

export const BanknoteArrowDown: Drawing = root => {
  const draw = bill(root);
  return ({ near, x, y, t, over, hold, click }) => {
    const h = playing(over, hold, click);
    const u = t / 2;
    const drop = h * pulse(u%1, .02, .26, .64);
    const slump = h * wave(u, 1, -.26);
    const goodbye = h * wave(u, .5, .12);
    const bob = (1-hold) * (pulse(click, 0, .19, .4) - .65*pulse(click, .28, .47, .68) + .3*pulse(click, .56, .7, 1));
    pose(root, { x: .72*x, y: .65*y - 1.35*near - .7*drop, turn: 3*x + 5.6*goodbye });
    draw(1.92*hold + 1.55*slump - bob, -1.35*near + goodbye - hold,
      .9*near + 1.4*slump - 1.25*hold, .63*hold + 1.25*slump - 1.65*bob, 2,
      1+h*(.18-.5*pulse(u%1,.33,.41,.52)), 1+h*(.18-.5*pulse(u%1,.45,.53,.65)),
      19+.5*x, 16 + .6*near + 1.7*drop, 22 + 1.6*near + 1.9*drop - 1.3*hold + bob);
  };
};

export const BanknoteArrowUp: Drawing = root => {
  const draw = bill(root);
  return ({ near, x, y, t, over, hold, click }) => {
    const h = playing(over, hold, click);
    const u = (t / 2.2)%1;
    const climb = h * (ramp(u,0,.16) + ramp(u,.28,.43) - 2*ramp(u,.6,1));
    const float = h * wave(u,1,-.32);
    const lift = (1-hold) * (pulse(click,0,.2,.51) + .38*pulse(click,.46,.66,1));
    pose(root, { x: .85*x + 1.1*h*wave(u,1,-.03), y: .65*y - 1.7*lift - .7*float, turn: -3*near + 3*x + 4*float + 4.3*h*wave(u,1,-.08) });
    draw(-1.7*near - float - lift, -.8*near - .55*climb, .9*float - 1.2*hold,
      -.9*near - .7*float - .5*lift, 2+.57*h*pulse(u,.27,.56,.9),
      1+h*(.16+.48*wave(u,.5)), 1+h*(.16+.48*wave(u,.5,-.23)),
      19+.35*x, 22-.9*near-.8*climb+.9*hold, 16-1.2*near-.75*climb+2.35*hold-1.2*lift);
  };
};

export const CircleSlash2: Drawing = root => {
  const ring = part(root, "ellipse");
  const broom = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = playing(over, hold, click);
    const u = t/1.8;
    const slide = h*wave(u,1);
    const roll = h*wave(u,1,-.19);
    const twang = (1-hold)*(pulse(click,0,.15,.32) - .76*pulse(click,.22,.38,.54) + .44*pulse(click,.46,.59,.73) - .2*pulse(click,.68,.79,1));
    set(ring, { cx: 12+.8*x+roll, cy: 12+.8*y+.6*slide, rx: 10+.8*hold, ry: 10-2.65*hold+.85*twang });
    const shift = 1.65*slide + .46*(x-y);
    const reach = 10-.8*hold;
    const bend = 1.55*hold + h*wave(u,.5) - 4.8*twang;
    set(broom, { d: `M${12+reach} ${12-reach}Q${12+bend} ${12+bend} ${12-reach} ${12+reach}` });
    pose(broom, { x: shift, y: -shift, turn: 7*near + 4*(x+y) - 11*roll - 12*hold + 8*twang });
  };
};

export const DoorClosedCog: Drawing = root => {
  const door = path(root, "");
  const knob = path(root, "M9 12h.01");
  const wheel = part(root, "g");
  part(wheel, "circle", { cx: 18, cy: 18, r: 3 });
  for (let i = 0; i < 8; i++) {
    pose(path(wheel, "M21 18h1"), { cx: 18, cy: 18, turn: 22.5+45*i });
  }
  return ({ near, x, y, t, over, hold, click }) => {
    const h = playing(over, hold, click);
    const u = (t/1.8)%1;
    const wind = h*(ramp(u,.03,.18)+ramp(u,.32,.47)-2*ramp(u,.58,.99));
    const chatter = h*wave(u,1/3,-.14);
    const snap = (1-hold)*(pulse(click,0,.17,.42)-.48*pulse(click,.31,.51,.76)+.18*pulse(click,.65,.78,1));
    const top = 3 - 1.45*near + .65*y + 2.9*hold + 1.05*chatter;
    const jamb = 5 + .75*x - .7*near + .7*h*wave(u,1,-.33);
    set(door, { d: `M19 ${10.35-1.65*near-.76*chatter+.52*y}V${top+2}a2 2 0 0 0-2-2H${jamb+2}a2 2 0 0 0-2 2V21M${jamb-3} 21h${8.58-.52*wind}` });
    pose(knob, { cx: 9, x: jamb-5 + 1.5*snap, y: y+1.55*hold + 1.6*h*wave(u,1/3,.02) - 2*snap, sx: 1+.3*near+.45*snap });
    pose(wheel, { cx: 18, cy: 18, x: .65*x-.49*wind, y: .6*y-.95*near+.75*hold-.85*chatter,
      turn: 22*near + 38*(wind-h) - 9*hold + 32*snap, sx: 1+.1*near-.23*hold });
  };
};

export const HardDriveDownload: Drawing = root => {
  const chest = part(root, "rect", { x: 2, width: 20, rx: 2 });
  const first = path(root, "M6 18h.01");
  const second = path(root, "M10 18h.01");
  const chute = path(root, "");
  const point = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = playing(over, hold, click);
    const u = t/1.9;
    const drop = h*wave(u,.5,-.05);
    const gulp = h*wave(u,.5,-.13);
    const bounce = (1-hold)*(pulse(click,0,.15,.37)-.82*pulse(click,.24,.43,.63)+.41*pulse(click,.55,.69,1));
    const lid = 14+1.48*near + 1.46*gulp + 1.24*hold + 1.22*bounce;
    const tip = 10+1.34*near + 1.96*drop + 1.94*hold + 2.05*bounce;
    const mid = 12+2.25*x;
    set(chute, { d: `M${12+x} ${2+1.1*near+y+gulp+3*hold+bounce}L${mid} ${tip}` });
    set(point, { d: `M${mid+3} ${tip-3}l-3 3-3-3` });
    const height = 8-.48*near-.48*gulp-1.53*hold-.35*bounce;
    set(chest, { y: lid, height });
    pose(chest, { x: .68*x, y: .45*y });
    const lights = lid + height/2 - 18 + .45*y;
    const blink = h*wave(u,1);
    pose(first, { cx: 6, cy: 18, x: .68*x, y: lights, sx: 1-.36*blink+.08*h-.16*hold });
    pose(second, { cx: 10, cy: 18, x: .68*x, y: lights, sx: 1+.36*blink+.08*h-.16*hold });
  };
};

// Each end of the bar rides its own upright, including during a stride.
function heading(root: SVGGElement) {
  const first = path(root, "");
  const second = path(root, "");
  const bar = path(root, "");
  return (left: number, right: number, lt: number, rt: number, lb: number, rb: number, a: number, b: number) => {
    set(first, { d: `M${left} ${lb}V${lt}` });
    set(second, { d: `M${right} ${rb}V${rt}` });
    set(bar, { d: `M${left} ${a}L${right} ${b}` });
  };
}

export const Heading1: Drawing = root => {
  const brace = heading(root);
  const one = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = playing(over, hold, click);
    const u = t/1.8;
    const tall = h*wave(u,1,-.09);
    const spread = h*wave(u,1,-.26);
    const hum = h*wave(u,.25);
    const snap = (1-hold)*(pulse(click,0,.17,.39)-.53*pulse(click,.29,.47,.65)+.26*pulse(click,.55,.69,1));
    const stretch = 1.6*near + 2*spread - 2.6*hold + 2.8*snap;
    const bar = 12 + y + 1.4*hold - 1.65*snap;
    brace(4+x-.85*near-.88*spread,12+.55*x+.54*spread,
      6-stretch,6-stretch+.6*y,18+.46*stretch,18+.46*stretch,bar+.88*hum,bar-.88*hum);
    const crown = 10 - 2.65*near + y - 2.92*tall + 2.95*hold - 1.95*snap;
    const post = 20+1.1*x-.78*hold;
    set(one, { d: `M${post-3-.85*near+.74*hold} ${crown+2-.72*near+.62*hold}L${post} ${crown}L${20+.65*x} ${18+.6*near+.55*tall}` });
  };
};

export const Heading2: Drawing = root => {
  const glide = heading(root);
  const two = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = playing(over, hold, click);
    const u = t/2.05;
    const dip = h*wave(u,1);
    const skate = h*wave(u,1,-.19);
    const tilt = h*wave(u,1,-.39);
    const kick = (1-hold)*(pulse(click,0,.19,.46)-.43*pulse(click,.33,.53,.74)+.17*pulse(click,.64,.79,1));
    const drift = x + 1.48*skate - .95*hold;
    const glideY = y + .96*dip;
    const slope = .56*near + .62*tilt - 1.25*hold - 1.17*kick;
    glide(4+drift,12+.65*drift-.8*near,6+glideY+tilt,6+glideY-tilt,
      18+.92*near+tilt+.96*dip,18+.92*near-tilt+.96*dip,12+glideY+slope,12+glideY-slope);
    const neck = 12-1.35*near + y + 1.86*dip + 1.95*hold - .84*kick;
    const foot = 18+.9*near + y + .82*skate + .8*hold;
    const heel = 17+x + 1.32*skate -.82*hold;
    const beak = 21+x+.52*skate-.92*hold;
    set(two, { d: `M${heel+4+.65*near+1.65*kick} ${foot-2.3*kick-.75*hold+.94*dip}L${heel} ${foot}C${heel} ${foot-4} ${beak} ${neck+3} ${beak} ${neck}c0 -1.5 -2 -2.5 ${-4-.6*near} -1` });
  };
};

export const Heading3: Drawing = root => {
  const laugh = heading(root);
  const upperBowl = path(root, "");
  const lowerBowl = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = playing(over, hold, click);
    const u = t/1.65;
    const giggle = h*wave(u,.5);
    const heave = h*wave(u,.5,-.17);
    const sway = h*wave(u,1,-.16);
    const spring = (1-hold)*(pulse(click,0,.17,.35)-.64*pulse(click,.26,.43,.61)+.33*pulse(click,.5,.68,1));
    const bar = 12 + y + 1.72*heave - 1.85*spring;
    const swing = 1.13*sway + x;
    laugh(4+swing-1.18*near,12+.64*swing-1.2*hold,
      6-1.5*near+.86*heave+2.8*hold,6+.9*heave+1.4*hold,
      18+1.5*near+.78*heave,18+.8*heave,bar-.85*near,bar+.85*near);
    const waist = 14 + y + .92*giggle;
    const cx = 19+x+.6*sway;
    const upper = 2+.84*near+.66*giggle-.5*hold+.85*spring;
    const lower = 2+.76*near-.66*giggle-.5*hold+.93*spring;
    const top = waist-2-.85*near-.75*giggle+.45*hold-.8*spring;
    const bottom = waist+2+.85*near-.75*giggle-.45*hold+.8*spring;
    set(upperBowl, { d: `M${cx-1.5} ${top-1.5}c1.7 -1 ${upper+1.5} 0 ${upper+1.5} 1.5A${upper} ${waist-top} 0 0 1 ${cx} ${waist}` });
    set(lowerBowl, { d: `M${cx-2} ${bottom+1.5}c2 1.5 ${lower+2} .3 ${lower+2} -1.5A${lower} ${bottom-waist} 0 0 0 ${cx} ${waist}` });
  };
};

export const Heading4: Drawing = root => {
  const march = heading(root);
  const chair = path(root, "");
  const back = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = playing(over, hold, click);
    const u = t/2.1;
    const step = h*wave(u,.5);
    const stride = h*wave(u,.5,-.22);
    const fold = h*(pulse(u%1,.06,.29,.59) - .86*pulse(u%1,.47,.72,1));
    const unfold = (1-hold)*(pulse(click,0,.21,.49)-.46*pulse(click,.35,.54,.77)+.2*pulse(click,.66,.8,1));
    const l = y-2.85*Math.max(0,step)+1.5*hold;
    const r = y+2.85*Math.min(0,step)+1.5*hold;
    march(4+x-1.2*near-stride,12+.55*x+.81*stride-.6*near,
      6+l-1.65*near,6+r-.85*unfold,18+l-hold,18+r-hold,12+l,12+r);
    const side = 21+x+.43*stride;
    const seat = 14+1.7*near+y+1.62*fold+1.7*hold-2.16*unfold;
    const front = side-4-.7*near+.94*fold+1.3*hold-1.14*unfold;
    set(chair, { d: `M${front} ${seat-4-1.4*unfold+.65*hold}V${seat-1}a1 1 0 0 0 1 1H${side}` });
    set(back, { d: `M${side} ${seat-4-.82*near+.5*fold-1.25*unfold}V${seat+4-.55*fold-.34*hold}` });
  };
};

export const Heading5: Drawing = root => {
  const nod = heading(root);
  const cap = path(root, "");
  const belly = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = playing(over, hold, click);
    const u = t/2.4;
    const tip = h*wave(u,1,.08);
    const roll = h*wave(u,1,-.14);
    const bow = h*wave(u,1,-.34);
    const bounce = (1-hold)*(pulse(click,0,.19,.41)-.53*pulse(click,.32,.5,.69)+.24*pulse(click,.58,.74,1));
    const bar = 12+.68*y+1.52*bow+1.52*hold;
    nod(4+x-1.3*near+.85*bow,12+.6*x-.64*roll,
      6-1.45*near+1.4*bow+1.85*hold,6+.98*bow+2.6*hold,
      18+1.2*roll,18-1.2*roll,bar,bar+1.2*near+1.18*tip-2*bounce);
    const brim = 10+y-.52*near-.49*tip-.35*roll+1.32*hold;
    const crown = 17+x+.4*roll;
    const belt = 13+y+.85*hold-.83*roll;
    const round = 2.7+.84*near+.78*roll+.84*bounce;
    const depth = 2.5+.49*near+.61*roll+.9*bounce;
    set(cap, { d: `M${crown} ${belt}V${brim}L${crown+4+.64*near} ${brim-.55*near-.67*tip+.55*hold-.68*bounce}` });
    set(belly, { d: `M${crown} ${belt+2*depth-.3}c.4 .2 .8 .3 1.3 .3c${round*5/9} 0 ${round} ${-.44*depth} ${round} ${-depth}s${-round*4/9} ${-depth} ${-round} ${-depth}h-1.3` });
  };
};
