import { Component, computed, input } from '@angular/core';
import { FicheRef, PlaceSeason } from '../../../apis/archive-api';
import { initialOf } from '../../french-text';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';

/** A fiche with a large picture, for the few that are worth it. Without a picture, its summary. */
@Component({
  selector: 'app-picture-card',
  imports: [ArchiveImageComponent, FicheLinkComponent],
  templateUrl: './picture-card.component.html',
  styleUrl: './picture-card.component.scss',
})
export class PictureCardComponent {
  readonly fiche = input.required<Pick<FicheRef, 'type' | 'slug' | 'name'>>();
  readonly thumb = input.required<string | null>();
  /** Above the name: a date, a type. */
  readonly detail = input('');
  readonly summary = input<string | null>(null);
  readonly season = input<PlaceSeason | null>(null);

  readonly initial = computed(() => initialOf(this.fiche().name));
}
