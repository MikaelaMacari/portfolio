import type { Country } from "@repo/types";

export type LoadStatus = "idle" | "loading" | "loaded" | "error";

export interface CountryStoreState {
  countries: Country[];
  status: LoadStatus;
}
