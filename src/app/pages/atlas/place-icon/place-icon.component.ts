import { Component, computed, input } from '@angular/core';
import { PlaceType } from '../../../apis/archive-api';
import { ICON_SIDE, placeIconLayers } from './place-icons';

/** The drawing of a type of place, in its slot. Always beside its name: it says nothing to a screen reader. */
@Component({
  selector: 'app-place-icon',
  template: `<svg [attr.viewBox]="viewBox" aria-hidden="true">
    @for (layer of layers(); track layer.color) {
      <path
        [attr.fill]="layer.color"
        [attr.fill-opacity]="layer.opacity"
        [attr.d]="layer.path"
      />
    }
  </svg>`,
  styles: `
    :host {
      display: block;
      flex: none;
      width: 40px;
      height: 40px;
    }

    svg {
      display: block;
      width: 100%;
      height: 100%;
      shape-rendering: crispEdges;
    }
  `,
})
export class PlaceIconComponent {
  readonly type = input.required<PlaceType>();

  protected readonly viewBox = `0 0 ${ICON_SIDE} ${ICON_SIDE}`;
  protected readonly layers = computed(() => placeIconLayers(this.type()));
}
