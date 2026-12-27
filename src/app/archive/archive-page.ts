import { HttpErrorResponse } from '@angular/common/http';
import { inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  catchError,
  distinctUntilChanged,
  map,
  Observable,
  of,
  startWith,
  switchMap,
  tap,
} from 'rxjs';
import { LOAD_FROM_SERVER } from '../utils/load-from-server';
import { PageSeo, SeoService } from '../utils/seo.service';
import { injectPageStatus } from '../utils/ssr-response';

/** What there is to show while there is no view. */
export type MissingView = 'loading' | 'missing' | 'error';

export type PageState<View> =
  { status: MissingView } | { status: 'found'; view: View };

interface PageOptions<View> {
  seo: (view: View) => PageSeo;
}

export interface FichePageOptions<View> extends PageOptions<View> {
  load: (slug: string) => Observable<View>;
}

export interface ListPageOptions<View> extends PageOptions<View> {
  load: () => Observable<View>;
}

/** The view of the fiche that the address names (:slug), its tags and its HTTP status. */
export function injectFichePage<View>(
  options: FichePageOptions<View>,
): Signal<PageState<View>> {
  const describe = injectDescribe(options);
  const askServerAgain = injectAskServerAgain();
  const slug$ = inject(ActivatedRoute).paramMap.pipe(
    map((params) => params.get('slug') ?? ''),
    distinctUntilChanged(),
  );

  return toSignal(
    slug$.pipe(
      switchMap((slug) => options.load(slug).pipe(toPageState())),
      map((state) =>
        state.status === 'missing' && askServerAgain() ? LOADING : state,
      ),
      tap(describe),
    ),
    { initialValue: LOADING },
  );
}

/** The view of a list page. The list always exists: without it, the archive is out of order. */
export function injectListPage<View>(
  options: ListPageOptions<View>,
): Signal<PageState<View>> {
  const describe = injectDescribe(options);

  return toSignal(
    options.load().pipe(
      toPageState(),
      map((state) => (state.status === 'missing' ? FAILED : state)),
      tap(describe),
    ),
    { initialValue: LOADING },
  );
}

/** The view once it has arrived, null until then. */
export function foundView<View>(state: PageState<View>): View | null {
  return state.status === 'found' ? state.view : null;
}

const LOADING = { status: 'loading' } as const;
const FAILED = { status: 'error' } as const;

function toPageState<View>() {
  return (view$: Observable<View>): Observable<PageState<View>> =>
    view$.pipe(
      map((view): PageState<View> => ({ status: 'found', view })),
      catchError((error: HttpErrorResponse) =>
        of<PageState<View>>({
          status: error.status === 404 ? 'missing' : 'error',
        }),
      ),
      startWith<PageState<View>>(LOADING),
    );
}

/** A missing fiche shows the 404 page, which sets its own status and tags. */
function injectDescribe<View>({ seo }: PageOptions<View>) {
  const seoService = inject(SeoService);
  const setPageStatus = injectPageStatus();

  return (state: PageState<View>) => {
    if (state.status === 'found') {
      seoService.generateTags(seo(state.view));
    } else if (state.status === 'error') {
      setPageStatus(503);
      seoService.generateTags({
        title: 'Litopia - Page indisponible',
        description: 'L’archive de Litopia ne répond pas pour le moment.',
        noindex: true,
      });
    }
  };
}

/**
 * The address of a fiche can change while a visitor reads the site: the link he follows is then
 * an old one, that only the server can redirect. The page is asked to it, once: a page that
 * comes from the server is the first navigation, and its 404 is a real one.
 */
function injectAskServerAgain(): () => boolean {
  const router = inject(Router);
  const loadFromServer = inject(LOAD_FROM_SERVER);

  return () => {
    const navigation =
      router.currentNavigation() ?? router.lastSuccessfulNavigation();
    const isInternalLink = !!navigation && navigation.id > 1;
    if (isInternalLink) {
      loadFromServer(router.url);
    }
    return isInternalLink;
  };
}
