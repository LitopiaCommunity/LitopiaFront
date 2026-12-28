import {
  Component,
  computed,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { LIST_PATHS } from '../../fiche-path';
import { counted } from '../../french-text';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';
import { PlayerHeadComponent } from '../player-head/player-head.component';
import { RelatedPlayersComponent } from './related-players.component';
import { Relations } from './relations';
import { StarGraphComponent } from './star-graph.component';

/** With one or two people, a star would be a line: cards tell more. */
const STAR_FROM = 3;

/**
 * The people around a player: a star, and under it the same links in a list, folded, with all that the
 * archive says of them. Fewer people are only in cards. Someone without any link has those he met the most.
 * `relationsOf()` gives the relations, or null when the page has nothing to show.
 */
@Component({
  selector: 'app-relation-star',
  imports: [
    FicheLinkComponent,
    PlayerHeadComponent,
    RelatedPlayersComponent,
    RouterLink,
    StarGraphComponent,
  ],
  templateUrl: './relation-star.component.html',
  styleUrl: './relation-star.component.scss',
})
export class RelationStarComponent {
  readonly relations = input.required<Relations>();

  protected readonly hasStar = computed(
    () => this.relations().people.length >= STAR_FROM,
  );
  protected readonly linkCount = computed(() =>
    this.relations().people.reduce((sum, { ties }) => sum + ties.length, 0),
  );

  private readonly details =
    viewChild<ElementRef<HTMLDetailsElement>>('details');

  /** The list opens where the visitor is, and the keyboard goes on from it. */
  protected openList() {
    const details = this.details()?.nativeElement;
    if (details) {
      details.open = true;
      details.querySelector('summary')?.focus({ preventScroll: true });
      details.scrollIntoView({ block: 'start' });
    }
  }

  protected readonly networkPath = LIST_PATHS.network;
  protected readonly counted = counted;
}
