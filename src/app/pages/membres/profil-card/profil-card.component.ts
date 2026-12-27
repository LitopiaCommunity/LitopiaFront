import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { siteDate } from '../../../archive/dates';
import { counted, typeset } from '../../../archive/french-text';
import { roleLabel } from '../../../utils/user-default';
import { MemberCard } from '../member-cards';

/** A member of the list. It leads to his page. */
@Component({
  selector: 'app-profil-card',
  imports: [NgTemplateOutlet, PlayerHeadComponent, RouterLink],
  templateUrl: './profil-card.component.html',
  styleUrl: './profil-card.component.scss',
})
export class ProfilCardComponent {
  readonly member = input.required<MemberCard>();

  protected readonly counted = counted;
  protected readonly roleLabel = roleLabel;
  protected readonly siteDate = siteDate;
  protected readonly typeset = typeset;
}
