import { ViewportScroller } from "@angular/common";
import {
  Component,
  ElementRef,
  computed,
  inject,
  viewChild,
} from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router, type Params } from "@angular/router";

import { SEARCH_QUERY_PARAM } from "@/app/core/layout/models/search.constants";
import { injectGridColumns } from "@/app/core/layout/viewport";
import { ListSkeleton } from "@/app/shared/list-skeleton/list-skeleton";
import { SORT_DIRECTION } from "@/app/shared/models/sort.constants";
import { VIEW_MODE } from "@/app/shared/models/view.constants";
import { Pagination } from "@/app/shared/pagination/pagination";
import { SortMenu } from "@/app/shared/sort-menu/sort-menu";
import { ToggleGroup } from "@/app/shared/toggle-group/toggle-group";

import { CountryGrid } from "./country-grid/country-grid";
import {
  getDefaultSortDirection,
  getRegionCounts,
  parseListState,
  searchCountries,
  sortCountries,
} from "./country-list-state";
import { CountryStore } from "./country-store";
import { CountryTable } from "./country-table/country-table";
import {
  DEFAULT_ROWS_PER_PAGE,
  ROWS_PER_PAGE_VALUES,
} from "./models/country-list.constants";
import { NO_COUNTRIES_MESSAGE } from "./models/country-store.constants";
import {
  COUNTRIES_SORT_OPTIONS,
  VIEW_OPTIONS,
} from "./models/country-view.constants";

import type { SortKey } from "./models/country-list.model";
import type { SelectOption } from "@/app/shared/models/select-option.model";
import type { ViewMode } from "@/app/shared/models/view.model";

@Component({
  selector: "rh-countries-page",
  imports: [
    CountryGrid,
    CountryTable,
    ListSkeleton,
    Pagination,
    SortMenu,
    ToggleGroup,
  ],
  templateUrl: "./countries.html",
  host: { "data-fill": "", class: "flex min-h-0 flex-col" },
})
export class CountriesPage {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly scroller = inject(ViewportScroller);
  private readonly scrollArea =
    viewChild<ElementRef<HTMLElement>>("scrollArea");

  protected readonly store = inject(CountryStore);
  protected readonly rowsPerPageValues = ROWS_PER_PAGE_VALUES;
  protected readonly viewMode = VIEW_MODE;
  protected readonly noCountriesMessage = NO_COUNTRIES_MESSAGE;
  protected readonly viewOptions = VIEW_OPTIONS;
  protected readonly sortOptions = COUNTRIES_SORT_OPTIONS;

  private readonly urlParams = toSignal(this.route.queryParams, {
    initialValue: this.route.snapshot.queryParams,
  });
  protected readonly listState = computed(() =>
    parseListState(this.urlParams()),
  );

  private readonly searchResults = computed(() =>
    searchCountries(this.store.countries(), this.listState().search),
  );
  private readonly regionCounts = computed(() =>
    getRegionCounts(this.store.countries(), this.searchResults()),
  );
  protected readonly regionOptions = computed<SelectOption<string | null>[]>(
    () => [
      { value: null, label: `All ${this.searchResults().length}` },
      ...this.regionCounts().map(({ slug, name, count }) => ({
        value: slug,
        label: `${name} ${count}`,
      })),
    ],
  );
  protected readonly filteredCountries = computed(() => {
    const { region } = this.listState();

    return sortCountries(
      this.searchResults().filter(
        (country) => region === null || country.region.slug === region,
      ),
      this.listState(),
    );
  });

  private readonly gridColumns = injectGridColumns();
  protected readonly itemsPerPage = computed(() =>
    this.listState().view === VIEW_MODE.grid
      ? this.listState().rowsPerPage * this.gridColumns()
      : this.listState().rowsPerPage,
  );
  protected readonly currentPage = computed(() =>
    Math.min(
      this.listState().page,
      Math.max(
        1,
        Math.ceil(this.filteredCountries().length / this.itemsPerPage()),
      ),
    ),
  );
  protected readonly pageCountries = computed(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage();

    return this.filteredCountries().slice(start, start + this.itemsPerPage());
  });

  constructor() {
    this.store.loadCountries();
  }

  protected selectRegion(region: string | null): void {
    this.updateUrlParams({ region, page: null });
  }

  protected selectView(view: ViewMode): void {
    this.updateUrlParams({
      view: view === VIEW_MODE.table ? null : view,
      page: null,
    });
  }

  protected toggleColumnSort(sort: SortKey): void {
    const { sort: current, direction } = this.listState();

    if (sort !== current) {
      this.selectSort(sort);
      return;
    }

    this.updateUrlParams({
      dir:
        direction === SORT_DIRECTION.ascending
          ? SORT_DIRECTION.descending
          : SORT_DIRECTION.ascending,
      page: null,
    });
  }

  protected selectSort(sort: SortKey): void {
    this.updateUrlParams({
      sort: sort === "name" ? null : sort,
      dir: sort === "name" ? null : getDefaultSortDirection(sort),
      page: null,
    });
  }

  protected selectRowsPerPage(rowsPerPage: number): void {
    this.updateUrlParams({
      size: rowsPerPage === DEFAULT_ROWS_PER_PAGE ? null : rowsPerPage,
      page: null,
    });
  }

  protected selectPage(page: number): void {
    this.updateUrlParams({ page: page === 1 ? null : page });
    this.scrollArea()?.nativeElement.scrollTo?.({ top: 0 });
    this.scroller.scrollToPosition([0, 0]);
  }

  protected clearFilters(): void {
    this.updateUrlParams({
      [SEARCH_QUERY_PARAM]: null,
      region: null,
      page: null,
    });
  }

  private updateUrlParams(queryParams: Params): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: "merge",
    });
  }
}
