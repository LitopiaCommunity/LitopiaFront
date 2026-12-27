import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventCard } from '../../../apis/archive-api';
import { ficheDate, machineDate } from '../../dates';
import { fichePath } from '../../fiche-path';
import { withNoBreakSpaces } from '../../french-text';
import { SEASON_COLORS } from '../../season-colors';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { BadgeComponent } from '../badge/badge.component';

/** A few events told one after the other, each with its large picture, on one side then on the other. */
@Component({
  selector: 'app-moment-list',
  imports: [ArchiveImageComponent, BadgeComponent, RouterLink],
  templateUrl: './moment-list.component.html',
  styleUrl: './moment-list.component.scss',
})
export class MomentListComponent {
  readonly events = input.required<readonly EventCard[]>();

  protected readonly colors = SEASON_COLORS;
  protected readonly ficheDate = ficheDate;
  protected readonly machineDate = machineDate;
  protected readonly withNoBreakSpaces = withNoBreakSpaces;

  protected pathOf(event: EventCard): string {
    return fichePath('event', event.slug);
  }
}
