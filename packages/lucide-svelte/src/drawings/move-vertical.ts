import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function playing(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .39, .97));
}

export const MoveVertical: Drawing = root => {
  const shaft = path(root, "");
  const sky = path(root, "");
  const desk = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = playing(over, hold, click);
    const crane = loop * wave(t, 1.76);
    const dip = loop * wave(t, 1.76, -.19);
    const spring = (1 - hold) * (pulse(click, 0, .16, .4) + .41 * pulse(click, .41, .59, .92));
    const follow = (1 - hold) * pulse(click, .11, .31, .63);
    const top = 2 - 1.1 * near + 1.25 * y - 1.45 * crane + 4.1 * hold - 2 * spring;
    const foot = 22 + .65 * y + 1.75 * dip - 3.4 * hold - 1.75 * follow;
    const a = 12 + 2.2 * x + 1.3 * loop * wave(t, 1.76, .25);
    const b = 12 + .6 * x - .9 * crane;
    const reach = 4 + 1.35 * near - 2.1 * hold + crane + 1.7 * spring;
    const width = 4 - .95 * hold + 1.25 * dip + follow;
    set(shaft, { d: `M${a} ${top}L${b} ${foot}` });
    set(sky, { d: `M${a-reach} ${top+4-hold}L${a} ${top}l${reach} ${4-hold}` });
    set(desk, { d: `M${b-width} ${foot-4+hold}L${b} ${foot}l${width} ${hold-4}` });
  };
};

export const NonBinary: Drawing = root => {
  const stem = path(root, "");
  const seeds = part(root, "g");
  const rays = path(seeds, "");
  const clock = part(root, "circle", { r: 5 });
  return ({ near, x, y, over, hold, click, t }) => {
    const loop = playing(over, hold, click);
    const breeze = loop * wave(t, 2.08);
    const rock = loop * wave(t, 2.08, -.18);
    const puff = (1 - hold) * (pulse(click, 0, .18, .46) + .35 * pulse(click, .4, .62, .95));
    const sway = (1 - hold) * pulse(click, .1, .32, .72);
    const cx = 12 + 1.1 * x + 1.35 * rock - .9 * sway;
    const cy = 17 + .9 * y - .8 * loop * wave(t, 1.04, -.16) + hold - sway;
    const hx = 12 + 3.1 * x + 3 * breeze + 1.8 * puff;
    const hy = cy - 11 - .65 * near + 1.45 * hold - .09 * puff + .85 * sway;
    // The stem is also the sixth ray. Turn its tangent with the crown.
    const angle = Math.atan2(hx - cx, cy - 5 - hy) * 180 / Math.PI + 15 * near - 12 * hold - 32 * puff;
    const tangent = Math.tan(angle * Math.PI / 180) * (cy - 5 - hy) * .46;
    const span = 3.5 + .85 * near - (.73 + .72 * near) * hold + .55 * rock + 1.65 * puff;
    const height = 2 + .45 * near - .38 * hold + .84 * puff;
    set(stem, { d: `M${hx} ${hy}Q${hx-tangent} ${hy+(cy-5-hy)*.46} ${cx} ${cy-5}` });
    set(clock, { cx, cy });
    pose(seeds, { x: hx, y: hy, cx: 0, cy: 0, turn: angle });
    set(rays, { d: `M0 0V${-4-.95*near+(.76+.69*near)*hold-1.48*puff}M${-span} ${-height}L${span} ${height}M${-span} ${height}L${span} ${-height}` });
  };
};

export const NutOff: Drawing = root => {
  const lower = part(root, "g");
  path(lower, "M11.868 11.868a.88.88 0 0 1-.488.252c-1.78.28-3.54-.17-4.88-.62 0 1.272-.229 3.578-.653 5.347a10 10 0 0 1-.417 1.363c-.21.52-.82.55-1.17.12a10 10 0 0 1 .677-13.393");
  path(lower, "M20.707 20.707A1 1 0 0 1 20 21h-1c-1.069 0-1.648.242-2.485.552A7.2 7.2 0 0 1 9.002 20l-3.155-3.153");
  const upper = part(root, "g");
  path(upper, "M12.14 6.485a27.4 27.4 0 0 0 4.707-.638L20 9a7.23 7.23 0 0 1 1.706 7.05");
  const cap = path(upper, "M8.356 2.7a10 10 0 0 1 9.974 1.56c.43.35.4.97-.12 1.17a10 10 0 0 1-1.363.417");
  path(root, "M2 2 22 22");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = playing(over, hold, click);
    const bob = loop * wave(t, 1.69);
    const wobble = loop * wave(t, 1.69, -.24);
    const tip = (1 - hold) * (pulse(click, 0, .17, .43) + .42 * pulse(click, .4, .59, .89));
    const jolt = (1 - hold) * pulse(click, .07, .27, .59);
    // Slide along the tape to keep the three cut ends pinned to it.
    const slide = .68 * (x + y) + .94 * wobble + .85 * jolt;
    pose(lower, { x: slide, y: slide, sx: 1 + .035 * near + .085 * bob - .22 * hold - .04 * slide });
    pose(upper, { x: .76 * x - .56 * bob + .48 * wobble + .64 * near, y: .72 * y + .41 * bob + .48 * wobble - .35 * near + .88 * tip, turn: 4 * wobble + 3 * x, sx: 1 - .2 * hold + .04 * jolt, cx: 17, cy: 8 });
    pose(cap, { turn: 10 * near - 4 * y + 10 * loop * wave(t, 1.69, .16) - 8 * hold + 19 * tip, cx: 16.847, cy: 5.847 });
  };
};

export const PackageArrowBendUpLeft: Drawing = root => {
  const box = part(root, "g");
  const carton = path(box, "");
  const seam = path(box, "");
  const hook = path(root, "");
  const head = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = playing(over, hold, click);
    const pull = loop * wave(t, 1.86);
    const lean = loop * wave(t, 1.86, -.16);
    const tug = (1 - hold) * (pulse(click, 0, .16, .42) + .48 * pulse(click, .41, .62, .97));
    const chase = (1 - hold) * pulse(click, .08, .27, .66);
    const skew = -.093 * near + .051 * x - .097 * lean - .065 * chase;
    const sy = 1 - .21 * hold - .054 * y + .046 * pull + .085 * chase;
    const dx = -.81 * near - .87 * lean - 1.18 * chase + .45 * x;
    set(box, { transform: `matrix(1 0 ${-skew} ${sy} ${dx+skew*20} ${20*(1-sy)})` });
    const fold = 1.13 * loop * wave(t, .93, -.16) - .22 * near + .2 * x + 1.24 * hold + 1.1 * tug;
    const cut = .61 * near + .61 * pull + 1.58 * tug - .42 * hold;
    set(carton, { d: `M12 ${15.343-.52*cut}V12l8.71-5M21 ${15-.65*near-hold}V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l${7-cut} ${4-.571*cut}M3.29 7 12 12` });
    set(seam, { d: `M${7.5+fold} ${4.27-.571*fold}l9 5.15` });
    const tip = 14 + dx - .65 * near - .62 * pull - 1.55 * tug + 1.4 * hold;
    const level = 19 + .49 * y + .26 * lean + 1.25 * hold + .55 * tug;
    const tail = 22 + .9 * x + .95 * pull - 1.85 * chase;
    const wing = 3 + .74 * near + .53 * lean - .95 * hold + tug;
    set(hook, { d: `M${tail} ${level+3+near+pull}V${level+2}a2 2 0 0 0-2-2H${tip}` });
    set(head, { d: `M${tip+wing} ${level-3}l${-wing} 3 ${wing} 3` });
  };
};

export const PaintbrushVertical: Drawing = root => {
  const hair = path(root, "");
  const left = path(root, "");
  const right = path(root, "");
  const handle = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = playing(over, hold, click);
    const sweep = loop * wave(t, 1.94);
    const flick = loop * wave(t, .97, -.15);
    const drip = (1 - hold) * (pulse(click, 0, .21, .46) + .46 * pulse(click, .47, .66, .99));
    const snap = (1 - hold) * pulse(click, 0, .13, .34);
    pose(root, { turn: -8 * x - 9 * sweep + 5 * snap, x: .64 * x + sweep, y: .9 * y - .75 * near + .7 * flick + hold - .96 * drip });
    const flare = .72 * near + .68 * flick + 3.5 * hold - 1.8 * snap;
    const crown = 2 + 3.1 * hold - 1.4 * snap + .7 * sweep;
    const shift = 1.45 * sweep - .9 * x;
    set(hair, { d: `M${17+flare+shift} ${crown}a1 1 0 0 1 1 1L18 12H6L${6-flare+shift} ${crown+1}a1 1 0 0 1 1-1Z` });
    const a = 10 + shift - .48 * flare;
    const b = 14 + shift + .48 * flare;
    set(left, { d: `M${a} ${crown}L${10-.35*flare} ${crown+2+1.3*near+1.6*flick+hold}` });
    set(right, { d: `M${b} ${crown}L${14+.32*flare} ${crown+4+1.55*loop*wave(t,.97,-.34)-hold+snap}` });
    const width = .76 * near + .37 * sweep - .6 * hold + 1.12 * drip;
    const depth = 2.9 + 1.12 * near + .79 * loop * wave(t, 1.94, -.21) - 2.2 * hold + 1.35 * drip;
    set(handle, { d: `M6 12a1 1 0 0 0-1 1v1a2 2 0 0 0 2 2h${2-width}a1 1 0 0 1 1 1v${depth}a${2+width} ${2+width} 0 1 0 ${4+2*width} 0V17a1 1 0 0 1 1-1H17a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1` });
  };
};

export const PaperBag: Drawing = root => {
  const bag = path(root, "");
  const flap = path(root, "");
  const crease = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = playing(over, hold, click);
    const rustle = loop * wave(t, 2.16);
    const puff = loop * wave(t, 2.16, -.22);
    const pop = (1 - hold) * (pulse(click, 0, .16, .4) + .44 * pulse(click, .39, .58, .92));
    const round = (1 - hold) * pulse(click, .09, .29, .64);
    const drop = 4.5 * hold + .7 * y + .93 * rustle - .88 * pop + .44 * loop * wave(t, 1.08, .65);
    const lean = 1.28 * x + 1.08 * rustle - .62 * hold;
    const slope = .155 * near + .068 * y + .094 * puff - .34 * pop - .07 * hold;
    // Keep the folded lip and both shoulders on the same sloping edge.
    set(flap, { transform: `matrix(1 ${slope} 0 1 ${lean} ${drop-7*slope})`,
      d: "M7 3h11.379a2 2 0 0 1 1.789 1.106l.723 1.447A1 1 0 0 1 19.997 7h-8.525a2 2 0 0 1-1.789-1.106L8.79 4.105a2 2 0 1 0-3.579 1.789" });
    const bulge = 1.48 * puff + 1.5 * hold + .8 * near + 2 * round;
    const hem = 21 + .65 * y - .8 * round - .81 * rustle;
    const low = 14 + hold + .75 * rustle;
    const pinch = 1.3 * loop * wave(t, 1.08, -.09) - .71 * hold - .48 * x;
    set(bag, { d: `M${5.364+lean} ${3.848+drop-1.636*slope}C${4+lean} ${6+drop} ${3-bulge} 9.652 ${3-bulge} 12.652L3 ${hem-2}a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2L${21+bulge} ${low}C${21+bulge} ${low-2.334} ${19.184+lean} ${9.332+drop+11.378*slope} ${18.378+lean} ${6.998+drop+11.378*slope}` });
    set(crease, { d: `M${5.211+lean} ${5.894+drop-1.789*slope}L${7.472+lean+pinch} ${10.416+drop}a5 5 0 0 1 .528 2.236L${8+pinch} ${hem}` });
  };
};

export const ParkingMeter: Drawing = root => {
  const head = part(root, "g");
  path(head, "M15.282 19a1 1 0 0 0 .948-.68l2.37-6.988a7 7 0 1 0-13.2 0l2.37 6.988a1 1 0 0 0 .948.68z");
  const dial = path(head, "M9 9a3 3 0 1 1 6 0");
  const slot = path(head, "");
  const post = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = playing(over, hold, click);
    const nod = loop * wave(t, 1.82);
    const lick = loop * wave(t, .91, -.08);
    const hop = (1 - hold) * (pulse(click, 0, .19, .45) + .4 * pulse(click, .43, .62, .97));
    const stamp = (1 - hold) * pulse(click, .14, .34, .65);
    const top = 19 + y + .98 * lick + 1.45 * hold - 2.45 * hop;
    const dx = 1.1 * x + .78 * nod;
    pose(head, { cx: 12, cy: 19, x: dx, y: top-19, turn: 5 * near + 7 * x + 10 * nod - 15 * hold + 8 * stamp, sy: 1 - .16 * hold - .05 * lick });
    set(post, { d: `M${12+dx} ${top}L12 ${22-3.18*hop+1.16*stamp+hold+.48*y}` });
    const sweep = -29 * near + 14 * x + 28 * loop * wave(t, 1.82, .13) + 35 * hold + 53 * hop;
    pose(dial, { cy: 9, y: -1.18 * near, turn: sweep, sx: 1 - .085 * near });
    const blink = .5 * (loop + lick) + hold;
    const half = 1 + .93 * blink + .33 * near;
    set(slot, { d: `M${12-half} 15h${2*half}M12 ${12+1.64*blink+.58*near}V15` });
  };
};

export const PawPrint: Drawing = root => {
  const toes = [part(root, "circle"), part(root, "circle"), part(root, "circle")];
  const pad = path(root, "M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z");
  return ({ near, x, y, over, hold, click, t }) => {
    const loop = playing(over, hold, click);
    const press = loop * wave(t, 1.65, -.12);
    const jump = (1 - hold) * (pulse(click, 0, .16, .43) + .4 * pulse(click, .42, .6, .97));
    pose(root, { x: 1.23 * x - .97 * jump, y: 1.23 * y + .75 * jump, turn: 6 * near + 5 * press - 11 * hold - 8 * jump });
    pose(pad, { cx: 8, cy: 16, x: -hold - .7 * press + .68 * jump, y: hold + .82 * press - 1.27 * jump, sx: 1 + .09 * press - .17 * hold + .055 * jump, sy: 1 - .13 * press - .17 * hold + .15 * jump });
    for (const [i, toe] of toes.entries()) {
      const tap = pulse(near, .19 * i, .34 + .26 * i, 1.14 + .3 * i);
      const beat = loop * wave(t, 1.65, -.27 * i);
      const lift = (1 - hold) * pulse(click, .04 * i, .18 + .066 * i, .52 + .07 * i);
      const up = 1.25 * tap + (i === 0 ? 1.45 : .39) * near + 1.39 * beat + 1.62 * lift - 2.58 * hold;
      const drift = .52 * loop * wave(t, 1.65, .25 - .27 * i);
      const cx = i === 0 ? 11 + drift - hold - .47 * near : i === 1 ? 18 + .72 * up + drift : 20 + up;
      const cy = i === 0 ? 4 - up : i === 1 ? 8 - .74 * up + drift : 16 + drift + hold;
      set(toe, { cx, cy, r: 2 + .23 * tap + .18 * beat + .36 * lift - .17 * hold });
    }
  };
};

export const PerfumeBottle: Drawing = root => {
  const glass = part(root, "g");
  path(glass, "M5 22h6.072M15.802 10.308C14.776 9.465 14 8.496 14 7M8.127 22A8 8 0 0 1 4 15a3 3 0 0 1 .879-2.121C6.879 10.879 10 10 10 7");
  part(glass, "rect", { x: 9, y: 2, width: 6, height: 5, rx: 1 });
  const hose = part(glass, "g");
  const tube = path(hose, "");
  const bulb = part(hose, "ellipse", { cx: 18, cy: 18 });
  const mist = [path(root, "M2 2h.01"), path(root, "M2 7h.01"), path(root, "M5 4.5h.01")];
  return ({ near, x, y, over, hold, click, t }) => {
    const loop = playing(over, hold, click);
    const swing = loop * wave(t, 2.05);
    const squeeze = loop * wave(t, 1.025, -.17);
    const spit = (1 - hold) * (pulse(click, 0, .15, .38) + .34 * pulse(click, .38, .55, .94));
    const dx = 1.16 * x * (1 - .68 * spit) + .72 * swing + .31 * spit;
    const dy = 1.14 * y + .84 * squeeze;
    pose(glass, { x: dx, y: dy, sx: 1 - .1 * hold, sy: 1 - .18 * hold + .05 * spit, cy: 22 });
    pose(hose, { cx: 15, cy: 5, turn: -4 * near - 3 * x + 7.5 * swing + 6 * hold + 1.5 * spit });
    const pump = near + .63 * squeeze + .28 * hold - 1.32 * spit;
    const rx = 4 - 1.12 * pump;
    const ry = 4 + .53 * pump - 1.34 * hold;
    set(bulb, { rx, ry });
    set(tube, { d: `M15 5C${23+1.62*squeeze} 4 23.328 12.676 ${18+rx*.5} ${18-ry*.866}` });
    for (const [i, dot] of mist.entries()) {
      const burst = (1 - hold) * (pulse(click, .035*i, .2+.055*i, .53+.06*i) + .32 * pulse(click, .55, .71, .98));
      const drift = loop * wave(t, 2.05, .21 - .075 * i);
      const spread = i === 2 ? 0 : (i === 0 ? -1 : 1);
      pose(dot, { cx: i === 2 ? 5 : 2, cy: 4.5+2.5*spread, x: dx - .88*near - 1.33*drift - 2.1*burst + hold, y: dy + 3.15*hold + spread*(.87*near+.54*drift+1.54*burst), sx: 1 + .19*near + .17*drift + .3*burst });
    }
  };
};

export const PersonHeight: Drawing = root => {
  const legs = path(root, "");
  const body = path(root, "");
  const arms = path(root, "");
  const head = part(root, "circle", { r: 1, fill: "currentColor" });
  const rule = Array.from({ length: 5 }, () => path(root, ""));
  return ({ near, x, y, over, hold, click, t }) => {
    const loop = playing(over, hold, click);
    const rise = loop * wave(t, 1.88);
    const reach = loop * wave(t, 1.88, -.14);
    const tall = (1 - hold) * (pulse(click, 0, .18, .44) + .38 * pulse(click, .4, .61, .94));
    const step = (1 - hold) * pulse(click, .07, .29, .62);
    const hip = 14 - .58 * near - 1.4 * rise + 1.7 * hold - 1.52 * step;
    const shoulder = 8 - near + .64 * y - 1.24 * rise + 2.24 * hold - 1.86 * tall;
    const cx = 8 + 1.05 * x + .55 * reach - .67 * near;
    const stance = 3 - .38 * near - .74 * rise + 1.47 * hold - .66 * step;
    const ankle = stance * .578 / 3;
    set(legs, { d: `M${8+stance} 21l${-ankle}-1.734A26.6 26.6 0 0 0 8 ${hip}A26.6 26.6 0 0 0 ${8-stance+ankle} 19.266L${8-stance} 21` });
    set(head, { cx: cx + .56 * x, cy: shoulder - 4 - .45 * near - .55 * reach - .75 * tall });
    set(body, { d: `M${cx} ${shoulder}L8 ${hip}` });
    const span = 5 - 1.47 * hold + .6 * reach + .58 * step;
    const fall = 5 + 1.22 * hold - 1.82 * reach - 2.83 * step;
    set(arms, { d: `M${cx-span} ${shoulder+fall}C${cx-span} ${shoulder+fall} ${cx-2.585} ${shoulder} ${cx} ${shoulder}C${cx+2.585} ${shoulder} ${cx+span} ${shoulder+fall} ${cx+span} ${shoulder+fall}` });
    for (const [i, tick] of rule.entries()) {
      const flash = loop * wave(t, .94, .16 * i);
      const mark = (1 - hold) * pulse(click, .065 * (4-i), .18+.065*(4-i), .62+.065*(4-i));
      const width = (i % 2 ? 2 : 4) + .54 * near + 1.16 * flash + 1.67 * mark;
      set(tick, { d: `M${21+1.05*x+.8*flash+1.05*near+.76*mark} ${4+4*i+1.12*y-.66*near-.56*flash+hold}h${-width}` });
    }
  };
};
