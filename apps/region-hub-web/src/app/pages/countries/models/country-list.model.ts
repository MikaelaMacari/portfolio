import type { SORT_KEYS } from "./country-list.constants";
import type { SortDirection } from "@/app/shared/models/sort.model";
import type { ViewMode } from "@/app/shared/models/view.model";

export type SortKey = (typeof SORT_KEYS)[number];

export interface CountrySort {
  sort: SortKey;
  direction: SortDirection;
}

export interface CountryListState extends CountrySort {
  search: string;
  region: string | null;
  view: ViewMode;
  page: number;
  rowsPerPage: number;
}

export interface RegionCount {
  slug: string;
  name: string;
  count: number;
}
