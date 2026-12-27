import {
  afterNextRender,
  ElementRef,
  inject,
  Injector,
  WritableSignal,
} from '@angular/core';

/**
 * For the button of a list that only shows its first items: shows them all. The button goes away, so
 * the focus moves to the first item that appears.
 */
export function injectUnfold() {
  const injector = inject(Injector);
  const list = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  return (expanded: WritableSignal<boolean>) => {
    const firstHidden = [...list.querySelectorAll('li')].find(
      (item) => getComputedStyle(item).display === 'none',
    );
    expanded.set(true);
    afterNextRender(() => firstHidden?.querySelector('a')?.focus(), {
      injector,
    });
  };
}
