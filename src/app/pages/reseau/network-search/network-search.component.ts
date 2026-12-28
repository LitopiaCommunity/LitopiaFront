import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { fichePath } from '../../../archive/fiche-path';
import { counted } from '../../../archive/french-text';
import { searched } from '../network-choice';
import { Network } from '../network-view';

const MAX_FOUND = 7;

/** Finds a player and puts him in the middle. Someone that no link names has his fiche. */
@Component({
  selector: 'app-network-search',
  imports: [PlayerHeadComponent],
  templateUrl: './network-search.component.html',
  styleUrl: './network-search.component.scss',
  host: { '(focusout)': 'onLeave($event)' },
})
export class NetworkSearchComponent {
  readonly network = input.required<Network>();
  /** By his rank. */
  readonly picked = output<number>();

  private readonly router = inject(Router);

  protected readonly text = signal('');
  protected readonly isOpen = signal(false);
  /** The one that Enter chooses. */
  protected readonly current = signal(0);

  protected readonly found = computed(() => {
    const { players, alone } = this.network();
    const linked = searched(players, this.text(), MAX_FOUND).map((player) => ({
      player,
      rank: players.indexOf(player),
      detail: counted(player.known, 'joueur lié', 'joueurs liés'),
    }));
    const others = searched(alone, this.text(), MAX_FOUND - linked.length).map(
      (player) => ({ player, rank: null, detail: 'aucun lien connu' }),
    );
    return [...linked, ...others];
  });
  protected readonly isShown = computed(
    () => this.isOpen() && this.text().trim() !== '',
  );

  protected type(text: string) {
    this.text.set(text);
    this.current.set(0);
    this.isOpen.set(true);
  }

  protected choose(index: number) {
    const found = this.found().at(index);
    if (!found) {
      return;
    }
    this.text.set('');
    this.isOpen.set(false);
    if (found.rank === null) {
      void this.router.navigateByUrl(fichePath('player', found.player.slug));
    } else {
      this.picked.emit(found.rank);
    }
  }

  protected onKey(event: KeyboardEvent) {
    const { length } = this.found();
    if (event.key === 'Enter') {
      this.choose(this.current());
    } else if (event.key === 'Escape' && this.isShown()) {
      this.isOpen.set(false);
    } else if (event.key === 'ArrowDown' && length > 0) {
      this.current.update((index) => (index + 1) % length);
    } else if (event.key === 'ArrowUp' && length > 0) {
      this.current.update((index) => (index - 1 + length) % length);
    } else {
      return;
    }
    event.preventDefault();
  }

  protected onLeave({ relatedTarget, currentTarget }: FocusEvent) {
    const isInside = (currentTarget as Element).contains(
      relatedTarget as Node | null,
    );
    if (!isInside) {
      this.isOpen.set(false);
    }
  }
}
