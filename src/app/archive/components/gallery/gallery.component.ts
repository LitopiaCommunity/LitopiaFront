import { Component, computed, input } from '@angular/core';
import { Media } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../archive-file';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { injectGalleryOpener } from './open-gallery';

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
  protected readonly open = injectGalleryOpener();

  /** The original is only a fallback: it can weigh several megabytes. */
  protected thumbOf({ kind, thumb, src }: Media): string | null {
    return kind === 'image' ? (thumb ?? src) : null;
  }
}
