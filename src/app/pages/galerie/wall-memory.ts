import { ViewportRuler } from '@angular/cdk/scrolling';
import { Location } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router } from '@angular/router';

/** The wall, as the visitor leaves it. */
export interface WallState {
  /** The seasons that he has unfolded, and how many portions of each are there. */
  portions: Record<string, number>;
  /** In pixels, from the top of the page. */
  top: number;
}

/** Kept with the page in the history. */
interface KeptState {
  wall?: WallState;
}

/**
 * The wall is much longer once its seasons are unfolded: without them, « Précédent » would lead elsewhere.
 * It is kept in the history, so that a fiche that is loaded again still leads back to it.
 *
 * To be provided by the page.
 */
@Injectable()
export class WallMemory {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly ruler = inject(ViewportRuler);

  /** What to build again. Null for a visitor who does not come back. Read now: this navigation ends soon. */
  readonly kept =
    this.router.currentNavigation()?.trigger === 'popstate'
      ? (this.state()?.wall ?? null)
      : null;

  /** To call where the page is created. */
  keepOnLeave(portionsOf: () => WallState['portions']) {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      // With « Précédent », the history is already on the other page
      if (
        event instanceof NavigationStart &&
        event.navigationTrigger === 'imperative' &&
        pageOf(event.url) !== pageOf(this.router.url)
      ) {
        const wall: WallState = {
          portions: portionsOf(),
          // Right even under the viewer, that holds the page still
          top: this.ruler.getViewportScrollPosition().top,
        };
        this.location.replaceState(this.location.path(true), '', {
          ...this.state(),
          wall,
        });
      }
    });
  }

  private state(): KeptState | null {
    return this.location.getState() as KeptState | null;
  }
}

function pageOf(url: string): string {
  return url.split(/[?#]/)[0];
}
