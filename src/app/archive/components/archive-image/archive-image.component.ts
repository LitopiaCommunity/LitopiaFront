import {
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { FicheType, PlaceSeason } from '../../../apis/archive-api';
import { PictureContentDeliveryComponent } from '../../../utils/picture-content-delivery/picture-content-delivery.component';
import { ArchiveImage, injectArchivePicture } from '../../archive-picture';
import { SEASON_COLORS } from '../../season-colors';
import { TypeIconComponent } from '../type-icon/type-icon.component';

/** A picture that would lose more than this part of itself in its frame is shown whole. */
const MAX_CUT = 0.3;

/**
 * An image of the archive. Its room is kept while it loads. Without an image, or if it cannot be
 * read, a banner of the colour of the season takes its place: `season`, or else the one of the page.
 *
 *     <app-archive-image [image]="event" sizes="171px" />   in the size that suits the screen
 *     <app-archive-image [path]="thumb" />                  always this file
 */
@Component({
  selector: 'app-archive-image[image][sizes], app-archive-image[path]',
  imports: [PictureContentDeliveryComponent, TypeIconComponent],
  templateUrl: './archive-image.component.html',
  styleUrl: './archive-image.component.scss',
})
export class ArchiveImageComponent {
  /** Anything that has a picture in a view: a media, a fiche, an event. */
  readonly image = input<ArchiveImage | null>(null);
  /** The width at which the picture is drawn: see PictureContentDeliveryComponent. */
  readonly sizes = input<string>();
  /** A single file, « vignettes/… » or « medias/… », when its sizes are not known. */
  readonly path = input<string | null>(null);
  readonly alt = input('');
  /** Often unknown: the frame is then a 4/3 one. */
  readonly width = input<number | null>(null);
  readonly height = input<number | null>(null);
  /** For the only image that is visible as soon as the page opens. */
  readonly eager = input(false);
  /** What the banner says: a type, a name. */
  readonly fallback = input('');
  /** Instead of words, in a card that already has a name: the icon of its type. */
  readonly icon = input<FicheType | null>(null);
  readonly season = input<PlaceSeason | null>(null);
  /** For a large picture: shows a portrait or a logo whole, rather than cut to fill the frame. */
  readonly neverMuchCut = input(false);
  /** Its real size is known. */
  readonly loaded = output<HTMLImageElement>();

  private readonly archivePicture = injectArchivePicture();

  readonly picture = computed(() =>
    this.archivePicture(this.image() ?? { thumb: this.path() }),
  );
  readonly failed = linkedSignal({
    source: this.picture,
    computation: (picture) => picture === null,
  });
  readonly whole = linkedSignal({
    source: this.picture,
    computation: () => false,
  });
  readonly ratio = computed(() => {
    const width = this.width();
    const height = this.height();
    return width && height ? `${width} / ${height}` : '4 / 3';
  });
  readonly seasonColor = computed(() => {
    const season = this.season();
    return season && SEASON_COLORS[season];
  });

  /** The archive often does not know the size of an image: it is read once loaded. */
  protected onLoad(image: HTMLImageElement) {
    const { naturalWidth, naturalHeight } = image;
    const width = this.width();
    const height = this.height();
    if (this.neverMuchCut() && naturalWidth && width && height) {
      const ratio = naturalWidth / naturalHeight / (width / height);
      this.whole.set(Math.min(ratio, 1 / ratio) < 1 - MAX_CUT);
    }
    if (naturalWidth) {
      this.loaded.emit(image);
    }
  }
}
