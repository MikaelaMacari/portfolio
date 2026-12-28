import { Component, input } from "@angular/core";
import { RouterLink } from "@angular/router";

import { CountryFlag } from "@/app/pages/countries/country-flag/country-flag";

import type { Country } from "@repo/types";

@Component({
  selector: "rh-country-grid",
  imports: [CountryFlag, RouterLink],
  template: `<ul
    class="grid grid-cols-2 gap-x-4 gap-y-0.5 md:grid-cols-3 lg:grid-cols-4"
  >
    @for (country of countries(); track country.code) {
      <li>
        <a
          [routerLink]="['/countries', country.slug]"
          class="flex min-h-12 items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-ink-3 focus-visible:outline-2 focus-visible:outline-teal max-md:gap-2 max-md:px-1 max-md:text-sm"
        >
          <rh-country-flag [url]="country.flagUrl" />
          {{ country.name }}
        </a>
      </li>
    }
  </ul>`,
  host: { class: "block" },
})
export class CountryGrid {
  readonly countries = input.required<readonly Country[]>();
}
