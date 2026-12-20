import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const LibraryBig: Drawing = root => {
  const ledger = part(root, "g");
  part(ledger, "rect", { x: 3, y: 3, width: 8, height: 18, rx: 1 });
  path(ledger, "M7 3v18");
  const book = path(root, "M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), u = t / 2.1 % 1;
    const push = h * pulse(u, .19, .42, .72);
    const jump = (1 - hold) * (pulse(click, 0, .21, .48) - .32 * pulse(click, .41, .6, .89));
    const rock = h * wave(t, 1.05, -.08);
    const angle = 3.4 * x - 2.8 * near - 3 * rock + 1.8 * h * wave(t, 2.1, .21) + 10 * push + 5 * jump - 2 * hold;
    const sink = .6 * y + 1.6 * hold + .65 * rock - 1.3 * jump;
    pose(ledger, { turn: angle, cx: 11, cy: 21, sy: 1 - sink / 18 });
    // The thin book rides on the moving upper corner of the ledger.
    const a = angle * Math.PI / 180;
    const lift = 15.9 - sink * 15.9 / 18;
    const tip = -8 * near + 2 * y - 10 * hold - 5 * rock + 23 * push + 26 * jump;
    pose(book, { cx: 11.1, cy: 5.1, turn: tip, x: lift * Math.sin(a), y: 15.9 - lift * Math.cos(a) });
  };
};

function queue(root: SVGGElement, end: boolean) {
  const hook = path(root, "");
  const name = path(root, "");
  const middle = path(root, "");
  const far = path(root, "");
  const dir = end ? 1 : -1;
  return (tip: number, level: number, corner: number, short: number, rise: number, step: number, tail: number, glance: number) => {
    const row = 12 + dir * 7, back = 12 - dir * 7;
    const point = row + dir * level;
    set(hook, { d: `M${tip + 3} ${point - 3}l-3 3 3 3M${tip} ${point}H${corner - 2}a2 2 0 0 ${end ? 0 : 1} 2 ${-2 * dir}V${back + dir * tail}` });
    set(name, { d: `M3 ${row + dir * rise}H${short}` });
    set(middle, { d: `M${3 + glance} ${12 - dir * step}h13` });
    set(far, { d: `M${3 - glance} ${back - dir * tail}h13` });
  };
}

export const ListEnd: Drawing = root => {
  const bow = queue(root, true);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t / 2.35 % 1;
    const dip = h * wave(t, 2.35, -.16);
    const tuck = h * pulse(u, .08, .47, .83);
    const shuffle = h * wave(t, 2.35, -.31);
    const recoil = (1 - hold) * (pulse(click, 0, .24, .55) - .35 * pulse(click, .49, .68, .96));
    const tip = 13 - 1.25 * near + .65 * x - 2 * tuck - 2.2 * hold + 1.75 * recoil;
    const level = .45 * near + .52 * y + 1.17 * dip - .65 * hold - .7 * recoil;
    bow(tip, level, 21 + .42 * x + .55 * dip + recoil, tip - 4 + .6 * hold,
      .9 * level - 1.1 * shuffle, 1.05 * near - .55 * y + 1.4 * shuffle + .9 * hold,
      .7 * near + 1.3 * h * wave(t, 2.35, -.42) - recoil, .45 * x + 1.03 * h * wave(t, 1.175, -.08));
  };
};

export const ListRestart: Drawing = root => {
  path(root, "M21 5H3");
  const upper = path(root, ""), lower = path(root, "");
  const curl = path(root, "M12 18a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L11 14M11 10v4h4");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), u = t / 2 % 1;
    const wind = h * wave(t, 2, -.1);
    const unwind = (1 - hold) * (pulse(click, 0, .2, .53) - .3 * pulse(click, .48, .65, .94));
    pose(curl, { cx: 16, cy: 15, turn: -23 * near + 7 * x - 35 * wind - 42 * hold + 44 * unwind,
      x: .36 * x + .98 * near + .25 * wind, y: .55 * y + .6 * h * wave(t, 1, -.15) + .55 * near,
      sx: 1 - .17 * hold + .07 * unwind + .055 * h * wave(t, 2, .15) });
    const print = (node: SVGPathElement, row: number, delay: number) => {
      const erase = h * pulse(u, .02 + delay, .22 + delay, .49 + delay);
      const ink = (1 - hold) * pulse(click, .05 + delay, .27 + delay, .59 + delay);
      const length = 4 - .65 * near - .95 * hold + .55 * h - 1.75 * erase + 1.28 * ink;
      set(node, { d: `M3 ${row + .8 * y + h * wave(t, 1, -delay)}h${length}` });
    };
    print(upper, 12, 0);
    print(lower, 19, .22);
  };
};

export const ListStart: Drawing = root => {
  const seat = queue(root, false);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), u = t / 1.6 % 1;
    const hoist = h * pulse(u, .04, .24, .52);
    const hop = h * pulse(u, .16, .32, .55);
    const settle = h * wave(t, 1.6, -.38);
    const brace = h * pulse(u, .67, .87, 1);
    const shoot = (1 - hold) * (pulse(click, 0, .18, .47) - .26 * pulse(click, .43, .6, .86));
    const tip = 13 - .85 * near - 1.55 * hoist + 1.28 * brace + .65 * x - 2.85 * hold + 1.9 * shoot;
    seat(tip, .72 * near - .5 * y + 1.55 * hoist - .68 * h - 1.1 * hold + .38 * shoot,
      21 + .7 * x + .95 * hoist + 1.15 * shoot, tip - 4 + .7 * hold - .6 * hop,
      -.75 * y + 2.9 * hop - .92 * brace - .7 * hold, .85 * near + 2.35 * h * pulse(u, .21, .4, .66) - .85 * settle - 1.25 * shoot,
      .55 * near + 2.35 * h * pulse(u, .33, .53, .81) - .78 * h * wave(t, 1.6, -.53) - 1.7 * (1 - hold) * pulse(click, .1, .32, .61),
      .65 * x - .42 * settle);
  };
};

export const LockKeyhole: Drawing = root => {
  const shackle = path(root, "");
  part(root, "rect", { x: 3, y: 10, width: 18, height: 12, rx: 2 });
  const eye = part(root, "ellipse", { cx: 12, cy: 16, rx: 1, ry: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const dart = h * Math.tanh(1.18 * wave(t, 1.9) + 1.05 * wave(t, 1.9 / 3, -.07));
    const shrug = h * wave(t, .95, -.14);
    const spring = (1 - hold) * (pulse(click, 0, .19, .46) - .42 * pulse(click, .38, .61, .9));
    const top = 2 + 1.25 * near + .3 * y + 1.4 * hold + 1.85 * shrug - 2.15 * spring;
    const shoulder = 7 + .48 * (top - 2);
    set(shackle, { d: `M7 10V${shoulder}a5 ${shoulder - top} 0 0 1 10 0V10` });
    const gaze = Math.max(near, hold);
    set(eye, { cx: 12 + (1.95 - .48 * h) * x + dart * 2.35, cy: 16 + (1 - .78 * h) * y + .91 * h * wave(t, .95, .1),
      rx: 1 + .94 * gaze - .18 * hold + .58 * spring, ry: 1 + .81 * gaze - .25 * hold + .52 * spring - .19 * shrug });
  };
};

export const MapPinned: Drawing = root => {
  const paper = path(root, "");
  const pin = part(root, "g");
  path(pin, "M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0");
  const ring = part(pin, "circle", { cx: 12, cy: 8, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), u = t / 1.8 % 1;
    const skip = h * (pulse(u, .02, .26, .45) + .8 * pulse(u, .5, .71, .94));
    const land = h * wave(t, .9, .22);
    const leap = (1 - hold) * (pulse(click, 0, .21, .44) + .45 * pulse(click, .48, .64, .87));
    const spread = (1 - hold) * wave(click, .5) * pulse(click, 0, .39, 1);
    pose(pin, { cx: 12, cy: 17, turn: 12 * x + 9 * h * wave(t, 1.8, .13) - 7 * leap,
      x: 1.95 * h * wave(t, 1.8, -.25), y: .8 * near + .6 * y - 2.65 * skip + .95 * hold - 3.3 * leap,
      sy: 1 - .06 * near - .09 * hold - .07 * land - .05 * skip - .09 * leap });
    set(ring, { cy: 8 + .38 * y + .68 * h * wave(t, .9, .06) - .64 * leap + .38 * hold });
    const left = 15 + 1.05 * near - .8 * x + 1.3 * land - .25 * hold + 1.45 * spread;
    const right = 15 + 1.05 * near + .8 * x + 1.3 * h * wave(t, .9, .08) - .25 * hold - 1.45 * spread;
    const edge = 4.474 - 1.08 * near;
    const bend = 2.2 * hold + 1.65 * land - 2.6 * leap + spread;
    set(paper, { d: `M${edge} ${left}h-.197a1 1 0 0 0-.969.753L2.211 20.103a1.5 1.5 0 0 0 1.444 1.898Q12 ${22 + bend} 20.344 22a1.5 1.5 0 0 0 1.446-1.897L${24 - edge + 1.166} ${right + .753}a1 1 0 0 0-.969-.753h-.197` });
  };
};

export const MicSignal: Drawing = root => {
  const arcs = [-1, 1].map(side => ({ side, inner: path(root, ""), outer: path(root, "") }));
  const stem = path(root, "");
  path(root, "M9 21h6");
  const mic = part(root, "rect", { x: 10, y: 9, width: 4, height: 8, rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const burst = (1 - hold) * pulse(click, 0, .2, .49);
    const trill = (1 - hold) * pulse(click, .07, .37, .86) * wave(click, .23);
    const lean = 1.15 * x + 1.35 * h * wave(t, 1.75, -.15) + .65 * trill;
    const voice = h * wave(t, .875) * (.86 - .14 * wave(t, 1.75));
    const top = 9 + .55 * y - 1.02 * voice + 1.2 * hold - 1.45 * burst + .75 * trill;
    set(mic, { x: 10 + lean - .43 * voice, width: 4 + .86 * voice, y: top, height: 17 - top });
    set(stem, { d: `M12 21L${12 + lean} 17` });
    for (const { side, inner, outer } of arcs) {
      const ring = h * wave(t, .875, -.145);
      const echo = h * wave(t, .875, -.29);
      const reach = 1.85 * near + side * x + .7 * y;
      const inside = 6 + .45 * near + .72 * ring + .46 * voice - 1.1 * hold + 1.1 * burst;
      const outside = 10 + .52 * near + .8 * echo - 1.4 * hold + 1.45 * burst;
      const center = 12 + lean * .84;
      const bottom = 11 + .55 * y + .62 * near;
      // Extend the lower ends around the capsule on each answering echo.
      for (const [arc, radius, drop] of [[inner, inside, reach + 1.65 * ring - 1.6 * hold + 1.4 * burst],
        [outer, outside, .55 * reach + 2.35 * echo + .9 * burst]] as const) {
        const start = Math.min(drop / radius, arc === inner ? .55 : .72);
        set(arc, { d: `M${center + side * radius * Math.cos(start)} ${bottom + radius * Math.sin(start)}A${radius} ${radius} 0 0 ${side > 0 ? 0 : 1} ${center + side * radius / 2} ${bottom - radius * Math.sqrt(.75)}` });
      }
    }
  };
};

function display(root: SVGGElement) {
  const frame = part(root, "g");
  const neck = path(root, "");
  const foot = path(root, "M8 21h8");
  const balance = (lean: number, sag: number, turn: number, rock: number, height = 1) => {
    pose(frame, { x: lean, y: sag, turn, sy: height, cy: 17 });
    const base = 21 + .68 * Math.max(0, sag - .64);
    set(neck, { d: `M12 ${base}L${12 + lean} ${17 + sag}` });
    pose(foot, { turn: rock, cy: 21, y: base - 21 });
  };
  return { frame, balance };
}

export const MonitorCheck: Drawing = root => {
  const { frame, balance } = display(root);
  part(frame, "rect", { width: 20, height: 14, x: 2, y: 3, rx: 2 });
  const tick = path(frame, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), u = t / 2.1 % 1;
    const draw = h * (ramp(u, 0, .28) - ramp(u, .38, .65));
    const sweep = h * pulse(u, .44, .67, .97);
    const nod = h * wave(t, 1.05, -.29);
    const flick = (1 - hold) * (pulse(click, 0, .19, .42) - .32 * pulse(click, .37, .56, .86));
    const bounce = (1 - hold) * (pulse(click, .04, .25, .5) - .35 * pulse(click, .45, .64, .96));
    balance(.85 * x + .92 * h * wave(t, 2.1), .5 * y + .88 * near + .78 * nod + .93 * hold - 1.45 * bounce,
      4 * x + 4.8 * h * wave(t, 2.1, .18) - 3 * bounce, 10 * h * wave(t, 1.05, -.42) + 9 * bounce,
      1 - .14 * hold - .045 * nod);
    const joint = 11 + 1.45 * x - .75 * near;
    const pen = h * pulse(u, .21, .3, .41);
    const low = 12 + .48 * y + .6 * sweep - .76 * pen + .38 * hold;
    const short = 2 + .42 * near + .6 * sweep - .65 * pen - .25 * hold;
    const reach = 4 + 1.35 * near - 1.25 * draw + 1.12 * sweep + .8 * flick;
    const rise = 4 + 1.18 * near - 1.25 * draw + .95 * sweep + .75 * flick + .28 * hold;
    set(tick, { d: `M${joint - short} ${low - short}L${joint} ${low}l${reach} ${-rise}` });
  };
};

export const MonitorCloud: Drawing = root => {
  const { frame, balance } = display(root);
  part(frame, "rect", { width: 20, height: 14, x: 2, y: 3, rx: 2 });
  const cloud = path(frame, "M11 13a3 3 0 1 1 2.83-4H14a2 2 0 0 1 0 4z");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const drift = h * wave(t, 2.3), puff = h * wave(t, 1.15, -.21);
    const swell = (1 - hold) * (pulse(click, 0, .21, .49) - .36 * pulse(click, .4, .61, .94));
    const wobble = (1 - hold) * wave(click, .58) * pulse(click, 0, .27, .96);
    balance(-1.1 * x - 1.65 * drift, .96 * near + .4 * y + .65 * h * wave(t, 1.15, .12) + .62 * hold - 1.5 * swell,
      7 * x + 8 * h * wave(t, 2.3, -.04) + 7 * wobble, 5 * drift + 9 * wobble, 1 - .055 * near);
    pose(cloud, { cy: 9.5, x: (1.8 - 1.57 * drift * drift - 1.15 * hold) * x + 2.47 * drift,
      y: .5 * y + .26 * h * wave(t, 1.15, .04) + 1.95 * hold - .14 * swell,
      sx: 1 + .06 * near + .1 * puff + .3 * hold + .13 * swell - .12 * drift * drift,
      sy: 1 + .04 * near + .09 * puff - .43 * hold + .065 * swell });
  };
};

export const MonitorOff: Drawing = root => {
  const { frame, balance } = display(root);
  const left = path(frame, ""), right = path(frame, "");
  const sash = path(frame, "M2 2 22 22");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const slump = h * wave(t, 2.4), catchUp = h * wave(t, 2.4, -.23);
    const lift = (1 - hold) * (pulse(click, 0, .22, .51) - .28 * pulse(click, .41, .67, .94));
    const creak = h * wave(t, 1.2, -.1);
    balance(.82 * x + 1.15 * catchUp, .82 * near + .48 * y + .78 * creak + 1.1 * hold - 1.92 * lift,
      4.5 * x + 4.5 * slump - 4 * lift, 10 * h * wave(t, 1.2, -.25) + 8 * lift,
      1 - .08 * near - .09 * hold + .075 * lift);
    const drop = 1.2 * near + 1.7 * slump + .85 * hold - 2 * lift;
    const far = .8 * near + 1.8 * catchUp + 1.4 * hold - 1.7 * lift;
    set(left, { d: `M17 17H12Q6 17 4 ${17 + drop}q-2 0-2-2V5a2 2 0 0 1 1.184-1.826` });
    set(right, { d: `M8.656 3L20 ${3 + far}q2 0 2 2V${15 + .35 * far}a2 2 0 0 1-.293 1.042` });
    // Stretch along the sash so the join at the bottom bezel stays closed.
    const quiver = .78 * near + .52 * y + .57 * h * wave(t, .6) - .9 * hold;
    set(sash, { d: `M${2 - quiver} ${2 - quiver}L${22 + quiver} ${22 + quiver}` });
  };
};
