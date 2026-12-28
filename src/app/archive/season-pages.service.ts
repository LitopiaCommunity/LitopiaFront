import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ArchivePubliqueService, SeasonPage } from '../apis/archive-api';
import { freshRequest } from '../utils/fresh-request';
import { injectTransferred } from '../utils/transferred';
import { completed, lightened } from './light-view';
import { RecentViews } from './recent-views.service';

/** The views of the seasons, that can be asked for before the visitor gets there. */
@Injectable({ providedIn: 'root' })
export class SeasonPages {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);
  private readonly transferred = injectTransferred();

  load(slug: string): Observable<SeasonPage> {
    return this.recent.get(`season/${slug}`, () =>
      this.transferred(`season/${slug}`, () =>
        this.archive
          .getSeasonPage(slug, 'body', false, freshRequest())
          .pipe(map(lightened)),
      ).pipe(map(completed)),
    );
  }
}
