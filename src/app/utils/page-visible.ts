import { DOCUMENT } from '@angular/common';
import { inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { fromEvent, map } from 'rxjs';

/** Whether someone can see the page: false behind another tab, or in a window put away. */
export function injectIsPageVisible(): Signal<boolean> {
  const document = inject(DOCUMENT);
  return toSignal(
    fromEvent(document, 'visibilitychange').pipe(map(() => !document.hidden)),
    { initialValue: !document.hidden },
  );
}
