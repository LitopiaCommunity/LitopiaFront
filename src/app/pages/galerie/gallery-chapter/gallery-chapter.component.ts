import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  ArchivePubliqueService,
  GalleryImage,
  GallerySeason,
  PlaceSeason,
} from '../../../apis/archive-api';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import { injectGalleryOpener } from '../../../archive/components/gallery/open-gallery';
import { injectArchiveFile } from '../../../archive/archive-file';
import { fichePath } from '../../../archive/fiche-path';
import { counted, formatNumber, typeset } from '../../../archive/french-text';
import { ofWorld } from '../../../archive/labels';
import { RecentViews } from '../../../archive/recent-views.service';
import { RefTable, refTable } from '../../../archive/refs';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { RevealDirective } from '../../../motion/reveal.directive';
import { onceNear } from '../../../utils/once-near';
import { wallPictures } from '../pictures';

/** How many pictures come each time the visitor gets near the end of the wall. */
const PORTION = 48;

/**
 * The pictures of a season on a wall, whole, in rows of the same height. First the best ones; the others
 * follow by date when the visitor asks for them, portion after portion as he goes down.
 */
@Component({
  selector: 'app-gallery-chapter',
  imports: [ArchiveImageComponent, BadgeComponent, RevealDirective, RouterLink],
  templateUrl: './gallery-chapter.component.html',
  styleUrl: './gallery-chapter.component.scss',
  host: { '[style.--season-color]': 'color()' },
})
export class GalleryChapterComponent {
  readonly season = input.required<GallerySeason>();
  /** Those of the page: they name the fiches that show its pictures. */
  readonly refs = input.required<RefTable>();

  /** For the map of the time, that follows the visitor. */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);

  private readonly isUnfolded = signal(false);
  private readonly portions = signal(0);
  private readonly wantsFocus = signal(false);

  private readonly whole = rxResource({
    params: () => (this.isUnfolded() ? this.season().id : undefined),
    stream: ({ params: id }) => this.loadWhole(id),
  });

  private readonly best = computed(() =>
    wallPictures(this.season().images, this.refs()),
  );
  /** The others, by date. Without them, reading the value of a failed request would throw. */
  private readonly others = computed(() => {
    if (!this.isUnfolded() || !this.whole.hasValue()) {
      return [];
    }
    const { images, refs } = this.whole.value();
    return wallPictures(this.withoutBest(images), refTable(refs));
  });

  readonly shown = computed(() => [
    ...this.best(),
    ...this.others().slice(0, this.portions() * PORTION),
  ]);
  /** What the viewer goes through: all of them, even those that are not on the wall yet. */
  private readonly images = computed(() =>
    [...this.best(), ...this.others()].map(({ image }) => image),
  );
  readonly hasMore = computed(() => this.shown().length < this.images().length);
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

  private readonly firstCount = computed(() => this.best().length);
  protected readonly portion = PORTION;
  protected readonly archiveFile = injectArchiveFile();
  protected readonly counted = counted;
  protected readonly fichePath = fichePath;
  protected readonly formatNumber = formatNumber;
  protected readonly ofWorld = ofWorld;
  protected readonly typeset = typeset;

  private readonly openViewer = injectGalleryOpener();
  private readonly end = viewChild<ElementRef<HTMLElement>>('end');

  constructor() {
    // The button that asked for them is gone, and the focus with it
    afterRenderEffect(() => {
      if (this.wantsFocus() && this.others().length > 0) {
        const pictures = this.element.querySelectorAll<HTMLElement>('.picture');
        pictures[this.firstCount()]?.focus({ preventScroll: true });
        this.wantsFocus.set(false);
      }
    });

    // Each portion pushes the end of the wall further down: it is watched again
    afterRenderEffect((onCleanup) => {
      const end = this.end()?.nativeElement;
      this.portions();
      if (end) {
        onCleanup(
          onceNear(end, () => this.portions.update((count) => count + 1)),
        );
      }
    });
  }

  /** The viewer goes through the whole season, even before the wall has unfolded. */
  protected open(event: MouseEvent, index: number) {
    const { id, imageCount } = this.season();
    const images = this.images();
    const later = {
      total: imageCount,
      load: async () =>
        this.withoutBest((await firstValueFrom(this.loadWhole(id))).images),
    };
    void this.openViewer(
      event,
      images,
      index,
      images.length < imageCount ? later : undefined,
    );
  }

  private loadWhole(id: string) {
    return this.recent.get(`gallery/${id}`, () =>
      this.archive.getSeasonGallery(id),
    );
  }

  private withoutBest(images: readonly GalleryImage[]): GalleryImage[] {
    const best = new Set(this.season().images.map(({ id }) => id));
    return images.filter(({ id }) => !best.has(id));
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
    this.portions.set(1);
    this.wantsFocus.set(true);
    this.isUnfolded.set(true);
  }

  protected retry() {
    this.whole.reload();
  }
}
