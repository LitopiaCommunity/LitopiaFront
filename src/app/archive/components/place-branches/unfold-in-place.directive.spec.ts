import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UnfoldInPlaceDirective } from './unfold-in-place.directive';

@Component({
  imports: [UnfoldInPlaceDirective],
  template: '<details><summary appUnfoldInPlace>Ses lieux</summary></details>',
})
class CardComponent {}

describe('une carte qui se déplie', () => {
  it('reste sous le doigt quand elle change de rang', () => {
    const fixture = TestBed.createComponent(CardComponent);
    const summary: HTMLElement = fixture.nativeElement.querySelector('summary');
    const scrollBy = vi.spyOn(window, 'scrollBy').mockReturnValue();
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((paint) => {
      paint(0);
      return 0;
    });
    vi.spyOn(summary, 'getBoundingClientRect')
      .mockReturnValueOnce({ top: 400 } as DOMRect)
      .mockReturnValueOnce({ top: 940 } as DOMRect);

    summary.click();

    expect(scrollBy).toHaveBeenCalledWith({ top: 540, behavior: 'instant' });
    vi.restoreAllMocks();
  });
});
