import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeasonId } from '../../../apis/archive-api';
import { fichePath } from '../../../archive/fiche-path';
import { counted, formatNumber, typeset } from '../../../archive/french-text';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { RevealDirective } from '../../../motion/reveal.directive';
import { hoursLabel, PlayedSeasonRow, presenceLabel } from '../played-seasons';

/** So that the smallest bar can still be seen, as a share of the highest one. */
const MIN_SHARE = 0.03;

/**
 * The seasons of a player, a column for each: over the ground, as high as its events; under it, as deep
 * as the time he played. Each side has its own scale. On a phone, the columns lie down.
 */
@Component({
  selector: 'app-member-season-chart',
  imports: [RevealDirective, RouterLink],
  templateUrl: './season-chart.component.html',
  styleUrl: './season-chart.component.scss',
})
export class SeasonChartComponent {
  readonly seasons = input.required<readonly PlayedSeasonRow[]>();
  readonly record = input<{ year: number; count: number } | null>(null);

  readonly hasHours = computed(() =>
    this.seasons().some(({ hours }) => hours !== null),
  );
  readonly someHoursMissing = computed(
    () => this.hasHours() && this.seasons().some(({ hours }) => hours === null),
  );
  readonly bars = computed(() => {
    const seasons = this.seasons();
    const mostEvents = Math.max(...seasons.map((row) => row.eventCount));
    const mostHours = Math.max(...seasons.map(({ hours }) => hours ?? 0));
    return seasons.map((row) => ({
      id: row.season.id,
      name: row.season.name,
      color: SEASON_COLORS[row.season.id as SeasonId],
      path: fichePath('season', row.season.slug),
      label: labelOf(row),
      eventCount: row.eventCount,
      events: shareOf(row.eventCount, mostEvents),
      hours: shareOf(row.hours ?? 0, mostHours),
      hoursText: shortHours(row.hours),
    }));
  });
  readonly dated = computed(() =>
    this.seasons().flatMap((row) => {
      const presence = presenceLabel(row);
      return presence
        ? [{ name: row.season.name, presence: typeset(presence) }]
        : [];
    }),
  );

  protected readonly counted = counted;
}

function shareOf(value: number, most: number): number {
  return value > 0 ? Math.max(MIN_SHARE, value / most) : 0;
}

/** « 287 h », « < 1 h », « – » when nobody knows. */
function shortHours(hours: number | null): string {
  if (hours === null) {
    return '–';
  }
  return typeset(hours < 1 ? '< 1 h' : `${formatNumber(Math.round(hours))} h`);
}

/** « Saison 4 : 83 événements, 287 h de jeu, du 1er mars 2020 au 29 juin 2021 » */
function labelOf(row: PlayedSeasonRow): string {
  const facts = [
    row.eventCount > 0 ? counted(row.eventCount, 'événement') : null,
    row.hours !== null ? `${hoursLabel(row.hours)} de jeu` : null,
    presenceLabel(row),
  ].filter(Boolean);
  return typeset(
    `${row.season.name} : ${facts.length > 0 ? facts.join(', ') : 'présence connue, sans détail'}`,
  );
}
