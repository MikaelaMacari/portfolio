import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { map, type Observable } from "rxjs";

import { API_BASE_URL } from "@/app/core/models/api.constants";

import type { CollectionResponse } from "@/app/shared/models/api.model";
import type { Country } from "@repo/types";

@Injectable({ providedIn: "root" })
export class CountryService {
  private readonly http = inject(HttpClient);

  getCountries(): Observable<Country[]> {
    return this.http
      .get<CollectionResponse<Country>>(`${API_BASE_URL}/countries`)
      .pipe(map((response) => response.data));
  }
}
