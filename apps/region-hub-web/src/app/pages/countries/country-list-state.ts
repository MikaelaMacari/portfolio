import { SEARCH_QUERY_PARAM } from "@/app/core/layout/models/search.constants";
import { SORT_DIRECTION } from "@/app/shared/models/sort.constants";
import { VIEW_MODE } from "@/app/shared/models/view.constants";

import {
  DEFAULT_ROWS_PER_PAGE,
  INCOME_LEVELS,
  ROWS_PER_PAGE_VALUES,
  SORT_KEYS,
} from "./models/country-list.constants";

import type {
  CountryListState,
  CountrySort,
  RegionCount,
  SortKey,
} from "./models/country-list.model";
import type { SortDirection } from "@/app/shared/models/sort.model";
import type { Country } from "@repo/types";

function getIncomeRank(incomeLevel: string | null): number | null {
  const rank = INCOME_LEVELS.indexOf(incomeLevel ?? "");

  return rank === -1 ? null : rank;
}

const SORT_VALUE_GETTERS: Record<
  SortKey,
  (country: Country) => string | number | null
> = {
  name: (country) => country.name,
  region: (country) => country.region.name,
  capital: (country) => country.capitalCity,
  population: (country) => country.population,
  gdp: (country) => country.gdpPerCapita,
  income: (country) => getIncomeRank(country.incomeLevel),
};

export function getDefaultSortDirection(sort: SortKey): SortDirection {
  return sort === "population" || sort === "gdp"
    ? SORT_DIRECTION.descending
    : SORT_DIRECTION.ascending;
}

export function parseListState(
  params: Record<string, string | undefined>,
): CountryListState {
  const sort = SORT_KEYS.find((key) => key === params["sort"]) ?? "name";
  const page = Number(params["page"]);
  const rowsPerPage = ROWS_PER_PAGE_VALUES.find(
    (value) => value === Number(params["size"]),
  );

  return {
    search: params[SEARCH_QUERY_PARAM] ?? "",
    region: params["region"] ?? null,
    sort,
    direction:
      Object.values(SORT_DIRECTION).find((value) => value === params["dir"]) ??
      getDefaultSortDirection(sort),
    view: params["view"] === VIEW_MODE.grid ? VIEW_MODE.grid : VIEW_MODE.table,
    page: Number.isInteger(page) && page > 0 ? page : 1,
    rowsPerPage: rowsPerPage ?? DEFAULT_ROWS_PER_PAGE,
  };
}

function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export function searchCountries(
  countries: readonly Country[],
  searchText: string,
): Country[] {
  const normalizedSearch = normalizeText(searchText);

  return countries.filter(
    (country) =>
      normalizeText(country.name).includes(normalizedSearch) ||
      normalizeText(country.capitalCity ?? "").includes(normalizedSearch),
  );
}

export function sortCountries(
  countries: readonly Country[],
  { sort, direction }: CountrySort,
): Country[] {
  const getSortValue = SORT_VALUE_GETTERS[sort];
  const directionSign = direction === SORT_DIRECTION.ascending ? 1 : -1;

  return [...countries].sort((first, second) => {
    const firstValue = getSortValue(first);
    const secondValue = getSortValue(second);

    if (firstValue === null || secondValue === null) {
      return Number(firstValue === null) - Number(secondValue === null);
    }

    const comparison =
      typeof firstValue === "number"
        ? firstValue - Number(secondValue)
        : firstValue.localeCompare(String(secondValue));

    return comparison * directionSign || first.name.localeCompare(second.name);
  });
}

export function getRegionCounts(
  countries: readonly Country[],
  searchResults: readonly Country[],
): RegionCount[] {
  const regions = new Map(
    countries.map((country) => [country.region.slug, country.region.name]),
  );

  return [...regions]
    .map(([slug, name]) => ({
      slug,
      name,
      count: searchResults.filter((country) => country.region.slug === slug)
        .length,
    }))
    .sort((first, second) => first.name.localeCompare(second.name));
}
