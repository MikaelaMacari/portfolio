import { Component, computed, input, output } from "@angular/core";
import { NgIcon, provideIcons } from "@ng-icons/core";
import { lucideChevronLeft, lucideChevronRight } from "@ng-icons/lucide";

import { PAGE_GAP } from "@/app/shared/models/pagination.constants";
import { ToggleGroup } from "@/app/shared/toggle-group/toggle-group";

import type { PageItem } from "@/app/shared/models/pagination.model";

export function getVisiblePages(page: number, pageCount: number): number[] {
  const pages = [...new Set([1, page - 1, page, page + 1, pageCount])]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((first, second) => first - second);

  return pages.flatMap((value, index) =>
    value - (pages[index - 1] ?? value) > 1 ? [PAGE_GAP, value] : [value],
  );
}

@Component({
  selector: "rh-pagination",
  imports: [NgIcon, ToggleGroup],
  providers: [provideIcons({ lucideChevronLeft, lucideChevronRight })],
  templateUrl: "./pagination.html",
  host: {
    class:
      "grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-3 pt-3 text-muted tabular-nums md:flex md:justify-between md:gap-4",
  },
})
export class Pagination {
  readonly currentPage = input.required<number>();
  readonly rowsPerPage = input.required<number>();
  readonly rowsPerPageValues = input.required<readonly number[]>();
  readonly itemsPerPage = input.required<number>();
  readonly itemCount = input.required<number>();
  readonly currentPageChange = output<number>();
  readonly rowsPerPageChange = output<number>();

  protected readonly rowsPerPageOptions = computed(() =>
    this.rowsPerPageValues().map((value) => ({ value, label: String(value) })),
  );
  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.itemCount() / this.itemsPerPage())),
  );
  protected readonly firstItemNumber = computed(
    () => (this.currentPage() - 1) * this.itemsPerPage() + 1,
  );
  protected readonly lastItemNumber = computed(() =>
    Math.min(this.currentPage() * this.itemsPerPage(), this.itemCount()),
  );
  protected readonly pageItems = computed<PageItem[]>(() =>
    getVisiblePages(this.currentPage(), this.pageCount()).map(
      (page, position, pages) => ({
        page,
        key:
          page === PAGE_GAP
            ? `gap-before-${pages[position + 1]}`
            : `page-${page}`,
      }),
    ),
  );
}
