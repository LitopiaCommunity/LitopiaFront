import { Component, computed, linkedSignal, input } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { simplified } from '../../french-text';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';
import { PlayerHeadComponent } from '../player-head/player-head.component';

/** Above this number, a field finds a player by his name. */
const FILTER_FROM = 24;
/** Above this number, only the first ones are shown. A handful of others is not worth a button. */
const FOLD_FROM = 32;
const MAX_SHOWN = 24;

/** Players side by side, with their heads. All of them are in the page. */
@Component({
  selector: 'app-player-list',
  imports: [FicheLinkComponent, PlayerHeadComponent],
  templateUrl: './player-list.component.html',
  styleUrl: './player-list.component.scss',
})
export class PlayerListComponent {
  readonly players = input.required<readonly FicheRef[]>();

  // Another fiche starts again with the whole list
  readonly search = linkedSignal({
    source: this.players,
    computation: () => '',
  });
  readonly expanded = linkedSignal({
    source: this.players,
    computation: () => false,
  });

  readonly found = computed(() => {
    const search = simplified(this.search());
    return this.players().filter(({ name }) =>
      simplified(name).includes(search),
    );
  });
  /** A search shows all that it finds. */
  readonly isFolded = computed(
    () =>
      !this.expanded() &&
      this.search() === '' &&
      this.players().length > FOLD_FROM,
  );
  readonly result = computed(() => {
    if (this.search() === '') {
      return '';
    }
    const count = this.found().length;
    return count === 0
      ? 'Aucun joueur de ce nom'
      : `${count} sur ${this.players().length}`;
  });

  protected readonly filterFrom = FILTER_FROM;
  protected readonly maxShown = MAX_SHOWN;
}
