import { HttpErrorResponse } from '@angular/common/http';
import { ErrorHandler, inject, Signal } from '@angular/core';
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
import { isSlug } from './fiche-path';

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
  const toPageState = injectToPageState(options);
  const showFailure = injectShowFailure();
  const askServerAgain = injectAskServerAgain();
  const slug$ = inject(ActivatedRoute).paramMap.pipe(
    map((params) => params.get('slug') ?? ''),
    distinctUntilChanged(),
  );

  return toSignal(
    slug$.pipe(
      switchMap((slug) =>
        isSlug(slug) ? options.load(slug).pipe(toPageState) : of(MISSING),
      ),
      map((state) =>
        state.status === 'missing' && askServerAgain() ? LOADING : state,
      ),
      tap(({ status }) => showFailure(status)),
    ),
    { initialValue: LOADING },
  );
}

/** The view of a list page. The list always exists: without it, the archive is out of order. */
export function injectListPage<View>(
  options: ListPageOptions<View>,
): Signal<PageState<View>> {
  const toPageState = injectToPageState(options);
  const showFailure = injectShowFailure();

  return toSignal(
    options.load().pipe(
      toPageState,
      map((state) => (state.status === 'missing' ? FAILED : state)),
      tap(({ status }) => showFailure(status)),
    ),
    { initialValue: LOADING },
  );
}

/** The view once it has arrived, null until then. */
export function foundView<View>(state: PageState<View>): View | null {
  return state.status === 'found' ? state.view : null;
}

const LOADING = { status: 'loading' } as const;
const MISSING = { status: 'missing' } as const;
const FAILED = { status: 'error' } as const;

/** Writes the tags of the view as soon as it arrives. */
function injectToPageState<View>({ seo }: PageOptions<View>) {
  const seoService = inject(SeoService);
  const errorHandler = inject(ErrorHandler);

  return (view$: Observable<View>): Observable<PageState<View>> =>
    view$.pipe(
      tap((view) => seoService.generateTags(seo(view))),
      map((view): PageState<View> => ({ status: 'found', view })),
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse) {
          return of(error.status === 404 ? MISSING : FAILED);
        }
        // The archive has answered, but with a view that this site cannot read
        errorHandler.handleError(error);
        return of(FAILED);
      }),
      startWith(LOADING),
    );
}

/** The status and the tags of a failure. A missing fiche shows the 404 page, which sets its own. */
function injectShowFailure() {
  const seoService = inject(SeoService);
  const setPageStatus = injectPageStatus();

  return (status: PageState<unknown>['status']) => {
    if (status === 'error') {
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
