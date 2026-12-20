import { part, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const Smile: Drawing = root => {
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const eyes = part(root, "path");
  const mouth = part(root, "path");
  let lastClick = 1;
  let cheek = -1;

  return ({ near, x, y, over, open, hold, t, click }) => {
    // Wink toward the press and keep that eye closed as the gaze moves
    // into the picker. Centred taps and keyboard activations take turns.
    if (click < lastClick) cheek = Math.abs(x) > .12 ? Math.sign(x) : -cheek;
    lastClick = click;
    // A fresh press can interrupt the wink. Its release reveals the live gaze.
    const wink = (1 - hold) * ramp(click, .025, .2) * (1 - ramp(click, .66, .97));
    const free = 1 - hold - wink;
    const grin = over * free;
    const curious = ramp(near, 0, .54) * (free - grin);
    const surprise = ramp(near, .72, .99) * (free - grin) * (1 - over);
    const look = free - .68 * grin * (1 - open);

    // Let the eyes find the visitor before the rest of the face turns.
    const follow = look * ramp(near, .18, .86);

    // The eyes lead two quick laughs, then the cheeks draw in for another breath.
    const beat = t % 1.95;
    const first = pulse(beat, .05, .19, .35);
    const second = pulse(beat, .36, .51, .68);
    const play = grin * (1 - .75 * open);
    // A sideways check for witnesses, then one giggle slips out.
    const glance = grin * (1 - open) * pulse(beat, .79, 1.12, 1.46) * (1 - 2 * ramp(x, .04, .35));
    const giggle = pulse(beat, 1.32, 1.48, 1.65);
    const lift = play * (first + .78 * second + .68 * giggle);
    const land = play * (pulse(beat, 0, .06, .13) + .85 * pulse(beat, .27, .35, .44) + .55 * pulse(beat, .6, .69, .84) + .86 * pulse(beat, 1.59, 1.7, 1.89));
    const laugh = play * (pulse(beat, .09, .23, .38) + .85 * pulse(beat, .4, .55, .71) + .68 * pulse(beat, 1.38, 1.54, 1.71));
    const inhale = grin * (1 - .6 * open) * (ramp(beat, .74, 1.22) - ramp(beat, 1.38, 1.93));
    const pause = grin * (1 - open) * pulse(beat, .88, 1.24, 1.47);
    const blink = grin * open * ramp(pulse(t % 3.6, 1.55, 1.64, 1.76), .05, .88);
    const happy = grin * (1 - open) * ramp(first + second + giggle, .06, .74);

    const breath = grin * wave(t, 1.95 / 2);
    const pop = wink * pulse(click, .03, .22, .52);
    const squash = .13 * hold + .085 * land - .04 * lift - .04 * pop - .045 * (inhale - pause);
    pose(root, {
      y: .7 * hold + .55 * land - 1.18 * lift - .48 * pop - .73 * inhale,
      turn: 3 * x * follow + 2.1 * breath * (1 - pause) + play * (-9 * first + 8 * second - 10 * giggle) + 5 * inhale - cheek * (7 * wink + 4 * pop),
      sx: 1 + .65 * squash, sy: 1 - squash,
    });

    // Ease both eyes together as the upper rim curves in.
    const gaze = (look - .24 * blink) * (1 + .32 * Math.min(0, y));

    // Fold each arc onto itself for a round-capped pill. Pull its ends apart
    // for a laughing eye, or pinch the middle inward on press.
    function eye(side: number) {
      const squint = side === cheek ? wink : 0;
      const shut = happy + blink + squint;
      const cx = 12 + 2 * x * gaze + 1.17 * glance + side * (3 + .15 * (grin + wink));
      const cy = 9.5 + 1.8 * y * gaze - .64 * curious - .55 * grin + .45 * hold - .5 * wink - .36 * inhale;
      const width = 1.52 * shut + .27 * squint - .4 * blink;
      const height = .5 * (1 - hold) + .55 * curious + .3 * grin + .45 * wink - .2 * shut - .47 * blink + .3 * pause;
      const pinch = side * hold * hold;
      const start = `${cx + pinch - width} ${cy + height - 1.22 * hold}`;
      const end = `${cx + pinch + width} ${cy + height + 1.22 * hold}`;
      return `M${start} Q${cx - 3.55 * pinch} ${cy - 3 * height} ${end}`;
    }
    set(eyes, { d: eye(-1) + eye(1) });

    // Both lips trace the same shallow smile at rest and share their corners
    // as they part. The round O needs vertical tangents at the corners.
    const cx = 12 + x * follow + .52 * wink * cheek + .65 * glance;
    const cy = 15 + .95 * y * follow + .4 * surprise - 1.5 * grin - .45 * hold - .72 * wink - .35 * laugh + .5 * land;
    const width = 4.472 - .91 * curious - .75 * surprise + .15 * laugh - 1.36 * hold + .18 * wink - .96 * inhale - .48 * pause + .9 * play * giggle;
    const bend = width * (.467 + .533 * surprise + .19 * grin + .14 * wink);
    const smirk = 1.2 * wink * cheek + .92 * glance;
    const left = `${cx - width} ${cy + smirk}`;
    const right = `${cx + width} ${cy - smirk}`;
    const top = cy + 2.667 - 5.72 * surprise - 2.1 * grin + 1.05 * pause - .97 * laugh + .5 * land - 2.34 * wink;
    const bottom = cy + 2.667 + .38 * surprise + (2.93 - .82 * open) * grin + .54 * breath * (1 - pause) - 2.54 * pause + .64 * laugh - .47 * land + 2.5 * wink;
    set(mouth, { d: `M${left} C${cx - bend} ${top} ${cx + bend} ${top} ${right} C${cx + bend} ${bottom} ${cx - bend} ${bottom} ${left}Z` });
  };
};
