import { splitByMatch } from "./text-search";

describe("splitByMatch", () => {
  it("splits around a match, ignoring case and accents", () => {
    expect(splitByMatch("São Tomé", "tome")).toEqual({
      before: "São ",
      match: "Tomé",
      after: "",
    });
  });

  it("keeps the whole text when nothing matches", () => {
    expect(splitByMatch("Kenya", "zz")).toEqual({
      before: "Kenya",
      match: "",
      after: "",
    });
  });
});
