import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, forkJoin, map, Observable, throwError } from 'rxjs';
import {
  ArchiveConfiguration,
  ArchivePubliqueService,
} from '../../apis/archive-api';
import { freshRequest } from '../../utils/fresh-request';
import { factionsFromCards } from './factions-from-cards';
import { FactionsView } from './factions-view';

/**
 * v1/pages/factions.json. As long as the archive does not have it, the lists of the groups and of the
 * players tell a part of it.
 */
@Injectable({ providedIn: 'root' })
export class FactionsLoader {
  private readonly http = inject(HttpClient);
  private readonly archive = inject(ArchivePubliqueService);
  private readonly configuration = inject(ArchiveConfiguration);

  load(): Observable<FactionsView> {
    return this.http
      .get<FactionsView>(
        `${this.configuration.basePath}/v1/pages/factions.json`,
        freshRequest(),
      )
      .pipe(
        catchError((error: unknown) =>
          error instanceof HttpErrorResponse && error.status === 404
            ? this.fromCards()
            : throwError(() => error),
        ),
      );
  }

  private fromCards(): Observable<FactionsView> {
    return forkJoin([
      this.archive.getGroupCards('body', false, freshRequest()),
      this.archive.getPlayerCards('body', false, freshRequest()),
    ]).pipe(map(([groups, players]) => factionsFromCards(groups, players)));
  }
}
