import { TestBed } from "@angular/core/testing";
import { Router, provideRouter } from "@angular/router";

import { App } from "@/app/app";
import { routes } from "@/app/app.routes";

describe("DefaultLayout", () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it("wraps routed pages with the navbar and a main outlet", async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl("/news");
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(
      el.querySelector("rh-default-layout rh-navbar header"),
    ).not.toBeNull();
    expect(
      el.querySelector("rh-default-layout main rh-news-page"),
    ).not.toBeNull();
  });
});
