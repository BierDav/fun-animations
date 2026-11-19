# Motion story: "Designed by day, and built by night."

Open `index.html` directly in a browser (it has no build step and needs network for GSAP and the font).

**Concept.** The page is one sunset, and the sunset carries the studio's pitch. The day half
says the work is designed. Scroll, and the sun sets into its own negative wave while a wave-edged
tide brings in the night. The night half says the same person builds it. Every shape on the page
comes from the mark's construction rules (D, stroke D/12, gap D/18, amplitude D/40, period D/3,
80° sun path).

## The sequence

1. **Load (about 2.7 s, any input speeds it up 4×).** The brand's construction drawing draws
   itself: the circle, the axes, the sine centre lines from the centre outward, then the 80°
   sun-path wedge with its labels. The centre lines take on stroke weight, leaving gaps where the
   light will fall. The sun then rises from behind the negative wave, amber pours into the gaps
   (row 1, then row 2), and the construction lines fade. The resting state swaps to the master
   SVG paths from `brand/logo/mark.svg`, so the mark at rest is byte-for-byte the real one.
2. **Pointer (the signature).** The amber path leans toward the pointer: its top stays on the sun
   and its apex follows you. The sun's reflection always runs toward whoever is looking, which
   is how a real glitter path behaves and what the brand story says. The cuts and the
   cap-to-cap gaps are recomputed live against the sine waves. It springs back to the true mark
   after 2.2 s of stillness or when the pointer leaves.
3. **Scroll (pinned hero, 220% of the viewport tall, scrubbed).** The three waves let go of the
   circle and run to the screen edges, and more rows open out from the centre below them. They
   drift slowly in alternating directions. The sun sinks behind the negative wave, clipped
   by the wave's true top edge, and the light drains back up the path. Then the tide rises: the night
   layer has a wave-shaped top edge, and on deep ground the waves turn sand, following the
   brand's reversed-colour rule. The headline changes under the tide from "Designed by day," to
   "and built by night."
4. **Easter egg.** As the last sliver of sun goes under, a green flash lasts about 0.3 s. The
   footer says "If you saw a green flash at sunset, it was real."
5. **Contact.** The page closes at dawn: a sand wave rises out of the night, and the mark does a
   single small sunrise when it scrolls into view. It comes to rest as the master mark.

## Design plan

**Palette roles**

| Token | Hex | Role here |
|---|---|---|
| Sand | `#FBF5EA` | Day ground. Waves and text on night ground |
| Deep | `#0E2A47` | Day text and waves. Night ground, which takes up most of the page |
| Coral | `#FF6B5A` | The sun only. Never a button or link colour |
| Amber | `#F2A023` | The sun path only, plus the focus ring on deep ground (not text) |
| Azure | `#1F6FC5` | Construction lines and the focus ring on sand |
| Derived | `#3F5670` on sand (7.4:1), `#C9CFD6` on deep (9.6:1) | Secondary text |

**Type: Gabarito, one family, 400–800.** It is a geometric grotesk whose bowls are near-perfect
circles, like the wordmark's `o`, but its terminals are flat, so it sits next to the drawn
monoline wordmark without imitating it. Its heavy weights work as display type, which a
geometric grotesk needs at 90 px. I chose one family on purpose: the page's contrast comes from
day and night, so it does not need a second typeface. I avoided a serif display because sand,
coral and a high-contrast serif is the most common "generated" look, and this palette already
leans toward it. Scale: 92/60/28/18 px, display at 720 weight and −0.03em tracking.

**Layout**

```
DAY (pinned hero)                              NIGHT (same frame, under the tide)
┌──────────────────────────────────────────┐   ┌──────────────────────────────────────────┐
│ [lockup]                 What I do  Contact│ │ [lockup rev]             What I do  Contact│
│ Designed by day,                          │   │ and built by night.                      │
│ lede (38ch)                               │   │ lede                                     │
│ (Start a project)  ~ Scroll to set the sun│   │ (Start a project)                        │
│                          .-"""-.          │   │                                          │
│                         ( sun  )          │   │ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ │
│                      ~~  ===  ~~  →→→→→→  │   │ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ │
│                       ~~  =  ~~           │   │ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ │
│                          ~~~~             │   │                                          │
└──────────────────────────────────────────┘   └──────────────────────────────────────────┘
WHAT I DO (deep): h2 sticky left | three items right
SELECTED WORK (deep): rows of title | kind | year, then a description
~~~~ dawn wave ~~~~
CONTACT (sand): h2, line, email button + copy button | mark (sunrise)
footer
```

Content is left-aligned throughout. On phones the mark sits centred under the copy, and the
horizon is at 68% of the height.

**Principles**
- Spend the boldness once. The hero sunset is the only scroll-driven set piece. The night
  sections have no entrance animations and no hover effects on non-links.
- Build from the mark's geometry and never decorate around it. Waves, gaps, the tide edge and
  the dawn edge all use the D-ratios.
- Animate the mark's construction freely, but when it is at rest it is the master file.
- Motion should mean something: the sun rises, then the light arrives (cause, then effect), and
  the night arrives with the copy that is about engineering.

## Changes after self-review

- **Plan review.** My first idea was a full-page fixed sunset with a sky gradient (sand to coral
  to deep). I cut it. Gradient washes are a template tell, and text over a moving sky has poor
  contrast. A flat tide with a wave edge is crisper and comes from the brand.
- **Plan review.** I dropped "times of day" section labels (Morning / Noon / ...). Eyebrow
  labels are a tell, and the content is not a sequence. Day and night is enough.
- **Plan review.** I dropped little capability icons in "What I do" after seeing them rendered.
  They read as generic icons. Chanel's rule: remove one accessory.
- **Screenshot 1.** The day copy was painted above the night layer, because its `z-index` leaked
  into the hero's stacking context. Each layer now has its own stacking context.
- **Screenshot 1.** The headline and CTA collided with the extended sea. I lowered the horizon to
  64.5%, made the mark smaller and the headline fit on one line on desktop, and moved the copy up.
- **Screenshot 2.** The pointer swing read backwards. I had rotated the 80° cone about the sun,
  and that makes the far edge flare away from the pointer. I replaced it with a shear: the top
  stays on the sun and the apex slides toward the viewer, so the light visibly leans toward you.
- **Screenshot 3.** The tide had a hard horizontal seam where the night content began below a
  flat wave strip. The night layer is now clipped by a wave-shaped `clip-path`, so the night
  waves show right up to the crest.
- **Screenshot 3.** The day and night copy did not line up because the ledes have different
  lengths. Matching heights made a gap on mobile, so instead the night links take pointer clicks
  themselves; they are kept out of the tab order and hidden from assistive tech.
- **Debug.** At rest the mark stayed in "live" mode because scrub left `ext = 0.000003`. The
  rest check now uses a tolerance, so the master paths really show at rest.

## Skill guidance that changed decisions

- **frontend-design:** I chose a single display family and no serif because of the "cream +
  serif + terracotta" calibration note. I removed the icon glyphs and kept work items as rows,
  not cards. There are no all-caps eyebrows and no `→` in buttons. Copy uses "I" rather than a
  plural "we" for a one-person studio. "Let one element be the memorable thing" is why nothing
  below the hero animates on scroll.
- **motion-design:** I used its three-act structure for the load (setup: construction; action:
  weight and sunrise; resolution: light, then the lines fade, with ~0.1 s staggers between
  beats). Its directional easing gives an ease-out sunrise (an arrival), an ease-in fade of the
  construction lines (a departure), and sine in-out for the setting sun and the ambient drift.
  "Stagger total under 500 ms" set the amber rows 140 ms apart. Three layers: the sun and light
  are primary, the waves extending are secondary, and the drift is ambient.
- **gsap-core / gsap-performance:** `gsap.matchMedia()` with a reduced-motion condition (no build,
  no pin, no swing, no drift, static master mark, full headline). `quickTo` drives the pointer
  swing. Only `transform` animates on the tide layers. One ticker renders only when something is
  dirty or the hero is visible.
- **gsap-scrolltrigger:** I used a pinned scrub timeline whose tweens target a plain state object,
  not the DOM, so one render function owns the geometry. `invalidateOnRefresh`, and a refresh
  after fonts load and on resize.
- **gsap-plugins:** DrawSVG for the construction lines, drawn from `50% 50%` so sines grow from the
  centre outward.

## Verified

- Headless Chromium (Playwright) at 1440×900 and 375×812@2x, at load, rest, pointer, sea, tide,
  night, sections and contact. The screenshots are `shot-*.png` in this folder.
- At 375 px, `scrollWidth` is 375 (no horizontal scroll).
- About 61 fps while the waves drift and mid-tide (rAF count in headless Chromium). That is a
  frame-rate count only, not a profile on a low-end device.
- Reduced motion shows a static hero with the full headline and the master mark, and the focus
  ring is visible. See `shot-reduced-motion-focus.png`.
- The rest state shows the master SVG group. There were no console errors.

## Known weaknesses

- The pinned hero is 220% of the viewport tall. People who just want the contact link scroll
  through a full sunset first; the nav links skip it.
- During the tide, the day and night seas overlap as a figure-ground inversion. It reads well in
  motion, but a still frame looks op-art-busy.
- The pointer swing has no touch or keyboard equivalent. It is decorative, so nothing is lost,
  but phone visitors don't see the signature interaction.
- The work items are placeholders and need real projects, links and images.
- The night copy is a duplicate DOM layer, hidden from assistive tech. It works, but it is two
  copies of the hero to maintain.
- GSAP 3.13.0 and the font come from CDNs. The production page would bundle GSAP through Bun.

## Further ideas (ranked by how hard I'd push)

1. Make the tide reversible on the night sections. Scrolling up past "What I do" pulls the night
   back like an ebbing tide, so the page breathes with scroll direction.
2. Bring the signature to phones: on touch, tilting the device (DeviceOrientation, after a tap to
   allow it) leans the sun path, and so does dragging on the sea.
3. Use the construction drawing as a "how it's built" toggle: a small "show construction" switch
   in the footer overlays the azure construction lines on every wave on the page.
4. Make work items little sunsets. Each project row has a tiny mark whose sun sits at a different
   height (the project's year, or how long it took). Hovering sets it.
5. Run the header lockup at the real time of day: its sun height follows the visitor's local
   sunset, using only the mark's construction transforms and returning to the true mark at noon.
6. Set the hero copy along the wave lines: the night lede rides the first sand wave as `textPath`
   during the tide, then lands as normal text.
7. Put the copy-email confirmation in amber light. "Copied" is announced and a short amber glint
   runs along the button's lower edge, like the sun path.
8. Add sound: a soft surf loop that starts only after a click on a small speaker icon and gets
   quieter as the tide comes in.
