# Generative sea: notes

Open `index.html` straight from disk (no build step). Move over the water, click it, flick
upward on it, press **Skip a stone**, then keep still for about 7 seconds.

## Algorithmic philosophy: "Tidal Grammar"

The mark is a sentence, not a picture. It is written in a grammar of five rules derived from
one number, the sun's diameter D: a stroke of D/12, a gap of D/18, a swell of D/40, a period of
D/3 and a path of light that opens at 80°. Tidal Grammar treats those rules as physics. Here the
logo is the sea's resting state, and the sea is the logo with its rules left running.

Every shape on screen is a distance field evaluated from the construction rules, never a
drawing of them. A wave row is a sine centre line with round caps, and its stroke is the exact
D/12, so the far rows are the mark's own waves to the decimal. Rows nearer the viewer grow by
a constant ratio (1.17 per row). That is a flat, poster-like perspective: no lighting, no
foam, no gradients, only the brand's four inks on its ground. The craft lies in keeping
anti-aliased distance-field edges as crisp as a vector print while all of it moves.

Light is a rule, not a highlight. The sun path is a triangle that hangs from the sun's
diameter, with its base fixed by the 80° angle. Its apex is free, and it goes wherever the
viewer is: the cursor, a tap, the throw of a stone. Wherever a row crosses the triangle's edge,
the row breaks with the mark's cap-to-cap gap G and turns amber. Moving the light therefore
rewrites the sea row by row, and each frame is still a legal sentence in the brand's grammar.

Disturbance is borrowed time. A dropped or skipped stone launches an elliptical ring (the sea
seen at a low angle) that bends only the rows it crosses, then decays. Stillness is the
attractor. When nothing touches the system, the rows retract like tape measures, the nearest
first, until their caps touch the sun's circle from inside. The light returns to its apex on the
last wave, and the sea settles into the mark. At that moment the shader hands over to the
true SVG: a pixel diff of the two showed 0.16% of pixels differing, all on anti-aliased edges.

The algorithm is meticulously tuned toward one feeling: the brand is alive, and resting is
what it does when you let it. The stagger of the retraction, the 6.5-second patience and the
skip-length decay of 0.72 per hop were all tuned by eye against rendered frames. The aim was
a world that feels inevitable rather than decorated.

Conceptual seed: "cocozure" is coco + azure, a coast. Skipping stones is the most universal
thing people do at a shoreline when they have a minute, and it is also a tiny physics toy, the
kind of thing this studio builds.

## Design plan

**Palette roles** (from `brand/tokens/colors.css`, no new colours)

| Role | Day (sand ground) | Night (reversed) |
|---|---|---|
| Ground | sand `#FBF5EA` | deep `#0E2A47` |
| Waves, text, wordmark | deep `#0E2A47` | sand `#FBF5EA` |
| Sun, and only the sun | coral `#FF6B5A` | coral |
| Sun path, and only the sun path, never text | amber `#F2A023` | amber |
| Link underlines, focus ring | azure `#1F6FC5` | azure underline, sand ring |

Coral is never used as a UI accent, with one exception: the email link's underline turns coral
on hover, as a quiet nod to the sun. The sea follows the visitor's local clock: from 19:00 to
06:00 it uses the brand's reversed version. The **Night** toggle overrides this for the current
visit.

**Type: Parkinsans** (Google Fonts, 400–700), one family for everything. The wordmark is
monoline geometry with circular bowls and round caps. A rounded monoline font would look like
someone retyped the wordmark, which the brand forbids. Parkinsans shares the wordmark's
circular `o`, `c` and `e` and its wide, horizontal stance, which suits the waves. Its flat
terminals and contrast in weight keep it clearly different from the wordmark. I compared
specimens of Figtree, Outfit, Parkinsans, Gabarito, Funnel Display and Bricolage Grotesque on
sand. Parkinsans was the only one whose width echoed the horizontal rhythm of the waves.

Scale: h1 is fluid from 2.1 to 4rem at weight 700 with −0.015em tracking. h2 runs 1.75–2.75rem,
item titles 1.31–1.37rem at weight 600, and body text is 1.0625rem with a line height of 1.6.
Measure is at most 34rem.

**Layout**

```
desktop                                        375 px
┌───────────────────────────────────────────┐  ┌──────────────────┐
│ [lockup]                 Work Contact (Night)│ [lockup] Work Contact (Night)
│                                           │  │ I design and     │
│ I design and build            ╭────────╮  │  │ build software…  │
│ software you can          ╭──┤  sun   ├╮ │  │ lede             │
│ play with.                │  ╰~~~~~~~~╯│ │  │ hint             │
│ lede / hint               (slot = 64u box)│  │    ╭──────╮      │
│~~~~~~~~~~~~~~~~~~~~ ▒▒amber▒▒ ~~~~~~~~~~~~│  │   (  sun   )     │
│~~~~~~~~~~~~~~~~~~~~~ ▒▒▒▒▒ ~~~~~~~~~~~~~~~│  │~~~~ ▒▒▒ ~~~~~~~~~│
│≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈ (rows grow nearer) ≈≈≈≈≈≈≈│  │≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈│
│(Skip a stone) 4 skips.                    │  │(Skip a stone)    │
├───────────────────────────────────────────┤  ├──────────────────┤
│ What I do        │ dt / dd ×3             │  │ What I do / dl   │
│ Selected work: 2×2 plain list, no cards   │  │ list, 1 column   │
│ Tell me what you're making                │  │ big email        │
│ hello@cocozure.dev (large)                │  │                  │
│ [mark] Cocozure FlexCo…                   │  │                  │
└───────────────────────────────────────────┘  └──────────────────┘
```

Text is left-aligned throughout, and the sun sits right of centre on desktop and centred on
phones. The canvas is laid out by CSS: a `.slot` element stands for the mark's 64-unit box,
and the shader reads its rectangle. The sea therefore follows the responsive layout rather
than the other way round.

**Principles**
1. One loud thing: the hero is the brand running live, and everything below it is quiet text.
2. No shape that the brand's construction rules couldn't produce. The stone is a disc knocked
   out of the water by a ground-coloured ring, the same move as the negative wave. The only
   button is a capsule stroke with the same knockout.
3. Rest is the logo. The page always starts and ends on the exact, untouched mark.
4. Motion answers people. The only unprompted motion is the single load moment where the
   mark unfurls into the sea.

## Self-review: what changed after the plan, and after rendering

Plan review against generic defaults:
- **The brand palette sits close to the "cream, serif and terracotta" cliché.** I avoided a
  serif, kept coral strictly on the sun, and let the visitor's clock flip the page to the deep
  ground at night.
- **Numbered work items (01/02/03) dropped.** The work list is not a sequence.
- **Considered moving the sun with the time of day, then rejected it.** The sun is the mark,
  and moving it would break the logo. Time changes the ground instead, using the brand's own
  reversed version.
- **Considered device tilt to steer the light, then dropped it.** iOS needs a permission
  prompt for tilt, which is too much ceremony for a landing page. Tapping pulls the light to
  you instead.
- **Moved the play controls out of the sky.** The hint text was pushing the horizon below the
  fold on phones. The button now sits on the water as a knocked-out capsule.

After rendering:
- **Notches at stroke caps.** Points were classified as inside or outside a stroke piece by
  their x position. They are now classified by the foot of the perpendicular on the centre
  line.
- **The shader and the SVG were 1.25 units apart vertically.** The published SVGs are centred
  on the 64 canvas (`centred()` in `sunpath.py`, DY = 1.246). I found this by pixel-diffing the
  shader at rest against the SVG. The diff went from 5.7% to 0.16% of pixels.
- **The sea was misplaced after the web font loaded.** The text reflow moved the slot without
  resizing the hero. The page now relayouts on `fonts.ready`, on wake, and when the intro block
  resizes.
- **The last mark row was split in the resting frame.** The lit test used the refined curve
  crossing, which sits just above the apex. It now uses the mean line, so the bottom wave stays
  whole, as in the mark.
- **Hairlines from retracting rows.** Rows thinner than about 0.75 px are now skipped.
- **Ripples were too kinky.** I lowered their amplitude and lengthened their wavelength.
- **The no-WebGL fallback overlapped the mark.** It now starts below the mark's last wave.
- **The keyboard focus ring disappeared into the button's ground ring.** It now sits inside
  that ring.

## Skill guidance that actually changed decisions

- **frontend-design**
  - The plan, then review, then build, then critique loop, applied literally. The
    screenshot-and-diff critique caught all of the rendering bugs listed above.
  - "Spend your boldness in one place" kept the content sections as plain text, with no cards
    and no reveal-on-scroll.
  - The calibration list made me cut ALL-CAPS eyebrows, `→` arrows and middle-dot meta
    strings. The work tags use commas for that reason.
- **algorithmic-art**
  - I wrote the philosophy before the code.
  - "Parameters the system needs" led me to parameterise the sea in the brand's own divisors
    rather than in free tuning knobs.
  - I deliberately did not use its `viewer.html` template: it carries Anthropic branding and a
    parameter sidebar, which is wrong for a client landing page.
- **threejs-performance**
  - Fill rate scales with the pixel ratio squared, so the page caps the ratio at 2 and keeps a
    budget of about 2.4 MP per frame.
  - Animation runs through `setAnimationLoop`, and nothing is allocated in the loop.
- **threejs-shaders**
  - A `ShaderMaterial` writes its output as-is unless it includes the colorspace chunk, and
    `THREE.Color` linearises hex values. Colours are therefore passed as raw sRGB `Vector3`s,
    so `#FF6B5A` renders as `#FF6B5A`.
  - The material keeps GLSL ES 3.00 with the `gl_FragColor` alias.

## Performance and accessibility

- Pixel ratio is at most 2 and the budget is about 2.4 MP. The loop pauses when the hero is off
  screen (IntersectionObserver) or the tab is hidden. It also stops entirely once the sea has
  settled into the SVG mark: a resting page uses no GPU.
- Each pixel loop skips any row more than one swell away, so it evaluates at most about two
  rows and eight ripples.
- With `prefers-reduced-motion`, the page renders one static frame of the open sea. Pointer
  and tap move the light instantly with no animation, and ripples, stones and the idle
  settle are off.
- Without WebGL, or if the CDN fails, the page shows the true SVG mark over a static CSS sea
  drawn in the same stroke grammar. The hint stays and the skip button is hidden.
- Keyboard: skip link, visible focus on every control, and **Skip a stone** works with Enter.
  The result is announced through `aria-live`.
- I checked that 375 px has no horizontal scroll (`scrollWidth` 375 = `innerWidth`).

## Verification

Headless Chromium (Playwright 1.56, Chrome for Testing 1248) with SwiftShader WebGL. The
screenshots in this folder:
- `shot-desktop-sea.png`, `-pointer`, `-ripple`, `-stone`, `-settled`, `-full`
- `shot-night.png`
- `shot-mobile.png`, `-tap`, `-full` at 375 px with touch
- `shot-reduced.png`
- `shot-nogl.png` (`--disable-3d-apis`)
- `shot-focus-keyboard.png`

There were no page errors. The only console messages were SwiftShader's "GPU stall due to
ReadPixels", caused by the screenshots.

## Further ideas, ranked by how hard I'd push for them

1. **Scroll as tide.** Scrolling down slowly floods the hero's rows into the header lockup's
   small mark, so the logo you leave with is the sea you played with.
2. **Shared sea.** Stones that other visitors skip right now arrive as faint ripples from the
   horizon, a quiet sign that the studio has company.
3. **A per-project sun path.** Each work item gets a tiny still of the sea with the light's
   apex at a seeded position, a generative thumbnail system that needs no imagery.
4. **Sound.** A single soft "plip" per touchdown, pitched by depth. Off by default and toggled
   next to Night.
5. **Wind from the pointer's speed.** Fast movement raises the swell amplitude, up to a hard
   cap of 1.5×A, and slow movement calms it.
6. **Port to `src/components/ThreeScene.tsx`.** The fragment shader is portable as-is, with
   Solid `onSettled` setup and cleanup; the `.slot` layout contract carries over.
7. **Generated OG images.** Render the og-image from the same shader at a seeded apex, giving a
   different light per page.
8. **A coconut easter egg.** Throwing exactly three skips into the sun drops a coconut-coloured
   disc. This one is off-palette, so I'd only push for it as a hidden joke.

## Known weaknesses

- The shader's sun corners are rounded with a distance-field approximation. At rest the SVG
  takes over, so this only shows in motion, and only at the two sun corners.
- The skip physics happens in screen space with a linear perspective scale, not a true
  ground-plane projection. It reads well, but very long throws stretch slightly near the
  horizon.
- three.js (about 170 KB gzipped) is loaded for one full-screen quad. Raw WebGL would be about
  3 KB. I kept three for continuity with the repo's stack and the brief.
- Work items are placeholder projects without client names. Real case studies are needed.
- The clock-based night mode ignores `prefers-color-scheme`. That is deliberate for the
  concept, but debatable.
