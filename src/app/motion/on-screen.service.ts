import { inject, Injectable, NgZone } from '@angular/core';

/** The part of the window, at its bottom, where a thing is not really seen yet. */
const MARGIN = '0px 0px -6% 0px';

/** Tells, once, that an element comes into the window. One observer watches them all. */
@Injectable({ providedIn: 'root' })
export class OnScreen {
  private readonly zone = inject(NgZone);
  private readonly callbacks = new Map<Element, () => void>();
  private observer?: IntersectionObserver;

  /** Outside of Angular: a scroll must not check the whole page. Returns how to stop. */
  once(element: Element, callback: () => void): () => void {
    // Old browsers, and the one of the tests
    if (typeof IntersectionObserver === 'undefined') {
      callback();
      return () => undefined;
    }
    this.callbacks.set(element, callback);
    this.zone.runOutsideAngular(() => {
      this.observer ??= new IntersectionObserver(
        (entries) => this.onChange(entries),
        { rootMargin: MARGIN },
      );
      this.observer.observe(element);
    });
    return () => this.forget(element);
  }

  private onChange(entries: IntersectionObserverEntry[]) {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        const callback = this.callbacks.get(target);
        this.forget(target);
        callback?.();
      }
    }
  }

  private forget(element: Element) {
    this.callbacks.delete(element);
    this.observer?.unobserve(element);
  }
}
