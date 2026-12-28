import { Component, input } from '@angular/core';
import { PlayerLinkType } from '../../../apis/archive-api';

/**
 * The drawing of a type of link, in its own colours. The word is always near it, or read in its place.
 * Where there is less room, the styles around it take --tie-icon-dot: 1.5px.
 */
@Component({
  selector: 'app-tie-icon',
  template: '',
  styleUrl: './tie-icon.component.scss',
  host: { '[attr.data-type]': 'type()', 'aria-hidden': 'true' },
})
export class TieIconComponent {
  readonly type = input.required<PlayerLinkType>();
}
