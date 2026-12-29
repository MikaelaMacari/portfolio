import {
  Component,
  ElementRef,
  computed,
  inject,
  linkedSignal,
  viewChild,
} from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router, type ActivatedRoute } from "@angular/router";
import { NgIcon, provideIcons } from "@ng-icons/core";
import { lucideSearch, lucideX } from "@ng-icons/lucide";
import { filter, map } from "rxjs";

import {
  DEFAULT_SEARCH,
  SEARCH_BAR_HIDDEN_DATA_KEY,
} from "@/app/core/layout/models/search.constants";

import type { SearchConfig } from "@/app/core/layout/models/search.model";

@Component({
  selector: "rh-global-search",
  imports: [NgIcon],
  providers: [provideIcons({ lucideSearch, lucideX })],
  templateUrl: "./global-search.html",
  host: {
    "[class.invisible]": "isSearchBarHidden()",
    "[class.max-md:hidden]": "isSearchBarHidden()",
    class:
      "relative ml-auto min-w-30 max-w-[420px] flex-[1_1_320px] max-lg:static max-lg:max-w-none max-lg:min-w-0 max-lg:flex-[1_1_0] max-md:order-last max-md:flex-[0_0_100%]",
  },
})
export class GlobalSearch {
  private readonly router = inject(Router);
  private readonly searchInput =
    viewChild.required<ElementRef<HTMLInputElement>>("searchInput");
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly isSearchBarHidden = computed<boolean>(() => {
    this.currentUrl();

    return (
      this.getActiveRoute().snapshot.data[SEARCH_BAR_HIDDEN_DATA_KEY] ?? false
    );
  });
  protected readonly config = computed<SearchConfig>(() => {
    this.currentUrl();

    return this.getActiveRoute().snapshot.data["search"] ?? DEFAULT_SEARCH;
  });
  protected readonly searchText = linkedSignal<string, string>({
    source: this.currentUrl,
    computation: () => {
      const { queryParam } = this.config();

      return queryParam
        ? (this.getActiveRoute().snapshot.queryParams[queryParam] ?? "")
        : "";
    },
  });

  protected onSearchInput(event: Event): void {
    this.updateSearchText((event.target as HTMLInputElement).value);
  }

  protected clearSearch(): void {
    this.updateSearchText("");
    this.searchInput().nativeElement.focus();
  }

  private getActiveRoute(): ActivatedRoute {
    let route = this.router.routerState.root;

    while (route.firstChild) {
      route = route.firstChild;
    }

    return route;
  }

  private updateSearchText(value: string): void {
    const hadSearchText = this.searchText() !== "";
    const { queryParam } = this.config();
    this.searchText.set(value);

    if (!queryParam) {
      return;
    }

    void this.router.navigate([], {
      relativeTo: this.getActiveRoute(),
      queryParams: { [queryParam]: value || null, page: null },
      queryParamsHandling: "merge",
      replaceUrl: hadSearchText,
    });
  }
}
