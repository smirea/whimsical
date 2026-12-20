import { carryHover, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function beats(over: number, hold: number, click: number) {
  const free = 1 - hold;
  return {
    approach: (1-over)*free,
    loop: over * (carryHover(hold, click) + free * ramp(click, .4, 1)),
    kick: free * (pulse(click, 0, .19, .45) - .38 * pulse(click, .34, .55, .88)),
    echo: free * (pulse(click, .08, .31, .56) - .35 * pulse(click, .48, .69, 1)),
  };
}

export const Birdhouse: Drawing = root => {
  const post = path(root, "");
  const walls = path(root, "");
  const roof = path(root, "");
  const door = part(root, "circle");
  return ({ near, x, y, over, t, click, hold }) => {
    const { loop, kick, echo } = beats(over, hold, click);
    const bend = 1.25*x + loop*1.55*wave(t, 2.1, -.14) - .75*echo;
    const floor = 18 + hold - .6*echo + .35*y;
    const flap = loop*wave(t, 1.05);
    const tip = (1-hold)*(1.55*near + .7*x + .45*y) + 2.35*flap - 2.1*kick;
    const rise = 2.15*hold - 1.65*kick - .8*loop*wave(t, 1.05, -.14);
    const top = 12 + bend*1.35;
    set(post, { d: `M12 22Q12 ${floor} ${12+bend} ${floor}` });
    set(roof, { d: `M${top-9} ${8+rise-tip}l7.82 ${-5.615+tip}a2 2 0 0 1 2.36 0L${top+9} ${8+rise+tip}` });
    set(walls, { d: `M${top-6.956} ${6.532+rise-.739*tip}L${7+bend-.52*near} ${floor}m${-3+.52*near} 0h16m${-3+.52*near} 0L${top+6.956} ${6.532+rise+.739*tip}` });
    set(door, { cx: top - .13*bend + .15*x, cy: 10 + .55*near + .58*rise + .8*hold - 1.35*echo + .76*loop*wave(t, 1.05, -.28),
      r: 2 + .36*near*(1-hold) + loop*(.21+.39*wave(t, 2.1, -.2)) + .55*echo });
  };
};

export const Blend: Drawing = root => {
  const a = part(root, "ellipse");
  const b = part(root, "ellipse");
  return ({ near, x, y, over, t, hold, click }) => {
    const { loop, kick, echo } = beats(over, hold, click);
    const apart = (3 - .92*near)*(1-hold) + loop*(.35 + .94*wave(t, 2.4)) + 1.62*kick;
    const orbit = loop*1.84*wave(t, 2.4, -.22) + .78*echo;
    for (const s of [1,-1]) {
      const squeeze = loop*(.46-.67*wave(t, 2.4, -.08*s)) + .88*echo*s;
      const radius = 7 + s*1.85*hold + .38*loop*s*wave(t, 1.2);
      set(s === 1 ? a : b, { cx: 12 + .85*x + s*(apart+orbit), cy: 12 + .85*y + s*(orbit-apart),
        rx: radius-squeeze, ry: radius+squeeze });
    }
  };
};

export const Blender: Drawing = root => {
  const base = part(root, "g");
  path(base, "M8 14a2 2 0 0 0-1.963 1.615l-1.018 5.193A1 1 0 0 0 6 22h12a1 1 0 0 0 .981-1.192l-1.018-5.193A2 2 0 0 0 16 14z");
  const button = path(base, "M12 18h.01");
  const jug = part(base, "g");
  const sides = path(jug, "");
  const liquid = path(jug, "");
  const lid = path(jug, "M19 2H5a2 2 0 0 0-2 2v5a2 2 0 0 0 .688 1.5");
  return ({ near, x, y, t, over, hold, click }) => {
    const { approach, loop, kick, echo } = beats(over, hold, click);
    pose(base, { cy: 21, turn: mix(1.65, .55, approach)*x + 4*loop*wave(t, .9, -.19) - 3*echo });
    const lean = mix(1.46, 2.5, approach)*near + .18*x + loop*1.1*wave(t,.45) - .88*kick;
    set(jug, { transform: `translate(${lean} ${3.4*hold+.6*y}) matrix(1 0 ${-lean/14} ${1-(3.4*hold+.6*y)/14} 0 0)` });
    const rattle = loop*wave(t,.45,-.16);
    pose(lid, { cy: 2, y: -1.82*echo, turn: -4*echo + 1.35*rattle });
    set(sides, { d: `M17 ${2-2.17*echo+.12*rattle}L16 14M8.006 14L7 ${2-1.47*echo-.12*rattle}` });
    const tilt = (1-hold)*((1.22+approach)*near + .28*y) + loop*(2.32*wave(t,.9) - 1.07) - 3.85*kick;
    const crest = 1.16*loop*wave(t,.9,-.23) - 1.1*kick;
    set(liquid, { d: `M${7.565+tilt/12} ${8.787+tilt}Q10 ${9.54+tilt} 12 ${8+crest}T${16.56+tilt/12} ${7.25-tilt}` });
    pose(button, { cx:12, cy:18, sx:1 + .65*hold + loop*(.23+.47*wave(t,.45,-.27)) + .62*kick });
  };
};

export const Bluetooth: Drawing = root => {
  const tie = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const { loop, kick, echo } = beats(over, hold, click);
    const knot = 12 + x + 1.22*loop*wave(t,1.75,-.18) - .78*echo;
    const level = 12 + .72*y;
    const spine = loop*1.38*wave(t,1.75,-.09) + .38*x*(1-hold);
    const wing = 5 + 1.18*near - 1.94*hold + 2.4*kick;
    const flutter = loop*2.24*wave(t,1.75);
    const perk = (1-hold)*1.28*near + loop*1.48*wave(t,.875,-.16);
    const tail = 5 - 1.68*hold + 1.9*echo;
    const wag = 2*loop*wave(t,.875,-.32);
    set(tie, { d: `M${knot-tail} ${level-tail+wag} L${knot} ${level} l${wing-flutter} ${5-perk}
      L${knot-spine} ${level+10-1.4*hold} L${knot} ${level} L${knot+spine} ${level-10+1.4*hold}
      L${knot+wing+flutter} ${level-5-perk} L${knot} ${level} l${-tail} ${tail+wag}` });
  };
};

export const Bomb: Drawing = root => {
  const body = part(root, "g");
  part(body, "circle", { cx: 11, cy: 13, r: 9 });
  const cap = part(body, "g");
  path(cap, "M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95");
  const fuse = path(cap, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const { loop, kick, echo } = beats(over, hold, click);
    const gulp = .103*loop*wave(t,2,-.17) + .09*echo;
    pose(body, { cx:11, cy:13, x:.6*x - 1.65*echo, y:.6*y + 1.85*hold + .8*kick - .65*echo,
      sx:1+gulp+.09*hold, sy:1+gulp-.245*hold+.04*near });
    pose(cap, { cx:11, cy:13, turn: -11*near + 5*x + 4*y + 19*loop*wave(t,2,-.09) + 16*hold + 23*echo });
    const wag = 52*loop*wave(t,1) - 111*kick + 49*echo;
    const angle = (-45 + 18*near*(1-hold) + wag)*Math.PI/180;
    const length = 1.5*Math.SQRT2 + 1.16*near + .83*loop*wave(t,.5,-.11) + .58*hold + .67*kick;
    set(fuse, { d: `M20.5 3.5l${length*Math.cos(angle)} ${length*Math.sin(angle)}` });
  };
};

export const Bone: Drawing = root => {
  const shaft = path(root, "");
  const tip = path(root, "M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5");
  const heel = path(root, "M7 14c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5");
  return ({ near, x, y, over, t, hold, click }) => {
    const { loop, kick, echo } = beats(over, hold, click);
    pose(root, { turn: 8*near + 3*x + 26*loop*wave(t,2.5) - 13*kick + 8*echo, x:.56*x, y:.65*y });
    const bow = 4.2*hold - 1.9*kick;
    const swell = loop*wave(t,2.5,-.16);
    const top = 1 + .17*swell - .19*hold + .15*kick;
    const bottom = 1 - .17*swell - .19*hold + .15*echo;
    const twist = -17*near + 5*y + 13*loop*wave(t,1.25,-.09) + 27*kick;
    const rock = 14*loop*wave(t,1.25,-.25) - 25*echo;
    pose(tip, { cx:15.5, cy:8.5, turn: twist, sx:top });
    pose(heel, { cx:8.5, cy:15.5, turn: rock, sx:bottom });
    // Each end of the bowed shaft follows its rotating knuckle.
    const edge = (cx: number, angle: number, size: number, side: number) => {
      const a = angle*Math.PI/180;
      const r = side*size*1.5;
      return `${cx+r*(Math.cos(a)-Math.sin(a))} ${24-cx+r*(Math.cos(a)+Math.sin(a))}`;
    };
    set(shaft, { d: [-1,1].map(side => {
      const mid = 12 + 1.5*side + bow;
      return `M${edge(15.5,twist,top,side)} Q${mid} ${mid} ${edge(8.5,rock,bottom,side)}`;
    }).join("") });
  };
};

export const Bowling: Drawing = root => {
  const ball = part(root, "g");
  path(ball, "M11.09 6.07a8 8 0 1 0 .32 15.81");
  const holes = path(ball, "M10 14h.01M6 13h.01M9 10h.01");
  const pin = part(root, "g");
  path(pin, "M15 5c0 1.5 1 2 1 4s-2 4-2 7c0 3.057 1.11 4.945 1.633 5.666a.85.85 0 0 0 .696.334h3.257a.85.85 0 0 0 .68-.315C20.812 20.98 22 19.084 22 16c0-3-2-5-2-7s1-2.5 1-4a3 3 0 0 0-6 0M16 9h4");
  return ({ near, x, y, over, t, hold, click }) => {
    const { loop, kick, echo } = beats(over, hold, click);
    const roll = loop*wave(t,2.2);
    const away = 1.25*kick - .4*echo;
    const nudge = 2.02*hold;
    const bob = loop*wave(t,1.1,-.1);
    pose(ball, { x: .8*near + .36*x + 1.16*roll - .6*loop + nudge - away, y:.42*y - .7*echo - .94*bob,
      cy:14, cx:10, turn: 2.1*near + 4.2*roll - 8*kick - 5*hold });
    pose(holes, { cx:10, cy:14, turn: 9*near + 27*loop*wave(t,2.2,.14) - 26*echo - 9*hold,
      x:.32*x - .5*near - .52*roll - .58*hold, y:.32*y - .44*hold });
    pose(pin, { cx:18, cy:16, x:.36*x + .34*hold + .46*roll, y:.22*y + .47*bob,
      turn: 3.8*near + loop*(6.4*wave(t,2.2,-.04)+3.6*wave(t,1.1,.06)) + 8*hold - 7*echo });
  };
};

export const Boxes: Drawing = root => {
  const crown = path(root, "");
  const left = path(root, "");
  const right = path(root, "", { transform: "translate(24 0) scale(-1 1)" });
  const joint = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const { approach, loop, kick, echo } = beats(over, hold, click);
    const shift = x + loop*1.68*wave(t,2) - .95*kick + .66*echo;
    const load = 1.88*hold - 1.44*echo - mix(1.1*near-.36*y, 1.85*near+.09*y, approach);
    const shrug = .45*x + loop*1.36*wave(t,2,-.15) + 1.54*kick;
    const bob = .81*loop*wave(t,1,-.16);
    const peak = 12 + shift;
    const mid = 12 + .56*shift;
    const seam = 13.5 + .62*load + bob;
    const lid = 8 + load + bob;
    set(crown, { d: `M${mid-5} ${seam-3-shrug}L${peak-5} ${lid-1.87-.54*shrug}a2 2 0 0 1 .97 -1.71
      L${peak-1.03} ${lid-5.38}a2 2 0 0 1 2.06 0L${peak+4.03} ${lid-3.58+.54*shrug}a2 2 0 0 1 .97 1.71
      L${mid+5} ${seam-3+shrug}L${mid} ${seam}Z
      M${peak-4.74} ${lid-2.85-.54*shrug}L${peak} ${lid}l4.74 ${-2.85+.54*shrug}M${peak} ${lid}L${mid} ${seam}` });
    const bottom = 19 + .25*load;
    set(joint, { d: `M${mid} ${seam}L12 ${bottom}` });
    // Mirror the two outside corners. Their inside edges belong to the same parcel above.
    for (const s of [-1,1]) {
      const inner = 12 - s*.56*shift;
      const lift = s*shrug;
      const outer = 2 + .62*near*approach - .97*hold + .35*lift;
      const top = 14.63 + .85*lift + .24*load;
      const corner = 7 + .42*near*approach - .18*s*shift - .52*hold;
      const rim = 16.5 + .71*lift + .41*load + .54*bob;
      const foot = 21.67 + .54*lift;
      set(s < 0 ? left : right, { d: `M${inner-5} ${seam-3+lift}L${outer+.97} ${top-1.71}a2 2 0 0 0 -.97 1.71
        V${foot-3.8}a2 2 0 0 0 .97 1.71L${corner-1.03} ${foot-.29}a2 2 0 0 0 2.06 0L12 ${bottom}
        M${outer+.26} ${top-.98}L${corner} ${rim}L${inner} ${seam}M${corner} ${rim}V${foot}` });
    }
  };
};

export const Bridge: Drawing = root => {
  const cable = path(root, "");
  const deck = path(root, "");
  const towers = path(root, "");
  const wires = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const { approach, loop, kick, echo } = beats(over, hold, click);
    const skip = loop*wave(t,1.15);
    const sag = mix(1.74*near+.24*y, 2.54*near, approach) + 1.63*hold + 1.98*skip - 4.51*kick;
    const step = loop*wave(t,2.3,-.11);
    const tilt = .74*x + 1.53*step + .8*echo;
    const bow = 2.52*hold + mix(1.02, 1.65, approach)*near + 1.27*loop*wave(t,1.15,-.18) - 1.68*echo;
    const sway = .7*x + .71*loop*wave(t,2.3,-.27);
    pose(root, { x:sway, y:mix(.6, .25, approach)*y });
    set(towers, { d: `M6 20V${4-tilt}M18 20V${4+tilt}` });
    const middle = 10+sag;
    set(cable, { d: `M2 ${11-tilt}l4 -4Q8.25 ${middle-tilt} 12 ${middle}Q15.75 ${middle+tilt} 18 ${7+tilt}l4 4` });
    const ripple = 1.15*loop*wave(t,2.3,-.22) - .66*echo;
    set(deck, { d: `M2 ${16-ripple}Q12 ${16+2*bow} 22 ${16+ripple}` });
    const wire = (s: number) => {
      const at = 12 + 2*s + .57*x + .58*step;
      const u = Math.abs(at-12)/10;
      // Invert the cable's quadratic x coordinate, measured from its lowest point.
      const v = (7.5 - Math.sqrt(56.25-6*Math.abs(at-12)))/3;
      return `M${at} ${middle-(3+sag)*v*v + s*tilt*v*(2-v)}V${16+bow*(1-u*u)+s*ripple*u}`;
    };
    set(wires, { d: wire(-1)+wire(1) });
  };
};

export const Broccoli: Drawing = root => {
  const trunk = path(root, "");
  const crown = path(root, "");
  const left = path(root, "M10 13a3 3 0 0 1-2.121-5.121");
  const right = path(root, "M16.573 14.737A4 4 0 0 1 14 11");
  return ({ near, x, y, over, t, hold, click }) => {
    const { approach, loop, kick, echo } = beats(over, hold, click);
    const wind = 1.14*x + loop*1.65*wave(t,2.1) - .94*echo;
    const foot = -.6*x - .65*y*approach - 1.45*loop*wave(t,2.1,-.12) + .66*kick;
    const low = 3.31*hold - mix(.65*near-.56*y, 1.4*near, approach) - 1.26*kick;
    pose(root, { cx:12, cy:16, x:wind, sy:1-low/14 });
    set(trunk, { d: `M15.606 14.204C12.106 15.704 ${9.707+foot} 18.707 ${6.707+foot-wind} ${21.707+.43*low}a1 1 0 0 1-.707 .293c-2 0-4-2-4-4a1 1 0 0 1 .293-.707Q${5+foot} 14.63 7.64 11.852` });
    const puff = (phase: number) => mix(.54, 1.1, approach)*near + loop*1.23*wave(t,1.05,phase) + .76*kick - .65*hold;
    const a = puff(0), b = puff(-.18), c = puff(-.36), d = puff(-.54);
    set(crown, { d: `M7.14 10.907
      C${4.77-a} 10.38 ${3.41-a} 7.89 ${4.25-a} 5.61
      C${5.1-a} 3.34 7.76 ${2.33-a} 9.896 3.477
      C10.79 ${2.38-b} 12.19 ${1.84-b} 13.58 ${2.04-b}
      C14.98 ${2.25-b} 16.16 3.175 16.7 4.48
      a2 2 0 0 1 2.82 2.82
      C${20.83+c} 7.84 ${21.75+c} 9.02 ${21.958+c} 10.42
      C${22.16+c} 11.81 ${21.62+c} 13.22 20.522 14.105
      C21.33 ${15.61+d} 21.1 ${17.45+d} 19.945 ${18.71+d}
      C18.79 ${19.964+d} 16.97 ${20.35+d} 15.405 ${19.67+d}
      C13.84 ${18.99+d} 12.88 17.395 13.012 15.695` });
    const bob = .58*near*approach + loop*wave(t,1.05,-.24) + echo;
    pose(left, { cx:7.14, cy:10.907, turn: -17*bob, sy:1+.13*a });
    pose(right, { cx:15.606, cy:14.204, turn: 21*bob, sy:1+.13*c });
  };
};
