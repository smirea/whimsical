import { clamp, ramp, releaseMs, response, rest, type Curve, type Pose } from "@whimsical-icons/lucide-svelte/runtime";
import type { Story } from "./guide.ts";

export type Phase = "rest" | "near" | "hover" | "press" | "release" | "active" | "selected" | "disabled" | "busy" | "swap";
export interface Chapter {
  id: Phase;
  after?: Phase;
  opens: boolean;
  label: string;
  note: string;
  start: number;
  duration: number;
  pose: number;
}

const restSeconds = .32;
const approachSeconds = .84;

export function sequence(story: Story) {
  const steps: Chapter[] = [];
  let start = 0;
  function add(id: Phase, label: string, note: string, duration: number, pose: number) {
    const opens = id === "release" && Boolean(story.active || story.selected);
    steps.push({ id, after: steps.at(-1)?.id, opens, label, note, start, duration, pose });
    start += duration;
  }
  add("rest", "Rest", "At rest, the original Lucide silhouette.", restSeconds, 0);
  add("near", "Near", story.near, approachSeconds, .65);
  add("hover", "Hover", story.hover, story.period, .37);
  add("press", "Press", story.press, .45, .92);
  add("release", "Click", story.release, releaseMs / 1000, .25);
  if (story.active) add("active", "Active", story.active, Math.max(1.95, story.period), .72);
  if (story.selected) add("selected", "Open", story.selected, 1.05, .9);
  if (story.disabled) add("disabled", "Off", story.disabled, .9, .81);
  if (story.busy) add("busy", "Busy", story.busy, story.period, .54);
  if (story.swap) add("swap", "Swap", `The drawing turns into ${story.swap} and back inside the same button.`, 1.26, .52);
  return { steps, duration: start };
}

export function chapterAt(steps: Chapter[], time: number) {
  return steps.find(step => time < step.start + step.duration) ?? steps[steps.length - 1];
}

/** Pose the actual drawing on a repeatable tour. Time in the hover loop continues through pressure and release. */
export function sample(step: Chapter, progress: number, curve: Curve): Pose {
  const u = clamp(progress);
  const elapsed = (step.id === "hover" ? Math.max(0, progress) : u) * step.duration;
  const pose = { ...rest };
  if (step.id === "rest") return pose;
  if (step.id === "near") {
    pose.near = response(u, curve);
    pose.x = pose.near * Math.cos(-1.4 + 1.1 * u);
    pose.y = pose.near * Math.sin(-1.4 + 1.1 * u);
    return pose;
  }
  pose.near = 1;
  pose.over = step.id === "hover" ? ramp(u, 0, .085) : 1;
  pose.x = Math.cos(-.3) - .62 * pose.over;
  pose.y = Math.sin(-.3) + .11 * pose.over;
  pose.t = Math.max(0, step.start - restSeconds - approachSeconds + elapsed);
  if (step.id === "press") pose.hold = ramp(u, 0, .28);
  if (step.id === "release") {
    pose.hold = Math.exp(-elapsed / .026);
    pose.click = u;
    // The live specimen changes state on click. Waiting for the next
    // chapter plays the closing gesture as the letter is meant to open.
    if (step.opens) pose.open = 1 - Math.exp(-elapsed / .052);
  }
  if (step.id === "active") {
    pose.open = 1;
    pose.x += .57 * Math.sin(2 * Math.PI * u);
    pose.y -= .64 * Math.sin(Math.PI * u);
  }
  if (step.id === "selected" || step.id === "disabled" || step.id === "busy" || step.id === "swap") {
    const settle = ramp(u, 0, .24);
    // A pending Play/Pause swap starts from the folded pose. Headphones
    // return from a live call before settling into the disabled pose.
    pose.over = pose.near = step.after === "busy" ? 0 : 1 - settle;
    pose.x *= pose.near;
    pose.y *= pose.near;
    if (step.after === "busy") pose.open = pose.sleep = 1 - settle;
    if (step.after === "active") pose.open = 1 - settle;
    if (step.id === "selected") pose.open = 1;
    if (step.id === "busy") pose.open = settle;
    if (step.id === "disabled" || step.id === "busy") pose.sleep = settle;
    if (step.id === "swap") pose.swap = ramp(u, .08, .39) - ramp(u, .59, .93);
  }
  return pose;
}
