import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, 0.4, 1));
}

function beetle(root: SVGGElement) {
  const front = path(root, "M3 5a4 4 0 0 0 3.55 3.97");
  const far = path(root, "M21 5a4 4 0 0 1-3.55 3.97");
  const middle = path(root, "M6 13H2");
  const back = path(root, "M3 21a4 4 0 0 1 3.81-4");
  const left = path(root, "m8 2 1.88 1.88");
  const right = path(root, "M14.12 3.88 16 2");
  return (a: number, b: number, c: number, d: number, look: number, spread: number) => {
    pose(front, { cx: 6.55, cy: 8.97, turn: a });
    pose(far, { cx: 17.45, cy: 8.97, turn: b });
    pose(middle, { cx: 6, cy: 13, turn: c });
    pose(back, { cx: 6.81, cy: 17, turn: d });
    pose(left, { cx: 9.88, cy: 3.88, turn: look - spread });
    pose(right, { cx: 14.12, cy: 3.88, turn: look + spread });
  };
}

function carapace(root: SVGGElement, tip: number) {
  path(root, `M18 ${tip}V11a4 4 0 0 0-4-4h-4a4 4 0 0 0-4 4v3a6 6 0 0 0 6 6v-9M9 7.13V6a3 3 0 0 1 6 0v1.13`);
}

export const BugOff: Drawing = (root) => {
  const paddle = beetle(root);
  path(
    root,
    "M12 20v-8M12.656 7H14a4 4 0 0 1 4 4v1.344M17.123 17.123A6 6 0 0 1 6 14v-3a4 4 0 0 1 1.72-3.287M9.712 4.06A3 3 0 0 1 15 6v1.13",
  );
  const leg = path(root, "M22 13h-3.344");
  const ruler = path(root, "M2 2L22 22");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const kick = (1 - hold) * (pulse(click, 0, 0.16, 0.42) - 0.55 * pulse(click, 0.35, 0.54, 0.85));
    const twitch = near * (1 - hold) * (1 - Math.abs(kick));
    const reach = 13 * twitch - 23 * hold + 24 * kick;
    const row = h * wave(t, 0.9);
    const pull = h * wave(t, 0.9, -0.31);
    const pin = hold + h * (0.43 + 0.43 * wave(t, 1.8, -0.18)) - 0.44 * kick;
    paddle(
      -reach + 13 * row - 33 * hold,
      reach - 15 * row,
      reach + 19 * pull,
      reach + 16 * h * wave(t, 0.9, -0.58),
      10 * x + 16 * h * wave(t, 0.6) + 8 * twitch,
      8 * twitch + 13 * kick,
    );
    pose(leg, { cx: 18.656, cy: 13, turn: 14 * twitch + 21 * pull + 20 * kick - 14 * hold });
    pose(ruler, { sx: 1 + 0.1 * pin });
    pose(root, {
      x: 0.76 * x,
      y: 0.85 * y + 1.7 * pin,
      turn: 4 * x - 4 * twitch + 4 * pull,
      sy: 1 - 0.19 * pin,
      sx: 1 + 0.04 * pin,
    });
  };
};

export const BugPlay: Drawing = (root) => {
  const step = beetle(root);
  carapace(root, 11.204);
  const key = path(
    root,
    "M21.033 17.44a.65.65 0 0 1 0 1.12l-4.065 2.352a.65.65 0 0 1-.968-.56v-4.704a.65.65 0 0 1 .967-.56z",
  );
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const fire = (1 - hold) * pulse(click, 0, 0.14, 0.46);
    const dash = (1 - hold) * (pulse(click, 0.04, 0.25, 0.6) - 0.33 * pulse(click, 0.5, 0.67, 1));
    const wind = near * (1 - hold) * (1 - fire);
    const run = h * wave(t, 0.6);
    const crank = h * wave(t, 0.9, -0.13);
    const dart = h * wave(t, 1.8);
    step(
      19 * run + 18 * hold - 21 * dash,
      18 * run - 18 * hold + 17 * dash,
      24 * h * wave(t, 0.6, -0.2) - 17 * hold + 25 * dash,
      21 * h * wave(t, 0.6, -0.41) - 15 * hold + 24 * fire,
      15 * x + 13 * wind - 24 * dash,
      23 * h * wave(t, 0.6, -0.13) + 24 * hold,
    );
    pose(key, {
      cx: 18.4,
      cy: 18,
      x: 0.55 * wind + 0.85 * fire,
      y: 0.45 * wind + 0.38 * crank - 0.45 * hold,
      turn: -16 * wind + 14 * crank + 11 * hold + 10 * fire,
      sx: 1 + 0.1 * wind + 0.13 * crank + 0.18 * fire,
    });
    pose(root, {
      x: 0.8 * x + 1.05 * dart + 1.75 * dash,
      y: 0.82 * y - 0.75 * wind + 0.55 * run + 1.85 * hold - 1.3 * dash,
      turn: 4 * x + 5 * wind + 5 * dart - 6 * hold + 6 * dash,
      sy: 1 - 0.2 * hold,
    });
  };
};

export const BugStop: Drawing = (root) => {
  const step = beetle(root);
  carapace(root, 11);
  const bag = part(root, "rect", { x: 16, y: 15, width: 6, height: 6, rx: 1 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const stop = (1 - hold) * (pulse(click, 0, 0.16, 0.53) + 0.38 * pulse(click, 0.43, 0.63, 0.97));
    const slow = near * (1 - hold) * (1 - stop);
    const beat = t % 2.4;
    const walk = h * (1 - ramp(beat, 0.6, 0.98) + ramp(beat, 2.12, 2.4));
    const feet = walk * wave(t, 0.48);
    const down = h * (ramp(beat, 0.72, 1.04) - ramp(beat, 1.96, 2.32));
    const look = down * wave(t, 0.6, -0.2);
    const brace = 15 * slow + 24 * stop - 15 * hold;
    step(
      -brace + 19 * feet,
      brace + 17 * feet,
      -brace + 21 * walk * wave(t, 0.48, -0.21),
      brace - 20 * feet,
      10 * x + 33 * look,
      19 * hold - 25 * stop + 12 * slow,
    );
    pose(bag, {
      cx: 19,
      cy: 18,
      y: -0.72 * slow + 1.85 * down + 2.25 * hold - 0.55 * stop + 0.45 * feet,
      turn: 10 * slow + 10 * feet - 10 * down - 8 * stop - 10 * hold,
    });
    pose(root, {
      x: 0.8 * x + 0.92 * look,
      y: 0.85 * y + 0.58 * feet - 0.85 * down + 0.65 * slow + 1.55 * stop,
      turn: 4 * x - 5 * slow + 5 * feet + 6 * look + 4 * hold + 6 * stop,
      sy: 1 - 0.12 * stop,
    });
  };
};

export const CamcorderOff: Drawing = (root) => {
  path(
    root,
    "M10 10a2 2 0 1 1-2-2M10.002 4.344A6 6 0 0 1 13.659 8M12 14.472V18a2 2 0 0 1-2 2H5.914a2 2 0 0 1-2-2v-3.606M12 16h4M13.123 13.123a6 6 0 1 1-8.246-8.246",
  );
  const flap = path(root, "M13.659 8H20a2 2 0 0 1 2 2v4a2 2 0 0 1-.767 1.575");
  const slash = path(root, "M2 2L22 22");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const puff = (1 - hold) * (pulse(click, 0, 0.17, 0.49) - 0.32 * pulse(click, 0.39, 0.6, 0.94));
    const droop = near * (1 - hold) * (1 - Math.abs(puff));
    const breath = h * wave(t, 2.4);
    const sag = h * wave(t, 2.4, -0.18);
    const flutter = h * wave(t, 0.6, -0.23) * (0.68 + 0.32 * wave(t, 2.4, 0.1));
    // Lift the tip clear of the diagonal as the hinge folds down.
    const angle = 9 * droop - 14 * h + 9 * flutter - 8 * breath - 27 * puff + 7 * hold;
    pose(flap, { cx: 13.659, cy: 8, turn: angle, sy: 1 - 0.018 * Math.max(0, angle) });
    pose(slash, { sx: 1 + 0.09 * hold - 0.06 * sag + 0.06 * puff });
    pose(root, {
      x: 0.85 * x,
      y: 0.9 * y + 0.7 * droop + 1.42 * sag + 0.63 * h * wave(t, 0.6, 0.12) + 1.85 * hold - 1.35 * puff,
      turn: 4 * x + 4 * droop - 6 * breath + 2.6 * flutter + 5 * hold - 5 * puff,
      sy: 1 - 0.075 * sag - 0.18 * hold + 0.06 * puff,
    });
  };
};

export const CaptionsOff: Drawing = (root) => {
  const frame = path(root, "");
  const mouth = path(root, "");
  path(root, "M2 2L22 22");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const gulp = (1 - hold) * pulse(click, 0, 0.14, 0.44);
    const sigh = (1 - hold) * (pulse(click, 0.04, 0.27, 0.61) - 0.35 * pulse(click, 0.53, 0.72, 1));
    const mumble = near * (1 - hold) * (1 - gulp);
    const shrug = h * wave(t, 1.8);
    const lip = h * wave(t, 0.45) * (0.78 + 0.22 * wave(t, 0.9));
    const answer = h * wave(t, 0.6, -0.18);
    // The two frame ends under the tape stay on y = x.
    const top = 5 - 1.05 * shrug + 2 * hold - 1.1 * sigh;
    const bottom = 19 + 0.78 * shrug - 1.15 * hold + 1.5 * sigh;
    const left = Math.min(top - 1, 3 - 0.85 * mumble - 0.56 * answer + 0.55 * hold - 0.75 * sigh);
    const right = 21 + 0.72 * mumble + 0.65 * lip - 0.65 * hold + 0.6 * sigh;
    set(frame, {
      d: `M${top + 5.5} ${top}H${right - 2}a2 2 0 0 1 2 2V${right - 5.5}M${bottom} ${bottom}H${left + 2}a2 2 0 0 1-2-2V${top + 2}A${top - left} 2 0 0 1 ${top} ${top}`,
    });
    const start = Math.max(left + 3.42, 7 - 1.1 * mumble + 1.42 * lip + hold + 2.45 * gulp);
    const end = 9.5 - 0.15 * mumble + 1.22 * answer - 1.5 * hold - 1.75 * gulp;
    const high = 11 - 0.7 * mumble + 0.55 * answer + 0.6 * hold;
    set(mouth, {
      d: `M${start} ${high}H${high}M${7 - 0.65 * mumble} ${15 + 0.42 * shrug}H${end}M${right - 4} ${high}H${high + 5.5 - 0.69 * mumble + 0.63 * lip - 0.89 * sigh}`,
    });
    pose(root, {
      x: 0.82 * x,
      y: 0.86 * y - 0.75 * shrug - 1.5 * hold + 1.25 * sigh,
      turn: 3 * x - 4 * mumble + 3 * answer + 5 * hold,
    });
  };
};

export const CaseLower: Drawing = (root) => {
  const a = part(root, "g");
  path(a, "M10 9v7");
  part(a, "circle", { cx: 6.5, cy: 12.5, r: 3.5 });
  const b = part(root, "g");
  const stem = path(b, "");
  part(b, "circle", { cx: 17.5, cy: 12.5, r: 3.5 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const spring = (1 - hold) * (pulse(click, 0, 0.17, 0.5) - 0.28 * pulse(click, 0.42, 0.63, 1));
    const roll = near * (1 - hold) * (1 - Math.abs(spring));
    const rock = h * wave(t, 2);
    const bow = h * wave(t, 2, -0.23);
    const nudge = h * wave(t, 1, -0.21);
    const bend = 0.44 * roll + 0.94 * bow;
    set(stem, { d: `M14 16V12.5Q14 8 ${14 - bend} ${6 - 0.92 * roll + 0.49 * bow - 1.15 * hold - 2.85 * spring}` });
    pose(a, {
      cx: 6.5,
      cy: 12.5,
      x: -0.86 * roll + 0.78 * nudge - 0.8 * spring,
      y: 0.95 * rock + 1.65 * hold - (1 - hold) * 1.55 * pulse(click, 0.1, 0.31, 0.76),
      turn: -10 * roll + 14 * rock + 4 * x + 9 * hold + 15 * spring,
      sy: 1 - 0.22 * hold,
    });
    pose(b, {
      cx: 17.5,
      cy: 12.5,
      x: -0.62 * nudge + 0.61 * roll + 0.89 * bow,
      y: 0.95 * bow + 1.65 * hold - 1.85 * spring,
      turn: -3 * bow + 3 * x * (1 - hold) + 6 * spring,
      sy: 1 - 0.22 * hold,
    });
    pose(root, { x: 0.9 * x, y: 0.95 * y });
  };
};

// Both ends of the moving bar ride the straight sides of the capital.
function capital(parent: SVGGElement) {
  const a = part(parent, "g");
  path(a, "m2 16 4.039-9.69a.5.5 0 0 1 .923 0L11 16");
  const bar = path(a, "");
  return (left: number, right: number, lift: number, turn: number, height: number, shift: number) => {
    set(bar, { d: `M${3.304 - 0.417 * left} ${13 + left}L${9.696 + 0.417 * right} ${13 + right}` });
    pose(a, { cx: 6.5, cy: 16, x: shift, y: lift, turn, sy: height, sx: 1 });
  };
}

export const CaseSensitive: Drawing = (root) => {
  const dance = capital(root);
  const child = part(root, "g");
  path(child, "M22 9v7");
  part(child, "circle", { cx: 18.5, cy: 12.5, r: 3.5 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const leap = (1 - hold) * (pulse(click, 0, 0.18, 0.53) - 0.24 * pulse(click, 0.45, 0.61, 0.9));
    const hop = (1 - hold) * (pulse(click, 0.1, 0.32, 0.72) - 0.2 * pulse(click, 0.66, 0.79, 1));
    const sway = near * (1 - hold) * (1 - Math.abs(leap));
    const step = h * wave(t, 2.2);
    const copy = h * wave(t, 2.2, -0.18);
    const dip = h * (0.7 * wave(t, 1.1, -0.22) - 0.35) + 0.18 * sway + 0.35 * hold - 0.68 * leap;
    dance(
      dip,
      dip,
      -1.15 * h * wave(t, 1.1) + 1.5 * hold - 3.45 * leap,
      3 * sway + 7 * step - 2 * h - 8 * hold - 7 * leap + 2 * x,
      1 - 0.2 * hold + 0.08 * leap,
      1.15 * step - 0.6 * sway,
    );
    pose(child, {
      cx: 18.5,
      cy: 16,
      x: 0.55 * copy,
      y: -0.9 * h * wave(t, 1.1, -0.36) + 1.65 * hold - 2.65 * hop,
      turn: -7 * sway + 11 * copy + 13 * hold - 14 * hop + 4 * x,
      sx: 1,
      sy: 1 - 0.17 * hold,
    });
    pose(root, { x: 0.85 * x, y: 0.92 * y });
  };
};

export const CaseUpper: Drawing = (root) => {
  const salute = capital(root);
  const b = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const stamp = (1 - hold) * (pulse(click, 0, 0.17, 0.39) - 0.52 * pulse(click, 0.31, 0.53, 0.84));
    const stomp = (1 - hold) * (pulse(click, 0.06, 0.25, 0.5) - 0.45 * pulse(click, 0.42, 0.65, 1));
    const stiff = near * (1 - hold) * (1 - Math.abs(stamp));
    const march = h * wave(t, 1.6);
    const snap = h * wave(t, 0.8, -0.12);
    const puff = h * wave(t, 1.6, -0.2);
    const top = 3 + 0.65 * stiff + 1.36 * puff + 0.65 * hold + 0.9 * stomp;
    const bottom = Math.max(top + 0.5, 4.5 - 1.21 * puff + 0.45 * hold + 0.6 * stomp);
    salute(
      0.65 * stiff + 1.22 * snap + stamp,
      -0.85 * stiff - 1.18 * snap + stamp,
      1.45 * march - 1.2 * hold + 2.48 * stamp,
      5 * x + 4 * march,
      1 + 0.2 * stiff + 0.1 * hold - 0.15 * stamp,
      -0.42 * stiff,
    );
    set(b, {
      d: `M15 11h${bottom}a2.5 2.5 0 0 1 0 5H15.5a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h${top}a2.5 2.5 0 0 1 0 5`,
    });
    pose(b, {
      cx: 15,
      cy: 16,
      y: -1.55 * march - 1.2 * hold + 2.35 * stomp,
      turn: -4 * x - 5 * stiff - 5 * march,
      sx: 1,
      sy: 1 + 0.1 * hold - 0.15 * stomp,
    });
    pose(root, { x: 0.79 * x, y: 0.85 * y });
  };
};

export const ChartNoAxesColumnDecreasing: Drawing = (root) => {
  const candles = [5, 12, 19].map(() => path(root, ""));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    candles.forEach((bar, i) => {
      const flame =
        (1 - hold) *
        (pulse(click, 0.045 * i, 0.16 + 0.045 * i, 0.51 + 0.05 * i) -
          0.4 * pulse(click, 0.46 + 0.04 * i, 0.66 + 0.04 * i, 1));
      const light = near * (1 - hold) * (1 - Math.abs(flame));
      const phase = t / 2.1 - 0.2 * i;
      const melt = h * (0.5 + 0.5 * wave(phase, 1, -0.22));
      const flicker = h * wave(phase, 0.25) * (0.7 + 0.3 * wave(phase, 1));
      const height =
        18 -
        6 * i +
        (1.8 - 0.65 * i) * light -
        (4.6 - 1.18 * i) * melt -
        (5.6 - 1.45 * i) * hold +
        (2.9 - 0.52 * i) * flame +
        0.63 * flicker;
      const base = 5 + 7 * i + 0.57 * x;
      const tip = base + 1.28 * x + (1.55 - 0.68 * i) * light + 1.76 * flicker - 1.65 * flame;
      set(bar, { d: `M${base} ${21 + 0.64 * y}L${tip} ${21 + 1.2 * y - height}` });
    });
  };
};

export const ChartNoAxesColumnIncreasing: Drawing = (root) => {
  const singers = [5, 12, 19].map(() => path(root, ""));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const chorus = t % 2.4;
    const note = h * (ramp(chorus, 0.42, 0.91) - ramp(chorus, 1.95, 2.4));
    singers.forEach((bar, i) => {
      const shout =
        (1 - hold) *
        (pulse(click, 0.035 * i, 0.15 + 0.035 * i, 0.5 + 0.1 * i) -
          0.31 * pulse(click, 0.49 + 0.08 * i, 0.68 + 0.08 * i, 1));
      const rise = near * (1 - hold) * (1 - Math.abs(shout));
      const swell =
        i === 2
          ? note
          : h *
            (pulse(chorus, 0.3 * i, 0.42 + 0.3 * i, 0.97 + 0.28 * i) +
              0.68 * pulse(chorus, 1.15 + 0.29 * i, 1.55 + 0.29 * i, 2.09 + 0.29 * i));
      const shake = i === 2 ? note * wave(t, 0.4) - 1.22 * h * pulse(chorus, 0, 0.4, 0.8) : h * wave(t, 1.2, -0.18 * i);
      const height =
        6 +
        6 * i +
        (2.12 - 0.69 * i) * rise +
        (2.32 + 0.22 * i) * swell +
        0.43 * shake -
        (2.7 + 1.75 * i) * hold +
        (3.75 - 0.4 * i) * shout;
      const base = 5 + 7 * i + 0.88 * x + (i - 1) * (0.8 * rise + 0.95 * shout - 1.58 * hold);
      const tip = base + 1.15 * x + 1.48 * shake + (i - 1) * 0.82 * swell;
      set(bar, { d: `M${base} ${21 + 0.83 * y}L${tip} ${21 + 1.1 * y - height}` });
    });
  };
};
