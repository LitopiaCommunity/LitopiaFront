import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import {
  ArchivePubliqueService,
  PlayerLinkType,
  SeasonId,
} from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { KeepExploringComponent } from '../../archive/components/keep-exploring/keep-exploring.component';
import { PlayerHeadComponent } from '../../archive/components/player-head/player-head.component';
import {
  doubtOf,
  TIE_TYPES,
} from '../../archive/components/relation-star/relations';
import { TieIconComponent } from '../../archive/components/relation-star/tie-icon.component';
import { injectUnfold } from '../../archive/components/unfold';
import { fichePath, LIST_PATHS } from '../../archive/fiche-path';
import { listSeo } from '../../archive/fiche-seo';
import { counted, enumerate, formatNumber } from '../../archive/french-text';
import { PLAYER_LINKS } from '../../archive/labels';
import { SeasonCards } from '../../archive/season-cards.service';
import { SEASON_COLORS } from '../../archive/season-colors';
import { MEMBERS } from '../../archive/trail';
import { freshRequest } from '../../utils/fresh-request';
import { injectTransferred } from '../../utils/transferred';
import {
  chosenTies,
  EVERYTHING,
  isMember,
  neighboursOf,
  NetworkChoice,
  seasonCount,
  typeCounts,
} from './network-choice';
import { NetworkGraphComponent } from './network-graph/network-graph.component';
import { NetworkPanelComponent } from './network-panel/network-panel.component';
import { NetworkSearchComponent } from './network-search/network-search.component';
import { networkOf } from './network-view';
import { SeasonStripComponent } from './season-strip/season-strip.component';

const TITLE = 'Le réseau de Litopia';
const DESCRIPTION =
  'Amis, coéquipiers, rivaux : tous les liens connus entre les joueurs de Litopia, sur un seul dessin.';
const NETWORK = { name: 'Réseau', path: LIST_PATHS.network };
/** Under this width, the chosen player is in a sheet: see also the styles. */
const NARROW = '(max-width: 1000px)';
/** In milliseconds: how long « Revivre » stays on a season. */
const SEASON_TIME = 1700;
/** In the guide: where to start. */
const MOST_LINKED = 5;
/** The cards of the list, before the visitor asks for all of them. */
const MAX_CARDS = 12;
const MAX_CARDS_ON_PHONE = 5;

/**
 * All the ties between the players. The address names the chosen one (?joueur=), so that « Previous » goes
 * back to the one before. The server draws everybody: it keeps one page for every address.
 */
@Component({
  selector: 'app-reseau',
  imports: [
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    KeepExploringComponent,
    NetworkGraphComponent,
    NetworkPanelComponent,
    NetworkSearchComponent,
    PlayerHeadComponent,
    RouterLink,
    SeasonStripComponent,
    TieIconComponent,
  ],
  templateUrl: './reseau.component.html',
  styleUrl: './reseau.component.scss',
})
export class ReseauComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly seasonCards = inject(SeasonCards);
  private readonly transferred = injectTransferred();

  readonly page = injectListPage({
    load: () =>
      this.transferred('network', () =>
        this.archive
          .getNetworkPage('body', false, freshRequest())
          .pipe(map(networkOf)),
      ),
    seo: () => listSeo(NETWORK, TITLE, DESCRIPTION),
  });
  readonly network = computed(() => foundView(this.page()));

  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap, {
    requireSync: true,
  });
  /** The first page is the one of the server, whatever the address asks for. */
  private readonly isReady = signal(false);
  /** By his rank. */
  readonly chosen = computed(() => {
    const slug = this.isReady() ? this.params().get('joueur') : null;
    const rank =
      this.network()?.players.findIndex((player) => player.slug === slug) ?? -1;
    return rank < 0 ? null : rank;
  });

  readonly choice = signal<NetworkChoice>(EVERYTHING);
  protected readonly ties = computed(() => {
    const network = this.network();
    return network ? chosenTies(network, this.choice()) : [];
  });
  protected readonly types = computed(() => {
    const network = this.network();
    return network
      ? typeCounts(network, this.choice()).map(({ type, count }) => ({
          type,
          count,
          label: PLAYER_LINKS[type],
        }))
      : [];
  });
  /** What the dashes and the dots of the lines mean. */
  protected readonly doubts = (['probable', 'approx'] as const).map(
    (confidence) => ({ confidence, label: doubtOf(confidence) }),
  );
  protected readonly members = computed(() => {
    const choice = this.choice();
    return new Set(
      this.network()?.players.flatMap((player, rank) =>
        isMember(player, choice) ? [rank] : [],
      ),
    );
  });
  /** Empty as long as the seasons have no name. */
  protected readonly seasons = computed(() => {
    const network = this.network();
    const choice = this.choice();
    return network
      ? this.seasonCards.all().map(({ id, label }) => ({
          id,
          name: network.seasonNames[id] ?? label,
          label,
          color: SEASON_COLORS[id],
          count: seasonCount(network, choice, id),
        }))
      : [];
  });
  protected readonly season = computed(() => {
    const { season } = this.choice();
    const card = this.seasonCards.all().find(({ id }) => id === season);
    return card && this.network()
      ? { ...card, name: this.network()!.seasonNames[card.id] ?? card.label }
      : null;
  });
  protected readonly colors = SEASON_COLORS;
  protected readonly isPlaying = signal(false);
  private timer: ReturnType<typeof setInterval> | undefined;

  /** « 38 joueurs, 41 liens » */
  protected readonly result = computed(() => {
    const ties = this.ties();
    const linked = new Set(ties.flatMap(({ from, to }) => [from, to]));
    return `${counted(linked.size, 'joueur')}, ${counted(ties.length, 'lien')}`;
  });
  protected readonly isFiltered = computed(() => {
    const { type, season, group } = this.choice();
    return !!(type ?? season ?? group);
  });

  protected readonly mostLinked = computed(
    () => this.network()?.players.slice(0, MOST_LINKED) ?? [],
  );
  /** The same as the drawing, in words. */
  protected readonly cards = computed(() => {
    const network = this.network();
    return (
      network?.players.map((player, rank) => {
        const friends = neighboursOf(rank, network.ties);
        return {
          rank,
          player,
          path: fichePath('player', player.slug),
          types: TIE_TYPES.map((type) => ({
            type,
            label: PLAYER_LINKS[type],
            names: enumerate(
              friends
                .filter(({ ties }) => ties.some((tie) => tie.type === type))
                .map((friend) => network.players[friend.rank].name),
            ),
          })).filter(({ names }) => names !== ''),
        };
      }) ?? []
    );
  });
  protected readonly alone = computed(
    () =>
      this.network()?.alone.map((player) => ({
        player,
        path: fichePath('player', player.slug),
      })) ?? [],
  );
  protected readonly expanded = signal(false);
  protected readonly unfold = injectUnfold();
  protected readonly maxCards = MAX_CARDS;
  protected readonly maxOnPhone = MAX_CARDS_ON_PHONE;

  protected readonly title = TITLE;
  protected readonly description = DESCRIPTION;
  protected readonly trail = [MEMBERS, NETWORK];
  protected readonly counted = counted;
  protected readonly formatNumber = formatNumber;

  private readonly graph = viewChild(NetworkGraphComponent);
  private readonly panel = viewChild(NetworkPanelComponent);
  private readonly sheet = viewChild(NetworkPanelComponent, {
    read: ElementRef<HTMLElement>,
  });
  private readonly stage = viewChild<ElementRef<HTMLElement>>('stage');
  private readonly frame = viewChild<ElementRef<HTMLElement>>('frame');
  /** In pixels, the bottom of the drawing that the sheet hides. */
  protected readonly covered = signal(0);

  constructor() {
    this.seasonCards.load();
    afterNextRender(() => {
      this.isReady.set(true);
      // The address already names someone
      afterNextRender(() => this.chosen() !== null && this.bringIntoView(), {
        injector: this.injector,
      });
    });
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected toggleType(type: PlayerLinkType) {
    this.choice.update((choice) => ({
      ...choice,
      type: choice.type === type ? null : type,
    }));
  }

  /** Empty: all of them. */
  protected chooseGroup(group: string) {
    this.choice.update((choice) => ({ ...choice, group: group || null }));
  }

  protected chooseSeason(season: SeasonId | null) {
    this.stop();
    this.setSeason(season);
  }

  protected showEverything() {
    this.stop();
    this.choice.set(EVERYTHING);
  }

  /** The seasons that have ties, one after the other, then all of them again. */
  protected play() {
    if (this.isPlaying()) {
      this.chooseSeason(null);
      return;
    }
    const seasons = this.seasons().filter(({ count }) => count > 0);
    let next = 0;
    const step = () => {
      const season = seasons.at(next++);
      this.setSeason(season?.id ?? null);
      if (!season) {
        this.stop();
      }
    };
    this.isPlaying.set(true);
    this.timer = setInterval(step, SEASON_TIME);
    step();
  }

  /** Null: nobody any more. */
  protected async choose(rank: number | null, isFromKeyboard = false) {
    const left = this.chosen();
    if (rank !== null && rank === left) {
      // Already there, but the visitor may have moved by himself
      this.graph()?.show(rank);
      return;
    }
    const slug = rank === null ? null : this.network()?.players[rank].slug;
    await this.router.navigate([], {
      queryParams: { joueur: slug },
      queryParamsHandling: 'merge',
      scroll: 'manual',
    });
    afterNextRender(
      () => {
        if (isFromKeyboard) {
          if (rank !== null) {
            this.panel()?.focus();
          } else if (left !== null) {
            this.graph()?.focusOn(left);
          }
        }
        if (rank !== null) {
          this.bringIntoView();
        }
      },
      { injector: this.injector },
    );
  }

  /**
   * The drawing and what is beside it fill the window. On a phone, the sheet of the chosen player goes over
   * the bottom of the drawing: the camera then takes what is left.
   */
  private bringIntoView() {
    const stage = this.stage()?.nativeElement;
    const frame = this.frame()?.nativeElement;
    const sheet = this.sheet()?.nativeElement;
    if (!stage || !frame || !sheet) {
      return;
    }
    const isSheet = window.matchMedia(NARROW).matches;
    const { top, bottom } = stage.getBoundingClientRect();
    if (isSheet) {
      frame.scrollIntoView({ behavior: 'instant' });
      // Not where it is: it still rises. `bottom` is where it will stick, above the bar of the site
      const sheetTop =
        window.innerHeight -
        parseFloat(getComputedStyle(sheet).bottom) -
        sheet.offsetHeight;
      const hidden = frame.getBoundingClientRect().bottom - sheetTop;
      this.covered.set(Math.max(0, hidden));
    } else if (top < 0 || bottom > window.innerHeight) {
      stage.scrollIntoView();
    }
  }

  private setSeason(season: SeasonId | null) {
    this.choice.update((choice) => ({ ...choice, season }));
  }

  private stop() {
    clearInterval(this.timer);
    this.isPlaying.set(false);
  }
}
