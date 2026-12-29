import { Component, computed, input, output } from "@angular/core";

import {
  TOGGLE_BUTTON_CLASSES,
  TOGGLE_GROUP_CLASSES,
} from "@/app/shared/models/toggle-group.constants";

import type {
  SelectOption,
  SelectValue,
} from "@/app/shared/models/select-option.model";
import type { ToggleAppearance } from "@/app/shared/models/toggle-group.model";

@Component({
  selector: "rh-toggle-group",
  template: `@for (option of options(); track option.value) {
    <button
      type="button"
      [class]="buttonClasses()"
      [attr.aria-pressed]="option.value === selected()"
      (click)="selectedChange.emit(option.value)"
    >
      {{ option.label }}
    </button>
  }`,
  host: {
    role: "group",
    "[attr.aria-label]": "ariaLabel()",
    "[class]": "groupClasses()",
  },
})
export class ToggleGroup<T extends SelectValue> {
  readonly ariaLabel = input.required<string>();
  readonly options = input.required<readonly SelectOption<T>[]>();
  readonly selected = input.required<T>();
  readonly appearance = input<ToggleAppearance>("tab");
  readonly selectedChange = output<T>();

  protected readonly buttonClasses = computed(
    () => TOGGLE_BUTTON_CLASSES[this.appearance()],
  );
  protected readonly groupClasses = computed(
    () => TOGGLE_GROUP_CLASSES[this.appearance()],
  );
}
