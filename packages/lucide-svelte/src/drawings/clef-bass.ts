import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function singing(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .36, .94));
}

export const ClefBass: Drawing = root => {
  const bow = path(root, "");
  const eye = part(root, "circle", { r: 2 });
  const high = path(root, "M19 6h.01");
  const low = path(root, "M19 11h.01");

  return ({ near, x, y, over, t, hold, click }) => {
    const hum = singing(over, hold, click);
    const sway = hum * wave(t, 2.4);
    const beat = hum * wave(t, 1.2, -.13);
    const pop = (1 - hold) * pulse(click, 0, .14, .4);
    const sing = (1 - hold) * (pulse(click, .045, .25, .51) - .36 * pulse(click, .45, .63, .91));
    pose(root, { x: x * .94, y: y * .85 + .73 * hum * wave(t, 1.2, .08), turn: 6 * x + 8 * sway - 6 * hold + 8 * sing });
    const curlX = 5 + .45 * x + 1.25 * sway + 1.65 * hold - 1.65 * sing;
    const curlY = 8 + 1.25 * near + .46 * y + .94 * beat + .6 * hold - 2 * sing;
    const right = 15 - 1.1 * hold + .52 * sway + .6 * sing;
    const top = curlY - 4 - .65 * near + .55 * hold;
    const tip = 5 + 2.4 * hold - 2 * sway - 2 * sing;
    const end = 21 + .8 * hum * wave(t, 2.4, -.2) - 2.36 * hold + .9 * sing;
    set(eye, { cx: curlX + 2, cy: curlY });
    set(bow, { d: `M${curlX} ${curlY} C${curlX} ${top} ${curlX+4} ${top} ${curlX+4} ${top}
      C${right} ${top} ${right} 10 ${right} 10
      C${right} ${17-hold} ${tip} ${end} ${tip} ${end}` });
    pose(high, { cx: 19, cy: 6, x: .5 * sway + pop, y: -1.09 * beat + hold - 2.8 * pop, sx: 1 + .6 * pop });
    const answer = (1 - hold) * pulse(click, .08, .24, .55);
    pose(low, { cx: 19, cy: 11, x: -.45 * sway + answer, y: 1.03 * beat + 2 * answer, sx: 1 + .5 * answer });
  };
};

export const ClefTreble: Drawing = root => {
  const clef = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const air = singing(over, hold, click);
    const climb = air * wave(t, 1.92, -.12);
    const trill = air * wave(t, .48);
    const flick = (1 - hold) * (pulse(click, 0, .14, .33) - .48 * pulse(click, .3, .45, .68));
    const ring = (1 - hold) * (pulse(click, .04, .22, .43) - .55 * pulse(click, .39, .55, .75) + .22 * pulse(click, .71, .8, .98));
    pose(root, { x, y: .85 * y, turn: 8 * x + 5 * climb + 8 * ring - 5 * hold });
    // Both ends of the high loop move with its radius to keep the opening round.
    const r = 2 + .27 * near + .23 * trill - .22 * hold + .34 * ring;
    const loopX = 13 + .8 * x + 1.25 * trill;
    const loopY = 4 - near - 1.7 * climb + 3.1 * hold - 1.3 * ring;
    const tail = air * wave(t, .96, -.21);
    const foot = 2 + .55 * tail + .86 * flick;
    const w = near * .55 + .48 * climb + .5 * hold + .48 * ring;
    const curl = 3 + w + .38 * near - .29 * (loopX - 13);
    set(clef, { d: `M${13.964-1.689*foot} ${19.623+.8955*foot} a${foot} ${foot} 0 0 0 ${1.689*foot} ${-.8955*foot}
      L${loopX-.982*r} ${loopY+.1885*r} a${r} ${r} 0 1 1 ${1.689*r} ${.5185*r}
      C${loopX+.707*r-2} ${loopY+.707*r+2} ${7-w} 8 ${7-w} 13
      a${5+w} 5 0 0 0 ${5+w} 5 a${5+w} 4 0 0 0 ${5+w} -4
      a3 3 0 0 0 -3 -3 a${curl} 2 0 0 0 ${-curl} 2` });
  };
};

export const ContactRound: Drawing = root => {
  const book = part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const head = part(root, "ellipse");
  const shoulders = path(root, "");
  const rings = [8, 16].map(cx => path(root, `M${cx} 2v2`));
  return ({ near, x, y, over, t, hold, click }) => {
    const hello = singing(over, hold, click);
    const lean = hello * wave(t, 2.16);
    const nod = hello * wave(t, 1.08, .19);
    const shrug = (1 - hold) * (pulse(click, 0, .13, .35) - .32 * pulse(click, .34, .47, .7));
    const jump = (1 - hold) * (pulse(click, .075, .245, .48) - .45 * pulse(click, .45, .59, .86));
    pose(root, { x: .94 * x, y: .85 * y + .76 * hello * wave(t, 1.08, -.04), turn: 5 * x + 4.5 * lean - 4 * hold + 4 * jump });
    const chin = 15 + .65 * near + .35 * y + 1.1 * nod + 2.05 * hold - 1.2 * shrug - .94 * jump;
    const offset = 1.22 * x + 1.6 * lean;
    const ry = 4 - .36 * near - .52 * nod - .85 * hold + .21 * jump;
    set(head, { cx: 12 + offset, cy: chin - ry, rx: 4 + .34 * hold, ry });
    const width = 6 + .65 * hello * wave(t, 1.08, -.07) + .85 * shrug;
    set(shoulders, { d: `M${11.915+width} 21 a${width} ${21-chin} 0 1 0 ${-2*width} 0` });
    pose(book, { cy: 21, sy: 1 - .07 * hold + .04 * jump });
    rings.forEach((pin, i) => pose(pin, {
      cx: 8 + 8 * i, cy: 3, y: 1.26 * hold - .72 * jump + .64 * hello * wave(t, .54, -.22 * i),
      turn: (1 - 2 * i) * (14 * near + 24 * shrug) + 24 * hello * wave(t, .54, .25 - .22 * i)
    }));
  };
};

function papers(root: SVGGElement) {
  const back = path(root, "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2");
  const front = part(root, "g");
  part(front, "rect", { width: 14, height: 14, x: 8, y: 8, rx: 2 });
  return { back, front };
}

export const CopyMinus: Drawing = root => {
  const { back, front } = papers(root);
  const carbon = path(front, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const slide = singing(over, hold, click);
    const slip = slide * wave(t, 2.2, -.15);
    const peel = slide * wave(t, 2.2, .05);
    const snap = (1 - hold) * (pulse(click, 0, .15, .39) - .48 * pulse(click, .32, .51, .76));
    const echo = (1 - hold) * pulse(click, .12, .29, .62);
    pose(root, { x, y, turn: -4 * near + 2 * x });
    pose(back, { x: -1.1 * peel + .69 * hold - echo, y: -1.1 * slide + 1.23 * slip + .69 * hold, turn: -9 * peel - 5 * echo, cx: 9, cy: 9 });
    pose(front, { x: .96 * peel - .5 * hold, y: -.72 * slip - .5 * hold + .62 * snap, turn: 4 * slip + 5 * snap, cx: 15, cy: 15 });
    const half = 3 - .87 * near - .21 * hold + 1.87 * snap;
    const center = 15 + 1.83 * slip + .39 * x;
    set(carbon, { d: `M${center-half} ${15+.7*y-.66*peel} h${2*half}` });
  };
};

export const CopyPlus: Drawing = root => {
  const { back, front } = papers(root);
  const stamp = path(front, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const run = singing(over, hold, click);
    const hop = run * wave(t, .9);
    const twist = run * wave(t, .9, -.21);
    const peel = run * wave(t, 1.8, -.12);
    const spring = (1 - hold) * (pulse(click, 0, .17, .42) - .34 * pulse(click, .4, .55, .78));
    const bounce = (1 - hold) * pulse(click, .085, .25, .58);
    pose(root, { x, y, turn: 4 * near + 2 * x });
    pose(back, { cx: 9, cy: 9, x: -.95 * run + .28 * peel + .66 * hold - 1.72 * spring,
      y: -.72 * run + .65 * peel + .66 * hold - 1.84 * spring, turn: 10 * peel + 12 * spring });
    pose(front, { cx: 15, cy: 15, x: .73 * peel - .52 * hold, y: -1.17 * hop - .52 * hold + .8 * spring, turn: -4 * peel });
    // Stop the twist while both arms still read as an addition sign.
    const arm = 3 - .19 * hop - .23 * hold + .31 * bounce;
    set(stamp, { d: `M15 ${15-arm} v${2*arm} M${15-arm} 15 h${2*arm}` });
    pose(stamp, { cx: 15, cy: 15, x: .52 * x, y: -.98 * near + .24 * y + .78 * run - 1.08 * hop
      + (1.17 + .98 * near) * hold + .68 * bounce, turn: -6 * near + 14 * twist - 7 * bounce });
  };
};

export const CopyX: Drawing = root => {
  const { back, front } = papers(root);
  const blades = path(front, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const snip = singing(over, hold, click);
    const cut = snip * wave(t, .84);
    const recoil = snip * wave(t, .84, -.15);
    const shake = (1 - hold) * (pulse(click, 0, .12, .26) - .8 * pulse(click, .22, .36, .51) + .43 * pulse(click, .48, .64, .86));
    pose(root, { x, y, turn: -3 * near + 2 * x });
    pose(back, { cx: 9, cy: 9, x: -.83 * snip - .5 * recoil + .7 * hold, y: -.58 * snip + .61 * recoil + .7 * hold,
      turn: 8 * snip * wave(t, .42, -.13) - 5 * shake });
    pose(front, { cx: 15, cy: 15, x: .76 * cut - .53 * hold + 1.44 * shake, y: .72 * snip * wave(t, 1.68) - .53 * hold,
      turn: -4 * recoil + 9 * shake });
    const blade = 2.5 - .81 * cut - .84 * hold + .68 * Math.abs(shake);
    const length = 2.5 + .61 * cut + .57 * hold;
    set(blades, { d: `M${15-blade} ${15-length} l${2*blade} ${2*length} M${15-blade} ${15+length} l${2*blade} ${-2*length}` });
    pose(blades, { cx: 15, cy: 15, x: .52 * x, y: .46 * y, turn: 11 * near - 8 * hold - 6 * snip - 6 * shake });
  };
};

export const CpuAi: Drawing = root => {
  const chip = part(root, "rect", { rx: 2 });
  const pins = Array.from({ length: 12 }, (_, i) => path(root, "", { transform: `rotate(${90*Math.floor(i/3)} 12 12)` }));
  const a = path(root, "");
  const iBar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const thought = singing(over, hold, click);
    const nod = thought * wave(t, 1.04);
    const rhyme = thought * wave(t, 1.04, -.32);
    const flare = (1 - hold) * (pulse(click, 0, .14, .37) - .25 * pulse(click, .33, .51, .77));
    const hop = (1 - hold) * (pulse(click, .06, .22, .43) - .4 * pulse(click, .39, .56, .81));
    pose(root, { x: .98 * x, y: .98 * y, turn: 5 * x + 4 * nod + 4 * flare });
    const inset = 4 + .87 * hold - .45 * hop + .24 * rhyme;
    set(chip, { x: inset, y: inset, width: 24 - 2 * inset, height: 24 - 2 * inset });
    pins.forEach((pin, i) => {
      const beat = thought * wave(t, 2.08, .25 - i / 12);
      const at = 12 + (i % 3 - 1) * (5 - hold);
      set(pin, { d: `M${at} ${inset} v${-2-.56*thought-1.46*beat+.85*hold-1.85*flare}` });
    });
    const blink = .61 * near + .21 * hold;
    const tuck = .48 * blink;
    const base = 15 - tuck + .92 * nod - 1.26 * hop + .49 * y;
    set(a, { d: `M8 ${base} v${-4+tuck} a2 2 0 0 1 4 0 v${4-tuck} M8 ${base-2} h4` });
    set(iBar, { d: `M16 ${9+blink+1.15*rhyme-.84*flare+.49*y} v${6-2*blink}` });
  };
};

export const CreativeCommons: Drawing = root => {
  const rim = part(root, "ellipse", { cx: 12, cy: 12 });
  const pair = part(root, "g");
  const left = path(pair, "");
  const right = path(pair, "M17 9.3a2.8 2.8 0 0 0-3.5 1 3.1 3.1 0 0 0 0 3.4 2.7 2.7 0 0 0 3.5 1");
  return ({ near, x, y, over, t, hold, click }) => {
    const wheel = singing(over, hold, click);
    const roll = wheel * wave(t, 2);
    const parting = wheel * wave(t, 1, -.18);
    const jump = (1 - hold) * (pulse(click, 0, .16, .41) - .27 * pulse(click, .38, .54, .8));
    const wobble = (1 - hold) * pulse(click, .13, .32, .62);
    pose(root, { x: 1.16 * x, y: 1.16 * y });
    set(rim, { rx: 10 + .59 * near + .71 * parting + .84 * jump, ry: 10 - .58 * near - .74 * parting - 1.08 * hold + wobble });
    pose(rim, { turn: 24 * roll + 12 * x - 29 * wobble });
    pose(pair, { turn: -9 * near + 6 * x + 16 * roll + 14 * jump, y: .51 * y + .59 * wheel * wave(t, 1, .08) });
    const apart = .26 * near + .54 * parting + .96 * jump - .58 * hold;
    const open = .76 * near + .36 * roll;
    set(left, { d: `M10 ${9.3-open} a2.8 2.8 0 0 0 -3.5 ${1+open} 3.1 3.1 0 0 0 0 3.4 2.7 2.7 0 0 0 3.5 ${1+open}` });
    pose(left, { cx: 8, x: -apart, turn: -6 * parting - 5 * jump });
    pose(right, { cx: 15, x: apart, turn: 7 * parting + 5 * jump });
  };
};

export const DiamondPlus: Drawing = root => {
  const jewel = path(root, "M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0z");
  const glint = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const light = singing(over, hold, click);
    const rock = light * wave(t, 1.84);
    const flash = light * wave(t, .92, -.08);
    const burst = (1 - hold) * (pulse(click, 0, .14, .35) - .46 * pulse(click, .31, .47, .7));
    const settle = (1 - hold) * (pulse(click, .05, .26, .49) - .45 * pulse(click, .44, .61, .9));
    pose(root, { x: 1.04 * x + .82 * rock, y: 1.04 * y + .67 * flash });
    pose(jewel, { turn: 12 * near + 5 * x - 10 * light + 15 * rock - 17 * hold - 24 * settle,
      sx: 1 + .05 * light + .04 * flash - .12 * hold + .09 * burst, sy: 1 + .05 * light - .04 * flash - .17 * hold + .09 * burst });
    const h = 4 + 1.16 * flash - .82 * hold + 1.72 * burst;
    const v = 4 + 1.04 * light * wave(t, .92, -.31) - .82 * hold + 1.72 * burst;
    set(glint, { d: `M${12-h} 12h${2*h} M12 ${12-v}v${2*v}` });
    pose(glint, { turn: 4 * rock + 4 * burst, x: .42 * x, y: .42 * y });
  };
};

export const DiscAlbum: Drawing = root => {
  const sleeve = part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const groove = part(root, "ellipse");
  const spindle = path(root, "M12 12h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const dance = singing(over, hold, click);
    const sway = dance * wave(t, 2.25);
    const beat = dance * wave(t, .75, .14);
    const spin = (1 - hold) * (pulse(click, 0, .16, .39) - .5 * pulse(click, .33, .49, .69) + .22 * pulse(click, .6, .73, .96));
    const skip = (1 - hold) * pulse(click, .09, .265, .53);
    pose(root, { x: x + .56 * sway, y: y - .6 * beat });
    pose(sleeve, { turn: -6 * near + 4 * x + 12 * sway + 3 * beat + 9 * hold + 12 * spin,
      sx: 1 - .09 * hold });
    const reach = near * (1 - over) * (1 - hold);
    const radius = 5 - .59 * dance - .48 * Math.abs(spin) - .32 * skip;
    set(groove, { cx: 12 + .83 * x * (1 - over) * (1 - Math.abs(spin)) + 1.24 * dance * wave(t, 2.25, .25) + 1.34 * spin,
      cy: 12 + .83 * y * (1 - over) * (1 - skip) + 1.24 * sway + .82 * hold - 1.04 * skip,
      rx: radius + .28 * reach + .24 * beat + .23 * spin, ry: radius - .93 * reach - .23 * beat - .69 * hold + .28 * skip });
    pose(groove, { turn: 24 * reach + 13 * beat + 22 * spin });
    pose(spindle, { y: 1.64 * hold - .79 * spin, sx: 1 + .42 * hold + .16 * beat + .27 * skip });
  };
};
