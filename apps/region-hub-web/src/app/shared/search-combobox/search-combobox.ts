import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  computed,
  contentChild,
  input,
  linkedSignal,
  model,
  output,
  signal,
} from "@angular/core";
import { NgIcon, provideIcons } from "@ng-icons/core";
import { lucideSearch, lucideX } from "@ng-icons/lucide";

import { SearchComboboxOption } from "./search-combobox-option";

let comboboxCount = 0;

@Component({
  selector: "rh-search-combobox",
  imports: [NgIcon, NgTemplateOutlet],
  providers: [provideIcons({ lucideSearch, lucideX })],
  templateUrl: "./search-combobox.html",
  host: { class: "relative block text-left" },
})
export class SearchCombobox<T> {
  readonly label = input.required<string>();
  readonly placeholder = input.required<string>();
  readonly options = input.required<readonly T[]>();
  readonly matchCount = input.required<number>();
  readonly getOptionKey = input.required<(option: T) => string>();
  readonly message = input("");
  readonly searchText = model("");
  readonly optionSelected = output<T>();
  readonly allMatchesSelected = output<void>();

  protected readonly optionTemplate =
    contentChild.required<SearchComboboxOption<T>>(SearchComboboxOption);
  protected readonly listboxId = `rh-combobox-${++comboboxCount}`;

  private readonly isOpen = signal(false);
  protected readonly isExpanded = computed(
    () => this.isOpen() && this.searchText().trim() !== "",
  );
  protected readonly hasMoreMatches = computed(
    () => this.matchCount() > this.options().length,
  );
  private readonly optionCount = computed(
    () => this.options().length + Number(this.hasMoreMatches()),
  );
  protected readonly activeIndex = linkedSignal({
    source: this.options,
    computation: () => 0,
  });

  protected open(): void {
    this.isOpen.set(true);
  }

  protected close(): void {
    this.isOpen.set(false);
  }

  protected onSearchInput(event: Event): void {
    this.searchText.set((event.target as HTMLInputElement).value);
    this.open();
  }

  protected clearSearch(input: HTMLInputElement): void {
    this.searchText.set("");
    input.focus();
  }

  protected moveActiveOption(event: Event, step: number): void {
    event.preventDefault();

    if (!this.isExpanded()) {
      this.open();
      return;
    }

    const count = this.optionCount();

    if (count) {
      this.activeIndex.update((index) => (index + step + count) % count);
    }
  }

  protected selectActiveOption(): void {
    if (this.isExpanded() && this.optionCount()) {
      this.selectOption(this.activeIndex());
    }
  }

  protected selectOption(index: number): void {
    this.close();

    if (index < this.options().length) {
      this.optionSelected.emit(this.options()[index]!);
    } else {
      this.allMatchesSelected.emit();
    }
  }

  protected closeOrClearSearch(event: Event): void {
    event.preventDefault();

    if (this.isExpanded()) {
      this.close();
    } else {
      this.searchText.set("");
    }
  }
}
