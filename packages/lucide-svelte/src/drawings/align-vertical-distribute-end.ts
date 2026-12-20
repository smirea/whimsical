import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function play(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function block(root: SVGGElement) {
  const rect = part(root, "rect", { rx: 2 });
  return (cx: number, cy: number, width: number, height: number, turn = 0) => {
    set(rect, { x: cx - width / 2, y: cy - height / 2, width, height });
    pose(rect, { cx, cy, turn });
  };
}

// Leave a level seat under the hen. The free ends lift as her weight comes down.
function roost(root: SVGGElement) {
  const hen = block(root);
  const perch = path(root, "");
  return (x: number, base: number, width: number, height: number, dip: number) => {
    const y = base + dip;
    const left = x - width / 2 + 1, right = x + width / 2 - 1;
    hen(x, y - height / 2, width, height);
    set(perch, { d: `M2 ${base - dip * .55} Q${left - 1} ${y} ${left} ${y} H${right} Q${right + 1} ${y} 22 ${base - dip * .55}` });
  };
}

export const AlignVerticalDistributeEnd: Drawing = root => {
  const little = roost(root), big = roost(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const f = 1 - hold, loop = play(over, hold, click);
    const puff = f * (pulse(click, 0, .16, .42) + .36 * pulse(click, .45, .6, .82));
    const follow = f * (pulse(click, .06, .24, .51) + .28 * pulse(click, .5, .68, .92));
    const breath = wave(t, 2.2) * loop;
    const rock = wave(t, 1.1, -.18) * loop;
    const nod = wave(t, 2.2, -.1) * loop;
    const base = 10 + .85 * y - .55 * near;
    little(12 + 1.65 * x + rock, base, 10 + 1.8 * near + 2 * hold - 1.7 * nod + puff,
      6 + .85 * near * f + 1.48 * breath + 1.35 * puff - 1.65 * hold, .78 * hold - .8 * nod - .55 * puff);
    big(12 + .72 * x - .86 * rock, 20 + .85 * y + 1.05 * near, 14 + 1.65 * hold + 1.9 * nod + follow,
      6 - 1.23 * breath + 1.65 * follow - 1.55 * hold, .85 * hold + .61 * nod - .28 * follow);
  };
}

function rafter(root: SVGGElement) {
  const pair = part(root, "g");
  const bat = block(pair);
  const beam = path(pair, "");
  return (top: number, shift: number, width: number, height: number, turn: number) => {
    bat(12 + shift, top + height / 2, width, height);
    set(beam, { d: `M2 ${top}h20` });
    pose(pair, { turn, cy: top });
  };
}

export const AlignVerticalDistributeStart: Drawing = root => {
  const small = rafter(root), large = rafter(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const f = 1 - hold, loop = play(over, hold, click);
    const drop = f * pulse(click, 0, .16, .46);
    const swing = f * (pulse(click, .06, .24, .45) - .64 * pulse(click, .38, .57, .86));
    const high = wave(t, 2.4, .36) * loop, low = wave(t, 2.4) * loop;
    const wing = wave(t, 1.2, -.1) * loop;
    const reach = 1.55 * x * f;
    small(4 + y - .64 * near, -.48 * reach + 2.45 * high - 1.7 * swing, 10 + 2.2 * high - 2 * hold,
      6 - 1.55 * hold + .65 * wing + 1.25 * drop, 2 * x - 6 * high + 6 * swing);
    large(14 + y + .64 * near, reach + 1.58 * low + 1.18 * swing, 14 - 1.95 * low - 3 * hold,
      6 + .72 * near * f - 1.7 * hold - .86 * wing + 1.8 * drop, -4 * x - 7.2 * low - 8 * swing);
  };
}

export const AlignVerticalJustifyCenter: Drawing = root => {
  const top = block(root), bottom = block(root);
  const iron = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const f = 1 - hold, loop = play(over, hold, click);
    const hop = f * (pulse(click, 0, .16, .42) + .45 * pulse(click, .42, .58, .8));
    const flip = wave(t, 1.6), drift = wave(t, .8, .08) * loop;
    const up = loop * (.5 + .5 * flip), down = loop - up;
    const mid = 12 + .73 * y;
    const hot = .46 * (loop * wave(t, .4) + hop);
    set(iron, { d: `M2 ${mid}q5 ${2 * hot} 10 0t10 0` });
    top(12 + 1.52 * x + 1.6 * drift, mid - 7 - near * f - 1.25 * up - 1.14 * hop + 1.35 * hold,
      10 + 2.2 * hold + 2.1 * down - 1.7 * up, 6 - 1.6 * hold - 2 * up - hop, 5 * x * f + 13 * up - 10 * hop);
    bottom(12 + .66 * x - 1.8 * drift, mid + 7 + 1.6 * down + 1.82 * hop - 1.35 * hold,
      14 + 1.65 * near + 1.7 * hold - 3 * down, 6 - 1.6 * hold - 2 * down - hop, -12 * down + 9 * hop);
  };
}

export const AlignVerticalJustifyEnd: Drawing = root => {
  const lid = block(root), base = block(root), floor = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const f = 1 - hold, loop = play(over, hold, click);
    const beat = (t / 1.95) % 1;
    const bounce = loop * (pulse(beat, .07, .26, .5) + .64 * pulse(beat, .5, .65, .82));
    const spring = f * (pulse(click, 0, .17, .39) + .42 * pulse(click, .4, .55, .79));
    const wobble = loop * wave(t, .975, -.15);
    const slide = loop * wave(t, 1.95, .05);
    const weight = .9 * near + 1.28 * loop * wave(t, .975, .15);
    const plank = 22 + .94 * y - .19 * near - 1.42 * spring;
    set(floor, { d: `M2 ${plank - .43 * weight + .32 * hold}q10 ${2 * weight + 1.4 * hold - 1.1 * spring} 20 0` });
    base(12 - .78 * x + 2.72 * slide, plank - 7 - .17 * weight + 1.45 * hold - .55 * spring,
      14 + near + 1.8 * hold - 1.4 * wobble, 6 - 1.45 * hold - .75 * bounce, -3 * slide);
    lid(12 + 1.5 * x - .86 * y + 1.35 * wobble, plank - 17 + 3.63 * hold - 2.3 * bounce - 1.08 * spring - .24 * weight,
      10 + 2.55 * hold, 6 - 1.7 * hold - .48 * spring, (8 * x + 4.5 * y) * f + (7 + 5 * bounce) * wobble - 10 * spring);
  };
}

export const AlignVerticalJustifyStart: Drawing = root => {
  const top = block(root), drip = block(root), eave = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const f = 1 - hold, loop = play(over, hold, click);
    const beat = (t / 2.1) % 1;
    const thaw = loop * (pulse(beat, 0, .33, .47) + .64 * pulse(beat, .48, .75, .87));
    const fall = loop * (pulse(beat, .14, .52, .63) + .76 * pulse(beat, .63, .91, 1));
    const kick = f * pulse(click, 0, .175, .43);
    const rebound = f * pulse(click, .29, .48, .8);
    const shake = (loop + .75 * rebound) * wave(t, .35);
    const roof = 2 + .76 * y * (1 - kick) + .43 * near - 1.1 * kick;
    const stretch = 1.7 * thaw - .6 * loop + .9 * rebound;
    set(eave, { d: `M2 ${roof + .55 * shake} L22 ${roof - .55 * shake}` });
    top(12 + .85 * x + .87 * shake, roof + 7 + stretch / 2 - 1.21 * hold,
      10 + 2 * hold - 2.1 * thaw, 6 - 1.75 * hold + stretch, 2.7 * shake);
    const length = .9 * near * f + 3.1 * fall - 1.6 * loop + 2.1 * kick;
    drip(12 + 1.9 * x + 1.65 * loop * wave(t, 1.05, -.2), roof + 17 + stretch + length / 2 - 3.65 * hold,
      14 - .6 * near + 2.5 * hold + .65 * loop - 2 * fall - 1.4 * kick, 6 + length - 1.65 * hold);
  };
}

export const AlignVerticalSpaceAround: Drawing = root => {
  const walker = block(root);
  const sky = path(root, "M2 4H22"), floor = path(root, "M2 20H22");
  return ({ near, x, y, over, hold, click, t }) => {
    const f = 1 - hold, loop = play(over, hold, click);
    const leap = f * (pulse(click, 0, .15, .38) + .35 * pulse(click, .4, .56, .8));
    const step = loop * wave(t, 2.25);
    const arms = loop * wave(t, 1.125, .08);
    const tip = 5 * x * f + 8.2 * step;
    const split = near * f + 1.85 * leap - 2.4 * hold + .45 * arms + .65 * step * step;
    pose(sky, { y: y - split, turn: tip, cy: 4 });
    pose(floor, { y: y + split, turn: -tip, cy: 20 });
    walker(12 + 2.1 * x + 4 * step, 12 + y + .65 * arms, 10 + 3 * hold + 1.5 * arms,
      6 - 1.7 * hold, 11 * x * f - 16 * step + 9 * arms - 13 * leap);
  };
}

export const AlignVerticalSpaceBetween: Drawing = root => {
  const high = rafter(root);
  const bass = block(root), rail = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const f = 1 - hold, loop = play(over, hold, click);
    const beat = (t / 2.4) % 1;
    const air = loop * (pulse(beat, 0, .25, .51) + .67 * pulse(beat, .51, .65, .77) + .48 * pulse(beat, .77, .9, 1));
    const fling = f * (pulse(click, 0, .17, .42) + .4 * pulse(click, .44, .59, .8));
    const swell = 3.25 * air - 1.86 * loop + 1.75 * fling;
    const span = 9 + 1.2 * near * f + swell - 2.92 * hold;
    const lift = .9 * y + .68 * loop * wave(t, 2.4, .12);
    const squeeze = 1.15 * loop * wave(t, .8, -.12) - 1.65 * swell + 3 * hold;
    const h = 6 + .47 * swell - 1.65 * hold;
    const foot = 12 + lift + span;
    high(12 + lift - span, 1.7 * x, 10 + squeeze, h, 0);
    bass(12 - 1.55 * x, foot - h / 2, 14 + squeeze, h);
    set(rail, { d: `M2 ${foot}h20` });
  };
}

export const BotCheck: Drawing = root => {
  const head = part(root, "g");
  path(head, "M2 14h2M20 13.5V10a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h6");
  const aerial = path(head, "");
  const eyes = path(head, "");
  const tick = path(head, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const f = 1 - hold, loop = play(over, hold, click);
    const beat = (t / 2) % 1;
    const glance = loop * pulse(beat, .08, .35, .74);
    const blink = loop * (pulse(beat, .46, .51, .56) + pulse(beat, .6, .645, .69));
    const stamp = f * pulse(click, 0, .16, .43);
    const snap = f * (pulse(click, .035, .215, .42) - .55 * pulse(click, .4, .55, .81));
    const wag = loop * wave(t, 1, .16);
    const nod = loop * wave(t, 2);
    const peek = loop * wave(t, 1, -.02);
    pose(head, { x: .72 * x + .85 * peek, y: .85 * y + 1.86 * hold - stamp + .93 * nod, turn: 4 * x + 8 * nod - 6 * stamp, cy: 14 });
    const mast = 12 + x + 2.4 * wag - 2.35 * snap;
    const tip = 4 - near * f + 1.31 * hold - 1.3 * snap;
    set(aerial, { d: `M12 8L${mast} ${tip}l-4 ${1.45 * wag + .18 * hold - snap}` });
    const dx = 1.24 * x + .75 * glance - .5 * hold;
    const dy = .84 * y + .76 * glance + .6 * hold;
    const lid = 1 - .99 * blink - .45 * hold;
    set(eyes, { d: `M${9 + dx} ${14 + dy - lid}v${2 * lid}m6 ${-2 * lid}v${2 * lid}` });
    const ink = 4 - 1.85 * loop * pulse(beat, .26, .44, .65) + 1.62 * stamp - .72 * hold;
    set(tick, { d: `M${16 - .83 * stamp} ${19 + .56 * glance}L18 ${21 + .85 * stamp + .56 * glance}l${ink} ${-ink}` });
  };
}

export const BotOff: Drawing = root => {
  const body = part(root, "g");
  const right = path(body, ""), aerial = path(body, ""), eye = path(body, "");
  path(body, "M2 14h2M8 8H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 1.414-.586");
  const handle = path(body, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const f = 1 - hold, loop = play(over, hold, click);
    const beat = (t / 2.35) % 1;
    const thought = loop * (pulse(beat, .34, .41, .5) + .8 * pulse(beat, .54, .6, .71));
    const rock = loop * wave(t, 2.35, .1);
    const sag = loop * wave(t, 1.175, -.17);
    const catchUp = f * (pulse(click, 0, .155, .39) - .42 * pulse(click, .36, .53, .79));
    const nod = f * (pulse(click, .04, .24, .47) - .64 * pulse(click, .43, .6, .9));
    pose(body, { x: 1.14 * x, y: .94 * y + 1.56 * hold + .68 * sag - .85 * catchUp,
      turn: 4.6 * x + 6.5 * rock + 6 * hold - 7.3 * catchUp });
    // The broom stays against both cut edges while its free ends sway.
    const flex = .74 * rock + .9 * catchUp - .68 * hold;
    set(handle, { d: `M${22 - flex} 22L19.414 19.414L8 8L${2 + flex} 2` });
    const ear = 20 + 1.92 * thought + .58 * x - .55 * hold;
    const twitch = 14 - 1.38 * thought + .66 * sag;
    const tilt = near + .88 * sag + .72 * hold - 1.14 * nod;
    set(right, { d: `M${13.67 + 1.46 * tilt} 8H${ear - 2}a2 2 0 0 1 2 2V${twitch + .33}M${ear} ${twitch}h2` });
    set(aerial, { d: `M${9.67 + 1.02 * tilt} ${4 + 1.15 * tilt}L${12 + 1.02 * tilt} ${4 + .49 * tilt}L${12 + 1.16 * tilt} ${6.33 + .2 * tilt}` });
    set(eye, { d: `M${9 + .6 * x + .3 * y - .64 * thought} ${13 + .48 * x + .44 * y + .85 * hold + .36 * near + .21 * sag}v2` });
  };
}

function ledger(root: SVGGElement, side: number) {
  const cover = path(root, "");
  return (x: number, y: number, lean: number, height: number) => {
    const top = 12 + y - height / 2;
    const spine = 12 + x + side * 8;
    const corner = spine - 2 * side;
    const middle = spine - lean * side;
    const arc = side === 1 ? 1 : 0;
    set(cover, { d: `M${corner - side} ${top}h${side}a2 2 0 0 ${arc} ${2 * side} 2L${middle} ${10 + y}a2 2 0 0 ${1 - arc} ${side * 2} 2a2 2 0 0 ${1 - arc} ${-side * 2} 2L${spine} ${top + height - 2}a2 2 0 0 ${arc} ${-side * 2} 2h${-side}` });
  };
}

export const BracesSigma: Drawing = root => {
  const left = ledger(root, -1), right = ledger(root, 1);
  const sum = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const f = 1 - hold, loop = play(over, hold, click);
    const reach = loop * wave(t, 1.8);
    const fold = loop * wave(t, .9, .12);
    const spring = f * (pulse(click, 0, .155, .4) + .36 * pulse(click, .43, .6, .86));
    const stretch = f * (pulse(click, .04, .22, .42) - .55 * pulse(click, .39, .53, .77));
    const spread = 1.26 * near * f + 1.3 * spring - 1.56 * hold;
    const center = .98 * x;
    left(center - spread, y + 1.2 * reach, 1.85 * reach, 18 + 1.6 * fold - 1.6 * hold + 1.6 * near);
    right(center + spread, y - 1.2 * reach, -1.85 * reach, 18 + .7 * fold - 1.6 * hold + 1.6 * near);
    const mid = 12 + 1.3 * y + .56 * fold;
    const half = 4 + near + 1.25 * fold - 1.32 * hold + 1.82 * stretch;
    const cx = 12 + 1.4 * x + 1.5 * reach;
    const width = 3 + .64 * near * f - .44 * fold - .45 * hold;
    const elbow = cx - 1.143 + 1.05 * near + .54 * fold + .68 * stretch;
    set(sum, { d: `M${cx + width} ${mid - half + 1}a1 1 0 0 0-.999-1H${cx - width + .499}a.5.5 0 0 0-.416.777L${elbow} ${mid - .553}a1 1 0 0 1 0 1.107L${cx - width + .083} ${mid + half - .776}a.5.5 0 0 0 .416.776H${cx + width - .899}a.9.9 0 0 0 .9-.9` });
  };
}
