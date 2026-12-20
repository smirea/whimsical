import type { Name } from "./guide.ts";

// The night shift at a little message office. Each story gives the drawing
// something to act out using the lines it already has.
export const cast: Partial<Record<Name, string[]>> = {
  WifiOff: [
    "Every night at closing, the keeper of the valley line sends three rings to the next station. Every night, three come back. Last Tuesday a branch came down across the wire.",
    "The keeper knows perfectly well what a broken line means. Still, at closing time, there’s the windup from the heel, the three rings thrown with everything it’s got, and that long, hopeful lean around the branch.",
  ],
  Bell: [
    "Bell was cast for a harbour and sold by weight to a little counter inland. It has a voice built for fog. These days it announces parcels.",
    "A parcel is still news. At the rumour of a footstep Bell gives two magnificent peals, then tries to look as if nothing happened. The rim is still quivering. The clapper has never once kept a secret.",
  ],
  Ellipsis: [
    "The three sisters on the bench have been asked to sit still until their number comes up. The eldest lasts two seconds. The middle one turns to hush her and finds herself in the air halfway through the shush.",
    "The youngest was looking out of the window. By the time she catches on, she has to jump twice as high to make up for it. Down she comes on the end of the bench. Up go her sisters.",
  ],
  Mail: [
    "Somewhere on the second night of a long journey, Mail read the first line. Only the first line. It happens to be very good news, and it belongs to somebody else.",
    "Now whenever a customer comes near, the letter inches up all by itself. Just as the first line clears the fold, Mail stuffs it back in, presses the flap flat and turns away. There’s a corner sticking up.",
  ],
  Smile: [
    "Smile looks after the drawer where the faces are kept. It’s seen every one of them. It has a favourite. It’s sworn to keep that part quiet.",
    "Come closer and the mouth goes round with the effort of keeping it in. Two laughs escape before you’ve told a joke. A quick look round to see if anyone heard. Three laughs. Ask which face it likes best and all you’ll get is a wink.",
  ],
};
