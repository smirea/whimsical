import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { parseHTML } from "linkedom";
import { Resvg } from "@resvg/resvg-js";
import * as lucide from "lucide-static";
import { names, stories, type Name } from "../apps/web/src/lib/guide.ts";
import { chapterAt, sample, sequence } from "../apps/web/src/lib/timeline.ts";
import * as drawings from "../packages/lucide-svelte/dist/drawings.js";
import { part, pose, pulse, releaseMs, rest, zoom, type Pose } from "../packages/lucide-svelte/dist/runtime.js";

const { document } = parseHTML("<!doctype html><html><body></body></html>");
const output = "out/review";
// Resvg scans the whole system font library for every page by default.
// Pick one face for sheet labels where available. Ink checks need no fonts.
const labelFont = [
  "/System/Library/Fonts/Supplemental/Arial.ttf",
  "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
  "C:/Windows/Fonts/arial.ttf",
].find(path => existsSync(path));
const sheetOptions = labelFont ? { font: { loadSystemFonts: false, fontFiles: [labelFont] } } : {};
const requested = process.argv.slice(2);
for (const key of requested) {
  if (!names.includes(key as Name)) throw new Error(`Unknown drawing ${key}. Use a gallery name, e.g. bun run audit Smile Paperclip.`);
}
const batch = requested.length ? names.filter(n => requested.includes(n)) : names;
if (!batch.length) throw new Error("The review batch is empty.");
if (names.length !== Object.keys(drawings).length || !names.every(name => name in drawings)) {
  throw new Error("The gallery and package must include exactly the same drawings.");
}
await mkdir(output, { recursive: true });

function group() {
  return document.createElementNS("http://www.w3.org/2000/svg", "g") as SVGGElement;
}
function raster(body: string, size = 18, viewBox = "0 0 24 24") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}"
    fill="none" color="black" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  return new Resvg(svg, { font: { loadSystemFonts: false } }).render().pixels;
}
// A 16px glyph in a 24px button with four extra pixels around each side.
// Include the player's zoom. A strong stretch and an upward gaze once
// pushed a sixth of MapPin's head above the button on release.
function overflow(body: string) {
  const pixels = raster(body, 32, "-12 -12 48 48");
  let outside = 0, total = 0;
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const alpha = pixels[(y * 32 + x) * 4 + 3];
      total += alpha;
      if (x < 4 || x >= 28 || y < 4 || y >= 28) outside += alpha;
    }
  }
  return total ? outside / total : 1;
}
function difference(first: Uint8Array, second: Uint8Array) {
  let mass = 0, delta = 0;
  for (let i = 3; i < first.length; i += 4) {
    mass += first[i];
    delta += Math.abs(first[i] - second[i]);
  }
  if (!mass) throw new Error("Missing reference artwork.");
  return delta / mass;
}

const hover = { near: 1, over: 1, x: .3, y: -.2 };
const rowHeight = 284;
const samples: [string, Partial<Pose>][] = [
  ["Rest", {}], ["Approach", { near: .45, x: -.4, y: .2 }], ["Close", { near: .93, x: .8, y: -.4 }],
  ["Hover .2s", { ...hover, t: .2 }], ["Hover .6s", { ...hover, t: .6 }], ["Hover 5s", { ...hover, t: 5 }],
  ["Press", { ...hover, hold: 1 }], ["Click 120ms", { ...hover, click: 120 / releaseMs }],
  ["Click 210ms", { ...hover, click: 210 / releaseMs }], ["Active", { ...hover, open: 1, t: .7 }],
  ["Swap", { swap: .54 }], ["Disabled", { sleep: 1 }],
];

let seed = 7;
const random = () => (seed = seed * 48271 % 2147483647) / 2147483647;
let maxDifference = -1;
let maxName = "";
let stepCount = 0;
let chapters = 0;
function renderer(name: Name) {
  const lens = group();
  const paint = drawings[name](part(lens, "g"));
  return (patch: Partial<Pose>, withZoom = true) => {
    const frame = { ...rest, ...patch };
    pose(lens, { sx: withZoom ? zoom(frame) : 1 });
    paint(frame);
    const result = lens.outerHTML;
    if (/NaN|undefined|Infinity/.test(result)) throw new Error(`${name}: invalid geometry at ${JSON.stringify(frame)}`);
    stepCount++;
    return result;
  };
}

const sheet: string[] = [];
for (const [index, name] of batch.entries()) {
  const story = stories[name];
  if (!story || !story.character || !story.near || !story.hover || !story.press || !story.release) {
    throw new Error(`${name} needs a complete interaction profile.`);
  }
  const { steps } = sequence(story);
  for (const [i, step] of steps.entries()) {
    if (!(step.duration > 0) || chapterAt(steps, step.start + step.pose * step.duration) !== step) {
      throw new Error(`${name}: ${step.label} has no inspectable pose.`);
    }
    if (i) {
      const last = sample(steps[i - 1], 1, "ease-out");
      const next = sample(step, 0, "ease-out");
      for (const key of Object.keys(rest) as (keyof Pose)[]) {
        if (key === "click" && step.id === "release") continue;
        if (Math.abs(last[key] - next[key]) > .001) throw new Error(`${name}: jump in ${key} at ${step.label}.`);
      }
    }
    chapters++;
  }
  const render = renderer(name);
  const release = steps.find(step => step.id === "release")!;
  const poses = samples.map(([, pose]) => render(pose.click === undefined ? pose : sample(release, pose.click, "ease-out")));
  // Names such as Grid2x2, ArrowUpAZ and legacy aliases cannot reliably
  // be converted to filenames. Compare against the export consumers use.
  const upstream = lucide[name].split(/<svg[^>]*>/)[1].split("</svg>")[0];
  const drift = difference(raster(upstream), raster(poses[0]));
  if (drift > maxDifference) { maxDifference = drift; maxName = name; }
  if (drift > .055) throw new Error(`${name}: rest differs by ${(100*drift).toFixed(2)}% of Lucide's ink.`);
  // The static paths inherit the caller's pen. A forced width in a live part
  // can cause a jump on first paint that the default two-unit pen hides.
  for (const width of [1, 3.5]) {
    const ink = (body: string) => raster(`<g stroke-width="${width}">${body}</g>`, 64);
    const delta = difference(ink(upstream), ink(poses[0]));
    if (delta > .055) throw new Error(`${name}: rest differs by ${(100 * delta).toFixed(2)}% at stroke width ${width}.`);
  }
  if (difference(raster(poses[0]), raster(poses[2])) < .1) throw new Error(`${name}: approach is not visible at 18px.`);
  if (difference(raster(poses[6]), raster(poses[7])) < .1) throw new Error(`${name}: press and click are indistinguishable.`);

  // Zoom can make a motionless glyph pass the single approach sample. Look
  // along the axes and diagonals, including both sides of any change in sign.
  const still = raster(poses[0]);
  const early: string[] = [], approach: string[] = [], held: string[] = [], released: string[] = [];
  let entryAngle = 0, closestToRest = Infinity;
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    const gaze = (near: number, offset = 0) => ({
      near, x: near * Math.cos(angle + offset), y: near * Math.sin(angle + offset),
    });
    const close = render(gaze(.92), false);
    const notice = render(gaze(.45), false);
    if (difference(still, raster(notice)) < .02 || difference(still, raster(close)) < .05) {
      throw new Error(`${name}: weak approach at ${i * 45}° without zoom.`);
    }
    // A delayed first beat can let go of the approach too soon. Show the
    // direction that comes closest to resting as hover takes over.
    for (const t of [.06, .12, .18]) {
      const distance = difference(still, raster(enter(angle, t)));
      if (distance < closestToRest) { closestToRest = distance; entryAngle = angle; }
    }
    // A snapping clock hand can be a tiny fraction of the total ink. Look for
    // a local change across the boundary, allowing for rasterisation noise.
    for (const t of [0, .1, .33, 1.2]) {
      const side = (delta: number) => raster(render({ ...gaze(1, delta), over: t ? 1 : 0, t }, false), 48);
      const a = side(-.0001), b = side(.0001);
      let changed = 0;
      for (let k = 3; k < a.length; k += 4) {
        if (Math.abs(a[k] - b[k]) > 160 && ++changed >= 2) {
          throw new Error(`${name}: gaze jumps across ${i * 45}° at ${t}s.`);
        }
      }
    }
    const point = { ...gaze(1), over: 1, t: story.period * i / 8 };
    const lost = overflow(render({ ...point, click: .22 }));
    if (lost > .08) {
      throw new Error(`${name}: ${Math.round(lost * 100)}% of the ink leaves a 24px button on release at ${i * 45}°.`);
    }
    // A programmatic click can arrive without a press. Resetting the release
    // clock must preserve the pose even halfway through a squeeze.
    for (const hold of [0, .5, 1]) {
      const start = { ...point, over: i ? 1 : 0, open: i === 7 ? 1 : 0, hold };
      const idle = render(start, false), first = render({ ...start, click: 0 }, false);
      if (idle !== first && difference(raster(idle), raster(first)) > .03) {
        throw new Error(`${name}: release jumps at ${i * 45}° with pressure ${hold}.`);
      }
    }
    early.push(notice);
    approach.push(close);
    held.push(render({ ...point, hold: 1 }));
    released.push(render({ ...point, click: (i % 2 ? 120 : 70) / releaseMs }));
  }

  function enter(angle: number, t: number) {
    // Hold the pointer at the icon edge and follow the player's 52 ms response.
    return render({ x: Math.cos(angle), y: Math.sin(angle), near: 1, over: 1 - Math.exp(-t / .052), t }, false);
  }

  // Scrubbing back from a release should recover the same part of the loop.
  const seek = { ...hover, t: story.period * .27 };
  const before = raster(render(seek));
  render({ ...hover, t: story.period * 1.5, click: .69 });
  if (difference(before, raster(render(seek))) > .001) throw new Error(`${name}: hover changed after a seek.`);

  // Compare adjacent instants, since a second lap may have different acting.
  // A symmetric rotation can hide a jump until a press interrupts it.
  for (const patch of [{}, { open: 1 }, { over: .5 }, { hold: .5 }, { click: .64 }]) {
    const frame = (t: number) => raster(render({ ...hover, ...patch, t }));
    const gap = difference(frame(story.period - 1e-8), frame(story.period + 1e-8));
    if (gap > .03) throw new Error(`${name}: loop jumps at ${story.period}s with ${JSON.stringify(patch)}.`);
  }
  // The player hands the incoming shape the complement of the outgoing swap.
  if (story.swap) {
    const incoming = renderer(story.swap);
    for (const swap of [0, .25, .6, .9]) {
      for (const click of [.24, .54, 1]) {
        const p = { ...hover, open: .4, t: .7, click };
        const gap = difference(raster(render({ ...p, swap })), raster(incoming({ ...p, swap: 1 - swap })));
        if (gap > .03) throw new Error(`${name} jumps on handoff to ${story.swap} at swap ${swap}, click ${click}.`);
      }
    }
  }

  // A running clock can still look frozen at button size. Park dead centre
  // past the greeting and check each 600 ms window of a complete cycle.
  const cycle = Math.ceil(story.period * 10);
  const parked = Array.from({ length: cycle + 6 }, (_, i) =>
    render({ near: 1, over: 1, t: 8 + i / 10 }));
  const ink = parked.map(body => raster(body));
  let quietest = 0, least = Infinity;
  for (let i = 0; i + 6 < parked.length; i++) {
    let change = 0;
    for (let j = i; j < i + 6; j++) {
      for (let k = j + 1; k <= i + 6; k++) change = Math.max(change, difference(ink[j], ink[k]));
    }
    if (change < least) { least = change; quietest = i; }
  }
  if (least < .1) {
    throw new Error(`${name}: hover looks still at 18px from ${8 + quietest / 10}s to ${8 + (quietest + 6) / 10}s.`);
  }

  for (let i = 0; i < 1500; i++) {
    const near = random(), angle = random() * Math.PI * 2;
    render({ near, x: near * Math.cos(angle), y: near * Math.sin(angle), t: random() * 16,
      open: random(), hold: random(), over: random(), click: random(), sleep: random(), swap: random() });
  }
  // A single page fits a batch of six. Keep a real-size strip below each enlarged row.
  if (index % 6 === 0) {
    sheet.push(...samples.map(([title], j) => `<text x="${205 + 92*j}" y="25" text-anchor="middle">${title}</text>`));
  }
  const y = 85 + (index % 6)*rowHeight;
  const fit = name.length > 20 ? ' textLength="144" lengthAdjust="spacingAndGlyphs"' : "";
  sheet.push(`<rect x="0" width="1270" height="44" y="${y+32}" fill="#18202e"/><text x="14" y="${y}"${fit}>${name}</text>`);
  for (const [i, body] of poses.entries()) {
    for (const size of [48, 18]) {
      const color = size === 18 ? "white" : "#18202e";
      sheet.push(`<g transform="translate(${205 + 92*i - size/2} ${y + (size === 18 ? 54 : -4) - size/2}) scale(${size/24})"
        color="${color}" stroke="${color}" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</g>`);
    }
  }
  // Show the whole performance, then isolate the part easiest to overlook.
  const strip = (x: number, frames: string[], pitch: number) => {
    for (const [i, body] of frames.entries()) {
      sheet.push(`<g transform="translate(${x + pitch*i - 9} ${y + 92}) scale(.75)"
        color="#18202e" stroke="#18202e" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</g>`);
    }
  };
  sheet.push(`<text x="14" y="${y + 105}">Hover · ${story.period}s</text>
    <text x="845" y="${y + 105}">Quietest · ${(8 + quietest / 10).toFixed(1)}s</text>`);
  strip(166, parked.slice(0, cycle), 665 / cycle);
  strip(984, parked.slice(quietest, quietest + 7), 42);
  sheet.push(`<text x="14" y="${y+141}">Early</text>
    <text x="434" y="${y+141}">Hover entry · ${Math.round(entryAngle * 180 / Math.PI)}°</text><g transform="translate(0 36)">`);
  strip(134, early, 36);
  strip(602, Array.from({ length: 13 }, (_, i) => enter(entryAngle, i / 30)), 52);
  sheet.push("</g>");
  // At large offsets the pointer, gesture and release can all pull the same
  // stroke into its neighbour. Show those combinations at real button size.
  for (const [i, [label, frames]] of ([["Approach", approach], ["Pressure", held], ["Release", released]] as const).entries()) {
    const x = 14 + 420 * i;
    sheet.push(`<text x="${x}" y="${y+177}">${label}</text><g transform="translate(0 72)">`);
    strip(x + 120, frames, 36);
    sheet.push("</g>");
  }
  // At release, pressure can fall before the reply takes over. Trace the
  // first 67 ms at 120 Hz to expose any stray frame of the hover loop.
  for (const [i, label] of ["Tap", "Short hold", "Full hold"].entries()) {
    const x = 14 + 420 * i;
    let hold = i / 2;
    const frames = Array.from({ length: 9 }, (_, j) => {
      const click = j * (1000 / 120) / releaseMs;
      if (j) hold = Math.max(hold * Math.exp(-1000 / (120 * 26)), .56 * pulse(click, 0, .04, .12));
      return render({ ...sample(release, click, "ease-out"), hold });
    });
    sheet.push(`<text x="${x}" y="${y+213}">${label}</text><g transform="translate(0 108)">`);
    strip(x + 120, frames, 32);
    sheet.push("</g>");
  }
  if (index % 6 === 5 || index === batch.length - 1) {
    const page = Math.floor(index / 6) + 1;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1270" height="${32 + rowHeight*((index%6)+1)}" font-family="sans-serif" font-size="13">
      <rect width="100%" height="100%" fill="white"/>${sheet.join("")}</svg>`;
    const png = new Resvg(svg, sheetOptions).render().asPng();
    await Bun.write(`${output}/${String(page).padStart(2,"0")}-${batch[index - index%6]}.png`, png);
    sheet.length = 0;
  }
}
console.log(`${batch.length} icon${batch.length === 1 ? "" : "s"}, ${chapters} timeline chapters, ${stepCount.toLocaleString("en-US")} poses. Largest rest delta at 18px: ${(100*maxDifference).toFixed(2)}% ${maxName}. Sheets in ${output}.`);
