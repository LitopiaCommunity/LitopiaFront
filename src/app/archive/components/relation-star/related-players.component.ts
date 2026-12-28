import { Component, input } from '@angular/core';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';
import { PlayerHeadComponent } from '../player-head/player-head.component';
import { RelatedPlayer } from './relations';
import { TieNotesComponent } from './tie-notes.component';

/** The people around a player in cards, with all that links them. */
@Component({
  selector: 'app-related-players',
  imports: [FicheLinkComponent, PlayerHeadComponent, TieNotesComponent],
  template: `<ul>
    @for (person of people(); track person.player.id) {
      <li>
        <app-player-head
          [name]="person.player.name"
          [mcUuid]="person.player.mcUuid"
        />
        <div>
          <p>
            <app-fiche-link class="stretched" [fiche]="person.player" />
          </p>
          <app-tie-notes [ties]="person.ties" />
        </div>
      </li>
    }
  </ul>`,
  styleUrl: './related-players.component.scss',
})
export class RelatedPlayersComponent {
  readonly people = input.required<readonly RelatedPlayer[]>();
}
