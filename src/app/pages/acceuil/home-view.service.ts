import { inject, Injectable } from '@angular/core';
import { catchError, forkJoin, map, Observable, of } from 'rxjs';
import {
  ArchivePubliqueService,
  Chronicles,
  PlayerCards,
  WorldCard,
} from '../../apis/archive-api';
import { freshRequest } from '../../utils/fresh-request';
import { injectDoNotKeepPage } from '../../utils/ssr-response';
import { injectTransferred } from '../../utils/transferred';
import { isSeason, SeasonChapter } from '../recit/story';

export interface HomeView {
  seasons: SeasonChapter[];
  /** With those of the creative servers. */
  placeCount: number;
  playerCount: number;
}

@Injectable({ providedIn: 'root' })
export class HomeViewService {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly transferred = injectTransferred();
  private readonly doNotKeepPage = injectDoNotKeepPage();

  /** The page only receives what it shows. Null when the archive does not answer: the home page stays. */
  load(): Observable<HomeView | null> {
    return this.transferred('home', () =>
      forkJoin([
        this.archive.getChronicles('body', false, freshRequest()),
        this.archive.getWorldCards('body', false, freshRequest()),
        this.archive.getPlayerCards('body', false, freshRequest()),
      ]).pipe(map((views) => homeView(...views))),
    ).pipe(
      catchError(() => {
        this.doNotKeepPage();
        return of(null);
      }),
    );
  }
}

function homeView(
  { chapters }: Chronicles,
  worlds: readonly WorldCard[],
  { players }: PlayerCards,
): HomeView {
  return {
    seasons: chapters.filter(isSeason),
    placeCount: worlds.reduce((total, { placeCount }) => total + placeCount, 0),
    playerCount: players.length,
  };
}
