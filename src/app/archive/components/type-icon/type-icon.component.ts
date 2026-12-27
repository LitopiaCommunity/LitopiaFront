import { Component, computed, input } from '@angular/core';
import { FicheType } from '../../../apis/archive-api';

/** Drawn with lines, on a 24 × 24 grid. */
const ICONS: Record<FicheType, string> = {
  // A calendar
  season: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4',
  // A flag
  event: 'M6 21V4h12l-3 4 3 4H6',
  // A pin
  place:
    'M12 21s7-6.5 7-11.5a7 7 0 0 0-14 0C5 14.5 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  // A cube
  world: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  // Two people
  group:
    'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8',
  // One person
  player:
    'M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5.5 20a6.5 6.5 0 0 1 13 0',
};

/** The drawing of a type of fiche, in the place of a picture. */
@Component({
  selector: 'app-type-icon',
  template: `<svg viewBox="0 0 24 24" aria-hidden="true">
    <path [attr.d]="drawing()" />
  </svg>`,
  styleUrl: './type-icon.component.scss',
})
export class TypeIconComponent {
  readonly type = input.required<FicheType>();

  readonly drawing = computed(() => ICONS[this.type()]);
}
