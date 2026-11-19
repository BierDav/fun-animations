# Fun animations

A small viewer for the cocozure animation prototypes. Each prototype is a
standalone HTML page in `public/animations/`. The viewer shows one prototype at
a time, full-screen in an iframe, with a compact control rail on one edge.

Stack: SolidJS 2 (release candidate), Vite 8, TypeScript and Bun. It is a
client-only app with no SSR.

## Run it

```sh
bun install
bun dev            # http://localhost:3000
bun run build      # static site in dist/ (includes public/animations)
bun run preview    # serve dist/
bun run typecheck
```

Live at https://bierdav.github.io/fun-animations/. Every push to `main` deploys
there through `.github/workflows/pages.yml`, which builds with
`BASE_PATH=/fun-animations/`.

Some prototypes load three.js, matter.js, GSAP or fonts from CDNs, so they need
a network connection.

## Using the viewer

- **Rail** (middle of the left edge). It holds previous, the counter, next,
  overview, info, auto-cycle, open in new tab, move to the other edge, and hide.
  When hidden it shrinks to a small tab.
- **Info card.** It shows the title, group, fun score, the twist and how to
  interact.
- **Overview grid.** Screenshots of every prototype, with title, group and fun
  score. Click one to open it.
- **Hash routing.** The URL is `#lab-gpu/03-liquid-buttons` and so on, so
  reloads, bookmarks and Back/Forward all work.
- **Auto-cycle.** Off by default. Pick 10/20/30/60 s in the info card, or press
  `a`. Any pointer, wheel or key activity in the viewer or inside the prototype
  restarts the countdown, so it waits while you play.

### Shortcuts

| Keys | Action |
|---|---|
| `]` or `.` | Next (wraps around) |
| `[` or `,` | Previous (wraps around) |
| `g` | Overview grid (Esc also closes it) |
| `i` or `?` | Info card |
| `a` | Auto-cycle on/off |
| `h` | Hide/show the controls |

Several prototypes use the arrow keys, number keys, `r`, `l`, Enter, Space and
Esc themselves, so the viewer leaves those alone. The viewer's shortcuts also
work after you click into a prototype, because the viewer listens to keys
inside the same-origin iframe. They are ignored while you type in a text field.

## Adding an animation

1. Put the page in `public/animations/<group>/<name>/index.html`. It should be
   self-contained; load libraries from a CDN or keep them next to the page.
2. Add a `thumb.jpg` screenshot next to it for the grid: 16:10, about 640 px wide.
3. Add an entry to `src/animations.ts`: `id` (the path under
   `public/animations/`), `group`, `title`, `fun` (1–5, or `null`), `twist` and
   `interact`. The order in that list is the viewing order. Brand-led pages
   come first, then the GPU lab, then the native lab; within each lab the
   highest fun score comes first. For a new group, add it to `GROUPS`.

Each lab's `NOTES.md` describes its experiments, how they were measured, and the
interaction rules every prototype follows: controls stay real, visible DOM
above the effect, pressing a control never triggers the effect, and every
placeholder control visibly does something.
