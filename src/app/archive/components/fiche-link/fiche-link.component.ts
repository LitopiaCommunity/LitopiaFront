import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheRef } from '../../../apis/archive-api';
import { fichePath } from '../../fiche-path';
import { typeset } from '../../french-text';
import { FICHE_TYPES } from '../../labels';
import { FichePreviewDirective } from '../fiche-preview/fiche-preview.directive';

/** What a link needs at least. */
type LinkedFiche = Pick<FicheRef, 'type' | 'slug' | 'name'>;

function isWhole(fiche: LinkedFiche): fiche is FicheRef {
  return 'summary' in fiche;
}

/**
 * A link to a fiche, coloured by type. Its text is the name of the fiche, or what is written
 * between the tags. The underline also tells the type, for those who do not see the colour.
 * With a whole FicheRef, a preview opens under the mouse or the keyboard.
 */
@Component({
  selector: 'app-fiche-link',
  imports: [FichePreviewDirective, RouterLink],
  templateUrl: './fiche-link.component.html',
  styleUrl: './fiche-link.component.scss',
})
export class FicheLinkComponent {
  readonly fiche = input.required<LinkedFiche>();
  /** To turn off in a card that already shows the picture. */
  readonly preview = input(true);

  readonly path = computed(() =>
    fichePath(this.fiche().type, this.fiche().slug),
  );
  readonly previewed = computed(() => {
    const fiche = this.fiche();
    return this.preview() && isWhole(fiche) ? fiche : null;
  });
  /** In a small native bubble; where a preview says it, only for screen readers. */
  readonly typeLabel = computed(() => FICHE_TYPES[this.fiche().type]);

  protected readonly typeset = typeset;
}
