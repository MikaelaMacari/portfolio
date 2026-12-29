import { Component, computed, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { NgIcon, provideIcons } from "@ng-icons/core";
import { lucideArrowRight } from "@ng-icons/lucide";
import { NgxSkeletonLoaderComponent } from "ngx-skeleton-loader";

import { COUNTRIES_PATH } from "@/app/core/layout/models/path.constants";
import { SEARCH_QUERY_PARAM } from "@/app/core/layout/models/search.constants";
import { CountryFlag } from "@/app/pages/countries/country-flag/country-flag";
import { getRegionCounts } from "@/app/pages/countries/country-list-state";
import { CountryStore } from "@/app/pages/countries/country-store";
import { NO_COUNTRIES_MESSAGE } from "@/app/pages/countries/models/country-store.constants";
import { createPlaceholderKeys } from "@/app/shared/list-skeleton/placeholder-keys";
import { SKELETON_THEMES } from "@/app/shared/models/list-skeleton.constants";
import { SearchCombobox } from "@/app/shared/search-combobox/search-combobox";
import { SearchComboboxOption } from "@/app/shared/search-combobox/search-combobox-option";

import {
  buildSuggestion,
  getNoMatchMessage,
  rankMatches,
} from "./country-suggestions";
import {
  LOADING_MESSAGE,
  LOAD_ERROR_MESSAGE,
  POPULAR_SKELETON_COUNT,
  SEARCH_LABEL,
  SEARCH_PLACEHOLDER,
  SUGGESTION_LIMIT,
} from "./models/home.constants";

import type { CountrySuggestion } from "./models/country-suggestion.model";

@Component({
  selector: "rh-home",
  imports: [
    CountryFlag,
    NgIcon,
    NgxSkeletonLoaderComponent,
    RouterLink,
    SearchCombobox,
    SearchComboboxOption,
  ],
  providers: [provideIcons({ lucideArrowRight })],
  templateUrl: "./home.html",
  host: { class: "block" },
})
export class Home {
  private readonly router = inject(Router);

  protected readonly store = inject(CountryStore);
  protected readonly countriesPath = COUNTRIES_PATH;
  protected readonly getSuggestionKey = ({ country }: CountrySuggestion) =>
    country.code;
  protected readonly searchLabel = SEARCH_LABEL;
  protected readonly searchPlaceholder = SEARCH_PLACEHOLDER;
  protected readonly loadingMessage = LOADING_MESSAGE;
  protected readonly loadErrorMessage = LOAD_ERROR_MESSAGE;
  protected readonly noCountriesMessage = NO_COUNTRIES_MESSAGE;
  protected readonly chipTheme = SKELETON_THEMES.chip;
  protected readonly skeletonChips = createPlaceholderKeys(
    POPULAR_SKELETON_COUNT,
  );

  protected readonly searchText = signal("");
  private readonly matches = computed(() =>
    rankMatches(this.store.countries(), this.searchText()),
  );
  protected readonly matchCount = computed(() => this.matches().length);
  protected readonly suggestions = computed(() =>
    this.matches()
      .slice(0, SUGGESTION_LIMIT)
      .map((country) => buildSuggestion(country, this.searchText())),
  );
  protected readonly searchMessage = computed(() => {
    switch (this.store.status()) {
      case "loaded":
        if (this.store.hasNoCountries()) {
          return NO_COUNTRIES_MESSAGE;
        }

        return this.matchCount() ? "" : getNoMatchMessage(this.searchText());
      case "error":
        return LOAD_ERROR_MESSAGE;
      default:
        return LOADING_MESSAGE;
    }
  });
  protected readonly popularCountries = computed(() =>
    this.store.countries().filter((country) => country.isPopular),
  );
  protected readonly regions = computed(() =>
    getRegionCounts(this.store.countries(), this.store.countries()),
  );

  constructor() {
    this.store.loadCountries();
  }

  protected openCountry({ country }: CountrySuggestion): void {
    void this.router.navigate([COUNTRIES_PATH, country.slug]);
  }

  protected openAllMatches(): void {
    void this.router.navigate([COUNTRIES_PATH], {
      queryParams: { [SEARCH_QUERY_PARAM]: this.searchText().trim() },
    });
  }
}
