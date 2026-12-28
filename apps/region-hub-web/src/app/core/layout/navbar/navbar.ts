import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  linkedSignal,
  viewChild,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from "@angular/router";
import { filter } from "rxjs";

import { GlobalSearch } from "@/app/core/layout/global-search/global-search";
import { injectIsDesktop } from "@/app/core/layout/viewport";

interface NavLink {
  label: string;
  path: string;
}

@Component({
  selector: "rh-navbar",
  imports: [RouterLink, RouterLinkActive, GlobalSearch],
  templateUrl: "./navbar.html",
  host: {
    class: "contents",
    "(document:keydown.escape)": "onEscape()",
    "(document:click)": "onDocumentClick($event)",
  },
})
export class Navbar {
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly bar = viewChild.required<ElementRef<HTMLElement>>("bar");
  private readonly nav = viewChild.required<ElementRef<HTMLElement>>("nav");
  private readonly toggle =
    viewChild.required<ElementRef<HTMLButtonElement>>("toggle");

  protected readonly isDesktop = injectIsDesktop();
  protected readonly isMenuOpen = linkedSignal({
    source: this.isDesktop,
    computation: () => false,
  });

  protected readonly links: readonly NavLink[] = [
    { label: "Countries", path: "/countries" },
    { label: "Organizations", path: "/organizations" },
    { label: "Fundings", path: "/tenders" },
    { label: "News", path: "/news" },
  ];

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.isMenuOpen.set(false));
  }

  protected toggleMenu(): void {
    if (this.isMenuOpen()) {
      this.isMenuOpen.set(false);
      return;
    }

    this.isMenuOpen.set(true);
    afterNextRender(
      () => this.nav().nativeElement.querySelector("a")?.focus(),
      { injector: this.injector },
    );
  }

  protected closeMenu(): void {
    this.isMenuOpen.set(false);
  }

  protected onEscape(): void {
    if (!this.isMenuOpen()) {
      return;
    }
    this.isMenuOpen.set(false);
    this.toggle().nativeElement.focus();
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (
      this.isMenuOpen() &&
      !this.bar().nativeElement.contains(event.target as Node)
    ) {
      this.isMenuOpen.set(false);
    }
  }
}
