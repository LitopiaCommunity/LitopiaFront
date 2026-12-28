import { Component, input } from '@angular/core';
import { typeset } from '../../french-text';
import { PLAYER_TIES } from '../../labels';
import { BadgeComponent } from '../badge/badge.component';
import { doubtOf, Tie } from './relations';
import { TieIconComponent } from './tie-icon.component';

/** What links two players, link by link: its type, its seasons, and what the archive says of it. */
@Component({
  selector: 'app-tie-notes',
  imports: [BadgeComponent, TieIconComponent],
  templateUrl: './tie-notes.component.html',
  styleUrl: './tie-notes.component.scss',
})
export class TieNotesComponent {
  readonly ties = input.required<readonly Tie[]>();

  protected readonly labels = PLAYER_TIES;
  protected readonly doubtOf = doubtOf;
  protected readonly typeset = typeset;
}
