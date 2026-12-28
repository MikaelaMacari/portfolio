export const SORT_KEYS = [
  "name",
  "region",
  "capital",
  "population",
  "gdp",
  "income",
] as const;
export const ROWS_PER_PAGE_VALUES = [10, 20, 50] as const;
export const DEFAULT_ROWS_PER_PAGE = 20;
export const INCOME_LEVELS: readonly string[] = [
  "Low income",
  "Lower middle income",
  "Upper middle income",
  "High income",
];
