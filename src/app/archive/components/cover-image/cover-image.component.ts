import { Component, computed, input } from '@angular/core';
import { Media } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../archive-file';
import { coveringSizes } from '../../archive-picture';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { injectGalleryOpener } from '../gallery/open-gallery';

/** One image of a fiche: the first one of its media, or another. A click opens the viewer on all of them. */
@Component({
  selector: 'app-cover-image',
  imports: [ArchiveImageComponent],
  templateUrl: './cover-image.component.html',
  styleUrl: './cover-image.component.scss',
})
export class CoverImageComponent {
  readonly media = input.required<readonly Media[]>();
  /** The name of the fiche: said when there is no image, or no caption. */
  readonly name = input.required<string>();

  readonly index = input(0);
  /** The width of this frame on the page: by default, the one of the column of facts of a fiche. */
  readonly sizes = input('(max-width: 750px) 100vw, 320px');

  readonly images = computed(() =>
    this.media().filter(({ kind }) => kind === 'image'),
  );
  readonly cover = computed(() => this.images().at(this.index()));
  protected readonly drawnSizes = computed(() =>
    coveringSizes(this.cover() ?? { thumb: null }, this.sizes()),
  );

  protected readonly archiveFile = injectArchiveFile();
  protected readonly open = injectGalleryOpener();
}
