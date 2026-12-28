import {
  afterNextRender,
  DestroyRef,
  inject,
  Signal,
  signal,
} from '@angular/core';

/**
 * Whether the window answers to this media query, all along the life of the component. False on the server, and
 * for the first page of the browser, that is the one of the server.
 */
export function injectMedia(query: string): Signal<boolean> {
  const matches = signal(false);
  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    const media = window.matchMedia(query);
    const update = () => matches.set(media.matches);
    update();
    media.addEventListener('change', update);
    destroyRef.onDestroy(() => media.removeEventListener('change', update));
  });
  return matches.asReadonly();
}
