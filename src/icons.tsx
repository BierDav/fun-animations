import type { JSX } from "@solidjs/web";

// Small stroke icons, 20×20, drawn with currentColor.

function Svg(props: { children: JSX.Element }) {
  return (
    <svg
      class="icon"
      viewBox="0 0 20 20"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {props.children}
    </svg>
  );
}

export const IconPrev = () => (
  <Svg>
    <path d="M12.5 4.5 7 10l5.5 5.5" />
  </Svg>
);

export const IconNext = () => (
  <Svg>
    <path d="M7.5 4.5 13 10l-5.5 5.5" />
  </Svg>
);

export const IconGrid = () => (
  <Svg>
    <rect x="3.5" y="3.5" width="5" height="5" rx="1" />
    <rect x="11.5" y="3.5" width="5" height="5" rx="1" />
    <rect x="3.5" y="11.5" width="5" height="5" rx="1" />
    <rect x="11.5" y="11.5" width="5" height="5" rx="1" />
  </Svg>
);

export const IconInfo = () => (
  <Svg>
    <circle cx="10" cy="10" r="6.75" />
    <path d="M10 9v4.5" />
    <path d="M10 6.4v.1" />
  </Svg>
);

export const IconPlay = () => (
  <Svg>
    <path d="M7.5 6v8l6.5-4z" fill="currentColor" stroke="none" />
  </Svg>
);

export const IconPause = () => (
  <Svg>
    <path d="M8 6.5v7M12 6.5v7" stroke-width="2" />
  </Svg>
);

export const IconExternal = () => (
  <Svg>
    <path d="M11 4.5h4.5V9" />
    <path d="M15.5 4.5 9 11" />
    <path d="M13.5 12v3a.5.5 0 0 1-.5.5H5a.5.5 0 0 1-.5-.5V7a.5.5 0 0 1 .5-.5h3" />
  </Svg>
);

export const IconSwap = () => (
  <Svg>
    <path d="M4.5 7.5h11M12.5 4.5l3 3-3 3" />
    <path d="M15.5 12.5h-11M7.5 9.5l-3 3 3 3" />
  </Svg>
);

export const IconClose = () => (
  <Svg>
    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
  </Svg>
);
