import { Component, computed, input } from '@angular/core';
import { SeasonMap } from '../../../apis/archive-api';
import { mapSize } from './map-size';

/** The world of the season: the button that downloads it, or what became of it. */
@Component({
  selector: 'app-season-map',
  templateUrl: './season-map.component.html',
  styleUrl: './season-map.component.scss',
})
export class SeasonMapComponent {
  readonly map = input.required<SeasonMap>();
  readonly mcVersion = input.required<string | null>();

  readonly size = computed(() => mapSize(this.map().size));
  /** The archive then writes « ~? GB ». */
  readonly isLost = computed(() => !!this.map().size?.includes('?'));
}
