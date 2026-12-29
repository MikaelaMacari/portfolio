import { VIEW_MODE } from "@/app/shared/models/view.constants";

import type { SortKey } from "./country-list.model";
import type { SelectOption } from "@/app/shared/models/select-option.model";
import type { TableColumn } from "@/app/shared/models/table.model";
import type { ViewMode } from "@/app/shared/models/view.model";

export const VIEW_OPTIONS: readonly SelectOption<ViewMode>[] = [
  { value: VIEW_MODE.table, label: "Table" },
  { value: VIEW_MODE.grid, label: "Grid" },
];

export const COUNTRIES_SORT_OPTIONS: readonly SelectOption<SortKey>[] = [
  { value: "name", label: "Name" },
  { value: "population", label: "Population" },
  { value: "gdp", label: "GDP per capita" },
  { value: "region", label: "Region" },
  { value: "capital", label: "Capital" },
  { value: "income", label: "Income level" },
];

export const COUNTRY_COLUMNS: readonly TableColumn<SortKey>[] = [
  { key: "name", label: "Country", cellClasses: "max-md:px-1.5" },
  { key: "region", label: "Region", cellClasses: "max-md:hidden" },
  { key: "capital", label: "Capital", cellClasses: "max-md:hidden" },
  {
    key: "population",
    label: "Population",
    align: "end",
    cellClasses: "max-md:px-1.5",
  },
  {
    key: "gdp",
    label: "GDP per capita",
    align: "end",
    cellClasses: "max-md:hidden",
  },
  {
    key: "income",
    label: "Income level",
    headerClasses: "max-[900px]:hidden",
    cellClasses: "max-[900px]:hidden",
  },
];

export const NUMBER_FORMAT = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});
export const COMPACT_FORMAT = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
