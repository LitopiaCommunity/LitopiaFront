import { Component, computed, inject, input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Media } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../archive-file';
import type { GalleryViewerData } from './gallery-viewer/gallery-viewer.component';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';

/** The images and videos of a fiche. A click opens the viewer; without JavaScript, the original file. */
@Component({
  selector: 'app-gallery',
  imports: [ArchiveImageComponent],
  templateUrl: './gallery.component.html',
  styleUrl: './gallery.component.scss',
})
export class GalleryComponent {
  readonly media = input.required<readonly Media[]>();
  /** The mediaCount of a view that only gives the best ones: « 24 images sur 385 ». */
  readonly total = input(0);

  readonly shown = computed(() =>
    this.media().filter(({ kind }) => kind === 'image' || kind === 'video'),
  );

  protected readonly archiveFile = injectArchiveFile();
  private readonly dialog = inject(MatDialog);

  protected async open(event: MouseEvent, index: number) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    const { GalleryViewerComponent } =
      await import('./gallery-viewer/gallery-viewer.component');
    this.dialog.open(GalleryViewerComponent, {
      data: { media: this.shown(), index } satisfies GalleryViewerData,
      ariaLabel: 'Galerie',
      width: '100vw',
      maxWidth: '1200px',
      maxHeight: '100dvh',
    });
  }

  /** The original is only a fallback: it can weigh several megabytes. */
  protected thumbOf({ kind, thumb, src }: Media): string | null {
    return kind === 'image' ? (thumb ?? src) : null;
  }
}
