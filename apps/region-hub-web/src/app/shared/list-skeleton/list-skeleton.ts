import { Component, computed, input } from "@angular/core";
import { NgxSkeletonLoaderComponent } from "ngx-skeleton-loader";

import {
  SKELETON_CHIP_COUNT,
  SKELETON_GRID_ITEMS_PER_ROW,
  SKELETON_THEMES,
} from "@/app/shared/models/list-skeleton.constants";
import { VIEW_MODE } from "@/app/shared/models/view.constants";

import { createPlaceholderKeys } from "./placeholder-keys";

import type { ViewMode } from "@/app/shared/models/view.model";

@Component({
  selector: "rh-list-skeleton",
  imports: [NgxSkeletonLoaderComponent],
  templateUrl: "./list-skeleton.html",
  host: { class: "block min-h-0 flex-1 overflow-hidden" },
})
export class ListSkeleton {
  readonly label = input.required<string>();
  readonly view = input<ViewMode>(VIEW_MODE.table);
  readonly rowCount = input(10);

  protected readonly viewMode = VIEW_MODE;
  protected readonly themes = SKELETON_THEMES;
  protected readonly chipPlaceholders =
    createPlaceholderKeys(SKELETON_CHIP_COUNT);
  protected readonly rowPlaceholders = computed(() =>
    createPlaceholderKeys(this.rowCount()),
  );
  protected readonly gridPlaceholders = computed(() =>
    createPlaceholderKeys(this.rowCount() * SKELETON_GRID_ITEMS_PER_ROW),
  );
}
