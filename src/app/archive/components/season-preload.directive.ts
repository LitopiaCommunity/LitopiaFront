import { DestroyRef, Directive, inject, input } from '@angular/core';
import { SeasonPages } from '../season-pages.service';

/** In milliseconds: a mouse that only passes over the ribbon asks for nothing. */
const DELAY = 120;

/** On a link to a season: asks for its page as soon as the visitor aims at it. */
@Directive({
  selector: 'a[appSeasonPreload]',
  host: {
    '(pointerenter)': 'loadSoon()',
    '(focus)': 'loadSoon()',
    '(pointerleave)': 'forget()',
    '(blur)': 'forget()',
  },
})
export class SeasonPreloadDirective {
  /** The slug of the season. */
  readonly appSeasonPreload = input.required<string>();

  private readonly pages = inject(SeasonPages);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.forget());
  }

  protected loadSoon() {
    this.forget();
    this.timer = setTimeout(
      () =>
        this.pages.load(this.appSeasonPreload()).subscribe({
          // The click will ask again, and say what is wrong
          error: () => undefined,
        }),
      DELAY,
    );
  }

  protected forget() {
    clearTimeout(this.timer);
  }
}
