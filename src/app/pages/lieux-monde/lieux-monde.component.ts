import { NgTemplateOutlet, ViewportScroller } from '@angular/common';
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
import {
  ArchivePubliqueService,
  Cover,
  FicheRef,
  Media,
  PlaceSeason,
} from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { BannerImageComponent } from '../../archive/components/banner-image/banner-image.component';
import { FicheCardComponent } from '../../archive/components/fiche-card/fiche-card.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { figure } from '../../archive/components/infobox/figure';
import {
  Figure,
  InfoboxComponent,
} from '../../archive/components/infobox/infobox.component';
import { PictureCardComponent } from '../../archive/components/picture-card/picture-card.component';
import { PlaceBranchesComponent } from '../../archive/components/place-branches/place-branches.component';
import { PlaceSetCardComponent } from '../../archive/components/place-set-card/place-set-card.component';
import { worldSentence } from '../../archive/fact-sentence';
import { atlasPath, fichePath, LIST_PATHS } from '../../archive/fiche-path';
import { worldSeo, worldTitle } from '../../archive/fiche-seo';
import { counted, formatNumber } from '../../archive/french-text';
import { placeType, theWorld } from '../../archive/labels';
import { placeBranch } from '../../archive/place-branch';
import { refsOf, refTable } from '../../archive/refs';
import { worldTrail } from '../../archive/trail';
import { FlyOverLinkComponent } from '../../elytra/fly-over-link/fly-over-link.component';
import { RevealDirective } from '../../motion/reveal.directive';
import { UnfoldListDirective } from '../../motion/unfold-list.directive';
import { UnfoldDirective } from '../../motion/unfold.directive';
import { ListChoices, ListChoicesService } from './list-choices.service';
import {
  filterPlaces,
  mainPlacesFirst,
  shelvesByType,
  typeChoices,
} from './place-filter';
import {
  otherSetsTitle,
  PlaceForest,
  placeForest,
  townsTitle,
} from './place-forest';
import { PlaceForestComponent } from './place-forest/place-forest.component';
import { PlaceMosaicComponent } from './place-mosaic/place-mosaic.component';
import { PlaceFiltersComponent } from './place-filters/place-filters.component';

/** The cards that each click adds. */
const CARDS_PER_STEP = 24;
/** At first, when the page also shows sets: they come before. */
const FIRST_CARDS_AFTER_SETS = 12;
/** The bases with several buildings that are shown at first. */
const FIRST_SETS = 6;
/** Above this number of places, they can be filtered. */
const FILTER_FROM = 12;
/** Under this number of places, a wall of pictures would repeat the page. */
const MOSAIC_FROM = 18;
/** Under this number of places, figures say nothing more than the title. */
const FIGURES_FROM = 4;

const FIRST_CHOICES: ListChoices = {
  type: null,
  search: '',
  steps: 0,
  allSets: false,
};

/**
 * The places of a season or of a creative server, as they stand: the spawn and the towns, the bases with
 * several buildings, each one with a glimpse of what it holds and, unfolded, all of it, then the places that stand alone. Where the
 * archive does not know any set, as on the creative servers, they are sorted out by type. What is
 * inside a place is on its fiche. A type or a name looks everywhere, the inside included. The names of all
 * the places are at the end of the page, for those who look for one and for search engines.
 */
@Component({
  selector: 'app-lieux-monde',
  imports: [
    BannerImageComponent,
    FicheCardComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    FlyOverLinkComponent,
    InfoboxComponent,
    NgTemplateOutlet,
    PictureCardComponent,
    PlaceBranchesComponent,
    PlaceFiltersComponent,
    PlaceForestComponent,
    PlaceMosaicComponent,
    PlaceSetCardComponent,
    RevealDirective,
    RouterLink,
    UnfoldDirective,
    UnfoldListDirective,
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
    const { world, tree } = view;
    const table = refTable(view.refs);
    const byName = refsOf(view.places, table);
    const forest = placeForest(byName, tree, table);
    const { towns, otherSets, alone } = forest;
    const hasSets = towns.length + otherSets.length > 0;
    const isSeason = world.type === 'season';
    return {
      world,
      season: world.id as PlaceSeason,
      title: worldTitle(view),
      trail: worldTrail(view),
      sentence: worldSentence(view),
      // A creative server only has the small picture of one of its constructions
      banner: isSeason && world.image ? [openingOf(world.image)] : [],
      hasMosaic: !isSeason && byName.length >= MOSAIC_FROM,
      figures: figuresOf(byName.length, forest),
      table,
      tree,
      forest,
      towns,
      townsTitle: townsTitle(towns),
      // Alone in its section, or first of a few: the spawn, most of the time
      hasMainTown: towns.length !== 2,
      otherSets,
      otherSetsTitle: otherSetsTitle(otherSets, towns.length > 0),
      alone,
      // What each set holds, at every depth
      branches: new Map(
        [...towns, ...otherSets].map(({ place }) => [
          place.id,
          placeBranch(place, tree, table),
        ]),
      ),
      hasSets,
      // Without any set, hundreds of cards would follow each other
      shelves:
        hasSets || byName.length <= CARDS_PER_STEP ? [] : shelvesByType(byName),
      byName,
      places: mainPlacesFirst(byName),
      firstCards: hasSets ? FIRST_CARDS_AFTER_SETS : CARDS_PER_STEP,
      types: byName.length > FILTER_FROM ? typeChoices(byName) : [],
      hasIndex: byName.length > CARDS_PER_STEP,
      // A creative server has no fiche of its own
      seasonPath: isSeason ? fichePath('season', world.id) : null,
      seasonName: theWorld(world.id, world.shortName),
      atlasPath: world.map ? atlasPath(world.id) : null,
    };
  });

  /** Another world starts with its own choices. */
  readonly choices = linkedSignal<ListChoices>(() => {
    const id = this.fiche()?.world.id;
    return (id && untracked(() => this.listChoices.get(id))) || FIRST_CHOICES;
  });
  readonly isFiltering = computed(() => {
    const { type, search } = this.choices();
    return type !== null || search.trim() !== '';
  });
  /** What the filters find, inside the sets too. */
  readonly found = computed(() => {
    const { type, search } = this.choices();
    return filterPlaces(this.fiche()?.places ?? [], type, search);
  });
  /** When nothing of the chosen type has this name: how many places of the other types do. */
  readonly foundElsewhere = computed(() => {
    const { type, search } = this.choices();
    return type === null || this.found().length > 0
      ? 0
      : filterPlaces(this.fiche()?.places ?? [], null, search).length;
  });
  /** What the cards list: what is found, or the places that stand alone. */
  private readonly listed = computed(() =>
    this.isFiltering() ? this.found() : (this.fiche()?.alone ?? []),
  );
  private readonly shownCount = computed(() => {
    const first = this.isFiltering()
      ? CARDS_PER_STEP
      : (this.fiche()?.firstCards ?? CARDS_PER_STEP);
    return first + this.choices().steps * CARDS_PER_STEP;
  });
  private readonly shown = computed(() =>
    this.listed().slice(0, this.shownCount()),
  );
  readonly pictured = computed(() => this.shown().filter(({ thumb }) => thumb));
  readonly plain = computed(() => this.shown().filter(({ thumb }) => !thumb));
  readonly nextCount = computed(() =>
    Math.min(CARDS_PER_STEP, this.listed().length - this.shown().length),
  );
  readonly shownSets = computed(() => {
    const sets = this.fiche()?.otherSets ?? [];
    // Never a button for a single one
    return this.choices().allSets || sets.length <= FIRST_SETS + 1
      ? sets
      : sets.slice(0, FIRST_SETS);
  });

  constructor() {
    effect(() => {
      const id = this.fiche()?.world.id;
      if (id) {
        this.listChoices.set(id, this.choices());
      }
    });
    this.keepPosition();
  }

  protected readonly circlesPath = LIST_PATHS.circles;
  protected readonly counted = counted;
  protected readonly formatNumber = formatNumber;

  /** « Boutique · Zone commerciale du spawn » */
  protected detailOf({ id, kind }: FicheRef): string {
    const parent = this.fiche()?.forest.parentOf.get(id);
    return [placeType(kind).label, parent?.name].filter(Boolean).join(' · ');
  }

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
      steps: 0,
    }));
  }

  /** From the few places of a type to all of them, at the top of the list. */
  protected showType(type: string) {
    this.unfold('.cards a, .small-cards a', (choices) => ({
      ...choices,
      type,
      steps: 0,
    }));
    // Once the other types are gone: the page is much shorter
    afterNextRender(
      () => this.element.querySelector('app-place-filters')?.scrollIntoView(),
      { injector: this.injector },
    );
  }

  protected showMore() {
    this.unfold('.cards a, .small-cards a', (choices) => ({
      ...choices,
      steps: choices.steps + 1,
    }));
  }

  protected showAllSets() {
    this.unfold('#ensembles a', (choices) => ({ ...choices, allSets: true }));
  }

  /** The focus moves to the first card that appears. */
  private unfold(cards: string, change: (choices: ListChoices) => ListChoices) {
    const links = () => [...this.element.querySelectorAll<HTMLElement>(cards)];
    const known = new Set(links());
    this.choices.update(change);
    afterNextRender(
      () =>
        links()
          .find((link) => !known.has(link))
          ?.focus({ preventScroll: true }),
      { injector: this.injector },
    );
  }
}

/** The picture of a world, as the layout wants it. */
function openingOf(cover: Cover): Media {
  return {
    ...cover,
    id: cover.src,
    kind: 'image',
    date: null,
    author: null,
    sensitive: false,
    tags: [],
    belle: true,
    tagged: false,
  };
}

function figuresOf(
  total: number,
  { towns, otherSets, alone, insideCount }: PlaceForest,
): Figure[] {
  const sets = towns.length + otherSets.length;
  if (total < FIGURES_FROM || sets === 0) {
    return [];
  }
  const firstAnchor = towns.length > 0 ? 'villes' : 'ensembles';
  return [
    figure(
      sets,
      'ensemble',
      'ensembles',
      otherSets.length > 0 ? 'ensembles' : firstAnchor,
    ),
    figure(
      insideCount,
      'lieu à l’intérieur',
      'lieux à l’intérieur',
      firstAnchor,
    ),
    figure(alone.length, 'lieu isolé', 'lieux isolés', 'isoles'),
  ].filter(({ count }) => count > 0);
}
