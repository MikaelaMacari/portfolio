import { TestBed } from "@angular/core/testing";
import { Router, provideRouter } from "@angular/router";

import { App } from "./app";
import { routes } from "./app.routes";

describe("App", () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it("renders the brand and the main navigation in order", async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl("/");
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector("header a")?.textContent).toContain("region-hub");
    const links = Array.from(el.querySelectorAll("#siteNav a")).map((a) =>
      a.getAttribute("href"),
    );
    expect(links).toEqual([
      "/countries",
      "/organizations",
      "/tenders",
      "/news",
    ]);
  });

  it("toggles the menu with aria-expanded and focuses the first link", async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl("/");
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const toggle = el.querySelector<HTMLButtonElement>(
      "button[aria-label=Menu]",
    )!;

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    toggle.click();
    await fixture.whenStable();

    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(el.querySelector("#siteNav a"));

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await fixture.whenStable();

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);
  });

  it("marks the parent link current on detail routes", async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl("/organizations/some-id");
    await fixture.whenStable();
    const current = fixture.nativeElement.querySelector(
      "#siteNav [aria-current=page]",
    );

    expect(current?.textContent?.trim()).toBe("Organizations");
  });

  it("closes the menu when the link of the current page is clicked", async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl("/news");
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const toggle = el.querySelector<HTMLButtonElement>(
      "button[aria-label=Menu]",
    )!;

    toggle.click();
    await fixture.whenStable();
    el.querySelector<HTMLAnchorElement>('#siteNav a[href="/news"]')!.click();
    await fixture.whenStable();

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("gives each page its own title", async () => {
    const router = TestBed.inject(Router);
    TestBed.createComponent(App);

    await router.navigateByUrl("/tenders");
    expect(document.title).toBe("Fundings · Region Intelligence");

    await router.navigateByUrl("/countries/moldova");
    expect(document.title).toBe("Countries · Region Intelligence");
  });
});
