import { set } from "./art.js";

// A wink or a pulse changes the user's pen by a factor. Scale the pen and
// compensate the segment length so the two endpoints stay where they belong.
export function weightedLine(node: SVGPathElement, x: number, y: number, dx: number, dy: number, scale: number) {
  set(node, {
    transform: `matrix(${scale} 0 0 ${scale} ${x} ${y})`,
    d: scale > 0 ? `M0 0l${dx / scale} ${dy / scale}` : "",
  });
}
