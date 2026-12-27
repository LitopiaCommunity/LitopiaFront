import { Component, computed, input } from '@angular/core';
import { GroupCard } from '../../../apis/archive-api';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { counted, typeset } from '../../../archive/french-text';
import { groupType } from '../../../archive/labels';

/** A group in a list: its type, its name, what it was, when it lived. A few have a picture. */
@Component({
  selector: 'app-group-card',
  imports: [ArchiveImageComponent, BadgeComponent, FicheLinkComponent],
  templateUrl: './group-card.component.html',
  styleUrl: './group-card.component.scss',
})
export class GroupCardComponent {
  readonly group = input.required<GroupCard>();

  readonly type = computed(() => groupType(this.group().type).label);
  /** « 7 saisons · 5 membres · 37 événements ». A single season is the title of the list. */
  readonly counts = computed(() => {
    const { memberCount, eventCount, seasons } = this.group();
    return [
      seasons.length > 1 && counted(seasons.length, 'saison'),
      memberCount > 0 && counted(memberCount, 'membre'),
      eventCount > 0 && counted(eventCount, 'événement'),
    ]
      .filter((count) => count !== false)
      .map((count) => count.replace(' ', '\u00a0'))
      .join(' · ');
  });

  protected readonly typeset = typeset;
}
