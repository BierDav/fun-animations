import { Show } from "solid-js";

/** Fun score as five amber dots plus a text value; "not scored" when the notes give none. */
export function FunScore(props: { value: number | null }) {
  return (
    <Show when={props.value !== null} fallback={<span class="fun none">not scored</span>}>
      <span class="fun">
        <span class="dots" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => (
            <span class={["dot", { lit: n <= (props.value ?? 0) }]} />
          ))}
        </span>
        <span class="fun-text">fun {props.value}/5</span>
      </span>
    </Show>
  );
}
