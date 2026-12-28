import { Component } from "@angular/core";

import { injectIsDesktop } from "@/app/core/layout/viewport";

@Component({
  selector: "rh-global-search",
  templateUrl: "./global-search.html",
  host: {
    class:
      "relative ml-auto min-w-30 max-w-[420px] flex-[1_1_320px] max-lg:static max-lg:max-w-none max-lg:min-w-0 max-lg:flex-[1_1_0]",
  },
})
export class GlobalSearch {
  protected readonly isDesktop = injectIsDesktop();
}
