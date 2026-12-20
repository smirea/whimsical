import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function playing(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .39, 1));
}

// A beat may start in the previous bar or finish in the next.
function beat(t: number, peak: number, rise: number, fall: number) {
  const u = t - peak + rise;
  return pulse(u - Math.floor(u), 0, rise, rise + fall);
}

export const XLineTop: Drawing = root => {
  const beam = part(root, "line");
  const blades = [part(root, "line"), part(root, "line")];
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold, play = playing(over, hold, click);
    const u = t / 1.8;
    const left = beat(u, .18, .23, .14), right = beat(u, .62, .28, .16);
    const hop = free * (pulse(click, 0, .17, .42) + .36 * pulse(click, .42, .57, .84));
    const spring = free * (pulse(click, .03, .28, .56) - .35 * pulse(click, .56, .7, .97));
    const tilt = .56 * x * free + 1.1 * play * (beat(u,.25,.07,.26) - beat(u,.69,.07,.28)) + .9 * hop;
    const height = 4 - 1.42 * hop - play * (beat(u,.26,.08,.24) + beat(u,.7,.08,.26)) + 1.45 * hold;
    set(beam, { x1: 6 - hold, x2: 18 + hold, y1: height - tilt, y2: height + tilt });
    blades.forEach((blade, i) => {
      const s = i ? 1 : -1;
      const knock = play * (i ? right : left);
      const kick = play * beat(u, i ? .82 : .39, .14, .22);
      const lean = x * free * (1.95 - .95 * play);
      const width = 6 + .85 * near * free + 1.7 * hold - 1.6 * knock - 1.35 * spring;
      const shift = free * (.65 * y - .42 * near) * (1 - .8 * play) + .4 * spring;
      const tip = 12 + s * width + lean;
      const rise = 8 + shift + 2.1 * hold - 2.43 * knock + 1.45 * kick - .52 * spring + .6 * s * x * free;
      // Stop the blade at the underside of the sloping beam.
      const contact = height + tilt * (tip - 12) / (6 + hold) + 1.72;
      set(blade, {
        x1: tip, y1: Math.max(rise, contact),
        x2: 12 - s * (width + kick) - .38 * lean, y2: 20 + shift - 2.85 * hold - 2.8 * knock + kick + 1.45 * spring - .9 * s * x * free,
      });
    });
  };
};

export const Binary: Drawing = root => {
  const rows = [0, 1].map(() => ({ zero: part(root, "rect"), one: path(root, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold, play = playing(over, hold, click);
    rows.forEach(({ zero, one }, i) => {
      const s = i ? 1 : -1, u = t / 2 - .5 * i;
      const tall = play * beat(u,.13,.19,.17);
      const gulp = play * beat(u,.34,.18,.24);
      const stomp = play * (beat(u,.39,.09,.16) - beat(u,.27,.2,.12));
      const leap = free * (pulse(click,0,.18 + .06 * i,.46) + .28 * pulse(click,.46,.62,.9));
      const wobble = free * (pulse(click,.07,.32,.51) - .7 * pulse(click,.51,.66,.92));
      const hop = play * beat(u,.16,.14,.19);
      const cy = 7 + 10 * i + .68 * y * free + .94 * hold - .76 * hop + .53 * s * play;
      const w = 4 + free * (.97 * near + .4 * s * x) + 1.55 * gulp - .84 * tall + 1.25 * wobble + .65 * hold;
      const h = 6 + 1.65 * tall - 1.38 * gulp - 1.75 * hold - 1.3 * wobble;
      set(zero, { x: 12 + s * (4 + .35 * near * free + .63 * gulp) - w/2 + .8 * x * free,
        y: cy - h/2 - .16 * tall + .68 * gulp, width: w, height: h, rx: w/2 });
      const cx = 12 - s * 4 + .8 * x * free;
      const foot = cy + 3 + 1.23 * stomp - 2.1 * leap - .94 * hold;
      const stand = play * beat(u,.25,.115,.19);
      const top = cy - 3 + .53 * stomp - .93 * stand - 1.25 * leap + 1.12 * hold;
      set(one, { d: `M${cx-2-.62*stand} ${top}h${2+.62*stand}V${foot}M${cx-2-.55*stomp} ${foot}h${4+1.1*stomp}` });
    });
  };
};

export const Brackets: Drawing = root => {
  const ends = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold, play = playing(over, hold, click), u = t / 2.4;
    ends.forEach((end, i) => {
      const s = i ? 1 : -1;
      const step = play * (beat(u,.35+.21*i,.32,.27) + .34 * beat(u,.72+.09*i,.13,.18));
      const curl = play * beat(u,.47+.14*i,.22,.26);
      const fling = free * (pulse(click,0,.21,.48) - .4 * pulse(click,.48,.62,.9));
      const shake = free * wave(click, .27, .5*i) * pulse(click,.12,.39,.97);
      const lean = free * (1.36 * near + .84 * s * x) * (1 - .69 * play);
      const retreat = play * beat(u,.87+.06*i,.15,.16);
      const reach = 1.74 * step + 2.38 * hold - 2 * fling - 1.52 * retreat;
      const shuffle = play * beat(u,.18+.21*i,.13,.14);
      const top = 3 + .95 * y * free + 1.15 * curl + hold - .83 * shuffle;
      const low = 21 + .55 * y * free - .55 * step - hold - 1.63 * shuffle;
      const a = 4 + reach + lean - .75 * retreat;
      const b = 4 + reach - .35 * lean + .82 * retreat + .88 * shuffle;
      const length = 4 + .62 * curl - .67 * retreat + .57 * shake - .4 * hold;
      set(end, { d: `M${a+length} ${top+1.65*curl+shake} Q${a+2} ${top} ${a+1} ${top}a1 1 0 0 0-1 1L${b} ${low-1}a1 1 0 0 0 1 1Q${b+2} ${low} ${b+length} ${low-1.6*curl-shake}` });
      pose(end, { sx: -s, sy: 1, x: .37 * x * free });
    });
  };
};

export const Clapperboard: Drawing = root => {
  const arm = part(root, "g");
  path(arm, "M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z");
  const stripes = [path(arm, "m6.18 5.276 3.1 3.899"), path(arm, "m12.296 3.464 3.02 3.956")];
  const slate = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold, play = playing(over, hold, click), u = t/2.1;
    const rise = beat(u,.31,.36,.2);
    const clap = beat(u,.53,.11,.13) + .69 * beat(u,.78,.09,.17);
    const bounce = beat(u,.62,.09,.16) + .55 * beat(u,.87,.09,.15);
    const fly = free * (pulse(click,0,.21,.54) - .55 * pulse(click,.54,.68,.96));
    const jump = free * (pulse(click,.15,.42,.67) + .38 * pulse(click,.67,.78,1));
    const crack = free * (6.2 * near - 2.5 * y) * (1 - play);
    const angle = crack + play * (12 * rise - 16.2 * clap + 4 * bounce) + 7 * fly - 16.2 * hold;
    const hinge = 11 + .31 * Math.max(angle,0) + 2.65 * hold + 1.05 * play * clap - 1.58 * play * bounce - 1.28 * jump;
    const base = 21 + .6 * play * rise - 1.7 * play * bounce - 1.55 * jump + .55 * hold;
    pose(root, { x: 1.08 * x * free, y: .55 * y * free });
    pose(arm, { cx: 3, cy: 11, turn: -angle, y: hinge - 11 });
    stripes.forEach((stripe,i) => {
      const slide = play * (1.85 * beat(u,.38+.04*i,.23,.14) - 1.32 * beat(u,.6+.04*i,.09,.29)) + fly - .85 * hold;
      pose(stripe, { x: slide, y: -.294 * slide });
    });
    set(slate, { d: `M3 ${hinge}h18V${base-2}a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z` });
  };
};

export const Command: Drawing = root => {
  const lace = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold, play = playing(over, hold, click), u = t / 2;
    const burst = free * (pulse(click,0,.19,.43) - .46 * pulse(click,.43,.57,.77) + .23 * pulse(click,.77,.85,1));
    const twist = play * wave(u,.25,-.08);
    const a = 3 + .43 * twist - .66 * hold - .34 * burst;
    // Every loop shares both tangents with the central square.
    const radius = (i: number, dx: number, dy: number) => {
      const pull = beat(u,.1+.25*i,.15,.13), bloom = beat(u,.21+.25*i,.11,.18);
      const reach = (.33 * near + .58 * (dx*x + dy*y)) * free * (1 - .78 * play - .62 * Math.max(0, burst));
      return 3 + reach + play * ((i === 3 ? 1.28 : .68) * bloom - .85 * pull) - .48 * hold + 1.05 * burst;
    };
    const tl = radius(0,-1,-1), tr = radius(1,1,-1), br = radius(2,1,1), bl = radius(3,-1,1);
    const l = 12-a, r = 12+a;
    set(lace, { d: `M${r} ${l-tr}V${r+br}a${br} ${br} 0 1 0 ${br} ${-br}H${l-bl}a${bl} ${bl} 0 1 0 ${bl} ${bl}V${l-tl}a${tl} ${tl} 0 1 0 ${-tl} ${tl}H${r+tr}a${tr} ${tr} 0 1 0 ${-tr} ${-tr}` });
    pose(lace, { x: .55*x*free, y: .55*y*free, turn: 8*twist + 8*hold - 9*burst });
  };
};

export const Currency: Drawing = root => {
  const coin = part(root, "ellipse", { cx: 12, cy: 12 });
  const rays = [0,1,2,3].map(() => part(root, "line"));
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1-hold, play = playing(over,hold,click), u = t/1.8;
    const flick = free * pulse(click,0,.17,.4);
    const rock = free * (pulse(click,.04,.28,.48) - .72*pulse(click,.48,.62,.81) + .3*pulse(click,.81,.88,1));
    const tip = play * (beat(u,.24,.28,.22) + .76*beat(u,.73,.27,.23));
    const rx = 8 - 4.55*tip - 2.1*rock + .65*hold, ry = 8 - 3.55*hold + .6*rock;
    set(coin, { rx, ry });
    pose(root, { x: .88*x*free + 1.4*play*wave(u,1), y: .88*y*free, turn: 18*play*wave(u,1,-.12) + 13*rock });
    rays.forEach((ray,i) => {
      const dx = i%2 ? 1 : -1, dy = i<2 ? -1 : 1;
      const fan = play * wave(u,1,-.09) * dx * dy;
      const theta = Math.PI/4 + .3 * fan + .12 * rock;
      const a = dx * Math.cos(theta), b = dy * Math.sin(theta);
      const length = 4.73 + free*(.76*near + .93*(dx*x+dy*y))*(1 - .75*play) + 1.28*fan - 2.06*hold + 1.36*flick;
      set(ray, { x1: 12+a*rx, y1: 12+b*ry, x2: 12+a*(rx+length), y2: 12+b*(ry+length) });
    });
  };
};

export const Drum: Drawing = root => {
  const sticks = [part(root, "line"), part(root, "line")];
  const skin = path(root, ""), shell = path(root, "");
  const staves = [part(root, "line"), part(root, "line"), part(root, "line")];
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1-hold, play = playing(over,hold,click), u = t/1.6;
    const boom = free * (pulse(click,.06,.31,.54) - .5*pulse(click,.54,.67,.86));
    const lift = free * (pulse(click,0,.19,.44) + .39*pulse(click,.44,.59,.88));
    const hit = (v: number) => beat(v,.12,.085,.11) + beat(v,.56,.11,.12);
    const left = hit(u), right = hit(u-.2);
    const dip = play * (left+right);
    const rebound = play * (hit(u-.105)+hit(u-.305));
    const shake = play * (hit(u-.064)+hit(u-.264));
    const rim = 9 + 1.25*dip - 1.02*rebound + 1.09*hold - .58*boom;
    const base = 17 + .8*shake - .66*rebound - .63*hold - .45*boom;
    const front = 5 + .52*dip + .36*rebound + .82*boom;
    const back = 5 - .98*dip - 1.16*hold + .35*boom;
    pose(root, { x: .76*x*free, y: .72*y*free, turn: 3.3*play*(left-right) });
    set(skin, { d: `M2 ${rim}a10 ${back} 0 0 1 20 0a10 ${front} 0 0 1-20 0Z` });
    set(shell, { d: `M2 ${rim}V${base}a10 5 0 0 0 20 0V${rim}` });
    staves.forEach((stave,i) => {
      const at = 7 + i*5, arc = i===1 ? 1 : .87;
      set(stave, { x1: at, y1: rim + front*arc, x2: at + 1.05*play*(hit(u-.064)-hit(u-.264)) + (i-1)*boom, y2: base + 5*arc });
    });
    sticks.forEach((stick,i) => {
      const s = i ? 1 : -1;
      const strike = play*(i ? right : left);
      const cock = play*(beat(u-.2*i,.985,.21,.135) + beat(u-.2*i,.425,.2,.135));
      const high = free*(1.9*near + 1.31*s*x - .48*y)*(1-play-.84*lift) + 3.62*cock + 3.44*lift;
      set(stick, {
        x1: 12+s*(10-1.38*strike-1.25*hold-.075*high), y1: 2 + 2.14*strike + 2.6*hold - .21*high,
        x2: 12+s*(2 + .19*high + .65*strike), y2: 10 - high + 3.31*strike + 3.17*hold,
      });
    });
  };
};

export const Guitar: Drawing = root => {
  const string = path(root, "");
  const head = path(root, "M20.1 2.3a1 1 0 0 0-1.4 0l-1.114 1.114A2 2 0 0 0 17 4.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 17.828 7h1.344a2 2 0 0 0 1.414-.586L21.7 5.3a1 1 0 0 0 0-1.4z");
  const bridge = path(root, "m6 16 2 2");
  const body = path(root, "M8.23 9.85A3 3 0 0 1 11 8a5 5 0 0 1 5 5 3 3 0 0 1-1.85 2.77l-.92.38A2 2 0 0 0 12 18a4 4 0 0 1-4 4 6 6 0 0 1-6-6 4 4 0 0 1 4-4 2 2 0 0 0 1.85-1.23z");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1-hold, play = playing(over,hold,click), u = t/2.2;
    const phrase = beat(u,.11,.16,.23) + .74*beat(u,.43,.12,.16) + beat(u,.73,.15,.21);
    const echo = play*(beat(u,.2,.14,.21) + .7*beat(u,.5,.11,.14) + beat(u,.82,.13,.22));
    const twang = free * pulse(click,0,.16,.85) * wave(click,.29,-.22);
    const shiver = free * pulse(click,.09,.32,.98) * wave(click,.35,.11);
    const bend = 2.48*play*wave(u,.125)*(.53+.47*phrase) + 2.84*hold - 3*twang;
    const turn = free*(7.5*(x+y) - 5*near) + play*(17*phrase-6) + 8*shiver + 9*hold;
    const dx = free*(.86*x + .31*near), dy = free*(.86*y - .31*near);
    const angle = turn*Math.PI/180;
    const endX = 11.9 + 4.514*(Math.cos(angle)+Math.sin(angle)) + dx;
    const endY = 12.1 + 4.514*(Math.sin(angle)-Math.cos(angle)) + dy;
    pose(head, { cx: 11.9, cy: 12.1, x: dx, y: dy, turn });
    set(string, { d: `M11.9 12.1Q${(11.9+endX)/2+bend} ${(12.1+endY)/2+bend} ${endX} ${endY}` });
    const swell = .135*echo - .054*play + .1*shiver - .08*hold;
    pose(body, { cx: 9, cy: 15, sx: 1+swell, sy: 1+swell, turn: 5.6*shiver - 7*echo + 6*x*free, x: .48*x*free, y: .52*y*free });
    const tap = play * beat(u*3,.83,.25,.28) + .68*shiver + .6*near*free*(1-play);
    pose(bridge, { cx: 7, cy: 17, x: .97*tap + .5*hold, y: -.97*tap - .5*hold, turn: 18*tap });
  };
};

export const Hd: Drawing = root => {
  const h = path(root, ""), d = path(root, "");
  const frame = part(root, "rect", { rx: 2 });
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1-hold, play = playing(over,hold,click), u = t/1.9;
    const snap = free * (pulse(click,0,.19,.42) - .42*pulse(click,.42,.56,.75));
    const flex = free * (pulse(click,.07,.32,.59) - .43*pulse(click,.59,.73,.97));
    const focus = play * wave(u,.5);
    const swell = play * (beat(u,.23,.16,.23) + .76*beat(u,.74,.17,.18));
    const snug = play * (beat(u,.42,.19,.19) + beat(u,.94,.17,.2));
    const squint = free * .46*near + .34*snug + .96*hold - 1.39*snap;
    const half = 3 - squint;
    const bar = 1.29*focus + free*.44*y*(1-.7*play);
    const w = 4 + 1.39*swell + .38*snap;
    const r = Math.min(2.5 + .68*swell,half);
    set(h, { d: `M6 ${12-half}v${2*half}M10 ${12-half}v${2*half}M6 ${12+bar}h4` });
    set(d, { d: `M14 ${12.5-half}a.5 .5 0 0 1 .5-.5H${14+w-r}a${r} ${r} 0 0 1 ${r} ${r}v${2*(half-r)}a${r} ${r} 0 0 1 ${-r} ${r}H14.5a.5 .5 0 0 1-.5-.5Z` });
    const gaze = free*(1-.6*play);
    for (const letter of [h,d]) pose(letter, { x: .7*x*gaze - .47*swell, y: .62*y*gaze, turn: 4.7*x*gaze });
    const margin = .66*snug + .44*hold - .43*flex;
    const height = 7 + .53*near*free + .72*swell - 1.38*snug - 1.43*hold + .98*flex;
    set(frame, { x: 2+margin, y: 12-height, width: 20-2*margin, height: 2*height });
    pose(root, { x: .52*x*free, y: .53*y*free, turn: 3.27*focus - 3.4*flex });
  };
};

export const Kanban: Drawing = root => {
  const cords = [path(root, ""), path(root, ""), path(root, "")];
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1-hold, play = playing(over,hold,click), u = t/2.2;
    const reach = play*(beat(u,.32,.39,.16) - .31*beat(u,.5,.13,.2) + .42*beat(u,.76,.14,.15));
    const dip = play*(beat(u,.53,.21,.18) - beat(u,.76,.18,.22));
    const swing = play*wave(u,1,.41);
    const recoil = free*(pulse(click,0,.17,.38) - .57*pulse(click,.38,.51,.7) + .23*pulse(click,.7,.81,1));
    cords.forEach((cord,i) => {
      const left = i===0, middle = i===1;
      const jangle = free*wave(click,.48,left ? -.32 : -.07)*pulse(click,0,.28,.98);
      const restY = left ? 17 : middle ? 11 : 21;
      const pull = left ? 1.37*swing - 1.65*jangle : middle ? 8.23*reach - 4.65*recoil : 1.47*dip - 2.46*jangle;
      const gaze = free * (1-.72*play);
      const drift = (2.56*x + (1-i)*.83*near)*gaze;
      const sway = left ? 3.56*swing : middle ? 1.45*play*wave(u,1,.34) : 2.62*play*wave(u,1,.27);
      const end = restY + pull + (left ? 4 : middle ? 7.68 : 1.4)*hold + (1.34*y + (middle ? 1.52 : -.68)*near)*gaze;
      const at = 5 + i*7;
      const offset = drift + sway + (middle ? 0 : 2.15*jangle);
      set(cord, { d: `M${at} ${3+.7*y*gaze}Q${at+.25*offset} ${(3+end)/2} ${at+offset} ${end}` });
    });
  };
};
