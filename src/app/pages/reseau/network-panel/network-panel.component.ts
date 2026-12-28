import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  injectArchiveFile,
  playerBodyFile,
} from '../../../archive/archive-file';
import { ImageErrorDirective } from '../../../archive/components/archive-image/image-error.directive';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { TieIconComponent } from '../../../archive/components/relation-star/tie-icon.component';
import { TieNotesComponent } from '../../../archive/components/relation-star/tie-notes.component';
import { fichePath } from '../../../archive/fiche-path';
import { counted } from '../../../archive/french-text';
import { neighboursOf, toldTies } from '../network-choice';
import { Network, NetworkTie } from '../network-view';

/** The chosen player, beside the drawing: who he is, then all those he is linked to and what is told of it. */
@Component({
  selector: 'app-network-panel',
  imports: [
    ImageErrorDirective,
    PlayerHeadComponent,
    RouterLink,
    TieIconComponent,
    TieNotesComponent,
  ],
  templateUrl: './network-panel.component.html',
  styleUrl: './network-panel.component.scss',
  host: { '(keydown.escape)': 'closed.emit()' },
})
export class NetworkPanelComponent {
  readonly network = input.required<Network>();
  readonly rank = input.required<number>();
  /** Those that the choices of the visitor keep. */
  readonly ties = input.required<readonly NetworkTie[]>();

  readonly closed = output<void>();
  /** Someone else, by his rank: from friend to friend, one crosses the whole community. */
  readonly picked = output<number>();

  private readonly archiveFile = injectArchiveFile();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly title = viewChild<ElementRef<HTMLElement>>('title');

  protected readonly player = computed(
    () => this.network().players[this.rank()],
  );
  protected readonly path = computed(() =>
    fichePath('player', this.player().slug),
  );
  protected readonly group = computed(() => {
    const { mainGroup } = this.player();
    const group = this.network().groups.find(({ id }) => id === mainGroup);
    return group && { name: group.name, path: fichePath('group', group.slug) };
  });
  protected readonly detail = computed(() => {
    const { seasons, events } = this.player();
    return [
      seasons.length > 0 && counted(seasons.length, 'saison'),
      events > 0 && counted(events, 'événement'),
    ]
      .filter(Boolean)
      .join(' · ');
  });
  protected readonly body = linkedSignal(() => {
    const { mcUuid } = this.player();
    return mcUuid && this.archiveFile(playerBodyFile(mcUuid));
  });

  protected readonly friends = computed(() =>
    neighboursOf(this.rank(), this.ties()).map((friend) => {
      const player = this.network().players[friend.rank];
      return {
        rank: friend.rank,
        player,
        types: [...new Set(friend.ties.map(({ type }) => type))],
        ties: toldTies(this.network(), this.rank(), friend.ties),
        color: `var(--litopia-tie-${friend.type})`,
      };
    }),
  );
  protected readonly counted = counted;

  /** For someone who has chosen with the keyboard. */
  focus() {
    this.title()?.nativeElement.focus({ preventScroll: true });
  }

  protected pick(rank: number) {
    this.host.nativeElement.scrollTop = 0;
    this.picked.emit(rank);
  }
}
