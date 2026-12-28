import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  afterRenderEffect,
  effect,
  EffectRef,
  ElementRef,
  inject,
  Injector,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, RouterLink } from '@angular/router';
import { forkJoin, switchMap } from 'rxjs';
import { ArchivePubliqueService, WorldCard } from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { canLoadMuch } from '../../archive/components/banner-image/wants-original';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { fichePath, LIST_PATHS, worldPath } from '../../archive/fiche-path';
import { listSeo } from '../../archive/fiche-seo';
import { counted, formatNumber, typeset } from '../../archive/french-text';
import { SEASON_COLORS } from '../../archive/season-colors';
import { WORLDS } from '../../archive/trail';
import { injectWholeWindow } from '../../layout/whole-window';
import { MapEngine } from '../../map/map-engine';
import {
  PlaceMapComponent,
  PlaceMapStart,
} from '../../map/place-map/place-map.component';
import { Motion } from '../../motion/motion.service';
import { PixelIconComponent } from '../../pixel/pixel-icon.component';
import { injectMedia } from '../../utils/media';
import { CircleCardComponent } from './circle-card/circle-card.component';
import { FAMILIES, Family } from './circle-family';
import { CircleMapComponent } from './circle-map/circle-map.component';
import { shownIn } from './circle-panel/circle-neighbours';
import { CirclePanelComponent } from './circle-panel/circle-panel.component';
import { injectPlaceDetails, NO_VIEW } from './circle-panel/place-details';
import {
  Circle,
  CircledWorld,
  circleTree,
  creativeWorld,
  findCircle,
  openedBy,
  pathTo,
  seasonsOf,
} from './circle-tree';

const TITLE = 'Les lieux de Litopia, en cercles';
const DESCRIPTION =
  'Chaque saison de Litopia, les villes et les bases qu’elle contient, et ce que l’on trouve dans chacune.';
const CIRCLES = { name: 'Cercles', path: LIST_PATHS.circles };
/** Under this width, one level at a time, and the chosen place in a small card: see also the styles. */
const NARROW = '(max-width: 1000px)';
/** How the identifiers of the creative servers and of their places start. */
const CREATIVE = 'crea-';
/** In the address, over the circles of a phone. */
const IN_3D = { vue: '3d' };

/**
 * The places inside each other, as circles: season, place, places inside. The address names the chosen one
 * (?dans=), so that « Previous » goes back up. The server always draws the seasons and the places that hold
 * others: it keeps one page for every address.
 *
 * They can take the whole window under the main navigation (?ecran=plein). On a phone they do it by themselves:
 * in the middle of the page, a finger cannot both scroll and move them. Given back, they are only a picture
 * there: the page scrolls over it, and a tap on a circle goes in again. On a computer, where all of them are in
 * sight at once, it is up to the visitor.
 */
@Component({
  selector: 'app-lieux-cercles',
  imports: [
    CircleCardComponent,
    CircleMapComponent,
    CirclePanelComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    NgTemplateOutlet,
    PixelIconComponent,
    PlaceMapComponent,
    RouterLink,
  ],
  templateUrl: './lieux-cercles.component.html',
  styleUrl: './lieux-cercles.component.scss',
})
export class LieuxCerclesComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly motion = inject(Motion);
  private readonly injector = inject(Injector);
  private readonly engine = inject(MapEngine);
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly page = injectListPage({
    load: () => this.archive.getCirclesPage(),
    seo: () => listSeo(CIRCLES, TITLE, DESCRIPTION),
  });

  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap, {
    requireSync: true,
  });
  /** The first page is the one of the server, whatever the address asks for. */
  private readonly isReady = signal(false);
  protected readonly isNarrow = injectMedia(NARROW);

  protected readonly wholeWindow = injectWholeWindow({
    name: 'circles',
    onChange: () => this.isLegendOpen.set(false),
    focus: () => this.focusFrame(),
    closeOnEscape: () => this.closeOnEscape(),
  });
  protected readonly isWhole = computed(
    () => this.isReady() && this.wholeWindow.isOpen(),
  );
  /** On a phone, what goes with the circles comes over them. */
  protected readonly isCompact = computed(
    () => this.isWhole() && this.isNarrow(),
  );
  protected readonly gestures = computed(() =>
    this.isWhole() ? 'circles' : this.isNarrow() ? 'page' : 'shared',
  );
  /** Over the circles of a phone, the types of places wait behind a button. */
  protected readonly isLegendOpen = signal(false);

  private readonly chosenId = computed(() =>
    this.isReady() ? this.params().get('dans') : null,
  );
  /** Off at first: hundreds of circles that hold nothing. */
  readonly isCreativeOn = computed(
    () =>
      this.isReady() &&
      (this.params().has('creatif') || !!this.chosenId()?.startsWith(CREATIVE)),
  );
  private readonly creativeWorlds = signal<readonly CircledWorld[]>([]);
  readonly creativeStatus = signal<'idle' | 'loading' | 'failed'>('idle');

  private readonly seasons = computed(() => {
    const view = foundView(this.page());
    return view && seasonsOf(view);
  });
  readonly tree = computed(() => {
    const seasons = this.seasons();
    return (
      seasons &&
      circleTree(
        this.isCreativeOn() ? [...seasons, ...this.creativeWorlds()] : seasons,
        { withShelves: this.isNarrow() },
      )
    );
  });
  readonly chosen = computed(() => {
    const tree = this.tree();
    return tree && findCircle(tree, this.chosenId());
  });
  readonly focus = computed(() => {
    const chosen = this.chosen();
    return chosen ? openedBy(chosen) : (this.tree()?.root ?? null);
  });

  private readonly map = viewChild(CircleMapComponent);
  /** Waits for the circle of the address, until the visitor chooses one himself. */
  private arrival?: EffectRef;
  private readonly stage = viewChild<ElementRef<HTMLElement>>('stage');
  private readonly way = viewChild<ElementRef<HTMLElement>>('way');
  private readonly card = viewChild(CircleCardComponent);
  private readonly placeMap = viewChild(PlaceMapComponent);
  protected readonly around = signal<Circle | null>(null);
  /** Down to what the visitor looks at, even when he has moved by himself. */
  protected readonly crumbs = computed(() => {
    const around = this.around();
    return around ? pathTo(around) : [];
  });
  /** The list that shows the same places as the circles in sight. */
  protected readonly listPath = computed(() => {
    const [world] = this.crumbs();
    return world ? worldPath(world.id) : LIST_PATHS.worlds;
  });
  /** One level up from what the visitor looks at. Null among the seasons. */
  protected readonly above = computed(() => {
    const parent = this.around()?.parent;
    // With two fingers, he can have gone back to the seasons without leaving the chosen one
    return parent ?? (this.chosen() ? (this.tree()?.root ?? null) : null);
  });

  /** On a phone, the panel does not ask for it. */
  private readonly details = injectPlaceDetails(
    computed(() => {
      const chosen = this.isNarrow() ? this.chosen() : null;
      return (chosen && shownIn(chosen)?.id) ?? null;
    }),
  );
  /** What the 3D view over the circles of a phone shows. */
  protected readonly view3d = computed(() => {
    const chosen = this.chosen();
    const shown = chosen && shownIn(chosen);
    const details = this.details();
    const views = shown && details?.id === shown.id ? details.views : NO_VIEW;
    return chosen && shown && views.length > 0 && this.engine.isSupported()
      ? {
          name: shown === chosen ? chosen.name : `${chosen.name}, son spawn`,
          views,
          type: shown.type ?? ('autre' as const),
          poster: shown.place?.thumb ?? null,
        }
      : null;
  });
  protected readonly isIn3d = computed(
    () =>
      this.isCompact() &&
      !!this.view3d() &&
      this.params().get('vue') === IN_3D.vue,
  );
  /** Someone who arrives by an address has not asked for the megabytes of the map. */
  protected readonly start3d = signal<PlaceMapStart>('click');

  protected readonly family = signal<Family | null>(null);
  /** On a computer, the map of a place opens at once when the visitor has chosen it in the circles. */
  protected readonly start = signal<PlaceMapStart>('auto');
  /** The panel over the circles too. */
  protected readonly wantsLarge = signal(false);
  protected readonly isLarge = computed(
    () => this.wantsLarge() && !!this.chosen() && !this.isNarrow(),
  );

  /** Of what is drawn: the creative servers count once they are there. */
  protected readonly figures = computed(() => {
    const seasons = this.seasons() ?? [];
    const creative = this.isCreativeOn() ? this.creativeWorlds() : [];
    const within = `dans ${counted(seasons.length, 'saison')}`;
    return {
      places: counted(
        [...seasons, ...creative].reduce(
          (sum, { places }) => sum + places.length,
          0,
        ),
        'lieu',
        'lieux',
      ),
      within:
        creative.length > 0
          ? `${within} et ${counted(creative.length, 'serveur créatif', 'serveurs créatifs')}`
          : within,
    };
  });
  /** The same in words, for those who do not see the circles. */
  protected readonly index = computed(() =>
    (this.seasons() ?? []).map((season) => {
      const { world, places } = season;
      const { root } = circleTree([season]);
      const parents = new Set(places.map(({ parent }) => parent));
      const setCount = places.filter(({ id }) => parents.has(id)).length;
      return {
        world,
        // « 44 en contiennent d’autres »
        summary:
          setCount > 1
            ? `${setCount} en contiennent d’autres`
            : '1 en contient d’autres',
        color: colorOf(world),
        path: worldPath(world.id),
        count: counted(places.length, 'lieu', 'lieux'),
        sets: root.children.flatMap(namedSets),
      };
    }),
  );

  protected readonly title = TITLE;
  protected readonly description = DESCRIPTION;
  protected readonly trail = [WORLDS, CIRCLES];
  protected readonly families = FAMILIES;
  protected readonly listsPath = LIST_PATHS.worlds;
  protected readonly typeset = typeset;

  constructor() {
    afterNextRender(() => this.isReady.set(true));
    const welcome = effect(() => {
      if (this.isReady() && this.tree()) {
        welcome.destroy();
        untracked(() => {
          if (this.isNarrow()) {
            this.wholeWindow.openByItself();
          }
        });
      }
    });
    // The end of the way: where the visitor is
    afterRenderEffect(() => {
      this.crumbs();
      this.isCompact();
      const way = this.way()?.nativeElement;
      if (way) {
        way.scrollLeft = way.scrollWidth;
      }
    });
    // An address that names a circle: its panel is seen at once. A creative one comes after its server
    if (this.params().has('dans')) {
      this.arrival = effect(() => {
        if (this.chosen()) {
          this.arrival?.destroy();
          this.showChosen();
        }
      });
    }
    // The button that was pressed is out of reach under the 3D view, and what is in that view goes with it
    let was3dOpen = false;
    effect(() => {
      const isOpen = this.isIn3d();
      const isAsked = untracked(this.start3d) !== 'click';
      if (isOpen ? !was3dOpen && isAsked : was3dOpen) {
        afterNextRender(
          () => (isOpen ? this.placeMap() : this.card())?.focus(),
          { injector: this.injector },
        );
      }
      was3dOpen = isOpen;
    });
    effect(() => {
      if (this.isCreativeOn()) {
        untracked(() => this.loadCreative());
      }
    });
  }

  /** Whatever the circle, the visitor stays here: only the link of the panel leads to its page. */
  protected choose(circle: Circle) {
    if (canLoadMuch() && this.motion.isAllowed()) {
      this.start.set('now');
    }
    this.isLegendOpen.set(false);
    this.goTo(circle, this.isNarrow() ? this.wholeWindow.whole : {});
  }

  /** Once its panel is there. */
  private showChosen() {
    afterNextRender(
      () => {
        if (this.chosen() && !this.isNarrow()) {
          this.bringIntoView();
        }
      },
      { injector: this.injector },
    );
  }

  /** The panel closes; the circles stay where they are. */
  protected close() {
    const parent = this.focus();
    // From a place that holds nothing to what holds it, from a set to the whole
    const chosen = this.chosen();
    this.goTo(chosen === parent ? (parent?.parent ?? null) : parent);
  }

  /** Null, or the circle that holds them all: the seasons. */
  protected goTo(circle: Circle | null, more: Params = {}) {
    // From now on, the page stays where the visitor put it
    this.arrival?.destroy();
    const target = circle ?? this.tree()?.root;
    if (!target) {
      return;
    }
    if (target.id === (this.chosen()?.id ?? '')) {
      // Already there, but the visitor may have moved by himself
      this.map()?.show(openedBy(target));
      if (!this.isWhole() && more['ecran']) {
        this.wholeWindow.open();
      }
      return;
    }
    this.wholeWindow.navigate({ dans: target.id || null, ...more });
  }

  protected goUp() {
    const above = this.above();
    if (above) {
      this.goTo(above);
    }
  }

  protected toggleWhole() {
    if (this.isWhole()) {
      this.wholeWindow.close();
    } else {
      this.wholeWindow.open();
    }
  }

  /** A step of its own in the history: « Précédent » comes back to the circles. */
  protected open3d() {
    this.start3d.set('now');
    // From the page too, whose card has the same button
    this.wholeWindow.navigate(
      { ...this.wholeWindow.whole, ...IN_3D },
      { isStep: true },
    );
  }

  protected close3d() {
    this.wholeWindow.closeStep({ vue: null });
  }

  protected toggleCreative() {
    const isOn = this.isCreativeOn();
    this.creativeStatus.update((status) =>
      status === 'failed' ? 'idle' : status,
    );
    this.wholeWindow.navigate({
      creatif: isOn ? null : '1',
      // A creative place cannot stay chosen without its server
      ...(isOn && this.chosenId()?.startsWith(CREATIVE) ? { dans: null } : {}),
    });
  }

  protected toggleFamily(family: Family) {
    this.family.update((current) => (current === family ? null : family));
  }

  /** What covers the circles first, then the chosen one. */
  private closeOnEscape(): boolean {
    if (!this.isWhole()) {
      return false;
    }
    if (this.isIn3d()) {
      this.close3d();
    } else if (this.isLegendOpen()) {
      this.isLegendOpen.set(false);
      this.element.querySelector<HTMLElement>('.types')?.focus();
    } else if (this.chosen()) {
      // Someone who explores the map of the panel only wants the camera back
      if (!this.element.querySelector('app-place-map.exploring')) {
        this.close();
      }
    } else {
      return false;
    }
    return true;
  }

  /** The button that enlarges and reduces. Not for someone who is among the circles with his keyboard. */
  private focusFrame() {
    if (!document.activeElement?.closest('app-circle-map')) {
      this.element
        .querySelector<HTMLElement>('.frame')
        ?.focus({ preventScroll: true });
    }
  }

  /** The circles and what is beside or under them fill the window. */
  private bringIntoView() {
    const stage = this.stage()?.nativeElement;
    if (stage && stage.getBoundingClientRect().bottom > window.innerHeight) {
      stage.scrollIntoView();
    }
  }

  private loadCreative() {
    if (
      this.creativeWorlds().length > 0 ||
      this.creativeStatus() === 'loading'
    ) {
      return;
    }
    this.creativeStatus.set('loading');
    this.archive
      .getWorldCards()
      .pipe(
        switchMap((worlds) =>
          forkJoin(
            worlds
              .filter(({ type }) => type === 'world')
              .map(({ id }) => this.archive.getAtlasPage(id)),
          ),
        ),
      )
      .subscribe({
        next: (pages) => {
          this.creativeWorlds.set(
            pages.map(creativeWorld).filter(({ places }) => places.length > 0),
          );
          this.creativeStatus.set('idle');
        },
        error: () => this.creativeStatus.set('failed'),
      });
  }
}

/** A place that holds others, as the lists under the circles name it. */
interface NamedSet {
  id: string;
  name: string;
  path: string;
  /** All that it holds, at every depth. */
  count: string;
  sets: NamedSet[];
}

/** The places of a circle that hold others, each one under the one that holds it. */
function namedSets({ children }: Circle): NamedSet[] {
  return children
    .filter((circle) => circle.children.length > 0)
    .map((circle) => ({
      id: circle.id,
      name: typeset(circle.name),
      path: fichePath('place', circle.id),
      count: formatNumber(circle.placeCount),
      sets: namedSets(circle),
    }));
}

function colorOf({ id }: WorldCard): string | null {
  return (SEASON_COLORS as Record<string, string>)[id] ?? null;
}
