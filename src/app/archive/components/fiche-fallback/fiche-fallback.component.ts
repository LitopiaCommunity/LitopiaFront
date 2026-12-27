import { Component, input } from '@angular/core';
import { NotFoundComponent } from '../../../pages/not-found/not-found.component';
import { PageState } from '../../archive-page';
import { ArchiveErrorComponent } from '../archive-error/archive-error.component';

/** What a page of the archive shows when it has no view to show. */
@Component({
  selector: 'app-fiche-fallback',
  imports: [ArchiveErrorComponent, NotFoundComponent],
  templateUrl: './fiche-fallback.component.html',
  styleUrl: './fiche-fallback.component.scss',
})
export class FicheFallbackComponent {
  readonly status = input.required<PageState<unknown>['status']>();
}
