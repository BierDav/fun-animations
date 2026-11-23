// Manifest of every prototype in public/animations/.
//
// Order: groups in GROUPS order (brand-led pages, Heller, then the GPU lab,
// then the native lab). Within a lab, highest fun score first; ties keep the lab's own
// numbering. Text is condensed from each folder's NOTES.md.

export type GroupId = "brand" | "heller" | "lab-gpu" | "lab-native";

export interface Animation {
  /** Path under public/animations/, also the URL hash. */
  id: string;
  group: GroupId;
  title: string;
  /** Fun score 1–5 from NOTES.md; null where the notes give none. */
  fun: number | null;
  /** One line: what the idea is. */
  twist: string;
  /** One line: how to play with it. */
  interact: string;
}

export const GROUPS: Record<GroupId, { label: string; short: string }> = {
  brand: { label: "Brand-led pages", short: "Brand" },
  heller: { label: "Heller", short: "Heller" },
  "lab-gpu": { label: "GPU lab", short: "GPU lab" },
  "lab-native": { label: "Native lab", short: "Native lab" },
};

export const ANIMATIONS: readonly Animation[] = [
  // ── Brand-led landing pages (no fun score in their notes) ──
  {
    id: "generative-sea",
    group: "brand",
    title: "Generative sea",
    fun: null,
    twist:
      "The logo is the sea at rest: wave rows written from the mark's own construction rules, with a sun path that follows you.",
    interact:
      "Move over the water, click it, flick upward on it, press Skip a stone, then keep still for about 7 s and it settles into the mark.",
  },
  {
    id: "motion-story",
    group: "brand",
    title: "Motion story",
    fun: null,
    twist:
      "Designed by day, built by night: the page is one sunset, and the sun sinks into its own negative wave as the tide brings in the night.",
    interact:
      "Move the pointer to lean the sun path, then scroll through the sunset (watch for the green flash) to the dawn at the end.",
  },

  // ── Heller ──
  {
    id: "heller-onboarding",
    group: "heller",
    title: "Onboarding sunrise",
    fun: null,
    twist:
      "Each onboarding step drafts more of the logo on ledger ruling; creating the workspace makes it real, its three lines ripple into the horizon and light it, and the horizon gives way to the app one of four ways. It doubles as the launch screen.",
    interact:
      "Go through the steps, then press Create workspace. Pick an exit top right (or 1–4) to play it; Play launch screen (or L) runs the launch version, F skips to the finale, R replays.",
  },
  {
    id: "heller-launch",
    group: "heller",
    title: "Launch screens",
    fun: null,
    twist:
      "Four launch screens whose exit is what they show: the splash tile flies home to the sidebar, the ledger's cover swings open onto the page, a tally roll's printed totals land as the page's figures, and the greeting zooms out into the page it heads.",
    interact:
      "Pick a launch screen top right (or 1–4) to play it; Play again (or Space) replays it. The choice is remembered.",
  },

  // ── GPU lab ──
  {
    id: "lab-gpu/03-liquid-buttons",
    group: "lab-gpu",
    title: "Liquid buttons",
    fun: 5,
    twist:
      "The cursor is a drop of the same ink the buttons are made of: it merges into them, they wobble like jelly, clicks splash.",
    interact:
      "Move near a button to merge with it, pull away to make it wobble, click to splash droplets that get reabsorbed.",
  },
  {
    id: "lab-gpu/07-sand-layout",
    group: "lab-gpu",
    title: "Sand layout",
    fun: 5,
    twist:
      "The page is a sandbox and its layout is the terrain: sand piles on the headline and the button and slides off the cards.",
    interact:
      "Hover to trickle sand, press to pour. ← →, the gravity slider or tilting a phone redirect it; the button shakes it off.",
  },
  {
    id: "lab-gpu/01-stir-the-blueprint",
    group: "lab-gpu",
    title: "Stir the blueprint",
    fun: 4,
    twist:
      "The page is a liquid skin over its own source: stirring reveals a blueprint of the same layout, then the surface heals shut.",
    interact: "Drag or swipe across the page to stir it, then stop and watch it heal.",
  },
  {
    id: "lab-gpu/04-hot-type",
    group: "lab-gpu",
    title: "Hot type",
    fun: 4,
    twist:
      "The headline is wax: warm it and it glows coral to amber, swells, boils and drips into the line below, then cools back.",
    interact: "Hover the headline to warm it; hold still or drag slowly to melt it; leave to let it cool.",
  },
  {
    id: "lab-gpu/05-paper-tunnel",
    group: "lab-gpu",
    title: "Paper tunnel",
    fun: 4,
    twist:
      "Every section is a sheet of cut paper, and scrolling flies the camera through each sheet's hole to the next.",
    interact: "Scroll (wheel or swipe) to fly through; scroll fast and the print gets coarser.",
  },
  {
    id: "lab-gpu/02-swarm-type",
    group: "lab-gpu",
    title: "Swarm type",
    fun: 3,
    twist:
      "Every heading is the same swarm of grains, re-lettered by scrolling into the next heading, a 3D shape, cards and a sign-off.",
    interact: "Scroll to morph the swarm; move or tap through it to scatter the grains like a startled flock.",
  },
  {
    id: "lab-gpu/06-scrub-wipes",
    group: "lab-gpu",
    title: "Scrub wipes",
    fun: 3,
    twist:
      "A page transition you hold in your hand: dragging pulls the next page through the effect; let go early and it snaps back.",
    interact:
      "Drag sideways (or wheel, or ← →); pick sort, halftone, ripple or slices from the pill at the top.",
  },

  // ── Native lab ──
  {
    id: "lab-native/loose-type",
    group: "lab-native",
    title: "Loose type",
    fun: 5,
    twist:
      "The page is only pinned on: pull any word until its pin pops, throw it into the others, then spring everything back.",
    interact:
      "Drag a word, button or tile past its pin and throw it; Put back (or R / Esc) restores the layout. Tilt works on phones.",
  },
  {
    id: "lab-native/sand-dig",
    group: "lab-native",
    title: "Sand dig",
    fun: 5,
    twist:
      "The hero is buried under a dune; dig it out, and the sand slides back at its natural angle of repose.",
    interact:
      "Drag to shove sand, flick to throw it off-screen, press Wave to wash it away; tilt a phone to pour it sideways.",
  },
  {
    id: "lab-native/tide-reflow",
    group: "lab-native",
    title: "Tide reflow",
    fun: 4,
    twist: "Paragraphs are water: throw a lifebuoy through the text and every line parts around it, live.",
    interact: "Drag and throw the lifebuoy through the paragraphs.",
  },
  {
    id: "lab-native/strung-page",
    group: "lab-native",
    title: "Strung page",
    fun: 4,
    twist:
      "Every horizontal rule is a string: sweep to pluck it, the words on it bounce, and with sound on a fast sweep is a harp glissando.",
    interact: "Sweep across the rules; turn sound on (top right); keys 1–9 pluck, Strum strums.",
  },
  {
    id: "lab-native/elastic-type",
    group: "lab-native",
    title: "Elastic type",
    fun: 4,
    twist:
      "Letters are rubber: they swell under the cursor, stretch with its speed, smear on fast scrolls and wobble back on springs.",
    interact:
      "Move over the headline and scroll fast; focus it and hold the arrow keys; opt in to the mic and shout at it.",
  },
  {
    id: "lab-native/droplet-nav",
    group: "lab-native",
    title: "Droplet nav",
    fun: 4,
    twist:
      "The navigation is a drop of water: pull a link out, it snaps off on a liquid neck and bursts into its section's panel.",
    interact: "Drag a link out of the nav pill and let go anywhere; tap or Enter drips it out; Esc closes panels.",
  },
  {
    id: "lab-native/sun-clock",
    group: "lab-native",
    title: "Sun clock",
    fun: 3,
    twist:
      "Scrolling is the time of day: the sun crosses the sky and sets into the sea while every headline's shadow swings with it.",
    interact: "Scroll from 06:00 at the top to 23:00 at the bottom; the clock in the corner is pure CSS.",
  },
];

const base = import.meta.env.BASE_URL;

export const pageUrl = (a: Animation) => `${base}animations/${a.id}/index.html`;
export const shotUrl = (a: Animation) => `${base}animations/${a.id}/thumb.jpg`;
export const findAnimation = (id: string) => ANIMATIONS.find((a) => a.id === id);
