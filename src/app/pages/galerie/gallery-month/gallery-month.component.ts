import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { GallerySeason } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../../archive/archive-file';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import {
  ScreenShelfComponent,
  ShelfClick,
} from '../../../archive/components/screen-shelf/screen-shelf.component';
import { StripListComponent } from '../../../archive/components/strip-list/strip-list.component';
import { fichePath } from '../../../archive/fiche-path';
import { counted, typeset } from '../../../archive/french-text';
import { RevealDirective } from '../../../motion/reveal.directive';
import { WallMonth } from '../months';

/**
 * A month of a season: its name, that holds under the one of the season as long as its pictures pass, then
 * the wall, the strips of the game, and the pictures of a screen on their shelf.
 */
@Component({
  selector: 'app-gallery-month',
  imports: [
    ArchiveImageComponent,
    RevealDirective,
    RouterLink,
    ScreenShelfComponent,
    StripListComponent,
  ],
  templateUrl: './gallery-month.component.html',
  styleUrl: './gallery-month.component.scss',
  host: {
    '[class.short]': 'month().isShort',
    '[class.with-strips]': 'month().strips.length > 0',
    '[class.framed]': 'isFramed()',
    '[style.--wall]': 'month().wallRatio',
    '[style.--shelf]': 'month().shelfRatio',
    '[style.--gaps]': 'month().pictures.length - 1',
  },
})
export class GalleryMonthComponent {
  readonly month = input.required<WallMonth>();
  readonly season = input.required<GallerySeason>();
  /** Not before the whole season is there: it would only count the best ones. */
  readonly isCounted = input(false);
  /** The rank of the chosen picture in the season. */
  readonly opened = output<ShelfClick>();

  /** For the map of the time, that follows the visitor. */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly startMark =
    viewChild.required<ElementRef<HTMLElement>>('start');
  readonly anchor = computed(() => `${this.season().id}-${this.month().id}`);
  /** The only one of its wall, with the whole row for itself: what it says stands beside it. */
  protected readonly isFramed = computed(() => {
    const { isAlone, pictures } = this.month();
    return isAlone && pictures.at(0)?.share === 1;
  });

  protected readonly archiveFile = injectArchiveFile();
  protected readonly counted = counted;
  protected readonly fichePath = fichePath;
  protected readonly typeset = typeset;

  /** Where the page scrolls to for this month. */
  start(): HTMLElement {
    return this.startMark().nativeElement;
  }

  protected open(event: MouseEvent, index: number) {
    this.opened.emit({ event, index: this.month().first + index });
  }
}
