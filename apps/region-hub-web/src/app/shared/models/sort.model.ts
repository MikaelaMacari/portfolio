import type { SORT_DIRECTION } from "./sort.constants";

export type SortDirection =
  (typeof SORT_DIRECTION)[keyof typeof SORT_DIRECTION];
