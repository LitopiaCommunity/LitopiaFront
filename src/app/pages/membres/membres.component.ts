import { afterNextRender, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { tap } from 'rxjs';
import { UserEntity } from '../../apis/litopia-api';
import { FooterComponent } from '../../layout/footer/footer.component';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';
import { SeoService } from '../../utils/seo.service';
import { injectPageStatus } from '../../utils/ssr-response';
import { matching, sorted, SortType } from './member-cards';
import { MemberCardsService } from './member-cards.service';
import { ProfilCardComponent } from './profil-card/profil-card.component';

const SAVED_SEARCH = 'membersSearch';
const SAVED_SORT = 'membersSort';

const SORTS: readonly { type: SortType; label: string }[] = [
  { type: 'lastActivity', label: 'Date d’activité' },
  { type: 'arivalDate', label: 'Date d’arrivée' },
  { type: 'playerRole', label: 'Rôle' },
  { type: 'playerName', label: 'Nom' },
];

@Component({
  selector: 'app-membres',
  imports: [
    FooterComponent,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    PageHeaderComponent,
    ProfilCardComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './membres.component.html',
  styleUrls: ['./membres.component.scss'],
})
export class MembresComponent {
  private readonly setPageStatus = injectPageStatus();

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly sortControl = new FormControl<SortType>('lastActivity', {
    nonNullable: true,
  });
  private readonly search = toSignal(this.searchControl.valueChanges, {
    initialValue: '',
  });
  private readonly sort = toSignal(this.sortControl.valueChanges, {
    initialValue: this.sortControl.value,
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

  readonly uniqueGods = computed(() => this.withRole('unique-god'));
  readonly litogods = computed(() => this.withRole('litogod'));
  private readonly others = computed(() =>
    this.cards().filter(
      ({ role }) => role !== 'unique-god' && role !== 'litogod',
    ),
  );
  /** The members shown: filtered by the search, then sorted. */
  readonly members = computed(() =>
    sorted(matching(this.others(), this.search()), this.sort()),
  );
  readonly isEmptySearch = computed(
    () => this.others().length > 0 && this.members().length === 0,
  );

  protected readonly sorts = SORTS;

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

  private withRole(role: UserEntity.RoleEnum) {
    return sorted(
      this.cards().filter((card) => card.role === role),
      'lastActivity',
    );
  }
}
