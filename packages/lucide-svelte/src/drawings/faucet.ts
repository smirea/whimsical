import { carryHover, clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// A decaying shake that is zero at both ends of the release.
function ring(click: number, cycles: number) {
  return Math.sin(2 * Math.PI * cycles * click) * (1 - click) * ramp(click, 0, .08);
}

const turnAbout = (cx: number, cy: number, deg: number) => {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return (px: number, py: number) => `${cx + (px - cx) * c - (py - cy) * s} ${cy + (px - cx) * s + (py - cy) * c}`;
};

export const Faucet: Drawing = root => {
  const handles = part(root, "g");
  const wings = part(handles, "g");
  path(wings, "M10.083 5.428 5.57 4.083a2 2 0 1 0 .001 3.834l4.512-1.345");
  path(wings, "m13.917 5.428 4.511-1.345a2 2 0 1 1 0 3.834l-4.51-1.345");
  part(handles, "circle", { cx: 12, cy: 6, r: 2 });
  const stem = path(root, "");
  path(root, "M18 17v-4.006");
  path(root, "M22 11v8");
  const body = path(root, "");
  const drop = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const ph = (t / 2.4) % 1;
    // Symmetric handles spin edge-on and back. Pressure flattens the spin so a retap keeps the held pose.
    const edge = free * (1 - Math.max(.42, Math.abs(Math.cos(Math.PI * ramp(click, 0, .5)))));
    const pop = free * (pulse(click, 0, .14, .34) - .35 * pulse(click, .34, .48, .66));
    const sniff = h * (pulse(ph, .52, .57, .63) + .8 * pulse(ph, .63, .68, .76));
    const tilt = (1 - .9 * hold) * (13 * x + 13 * h * wave(t, 2.4) - 4 * sniff);
    const lift = -.6 * near + 1.2 * y - 1.45 * h * (.5 - .5 * wave(t, 1.2, .25)) - .5 * sniff + 1.35 * hold - 1.3 * pop;
    // The hub keeps its full size on the stem; only the wings narrow as they turn edge-on.
    pose(handles, { cx: 12, cy: 6, y: lift, turn: tilt });
    pose(wings, { cx: 12, cy: 6, sx: (1 - edge) * (1 - .1 * hold), sy: 1 - .1 * hold });
    set(stem, { d: `M12 ${8 + lift}V11` });
    const nod = -10 * y - 12 * h * wave(t, 2.4, -.14) + 7 * sniff + 11 * free * ring(click, 3.2) - 3 * hold;
    const P = turnAbout(8, 15, nod);
    set(body, { d: `M22 12h-3a1 1 0 0 0-1 .994h-2.539a4 4 0 0 0-6.915-.012L${P(7, 13)}A5 5 0 0 0 ${P(2, 18)}L${P(2, 19)}A1 1 0 0 0 ${P(3, 20)}L${P(5, 20)}A1 1 0 0 0 ${P(6, 19)}L${P(6, 18)}A1 1 0 0 1 ${P(6.995, 17)}L8.547 17.018a4 4 0 0 0 6.907 0L18 17a1 1 0 0 0 1 1h3` });
    // One tear forms at the spout and falls during the quiet half of the loop.
    const tear = h * pulse(ph, .14, .3, .48);
    set(drop, { d: `M${P(4, 21.1 + 1.5 * ramp(ph, .26, .46))}v.01`, "stroke-width": 1.7 * tear });
  };
};

export const Feather: Drawing = root => {
  const quill = part(root, "g");
  const vane = part(quill, "g");
  path(vane, "M14.086 18.412A2 2 0 0 1 12.67 19H5v-7.672a2 2 0 0 1 .586-1.414L11.75 3.75a6 6 0 1 1 8.49 8.49z");
  const barb = path(vane, "");
  const shaft = path(quill, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const ph = (t / 2.2) % 1;
    // Along the shaft the quill reaches, across it the quill swings.
    const along = .707 * (x - y), across = .707 * (x + y);
    const tickle = free * (pulse(click, 0, .13, .32) - .45 * pulse(click, .32, .47, .7));
    const flick = h * (pulse(ph, .58, .64, .78) - .4 * pulse(ph, .78, .85, .97));
    const sway = h * wave(t, 2.2);
    const reach = .9 * along + .35 * near - .9 * hold + .5 * tickle;
    pose(quill, { cx: 2, cy: 22, x: .707 * reach, y: -.707 * reach, turn: 4.6 * across - 1.6 * near + 3.4 * sway - 5.5 * tickle + 1.5 * hold });
    const curl = -6 * h * wave(t, 1.1, -.1) - 11 * flick + 9 * free * ring(click, 3.5) - 3 * hold;
    pose(vane, { cx: 5, cy: 19, turn: curl, sx: 1 - .1 * hold });
    const ruffle = h * wave(t, .73, -.2) + .8 * flick;
    set(barb, { d: `M${17.488 - .4 * ruffle} ${15 + .9 * ruffle}Q13.2 ${15 - 1.4 * ruffle} 9 15` });
    const tip = turnAbout(5, 19, curl);
    const bend = 1.5 * sway + 1.2 * flick;
    set(shaft, { d: `M${tip(16 - 1.6 * hold, 8 + 1.6 * hold)}Q${9 + bend} ${15 + bend} 2 22` });
  };
};

export const Fence: Drawing = root => {
  const pickets = [4, 12, 20].map(cx => path(root, `M${cx} 3 ${cx - 2} 5v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z`));
  const rails = [0, 1, 2, 3].map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const hop = free * (pulse(click, 0, .15, .34) - .3 * pulse(click, .34, .47, .64));
    const jostle = free * (pulse(click, .06, .2, .42) - .55 * pulse(click, .42, .57, .8));
    const squat = 1 - .1 * hold;
    const poses = [0, 1, 2].map(i => {
      const middle = i === 1;
      const lean = (middle ? 8.5 : 5) * x + (middle ? 7 : 5) * h * wave(t, 2, -.08 * i) + (1 - i) * (4.5 * hold - 8 * jostle);
      const rise = middle ? -1.3 * near + .4 * y - 2.1 * hop + .6 * h * wave(t, 1, -.3) : .7 * y - .2 * near + .5 * hop;
      return { cx: 4 + 8 * i, cy: 21, turn: lean, y: rise, sy: squat };
    });
    poses.forEach((p, i) => pose(pickets[i], p));
    const at = (i: number, px: number, py: number) => {
      const p = poses[i], a = p.turn * Math.PI / 180, dx = px - p.cx, dy = (py - 21) * p.sy;
      return [p.cx + dx * Math.cos(a) - dy * Math.sin(a), 21 + dx * Math.sin(a) + dy * Math.cos(a) + p.y];
    };
    rails.forEach((rail, k) => {
      const i = k >> 1, ry = k % 2 ? 18 : 8;
      const [ax, ay] = at(i, 4 + 8 * i + 2, ry), [bx, by] = at(i + 1, 4 + 8 * i + 6, ry);
      // Rails trail behind the pickets and bow against the lean.
      const bow = h * .95 * wave(t, 2, -.27 - .1 * i) * (k % 2 ? .6 : 1) - .9 * hop * (k % 2 ? .3 : 1) + .45 * y;
      set(rail, { d: `M${ax} ${ay}Q${(ax + bx) / 2} ${(ay + by) / 2 + 2 * bow} ${bx} ${by}` });
    });
  };
};

export const Fish: Drawing = root => {
  const fish = part(root, "g");
  path(fish, "M6.5 12c.94-3.46 4.94-6 8.5-6s6.06 2.54 7 6c-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6");
  const eye = path(fish, "");
  const gill = path(fish, "");
  const tail = path(fish, "M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33");
  const top = path(fish, "");
  const bottom = path(fish, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const ph = (t / 1.8) % 1;
    const slap = free * (pulse(click, 0, .12, .3) - .5 * pulse(click, .3, .45, .66) + .18 * pulse(click, .66, .78, .94));
    const flare = free * pulse(click, .04, .2, .55);
    pose(fish, { x: .55 * x + .35 * h * wave(t, 1.8, .2), y: .45 * y + .45 * h * wave(t, .9), turn: 3.2 * h * wave(t, 1.8) });
    pose(tail, { cx: 7, cy: 12, turn: 13 * h * wave(t, 1.8, -.18) - 22 * slap, sy: 1 - .2 * hold, sx: 1 - .1 * hold });
    const scull = h * wave(t, .9, -.1);
    const lift = (s: number) => .55 * near - 1.2 * hold + 1.35 * flare + .6 * s;
    const fu = lift(scull), fd = lift(-scull);
    const su = -.6 * hold - .9 * scull, sd = -.6 * hold + .9 * scull;
    set(top, { d: `M10.46 7.26C10.2 5.88 ${9.17 + .5 * su} ${4.24 - .5 * fu} ${8 + su} ${3 - fu}h${5.8 - .3 * su}a2 2 0 0 1 ${1.98 - .7 * su} ${1.67 + fu}l.23 1.4` });
    set(bottom, { d: `M16.01 17.93l-.23 1.4A2 2 0 0 1 ${13.8 + .7 * sd} ${21 + .8 * fd}H${9.5 + sd}a5.96 5.96 0 0 0 ${1.49 - sd} ${-3.98 - .8 * fd}` });
    const pump = h * wave(t, .9, -.35) + .8 * slap;
    set(gill, { d: `M16 17.93A${9.77 - 1.9 * pump + 1.6 * hold} ${9.77 - 1.9 * pump + 1.6 * hold} 0 0 1 16 6.07` });
    // An occasional sceptical eye roll, plus the glance toward you.
    const roll = h * ramp(ph, .45, .85) * 2 * Math.PI, around = h * pulse(ph, .4, .5, .92);
    const gx = 1.15 * x + .85 * around * Math.cos(roll + Math.PI), gy = 1.1 * y - .85 * around * Math.sin(roll + Math.PI) * 1.1;
    // Gaze plus roll stays inside an oval that keeps clear of the gill behind and the snout ahead.
    const reach = Math.max(1, Math.hypot(gx / (gx < 0 ? 1.05 : 1.25), gy / 1.9));
    const ex = gx / reach, ey = gy / reach;
    set(eye, { d: `M${18 + .25 * ex} ${12 + ey}v.5`, transform: `translate(${.75 * ex} 0)` });
  };
};

export const Flashlight: Drawing = root => {
  const torch = part(root, "g");
  const button = path(torch, "");
  const shell = path(torch, "");
  const band = path(torch, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const ph = (t / 2.4) % 1;
    const snap = free * (pulse(click, 0, .13, .32) - .4 * pulse(click, .32, .46, .66));
    const rock = free * ring(click, 2.2);
    const clicks = h * (pulse(ph, .04, .09, .16) + pulse(ph, .17, .22, .3));
    const sweep = h * (wave(t, 2.4, -.12) * ramp(ph, .2, .38) * (1 - ramp(ph, .88, 1)) + .3 * wave(t, 2.4, .3));
    const tremble = h * .22 * wave(t, .16) * (.4 + .6 * ramp(ph, .2, .4));
    const duck = 1.2 * y - .3 * near + 1.7 * hold - 1.1 * snap + .35 * clicks + .5 * h * (.5 - .5 * wave(t, 1.2, .1));
    pose(torch, { cx: 12, cy: 19, x: tremble, y: .4 * hold + .45 * y, turn: 9 * x + 9 * sweep + 6 * rock });
    set(shell, { d: `M17 ${2 + duck}a1 1 0 0 1 1 1v${4 - duck}a3 3 0 0 1-.6 1.8l-.6.8A4 4 0 0 0 16 12v8a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-8a4 4 0 0 0-.8-2.4l-.6-.8A3 3 0 0 1 6 7V${3 + duck}a1 1 0 0 1 1-1z` });
    set(band, { d: `M6 ${6 + .45 * duck}h12` });
    const sink = clamp(.9 * clicks + hold) - 1.1 * snap;
    set(button, { d: `M12 ${13 + .9 * sink}v${1 - .75 * clamp(sink)}` });
  };
};

export const Folders: Drawing = root => {
  const front = path(root, "");
  const back = path(root, "M3 8.268a2 2 0 0 0-1 1.738V19a2 2 0 0 0 2 2h11a2 2 0 0 0 1.732-1");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const pop = free * (pulse(click, 0, .15, .36) - .3 * pulse(click, .36, .5, .7));
    const shimmy = free * ring(click, 3) * ramp(click, .1, .25);
    const out = h * (.5 - .5 * wave(t, 2.2));
    const shove = h * (.5 - .5 * wave(t, 2.2, -.16));
    pose(back, { x: .8 * x - .3 * near - 1.2 * out + .5 * hold - 1.1 * pop, y: .7 * y + .25 * near + 1.0 * out - .35 * hold - .85 * pop });
    pose(front, { x: .3 * x - .8 * shove - .45 * hold + .95 * shimmy, y: .2 * y + .45 * shove + .15 * hold, turn: 2.5 * shimmy });
    const flap = .35 * near - .75 * y + .35 * x - .4 * hold + 1.35 * h * (.5 + .5 * wave(t, .55, -.1)) * (.4 + .6 * ramp(t % 2.2, .2, .5)) + 1.1 * pop;
    set(front, { d: `M20 5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V${5 - flap}a2 2 0 0 1 2-2h2.5a1.5 1.5 0 0 1 1.2.6L13.3 ${4.4 - .25 * flap}A1.5 1.5 0 0 0 14.5 5z` });
  };
};

const SEAMS = [
  "m12 7.055-4.703 3.417-2.905-.944", "m15.651 21.312 1.051-2.84-1.795-2.471 1.797-5.53L12 7.056V4", "m16.702 18.472 3.026-.122",
  "m16.704 10.472 2.905-.944.819-2.915", "m19.609 9.528 2.376 1.877", "m3.573 6.612.819 2.916-2.376 1.877", "M7.297 10.472 9.094 16h5.813",
  "m8.35 21.312-1.052-2.84-3.026-.122", "m9.094 16-1.796 2.472", "M9.48 2.32 12 4l2.52-1.68"
];

export const Football: Drawing = root => {
  const ball = part(root, "g");
  const seams = part(ball, "g");
  SEAMS.forEach(d => path(seams, d));
  part(ball, "circle", { cx: 12, cy: 12, r: 10 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    // A bounded spin that rolls back, so a retap under pressure keeps the held pose.
    const spin = free * (50 * pulse(click, .04, .3, .64) - 12 * pulse(click, .64, .78, .94));
    const rebound = free * (pulse(click, 0, .16, .38) - .3 * pulse(click, .38, .5, .64) + .12 * pulse(click, .64, .74, .86));
    const bounce = Math.abs(Math.sin(Math.PI * t / .8));
    const contact = h * Math.pow(1 - bounce, 6);
    const roll = h * wave(t, 1.6, -.1);
    const squash = .12 * hold + .07 * contact - .07 * rebound;
    pose(ball, { cx: 12, cy: 22, x: .45 * x, y: .45 * y - 1.25 * h * bounce - 1.5 * rebound, sx: 1 + .75 * squash, sy: 1 - squash });
    pose(seams, { x: .55 * x + .5 * roll, y: .5 * y + .25 * near, turn: 12 * x - 6 * y + 20 * roll + spin });
  };
};

const SOLES = [
  "M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0",
  "M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0"
];

export const Footprints: Drawing = root => {
  const feet = [0, 1].map(i => {
    const foot = part(root, "g");
    path(foot, SOLES[i]);
    return { foot, bar: path(foot, i ? "M16 17h4" : "M4 13h4") };
  });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    feet.forEach(({ foot, bar }, i) => {
      const side = i ? 1 : -1;
      // Each sole rises onto its toes in turn, the left one lingering longer.
      const step = h * (.5 - .5 * wave(t, 2, i ? .5 : .04));
      const skip = free * (i ? pulse(click, 0, .15, .36) - .3 * pulse(click, .36, .5, .68) : pulse(click, .14, .3, .54) - .25 * pulse(click, .54, .67, .84));
      const lift = clamp(.32 * near + .5 * side * x) + 1.1 * step - .15 * hold + .5 * skip;
      const toe = i ? [17, 6] : [6.5, 2];
      pose(foot, {
        cx: toe[0], cy: toe[1],
        x: .5 * x + .55 * side * hold + .3 * side * h * wave(t, 1, i * .5),
        y: .55 * y - .6 * near - .9 * step - 1.7 * skip + .35 * hold,
        sy: 1 - .13 * lift, sx: 1 + .05 * hold, turn: -side * (4 * step + 3 * skip)
      });
      const peel = lift + .6 * h * wave(t, .5, i * .25) * (.3 + step) - .2 * hold;
      pose(bar, { cx: 6 + 12 * i, cy: 13 + 4 * i, turn: side * 13 * peel, y: -.45 * peel });
    });
  };
};

export const Forklift: Drawing = root => {
  const truck = part(root, "g");
  const chassis = part(truck, "g");
  path(chassis, "M12 12H5a2 2 0 0 0-2 2v5");
  path(chassis, "M7 19h4");
  const mast = path(chassis, "");
  const cab = path(chassis, "");
  const wheels = [13, 5].map(cx => part(truck, "circle", { cx, cy: 19, r: 2 }));
  const fork = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const jolt = free * (pulse(click, 0, .13, .32) - .35 * pulse(click, .32, .46, .66));
    const nod = free * (pulse(click, .1, .25, .48) - .45 * pulse(click, .48, .63, .86));
    const climb = h * (.5 - .5 * wave(t, 2.6, .04));
    const roll = h * wave(t, 1.3, -.2);
    const squash = .2 * hold;
    // Tiptoe: the truck tips onto its front tyre as the fork nears the top.
    pose(truck, { cx: 13, cy: 21, x: .6 * x + .6 * roll, turn: -2.6 * climb * climb + 2.2 * y });
    pose(chassis, { y: 2 * squash });
    wheels.forEach((w, i) => pose(w, { cx: i ? 5 : 13, cy: 21, sx: 1 + .5 * squash, sy: 1 - squash }));
    const lean = -.8 * x - 1.1 * climb + 1.2 * nod + .4 * hold, crouch = .5 * hold - .35 * nod + 1.1 * y;
    set(cab, { d: `M6 12L${6 + lean} ${7 + crouch}a2 2 0 0 1 2-2h2.172a2 2 0 0 1 1.414.586L15.414 9.414A2 2 0 0 1 16 10.828` });
    set(mast, { d: `M16 19V${2 - .55 * climb}` });
    const lift = 1.1 * near - 1.7 * y + 6.5 * climb + .9 * h * wave(t, .65, -.1) * (1 - climb) + 6 * jolt - .6 * hold;
    pose(fork, { x: .6 * x + .6 * roll, y: 2 * squash * (1 - hold) });
    set(fork, { d: `M15 ${19 - lift}l7 ${.9 * hold - .35 * x + .8 * y}` });
  };
};

export const Frame: Drawing = root => {
  const lines = [0, 1, 2, 3].map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const spring = free * (pulse(click, 0, .14, .34) - .4 * pulse(click, .34, .5, .72));
    const twang = 1.15 * free * ring(click, 4);
    const apart = h * (.5 - .5 * wave(t, 2)) * 1.3 + .35 * near - 1.5 * hold + 1.35 * spring;
    const late = h * (.5 - .5 * wave(t, 2, -.14)) * 1.3 + .35 * near - 1.5 * hold + 1.35 * free * pulse(click, .08, .22, .42);
    const scissor = 1.15 * h * wave(t, 1, -.2);
    const reach = -1.2 * hold;
    // Left ruler leads toward you, the others measure after it by smaller amounts.
    const lx = 6 - apart + 1.25 * x, rx = 18 + apart + .55 * x;
    const ty = 6 - late + .6 * y, by = 18 + late + 1.1 * y;
    const v = (px: number, slide: number, bend: number) => `M${px} ${2 - reach + slide}Q${px + 2 * bend} 12 ${px} ${22 + reach + slide}`;
    const hz = (py: number, slide: number, bend: number) => `M${22 + reach + slide} ${py}Q12 ${py + 2 * bend} ${2 - reach + slide} ${py}`;
    set(lines[0], { d: hz(ty, -scissor, -twang) });
    set(lines[1], { d: hz(by, scissor, .8 * twang) });
    set(lines[2], { d: v(lx, scissor, -.9 * twang) });
    set(lines[3], { d: v(rx, -scissor, twang) });
  };
};
