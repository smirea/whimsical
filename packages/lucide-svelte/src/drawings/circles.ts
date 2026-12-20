import { mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Squeeze the whole button together. The pointer can turn independently
// within the round interior, with room for both caps even at full reach.
function ring(root: SVGGElement) {
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
}

function arrowButton(root: SVGGElement) {
  ring(root);
  const arrow = part(root, "g");
  return { arrow, head: path(arrow, ""), shaft: path(arrow, "") };
}

// Let the rim finish catching the first impact before the hover
// performance comes back in. Adding both peaks can close the gap.
function hoverWeight(hold: number, click: number) {
  return (1 - hold) * (1 - ramp(click, 0, .19) + ramp(click, .4, .96));
}

export const CircleArrowUp: Drawing = root => {
  const { arrow, head, shaft } = arrowButton(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 1.8;
    const shoot = (1 - hold) * pulse(click, 0, .21, .56);
    const free = hoverWeight(hold, click);
    const play = over * free;
    const look = free - play;
    // The car hits its stop first. The roof springs up and the wings
    // slap down twice before the car rattles back to the counter.
    const lift = play * (pulse(beat, 0, .35, .88) + .63 * pulse(beat, .78, 1.02, 1.42));
    const roof = play * (pulse(beat, .22, .46, .8) - .46 * pulse(beat, .69, .88, 1.13)
      + .6 * pulse(beat, 1, 1.18, 1.56))
      + (1 - hold) * (pulse(click, .11, .34, .56) - .48 * pulse(click, .48, .63, .8) + .28 * pulse(click, .72, .84, 1));
    const flap = play * (pulse(beat, .36, .59, .86) + .7 * pulse(beat, .81, .96, 1.19))
      + (1 - hold) * pulse(click, .22, .46, .72);
    const floor = play * pulse(beat, 1.19, 1.46, 1.73) + .6 * (1 - hold) * pulse(click, .48, .65, .91);
    // The floor springs back under the car just before the next lift.
    const rebound = play * pulse((beat + .28) % 1.8, 0, .2, .46);
    const up = (1.45 * near - .43 * y) * look + 2.1 * lift + 2.25 * shoot - 1.64 * floor - 1.85 * hold + .8 * rebound;
    const stretch = .055 * near * look + .112 * roof - .11 * floor - .14 * hold + .062 * rebound;
    pose(root, { x: .46 * x * free, y: -.68 * roof + .83 * hold + .64 * floor - .59 * rebound, sx: 1 - .63 * stretch, sy: 1 + stretch });
    pose(arrow, { turn: 14 * x * free + 6 * play * wave(t, .9) });
    const tip = 8 - up;
    const span = 4 + .18 * hold + .86 * lift - 1.18 * flap + .6 * floor - .76 * rebound;
    const wing = tip + 4 + 1.53 * flap + .1 * hold - .6 * lift + .63 * rebound;
    set(head, { d: `M${12 + span} ${wing}L12 ${tip}L${12 - span} ${wing}` });
    set(shaft, { d: `M12 ${16 - .7 * up}V${tip}` });
  };
};

export const CircleArrowRight: Drawing = root => {
  const { arrow, head, shaft } = arrowButton(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2;
    const dart = (1 - hold) * pulse(click, 0, .2, .54);
    const free = hoverWeight(hold, click);
    const play = over * free;
    const look = free - play;
    // The turnstile opens as it pushes. Its heavy casing rolls past
    // the arrow, rocks back on its heel and waves the next person on.
    const push = play * (pulse(beat, 0, .42, .96) + .72 * pulse(beat, 1.12, 1.44, 1.94));
    const open = play * (pulse(beat, .18, .55, 1.12) + .8 * pulse(beat, 1.34, 1.61, 2)) + dart;
    const roll = play * (pulse(beat, .23, .61, 1.09) - .75 * pulse(beat, .89, 1.19, 1.52)
      + .6 * pulse(beat, 1.46, 1.7, 2) - .48 * pulse((beat + .23) % 2, 0, .2, .53))
      + (1 - hold) * (pulse(click, .09, .34, .62) - .54 * pulse(click, .49, .67, 1));
    const back = play * (pulse(beat, .71, 1.02, 1.31) + .6 * pulse(beat, 1.58, 1.84, 2));
    const reach = (1.43 * near + .52 * x) * look + 2.06 * push + 2.28 * dart - 1.45 * back - 1.95 * hold;
    const lean = .57 * near * look + roll;
    pose(root, { x: 1.47 * lean + .34 * x * free, y: .52 * y * free + .4 * roll,
      turn: 13 * lean, sx: 1 - .17 * hold - .07 * lean, sy: 1 + .06 * hold + .04 * lean });
    pose(arrow, { turn: 16 * y * free - 9 * push - 6 * dart + 8 * back });
    const tip = 16 + reach;
    const span = 4 + 1.37 * open - 1.06 * hold - .77 * back;
    const elbow = tip - 4 + .96 * open - .71 * hold;
    set(head, { d: `M${elbow} ${12 + span}L${tip} 12L${elbow} ${12 - span}` });
    set(shaft, { d: `M${8 + .88 * reach - .95 * push} 12H${tip}` });
  };
};

export const CircleArrowLeft: Drawing = root => {
  const { arrow, head, shaft } = arrowButton(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.3;
    const stride = (1 - hold) * pulse(click, 0, .23, .61);
    const free = hoverWeight(hold, click);
    const play = over * free;
    const look = free - play;
    // Back up on one heel. The head looks over its shoulder before
    // the planted tail finally lets go and takes a long step left.
    const heel = play * (pulse(beat, 0, .36, .89) + .54 * pulse(beat, 1.68, 2.02, 2.3));
    const peek = play * (pulse(beat, .21, .65, 1.01) - .56 * pulse(beat, 1.23, 1.56, 1.94));
    const step = play * (pulse(beat, .73, 1.06, 1.48) + .7 * pulse(beat, 1.35, 1.63, 1.99)) + stride;
    const rock = play * (pulse(beat, .88, 1.23, 1.61) + .63 * pulse(beat, 1.55, 1.83, 2.25)
      - .53 * pulse((beat + .39) % 2.3, .05, .29, .57))
      + (1 - hold) * (pulse(click, .12, .38, .66) - .55 * pulse(click, .52, .7, 1));
    const brace = hold + heel;
    const tip = 8 - 1.18 * near * look + .59 * x * look + 1.57 * brace - 2.2 * step;
    const tail = 16 + 2.02 * brace - 1.91 * step;
    const kick = 1.29 * near * look + 1.87 * peek + 1.05 * step;
    pose(root, { x: 1.08 * brace - 1.55 * rock + .51 * x * free, y: .45 * y * free - .84 * step,
      turn: 9 * brace - 11 * rock, sx: 1 - .08 * brace + .045 * rock, sy: 1 + .04 * brace - .075 * rock });
    pose(arrow, { turn: -13 * y * free - 11 * peek - 6 * near * look + 6 * step });
    const elbow = tip + 4 - .87 * brace + .52 * step;
    set(head, { d: `M${elbow - 1.44 * peek} 8L${tip} 12L${elbow + 1.44 * peek} 16` });
    set(shaft, { d: `M${tail} ${12 - kick}Q${(tail + tip) / 2} ${12 + .91 * brace + .7 * step} ${tip} 12` });
  };
};

export const CircleArrowDown: Drawing = root => {
  const { arrow, head, shaft } = arrowButton(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 1.7;
    const fall = (1 - hold) * pulse(click, 0, .21, .46);
    const free = hoverWeight(hold, click);
    const play = over * free;
    const look = free - play;
    // Close the wings on the way down. The bottom catches the parcel,
    // then swings it past centre while the wings spring open.
    const lift = play * pulse(beat, 0, .32, .61) + hold;
    const drop = play * (pulse(beat, .4, .64, .94) + .69 * pulse(beat, .87, 1.09, 1.41)) + fall;
    const bounce = (1 - hold) * (pulse(click, .34, .48, .63) + .53 * pulse(click, .7, .81, 1));
    const sag = play * (pulse(beat, .5, .75, 1) + .75 * pulse(beat, .99, 1.22, 1.52))
      + (1 - hold) * (pulse(click, .13, .31, .52) + .68 * pulse(click, .51, .64, .82)) + .54 * near * look;
    const swing = play * (pulse(beat, .63, .91, 1.25) - .81 * pulse(beat, 1.09, 1.42, 1.7));
    const tip = 16 + (1.42 * near + .55 * y) * look - 1.98 * lift + 2.18 * drop - 1.26 * bounce;
    const span = 4 - 1.39 * drop + 1.34 * sag + .56 * swing;
    const fold = tip - 4 - .86 * drop + 1.17 * sag;
    pose(root, { y: 1.03 * sag - .58 * lift - .64 * bounce, x: 1.13 * swing + .54 * x * free,
      turn: -10 * swing, sx: 1 - .15 * lift + .06 * sag, sy: 1 + .075 * lift + .088 * sag - .08 * bounce });
    pose(arrow, { turn: -15 * x * free - 8 * swing });
    set(shaft, { d: `M12 ${8 - 1.63 * lift + 1.1 * drop + 1.22 * sag - .73 * bounce}V${tip}` });
    set(head, { d: `M${12 - span} ${fold}L12 ${tip}L${12 + span} ${fold}` });
  };
};

export const CircleChevronDown: Drawing = root => {
  ring(root);
  const notch = path(root, "");
  return ({ near, x, y, over, open, t, hold, click }) => {
    const beat = t % 2.1;
    const snap = (1 - hold) * pulse(click, 0, .2, .58);
    const free = hoverWeight(hold, click);
    const play = free * over * (1 - open);
    const look = free * (1 - over) * (1 - open);
    // A shallow breath, then a deep pull. The lower lip stays down
    // while the drawer is open, even as the pointer leaves.
    const breath = play * (pulse(beat, 0, .36, .69) + .72 * pulse(beat, 1.04, 1.32, 1.65));
    const nod = play * (pulse(beat, .39, .75, 1.21) + .75 * pulse(beat, 1.39, 1.66, 2.1))
      + snap + .45 * (1 - hold) * pulse(click, .53, .71, 1);
    const jaw = play * (pulse(beat, .55, .89, 1.38) + .78 * pulse((beat + .63) % 2.1, .03, .36, .8))
      + (1 - hold) * (pulse(click, .1, .36, .61) - .44 * pulse(click, .49, .66, .83) + .28 * pulse(click, .69, .84, 1));
    const down = (1 - hold - snap) * open;
    const dip = 2.08 * down + (1.48 * near + .58 * y) * look + 2.8 * nod;
    const tip = 14 + dip - .86 * breath - .48 * hold;
    const end = 10 + .58 * dip + .28 * breath + .48 * hold;
    const span = 4 + .92 * breath + 1.18 * hold - .64 * nod;
    const stretch = .057 * near * look + .091 * down + .089 * jaw - .09 * breath - .14 * hold;
    pose(root, { y: 1.02 * down + .59 * near * look + .91 * jaw + .6 * hold,
      x: .55 * x * free, sy: 1 + stretch, sx: 1 - .56 * stretch });
    pose(notch, { turn: -13 * x * free + 6 * play * wave(t, 1.05) });
    set(notch, { d: `M${12 + span} ${end}L12 ${tip}L${12 - span} ${end}` });
  };
};

export const CircleChevronUp: Drawing = root => {
  ring(root);
  const peak = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 1.6;
    const jump = (1 - hold) * pulse(click, 0, .22, .59);
    const free = hoverWeight(hold, click);
    const play = free * over;
    const look = free - play;
    // The first hop takes up the slack. The cord catches on the
    // second one, pulling the whole ring clear of the sill.
    const first = play * pulse(beat, 0, .24, .53);
    const high = play * pulse(beat, .5, .84, 1.27) + jump;
    const toes = play * (.56 * pulse(beat, .1, .34, .57) + pulse(beat, .64, .99, 1.32))
      + (1 - hold) * (pulse(click, .1, .34, .59) + .32 * pulse(click, .71, .84, 1));
    const land = play * (.71 * pulse(beat, .37, .52, .71) + pulse(beat, 1.12, 1.31, 1.6))
      + (1 - hold) * pulse(click, .44, .62, .85);
    const tucked = .58 * first + high + .54 * near * look;
    const low = hold + .71 * land;
    const tip = 10 - 3.34 * tucked + .6 * y * look + 2.23 * low;
    const end = 14 - 2.48 * tucked + 1.06 * low;
    const span = 4 - 1.34 * tucked + 1.35 * low;
    pose(root, { x: .59 * x * free + .59 * (first - high), y: -1.57 * toes + .97 * low - .47 * near * look,
      sx: 1 + .105 * low - .095 * toes, sy: 1 - .145 * low + .068 * toes });
    pose(peak, { turn: 14 * x * free + 9 * first - 7 * high + 6 * land });
    set(peak, { d: `M${12 - span} ${end}L12 ${tip}L${12 + span} ${end}` });
  };
};

export const CircleChevronLeft: Drawing = root => {
  ring(root);
  const crease = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.2;
    const flick = (1 - hold) * pulse(click, 0, .23, .6);
    const free = hoverWeight(hold, click);
    const play = over * free;
    const look = free - play;
    // Pinch the page at the crease, peel it up by one corner and
    // let the two loose ends fan back out as the page falls.
    const pinch = play * (pulse(beat, 0, .31, .89) + .62 * pulse(beat, 1.34, 1.67, 2.15))
      + .71 * near * look + flick;
    const peel = play * (pulse(beat, .25, .67, 1.19) + .63 * pulse(beat, 1.56, 1.87, 2.2)) + flick;
    const fan = play * pulse(beat, .79, 1.16, 1.64) + (1 - hold) * pulse(click, .43, .64, .93);
    const page = play * (pulse(beat, .41, .87, 1.35) - .66 * pulse(beat, 1.14, 1.49, 1.87)
      + .55 * pulse((beat + .33) % 2.2, .02, .2, .53))
      + (1 - hold) * (pulse(click, .12, .37, .66) - .55 * pulse(click, .53, .72, 1));
    const point = 10 - 1.95 * pinch - 2.38 * peel + 1.84 * hold + .54 * x * look;
    const end = 14 - .4 * pinch - 2.21 * peel + .73 * hold - 1.31 * fan;
    const span = 4 - 1.43 * pinch + 1.52 * fan + .87 * hold;
    pose(root, { x: -1.13 * page + .78 * hold + .56 * x * free, y: -.95 * peel + .63 * y * free,
      turn: -18 * page + 13 * hold, sx: 1 - .154 * page - .076 * hold, sy: 1 + .053 * page });
    pose(crease, { turn: -13 * y * free + 10 * peel - 7 * fan });
    set(crease, { d: `M${end - 1.24 * pinch} ${12 + span}L${point} 12L${end + .86 * pinch} ${12 - span}` });
  };
};

export const CircleChevronRight: Drawing = root => {
  ring(root);
  const door = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.4;
    const sweep = (1 - hold) * pulse(click, 0, .21, .59);
    const free = hoverWeight(hold, click);
    const play = free * over;
    const look = free - play;
    // The lower arm swings clear first. Only after stepping aside does
    // the doorman bow, straighten up and pull the door to behind you.
    const wide = play * (ramp(beat, 0, .43) - ramp(beat, 1.03, 1.66))
      + .74 * near * look + sweep;
    const step = play * (pulse(beat, .28, .74, 1.4) + .64 * pulse(beat, 1.53, 1.88, 2.4)) + sweep;
    const bow = play * (pulse(beat, .53, .98, 1.45) + .61 * pulse(beat, 1.43, 1.71, 2.13))
      + .43 * near * look + (1 - hold) * (pulse(click, .11, .39, .67) - .42 * pulse(click, .56, .73, 1));
    const close = play * (pulse(beat, 1.13, 1.51, 1.86) + .81 * pulse((beat + .54) % 2.4, .12, .46, .8)) + hold;
    const lead = play * (pulse(beat, 0, .25, .62) - pulse(beat, 1.21, 1.54, 1.99));
    const point = 14 + 2.95 * step + 1.64 * near * look + .58 * x * look - 1.64 * close;
    const end = point - 4 + 1.13 * wide - .64 * close;
    const span = 4 + 1.48 * wide - 1.52 * close;
    pose(root, { x: .91 * step + .45 * x * free - .54 * close, y: 1.76 * bow + .37 * y * free,
      turn: 10 * bow, sy: 1 - .14 * bow, sx: 1 + .06 * bow - .078 * close });
    pose(door, { turn: 14 * y * free + 9 * lead - 6 * step });
    set(door, { d: `M${end} ${12 - span + .78 * lead}L${point} 12L${end} ${12 + span + .78 * lead}` });
  };
};

export const CircleUser: Drawing = root => {
  ring(root);
  const head = part(root, "circle");
  const shoulders = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.3;
    const pop = (1 - hold) * pulse(click, 0, .21, .59);
    const free = hoverWeight(hold, click);
    const play = free * over;
    const look = free - play;
    // Peek around one customer, then the other. The shrug catches up
    // with the chin just as the clerk is looking back the other way.
    const left = play * pulse(beat, 0, .43, 1.02);
    const right = play * pulse(beat, .75, 1.22, 1.88);
    const shrug = play * (.84 * pulse(beat, .32, .69, 1.11) + pulse(beat, 1.18, 1.59, 2.28));
    const rise = play * pulse((beat + .59) % 2.3, .03, .31, .64);
    const duck = play * pulse((beat + .29) % 2.3, 0, .26, .59);
    const square = (1 - hold) * pulse(click, .09, .36, .7);
    const rock = (1 - hold) * (pulse(click, .11, .32, .58) - .58 * pulse(click, .48, .68, 1));
    const glance = 2.82 * (right - left) - 1.35 * rise + 2.1 * x * look + .53 * x * play;
    const chin = 10 - .76 * near * look + .67 * y * look + .58 * (left + right)
      - 1.35 * shrug - 1.16 * rise + .68 * duck + .55 * hold - 1.64 * pop;
    pose(root, { turn: 9 * rock + 4 * (left - right), y: .56 * y * look - .83 * pop - .64 * shrug + .68 * duck,
      sy: 1 - .087 * hold + .052 * pop + .072 * rise - .061 * duck, sx: 1 + .047 * hold - .03 * pop });
    set(head, { cx: 12 + glance, cy: chin, r: 3 - .39 * hold - .16 * (left + right) });

    // Both sleeves end exactly on the round window, even mid-shrug.
    const width = 5 + 1.1 * square + .65 * shrug - .69 * hold;
    const rim = 12 + Math.sqrt(100 - width * width);
    const top = 17 - 1.34 * shrug - .47 * near * look - .5 * square + .32 * hold
      + .65 * (left + right) + .37 * duck;
    const corner = top + 2;
    pose(shoulders, { turn: -9 * near * look - 4 * x * free + 7 * (left - right) });
    set(shoulders, { d: `M${12 - width} ${rim}V${corner}a2 2 0 0 1 2-2h${2 * width - 4}a2 2 0 0 1 2 2V${rim}` });
  };
};

export const CircleDot: Drawing = root => {
  const marble = part(root, "circle", { cx: 12, cy: 12, r: 1 });
  ring(root);
  return ({ near, x, y, over, open, t, hold, click }) => {
    const beat = t % 2.5;
    const free = 1 - hold;
    const bounce = free * (ramp(click, 0, .16) - ramp(click, .51, 1));
    const loose = (free - bounce) * (1 - open);
    const play = loose * over;
    const look = loose - play;
    // The saucer tilts first and levels after the marble returns.
    // Change the radius, never the angle, to interrupt a circuit.
    const tilt = play * (pulse(beat, 0, .37, 1.05) - pulse(beat, .75, 1.27, 1.92)
      + .78 * pulse(beat, 1.68, 2.1, 2.5));
    const radius = 4.85 * play * (ramp(beat, .09, .61) - ramp(beat, 1.54, 2.12));
    const angle = Math.PI * 2 * ramp(beat, .35, 1.94) + .52 * y - .26 * x;
    const drop = free * (pulse(click, 0, .21, .41) - .76 * pulse(click, .26, .47, .71) + .42 * pulse(click, .59, .76, 1));
    const spring = free * (pulse(click, .07, .31, .53) - .58 * pulse(click, .45, .63, .81) + .24 * pulse(click, .72, .84, 1));
    const dish = 1 - .19 * hold + .11 * spring;
    pose(root, { x: .62 * x * look + .66 * tilt, y: .62 * y * look + .47 * drop,
      turn: 21 * tilt + 14 * x * look, sx: dish + .06 * tilt, sy: dish - .14 * tilt - .081 * near * look });
    const size = mix(1, 1.84, open) * (free - bounce) + 2.47 * hold + .79 * bounce;
    pose(marble, { x: 2.66 * x * look + radius * Math.cos(angle),
      y: 2.66 * y * look + radius * Math.sin(angle) + 2.64 * drop, sx: size });
  };
};
