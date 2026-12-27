import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ArchivePubliqueService, SeasonPage } from '../apis/archive-api';
import { RecentViews } from './recent-views.service';

/** The views of the seasons, that can be asked for before the visitor gets there. */
@Injectable({ providedIn: 'root' })
export class SeasonPages {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);

  load(slug: string): Observable<SeasonPage> {
    return this.recent.get(`season/${slug}`, () =>
      this.archive.getSeasonPage(slug),
    );
  }
}
