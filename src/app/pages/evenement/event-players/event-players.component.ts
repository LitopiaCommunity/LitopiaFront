import { Component, input } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { enumerate, typeset } from '../../../archive/french-text';
import { RevealDirective } from '../../../motion/reveal.directive';
import { EventPlayer } from '../event-view';

/** The players of an event, each with his group of that time, then those who have no fiche. */
@Component({
  selector: 'app-event-players',
  imports: [FicheLinkComponent, PlayerHeadComponent, RevealDirective],
  templateUrl: './event-players.component.html',
  styleUrl: './event-players.component.scss',
})
export class EventPlayersComponent {
  readonly players = input.required<readonly EventPlayer[]>();
  readonly others = input.required<readonly string[]>();

  protected readonly enumerate = enumerate;
  protected readonly typeset = typeset;

  /** « LICorp », for « LICorp (Litopian ImproV Corporation) »: the card is narrow. */
  protected shortNameOf({ name }: FicheRef): string {
    return typeset(name.replace(/ \([^)]*\)$/, ''));
  }
}
