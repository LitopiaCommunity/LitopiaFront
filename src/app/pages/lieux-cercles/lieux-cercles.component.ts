import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
import { PlaceMapStart } from '../../map/place-map/place-map.component';
import { Motion } from '../../motion/motion.service';
import { FAMILIES, Family } from './circle-family';
import { CircleMapComponent } from './circle-map/circle-map.component';
import { CirclePanelComponent } from './circle-panel/circle-panel.component';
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
/** Under this width, one level at a time, and the chosen place in a sheet: see also the styles. */
const NARROW = '(max-width: 1000px)';
/** How the identifiers of the creative servers and of their places start. */
const CREATIVE = 'crea-';

/**
 * The places inside each other, as circles: season, place, places inside. The address names the chosen one
 * (?dans=), so that « Previous » goes back up. The server always draws the seasons and the places that hold
 * others: it keeps one page for every address.
 */
@Component({
  selector: 'app-lieux-cercles',
  imports: [
    CircleMapComponent,
    CirclePanelComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    NgTemplateOutlet,
    RouterLink,
  ],
  templateUrl: './lieux-cercles.component.html',
  styleUrl: './lieux-cercles.component.scss',
})
export class LieuxCerclesComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly router = inject(Router);
  private readonly motion = inject(Motion);
  private readonly injector = inject(Injector);

  readonly page = injectListPage({
    load: () => this.archive.getCirclesPage(),
    seo: () => listSeo(CIRCLES, TITLE, DESCRIPTION),
  });

  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap, {
    requireSync: true,
  });
  /** The first page is the one of the server, whatever the address asks for. */
  private readonly isReady = signal(false);
  protected readonly isNarrow = signal(false);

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
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const narrow = window.matchMedia(NARROW);
      const follow = () => this.isNarrow.set(narrow.matches);
      follow();
      narrow.addEventListener('change', follow);
      destroyRef.onDestroy(() => narrow.removeEventListener('change', follow));
      this.isReady.set(true);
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
    void this.goTo(circle);
  }

  /** Once its panel is there. */
  private showChosen() {
    afterNextRender(
      () => {
        if (this.chosen()) {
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
    void this.goTo(chosen === parent ? (parent?.parent ?? null) : parent);
  }

  /** Null, or the circle that holds them all: the seasons. */
  protected async goTo(circle: Circle | null): Promise<void> {
    // From now on, the page stays where the visitor put it
    this.arrival?.destroy();
    const target = circle ?? this.tree()?.root;
    if (!target) {
      return;
    }
    if (target.id === (this.chosen()?.id ?? '')) {
      // Already there, but the visitor may have moved by himself
      this.map()?.show(openedBy(target));
      return;
    }
    await this.change({ dans: target.id || null });
  }

  protected toggleCreative() {
    const isOn = this.isCreativeOn();
    this.creativeStatus.update((status) =>
      status === 'failed' ? 'idle' : status,
    );
    void this.change({
      creatif: isOn ? null : '1',
      // A creative place cannot stay chosen without its server
      ...(isOn && this.chosenId()?.startsWith(CREATIVE) ? { dans: null } : {}),
    });
  }

  protected toggleFamily(family: Family) {
    this.family.update((current) => (current === family ? null : family));
  }

  /** The circles and what is beside or under them fill the window. */
  private bringIntoView() {
    const stage = this.stage()?.nativeElement;
    if (stage && stage.getBoundingClientRect().bottom > window.innerHeight) {
      stage.scrollIntoView();
    }
  }

  /** In the address, so that « Previous » undoes it. The page does not move. */
  private change(queryParams: Record<string, string | null>) {
    return this.router.navigate([], {
      queryParams,
      queryParamsHandling: 'merge',
      scroll: 'manual',
    });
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
