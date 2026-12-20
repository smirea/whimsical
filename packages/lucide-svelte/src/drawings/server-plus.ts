import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const ServerPlus: Drawing = root => {
  const upper = path(root, "");
  const lower = path(root, "");
  const cross = part(root, "g");
  const across = path(cross, "");
  const down = path(cross, "");
  const topLamp = path(root, "M6 6h.01");
  const bottomLamp = path(root, "M6 18h.01");

  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const hop = free * (pulse(click, 0, .17, .42) + .38 * pulse(click, .4, .54, .8));
    const slide = free * (pulse(click, .03, .26, .49) - .28 * pulse(click, .47, .6, .85));
    const work = over * (carryHover(hold, click) + free*ramp(click, .32, .84));
    const beat = work * wave(t, 1);
    const drawer = work * (.5 + .5 * wave(t, 2, -.18));
    const dx = .65 * x;
    const dy = .65 * y + .57*beat;
    const out = 2.65 * drawer * (1-slide) + 1.95 * slide;
    const arm = 3 + .45 * near + .65 * beat - 1.15 * hold + .3 * hop;
    const lift = 2.18 * hop + .72 * beat;
    const retreat = 1.45 * near + .7 * beat + .6 * hop;
    const inset = 1.5 * hold;
    const tuck = 1.52*near + .43*beat + .35*hop;
    // The open ends make room for the cross even at the top of its jump.
    set(upper, { d: `M${12.5-retreat} 10H4a2 2 0 0 1-2-2V${4+inset}a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2V${6-tuck+.38*hold}` });
    set(lower, { d: `M22 ${18+tuck-1.15*hold}V${20-inset}a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v${-4+inset}a2 2 0 0 1 2-2H${12.5-retreat+.52*out}` });
    pose(upper, { x: dx, y: dy });
    pose(lower, { x: dx - out, y: dy });
    pose(cross, { cx: 19, x: dx + .55*x + .52*near - 1.22*hop, y: dy + .4*y - lift, turn: -7*near + 5*x + 5*beat - 3*hop });
    set(across, { d: `M${19-arm} 12h${2*arm}` });
    set(down, { d: `M19 ${12-arm}v${2*arm}` });
    pose(topLamp, { cx: 6, cy: 6, x: dx, y: dy + inset/2, sx: 1 + .32*beat - .51*work*pulse(t%2, .2, .37, .54) });
    pose(bottomLamp, { cx: 6, cy: 18, x: dx-out, y: dy - inset/2, sx: 1 - .27*work*pulse(t%2, .75, .9, 1.1) + .35*slide });
  };
};

export const ShelvingUnit: Drawing = root => {
  const frame = part(root, "g");
  path(frame, "M20 22V2M4 2v20");
  const rail = path(frame, "");
  const decks = [12, 20].map(level => ({ level, plank: path(frame, ""), box: path(frame, "") }));

  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const sway = over * free * wave(t, 2.2, .07);
    const rock = free * (pulse(click, 0, .18, .4) - .6*pulse(click, .35, .52, .84));
    pose(frame, { cy: 20, x: .35*x, y: .78*y + .68*over*free*wave(t, 1.1, .09), turn: 4*x + 5.8*sway - 3*rock });
    const jump = (delay: number) => free * (pulse(click, delay, .16+delay, .35+delay) + .39*pulse(click, .35+delay, .45+delay, .61+delay));
    const little = jump(0);
    const heavy = jump(.11);
    set(rail, { d: `M4 4Q12 ${4-2.5*little-1.8*heavy} 20 4` });
    for (const { level, plank, box } of decks) {
      const top = level === 12;
      const delay = top ? 0 : .11;
      const lift = top ? little : heavy;
      const glide = over * free * (.5 + .5*wave(t, 2.2, -.25-delay));
      const center = (top ? 10 : 14) + (top ? 1 : -1) * (4.35*glide + near*(1-glide) + 2*hold)
        + (top ? 1.55*x : .45*x)*(1-glide)*free;
      const sag = (top ? 1.8 : 2.3)*hold - (top ? 1.1*heavy : 0);
      // Match the quadratic shelf at both feet, including a half press mid-slide.
      const foot = (px: number) => level + sag*(1-((px-12)/8)**2) - 2.24*lift;
      set(plank, { d: `M4 ${level}Q12 ${level+2*sag} 20 ${level}` });
      set(box, { d: `M${center+2} ${foot(center+2)}V${foot(center)-3+.48*lift}a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1V${foot(center-2)}` });
    }
  };
};

export const ShieldArrowRightEnter: Drawing = root => {
  const rim = path(root, "");
  const arrow = part(root, "g");
  path(arrow, "M4 12h8M9 15l3-3-3-3");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1-hold;
    const u = t/1.9%1;
    const entry = free * (pulse(click, 0, .2, .57) + .26*pulse(click, .56, .68, .9));
    const loop = over * (carryHover(hold, click) + free*ramp(click, .37, .9));
    const knock = loop * (1.9*pulse(u, 0, .15, .32) + 3.5*pulse(u, .24, .43, .85));
    const bow = loop * (.5 + .5*wave(t, 1.9, -.32)) + free*pulse(click, .05, .28, .61);
    const gap = 1.35*bow + .64*entry;
    set(rim, { d: `M4 ${8-gap}V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C8.439 20.824 5.61 ${19.072+gap*.45} 4.5 ${16.013+gap}` });
    pose(rim, { x: .8*x + 1.08*bow, y: .75*y + 1.08*bow, turn: free*(4*x-3*near) - 8*bow, sy: 1-.12*bow+.08*hold });
    pose(arrow, { x: .8*x + 1.65*near*free + knock + 2.93*entry - 1.55*hold, y: 1.05*y + .45*loop*wave(t, .95), turn: 6*y - 4*knock/3.5 });
  };
};

export const SignalHigh: Drawing = root => {
  const choir = part(root, "g");
  const dot = path(choir, "M2 20h.01");
  const singers = [7, 12, 17].map(left => path(choir, `M${left} 20`));
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1-hold;
    const leap = free * (pulse(click, 0, .17, .41) + .36*pulse(click, .4, .55, .79));
    const sing = over * free * (1 - .8*leap);
    const high = .5 + .5*wave(t, 1.85, -.27);
    const trill = high*wave(t, 1.85/5);
    const breath = .5 + .5*wave(t, 1.85, .16);
    pose(choir, { x: .9*x + .54*near + .78*sing*wave(t, 1.85, -.08), y: .86*y - 3.4*leap + .7*hold - 1.1*sing*breath });
    pose(dot, { cx: 2, cy: 20, sx: 1 + .66*sing*breath + .33*leap - .19*hold });
    singers.forEach((bar, i) => {
      const voice = i===2 ? high*3.8 + .82*trill : (2.2+i*.72)*(.5+.5*wave(t, 1.85, .03-i*.15));
      const echo = i===2 ? free * pulse(click, .24, .41, .64) : 0;
      const length = (i+1)*(4-1.48*hold+.46*leap) + near*[.22,.85,2.35][i]*free + voice*sing + 1.8*echo;
      set(bar, { d: `M${7+i*5} 20l${(i+1)*.55*x} ${-length}` });
    });
  };
};

export const SignalLow: Drawing = root => {
  const dot = path(root, "M2 20h.01");
  const fiddle = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1-hold;
    const pop = free * (pulse(click, 0, .15, .4) + .38*pulse(click, .37, .53, .77));
    const blink = free * pulse(click, .14, .28, .45);
    const hum = over * free * (.5 + .5*wave(t, 1, .15));
    const peek = over * free * (1-.88*pop) * (2.5*pulse(t%2, 0, .4, .87) + 3.9*pulse(t%2, .85, 1.44, 2));
    const step = 1.2*x + .72*near;
    const bottom = 20 + y;
    pose(dot, { cx: 2, cy: 20, x: step, y: y - .9*hum, sx: 1 + .66*hum + .23*near - .62*blink });
    const length = 4 + 1.6*near*free + peek - 1.78*hold + 3.3*pop;
    set(fiddle, { d: `M${7+step} ${bottom-.58*peek-2.3*pop}l${.7*x+.28*peek} ${-length}` });
  };
};

export const SignalMedium: Drawing = root => {
  const dot = path(root, "M2 20h.01");
  const middle = path(root, "");
  const bank = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1-hold;
    const u = t/1.75%1;
    const stream = over*free;
    const drift = .7*near + 1.1*x + .64*stream*wave(t, 1.75, .16);
    const water = 20 + .9*y - .95*near*free + .8*hold;
    const skip = (delay: number) => free * (pulse(click, delay, delay+.14, delay+.38) + .34*pulse(click, delay+.35, delay+.47, delay+.67));
    const step = (delay: number) => stream * (2.3*pulse(u, delay, delay+.13, delay+.29) - 1.26*pulse(u, delay+.26, delay+.37, delay+.55));
    const first = skip(.23);
    const second = skip(.105);
    const last = skip(0);
    // The far stone can sink only until its crown is one step above the middle.
    const midY = water - 1.35*near*free*(1-.82*over) + step(.21)-3.15*second;
    const bankY = Math.min(water + 1.18*step(.44) - 4.4*last, midY + 2.1*free);
    pose(dot, { cx: 2, cy: 20, x: drift + .66*first, y: water-20 + step(0) - 3.25*first, sx: 1+.35*first+.22*near });
    set(middle, { d: `M${7+drift+.7*second} ${midY}v${-4+1.25*hold}` });
    set(bank, { d: `M${12+drift+.85*last} ${bankY}v${-8+2.6*hold}` });
  };
};

export const SignalZero: Drawing = root => {
  const ember = path(root, "M2 20h.01");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1-hold;
    const flare = free * free * (pulse(click, 0, .17, .45) + .42*pulse(click, .42, .57, .89));
    const glow = over * (carryHover(hold, click) + free*ramp(click, .35, .88));
    const heat = .5 + .5*wave(t, 2.1, .12);
    const flick = pulse(t%2.1, .84, 1.13, 1.37) - .38*pulse(t%2.1, 1.32, 1.46, 1.83);
    const size = 1 + .55*near*free - .16*hold + glow*(1.16*heat-.33) + 1.62*flare;
    pose(ember, {
      cx: 2, cy: 20, sx: size,
      x: 1.4*x + .38*near + glow*(.67 + 1.65*flick + .76*heat + .97*wave(t, 1.05, -.18)) + 3.15*flare,
      y: 1.42*y - .27*near*free - glow*(.53 + 1.85*heat+.68*flick) - 4.75*flare,
    });
  };
};

export const SirenOff: Drawing = root => {
  const bell = part(root, "g");
  const clapper = path(bell, "");
  const brow = path(bell, "M12.707 7.05a5 5 0 0 1 4.243 4.243");
  path(bell, "M17 17v1H7a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2");
  const crown = path(bell, "");
  const glint = path(bell, "");
  const sides = path(bell, "");
  const scarf = path(bell, "");
  const shoulder = path(bell, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1-hold;
    const snap = free * (pulse(click, 0, .16, .36) - .56*pulse(click, .33, .49, .74));
    const doze = over * (carryHover(hold, click) + free*ramp(click, .27, .79));
    const breath = doze * wave(t, 2.25);
    const twitch = doze * wave(t, .75, .17);
    const drop = 1.68*hold - 1.52*breath + .42*near - 1.31*snap;
    const tug = .72*near + .8*doze*wave(t, 2.25, -.15) - 1.28*hold + .66*snap;
    pose(bell, { x: .8*x, y: .7*y + .78*doze*wave(t, 2.25, .25), turn: 4*x - 4*breath + 3*snap });
    pose(brow, { y: drop });
    set(shoulder, { d: `M7 18V${12+drop}a5 5 0 0 1 1.464-3.536` });
    // Keep the scarf pinned at both cut edges as the dome slumps.
    const slope = 1-drop/8.536;
    set(scarf, { d: `M${2-tug} ${17-(15+tug)*slope}L${22+tug} ${17+(5+tug)*slope}` });
    set(clapper, { d: `M12 ${17-5*slope}V18` });
    set(crown, { d: `M12 ${2+drop-.69*twitch}V${3+drop}` });
    set(glint, { d: `M${18.5+.37*twitch} ${4.5+drop-.37*twitch}L18 ${5+drop}` });
    set(sides, { d: `M${2+.74*twitch} ${12+drop}H3M21 ${12+drop}h${1+.72*twitch}` });
  };
};

export const SkipBack: Drawing = root => {
  const page = path(root, "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z");
  const spine = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1-hold;
    const flip = free * (pulse(click, 0, .17, .39) + .36*pulse(click, .37, .5, .8));
    const u = t/1.8%1;
    const read = over * (carryHover(hold, click) + free*ramp(click, .36, .9));
    const bump = read * (pulse(u, 0, .17, .39) + .62*pulse(u, .45, .59, .78));
    const rebound = read * (.94*pulse(u, .24, .37, .55) + .61*pulse(u, .67, .82, 1));
    const curl = read*wave(t, 1.8, .07);
    const bend = 1.8*hold + 1.48*bump - .95*rebound - 1.45*flip;
    const left = 3 + .72*x - .41*near;
    set(spine, { d: `M${left} ${20+.8*y}q${-2*bend} -8 0-16` });
    pose(page, {
      cx: 7, x: left-3 - .62*near - bend + .84*rebound + 1.63*flip,
      y: 1.05*y - .73*curl + .58*hold,
      turn: -4*near + 5*y + 5.9*curl - 4.8*flip + 4*hold,
      sx: 1 + .1*hold - .09*flip, sy: 1 - .15*hold + .055*rebound,
    });
  };
};

export const SkipForward: Drawing = root => {
  const hurdle = path(root, "");
  const runner = path(root, "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z");
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1-hold;
    const jump = free * (pulse(click, 0, .18, .46) + .36*pulse(click, .42, .56, .83));
    const loop = over * (carryHover(hold, click) + free*ramp(click, .39, .91));
    const u = t/2%1;
    const vault = loop*pulse(u, .03, .27, .51) + jump;
    const hop = loop*pulse(u, .23, .4, .61) + free*pulse(click, .1, .29, .52);
    const strut = loop * (pulse(u, .5, .61, .73) + .78*pulse(u, .72, .84, 1));
    const land = loop * pulse(u, .39, .5, .61);
    const crouch = .13*near*(1-vault) + .15*hold + .09*land;
    const side = .81*x;
    const top = 4 + .82*y - 2.7*hop - 1.72*hold;
    set(hurdle, { d: `M${21+side+1.42*vault} ${top}v${16+3*hold-.85*hop}` });
    pose(runner, {
      cx: 10, x: side - .6*near + 2.64*vault - .93*hold + .81*strut,
      y: .82*y + 8*crouch - 3.1*vault - 1.6*strut,
      turn: 5*y - 14*vault + 7*land - 7*strut + 4*loop*wave(t, 2),
      sx: 1-.11*hold, sy: 1-crouch-.08*vault,
    });
  };
};
