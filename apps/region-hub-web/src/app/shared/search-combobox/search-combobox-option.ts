import { Directive, TemplateRef, inject, input } from "@angular/core";

import type { SearchComboboxOptionContext } from "@/app/shared/models/search-combobox.model";

@Directive({ selector: "ng-template[rhComboboxOption]" })
export class SearchComboboxOption<T> {
  readonly rhComboboxOption = input.required<readonly T[]>();
  readonly template =
    inject<TemplateRef<SearchComboboxOptionContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: SearchComboboxOption<T>,
    _context: unknown,
  ): _context is SearchComboboxOptionContext<T> {
    return true;
  }
}
