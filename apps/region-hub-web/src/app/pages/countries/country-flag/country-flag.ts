import { Component, input, linkedSignal } from "@angular/core";
import { NgxSkeletonLoaderComponent } from "ngx-skeleton-loader";

import { SKELETON_THEMES } from "@/app/shared/models/list-skeleton.constants";

@Component({
  selector: "rh-country-flag",
  imports: [NgxSkeletonLoaderComponent],
  template: `@if (url() && !hasFailed()) {
      @if (!isLoaded()) {
        <span class="flex leading-[0] [grid-area:1/1]" aria-hidden="true">
          <ngx-skeleton-loader animation="pulse" [theme]="placeholderTheme" />
        </span>
      }
      <img
        [src]="url()"
        alt=""
        loading="lazy"
        class="max-h-5 max-w-7 rounded-[2px] ring-1 ring-line-strong [grid-area:1/1]"
        [class.opacity-0]="!isLoaded()"
        (load)="isLoaded.set(true)"
        (error)="hasFailed.set(true)"
      />
    } @else {
      <span class="size-full rounded-[2px] bg-ink-3"></span>
    }`,
  host: { class: "grid h-5 w-7 shrink-0 place-items-center" },
})
export class CountryFlag {
  readonly url = input.required<string | null>();

  protected readonly placeholderTheme = SKELETON_THEMES.icon;
  protected readonly isLoaded = linkedSignal({
    source: this.url,
    computation: () => false,
  });
  protected readonly hasFailed = linkedSignal({
    source: this.url,
    computation: () => false,
  });
}
