import { buildCountry } from "@/app/pages/countries/country.fixture";

import { buildSuggestion, rankMatches } from "./country-suggestions";

describe("rankMatches", () => {
  const countries = [
    buildCountry({ name: "Barbados", capitalCity: "Bridgetown" }),
    buildCountry({ name: "Gibraltar" }),
    buildCountry({ name: "Kenya" }),
    buildCountry({ name: "Brazil" }),
  ];

  it("lists names that start with the text, then other names, then capitals", () => {
    expect(rankMatches(countries, "br").map(({ name }) => name)).toEqual([
      "Brazil",
      "Gibraltar",
      "Barbados",
    ]);
  });

  it("returns nothing for blank text", () => {
    expect(rankMatches(countries, "  ")).toEqual([]);
  });

  it("flags a suggestion found by its capital", () => {
    expect(buildSuggestion(countries[0]!, "bridge").isCapitalMatch).toBe(true);
  });
});
