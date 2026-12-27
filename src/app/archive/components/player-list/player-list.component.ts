import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
} from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { counted, simplified } from '../../french-text';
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

  private readonly injector = inject(Injector);
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Empty for a few spaces. */
  private readonly searched = computed(() => simplified(this.search()));
  readonly found = computed(() =>
    this.players().filter(({ name }) =>
      simplified(name).includes(this.searched()),
    ),
  );
  /** A search shows all that it finds. */
  readonly isFolded = computed(
    () =>
      !this.expanded() &&
      this.searched() === '' &&
      this.players().length > FOLD_FROM,
  );
  readonly result = computed(() => {
    if (this.searched() === '') {
      return '';
    }
    const count = this.found().length;
    return count === 0
      ? 'Aucun joueur de ce nom'
      : `${counted(count, 'joueur')} sur ${this.players().length}`;
  });

  protected readonly filterFrom = FILTER_FROM;
  protected readonly maxShown = MAX_SHOWN;

  /** The button goes away: the focus moves to the first of the players that appear. */
  protected showAll() {
    this.expanded.set(true);
    afterNextRender(
      () =>
        this.element.querySelectorAll<HTMLElement>('li a')[MAX_SHOWN].focus(),
      { injector: this.injector },
    );
  }
}
