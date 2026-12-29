import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { Table } from "./table";
import { TableCell } from "./table-cell";

import type { TableColumn } from "@/app/shared/models/table.model";

interface Fruit {
  name: string;
}

@Component({
  imports: [Table, TableCell],
  template: `<rh-table
    [columns]="columns"
    [rows]="rows"
    [getRowKey]="getRowKey"
    [sort]="'name'"
    direction="asc"
    (sortChange)="chosen.set($event)"
  >
    <ng-template rhTableCell="name" [rhTableCellRows]="rows" let-fruit>
      {{ fruit.name }}
    </ng-template>
  </rh-table>`,
})
class HostComponent {
  readonly columns: readonly TableColumn<"name">[] = [
    { key: "name", label: "Fruit" },
  ];
  readonly rows: readonly Fruit[] = [{ name: "Apple" }, { name: "Pear" }];
  readonly chosen = signal("");
  readonly getRowKey = (fruit: Fruit) => fruit.name;
}

describe("Table", () => {
  it("renders the given cells and reports the clicked column", async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector<HTMLButtonElement>("th button")!.click();

    expect(
      Array.from(element.querySelectorAll("td"), (cell) =>
        cell.textContent?.trim(),
      ),
    ).toEqual(["Apple", "Pear"]);
    expect(fixture.componentInstance.chosen()).toBe("name");
  });
});
