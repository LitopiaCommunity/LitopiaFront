import { Component, input } from '@angular/core';
import { FicheType } from '../../../apis/archive-api';

/** The drawing of a type of fiche, in the place of a picture. src/pixel/_site.scss has the drawings. */
@Component({
  selector: 'app-type-icon',
  template: '',
  styleUrl: './type-icon.component.scss',
  host: { '[attr.data-type]': 'type()', 'aria-hidden': 'true' },
})
export class TypeIconComponent {
  readonly type = input.required<FicheType>();
}
