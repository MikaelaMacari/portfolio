import {
  getRegionCounts,
  parseListState,
  searchCountries,
  sortCountries,
} from "./country-list-state";
import { buildCountry } from "./country.fixture";

import type { Country } from "@repo/types";

const names = (countries: Country[]) =>
  countries.map((country) => country.name);

describe("country list state", () => {
  const moldova = buildCountry({
    name: "Moldova",
    capitalCity: "Chisinau",
    population: 2377108,
    region: { slug: "europe", name: "Europe" },
  });
  const ivory = buildCountry({ name: "Côte d'Ivoire", population: 31000000 });
  const unknown = buildCountry({ name: "Atlantis", population: null });
  const countries = [moldova, ivory, unknown];

  it("reads defaults from an empty address", () => {
    expect(parseListState({})).toEqual({
      search: "",
      region: null,
      sort: "name",
      direction: "asc",
      view: "table",
      page: 1,
      rowsPerPage: 20,
    });
  });

  it("ignores values that are not allowed", () => {
    const query = parseListState({ sort: "x", page: "-2", size: "999" });

    expect(query).toMatchObject({ sort: "name", page: 1, rowsPerPage: 20 });
  });

  it("sorts figures from high to low unless told otherwise", () => {
    expect(parseListState({ sort: "population" }).direction).toBe("desc");
  });

  it("searches names without accents and capitals", () => {
    expect(names(searchCountries(countries, "cote"))).toEqual([
      "Côte d'Ivoire",
    ]);
    expect(names(searchCountries(countries, "chisinau"))).toEqual(["Moldova"]);
  });

  it("keeps countries without a figure last in both directions", () => {
    expect(
      names(
        sortCountries(countries, { sort: "population", direction: "desc" }),
      ),
    ).toEqual(["Côte d'Ivoire", "Moldova", "Atlantis"]);
    expect(
      names(sortCountries(countries, { sort: "population", direction: "asc" })),
    ).toEqual(["Moldova", "Côte d'Ivoire", "Atlantis"]);
  });

  it("sorts income levels from low to high", () => {
    const levels = [
      "High income",
      "Lower middle income",
      null,
      "Low income",
      "Upper middle income",
    ].map((incomeLevel) =>
      buildCountry({ name: incomeLevel ?? "Unknown", incomeLevel }),
    );

    expect(
      names(sortCountries(levels, { sort: "income", direction: "asc" })),
    ).toEqual([
      "Low income",
      "Lower middle income",
      "Upper middle income",
      "High income",
      "Unknown",
    ]);
  });

  it("counts the found countries in every region", () => {
    expect(getRegionCounts(countries, [moldova])).toEqual([
      { slug: "africa", name: "Africa", count: 0 },
      { slug: "europe", name: "Europe", count: 1 },
    ]);
  });
});
