import { BreakpointObserver } from "@angular/cdk/layout";
import { inject, type Signal } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { map } from "rxjs";

import {
  DESKTOP_QUERY,
  GRID_COLUMNS,
  TABLET_QUERY,
} from "./models/viewport.constants";

export function injectIsDesktop(): Signal<boolean> {
  const observer = inject(BreakpointObserver);

  return toSignal(
    observer.observe(DESKTOP_QUERY).pipe(map((state) => state.matches)),
    { initialValue: observer.isMatched(DESKTOP_QUERY) },
  );
}

export function injectGridColumns(): Signal<number> {
  const observer = inject(BreakpointObserver);
  const getColumnCount = (): number => {
    if (observer.isMatched(DESKTOP_QUERY)) {
      return GRID_COLUMNS.desktop;
    }

    return observer.isMatched(TABLET_QUERY)
      ? GRID_COLUMNS.tablet
      : GRID_COLUMNS.mobile;
  };

  return toSignal(
    observer
      .observe([TABLET_QUERY, DESKTOP_QUERY])
      .pipe(map(() => getColumnCount())),
    { initialValue: getColumnCount() },
  );
}
