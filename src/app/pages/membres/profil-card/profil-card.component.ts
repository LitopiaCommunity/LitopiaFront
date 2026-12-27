import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { siteDate } from '../../../archive/dates';
import { counted, typeset } from '../../../archive/french-text';
import { roleLabel } from '../../../utils/user-default';
import { LONG_NAME, MemberCard, VERY_LONG_NAME } from '../member-cards';

/** A member of the list. It leads to his page. */
@Component({
  selector: 'app-profil-card',
  imports: [NgTemplateOutlet, PlayerHeadComponent, RouterLink],
  templateUrl: './profil-card.component.html',
  styleUrl: './profil-card.component.scss',
})
export class ProfilCardComponent {
  readonly member = input.required<MemberCard>();

  /** For a list by date of activity: otherwise the card tells when he arrived. */
  readonly showsActivity = input(false);

  /** « Dernière connexion : 3 août 2026 », « Arrivée : 1er mai 2017 », « 3 saisons » */
  readonly since = computed(() => {
    const { acceptedAt, lastActivity, seasons } = this.member();
    if (this.showsActivity() && lastActivity) {
      return `Dernière connexion : ${siteDate(lastActivity)}`;
    }
    if (acceptedAt) {
      return `Arrivée : ${siteDate(acceptedAt)}`;
    }
    return seasons.length > 0 ? counted(seasons.length, 'saison') : '';
  });

  protected readonly longName = LONG_NAME;
  protected readonly veryLongName = VERY_LONG_NAME;
  protected readonly roleLabel = roleLabel;
  protected readonly typeset = typeset;
}
