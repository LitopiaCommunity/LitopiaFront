import { Component, computed, input, model, output } from '@angular/core';
import { SeasonId } from '../../../apis/archive-api';
import { counted } from '../../../archive/french-text';

/** A season, and how many ties it has. */
export interface SeasonBar {
  id: SeasonId;
  name: string;
  /** In a few letters: « S4 ». */
  label: string;
  color: string;
  count: number;
}

/** The least that a season with a tie shows, in parts of the highest one. */
const LOWEST = 0.12;

/** The seasons as the bars of a chart: each one keeps its ties only, and « Revivre » shows them in turn. */
@Component({
  selector: 'app-season-strip',
  templateUrl: './season-strip.component.html',
  styleUrl: './season-strip.component.scss',
})
export class SeasonStripComponent {
  readonly seasons = input.required<readonly SeasonBar[]>();
  /** Null: all of them. */
  readonly season = model.required<SeasonId | null>();
  readonly isPlaying = input(false);
  readonly played = output<void>();

  protected readonly bars = computed(() => {
    const most = Math.max(1, ...this.seasons().map(({ count }) => count));
    return this.seasons().map((season) => ({
      ...season,
      height: season.count > 0 ? Math.max(LOWEST, season.count / most) : 0,
      title: `${season.name} : ${counted(season.count, 'lien')}`,
    }));
  });

  protected toggle(id: SeasonId) {
    this.season.set(this.season() === id ? null : id);
  }
}
