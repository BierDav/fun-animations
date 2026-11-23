# Heller launch screens: notes

Four launch screens for Heller, the screen a returning user sees while a workspace opens.
Each one was designed around its exit. What the screen shows while it waits is the thing
that turns into the app, so nothing has to be blended or flashed away.

Open `index.html` straight from disk (no build step). Tokens, fonts (Tanker, Zalando Sans), the
mark, the status copy ("Looking for workspaces on this device…", "Opening {name}…") and the
Today page come from the Heller repository (`packages/ds`, `brand/brand.ts`, `src/i18n/en`).

## The four

| # | Screen | While the books open | Exit |
| --- | --- | --- | --- |
| 1 | **Tile** | heller's real splash: the workspace tile and the wordmark. The mark's three ledger lines are the progress bar, filling one per stage | The tile flies to where the workspace's tile lives in the sidebar. The name and nav unfold beside it and the window rises |
| 2 | **Ledger** | The workspace as a bound book: sunrise cloth, dusk spine and corners, the name on a label, an elastic band holding it shut | The band slips off and the cover swings open on its spine toward the viewer. The page under it is the app |
| 3 | **Tally roll** | A printing calculator counts what came in (receipts, bank lines, invoices, bills, marked `#`), then prints three totals in red (`*`) and rules them off | The tape tears on the serrated bar and the calculator drops away. The three totals fly to the Today page and become its figures; the tape falls |
| 4 | **Greeting** | The page zoomed in: "GOOD MORNING" fills the screen on the page's own paper, waiting for its full stop | The full stop lands when the books are open. The view zooms out to the page, the paper around it turns to chrome, and the sidebar and the rest of the page build in |

## How it is built

- The app is always there under the launch layer. Each screen hides parts of it, covers it or
  leads into it, and the exit is how those parts come back.
- Every moving element has one Web Animation with keyframes at absolute times. All of them are
  paused and driven by one clock, so any moment can be frozen with `?at=` and nothing drifts.
- Flights (the tile, the totals, the greeting) are measured from the real layout when the
  screen starts, so they land on the real elements. The real elements take over the moment
  the copies arrive.
- With reduced motion the screen holds until the books are open, then cuts to the app.

## URL switches and keys

- `?c=0..3` picks the screen; `?at=2.4` starts 2.4 s in; add `&freeze` to hold that frame and
  hide the controls (the thumbnail is `?c=1&at=3.25&freeze`).
- `?theme=dark|light` overrides the system theme; `?speed=0.5` plays at half speed.

Keys: **1–4** pick and play a screen, **Space** (or **L**/**R**) plays it again.
