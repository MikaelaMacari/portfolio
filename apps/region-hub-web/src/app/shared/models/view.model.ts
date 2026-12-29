import type { VIEW_MODE } from "./view.constants";

export type ViewMode = (typeof VIEW_MODE)[keyof typeof VIEW_MODE];
