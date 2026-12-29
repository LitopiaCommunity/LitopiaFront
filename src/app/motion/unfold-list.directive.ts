import { Directive } from '@angular/core';
import type { UnfoldDirective } from './unfold.directive';

/**
 * For a grid of cards that unfold: one panel by row, right under it. The one that opens takes the place of the
 * other, which would push it far from its card.
 */
@Directive({ selector: '[appUnfoldList]' })
export class UnfoldListDirective {
  private readonly items = new Set<UnfoldDirective>();

  add(item: UnfoldDirective) {
    this.items.add(item);
  }

  remove(item: UnfoldDirective) {
    this.items.delete(item);
  }

  foldRowOf(opened: UnfoldDirective) {
    const { top, bottom } = opened.place;
    [...this.items]
      .filter((item) => item !== opened && item.isOpen)
      .filter(({ place }) => place.top < bottom && place.bottom > top)
      .forEach((item) => item.fold());
  }
}
