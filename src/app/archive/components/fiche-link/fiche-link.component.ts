import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheRef } from '../../../apis/archive-api';
import { fichePath } from '../../fiche-path';
import { withNoBreakSpaces } from '../../french-text';
import { FICHE_TYPES } from '../../labels';

/**
 * A link to a fiche, coloured by type. Its text is the name of the fiche, or what is written
 * between the tags. The underline and the title also tell the type, for those who do not see the colour.
 */
@Component({
  selector: 'app-fiche-link',
  imports: [RouterLink],
  templateUrl: './fiche-link.component.html',
  styleUrl: './fiche-link.component.scss',
})
export class FicheLinkComponent {
  readonly fiche = input.required<Pick<FicheRef, 'type' | 'slug' | 'name'>>();

  readonly path = computed(() =>
    fichePath(this.fiche().type, this.fiche().slug),
  );
  readonly typeLabel = computed(() => FICHE_TYPES[this.fiche().type]);

  protected readonly withNoBreakSpaces = withNoBreakSpaces;
}
