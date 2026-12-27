import { Component, input } from '@angular/core';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { typeset } from '../../../archive/french-text';
import { groupType } from '../../../archive/labels';
import { RevealDirective } from '../../../motion/reveal.directive';
import { PlayerGroup } from '../memberships';

/** The groups of a player, with his part in each of them. */
@Component({
  selector: 'app-member-groups',
  imports: [FicheLinkComponent, RevealDirective],
  templateUrl: './groups.component.html',
  styleUrl: './groups.component.scss',
})
export class GroupsComponent {
  readonly groups = input.required<readonly PlayerGroup[]>();

  protected readonly groupType = groupType;
  protected readonly typeset = typeset;
}
