import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  ArchivePubliqueService,
  GallerySeason,
  PlaceSeason,
  SeasonGallery,
} from '../../../apis/archive-api';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import type { ViewedMedia } from '../../../archive/components/gallery/gallery-viewer/gallery-viewer.component';
import {
  GalleryOptions,
  injectGalleryOpener,
  injectGalleryViewer,
} from '../../../archive/components/gallery/open-gallery';
import { fichePath } from '../../../archive/fiche-path';
import { formatNumber, typeset } from '../../../archive/french-text';
import { ofWorld } from '../../../archive/labels';
import { RecentViews } from '../../../archive/recent-views.service';
import { RefTable, refTable } from '../../../archive/refs';
import { SeasonCards } from '../../../archive/season-cards.service';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { Motion } from '../../../motion/motion.service';
import { onceNear } from '../../../utils/once-near';
import { GalleryMonthComponent } from '../gallery-month/gallery-month.component';
import { firstOf, UNDATED, WallMonth, wallMonths } from '../months';
import { PictureAddress } from '../picture-address';
import { WallPicture, wallPictures } from '../pictures';

/** How many pictures come each time the visitor gets near the end of the wall. */
const PORTION = 48;
/** « 2020-07 », in the address « #s4-2020-07 » */
const MONTH = new RegExp(`^(\\d{4}-\\d{2}|${UNDATED})$`);

/**
 * The pictures of a season on a wall, whole, month after month. First the best ones; all of them take their
 * place in their month when the visitor asks for them, portion after portion as he goes down.
 */
@Component({
  selector: 'app-gallery-chapter',
  imports: [BadgeComponent, GalleryMonthComponent, RouterLink],
  templateUrl: './gallery-chapter.component.html',
  styleUrl: './gallery-chapter.component.scss',
  host: { '[style.--season-color]': 'color()' },
})
export class GalleryChapterComponent {
  readonly season = input.required<GallerySeason>();
  /** Those of the page: they name the fiches that show its pictures. */
  readonly refs = input.required<RefTable>();
  /** What the die of the viewer draws from: the best ones of all the seasons. */
  readonly lucky = input<readonly ViewedMedia[]>([]);

  /** For the map of the time, that follows the visitor. */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly monthViews = viewChildren(GalleryMonthComponent);

  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);
  private readonly motion = inject(Motion);
  private readonly seasonCards = inject(SeasonCards);

  readonly isUnfolded = signal(false);
  readonly portions = signal(1);
  private readonly wantsStart = signal(false);
  /** Pictures have just come on the wall, on the way to the month of the address. */
  private hasGrown = false;

  private readonly fragment = toSignal(inject(ActivatedRoute).fragment);
  /** The month of the address, until the visitor is there. */
  private readonly wantedMonth = linkedSignal(() => {
    const [season, ...month] = (this.fragment() ?? '').split('-');
    const id = month.join('-');
    return season === this.season().id && MONTH.test(id) ? id : null;
  });

  /** The picture of the address, until the viewer shows it. */
  private readonly wantedPicture = signal<string | null>(null);

  private readonly whole = rxResource({
    params: () => (this.isUnfolded() ? this.season().id : undefined),
    stream: ({ params: id }) => this.loadWhole(id),
  });
  /** Not while the others are on their way: the start of the season and its counts wait for them. */
  readonly isWhole = computed(
    () =>
      (this.isUnfolded() && this.whole.hasValue()) ||
      this.season().imageCount <= this.season().images.length,
  );

  /** Nothing is on its way: the wall has its height. */
  readonly isSettled = computed(
    () => !this.isUnfolded() || this.whole.hasValue() || !!this.whole.error(),
  );

  private readonly end = computed(
    () =>
      this.seasonCards.all().find(({ id }) => id === this.season().id)?.end ??
      null,
  );
  /** All those that are there: the best ones, then the whole season. */
  private readonly allMonths = computed(() => {
    const pictures =
      this.isUnfolded() && this.whole.hasValue()
        ? this.picturesOf(this.whole.value())
        : wallPictures(this.season().images, this.refs(), this.end());
    return wallMonths(pictures);
  });
  private readonly limit = computed(() => this.portions() * PORTION);
  readonly months = computed(() => firstOf(this.allMonths(), this.limit()));
  /** What the viewer goes through: all of them, even those that are not on the wall yet. */
  private readonly pictures = computed(() => inOrder(this.allMonths()));
  readonly shownCount = computed(() =>
    Math.min(this.limit(), this.pictures().length),
  );
  readonly hasMore = computed(() => this.shownCount() < this.pictures().length);
  readonly missing = computed(() =>
    this.isUnfolded()
      ? 0
      : this.season().imageCount - this.season().images.length,
  );
  readonly status = computed(() => {
    if (this.whole.isLoading()) {
      return 'loading';
    }
    return this.whole.error() ? 'failed' : null;
  });

  readonly color = computed(
    () => SEASON_COLORS[this.season().id as PlaceSeason],
  );
  readonly path = computed(() => fichePath('season', this.season().id));

  protected readonly formatNumber = formatNumber;
  protected readonly ofWorld = ofWorld;
  protected readonly typeset = typeset;

  private readonly address = inject(PictureAddress);
  private readonly openViewer = injectGalleryOpener();
  private readonly showViewer = injectGalleryViewer();
  private readonly section =
    viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly endOfWall = viewChild<ElementRef<HTMLElement>>('end');

  constructor() {
    // The best ones have gone to their months, and the button that asked for the others is gone with the
    // focus: the visitor starts from the first month
    afterRenderEffect(() => {
      if (this.wantsStart() && this.isUnfolded() && this.isWhole()) {
        this.wantsStart.set(false);
        this.jumpTo(this.section().nativeElement);
        // Asked to the first month, not to the page: one that leaves is still there for a moment
        this.monthViews()
          .at(0)
          ?.element.querySelector<HTMLElement>('.picture')
          ?.focus({ preventScroll: true });
      }
    });

    // To a month that is not on the wall yet: its season unfolds as far as it
    afterRenderEffect(() => {
      const wanted = this.wantedMonth();
      if (!wanted || this.whole.error()) {
        return;
      }
      if (!untracked(this.isUnfolded)) {
        this.hasGrown = true;
        this.isUnfolded.set(true);
      }
      if (!this.whole.hasValue()) {
        return;
      }
      const month = this.allMonths().find(({ id }) => id === wanted);
      if (month && month.first + 1 > this.limit()) {
        this.hasGrown = true;
        this.portions.set(Math.ceil((month.first + 1) / PORTION));
        return;
      }
      untracked(() => {
        const view = this.monthViews().find(
          (shown) => shown.month().id === month?.id,
        );
        this.wantedMonth.set(null);
        const target = view?.start() ?? this.section().nativeElement;
        if (this.hasGrown) {
          this.jumpTo(target);
        } else {
          this.goTo(target);
        }
        this.hasGrown = false;
      });
    });

    // To a picture that is not on the wall yet: in the same way
    afterRenderEffect(() => {
      const wanted = this.wantedPicture();
      if (!wanted) {
        return;
      }
      const rank = this.pictures().findIndex(
        ({ image }) => image.id === wanted,
      );
      if (rank >= this.limit()) {
        this.portions.set(Math.ceil((rank + 1) / PORTION));
        return;
      }
      const isOnItsWay = !this.whole.hasValue() && !this.whole.error();
      if (rank < 0 && isOnItsWay) {
        this.isUnfolded.set(true);
        return;
      }
      this.wantedPicture.set(null);
      if (rank < 0) {
        this.address.forget();
      } else {
        untracked(() => this.showRank(rank));
      }
    });

    // Each portion pushes the end of the wall further down: it is watched again
    afterRenderEffect((onCleanup) => {
      const end = this.endOfWall()?.nativeElement;
      this.portions();
      if (end) {
        onCleanup(
          onceNear(end, () => this.portions.update((count) => count + 1)),
        );
      }
    });
  }

  /** As the visitor left it. Without any portion, it was folded. */
  rebuild(portions: number) {
    // He was already there, and may have gone further
    this.wantedMonth.set(null);
    if (portions > 0) {
      this.portions.set(portions);
      this.isUnfolded.set(true);
    }
  }

  /** Opens the viewer on it, once it is there. */
  showPicture(id: string) {
    this.wantedPicture.set(id);
  }

  protected open(event: MouseEvent, index: number) {
    const { images, options } = this.viewed();
    void this.openViewer(event, images, index, options);
  }

  private showRank(rank: number) {
    const { images, options } = this.viewed();
    const findOrigin = () => {
      const picture = this.element.querySelectorAll('.picture').item(rank);
      // What the visitor finds behind the viewer
      picture?.scrollIntoView({ block: 'center', behavior: 'instant' });
      return picture;
    };
    void this.showViewer(findOrigin, images, rank, options);
  }

  /** The viewer goes through the whole season, even before the wall has unfolded. */
  private viewed() {
    const { id, imageCount } = this.season();
    const images = this.pictures().map(({ image }) => image);
    const shown = new Set(images.map((image) => image.id));
    const later = {
      total: imageCount,
      load: async () => {
        const view = await firstValueFrom(this.loadWhole(id));
        return inOrder(wallMonths(this.picturesOf(view)))
          .map(({ image }) => image)
          .filter((image) => !shown.has(image.id));
      },
    };
    const options: GalleryOptions = {
      later: images.length < imageCount ? later : undefined,
      lucky: this.lucky(),
      follower: this.address.followerOf(id),
    };
    return { images, options };
  }

  private picturesOf({ images, refs, world }: SeasonGallery): WallPicture[] {
    return wallPictures(images, refTable(refs), world.end);
  }

  private loadWhole(id: string) {
    return this.recent.get(`gallery/${id}`, () =>
      this.archive.getSeasonGallery(id),
    );
  }

  private goTo(element: HTMLElement) {
    element.scrollIntoView({
      behavior: this.motion.isAllowed() ? 'smooth' : 'instant',
    });
  }

  /**
   * Without the slow scroll: when pictures have just come above what the visitor sees, the browser moves the
   * end of its scroll by their height too, and the page would stop seasons further.
   */
  private jumpTo(element: HTMLElement) {
    element.scrollIntoView({ behavior: 'instant' });
  }

  /**
   * The link leads to the page of the season, for those who have no JavaScript or want another tab. Not a
   * routerLink, that would follow it here too.
   */
  protected unfold(event: MouseEvent) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    this.wantsStart.set(true);
    this.isUnfolded.set(true);
  }

  protected retry() {
    this.whole.reload();
  }
}

/** As they stand on the wall. */
function inOrder(months: readonly WallMonth[]): WallPicture[] {
  return months.flatMap(({ pictures, strips, screens }) => [
    ...pictures,
    ...strips,
    ...screens,
  ]);
}
