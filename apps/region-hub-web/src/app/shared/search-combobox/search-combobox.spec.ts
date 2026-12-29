import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { SearchCombobox } from "./search-combobox";
import { SearchComboboxOption } from "./search-combobox-option";

@Component({
  imports: [SearchCombobox, SearchComboboxOption],
  template: `<rh-search-combobox
    label="Fruit"
    placeholder="Search"
    [options]="options()"
    [matchCount]="3"
    [getOptionKey]="getOptionKey"
    [(searchText)]="searchText"
    (optionSelected)="selected.set($event.name)"
    (allMatchesSelected)="selected.set('all')"
  >
    <ng-template [rhComboboxOption]="options()" let-fruit>{{
      fruit.name
    }}</ng-template>
  </rh-search-combobox>`,
})
class Host {
  readonly options = signal([{ name: "Apple" }, { name: "Apricot" }]);
  readonly getOptionKey = (fruit: { name: string }) => fruit.name;
  readonly searchText = signal("");
  readonly selected = signal("");
}

describe("SearchCombobox", () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector(
      "input",
    ) as HTMLInputElement;
    input.value = "ap";
    input.dispatchEvent(new Event("input"));
    await fixture.whenStable();

    async function press(key: string) {
      input.dispatchEvent(new KeyboardEvent("keydown", { key }));
      await fixture.whenStable();
    }

    return { fixture, host: fixture.componentInstance, input, press };
  }

  it("keeps the row of an option that is still listed", async () => {
    const { host, fixture } = await setup();
    const getFirstRow = () =>
      fixture.nativeElement.querySelector("[role=option]") as Element;
    const row = getFirstRow();

    host.options.set([{ name: "Apple" }]);
    await fixture.whenStable();

    expect(getFirstRow()).toBe(row);
  });

  it("selects the option reached with the arrow keys", async () => {
    const { host, press } = await setup();

    await press("ArrowDown");
    await press("Enter");

    expect(host.selected()).toBe("Apricot");
  });

  it("wraps from the first option to the all matches row", async () => {
    const { host, press } = await setup();

    await press("ArrowUp");
    await press("Enter");

    expect(host.selected()).toBe("all");
  });

  it("closes on the first Escape and clears on the second", async () => {
    const { input, press } = await setup();

    await press("Escape");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(input.value).toBe("ap");

    await press("Escape");
    expect(input.value).toBe("");
  });
});
