import { Component, computed, input, output } from '@angular/core';
import { capitalized, counted } from '../../french-text';
import { ActiveMonth } from '../activity-chart/activity';
import { COLUMNS, groundOf, outlineOf, ROWS, soilOf } from './terrain';

/**
 * The ground under the picture that opens a fiche. For a season, its hills are its months; a click on one
 * chooses it. Only for the mouse: the chart of the timeline offers the same to everybody.
 */
@Component({
  selector: 'app-terrain',
  templateUrl: './terrain.component.html',
  styleUrl: './terrain.component.scss',
  host: { 'aria-hidden': 'true' },
})
export class TerrainComponent {
  /** What draws the hills when there are no months: always the same ones for a fiche. */
  readonly seed = input.required<string>();
  readonly months = input<readonly ActiveMonth[]>([]);
  /** The id of the month that the visitor chooses. */
  readonly chosen = output<string>();

  private readonly ground = computed(() =>
    groundOf(
      this.months().map(({ events }) => events.length),
      this.seed(),
    ),
  );
  readonly turf = computed(() => outlineOf(this.ground()));
  readonly soil = computed(() => outlineOf(soilOf(this.ground())));
  readonly places = computed(() =>
    this.months().map(({ id, label, events }) => ({
      id,
      label: `${capitalized(label)} : ${counted(events.length, 'événement')}`,
      isEmpty: events.length === 0,
    })),
  );

  protected readonly viewBox = `0 0 ${COLUMNS} ${ROWS}`;
}
