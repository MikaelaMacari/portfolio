import { provideHttpClient } from "@angular/common/http";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { TestBed } from "@angular/core/testing";

import { CountryStore } from "./country-store";
import { buildCountry } from "./country.fixture";

const URL = "/region-intelligence/api/countries";

describe("CountryStore", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it("loads the countries once and keeps them", () => {
    const store = TestBed.inject(CountryStore);
    const http = TestBed.inject(HttpTestingController);

    store.loadCountries();
    expect(store.status()).toBe("loading");
    http.expectOne(URL).flush({ data: [buildCountry()] });
    store.loadCountries();

    http.expectNone(URL);
    expect(store.status()).toBe("loaded");
    expect(store.countries()).toHaveLength(1);
  });

  it("loads again after a failure", () => {
    const store = TestBed.inject(CountryStore);
    const http = TestBed.inject(HttpTestingController);

    store.loadCountries();
    http.expectOne(URL).flush(null, { status: 500, statusText: "Error" });
    expect(store.status()).toBe("error");
    store.loadCountries();
    http.expectOne(URL).flush({ data: [buildCountry()] });

    expect(store.status()).toBe("loaded");
  });
});
