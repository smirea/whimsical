import { part, path, pose, pulse, set, wave, type Drawing } from "../runtime/art.js";

// The three tides run around the globe in succession. Keep the mouths of
// the bays pinned to the rim while the land inside them recedes.
export const Earth: Drawing = root => {
  const globe = part(root, "g");
  const north = path(globe, ""), west = path(globe, ""), east = path(globe, "");
  part(globe, "circle", { cx: 12, cy: 12, r: 10 });
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const look = free * (1 - .65 * over);
    const wash = free * pulse(click, 0, .17, .55);
    const surge = free * pulse(click, .1, .35, .72);
    const ebb = free * pulse(click, .45, .7, 1);
    const play = over * (free - .8 * wash - .45 * surge);
    const high = wave(t, 2.6), low = wave(t, 2.6, -.24), last = wave(t, 2.6, -.46);
    const swell = play * wave(t, 1.3, 0);
    const tide = .075 * swell + .025 * near * look + .045 * surge - .035 * ebb;
    pose(globe, {
      x: .85 * x * look, y: .85 * y * look,
      sx: 1 + tide - .12 * hold, sy: 1 - .72 * tide - .12 * hold,
      turn: 7 * x * look + 12 * play * low + 7 * wash - 4 * surge,
    });
    const lift = Math.min(2.3, Math.max(-1, (.7 * near - y) * look + 2.05 * high * play + 2.2 * wash - .65 * hold - .9 * ebb));
    const drift = x * look + 1.7 * low * play - wash + surge;
    set(north, { d: `M7 3.34V${5 - .48 * lift}a${3 + drift} ${3 - .52 * lift} 0 0 0 ${3 + drift} ${3 - .52 * lift}a2 2 0 0 1 2 2a2 2 0 0 0 4 0a2 2 0 0 1 2-2L21.17 8` });
    const pull = Math.min(1.45, Math.max(-.58, (.75 * near - .9 * x + .5 * y) * look + 1.6 * low * play + 1.45 * surge - .75 * hold - .7 * ebb));
    set(west, { d: `M11 21.95L${11 - pull} ${18 + .6 * pull}a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2L2.05 11` });
    const draw = Math.min(.95, Math.max(-.55, (.4 * near + .55 * x + .55 * y) * look + last * play + 1.25 * surge - .75 * hold - .75 * ebb));
    set(east, { d: `M21.54 15L${17 + draw} ${15 + draw}a2 2 0 0 0-2 2L15 21.54` });
  };
};

// The first speaker's hat and feet disagree. The A repeats the emphasis
// with a raised crossbar, keeping its two ends on the sloping legs.
export const Languages: Drawing = root => {
  const sign = part(root, "g");
  const cap = path(sign, "M2 5h12M7 2h1");
  const leading = path(sign, ""), trailing = path(sign, "");
  const letter = path(root, ""), crossbar = path(root, "");
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const reply = free * pulse(click, 0, .17, .46);
    const wag = free * (pulse(click, .19, .4, .67) - .55 * pulse(click, .52, .72, 1));
    const play = over * (free - .9 * reply);
    const look = free * (1 - .55 * over);
    const speak = wave(t, 2.1) * play, kick = wave(t, 1.05, -.17) * play;
    const listen = wave(t, 2.1, -.29) * play;
    const tip = (5 * near + 7 * x - 3 * y) * look + 10 * speak - 12 * reply + 5 * wag;
    pose(sign, { cx: 8, cy: 8, turn: tip, x: .65 * hold + .55 * x * look - 1.3 * reply - .45 * listen - .68 * play + .85 * wag, y: .7 * y * look - .6 * speak + .75 * hold - .75 * reply });
    pose(cap, { cx: 8, cy: 5, turn: 10 * kick + 9 * wag + 4 * y * look, y: .75 * hold });
    const step = .9 * kick + .3 * reply - .85 * hold;
    set(leading, { d: `M5 ${8 - .45 * kick}L${11 + step} ${14 - kick}` });
    set(trailing, { d: `M${4 - step} ${14 + kick}L10 8L${12 - .5 * hold} ${5 + .75 * hold + .85 * kick + .7 * wag + .35 * y * look}` });

    const middle = 17 + .55 * x * look - .5 * hold + .35 * listen + .55 * reply;
    const lean = (.55 * x - .6 * near) * look - 1.08 * listen - .6 * hold + .55 * wag + .2 * reply;
    const peak = middle + Math.max(-1.2, Math.min(1.2, lean));
    const top = 12 + y * look - 1.35 * listen + hold - 1.5 * reply;
    const stride = 5 - .95 * hold + 1.5 * reply - .55 * wag + .65 * play * wave(t, 1.05, -.48);
    const foot = 22 - .7 * hold + .65 * y * look - .65 * play * wave(t, 2.1, -.47);
    const bar = Math.max(.53, Math.min(.64, .6 + .04 * hold - .066 * listen - .08 * reply + .035 * wag));
    set(letter, { d: `M${middle + stride} ${foot}L${peak} ${top}L${middle - stride} ${foot}` });
    set(crossbar, { d: `M${peak + (middle - stride - peak) * bar} ${top + (foot - top) * bar}h${2 * stride * bar}` });
  };
};

// One deep breath in the bowl, then two separate steps. The stems
// always share a slant and stay a full four units apart.
export const Pilcrow: Drawing = root => {
  const mark = part(root, "g");
  const leftStem = path(mark, ""), rightStem = path(mark, ""), bowl = path(mark, "");
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const puff = free * pulse(click, 0, .17, .54);
    const right = free * pulse(click, .04, .24, .6);
    const left = free * pulse(click, .17, .38, .74);
    const lift = free * pulse(click, .45, .69, 1);
    const play = over * (free - .85 * puff - .55 * left);
    const look = free * (1 - .6 * over);
    const breath = play * wave(t, 2.4, -.04);
    const shift = play * wave(t, 2.4, -.3);
    const top = 4 + 1.2 * y * look + 1.6 * hold - .95 * breath - puff + .65 * lift;
    const stem = 13 + (1.65 * x + .65 * near) * look + 1.5 * shift + .8 * right - .6 * lift;
    const cheek = 5 - (1.45 * near - x) * look - 2.6 * breath + 3.1 * hold - 2.7 * puff + lift;
    const height = 9 + 1.95 * breath - 2.1 * hold + 1.65 * puff - lift;
    const rx = (stem - cheek) * .5625;
    const foot = 20 - 3.85 * hold - 1.65 * lift + .75 * y * look;
    const stepR = Math.max(top + height + 3.75, foot + 2.35 * right + play * (2.35 * wave(t, 2.4, -.23) - .55 * wave(t, 1.2, -.21)));
    const stepL = Math.max(top + height + 3.75, foot + 2.65 * left + play * (2.4 * wave(t, 2.4, -.43) - .5 * wave(t, 1.2, .39)));
    const lean = -(.95 * x + .55 * near) * look - 1.35 * shift + left - right;
    set(leftStem, { d: `M${stem} ${top}V${stepL}` });
    set(rightStem, { d: `M${stem + 4} ${top}V${stepR}` });
    set(bowl, { d: `M${stem + 6} ${top}H${cheek + rx}a${rx} ${height / 2} 0 0 0 0 ${height}H${stem}` });
    set(mark, { transform: `matrix(1 0 ${lean / 16} 1 ${-top * lean / 16} 0)` });
  };
};

// The little pane runs up to the jump. Each loose end of the frame
// chases it, leaving enough room for the pane to get away.
export const PictureInPicture2: Drawing = root => {
  const frame = path(root, "");
  const pane = part(root, "rect", { rx: 2 });
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2;
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .16, .43);
    const bounce = free * pulse(click, .26, .48, .75);
    const flap = free * (pulse(click, .12, .32, .58) - .55 * pulse(click, .46, .68, 1));
    const play = over * (free - .9 * pop - .7 * bounce);
    const look = free * (1 - .6 * over);
    const slide = play * wave(t, 2, -.025);
    const crouch = play * wave(t, 1, -.04);
    const hop = play * (pulse(beat, .46, .88, 1.37) + .37 * pulse(beat, 1.36, 1.61, 1.92));
    const reach = play * wave(t, 2, -.05);
    const width = 10 - 3.1 * hold + 2.5 * pop - .9 * bounce + 1.25 * crouch;
    const height = 7 - 2 * hold + pop + bounce + 1.2 * hop - 1.05 * crouch;
    const left = Math.max(8.95, 12 + (1.9 * x - .65 * near) * look - 2.65 * slide - 2.6 * hold - 1.7 * pop + bounce);
    const top = 13 + (1.75 * y - .6 * near) * look - 3.65 * hop + .9 * crouch - 3.2 * hold + 1.05 * pop - 1.65 * bounce;
    set(pane, { x: left, y: top, width, height });
    const edge = Math.max(5.5, Math.min(left - 3.45, 8 + (1.6 * x - near) * look - 2.65 * reach + 1.45 * flap));
    const end = Math.min(top - 3.35, 9 + (1.4 * y - near) * look - 1.65 * reach + 1.8 * flap);
    const crown = Math.min(end - 2.3, 4 - 1.45 * hop + .8 * hold - .65 * flap + .8 * crouch);
    const deflect = Math.min(1, (edge - 4) / 5) * (y * look - 1.12 * hop + 1.3 * flap);
    set(frame, { d: `M${21 + Math.min(1, end - crown - 2) * (.75 * reach + .65 * x * look)} ${end}L21 ${crown + 2}a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2V16a2 2 0 0 0 2 2L${edge} ${18 + deflect}` });
  };
};

// The top edge is glued down. Wind bows the paper and catches the
// triangular ear on the way past.
export const StickyNote: Drawing = root => {
  const paper = path(root, "");
  const ear = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const spring = free * pulse(click, 0, .15, .44);
    const flick = free * (pulse(click, .07, .26, .47) - .67 * pulse(click, .35, .55, .77) + .34 * pulse(click, .65, .81, 1));
    const play = over * (free - .75 * pulse(click, 0, .22, .85) * free);
    const look = free * (1 - .64 * over);
    const swing = wave(t, 2.2) * play;
    const curl = wave(t, 1.1, -.18) * play;
    const peel = play * pulse(t % 2.2, 1.1, 1.78, 2.2);
    const fold = Math.min(9.2, 6 + (near - .65 * y) * look - 1.6 * hold + 3.9 * spring - 1.2 * flick + 1.85 * curl + 1.6 * peel);
    const dx = (3.05 * x + .75 * near) * look + 3.5 * swing + 3.6 * flick;
    const dy = (1.95 * y - .75 * near) * look - 1.5 * swing * swing - 1.4 * peel - 1.3 * flick;
    const bow = .7 * swing + .85 * peel + .8 * flick;
    const left = 3 + dx, right = 21 + dx, bottom = 21 + dy;
    const point = 21 - fold, seam = 3 + fold;
    set(paper, { d: `M21 ${seam}a2.4 2.4 0 0 0-.706-1.706L${point + 1.706} 3.706A2.4 2.4 0 0 0 ${point} 3H5a2 2 0 0 0-2 2C${3 + bow} 11 ${left} ${bottom - 6} ${left} ${bottom - 2}a2 2 0 0 0 2 2Q${12 + dx} ${bottom - bow * 1.7} ${right - 2} ${bottom - bow}a2 2 0 0 0 2-2C${right} ${bottom - bow - 4} ${21 + .55 * bow} ${seam + 2} 21 ${seam}Z` });
    set(ear, { d: `M${point} 3v${fold - 1}a1 1 0 0 0 1 1H21` });
  };
};

// Check the row height, then the column width. On the snap back the
// frame extends along each rule in turn and the brass corners square up.
export const Table2: Drawing = root => {
  const frame = part(root, "rect");
  const rules = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const across = free * pulse(click, 0, .15, .48);
    const down = free * pulse(click, .09, .29, .62);
    const settle = free * pulse(click, .38, .64, 1);
    const play = over * (free - .68 * across - .5 * down);
    const look = free * (1 - .62 * over);
    const row = play * wave(t, 2.3, -.1);
    const col = play * wave(t, 2.3, -.35);
    const square = play * wave(t, 1.15, -.27);
    const w = 9 - 1.4 * hold + 1.85 * across - .55 * settle + .85 * col;
    const h = 9 - 1.4 * hold + 1.8 * down - .55 * settle + .85 * row;
    const corner = Math.max(.35, 2 - .75 * near * look + .2 * hold - 1.5 * down + .55 * settle - 1.15 * square);
    set(frame, { x: 12 - w, y: 12 - h, width: 2 * w, height: 2 * h, rx: corner });
    // Let the rules take turns reaching out, keeping the header shallower than the body.
    const inset = 9 + .7 * play - .55 * hold - .72 * settle;
    const vertical = Math.max(16.1 - w, Math.min(13.6, inset + 2.2 * x * look + 2.75 * col + 2.5 * down - 1.55 * across));
    const horizontal = Math.max(16.1 - h, Math.min(10.6, inset + 2.2 * y * look + 2.32 * row + 1.85 * across - 1.3 * down));
    set(rules, { d: `M${12 - w} ${horizontal}h${2 * w}M${vertical} ${12 - h}v${2 * h}` });
  };
};

// A rigid post, a flexible beam and two pendulums. The pans keep
// travelling after the beam has already changed its mind.
export const Scale: Drawing = root => {
  path(root, "M12 3v18");
  path(root, "M7 21h10");
  const beam = path(root, "");
  const left = path(root, ""), right = path(root, "");
  const pan = (node: SVGPathElement, cx: number, top: number, swing: number, drop: number) => {
    const base = cx + Math.min(1.45, Math.max(-1.45, swing));
    const bottom = Math.min(17.65, top + 9 + drop - .06 * swing * swing);
    set(node, { d: `M${cx} ${top + 1}L${base + 3} ${bottom}a5 5 0 0 1-6 0ZV${top}` });
  };
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const kick = free * pulse(click, 0, .15, .48);
    const recoil = free * pulse(click, .22, .4, .7);
    const tail = free * pulse(click, .48, .7, 1);
    const play = over * (free - .9 * kick - .55 * recoil);
    const look = free * (1 - .62 * over);
    const tip = 2.45 * x * look - 3.05 * wave(t, 2.5, .03) * play + 1.45 * kick - 1.3 * recoil + .5 * tail;
    const bow = 7 + (1.65 * y + .35 * near) * look + .95 * wave(t, 1.25, .14) * play + 2.15 * hold - 1.6 * kick + .6 * recoil;
    const endL = Math.max(3.6, bow - tip), endR = Math.max(3.6, bow + tip);
    const sway = 1.55 * wave(t, 2.5, -.24) * play + 1.15 * x * look;
    const flare = 1.35 * wave(t, 1.25, -.21) * play + .65 * near * look + 1.1 * hold;
    // Scale the original arc vertically through flat as the high end rises.
    const arcL = 8.5 * Math.abs(endL - 5), arcR = 8.5 * Math.abs(endR - 5);
    set(beam, { d: `M3 ${endL}h1A17 ${arcL} 0 0 ${endL < 5 ? 1 : 0} 12 5A17 ${arcR} 0 0 ${endR < 5 ? 1 : 0} 20 ${endR}h1` });
    pan(left, 5, endL, sway - flare - 1.85 * recoil + 1.2 * tail, .25 * hold - 1.55 * kick + .8 * tail + 1.25 * wave(t, 1.25, -.06) * play);
    pan(right, 19, endR, sway + flare + 1.85 * kick - 1.4 * recoil, .25 * hold - 1.75 * kick + .65 * recoil + 1.25 * wave(t, 1.25, .22) * play);
  };
};

// The trays are drawn together slowly. A flinch starts in the top tray
// and runs diagonally down to the other one.
export const Ungroup: Drawing = root => {
  const top = part(root, "rect", { x: 3, y: 3, width: 10, height: 7, rx: 2 });
  const bottom = part(root, "rect", { x: 11, y: 14, width: 10, height: 7, rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.2;
    const free = 1 - hold;
    const leap = free * pulse(click, 0, .15, .67);
    const chase = free * pulse(click, .08, .29, .86);
    const settle = free * pulse(click, .53, .74, 1);
    const play = over * (free - .62 * leap - .38 * chase);
    const look = free * (1 - .62 * over);
    const drift = play * pulse(beat, 0, 1, 1.39);
    const meet = play * pulse(beat, .36, 1.08, 1.32);
    const flinch = play * pulse(beat, 1.07, 1.4, 2.14);
    const flee = play * pulse(beat, 1.18, 1.59, 2.2);
    const tilt = play * wave(t, 2.2, -.04);
    const coast = play * wave(t, 2.2, -.085);
    const glance = (x + y) * free * (1 - .85 * over);
    const together = 2.45 * hold + .65 * near * look + .75 * settle;
    pose(top, {
      cx: 8, cy: 6.5, x: together + 1.4 * glance + 1.25 * coast + 1.95 * meet - 1.75 * flinch - 2 * leap,
      y: .19 * together + y * look + .05 * meet - 1.4 * flinch - 1.7 * leap,
      turn: 9 * glance - 11 * meet - 8 * tilt + 12 * flinch + 14 * leap - 6 * settle,
    });
    pose(bottom, {
      cx: 16, cy: 17.5, x: -together + 1.15 * glance - 2.7 * drift - 1.35 * coast + 1.6 * flee + 2 * chase,
      y: -.19 * together + y * look - .12 * drift + 1.65 * flee + 1.8 * chase,
      turn: -8 * glance - 9 * drift + 4.5 * tilt + 10 * flee + 15 * chase - 4 * settle,
    });
  };
};

// The phone stands on its toes to study the monitor's lean. Its
// imitation overshoots while the monitor is already righting itself.
export const MonitorSmartphone: Drawing = root => {
  const monitor = path(root, "");
  const stand = path(root, ""), baseLine = path(root, "");
  const phone = part(root, "rect", { width: 7, rx: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const stretch = free * pulse(click, 0, .16, .49);
    const rise = free * pulse(click, .1, .34, .7);
    const slip = free * pulse(click, .38, .63, 1);
    const play = over * (free - .8 * stretch - .65 * rise);
    const look = free * (1 - .65 * over);
    const teach = play * wave(t, 2.1, .03);
    const watch = play * wave(t, 2.1, -.18);
    const copy = play * wave(t, 2.1, -.34);
    const lean = (1.65 * near + 1.25 * x) * look + 2.55 * teach - 1.25 * rise + .75 * slip;
    const base = Math.min(14.6, 14 + y * look + .6 * hold - 1.6 * rise + .8 * slip + .8 * watch);
    const crown = 3 + 3.55 * hold + 1.1 * y * look - 1.4 * stretch - .6 * rise - .9 * watch;
    const foot = Math.min(10.4, 10 + .85 * x * look - 1.5 * hold - 1.1 * teach + 1.3 * stretch - .8 * slip);
    set(stand, { d: `M10 ${base}L${foot} 18` });
    set(baseLine, { d: `M${foot - 3} 18h4` });
    set(monitor, {
      d: `M18 ${crown + 2}a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2V${base - 2}a2 2 0 0 0 2 2h7`,
      transform: `matrix(1 0 ${-lean / (base - crown)} 1 ${base * lean / (base - crown)} 0)`,
    });
    const bottom = 21 + .75 * y * look + .8 * copy;
    const turn = 5 * x * look + 9 * copy - 5 * rise + 4 * slip;
    // Keep the near corner of the phone below the monitor's open end.
    const limit = bottom - crown - 5.2 - .05 * Math.abs(turn);
    const height = Math.min(limit, 12 + (1.35 * near - 1.45 * y) * look + 2.15 * watch - 3.75 * hold + 2.65 * stretch - 1.25 * rise + .7 * slip);
    set(phone, { x: 15, y: bottom - height, height });
    // Project both tips onto the phone's left edge normal. Allow its 3.5 half-width plus a 3.45 gap.
    const cy = bottom - height / 2;
    const angle = turn * Math.PI / 180;
    const sin = Math.sin(angle), cos = Math.cos(angle);
    const fromFoot = foot + 1 + (6.95 + (18 - cy) * sin) / cos;
    const fromScreen = 11 + (6.95 + (base - cy) * sin) / cos;
    const dx = .45 * x * look + .8 * copy + .7 * stretch;
    pose(phone, { cx: 18.5, cy, x: Math.max(dx, Math.max(fromFoot, fromScreen) - 18.5), turn });
  };
};

// The shoulder curls protectively around the box. Check the clasp twice
// without letting either end of the shackle leave the lid.
export const UserLock: Drawing = root => {
  const head = part(root, "circle", { r: 4 });
  const shoulder = path(root, "");
  const clasp = path(root, "");
  const box = part(root, "rect", { width: 8, height: 5, rx: .899 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const bounce = free * pulse(click, 0, .16, .45);
    const lift = free * pulse(click, .09, .32, .64);
    const settle = free * pulse(click, .31, .56, 1);
    const play = over * (free - .8 * bounce - .62 * lift);
    const look = free * (1 - .55 * over);
    const beat = t % 2.3;
    const cover = play * wave(t, 2.3);
    const check = play * pulse(beat, .29, .88, 1.49);
    const jiggle = check * wave(t, .575, .15);
    const glance = play * wave(t, 2.3, .06);
    const nod = play * wave(t, 1.15, -.22);
    const turn = 10 + 1.85 * x * look + 2.5 * glance + .85 * hold - 1.15 * lift + .6 * settle;
    const hy = 7 + 1.55 * y * look + nod + 2.3 * hold - 2.05 * lift + .7 * settle;
    const cx = 17 + .85 * x * look + 1.75 * jiggle + .65 * cover + .65 * bounce;
    const lid = 16 + .65 * y * look - 1.95 * bounce + .9 * lift - .55 * settle - .95 * cover + .8 * check;
    const latch = 2 - .95 * hold - .95 * check - 1.15 * bounce + .65 * settle;
    const clearance = Math.sqrt(Math.max(0, 9 ** 2 - (lid - latch - hy) ** 2));
    set(head, { cx: Math.min(turn, cx - clearance), cy: hy });
    set(box, { x: cx - 4, y: lid });
    set(clasp, { d: `M${cx + 2} ${lid}v${-latch}a2 2 0 0 0-4 0v${latch}` });
    const reach = (1.2 * near + .6 * x) * look + 1.8 * cover + 1.15 * hold - 1.4 * settle;
    const top = Math.min(16.8, Math.max(hy + 6.85, 15 - reach - .85 * lift));
    const end = Math.min(cx - 7, 9.5 + reach);
    const start = Math.min(end - 4.8, 3 + 1.05 * x * look + .9 * reach - hold);
    set(shoulder, { d: `M${end} ${top}H${start + 4}a4 4 0 0 0-4 4V21` });
  };
};
