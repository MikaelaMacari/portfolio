import { provideHttpClient } from "@angular/common/http";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { TestBed } from "@angular/core/testing";
import { Router, provideRouter } from "@angular/router";

import { App } from "@/app/app";
import { routes } from "@/app/app.routes";

import { buildCountry } from "./country.fixture";

const europe = { slug: "europe", name: "Europe" };

describe("CountriesPage", () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  async function openPage(
    url: string,
    status = 200,
    countries = [
      buildCountry({ name: "Kenya" }),
      buildCountry({
        name: "Moldova",
        capitalCity: "Chisinau",
        region: europe,
      }),
    ],
  ) {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne("/region-intelligence/api/countries")
      .flush(
        { data: countries },
        { status, statusText: status === 200 ? "OK" : "Server Error" },
      );
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const rows = () =>
      Array.from(element.querySelectorAll("tbody tr a")).map((link) =>
        link.getAttribute("href"),
      );

    return { fixture, router, element, rows };
  }

  it("lists countries and filters them by the chosen region", async () => {
    const { fixture, router, element, rows } = await openPage("/countries");

    expect(rows()).toEqual(["/countries/kenya", "/countries/moldova"]);

    Array.from(element.querySelectorAll("button"))
      .find((button) => button.textContent?.trim() === "Europe 1")!
      .click();
    await fixture.whenStable();

    expect(router.url).toBe("/countries?region=europe");
    expect(rows()).toEqual(["/countries/moldova"]);
  });

  it("writes the header search into the address", async () => {
    const { fixture, router, element, rows } = await openPage("/countries");
    const input = element.querySelector<HTMLInputElement>("header input")!;

    input.value = "chisinau";
    input.dispatchEvent(new Event("input"));
    await fixture.whenStable();

    expect(router.url).toBe("/countries?q=chisinau");
    expect(rows()).toEqual(["/countries/moldova"]);
  });

  it("restores the view from the address", async () => {
    const { element } = await openPage("/countries?view=grid");

    expect(element.querySelector("rh-country-grid")).not.toBeNull();
    expect(element.querySelector("table")).toBeNull();
  });

  it("shows a skeleton while countries are loading", async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl("/countries");
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector("rh-list-skeleton")?.textContent).toContain(
      "Loading countries",
    );
  });

  it("empties the search box when another page is opened", async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl("/news");
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector(
      "header input",
    ) as HTMLInputElement;

    input.value = "kenya";
    input.dispatchEvent(new Event("input"));
    await fixture.whenStable();
    await router.navigateByUrl("/tenders");
    await fixture.whenStable();

    expect(input.value).toBe("");
  });

  it("says when there are no countries yet", async () => {
    const { element } = await openPage("/countries", 200, []);

    expect(element.textContent).toContain("No countries are available yet.");
    expect(element.querySelector("rh-toggle-group")).toBeNull();
  });

  it("names the active sort and shows its value under the country", async () => {
    const { element } = await openPage("/countries?sort=region");

    expect(element.querySelector("rh-sort-menu")?.textContent).toContain(
      "Region",
    );
    expect(element.querySelector("tbody a")?.textContent).toContain("Africa");
  });

  it("offers to retry when countries cannot be loaded", async () => {
    const { element } = await openPage("/countries", 500);

    expect(element.querySelector("[role=alert]")?.textContent).toContain(
      "Countries could not be loaded.",
    );
  });
});
