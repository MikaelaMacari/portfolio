import type { CountryStoreState } from "./country-store.model";

export const INITIAL_COUNTRY_STATE: CountryStoreState = {
  countries: [],
  status: "idle",
};
