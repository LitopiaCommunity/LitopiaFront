import { Component, input } from '@angular/core';
import { PlaceType } from '../../../apis/archive-api';
import { PlaceIconComponent } from '../../../pages/atlas/place-icon/place-icon.component';

/** Gold is for what is essential; the others are the colours of the links to the fiches. */
export type BadgeTone =
  'neutral' | 'gold' | 'player' | 'group' | 'place' | 'event';

/** A few words in a small frame: a type, a level, a number. */
@Component({
  selector: 'app-badge',
  imports: [PlaceIconComponent],
  template: `@if (placeType(); as type) {
      <app-place-icon [type]="type" />
    }
    <ng-content />`,
  styleUrl: './badge.component.scss',
  host: { '[attr.data-tone]': 'tone()', '[class.typed]': '!!placeType()' },
})
export class BadgeComponent {
  readonly tone = input<BadgeTone>('neutral');
  /** Of a place: its own icon, in the place of the one of all the places. */
  readonly placeType = input<PlaceType | null>(null);
}
