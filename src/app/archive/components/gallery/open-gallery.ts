import { inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { NavigationStart, Router } from '@angular/router';
import { filter, takeUntil } from 'rxjs';
import { Media } from '../../../apis/archive-api';
import { LiveMap } from '../../../map/live-map';
import type {
  GalleryViewerData,
  LaterMedia,
} from './gallery-viewer/gallery-viewer.component';

/**
 * For the click on a link to an original file: opens the viewer instead, which is only loaded then.
 * A click that asks for a new tab keeps its effect.
 */
export function injectGalleryOpener() {
  const dialog = inject(MatDialog);
  const router = inject(Router);
  const liveMap = inject(LiveMap);

  return async (
    event: MouseEvent,
    media: readonly Media[],
    index: number,
    later?: LaterMedia,
  ) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    // Forgotten by the event once the code is there
    const origin = event.currentTarget as Element | null;
    const address = router.url;
    const { GalleryViewerComponent } =
      await import('./gallery-viewer/gallery-viewer.component');
    const isOpen = dialog.openDialogs.some(
      ({ componentInstance }) =>
        componentInstance instanceof GalleryViewerComponent,
    );
    // A second click, or a page left before the code was there
    if (isOpen || router.url !== address) {
      return;
    }
    const viewer = dialog.open(GalleryViewerComponent, {
      data: { media, index, later, origin } satisfies GalleryViewerData,
      ariaLabel: 'Galerie',
      // Not on a button, that would light up under the mouse
      autoFocus: 'dialog',
      // It has its own way to come and go, and covers the whole window
      disableClose: true,
      hasBackdrop: false,
      enterAnimationDuration: 0,
      exitAnimationDuration: 0,
      width: '100vw',
      maxWidth: '100vw',
      height: '100dvh',
    });
    // Nobody sees the maps of the page any more
    viewer.beforeClosed().subscribe(liveMap.cover());
    // The search palette can open above it, and lead to another page
    router.events
      .pipe(
        filter((routed) => routed instanceof NavigationStart),
        takeUntil(viewer.afterClosed()),
      )
      .subscribe(() => viewer.close());
  };
}
