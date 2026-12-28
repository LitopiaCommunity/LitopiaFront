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
  untracked,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlaceType, PlaceView } from '../../../apis/archive-api';
import {
  injectArchiveFile,
  playerFaceFile,
} from '../../../archive/archive-file';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { TerrainComponent } from '../../../archive/components/terrain/terrain.component';
import { counted, typeset } from '../../../archive/french-text';
import { placeType } from '../../../archive/labels';
import { SEASON_COLORS } from '../../../archive/season-colors';
import {
  PlaceMapComponent,
  PlaceMapStart,
} from '../../../map/place-map/place-map.component';
import { familyOf } from '../circle-family';
import { Circle, isLost, pagePath } from '../circle-tree';
import { neighboursOf, shownIn } from './circle-neighbours';
import { panelTexts } from './panel-texts';
import { injectPlaceDetails, NO_VIEW, PlaceDetails } from './place-details';

/** Two or three rows; a button shows the others. */
const FIRST_NEIGHBOURS = 12;

/** What the picture, or the map in its stead, shows. */
interface Scene {
  name: string;
  poster: string | null;
  type: PlaceType;
  views: readonly PlaceView[];
}

/**
 * The chosen circle, beside the others: its map in 3D, or its picture, a few words, what it holds, and the
 * way to its page. A season is shown at its spawn. On a phone, there is only room for CircleCardComponent.
 */
@Component({
  selector: 'app-circle-panel',
  imports: [
    ArchiveImageComponent,
    BadgeComponent,
    FicheLinkComponent,
    PlaceMapComponent,
    RouterLink,
    TerrainComponent,
  ],
  templateUrl: './circle-panel.component.html',
  styleUrl: './circle-panel.component.scss',
  host: {
    '[style.--season-color]': 'color()',
    '[class.large]': 'isLarge()',
    '(keydown.escape)': 'onEscape($event)',
  },
})
export class CirclePanelComponent {
  readonly circle = input.required<Circle>();
  /** When the map of a place opens. */
  readonly start = input<PlaceMapStart>('click');
  /** Over the circles too. */
  readonly isLarge = model(false);

  /** Another circle, chosen here. */
  readonly picked = output<Circle>();
  readonly closed = output();

  private readonly injector = inject(Injector);
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');

  /** The place to show: itself, or the spawn of a season. */
  private readonly shown = computed(() => shownIn(this.circle()));
  private readonly details = injectPlaceDetails(
    computed(() => this.shown()?.id ?? null),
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
    const { parent } = circle;
    return {
      ...panelTexts(circle),
      id: circle.id,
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

  protected onEscape(event: Event) {
    // Someone who explores the map only wants the camera back
    const isExploring = this.element.querySelector('app-place-map.exploring');
    if (!isExploring && this.isLarge()) {
      this.isLarge.set(false);
      // Not for the page, that gives the whole window back with it
      event.preventDefault();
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
}
