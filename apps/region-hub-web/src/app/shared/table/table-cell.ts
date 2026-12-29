import { Directive, TemplateRef, inject, input } from "@angular/core";

import type { TableCellContext } from "@/app/shared/models/table.model";

@Directive({ selector: "ng-template[rhTableCell]" })
export class TableCell<T> {
  readonly columnKey = input.required<string>({ alias: "rhTableCell" });
  readonly rows = input.required<readonly T[]>({ alias: "rhTableCellRows" });
  readonly template = inject<TemplateRef<TableCellContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(
    _cell: TableCell<T>,
    context: unknown,
  ): context is TableCellContext<T> {
    return context !== null;
  }
}
