import { computed, inject } from "@angular/core";
import { tapResponse } from "@ngrx/operators";
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from "@ngrx/signals";
import { rxMethod } from "@ngrx/signals/rxjs-interop";
import { exhaustMap, filter, pipe, tap } from "rxjs";

import { CountryService } from "./country-service";
import { INITIAL_COUNTRY_STATE } from "./models/country-store.constants";

export const CountryStore = signalStore(
  { providedIn: "root" },
  withState(INITIAL_COUNTRY_STATE),
  withComputed(({ countries, status }) => ({
    hasNoCountries: computed(
      () => status() === "loaded" && countries().length === 0,
    ),
  })),
  withMethods((store, countryService = inject(CountryService)) => ({
    loadCountries: rxMethod<void>(
      pipe(
        filter(() => store.status() !== "loaded"),
        tap(() => patchState(store, { status: "loading" })),
        exhaustMap(() =>
          countryService.getCountries().pipe(
            tapResponse({
              next: (countries) =>
                patchState(store, { countries, status: "loaded" }),
              error: () => patchState(store, { status: "error" }),
            }),
          ),
        ),
      ),
    ),
  })),
);
