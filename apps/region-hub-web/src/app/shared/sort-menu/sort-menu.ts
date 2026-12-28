import { CdkMenu, CdkMenuItemRadio, CdkMenuTrigger } from "@angular/cdk/menu";
import { Component, computed, input, output } from "@angular/core";
import { NgIcon, provideIcons } from "@ng-icons/core";
import { lucideCheck, lucideChevronDown } from "@ng-icons/lucide";

import type {
  SelectOption,
  SelectValue,
} from "@/app/shared/models/select-option.model";

@Component({
  selector: "rh-sort-menu",
  imports: [CdkMenu, CdkMenuItemRadio, CdkMenuTrigger, NgIcon],
  providers: [provideIcons({ lucideCheck, lucideChevronDown })],
  templateUrl: "./sort-menu.html",
  host: { class: "block min-w-0" },
})
export class SortMenu<T extends SelectValue> {
  readonly options = input.required<readonly SelectOption<T>[]>();
  readonly selected = input.required<T>();
  readonly selectedChange = output<T>();

  protected readonly selectedLabel = computed(
    () =>
      this.options().find((option) => option.value === this.selected())
        ?.label ?? "",
  );
}
