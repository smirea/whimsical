import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const Broom: Drawing = root => {
  const handle = path(root, "M13.5 10.5 22 2");
  const skirt = part(root, "g");
  const straw = path(skirt, "");
  const split = path(skirt, "");
  const band = path(skirt, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const dance = over * (carryHover(hold, click) + free * ramp(click, .39, 1));
    const sweep = dance * wave(t, 1.05);
    const lift = dance * (.5 + .5 * wave(t, 2.1, -.42)) ** 5;
    const kick = free * (pulse(click, 0, .17, .42) - .42 * pulse(click, .32, .53, .87));
    const lag = free * wave(click, .47, -.28) * pulse(click, 0, .32, .99);
    pose(root, { x: .67*x - 1.3*sweep - 1.4*kick - 3.8*hold, y: .5*y - 1.7*lift + 2*hold });
    pose(handle, { cx: 13.5, cy: 10.5, turn: -14*near + 5*x + 4*y + 16*dance*wave(t, 1.05, -.105) + 19*lag + 4*hold });
    // Draw across and down the straw from the handle joint, keeping the pen round.
    pose(skirt, { cx: 0, cy: 0, x: 13.5, y: 10.5, turn: 45 + 8*near*free + 23*sweep - 26*lift + 30*kick - 45*hold });
    const width = 1 + .38*hold, height = 1 - .29*hold;
    const shoulder = 3.235*width, corner = 5.495*width, hem = 4.527*width;
    const top = 1.49*height, base = 10.059*height, floor = 11.314*height;
    const cap = `${2*width} ${2*height}`;
    set(straw, { d: `M${shoulder} ${top}A${cap} 0 0 0 ${1.301*width} 0H${-1.301*width}A${cap} 0 0 0 ${-shoulder} ${top}L${-corner} ${base}A${width} ${height} 0 0 0 ${-hem} ${floor}H${hem}A${width} ${height} 0 0 0 ${corner} ${base}Z` });
    set(split, { d: `M${-.707*width} ${floor}V${8.485*height}` });
    const line = 4.243 - dance*wave(t, .525, -.15) - 1.02*kick;
    const span = (3.235 + .264*(line - 1.49))*width;
    set(band, { d: `M${-span} ${line*height}H${span}` });
  };
};

export const Bubbles: Drawing = root => {
  const big = part(root, "ellipse");
  const glint = path(root, "");
  const middle = part(root, "ellipse");
  const small = part(root, "ellipse");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const drift = over * (carryHover(hold, click) + free*ramp(click, .42, 1));
    const spring = free * (pulse(click, 0, .2, .46) - .43*pulse(click, .4, .62, .97));
    const wobble = .14*drift*wave(t, 1.2) - .16*free*pulse(click, .08, .34, .64);
    pose(root, { x: .57*x, y: .6*y });
    const cx = 7.5 + .19*near + 1.13*drift*wave(t, 2.4) + .76*hold;
    const cy = 16.5 + .72*near + .82*drift*wave(t, 1.2, -.23) - .55*hold;
    const width = 1 + .1*near + wobble + .08*hold, height = 1 + .1*near - wobble - .42*hold;
    set(big, { cx, cy, rx: 5.5*width, ry: 5.5*height });
    // The glint travels on a smaller ellipse concentric with the skin.
    const angle = (-42*near + 91*drift*wave(t, 2.4, -.14) + 90*spring)*Math.PI/180;
    const point = (a: number) => `${cx + 1.5*width*Math.cos(a)} ${cy + 1.5*height*Math.sin(a)}`;
    set(glint, { d: `M${point(angle - 1.91)}A${1.5*width} ${1.5*height} 0 0 1 ${point(angle)}` });
    set(middle, { cx: 18.5 + .8*near + 1.16*drift*wave(t, 1.2, .18) + 1.65*spring - .83*hold,
      cy: 8.5 - 1.43*near + 1.88*drift*wave(t, 2.4, -.18) - 1.45*spring + 2.5*hold, rx: 3.5 + .35*hold, ry: 3.5 - 1.015*hold });
    set(small, { cx: 7.5 + 1.11*near + 1.94*drift*wave(t, 2.4, -.32) - 3.55*spring - 1.7*hold,
      cy: 4.5 - 1.32*near + 1.19*drift*wave(t, 2.4, -.37) - .77*spring + 3.7*hold, rx: 2.5 + .45*hold, ry: 2.5 - .725*hold });
  };
};

export const Bus: Drawing = root => {
  const body = part(root, "g");
  const posts = [8, 15].map(cx => path(body, `M${cx} 6v6`));
  path(body, "M2 12h19.6");
  path(body, "M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2s-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3");
  path(body, "M9 18h5");
  const wheels = [7, 16].map(cx => part(root, "circle", { cx, cy: 18, r: 2 }));
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const drive = over * (carryHover(hold, click) + free*ramp(click, .35, 1));
    const run = drive*wave(t, 1.8);
    const bump = drive*wave(t, .9, -.18);
    const jump = free*(pulse(click, 0, .21, .45) - .42*pulse(click, .38, .56, .83));
    pose(root, { x: .8*x + 1.65*run, y: .55*y + .68*near - 1.65*jump + .55*hold - .7*bump,
      turn: 6.4*near + 2*y + 3.8*drive*wave(t, .9, .04) - 6*jump - 5*hold });
    pose(body, { cy: 18, sx: 1, sy: 1 - .09*near - .2*hold + .094*bump + .22*jump });
    posts.forEach((post, i) => set(post, { d: `M${8 + i*7 - .82*near + 1.48*drive*wave(t, 1.8, -.18) + 2*jump} 6L${8+i*7} 12` }));
    wheels.forEach((wheel, i) => {
      const rattle = free*pulse(click, .08, .36, .93)*wave(click, .28, .3*i);
      pose(wheel, { cx: 7 + 9*i, cy: 18, x: .7*drive*wave(t, 1.8, .21) + .5*rattle,
        y: .56*drive*wave(t, .9, .13*i) + .9*rattle, sx: 1 + .11*hold, sy: 1 - .16*hold + .14*rattle });
    });
  };
};

export const Cake: Drawing = root => {
  const sponge = part(root, "g");
  path(sponge, "M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8");
  const icing = path(sponge, "");
  path(sponge, "M2 21h20");
  const candles = [7,12,17].map(cx => ({ cx, wick: path(root, ""), light: path(root, `M${cx} 4h.01`) }));
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const whisper = over*(carryHover(hold, click) + free*ramp(click, .38, 1));
    const leap = free*pulse(click, 0, .19, .46);
    const shimmy = free*pulse(click, .12, .38, .93);
    const dip = 1.05*hold + .42*near + .82*whisper*wave(t, 1.65, .12) - .85*leap;
    pose(root, { x: .72*x, y: .54*y, turn: -3*near + 1.8*x });
    pose(sponge, { cy: 21, sx: 1 + .08*hold, sy: 1 - dip/10 });
    let d = "M4 16";
    for (let i = 0; i < 4; i++) {
      const ripple = 1.22*whisper*wave(t, .825, -.19*i) + 1.4*shimmy*wave(click, .43, -.095*i);
      d += `S${4.5 + 4*i} ${15 + 2*(i%2) + ripple} ${6 + 4*i} ${15 + 2*(i%2) + ripple}`;
    }
    set(icing, { d: d + "S20 16 20 16" });
    candles.forEach(({ cx, wick, light }, i) => {
      const flare = whisper*wave(t, 1.65, -.25*i);
      const sway = 1.65*near + .65*x + 1.9*whisper*wave(t, 1.65, -.067*i) - 1.28*hold - 2.2*leap;
      const top = 8 + dip + 1.58*hold - .74*leap;
      set(wick, { d: `M${cx} ${11+dip}L${cx + .58*sway} ${top}` });
      pose(light, { cx, cy: 4, x: sway, y: top - 8 - .94*flare - 1.48*leap + .78*shimmy*wave(click, .43, -.11*i),
        sx: 1 + .14*flare, sy: 1 + .46*flare + .5*leap });
    });
  };
};

export const Calculator: Drawing = root => {
  part(root, "rect", { x: 4, y: 2, width: 16, height: 20, rx: 2 });
  const screen = path(root, "M8 6h8");
  const keys = [10,14,18].map((cy, i) => {
    const row = part(root, "g");
    for (const cx of i ? [8,12] : [8,12,16]) path(row, `M${cx} ${cy}h.01`);
    return row;
  });
  const tallKey = path(root, "M16 14v4");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const count = over*(carryHover(hold, click) + free*ramp(click, .42, 1));
    const read = free*(pulse(click, 0, .18, .43) + .46*pulse(click, .48, .62, .9));
    const lean = count*wave(t, 2.25);
    pose(root, { x: .65*x + .65*lean, y: .54*y + .52*near + .47*count*wave(t, .75), turn: -5*near + 2*x + 4*lean + 5*hold + 9*read });
    pose(screen, { cy: 6, x: .32*x + .32*lean, y: -.44*near + .39*count*wave(t, .75, .14),
      sx: 1 - .46*near + .58*count*(.5 + .5*wave(t, .75, -.23)) + .61*read, sy: 1 });
    keys.forEach((row, i) => {
      const beat = (.5 + .5*wave(t, 2.25, .1 - i/3))**4;
      const tap = count*beat*(.5 + .5*wave(t, .375, -.15));
      const pop = free*pulse(click, .05*i, .19+.07*i, .47+.1*i);
      pose(row, { cy: 10+4*i, y: 1.05*hold + .93*tap - .81*pop, sx: 1, sy: 1 - .4*hold - .45*tap + .42*pop });
    });
    pose(tallKey, { cy: 18, y: hold + .8*count*wave(t, .75, -.14) - .65*read,
      sx: 1, sy: 1 - .44*hold - .35*count*(.5+.5*wave(t, .75, -.19)) + .13*read });
  };
};

export const Can: Drawing = root => {
  const tin = part(root, "g");
  path(tin, "M21 10.5a9 2.5 0 0 1-18 0v8a9 2.5 0 0 0 18 0z");
  const rim = path(tin, "");
  const label = path(tin, "M9 16.858a31 31 0 0 0 6 0");
  const lid = path(tin, "M21 10.5A9 2.5 25.32 0 0 4.59 3.47 9 2.5 25.32 0 0 21 10.5");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const hum = over*(carryHover(hold, click) + free*ramp(click, .43, 1));
    const pop = free*(pulse(click, 0, .17, .42) + .54*pulse(click, .39, .56, .9));
    const flap = hum*wave(t, .95);
    const juice = hum*wave(t, 1.9, -.16) + free*pulse(click, .12, .31, .84)*wave(click, .44, -.02);
    const open = 9*near*free - 2*y*free + 12*flap - 7*hum + 14*pop - 23.19*hold;
    pose(root, { x: .75*x + .67*juice, y: .65*y + .68*near + .6*flap + pop, turn: -5*near + 2*x + 4.7*juice + 5*hold });
    pose(tin, { cy: 21, sx: 1 + .06*hold, sy: 1 - .24*hold + .045*hum*wave(t, .95, -.18) });
    pose(lid, { cx: 21, cy: 10.5, turn: open });
    const reach = 6.527 + .27*open;
    set(rim, { d: `M3 10.5a9 2.5 0 0 1 ${reach} ${-2.5*Math.sqrt(1-(1-reach/9)**2)}`, opacity: 1-hold });
    pose(label, { cy: 17, turn: 11*juice, x: 2.7*juice, y: .47*flap - .56*free*pulse(click, .14, .36, .59) });
  };
};

export const Candy: Drawing = root => {
  const top = path(root, "M16 7V3a1 1 0 0 1 1.707-.707 2.5 2.5 0 0 0 2.152.717 1 1 0 0 1 1.131 1.131 2.5 2.5 0 0 0 .717 2.152A1 1 0 0 1 21 8h-4");
  path(root, "M16.536 7.465a5 5 0 0 0-7.072 0l-2 2a5 5 0 0 0 0 7.07 5 5 0 0 0 7.072 0l2-2a5 5 0 0 0 0-7.07");
  const bottom = path(root, "M8 17v4a1 1 0 0 1-1.707.707 2.5 2.5 0 0 0-2.152-.717 1 1 0 0 1-1.131-1.131 2.5 2.5 0 0 0-.717-2.152A1 1 0 0 1 3 16h4");
  const stripes = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const wrap = over*(carryHover(hold, click) + free*ramp(click, .38, 1));
    const snap = free*(pulse(click, 0, .2, .45) - .32*pulse(click, .37, .51, .8));
    const roll = wrap*wave(t, 2, -.14);
    pose(root, { x: .68*x + .77*roll, y: .6*y, turn: 12*near + 4*x + 15*roll - 25*snap - 16*hold });
    [top,bottom].forEach((ear, i) => {
      const twist = wrap*wave(t, 1, -.12*i);
      const pinch = .31*hold + .13*twist - .15*snap;
      pose(ear, { cx: i ? 7.5 : 16.5, cy: i ? 16.5 : 7.5,
        turn: (i ? 1 : -1)*(19*twist + 18*snap + 14*hold + (i ? 0 : 24*near)), sx: 1 - pinch, sy: 1 - .77*pinch });
    });
    const slip = .97*wrap*wave(t, 2, -.26) + 1.09*free*pulse(click, .07, .35, .93)*wave(click, .38);
    stripes.forEach((stripe, i) => {
      const cx = 10 + 4*i + slip;
      set(stripe, { d: `M${cx} ${11-Math.sqrt(25-(cx-13)**2)}V${13+Math.sqrt(25-(cx-11)**2)}` });
    });
  };
};

export const Cannabis: Drawing = root => {
  const stem = path(root, "");
  const leaf = path(root, "");
  // Each pair of curves shares a tip. Leave the notches between fingers anchored.
  const blades = [
    [5.5,12, 2.5,13.5, 2,15, 5.5,16.5, 8,16, 8,16],
    [6.5,17.5, 6,19.5, 6,21, 8.5,21, 10.5,19.5, 12,18],
    [13.5,19.5, 15.5,21, 18,21, 18,19.5, 17.5,17.5, 16,16],
    [16,16, 18.5,16.5, 22,15, 21.5,13.5, 18.5,12, 17,12],
    [18.5,11, 21,8, 21,6, 18.5,6, 15.5,7.5, 14,9],
    [14,6.5, 13.5,4, 12,2, 10.5,4, 10,6.5, 10,9],
    [8.5,7.5, 5.5,6, 3,6, 3,8, 5.5,11, 7,12],
  ];
  const order = [3,5,6,4,2,0,1];
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const breath = over*(carryHover(hold, click) + free*ramp(click, .42, 1));
    const spread = free*pulse(click, 0, .18, .53);
    const sway = breath*wave(t, 2.52);
    pose(root, { x: .66*x + .84*breath*wave(t, 1.26, .1), y: .48*y + .7*near + .72*breath*wave(t, 1.26, -.15), turn: -5*near + 2.8*x + 7*sway, sx: 1 - .22*hold + .09*spread, sy: 1 });
    set(stem, { d: `M${12 - 1.9*sway - .9*x} 22L12 18` });
    let d = "M7 12";
    blades.forEach(([a,b,c,e,u,v,f,g,h,j,k,l], i) => {
      const phase = order[i]/7;
      const fan = breath*wave(t, 2.52, .19-phase);
      const curl = breath*wave(t, 1.26, -.06-phase) + free*wave(click, .32, -phase)*pulse(click, .15, .38, .98);
      const side = (u-12)/10;
      const dx = side*(1.45*fan + spread - 1.46*hold) + 1.35*curl + (i === 5 ? x : 0);
      const dy = i === 5 ? -1.75*near + fan + .71*hold : 1.58*fan + .76*curl - (v === 21 ? 1.18 : 2.23)*hold + .86*spread;
      d += `C${a} ${b} ${c+.68*dx} ${e+.7*dy} ${u+dx} ${v+dy} ${f+.68*dx} ${g+.7*dy} ${h} ${j} ${k} ${l}`;
    });
    set(leaf, { d });
  };
};

export const Caravan: Drawing = root => {
  const house = part(root, "g");
  const cabin = path(house, "");
  const windowPane = path(house, "");
  const door = path(house, "");
  const hitch = path(house, "");
  part(root, "circle", { cx: 8, cy: 19, r: 2 });
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const act = over*(carryHover(hold, click) + free*ramp(click, .35, 1));
    const rock = act*wave(t, 2.2);
    const bow = free*(pulse(click, 0, .18, .41) - .49*pulse(click, .32, .54, .86));
    const release = free*pulse(click, 0, .29, .82);
    const flap = act*wave(t, 1.1, -.04) + release*wave(click, .48, -.23);
    const wink = act*(.5 + .5*wave(t, 2.2, -.18))**12;
    pose(root, { x: .74*x + .95*rock, y: .46*y + .48*hold });
    pose(house, { cx: 8, cy: 19, turn: 7*near + 2*y - 12*rock - 16*bow - 6*hold });
    const height = 1 - .24*hold + .073*flap;
    const sill = 19 - 10*height;
    set(cabin, { d: `M18 19V${sill}a4 ${4*height} 0 0 0 -4 ${-4*height}H6a4 ${4*height} 0 0 0 -4 ${4*height}V${19 - 2*height}a2 ${2*height} 0 0 0 2 ${2*height}h2` });
    const lid = height*(1 - .88*wink);
    set(windowPane, { d: `M2 ${19 - 8*height - 2*lid}h3a1 ${lid} 0 0 1 1 ${lid}v${2*lid}a1 ${lid} 0 0 1 -1 ${lid}H2` });
    // The left jamb stays hinged to the axle. The right jamb stops at x=14.
    const width = 4 - 3.7*hold - .6*(act + release - flap);
    const radius = width/4;
    set(door, { d: `M10 19V${sill + 1}a${radius} 1 0 0 1 ${radius} -1h${width/2}a${radius} 1 0 0 1 ${radius} 1V19` });
    const lower = 1.22*near + .57*y + 1.47*act*wave(t, 1.1, -.22) - 2.34*bow;
    set(hitch, { d: `M22 ${17+lower}v1q0 1-1 1L18 19H10` });
  };
};

export const Carrot: Drawing = root => {
  const rootSkin = path(root, "");
  const nick = path(root, "");
  const right = path(root, "M15 9q4 4 7 0-3-4-7 0");
  const left = path(root, "M15 9q4-4 0-7-4 3 0 7");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const squirm = over*(carryHover(hold, click) + free*ramp(click, .39, 1));
    const spring = free*(pulse(click, 0, .18, .42) - .42*pulse(click, .32, .52, .86));
    const tremor = free*wave(click, .34)*pulse(click, .1, .36, .97);
    const wag = squirm*wave(t, .775, -.16);
    const bend = squirm*wave(t, .775) + tremor;
    pose(root, { x: .56*x + .65*near - 2.2*hold - .95*spring, y: .54*y - .72*near + 2.2*hold + .92*spring,
      turn: 6*near + 3*x + 6*squirm*wave(t, 1.55) });
    [left,right].forEach((ear, i) => {
      const s = i ? -1 : 1;
      pose(ear, { cx: 15, cy: 9, turn: s*(7*near - 16*spring - 35*hold) + 21*wag + 5*y,
        sx: 1 + .09*near - .23*hold + .22*spring, sy: 1 + .09*near - .19*hold + .22*spring });
    });
    const tip = 2.8*bend;
    const belly = -1.42*wag;
    set(rootSkin, { d: `M15 16a1 1 0 0 0-7-7Q${4+belly} ${13+belly} ${2.013+tip} ${21.385+tip}a.5.5 0 0 0 .602.602Q${11+belly} ${20+belly} 15 16l-3-3` });
    // Follow a point on the first quadratic as the skin ripples.
    const u = .357 + .093*wag;
    const shift = 2*u*(1-u)*belly + u*u*tip;
    set(nick, { d: `M${8-8*u+2.013*u*u+shift} ${9+8*u+4.385*u*u+shift}l2.58 2.58` });
  };
};
