import { isPlatformServer, Location } from '@angular/common';
import {
  afterNextRender,
  computed,
  DestroyRef,
  effect,
  inject,
  Injectable,
  Injector,
  PLATFORM_ID,
  Signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { filter, fromEvent } from 'rxjs';
import { FullView } from './full-view.service';

/** In the address of a page whose view takes the whole window. */
const WHOLE = { ecran: 'plein' };

/** Kept with the page in the history. */
interface WholeState {
  /** The address before the view took the window: « Précédent » leads there. */
  reduced?: string;
  /** What covers the view has added this step: « Précédent » takes it away alone. */
  isStep?: boolean;
}

export interface WholeWindowOptions {
  /** The kind of view: whoever has reduced one himself is not taken into it again without asking. */
  name: string;
  /** Not when there is nothing to enlarge. */
  isPossible?: () => boolean;
  /** Once the view has taken the window or given it back, before it is drawn: what covered it closes. */
  onChange?: () => void;
  /** Then, once it is drawn, if the visitor has asked for it: the button that he has pressed may have gone. */
  focus: () => void;
  /** What Escape closes before the window is given back. Returns whether there was something. */
  closeOnEscape?: () => boolean;
}

/** The views that the visitor has reduced with their cross or Escape, until he leaves the site. */
@Injectable({ providedIn: 'root' })
class ReducedViews {
  readonly names = new Set<string>();
}

/**
 * The view of a page, as its map, that can take the whole window under the main navigation: the bar of the
 * section goes, and the page behind no longer scrolls. It is a step in the history (?ecran=plein), so that a
 * cross, Escape and « Précédent » all give the page back, where it was.
 *
 * Its styles are in _whole-window.scss. What stays behind has to be `inert` while `isOpen()`.
 */
export interface WholeWindow {
  readonly isOpen: Signal<boolean>;
  /** What the links to the same view of another page add to their address. With `replaceUrl`. */
  readonly query: Signal<Params | null>;
  /** The visitor asks for it. */
  open(): void;
  /**
   * The view has started without being asked to. Not if the visitor has already reduced one himself, has just
   * left this one, is reading further down, or comes back to this page through the history: he finds it as he
   * left it. « Précédent » is no refusal: it is also the way out of the page, and the next visit opens it again.
   */
  openByItself(): void;
  /** The cross. What was chosen meanwhile stays chosen. */
  close(): void;
  /**
   * Changes the parameters of the address. In the whole window, no new step in the history: the first
   * « Précédent » leaves it, whatever was chosen there. `isStep`: for what covers the view, that « Précédent »
   * takes away alone.
   */
  navigate(
    queryParams: Params,
    options?: { replaceUrl?: boolean; isStep?: boolean },
  ): void;
  /** What had its own step goes: back if this page has added it, even before a reload, or with these parameters. */
  closeStep(queryParams: Params): void;
  /** For what opens the window with another choice: `navigate({ lieu: id, ...whole })`. */
  readonly whole: Params;
}

/** To call where a component is created. */
export function injectWholeWindow({
  name,
  isPossible = () => true,
  onChange,
  focus,
  closeOnEscape = () => false,
}: WholeWindowOptions): WholeWindow {
  const route = inject(ActivatedRoute);
  const router = inject(Router);
  const location = inject(Location);
  const injector = inject(Injector);
  const view = inject(FullView);
  const reduced = inject(ReducedViews).names;
  const destroyRef = inject(DestroyRef);

  const params = toSignal(route.queryParamMap);
  const isAsked = computed(() => params()?.get('ecran') === WHOLE.ecran);
  const isOpen = computed(() => isAsked() && isPossible());
  /** Nobody has pressed a button: the focus stays where it is. */
  let isQuiet = true;
  /** This page has already given the window back. */
  let wasGivenBack = false;

  const state = () => location.getState() as WholeState | null;
  const reducedAddress = () => state()?.reduced;
  /** The address of this page, once these are changed. */
  const addressWith = (queryParams: Params) =>
    router
      .createUrlTree([], {
        relativeTo: route,
        queryParams,
        queryParamsHandling: 'merge',
      })
      .toString();

  const navigate: WholeWindow['navigate'] = (
    queryParams,
    { replaceUrl = false, isStep = false } = {},
  ) => {
    const isOpening = !!queryParams['ecran'] && !isAsked();
    void router.navigate([], {
      relativeTo: route,
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: replaceUrl || (isAsked() && !isStep),
      state: {
        reduced: isOpening ? addressWith({}) : reducedAddress(),
        isStep,
      } satisfies WholeState,
      scroll: 'manual',
    });
  };

  const open = () => {
    if (!isAsked()) {
      navigate(WHOLE);
    }
  };

  const closeStep = (queryParams: Params) => {
    if (state()?.isStep) {
      location.back();
    } else {
      navigate(queryParams);
    }
  };

  const close = () => {
    reduced.add(name);
    if (reducedAddress() === addressWith({ ecran: null })) {
      // Nothing else has changed: the same page twice in the history would take two « Précédent » to leave
      location.back();
    } else {
      navigate({ ecran: null });
    }
  };

  // Read now: this navigation ends once its page is there
  const isBack = router.currentNavigation()?.trigger === 'popstate';
  const openByItself = () => {
    const isWelcome =
      !isBack && !wasGivenBack && !reduced.has(name) && window.scrollY === 0;
    if (isWelcome && !isAsked()) {
      isQuiet = true;
      open();
    }
  };

  if (!isPlatformServer(inject(PLATFORM_ID))) {
    let wasOpen = false;
    effect(() => {
      const isNowOpen = isOpen();
      untracked(() => {
        onChange?.();
        if (isNowOpen) {
          view.open();
          reduced.delete(name);
        } else {
          view.close();
        }
        if (wasOpen && !isNowOpen) {
          wasGivenBack = true;
        }
        wasOpen = isNowOpen;
        if (!isQuiet) {
          afterNextRender(focus, { injector });
        }
        isQuiet = false;
      });
    });
    destroyRef.onDestroy(() => view.leave());

    fromEvent<KeyboardEvent>(document, 'keydown')
      .pipe(
        // The search of the site, or a menu, that closes over the page keeps the key for itself
        filter(
          ({ key, defaultPrevented, target }) =>
            key === 'Escape' && !defaultPrevented && !isSearching(target),
        ),
        takeUntilDestroyed(destroyRef),
      )
      .subscribe(() => {
        if (!closeOnEscape() && isOpen()) {
          close();
        }
      });
  }

  return {
    isOpen,
    query: computed(() => (isOpen() ? WHOLE : null)),
    whole: WHOLE,
    open,
    openByItself,
    close,
    navigate,
    closeStep,
  };
}

/** The browser empties the field with this key. */
function isSearching(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement &&
    target.type === 'search' &&
    target.value !== ''
  );
}
