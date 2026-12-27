import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap } from 'rxjs';
import { ArchivePubliqueService } from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { GroupArcsComponent } from '../../archive/components/group-arcs/group-arcs.component';
import { GroupNetworkComponent } from '../../archive/components/group-network/group-network.component';
import { WhoWasWhereComponent } from '../../archive/components/who-was-where/who-was-where.component';
import { FactionsLoader } from '../../archive/factions/factions-loader.service';
import { groupPageNetwork } from '../../archive/factions/group-page-network';
import { SeasonCards } from '../../archive/season-cards.service';
import { GROUPS } from '../../archive/trail';
import { injectTransferred } from '../../utils/transferred';

const TITLE = 'Les groupes en images';

/** Rich and poor cases: from seven neighbours to a single one. */
const EXAMPLES = [
  { id: 'likorp', name: 'LICorp' },
  { id: 'xilidia', name: 'Principauté de Xilidia' },
  { id: 'litodieux', name: 'Litodieux' },
  { id: 'union-litopiste', name: 'Union Litopiste' },
  { id: 'sus-society', name: 'SuS Society' },
  { id: 'alliance-d-elendil', name: 'Alliance d’Elendil' },
];

/**
 * To look at the charts of the groups before they join /groupes and the page of a group. No link leads
 * here, and search engines are told to leave it out: to be removed with its route once they are there.
 */
@Component({
  selector: 'app-demo-factions',
  imports: [
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GroupArcsComponent,
    GroupNetworkComponent,
    WhoWasWhereComponent,
  ],
  templateUrl: './demo-factions.component.html',
  styleUrl: './demo-factions.component.scss',
})
export class DemoFactionsComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly factions = inject(FactionsLoader);
  private readonly transferred = injectTransferred();
  private readonly seasonCards = inject(SeasonCards);

  readonly page = injectListPage({
    load: () => this.transferred('factions', () => this.factions.load()),
    seo: () => ({ title: `${TITLE} – Litopia`, noindex: true }),
  });
  readonly view = computed(() => foundView(this.page()));
  readonly seasons = this.seasonCards.all;

  readonly example = signal(EXAMPLES[0].id);
  readonly network = toSignal(
    toObservable(this.example).pipe(
      switchMap((id) =>
        this.archive.getGroupPage(id).pipe(
          map(groupPageNetwork),
          // The other charts stay
          catchError(() => of(null)),
        ),
      ),
    ),
    { initialValue: null },
  );

  protected readonly loadWhole = () => this.factions.load();
  protected readonly title = TITLE;
  protected readonly trail = [GROUPS, { name: TITLE, path: '' }];
  protected readonly examples = EXAMPLES;

  constructor() {
    this.seasonCards.load();
  }
}
