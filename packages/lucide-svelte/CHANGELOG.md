# @whimsical-icons/lucide-svelte

## 0.3.1

### Patch Changes

- 2d7f8f6: Fix the error thrown on every scroll once an icon had followed the pointer (`Cannot set property top of #<DOMRectReadOnly>`). Icons now keep aiming at the right spot while the page scrolls.

## 0.3.0

### Minor Changes

- a55878d: Revert the published icon set to the original 57 hand-animated Lucide drawings, removing the 1,990 drawings added in 0.2.0 while keeping the runtime, accessibility, and animation fixes.

## 0.2.0

### Minor Changes

- a2987e8: Add 1990 hand-animated Lucide drawings, including Search, House, Heart, Star, Bookmark, Eye and Lock. Each includes the static Svelte artwork, directional approach, sustained hover, press and release. Quick taps and programmatic clicks now carry through the current gesture, including rotating hands, wheels and arrows. Offscreen icons keep their prerendered SVG until first visibility. Nearby icons respond when a control is hidden or revealed under the pointer. Loading indicators ease back into place at the end of a gesture. Strong releases on MapPin, MessageCircle and other tools stay inside small buttons. Drawings preserve custom stroke weights when the static icon starts reacting. Existing imports and motion settings keep working.

## 0.1.3

### Patch Changes

- d5f45b9: All 57 icons have new gestures. Watch the ripple travel back through WifiOff, the rim of Bell quiver after each peal and Pencil flip over to erase its work. The public API, resting shapes and interaction settings stay the same.

## 0.1.2

### Patch Changes

- c5ae377: Nearby icons keep following the mouse or pen at full proximity strength while another control is hovered. Crossing between buttons and gaps no longer causes a jump in expression.

## 0.1.1

### Patch Changes

- 1406bc9: Keep hover and keyboard focus animations at full strength for as long as the control is engaged. Icons keep responding between beats and while you type with the pointer resting on a control.

## 0.1.0

### Minor Changes

- Introduce 57 hand-animated Lucide icons for Svelte 5 with server-rendered artwork, a shared motion player, keyboard and touch interactions, and configurable approach curves.
