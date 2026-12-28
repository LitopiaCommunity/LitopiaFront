import { Component, computed, input, linkedSignal } from '@angular/core';
import { Media } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../archive-file';
import { typeset } from '../../french-text';
import { isFromScreen, screensLast } from '../../screen-pictures';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import {
  ScreenShelfComponent,
  ShelfPicture,
} from '../screen-shelf/screen-shelf.component';
import { injectUnfold } from '../unfold';
import { injectGalleryOpener } from './open-gallery';

/** Above this number, only the first ones are shown: two rows on a computer. */
const FOLD_FROM = 12;
const MAX_SHOWN = 8;
/** The same for the small ones. */
const FOLD_SCREENS_FROM = 20;
const MAX_SCREENS_SHOWN = 14;

/**
 * What a gallery shows, among the media of a fiche: neither the sounds nor the links. The pictures of a
 * screen, that it shows small, are the last ones.
 */
export function galleryMedia(media: readonly Media[]): Media[] {
  return screensLast(
    media.filter(({ kind }) => kind === 'image' || kind === 'video'),
  );
}

/** The images and videos of a fiche. A click opens the viewer; without JavaScript, the original file. */
@Component({
  selector: 'app-gallery',
  imports: [ArchiveImageComponent, ScreenShelfComponent],
  templateUrl: './gallery.component.html',
  styleUrl: './gallery.component.scss',
})
export class GalleryComponent {
  readonly media = input.required<readonly Media[]>();
  /** The mediaCount of a view that only gives the best ones: « 24 images sur 385 ». */
  readonly total = input(0);

  /** The first ones that the page already shows above: only the viewer keeps them. */
  readonly skip = input(0);

  readonly shown = computed(() => galleryMedia(this.media()));
  private readonly rest = computed(() => this.shown().slice(this.skip()));
  readonly listed = computed(() =>
    this.rest().filter((item) => !isFromScreen(item)),
  );
  /** Those of a screen, small and together after the others. */
  readonly screens = computed(() =>
    this.rest()
      .filter((item) => isFromScreen(item))
      .map((image): ShelfPicture => ({
        image,
        alt: image.caption ?? 'Image sans légende',
        ratio: null,
      })),
  );

  // Another fiche starts again folded
  readonly expanded = linkedSignal({
    source: this.media,
    computation: () => false,
  });
  protected readonly maxShown = computed(() =>
    this.expanded() || this.listed().length <= FOLD_FROM ? Infinity : MAX_SHOWN,
  );
  protected readonly maxScreensShown = computed(() =>
    this.expanded() || this.screens().length <= FOLD_SCREENS_FROM
      ? Infinity
      : MAX_SCREENS_SHOWN,
  );
  readonly isFolded = computed(
    () => this.maxShown() < Infinity || this.maxScreensShown() < Infinity,
  );

  protected readonly archiveFile = injectArchiveFile();
  protected readonly open = injectGalleryOpener();
  protected readonly unfold = injectUnfold();
  protected readonly typeset = typeset;

  /** The original is only a fallback: it can weigh several megabytes. */
  protected thumbOf({ kind, thumb, src }: Media): string | null {
    return kind === 'image' ? (thumb ?? src) : null;
  }
}
