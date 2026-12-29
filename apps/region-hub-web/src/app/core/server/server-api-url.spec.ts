import { toApiServerUrl } from "./server-api-url";

const basePath = "/region-intelligence";
const apiOrigin = "http://api.internal:3001";

describe("toApiServerUrl", () => {
  it.each([
    "/region-intelligence/api/countries?q=ke",
    "http://localhost:4200/region-intelligence/api/countries?q=ke",
  ])("points %s at the API server", (url) => {
    expect(toApiServerUrl(url, basePath, apiOrigin)).toBe(
      "http://api.internal:3001/api/countries?q=ke",
    );
  });

  it("leaves other requests alone", () => {
    expect(
      toApiServerUrl("https://flags.test/ke.svg", basePath, apiOrigin),
    ).toBe("https://flags.test/ke.svg");
  });
});
