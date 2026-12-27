import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Figure } from '../../../archive/components/infobox/infobox.component';
import { counted, formatNumber, typeset } from '../../../archive/french-text';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { CountUpDirective } from '../../../motion/count-up.directive';
import { Tenure, TenureYear } from '../tenure';

/** With fewer years, a row of blocks would not say « a long time ». */
const MIN_YEARS = 3;

/**
 * The first thing that the page of a player says, in very large: how long he has been there, with a block
 * per year, and his numbers. Each number leads to the section that lists what it counts.
 */
@Component({
  selector: 'app-member-headline',
  imports: [CountUpDirective, RouterLink],
  templateUrl: './headline.component.html',
  styleUrl: './headline.component.scss',
})
export class HeadlineComponent {
  readonly tenure = input.required<Tenure | null>();
  readonly figures = input.required<readonly Figure[]>();

  protected readonly minYears = MIN_YEARS;
  protected readonly colors = SEASON_COLORS;
  protected readonly formatNumber = formatNumber;
  protected readonly typeset = typeset;

  /** What goes on, or ends the sentence, after its first date. */
  protected afterSince({ length, isOneSeason }: Tenure): string {
    if (length) {
      return ', soit';
    }
    return isOneSeason ? ', le temps d’une saison.' : '.';
  }

  /** « 2020 : 82 événements » */
  protected titleOf({ year, eventCount, season }: TenureYear): string {
    if (!season) {
      return typeset(`${year} : aucune trace`);
    }
    return typeset(
      `${year} : ${eventCount > 0 ? counted(eventCount, 'événement') : 'vu en jeu'}`,
    );
  }
}
