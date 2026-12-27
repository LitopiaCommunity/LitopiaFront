import { booleanAttribute, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventCard } from '../../../apis/archive-api';
import { RevealDirective } from '../../../motion/reveal.directive';
import { ficheDate, machineDate } from '../../dates';
import { fichePath } from '../../fiche-path';
import { typeset } from '../../french-text';
import { SEASON_COLORS } from '../../season-colors';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { BadgeComponent } from '../badge/badge.component';

/** A few events told one after the other, each with its large picture, on one side then on the other. */
@Component({
  selector: 'app-moment-list',
  imports: [ArchiveImageComponent, BadgeComponent, RevealDirective, RouterLink],
  templateUrl: './moment-list.component.html',
  styleUrl: './moment-list.component.scss',
})
export class MomentListComponent {
  readonly events = input.required<readonly EventCard[]>();
  /**
   * Along a thread of the colour of the season, that fills as the visitor goes down. On a phone, side by
   * side instead: they slide under the finger. For the main moments of a page, that take its whole width.
   */
  readonly threaded = input(false, { transform: booleanAttribute });

  /** Two moments without a picture that follow each other share a row. */
  readonly halves = computed(() => {
    const events = this.events();
    const halves = new Set<EventCard>();
    events.forEach((event, index) => {
      const previous = events[index - 1];
      if (
        previous &&
        !previous.thumb &&
        !event.thumb &&
        !halves.has(previous)
      ) {
        halves.add(previous).add(event);
      }
    });
    return halves;
  });

  protected readonly colors = SEASON_COLORS;
  protected readonly ficheDate = ficheDate;
  protected readonly machineDate = machineDate;
  protected readonly typeset = typeset;

  protected pathOf(event: EventCard): string {
    return fichePath('event', event.slug);
  }
}
