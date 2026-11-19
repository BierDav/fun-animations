# GPU lab: notes

Seven small, independent experiments for a future cocozure landing page. Each is one
self-contained `index.html` (inline CSS/JS/GLSL). Five of them have no dependencies. 02 and 05 load
`three@0.185.1` from jsDelivr through an import map, so the lab needs a network connection. Open
`index.html` in this folder for the overview.

All of them:
- work with mouse and touch;
- cap the device pixel ratio (DPR) at 1.5–2;
- stop their loop when the tab is hidden;
- have a reduced-motion behaviour, named in each page's live readout;
- fall back to plain HTML when WebGL2 (or, for 02, both WebGPU and WebGL2) is missing.

## Interaction rules ("controls are islands")

The first versions broke the page they decorated: controls were rasterised into the canvas or
made transparent, every press fired the effect, and placeholder controls did nothing. All pages now
follow these rules:

1. Every interactive control (link, button, input, toolbar) is real, visible DOM above any effect
   layer, with live hover, `:focus-visible` and `:active` states. Controls are never rasterised or
   made transparent. Content (headings, copy, cards) may still be rasterised; that is the twist.
2. Pointing at or pressing a control never triggers the effect. Each page has an `onControl(e)`
   guard (`e.target.closest('a, button, input, …, .cap')`) on its pointer handlers. Where the
   control is the toy (03), a plain click still performs the action and the effect decorates it.
3. Every placeholder control visibly does something: links have an `href`, and a click shows a
   toast ("Work: placeholder action") or scrolls in-page. Controls have `cursor: pointer` and
   wear a sand ring, so they read on whatever the effect puts behind them.
4. Effects don't block scrolling, text selection outside the toy, or the keyboard. Arrow keys
   drive the toy only while focus is on the toy or the body, never on a control or form field.
   `touch-action: none` sits only on the element that needs it.
5. The pages have no back links; the viewer app hosts them in an iframe and provides navigation.
6. Reduced-motion and no-WebGL fallbacks are unchanged, and toasts and pagers work without WebGL.

`window.__labFx.n` counts pointer-driven effect triggers (02–07), so a test can prove that a
click on a control fired nothing.

What changed per page:
- **01** (reference pattern): only the caption's back link was removed.
- **02:** added a real section pager (01–04, in-page scroll). Pointer over or on a control no
  longer scatters the flock.
- **03:** each button shows a toast. Its liquid body now tracks the live rect every frame
  (press scale) and tints azure on hover, focus and press (also under reduced motion).
  Keyboard clicks splash from the button. Fixed an invalid `font` shorthand. Context loss falls
  back to CSS buttons.
- **04:** the page is no longer `pointer-events: none`, so copy is selectable. Only the `<h1>`
  opts out of selection and touch panning. Added a real CTA with a toast. Controls don't warm the
  wax.
- **05:** added a real section pager (01–05). The camera parallax ignores the pointer on
  controls.
- **06:** each canvas page has real DOM controls (Work/About/Contact and a CTA) placed exactly
  over the canvas drawing. The drawing is only seen while a wipe runs; the DOM controls are
  hidden during a wipe and focus is restored after it. The CTA turns the page through the
  current effect. The mode buttons got hover and press states. Wheel on controls and arrow keys
  with a control focused no longer scrub. The canvas is focusable.
- **07:** the nav placeholders are real links (toast). The sand layer moved under the page
  (grains never overlap walls), so controls sit on top. Hovering or pressing a control doesn't
  trickle or pour. Arrows tilt only with the body focused, and the slider keeps its own keys.
  The CTA still shakes off the sand.

## How the numbers were measured

- **Machine.** This Mac: Apple M5 Pro, built-in display 3456×2234.
- **Browser.** Headless Chromium (Chrome for Testing build 1248) driven by Playwright, with GPU
  rendering on (`--use-angle=metal`, WebGPU enabled).
- **Setup.** Viewport 1728×1117 at DPR 2, so every frame is the full native 3456×2234 drawing
  buffer.
- **Uncapped frame rate.** Chromium ran with `--disable-gpu-vsync --disable-frame-rate-limit`.
  The fps is therefore real headroom, not a 60 Hz cap. Divide by 60 to get "how many times
  over budget".
- **What the fps is.** The page measures it itself (`window.__lab.fps`) while a script drags the
  pointer around and scrolls the wheel.

On phones I could not measure anything. The mobile runs (390×844 at DPR 3, touch, `isMobile`)
prove that layout, touch and the code paths work without errors. They still run on the Mac's
GPU, so their fps means nothing. The phone verdicts below are estimates. My rule of thumb: a
current iPhone GPU has about 1/5 of the M5 Pro's throughput, and a mid-range Android phone about
1/10–1/15. The phone also shades about 10× fewer pixels at the capped DPR.

Reproduce: the scripts live outside the repo (`/tmp/labgpu-verify/verify.mjs`, `perf.mjs`,
`fallback.mjs`). They are plain Playwright scripts and can be copied back if wanted.

---

## 01 · Stir the blueprint (`01-stir-the-blueprint/`)

**Twist.** The page is a liquid skin over its own source. Stirring it with the cursor or a finger
reveals a blueprint of the same layout: grid, box outlines, tag names and pixel sizes. Then the
surface heals shut.

**How.**
- **Fluid.** Classic stable fluids (Stam), after Dobryakov's WebGL fluid. Half-float ping-pong
  framebuffers (FBOs) hold velocity, pressure, divergence, curl and one dye channel. Each frame
  runs vorticity confinement, Jacobi pressure solves and semi-Lagrangian advection.
- **Mask.** The dye is not drawn as colour. It is a mask between two textures, which are two
  rasterisations of the same real DOM: the page, and its blueprint.
- **Rasterising the DOM.** Positions and styles come from `getBoundingClientRect` and
  per-character `Range` rects.
- **Surface.** The gradient of the dye acts as a surface normal. It drives refraction of both
  layers, slight RGB dispersion, a specular glint and a coral meniscus line.
- **The real DOM.** It stays on the page with transparent ink, so text is still selectable and
  readable by assistive tech.
- **Idle.** When idle, a slow current wanders across the page to show that the skin is liquid.

**Cost.** Native 3456×2234:

| Setting | fps |
|---|---|
| `q=high`: sim 396×256, dye at full res, 28 Jacobi iterations | ~690 |
| `q=edge`: sim 792×512, 60 iterations | ~610 |
| sim 1584×1024, 120 iterations | ~250 |
| **Edge:** sim 3168×2048, 200 iterations | **43** |

So on a laptop the limit is the pressure solve at roughly screen resolution, and nothing a real
page needs comes close to it. The page steps quality down by itself if fps stays below 40.
- **Phone (estimate):** comfortable. The `mid` preset (sim 160, 20 iterations, dye at 0.75×,
  DPR 1.5) is about 1/30 of the work of `high` at native resolution.
- **Phone risk:** `EXT_color_buffer_float` is required; without it the page falls back to plain
  HTML.

**Port to Solid/Vite: medium (1–2 days).**
- The simulation is 300 lines of plain WebGL2 and drops into an `onSettled` component.
- The fragile part is rasterising the DOM. Canvas text has to match the CSS text (fonts must have
  loaded, letter-spacing, line boxes).
- It needs re-rasterising on resize and font load.
- Chrome's HTML-in-Canvas API (see the ideas below) would remove that layer later.

**Fun: 4/5.**
- The idea "the site shows its own source" fits a software studio exactly, and stirring is
  instantly understood.
- Not 5, because a liquid cursor reveal is by now a recognisable award-site trope (the Lando
  Norris site's blob mask being the famous one). The blueprint layer is what makes it ours, and
  it needs real content to pay off.

## 02 · Swarm type (`02-swarm-type/`)

**Twist.** Every heading on the page is the same swarm of grains. Scrolling re-letters them into
the next section's heading, then a 3D shape, then a card layout, then a sign-off. Moving or tapping
through them scatters them like a startled flock.

**How.**
- **Renderer.** three.js `WebGPURenderer` with Three Shading Language (TSL).
- **Simulation.** One compute pass per frame updates position and velocity storage buffers
  (`instancedArray`, `vec4`).
- **Targets.** Every state is a cloud of up to 131,072 points packed into one float `DataTexture`
  and read with `textureLoad`. Text and layout states are sampled from Canvas2D drawings; the
  torus knot is generated.
- **Motion.**
  - Each grain is a damped spring to its target.
  - Grains leave on a per-grain stagger and fly an arc in depth.
  - Curl-ish noise turbulence appears only while a grain is in transit or the scroll is fast.
  - The pointer pushes grains out, drags them along and kicks them in depth.
- **Drawing.** One instanced `Sprite` with `SpriteNodeMaterial` and additive blending.
- **Fallback.** Without WebGPU, the same TSL runs on the WebGL2 backend, which emulates compute
  with transform feedback. `?webgl` forces it.

**Cost.** WebGPU at native resolution:

| Grains | fps |
|---|---|
| 262k (default) | ~840 |
| 1M | 213 |
| 4M | **47** (edge) |
| 8M | 32 |

The forced WebGL2 path: 262k → 276 fps, 1M → 107 fps.
- **The edge:** 3–4M grains on this Mac. Beyond that, overdraw from additive sprites dominates
  more than compute does.
- **Phone (estimate):** defaults drop to 131k grains on WebGPU and 32k on the WebGL2 fallback.
  Both should hold 60 fps on a recent iPhone (WebGPU in Safari 26) and on Android Chrome. On a
  mid-range Android the WebGL2 fallback is where I would expect trouble above ~64k grains.

**Port: medium–hard (2–3 days).**
- `three/webgpu` is about 180 KB gzip on top of three's core (about 99 KB). Vite tree-shaking
  helps, but this is the heaviest option here.
- TSL is still moving: names changed in r168, r171, r172, r179 and r185.
- Text-to-points sampling must re-run on resize.
- The real headings stay in the DOM as visually hidden text, which the Solid page would need to
  mirror.

**Fun: 3/5.**
- Technically the most impressive, and the scatter-through-the-flock feel is lovely.
- But particles morphing between words is a well-worn genre.
- Readability is soft: 262k additive grains read as "sandy" rather than crisp type.

## 03 · Liquid buttons (`03-liquid-buttons/`)

**Twist.** The cursor is a drop of the same ink the buttons are made of.
- Near a button, the drop is pulled in magnetically and merges with it (smooth union); the button
  bulges toward it.
- Leave, and the button wobbles like jelly.
- Click, and droplets splash out, fall, then get pulled home and reabsorbed.

**How.**
- **DOM bridge.** Every `.liquid` element's rect becomes a flattened 3D pill (a squashed
  rounded-box SDF) in screen pixels. Text stays real DOM on top.
- **Rendering.** One full-screen fragment shader raymarches with orthographic rays, so the SDF
  lines up with CSS pixels exactly.
- **The drop.** A capsule whose tail trails along its velocity, so it stretches into a teardrop at
  speed. Droplets are spheres with CPU physics.
- **Blending.** Polynomial smooth-min, after the Codrops 2025 metaball tutorial technique.
- **Cheap where empty.** A 2D distance check skips the march where nothing is near.
- **Shading.** A fake studio environment (sand sky, coral horizon, amber softbox), a specular
  highlight that follows the pointer, a warm kicker light, and a soft contact shadow on the page.
- **Edges.** Silhouettes are anti-aliased from the minimum distance along the ray.

**Cost.**
- ~570 fps at native 3456×2234, at 64 or 200 march steps alike. The bounding test means only
  pixels near shapes march, so this experiment never reached its limit.
- **Phone (estimate):** easy. 40 steps, DPR 1.5, and most of the screen exits after one SDF
  evaluation.

**Port: easy (about 1 day).**
- No dependencies, about 10 KB, one shader.
- In Solid: a `<LiquidLayer>` with a `use:liquid` directive that registers elements and updates
  their rects with `ResizeObserver` and on scroll.
- Needs care with focus rings, `:active` scale and anything that changes button size, so the SDF
  bodies stay in sync.

**Fun: 5/5.**
- It is not a hero effect: it is an interaction language for the whole site, and every
  button, chip and nav item gets it for free.
- It is functional (it tells you what is clickable) and surprising the first time.
- It costs almost nothing, and it is the experiment most unlike the reference site.

## 04 · Hot type (`04-hot-type/`)

**Twist.** The headline is wax.
- Hovering warms it. Holding the pointer or dragging slowly melts it: letters glow coral → amber,
  swell, start to boil and drip into the line below.
- Leave it and it cools back into shape.

**How.**
- **Distance field.** The real `<h1>` is rasterised from its line boxes into a canvas.
- A Felzenszwalb Euclidean distance transform (the tiny-sdf algorithm, anti-aliased edge seeds)
  turns that canvas into an 8-bit signed distance field in JS: 77 ms at 1728×1117 CSS px, 21 ms on
  a phone viewport.
- **Heat field.** A half-float ping-pong texture at 1/3 resolution. The temperature channel
  diffuses and decays; heat is added along the pointer's segment each frame.
- **Melt channel.** It grows where the wax is hot, flows downward by `max(self, above)`, and
  shrinks as it cools.
- **The text shader.**
  - It samples the SDF at a point shifted upward by melt × a per-column noise, which makes drips
    of different lengths.
  - Heat shifts the threshold so the wax swells, stretched wax thins, and noise makes hot wax
    boil.
  - Ink is anti-aliased with `fwidth`.
- **Reduced motion:** colour only, no melting.

**Cost.**
- ~800 fps at native resolution. The edge was never in sight: it is one 4-tap blur plus one
  composite.
- **Phone (estimate):** easy.

**Port: easy–medium (about 1 day).**
- No dependencies. The distance transform must wait for fonts and re-run on resize (77 ms; move
  it to a worker or `OffscreenCanvas` for the real page).
- Only one element is "wax", and it must not reflow.

**Fun: 4/5.**
- Genuinely surprising, physical, and people will rub the headline just to watch it drip.
- Weak spots: very hot wax gets blurry and drips are streaky rather than round-tipped. Proper
  drip tips would need a particle or metaball pass on top.

## 05 · Paper tunnel (`05-paper-tunnel/`)

**Twist.** Every section is a sheet of cut paper, and the way to the next section is through the
sheet's hole. Scrolling flies the camera through the holes. The faster you scroll, the coarser the
print gets.

**How.**
- **Sheets.** Five planes, 12 units apart, each a `ShaderMaterial` with:
  - a hole SDF (circle, window, flower, wave, and none on the last sheet) cut out with `discard`;
  - paper fibre noise and a bright bevel plus a shadow lip at the cut;
  - depth haze;
  - a light pool: the previous sheet's hole, projected and blurred onto this sheet, so each
    sheet is only lit through the hole in front of it.
- **Holes.** They open as the camera approaches, and the camera path bends through each hole's
  centre.
- **Type.** Drawn into a `CanvasTexture` that exactly covers the sheet's resting view. The DOM
  headings remain as visually hidden text.
- **Post pass.** Radial chromatic aberration and a 4×4 Bayer ordered dither. Quantisation goes
  from 64 levels at rest to 4 at full speed, plus a vignette.
- **Reduced motion:** cuts between sections through a quick sand fade instead of a flight.

**Cost.**
- ~420–460 fps at native resolution with 4× MSAA on the render target. Five planes, one post pass
  (the readout's "1 draw call" counts only the post pass).
- **Phone (estimate):** easy. This is the cheapest 3D in the lab.

**Port: medium (1–2 days).**
- three.js WebGL is about 84 + 99 KB gzip before tree-shaking.
- The work is in layout: type-in-texture per breakpoint, mapping scroll position to sections, and
  keeping the DOM headings for search engines and assistive tech.
- A Lenis-style smooth scroll would make the flight feel even better.

**Fun: 4/5.**
- A strong spatial story ("go through the window") that suits a portfolio, and it is cheap on
  phones.
- The speed-to-print-coarseness link is a nice secondary twist.
- Weakness: rendering type in WebGL means less crisp text and duplicated content.

## 06 · Scrub wipes (`06-scrub-wipes/`)

**Twist.** A page transition you hold in your hand. Dragging sideways (or wheel, or ← →) pulls the
next page through the effect. Let go before about 35% and it snaps back. Four effects, picked from
the pill:
- **sort:** an approximate pixel sort. Columns melt downward, each keeping the brightest pixel of
  a growing span, while the new page pours in along a ragged amber front.
- **halftone:** a rotated dot screen whose dots grow from where you grabbed.
- **ripple:** a refracting ring from the grab point.
- **slices:** staggered bands with RGB split.

**How.**
- Pages are Canvas2D placeholders drawn at device resolution. One fragment shader blends two
  textures by progress `p`; the gesture controls `p` directly.
- Release eases exponentially to 0 or 1.
- An `aria-live` region announces the new page.
- **Reduced motion:** crossfade only.

**Cost.**
- ~770–870 fps at native resolution. The sort mode does 28 texture taps per pixel and still has
  huge headroom.
- **Phone (estimate):** fine. Sort mode is the one to watch on low-end Android: drop the taps to
  12.

**Port: medium–hard.**
- The shader is trivial. The real problem is getting a faithful texture of a real route.
- Options: pre-rendered page snapshots at build time (we prerender already), or Chrome's
  HTML-in-Canvas once it stabilises.
- The View Transitions API could own the DOM swap while the shader owns the look.

**Fun: 3/5.**
- The interaction principle (scrubbable, cancellable transitions) is good and I'd keep it.
- But the effects themselves are familiar.
- And a landing page has few page changes to spend it on.

## 07 · Sand layout (`07-sand-layout/`)

**Twist.** The page is a sandbox and its layout is the terrain.
- Hovering trickles sand and pressing pours it. It piles up on the letters of the headline and on
  the button, and slides off the cards. What falls off the edge is gone.
- Colours cycle through the palette as you pour, so piles come out striated like sand art.
- The gravity slider, ← → or tilting a phone redirects everything; the CTA button shakes it off.
- When idle, an hourglass trickle keeps it alive (not under reduced motion).

**How.**
- **Automaton.** A falling-sand cellular automaton on a Margolus neighbourhood: 2×2 blocks with
  alternating offsets. Every fragment evaluates its own block, so all four cells agree on the
  outcome without scatter writes.
- **Rules.** Fall (with a little stickiness), then topple diagonally. A per-block hash and the
  tilt remainder bias which way it topples. Gravity in 4 quadrants is a rotation of the block's
  cell order.
- **Storage.** Plain RGBA8 textures, so no float extensions are needed.
- **Walls.** A separate R8 mask rasterised from the real DOM: glyphs through per-character
  `Range` rects, boxes through rects with border radius.
- **Edges.** The outside of the grid is an open sink.

**Cost.**

| Grid | fps |
|---|---|
| 2 px grains (0.48M cells) × 3 steps per frame | ~790 |
| 1 px (1.9M) | ~800 |
| 0.5 px, one cell per device pixel (7.7M) | 480 |
| 7.7M × 12 steps per frame (edge) | **137** |

- **The edge on this Mac:** one cell per device pixel at native resolution, with about 30 steps
  per frame before dropping below 60 fps.
- **Phone (estimate):** trivial at the default 3 px grains (0.04M cells). A recent phone should
  take 1 px grains.

**Port: easy (about 1 day).**
- No dependencies, about 12 KB. The wall mask comes from the same DOM-rect walk as 01 and 04.
- Text selection is disabled on the page (controls excepted) so dragging pours instead of selecting. A real page
  would limit pouring to the hero.

**Fun: 5/5.**
- The most toy-like experiment: everyone who opens it starts playing, it is original as far as I
  can find, and the layout-as-terrain idea makes the page's own type the protagonist.
- Risk: it is messy by design, so it belongs in the hero or an easter egg, not on every page.

---

## Summary

| # | Experiment | Fun | Laptop fps (native, uncapped) | Phone | Port |
|---|---|---|---|---|---|
| 01 | Stir the blueprint | 4 | ~690 (edge 43 at sim 2048 / 200 iterations) | yes (`mid`) | medium |
| 02 | Swarm type | 3 | ~840 at 262k (edge: 4M grains, 47) | yes at 131k / 32k | medium–hard |
| 03 | Liquid buttons | **5** | ~570 | yes | **easy** |
| 04 | Hot type | 4 | ~800 | yes | easy–medium |
| 05 | Paper tunnel | 4 | ~440 | yes | medium |
| 06 | Scrub wipes | 3 | ~800 | yes | medium–hard |
| 07 | Sand layout | **5** | ~790 (edge: 7.7M cells × 12 steps, 137) | yes | **easy** |

**Top pick: 03 Liquid buttons.**
- It is an interaction language, not a one-off hero, so it scales to every page and every
  button.
- It is cheap, has no dependencies, and fits Solid as a directive.
- It is the least derivative of the set.

Runner-up: 07 Sand layout, as the hero toy or easter egg.

A combination worth prototyping next: 03's liquid as the UI, 05's paper sheets as the scroll
structure, and 04's wax on the one big headline.

## Five ideas I researched but did not build

1. **Real DOM as a live texture (HTML-in-Canvas).** Chrome is shipping `drawElementImage` /
   `texElementSubImage2D`, which upload an actual laid-out DOM subtree to a canvas or WebGL
   texture. With it, 01, 04 and 06 could use the real page instead of a Canvas2D approximation,
   and hover or focus states would come along for free. The API names changed in Chromium 150,
   155 and 157, so it is not stable enough to build on yet.
   Sources: [explainer (foolip/html-in-canvas)](https://github.com/foolip/html-in-canvas),
   [PixiJS issue on the Chrome 157 rename](https://github.com/pixijs/pixijs/issues/12340),
   [Edge origin trial](https://developer.microsoft.com/en-us/microsoft-edge/origin-trials/trials/a297467e-0030-4c4c-8739-48e130026c03).
2. **A Gaussian-splat studio desk as the hero.** Scan the studio's real desk or workshop as a
   3D Gaussian splat and fly into it on scroll. Spark streams level-of-detail splats in three.js,
   and its new WebGPU renderer, Radix, targets r186. It is honest and personal for a one-person
   studio, but heavy on assets and needs a capture.
   Sources: [Spark](https://sparkjs.dev/docs/overview/),
   [Spark Radix (WebGPU)](https://github.com/sparkjsdev/radix),
   [Radix release notes](https://radiancefields.com/spark-radix-brings-webgpu-splat-rendering-to-threejs).
3. **Real 3D liquid (SPH/FLIP on WebGPU) with screen-space fluid rendering.** Pour the page's
   buttons or letters into a glass of actual simulated liquid. The demos run 100k+ particles in
   the browser, but the neighbour search is the bottleneck and Mac support is flaky in some of
   them.
   Sources: [jeantimex/fluid](https://github.com/jeantimex/fluid),
   [WebGPU-Ocean](https://github.com/matsuoka-601/WebGPU-Ocean),
   [Simon Green, Screen Space Fluid Rendering (GDC 2010)](https://developer.download.nvidia.com/presentations/2010/gdc/Direct3D_Effects.pdf).
4. **MSDF text that dissolves into dust and petals.** A proper multi-channel SDF font atlas
   (sharper corners than 04's single-channel field) with a TSL noise dissolve that emits particles
   from the eroding edge, plus selective bloom through multiple render targets. It would be the
   "exit" counterpart to 04's wax.
   Source: [Codrops, WebGPU Gommage Effect (Jan 2026)](https://tympanus.net/codrops/2026/01/28/webgpu-gommage-effect-dissolving-msdf-text-into-dust-and-petals-with-three-js-tsl/).
5. **Dual-scene X-ray reveal driven by fluid.** Two complete 3D scenes rendered to targets, with a
   cursor fluid deciding which one you see: 01's idea, but spatial (the studio's "front" scene
   and its "machinery" scene). It has a WebGPU/TSL main path and a WebGL branch.
   Sources: [Codrops, Dual-Scene Fluid X-Ray Reveal (Mar 2026)](https://tympanus.net/codrops/2026/03/23/building-a-dual-scene-fluid-x-ray-reveal-effect-in-three-js/),
   [three.js forum: the Lando Norris blob mask](https://discourse.threejs.org/t/how-to-recreate-this-liquid-blob-masking-cursor-effect-from-landonorris-com/87857).

Other references used:
- [Codrops interactive metaballs (Jun 2025)](https://tympanus.net/codrops/2025/06/09/how-to-create-interactive-droplet-like-metaballs-with-three-js-and-glsl/),
  the smooth-min trail technique behind 03.
- [Codrops, animating WebGL shaders with GSAP (Oct 2025)](https://tympanus.net/codrops/2025/10/08/how-to-animate-webgl-shaders-with-gsap-ripples-reveals-and-dynamic-blur-effects/).
- [OFF+BRAND's Lando Norris case study](https://www.itsoffbrand.com/our-work/lando-norris), for the
  level of craft. Nothing in this lab copies its layouts or effects.
- [WebGPU vs WebGL in three.js](https://threejsresources.com/webgpu/vs-webgl) and
  [migration notes](https://www.utsubo.com/blog/webgpu-threejs-migration-guide), for the
  transform-feedback compute fallback.

## Verification

Headless Chromium (build 1248) through Playwright, GPU via ANGLE/Metal, WebGPU on.

**Each experiment ran in four modes:**
- **desktop:** 1280×800 at DPR 2. Saves `shot.png` after a pointer drag, wheel scroll and a
  staged moment (`window.__labShot`).
- **mobile:** 390×844 at DPR 3, touch.
- **reduced:** `prefers-reduced-motion: reduce`.
- **no WebGL:** `--disable-3d-apis`.

All four modes ran without page errors. The only console output left is three.js's own "could not
create WebGL context" log in 05's no-WebGL run, which is expected. The fps figures in the tables
above come from the separate uncapped stress run at native resolution described at the top.

**02's fallbacks were checked separately:**
- `?webgl` renders the WebGL2 path, with a screenshot.
- With `navigator.gpu` and `getContext` stubbed out, it shows the plain headings.

**Interaction check** (`/tmp/labgpu-verify/interact.mjs`, outside the repo). It runs in desktop,
reduced-motion, mobile (touch) and no-WebGL modes. For every visible control (all four pages'
controls in 06) it checks four things:
- `elementFromPoint` at the control's centre hits the control;
- hovering changes the control's pixels;
- a real click or tap gives a visible response: a toast, a scroll with `aria-current`, `aria-pressed`
  or a page change;
- `__labFx` did not move, which means the effect did not fire. 01 counts its splat uniform uploads
  instead.

It also checks that a drag on content still fires the effect and that Tab shows a focus ring on
every stop. Arrow keys must not reach the toy while a control has focus, but must while the body
has it (06, 07). 04's copy must be selectable, 02 and 05 must scroll, and the console must stay
clean. All of this passes. The known exceptions are expected:
- 05's parallax is mouse-only, so a touch tap moves nothing.
- 06's no-WebGL fallback has no controls.
- 01's idle current starts 2.5 s after the last input, so a slow test step counts it.
- 01's controls do nothing without WebGL, because its toast is wired after the WebGL check.
- 01's empty toast shows a sliver at the top edge. 03, 04, 06 and 07 hide it fully.

**Bugs found by these runs and fixed:**
- 01's blank day layer: `getComputedStyle` is live, so styles were read after the ink turned
  transparent.
- 01's crash on mobile: a hidden card has zero width, which gave `roundRect` a negative radius.
- 07's shader variable clash.
- Fallbacks that left the page blank if setup threw.

## Known weaknesses

- **Phone fps is estimated, not measured.** Mobile emulation still uses the Mac's GPU.
- **Canvas2D rasterisation of DOM text** in 01, 04 and 07 can drift from the CSS rendering by a
  pixel or so. Fonts must have loaded first, and the layers must be rebuilt on resize.
- **Type in WebGL** (02, 05) is softer than DOM text and duplicates the content.
- **02 readability.** Additive grains make text "sandy". The visual tuning would need a pass with
  real copy.
- **Selection.** 07 disables text selection on its page. 01 makes its content ink transparent:
  selection still works, but the highlight shows over the canvas copy. 04's copy is selectable,
  and only its wax headline is not.
- **06** uses placeholder pages drawn in Canvas2D, not real routes.
- **Placeholder font.** The pages use the system UI font (no brand font is decided yet).
