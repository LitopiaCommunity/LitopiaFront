import { Component, input } from '@angular/core';

/** Gold is for what is essential; the others are the colours of the links to the fiches. */
export type BadgeTone =
  'neutral' | 'gold' | 'player' | 'group' | 'place' | 'event';

/** A few words in a small frame: a type, a level, a number. */
@Component({
  selector: 'app-badge',
  template: '<ng-content />',
  styleUrl: './badge.component.scss',
  host: { '[attr.data-tone]': 'tone()' },
})
export class BadgeComponent {
  readonly tone = input<BadgeTone>('neutral');
}
