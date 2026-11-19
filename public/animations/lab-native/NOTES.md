# Native lab: notes

Seven self-contained experiments (DOM, CSS, SVG, canvas 2D, Web Audio, input APIs; no WebGL or shaders) for
twists the cocozure landing page could be built around. Open `index.html` through any static server
(e.g. `python3 -m http.server` in this folder). Copy is placeholder; the logo is not used.

**How the numbers were measured.** `_verify/verify.mjs` drives headless Chromium 156 (Playwright build
1248) on this Mac (Apple Silicon): a simulated pointer drag or scroll per experiment, console and page
errors collected, screenshots, then a requestAnimationFrame counter (fps, worst frame) at 1× CPU and
with **4× CPU throttling** (Chrome DevTools emulation) as a stand-in for a mid-range phone. Each page
also ran at 375 × 760 with touch and `isMobile`, and with `prefers-reduced-motion: reduce`. Headless
frames are capped at 60, so "60 fps" means "no dropped frames", not the ceiling; on a 120 Hz display
the budget halves. No real phone was tested: treat phone claims as estimates from the 4× runs.
Playwright 1.64.1's Firefox and WebKit builds were used for a cross-browser smoke test (load, a drag,
console errors, fallback probes); see the end of this file.

---

## 1. Loose type (`loose-type/`)

**Twist.** The page is only pinned on: pull any word, button or tile until its coral pin pops, throw
it, it knocks other pieces loose, and **Put back** springs everything into its layout slot.

**How.** matter.js 0.20 rigid bodies are created from each element's layout rect (static, i.e. pinned).
Dragging first applies a "tension" transform (the element strains against its pin, 30 px threshold),
then switches the body to dynamic and attaches a mouse constraint. Each frame writes
`translate() rotate()` to the real elements, so the DOM stays in normal flow, stays accessible and
clickable, and is restored by removing the transform. Fast collisions with pinned bodies unpin them
(chain reaction). Put back uses per-element damped springs (k 170, c 15) with an 18 ms stagger.
Tilt on phones maps `deviceorientation` (beta/gamma, screen-angle corrected) to gravity.
Two gotchas found while building: bodies must be created dynamic and *then* `setStatic(true)`, or
matter.js has no mass to restore on unpin (NaN positions); and sleeping must be off or unpinned bodies
never wake.

**Support.** Everything current. Tilt: iOS 13+ needs the permission tap (button shown on coarse
pointers only). Reduced motion: no chain reactions, springs critically damped.

**Cost / the edge.** Normal page (18 bodies): 60 fps, also at 4× throttle. Stress test (every word of a
fine-print block is a body, all dropped at once): 1× CPU holds 60 fps up to **1,200 bodies** (worst
frame 33 ms during the pile-up); at 4× throttle 200 bodies hold 60 fps but **600 bodies fall to 44 fps**
(worst frame 50 ms). The limit is matter.js's broadphase plus writing ~600 transforms per frame. So on a
phone, budget roughly 150–250 DOM bodies; a hero with 20–40 is trivially fine.

**Port to Solid/Vite.** Easy–medium. A `<Loose>` wrapper that registers its child ref into one shared
physics world (created in `onSettled`, cleaned up by its returned function). Needs a resize/re-measure
path and care that Solid never re-renders a node mid-throw (it won't, as long as text is static).
~150 lines.

**Fun: 5/5.** It is the one people will keep playing with: tearing the headline apart and watching it
reassemble is immediately funny, it works with a thumb, and it says "one person who likes to build
things" without a word of copy.

## 2. Sand dig (`sand-dig/`)

**Twist.** The hero is buried under a dune: drag to shove sand, flick to throw it off-screen, tilt the
phone and the dune pours sideways, or press **Wave** to wash it away. Sand slides back at its natural
angle of repose, so digging is a little Sisyphean.

**How.** A falling-sand cellular automaton on canvas 2D: one `Uint8Array` cell grid (3 px cells on
desktop, 4 px on touch), rendered through a `Uint32Array` view of an `ImageData` and
`putImageData` of only the dirty rectangle, scaled up with `image-rendering: pixelated`. Gravity is any
of 8 grid directions (iteration order flips to match). The key optimisation is **sleeping regions**:
each pass records the bounding box of moved grains and the next pass scans only that box (+2 cells), so
a settled dune costs ~0 ms. Thrown grains leave the grid and become particles (second canvas) until they
land or leave the screen. The real content (headline, buttons) is plain DOM underneath; a click on a
buried button digs it out (a crater with 45° walls, so it stays open) and the next click runs it;
keyboard focus digs out the focused control the same way.

**Support.** Everything current (canvas 2D + typed arrays). Tilt needs a phone (iOS permission).
Reduced motion: the dune is laid down instantly instead of pouring; Wave clears it at once.

**Cost / the edge.** This is the second edge test. The **Grain** menu switches cell size; the stress
run waits for the dune, then deletes half the grains at random so the *whole* screen collapses at once
(worst case: no region can sleep). Peak simulation time per frame, 1440 × 900:

| Grain | Cells | 1× CPU | 4× CPU (phone stand-in) |
|---|---|---|---|
| 4 px (phone default) | 81 k | 0.7 ms, 60 fps | 2.1 ms, 60 fps |
| 3 px (desktop default) | 144 k | 1.3 ms, 60 fps | 4.1 ms, 60 fps |
| 2 px | 324 k | 2.8 ms, 60 fps | 10.6 ms, 60 fps (no headroom at 120 Hz) |
| 1 px "dust" | 1.3 M | 12.4 ms, 60 fps | **47 ms, 20 fps** |

A settled dune costs 0.02–0.1 ms. So: 1 px is the edge (fine on this Mac, unusable on a phone),
2 px is the practical limit for phones, the shipped defaults have 4–10× headroom. The next steps past
this edge would be a Web Worker with `OffscreenCanvas`, or chunked sleeping (per 32 × 32 tile instead
of one bounding box).

**Port.** Easy: a single `<SandCover>` component with a canvas ref, everything else is plain
functions. Most work is deciding when it is allowed to bury content (first visit only?).

**Fun: 5/5.** It is a toy with real physics and a goal (find the button). The angle-of-repose
slide-back and the wave are the two moments people will show each other. Risk: it hides the content,
so it has to be optional or very quick to clear.

## 3. Tide reflow (`tide-reflow/`)

**Twist.** Paragraphs are water: drag and throw a lifebuoy through the text and every line parts around
it, live; short words drift through the hole in the middle.

**How.** [Pretext](https://github.com/chenglou/pretext) 1.0 (`@chenglou/pretext`, MIT, 15 KB) measures
text once with canvas metrics (`prepareWithSegments`) and then lays out one line at a time at any width
(`layoutNextLine`). For each 31 px line band I subtract every buoy's circle (plus a band inside the hole)
from the column, and fill the free gaps left to right, so reading order is preserved; left halves are
right-aligned so the circle is crisp. Lines are pooled absolutely-positioned `<span>`s
(`aria-hidden`), the real paragraphs stay in the DOM visually hidden for screen readers. A gap may not
split a word (only a full-width line may), which fixed a "buo / y" break at 375 px. The buoy has
inertia, bounces off the column and bobs, so the text breathes.

**Support.** Any browser with canvas text metrics and `Intl.Segmenter` (all current). If the module
fails to load, the plain paragraphs show and the buoy hides.

**Cost.** Normal: 0.1–0.3 ms per layout, 60 fps. Stress (12 long paragraphs, 6 buoys, ~275 line
spans re-laid out and rewritten every frame): 0.6 ms layout, 60 fps, also at 4× throttle. I did not
reach the edge: the cost is DOM writes, not layout. Should be fine on a phone, but see the WebKit note
in the verification log.

**Port.** Easy: one component, Pretext from npm. The main design work is choosing which text deserves
it (probably one intro paragraph, not body copy).

**Fun: 4/5.** Magical the first time ("how is the browser doing that?"), calm rather than chaotic. It is
also the most "editorial" twist, which suits a studio page.

## 4. Strung page (`strung-page/`)

**Twist.** Every horizontal rule on the page is a string: sweep across to bend and pluck them, the
words sitting on a string bounce with it, and with sound on, a fast sweep is a harp glissando in D major
pentatonic.

**How.** Pointer crossings between frames catch a string; while held it bends as a triangle through the
pointer; past 30 px it slips and vibrates (damped standing wave with a second partial, drawn on a 2D
canvas). Audio: Karplus-Strong plucks rendered once into `AudioBuffer`s when sound is switched on
(noise burst through a lowpassed delay line, computed in JS so pitch is not limited by the 128-sample
feedback-delay minimum of a `DelayNode` loop), then played per pluck with velocity-driven gain and
lowpass, stereo pan from x, a generated-impulse convolver for a little air, and a compressor; voices
are capped at 24. Sound is off until the button is pressed. Keys 1–9 pluck, **Strum** strums, focusing
a link plucks its row.

**Support.** Web Audio everywhere; iOS needs the user tap (that is the button). Reduced motion: smaller,
shorter vibration.

**Cost.** 60 fps at 1× and 4×; drawing 9 strings × 72 segments is nothing.

**Port.** Easy–medium: strings derive from row positions, so in the real page they would be the
section dividers. The audio engine is a 60-line module.

**Fun: 4/5.** Sound changes everything: muted it is a nice wobble, with sound it is an instrument. Not
5 because sound-on is opt-in and many visitors never press it.

## 5. Elastic type (`elastic-type/`)

**Twist.** Letters are rubber: they swell where the cursor hovers, stretch in the direction and speed
it moves, smear vertically when you scroll fast, wobble back on springs, and (opt-in) inflate when you
shout into the microphone.

**How.** Roboto Flex (variable: `wght` 100–1000, `wdth` 25–151, `GRAD`, `opsz`), split into letter
spans. Per letter, targets come from a Gaussian of cursor distance × cursor speed; scroll velocity
narrows all letters and offsets them in a wave; values run through under-damped springs (k 190, c 9) and
are written as `font-variation-settings` + `translateY skewX scaleY`. Mic: `getUserMedia` →
`AnalyserNode` RMS → weight/grade (nothing recorded or sent). Phone roll leans the letters.
Keyboard: focus the headline and hold the arrow keys (a virtual cursor walks the letters).

**Support.** Variable fonts everywhere. Mic needs HTTPS + permission. Reduced motion: springs critically
damped, no scroll smear.

**Cost / an edge.** 90 letters: 60 fps at rest; **55 fps while scrolling fast** at 1× and **56 fps with
a 50 ms worst frame** at 4× throttle. Every changed `font-variation-settings` re-shapes text and
re-lays out the line, so this does not scale to body text: keep it to ~100 visible glyphs.

**Port.** Easy. One `<ElasticHeadline>`; Roboto Flex via @fontsource or Google Fonts.

**Fun: 4/5.** Very tactile on desktop and great for one hero line. On touch you only get it while
dragging, and the microphone, while hilarious, is a permission prompt people will not accept on a
landing page.

## 6. Droplet nav (`droplet-nav/`)

**Twist.** The navigation is a drop of water: pull a link out of the pill, it stretches on a liquid neck
and snaps off as a droplet; let go anywhere and it bursts into that section's panel, which opens on
whichever side has room. Drop a second link while a panel is open and the panel flows over into the new
one.

**How.** A full-viewport layer of plain shapes (pill, one blob per link, a small cursor drop) under the
classic SVG "goo" filter (`feGaussianBlur` → alpha `feColorMatrix` threshold → `feComposite atop`);
labels are real `<a>` elements above it, moved by the same springs. The blob morphs from chip to circle
with distance and elongates along its velocity. Release far from the pill: an invisible anchor element
(`anchor-name: --drop`) moves to the drop point and a `popover="manual"` panel opens with
`position-anchor: --drop; position-area: bottom span-right; position-try-fallbacks: flip-inline,
flip-block, flip-block flip-inline` (the browser picks the side that fits), revealed with a circular
`clip-path` from the landing point. Panel-to-panel uses `document.startViewTransition` with a shared
`view-transition-name`. Light dismiss is done by hand (pointerdown outside, Esc) because `popover="auto"`
would close the first panel before the second droplet lands. Tap/Enter drips the link out by itself.

**Support.** Popover: all current. Anchor positioning: Chrome/Edge 125+, Safari 26+, Firefox (recent;
a script places the panel when `position-area` is unsupported). View transitions: Chrome 111+, Safari
18+, Firefox 144+; otherwise an instant swap. The goo filter on HTML works everywhere but is CPU-heavy
in Safari. Reduced motion: no drip, no splash, no cursor drop.

**Cost.** 60 fps in headless Chromium at 1× and 4× while a droplet is dragged continuously (the filter
re-runs on the whole viewport every frame). The 4× CPU throttle dropped no frames, which suggests the
filter cost lands off the main thread in Chromium (I did not profile the GPU side); Safari is the risk (no Safari device test was possible here), and the
mitigation is to shrink the filtered layer to the nav's neighbourhood and only enlarge it while a
droplet is out.

**Port.** Medium. The spring/goo part is small, but a real nav needs routing decisions (is a dropped
panel a page? a sheet?), focus management and a non-draggable path on every device.

**Fun: 4/5.** The neck-and-snap moment is genuinely delightful and surprising for a menu, and it turns
navigation itself into the toy. It does make the most important UI on the page playful, which is a
risk for first-time visitors (the tap fallback covers it).

## 7. Sun clock (`sun-clock/`)

**Twist.** Scrolling is the time of day: from 06:00 at the top to 23:00 at the bottom the sun crosses
the sky and sets into the sea, its glint (the brand's sun path) lengthens on the water, the sky goes
sand → amber → coral → deep, and every headline casts a long shadow that swings and stretches with the
sun. The clock in the corner is pure CSS.

**How.** One scroll-driven animation pair on `:root` (`animation-timeline: scroll(root block)`)
interpolating registered custom properties (`@property` colours, `--sun-a` angle, `--mins` integer,
`--stars` number). The sun is placed with `translate: calc(sin(a) * rx) calc(cos(a) * -ry)`; the
shadows are eight stacked `text-shadow`s whose offsets are CSS trig of the inherited sun angle; the clock
is `counter-reset: h round(down, mins / 60) m mod(mins, 60)` printed by `counter()`. The night headline
uses Chrome 146's **scroll-triggered animations** (`timeline-trigger: --lights view() contain` +
`animation-trigger: --lights play-forwards play-backwards`): a time-based letter-by-letter switch-on,
not scrubbed. No script runs during scroll in supporting browsers.

**Support.** Scroll-driven animations: Chrome/Edge 115+, Safari 26+. Firefox stable still lacks them: a
6-line fallback drives the paused animation by `animation-delay` from `scrollY` (verified in the
Firefox build). Scroll triggers: Chrome/Edge 146+ only; elsewhere the letters are scrubbed by
`view()` or simply shown. Reduced motion: the sun and glint stay put, no text shadows, letters static.

**Cost.** 60 fps while scrolling hard, also at 4×. Animating inherited custom properties on `:root`
restyles the tree each frame, which is fine for a page of this size and would need care on a big one.

**Port.** Trivial: it is CSS. It would sit in `globals.css` with a tiny fallback hook.

**Fun: 3/5.** Lovely and on-brand (sun, sea, sun path) and the shadow trick is subtle magic, but it is
something you watch, not something you play with. It is the strongest *frame* for the whole page,
though: the other toys could live inside a day.

---

## Top pick

**Loose type**, with Sun clock as the frame around it. It is the most fun per line of code, it
survives every device (mouse, touch, keyboard, tilt), it is built from the page's *own* content
rather than decoration, so it scales to whatever the real copy becomes, and "everything on this page
is only pinned on" is a good metaphor for a one-person studio that builds things by hand. It ports
cleanly as a wrapper component. Sand dig is equally fun but hides content, so it fits better as a
hidden toy (e.g. the footer or a 404) than as the hero.

## Five more ideas researched but not built

1. **HTML-in-Canvas (`<canvas layoutsubtree>` + `drawElementImage`)**: real, accessible DOM drawn into a
   2D canvas, so the page's own sections could be smeared, sliced or shattered by canvas effects
   without giving up text. Experimental in Chrome. Source:
   [What's new in web UI, Google I/O 2026](https://developer.chrome.com/blog/new-in-web-ui-io26).
2. **Element-scoped view transitions** (`element.startViewTransition()`, Chrome 147): several
   independent, concurrent morphs inside components (e.g. each project tile morphing on its own while
   the page scrolls), instead of one document-wide transition. Same source as above.
3. **`text-fit` + scroll-state `scrolled` queries**: headlines that always fill their line exactly (and
   could re-fit as variable axes change), and a header that reacts to scroll *direction* with no JS.
   Same source as above, plus [CSS in 2026 (LogRocket)](https://blog.logrocket.com/css-in-2026/).
4. **`shape()` with `border-shape` / `corner-shape` / `shape-outside`**: section edges as waves that
   morph between shapes on scroll, and body text that wraps a real wave line (the I/O post has a
   shape-outside wave generator). A CSS-only sibling of Tide reflow. Same I/O source.
5. **Document Picture-in-Picture**: a "pocket" version of the site (a mini game or the sand toy) that
   pops out into an always-on-top window and follows the visitor to other tabs. Chrome/Edge 116+.
   Source: [Document Picture-in-Picture API](https://developer.chrome.com/docs/web-platform/document-picture-in-picture).

Background reading: the OFF+BRAND [Lando Norris case study](https://www.itsoffbrand.com/our-work/lando-norris)
(level of craft only; nothing here copies it), scroll-triggered animation syntax from
[ICS MEDIA](https://ics.media/en/entry/261027/) and [Bram.us](https://www.bram.us/2025/12/12/css-scroll-triggered-animations-are-coming-to-chrome/),
and the [Pretext README](https://github.com/chenglou/pretext).

## Verification log

All runs use `_verify/verify.mjs` (Chromium) plus two throwaway smoke scripts (Firefox, WebKit).

- **Chromium 156 (Playwright 1248):** all 7 experiments × desktop 1440 × 900, phone 375 × 760 (touch,
  DPR 2), reduced motion: **0 console errors or warnings, 0 page errors, no horizontal overflow**.
  Each run does a real interaction (drag/throw, sweep, scroll, dig, droplet drop) and checks a state
  value the page reports (bodies loose, lines laid out, plucks, `--mins`, grains, open panel).
- **Firefox (Playwright 1.64.1 build):** all 8 pages load and respond to a drag with 0 errors; Sun clock
  correctly reports no scroll timelines and the script fallback drives the clock (`--mins` 1124 at 75 %);
  anchor positioning, view transitions and popover all reported present.
- **WebKit (Playwright 1.64.1 build):** all pages 0 console errors; Sun clock runs natively (scroll
  timelines yes, scroll triggers no). **Known issue:** on Tide reflow, the WebKit web process died in 1
  of 3 loads (it also died while the buoy was still a CSS-masked `conic-gradient` transformed every
  frame; the buoy is now inline SVG, which did not cure it). It may be specific to Playwright's headless WebKit, but it
  needs a check in real Safari before anything is built on it.
- **Not verified:** real phones (tilt, iOS permission prompts, audio on iOS), real Safari, actual sound
  output (Web Audio graph runs without errors, but nobody listened in a headless browser), the
  microphone path (needs a permission grant).
- A few bugs the verification caught and that are fixed: matter.js bodies created static had no mass
  (NaN on unpin); sleeping bodies never woke; a duplicate `id` made the goo blobs render inside the SVG
  filter; words split across the buoy hole at 375 px; the loose-type caption covered the page on phones;
  drags selected text.

---

## Interaction rules

The pages will run inside the viewer app's iframe (`allow="microphone; accelerometer; gyroscope"`), which
provides navigation, so the "Back to the lab" links are gone. Every page follows "controls are islands":

1. Every control is real, visible DOM with live hover, `:focus-visible` and `:active` states and `cursor: pointer`.
2. Pointing at or pressing a control never triggers the effect. Where the control is itself the toy, a click or
   tap (under 5 px of movement, 10 px on touch) runs the control's action; only a real drag is the toy, and the
   click that follows a drag is swallowed.
3. Placeholder controls visibly do something: a toast ("Primary action: placeholder action"), a hint, or the panel.
4. Effects don't block scrolling, text selection outside the toy or the keyboard. Arrow, letter and number
   shortcuts work only when focus is not on a control or form field, and never with Ctrl/Cmd/Alt.
   `touch-action: none` sits only on the element that needs it.
5. Microphone and tilt fail with a toast (refused, blocked by the iframe, unsupported, no sensor data after
   1.5 s) and the button resets, so it can be tried again.

What changed per page:

- **Loose type:** links and buttons show a toast on a click and tear off only on a drag (a loose control also
  needs a drag before it moves). The pointerdown no longer cancels the native press. R ignores focused controls.
  Tilt toggles on and off and reports refusal or missing data.
- **Sand dig:** pressing a control never shoves sand. A click on a buried button digs a stable crater and shows
  a hint, and the next click runs it. A drag that starts on a button digs after 5 px. Arrow keys skip controls.
  `touch-action: none` moved from `body` to the hero. Tilt reports failures.
- **Tide reflow:** a tap or Enter on the buoy shows a ripple and a hint toast without moving the buoy.
  Dragging starts after 5 px. The caption buttons got hover and press states.
- **Strung page:** pointing at or pressing a control (hit-tested at the pointer, since touches stay captured)
  never catches a string. Focus plucks only for keyboard focus, and the number keys skip controls. Nav links
  and buttons show a toast. `touch-action: none` moved from `body` to `.page`. The sound button confirms with a toast.
- **Elastic type:** the pointer over the caption or a control no longer stretches the letters. The microphone
  names the failure (refused or blocked, not found, busy, unsupported, no HTTPS) and closes the stream and
  AudioContext it opened. Tilt reports failures.
- **Droplet nav:** a tap drips the link out and opens its panel. The drop follows the pointer only after 5 px
  (10 px on touch). Right-click is ignored. The links and the panel Close buttons got press and hover states.
- **Sun clock:** only the caption link was removed. In an iframe, the wheel scrolls the iframe's own document
  and drives the day, and the host page stays put (verified).
- **Brand pages (generative-sea, motion-story):** checked, no change needed. Nav links, the CTA, Night, Skip a
  stone and Copy address all receive the click at their centre and respond.

Verified with Playwright 1.64.1 and headless Chromium 1248 (desktop 1280 × 800, a touch run at 375 × 760, and
reduced motion), against a local static server. For every control: `elementFromPoint` at its centre hits it,
and a real mouse click or tap gives the visible response without triggering the effect. Drags still trigger
the toy, and the console shows no errors. The iframe cases ran on a same-origin host page with and without the
`allow` list. Headless Chromium has no media stack, so the refused and granted microphone paths and the tilt
"granted" paths were checked with stubbed `getUserMedia` and `requestPermission`.
