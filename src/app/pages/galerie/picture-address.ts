import { ViewportRuler } from '@angular/cdk/scrolling';
import { Location } from '@angular/common';
import {
  computed,
  DestroyRef,
  inject,
  Injectable,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  NavigationStart,
  Router,
  Scroll,
} from '@angular/router';
import type { PictureFollower } from '../../archive/components/gallery/open-gallery';

/** What the address says of the picture that the viewer shows. */
export interface AskedPicture {
  id: string;
  /** The season that the viewer goes through. Null: the best ones of all the seasons, those of the die. */
  season: string | null;
}

/** Kept with the page in the history. */
interface PictureState {
  /** The viewer has added this step: closing it goes back. */
  isStep?: boolean;
}

/** In milliseconds: an arrow that is held down passes many pictures, and browsers limit the changes of address. */
const PAUSE = 200;

/**
 * The picture of the viewer, in the address of the gallery: ?saison=s4&image=… It is a step in the history:
 * « Précédent » closes the viewer, and from a fiche that was opened there, it leads back to the picture.
 *
 * To be provided by the page.
 */
@Injectable()
export class PictureAddress {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly destroyRef = inject(DestroyRef);
  private readonly params = toSignal(this.route.queryParamMap);

  readonly asked = computed(
    (): AskedPicture | null => {
      const id = this.params()?.get('image');
      return id ? { id, season: this.params()?.get('saison') ?? null } : null;
    },
    { equal: isSame },
  );
  /** The viewer is there, or on its way. */
  isShown = false;
  private pause?: ReturnType<typeof setTimeout>;

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.pause));
    this.keepWallInPlace();
  }

  /** For a viewer that goes through the pictures of this season, or through those of the die. */
  followerOf(season: string | null): PictureFollower {
    const named = (id: string, isLucky: boolean) => ({
      id,
      season: isLucky ? null : season,
    });
    return {
      start: ({ id }) => this.start({ id, season }),
      show: ({ id }, isLucky) => this.follow(named(id, isLucky)),
      end: () => this.end(),
    };
  }

  /** The picture of the address is not there any more. */
  forget() {
    void this.write(null, { replaceUrl: true });
  }

  private async start(picture: AskedPicture): Promise<boolean> {
    if (this.isShown) {
      return false;
    }
    this.isShown = true;
    // Otherwise the address has asked for it
    if (!isSame(this.asked(), picture)) {
      this.isShown = await this.write(picture, { isStep: true });
    }
    return this.isShown;
  }

  private follow(picture: AskedPicture) {
    clearTimeout(this.pause);
    this.pause = setTimeout(() => {
      const asked = this.asked();
      // Not while the visitor leaves: it would hold him back
      if (
        asked &&
        !isSame(asked, picture) &&
        !this.router.currentNavigation()
      ) {
        const { isStep } = this.state();
        void this.write(picture, { replaceUrl: true, isStep });
      }
    }, PAUSE);
  }

  /** The viewer has closed: with its cross, or because the visitor goes to another page. */
  private end() {
    clearTimeout(this.pause);
    this.isShown = false;
    const isLeft =
      this.destroyRef.destroyed || !!untracked(this.router.currentNavigation);
    if (isLeft || !this.asked()) {
      return;
    }
    if (this.state().isStep) {
      this.location.back();
    } else {
      this.forget();
    }
  }

  /**
   * From a picture to the wall, the router scrolls to where the wall was when the viewer opened. It may have
   * changed since then: it stays on the picture instead.
   */
  private keepWallInPlace() {
    const ruler = inject(ViewportRuler);
    let wasAsked = false;
    let top: number | null = null;
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        wasAsked = !!untracked(this.asked);
        top = null;
      } else if (event instanceof NavigationEnd) {
        // Right even under the viewer, that holds the page still
        top =
          wasAsked && !untracked(this.asked)
            ? ruler.getViewportScrollPosition().top
            : null;
      } else if (event instanceof Scroll && top !== null) {
        const place = top;
        // After the one of the router
        queueMicrotask(() =>
          window.scrollTo({ top: place, behavior: 'instant' }),
        );
      }
    });
  }

  private write(
    picture: AskedPicture | null,
    { replaceUrl = false, isStep = false },
  ): Promise<boolean> {
    return this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        saison: picture?.season ?? null,
        image: picture?.id ?? null,
      },
      queryParamsHandling: 'merge',
      preserveFragment: true,
      replaceUrl,
      state: { isStep } satisfies PictureState,
      scroll: 'manual',
    });
  }

  private state(): PictureState {
    return (this.location.getState() as PictureState | null) ?? {};
  }
}

function isSame(one: AskedPicture | null, other: AskedPicture | null): boolean {
  return one?.id === other?.id && one?.season === other?.season;
}
