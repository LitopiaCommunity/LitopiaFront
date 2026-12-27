import {
  booleanAttribute,
  Component,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { Media } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../archive-file';
import { typeset } from '../../french-text';
import { ImageErrorDirective } from '../archive-image/image-error.directive';
import { injectGalleryOpener } from '../gallery/open-gallery';
import { injectWantsOriginal } from './wants-original';

/**
 * The large picture that opens a fiche. The archive only has thumbnails of 420 px and originals of
 * several megabytes: the thumbnail comes first, and the original takes its place once it is loaded.
 * Only on a computer, and not for a visitor who saves his data.
 */
@Component({
  selector: 'app-banner-image',
  imports: [ImageErrorDirective],
  templateUrl: './banner-image.component.html',
  styleUrl: './banner-image.component.scss',
})
export class BannerImageComponent {
  /** The first image is the banner. A click on « Voir l’image » opens the viewer on all of them. */
  readonly media = input.required<readonly Media[]>();
  /** For a picture further down the page: it only loads when the visitor comes near it. */
  readonly lazy = input(false, { transform: booleanAttribute });

  readonly images = computed(() =>
    this.media().filter(({ kind }) => kind === 'image'),
  );
  readonly cover = computed(() => this.images().at(0));

  readonly wantsOriginal = injectWantsOriginal();
  readonly originalLoaded = linkedSignal({
    source: this.cover,
    computation: () => false,
  });
  /** The colour of the season stays, alone. */
  readonly failed = linkedSignal({
    source: this.cover,
    computation: () => false,
  });

  protected readonly archiveFile = injectArchiveFile();
  protected readonly open = injectGalleryOpener();
  protected readonly typeset = typeset;
}
