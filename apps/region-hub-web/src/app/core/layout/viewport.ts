import { BreakpointObserver } from "@angular/cdk/layout";
import { inject, type Signal } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { map } from "rxjs";

const LG_QUERY = "(min-width: 64rem)";

export function injectIsDesktop(): Signal<boolean> {
  const observer = inject(BreakpointObserver);

  return toSignal(
    observer.observe(LG_QUERY).pipe(map((state) => state.matches)),
    { initialValue: observer.isMatched(LG_QUERY) },
  );
}
