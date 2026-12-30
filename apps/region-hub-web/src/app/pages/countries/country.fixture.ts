import type { Country } from "@repo/types";

export function buildCountry(overrides: Partial<Country> = {}): Country {
  const name = overrides.name ?? "Kenya";

  return {
    code: name.slice(0, 2).toUpperCase(),
    slug: name.toLowerCase().replace(/[^a-z]+/g, "-"),
    name,
    flagUrl: null,
    mapUrl: null,
    isPopular: false,
    region: { slug: "africa", name: "Africa" },
    capitalCity: null,
    incomeLevel: null,
    population: null,
    gdpPerCapita: null,
    ...overrides,
  };
}
