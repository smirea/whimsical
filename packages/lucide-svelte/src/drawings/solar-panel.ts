import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js"

function play(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .45, 1))
}

// Work inward from the open upper left corner. The shaft can bow in flight,
// but the two arms always meet at its tip and clear the rim as it backs out.
function entrance(root: SVGGElement, right: boolean, down: boolean) {
  const room = part(root, "g", { transform: `translate(${right ? 0 : 24} ${down ? 0 : 24}) scale(${right ? 1 : -1} ${down ? 1 : -1})` })
  const rim = path(room, "")
  const arrow = path(room, "")
  return {
    frame(inset: number, floor: number, lip: number, spread = 0) {
      const l = 3 + inset - spread
      const r = 21 - inset + spread
      const b = 21 - inset + floor
      set(rim, { d: `M${8.67 + lip} ${3 + inset}H${r - 2}a2 2 0 0 1 2 2V${b - 2}a2 2 0 0 1-2 2H${l + 2}a2 2 0 0 1-2-2V${8.67 + lip}` })
    },
    fly(dx: number, dy: number, tail: number, bank: number, wing: number, bow = 0) {
      const u = 13 + dx, v = 13 + dy
      const a = 4 + tail
      set(arrow, { d: `M${a} ${a}Q${(a + u) / 2 + bow} ${(a + v) / 2 - bow} ${u} ${v}
        M${u + bank} ${Math.max(6.9, v - 6 - wing)}L${u} ${v}L${Math.max(6.9, u - 6 - wing)} ${v - bank}` })
    },
  }
}

export const SquareArrowDownLeftEnter: Drawing = root => {
  const { frame, fly } = entrance(root, false, true)
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 1.86 % 1
    const h = play(over, hold, click)
    const hit = (1 - hold) * pulse(click, 0, .17, .44)
    const bounce = (1 - hold) * pulse(click, .24, .44, .76)
    const slide = h * (pulse(p, .08, .36, .92) - .57 * pulse(p, 0, .1, .24)) + hit
    const skid = h * pulse(p, .33, .56, .86) + .74 * bounce
    const dip = h * (pulse(p, .31, .43, .57) - .52 * pulse(p, .53, .64, .8)) + (1 - hold) * pulse(click, .09, .26, .52)
    const swing = h * wave(p, 1, .08)
    const lean = near * (1 - hold)
    pose(root, { x: x * 1.05, y: y - .85 * swing, turn: 3 * x - 3 * skid + 3.5 * swing })
    frame(0, 1.8 * dip - .7 * hold, 1.35 * lean + 1.2 * slide + swing)
    fly(.6 * lean + 2 * slide + 2.3 * skid - 1.6 * hold - .42 * x,
      1.25 * lean + 2.65 * slide - .9 * skid - 1.6 * hold + .4 * y,
      2.8 * slide + 1.2 * skid - 1.4 * hold, .8 * lean - 1.7 * skid + 1.1 * swing, .8 * slide, -.85 * swing)
  }
}

export const SquareArrowDownRightEnter: Drawing = root => {
  const { frame, fly } = entrance(root, true, true)
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 2.28 % 1
    const h = play(over, hold, click)
    const jump = (1 - hold) * pulse(click, 0, .2, .55)
    const pad = (1 - hold) * pulse(click, .32, .52, .83)
    const creep = h * (ramp(p, .02, .14) + ramp(p, .22, .34) + ramp(p, .42, .54) - 3 * ramp(p, .72, 1))
    const lift = h * (pulse(p, 0, .07, .17) + pulse(p, .19, .27, .37) + pulse(p, .39, .47, .57))
    const sniff = h * pulse(p, .48, .64, .89) * wave(p, .24, -.2)
    const step = near * (1 - hold)
    pose(root, { x, y: y - .68 * lift, turn: 2 * y + 3 * jump - 4 * h * pulse(p, .74, .91, 1) })
    frame(1.25 * hold - .65 * jump, 0, 1.7 * step + .7 * creep + hold + jump)
    fly(.85 * step + .82 * creep + .7 * sniff + 3.25 * jump - hold + .5 * x,
      -.65 * step + 1.12 * creep - 1.3 * lift - .8 * sniff + 4.1 * jump + .6 * pad + .45 * y,
      1.2 * creep + 3.9 * jump + .75 * pad - hold, 1.45 * Math.tanh(-.47 * step + 1.35 * lift + 1.25 * sniff + .5 * (y - x)), .6 * creep - 1.1 * hold - 1.5 * lift)
  }
}

export const SquareArrowUpLeftEnter: Drawing = root => {
  const { frame, fly } = entrance(root, false, false)
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 2.04 % 1
    const h = play(over, hold, click)
    const dart = (1 - hold) * pulse(click, 0, .18, .53)
    const flutter = h * wave(p, .25) * pulse(p, .37, .57, .93) + (1 - hold) * wave(click, .32) * pulse(click, .1, .29, .8)
    const soar = h * (pulse(p, .2, .48, .97) - .8 * pulse(p, 0, .15, .33)) + dart
    const curve = h * (pulse(p, .01, .29, .51) - .6 * pulse(p, .55, .73, .98)) - hold + .5 * dart
    const tilt = near * (1 - hold)
    pose(root, { x, y: y - .95 * h * wave(p, 1, .1), turn: 3 * x + 5 * curve + 3.5 * h * wave(p, 1) })
    frame(0, 1.25 * flutter + .5 * soar, 1.55 * tilt + 1.35 * soar + .9 * curve + 2.6 * hold)
    fly(.4 * tilt + 2.7 * soar + 1.9 * curve - .35 * x,
      1.35 * tilt + 2.3 * soar - 1.1 * curve - 2.55 * hold - .4 * y,
      3.3 * soar - hold, 1.35 * tilt - 1.75 * curve + flutter, .9 * curve - .75 * soar, 1.55 * curve + .8 * hold)
  }
}

export const SquareArrowUpRightEnter: Drawing = root => {
  const { frame, fly } = entrance(root, true, false)
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 1.72 % 1
    const h = play(over, hold, click)
    const pop = (1 - hold) * pulse(click, 0, .16, .5)
    const seat = h * pulse(p, .38, .62, .97) + pop
    const hop = h * (pulse(p, 0, .19, .4) - .48 * pulse(p, .28, .39, .5)) + .6 * (1 - hold) * pulse(click, .31, .51, .79)
    const bulge = h * pulse(p, .51, .71, .94) + (1 - hold) * pulse(click, .09, .27, .6)
    const bob = near * (1 - hold)
    pose(root, { x, y, turn: -3 * y + 4 * hop })
    frame(0, -.75 * hop, 1.6 * bob + 2 * hold + 1.1 * seat, 1.45 * bulge - .65 * hold)
    fly(.5 * bob + 1.2 * hop + 2.95 * seat + .4 * x,
      1.4 * bob + 2.05 * hop + 2.4 * seat - hold - .35 * y,
      1.6 * hop + 3.8 * seat + 2.2 * hold, .75 * hop - .8 * seat, .55 * bob - 1.9 * seat + 1.25 * hold)
  }
}

function dividedSquare(root: SVGGElement, vertical: boolean) {
  const box = part(root, "g", { transform: vertical ? "matrix(0 1 1 0 0 0)" : "translate(0 0)" })
  const rim = path(box, "")
  const knots = [3, 9, 15, 21].map(u => path(box, `M${u - 1} 12h2`))
  return {
    line(i: number, offset: number, angle: number) {
      pose(knots[i], { cx: 3 + 6 * i, y: offset, turn: angle })
    },
    edges(start: number, end: number, top: number, bottom: number) {
      set(rim, { d: `M3 ${8 + start}V${5 + top}a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V${8 + end}
        M3 ${16 + start}V${19 + bottom}a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V${16 + end}` })
    },
  }
}

export const SquareAxisDashedHorizontal: Drawing = root => {
  const { edges, line } = dividedSquare(root, false)
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 1.92
    const h = play(over, hold, click)
    const leap = (1 - hold) * (pulse(click, 0, .17, .39) - .6 * pulse(click, .32, .48, .77))
    const reach = near * (1 - hold)
    const sag = h * (1.6 * wave(p, 1, -.16) + .65 * wave(p, .5, .19)) - 1.35 * leap
    pose(root, { x, y, turn: 3 * x + 2.8 * h * wave(p, 1) })
    const knot = (i: number) => {
      const ripple = h * (2.15 * wave(p, 1, .14 - i * .14) + 1.1 * wave(p, .5, -.26 * i))
      const outer = i === 0 || i === 3
      const shake = (i % 2 ? .85 : -.85) * reach + .6 * y * (1 - hold)
      const dy = shake + (outer ? .42 : 1) * (ripple - 3.3 * leap)
      line(i, dy, (i % 2 ? -1 : 1) * (15 * reach + 16 * h * wave(p, .5, -.2 * i) + 14 * leap))
      return dy
    }
    const left = knot(0)
    knot(1)
    knot(2)
    edges(left, knot(3), .58 * sag + 1.5 * hold, sag - 1.5 * hold)
  }
}

export const SquareAxisDashedVertical: Drawing = root => {
  const { edges, line } = dividedSquare(root, true)
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 2.24
    const h = play(over, hold, click)
    const parting = h * (1 - wave(p, .5, .22)) + (1 - hold) * pulse(click, 0, .21, .6)
    const reach = near * (1 - hold)
    pose(root, { x, y, turn: -3.5 * y + h * 2.3 * wave(p, 1) })
    const bead = (i: number) => {
      const offset = i * .075
      const swing = h * (wave(p, 1, -offset) + .48 * wave(p, .5, -offset * 2))
      const clack = (1 - hold) * pulse(click, 0, .19, .88) * wave(click, .41, -.13 * i)
      const pull = (reach + .72 * x * (1 - hold)) * (1.4 - .53 * i)
      const sway = pull + (1.45 + .48 * i) * swing + 2.6 * clack
      const shift = i === 0 || i === 3 ? 3.35 * Math.tanh(sway / 3.35) : sway
      line(i, shift, 15 * pull + 19 * swing + 21 * clack)
      return shift
    }
    const top = bead(0)
    bead(1)
    bead(2)
    edges(top, bead(3), -parting + hold, parting - hold)
  }
}

export const SquareTextAlignBottomCenter: Drawing = root => {
  const box = part(root, "rect", { rx: 2 })
  const arms = path(root, "")
  const skirt = path(root, "")
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 1.84
    const h = play(over, hold, click)
    const first = (1 - hold) * pulse(click, 0, .15, .42)
    const second = (1 - hold) * pulse(click, .07, .27, .57)
    const bow = h * wave(p, 1, -.17)
    const dip = 1.1 * h * wave(p, .5, -.14) + .75 * hold + (1 - hold) * pulse(click, .34, .52, .82)
    const reach = near * (1 - hold)
    const wide = 4 + .5 * reach + .65 * h + .88 * bow - 1.15 * hold + 1.4 * first + .5 * second
    const hem = 2 + .95 * reach - .45 * h - .76 * bow - .5 * hold + .65 * second
    const foot = 17 + dip + .5 * hold - 1.2 * second
    const hand = 13 + dip + .4 * hold - 1.35 * first - .7 * second - .63 * h * wave(p, 1)
    // The stage springs with the performer, keeping both lines low inside it.
    pose(root, { x, y: y - 1.15 * first - .65 * second, turn: 3 * x })
    set(box, { x: 3 - .7 * bow, y: 3 + .55 * dip, width: 18 + 1.4 * bow, height: 18 + .45 * dip })
    set(arms, { d: `M${12 - wide} ${hand}h${2 * wide}` })
    set(skirt, { d: `M${12 - hem} ${foot}h${2 * hem}` })
  }
}

export const SquareTextAlignBottomLeft: Drawing = root => {
  const box = part(root, "rect", { x: 3, width: 18, rx: 2 })
  const bunk = path(root, "")
  const blanket = path(root, "")
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 2.32 % 1
    const h = play(over, hold, click)
    const bump = (1 - hold) * pulse(click, 0, .16, .42)
    const roll = h * pulse(p, .03, .41, .73) + (1 - hold) * pulse(click, .19, .36, .72) * .42
    const rock = h * wave(p, 1, .13) - .7 * bump
    const reach = near * (1 - hold)
    const left = 7 - .65 * reach - .42 * h + 1.7 * roll - .4 * hold - .32 * bump
    const top = 8 + .9 * reach + h * (1.25 * wave(p, 1, .32) - .55 * wave(p, .5) - .5) - 2 * hold - 2.5 * bump - 2.4 * roll
    const bottom = 3 + .65 * reach + h * (1.55 * wave(p, 1, .12) + .65 - 1.25 * roll) - .7 * hold - 1.35 * (1 - hold) * pulse(click, .12, .27, .5)
    const rise = -.85 * roll + .85 * hold
    const swell = h * wave(p, .5, -.15)
    pose(root, { x: x + .95 * roll + .9 * h * wave(p, 1, -.14), y: y + .85 * swell, turn: 3 * y + 7.5 * rock })
    set(box, { y: 3 + .6 * rock, height: 18 + .85 * hold - .6 * rock })
    set(bunk, { d: `M${left} ${13 + rise - .6 * rock}h${top}` })
    set(blanket, { d: `M${left} ${17 + rise}h${bottom}` })
  }
}

export const SquareBottomDashedScissors: Drawing = root => {
  const paper = path(root, "M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2")
  const perforation = [9, 14].map(u => path(root, `M${u} 21h1`))
  const scissors = part(root, "g")
  const blades = path(scissors, "")
  const handles = [-1, 1].map(() => part(scissors, "circle", { r: 1.5 }))
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 2.1 % 1
    const h = play(over, hold, click)
    const snap = (1 - hold) * (pulse(click, .05, .23, .38) + .92 * pulse(click, .38, .53, .77))
    const first = h * pulse(p, .02, .16, .31)
    const last = h * pulse(p, .4, .54, .73)
    const bite = first + last + snap
    const reach = near * (1 - hold)
    const travel = -h * wave(p, 1, .13)
    const close = hold + bite
    const spread = reach * (1 - bite)
    const tip = 5 + .5 * spread - 2.8 * close
    const length = 5 - 1.1 * spread + .35 * close
    const height = 3.5 + .37 * spread - .4 * close
    const back = 3.5 - 1.05 * spread + .32 * close
    pose(root, { x: x + .6 * travel, y: y + .55 * h * wave(p, .5), turn: 3.6 * x - 3 * travel })
    pose(paper, { y: -.55 * hold - .5 * bite })
    pose(scissors, { x: (1.3 - .7 * close) * travel + .23 * x, y: .24 * y + .37 * h * wave(p, 1, -.21) - .42 * close, turn: 3 * travel + 1.5 * y })
    handles.forEach((node, i) => {
      set(node, { cx: 12 - back, cy: 12 + (i ? height : -height) })
      const delay = i * .38
      const drop = h * pulse(p, .12 + delay, .26 + delay, .6 + delay) + (1 - hold) * pulse(click, .15 + delay, .3 + delay, .61 + delay)
      pose(perforation[i], { cx: 9.5 + 5 * i, cy: 21, y: 2.55 * drop - .55 * hold, turn: (i ? -38 : 38) * drop })
    })
    // Keep the interrupted blade's cutout in proportion to its opening.
    const cut = .564 + .17 * close
    set(blades, { d: `M${12 - .697 * back} ${12 + .697 * height}L12 12l${length} ${-tip}
      M${12 - .697 * back} ${12 - .697 * height}L12 12M${12 + cut * length} ${12 + cut * tip}L${12 + length} ${12 + tip}` })
  }
}

export const SolarPanel: Drawing = root => {
  const sun = path(root, "M7 2a4 4 0 0 1-4 4")
  const rays = [[12, 2, 0], [9.365, 8.365, 45], [3, 11, 90]].map(([cx, cy, angle]) => ({
    node: path(root, ""), cx, cy, angle,
  }))
  const panel = part(root, "g")
  path(panel, "M6.245 15.04A2 2 0 0 1 8 14h12a1 1 0 0 1 .864 1.505l-3.11 5.457A2 2 0 0 1 16 22H4a1 1 0 0 1-.863-1.506z")
  const grid = path(panel, "")
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 2.16
    const h = play(over, hold, click)
    const burst = (1 - hold) * pulse(click, 0, .16, .41)
    const flash = (1 - hold) * pulse(click, .12, .33, .67)
    const reach = near * (1 - hold)
    const tilt = h * wave(p, 1, -.21)
    const bask = h * wave(p, .5, -.09)
    pose(root, { x: x + .72 * tilt, y: y + .78 * bask })
    pose(sun, { cx: 3, cy: 2, sx: 1 + .07 * reach - .06 * burst + .045 * tilt - .13 * hold })
    rays.forEach(({ node, cx, cy, angle }, i) => {
      const spark = h * wave(p, 1 / 3, -.27 * i)
      const shine = .5 * reach + .7 * spark + 1.7 * burst - .9 * hold
      const half = 1 + .55 * shine
      set(node, { d: `M${cx - half} ${cy}h${2 * half}` })
      pose(node, { cx, cy, turn: angle + 14 * spark + 8 * reach, x: (i === 2 ? -.7 * reach - .55 * tilt : shine) + .3 * x,
        y: (i === 2 ? .62 * shine : 0) + .25 * y - (i === 1 ? .24 * reach + .5 * burst : 0) })
    })
    pose(panel, { cx: 12, cy: 18, turn: 4 * x + 3 * reach + 7.5 * tilt - 6 * burst,
      y: .7 * hold + .22 * reach + .38 * tilt + .17 * bask, sy: 1 + .07 * tilt - .14 * hold + .09 * flash })
    const split = 1.85 * h * wave(p, 1, .03) - 1.65 * burst + 1.12 * flash + .9 * x
    const row = .68 * h * wave(p, 1, -.22) + .58 * flash - .48 * burst
    const edge = 19.442 - .57 * row
    set(grid, { d: `M${14.28 + split} 14l-4.56 8M21 22L${edge} ${18 + row}H${4.558 - .57 * row}` })
  }
}
