import { For } from "solid-js";

export const SHORTCUTS: readonly { keys: readonly string[]; label: string }[] = [
  { keys: ["]", "."], label: "Next" },
  { keys: ["[", ","], label: "Previous" },
  { keys: ["g"], label: "Overview grid" },
  { keys: ["i"], label: "Info" },
  { keys: ["a"], label: "Auto-cycle on/off" },
  { keys: ["h"], label: "Hide/show controls" },
];

/** Shortcut list. Keys also work after clicking into a prototype (same-origin iframe). */
export function Shortcuts(props: { inline?: boolean }) {
  return (
    <dl class={["keys", { inline: !!props.inline }]}>
      <For each={SHORTCUTS}>
        {(s) => (
          <div class="key-row">
            <dt>
              <For each={s.keys}>{(k) => <kbd>{k}</kbd>}</For>
            </dt>
            <dd>{s.label}</dd>
          </div>
        )}
      </For>
    </dl>
  );
}
