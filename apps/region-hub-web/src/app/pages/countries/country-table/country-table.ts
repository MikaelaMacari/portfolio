import { Component, input, output } from "@angular/core";
import { RouterLink } from "@angular/router";

import { CountryFlag } from "@/app/pages/countries/country-flag/country-flag";
import {
  COMPACT_FORMAT,
  COUNTRY_COLUMNS,
  NUMBER_FORMAT,
} from "@/app/pages/countries/models/country-view.constants";
import { Table } from "@/app/shared/table/table";
import { TableCell } from "@/app/shared/table/table-cell";

import type { SortKey } from "@/app/pages/countries/models/country-list.model";
import type { SortDirection } from "@/app/shared/models/sort.model";
import type { Country } from "@repo/types";

@Component({
  selector: "rh-country-table",
  imports: [CountryFlag, RouterLink, Table, TableCell],
  templateUrl: "./country-table.html",
  host: { class: "block" },
})
export class CountryTable {
  readonly countries = input.required<readonly Country[]>();
  readonly sort = input.required<SortKey>();
  readonly direction = input.required<SortDirection>();
  readonly sortChange = output<SortKey>();

  protected readonly columns = COUNTRY_COLUMNS;
  protected readonly getCountryCode = (country: Country) => country.code;

  protected getSubtitle(country: Country): string {
    const values: Partial<Record<SortKey, string | null>> = {
      region: country.region.name,
      income: country.incomeLevel,
    };
    const value =
      this.sort() in values ? values[this.sort()] : country.capitalCity;

    return value ?? "No data";
  }

  protected formatNumber(value: number): string {
    return NUMBER_FORMAT.format(value);
  }

  protected formatCompactNumber(value: number): string {
    return COMPACT_FORMAT.format(value);
  }
}
