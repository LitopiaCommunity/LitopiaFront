import { inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Media } from '../../../apis/archive-api';
import type { GalleryViewerData } from './gallery-viewer/gallery-viewer.component';

/**
 * For the click on a link to an original file: opens the viewer instead, which is only loaded then.
 * A click that asks for a new tab keeps its effect.
 */
export function injectGalleryOpener() {
  const dialog = inject(MatDialog);

  return async (event: MouseEvent, media: readonly Media[], index: number) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    const { GalleryViewerComponent } =
      await import('./gallery-viewer/gallery-viewer.component');
    dialog.open(GalleryViewerComponent, {
      data: { media, index } satisfies GalleryViewerData,
      ariaLabel: 'Galerie',
      width: '100vw',
      maxWidth: '1200px',
      maxHeight: '100dvh',
    });
  };
}
