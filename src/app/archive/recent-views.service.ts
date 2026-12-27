import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';

/** The last fiches of a walk. A view weighs up to 160 KB. */
const MAX_VIEWS = 8;
/** In milliseconds: a tab that stays open reads the archive again. */
const MAX_AGE = 10 * 60 * 1000;

/**
 * The last views that were asked for. « Previous » finds its page at once, and so at the same height;
 * a view that was asked for in advance is there when the visitor clicks.
 */
@Injectable({ providedIn: 'root' })
export class RecentViews {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly views = new Map<
    string,
    { view$: Observable<unknown>; askedAt: number }
  >();

  /** `key` names the view among all those of the site: « season/s4 ». */
  get<View>(key: string, load: () => Observable<View>): Observable<View> {
    // The server would keep them for everybody, for ever
    if (!this.isBrowser) {
      return load();
    }
    const known = this.views.get(key);
    this.views.delete(key);
    const entry =
      known && Date.now() - known.askedAt < MAX_AGE
        ? known
        : // After an error, the next one who asks sends the request again
          { view$: load().pipe(shareReplay(1)), askedAt: Date.now() };
    this.views.set(key, entry);
    if (this.views.size > MAX_VIEWS) {
      const [oldest] = this.views.keys();
      this.views.delete(oldest);
    }
    return entry.view$ as Observable<View>;
  }
}
