import { searchCountries } from "@/app/pages/countries/country-list-state";
import { normalizeText, splitByMatch } from "@/app/shared/text/text-search";

import type { CountrySuggestion } from "./models/country-suggestion.model";
import type { Country } from "@repo/types";

export function rankMatches(
  countries: readonly Country[],
  searchText: string,
): Country[] {
  const normalizedSearch = normalizeText(searchText);

  if (!normalizedSearch) {
    return [];
  }

  function getRank({ name }: Country): number {
    const normalizedName = normalizeText(name);

    if (normalizedName.startsWith(normalizedSearch)) {
      return 0;
    }

    return normalizedName.includes(normalizedSearch) ? 1 : 2;
  }

  return searchCountries(countries, searchText).sort(
    (first, second) => getRank(first) - getRank(second),
  );
}

export function getNoMatchMessage(searchText: string): string {
  return `No country or capital matches “${searchText}”.`;
}

export function buildSuggestion(
  country: Country,
  searchText: string,
): CountrySuggestion {
  const nameParts = splitByMatch(country.name, searchText);

  return { country, nameParts, isCapitalMatch: !nameParts.match };
}
