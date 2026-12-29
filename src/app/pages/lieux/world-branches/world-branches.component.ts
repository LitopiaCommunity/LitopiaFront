import {
  afterNextRender,
  Component,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArchivePubliqueService, WorldCard } from '../../../apis/archive-api';
import { PlaceBranchesComponent } from '../../../archive/components/place-branches/place-branches.component';
import { worldPath } from '../../../archive/fiche-path';
import { PlaceBranch, sortedBranches } from '../../../archive/place-branch';
import { RecentViews } from '../../../archive/recent-views.service';
import { refsOf, refTable } from '../../../archive/refs';
import { UnfoldDirective } from '../../../motion/unfold.directive';

type Branches = Pick<PlaceBranch, 'sets' | 'alone'>;

/**
 * The card of a world, and all its places, unfolded under the row of the card. They are only asked for then:
 * without JavaScript, the card already leads to its list.
 */
@Component({
  selector: 'app-world-branches',
  imports: [PlaceBranchesComponent, RouterLink, UnfoldDirective],
  templateUrl: './world-branches.component.html',
  styleUrl: './world-branches.component.scss',
})
export class WorldBranchesComponent {
  readonly world = input.required<WorldCard>();

  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);

  private readonly unfolding = viewChild(UnfoldDirective);

  /** The only place of a world is on its page. */
  protected readonly canUnfold = computed(() => this.world().placeCount > 1);
  protected readonly isReady = signal(false);
  protected readonly branches = signal<Branches | null>(null);
  protected readonly status = signal<'idle' | 'loading' | 'failed'>('idle');
  protected readonly worldPath = worldPath;

  constructor() {
    afterNextRender(() => this.isReady.set(true));
  }

  protected onToggle(event: Event) {
    const { open } = event.target as HTMLDetailsElement;
    if (!open || this.branches() || this.status() === 'loading') {
      return;
    }
    const { id } = this.world();
    this.status.set('loading');
    this.recent
      .get(`world/${id}`, () => this.archive.getWorldPage(id))
      .subscribe({
        next: ({ places, tree, refs }) => {
          const table = refTable(refs);
          const inside = new Set(Object.values(tree).flat());
          const roots = places.filter((place) => !inside.has(place));
          this.show('idle', sortedBranches(refsOf(roots, table), tree, table));
        },
        error: () => this.show('failed', null),
      });
  }

  /** The panel is already open: it grows to its new content. */
  private show(status: 'idle' | 'failed', branches: Branches | null) {
    this.unfolding()?.resize(() => {
      this.branches.set(branches);
      this.status.set(status);
    });
  }
}
