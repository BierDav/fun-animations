import { createEffect, For } from "solid-js";
import { ANIMATIONS, GROUPS, shotUrl, type Animation, type GroupId } from "./animations";
import { FunScore } from "./FunScore";
import { Shortcuts } from "./Shortcuts";
import { IconClose } from "./icons";

const GROUP_ORDER = Object.keys(GROUPS) as GroupId[];

/** Overview of every prototype as a modal <dialog>: Esc, backdrop click or g closes it. */
export function Grid(props: {
  open: boolean;
  currentId: string;
  onPick: (a: Animation) => void;
  onClose: () => void;
}) {
  let dialog: HTMLDialogElement | undefined;

  createEffect(
    () => props.open,
    (open) => {
      if (!dialog) return;
      if (open && !dialog.open) {
        dialog.showModal();
        const cur = dialog.querySelector<HTMLElement>('[aria-current="true"]');
        cur?.focus();
        cur?.scrollIntoView({ block: "center" });
      } else if (!open && dialog.open) {
        dialog.close();
      }
    },
  );

  return (
    <dialog
      ref={(el) => (dialog = el)}
      class="grid-dialog"
      aria-labelledby="grid-title"
      onClose={() => props.onClose()}
      onClick={(e) => {
        if (e.target === e.currentTarget) props.onClose();
      }}
    >
      <div class="grid-inner">
        <header class="grid-head">
          <h2 id="grid-title">Prototypes</h2>
          <Shortcuts inline />
          <button type="button" class="btn small" aria-label="Close overview (g or Esc)" onClick={() => props.onClose()}>
            <IconClose />
          </button>
        </header>
        <For each={GROUP_ORDER}>
          {(g) => (
            <section class="grid-group" aria-label={GROUPS[g].label}>
              <h3>{GROUPS[g].label}</h3>
              <ul class="cards">
                <For each={ANIMATIONS.filter((a) => a.group === g)}>
                  {(a) => (
                    <li>
                      <button
                        type="button"
                        class={["tile", { current: props.currentId === a.id }]}
                        aria-current={props.currentId === a.id ? "true" : undefined}
                        onClick={() => props.onPick(a)}
                      >
                        <img src={shotUrl(a)} alt="" loading="lazy" decoding="async" width="320" height="200" />
                        <span class="tile-body">
                          <span class="tile-title">{a.title}</span>
                          <span class="tile-meta">{GROUPS[a.group].short}</span>
                          <FunScore value={a.fun} />
                        </span>
                      </button>
                    </li>
                  )}
                </For>
              </ul>
            </section>
          )}
        </For>
      </div>
    </dialog>
  );
}
