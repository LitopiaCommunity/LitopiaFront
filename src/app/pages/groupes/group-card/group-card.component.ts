import { Component, computed, input } from '@angular/core';
import { SeasonId } from '../../../apis/archive-api';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { counted, typeset } from '../../../archive/french-text';
import { groupType } from '../../../archive/labels';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { ListedGroup } from '../group-list';

/** A group in a list: its type, its name, what it was, when it lived. A few have a picture. */
@Component({
  selector: 'app-group-card',
  imports: [ArchiveImageComponent, BadgeComponent, FicheLinkComponent],
  templateUrl: './group-card.component.html',
  styleUrl: './group-card.component.scss',
})
export class GroupCardComponent {
  readonly group = input.required<ListedGroup>();

  readonly type = computed(() => groupType(this.group().type).label);
  /** « 5 membres · 37 événements » */
  readonly counts = computed(() => {
    const { memberCount, eventCount } = this.group();
    return [
      memberCount > 0 && counted(memberCount, 'membre'),
      eventCount > 0 && counted(eventCount, 'événement'),
    ]
      .filter(Boolean)
      .join(' · ');
  });

  protected readonly typeset = typeset;

  protected colorOf(season: string): string {
    return SEASON_COLORS[season as SeasonId];
  }
}
