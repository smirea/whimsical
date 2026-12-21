---
'@whimsical-icons/lucide-svelte': patch
---

Fix the error thrown on every scroll once an icon had followed the pointer (`Cannot set property top of #<DOMRectReadOnly>`). Icons now keep aiming at the right spot while the page scrolls.
