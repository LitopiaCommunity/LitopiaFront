import {
  afterNextRender,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { tap } from 'rxjs';
import { PlaceSeason } from '../../apis/archive-api';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { KeepExploringComponent } from '../../archive/components/keep-exploring/keep-exploring.component';
import { TypeFilterComponent } from '../../archive/components/type-filter/type-filter.component';
import { capitalized, counted, formatNumber } from '../../archive/french-text';
import { theWorld } from '../../archive/labels';
import { MEMBERS } from '../../archive/trail';
import { RevealDirective } from '../../motion/reveal.directive';
import { SeoService } from '../../utils/seo.service';
import { injectPageStatus } from '../../utils/ssr-response';
import { MemberBannerComponent } from '../membre/member-banner/member-banner.component';
import {
  MemberCard,
  matching,
  roleChoices,
  SEASONS,
  sorted,
  SortType,
} from './member-cards';
import { MemberCardsService } from './member-cards.service';
import { MemberStatueComponent } from './member-statue/member-statue.component';
import { ProfilCardComponent } from './profil-card/profil-card.component';

const SAVED_SEARCH = 'membersSearch';
const SAVED_SORT = 'membersSort';

const SORTS: readonly { type: SortType; label: string }[] = [
  { type: 'lastActivity', label: 'Date d’activité' },
  { type: 'arivalDate', label: 'Date d’arrivée' },
  { type: 'playerRole', label: 'Rôle' },
  { type: 'playerName', label: 'Nom' },
];

/** All the players: those who run the server, in full, then all the others, that can be sorted out. */
@Component({
  selector: 'app-membres',
  imports: [
    FicheLayoutComponent,
    FicheSectionComponent,
    KeepExploringComponent,
    MemberBannerComponent,
    MemberStatueComponent,
    ProfilCardComponent,
    ReactiveFormsModule,
    RevealDirective,
    TypeFilterComponent,
  ],
  templateUrl: './membres.component.html',
  styleUrl: './membres.component.scss',
})
export class MembresComponent {
  private readonly setPageStatus = injectPageStatus();

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly sortControl = new FormControl<SortType>('lastActivity', {
    nonNullable: true,
  });
  readonly seasonControl = new FormControl<PlaceSeason | null>(null);
  /** Null: all of them. */
  readonly role = signal<string | null>(null);
  private readonly search = toSignal(this.searchControl.valueChanges, {
    initialValue: '',
  });
  readonly sort = toSignal(this.sortControl.valueChanges, {
    initialValue: this.sortControl.value,
  });
  private readonly season = toSignal(this.seasonControl.valueChanges, {
    initialValue: null,
  });

  /** Undefined until the answers arrive. */
  private readonly list = toSignal(
    inject(MemberCardsService)
      .load()
      .pipe(
        // A list that is not whole must not pass for the real one
        tap(({ isIncomplete }) => isIncomplete && this.setPageStatus(503)),
      ),
  );
  private readonly cards = computed(() => this.list()?.cards ?? []);

  readonly gods = computed(() =>
    sorted(this.cards().filter(isGod), 'playerRole'),
  );
  readonly others = computed(() => this.cards().filter((card) => !isGod(card)));
  readonly roles = computed(() => roleChoices(this.others()));
  /** The members shown: filtered, then sorted. */
  readonly members = computed(() => {
    const choices = {
      search: this.search(),
      role: this.role(),
      season: this.season(),
    };
    return sorted(matching(this.others(), choices), this.sort());
  });
  readonly result = computed(() => {
    const found = this.members().length;
    if (found === this.others().length) {
      return '';
    }
    return found === 0 ? 'Personne ne correspond.' : counted(found, 'joueur');
  });

  protected readonly title = 'Les joueurs de Litopia';
  protected readonly lead =
    'Ils ont bâti Litopia, un bloc après l’autre. Chacun a sa page.';
  protected readonly trail = [MEMBERS];
  protected readonly sorts = SORTS;
  protected readonly seasons = SEASONS.filter((id) => !id.startsWith('crea-'));
  protected readonly formatNumber = formatNumber;

  constructor() {
    inject(SeoService).generateTags({
      title: 'Litopia - Membres',
      description:
        'Tous les joueurs de Litopia depuis 2015 : leur page, leurs saisons, leurs groupes et leur candidature de l’époque.',
    });

    // Not before: the page must first be the one that the server has rendered
    afterNextRender(() => {
      this.searchControl.setValue(localStorage.getItem(SAVED_SEARCH) ?? '');
      const sort = SORTS.find(
        ({ type }) => type === localStorage.getItem(SAVED_SORT),
      );
      if (sort) {
        this.sortControl.setValue(sort.type);
      }
      this.searchControl.valueChanges.subscribe((value) =>
        localStorage.setItem(SAVED_SEARCH, value),
      );
      this.sortControl.valueChanges.subscribe((value) =>
        localStorage.setItem(SAVED_SORT, value),
      );
    });
  }

  /** « Saison 4 », « L’Ultime Saison » */
  protected seasonName(id: PlaceSeason): string {
    return capitalized(theWorld(id, id).replace(/^la /, ''));
  }
}

function isGod({ role }: MemberCard): boolean {
  return role === 'unique-god' || role === 'litogod';
}
