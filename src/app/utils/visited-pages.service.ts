import { Location } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Event, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

/**
 * The pages opened since the visitor arrived on the site, in the order of the browser's history.
 * They tell whether « Retour » can go back without leaving the site.
 */
@Injectable({ providedIn: 'root' })
export class VisitedPages {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private urls: string[] = [];

  constructor() {
    this.router.events
      .pipe(filter((event: Event) => event instanceof NavigationEnd))
      .subscribe(({ urlAfterRedirects }) => this.remember(urlAfterRedirects));
  }

  /** Goes back to the previous page. False if the visitor arrived on this one. */
  goBack(): boolean {
    const [current, ...earlier] = this.urls.map(pageOf).reverse();
    const previous = earlier.findIndex((page) => page !== current);
    if (previous < 0) {
      return false;
    }
    this.location.historyGo(-(previous + 1));
    return true;
  }

  private remember(url: string) {
    const navigation = this.router.currentNavigation();
    const visitedAt = this.urls.lastIndexOf(url);
    if (navigation?.trigger === 'popstate' && visitedAt >= 0) {
      this.urls = this.urls.slice(0, visitedAt + 1);
    } else if (navigation?.extras.replaceUrl) {
      this.urls = [...this.urls.slice(0, -1), url];
    } else {
      this.urls = [...this.urls, url];
    }
  }
}

/** Without the anchor nor the parameters: they lead elsewhere in the same page. */
function pageOf(url: string): string {
  return url.split(/[?#]/)[0];
}
