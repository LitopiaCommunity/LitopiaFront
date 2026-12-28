import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap } from 'rxjs';
import {
  ArchivePubliqueService,
  FicheRef,
  PlacePage,
  PlaceView,
} from '../../../apis/archive-api';
import { canLoadMuch } from '../../../archive/components/banner-image/wants-original';
import { plainText } from '../../../archive/french-text';
import { RecentViews } from '../../../archive/recent-views.service';
import { refsOf, refTable } from '../../../archive/refs';
import { shortenDescription } from '../../../utils/seo.service';

const MAX_OWNERS = 4;

/** What only the page of a place tells. */
export interface PlaceDetails {
  id: string;
  views: readonly PlaceView[];
  /** The file of its picture, of which the circles only know the thumbnail. */
  original: string | null;
  summary: string;
  owners: FicheRef[];
}

export const NO_VIEW: readonly PlaceView[] = [];

/**
 * What the page of this place tells, asked for by the browser only. The former ones stay until they are there:
 * see their `id`. Never fails: without them, the circles already know the name and the picture.
 */
export function injectPlaceDetails(
  place: Signal<string | null>,
): Signal<PlaceDetails | null> {
  const archive = inject(ArchivePubliqueService);
  const recent = inject(RecentViews);
  const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  const detailsOf = (id: string) =>
    recent
      .get(`place/${id}`, () => archive.getPlacePage(id))
      .pipe(
        map((view) => detailsIn(id, view)),
        catchError(() =>
          of({ id, views: NO_VIEW, original: null, summary: '', owners: [] }),
        ),
      );
  return toSignal(
    toObservable(place).pipe(
      switchMap((id) => (id && isBrowser ? detailsOf(id) : of(null))),
    ),
    { initialValue: null },
  );
}

function detailsIn(
  id: string,
  { place, placeViews, media, refs }: PlacePage,
): PlaceDetails {
  const thumb = refTable(refs).get(id)?.thumb;
  const picture = media.find(
    (found) => found.kind === 'image' && (!thumb || found.thumb === thumb),
  );
  return {
    id,
    views: placeViews.slice(0, 1),
    original: (canLoadMuch() && picture?.src) || null,
    summary: shortenDescription(plainText(place.description ?? '')),
    owners: refsOf(place.owners, refTable(refs)).slice(0, MAX_OWNERS),
  };
}
