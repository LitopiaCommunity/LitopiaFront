import { Component, computed, input } from '@angular/core';
import { FicheRef, PlaceSeason } from '../../../apis/archive-api';
import { refDetail } from '../../refs';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';

/** At the end of a fiche, the way to the one before and to the one after, on their pictures. */
@Component({
  selector: 'app-previous-next',
  imports: [ArchiveImageComponent, FicheLinkComponent],
  templateUrl: './previous-next.component.html',
  styleUrl: './previous-next.component.scss',
})
export class PreviousNextComponent {
  readonly previous = input.required<FicheRef | null>();
  readonly next = input.required<FicheRef | null>();
  readonly previousLabel = input('Précédent');
  readonly nextLabel = input('Suivant');

  readonly sides = computed(() =>
    [
      {
        className: 'previous',
        label: this.previousLabel(),
        fiche: this.previous(),
      },
      { className: 'next', label: this.nextLabel(), fiche: this.next() },
    ].flatMap(({ fiche, ...side }) => (fiche ? [{ ...side, fiche }] : [])),
  );

  protected readonly refDetail = refDetail;

  /** A season has its own colour. */
  protected seasonOf({ type, id, season }: FicheRef): PlaceSeason | null {
    return type === 'season' ? (id as PlaceSeason) : season;
  }
}
