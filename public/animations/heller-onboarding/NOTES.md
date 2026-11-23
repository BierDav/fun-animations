# Heller onboarding sunrise: notes

A grainy background for Heller's first run. The style follows the hero of Anthropic's
"Claude Fable 5.2 and Mythos 5.2" launch page: a planet's limb as one huge circle low on a
black screen, lit as a thin white line with violet haze above and a warm rim below, all of it
broken into sand by per-pixel noise that re-rolls 16 times a second. Here the light is
Heller's own: the logo "Morgen" is a sun rising over three ledger lines, and "heller" means
brighter.

Open `index.html` straight from disk (no build step). The copy, colours (`sunrise`, `ember`,
`morning`, the night and day paper tokens) and fonts (Tanker, Zalando Sans) come from the
Heller repository (`brand/brand.ts`, `packages/ds`, `src/i18n/en`).

## The story, one change per step

| Step | Card | Background |
| --- | --- | --- |
| 0 | Set up your identity | The night is ruled like a page of the books, and one rule is drawn in pencil: the horizon |
| 1 | Add an identity | A compass draws the mark's half-sun, and the typed name is signed beside it |
| 2 | Recovery phrase | 24 rays, one for each word as the words appear, and the half-disc is hatched |
| 3 | Create a workspace | The three ledger lines are drawn under the sun, with the typed workspace name below them |
| 4 | Opening (finale) | A double underline in sunrise closes the entry, the way a total is closed; the ruling falls away, the horizon bends into the real limb, and the drafted sun sinks below it |

Then comes the world. It is also the **launch screen** on its own: **Play launch screen** (or
**L**) plays it without the drawing, as a returning user opening a workspace would see it,
with the splash's own status lines ("Looking for workspaces on this device…", "Opening
Studio Kallisto…"). There is no sun any more:

1. **Ripples** (0–2.7 s): the three ledger lines turn to light and curve with the horizon. They
   spread to the edges of the screen and, while still spreading, rise into the horizon one
   after another. Each one that arrives lights the horizon further, until it is lit edge to
   edge.
2. **Hold** (to 4.1 s): the lit limb, cold: violet haze over a white line over a red rim.
3. **Exit**: the horizon gives way to the app in one of four ways. Pick one with the buttons at
   the top right, or with keys **1–4**. Picking plays it straight away, starting just before
   the exit, and the choice is remembered.
   - **Eyelid** (2.2 s): the horizon was a closed eye, and it opens. The upper lid carries the
     violet air up and away, the lower lid carries the red rim down, and the app is the eye.
   - **Fold in** (1.9 s): the dark crumbles away from the screen's edges toward the horizon,
     leaving only its light floating over the app. The light folds into a thin bright line,
     which goes out from the sides.
   - **Planet** (3.4 s): the view pulls back until the horizon closes into a whole planet in
     its ring of air. The app opens inside it as a grainy iris, and the view dives in.
   - **Ripples** (2.6 s): three more ripples roll out of the horizon, up and down. The first
     two carry only light; the third carries the app behind it on a crumbling edge.

The app lies under the night all along. The shader makes the night transparent where an exit
has taken it away, so nothing fades or flashes, and the edges are as grainy as the rest. Light
and dark themes use the same exits; the app follows the system theme (`?theme=dark|light`
forces one). With demo data the Today page leads with its sentence ("3 things need a
decision…"); without it, "Nothing needs you."

## Design choices

- The draft speaks bookkeeping, not engineering: ledger ruling instead of a dot grid, and a
  double underline (a closed total) instead of a "deployed" stamp. There is no title block,
  no dimension text and no monospace in the drawing.
- Margin notes use Zalando Sans at its narrowest width (`fontStretch = "extra-condensed"`), in
  sentence case, like pencil in a ledger's margin.
- Progress in the card is the mark's three ledger lines, each one shorter. "Step n of 3" is
  there for screen readers only.
- Only the recovery words are monospace, as in the product. Zalando Sans's tabular figures
  are slab-like, so amounts use its default figures.

Going back un-draws the scene, because every draft value walks to its target at a constant
speed.

## How it is built

- One WebGL fragment shader paints the world: the limb's band (violet air over a white line
  over a red rim, lit along the horizon by the merged ripples), the ripples, the four exits and
  the grain. Its canvas has an alpha channel and sits above the app; each exit is a mask
  computed per pixel, with a grain that never re-rolls for the crumbling edges. The grain is
  two hashes per CSS pixel. One is multiplicative, sand in the light; the other is additive, film in the dark.
- The draft is plain Canvas 2D, redrawn only when one of its values changes, and uploaded as a
  texture. The shader stipples it with the noise, so the line work looks pencilled into the
  same grain rather than laid over it.
- When nothing moves, the shader still redraws at 16 fps so the grain keeps boiling. Once the
  app covers the screen, the loop stops.
- Without WebGL the draft canvas is shown on its own over the dark ground.

## URL switches

- `?step=0..3` opens a step with its drawing already complete.
- `?finale=6.5` starts the onboarding finale 6.5 s in; `?launch=5` starts the launch screen
  5 s in. Add `&freeze` to hold that frame; it also hides the prototype buttons (the thumbnail
  is `?launch=3&freeze`).
- `?theme=dark|light` overrides the system theme; `?exit=0..3` picks the exit.

Keys: **1–4** pick and play an exit, **L** plays the launch screen, **F** jumps to the onboarding finale, **R** replays the
onboarding. Enter submits each step.
