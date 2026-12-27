import { inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { NavigationStart, Router } from '@angular/router';
import { filter, takeUntil } from 'rxjs';
import { Media } from '../../../apis/archive-api';
import type { GalleryViewerData } from './gallery-viewer/gallery-viewer.component';

/**
 * For the click on a link to an original file: opens the viewer instead, which is only loaded then.
 * A click that asks for a new tab keeps its effect.
 */
export function injectGalleryOpener() {
  const dialog = inject(MatDialog);
  const router = inject(Router);

  return async (event: MouseEvent, media: readonly Media[], index: number) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    const { GalleryViewerComponent } =
      await import('./gallery-viewer/gallery-viewer.component');
    const viewer = dialog.open(GalleryViewerComponent, {
      data: { media, index } satisfies GalleryViewerData,
      ariaLabel: 'Galerie',
      width: '100vw',
      maxWidth: '1200px',
      maxHeight: '100dvh',
    });
    // The search palette can open above it, and lead to another page
    router.events
      .pipe(
        filter((routed) => routed instanceof NavigationStart),
        takeUntil(viewer.afterClosed()),
      )
      .subscribe(() => viewer.close());
  };
}
