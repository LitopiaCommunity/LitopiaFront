import { Directive, ElementRef, inject } from '@angular/core';

/**
 * For the <summary> of a card that takes the whole row once it is unfolded: the card moves down a row, and
 * the page follows it, so that the visitor still has under his finger what he has just touched.
 */
@Directive({
  selector: 'summary[appUnfoldInPlace]',
  host: { '(click)': 'follow()' },
})
export class UnfoldInPlaceDirective {
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected follow() {
    const before = this.top();
    // The browser unfolds after the click, and paints after this
    requestAnimationFrame(() =>
      window.scrollBy({ top: this.top() - before, behavior: 'instant' }),
    );
  }

  private top(): number {
    return this.element.getBoundingClientRect().top;
  }
}
