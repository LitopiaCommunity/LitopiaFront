import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  output,
  PLATFORM_ID,
  untracked,
  viewChild,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import {
  ArchivePubliqueService,
  FicheRef,
  PlacePage,
  PlaceType,
  PlaceView,
} from '../../../apis/archive-api';
import {
  injectArchiveFile,
  playerFaceFile,
} from '../../../archive/archive-file';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import { canLoadMuch } from '../../../archive/components/banner-image/wants-original';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { TerrainComponent } from '../../../archive/components/terrain/terrain.component';
import { counted, plainText, typeset } from '../../../archive/french-text';
import { placeType } from '../../../archive/labels';
import { RecentViews } from '../../../archive/recent-views.service';
import { refsOf, refTable } from '../../../archive/refs';
import { SEASON_COLORS } from '../../../archive/season-colors';
import {
  PlaceMapComponent,
  PlaceMapStart,
} from '../../../map/place-map/place-map.component';
import { shortenDescription } from '../../../utils/seo.service';
import { familyOf } from '../circle-family';
import { Circle, isLost, pagePath } from '../circle-tree';
import { neighboursOf, spawnOf } from './circle-neighbours';
import { panelTexts } from './panel-texts';

const MAX_OWNERS = 4;
/** Two or three rows; a button shows the others. */
const FIRST_NEIGHBOURS = 12;
/** In pixels: a finger that goes this far up or down on the handle of the sheet. */
const SWIPE = 24;

/** What only the page of a place tells. */
interface PlaceDetails {
  id: string;
  views: readonly PlaceView[];
  /** The file of its picture, of which the circles only know the thumbnail. */
  original: string | null;
  summary: string;
  owners: FicheRef[];
}

/** What the picture, or the map in its stead, shows. */
interface Scene {
  name: string;
  poster: string | null;
  type: PlaceType;
  views: readonly PlaceView[];
}

const NO_VIEW: readonly PlaceView[] = [];

/**
 * The chosen circle, beside the others: its map in 3D, or its picture, a few words, what it holds, and the
 * way to its page. A season is shown at its spawn. On a phone it is a sheet, that starts folded: the circles
 * stay in sight.
 */
@Component({
  selector: 'app-circle-panel',
  imports: [
    ArchiveImageComponent,
    BadgeComponent,
    FicheLinkComponent,
    NgTemplateOutlet,
    PlaceMapComponent,
    RouterLink,
    TerrainComponent,
  ],
  templateUrl: './circle-panel.component.html',
  styleUrl: './circle-panel.component.scss',
  host: {
    '[style.--season-color]': 'color()',
    '[class.sheet]': 'isSheet()',
    '[class.unfolded]': 'isUnfolded()',
    '[class.large]': 'isLarge()',
    '(keydown.escape)': 'onEscape()',
  },
})
export class CirclePanelComponent {
  readonly circle = input.required<Circle>();
  /** When the map of a place opens. */
  readonly start = input<PlaceMapStart>('click');
  /** For a phone. */
  readonly isSheet = input(false);
  /** Over the circles too. */
  readonly isLarge = model(false);

  /** Another circle, chosen here. */
  readonly picked = output<Circle>();
  readonly closed = output();

  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);
  private readonly injector = inject(Injector);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');

  /** The sheet is open: its map, its words and what it holds. */
  protected readonly isUnfolded = linkedSignal<boolean, boolean>({
    source: this.isSheet,
    computation: () => false,
  });

  private readonly spawn = computed(() => spawnOf(this.circle()));
  /** The place to show: itself, or the spawn of a season. */
  private readonly shown = computed(() =>
    this.circle().place ? this.circle() : this.spawn(),
  );
  private readonly details = toSignal(
    toObservable(computed(() => this.shown()?.id ?? null)).pipe(
      switchMap((id) => (id && this.isBrowser ? this.detailsOf(id) : of(null))),
    ),
    { initialValue: null },
  );

  /**
   * The same one until the next place is known: the map that is open then flies there, instead of closing
   * and opening again.
   */
  protected readonly scene = linkedSignal<
    { circle: Circle; shown: Circle | null; details: PlaceDetails | null },
    Scene
  >({
    source: () => ({
      circle: this.circle(),
      shown: this.shown(),
      details: this.details(),
    }),
    computation: ({ circle, shown, details }, previous) => {
      const known = shown && details?.id === shown.id ? details : null;
      const before = previous?.value;
      if (shown && !known && before && before.views.length > 0) {
        return before;
      }
      const { place, world, name } = circle;
      const views = known?.views ?? NO_VIEW;
      const image = world?.image ?? null;
      const [thumb, original] = place
        ? [place.thumb, known?.original]
        : [image?.thumb ?? null, image?.src];
      return {
        name,
        views,
        type: shown?.type ?? 'autre',
        // Nothing will come over this picture: it deserves its real size
        poster: thumb && views.length === 0 && original ? original : thumb,
      };
    },
  });

  protected readonly content = computed(() => {
    const circle = this.circle();
    const details = this.details();
    const { parent, place, world } = circle;
    return {
      ...panelTexts(circle),
      id: circle.id,
      thumb: (place ? place.thumb : world?.image?.thumb) ?? null,
      // The circle that holds all the seasons has no panel
      parent: parent?.parent ? parent : null,
      details: details?.id === circle.id ? details : null,
      isLost: isLost(circle),
      neighbours: neighboursOf(circle),
    };
  });
  /** So that what changes with the circle arrives, instead of being replaced in silence. */
  protected readonly contents = computed(() => [this.content()]);
  /** Neither picture nor map: a drawing is enough, that does not take the whole height. */
  protected readonly isBare = computed(
    () => !this.scene().poster && this.scene().views.length === 0,
  );
  protected readonly showsSpawn = computed(() => !this.circle().place);

  private readonly showsAll = linkedSignal<Circle, boolean>({
    source: this.circle,
    computation: () => false,
  });
  protected readonly tiles = computed(() => {
    const circles = this.content().neighbours?.circles ?? [];
    // Never a button for one or two
    return this.showsAll() || circles.length <= FIRST_NEIGHBOURS + 2
      ? circles
      : circles.slice(0, FIRST_NEIGHBOURS);
  });

  protected readonly color = computed(
    () =>
      (SEASON_COLORS as Record<string, string>)[
        this.circle().world?.id ?? ''
      ] ?? null,
  );

  protected readonly archiveFile = injectArchiveFile();
  protected readonly faceOf = playerFaceFile;
  protected readonly familyOf = familyOf;
  protected readonly pagePath = pagePath;
  protected readonly typeset = typeset;

  private wasPickedHere = false;
  private swipeFrom: number | null = null;

  constructor() {
    // The link that had the focus is gone with the former circle
    effect(() => {
      this.circle();
      untracked(() => {
        if (this.wasPickedHere) {
          this.wasPickedHere = false;
          this.focusOn('h2');
        }
      });
    });
  }

  /** A real link, for a new tab; a simple click stays on the page. */
  protected pick(event: MouseEvent, circle: Circle) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    this.wasPickedHere = true;
    this.picked.emit(circle);
  }

  protected showAll() {
    const next = this.tiles().length + 1;
    this.showsAll.set(true);
    this.focusOn(`.tiles li:nth-child(${next}) a`);
  }

  protected detailOf({ kind, type, placeCount }: Circle): string {
    return placeCount > 0
      ? counted(placeCount, 'lieu', 'lieux')
      : kind === 'place'
        ? placeType(type).label
        : '';
  }

  protected toggleLarge() {
    this.isLarge.update((isLarge) => !isLarge);
    // The words are laid out in another way: from their start
    this.body().nativeElement.scrollTop = 0;
  }

  protected toggleSheet() {
    this.isUnfolded.update((isUnfolded) => !isUnfolded);
  }

  protected onHandleDown({ clientY }: PointerEvent) {
    this.swipeFrom = clientY;
  }

  /** Up opens the sheet; down folds it, then closes it. */
  protected onHandleUp({ clientY }: PointerEvent) {
    const distance = this.swipeFrom === null ? 0 : clientY - this.swipeFrom;
    this.swipeFrom = null;
    if (distance < -SWIPE) {
      this.isUnfolded.set(true);
    } else if (distance > SWIPE && this.isUnfolded()) {
      this.isUnfolded.set(false);
    } else if (distance > SWIPE) {
      this.closed.emit();
    } else {
      this.toggleSheet();
    }
  }

  /** The end of a finger is already heard above: this is for the keyboard and the screen readers. */
  protected onHandleClick({ detail }: MouseEvent) {
    if (detail === 0) {
      this.toggleSheet();
    }
  }

  protected onEscape() {
    // Someone who explores the map only wants the camera back
    if (!this.element.querySelector('app-place-map.exploring')) {
      this.isLarge.set(false);
      this.isUnfolded.set(false);
    }
  }

  private focusOn(selector: string) {
    afterNextRender(
      () =>
        this.element
          .querySelector<HTMLElement>(selector)
          ?.focus({ preventScroll: selector === 'h2' }),
      { injector: this.injector },
    );
  }

  /** Never fails: without them, the circles already know the name and the picture. */
  private detailsOf(id: string): Observable<PlaceDetails> {
    return this.recent
      .get(`place/${id}`, () => this.archive.getPlacePage(id))
      .pipe(
        map((view) => detailsIn(id, view)),
        catchError(() =>
          of({ id, views: NO_VIEW, original: null, summary: '', owners: [] }),
        ),
      );
  }
}

function detailsIn(
  id: string,
  { place, placeViews, media, refs }: PlacePage,
): PlaceDetails {
  const thumb = refTable(refs).get(id)?.thumb;
  const picture = media.find(
    (found) => found.kind === 'image' && (!thumb || found.thumb === thumb),
  );
  return {
    id,
    views: placeViews.slice(0, 1),
    original: (canLoadMuch() && picture?.src) || null,
    summary: shortenDescription(plainText(place.description ?? '')),
    owners: refsOf(place.owners, refTable(refs)).slice(0, MAX_OWNERS),
  };
}
