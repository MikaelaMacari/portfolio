import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";

@Component({
  selector: "rh-country-page",
  imports: [RouterLink],
  template: `<h1 class="text-3xl">Country details</h1>
    <p class="py-4 text-paper-dim">This page is coming.</p>
    <a routerLink="/countries" class="text-teal underline underline-offset-3"
      >Back to countries</a
    >`,
})
export class CountryPage {}
