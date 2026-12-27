import { ViewportScroller } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  untracked,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ArchivePubliqueService, PlaceSeason } from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { PictureCardComponent } from '../../archive/components/picture-card/picture-card.component';
import { worldSentence } from '../../archive/fact-sentence';
import { fichePath } from '../../archive/fiche-path';
import { worldSeo, worldTitle } from '../../archive/fiche-seo';
import { typeset } from '../../archive/french-text';
import { placeType, theWorld } from '../../archive/labels';
import { refsOf, refTable } from '../../archive/refs';
import { worldTrail } from '../../archive/trail';
import { ListChoices, ListChoicesService } from './list-choices.service';
import { filterPlaces, mainPlacesFirst, typeChoices } from './place-filter';
import { PlaceFiltersComponent } from './place-filters/place-filters.component';

/** The cards shown at first, and those that each click adds. */
const CARDS_PER_STEP = 24;
/** Above this number of places, they can be filtered. */
const FILTER_FROM = 12;

const FIRST_CHOICES: ListChoices = {
  type: null,
  search: '',
  shown: CARDS_PER_STEP,
};

/**
 * All the places of a season or of a creative server: large cards, a few at a time, that a type or a
 * name filters. The names of all the places are at the end of the page, for those who look for one and
 * for search engines.
 */
@Component({
  selector: 'app-lieux-monde',
  imports: [
    FicheFallbackComponent,
    FicheLayoutComponent,
    PictureCardComponent,
    PlaceFiltersComponent,
    RouterLink,
  ],
  templateUrl: './lieux-monde.component.html',
  styleUrl: './lieux-monde.component.scss',
})
export class LieuxMondeComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly listChoices = inject(ListChoicesService);
  private readonly injector = inject(Injector);
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly page = injectFichePage({
    load: (slug) => this.archive.getWorldPage(slug),
    seo: worldSeo,
  });

  /** What the template shows, once the view has arrived. */
  readonly fiche = computed(() => {
    const view = foundView(this.page());
    if (!view) {
      return null;
    }
    const { world } = view;
    const byName = refsOf(view.places, refTable(view.refs));
    return {
      world,
      season: world.id as PlaceSeason,
      title: worldTitle(view),
      trail: worldTrail(view),
      sentence: worldSentence(view),
      byName,
      places: mainPlacesFirst(byName),
      types: byName.length > FILTER_FROM ? typeChoices(byName) : [],
      hasIndex: byName.length > CARDS_PER_STEP,
      // A creative server has no fiche of its own
      seasonPath:
        world.type === 'season' ? fichePath('season', world.id) : null,
      seasonName: theWorld(world.id, world.shortName),
    };
  });

  /** Another world starts with its own choices. */
  readonly choices = linkedSignal<ListChoices>(() => {
    const id = this.fiche()?.world.id;
    return (id && untracked(() => this.listChoices.get(id))) || FIRST_CHOICES;
  });
  readonly found = computed(() => {
    const { type, search } = this.choices();
    return filterPlaces(this.fiche()?.places ?? [], type, search);
  });
  readonly shown = computed(() => this.found().slice(0, this.choices().shown));
  readonly nextCount = computed(() =>
    Math.min(CARDS_PER_STEP, this.found().length - this.shown().length),
  );

  constructor() {
    effect(() => {
      const id = this.fiche()?.world.id;
      if (id) {
        this.listChoices.set(id, this.choices());
      }
    });
    this.keepPosition();
  }

  protected readonly placeType = placeType;
  protected readonly fichePath = fichePath;
  protected readonly typeset = typeset;

  /**
   * The router goes back to the former position before the list has arrived, in a page that is still too
   * short: it is done again once the cards are there.
   */
  private keepPosition() {
    const scroller = inject(ViewportScroller);
    const isComingBack =
      inject(Router).currentNavigation()?.trigger === 'popstate';

    inject(DestroyRef).onDestroy(() => {
      const id = this.fiche()?.world.id;
      const choices = id && this.listChoices.get(id);
      if (choices) {
        const [, y] = scroller.getScrollPosition();
        this.listChoices.set(id, { ...choices, leftAt: y });
      }
    });

    if (isComingBack) {
      const waiting = effect(() => {
        if (this.fiche()) {
          const { leftAt = 0 } = this.choices();
          waiting.destroy();
          afterNextRender(() => scroller.scrollToPosition([0, leftAt]), {
            injector: this.injector,
          });
        }
      });
    }
  }

  /** Another filter starts again from the first cards. */
  protected choose(change: Partial<Pick<ListChoices, 'type' | 'search'>>) {
    this.choices.update((choices) => ({
      ...choices,
      ...change,
      shown: CARDS_PER_STEP,
    }));
  }

  /** The focus moves to the first card that appears. */
  protected showMore() {
    const firstNew = this.shown().length;
    this.choices.update((choices) => ({
      ...choices,
      shown: choices.shown + CARDS_PER_STEP,
    }));
    afterNextRender(
      () => {
        const cards = this.element.querySelectorAll<HTMLElement>('.cards a');
        cards[firstNew]?.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }
}
