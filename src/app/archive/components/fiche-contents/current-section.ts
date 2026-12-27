import { afterRenderEffect, Signal, signal } from '@angular/core';
import { FicheSectionComponent } from '../fiche-section/fiche-section.component';

/**
 * The section that the visitor is reading: the one that crosses a line at the top of the window.
 * Null above the first one.
 */
export function injectCurrentSection(
  sections: Signal<readonly FicheSectionComponent[]>,
): Signal<FicheSectionComponent | null> {
  const current = signal<FicheSectionComponent | null>(null);

  // Never runs on the server. The browser of the tests has no IntersectionObserver.
  afterRenderEffect((onCleanup) => {
    if (!('IntersectionObserver' in window)) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const section = sections().find(({ element }) => element === target);
          if (section && isIntersecting) {
            current.set(section);
          } else if (section === current()) {
            current.set(null);
          }
        }
      },
      { rootMargin: '-20% 0% -80% 0%' },
    );
    sections().forEach(({ element }) => observer.observe(element));
    onCleanup(() => observer.disconnect());
  });

  return current;
}
