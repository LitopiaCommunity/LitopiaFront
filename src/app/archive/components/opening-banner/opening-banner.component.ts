import { Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheRef, Media } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../archive-file';
import { fichePath } from '../../fiche-path';
import { typeset } from '../../french-text';
import { ImageErrorDirective } from '../archive-image/image-error.directive';
import { BannerImageComponent } from '../banner-image/banner-image.component';
import { injectWantsOriginal } from '../banner-image/wants-original';
import { galleryMedia } from '../gallery/gallery.component';
import { injectGalleryOpener } from '../gallery/open-gallery';
import { fillsWindow } from './fills-window';

/**
 * The top of a fiche, whatever its picture is worth. A large screenshot takes the whole window. A small one,
 * a logo or a map hangs in a wooden frame, in front of itself, blurred. Without any, the picture of another
 * fiche hangs there, with its name; and without that one either, there is a night sky of the colour of the
 * season.
 *
 * To put in the `ficheBanner` of the layout. When `isFramed`, the page leaves room beside the title: see
 * _room.scss.
 */
@Component({
  selector: 'app-opening-banner',
  imports: [BannerImageComponent, ImageErrorDirective, RouterLink],
  templateUrl: './opening-banner.component.html',
  styleUrl: './opening-banner.component.scss',
  host: { '[class.sky]': '!isLarge() && !framed()' },
})
export class OpeningBannerComponent {
  /** The picture of the fiche. */
  readonly picture = input<Media | null>();
  /** All the media of the fiche, for the viewer. */
  readonly media = input<readonly Media[]>([]);
  /** The name of the fiche: said when the picture has no caption. */
  readonly name = input.required<string>();
  /** In the place of the picture: a fiche that has one, a click leads to it. */
  readonly fiche = input<FicheRef | null>();

  readonly viewed = computed(() => galleryMedia(this.media()));
  readonly isLarge = computed(() => {
    const picture = this.picture();
    return !!picture && fillsWindow(picture);
  });
  /** The picture that opens the page, then the others. */
  readonly largeFirst = computed(() => {
    const picture = this.picture();
    return picture
      ? [picture, ...this.media().filter((item) => item !== picture)]
      : [];
  });
  /** The thumbnail in the frame. */
  readonly thumb = computed(() => {
    const picture = this.picture();
    return picture
      ? (picture.thumb ?? picture.src)
      : (this.fiche()?.thumb ?? null);
  });
  readonly failed = linkedSignal({
    source: this.thumb,
    computation: () => false,
  });
  readonly framed = computed(() => (this.failed() ? null : this.thumb()));

  readonly wantsOriginal = injectWantsOriginal();
  readonly originalLoaded = linkedSignal({
    source: this.thumb,
    computation: () => false,
  });

  protected readonly archiveFile = injectArchiveFile();
  protected readonly open = injectGalleryOpener();
  protected readonly typeset = typeset;

  protected pathOf({ type, slug }: FicheRef): string {
    return fichePath(type, slug);
  }
}
