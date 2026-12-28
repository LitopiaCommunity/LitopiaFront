import { Component, computed, input } from '@angular/core';
import { Media } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../archive-file';
import { typeset } from '../../french-text';
import { sizeOf } from '../../screen-pictures';
import { galleryMedia } from '../gallery/gallery.component';
import { injectGalleryOpener } from '../gallery/open-gallery';

/** With fewer pictures, there is nothing to open. */
const MIN_FAN = 4;
/** More would be too narrow, side by side. */
const MAX_FAN = 7;

/** How many pictures of a gallery open it as a fan; 0 when it is too small for one. */
export function fanSizeOf(imageCount: number): number {
  return imageCount < MIN_FAN ? 0 : Math.min(MAX_FAN, imageCount);
}

/** The same for a gallery, whose strips and pictures of a screen stay out of it. */
export function galleryFanSize(media: readonly Media[]): number {
  return fanSizeOf(
    galleryMedia(media).filter((item) => sizeOf(item) === 'large').length,
  );
}

/**
 * The first pictures of a gallery, standing side by side like books: the one under the mouse, or that has
 * the focus, opens. On a phone, a band that slides under the finger. A click shows them in large.
 */
@Component({
  selector: 'app-picture-fan',
  templateUrl: './picture-fan.component.html',
  styleUrl: './picture-fan.component.scss',
})
export class PictureFanComponent {
  /** Those of the gallery, whole: the viewer goes on after the ones of the fan. */
  readonly media = input.required<readonly Media[]>();
  readonly count = input(MAX_FAN);

  readonly all = computed(() => galleryMedia(this.media()));
  readonly shown = computed(() => this.all().slice(0, this.count()));

  protected readonly archiveFile = injectArchiveFile();
  protected readonly open = injectGalleryOpener();
  protected readonly typeset = typeset;
}
