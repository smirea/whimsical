import { carryHover, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js"

function play(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .42, 1))
}

export const PiggyBank: Drawing = root => {
  const hide = path(root, "")
  const tail = path(root, "")
  const eye = path(root, "M16 10h.01")
  return ({ near, x, y, t, over, hold, click }) => {
    const h = play(over, hold, click)
    const p = t / 2.1 % 1
    const hop = (1 - hold) * (pulse(click, 0, .18, .42) + .58 * pulse(click, .36, .55, .84))
    const trot = (1 - hold) * wave(click, .42) * pulse(click, 0, .16, .9)
    const bounce = h * wave(p, .5)
    const back = 2.7 * hold - 1.9 * hop + 1.2 * bounce - .65 * near
    const belly = .9 * hold - 1.6 * hop + .8 * h * wave(p, .5, -.18)
    const sniff = h * (pulse(p, .03, .12, .25) + pulse(p, .23, .32, .46))
    const nose = .7 * back + .65 * y - 1.8 * sniff
    const ear = 2 * near + x + 1.2 * h * wave(p, .5, .16) - 3 * hold + hop
    const step = .68 * trot + .32 * bounce
    const foot = 19 - hop
    const rear = foot + 1.05 * trot
    const fore = foot - 1.05 * trot
    const flank = 5 - 1.3 * hold + .65 * bounce
    const hip = 11 + (back + belly) / 2
    pose(root, { x: .85 * x, y: .55 * y, turn: 3 * y - 4 * hop })
    set(hide, { d: `M11 ${17 + belly}h3L${14 + step} ${fore}q0 1 1 1h2q1 0 1 -1L18 ${16 + belly}
      Q19.5 ${15.5 + belly} 20 ${14 + nose}h${1 + sniff}a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H20
      Q20 ${7.5 + nose} 18 ${6 + back}L${18 + ear} ${3 + back - near}
      Q${16 + .24 * ear} ${3 + back - near} 14.5 ${5 + back}H11
      C7.69 ${5 + back} ${flank} ${hip - 3.31} ${flank} ${hip}v1Q${flank} ${14.5 + belly} 7 ${16 + belly}
      L${7 - step} ${rear}q0 1 1 1h2q1 0 1 -1Z` })
    const curl = .95 * near + 1.7 * h * wave(p, 1, -.3) + 2.5 * hop - 1.2 * trot
    set(tail, { d: `M${flank} ${hip}h-1q-2 0 -2 -2c0 ${-.6 - .82 * curl} ${1.15 * curl} ${-1 - .95 * curl} ${.73 * curl} ${-1 - .42 * curl}` })
    const blink = h * pulse(p, .57, .62, .68)
    pose(eye, { cx: 16, cy: 10, x: .65 * x, y: (nose + back) / 2, sx: 1 + .35 * near, sy: 1 + .25 * near - blink })
  }
}

// The baseline stays independent so the feet can lift without dragging the arrow.
function pilcrow(root: SVGGElement, stem: number) {
  const type = part(root, "g")
  const bowl = path(type, "")
  const legs = path(type, "")
  const arrow = path(root, "")
  return { type, arrow, print: (reach: number, left: number, right: number) => {
    set(bowl, { d: `M${stem} 9h${-3 - reach}a3 3 0 0 1 0-6H${stem + (stem === 14 ? 6 : 5)}` })
    set(legs, { d: `M${stem} 3V${14 + left}M${stem + 4} 3V${14 + right}` })
  } }
}

export const PilcrowLeft: Drawing = root => {
  const { type, arrow, print } = pilcrow(root, 14)
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 2.25 % 1
    const h = play(over, hold, click)
    const kick = (1 - hold) * (pulse(click, 0, .155, .43) + .45 * pulse(click, .38, .55, .85))
    const steps = h * (ramp(p, .04, .18) + ramp(p, .36, .51) + ramp(p, .62, .73) - 3 * ramp(p, .76, 1))
    const peek = h * wave(p, .5, -.2)
    const lift = h * (pulse(p, 0, .1, .2) + pulse(p, .32, .42, .53) + pulse(p, .58, .67, .78))
    const lean = 3 * near - 6 * x + 10 * peek - 18 * hold + 11 * kick
    pose(type, { turn: lean, cx: 14, cy: 9, x: .85 * x - .9 * peek - 1.5 * hold, y: .6 * y - .65 * lift - .8 * kick })
    print(near + .85 * peek + 1.6 * hold, -.7 * lift, -.65 * lift)
    const tip = 2 - 1.25 * near + .6 * x + 3.3 * hold - 2.35 * kick + 2.5 * h - 1.12 * steps
    const base = 18 + .55 * y - 1.55 * lift + .75 * kick
    set(arrow, { d: `M${22 - 1.55 * steps - 3.7 * kick + x} ${18 + .5 * y + hold}L${tip} ${base}l${4 + kick} -4M${tip} ${base}l${4 + kick} 4` })
  }
}

export const PilcrowRight: Drawing = root => {
  const { type, arrow, print } = pilcrow(root, 10)
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 1.85 % 1
    const h = play(over, hold, click)
    const stamp = (1 - hold) * pulse(click, .15, .32, .59)
    const stride = (1 - hold) * (pulse(click, 0, .18, .44) + .42 * pulse(click, .42, .6, .94))
    const first = h * pulse(p, 0, .13, .22)
    const second = h * pulse(p, .2, .34, .42)
    const march = h * (ramp(p, .37, .51) + ramp(p, .56, .72) - 2 * ramp(p, .82, 1))
    const bark = h * wave(p, 1, .46)
    pose(type, { x: x + 1.35 * bark + 1.7 * stride, y: .55 * y + .4 * near - first - second - 2.3 * hold - 1.4 * stride,
      turn: 5 * x + 8 * (first - second) + 6 * bark - 8 * hold + 7 * stride, cx: 10, cy: 8 })
    print(-.65 * bark + hold, .45 * near - 2.6 * first + stamp, -1.55 * near - 2.45 * second + .6 * march - 1.15 * hold - 1.4 * h * pulse(p, .12, .22, .34))
    const tip = 22 - near + x - 3.3 * hold + 2.8 * stride + 1.6 * march - 1.5 * h
    const base = 18 + .55 * y + .8 * near - 1.55 * stride - 1.05 * h * wave(p, .5, -.21) + .55 * hold
    set(arrow, { d: `M${2 + 3 * march + 5.2 * stride - hold} ${18 + .65 * near + .55 * y}L${tip} ${base}l-4 -4M${tip} ${base}l-4 4` })
  }
}

export const ReceiptText: Drawing = root => {
  const paper = path(root, "")
  const ends = [14, 16, 13]
  const lines = ends.map(end => ({ line: path(root, ""), end }))
  const crown = "M4 3a1 1 0 0 1 1-1a1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1"
  return ({ near, x, y, t, over, hold, click }) => {
    const h = play(over, hold, click)
    const p = t / 1.8 % 1
    const snap = (1 - hold) * pulse(click, 0, .17, .47)
    const sway = 1.65 * x + h * wave(p, 1) + 1.6 * hold - snap
    const curl = 2.85 * hold - 1.35 * snap
    const edge = (f: number) => 21 - curl + .5 * y + (f - .5) * (1.85 * near + x) +
      .95 * h * wave(p, .5, f) + .8 * snap * wave(click, .36, f)
    let d = crown + `Q20 13 ${20 + sway} ${edge(1)}q0 1 -1 1q-.35 0 -.7 -.2`
    for (let i = 1; i <= 5; i++) {
      const f = 1 - i / 6
      const tip = edge(f) + (i % 2 ? .2 : .8)
      d += `L${12 + (f - .5) * 14 + sway + .7} ${tip}q-.7 ${i % 2 ? -.42 : .42} -1.4 0`
    }
    set(paper, { d: d + `L${5.7 + sway} ${edge(0) + .8}q-.35 .2 -.7 .2q-1 0 -1 -1Q4 13 4 3Z` })
    pose(root, { turn: -3.5 * x + 3.4 * near + 4.2 * h * wave(p, 1, .16), y: .6 * y - .5 * near })
    lines.forEach(({ line, end }, i) => {
      const feed = h * pulse(p, .23 * i, .23 * i + .17, .23 * i + .49)
      const jitter = (1 - hold) * pulse(click, 0, .14, .92) * wave(click, .32, -.13 * i)
      pose(line, { x: sway * (.08 + .13 * i) + .94 * jitter, y: 8 + i * 4 - (1 + .55 * i) * hold + .6 * feed + .38 * jitter })
      set(line, { d: `M8 0H${end - 2.4 * h + 3.1 * feed - .4 * snap}` })
    })
  }
}

export const RectangleHorizontal: Drawing = root => {
  const frame = path(root, "")
  return ({ near, x, y, t, over, hold, click }) => {
    const h = play(over, hold, click)
    const p = t / 2.4
    const swell = (1 - hold) * (pulse(click, 0, .17, .42) + .52 * pulse(click, .41, .59, .9))
    const breath = h * wave(p, 1)
    const roll = h * wave(p, 1, .21)
    const wide = 10 + .8 * near * (1 - hold - swell) + .35 * h + 1.2 * breath - 2.05 * hold + 2.15 * swell
    const l = 12 - wide, r = 12 + wide
    const top = 5 - 1.2 * near - .45 * breath - .65 * swell + 2.3 * hold
    const base = 19 - 1.2 * near + .65 * roll + .95 * breath + 1.45 * swell - .9 * hold
    const a = 2 + .68 * (h + breath) + 1.35 * swell
    const b = 2 + .7 * h * (1 + wave(p, 1, -.16)) + 1.2 * swell
    const breeze = 1.4 * x * (1 - swell - .7 * h) + 1.35 * roll
    const bow = 1.35 * near - .85 * y + 1.4 * h * wave(p, .5) - 3.2 * hold + 1.4 * swell
    set(frame, { d: `M${l + a + breeze} ${top}Q${12 + breeze} ${top - bow} ${r - a + breeze} ${top}
      a${a} ${a} 0 0 1 ${a} ${a}L${r} ${base - b}a${b} ${b} 0 0 1 ${-b} ${b}
      Q12 ${base + 1.5 * breath} ${l + b} ${base}a${b} ${b} 0 0 1 ${-b} ${-b}
      L${l + breeze} ${top + a}a${a} ${a} 0 0 1 ${a} ${-a}Z` })
    pose(frame, { x: .9 * x * (1 - swell - .72 * h) - .6 * roll, y, turn: (5 * x + 11 * roll - 9 * hold) * (1 - swell) - 5 * swell * wave(click, .5, -.34) })
  }
}

export const RepeatOff: Drawing = root => {
  const upper = path(root, "")
  const lower = path(root, "")
  const brake = path(root, "")
  return ({ near, x, y, over, t, hold, click }) => {
    const h = play(over, hold, click)
    const p = t / 1.65 % 1
    const slam = (1 - hold) * pulse(click, 0, .16, .39)
    const shiver = (1 - hold) * pulse(click, 0, .16, .95) * wave(click, .245)
    const strain = h * (ramp(p, 0, .43) - ramp(p, .57, .72) - .5 * pulse(p, .66, .76, 1))
    const push = 2.05 * strain - 1.45 * hold + .85 * shiver
    const rise = 1.45 * h * wave(p, .5, -.12) + 1.4 * hold + .85 * slam
    const wing = 4 + .9 * strain - .6 * hold
    set(upper, { d: `M11.656 6Q16 ${6 - rise} ${21 + push} ${6 + rise}l${-wing} -4m${wing} 4l${-wing} 4
      M21 13v1a4 4 0 0 1-.171 1.159` })
    set(lower, { d: `M17.898 17.898A4 4 0 0 1 17 18Q8 ${18 + rise} ${3 - push} ${18 - rise}l${wing} -4m${-wing} 4l${wing} 4
      M3 11v-1a4 4 0 0 1 3.102-3.898` })
    const brace = 1.45 * near + .65 * x - 1.55 * hold + 1.65 * slam + .75 * shiver
    set(brake, { d: `M${2 - brace} ${2 + .35 * brace}L6.102 6.102Q${12 + strain + 1.75 * slam} ${12 - strain - 1.75 * slam} 17.898 17.898L${22 + brace} ${22 - .28 * brace}` })
    pose(root, { x: .86 * x, y: .86 * y, turn: 4 * y + 3 * near + 4.6 * h * wave(p, 1) - 6 * slam })
  }
}

export const ReplaceAll: Drawing = root => {
  const arrow = path(root, "M3 7l3 3 3-3M6 10V5a2 2 0 0 1 2-2h2")
  const corners = path(root, "M14 4a1 1 0 0 1 1-1M15 10a1 1 0 0 1-1-1M21 4a1 1 0 0 0-1-1M21 9a1 1 0 0 1-1 1")
  const backs = [path(root, ""), path(root, "")]
  const box = part(root, "rect", { rx: 1 })
  return ({ near, x, y, over, t, hold, click }) => {
    const h = play(over, hold, click)
    const p = t / 2.05 % 1
    const hop = h * pulse(p, 0, .21, .46)
    const shuffle = h * pulse(p, .57, .78, 1)
    const swap = remainingTurn(hold) * (ramp(click, .045, .36) - ramp(click, .54, .91))
    // Clear a lane under the jumper on both crossings, including a caught jump.
    const jump = 1 - (1 - Math.sin(Math.PI * swap)) ** (5 - 2.5 * swap)
    const lift = 1.3 * near + 1.6 * hop
    const size = 7 - 1.2 * hold - 1.1 * jump
    const bx = 6.5 + 1.12 * hold + 1.15 * hop + 6.55 * swap
    const row = 17.5 - lift + .55 * y + .9 * shuffle + 1.25 * swap
    const by = row + (11.5 + 1.35 * ramp(swap, .5, .88) - row) * jump
    set(box, { x: bx - size / 2, y: by - size / 2, width: size, height: size })
    pose(box, { turn: 6 * x * (1 - jump) - 12 * hop + 9 * shuffle + 14 * (swap - .5) * jump, cx: bx, cy: by })
    pose(arrow, { y: (-.92 * lift + .55 * y - .55 * hold) * (1 - jump) - 3.15 * jump, sy: 1 - .28 * jump, x: 1.1 * hold - hop - .6 * jump, turn: 3 * x - 7 * shuffle, cx: 6, cy: 6 })
    pose(corners, { x: -.75 * hold + shuffle + 1.1 * jump, y: .25 * hold - 1.65 * jump + .85 * h * wave(p, 1, .2), sy: 1 - .34 * jump, turn: 12 * shuffle + 7 * jump, cx: 17.5, cy: 6.5 })
    backs.forEach((back, i) => {
      const skip = h * pulse(p, .21 + i * .18, .41 + i * .18, .67 + i * .18)
      const right = 15 + 5 * i - (.65 + i * .8) * hold + skip + (i ? 1.4 * swap : -11 * ramp(swap, .1, .95))
      const duck = i ? 0 : jump
      const mid = 17.5 + 1.65 * duck - 1.1 * skip - .45 * hold * (1 - duck)
      const length = 5 - 1.7 * duck - hold * (1 - duck)
      pose(back, { cx: right, cy: mid, turn: i ? 7 * jump : -38 * duck * ramp(swap, .12, .36) })
      set(back, { d: `M${right - 1} ${mid - length / 2 - 1}a1 1 0 0 1 1 1v${length}a1 1 0 0 1-1 1` })
    })
    pose(root, { x: .95 * x, y: .35 * y, turn: 4 * near + 3 * y + 5.6 * h * wave(p, 1, .09) })
  }
}

export const ReplyAll: Drawing = root => {
  const first = path(root, "M7 17l-5-5 5-5")
  const echo = path(root, "M12 17l-5-5 5-5")
  const tail = path(root, "")
  return ({ near, x, y, t, over, hold, click }) => {
    const h = play(over, hold, click)
    const p = t / 1.7 % 1
    const call = h * (pulse(p, 0, .16, .55) + .7 * pulse(p, .53, .68, .87))
    const answer = h * (pulse(p, .1, .27, .6) + .65 * pulse(p, .62, .78, 1))
    const send = (1 - hold) * (pulse(click, 0, .155, .54) + .42 * pulse(click, .48, .65, .92))
    const repeat = (1 - hold) * (pulse(click, .075, .265, .59) + .34 * pulse(click, .56, .73, 1))
    const lead = .65 * x + 4 * hold + 1.7 * h - 3.6 * call - 3.1 * send - .65 * near
    const follow = .88 * x + 4.5 * hold + 2.6 * h - 2.8 * answer - 2.8 * repeat - .28 * near
    const pitch = 7 * y - 10 * near + 8 * hold + 8 * h * wave(p, 1)
    const flick = 3.7 * h * wave(p, 1, -.12) + 4.2 * repeat - 3.7 * send - 3.5 * hold
    const whip = flick < 0 ? 1.6 * Math.tanh(flick / 1.6) : flick
    // Continue the shaft’s tangent into the bend as the echo pulls it taut.
    const bend = .55 * whip
    pose(root, { turn: pitch, cx: 10, cy: 12, y: .9 * y })
    pose(first, { cx: 2, cy: 12, x: lead, turn: -5 * near + 6 * call })
    pose(echo, { cx: 7, cy: 12, x: follow, turn: -5 * near + 6 * answer })
    set(tail, { d: `M${7 + follow} 12Q15 ${12 - bend} 18 12C20.21 ${12 + 2.21 * bend / 3} ${22 - hold} ${13.8 + .5 * whip} ${22 - hold} ${16 + .58 * whip}l${.24 * whip} ${2 + .42 * whip}` })
  }
}

export const SatelliteDish: Drawing = root => {
  const bowl = path(root, "M2.824 10.459a8 8 0 0 0 10.717 10.717c.558-.276.623-1.012.183-1.452l-9.448-9.448c-.44-.44-1.176-.375-1.452.183")
  const mast = path(root, "")
  const waves = [path(root, ""), path(root, "")]
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 2.5
    const h = play(over, hold, click)
    const burst = (1 - hold) * (pulse(click, 0, .19, .48) + .46 * pulse(click, .41, .59, .93))
    const tune = 16 * h * wave(p, 1)
    const turn = -12 * near + 8 * x + 7 * y + tune + 9 * hold + 7 * burst
    // The dish recoils as the waves expand, leaving headroom above the outer arc.
    pose(root, { turn, x: .9 * x + turn / 17 - .4 * burst, y: .8 * y + turn / 17 + 1.25 * burst })
    const cup = hold + .35 * h * wave(p, .5) - .6 * burst
    // Compress along the lip and deepen along the feed axis.
    const depth = 1 + .19 * cup
    const span = 1 - .17 * cup
    const a = (depth + span) / 2, b = (span - depth) / 2
    set(bowl, { transform: `matrix(${a} ${b} ${b} ${a} ${9 - 9 * a - 15 * b} ${15 - 15 * a - 9 * b})` })
    const twist = 1.25 * h * wave(p, 1, -.17) + .45 * x
    const reach = 4 - hold + burst - .65 * h - .2 * twist * twist
    set(mast, { d: `M9 15l${reach + twist} ${-reach + twist}` })
    waves.forEach((arc, i) => {
      const draw = h * wave(p, .5, .13 * i)
      const r = 6 + 4 * i + 1.4 * draw - 1.5 * hold + (2 + .6 * i) * burst
      set(arc, { d: `M${12 + r} 12a${r} ${r} 0 0 0 ${-r} ${-r}` })
      pose(arc, { turn: 9 * draw - 8 * burst + 4 * y })
    })
  }
}

export const SaveCheck: Drawing = root => {
  const disk = path(root, "")
  const shutter = path(root, "")
  const label = path(root, "")
  const check = path(root, "")
  return ({ near, x, y, t, over, hold, click }) => {
    const h = play(over, hold, click)
    const p = t / 2.2 % 1
    const tick = h * (ramp(p, .08, .35) - ramp(p, .76, 1))
    const tap = h * (pulse(p, .36, .46, .54) + pulse(p, .54, .66, .74))
    const flourish = (1 - hold) * (pulse(click, 0, .185, .45) + .42 * pulse(click, .39, .57, .91))
    const land = (1 - hold) * pulse(click, .19, .35, .62)
    const down = 2.65 * hold + .75 * tap - 1.5 * flourish + .8 * land
    pose(root, { turn: 3.5 * x - 3.6 * near + 6 * h * wave(p, 1) + 4 * flourish, x: .7 * x + .9 * h * wave(p, 1, .24), y: .8 * y + 1.1 * h * wave(p, .5, .03) })
    set(disk, { d: `M${12.5 - 1.35 * flourish - .65 * near} 21H5a2 2 0 0 1-2-2V${5 + down}a2 2 0 0 1 2-2h10.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V${13.15 - 1.8 * flourish - tick}` })
    const slide = 2.1 * h * wave(p, 1, -.15) + 2 * hold - 1.65 * flourish
    set(shutter, { d: `M${7 + slide} ${3 + down}v${4 - hold}a1 1 0 0 0 1 1h${7 - .6 * slide}` })
    set(label, { d: `M17 ${15.13 + .75 * tap - flourish}V${14 + tap + hold - flourish}a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1V21` })
    const heel = 18 + .45 * x - .8 * near + hold - .55 * flourish
    const base = 21 + .65 * near + .35 * y + .75 * tap - .95 * flourish
    const arm = 4 + near - 1.65 * h + 2.8 * tick - 1.6 * hold + 1.75 * flourish
    set(check, { d: `M${heel - 2 - .8 * flourish} ${base - 2 - .7 * near}L${heel} ${base}l${arm} ${-arm + .5 * x + .8 * tick}` })
  }
}
