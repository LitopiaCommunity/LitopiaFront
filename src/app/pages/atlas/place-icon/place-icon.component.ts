import { Component, computed, input } from '@angular/core';
import { PlaceType } from '../../../apis/archive-api';
import { ICON_SIDE, placeColor, placeIconPath } from './place-icons';

/** The type of a place, on its colour. Always beside its name: it says nothing to a screen reader. */
@Component({
  selector: 'app-place-icon',
  template: `<svg [attr.viewBox]="viewBox" aria-hidden="true">
    <path [attr.d]="path()" />
  </svg>`,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      box-sizing: border-box;
      width: 1.5rem;
      height: 1.5rem;
      padding: 3px;
      border: 1px solid rgb(0 0 0 / 35%);
      border-radius: 3px;
    }

    svg {
      width: 100%;
      height: 100%;
      fill: #181e24;
      shape-rendering: crispEdges;
    }
  `,
  host: { '[style.background-color]': 'color()' },
})
export class PlaceIconComponent {
  readonly type = input.required<PlaceType>();

  protected readonly viewBox = `0 0 ${ICON_SIDE} ${ICON_SIDE}`;
  protected readonly path = computed(() => placeIconPath(this.type()));
  protected readonly color = computed(() => placeColor(this.type()));
}
