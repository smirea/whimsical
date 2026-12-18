import { expect, test } from "bun:test";
import { proximity, resolveMotion, response } from "./motion.js";

test("a larger icon extends the field by its whole width and reaches full strength at its edge", () => {
  expect(proximity(129, 60)).toBe(0);
  expect(proximity(128, 60)).toBeGreaterThan(0);
  expect(proximity(90, 16)).toBe(0);
  expect(proximity(90, 60)).toBeGreaterThan(0);
  expect(proximity(30, 60)).toBe(1);
  expect(proximity(0, 60)).toBe(1);
  expect(proximity(0, 0, 0)).toBe(0);
});

test("a fifth of the approach already shows a visible response", () => {
  expect(proximity(82.2, 30)).toBeCloseTo(.429, 3);
  expect(response(.2)).toBeCloseTo(.429, 3);
  expect(response(.2, "smooth")).toBeCloseTo(.104);
  expect(response(.2, "linear")).toBe(.2);
});

test("the curve editor can move time handles, including a vertical start", () => {
  // For these handles the curve crosses x=.125 at t=.5, where y=.5.
  expect(response(.125, [0, 0, 0, 1])).toBeCloseTo(.5, 4);
  expect(response(-1, [1, 0, 0, 1])).toBe(0);
  expect(response(2, [1, 0, 0, 1])).toBe(1);
  expect(response(.5, [1, 0, 0, 1])).toBeCloseTo(.5, 4);
});

test("settings cannot inject invalid coordinates into the common player", () => {
  for (const reach of [-1, NaN, Infinity]) expect(() => resolveMotion({ reach })).toThrow(RangeError);
  expect(() => resolveMotion({ tempo: 0 })).toThrow(RangeError);
  expect(() => resolveMotion({ curve: [1, 0, 0, NaN] })).toThrow(RangeError);
  const curve: [number, number, number, number] = [.2, 0, 1, 1];
  const options = resolveMotion({ curve });
  curve[0] = NaN;
  expect(response(.5, options.curve)).toBeFinite();
});
