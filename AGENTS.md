# Fun animations

A client-only viewer for the cocozure animation prototypes in `public/animations/`.

## SolidJS 2

This project uses SolidJS 2 release candidates and Vite. Read
`node_modules/solid-js/CHEATSHEET.md` before changing components: Solid 2 differs
from both React and Solid 1. DOM APIs and JSX types come from `@solidjs/web`;
component setup and cleanup use `onSettled`; `createEffect` takes two arguments;
props are values, not accessors; `class` takes the object/array form.

Use Bun for package management and scripts (`bun install`, `bun dev`,
`bun run build`, `bun run typecheck`).

## Layout

- `src/animations.ts` is the manifest. Every prototype in `public/animations/`
  needs an entry there to show up in the viewer.
- Prototypes are standalone pages. The viewer never edits them; it only frames
  them in an iframe and listens to keys from inside it (same origin).
