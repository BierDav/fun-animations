import { createEffect, createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { ANIMATIONS, findAnimation, GROUPS, pageUrl, type Animation } from "./animations";
import { createStoredSignal } from "./prefs";
import { Grid } from "./Grid";
import { FunScore } from "./FunScore";
import { Shortcuts } from "./Shortcuts";
import {
  IconClose,
  IconExternal,
  IconGrid,
  IconInfo,
  IconNext,
  IconPause,
  IconPlay,
  IconPrev,
  IconSwap,
} from "./icons";

const AUTO_STEPS = [10, 20, 30, 60] as const;
/** Auto-cycle shows "paused" this long after the last interaction. */
const ACTIVE_MS = 1500;

const readHash = () => {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return "";
  }
};

/** True when a key event comes from somewhere the user is typing. Works across iframe realms. */
function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el || typeof el.tagName !== "string") return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag !== "INPUT") return false;
  const type = (el as HTMLInputElement).type;
  return !["button", "checkbox", "radio", "range", "color", "submit", "reset", "file", "image"].includes(type);
}

export function App() {
  const [currentId, setCurrentId] = createSignal(readHash());
  const current = createMemo<Animation>(() => findAnimation(currentId()) ?? ANIMATIONS[0]);
  const index = createMemo(() => ANIMATIONS.indexOf(current()));

  const [side, setSide] = createStoredSignal<"left" | "right">("side", "left");
  const [collapsed, setCollapsed] = createStoredSignal<boolean>("collapsed", false);
  const [infoOpen, setInfoOpen] = createStoredSignal<boolean>("info", false);
  const [autoSecs, setAutoSecs] = createStoredSignal<number>("autoSecs", 20);
  const [autoOn, setAutoOn] = createSignal(false);
  const [gridOpen, setGridOpen] = createSignal(false);
  const [peek, setPeek] = createSignal(false);
  const [progress, setProgress] = createSignal(0);
  const [active, setActive] = createSignal(false);

  let lastActivity = performance.now();
  let peekTimer: ReturnType<typeof setTimeout> | undefined;

  const markActivity = () => {
    lastActivity = performance.now();
  };

  const showPeek = () => {
    setPeek(true);
    clearTimeout(peekTimer);
    peekTimer = setTimeout(() => setPeek(false), 2400);
  };

  const go = (a: Animation, replace = false) => {
    const url = `#${a.id}`;
    if (replace) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
    setCurrentId(a.id);
    markActivity();
    showPeek();
  };

  const step = (delta: number, replace = false) => {
    const n = ANIMATIONS.length;
    go(ANIMATIONS[(index() + delta + n) % n], replace);
  };

  const toggleAuto = () => {
    markActivity();
    setAutoOn(!autoOn());
  };

  const handleKey = (e: KeyboardEvent, fromFrame: boolean) => {
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
    switch (e.key) {
      case "]":
      case ".":
        step(1);
        break;
      case "[":
      case ",":
        step(-1);
        break;
      case "g":
      case "G":
        if (e.repeat) return;
        setGridOpen(!gridOpen());
        break;
      case "i":
      case "I":
      case "?":
        if (e.repeat) return;
        setInfoOpen(!infoOpen());
        break;
      case "a":
      case "A":
        if (e.repeat) return;
        toggleAuto();
        break;
      case "h":
      case "H":
        if (e.repeat) return;
        setCollapsed(!collapsed());
        break;
      case "Escape":
        // Prototypes use Esc themselves; only the viewer's own Esc closes the info card.
        if (fromFrame || gridOpen() || !infoOpen()) return;
        setInfoOpen(false);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  /** Hook keys and activity inside the (same-origin) prototype once it has loaded. */
  const attachFrame = (frame: HTMLIFrameElement) => {
    try {
      const win = frame.contentWindow;
      if (!win) return;
      win.addEventListener("keydown", (e) => handleKey(e, true), { capture: true });
      for (const type of ["pointerdown", "pointermove", "wheel", "keydown", "touchstart"]) {
        win.addEventListener(type, markActivity, { capture: true, passive: true });
      }
    } catch {
      // Cross-origin: viewer shortcuts only work while the viewer has focus.
    }
  };

  onSettled(() => {
    // Normalise an empty or unknown hash to the item being shown.
    if (readHash() !== current().id) history.replaceState(null, "", `#${current().id}`);

    const onHash = () => {
      const a = findAnimation(readHash());
      if (!a) {
        history.replaceState(null, "", `#${current().id}`);
        return;
      }
      if (a.id === current().id) return;
      setCurrentId(a.id);
      markActivity();
      showPeek();
    };
    const onKey = (e: KeyboardEvent) => handleKey(e, false);
    const activityTypes = ["pointerdown", "pointermove", "wheel", "keydown", "touchstart"] as const;

    window.addEventListener("hashchange", onHash);
    window.addEventListener("keydown", onKey);
    for (const t of activityTypes) window.addEventListener(t, markActivity, { passive: true });

    const tick = setInterval(() => {
      const now = performance.now();
      const idle = now - lastActivity;
      setActive(idle < ACTIVE_MS);
      if (!autoOn() || gridOpen() || document.hidden) {
        setProgress(0);
        return;
      }
      const total = autoSecs() * 1000;
      if (idle >= total) {
        step(1, true);
        setProgress(0);
      } else {
        setProgress(idle / total);
      }
    }, 200);

    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("keydown", onKey);
      for (const t of activityTypes) window.removeEventListener(t, markActivity);
      clearInterval(tick);
      clearTimeout(peekTimer);
    };
  });

  createEffect(
    () => current().title,
    (title) => {
      document.title = `${title} · Fun animations`;
    },
  );

  const counter = () => `${index() + 1}/${ANIMATIONS.length}`;
  const groupLabel = () => GROUPS[current().group].short;
  const autoLabel = () =>
    autoOn() ? `Auto-cycle on, every ${autoSecs()} s${active() ? " (paused while you interact)" : ""}` : "Auto-cycle off";

  return (
    <div class="viewer">
      <For each={[current()]}>
        {(a) => (
          <iframe
            class="stage"
            src={pageUrl(a)}
            title={a.title}
            allow="microphone; accelerometer; gyroscope; autoplay; fullscreen"
            onLoad={(e) => attachFrame(e.currentTarget)}
          />
        )}
      </For>

      <div class={["dock", side() === "right" ? "dock-right" : "dock-left"]}>
        <Show
          when={!collapsed()}
          fallback={
            <button
              type="button"
              class="tab"
              aria-label="Show viewer controls (h)"
              title="Show viewer controls (h)"
              onClick={() => setCollapsed(false)}
            >
              <Show when={side() === "left"} fallback={<IconPrev />}>
                <IconNext />
              </Show>
            </button>
          }
        >
          <nav class="rail" aria-label="Prototype viewer">
            <button type="button" class="btn" aria-label="Previous ([ or ,)" title="Previous  [  ," onClick={() => step(-1)}>
              <IconPrev />
            </button>
            <span class="count" aria-label={`Prototype ${index() + 1} of ${ANIMATIONS.length}`}>
              {counter()}
            </span>
            <button type="button" class="btn" aria-label="Next (] or .)" title="Next  ]  ." onClick={() => step(1)}>
              <IconNext />
            </button>
            <span class="sep" />
            <button
              type="button"
              class="btn"
              aria-label="Overview grid (g)"
              title="Overview  g"
              aria-haspopup="dialog"
              onClick={() => setGridOpen(true)}
            >
              <IconGrid />
            </button>
            <button
              type="button"
              class={["btn", { on: infoOpen() }]}
              aria-label="Info (i)"
              title="Info  i"
              aria-pressed={infoOpen() ? "true" : "false"}
              aria-controls="info-card"
              onClick={() => setInfoOpen(!infoOpen())}
            >
              <IconInfo />
            </button>
            <button
              type="button"
              class={["btn", "auto", { on: autoOn(), paused: autoOn() && active() }]}
              aria-label={`${autoLabel()} (a)`}
              title={`${autoLabel()}  a`}
              aria-pressed={autoOn() ? "true" : "false"}
              onClick={toggleAuto}
            >
              <svg class="ring" viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="18" cy="18" r="15" pathLength="100" style={{ "stroke-dashoffset": `${100 - progress() * 100}` }} />
              </svg>
              <Show when={autoOn()} fallback={<IconPlay />}>
                <IconPause />
              </Show>
            </button>
            <a
              class="btn"
              href={pageUrl(current())}
              target="_blank"
              rel="noopener"
              aria-label="Open in new tab"
              title="Open in new tab"
            >
              <IconExternal />
            </a>
            <span class="sep" />
            <button
              type="button"
              class="btn small"
              aria-label={`Move controls to the ${side() === "left" ? "right" : "left"} edge`}
              title="Move to other edge"
              onClick={() => setSide(side() === "left" ? "right" : "left")}
            >
              <IconSwap />
            </button>
            <button
              type="button"
              class="btn small"
              aria-label="Hide viewer controls (h)"
              title="Hide controls  h"
              onClick={() => setCollapsed(true)}
            >
              <Show when={side() === "left"} fallback={<IconNext />}>
                <IconPrev />
              </Show>
            </button>
          </nav>
        </Show>

        <Show
          when={infoOpen()}
          fallback={
            <div class={["peek", { visible: peek() }]} aria-live="polite">
              <span class="peek-meta">
                {groupLabel()} · {counter()}
              </span>
              <span class="peek-title">{current().title}</span>
            </div>
          }
        >
          <section class="card" id="info-card" aria-label="About this prototype">
            <header class="card-head">
              <div>
                <p class="meta">
                  {GROUPS[current().group].label} · {counter()}
                </p>
                <h1 class="title">{current().title}</h1>
              </div>
              <button type="button" class="btn small" aria-label="Close info (i)" onClick={() => setInfoOpen(false)}>
                <IconClose />
              </button>
            </header>
            <FunScore value={current().fun} />
            <p class="twist">{current().twist}</p>
            <p class="interact">
              <span class="label">Try</span> {current().interact}
            </p>
            <div class="auto-row">
              <span class="label" id="auto-label">
                Auto-cycle
              </span>
              <div class="seg" role="group" aria-labelledby="auto-label">
                <button
                  type="button"
                  class={{ on: !autoOn() }}
                  aria-pressed={!autoOn() ? "true" : "false"}
                  onClick={() => setAutoOn(false)}
                >
                  off
                </button>
                <For each={AUTO_STEPS}>
                  {(s) => (
                    <button
                      type="button"
                      class={{ on: autoOn() && autoSecs() === s }}
                      aria-pressed={autoOn() && autoSecs() === s ? "true" : "false"}
                      onClick={() => {
                        setAutoSecs(s);
                        markActivity();
                        setAutoOn(true);
                      }}
                    >
                      {s}s
                    </button>
                  )}
                </For>
              </div>
            </div>
            <Shortcuts />
          </section>
        </Show>
      </div>

      <Grid
        open={gridOpen()}
        currentId={current().id}
        onClose={() => setGridOpen(false)}
        onPick={(a) => {
          setGridOpen(false);
          if (a.id !== current().id) go(a);
        }}
      />
    </div>
  );
}
