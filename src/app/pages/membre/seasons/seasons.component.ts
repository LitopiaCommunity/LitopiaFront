import { Component, computed, input } from '@angular/core';
import { FicheChipsComponent } from '../../../archive/components/fiche-chips/fiche-chips.component';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { typeset } from '../../../archive/french-text';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { SeasonId } from '../../../apis/archive-api';
import {
  hasDetails,
  hoursLabel,
  PlayedSeasonRow,
  presenceLabel,
} from '../played-seasons';

/** The seasons of a player, with a bar as long as the time he spent in each of them. */
@Component({
  selector: 'app-member-seasons',
  imports: [FicheChipsComponent, FicheLinkComponent],
  templateUrl: './seasons.component.html',
  styleUrl: './seasons.component.scss',
})
export class SeasonsComponent {
  readonly seasons = input.required<readonly PlayedSeasonRow[]>();

  /** Those that have something to say; the others are only named. */
  readonly detailed = computed(() => this.seasons().filter(hasDetails));
  readonly others = computed(() =>
    this.seasons()
      .filter((row) => !hasDetails(row))
      .map(({ season }) => season),
  );
  private readonly timed = computed(() =>
    this.seasons().filter(({ hours }) => hours !== null),
  );
  /** The bar of a single season would not say anything. */
  readonly hasBars = computed(() => this.timed().length > 1);
  readonly someHoursMissing = computed(
    () =>
      this.timed().length > 0 && this.timed().length < this.seasons().length,
  );
  private readonly mostHours = computed(() =>
    Math.max(...this.seasons().map(({ hours }) => hours ?? 0)),
  );

  protected readonly hoursLabel = hoursLabel;
  protected readonly presenceLabel = presenceLabel;
  protected readonly typeset = typeset;

  /** « 2 h · du 21 juillet 2020 au 22 juillet 2020 », in the place of the bar */
  protected detailOf(row: PlayedSeasonRow): string {
    const hours = row.hours === null ? null : hoursLabel(row.hours);
    return [hours, presenceLabel(row)].filter(Boolean).join(' · ');
  }

  protected colorOf({ season }: PlayedSeasonRow): string {
    return SEASON_COLORS[season.id as SeasonId];
  }

  /** In percent of the longest one. */
  protected widthOf(hours: number): number {
    return Math.round((hours / this.mostHours()) * 100);
  }
}
