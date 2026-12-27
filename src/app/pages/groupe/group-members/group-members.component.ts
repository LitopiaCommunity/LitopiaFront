import { Component, input } from '@angular/core';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { RevealDirective } from '../../../motion/reveal.directive';
import { MemberCard } from './group-members';

/** The members of a group, with their heads and their main roles. */
@Component({
  selector: 'app-group-members',
  imports: [FicheLinkComponent, PlayerHeadComponent, RevealDirective],
  templateUrl: './group-members.component.html',
  styleUrl: './group-members.component.scss',
})
export class GroupMembersComponent {
  readonly members = input.required<readonly MemberCard[]>();
}
