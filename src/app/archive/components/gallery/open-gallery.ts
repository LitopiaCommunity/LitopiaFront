import { inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { NavigationStart, Router } from '@angular/router';
import { filter, takeUntil } from 'rxjs';
import { LiveMap } from '../../../map/live-map';
import type {
  GalleryViewerData,
  ViewedMedia,
} from './gallery-viewer/gallery-viewer.component';

/** Keeps the address of the page on the picture that the viewer shows. */
export interface PictureFollower {
  /** Before the viewer opens. False when it must not. */
  start(picture: ViewedMedia): Promise<boolean>;
  /** `isLucky`: among those of the die. */
  show(picture: ViewedMedia, isLucky: boolean): void;
  end(): void;
}

export interface GalleryOptions extends Pick<
  GalleryViewerData,
  'later' | 'lucky'
> {
  follower?: PictureFollower;
}

/**
 * For the click on a link to an original file: opens the viewer instead, which is only loaded then.
 * A click that asks for a new tab keeps its effect.
 */
export function injectGalleryOpener() {
  const show = injectGalleryViewer();

  return async (
    event: MouseEvent,
    media: readonly ViewedMedia[],
    index: number,
    options?: GalleryOptions,
  ) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    // Forgotten by the event once the code is there
    const origin = event.currentTarget as Element | null;
    await show(() => origin, media, index, options);
  };
}

/** Without a click. `findOrigin` is called just before the viewer covers the page: it can still move it. */
export function injectGalleryViewer() {
  const dialog = inject(MatDialog);
  const router = inject(Router);
  const liveMap = inject(LiveMap);

  return async (
    findOrigin: () => Element | null,
    media: readonly ViewedMedia[],
    index: number,
    { follower, ...options }: GalleryOptions = {},
  ) => {
    const address = router.url;
    const { GalleryViewerComponent } =
      await import('./gallery-viewer/gallery-viewer.component');
    const isOpen = dialog.openDialogs.some(
      ({ componentInstance }) =>
        componentInstance instanceof GalleryViewerComponent,
    );
    // A second click, or a page left before the code was there
    if (isOpen || router.url !== address) {
      return;
    }
    // Before the viewer: once it is there, the page has no height to come back to
    if (follower && !(await follower.start(media[index]))) {
      return;
    }
    const viewer = dialog.open(GalleryViewerComponent, {
      data: {
        ...options,
        media,
        index,
        origin: findOrigin(),
        onShown: follower?.show,
      } satisfies GalleryViewerData,
      ariaLabel: 'Galerie',
      // Not on a button, that would light up under the mouse
      autoFocus: 'dialog',
      // It has its own way to come and go, and covers the whole window
      disableClose: true,
      hasBackdrop: false,
      enterAnimationDuration: 0,
      exitAnimationDuration: 0,
      width: '100vw',
      maxWidth: '100vw',
      height: '100dvh',
    });
    // Nobody sees the maps of the page any more
    viewer.beforeClosed().subscribe(liveMap.cover());
    // The search palette can open above it, and lead to another page
    router.events
      .pipe(
        filter((routed) => routed instanceof NavigationStart),
        // The follower only writes the next picture in the address
        filter(
          ({ url }) => !(follower && router.parseUrl(url).queryParams['image']),
        ),
        takeUntil(viewer.afterClosed()),
      )
      .subscribe(() => viewer.close());
    viewer.afterClosed().subscribe(() => follower?.end());
  };
}
