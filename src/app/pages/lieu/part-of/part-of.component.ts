import { Component, computed, input } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { counted } from '../../../archive/french-text';

/** At the top of the fiche of a house: the spawn or the village that it belongs to. */
@Component({
  selector: 'app-part-of',
  imports: [ArchiveImageComponent, FicheLinkComponent],
  template: `
    <app-archive-image
      [path]="parent().thumb"
      [season]="parent().season"
      icon="place"
    />
    <div class="text">
      <span class="detail">Fait partie de</span>
      <app-fiche-link class="stretched" [fiche]="parent()" [preview]="false" />
      @if (others(); as text) {
        <span class="detail">{{ text }}</span>
      }
    </div>
    <span class="arrow" aria-hidden="true">→</span>
  `,
  styleUrl: './part-of.component.scss',
})
export class PartOfComponent {
  readonly parent = input.required<FicheRef>();
  /** How many other places it directly holds; 0 when nobody knows. */
  readonly siblingCount = input(0);

  readonly others = computed(() => {
    const count = this.siblingCount();
    return count > 0
      ? `avec ${counted(count, 'autre lieu', 'autres lieux')}`
      : null;
  });
}
