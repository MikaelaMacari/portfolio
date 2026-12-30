import type { components } from "./region-hub";

type Schemas = components["schemas"];

export type Country = Schemas["CountryResource"];

export type CountryDetail = Schemas["CountryDetailResource"];

export type CountryYearlyFigure = Schemas["CountryYearlyFigureResource"];
