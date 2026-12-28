import { SEARCH_QUERY_PARAM } from "@/app/core/layout/models/search.constants";

import type { SearchConfig } from "@/app/core/layout/models/search.model";

export const COUNTRIES_SEARCH: SearchConfig = {
  placeholder: "Search countries",
  ariaLabel: "Search countries or capitals",
  queryParam: SEARCH_QUERY_PARAM,
};
