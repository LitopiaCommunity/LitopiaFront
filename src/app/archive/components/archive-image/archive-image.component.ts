import { Component, computed, input, linkedSignal } from '@angular/core';
import { FicheType, PlaceSeason } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../archive-file';
import { SEASON_COLORS } from '../../season-colors';
import { TypeIconComponent } from '../type-icon/type-icon.component';
import { ImageErrorDirective } from './image-error.directive';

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

  private readonly archiveFile = injectArchiveFile();

  readonly failed = linkedSignal({
    source: this.path,
    computation: (path) => path === null,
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
}
