import {
  Component,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from "@angular/router";
import { NgIcon, provideIcons } from "@ng-icons/core";
import { lucideMenu, lucideX } from "@ng-icons/lucide";
import { filter } from "rxjs";

import { GlobalSearch } from "@/app/core/layout/global-search/global-search";
import { NAV_LINKS } from "@/app/core/layout/models/nav-link.constants";
import { injectIsDesktop } from "@/app/core/layout/viewport";

@Component({
  selector: "rh-navbar",
  imports: [RouterLink, RouterLinkActive, GlobalSearch, NgIcon],
  providers: [provideIcons({ lucideMenu, lucideX })],
  templateUrl: "./navbar.html",
  host: { class: "contents" },
})
export class Navbar {
  private readonly navElement =
    viewChild.required<ElementRef<HTMLElement>>("navElement");

  protected readonly isDesktop = injectIsDesktop();
  protected readonly links = NAV_LINKS;
  protected readonly isHydrated = signal(false);

  constructor() {
    afterNextRender(() => this.isHydrated.set(true));

    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.closeMenu());
  }

  protected closeMenu(): void {
    const menu = this.navElement().nativeElement;

    if (menu.hasAttribute("popover")) {
      menu.hidePopover?.();
    }
  }
}
