import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const FolderPlusCorner: Drawing = root => {
  const coat = path(root, "");
  const pocket = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const pop = free * (pulse(click, 0, .18, .42) - .32 * pulse(click, .37, .53, .74));
    const flap = free * (pulse(click, .08, .32, .52) - .61 * pulse(click, .47, .6, .75) + .3 * pulse(click, .72, .82, 1));
    const pat = h * (wave(t, .9) + .32 * wave(t, 1.8, .14));
    const lift = .87 * near - .32 * y + .78 * h * wave(t, .9, -.16) + 1.04 * flap - 2.3 * hold;
    const left = 2 + .38 * x + .7 * near + .94 * h * wave(t, 1.8, .05) + hold - .8 * pop;
    const top = 6 - .55 * near + .32 * y - .68 * h * wave(t, 1.8, -.13) + hold - .63 * flap;
    const hem = 13.354 - 1.4 * near - .42 * pat - 1.25 * hold - 1.5 * pop;
    set(coat, { d: `M22 ${top + 5.354 - 1.25 * near - 1.7 * pop}V${top + 2}q0 -2 -2 -2H12.1q-1.08 0 -1.69 -.9L9.6 ${3.9 - lift}q-.6 -.9 -1.67 -.9H${left + 2}a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2H${hem}` });
    const cx = 19 - 1.02 * near + .46 * x - 1.05 * hold + .3 * pat + .55 * pop;
    const cy = 17 - .56 * near + .36 * y - .68 * pat - .86 * hold - .7 * pop;
    const r = 3 + .54 * pat - .56 * hold + .94 * pop;
    set(pocket, { d: `M${cx - r} ${cy}h${2*r}M${cx} ${cy-r}v${2*r}` });
  };
};

export const GeorgianLari: Drawing = root => {
  const bell = part(root, "g");
  const arch = path(bell, "M19 13a7 7 0 1 0-7 7");
  const ears = path(bell, "");
  const sill = path(bell, "M5 20h14");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const ring = free * (pulse(click, 0, .17, .37) - .72 * pulse(click, .3, .47, .68) + .31 * pulse(click, .61, .76, 1));
    const spring = free * pulse(click, 0, .14, .43);
    const swing = h * wave(t, 1.68);
    const clap = h * wave(t, 1.68, -.14);
    const tip = 6 * h * wave(t, 1.68, -.22) + 5 * ring;
    pose(bell, { x: .6 * x, y: -.87 * near + .43 * y + 1.25 * hold, turn: 3 * x + tip, cy: 20 });
    pose(arch, { cy: 20, turn: 8 * swing + 11 * ring, sy: 1 - .18 * hold + .045 * spring, sx: 1 + .06 * near });
    const cx = 12 + 1.65 * swing + 2.14 * ring;
    const height = 3 - .7 * near + 4.6 * hold - .58 * spring + .79 * h;
    const lean = 1.16 * swing + .64 * x + 1.45 * ring;
    const bottom = 10 + 2.1 * hold;
    set(ears, { d: `M${cx-2} ${bottom}L${cx - 2 + lean - .45 * near} ${height+1.29 * clap}M${cx+2} ${bottom}L${cx + 2 + lean + .45 * near} ${height-1.29 * clap}` });
    pose(sill, { cy: 20, turn: 4 * clap - 9 * ring, sx: 1 + .12 * hold });
  };
};

export const GitCommitVertical: Drawing = root => {
  const thread = path(root, "");
  const bead = part(root, "ellipse");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const ping = free * (pulse(click, 0, .16, .36) - .5 * pulse(click, .31, .47, .66) + .22 * pulse(click, .6, .74, 1));
    const shiver = free * pulse(click, .02, .24, .94);
    const bob = h * wave(t, 1.56);
    const cx = 12 + 1.4 * x + .76 * h * wave(t, .78, -.16) + .63 * shiver * wave(click, .25);
    const cy = 12 + 1.17 * y - 1.75 * bob - 1.87 * ping;
    const rx = 3 + .94 * near + .48 * hold + .45 * h * wave(t, .78, .16) - .36 * ping;
    const ry = 3 + .81 * near - 1.48 * hold + .32 * bob + .74 * ping;
    const slack = 2.57 * h * wave(t, 1.56, -.09) + 3.35 * shiver * wave(click, .29);
    const pull = 1.65 * h * wave(t, 1.56, -.24) + 2.76 * shiver * wave(click, .29, -.24);
    const top = 3 + 2.1 * hold - .92 * ping - .41 * bob;
    const end = 21 - 2.1 * hold - .49 * bob;
    set(bead, { rx, ry, transform: `translate(${cx} ${cy})` });
    set(thread, { d: `M12 ${top}Q${12 + slack} ${(top + cy - ry) / 2} ${cx} ${cy - ry}M${cx} ${cy + ry}Q${12 - pull} ${(end + cy + ry) / 2} 12 ${end}` });
  };
};

export const GitCompareArrows: Drawing = root => {
  const tracks = [1, -1].map(side => {
    const g = part(root, "g");
    if (side < 0) pose(g, { turn: 180 });
    return { side, cx: 5, cy: 6, pulley: part(g, "circle", { r: 3 }), rope: path(g, ""), head: path(g, "") };
  });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const swap = free * (pulse(click, 0, .19, .44) - .32 * pulse(click, .38, .56, .8));
    const bounce = free * (pulse(click, .09, .31, .52) - .45 * pulse(click, .48, .65, .92));
    for (const track of tracks) {
      const side = track.side;
      const beat = t + .055 * side;
      track.cx = 5 + .52 * side * x + .85 * h * wave(beat, 1.92, -.14) - 1.14 * hold - .43 * swap;
      track.cy = 6 + 1.21 * near + .65 * side * y + 1.19 * h * wave(beat, .96, -.12) - 1.48 * hold - 1.68 * bounce;
      set(track.pulley, { cx: track.cx, cy: track.cy });
    }
    // Each rope ends at the other pulley, drawn in the opposite coordinate system.
    for (const [i, { side, cx, rope, head }] of tracks.entries()) {
      const opposite = tracks[1-i];
      const beat = t + .055 * side;
      const run = h * wave(beat, 1.92);
      const flick = h * wave(beat, .96, -.12);
      const tip = cx + 7 - .54 * near - .52 * run + 2.6 * hold - .58 * swap;
      const ty = 6 + .9 * near + .76 * side * y + 1.49 * run + .92 * swap - 1.19 * hold;
      const elbow = 19 + .61 * side * x - .94 * run + .85 * hold + .95 * swap;
      const wing = 3 + .65 * flick + .6 * swap - .52 * hold;
      set(rope, { d: `M${tip} ${ty}H${elbow-2}a2 2 0 0 1 2 2L${24-opposite.cx} ${21-opposite.cy}` });
      set(head, { d: `M${tip+wing} ${ty-wing}L${tip} ${ty}l${wing} ${wing}` });
    }
  };
};

export const GitMergeConflict: Drawing = root => {
  const horns = path(root, "");
  const plank = path(root, "");
  const ferry = part(root, "circle", { r: 3 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const spark = free * (pulse(click, 0, .15, .36) - .35 * pulse(click, .3, .48, .69));
    const shake = free * pulse(click, .045, .25, .92) * wave(click, .32, -.12);
    const shove = h * wave(t, 1.72);
    const grind = h * wave(t, .86, -.13);
    const cx = 6 + .76 * x - .75 * shove + .57 * shake;
    const cy = 6 + .64 * y + .6 * near + .62 * grind + .58 * hold;
    const w = 2.5 + .77 * near + .47 * grind + .8 * spark - .28 * hold;
    const height = 2.5 + .67 * near - .39 * grind + .73 * spark - 1.23 * hold;
    const slip = .76 * h * wave(t, .86, .12) + .62 * shake;
    set(horns, { d: `M${cx+w} ${cy-height-slip}l${-2*w} ${2*height}M${cx+w} ${cy+height+slip}l${-2*w} ${-2*height}` });
    const foot = 18 + .77 * x + 1.33 * h * wave(t, .86, -.28) + 1.8 * shake;
    const base = 18 + .7 * y + .74 * shove + .92 * hold - .86 * spark;
    const bend = 18 + .61 * x - 1.43 * shove + 1.6 * hold + .87 * spark;
    const edge = cy + height + 3.5 - .8 * hold;
    set(plank, { d: `M${cx+w+3.5-.78*hold} ${cy}H${bend-2}a2 2 0 0 1 2 2C${bend} ${cy+4} ${foot} ${base-5} ${foot} ${base-3}M${cx} ${edge}Q${6+1.5*shove-2.5*hold} 17 6 21` });
    set(ferry, { cx: foot, cy: base });
  };
};

export const GitPullRequestCreate: Drawing = root => {
  const gear = path(root, "");
  const elbow = path(root, "");
  const stem = path(root, "");
  const head = part(root, "circle", { r: 3 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const flash = free * (pulse(click, 0, .14, .32) - .46 * pulse(click, .27, .42, .6) + .2 * pulse(click, .55, .7, .94));
    const recoil = free * (pulse(click, .07, .25, .49) - .39 * pulse(click, .4, .59, .85));
    const offer = h * (.99 * wave(t, 1.04) - .58 * wave(t, 2.08, .12));
    const reach = h * wave(t, 2.08, -.12);
    const sway = h * wave(t, 2.08, -.25);
    const cx = 6 + 1.17 * near + .84 * x + 1.36 * sway - 1.48 * hold - 1.26 * recoil;
    const cy = 6 + .78 * y + .68 * h * wave(t, 1.04, -.21) + 1.32 * hold - .84 * flash;
    set(head, { cx, cy });
    set(stem, { d: `M${cx} ${cy+3}Q${6+.8*x-1.65*reach} 15 6 21` });
    const gx = 18 + .91 * x + 1.48 * reach + .78 * hold + .81 * flash;
    const gy = 18 - 1.53 * near + .61 * y - 1.28 * offer + .86 * hold - .71 * recoil;
    const width = 3 + .29 * offer + 1.09 * hold + 1.58 * flash;
    const height = 3 + .22 * offer + .9 * hold + 1.26 * recoil;
    set(gear, { d: `M${gx-width} ${gy}h${2*width}M${gx} ${gy-height}v${2*height}` });
    const bx = 18 + .72 * x + 1.04 * reach + .89 * sway - 1.31 * hold - 1.45 * recoil;
    const by = 6 - .75 * near + .62 * y - .97 * offer - .75 * recoil - .52 * hold;
    const end = gy - height - 4 + .61 * near - .66 * hold;
    set(elbow, { d: `M${cx+7-.54*sway-.58*near} ${by}H${bx-2}a2 2 0 0 1 2 2Q${bx} ${(by+2+end)/2} ${gx-.64*reach-1.02*recoil} ${end}` });
  };
};

export const GraphPath: Drawing = root => {
  const links = path(root, "");
  const stones = [[4,17], [9,10], [16,15], [20,7]].map(([left, top]) => ({
    left, top, cx: left, cy: top, r: 2, node: part(root, "circle"),
  }));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    for (const [i, stone] of stones.entries()) {
      const phase = (t / 2 + 1.1 - i * .23) % 1;
      const glow = h * pulse(phase, 0, .19, i === 3 ? .67 : .46);
      const delay = i * .135;
      const hop = free * (pulse(click, delay, delay+.15, delay+.39) - .25 * pulse(click, delay+.34, delay+.45, delay+.595));
      const lead = i === 0 ? near * (1 - .94 * over) * free * (1 - pulse(click, 0, .15, .53)) : 0;
      const tug = h * wave(t, 1, -.19 * i - .04);
      const rise = glow + hop;
      const high = i % 2 === 1;
      stone.cx = stone.left + .81 * x + (i < 2 ? -.64 : .64) * hold + (high ? .32 : -.28) * rise + .57 * tug;
      stone.cy = stone.top + .71 * y - 1.23 * lead + (high ? -1.4 : 1.4) * hold - 1.64 * rise + .35 * h * wave(t, 1, -.19 * i - .3);
      stone.r = 2 + .8 * lead + .95 * glow + .55 * hop;
      set(stone.node, { cx: stone.cx, cy: stone.cy, r: stone.r });
    }
    // Terminate each link on the circumference even when its neighbours hop at different times.
    let d = "";
    for (let i = 1; i < stones.length; i++) {
      const a = stones[i-1], b = stones[i];
      const dx = b.cx-a.cx, dy = b.cy-a.cy;
      const length = Math.hypot(dx, dy);
      d += `M${a.cx+dx*a.r/length} ${a.cy+dy*a.r/length}L${b.cx-dx*b.r/length} ${b.cy-dy*b.r/length}`;
    }
    set(links, { d });
  };
};

export const Grid2X2Check: Drawing = root => {
  const quilt = path(root, "");
  const stitch = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const flick = free * (pulse(click, 0, .16, .37) - .38 * pulse(click, .31, .48, .71));
    const ripple = free * (pulse(click, .08, .3, .55) - .5 * pulse(click, .46, .64, .94));
    const lap = t / 2.16;
    const first = h * pulse((lap+.12)%1, 0, .21, .52);
    const second = h * pulse((lap+.87)%1, 0, .21, .52);
    const third = h * pulse((lap+.62)%1, 0, .21, .52);
    const tug = h * pulse((lap+.37)%1, 0, .18, .49);
    const mx = 12 + .93*x + .81*near + 1.34*(first-second) + .65*third - 1.52*hold - 1.03*ripple;
    const my = 12 + .86*y - .76*near + 1.29*(second-third) + .63*first + 1.8*hold - .89*ripple;
    const top = 3 - 1.17*first - .71*second + .82*tug + .48*y + .68*hold;
    const left = 3 - 1.14*third - .71*first + .89*tug + .49*x + .72*hold;
    const bottom = 12 - 1.19*near + .52*x + .49*third - .37*hold - 1.13*tug;
    const edge = 21 + 1.13 * h * wave(t, 1.08, -.14) - .68 * hold + .73 * ripple;
    const right = 12 - .76*near + .51*y + .88*second - 1.36*flick - 1.43*tug;
    set(quilt, { d: `M${mx} ${top}Q${mx+1.28*(first-second)-1.63*tug} 12 ${bottom} 20a1 1 0 0 1-1 1H${left+2}a2 2 0 0 1-2-2V${top+2}a2 2 0 0 1 2-2H${edge-2}a2 2 0 0 1 2 2V${right-1}a1 1 0 0 1-1 1Q12 ${2*my-right} ${left} ${my}` });
    const cx = 18 - .58 * near + .56*x - .86 * tug + .92 * hold + .54*flick;
    const cy = 21 - .78 * near + .54*y - 1.19*tug + 1.48*hold - .48*flick;
    set(stitch, { d: `M${cx-2-.37*tug} ${cy-2-.63*flick}L${cx} ${cy}l${4+.56*tug-.74*hold+.85*flick} ${-4-.46*tug+.75*hold-1.38*flick}` });
  };
};

export const GridLinesHorizontal: Drawing = root => {
  const wires = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const pluck = free * (pulse(click, 0, .14, .32) - .57 * pulse(click, .26, .41, .58) + .29 * pulse(click, .53, .68, .83) - .13 * pulse(click, .78, .87, 1));
    const answer = free * (pulse(click, .055, .22, .4) - .43 * pulse(click, .35, .51, .73));
    const wind = h * wave(t, 1.64);
    const roll = h * wave(t, .82, -.12);
    const high = 4.41*hold + free*(-2.48*near + 1.03*y) + 2.88*wind - 4.94*pluck;
    const low = 3.72*hold + free*(.79*near + .85*y) - 2.41*h*wave(t, 1.64, -.08) - 3.74*answer;
    const gust = 2.42*x*free + 3.6*roll + 1.74*pluck;
    const echo = 1.78*x*free + 3.27*h*wave(t, .82, -.3) - 1.87*answer;
    set(wires, { d: `M3 9C8 ${9+high+gust} 16 ${9+high-gust} 21 9M3 15C8 ${15+low+echo} 16 ${15+low-echo} 21 15` });
  };
};

export const GridLinesVertical: Drawing = root => {
  const reeds = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const whip = free * (pulse(click, 0, .16, .37) - .6 * pulse(click, .31, .46, .69) + .21 * pulse(click, .61, .76, 1));
    const reply = free * (pulse(click, .07, .27, .48) - .56 * pulse(click, .4, .59, .78) + .19 * pulse(click, .7, .82, 1));
    const lean = free * (1.52*x - 2.52*near) + 3.28*h*wave(t, 1.88) + 3.44*reply;
    const listen = free * (1.41*x - .77*near) + 3.16*h*wave(t, 1.88, -.154) + 4.35*whip;
    const tip = free * 1.67*y + 2.23*h*wave(t, .94, -.08) - 1.29*reply;
    const curl = free * 1.36*y + 1.94*h*wave(t, .94, -.25) - 1.44*whip;
    const a = 9 - 1.25*hold, b = 15 + 1.25*hold;
    set(reeds, { d: `M${a} 21C${a} 14 ${a+lean-tip} 8 ${a+lean} ${3+.37*tip-hold}M${b} 21C${b} 13 ${b+listen-curl} 7 ${b+listen} ${3+.35*curl-hold}` });
  };
};
