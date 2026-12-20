import { mix, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const Paperclip: Drawing = root => {
  // Work down the wire with the origin at the centre of the top bend.
  const wire = path(root, "", { transform: "translate(16 6) rotate(44.42)" });

  return ({ near, x, y, over, open, hold, t, click }) => {
    const beat = t % 2.4;
    const wind = over * pulse(beat, .09, .32, .48);
    const dart = over * (ramp(beat, .32, .46) - ramp(beat, .72, .97));
    const swing = over * wave(t, .8) * (1 - .35 * pulse(beat, .45, 1.6, 2.4));
    // Once the dart misses, the jaw feels about for a catch twice, then the
    // end tucks away slowly while the inner loop slides and the clip swings on.
    const feel = over * (pulse(beat, 1, 1.12, 1.26) + .85 * pulse(beat, 1.3, 1.42, 1.58));
    const tuck = over * pulse(beat, 1.6, 1.95, 2.35);
    const nudge = over * (pulse(beat, 1.58, 1.72, 1.9) - .5 * pulse(beat, 1.9, 2.04, 2.2));

    // Alternate the bite and rebound. A fresh press takes the tension back.
    const bite = pulse(click, .11, .23, .39) + .28 * pulse(click, .39, .53, .66) + .07 * pulse(click, .66, .78, .89);
    const snap = pulse(click, 0, .11, .23) + .6 * pulse(click, .23, .39, .53) + .16 * pulse(click, .53, .66, .78);
    const coil = hold;
    const stretch = (1 - coil) * bite;
    const recoil = (1 - coil) * snap;
    const free = 1 - coil - stretch - recoil;
    const pull = (1 - .7 * over + .55 * open) * free;
    const across = (x + y) * Math.SQRT1_2 * pull;
    const along = (y - x) * Math.SQRT1_2 * pull;
    const jaw = free * mix(.62 * ramp(near, .12, 1) + .43 * dart + .8 * feel, .9 + .1 * dart, open) + recoil;
    const kick = swing * free;

    pose(root, {
      cx: 16, cy: 2,
      turn: near - 8 * across + 10.5 * kick + 5 * nudge * free + 2 * recoil - 5 * coil + 3 * stretch,
      x: (x + .5 * near) * pull + .55 * kick + .35 * recoil - .1 * coil - 1.1 * stretch,
      y: .6 * y * pull + 1.4 * coil + recoil + .1 * over + .45 * stretch + 1.4 * (1 - coil) * pulse(click, .3, .41, .65),
    });

    // Sliding the lower bends sideways loads an S into all four parallel runs.
    const length = 12 + .75 * near * free - 1.2 * over - 1.9 * coil - .75 * jaw - .95 * recoil + 1.6 * stretch;
    const centre = 2 - .15 * near - (2.55 - .3 * swing) * coil + .25 * across + .6 * tuck * free;
    const inner = 2 - .09 * coil + .15 * jaw;
    const top = 4 - .15 * near - .08 * coil + .18 * jaw;
    const rim = 6 - .18 * near + .04 * coil + .25 * jaw;
    const bend = length * .45;
    const tip = free * (.4 * near + 1.6 * over + wind - 2.5 * dart - .9 * feel + 1.2 * tuck + 2 * open) + along + 3.5 * recoil - .78 * stretch;
    const lip = top * 2 + 3.3 * jaw - .32 * coil - .65 * stretch;
    const gap = 4.25 * jaw + 1.8 * coil + .2 * along + .25 * near;

    set(wire, {
      d: `M${.85 * across - 1.22 * jaw + .65 * stretch} ${tip}
          C0 ${mix(tip, length, .45)} ${centre - inner} ${length - bend} ${centre - inner} ${length}
          a${inner} ${inner} 0 0 0 ${2 * inner} 0
          C${centre + inner} ${length - bend} ${top} ${bend} ${top} 0
          a${top} ${top} 0 0 0 ${-2 * top} 0
          C${-top} ${bend} ${centre - rim} ${length - bend} ${centre - rim} ${length}
          a${rim} ${rim} 0 0 0 ${2 * rim} 0
          C${centre + rim} ${length - bend} ${lip - 2.7 * jaw + .4 * coil} ${gap + 1.3} ${lip} ${gap}`,
    });
  };
};
