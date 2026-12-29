import type { TextMatch } from "@/app/shared/models/text-match.model";
import type { Country } from "@repo/types";

export interface CountrySuggestion {
  country: Country;
  nameParts: TextMatch;
  isCapitalMatch: boolean;
}
