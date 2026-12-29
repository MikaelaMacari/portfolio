import type { SearchConfig } from "./search.model";

export const SEARCH_QUERY_PARAM = "q";
export const SEARCH_BAR_HIDDEN_DATA_KEY = "isSearchBarHidden";

export const DEFAULT_SEARCH: SearchConfig = {
  placeholder: "Search tenders, grants, organizations, news…",
  ariaLabel: "Search",
};
