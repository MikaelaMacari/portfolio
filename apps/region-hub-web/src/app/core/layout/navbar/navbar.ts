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
  protected readonly menuOpen = linkedSignal({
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
      .subscribe(() => this.menuOpen.set(false));
  }

  protected toggleMenu(): void {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
      return;
    }

    this.menuOpen.set(true);
    afterNextRender(
      () => this.nav().nativeElement.querySelector("a")?.focus(),
      { injector: this.injector },
    );
  }

  protected onEscape(): void {
    if (!this.menuOpen()) {
      return;
    }
    this.menuOpen.set(false);
    this.toggle().nativeElement.focus();
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (
      this.menuOpen() &&
      !this.bar().nativeElement.contains(event.target as Node)
    ) {
      this.menuOpen.set(false);
    }
  }
}
