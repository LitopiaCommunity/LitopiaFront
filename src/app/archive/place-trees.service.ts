import { HttpClient } from '@angular/common/http';
import { inject, Injectable, InjectionToken, Injector } from '@angular/core';
import { pendingUntilEvent } from '@angular/core/rxjs-interop';
import { catchError, from, map, Observable, of, timeout } from 'rxjs';
import { Place } from '../apis/archive-api';
import { injectTransferred } from '../utils/transferred';
import { branchAround, NO_TREE, PlaceTree } from './place-tree';
import { RecentViews } from './recent-views.service';

/** Where server.ts answers with the tree of a world. */
export const PLACE_TREES_PATH = '/arborescences';

/** On the server, the trees that server.ts keeps in memory. Absent in the browser, that asks for them. */
export const PLACE_TREES = new InjectionToken<
  (world: string) => Promise<PlaceTree>
>('PLACE_TREES');

/** In milliseconds: the page does not wait longer, it then shows its places without their tree. */
const PATIENCE = 4000;

/**
 * Which place holds which, for the page of a place: its view only tells what is directly inside. The
 * page of a world does not need it, its view has the whole tree.
 */
@Injectable({ providedIn: 'root' })
export class PlaceTrees {
  private readonly http = inject(HttpClient);
  private readonly recent = inject(RecentViews);
  private readonly injector = inject(Injector);
  private readonly treesOfServer = inject(PLACE_TREES, { optional: true });
  private readonly transferred = injectTransferred();

  /** Only what the page of this place needs. Never fails: without an answer, no place holds another. */
  around(
    place: Pick<Place, 'id' | 'parent' | 'season'>,
  ): Observable<PlaceTree> {
    return this.transferred(`place-tree/around/${place.id}`, () =>
      this.read(place.season).pipe(map((tree) => branchAround(place, tree))),
    );
  }

  private read(world: string): Observable<PlaceTree> {
    const tree$ = this.treesOfServer
      ? // The page is not finished before it: Angular does not follow this promise by itself
        from(this.treesOfServer(world)).pipe(pendingUntilEvent(this.injector))
      : this.recent.get(`place-tree/${world}`, () =>
          this.http.get<PlaceTree>(
            `${PLACE_TREES_PATH}/${encodeURIComponent(world)}.json`,
          ),
        );
    return tree$.pipe(
      timeout(PATIENCE),
      catchError(() => of(NO_TREE)),
    );
  }
}
