import type { components } from "./region-hub";

type Schemas = components["schemas"];

export type Country = Schemas["CountryResource"];
export type CountrySummary = Schemas["CountrySummaryResource"];
export type Region = Schemas["RegionResource"];
