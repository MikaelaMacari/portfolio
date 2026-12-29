import type { ToggleAppearance } from "./toggle-group.model";

const BUTTON_BASE =
  "shrink-0 cursor-pointer border border-line-strong text-paper-dim focus-visible:outline-2 focus-visible:outline-teal aria-pressed:font-semibold";
const BUTTON_SOLID = `${BUTTON_BASE} min-h-11 px-3.5 hover:bg-ink-2 aria-pressed:border-paper aria-pressed:bg-paper aria-pressed:text-ink`;

export const TOGGLE_BUTTON_CLASSES: Record<ToggleAppearance, string> = {
  pill: `${BUTTON_SOLID} rounded-full focus-visible:outline-offset-1`,
  tab: `${BUTTON_SOLID} rounded-lg focus-visible:outline-offset-2`,
  compact: `${BUTTON_BASE} h-11 min-w-11 rounded-lg focus-visible:outline-offset-2 aria-pressed:border-edge aria-pressed:bg-ink-3 aria-pressed:text-paper`,
};

export const TOGGLE_GROUP_CLASSES: Record<ToggleAppearance, string> = {
  pill: "scroll-fade flex [scrollbar-width:none] gap-2 overflow-x-auto p-[3px]",
  tab: "flex gap-2",
  compact: "flex gap-1",
};
