import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  computed,
  contentChildren,
  input,
  output,
} from "@angular/core";
import { NgIcon, provideIcons } from "@ng-icons/core";
import { lucideArrowDown, lucideArrowUp } from "@ng-icons/lucide";

import { SORT_DIRECTION } from "@/app/shared/models/sort.constants";

import { TableCell } from "./table-cell";

import type { SortDirection } from "@/app/shared/models/sort.model";
import type { TableColumn } from "@/app/shared/models/table.model";

@Component({
  selector: "rh-table",
  imports: [NgIcon, NgTemplateOutlet],
  providers: [provideIcons({ lucideArrowDown, lucideArrowUp })],
  templateUrl: "./table.html",
  host: { class: "block" },
})
export class Table<T, K extends string> {
  readonly columns = input.required<readonly TableColumn<K>[]>();
  readonly rows = input.required<readonly T[]>();
  readonly getRowKey = input.required<(row: T) => string>();
  readonly sort = input.required<K>();
  readonly direction = input.required<SortDirection>();
  readonly sortChange = output<K>();

  protected readonly sortDirection = SORT_DIRECTION;

  private readonly cells = contentChildren<TableCell<T>>(TableCell);
  protected readonly cellTemplates = computed(
    () =>
      new Map(this.cells().map((cell) => [cell.columnKey(), cell.template])),
  );
}
