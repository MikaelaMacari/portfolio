const BASE_BAR_THEME = {
  "background-color": "var(--color-ink-3)",
  "margin-bottom": "0",
};

export const SKELETON_CHIP_COUNT = 7;
export const SKELETON_GRID_ITEMS_PER_ROW = 4;

export const SKELETON_THEMES = {
  chip: {
    ...BASE_BAR_THEME,
    width: "6rem",
    height: "2.75rem",
    "border-radius": "999px",
  },
  button: { ...BASE_BAR_THEME, width: "4.25rem", height: "2.75rem" },
  icon: { ...BASE_BAR_THEME, width: "1.75rem", height: "1.25rem" },
  title: { ...BASE_BAR_THEME, width: "9rem", height: "1.25rem" },
  subtitle: { ...BASE_BAR_THEME, width: "5rem", height: "0.75rem" },
  text: { ...BASE_BAR_THEME, width: "6rem", height: "1.25rem" },
};
