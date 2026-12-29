import type { CountryStoreState } from "./country-store.model";

export const NO_COUNTRIES_MESSAGE = "No countries are available yet.";

export const INITIAL_COUNTRY_STATE: CountryStoreState = {
  countries: [],
  status: "idle",
};
