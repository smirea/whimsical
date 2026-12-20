import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function hover(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const Fullscreen: Drawing = root => {
  const corners = [
    path(root, "M3 7V5a2 2 0 0 1 2-2h2"),
    path(root, "M17 3h2a2 2 0 0 1 2 2v2"),
    path(root, "M21 17v2a2 2 0 0 1-2 2h-2"),
    path(root, "M7 21H5a2 2 0 0 1-2-2v-2"),
  ];
  const slide = part(root, "rect", { rx: 1 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = hover(over, hold, click);
    const pop = (1 - hold) * (pulse(click, 0, .17, .46) + .35 * pulse(click, .41, .62, .91));
    const spread = near * (1 - hold) + h * (1.45 * wave(t, 1.92) - .65) + 1.55 * pop - 2 * hold;
    const height = .72 * spread + .75 * h * wave(t, .96, -.17);
    set(slide, { x: 7 - spread + .7*x, y: 8 - height + .7*y, width: 10 + 2*spread, height: 8 + 2*height });
    corners.forEach((corner, i) => {
      const step = h * wave(t, 1.92, .12 - i/4);
      const back = .73 * spread + .78 * step + .55 * h - .6 * hold;
      pose(corner, { x: .62*x + (i === 0 || i === 3 ? -back : back),
        y: .62*y + (i < 2 ? -back : back), turn: step * 4, cx: i === 0 || i === 3 ? 3 : 21, cy: i < 2 ? 3 : 21 });
    });
  };
};

export const Gpu: Drawing = root => {
  const plate = path(root, "");
  path(root, "M2 21V3");
  const foot = path(root, "M7 17v3a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1v-3");
  const left = part(root, "circle", { cx: 8 });
  const right = part(root, "circle", { cx: 16 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = hover(over, hold, click);
    const fire = (1 - hold) * (pulse(click, 0, .16, .48) + .4 * pulse(click, .45, .63, .93));
    const catchUp = (1 - hold) * pulse(click, .06, .27, .64);
    const ring = h * wave(t, .84);
    const second = h * wave(t, .84, -.29);
    const rattle = h * wave(t, .42, -.12);
    const up = near * (1 - hold);
    const heat = .38*up + .27*fire + .22*rattle;
    set(plate, { d: `M2 ${17+heat}h18a2 2 0 0 0 2-2V${7-heat}a2 2 0 0 0-2-2H2` });
    set(left, { r: 2 + .82*up - .38*h + .51*ring + .12*fire - .1*hold,
      cx: 8 - .21*up, cy: 11 - .36*up - .38*second + 1.25*hold });
    set(right, { r: 2 + .44*h + .51*second + .94*catchUp - .1*hold,
      cx: 16 + .21*up, cy: 11 + .57*ring + 1.25*hold - .42*catchUp });
    pose(root, { x: .6*x + .32*rattle, y: .63*y - .25*up + 1.1*hold - .85*fire + .52*h*wave(t, 1.68),
      turn: 3*x + 3.8*rattle + 4*(fire-catchUp) });
    pose(foot, { x: 1.4*h*wave(t, 1.68, -.12) + 2.7*catchUp - 1.2*fire - hold, y: heat });
  };
};

export const Highlighter: Drawing = root => {
  const tip = path(root, "");
  const barrel = path(root, "m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = hover(over, hold, click);
    const lift = (1 - hold) * (pulse(click, 0, .16, .47) + .32 * pulse(click, .46, .63, .91));
    const flick = (1 - hold) * pulse(click, .08, .29, .64);
    const drag = h * wave(t, 1.06, -.18);
    const follow = h * wave(t, 1.06, -.32);
    const dip = near * (1 - hold) + h * wave(t, 1.06, .04);
    const tilt = 7*dip + 4*x - 16*lift + 12*flick + 8*follow - 8*hold;
    const a = tilt * Math.PI / 180;
    // The two ends of the nib stay on the rotating barrel seam.
    const dx = 3 * (Math.cos(a) - Math.sin(a));
    const dy = 3 * (Math.cos(a) + Math.sin(a));
    const left = 3 + 2.5*drag - 1.65*follow - 1.45*hold + .7*x;
    const base = 20 + 1.33*dip - 3.4*lift - 1.6*hold + .75*y;
    set(tip, { d: `M${12-dx} ${14-dy}L${left} ${base-3+1.7*hold}V${base}H${12+1.9*drag-1.6*follow+hold}L${12+dx} ${14+dy}` });
    pose(barrel, { turn: tilt, cy: 14 });
    pose(root, { x: .8*x + 1.65*follow - .55*lift, y: .55*y + 2.6*hold - 1.35*lift + .55*h*wave(t, 2.12) });
  };
};

export const Import: Drawing = root => {
  const arrow = path(root, "");
  const tray = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = hover(over, hold, click);
    const hit = (1 - hold) * pulse(click, 0, .145, .36);
    const bounce = (1 - hold) * (pulse(click, .14, .34, .6) - .35*pulse(click, .54, .7, .94));
    const plunge = h * wave(t, .79, -.16);
    const shaft = h * wave(t, .79, -.3);
    const load = near * (1 - hold) + 2.6*hold + 1.55*hit;
    const point = 15 + load + 2.1*plunge - 1.2*h - 3.1*bounce;
    const floor = Math.max(point + 3.24, 19 + .73*load + .85*shaft - 1.25*bounce);
    const top = 5 - 1.65*shaft + .86*h*wave(t, 1.58) + 1.45*hold - 2*bounce;
    const wide = 4 + 1.65*hold + .8*hit + .7*plunge;
    const wing = 4 - hold - .6*plunge;
    // The lips open to admit the shoulders on the way down.
    const lip = 4 - Math.max(0, top + 3.5 - (point - wing))*.89;
    set(arrow, { d: `M12 ${3+1.55*shaft+2.5*hold+hit-1.5*bounce}V${point}m${-wide} ${-wing}l${wide} ${wing} ${wide} ${-wing}` });
    set(tray, { d: `M${4+lip} ${top}H4a2 2 0 0 0-2 2V${floor-2}a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V${top+2}a2 2 0 0 0-2-2h${-lip}` });
    pose(root, { x: .75*x, y: .7*y + .42*near - .62*bounce, turn: 3*x + 2*h*wave(t, 1.58, -.3) });
  };
};

export const Lambda: Drawing = root => {
  const stride = path(root, "M19 18a2 2 0 0 1-2 2c-4.87-.003-5.052-16-10-16a2 2 0 0 0-2 2");
  const kick = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = hover(over, hold, click);
    const skip = (1 - hold) * (pulse(click, 0, .16, .5) + .36*pulse(click, .46, .62, .94));
    const toe = (1 - hold) * pulse(click, .08, .3, .7);
    const step = h * wave(t, 1.76);
    const flick = h * wave(t, 1.76, -.2);
    const nod = h * wave(t, .88, -.22);
    const reach = near * (1 - hold);
    const shear = .28*step + .21*toe - .25*hold + .06*x;
    const stretch = 1 + .108*nod - .16*hold - .09*toe;
    set(stride, { transform: `matrix(1 0 ${shear} ${stretch} ${-10*shear} ${10-10*stretch})` });
    const out = 2.15*reach + 3.27*flick - 2*h - 3.25*hold + 2.1*skip;
    const high = 1.65*reach + 2.82*flick - 1.42*step + 4.2*skip + hold;
    set(kick, { d: `M11.38 10L${5-out} ${20-high+.42*h}` });
    pose(root, { x: .92*x + .8*step + skip, y: .65*y + 1.4*hold - .86*nod - 1.12*skip, turn: 4*x - 3*reach });
  };
};

export const Letters: Drawing = root => {
  const a = path(root, "M15 8H9M8 10l3.453-7.648a.6.6 0 0 1 1.094 0L16 10");
  const b = path(root, "M3 18h4a2 2 0 0 1 0 4H3.5a.5.5 0 0 1-.5-.5v-7a.5.5 0 0 1 .5-.5H6a2 2 0 0 1 0 4");
  const c = path(root, "M21 15.354a4 4 0 1 0 0 5.292");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = hover(over, hold, click);
    const hop = (1 - hold) * (pulse(click, 0, .17, .5) + .38*pulse(click, .47, .64, .92));
    const bump = (1 - hold) * pulse(click, .1, .33, .69);
    const sway = h * wave(t, 1.84);
    const step = h * wave(t, .92, -.15);
    const lean = 12*near*(1-hold) + 7*x + 18*sway - 11*h - 21*hop;
    pose(a, { x: 1.55*x + 2.2*sway, y: -.8*near + 1.85*hold - 1.9*hop - .46*step + .34*y,
      turn: lean, cy: 6, sy: 1 - .17*hold });
    const shuffle = .93*step + .95*bump - .8*hold;
    const jostle = h * wave(t, .92, .105) + bump - .6*hop;
    pose(b, { x: shuffle + .58*x, y: .54*y + .68*jostle + .35*hold, cx: 6, cy: 18, turn: 9*step - 8*bump });
    pose(c, { x: -shuffle + .58*x, y: .54*y - .68*jostle + .35*hold, cx: 18, cy: 18, turn: -13*step + 11*bump });
  };
};

export const Ligature: Drawing = root => {
  const tall = part(root, "g");
  const hat = path(tall, "");
  const short = path(root, "");
  const left = path(root, "M6 20h4");
  const right = path(root, "M14 20h4");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = hover(over, hold, click);
    const rise = (1 - hold) * (pulse(click, 0, .17, .5) + .3*pulse(click, .46, .62, .88));
    const tap = (1 - hold) * pulse(click, .12, .31, .55);
    const answer = (1 - hold) * pulse(click, .31, .49, .76);
    const bow = h * wave(t, 1.96);
    const up = h * wave(t, 1.96, -.29);
    const shoes = h * wave(t, .98, -.18);
    const reach = near * (1-hold);
    const lx = .62*shoes + .85*tap;
    const rx = -.62*shoes - .85*answer;
    const ly = -.75*h*wave(t, .98) - 1.55*tap;
    const ry = .75*h*wave(t, .98) - 1.55*answer;
    const dip = 1.45*bow + 1.25*hold - 2.25*rise;
    const lean = 1.55*reach + 1.95*bow - 1.3*h + 1.95*hold + .7*x;
    // Skew the hat and its crossbar together about the dancing shoe.
    const slope = -lean/12;
    set(tall, { transform: `matrix(1 0 ${slope} 1 ${lx-slope*(20+ly)} 0)` });
    set(hat, { d: `M8 ${20+ly}V${8+dip}a4 4 0 0 1 7.464-2M6 ${12+.65*dip}h4` });
    const top = 12 - 1.65*up - 1.1*rise + hold;
    const crossEnd = 10 + lx + slope*(12+.65*dip-20-ly);
    const brim = Math.max(crossEnd + 3.15, 14+.55*x-.7*hold+1.12*bow);
    set(short, { d: `M${brim} ${top}h2L${16+rx} ${20+ry}` });
    pose(left, { x: lx, y: ly });
    pose(right, { x: rx, y: ry });
    pose(root, { x: .65*x, y: .6*y - .55*reach + .45*up });
  };
};

export const Lighthouse: Drawing = root => {
  const tower = part(root, "g");
  path(tower, "M12 3V2M7 22l2-11V6a3 3 0 0 1 6 0v5l2 11M5.5 22h13M8 11h8M8 7h8");
  const stripes = path(tower, "");
  const beams = [1, -1].flatMap(side => [-1, 0, 1].map(row => ({ ray: path(root, ""), side, row })));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = hover(over, hold, click);
    const burst = (1 - hold) * (pulse(click, 0, .16, .48) + .4*pulse(click, .43, .63, .94));
    const bob = (1 - hold) * pulse(click, .1, .32, .69);
    const roll = h * wave(t, .76, -.22);
    const shift = 1.3*roll - .85*bob + .55*hold;
    const edge = (level: number) => 3 + (level - 11)*2/11;
    const low = 16.865 + shift;
    const high = 12.697 + .68*shift;
    const mid = 16.875 + shift;
    set(stripes, { d: `M${12+edge(low)} ${low}L7 22M${12-edge(mid)} ${mid}L${12+edge(high)} ${high}` });
    pose(tower, { sy: 1 - .12*hold + .04*roll + .055*burst, cy: 22 });
    for (const { ray, side, row } of beams) {
      const time = (t + 2.28 - .095*(row+1) - (side < 0 ? .17 : 0)) % 2.28;
      const flash = h * (pulse(time, 0, .3, .85) + pulse(time, .85, 1.18, 1.72) + pulse(time, 1.72, 1.91, 2.17));
      const reach = row < 0 ? near*(1-hold) - h : 0;
      const inner = 9 + (row === 0 ? 0 : .005) - 1.05*hold - 1.23*flash - .56*reach - .95*burst;
      const outer = 10 - 1.25*hold + 1.9*flash + 1.9*reach + 1.98*burst;
      const dx = side*(row ? .866 : 1);
      const dy = row*.5;
      const level = 9 + 1.45*hold - .55*roll - .7*burst;
      set(ray, { d: `M${12+dx*inner} ${level+dy*inner}L${12+dx*outer} ${level+dy*outer}` });
    }
    pose(root, { x: .55*x, y: .6*y, turn: 3*x + 3*h*wave(t, 2.28) });
  };
};

export const Magnet: Drawing = root => {
  const shoe = path(root, "");
  const upper = path(root, "");
  const lower = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = hover(over, hold, click);
    const snap = (1 - hold) * (pulse(click, 0, .15, .47) + .35*pulse(click, .44, .61, .91));
    const jump = (1 - hold) * pulse(click, .07, .27, .64);
    const tug = h * wave(t, .82);
    const lag = h * wave(t, .82, -.21);
    const twist = h * wave(t, 1.64);
    const extension = 1.24*near*(1-hold) - 1.12*h + 1.85*tug + 1.05*snap - 1.05*hold;
    const pinch = .48*hold - .62*snap - .38*lag;
    const ax = -extension + pinch - .69*twist;
    const ay = extension + pinch + .69*twist;
    const bx = -extension - pinch + .69*twist;
    const by = extension - pinch - .69*twist;
    const flex = .9*lag - .86*hold + .82*jump;
    set(shoe, { d: `M${2.352+ax} ${10.648+ay}a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0L${12.381+flex} ${8.619-flex}a1 1 0 1 1 3 3L${9.352+bx} ${17.648+by}a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0L${19.717+flex} ${15.281-flex}A1 1 0 0 0 ${8.716+flex} ${4.282-flex}Z` });
    // Interpolate along each edge so the bands stay flush even when the tips converge.
    const band = (node: SVGPathElement, start: number, dx: number, dy: number, beat: number) => {
      const u = .416 + .15*beat + .23*jump - .13*snap;
      const mx = start + (1-u)*dx + u*flex + (u-.416)*6.36;
      const my = start + 3 + (1-u)*dy - u*flex - (u-.416)*6.36;
      set(node, { d: `M${mx} ${my}l4 4` });
    };
    band(upper, 5, ax, ay, lag);
    band(lower, 12, bx, by, h*wave(t, .82, -.37));
    pose(root, { x: .72*x + .66*snap, y: .72*y - .66*snap, turn: -4*(x+y) + 5.5*twist });
  };
};

export const Microchip: Drawing = root => {
  part(root, "rect", { x: 6, y: 2, width: 12, height: 20, rx: 2 });
  const lines = [7, 12, 17].map(y => path(root, `M10 ${y}h4`));
  const pins = [-1, 1].flatMap(side => [0, 1, 2].map(row => ({ pin: path(root, ""), side, row })));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = hover(over, hold, click);
    const stamp = (1 - hold) * (pulse(click, 0, .15, .46) + .42*pulse(click, .43, .59, .89));
    const tick = (1 - hold) * pulse(click, .09, .28, .65);
    const reach = near*(1-hold);
    for (const { pin, side, row } of pins) {
      const time = (t + 1.62 - .27*(row + (side > 0 ? 3 : 0))) % 1.62;
      const tap = h * pulse(time, 0, .2, .62);
      const raise = h * pulse(time, .17, .38, .71);
      const lead = row === 0 && side < 0 ? reach-h : 0;
      const length = 2 + 2.55*tap + 1.94*lead - .63*hold + 2.26*stamp;
      set(pin, { d: `M${12+side*6} ${6+6*row}l${side*length} ${1.4*tap-2*raise-1.25*lead+1.05*stamp}` });
    }
    lines.forEach((line, i) => {
      const beat = h * wave(t, .81, -i/3 - .16);
      pose(line, { x: .35*x + .89*beat - tick, y: .47*beat + .7*hold, turn: 14*beat - 13*tick, cy: 7+i*5 });
    });
    pose(root, { x: .64*x + .64*h*wave(t, 1.62), y: .6*y + .8*hold - .72*stamp,
      turn: 4.8*reach + 2.5*x - 4.8*h + 5*h*wave(t, 1.62, -.27), sy: 1 - .09*hold });
  };
};
