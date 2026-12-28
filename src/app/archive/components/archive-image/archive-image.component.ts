import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  output,
  viewChild,
} from '@angular/core';
import { FicheType, PlaceSeason } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../archive-file';
import { SEASON_COLORS } from '../../season-colors';
import { TypeIconComponent } from '../type-icon/type-icon.component';
import { ImageErrorDirective } from './image-error.directive';

/** A picture that would lose more than this part of itself in its frame is shown whole. */
const MAX_CUT = 0.3;

/**
 * An image of the archive. Its room is kept while it loads. Without an image, or if it cannot be
 * read, a banner of the colour of the season takes its place: `season`, or else the one of the page.
 */
@Component({
  selector: 'app-archive-image',
  imports: [ImageErrorDirective, TypeIconComponent],
  templateUrl: './archive-image.component.html',
  styleUrl: './archive-image.component.scss',
})
export class ArchiveImageComponent {
  /** « vignettes/… » or « medias/… » */
  readonly path = input.required<string | null>();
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

  private readonly archiveFile = injectArchiveFile();

  readonly failed = linkedSignal({
    source: this.path,
    computation: (path) => path === null,
  });
  readonly whole = linkedSignal({
    source: this.path,
    computation: () => false,
  });
  readonly src = computed(() => this.archiveFile(this.path() ?? ''));
  readonly ratio = computed(() => {
    const width = this.width();
    const height = this.height();
    return width && height ? `${width} / ${height}` : '4 / 3';
  });
  readonly seasonColor = computed(() => {
    const season = this.season();
    return season && SEASON_COLORS[season];
  });

  private readonly image = viewChild<ElementRef<HTMLImageElement>>('image');

  constructor() {
    // An image of the server can be there before Angular listens to it
    afterNextRender(() => {
      const image = this.image()?.nativeElement;
      if (image?.complete) {
        this.onLoad(image);
      }
    });
  }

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
