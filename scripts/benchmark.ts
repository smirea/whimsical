// Run the actual player and SVG painters against a deterministic layout. Timings
// include DOM writes in linkedom. Layout, compositing and rasterization require a device.
import assert from "node:assert/strict";
import { parseHTML } from "linkedom";
import * as drawings from "../packages/lucide-svelte/src/drawings.ts";
import { mountDrawing } from "../packages/lucide-svelte/src/runtime/player.ts";
import { attend, configure, part, pose, proximity, register, rest, zoom, type Pose } from "../packages/lucide-svelte/src/runtime.ts";

const { window, document } = parseHTML("<!doctype html><html><body></body></html>");
const entries: { target: Element; isIntersecting: boolean; boundingClientRect: DOMRect }[] = [];
let intersect: (records: typeof entries) => void;
let frame: FrameRequestCallback | undefined;
let time = performance.now();
let reads = 0, paints = 0, hiddenPaints = 0;
const preference = Object.assign(new window.EventTarget(), { matches: false });
Object.assign(globalThis, {
  window, document, Element: window.Element, MutationObserver: window.MutationObserver,
  matchMedia: () => preference,
  IntersectionObserver: class {
    constructor(callback: typeof intersect) { intersect = callback; }
    observe() {} unobserve() {} disconnect() {}
  },
  ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
  requestAnimationFrame(callback: FrameRequestCallback) {
    assert(!frame, "At most one player frame may be pending");
    frame = callback;
    return 1;
  },
  cancelAnimationFrame() { frame = undefined; },
});

function advance() {
  const update = frame;
  frame = undefined;
  time += 1000 / 60;
  update?.(time);
}
function settle() {
  for (let i = 0; i < 90 && frame; i++) advance();
  assert(!frame, "The player must sleep after input settles");
}

const columns = 10;
const pitch = 60;
const size = 28;
const inset = (pitch - size) / 2;
const gallery = document.body;
const spacer = document.createElement("div");
gallery.append(spacer);
const controls: HTMLButtonElement[] = [];
const cleanup: (() => void)[] = [];
const states: Readonly<Pose>[] = [];
let hit = gallery;
document.elementFromPoint = () => hit;
const icons = Object.values(drawings);
const visible = icons.length;
const offscreen = 1000;
let activated = 0;
for (let i = 0; i < visible + offscreen; i++) {
  const button = document.createElement("button");
  const node = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  node.setAttribute("data-icon", "");
  button.append(node);
  gallery.append(button);
  controls.push(button);
  const rect = { left: i % columns * pitch + inset, top: Math.floor(i / columns) * pitch + inset, width: size, height: size } as DOMRect;
  node.getBoundingClientRect = () => {
    reads++;
    return spacer.hidden ? { ...rect, top: rect.top - pitch } : rect;
  };
  button.getBoundingClientRect = () => rect;
  entries.push({ target: node, isIntersecting: i < visible, boundingClientRect: rect });
  if (i >= visible) {
    const still = part(node, "path", { d: "M4 12h16" });
    cleanup.push(mountDrawing(node, root => {
      const paint = icons[i % visible](root);
      return state => {
        hiddenPaints++;
        paint(state);
      };
    }, () => {
      activated++;
      still.remove();
    }));
    continue;
  }
  const lens = part(node, "g");
  const paint = icons[i % visible](part(lens, "g"));
  cleanup.push(register(node, state => {
    paints++;
    states[i] = state;
    pose(lens, { sx: zoom(state) });
    paint(state);
  }));
}
await Promise.resolve();
intersect!(entries);
settle();
assert.equal(activated, 0, "Offscreen icons should keep the prerendered paths");
paints = reads = hiddenPaints = 0;

function input(type: string, x: number, y: number, pointerType = "mouse") {
  hit = controls[Math.floor(y / pitch) * columns + Math.floor(x / pitch)] ?? gallery;
  hit.dispatchEvent(Object.assign(new window.Event(type, { bubbles: true }), {
    clientX: x, clientY: y, isPrimary: true, pointerType, button: 0, detail: 1,
  }));
}

input("pointermove", 30, 30);
for (let i = 0; i < 60; i++) advance();
assert.equal(states[0].over, 1);
assert(states[1].near > 0 && states[1].near < 1);
assert.equal(states[1].near, proximity(pitch, size), "Hovering a control must preserve its neighbour's full proximity response");
assert.equal(states[1].x, -states[1].near, "The neighbour should look toward the pointer");
assert.equal(states[columns + 1].near, proximity(Math.hypot(pitch, pitch), size), "Diagonal neighbours use the same curve");
assert.equal(states[1].over, 0, "Proximity alone must not start a hover loop");
paints = reads = 0;
const hoverStart = states[0].t;
const parkedFrames = 12 * 60;
for (let i = 0; i < parkedFrames; i++) advance();
assert.equal(paints, parkedFrames, "A parked pointer should animate only its control");
assert(states[0].over === 1 && states[0].t - hoverStart > 11.99, "Hover must continue without new input");
assert.equal(reads, 0, "Hover loops must never measure layout");

const frames: number[] = [];
paints = 0;
for (let i = 0; i < 1200; i++) {
  const start = performance.now();
  // Three high-rate input samples are coalesced into one paint.
  for (let j = 0; j < 3; j++) {
    const t = i + j / 3;
    input("pointermove", 300 + 285 * Math.sin(t / 51), 150 + 132 * Math.sin(t / 29));
  }
  advance();
  frames.push(performance.now() - start);
}
assert.equal(reads, 0, "Moving within cached bounds should leave layout alone");
assert.equal(hiddenPaints, 0, "Offscreen drawings must not repaint");
assert(paints < frames.length * visible / 2, "Only nearby or settling icons should repaint");
frames.sort((a,b) => a - b);
const perFrame = paints / frames.length;
// Hiding a row can move still-visible controls under a parked pointer
// without changing any of their sizes or intersection states.
input("pointermove", 30, 30);
for (let i = 0; i < 30; i++) advance();
assert.equal(states[0].over, 1);
hit = controls[columns];
spacer.hidden = true;
await Promise.resolve();
for (let i = 0; i < 30; i++) advance();
assert.equal(states[0].over, 0);
assert.equal(states[columns].over, 1);
assert.equal(states[columns + 1].near, proximity(pitch, size));
spacer.hidden = false;
await Promise.resolve();
input("pointerout", 30, 30);
settle();
assert(states.every(state => state.t === 0 && state.near === 0));

// Loading indicators run even inside disabled buttons. When busy clears,
// blend out the last frame before resetting the clock.
const loader = controls[0].firstElementChild!;
controls[0].disabled = true;
loader.setAttribute("data-icon-busy", "");
await Promise.resolve();
for (let i = 0; i < 48; i++) advance();
const phase = states[0].t;
assert(phase > .7);
assert.deepEqual([states[0].open, states[0].over], [1, 0]);
loader.removeAttribute("data-icon-busy");
await Promise.resolve();
advance();
assert(states[0].open > 0 && states[0].open < 1 && states[0].t === phase);
controls[0].disabled = false;
await Promise.resolve();
settle();
assert.deepEqual(states[0], rest);

attend(gallery, controls[0]);
settle();
assert.equal(hiddenPaints, 0);
time = performance.now();
input("pointerdown", 30, 30, "touch");
for (let i = 0; i < 6; i++) advance();
assert(states[0].hold > .9);
input("pointercancel", 30, 30, "touch");
settle();
assert.deepEqual(states[0], rest);
// Scrolling an icon into view builds its drawing exactly once.
const last = entries[entries.length - 1];
assert.equal(last.target.firstElementChild?.localName, "path");
intersect!([{ ...last, isIntersecting: true }]);
settle();
assert.equal(last.target.firstElementChild?.localName, "g");
assert.equal(activated, 1);
assert.equal(hiddenPaints, 1);
intersect!([last]);
intersect!([{ ...last, isIntersecting: true }]);
settle();
assert.equal(activated, 1);
configure({ motion: "reduced" });
input("pointermove", 30, 30);
controls[0].setAttribute("aria-expanded", "true");
await Promise.resolve();
assert(!frame, "Reduced motion should show control states without a clock");
assert.equal(states[0].open, 1);
assert.equal(states[0].t, 0);
for (const remove of cleanup) remove();
assert(!frame);
console.log(`${visible} visible, ${offscreen} offscreen. ${frames.length} simulated frames, ${perFrame.toFixed(1)} drawings updated per frame on average.`);
console.log(`Player + linkedom DOM writes: median ${frames[600].toFixed(3)} ms, p95 ${frames[1140].toFixed(3)} ms. No browser rendering included.`);
console.log("12 seconds of uninterrupted hover on one control. No new layout reads on a warm pointer sweep, offscreen repaints or idle frames.");
